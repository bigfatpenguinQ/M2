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
    NON_ENEMY_KILL_TARGETS,
    TRUE_BOSS_UNITS,
    PoliteODClient,
    WorkerClient,
    extract_replay_difficulty,
    load_maps,
    normalize_item_key,
    parse_verified_match,
    resolve_gc_replay_urls,
    sanitize_player_name,
)

MIN_MIDWAY_MATCH_ID = 9000000000


def fmt_dur(sec: int) -> str:
    sec = max(0, int(sec or 0))
    return f"{sec // 60}:{sec % 60:02d}"


def build_loss_or_short_run_row(od_match: dict, replay_diff: int, dem_build: dict, rwin: int, true_dur: int):
    """
    Build a frontend-compatible run_row for losses or short (<600s) wipes directly from
    od_match + dem_build, WITHOUT simulating radiant_win=True or forcing Cogliacci as boss.
    """
    players = od_match.get("players") or []
    if len(players) != 4:
        return None
    hero_ids = [int(p.get("hero_id") or 0) for p in players]
    if any(h not in HERO_ID_TO_SLUG for h in hero_ids):
        return None

    mid = str(od_match["match_id"])
    start_time = int(od_match.get("start_time") or int(time.time()))
    parsed = 1 if od_match.get("version") else 0

    detected_aghanim = bool(isinstance(dem_build, dict) and dem_build.get("boss") == "aghanim")
    detected_cogliacci = bool(isinstance(dem_build, dict) and dem_build.get("boss") == "cogliacci")
    dem_players = (dem_build.get("p") or []) if isinstance(dem_build, dict) else []
    dem_by_hero = {str(bp.get("h") or ""): bp for bp in dem_players if isinstance(bp, dict) and bp.get("h")}
    dem_by_slot = {int(bp.get("s")): bp for bp in dem_players if isinstance(bp, dict) and bp.get("s") is not None}
    dem_has_dmg = any(int(bp.get("d") or 0) > 0 for bp in dem_players if isinstance(bp, dict))
    if dem_has_dmg:
        parsed = 1

    team_total_dmg = 0
    team_boss_dmg = 0
    team_deaths = 0
    team_healing = 0
    account_ids = []
    rank_tiers = []
    squad_raw = []

    for idx, p in enumerate(players):
        hid = int(p.get("hero_id") or 0)
        slug = HERO_ID_TO_SLUG.get(hid, f"hero_{hid}")
        dp = dem_by_hero.get(slug) or dem_by_slot.get(idx) or {}
        aid = int(p.get("account_id") or 0)
        if not (0 < aid < 4294967295):
            dem_aid = int(dp.get("aid") or 0)
            if 0 < dem_aid < 4294967295:
                aid = dem_aid
        if 0 < aid < 4294967295:
            account_ids.append(aid)
        rt = int(p.get("rank_tier") or 0)
        if rt > 0:
            rank_tiers.append(rt)

        items = []
        for i in range(6):
            k = normalize_item_key(p.get(f"item_{i}"))
            if k and k not in items:
                items.append(k)
        backpack = []
        for i in range(3):
            k = normalize_item_key(p.get(f"backpack_{i}"))
            if k and k not in backpack:
                backpack.append(k)

        dmg_obj = p.get("damage") if isinstance(p.get("damage"), dict) else {}
        p_dmg = 0
        p_boss_dmg = 0
        for target, val in dmg_obj.items():
            low = str(target).lower()
            if low.startswith("npc_dota_hero_"):
                continue
            n = int(val or 0)
            p_dmg += n
            if low == "npc_dota_boss_aghanim":
                detected_aghanim = True
            elif low == "npc_dota_boss_cogliacci":
                detected_cogliacci = True
            if low in TRUE_BOSS_UNITS:
                p_boss_dmg += n
        if dem_has_dmg and dp:
            p_dmg = int(dp.get("d") or 0)
            p_boss_dmg = int(dp.get("bd") or 0)
        team_total_dmg += p_dmg
        team_boss_dmg += p_boss_dmg

        deaths = int(p.get("deaths") or 0)
        raw_last_hits = int(p.get("last_hits") or 0)
        crates = 0
        dem_kills = int(dp.get("k") or 0) if dp else 0
        dem_crates = int(dp.get("cr") or 0) if dp else 0
        if dp and (dem_kills > 0 or dem_crates > 0):
            last_hits = dem_kills
            crates = dem_crates
        else:
            killed_obj = p.get("killed") if isinstance(p.get("killed"), dict) else {}
            if killed_obj:
                crates = sum(int(v or 0) for k, v in killed_obj.items() if str(k).lower() in NON_ENEMY_KILL_TARGETS)
                last_hits = max(0, raw_last_hits - crates)
            else:
                last_hits = raw_last_hits
        hero_healing = int(dp.get("hl") or 0) or int(p.get("hero_healing") or 0)
        level = int(p.get("level") or 0)
        net_worth = int(dp.get("nw") or 0) or int(p.get("net_worth") or 0)
        total_gold = int(dp.get("tg") or 0) or int(p.get("total_gold") or 0)
        gold_spent = int(dp.get("gs") or 0) or int(p.get("gold_spent") or 0)
        gpm = int(p.get("gold_per_min") or 0)
        if not total_gold and gpm > 0 and true_dur > 0:
            total_gold = round(gpm * true_dur / 60)
        xpm = int(p.get("xp_per_min") or 0)
        pslot = int(p.get("player_slot") if p.get("player_slot") is not None else idx)
        shard = bool(p.get("aghanims_shard"))
        scepter = bool(p.get("aghanims_scepter"))
        team_deaths += deaths
        team_healing += hero_healing

        relics = []
        relic_seen = set()

        def scan_keys(obj):
            if not isinstance(obj, dict):
                return
            for k in obj.keys():
                if "dark_carnival_relic_" in str(k):
                    kk = k if str(k).startswith("item_") else f"item_{k}"
                    if kk not in relic_seen:
                        relic_seen.add(kk)
                        relics.append(kk)

        # Prefer .dem chronological acquisition order (`dp.r`), then OpenDota purchase_log, then key scans
        for rk in (dp.get("r") or []):
            k = str(rk or "")
            if k:
                kk = k if k.startswith("item_") else f"item_dark_carnival_relic_{k}" if not k.startswith("dark_carnival_relic_") else f"item_{k}"
                if kk not in relic_seen:
                    relic_seen.add(kk)
                    relics.append(kk)
        for pl in p.get("purchase_log") or []:
            if isinstance(pl, dict):
                k = str(pl.get("key") or "")
                if "dark_carnival_relic_" in k:
                    kk = k if k.startswith("item_") else f"item_{k}"
                    if kk not in relic_seen:
                        relic_seen.add(kk)
                        relics.append(kk)
        scan_keys(p.get("damage_inflictor"))
        scan_keys(p.get("ability_uses"))
        scan_keys(p.get("item_uses"))

        raw_pname = p.get("personaname") or dp.get("nm")
        pname = sanitize_player_name(raw_pname, f"玩家{idx + 1}")
        squad_raw.append(
            {
                "slug": slug,
                "hero_id": hid,
                "account_id": aid if 0 < aid < 4294967295 else None,
                "player_slot": pslot,
                "name": pname,
                "role": pname,
                "isAuthor": idx == 0,
                "level": level,
                "net_worth": net_worth,
                "total_gold": total_gold,
                "gold_spent": gold_spent,
                "gpm": gpm,
                "xpm": xpm,
                "deaths": deaths,
                "last_hits": last_hits,
                "crates": crates,
                "backpack": backpack,
                "shard": shard,
                "scepter": scepter,
                "rawDmg": p_dmg,
                "rawBossDmg": p_boss_dmg,
                "rawHealing": hero_healing,
                "dmgKeysCount": (1 if dem_has_dmg else len(dmg_obj)),
                "dmgFromDem": bool(dem_has_dmg),
                "healing": f"{hero_healing:,}",
                "kd": f"{last_hits} 击杀 / {deaths} 死",
                "items": items,
                "souvenirs": relics[:6],
            }
        )

    others_have_dmg = any(p["player_slot"] != 0 and p["rawDmg"] > 0 for p in squad_raw)
    squad = []
    for p in squad_raw:
        slot0_unparsed = bool(parsed and not p.get("dmgFromDem") and p["player_slot"] == 0 and p["dmgKeysCount"] == 0 and others_have_dmg)
        pct = f" ({p['rawDmg'] / team_total_dmg * 100:.1f}%)" if (team_total_dmg > 0 and p["rawDmg"] > 0) else ""
        bpct = f" ({p['rawBossDmg'] / team_boss_dmg * 100:.1f}%)" if (team_boss_dmg > 0 and p["rawBossDmg"] > 0) else ""
        if slot0_unparsed:
            td_s = "未记录(槽位0限制)"
            bd_s = "未记录"
            aug = f"OpenDota 解析已知限制：1号位(slot=0)伤害明细未上报 · 治疗 {p['healing']} · 累计金币 {p['total_gold']:,}"
        elif parsed:
            td_s = f"{p['rawDmg']:,}{pct}" if p["rawDmg"] > 0 else "0"
            bd_s = f"{p['rawBossDmg']:,}{bpct}" if p["rawBossDmg"] > 0 else "—"
            src_lbl = "官方 .dem 实况解包" if p.get("dmgFromDem") else "OpenDota 自动解析"
            aug = f"{src_lbl}：总伤害 {p['rawDmg']:,} · 真Boss伤 {p['rawBossDmg']:,} · 治疗 {p['healing']}"
        else:
            td_s = "等待深度解析"
            bd_s = "—"
            aug = f"已核验对局与成型装备 · 治疗 {p['healing']} · 累计金币 {p['total_gold']:,}"

        squad.append(
            {
                "slug": p["slug"],
                "hero_id": p["hero_id"],
                "account_id": p["account_id"],
                "player_slot": p["player_slot"],
                "name": p["name"],
                "role": p["role"],
                "isAuthor": p["isAuthor"],
                "level": p["level"],
                "net_worth": p["net_worth"],
                "total_gold": p["total_gold"],
                "gold_spent": p["gold_spent"],
                "gpm": p["gpm"],
                "xpm": p["xpm"],
                "deaths": p["deaths"],
                "last_hits": p["last_hits"],
                "crates": p["crates"],
                "backpack": p["backpack"],
                "shard": p["shard"],
                "scepter": p["scepter"],
                "slot0_unparsed": slot0_unparsed,
                "rawDmg": p["rawDmg"],
                "rawBossDmg": p["rawBossDmg"],
                "rawHealing": p["rawHealing"],
                "totalDmg": td_s,
                "bossDmg": bd_s,
                "healing": p["healing"],
                "kd": p["kd"],
                "items": p["items"],
                "souvenirs": p["souvenirs"],
                "augments": aug,
            }
        )

    if detected_aghanim:
        boss_name = "阿哈利姆（隐藏关）"
    elif detected_cogliacci or rwin:
        boss_name = "科里奥克奇（木偶王）"
    else:
        boss_name = ""

    author = squad[0]["name"] if squad else "实况车队"
    avg_rt = int(od_match.get("avg_rank_tier") or 0)
    if not avg_rt and rank_tiers:
        avg_rt = round(sum(rank_tiers) / len(rank_tiers))
    return {
        "match_id": mid,
        "difficulty": int(replay_diff),
        "boss_name": boss_name,
        "duration_sec": true_dur,
        "start_time": start_time,
        "total_damage": team_total_dmg,
        "total_boss_damage": team_boss_dmg,
        "total_deaths": team_deaths,
        "total_healing": team_healing,
        "avg_rank_tier": avg_rt,
        "cluster": int(od_match.get("cluster") or 0),
        "radiant_win": rwin,
        "hero_ids": f",{','.join(str(h) for h in hero_ids)},",
        "account_ids": f",{','.join(str(a) for a in account_ids)}," if account_ids else "",
        "title": f"难{replay_diff} · {author} 实况通关" if rwin else "",
        "author": author,
        "parsed": parsed,
        "squad": squad,
    }


def build_frontend_report_from_run_row(run_row: dict, dem_build: dict, rwin: int, true_dur: int):
    squad = json.loads(run_row["squad_json"]) if isinstance(run_row.get("squad_json"), str) else (run_row.get("squad") or [])
    diff = int(run_row.get("difficulty") or 0)
    round_num = int((dem_build or {}).get("round") or 0)
    raw_boss = str(run_row.get("boss_name") or "").strip()
    if rwin:
        boss_name = raw_boss or "科里奥克奇（木偶王）"
    else:
        boss_name = raw_boss or (f"止步第 {round_num} 关" if round_num > 0 else "迷乱奇境")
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
        "parsed": bool(run_row.get("parsed") or (dem_build and dem_build.get("p"))),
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

    # Build rich frontend report_run (works for wins, losses, and short wipes without simulating wins!)
    if parsed_real and parsed_real.get("run"):
        report_obj = build_frontend_report_from_run_row(parsed_real["run"], b_obj, rwin=1, true_dur=true_dur)
    else:
        fallback_run = build_loss_or_short_run_row(od_m, rdiff, b_obj, rwin=rwin, true_dur=true_dur)
        report_obj = (
            build_frontend_report_from_run_row(fallback_run, b_obj, rwin=rwin, true_dur=true_dur)
            if fallback_run
            else None
        )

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
