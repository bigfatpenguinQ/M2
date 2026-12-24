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
            # Per-item socketed gem counters: item_id -> Counter(gem_id)
            "item_gem_n": collections.defaultdict(collections.Counter),
            "item_gem_w": collections.defaultdict(collections.Counter),
            # Economy sums (lives, rerolls, tomes)
            "lives_sum": 0,
            "rerolls_sum": 0,
            "tomes_sum": 0,
            # Skill leveling order (lv 0..9 -> Counter(ability_short))
            "sk_n": 0,
            "sk_lv": [collections.Counter() for _ in range(10)],
            # Transition item timeline by Act (a1: R1-5, a2: R6-10, a3: R11+)
            "tl_n": 0,
            "tl_a1": collections.Counter(),
            "tl_a2": collections.Counter(),
            "tl_a3": collections.Counter(),
        }

    def new_global_tier():
        return {
            "matches": 0,
            "losses": 0,
            "boss_wipes": collections.Counter(),  # (round, arena) -> cnt
            "room_wipes": collections.Counter(),  # (round, arena) -> cnt
            "player_slots": 0,
            "event_n": collections.Counter(),     # event_npc_* -> player count
            "event_w": collections.Counter(),     # event_npc_* -> player win count
        }

    acc = collections.defaultdict(lambda: {"all": new_acc(), "d10": new_acc(), "d20": new_acc()})
    g_acc = {"all": new_global_tier(), "d10": new_global_tier(), "d20": new_global_tier()}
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

        b_round = int(build.get("round") or 0)
        b_arena = str(build.get("arena") or "").strip().lower()
        for t in tiers:
            gt = g_acc[t]
            gt["matches"] += 1
            if win == 0 and b_round >= 1 and b_arena:
                gt["losses"] += 1
                if b_round >= 14 or "cogliacci" in b_arena or "aghanim" in b_arena:
                    gt["boss_wipes"][(b_round, b_arena)] += 1
                else:
                    gt["room_wipes"][(b_round, b_arena)] += 1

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
            event_gems_player = set()
            item_gems_player = collections.defaultdict(set)

            for it in items_raw:
                if not isinstance(it, dict):
                    continue
                slot = int(it.get("s", 0))
                it_id = str(it.get("id") or "").strip()
                if it_id.startswith("item_"):
                    it_short = it_id[5:]
                else:
                    it_short = it_id
                is_core = slot < 6 and it_short and it_short not in JUNK_ITEMS
                if is_core:
                    core_items.append(it_short)

                for g in (it.get("g") or []):
                    if not isinstance(g, dict):
                        continue
                    gid = str(g.get("id") or "").strip()
                    if not gid:
                        continue
                    # Track per-item socketed gems (include item_stat_bonus/item_all_stats since they are real meta sockets on Daedalus etc.)
                    if is_core:
                        item_gems_player[it_short].add(gid)
                    if gid.startswith("event_npc_"):
                        # Group splashy stat-swap variants cleanly while preserving exact named NPC rewards
                        if gid.startswith("event_npc_splashy_plunge_"):
                            event_gems_player.add("event_npc_splashy_plunge")
                        elif gid.startswith("event_npc_splashy_splash_"):
                            event_gems_player.add("event_npc_splashy_splash")
                        else:
                            event_gems_player.add(gid)
                    if gid in IGNORE_GEMS:
                        continue
                    if is_universal_gem(gid):
                        egem_counts_player[gid] += 1
                    else:
                        gem_counts_player[gid] += 1

            core_items_unique = list(dict.fromkeys(core_items))
            p_lives = max(0, int(p.get("l") or 0))
            p_rerolls = max(0, int(p.get("rr") or 0))
            p_tomes = max(0, int(p.get("t") or 0))
            p_sk = p.get("sk") if isinstance(p.get("sk"), list) else []
            p_tl = p.get("tl") if isinstance(p.get("tl"), list) else []

            for t in tiers:
                gt = g_acc[t]
                gt["player_slots"] += 1
                for ev_id in event_gems_player:
                    gt["event_n"][ev_id] += 1
                    gt["event_w"][ev_id] += win

                a = acc[slug][t]
                a["n"] += 1
                a["w"] += win
                a["lives_sum"] += p_lives
                a["rerolls_sum"] += p_rerolls
                a["tomes_sum"] += p_tomes
                for rid in relics_unique:
                    a["relic_n"][rid] += 1
                    a["relic_w"][rid] += win
                for iid in core_items_unique:
                    a["item_n"][iid] += 1
                    a["item_w"][iid] += win
                    for sgid in item_gems_player.get(iid, ()):
                        a["item_gem_n"][iid][sgid] += 1
                        a["item_gem_w"][iid][sgid] += win
                for gid, cnt in gem_counts_player.items():
                    a["gem_n"][gid] += 1
                    a["gem_w"][gid] += win
                    a["gem_stacks"][gid] += cnt
                for egid, cnt in egem_counts_player.items():
                    a["egem_n"][egid] += 1
                    a["egem_w"][egid] += win
                    a["egem_stacks"][egid] += cnt
                if len(p_sk) >= 6:
                    a["sk_n"] += 1
                    for lv_i, ab_name in enumerate(p_sk[:10]):
                        if ab_name:
                            a["sk_lv"][lv_i][str(ab_name)] += 1
                if p_tl:
                    a["tl_n"] += 1
                    seen_a1, seen_a2, seen_a3 = set(), set(), set()
                    for tb in p_tl:
                        if not isinstance(tb, dict):
                            continue
                        tr = int(tb.get("r") or 0)
                        tid = str(tb.get("id") or "").strip()
                        if not tid or tid in JUNK_ITEMS:
                            continue
                        if tr <= 5 and tid not in seen_a1:
                            seen_a1.add(tid)
                            a["tl_a1"][tid] += 1
                        elif 6 <= tr <= 10 and tid not in seen_a2:
                            seen_a2.add(tid)
                            a["tl_a2"][tid] += 1
                        elif tr >= 11 and tid not in seen_a3:
                            seen_a3.add(tid)
                            a["tl_a3"][tid] += 1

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
            top_items = top_list(a["item_n"], a["item_w"], tn, 6)
            # Attach Top 2 most-socketed gems directly to each Top Core Item!
            for it_entry in top_items:
                iid = it_entry["id"]
                it_total = a["item_n"][iid]
                if it_total >= 3 and iid in a["item_gem_n"]:
                    ig_list = top_list(a["item_gem_n"][iid], a["item_gem_w"][iid], it_total, 2)
                    if ig_list:
                        it_entry["gems"] = [{"id": g["id"], "p": g["p"], "w": g["w"]} for g in ig_list]

            tier_obj = {
                "n": tn,
                "wr": round((a["w"] / tn) * 100.0, 1) if tn > 0 else 0.0,
                "relics": top_list(a["relic_n"], a["relic_w"], tn, 6),
                "gems": top_list(a["gem_n"], a["gem_w"], tn, 6, a["gem_stacks"]),
                "egems": top_list(a["egem_n"], a["egem_w"], tn, 4, a["egem_stacks"]),
                "items": top_items,
                "rmap": full_map(a["relic_n"], a["relic_w"], tn),
                "gmap": full_map(a["gem_n"], a["gem_w"], tn, a["gem_stacks"]),
                "econ": {
                    "l": round(a["lives_sum"] / tn, 2) if tn > 0 else 0.0,
                    "rr": round(a["rerolls_sum"] / tn, 1) if tn > 0 else 0.0,
                    "t": round(a["tomes_sum"] / tn, 2) if tn > 0 else 0.0,
                },
            }
            if a["sk_n"] >= 3:
                sk_lv_out = []
                for c in a["sk_lv"]:
                    if c:
                        top_ab, top_c = c.most_common(1)[0]
                        sk_lv_out.append({"a": top_ab, "p": round((top_c / a["sk_n"]) * 100.0, 0)})
                    else:
                        sk_lv_out.append(None)
                tier_obj["skills"] = {"n": a["sk_n"], "lv": sk_lv_out}
            if a["tl_n"] >= 3:
                def _top_act(counter):
                    return [
                        {"id": k, "p": round((v / a["tl_n"]) * 100.0, 1)}
                        for k, v in counter.most_common(4)
                        if v >= max(2, int(a["tl_n"] * 0.08))
                    ]
                tier_obj["timeline"] = {
                    "n": a["tl_n"],
                    "a1": _top_act(a["tl_a1"]),
                    "a2": _top_act(a["tl_a2"]),
                    "a3": _top_act(a["tl_a3"]),
                }
            tiers_out[t] = tier_obj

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

    # Global Insights: Stage Wipe Distribution + Event NPC Affix Win Rates
    global_insights = {}
    for t in ("all", "d10", "d20"):
        gt = g_acc[t]
        tot_loss = gt["losses"]
        boss_total = sum(gt["boss_wipes"].values())
        room_total = sum(gt["room_wipes"].values())
        boss_list = [
            {
                "r": rnd,
                "a": arena,
                "n": cnt,
                "pct": round((cnt / tot_loss) * 100.0, 1) if tot_loss > 0 else 0.0,
            }
            for (rnd, arena), cnt in gt["boss_wipes"].most_common(6)
        ]
        room_list = [
            {
                "r": rnd,
                "a": arena,
                "n": cnt,
                "pct": round((cnt / tot_loss) * 100.0, 1) if tot_loss > 0 else 0.0,
                "rpct": round((cnt / room_total) * 100.0, 1) if room_total > 0 else 0.0,
            }
            for (rnd, arena), cnt in gt["room_wipes"].most_common(10)
        ]
        ev_list = []
        ps = gt["player_slots"]
        for ev_id, cnt in gt["event_n"].most_common(16):
            if cnt < 3:
                continue
            ev_list.append({
                "id": ev_id,
                "n": cnt,
                "p": round((cnt / ps) * 100.0, 2) if ps > 0 else 0.0,
                "w": round((gt["event_w"][ev_id] / cnt) * 100.0, 1),
            })
        ev_list.sort(key=lambda x: (-x["w"], -x["n"]))
        global_insights[t] = {
            "matches": gt["matches"],
            "losses": tot_loss,
            "boss_wipes": boss_total,
            "room_wipes": room_total,
            "boss_list": boss_list,
            "room_list": room_list,
            "events": ev_list,
        }

    payload = {
        "analyzed_matches": len(seen_mids),
        "total_verified_matches": max(total_verified_in_db, len(seen_mids)),
        "hero_count": len(heroes_out),
        "global_insights": global_insights,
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


def compute_player_percentiles(run_account_rows: list) -> dict:
    """
    Compute exact unique-player max verified clear difficulty percentiles.
    Input rows: list of (difficulty, account_ids_str).
    """
    player_max = {}
    valid_runs = 0
    for diff_raw, aids_raw in run_account_rows:
        d = int(diff_raw or 0)
        if d < 1:
            continue
        valid_runs += 1
        for tok in str(aids_raw or "").split(","):
            tok = tok.strip()
            if not tok or not tok.isdigit():
                continue
            aid = int(tok)
            if aid <= 0 or aid >= 4294967295:
                continue
            prev = player_max.get(aid, 0)
            if d > prev:
                player_max[aid] = d

    total_players = len(player_max)
    if total_players == 0:
        return {}

    hist = collections.Counter(player_max.values())
    max_diff = max(hist.keys())
    diffs_desc = sorted(hist.keys(), reverse=True)

    cum = 0
    cum_by_diff = {}
    pct_by_diff = {}
    for d in diffs_desc:
        cum += hist[d]
        cum_by_diff[str(d)] = cum
        pct_by_diff[str(d)] = round((cum / total_players) * 100.0, 4)

    # Exact cutoff thresholds: lowest difficulty D whose cumulative Top% <= target
    targets = [25, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05]
    cutoffs = {}
    diffs_asc = sorted(hist.keys())
    for tgt in targets:
        chosen = None
        for d in diffs_asc:
            if pct_by_diff[str(d)] <= tgt:
                chosen = d
                break
        if chosen is not None:
            key = str(tgt)
            cutoffs[key] = {
                "diff": chosen,
                "players": cum_by_diff[str(chosen)],
                "pct": round(pct_by_diff[str(chosen)], 3),
            }

    return {
        "total_players": total_players,
        "total_runs": valid_runs,
        "max_diff": max_diff,
        "updated_at": int(time.time()),
        "cutoffs": cutoffs,
        "cum_by_diff": cum_by_diff,
    }


def fetch_run_accounts_via_wrangler(wrangler_dir: Path, page_size: int = 10000):
    rows = []
    after_rowid = 0
    while True:
        sql = (
            f"SELECT rowid, difficulty, account_ids FROM runs "
            f"WHERE rowid > {int(after_rowid)} AND difficulty >= 1 AND account_ids != '' "
            f"ORDER BY rowid ASC LIMIT {int(page_size)};"
        )
        batch = wrangler_query(wrangler_dir, sql)
        if not batch:
            break
        for r in batch:
            rows.append((int(r.get("difficulty") or 0), str(r.get("account_ids") or "")))
        last_rid = int(batch[-1].get("rowid") or 0)
        if len(batch) < page_size or last_rid <= after_rowid:
            break
        after_rowid = last_rid
        time.sleep(0.4)
    return rows


def fetch_run_accounts_via_api(api_url: str, secret: str, page_size: int = 10000):
    rows = []
    after_rowid = 0
    while True:
        qs = urllib.parse.urlencode({"after_rowid": after_rowid, "limit": page_size})
        data = None
        for attempt in range(4):
            try:
                req = urllib.request.Request(
                    f"{api_url.rstrip('/')}/api/meta/export-run-accounts?{qs}",
                    headers={"X-Ingest-Secret": secret, "User-Agent": "MidwayHeroGuides/1.0"},
                )
                with urllib.request.urlopen(req, timeout=30) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                break
            except Exception as e:
                if attempt == 3:
                    raise
                time.sleep([2, 5, 10][attempt])
        batch = (data or {}).get("rows") or []
        if not batch:
            break
        for r in batch:
            rows.append((int(r[1] or 0), str(r[2] or "")))
        next_rid = int((data or {}).get("next_rowid") or 0)
        if len(batch) < page_size or next_rid <= after_rowid:
            break
        after_rowid = next_rid
        time.sleep(0.3)
    return rows


def push_snapshot_via_api(api_url: str, secret: str, key: str, sample_matches: int, payload: dict):
    body = json.dumps({
        "key": key,
        "sample_matches": sample_matches,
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


def push_snapshot_via_wrangler(wrangler_dir: Path, key: str, sample_matches: int, payload: dict):
    now = int(time.time())
    payload_str = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    chunk_size = 35000
    chunks = [payload_str[i:i + chunk_size] for i in range(0, len(payload_str), chunk_size)]
    stmts = []
    first_esc = chunks[0].replace("'", "''")
    key_esc = key.replace("'", "''")
    stmts.append(
        "INSERT INTO meta_snapshots (key, payload_json, sample_matches, updated_at) "
        f"VALUES ('{key_esc}', '{first_esc}', {int(sample_matches)}, {now}) "
        "ON CONFLICT(key) DO UPDATE SET "
        "payload_json = excluded.payload_json, "
        "sample_matches = excluded.sample_matches, "
        "updated_at = excluded.updated_at;"
    )
    for ch in chunks[1:]:
        esc = ch.replace("'", "''")
        stmts.append(
            f"UPDATE meta_snapshots SET payload_json = payload_json || '{esc}' WHERE key = '{key_esc}';"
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
        return {"ok": True, "key": key, "bytes": len(payload_str), "chunks": len(chunks), "updated_at": now}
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
    ap.add_argument("--percentiles-only", action="store_true", help="Only refresh player_percentiles snapshot")
    args = ap.parse_args()

    t0 = time.time()
    if not args.percentiles_only:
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
        print(f"Pushed hero_guides snapshot: {res} (elapsed {time.time() - t0:.1f}s)", flush=True)

    # Also refresh unique-player max-difficulty percentiles (player_percentiles)
    try:
        tp = time.time()
        if args.wrangler_dir:
            ra_rows = fetch_run_accounts_via_wrangler(Path(args.wrangler_dir))
        else:
            ra_rows = fetch_run_accounts_via_api(args.api_url, os.environ["INGEST_SECRET"].strip())
        pct_payload = compute_player_percentiles(ra_rows)
        if pct_payload and pct_payload.get("total_players", 0) > 0:
            if args.wrangler_dir:
                pres = push_snapshot_via_wrangler(Path(args.wrangler_dir), "player_percentiles", pct_payload["total_players"], pct_payload)
            else:
                pres = push_snapshot_via_api(args.api_url, os.environ["INGEST_SECRET"].strip(), "player_percentiles", pct_payload["total_players"], pct_payload)
            c = pct_payload.get("cutoffs") or {}
            print(
                f"Pushed player_percentiles ({pct_payload['total_players']:,} unique players, {pct_payload['total_runs']:,} runs, "
                f"Top10%=N{(c.get('10') or {}).get('diff')}, Top5%=N{(c.get('5') or {}).get('diff')}, "
                f"Top1%=N{(c.get('1') or {}).get('diff')}, Top0.1%=N{(c.get('0.1') or {}).get('diff')}): {pres} ({time.time() - tp:.1f}s)",
                flush=True,
            )
    except Exception as e:
        print(f"  [Warn] player_percentiles refresh failed (non-fatal): {e}", flush=True)


if __name__ == "__main__":
    main()
