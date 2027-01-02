#!/usr/bin/env python3
"""
Cloud-Ready Live Dota 2 Meta, Item Builds & Hero Matchups Sync -> /Users/minic/M2/dota2/data/meta_live.json

Fetches current-patch live data from OpenDota API for all 128 heroes:
- /api/heroStats (live Immortal/Divine/Ancient winrates, pick counts, pro pick/ban)
- /api/constants/item_ids (numeric item ID -> item key mapping)
- /api/heroes/{id}/itemPopularity (start / early / mid / late game popular items)
- /api/heroes/{id}/matchups (best against / worst against hero winrate advantage)

Safe for both local execution and GitHub Actions cloud cron (polite rate limiting + 429 retry + resume support).
"""

from __future__ import annotations
import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CODEX_CORE = ROOT / "dota2" / "data" / "codex_core.json"
OUT_PATH = ROOT / "dota2" / "data" / "meta_live.json"
API_BASE = "https://api.opendota.com/api"
API_KEY = os.environ.get("OPENDOTA_API_KEY", "").strip()


def fetch_json(endpoint: str, retries: int = 5):
    sep = "&" if "?" in endpoint else "?"
    url = f"{API_BASE}{endpoint}" + (f"{sep}api_key={API_KEY}" if API_KEY else "")
    for attempt in range(retries):
        req = urllib.request.Request(url, headers={"User-Agent": "dota2midway-codex/1.0"})
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 429:
                wait = min(30, 4 * (attempt + 1))
                print(f"  [429 rate-limit] {endpoint}, sleeping {wait}s...", flush=True)
                time.sleep(wait)
                continue
            if e.code >= 500:
                time.sleep(3 * (attempt + 1))
                continue
            raise
        except Exception as e:
            if attempt < retries - 1:
                time.sleep(2 * (attempt + 1))
                continue
            raise
    return None


def main() -> None:
    core = json.loads(CODEX_CORE.read_text(encoding="utf-8"))
    heroes = core["heroes"]
    id_to_slug = {h["id"]: h["slug"] for h in heroes}

    print("1/3 Fetching OpenDota heroStats & item_ids...", flush=True)
    hero_stats_raw = fetch_json("/heroStats") or []
    item_ids_map = fetch_json("/constants/item_ids") or {}

    # Compute baseline winrate per hero for accurate matchup advantage calculation
    base_wr_by_id: dict[int, float] = {}
    meta_rows = []
    for hs in hero_stats_raw:
        hid = int(hs.get("id") or 0)
        slug = id_to_slug.get(hid)
        if not slug:
            continue
        # High-bracket (Divine 7 + Immortal 8)
        hi_p = int(hs.get("7_pick") or 0) + int(hs.get("8_pick") or 0)
        hi_w = int(hs.get("7_win") or 0) + int(hs.get("8_win") or 0)
        all_p = sum(int(hs.get(f"{b}_pick") or 0) for b in range(1, 9))
        all_w = sum(int(hs.get(f"{b}_win") or 0) for b in range(1, 9))
        pub_p = int(hs.get("pub_pick") or all_p or 1)
        pub_w = int(hs.get("pub_win") or all_w or 0)
        hi_wr = round(100.0 * hi_w / hi_p, 1) if hi_p >= 30 else round(100.0 * pub_w / max(1, pub_p), 1)
        all_wr = round(100.0 * pub_w / max(1, pub_p), 1)
        base_wr_by_id[hid] = hi_wr
        meta_rows.append({
            "id": hid,
            "slug": slug,
            "hi_wr": hi_wr,
            "hi_picks": hi_p,
            "all_wr": all_wr,
            "all_picks": pub_p,
            "pro_pick": int(hs.get("pro_pick") or 0),
            "pro_win": int(hs.get("pro_win") or 0),
            "pro_ban": int(hs.get("pro_ban") or 0),
        })

    # Load existing output for incremental resume if interrupted
    existing_by_slug = {}
    if OUT_PATH.exists():
        try:
            old = json.loads(OUT_PATH.read_text(encoding="utf-8"))
            existing_by_slug = old.get("heroes", {})
        except Exception:
            pass

    delay = 0.25 if API_KEY else 1.05
    heroes_meta: dict[str, dict] = dict(existing_by_slug)
    meta_by_slug = {r["slug"]: r for r in meta_rows}

    total = len(heroes)
    matchups_only = "--matchups-only" in sys.argv
    print(f"2/3 Syncing live matchups & itemPopularity for {total} heroes (delay={delay}s, matchups_only={matchups_only})...", flush=True)
    for idx, h in enumerate(heroes, 1):
        hid = h["id"]
        slug = h["slug"]
        prev = heroes_meta.get(slug)
        if "--force" not in sys.argv and not matchups_only and prev and prev.get("builds") and prev.get("best"):
            continue

        m_raw = fetch_json(f"/heroes/{hid}/matchups") or []
        time.sleep(delay)
        if matchups_only and prev and prev.get("builds"):
            ip_raw = None
        else:
            ip_raw = fetch_json(f"/heroes/{hid}/itemPopularity") or {}
            time.sleep(delay)

        # Process matchups with Empirical Bayes shrinkage (K=50) to eliminate noisy small-sample spikes!
        my_base = base_wr_by_id.get(hid, 50.0)
        K_SMOOTH = 50.0
        scored = []
        for min_g in (40, 20):
            scored = []
            for m in m_raw:
                opp_id = int(m.get("hero_id") or 0)
                opp_slug = id_to_slug.get(opp_id)
                gp = int(m.get("games_played") or 0)
                wins = int(m.get("wins") or 0)
                if not opp_slug or gp < min_g:
                    continue
                raw_wr = 100.0 * wins / gp
                opp_base = base_wr_by_id.get(opp_id, 50.0)
                expected = max(35.0, min(65.0, my_base + (50.0 - opp_base)))
                # Empirical Bayes smoothed winrate shrinks small-sample outliers toward expected baseline
                smooth_wr = 100.0 * (wins + K_SMOOTH * (expected / 100.0)) / (gp + K_SMOOTH)
                adv = round(smooth_wr - expected, 2)
                scored.append({"s": opp_slug, "g": gp, "wr": round(raw_wr, 1), "adv": adv})
            if len(scored) >= 16:
                break

        best = sorted(scored, key=lambda x: x["adv"], reverse=True)[:8]
        worst = sorted(scored, key=lambda x: x["adv"])[:8]

        if ip_raw is None and prev and prev.get("builds"):
            builds = prev["builds"]
        else:
            raw_components = {
                "ogre_axe", "staff_of_wizardry", "blade_of_alacrity", "mithril_hammer", "broadsword",
                "reaver", "point_booster", "vitality_booster", "energy_booster", "soul_booster",
                "diadem", "claymore", "platemail", "hyperstone", "ultimate_orb", "mystic_staff",
                "eagle", "relic", "demon_edge", "talisman_of_evasion", "javelin", "blitz_knuckles",
                "tiara_of_selemene", "ring_of_tarrasque", "crown", "cornucopia", "helm_of_iron_will",
                "chainmail", "quarterstaff", "void_stone", "ring_of_health", "cloak", "gloves",
                "belt_of_strength", "boots_of_elves", "robe", "fluffy_hat", "ring_of_regen",
                "sobi_mask", "wind_lace", "ring_of_protection", "blades_of_attack", "blight_stone",
                "orb_of_venom", "voodoo_mask", "lifesteal", "shadow_amulet", "band_of_elvenskin",
                "ring_of_basilius", "boots", "tango", "branches", "flask", "clarity", "enchanted_mango",
                "faerie_fire", "quelling_blade", "gauntlets", "slippers", "mantle", "circlet",
            }
            builds = {}
            for phase_k, short_k in (
                ("start_game_items", "start"),
                ("early_game_items", "early"),
                ("mid_game_items", "mid"),
                ("late_game_items", "late"),
            ):
                raw_map = (ip_raw or {}).get(phase_k) or {}
                pairs = []
                for iid_s, cnt in raw_map.items():
                    ik = item_ids_map.get(str(iid_s))
                    if not ik or ik.startswith("recipe_"):
                        continue
                    if short_k in ("mid", "late") and ik in raw_components:
                        continue
                    pairs.append((ik, int(cnt)))
                pairs.sort(key=lambda x: x[1], reverse=True)
                top = pairs[:7]
                max_c = top[0][1] if top else 1
                builds[short_k] = [{"k": k, "c": c, "p": round(100 * c / max(1, max_c))} for k, c in top]

        r = meta_by_slug.get(slug, {})
        heroes_meta[slug] = {
            "hi_wr": r.get("hi_wr", h.get("wr", 50.0)),
            "hi_picks": r.get("hi_picks", 0),
            "all_wr": r.get("all_wr", 50.0),
            "all_picks": r.get("all_picks", 0),
            "pro_pick": r.get("pro_pick", 0),
            "pro_ban": r.get("pro_ban", 0),
            "best": best,
            "worst": worst,
            "builds": builds,
        }

        if idx % 16 == 0 or idx == total:
            out_obj = {
                "updated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
                "count": len(heroes_meta),
                "heroes": heroes_meta,
            }
            OUT_PATH.write_text(json.dumps(out_obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            print(f"  Progress: {idx}/{total} heroes saved ({OUT_PATH.stat().st_size/1024:.1f} KB)", flush=True)

    # Also refresh hero winrates inside codex_core.json so Hero Directory stays synced!
    for h in core["heroes"]:
        hm = heroes_meta.get(h["slug"])
        if hm:
            h["wr"] = hm["hi_wr"]
            h["picks"] = hm["hi_picks"]
    CODEX_CORE.write_text(json.dumps(core, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"DONE! meta_live.json saved with {len(heroes_meta)} heroes.", flush=True)


if __name__ == "__main__":
    main()
