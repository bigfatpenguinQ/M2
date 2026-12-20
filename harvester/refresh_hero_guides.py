#!/usr/bin/env python3
"""
Aggregate real `.dem`-verified hero builds from D1 (`match_builds JOIN verified_matches`)
into a compact `hero_guides` snapshot stored in `meta_snapshots(key='hero_guides')`.

For every hero (31 Midway of Madness heroes) and 3 difficulty tiers:
  - `all`: Fresh recent verified runs (diff 1-9) + all high-diff runs (diff 10+)
  - `d10`: High-difficulty runs (diff 10+)
  - `d20`: Top push runs (diff 20+)

Computes:
  - `relics`: Top 6 Souvenirs (pick %, win %, count)
  - `gems`:   Top 6 Hero Skill & Relic Augments / Talents (pick %, win %, avg stacks, count)
  - `egems`:  Top 4 Eldritch / Event / Utility Gems (pick %, win %, count)
  - `items`:  Top 6 Endgame Core Items (slots 0..5, consumables/basic boots filtered)
  - `examples`: Top 3 highest-difficulty verified winning runs per hero (for 1-click Run Report)

Supports two backends:
  1. GitHub Actions / Worker API (`--api-url` + `INGEST_SECRET` env)
  2. Local Wrangler D1 (`--wrangler-dir /Users/minic/dota2-midway-bot/cf_worker`)
"""

import argparse
import collections
import json
import os
import subprocess
import tempfile
import time
import urllib.parse
import urllib.request
from pathlib import Path

DEFAULT_API_URL = "https://midway-leaderboard-api.cuteyouu.workers.dev"

# Starter/consumable/basic items to exclude from endgame Core Item recommendations
JUNK_ITEMS = {
    "boots", "tango", "tango_single", "flask", "clarity", "branches", "tpscroll",
    "enchanted_mango", "greater_mango", "faerie_fire", "greater_faerie_fire",
    "ward_observer", "ward_sentry", "ward_dispenser", "dust", "smoke_of_deceit",
    "aegis", "cheese", "refresher_shard", "magic_stick", "magic_wand",
    "quelling_blade", "stout_shield", "poor_mans_shield", "ring_of_protection",
    "ring_of_regen", "sobi_mask", "wind_lace", "cloak", "gloves", "gauntlets",
    "slippers", "mantle", "circlet", "crown", "diadem", "belt_of_strength",
    "boots_of_elves", "robe", "ogre_axe", "blade_of_alacrity", "staff_of_wizardry",
    "point_booster", "vitality_booster", "energy_booster", "platemail", "chainmail",
    "broadsword", "claymore", "mithril_hammer", "javelin", "quarterstaff",
    "demon_edge", "eagle", "reaver", "mystic_staff", "relic", "hyperstone",
    "ultimate_orb", "lifesteal", "helm_of_iron_will", "ring_of_health",
    "void_stone", "pers", "shadow_amulet", "ghost", "blight_stone",
    "orb_of_venom", "infused_raindrop", "fluffy_hat", "voodoo_mask",
    "tome_of_knowledge", "tome_of_aghanim", "bottle", "courier", "flying_courier",
}

# Generic filler gems to ignore completely from skill-augment recommendations
IGNORE_GEMS = {
    "item_stat_bonus",
    "item_all_stats",
}

# Non-hero-skill universal / eldritch / event gems (placed in `egems` instead of `gems`)
def is_universal_gem(gid: str) -> bool:
    return (
        gid.startswith("eldritch_")
        or gid.startswith("event_")
        or gid.startswith("support_")
        or gid in ("item_extra_charge", "item_active_bonus", "item_cooldown_reduction")
    )


def fetch_rows_via_api(api_url: str, secret: str, min_diff: int, max_diff: int, max_rows: int, page_size: int = 200):
    rows = []
    before_id = ""
    while len(rows) < max_rows:
        limit = min(page_size, max_rows - len(rows))
        params = {
            "min_diff": min_diff,
            "max_diff": max_diff,
            "limit": limit,
        }
        if before_id:
            params["before_id"] = before_id
        qs = urllib.parse.urlencode(params)
        data = None
        for attempt in range(5):
            try:
                req = urllib.request.Request(
                    f"{api_url.rstrip('/')}/api/meta/export-builds?{qs}",
                    headers={"X-Ingest-Secret": secret, "User-Agent": "MidwayHeroGuides/1.0"},
                )
                with urllib.request.urlopen(req, timeout=30) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                break
            except Exception as e:
                if attempt == 4:
                    raise
                wait_s = [3, 6, 11, 16][attempt]
                print(f"    [retry {attempt+1}/4] API transient error ({e}), sleeping {wait_s}s...", flush=True)
                time.sleep(wait_s)
        batch = (data or {}).get("rows") or []
        if not batch:
            break
        rows.extend(batch)
        last_id = str(batch[-1].get("match_id") or "")
        if len(batch) < limit or not last_id or last_id == before_id:
            break
        before_id = last_id
        time.sleep(0.9)
    return rows


def wrangler_query(wrangler_dir: Path, sql: str):
    cmd = [
        "npx", "wrangler", "d1", "execute", "midway_leaderboard",
        "--remote", "--json", "--command", sql,
    ]
    for attempt in range(5):
        res = subprocess.run(cmd, cwd=str(wrangler_dir), stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if res.returncode == 0:
            parsed = json.loads(res.stdout)
            return parsed[0].get("results", [])
        err_msg = (res.stdout + "\n" + res.stderr)[-600:]
        if attempt == 4 or ("7429" not in err_msg and "overloaded" not in err_msg.lower() and "429" not in err_msg):
            raise RuntimeError(f"wrangler query failed:\n{err_msg}")
        wait_s = [4, 8, 12, 16][attempt]
        print(f"    [retry {attempt+1}/4] D1 7429 rate-window hit, sleeping {wait_s}s...", flush=True)
        time.sleep(wait_s)
    return []


def fetch_rows_via_wrangler(wrangler_dir: Path, min_diff: int, max_diff: int, max_rows: int, page_size: int = 250):
    rows = []
    before_id = ""
    while len(rows) < max_rows:
        limit = min(page_size, max_rows - len(rows))
        cursor_clause = f"AND b.match_id < '{before_id}' " if before_id else ""
        sql = (
            "SELECT b.match_id, v.difficulty, v.radiant_win, v.duration_sec, v.start_time, v.boss_name, b.builds_json "
            "FROM match_builds b JOIN verified_matches v ON v.match_id = b.match_id "
            f"WHERE v.difficulty >= {int(min_diff)} AND v.difficulty <= {int(max_diff)} {cursor_clause}"
            f"ORDER BY b.match_id DESC LIMIT {int(limit)};"
        )
        batch_raw = wrangler_query(wrangler_dir, sql)
        if not batch_raw:
            break
        for r in batch_raw:
            try:
                build = json.loads(r["builds_json"])
            except Exception:
                build = None
            rows.append({
                "match_id": str(r["match_id"]),
                "difficulty": int(r.get("difficulty") or 0),
                "win": 1 if int(r.get("radiant_win") or 0) else 0,
                "duration_sec": int(r.get("duration_sec") or 0),
                "start_time": int(r.get("start_time") or 0),
                "boss_name": str(r.get("boss_name") or ""),
                "build": build,
            })
        last_id = str(batch_raw[-1].get("match_id") or "")
        if len(batch_raw) < limit or not last_id or last_id == before_id:
            break
        before_id = last_id
        print(f"    fetched diff {min_diff}-{max_diff}: {len(rows)} rows...", flush=True)
        time.sleep(1.2)
    return rows


def aggregate_guides(all_rows: list, total_verified_in_db: int):
    # tier_acc[slug][tier] -> stats dict
    def new_acc():
        return {
            "n": 0,
            "w": 0,
            "relic_n": collections.Counter(),
            "relic_w": collections.Counter(),
            "gem_n": collections.Counter(),      # players taking gem at least once
            "gem_w": collections.Counter(),
            "gem_stacks": collections.Counter(), # total gem instances across players
            "egem_n": collections.Counter(),
            "egem_w": collections.Counter(),
            "egem_stacks": collections.Counter(),
            "item_n": collections.Counter(),
            "item_w": collections.Counter(),
        }

    acc = collections.defaultdict(lambda: {"all": new_acc(), "d10": new_acc(), "d20": new_acc()})
    # Best winning examples per hero: list of tuples for sorting
    examples_raw = collections.defaultdict(list)
    seen_mids = set()

    for row in all_rows:
        mid = str(row.get("match_id") or "")
        if not mid or mid in seen_mids:
            continue
        seen_mids.add(mid)

        diff = int(row.get("difficulty") or 0)
        win = 1 if int(row.get("win") or 0) else 0
        dur = int(row.get("duration_sec") or 0)
        st = int(row.get("start_time") or 0)
        build = row.get("build")
        if not isinstance(build, dict):
            continue
        players = build.get("p")
        if not isinstance(players, list) or not players:
            continue

        tiers = ["all"]
        if diff >= 10:
            tiers.append("d10")
        if diff >= 20:
            tiers.append("d20")

        for p in players:
            slug = str(p.get("h") or "").strip()
            if not slug:
                continue

            relics = [str(x).strip() for x in (p.get("r") or []) if x]
            relics_unique = list(dict.fromkeys(relics))

            items_raw = p.get("i") or []
            core_items = []
            gem_counts_player = collections.Counter()
            egem_counts_player = collections.Counter()

            for it in items_raw:
                if not isinstance(it, dict):
                    continue
                slot = int(it.get("s", 0))
                it_id = str(it.get("id") or "").strip()
                if it_id.startswith("item_"):
                    it_short = it_id[5:]
                else:
                    it_short = it_id
                if slot < 6 and it_short and it_short not in JUNK_ITEMS:
                    core_items.append(it_short)

                for g in (it.get("g") or []):
                    if not isinstance(g, dict):
                        continue
                    gid = str(g.get("id") or "").strip()
                    if not gid or gid in IGNORE_GEMS:
                        continue
                    if is_universal_gem(gid):
                        egem_counts_player[gid] += 1
                    else:
                        gem_counts_player[gid] += 1

            core_items_unique = list(dict.fromkeys(core_items))

            for t in tiers:
                a = acc[slug][t]
                a["n"] += 1
                a["w"] += win
                for rid in relics_unique:
                    a["relic_n"][rid] += 1
                    a["relic_w"][rid] += win
                for iid in core_items_unique:
                    a["item_n"][iid] += 1
                    a["item_w"][iid] += win
                for gid, cnt in gem_counts_player.items():
                    a["gem_n"][gid] += 1
                    a["gem_w"][gid] += win
                    a["gem_stacks"][gid] += cnt
                for egid, cnt in egem_counts_player.items():
                    a["egem_n"][egid] += 1
                    a["egem_w"][egid] += win
                    a["egem_stacks"][egid] += cnt

            # Candidate high-difficulty winning example run (require clean clear with items & relics)
            if win == 1 and diff >= 6 and dur >= 600 and len(core_items_unique) >= 3:
                examples_raw[slug].append({
                    "mid": mid,
                    "diff": diff,
                    "dur": dur,
                    "st": st,
                    "nm": str(p.get("nm") or "")[:24],
                    "dmg": int(p.get("d") or 0),
                    "bdmg": int(p.get("bd") or 0),
                    "r": relics_unique[:4],
                    "i": core_items_unique[:6],
                })

    def top_list(n_counter, w_counter, total_n, limit, stacks_counter=None):
        if total_n <= 0:
            return []
        min_cnt = 3 if total_n >= 40 else (2 if total_n >= 10 else 1)
        scored = []
        for k, cnt in n_counter.items():
            if cnt < min_cnt:
                continue
            pick_pct = (cnt / total_n) * 100.0
            win_pct = (w_counter[k] / cnt) * 100.0
            # Balanced popularity + winrate score so traps don't beat winning staples
            score = pick_pct * (0.58 + 0.42 * (win_pct / 100.0))
            entry = {
                "id": k,
                "p": round(pick_pct, 1),
                "w": round(win_pct, 1),
                "n": cnt,
            }
            if stacks_counter is not None:
                entry["s"] = round(stacks_counter[k] / cnt, 1)
            scored.append((score, entry))
        scored.sort(key=lambda x: (-x[0], -x[1]["n"]))
        return [e for _, e in scored[:limit]]

    def full_map(n_counter, w_counter, total_n, stacks_counter=None):
        if total_n <= 0:
            return {}
        out = {}
        for k, cnt in n_counter.items():
            if cnt < 1:
                continue
            p = round((cnt / total_n) * 100.0, 1)
            w = round((w_counter[k] / cnt) * 100.0, 1)
            if stacks_counter is not None:
                out[k] = [p, w, cnt, round(stacks_counter[k] / cnt, 1)]
            else:
                out[k] = [p, w, cnt]
        return out

    heroes_out = {}
    for slug in sorted(acc.keys()):
        tiers_out = {}
        for t in ("all", "d10", "d20"):
            a = acc[slug][t]
            tn = a["n"]
            tiers_out[t] = {
                "n": tn,
                "wr": round((a["w"] / tn) * 100.0, 1) if tn > 0 else 0.0,
                "relics": top_list(a["relic_n"], a["relic_w"], tn, 6),
                "gems": top_list(a["gem_n"], a["gem_w"], tn, 6, a["gem_stacks"]),
                "egems": top_list(a["egem_n"], a["egem_w"], tn, 4, a["egem_stacks"]),
                "items": top_list(a["item_n"], a["item_w"], tn, 6),
                "rmap": full_map(a["relic_n"], a["relic_w"], tn),
                "gmap": full_map(a["gem_n"], a["gem_w"], tn, a["gem_stacks"]),
            }

        # Pick Top 3 highest-difficulty winning runs (distinct matches, prefer highest diff then newest)
        ex_list = sorted(examples_raw[slug], key=lambda e: (-e["diff"], -e["st"], -e["dmg"]))
        dedup_ex = []
        used_mids = set()
        for ex in ex_list:
            if ex["mid"] in used_mids:
                continue
            used_mids.add(ex["mid"])
            dedup_ex.append({
                "mid": ex["mid"],
                "diff": ex["diff"],
                "dur": ex["dur"],
                "nm": ex["nm"],
                "dmg": ex["dmg"],
                "bdmg": ex["bdmg"],
                "r": ex["r"],
                "i": ex["i"],
            })
            if len(dedup_ex) >= 3:
                break

        heroes_out[slug] = {
            "tiers": tiers_out,
            "examples": dedup_ex,
        }

    payload = {
        "analyzed_matches": len(seen_mids),
        "total_verified_matches": max(total_verified_in_db, len(seen_mids)),
        "hero_count": len(heroes_out),
        "heroes": heroes_out,
    }
    return payload


def push_via_api(api_url: str, secret: str, payload: dict):
    body = json.dumps({
        "key": "hero_guides",
        "sample_matches": payload["analyzed_matches"],
        "payload": payload,
    }, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        f"{api_url.rstrip('/')}/api/meta/put-snapshot",
        data=body,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "X-Ingest-Secret": secret,
            "User-Agent": "MidwayHeroGuides/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def push_via_wrangler(wrangler_dir: Path, payload: dict):
    now = int(time.time())
    payload_str = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    chunk_size = 35000
    chunks = [payload_str[i:i + chunk_size] for i in range(0, len(payload_str), chunk_size)]
    stmts = []
    first_esc = chunks[0].replace("'", "''")
    stmts.append(
        "INSERT INTO meta_snapshots (key, payload_json, sample_matches, updated_at) "
        f"VALUES ('hero_guides', '{first_esc}', {int(payload['analyzed_matches'])}, {now}) "
        "ON CONFLICT(key) DO UPDATE SET "
        "payload_json = excluded.payload_json, "
        "sample_matches = excluded.sample_matches, "
        "updated_at = excluded.updated_at;"
    )
    for ch in chunks[1:]:
        esc = ch.replace("'", "''")
        stmts.append(
            f"UPDATE meta_snapshots SET payload_json = payload_json || '{esc}' WHERE key = 'hero_guides';"
        )
    with tempfile.NamedTemporaryFile("w", suffix=".sql", delete=False, encoding="utf-8") as tf:
        tf.write("\n".join(stmts) + "\n")
        tf_path = tf.name
    try:
        cmd = [
            "npx", "wrangler", "d1", "execute", "midway_leaderboard",
            "--remote", "--file", tf_path,
        ]
        res = subprocess.run(cmd, cwd=str(wrangler_dir), stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"wrangler upsert failed:\n{res.stderr[-1200:]}")
        return {"ok": True, "bytes": len(payload_str), "chunks": len(chunks), "updated_at": now}
    finally:
        try:
            os.unlink(tf_path)
        except OSError:
            pass


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--api-url", default=os.environ.get("MIDWAY_API_URL", DEFAULT_API_URL))
    ap.add_argument("--wrangler-dir", default="")
    ap.add_argument("--recent-low-diff", type=int, default=6000, help="Recent diff 1-9 builds to sample")
    ap.add_argument("--max-high-diff", type=int, default=8000, help="Max diff 10+ builds to pull (all)")
    args = ap.parse_args()

    t0 = time.time()
    if args.wrangler_dir:
        wdir = Path(args.wrangler_dir)
        print(f"=== Refreshing hero_guides via Wrangler D1 ({wdir}) ===", flush=True)
        cnt_rows = wrangler_query(wdir, "SELECT COUNT(*) AS cnt FROM match_builds;")
        total_db = int(cnt_rows[0]["cnt"]) if cnt_rows else 0
        high_rows = fetch_rows_via_wrangler(wdir, 10, 999, args.max_high_diff)
        low_rows = fetch_rows_via_wrangler(wdir, 1, 9, args.recent_low_diff)
    else:
        secret = os.environ.get("INGEST_SECRET", "").strip()
        if not secret:
            raise SystemExit("ERROR: INGEST_SECRET env var required when not using --wrangler-dir")
        print(f"=== Refreshing hero_guides via Worker API ({args.api_url}) ===", flush=True)
        high_rows = fetch_rows_via_api(args.api_url, secret, 10, 999, args.max_high_diff)
        low_rows = fetch_rows_via_api(args.api_url, secret, 1, 9, args.recent_low_diff)
        total_db = len(high_rows) + len(low_rows)

    print(f"Fetched {len(high_rows)} diff 10+ builds + {len(low_rows)} recent diff 1-9 builds in {time.time() - t0:.1f}s", flush=True)
    payload = aggregate_guides(high_rows + low_rows, total_db)
    raw_bytes = len(json.dumps(payload, ensure_ascii=False, separators=(",", ":")))
    print(f"Aggregated {payload['hero_count']} heroes from {payload['analyzed_matches']} .dem builds ({raw_bytes / 1024:.1f} KB JSON)", flush=True)

    # Print quick sanity check for Kez & Snapfire
    for sample_hero in ("kez", "snapfire", "legion_commander", "bex"):
        hd = payload["heroes"].get(sample_hero)
        if hd:
            t_all = hd["tiers"]["all"]
            t_d20 = hd["tiers"]["d20"]
            print(
                f"  [{sample_hero}] all={t_all['n']} ({t_all['wr']}%WR) | d20={t_d20['n']} ({t_d20['wr']}%WR) | "
                f"topRelic={t_all['relics'][0]['id'] if t_all['relics'] else '-'} | "
                f"topGem={t_all['gems'][0]['id'] if t_all['gems'] else '-'} | "
                f"topEx=N{hd['examples'][0]['diff'] if hd['examples'] else 0}",
                flush=True,
            )

    if args.wrangler_dir:
        res = push_via_wrangler(Path(args.wrangler_dir), payload)
    else:
        res = push_via_api(args.api_url, os.environ["INGEST_SECRET"].strip(), payload)
    print(f"Pushed hero_guides snapshot: {res} (total {time.time() - t0:.1f}s)", flush=True)


if __name__ == "__main__":
    main()
