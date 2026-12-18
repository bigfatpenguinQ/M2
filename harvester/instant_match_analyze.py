#!/usr/bin/env python3
"""
Instant On-Demand Single-Match .dem Deep Analyzer & Auto-Verified Leaderboard Submitter (~15-40s).
Supports BOTH Wins (auto-verified into global D1 leaderboard `runs`) and Losses (full 4-player
.dem post-mortem analysis stored in `match_analyze_jobs.report_json` + `match_builds` + `verified_matches`).
"""

import argparse
import datetime
import json
import os
import sys
import time
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from snowball_100k import (  # noqa: E402
    HERO_ID_TO_SLUG,
    PoliteODClient,
    WorkerClient,
    extract_replay_difficulty,
    load_maps,
    parse_verified_match,
    resolve_gc_replay_urls,
)

MIN_MIDWAY_MATCH_ID = 9000000000


def fmt_dur(sec: int) -> str:
    sec = max(0, int(sec or 0))
    return f"{sec // 60}:{sec % 60:02d}"


def build_frontend_report_from_run_row(run_row: dict, dem_build: dict, rwin: int, true_dur: int):
    squad = json.loads(run_row["squad_json"]) if isinstance(run_row.get("squad_json"), str) else (run_row.get("squad") or [])
    diff = int(run_row.get("difficulty") or 0)
    round_num = int((dem_build or {}).get("round") or 0)
    boss_name = run_row.get("boss_name") or ("科里奥克奇（木偶王）" if rwin else (f"止步第 {round_num} 关" if round_num > 0 else "迷乱奇境"))
    total_dmg = int(run_row.get("total_damage") or 0)
    boss_dmg = int(run_row.get("total_boss_damage") or 0)
    st = int(run_row.get("start_time") or int(time.time()))
    dt_str = datetime.datetime.utcfromtimestamp(st + 8 * 3600).strftime("%Y-%m-%d")
    hero_ids = [int(x) for x in str(run_row.get("hero_ids") or "").split(",") if x.isdigit()]
    account_ids = [int(x) for x in str(run_row.get("account_ids") or "").split(",") if x.isdigit()]
    boss_str = f"纯Boss伤 {boss_dmg / 10000:.1f}万" if boss_dmg > 0 else (f"第 {round_num} 关" if round_num > 0 else "—")

    round_lbl = str(round_num) if round_num > 0 else "?"
    status_lbl = "通关" if rwin else f"败局（止步第 {round_lbl} 关）"
    return {
        "id": f"od-{run_row['match_id']}",
        "match_id": str(run_row["match_id"]),
        "matchId": str(run_row["match_id"]),
        "isLive": True,
        "parsed": True,
        "diffVerified": diff >= 1,
        "radiantWin": bool(rwin),
        "difficulty": diff,
        "insanity": max(0, diff - 5) if diff >= 6 else 0,
        "estTier": "",
        "diffLabel": f"难{diff}" if rwin else f"难{diff} · 败局复盘",
        "bracket": "10+" if diff >= 10 else ("6-9" if diff >= 6 else ("4-5" if diff >= 4 else "1-3")),
        "boss": boss_name,
        "clearTimeSec": true_dur,
        "clearTimeStr": fmt_dur(true_dur),
        "bossTimeSec": 9999,
        "bossTimeStr": boss_str,
        "totalDmgM": round(total_dmg / 1_000_000, 2) if total_dmg > 0 else 0,
        "totalBossDmg": boss_dmg,
        "totalHealing": int(run_row.get("total_healing") or 0),
        "totalDeaths": int(run_row.get("total_deaths") or 0),
        "avgRankTier": int(run_row.get("avg_rank_tier") or 0),
        "cluster": int(run_row.get("cluster") or 0),
        "heroIds": hero_ids,
        "accountIds": account_ids,
        "author": run_row.get("author") or "玩家1",
        "title": run_row.get("title") if rwin else f"难{diff} 败局复盘 · 止步第 {round_lbl} 关 · {run_row.get('author') or '玩家1'}",
        "source": "dem_analyzer",
        "startTime": st,
        "date": dt_str,
        "tags": ["官方 .dem 实证", "通关上榜" if rwin else f"败局复盘 · 第{round_lbl}关"],
        "summary": f"官方 .dem 实况解包 · 难 {diff} {status_lbl} · 用时 {fmt_dur(true_dur)}",
        "squad": squad,
        "has_build": bool(dem_build and dem_build.get("p")),
    }


def report_job(worker: WorkerClient, mid: str, status: str, note: str, diff: int = 0, rwin: int = 0, added_lb: int = 0, report_obj=None, verified_rows=None, run_rows=None, pi_rows=None, ca_rows=None, mb_rows=None):
    rep_str = json.dumps(report_obj, ensure_ascii=False, separators=(",", ":")) if report_obj else ""
    body = {
        "verified_matches": verified_rows or [],
        "runs": run_rows or [],
        "player_items": pi_rows or [],
        "crawler_accounts": ca_rows or [],
        "match_builds": mb_rows or [],
        "analyze_job": {
            "match_id": mid,
            "status": status,
            "difficulty": int(diff or 0),
            "radiant_win": int(rwin or 0),
            "added_to_leaderboard": int(added_lb or 0),
            "report_json": rep_str,
            "note": note[:260],
        },
    }
    return worker._req("POST", "/api/ingest/verified-batch", body=body, timeout=60)


def main():
    ap = argparse.ArgumentParser(description="Instant single-match Midway .dem analyzer & verifier")
    ap.add_argument("--match-id", required=True, help="8-12 digit Dota 2 match_id")
    ap.add_argument("--dem-diff", default="harvester/dem_diff/dem_diff", help="Path to dem_diff binary")
    ap.add_argument("--worker-base", default=os.environ.get("WORKER_BASE", "https://midway-leaderboard-api.cuteyouu.workers.dev"))
    ap.add_argument("--ingest-secret", default=os.environ.get("INGEST_SECRET", ""))
    args = ap.parse_args()

    mid = "".join(c for c in str(args.match_id) if c.isdigit())
    if len(mid) < 8 or len(mid) > 12 or int(mid) < MIN_MIDWAY_MATCH_ID:
        print(f"[Err] Invalid Midway match_id: {args.match_id}", flush=True)
        sys.exit(1)

    t0 = time.time()
    load_maps()
    dem_diff_bin = Path(args.dem_diff).resolve()
    worker = WorkerClient(args.worker_base, args.ingest_secret)
    od = PoliteODClient(max_calls=12, min_day_reserve=50)

    print(f"=== Instant Match Analyzer START | match_id={mid} ===", flush=True)

    # 1. Primary: Query Valve Steam GC DIRECTLY (returns BOTH full CMsgDOTAMatch + official replay_url in ~2-3s,
    #    ZERO OpenDota dependency, works 10s after game ends even if OpenDota is 404/429/500!)
    od_m = None
    replay_url = ""
    if os.environ.get("STEAM_GC_TOKENS", "").strip():
        print(f"[Steam GC Direct] Querying Valve GC for full match + replay_url of #{mid}...", flush=True)
        gc_map = resolve_gc_replay_urls([mid], lane="instant", max_per_account=3)
        gc_info = gc_map.get(mid) or {}
        if isinstance(gc_info.get("match"), dict) and gc_info["match"].get("match_id"):
            od_m = gc_info["match"]
            replay_url = gc_info.get("replay_url") or od_m.get("replay_url") or ""
            print(f"[Steam GC Direct] Resolved #{mid} in {gc_info.get('ms', 0)}ms (0 OpenDota calls!) -> {replay_url}", flush=True)

    # 2. Fallback: Fetch match from OpenDota only if Valve GC did not return full match details
    if not od_m:
        od_m_fb, st = od.get_json(f"/matches/{mid}")
        if st != "OK" or not isinstance(od_m_fb, dict) or not od_m_fb.get("match_id"):
            msg = f"未在 Valve GC 或 OpenDota 找到对局 #{mid}（可能是刚打完尚未落盘、录像已过 14 天保留期，或编号有误）。"
            print(f"[Error] {msg} (st={st})", flush=True)
            report_job(worker, mid, "error", msg)
            return
        od_m = od_m_fb
        replay_url = replay_url or od_m.get("replay_url") or ""

    players = od_m.get("players") or []
    hero_ids = [int(p.get("hero_id") or 0) for p in players]
    if od_m.get("game_mode") != 19 or len(players) != 4 or any(h not in HERO_ID_TO_SLUG for h in hero_ids):
        msg = f"对局 #{mid} 不是 4 人迷乱奇境（Midway of Madness）标准对局（game_mode={od_m.get('game_mode')}, 人数={len(players)}）。"
        print(f"[Error] {msg}", flush=True)
        report_job(worker, mid, "error", msg)
        return

    # Always boost the 4 players into crawler_accounts so radar follows them
    ca_boost = []
    for p in players:
        aid = int(p.get("account_id") or 0)
        if 0 < aid < 4294967295:
            ca_boost.append({"account_id": aid, "priority": 25, "last_crawled_at": 0, "matches_found": 0})

    if not replay_url:
        msg = f"暂未能从 Valve GC 获取对局 #{mid} 的录像链接（可能刚打完尚未落盘或录像已过 7–14 天保留期），请 1 分钟后重试。"
        print(f"[Pending] {msg}", flush=True)
        report_job(worker, mid, "pending_parse", msg, rwin=1 if od_m.get("radiant_win") else 0, ca_rows=ca_boost)
        return

    # 3. Unpack official Valve .dem replay with full build & exact combat-log damage!
    print(f"[dem_diff] Unpacking #{mid} from {replay_url} ...", flush=True)
    dem = extract_replay_difficulty(dem_diff_bin, mid, replay_url, full_build=True)
    rdiff = int(dem.get("difficulty") or 0) if dem.get("ok") else 0
    if rdiff < 1:
        err_detail = dem.get("error") or "录像文件已过期或未能读出官方难度"
        msg = f"对局 #{mid} 录像解包失败：{err_detail}（Valve 录像一般仅保留约 7–14 天）。"
        print(f"[Error] {msg}", flush=True)
        report_job(worker, mid, "error", msg, rwin=1 if od_m.get("radiant_win") else 0, ca_rows=ca_boost)
        return

    b_obj = dem.get("build") if isinstance(dem.get("build"), dict) else {}
    b_json = json.dumps(b_obj, ensure_ascii=False, separators=(",", ":")) if b_obj.get("p") else ""
    rwin = 1 if od_m.get("radiant_win") else 0
    true_dur = int(od_m.get("duration") or 0)

    # 4. Build verified_match / run / player_items / frontend report (supporting BOTH Win & Loss!)
    verified_rows = []
    run_rows = []
    pi_rows = []
    mb_rows = [{"match_id": mid, "builds_json": b_json}] if b_json else []
    ca_rows = list(ca_boost)

    parsed_real = parse_verified_match(od_m, rdiff, dem_build=b_obj)
    if parsed_real:
        verified_rows.append(parsed_real["verified_match"])
        if parsed_real.get("run"):
            run_rows.append(parsed_real["run"])
        pi_rows.extend(parsed_real.get("player_items") or [])
        ca_rows.extend(parsed_real.get("crawler_accounts") or [])

    # Build rich frontend report_run (works even for losses or short wipes!)
    if parsed_real and parsed_real.get("run"):
        report_obj = build_frontend_report_from_run_row(parsed_real["run"], b_obj, rwin=1, true_dur=true_dur)
    else:
        od_sim = dict(od_m)
        od_sim["radiant_win"] = True
        if int(od_sim.get("duration") or 0) < 600:
            od_sim["duration"] = 600
        sim_parsed = parse_verified_match(od_sim, rdiff, dem_build=b_obj)
        if sim_parsed and sim_parsed.get("run"):
            report_obj = build_frontend_report_from_run_row(sim_parsed["run"], b_obj, rwin=rwin, true_dur=true_dur)
        else:
            report_obj = None

    added_lb = 1 if (rwin == 1 and len(run_rows) > 0) else 0
    round_num = int(b_obj.get("round") or 0)
    if added_lb:
        note = f"官方 .dem 实证通过：难 {rdiff} 通关 ✓，已自动录入全球排行榜并解包全部纪念品与强化宝石！"
    elif rwin == 1:
        note = f"官方 .dem 解包完成：难 {rdiff} 胜局（时长 {fmt_dur(true_dur)}），已生成完整复盘战报！"
    else:
        note = f"官方 .dem 解包完成：难 {rdiff} 败局复盘（止步第 {round_num or '?'} 关），已计入实证胜率大数据且不混入通关榜！"

    resp = report_job(
        worker,
        mid,
        status="done",
        note=note,
        diff=rdiff,
        rwin=rwin,
        added_lb=added_lb,
        report_obj=report_obj,
        verified_rows=verified_rows,
        run_rows=run_rows,
        pi_rows=pi_rows,
        ca_rows=ca_rows,
        mb_rows=mb_rows,
    )
    elapsed = time.time() - t0
    print(
        f"=== Instant Match Analyzer DONE in {elapsed:.1f}s | #{mid} 难{rdiff} win={rwin} "
        f"added_lb={added_lb} build={len(b_json)}B ok={resp.get('ok')} ===",
        flush=True,
    )
    if verified_rows:
        try:
            pro_path = Path(__file__).resolve().parent.parent / "data" / "pro_players.json"
            if pro_path.exists():
                pro_list = json.loads(pro_path.read_text(encoding="utf-8")).get("players") or []
                pro_aids = {int(x.get("account_id") or 0) for x in pro_list}
                touched = {int(pi.get("account_id") or 0) for pi in pi_rows}
                if touched & pro_aids:
                    rp = worker.refresh_pro_leaderboard(pro_list)
                    print(f"  [Pro Leaderboard Instant Refresh] ok={rp.get('ok')} verified={rp.get('verified_pros')}", flush=True)
        except Exception as e:
            print(f"  [Warn] Pro leaderboard instant refresh skipped: {e}", flush=True)


if __name__ == "__main__":
    main()
