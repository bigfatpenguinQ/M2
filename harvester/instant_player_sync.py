#!/usr/bin/env python3
"""
Instant On-Demand Single-Player .dem Sync (~25-50s end-to-end).
Triggered by Cloudflare Worker via GitHub Actions workflow_dispatch the moment a
player enters their Steam ID on https://dota2midway.site (Player page or LFG Hall).
"""

import argparse
import json
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from snowball_100k import (  # noqa: E402
    HERO_ID_TO_SLUG,
    PoliteODClient,
    WorkerClient,
    extract_replay_difficulty,
    load_maps,
    parse_verified_match,
)

MIN_MIDWAY_MATCH_ID = 9000000000


def main():
    ap = argparse.ArgumentParser(description="Instant single-player Midway .dem sync")
    ap.add_argument("--account-id", required=True, help="32-bit Dota 2 / Steam Friend ID")
    ap.add_argument("--match-ids", default="", help="Optional comma-separated browser-discovered match IDs")
    ap.add_argument("--dem-diff", default="harvester/dem_diff/dem_diff", help="Path to dem_diff binary")
    ap.add_argument("--worker-base", default=os.environ.get("WORKER_BASE", "https://midway-leaderboard-api.cuteyouu.workers.dev"))
    ap.add_argument("--ingest-secret", default=os.environ.get("INGEST_SECRET", ""))
    ap.add_argument("--max-unpack", type=int, default=5, help="Max already-parsed replays to unpack in one instant sync")
    ap.add_argument("--max-parse-req", type=int, default=2, help="Max unparsed recent wins to queue on OpenDota")
    args = ap.parse_args()

    aid_str = "".join(c for c in str(args.account_id) if c.isdigit())
    if not aid_str:
        print("[Err] Invalid account_id", flush=True)
        sys.exit(1)
    aid = int(aid_str)
    if aid > 76561197960265728:
        aid -= 76561197960265728

    t0 = time.time()
    load_maps()
    dem_diff_bin = Path(args.dem_diff).resolve()
    print(f"=== Instant Player Sync START | account_id={aid} | heroes={len(HERO_ID_TO_SLUG)} ===", flush=True)

    worker = WorkerClient(args.worker_base, args.ingest_secret)
    od = PoliteODClient(max_calls=40, min_day_reserve=100)

    # 1. Fetch already-verified match IDs for this player from D1 (1ms query!)
    existing_verified = set()
    existing_with_build = set()
    try:
        st_resp = worker._req("GET", f"/api/player/{aid}/sync-status", timeout=15)
        for m in st_resp.get("verified_match_ids") or []:
            existing_verified.add(str(m))
        for m in st_resp.get("build_match_ids") or []:
            existing_with_build.add(str(m))
        print(f"[D1] Player {aid} already has {len(existing_verified)} verified matches ({len(existing_with_build)} with .dem build)", flush=True)
    except Exception as e:
        print(f"[Warn] sync-status check failed: {e}", flush=True)

    # 2. Fetch player's latest 30 Midway matches from OpenDota
    od_rows, st = od.get_json(f"/players/{aid}/matches?significant=0&game_mode=19&limit=30")
    if st != "OK" or not isinstance(od_rows, list):
        print(f"[Warn] OpenDota player matches returned st={st}", flush=True)
        od_rows = []

    parsed_cands = []
    unparsed_wins = []
    seen_mids = set()

    for m in od_rows:
        if not isinstance(m, dict):
            continue
        mid = str(m.get("match_id") or "")
        if not mid.isdigit() or int(mid) < MIN_MIDWAY_MATCH_ID or mid in seen_mids:
            continue
        hid = int(m.get("hero_id") or 0)
        dur = int(m.get("duration") or 0)
        if hid not in HERO_ID_TO_SLUG or dur < 600:
            continue
        seen_mids.add(mid)
        is_rad = int(m.get("player_slot") or 0) < 128
        won = bool(m.get("radiant_win")) if is_rad else not bool(m.get("radiant_win"))
        start_time = int(m.get("start_time") or 0)
        is_parsed = bool(m.get("version"))

        if mid in existing_verified and mid in existing_with_build:
            continue
        if is_parsed:
            parsed_cands.append((1 if won else 0, 0 if mid in existing_verified else 1, start_time, mid))
        elif won and mid not in existing_verified:
            unparsed_wins.append((start_time, mid))

    # Merge any browser-discovered match_ids not already listed
    for raw_mid in (args.match_ids or "").split(","):
        mid = "".join(c for c in raw_mid if c.isdigit())
        if len(mid) < 8 or int(mid) < MIN_MIDWAY_MATCH_ID or mid in seen_mids:
            continue
        if mid in existing_verified and mid in existing_with_build:
            continue
        seen_mids.add(mid)
        parsed_cands.append((1, 1, int(time.time()), mid))

    parsed_cands.sort(reverse=True)
    unparsed_wins.sort(reverse=True)
    target_parsed = [x[3] for x in parsed_cands[: args.max_unpack]]
    target_req = [x[1] for x in unparsed_wins[: args.max_parse_req]]

    print(f"[Plan] {len(target_parsed)} parsed/browser candidates to unpack | {len(target_req)} unparsed recent wins to queue", flush=True)

    # 3. Immediately submit OpenDota parse requests for newest unparsed wins (so OpenDota works while we unpack!)
    queued_for_recheck = []
    for mid in target_req:
        if not od.can_call():
            break
        if od.post_parse_request(mid):
            queued_for_recheck.append(mid)
            print(f"  [OpenDota Parse Queued] {mid}", flush=True)

    verified_rows = []
    run_rows = []
    player_items_rows = []
    match_builds_rows = []
    crawler_accounts = [{"account_id": aid, "priority": 30, "last_crawled_at": int(time.time()), "matches_found": len(od_rows)}]
    max_diff_found = 0
    unpack_started_at = time.time()

    def unpack_dem(mid: str, od_m: dict):
        rurl = od_m.get("replay_url") or ""
        dem = extract_replay_difficulty(dem_diff_bin, mid, rurl, full_build=True)
        rdiff = int(dem.get("difficulty") or 0) if dem.get("ok") else 0
        if rdiff < 1:
            return None
        b_obj = dem.get("build")
        parsed = parse_verified_match(od_m, rdiff, dem_build=b_obj)
        if not parsed:
            return None
        b_json = json.dumps(b_obj, ensure_ascii=False, separators=(",", ":")) if (isinstance(b_obj, dict) and b_obj.get("p")) else ""
        return {"mid": mid, "diff": rdiff, "parsed": parsed, "b_json": b_json}

    def run_batch(mids):
        nonlocal max_diff_found
        extra_req = []
        if not mids:
            return extra_req
        with ThreadPoolExecutor(max_workers=6) as ex:
            futs = []
            for mid in mids:
                if not od.can_call():
                    break
                od_m, m_st = od.get_json(f"/matches/{mid}")
                if m_st != "OK" or not isinstance(od_m, dict):
                    continue
                if not od_m.get("replay_url"):
                    if od_m.get("radiant_win"):
                        extra_req.append(mid)
                    continue
                futs.append(ex.submit(unpack_dem, mid, od_m))
            for f in as_completed(futs):
                try:
                    res = f.result()
                except Exception as e:
                    print(f"  [Unpack err] {e}", flush=True)
                    continue
                if not res:
                    continue
                p_res = res["parsed"]
                verified_rows.append(p_res["verified_match"])
                if p_res.get("run"):
                    run_rows.append(p_res["run"])
                player_items_rows.extend(p_res.get("player_items") or [])
                if res.get("b_json"):
                    match_builds_rows.append({"match_id": res["mid"], "builds_json": res["b_json"]})
                crawler_accounts.extend(p_res.get("crawler_accounts") or [])
                if res["diff"] > max_diff_found:
                    max_diff_found = res["diff"]
                print(f"  [Unpacked OK] #{res['mid']} -> 难{res['diff']} (win={p_res['verified_match']['radiant_win']}, build={len(res.get('b_json') or '')}B)", flush=True)
        return extra_req

    # 4. Unpack all already-parsed candidates in parallel
    extra_needs_parse = run_batch(target_parsed)
    for mid in extra_needs_parse[:2]:
        if mid not in queued_for_recheck and od.can_call():
            if od.post_parse_request(mid):
                queued_for_recheck.append(mid)
                print(f"  [OpenDota Parse Queued (late)] {mid}", flush=True)

    # 5. Fast flush immediately if we already unpacked fresh matches, OR do a short 10s check only when 0 matches were unpacked yet!
    if queued_for_recheck and not verified_rows and od.can_call():
        wait_left = max(0.0, 10.0 - (time.time() - unpack_started_at))
        if wait_left > 0.5:
            print(f"[Wait {wait_left:.1f}s] Checking if OpenDota finished parsing {len(queued_for_recheck)} newest wins...", flush=True)
            time.sleep(wait_left)
        still_pending = run_batch(queued_for_recheck[:2])
        if still_pending:
            print(f"[Pending] {len(still_pending)} brand-new wins still queued on OpenDota (30-min radar will pick up automatically)", flush=True)

    # 6. Flush everything to D1 + mark player_sync_jobs = done!
    note_parts = []
    if verified_rows:
        note_parts.append(f"已实时解包 {len(verified_rows)} 场录像（最高难 {max_diff_found}）")
    if queued_for_recheck:
        note_parts.append(f"另有 {len(queued_for_recheck)} 场最新胜局已提交 OpenDota 解析队列")
    if not note_parts:
        note_parts.append("当前已是最新已解析录像")
    note = "；".join(note_parts)

    resp = worker._req(
        "POST",
        "/api/ingest/verified-batch",
        body={
            "verified_matches": verified_rows,
            "runs": run_rows,
            "player_items": player_items_rows,
            "crawler_accounts": crawler_accounts,
            "match_builds": match_builds_rows,
            "sync_job": {
                "account_id": aid,
                "status": "done",
                "newly_verified": len(verified_rows),
                "max_diff": max_diff_found,
                "note": note,
            },
        },
        timeout=60,
    )
    elapsed = time.time() - t0
    print(
        f"=== Instant Player Sync DONE in {elapsed:.1f}s | aid={aid} unpacked={len(verified_rows)} "
        f"runs={len(run_rows)} builds={len(match_builds_rows)} max_diff=难{max_diff_found} ok={resp.get('ok')} ===",
        flush=True,
    )


if __name__ == "__main__":
    main()
