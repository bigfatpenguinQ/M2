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
    ValveSteamAPI,
    WorkerClient,
    extract_replay_difficulty,
    load_maps,
    parse_verified_match,
    resolve_gc_replay_urls,
)

MIN_MIDWAY_MATCH_ID = 9000000000


def main():
    ap = argparse.ArgumentParser(description="Instant single-player Midway .dem sync")
    ap.add_argument("--account-id", required=True, help="32-bit Dota 2 / Steam Friend ID")
    ap.add_argument("--match-ids", default="", help="Optional comma-separated browser-discovered match IDs")
    ap.add_argument("--dem-diff", default="harvester/dem_diff/dem_diff", help="Path to dem_diff binary")
    ap.add_argument("--worker-base", default=os.environ.get("WORKER_BASE", "https://midway-leaderboard-api.cuteyouu.workers.dev"))
    ap.add_argument("--ingest-secret", default=os.environ.get("INGEST_SECRET", ""))
    ap.add_argument("--max-unpack", type=int, default=8, help="Max replays to unpack in one instant sync")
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

    # 1 & 2. Run D1 sync-status, Valve GetMatchHistory/v1, and OpenDota player history IN PARALLEL!
    has_gc = bool(os.environ.get("STEAM_GC_TOKENS", "").strip())
    valve = ValveSteamAPI()
    existing_verified = set()
    existing_with_build = set()
    valve_seq_map = {}
    valve_rows = []
    od_rows = []

    def _fetch_d1_status():
        try:
            return worker._req("GET", f"/api/player/{aid}/sync-status", timeout=10)
        except Exception as e:
            print(f"[Warn] sync-status check failed: {e}", flush=True)
            return {}

    def _fetch_valve_hist():
        return valve.get_player_history(aid, limit=40) if valve.enabled else []

    def _fetch_od_hist():
        rows, st = od.get_json(f"/players/{aid}/matches?significant=0&game_mode=19&limit=30", timeout=8)
        if st != "OK" or not isinstance(rows, list):
            print(f"[Warn] OpenDota player matches returned st={st}", flush=True)
            return []
        return rows

    with ThreadPoolExecutor(max_workers=3) as init_ex:
        f_d1 = init_ex.submit(_fetch_d1_status)
        f_v = init_ex.submit(_fetch_valve_hist)
        f_od = init_ex.submit(_fetch_od_hist)
        st_resp = f_d1.result() or {}
        valve_rows = f_v.result() or []
        od_rows = f_od.result() or []

    for m in st_resp.get("verified_match_ids") or []:
        existing_verified.add(str(m))
    for m in st_resp.get("build_match_ids") or []:
        existing_with_build.add(str(m))
    for vm in valve_rows:
        if vm.get("match_seq_num"):
            valve_seq_map[vm["match_id"]] = int(vm["match_seq_num"])
    print(
        f"[Parallel Init] D1={len(existing_verified)} verified ({len(existing_with_build)} builds) | "
        f"Valve={len(valve_rows)} live | OpenDota={len(od_rows)} in {time.time() - t0:.1f}s",
        flush=True,
    )

    parsed_cands = []
    unparsed_wins = []
    seen_mids = set()

    # Check OpenDota rows first (has win/duration/parsed flags)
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
            if has_gc:
                parsed_cands.append((1, 1, start_time, mid))
            else:
                unparsed_wins.append((start_time, mid))

    # Merge brand-new Valve-direct matches not yet indexed by OpenDota!
    for vm in valve_rows:
        mid = str(vm.get("match_id") or "")
        if not mid.isdigit() or int(mid) < MIN_MIDWAY_MATCH_ID or mid in seen_mids:
            continue
        if mid in existing_verified and mid in existing_with_build:
            continue
        seen_mids.add(mid)
        parsed_cands.append((1, 1, int(vm.get("start_time") or 0), mid))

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

    print(f"[Plan] {len(target_parsed)} candidates to unpack (gc_enabled={has_gc}) | {len(target_req)} fallback queue", flush=True)

    queued_for_recheck = []
    verified_rows = []
    run_rows = []
    player_items_rows = []
    match_builds_rows = []
    crawler_accounts = [{"account_id": aid, "priority": 30, "last_crawled_at": int(time.time()), "matches_found": len(od_rows)}]
    max_diff_found = 0

    def unpack_dem(mid: str, od_m: dict):
        rurl = od_m.get("replay_url") or ""
        dem = extract_replay_difficulty(dem_diff_bin, mid, rurl, full_build=True, fast_mode=True)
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
        if not mids:
            return []
        fetched = []
        gc_resolved_ids = set()

        # Primary (ZERO OpenDota calls!): Batch-query Valve Steam GC for FULL CMsgDOTAMatch + replay_url!
        if has_gc:
            gc_targets = mids[:8]
            gc_map = resolve_gc_replay_urls(gc_targets, lane="instant", max_per_account=8)
            for mid in gc_targets:
                info = gc_map.get(mid)
                if info and isinstance(info.get("match"), dict) and info["match"].get("match_id") and info.get("replay_url"):
                    gm = info["match"]
                    if int(gm.get("game_mode") or 0) == 19 and len(gm.get("players") or []) == 4 and int(gm.get("duration") or 0) >= 600:
                        fetched.append((mid, gm))
                        gc_resolved_ids.add(mid)

        # Fallback: OpenDota / Valve Seq only for any remaining IDs not resolved by GC
        for mid in mids:
            if mid in gc_resolved_ids:
                continue
            od_m = None
            if od.can_call():
                res_m, m_st = od.get_json(f"/matches/{mid}")
                if m_st == "OK" and isinstance(res_m, dict) and res_m.get("match_id"):
                    od_m = res_m
            if not od_m and valve.enabled and mid in valve_seq_map:
                v_det = valve.get_match_by_seq(valve_seq_map[mid], expected_match_id=mid)
                if isinstance(v_det, dict) and v_det.get("match_id"):
                    od_m = v_det
                    print(f"  [Valve Seq Hydrate] Hydrated #{mid} directly from Valve WebAPI!", flush=True)
            if od_m and od_m.get("replay_url"):
                fetched.append((mid, od_m))

        extra_req = []
        unpack_t0 = time.time()
        early_flushed = False
        with ThreadPoolExecutor(max_workers=8) as ex:
            futs = []
            for mid, od_m in fetched:
                if not od_m.get("replay_url"):
                    if od_m.get("radiant_win"):
                        extra_req.append(mid)
                    continue
                futs.append(ex.submit(unpack_dem, mid, od_m))
            total_futs = len(futs)
            done_futs = 0
            for f in as_completed(futs):
                done_futs += 1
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

                # Progressive first-wave flush: push fast replays immediately so users see live updates in ~18-25s even if 1 slow tail replay lags!
                rem_futs = total_futs - done_futs
                if not early_flushed and rem_futs >= 1 and (len(verified_rows) >= 3 or (len(verified_rows) >= 1 and time.time() - unpack_t0 >= 10)):
                    early_flushed = True
                    try:
                        worker._req(
                            "POST",
                            "/api/ingest/verified-batch",
                            body={
                                "verified_matches": list(verified_rows),
                                "runs": list(run_rows),
                                "player_items": list(player_items_rows),
                                "crawler_accounts": list(crawler_accounts),
                                "match_builds": list(match_builds_rows),
                                "sync_job": {
                                    "account_id": aid,
                                    "status": "running",
                                    "newly_verified": len(verified_rows),
                                    "max_diff": max_diff_found,
                                    "note": f"⚡ 已先行入库 {len(verified_rows)} 场（最高难 {max_diff_found}），正在补全剩余 {rem_futs} 场…",
                                },
                            },
                            timeout=25,
                        )
                        print(f"  [Progressive Flush] Pushed {len(verified_rows)} fast replays early (remaining={rem_futs})", flush=True)
                    except Exception as fe:
                        print(f"  [Progressive Flush Warn] {fe}", flush=True)
        return extra_req

    # 4. Unpack all candidates in parallel (using Valve GC directly whenever OpenDota has no replay_url)
    run_batch(target_parsed)

    # 6. Flush everything to D1 + mark player_sync_jobs = done!
    note_parts = []
    if verified_rows:
        note_parts.append(f"已实时解包 {len(verified_rows)} 场录像（最高难 {max_diff_found}）")
    if not note_parts:
        note_parts.append("当前已是最新已核验录像")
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
    if verified_rows:
        try:
            pro_path = Path(__file__).resolve().parent.parent / "data" / "pro_players.json"
            if pro_path.exists():
                pro_list = json.loads(pro_path.read_text(encoding="utf-8")).get("players") or []
                pro_aids = {int(x.get("account_id") or 0) for x in pro_list}
                touched = {int(pi.get("account_id") or 0) for pi in player_items_rows} | {aid}
                if touched & pro_aids:
                    rp = worker.refresh_pro_leaderboard(pro_list)
                    print(f"  [Pro Leaderboard Instant Refresh] ok={rp.get('ok')} verified={rp.get('verified_pros')}", flush=True)
        except Exception as e:
            print(f"  [Warn] Pro leaderboard instant refresh skipped: {e}", flush=True)


if __name__ == "__main__":
    main()
