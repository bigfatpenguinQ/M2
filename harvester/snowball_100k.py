#!/usr/bin/env python3
"""
Midway of Madness 100,000-Match Replay-Verified Snowball Harvester.

Works identically on macOS and GitHub Actions Ubuntu runners:
1. Stateless startup sync from Worker (/api/export/verified + /api/crawler/high-diff-seeds).
2. Dual candidate discovery capturing BOTH Wins & Losses:
   - High-Diff 2-Hop Social Graph (/api/players/{aid}/matches) starting from 难21..难7 players
     plus live mid-run 2-hop teammate expansion when new 难8+ matches are found.
   - Balanced All-Difficulty Sampling (/api/explorer on public_matches, game_mode=19, 4-player).
3. Polite rate-limited OpenDota hydration + 12-thread parallel `dem_diff` (HTTP 206 + zstd)
   extracting exact official Valve difficulty (难1..难N = m_nCustomGameDifficulty, 1-based),
   true-Boss-only damage (strict 9-boss whitelist), and 4-player items.
4. Incremental batch ingestion to D1 every 40 verified matches via POST /api/ingest/verified-batch.
5. Full 100k-scale per-difficulty Win/Loss meta recomputation (`by_difficulty` & `verified_progress`)
   pushed via POST /api/meta/put-snapshot.
"""

import argparse
import html
import json
import os
import re
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO_ROOT = HERE.parent.parent
MAPS_JS = (
    (HERE / "maps.js")
    if (HERE / "maps.js").exists()
    else (REPO_ROOT / "cf_worker" / "src" / "maps.js")
)
LOCAL_REPLAY_DIR = Path(os.environ.get("DOTA_REPLAY_DIR", "")) if os.environ.get("DOTA_REPLAY_DIR") else Path("/nonexistent_local_replays")

OD_BASE = "https://api.opendota.com/api"
OD_HDR = {"User-Agent": "dota2midway-snowball100k/1.0 (polite-rate-limited; replay-verified)"}
MIN_MIDWAY_MATCH_ID = 9000000000
# Dec 10, 2026 00:00:00 UTC — post-patch when 难6..难25 unlocked & Valve .dem replays are live
DEFAULT_MIN_START_TIME = 1796860800
TARGET_VERIFIED_MATCHES = 200000

# Final boss whitelist (matches dem_diff/main.go exact final-boss damage: Cogliacci & Aghanim)
TRUE_BOSS_UNITS = {
    "npc_dota_boss_cogliacci",
    "npc_dota_boss_aghanim",
}

# Non-monster destructibles / props / cages / wards that Dota 2 includes in raw last_hits
# but the Midway in-game scoreboard excludes from Kills (matches dem_diff/main.go).
NON_ENEMY_KILL_TARGETS = {
    "npc_dota_crate",
    "npc_dota_vase",
    "npc_dota_dark_carnival_rescue_prison",
    "npc_dota_dark_carnival_elite_chest",
    "npc_dota_cogliacci_weak_man_tonic_vessel",
    "npc_dota_cogliacci_summon_box",
    "npc_dota_dark_carnival_gaoler_lamp",
    "npc_dota_dark_carnival_undying_clown_tombstone",
    "npc_dota_dark_carnival_zealot_mound",
    "npc_dota_boss_aghanim_crystal",
    "npc_dota_lich_ice_spire",
    "npc_dota_pugna_nether_ward",
    "npc_dota_dark_carnival_shrine",
    "npc_dota_dark_carnival_retrieval_object",
}

IGNORED_META_ITEMS = {
    "",
    "item_ability_base",
    "item_dark_carnival_souvenir_activator",
    "item_dark_carnival_health_potion",
    "item_dark_carnival_mana_potion",
    "item_dark_carnival_fragile_egg",
    "item_dark_carnival_huge_stuffed_animal",
    "item_dark_carnival_tome_of_aghanim",
    "item_dark_carnival_scroll_of_aghanim",
    "item_tpscroll",
    "item_tango",
    "item_tango_single",
    "item_flask",
    "item_clarity",
    "item_enchanted_mango",
    "item_faerie_fire",
    "item_branches",
    "item_dust",
    "item_smoke_of_deceit",
    "item_ward_observer",
    "item_ward_sentry",
    "item_ward_dispenser",
    "item_aegis",
    "item_cheese",
    "item_refresher_shard",
    "item_infused_raindrop",
    "item_blood_grenade",
}


def load_maps():
    txt = MAPS_JS.read_text(encoding="utf-8")
    m_hero = re.search(r"export const HERO_ID_TO_SLUG = (\{.*?\});", txt, re.S)
    m_item = re.search(r"export const ITEM_ID_TO_KEY = (\{.*?\});", txt, re.S)
    hero_map = {int(k): v for k, v in json.loads(m_hero.group(1)).items()}
    item_map = {int(k): v for k, v in json.loads(m_item.group(1)).items()}
    return hero_map, item_map


HERO_ID_TO_SLUG, ITEM_ID_TO_KEY = load_maps()


def normalize_item_key(raw_id):
    if raw_id is None:
        return ""
    if isinstance(raw_id, str) and raw_id.startswith("item_"):
        k = raw_id.strip()
        if k in ("item_dark_carnival_souvenir_activator", "item_ability_base"):
            return ""
        return k
    try:
        n = int(raw_id)
    except (TypeError, ValueError):
        return ""
    if n <= 0:
        return ""
    k = ITEM_ID_TO_KEY.get(n, "")
    if not k or k in ("item_dark_carnival_souvenir_activator", "item_ability_base"):
        return ""
    return k


def sanitize_player_name(raw, fallback="匿名玩家"):
    if not raw or not isinstance(raw, str):
        return fallback
    s = html.unescape(raw)
    s = re.sub(r"[\x00-\x1f\x7f-\x9f]", "", s)
    if re.match(r"^<\s*blank\s*>$", s.strip(), re.I):
        return fallback
    s = re.sub(r"[<>]", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    if not s or re.match(r"^blank$", s, re.I):
        return fallback
    return s[:32]


class WorkerClient:
    def __init__(self, base_url: str, secret: str):
        self.base_url = base_url.rstrip("/")
        self.secret = secret

    def _req(self, method: str, path: str, body=None, timeout=60):
        url = f"{self.base_url}{path}"
        headers = {
            "User-Agent": "dota2midway-snowball100k/1.0",
            "X-Ingest-Secret": self.secret,
        }
        data = None
        if body is not None:
            data = json.dumps(body, ensure_ascii=False).encode("utf-8")
            headers["Content-Type"] = "application/json"

        last_err = None
        for attempt in range(4):
            req = urllib.request.Request(url, data=data, headers=headers, method=method)
            try:
                with urllib.request.urlopen(req, timeout=timeout) as r:
                    return json.loads(r.read().decode("utf-8"))
            except urllib.error.HTTPError as e:
                err_txt = ""
                try:
                    err_txt = e.read().decode("utf-8", errors="ignore")[:300]
                except Exception:
                    pass
                last_err = f"HTTP {e.code}: {err_txt}"
                if e.code in (400, 401, 403, 404):
                    raise RuntimeError(f"Worker {method} {path} failed: {last_err}")
                time.sleep(2 * (attempt + 1))
            except Exception as e:
                last_err = str(e)
                time.sleep(2 * (attempt + 1))
        raise RuntimeError(f"Worker {method} {path} failed after retries: {last_err}")

    def export_all_verified(self, ids_only: bool = False):
        verified = {}
        after_id = ""
        limit = 10000 if ids_only else 5000
        while True:
            qs = f"limit={limit}"
            if after_id:
                qs += f"&after_match_id={after_id}"
            else:
                qs += "&after_match_id="
            if ids_only:
                qs += "&ids_only=1"
            res = self._req("GET", f"/api/export/verified?{qs}", timeout=60)
            rows = res.get("rows") or []
            if ids_only:
                for mid in rows:
                    m_s = str(mid or "")
                    if m_s:
                        verified[m_s] = {"match_id": m_s}
            else:
                for row in rows:
                    mid = str(row.get("match_id") or "")
                    if mid:
                        verified[mid] = row
            next_id = str(res.get("next_match_id") or "")
            if not res.get("has_more") or not rows or not next_id or next_id == after_id:
                break
            after_id = next_id
        return verified

    def get_high_diff_seeds(self, limit=200):
        return self._req("GET", f"/api/crawler/high-diff-seeds?limit={limit}", timeout=30)

    def get_lfg_watchlist(self):
        return self._req("GET", "/api/lfg/watchlist", timeout=30)

    def get_missing_builds(self, limit=60):
        return self._req("GET", f"/api/crawler/missing-builds?limit={limit}", timeout=30)

    def ingest_batch(self, verified_matches, runs, player_items, crawler_accounts, match_builds=None):
        match_builds = match_builds or []
        if not (verified_matches or runs or player_items or crawler_accounts or match_builds):
            return {"ok": True, "ingested": {}}
        return self._req(
            "POST",
            "/api/ingest/verified-batch",
            body={
                "verified_matches": verified_matches,
                "runs": runs,
                "player_items": player_items,
                "crawler_accounts": crawler_accounts,
                "match_builds": match_builds,
            },
            timeout=60,
        )

    def get_snapshot(self, key: str):
        try:
            res = self._req("GET", f"/api/meta/get-snapshot?key={urllib.parse.quote(key)}", timeout=30)
            return res.get("payload") if isinstance(res, dict) else None
        except Exception:
            return None

    def put_snapshot(self, key: str, payload: dict, sample_matches: int):
        return self._req(
            "POST",
            "/api/meta/put-snapshot",
            body={
                "key": key,
                "payload": payload,
                "sample_matches": int(sample_matches),
            },
            timeout=60,
        )

    def put_snapshots_batch(self, items: list):
        if not items:
            return {"ok": True, "count": 0}
        return self._req(
            "POST",
            "/api/meta/put-snapshots-batch",
            body={"snapshots": items},
            timeout=60,
        )

    def refresh_pro_leaderboard(self, players: list):
        return self._req(
            "POST",
            "/api/meta/refresh-pro-leaderboard",
            body={"players": players},
            timeout=60,
        )


class PoliteODClient:
    def __init__(self, max_calls=800, min_day_reserve=40, min_interval=1.05):
        self.max_calls = max_calls
        self.min_day_reserve = min_day_reserve
        self.min_interval = min_interval
        self.last_call = 0.0
        self.rem_min = 60
        self.rem_day = 3000
        self.calls = 0
        self.stop_reason = ""

    def can_call(self):
        if self.calls >= self.max_calls:
            self.stop_reason = f"MAX_CALLS ({self.calls}/{self.max_calls})"
            return False
        if self.rem_day <= self.min_day_reserve:
            self.stop_reason = f"DAY_LIMIT (rem_day={self.rem_day} <= {self.min_day_reserve})"
            return False
        return True

    def post_parse_request(self, match_id: str, timeout=8):
        if not self.can_call():
            return False
        if self.rem_min <= 3:
            time.sleep(12)
            self.rem_min = 30
        dt = time.time() - self.last_call
        if dt < self.min_interval:
            time.sleep(self.min_interval - dt)
        self.last_call = time.time()
        req = urllib.request.Request(f"{OD_BASE}/request/{match_id}", data=b"", headers=OD_HDR, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                self.calls += 1
                rm = r.headers.get("X-Rate-Limit-Remaining-Minute")
                rd = r.headers.get("X-Rate-Limit-Remaining-Day")
                if rm is not None:
                    self.rem_min = int(rm)
                if rd is not None:
                    self.rem_day = int(rd)
                return True
        except Exception:
            return False

    def get_json(self, path, timeout=22):
        if not self.can_call():
            return None, self.stop_reason
        for attempt in range(4):
            if self.rem_min <= 3:
                print(f"  [OD] Minute quota low (rem_min={self.rem_min}), sleeping 12s...", flush=True)
                time.sleep(12)
                self.rem_min = 30
            dt = time.time() - self.last_call
            if dt < self.min_interval:
                time.sleep(self.min_interval - dt)
            self.last_call = time.time()
            req = urllib.request.Request(f"{OD_BASE}{path}", headers=OD_HDR)
            try:
                with urllib.request.urlopen(req, timeout=timeout) as r:
                    self.calls += 1
                    rm = r.headers.get("X-Rate-Limit-Remaining-Minute")
                    rd = r.headers.get("X-Rate-Limit-Remaining-Day")
                    if rm is not None:
                        try:
                            self.rem_min = int(rm)
                        except ValueError:
                            pass
                    if rd is not None:
                        try:
                            self.rem_day = int(rd)
                        except ValueError:
                            pass
                    return json.loads(r.read().decode("utf-8")), "OK"
            except urllib.error.HTTPError as e:
                rm = e.headers.get("X-Rate-Limit-Remaining-Minute") if e.headers else None
                rd = e.headers.get("X-Rate-Limit-Remaining-Day") if e.headers else None
                if rm is not None:
                    try:
                        self.rem_min = int(rm)
                    except ValueError:
                        pass
                if rd is not None:
                    try:
                        self.rem_day = int(rd)
                    except ValueError:
                        pass
                if e.code == 429:
                    if self.rem_day <= self.min_day_reserve:
                        self.stop_reason = f"DAY_LIMIT_429 (rem_day={self.rem_day})"
                        return None, self.stop_reason
                    wait = 15 * (attempt + 1)
                    print(
                        f"  [OD 429] backing off {wait}s (rem_min={self.rem_min}, rem_day={self.rem_day})...",
                        flush=True,
                    )
                    time.sleep(wait)
                    continue
                if e.code == 404:
                    return None, "404"
                return None, f"HTTP_{e.code}"
            except Exception as e:
                if attempt == 3:
                    return None, str(e)
                time.sleep(2 * (attempt + 1))
        return None, "RETRY_EXHAUSTED"


def resolve_gc_replay_urls(match_ids: list, lane: str = "all", max_per_account: int = 45, concurrency: int = 0) -> dict:
    """
    Batch-resolve official Valve replay URLs + FULL CMsgDOTAMatch details directly via Steam Dota 2 GC
    using harvester/gc_salt/gc_salt_resolver.mjs (reads STEAM_GC_TOKENS from env).
    Completely bypasses OpenDota's `event match cannot be parsed` block & OpenDota /matches rate limits!
    """
    clean_ids = []
    seen = set()
    for m in match_ids or []:
        s = "".join(c for c in str(m) if c.isdigit())
        if len(s) >= 8 and s not in seen:
            seen.add(s)
            clean_ids.append(s)
    if not clean_ids or not os.environ.get("STEAM_GC_TOKENS", "").strip():
        return {}

    resolver_js = Path(__file__).resolve().parent / "gc_salt" / "gc_salt_resolver.mjs"
    if not resolver_js.exists():
        print(f"[GC Salt] Resolver script not found at {resolver_js}", flush=True)
        return {}

    tmp_out = tempfile.NamedTemporaryFile(prefix="gc_salt_", suffix=".json", delete=False)
    tmp_out_path = tmp_out.name
    tmp_out.close()

    cmd = [
        "node",
        str(resolver_js),
        "--lane",
        lane,
        "--max-per-account",
        str(max(1, min(95, int(max_per_account or 45)))),
        "--out",
        tmp_out_path,
    ]
    if concurrency and int(concurrency) > 0:
        cmd.extend(["--concurrency", str(int(concurrency))])
    cmd.extend(["--matches", ",".join(clean_ids)])
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=260)
        if p.stderr:
            for line in p.stderr.strip().splitlines():
                print(f"  {line}", flush=True)
        raw_txt = ""
        if os.path.exists(tmp_out_path):
            with open(tmp_out_path, "r", encoding="utf-8") as fh:
                raw_txt = fh.read().strip()
        if not raw_txt:
            raw_txt = (p.stdout or "").strip()
        if not raw_txt:
            return {}
        data = json.loads(raw_txt.splitlines()[-1])
        matches_map = data.get("matches") if isinstance(data, dict) else {}
        resolved = {}
        expired_cnt = 0
        for mid, info in (matches_map or {}).items():
            if not isinstance(info, dict):
                continue
            if info.get("replay_expired"):
                expired_cnt += 1
                resolved[str(mid)] = {
                    "replay_expired": True,
                    "replay_state": int(info.get("replay_state") or 0),
                    "start_time": int(info.get("start_time") or 0),
                }
                continue
            if info.get("ok") and info.get("replay_url"):
                resolved[str(mid)] = info
        ok_cnt = sum(1 for v in resolved.values() if v.get("replay_url"))
        print(
            f"[GC Salt] Resolved {ok_cnt}/{len(clean_ids)} full Valve GC matches+replays "
            f"(expired={expired_cnt}, lane={lane})",
            flush=True,
        )
        return resolved
    except Exception as e:
        print(f"[GC Salt] Resolver error: {e}", flush=True)
        return {}
    finally:
        try:
            if os.path.exists(tmp_out_path):
                os.unlink(tmp_out_path)
        except Exception:
            pass


def resolve_gc_player_history(account_ids: list, lane: str = "instant", limit: int = 30, max_per_account: int = 20) -> dict:
    """
    Query Valve Dota 2 GC directly (CMsgDOTAGetPlayerMatchHistory, msg 7408, include_event_games=true)
    to fetch players' newest Midway (game_mode=19) matches WITHOUT OpenDota rate limits or indexing lag!
    Returns {str(account_id): [match_dict, ...]}.
    """
    clean_aids = []
    seen = set()
    for a in account_ids or []:
        s = "".join(c for c in str(a) if c.isdigit())
        if len(s) >= 4 and s not in seen:
            seen.add(s)
            clean_aids.append(s)
    if not clean_aids or not os.environ.get("STEAM_GC_TOKENS", "").strip():
        return {}

    resolver_js = Path(__file__).resolve().parent / "gc_salt" / "gc_salt_resolver.mjs"
    if not resolver_js.exists():
        return {}

    cmd = [
        "node",
        str(resolver_js),
        "--lane",
        lane,
        "--history-limit",
        str(max(5, min(60, int(limit or 30)))),
        "--max-per-account",
        str(max(1, min(60, int(max_per_account or 20)))),
        "--history-accounts",
        ",".join(clean_aids),
    ]
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
        if p.stderr:
            for line in p.stderr.strip().splitlines():
                print(f"  {line}", flush=True)
        out = (p.stdout or "").strip()
        if not out:
            return {}
        data = json.loads(out.splitlines()[-1])
        accts = data.get("accounts") if isinstance(data, dict) else {}
        out_map = {}
        total_m = 0
        for aid_s, info in (accts or {}).items():
            if isinstance(info, dict) and info.get("ok") and isinstance(info.get("matches"), list):
                out_map[str(aid_s)] = info["matches"]
                total_m += len(info["matches"])
        print(
            f"[GC History] Resolved {len(out_map)}/{len(clean_aids)} players directly from Valve GC ({total_m} Midway matches, lane={lane})",
            flush=True,
        )
        return out_map
    except Exception as e:
        print(f"[GC History] Resolver error: {e}", flush=True)
        return {}


class ValveSteamAPI:
    """
    Official Valve Steam Web API client (100,000 calls/day free, zero OpenDota dependency!).
    Reads STEAM_WEB_API_KEY from environment; never logs the key.
    Supports:
      - GetMatchHistory/v1 (instant player Midway match discovery + match_seq_num, 0 indexing lag)
      - GetMatchHistoryBySequenceNum/v1 (full match details + live global seq stream incl. 4-anon squads!)
      - GetPlayerSummaries/v0002 (batch live Steam nicknames & avatars)
    """

    BASE = "https://api.steampowered.com"

    def __init__(self, api_key: str = ""):
        self.key = (api_key or os.environ.get("STEAM_WEB_API_KEY") or "").strip()
        self.calls = 0
        self.last_call = 0.0
        self._lock = threading.Lock()

    @property
    def enabled(self) -> bool:
        return bool(self.key)

    def _get(self, path: str, params: dict, timeout: int = 15):
        if not self.key:
            return None
        with self._lock:
            dt = time.time() - self.last_call
            if dt < 0.09:
                time.sleep(0.09 - dt)
            self.last_call = time.time()
        q = dict(params or {})
        q["key"] = self.key
        url = f"{self.BASE}{path}?{urllib.parse.urlencode(q)}"
        req = urllib.request.Request(url, headers={"User-Agent": "dota2midway-valve/1.0"})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                with self._lock:
                    self.calls += 1
                return json.loads(r.read())
        except Exception:
            return None

    def get_player_summaries(self, account_ids: list) -> dict:
        """Batch fetch live Steam nicknames & avatars for up to 100 32-bit account IDs."""
        if not self.enabled or not account_ids:
            return {}
        sids = []
        for a in account_ids:
            try:
                ai = int(a)
                if 0 < ai < 4294967295:
                    sids.append(str(76561197960265728 + ai))
            except Exception:
                pass
        if not sids:
            return {}
        out = {}
        for i in range(0, len(sids), 100):
            chunk = sids[i : i + 100]
            d = self._get("/ISteamUser/GetPlayerSummaries/v0002/", {"steamids": ",".join(chunk)})
            for p in ((d or {}).get("response") or {}).get("players") or []:
                try:
                    aid = int(p["steamid"]) - 76561197960265728
                    out[aid] = {
                        "personaname": p.get("personaname") or "",
                        "avatar": p.get("avatarmedium") or p.get("avatar") or "",
                    }
                except Exception:
                    pass
        return out

    def get_player_history(self, account_id: int, limit: int = 40) -> list:
        """
        Fetch player's newest Midway of Madness matches directly from Valve GetMatchHistory/v1!
        Returns list of {match_id, match_seq_num, start_time, hero_id, lobby_type, players}.
        """
        if not self.enabled:
            return []
        d = self._get(
            "/IDOTA2Match_570/GetMatchHistory/v1/",
            {"account_id": int(account_id), "matches_requested": min(100, max(10, int(limit)))},
        )
        res = (d or {}).get("result") or {}
        if res.get("status") != 1:
            return []
        out = []
        for m in res.get("matches") or []:
            mid = int(m.get("match_id") or 0)
            pls = m.get("players") or []
            if mid < 9000000000:
                continue
            # Midway of Madness = 4-player event match (lobby_type=12, len(players)==4)
            if len(pls) != 4 and int(m.get("lobby_type") or 0) != 12:
                continue
            my_hero = 0
            for p in pls:
                if int(p.get("account_id") or 0) == int(account_id):
                    my_hero = int(p.get("hero_id") or 0)
                    break
            out.append(
                {
                    "match_id": str(mid),
                    "match_seq_num": int(m.get("match_seq_num") or 0),
                    "start_time": int(m.get("start_time") or 0),
                    "hero_id": my_hero,
                    "lobby_type": int(m.get("lobby_type") or 0),
                    "players": pls,
                }
            )
        return out

    def get_match_by_seq(self, match_seq_num: int, expected_match_id: str = "") -> dict:
        """
        Fetch full match detail (game_mode, duration, radiant_win, cluster, items, deaths, gpm)
        directly from Valve GetMatchHistoryBySequenceNum/v1 (works 100% even when GetMatchDetails 500s!).
        """
        if not self.enabled or not match_seq_num:
            return None
        d = self._get(
            "/IDOTA2Match_570/GetMatchHistoryBySequenceNum/v1/",
            {"start_at_match_seq_num": int(match_seq_num), "matches_requested": 3},
        )
        matches = ((d or {}).get("result") or {}).get("matches") or []
        target = None
        for m in matches:
            if expected_match_id and str(m.get("match_id") or "") == str(expected_match_id):
                target = m
                break
        if target is None and matches:
            target = matches[0]
        if not target:
            return None
        # Enrich player personanames via Valve GetPlayerSummaries
        aids = [int(p.get("account_id") or 0) for p in (target.get("players") or []) if 0 < int(p.get("account_id") or 0) < 4294967295]
        if aids:
            sums = self.get_player_summaries(aids)
            for p in target.get("players") or []:
                aid = int(p.get("account_id") or 0)
                if aid in sums and sums[aid].get("personaname"):
                    p["personaname"] = sums[aid]["personaname"]
        return target

    def sweep_latest_midway_wins(self, existing_ids: set, min_dur: int = 2340, pages: int = 40) -> list:
        """
        Sweep the LIVE global Dota 2 match sequence stream directly from Valve!
        Finds the latest global match_seq_num via GetMatchHistory/v1 (no account filter), then scans
        the newest ~(pages * 100) global matches (incl. 4-player all-hidden squads!).
        Scores matches using hero meta signatures so Diff 5 pubs NEVER crowd out Diff 35-70 contenders!
        """
        if not self.enabled:
            return []
        # High-diff meta hero IDs: LC(104), Kunkka(23), Snapfire(128), Kez(145), Marci(136), Muerta(138), Dazzle(50), Ursa(70), Troll(95)
        CORE_TRIAD = {104, 23, 128}
        HIGH_META = {104, 23, 128, 145, 136, 138, 50, 70, 95}
        m0 = []
        for _try in range(2):
            d0 = self._get("/IDOTA2Match_570/GetMatchHistory/v1/", {"matches_requested": 1})
            m0 = (((d0 or {}).get("result") or {}).get("matches") or [])
            if m0 and m0[0].get("match_seq_num"):
                break
            time.sleep(0.8)
        if not m0 or not m0[0].get("match_seq_num"):
            return []
        latest_seq = int(m0[0]["match_seq_num"])
        cur_seq = max(1, latest_seq - pages * 100)
        found = []
        non_meta_found = []
        loss_found = []
        seen = set()
        consecutive_empty = 0
        for _ in range(pages):
            d = self._get(
                "/IDOTA2Match_570/GetMatchHistoryBySequenceNum/v1/",
                {"start_at_match_seq_num": cur_seq, "matches_requested": 100},
            )
            ms = ((d or {}).get("result") or {}).get("matches") or []
            if not ms:
                consecutive_empty += 1
                if consecutive_empty >= 2:
                    break
                cur_seq += 100
                time.sleep(0.4)
                continue
            consecutive_empty = 0
            for m in ms:
                mid = str(m.get("match_id") or "")
                if not mid or mid in seen or mid in existing_ids:
                    continue
                pls = m.get("players") or []
                if int(m.get("game_mode") or 0) == 19 and len(pls) == 4:
                    dur = int(m.get("duration") or 0)
                    if m.get("radiant_win") and dur >= min_dur:
                        seen.add(mid)
                        hids = {int(p.get("hero_id") or 0) for p in pls}
                        triad_cnt = len(hids & CORE_TRIAD)
                        meta_cnt = len(hids & HIGH_META)
                        if triad_cnt >= 3 or (104 in hids and meta_cnt >= 3):
                            m["_radar_score"] = 36
                            found.append(m)
                        elif 104 in hids and meta_cnt >= 2 and dur >= 2520:
                            m["_radar_score"] = 31
                            found.append(m)
                        elif dur >= 2880:
                            m["_radar_score"] = 24
                            non_meta_found.append(m)
                    elif (not m.get("radiant_win")) and dur >= 1500:
                        seen.add(mid)
                        m["_radar_score"] = 22
                        loss_found.append(m)
            last_seq = int(ms[-1].get("match_seq_num") or 0)
            if last_seq <= cur_seq:
                break
            cur_seq = last_seq + 1
        # Keep all high-signal meta wins + up to 6 slowest off-meta wins + up to 12 deep-run losses (calibrates build winrates!)
        non_meta_found.sort(key=lambda x: -int(x.get("duration") or 0))
        loss_found.sort(key=lambda x: -int(x.get("duration") or 0))
        return found + non_meta_found[:6] + loss_found[:12]


def discover_from_valve_seeds(
    valve: ValveSteamAPI,
    seeds: list,
    existing_ids: set,
    min_start_time: int,
    max_players: int,
    limit_per_player: int = 30,
    already_crawled_aids: set = None,
    max_workers: int = 6,
):
    """
    Parallel ZERO-OpenDota player match discovery via official Valve GetMatchHistory/v1 (100k/day free!).
    Returns (fair_round_robin_queue, crawled_updates, players_scanned, total_found).
    Each queue entry is (seed_max_d, 1, start_time, 1800, match_id).
    Round-robin ordering guarantees every player's newest match #1 is resolved before any player's #2!
    """
    if not valve or not valve.enabled or not seeds:
        return [], [], 0, 0
    target_seeds = []
    seen_aids = set()
    for s in seeds:
        aid = int(s.get("account_id") or 0)
        if aid <= 0 or aid in seen_aids:
            continue
        if already_crawled_aids is not None and aid in already_crawled_aids:
            continue
        seen_aids.add(aid)
        target_seeds.append(s)
        if len(target_seeds) >= max_players:
            break
    if not target_seeds:
        return [], [], 0, 0

    now = int(time.time())
    per_seed_buckets = [None] * len(target_seeds)
    crawled_updates = []

    def scan_one(idx, s):
        aid = int(s["account_id"])
        rows = valve.get_player_history(aid, limit=limit_per_player)
        seed_d = int(s.get("max_difficulty") or 10)
        bucket = []
        for m in rows:
            mid = str(m.get("match_id") or "")
            st_t = int(m.get("start_time") or 0)
            if not mid.isdigit() or int(mid) < MIN_MIDWAY_MATCH_ID:
                continue
            if st_t and st_t < min_start_time:
                continue
            if mid in existing_ids:
                continue
            bucket.append((seed_d, 1, st_t, 1800, mid))
        bucket.sort(key=lambda x: -x[2])
        return idx, s, bucket, len(rows)

    with ThreadPoolExecutor(max_workers=max_workers) as ex:
        futs = [ex.submit(scan_one, i, s) for i, s in enumerate(target_seeds)]
        for f in as_completed(futs):
            try:
                idx, s, bucket, raw_cnt = f.result()
            except Exception:
                continue
            aid = int(s["account_id"])
            if already_crawled_aids is not None:
                already_crawled_aids.add(aid)
            per_seed_buckets[idx] = bucket
            crawled_updates.append(
                {
                    "account_id": aid,
                    "priority": int(s.get("priority") or 16),
                    "last_crawled_at": now,
                    "matches_found": max(int(s.get("matches_found") or 0), raw_cnt),
                }
            )

    # Fair round-robin interleave: every player's newest match first (preserving target_seeds priority order!)
    rr_queue = []
    seen_mids = set()
    max_depth = max((len(b) for b in per_seed_buckets if b), default=0)
    for depth in range(max_depth):
        for b in per_seed_buckets:
            if b and depth < len(b):
                item = b[depth]
                if item[4] not in seen_mids:
                    seen_mids.add(item[4])
                    rr_queue.append(item)

    return rr_queue, crawled_updates, len(target_seeds), len(rr_queue)


def discover_global_high_diff_sweep(od, existing_ids: set, unparsed_high_queue: list, lookback_hours: int = 12, min_dur: int = 2340, limit: int = 36) -> int:
    """
    Global All-Region High-Diff Midway Sweep (catches brand-new stacks across CN/EU/CIS/NA/SEA/SA!):
    1. Primary: Valve Official GetMatchHistoryBySequenceNum (4,000 newest global matches, hero-scored, catches 4-hidden squads!).
    2. Secondary A: OpenDota Explorer Meta-Comp Sweep (last 12h, 40m-90m, newest LC+Kunkka+Snapfire/Kez/Marci/Muerta clears globally!).
    3. Secondary B: OpenDota Explorer Off-Meta High-Rank Sweep (last 12h, 42m-90m, avg_rank_tier >= 68, catches brand-new non-meta comps!).
    """
    added = 0
    seen_local = set()

    # 1. Valve Official Live Sequence Sweep (ZERO OpenDota dependency, 1-minute fresh, hero-scored!)
    valve = ValveSteamAPI()
    if valve.enabled:
        try:
            v_wins = valve.sweep_latest_midway_wins(existing_ids, min_dur=min_dur, pages=40)
            v_win_cnt = 0
            v_loss_cnt = 0
            for m in v_wins:
                mid = str(m.get("match_id") or "")
                if not mid or mid in seen_local:
                    continue
                seen_local.add(mid)
                dur = int(m.get("duration") or 0)
                st_t = int(m.get("start_time") or 0)
                is_w = 1 if m.get("radiant_win") else 0
                if is_w:
                    v_win_cnt += 1
                else:
                    v_loss_cnt += 1
                pseudo_seed = int(m.get("_radar_score") or (28 if dur >= 2640 else 24))
                unparsed_high_queue.append((pseudo_seed, is_w, st_t, dur, mid))
                added += 1
            print(
                f"[Valve Global Seq Sweep] Scanned latest 4,000 global matches directly from Valve -> "
                f"found {v_win_cnt} high-signal {min_dur//60}m+ wins + {v_loss_cnt} deep-run losses (incl. 4-hidden squads!)",
                flush=True,
            )
        except Exception as e:
            print(f"  [Warn] Valve seq sweep skipped: {e}", flush=True)

    # 2. Complement with surgical Global Explorer sweeps (covers 100% of ALL regions over last 12h!)
    if not od.can_call():
        return added
    since_ts = int(time.time()) - lookback_hours * 3600
    explorer_sweeps = [
        (
            "Meta-Comp Global",
            36,
            1,
            (
                f"SELECT match_id, start_time, duration, cluster, avg_rank_tier FROM public_matches "
                f"WHERE game_mode = 19 AND array_length(radiant_team, 1) = 4 "
                f"AND radiant_win = true AND start_time >= {since_ts} "
                f"AND duration BETWEEN 2460 AND 5400 "
                f"AND radiant_team @> ARRAY[104] "
                f"AND ((radiant_team @> ARRAY[23, 128]) OR (radiant_team @> ARRAY[23, 145]) "
                f"OR (radiant_team @> ARRAY[128, 145]) OR (radiant_team @> ARRAY[23, 136]) "
                f"OR (radiant_team @> ARRAY[23, 138])) "
                f"ORDER BY match_id DESC LIMIT {max(30, limit)}"
            ),
        ),
        (
            "Off-Meta High-Rank",
            32,
            1,
            (
                f"SELECT match_id, start_time, duration, cluster, avg_rank_tier FROM public_matches "
                f"WHERE game_mode = 19 AND array_length(radiant_team, 1) = 4 "
                f"AND radiant_win = true AND start_time >= {since_ts} "
                f"AND duration BETWEEN 2520 AND 5400 AND avg_rank_tier >= 68 "
                f"ORDER BY match_id DESC LIMIT 20"
            ),
        ),
        (
            "Deep-Run Losses (Build Calibration)",
            23,
            0,
            (
                f"SELECT match_id, start_time, duration, cluster, avg_rank_tier FROM public_matches "
                f"WHERE game_mode = 19 AND array_length(radiant_team, 1) = 4 "
                f"AND radiant_win = false AND start_time >= {since_ts} "
                f"AND duration BETWEEN 1320 AND 5400 "
                f"ORDER BY match_id DESC LIMIT 24"
            ),
        ),
    ]
    ex_added = 0
    for label, base_seed, sweep_is_win, sql in explorer_sweeps:
        if not od.can_call():
            break
        data, st = od.get_json("/explorer?sql=" + urllib.parse.quote(sql), timeout=25)
        if st != "OK" or not isinstance(data, dict):
            print(f"  [Global Sweep: {label}] Explorer skipped (st={st})", flush=True)
            continue
        rows = data.get("rows") or []
        sub_added = 0
        for r in rows:
            mid = str(r.get("match_id") or "")
            if not mid.isdigit() or mid in existing_ids or mid in seen_local:
                continue
            seen_local.add(mid)
            dur = int(r.get("duration") or 0)
            st_t = int(r.get("start_time") or 0)
            rank_bonus = 3 if int(r.get("avg_rank_tier") or 0) >= 70 else 0
            unparsed_high_queue.append((base_seed + rank_bonus, sweep_is_win, st_t, dur, mid))
            added += 1
            ex_added += 1
            sub_added += 1
        print(
            f"[Global Sweep: {label}] Scanned {len(rows)} global {'wins' if sweep_is_win else 'losses'} (last {lookback_hours}h) -> "
            f"queued +{sub_added} brand-new candidates for Valve GC + .dem unmasking!",
            flush=True,
        )
    return added


# Valve/Perfect World cluster mirror map (2026-12-24):
# Clusters 397 & 401 CNAME replay{c}.valve.net -> replay{c}.csgo.com.cn (HTTP 418 / 404 / overseas timeout),
# while their actual Dota 2 .dem.bz2 files are stored on Perfect World's replay414 (Tencent COS) or 413/415/417 (Alibaba).
PW_BROKEN_CLUSTER_MIRRORS = {
    397: (414, 397, 413, 415, 417),
    401: (413, 415, 417, 414, 401),
}
PW_FALLBACK_MIRRORS = (414, 413, 415, 417)


def _probe_replay_url_ok(url: str) -> bool:
    try:
        p = subprocess.run(
            [
                "curl", "-sS", "-L", "--max-redirs", "3",
                "-o", "/dev/null", "-w", "%{http_code}",
                "--connect-timeout", "3", "-m", "5",
                "--range", "0-15", url,
            ],
            capture_output=True,
            text=True,
            timeout=7,
        )
        return p.stdout.strip() in ("200", "206")
    except Exception:
        return False


def _resolve_replay_url_candidates(replay_url: str) -> tuple:
    """
    Return (primary_url, fallback_urls) for a Valve replay URL.
    For known broken PW clusters (397 -> 414, 401 -> 413/415/417/414), probes mirrors quickly
    so we don't waste 35s timing out on replay397/401.csgo.com.cn.
    """
    m = re.match(r"^(https?://replay)(\d+)(\.valve\.net/.+)$", replay_url or "")
    if not m:
        return replay_url, []
    prefix, c_str, suffix = m.group(1), m.group(2), m.group(3)
    cid = int(c_str)
    if cid in PW_BROKEN_CLUSTER_MIRRORS:
        candidates = [f"{prefix}{mc}{suffix}" for mc in PW_BROKEN_CLUSTER_MIRRORS[cid]]
        for idx, u in enumerate(candidates):
            if _probe_replay_url_ok(u):
                return u, [x for j, x in enumerate(candidates) if j != idx]
        return candidates[0], candidates[1:]
    if 390 <= cid <= 425:
        fbs = [f"{prefix}{mc}{suffix}" for mc in PW_FALLBACK_MIRRORS if mc != cid]
        return replay_url, fbs
    return replay_url, []


def _extract_from_single_url(dem_diff_bin: Path, url: str, full_build: bool, fast_mode: bool):
    full_curl_sec = 30 if fast_mode else 55
    full_proc_sec = 34 if fast_mode else 62
    if full_build:
        cmd_full = (
            f'curl -sS -f -L --max-redirs 3 --connect-timeout 6 -m {full_curl_sec} "{url}" '
            f'| zstd -dc 2>/dev/null '
            f'| "{dem_diff_bin}" -full'
        )
        try:
            p = subprocess.run(cmd_full, shell=True, capture_output=True, text=True, timeout=full_proc_sec)
            out = (p.stdout or "").strip()
            if out:
                d = json.loads(out)
                if d.get("ok") and int(d.get("difficulty", 0)) >= 1:
                    if int(d.get("game_mode", 19)) == 19:
                        # Reject truncated -full streams so half-parsed damage/boss_dmg never overwrites complete runs!
                        if not d.get("truncated"):
                            return d
                    else:
                        return {"ok": False, "error": f"wrong_game_mode_{d.get('game_mode')}"}
        except Exception:
            pass

    ranges = ("0-1200000",) if fast_mode else ("0-650000", "0-2000000")
    rng_curl_sec = 10 if fast_mode else 18
    rng_proc_sec = 13 if fast_mode else 25
    for rng in ranges:
        cmd = (
            f'curl -sS -f -L --max-redirs 3 --connect-timeout 5 -m {rng_curl_sec} --range {rng} "{url}" '
            f'| zstd -dc 2>/dev/null '
            f'| "{dem_diff_bin}"'
        )
        try:
            p = subprocess.run(cmd, shell=True, capture_output=True, text=True, timeout=rng_proc_sec)
            out = (p.stdout or "").strip()
            if out:
                d = json.loads(out)
                if d.get("ok") and int(d.get("difficulty", 0)) >= 1:
                    if int(d.get("game_mode", 19)) == 19:
                        return d
                    return {"ok": False, "error": f"wrong_game_mode_{d.get('game_mode')}"}
        except Exception:
            pass
    return None


def extract_replay_difficulty(dem_diff_bin: Path, match_id: str, replay_url: str, full_build: bool = True, fast_mode: bool = False):
    """
    Extract exact official Valve difficulty (1..50+) AND full 4-player endgame Relics + Item-by-Item
    Socketed Augments + Eldritch Curses via `dem_diff -full` (streamed curl -L | zstd -dc | dem_diff -full).
    Follows HTTP 302 redirects (e.g. cluster 308 -> replay308.replaycdn.valve.net) and automatically
    routes broken Perfect World csgo.com.cn-CNAMEd clusters (397 -> 414, 401 -> 413/415/417/414).
    """
    if LOCAL_REPLAY_DIR.exists():
        local_fp = LOCAL_REPLAY_DIR / f"{match_id}.dem"
        if local_fp.exists():
            try:
                args = [str(dem_diff_bin), "-full", str(local_fp)] if full_build else [str(dem_diff_bin), str(local_fp)]
                p = subprocess.run(args, capture_output=True, text=True, timeout=25)
                if p.returncode == 0 and p.stdout.strip():
                    d = json.loads(p.stdout.strip())
                    if d.get("ok") and int(d.get("game_mode", 19)) == 19 and int(d.get("difficulty", 0)) >= 1:
                        if not full_build or not d.get("truncated"):
                            return d
            except Exception:
                pass

    if not replay_url:
        return {"ok": False, "error": "no_replay_url"}

    primary_url, fallback_urls = _resolve_replay_url_candidates(replay_url)
    res = _extract_from_single_url(dem_diff_bin, primary_url, full_build=full_build, fast_mode=fast_mode)
    if res is not None:
        return res

    # If primary failed on a PW cluster, probe fallback mirrors quickly before downloading
    for fb_url in fallback_urls:
        if _probe_replay_url_ok(fb_url):
            res_fb = _extract_from_single_url(dem_diff_bin, fb_url, full_build=full_build, fast_mode=fast_mode)
            if res_fb is not None:
                return res_fb
    return {"ok": False, "error": "dem_diff_failed"}


def parse_verified_match(od_match: dict, replay_diff: int, dem_build: dict = None):
    """
    Parse an OpenDota match (WIN OR LOSS!) into:
    - verified_match row (compact 100k table)
    - run row (only when radiant_win == 1, preserving all columns & true-boss whitelist)
    - player_items rows (all 4 players)
    - crawler_accounts list (with priority 10 for diff>=8, 5 for diff>=6, 1 otherwise)
    When dem_build (from dem_diff -full) is available, uses exact 4-player .dem combat-log
    damage (fixing OpenDota's missing slot-0 damage) and exact total earned gold!
    """
    if not od_match or not od_match.get("match_id"):
        return None
    if replay_diff < 1 or replay_diff > 999:
        return None
    players = od_match.get("players") or []
    if od_match.get("game_mode") != 19 or len(players) != 4:
        return None
    dur = int(od_match.get("duration") or 0)
    if dur < 600 or dur > 14400:
        return None
    hero_ids = [int(p.get("hero_id") or 0) for p in players]
    if any(h not in HERO_ID_TO_SLUG for h in hero_ids):
        return None

    mid = str(od_match["match_id"])
    rwin = 1 if od_match.get("radiant_win") else 0
    parsed = 1 if od_match.get("version") else 0
    start_time = int(od_match.get("start_time") or int(time.time()))
    now = int(time.time())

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
    compact_items = []
    player_items_rows = []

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
            # Exclude Round-10 PvP & friendly-fire damage to heroes (matches dem_diff)
            if low.startswith("npc_dota_hero_"):
                continue
            n = int(val or 0)
            if n <= 0:
                continue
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
        if not total_gold and gpm > 0 and dur > 0:
            total_gold = round(gpm * dur / 60)
        xpm = int(p.get("xp_per_min") or 0)
        pslot = int(p.get("player_slot") if p.get("player_slot") is not None else idx)
        shard = bool(p.get("aghanims_shard"))
        scepter = bool(p.get("aghanims_scepter"))
        team_deaths += deaths
        team_healing += hero_healing

        compact_items.append({"h": hid, "d": deaths, "i": items})
        player_items_rows.append(
            {
                "match_id": mid,
                "account_id": aid if 0 < aid < 4294967295 else 0,
                "hero_id": hid,
                "win": rwin,
                "duration_sec": dur,
                "start_time": start_time,
                "deaths": deaths,
                "last_hits": last_hits,
                "hero_healing": hero_healing,
                "gpm": gpm,
                "level": level,
                "parsed": parsed,
                "items_json": json.dumps(items, ensure_ascii=False),
            }
        )

        if rwin:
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

            # Prefer .dem chronological acquisition order (`dp.r`), then OpenDota purchase_log (chronological), then key scans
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

    if detected_aghanim:
        boss_name = "阿哈利姆（隐藏关）"
    elif detected_cogliacci or rwin:
        boss_name = "科里奥克奇（木偶王）"
    else:
        boss_name = ""

    hero_ids_str = f",{','.join(str(h) for h in hero_ids)},"
    items_json_str = json.dumps(compact_items, ensure_ascii=False, separators=(",", ":"))

    verified_row = {
        "match_id": mid,
        "difficulty": int(replay_diff),
        "radiant_win": rwin,
        "duration_sec": dur,
        "start_time": start_time,
        "boss_name": boss_name,
        "total_deaths": team_deaths,
        "total_boss_dmg": team_boss_dmg,
        "hero_ids": hero_ids_str,
        "items_json": items_json_str,
        "parsed": parsed,
        "verified_at": now,
    }

    run_row = None
    if rwin:
        others_have_dmg = any(p["player_slot"] != 0 and p["rawDmg"] > 0 for p in squad_raw)
        squad = []
        for p in squad_raw:
            slot0_unparsed = bool(parsed and not p.get("dmgFromDem") and p["player_slot"] == 0 and p["dmgKeysCount"] == 0 and others_have_dmg)
            pct = f" ({p['rawDmg'] / team_total_dmg * 100:.1f}%)" if (team_total_dmg > 0 and p["rawDmg"] > 0) else ""
            bpct = (
                f" ({p['rawBossDmg'] / team_boss_dmg * 100:.1f}%)"
                if (team_boss_dmg > 0 and p["rawBossDmg"] > 0)
                else ""
            )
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
                aug = f"已核验胜局与 6 格成型装备 · 治疗 {p['healing']} · 累计金币 {p['total_gold']:,}"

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

        author = squad[0]["name"] if squad else "实况车队"
        avg_rt = int(od_match.get("avg_rank_tier") or 0)
        if not avg_rt and rank_tiers:
            avg_rt = round(sum(rank_tiers) / len(rank_tiers))
        run_row = {
            "match_id": mid,
            "difficulty": int(replay_diff),
            "insanity": max(0, int(replay_diff) - 5) if replay_diff >= 6 else 0,
            "est_tier": "",
            "boss_name": boss_name or "科里奥克奇（木偶王）",
            "duration_sec": dur,
            "boss_time_sec": 0,
            "start_time": start_time,
            "total_damage": team_total_dmg,
            "total_boss_damage": team_boss_dmg,
            "total_deaths": team_deaths,
            "total_healing": team_healing,
            "avg_rank_tier": avg_rt,
            "cluster": int(od_match.get("cluster") or 0),
            "radiant_win": 1,
            "hero_ids": hero_ids_str,
            "account_ids": f",{','.join(str(a) for a in account_ids)}," if account_ids else "",
            "title": f"难{replay_diff} · {author} 实况通关",
            "author": author,
            "notes": "",
            "source": "录像定级 · 深度核验" if parsed else "录像定级 · 实况核验",
            "parsed": parsed,
            "squad": squad,
        }

    prio = 10 if replay_diff >= 8 else (5 if replay_diff >= 6 else 1)
    crawler_accounts = [{"account_id": aid, "priority": prio} for aid in set(account_ids)]

    return {
        "verified_match": verified_row,
        "run": run_row,
        "player_items": player_items_rows,
        "crawler_accounts": crawler_accounts,
        "account_ids": list(set(account_ids)),
    }


def _parse_hero_ids(raw: str):
    out = []
    for tok in str(raw or "").split(","):
        if tok.isdigit():
            h = int(tok)
            if h in HERO_ID_TO_SLUG:
                out.append(h)
    return out


def _parse_items_entries(items_json_raw, fallback_hero_ids):
    """Return list of (hero_id, deaths, items_list) from compact items_json."""
    try:
        arr = json.loads(items_json_raw) if isinstance(items_json_raw, str) else items_json_raw
    except Exception:
        arr = []
    if not isinstance(arr, list):
        return [(h, 0, []) for h in fallback_hero_ids]

    entries = []
    for idx, elem in enumerate(arr):
        if isinstance(elem, dict):
            h = int(elem.get("h") or elem.get("hero_id") or 0)
            d = int(elem.get("d") or elem.get("deaths") or 0)
            its = elem.get("i") if isinstance(elem.get("i"), list) else (elem.get("items") or [])
            if h in HERO_ID_TO_SLUG:
                entries.append((h, d, its))
        elif isinstance(elem, list) and idx < len(fallback_hero_ids):
            entries.append((fallback_hero_ids[idx], 0, elem))

    if not entries and fallback_hero_ids:
        return [(h, 0, []) for h in fallback_hero_ids]
    return entries


def compute_bucket_stats_wl(matches_list):
    """Compute full Win/Loss stats for a difficulty bucket or exact difficulty."""
    if not matches_list:
        return None
    total_matches = len(matches_list)
    wins = 0
    losses = 0
    win_dur_sum = 0
    win_dur_cnt = 0
    all_dur_sum = 0
    all_dur_cnt = 0
    fastest_sec = 999999
    fastest_match_id = ""
    deaths_sum = 0
    boss_dmg_sum = 0
    boss_dmg_cnt = 0
    aghanim_count = 0

    hero_stats = {}
    for hid, slug in HERO_ID_TO_SLUG.items():
        hero_stats[hid] = {
            "hero_id": hid,
            "slug": slug,
            "games": 0,
            "wins": 0,
            "losses": 0,
            "win_dur_sum": 0,
            "win_dur_cnt": 0,
            "deaths_sum": 0,
            "items_picks": Counter(),
            "items_wins": Counter(),
        }

    overall_item_picks = Counter()
    overall_item_wins = Counter()
    overall_item_slots = 0
    comp_stats = defaultdict(
        lambda: {
            "games": 0,
            "wins": 0,
            "losses": 0,
            "win_dur_sum": 0,
            "win_dur_cnt": 0,
            "fastest": 999999,
            "fastest_match_id": "",
        }
    )

    for m in matches_list:
        w = 1 if int(m.get("radiant_win") or 0) else 0
        dur = int(m.get("duration_sec") or 0)
        if w:
            wins += 1
            if dur >= 600:
                win_dur_sum += dur
                win_dur_cnt += 1
                if dur < fastest_sec:
                    fastest_sec = dur
                    fastest_match_id = str(m.get("match_id") or "")
        else:
            losses += 1
        if dur >= 600:
            all_dur_sum += dur
            all_dur_cnt += 1

        deaths_sum += int(m.get("total_deaths") or 0)
        bd = int(m.get("total_boss_dmg") or 0)
        if w and bd > 0:
            boss_dmg_sum += bd
            boss_dmg_cnt += 1
        if "阿哈利姆" in str(m.get("boss_name") or ""):
            aghanim_count += 1

        hids = _parse_hero_ids(m.get("hero_ids") or "")
        entries = _parse_items_entries(m.get("items_json") or "[]", hids)
        if len(hids) != 4 and len(entries) == 4:
            hids = [e[0] for e in entries]

        if len(hids) == 4:
            ck = tuple(sorted(hids))
            cs = comp_stats[ck]
            cs["games"] += 1
            if w:
                cs["wins"] += 1
                if dur >= 600:
                    cs["win_dur_sum"] += dur
                    cs["win_dur_cnt"] += 1
                    if dur < cs["fastest"]:
                        cs["fastest"] = dur
                        cs["fastest_match_id"] = str(m.get("match_id") or "")
            else:
                cs["losses"] += 1

        for hid, p_deaths, items in entries:
            hs = hero_stats.get(hid)
            if not hs:
                continue
            hs["games"] += 1
            if w:
                hs["wins"] += 1
                if dur >= 600:
                    hs["win_dur_sum"] += dur
                    hs["win_dur_cnt"] += 1
            else:
                hs["losses"] += 1
            hs["deaths_sum"] += p_deaths
            seen_it = set()
            for it in items:
                if not it or it in IGNORED_META_ITEMS or str(it).startswith("item_recipe_") or it in seen_it:
                    continue
                seen_it.add(it)
                hs["items_picks"][it] += 1
                overall_item_picks[it] += 1
                if w:
                    hs["items_wins"][it] += 1
                    overall_item_wins[it] += 1
            overall_item_slots += 1

    heroes_out = []
    for hid, hs in hero_stats.items():
        g = hs["games"]
        w = hs["wins"]
        l = hs["losses"]
        top_items = [
            {
                "key": k,
                "picks": cnt,
                "wins": hs["items_wins"][k],
                "win_rate_pct": round(hs["items_wins"][k] / cnt * 100, 1) if cnt > 0 else 0.0,
                "pickrate": round(cnt / g * 100, 1) if g > 0 else 0.0,
            }
            for k, cnt in hs["items_picks"].most_common(6)
        ]
        heroes_out.append(
            {
                "hero_id": hid,
                "slug": hs["slug"],
                "games": g,
                "wins": w,
                "losses": l,
                "win_rate_pct": round(w / g * 100, 1) if g > 0 else 0.0,
                "picks": g,
                "pick_rate_pct": round(g / total_matches * 100, 1) if total_matches > 0 else 0.0,
                "avg_clear_sec": round(hs["win_dur_sum"] / hs["win_dur_cnt"]) if hs["win_dur_cnt"] > 0 else 0,
                "avg_deaths": round(hs["deaths_sum"] / g, 2) if g > 0 else 0.0,
                "top_items": top_items,
            }
        )
    # Sort by games DESC (or winrate when tied)
    heroes_out.sort(key=lambda x: (-x["games"], -x["win_rate_pct"], x["avg_clear_sec"] or 999999))

    comps_out = []
    for ck, cs in sorted(
        comp_stats.items(),
        key=lambda kv: (-kv[1]["games"], -kv[1]["wins"], kv[1]["win_dur_sum"] / max(1, kv[1]["win_dur_cnt"])),
    )[:12]:
        cg = cs["games"]
        cw = cs["wins"]
        comps_out.append(
            {
                "hero_ids": list(ck),
                "slugs": [HERO_ID_TO_SLUG[h] for h in ck],
                "games": cg,
                "wins": cw,
                "losses": cs["losses"],
                "win_rate_pct": round(cw / cg * 100, 1) if cg > 0 else 0.0,
                "run_count": cw,
                "share_pct": round(cg / total_matches * 100, 1) if total_matches > 0 else 0.0,
                "avg_clear_sec": round(cs["win_dur_sum"] / cs["win_dur_cnt"]) if cs["win_dur_cnt"] > 0 else 0,
                "fastest_sec": cs["fastest"] if cs["fastest"] < 999999 else 0,
                "fastest_match_id": cs["fastest_match_id"],
            }
        )

    top_items_overall = [
        {
            "key": k,
            "picks": cnt,
            "wins": overall_item_wins[k],
            "win_rate_pct": round(overall_item_wins[k] / cnt * 100, 1) if cnt > 0 else 0.0,
            "per_player_pct": round(cnt / max(1, overall_item_slots) * 100, 1),
            "per_run_pct": round(cnt / total_matches * 100, 1),
        }
        for k, cnt in overall_item_picks.most_common(20)
    ]

    return {
        "total_matches": total_matches,
        "wins": wins,
        "losses": losses,
        "win_rate_pct": round(wins / total_matches * 100, 1) if total_matches > 0 else 0.0,
        "run_count": wins,
        "avg_clear_sec": round(win_dur_sum / win_dur_cnt) if win_dur_cnt > 0 else 0,
        "avg_duration_sec": round(all_dur_sum / all_dur_cnt) if all_dur_cnt > 0 else 0,
        "fastest_sec": fastest_sec if fastest_sec < 999999 else 0,
        "fastest_match_id": fastest_match_id,
        "avg_deaths": round(deaths_sum / total_matches, 2),
        "avg_boss_dmg": round(boss_dmg_sum / boss_dmg_cnt) if boss_dmg_cnt > 0 else 0,
        "aghanim_count": aghanim_count,
        "heroes": heroes_out,
        "top_comps": comps_out,
        "top_items_overall": top_items_overall,
    }


def compute_full_snapshots(all_verified_rows: list):
    """Build complete `by_difficulty` & `verified_progress` snapshots from all verified_matches."""
    valid = [r for r in all_verified_rows if int(r.get("difficulty") or 0) >= 1]
    now = int(time.time())

    buckets_map = {
        "verified_all": valid,
        "1-3": [r for r in valid if 1 <= int(r["difficulty"]) <= 3],
        "4-5": [r for r in valid if 4 <= int(r["difficulty"]) <= 5],
        "6-9": [r for r in valid if 6 <= int(r["difficulty"]) <= 9],
        "10+": [r for r in valid if int(r["difficulty"]) >= 10],
    }

    buckets_out = {}
    counts_by_bucket = {}
    breakdown_by_bucket = {}
    for bkey, blist in buckets_map.items():
        w = sum(1 for r in blist if int(r.get("radiant_win") or 0))
        l = len(blist) - w
        counts_by_bucket[bkey] = len(blist)
        breakdown_by_bucket[bkey] = {
            "total": len(blist),
            "wins": w,
            "losses": l,
            "win_rate_pct": round(w / len(blist) * 100, 1) if blist else 0.0,
        }
        if blist:
            buckets_out[bkey] = compute_bucket_stats_wl(blist)

    by_diff_groups = defaultdict(list)
    for r in valid:
        by_diff_groups[int(r["difficulty"])].append(r)

    by_exact = {}
    counts_by_diff = {}
    breakdown_by_diff = {}
    for d in sorted(by_diff_groups.keys()):
        dlist = by_diff_groups[d]
        w = sum(1 for r in dlist if int(r.get("radiant_win") or 0))
        l = len(dlist) - w
        dk = str(d)
        counts_by_diff[dk] = len(dlist)
        breakdown_by_diff[dk] = {
            "total": len(dlist),
            "wins": w,
            "losses": l,
            "win_rate_pct": round(w / len(dlist) * 100, 1) if dlist else 0.0,
        }
        by_exact[dk] = compute_bucket_stats_wl(dlist)

    total_matches = len(valid)
    total_wins = sum(1 for r in valid if int(r.get("radiant_win") or 0))
    total_losses = total_matches - total_wins
    max_diff = max(by_diff_groups.keys()) if by_diff_groups else 0
    overall_wr = round(total_wins / total_matches * 100, 1) if total_matches > 0 else 0.0
    high_6 = sum(len(v) for d, v in by_diff_groups.items() if d >= 6)
    high_8 = sum(len(v) for d, v in by_diff_groups.items() if d >= 8)
    high_10 = sum(len(v) for d, v in by_diff_groups.items() if d >= 10)

    # Keep by_difficulty compact (<2MB D1 row limit): store full by_exact separately in per_diff_exact:N keys!
    by_difficulty = {
        "verified_total": total_matches,
        "total_matches": total_matches,
        "total_wins": total_wins,
        "total_losses": total_losses,
        "overall_clear_rate_pct": overall_wr,
        "max_difficulty": max_diff,
        "counts_by_diff": counts_by_diff,
        "counts_by_bucket": counts_by_bucket,
        "breakdown_by_diff": breakdown_by_diff,
        "breakdown_by_bucket": breakdown_by_bucket,
        "buckets": buckets_out,
        "by_exact": {},
        "updated_at": now,
    }

    verified_progress = {
        "total_matches": total_matches,
        "total_wins": total_wins,
        "total_losses": total_losses,
        "overall_clear_rate_pct": overall_wr,
        "target": TARGET_VERIFIED_MATCHES,
        "progress_pct": round(total_matches / TARGET_VERIFIED_MATCHES * 100, 2),
        "max_difficulty": max_diff,
        "last_harvest_at": now,
        "counts_by_diff": counts_by_diff,
        "counts_by_bucket": counts_by_bucket,
        "breakdown_by_diff": breakdown_by_diff,
        "breakdown_by_bucket": breakdown_by_bucket,
        "high_diff_6plus": high_6,
        "high_diff_8plus": high_8,
        "high_diff_10plus": high_10,
    }

    return by_difficulty, verified_progress, by_exact


def score_high_diff_candidate(m: dict, seed_info: dict, seen_count: int = 1):
    score = 0
    max_d = int(seed_info.get("max_difficulty") or 0)
    prio = int(seed_info.get("priority") or 1)
    if max_d >= 25:
        score += 450
    elif max_d >= 20 or prio >= 25:
        score += 320
    elif max_d >= 15 or prio >= 16:
        score += 200
    elif max_d >= 10 or prio >= 10:
        score += 100
    elif max_d >= 8 or prio >= 8:
        score += 75
    elif max_d >= 7 or prio >= 7:
        score += 50
    elif prio >= 5:
        score += 30
    else:
        score += 10
    score += 8 * min(50, max(0, max_d))
    if m.get("radiant_win"):
        score += 45

    # Strong recency boost so brand-new world-record clears ALWAYS jump ahead of old backlog!
    start_t = int(m.get("start_time") or 0)
    age_h = (time.time() - start_t) / 3600.0 if start_t > 0 else 9999.0
    if age_h <= 6.0:
        score += 120
    elif age_h <= 24.0:
        score += 80
    elif age_h <= 48.0:
        score += 40
    elif age_h <= 72.0:
        score += 15

    dur = int(m.get("duration") or 0)
    if dur >= 2700:
        score += 30
    elif dur >= 2100:
        score += 20
    elif dur >= 1500:
        score += 10

    if m.get("version") is not None:
        score += 25
    if seen_count > 1:
        score += 35 * min(3, seen_count - 1)
    return score


def discover_from_seeds(
    od: PoliteODClient,
    seeds: list,
    existing_ids: set,
    min_start_time: int,
    min_duration: int,
    max_seed_calls: int,
    already_crawled_aids: set,
    unparsed_high_queue: list = None,
):
    """
    Crawl seed players via /players/{aid}/matches?significant=0&game_mode=19&limit=200.
    STRICTLY filters hydration candidates to `version is not None` (already parsed by OpenDota),
    guaranteeing ~95-98% replay_url availability and zero wasted /matches/{id} calls!
    Also collects unparsed matches from 难10+ players into `unparsed_high_queue` for background parse requests.
    """
    candidates = {}
    crawled_updates = []
    seed_calls = 0

    for s in seeds:
        if seed_calls >= max_seed_calls or not od.can_call():
            break
        aid = int(s.get("account_id") or 0)
        if aid <= 0 or aid in already_crawled_aids:
            continue
        already_crawled_aids.add(aid)
        data, st = od.get_json(f"/players/{aid}/matches?significant=0&game_mode=19&limit=200")
        seed_calls += 1
        now = int(time.time())
        if st != "OK":
            if "LIMIT" in st or "MAX_CALLS" in st:
                break
            crawled_updates.append(
                {
                    "account_id": aid,
                    "priority": int(s.get("priority") or 1),
                    "last_crawled_at": now,
                    "matches_found": int(s.get("matches_found") or 0),
                }
            )
            continue

        matches = data if isinstance(data, list) else []
        parsed_found = 0
        seed_max_d = int(s.get("max_difficulty") or 0)
        for m in matches:
            mid = str(m.get("match_id") or "")
            if not mid.isdigit() or int(mid) < MIN_MIDWAY_MATCH_ID:
                continue
            start_t = int(m.get("start_time") or 0)
            dur = int(m.get("duration") or 0)
            if start_t < min_start_time or dur < min_duration or dur > 14400:
                continue
            if mid in existing_ids:
                continue

            if m.get("version") is None:
                # Track unparsed high-diff / win matches for direct Steam GC salt resolution!
                is_win = 1 if m.get("radiant_win") else 0
                if unparsed_high_queue is not None and (
                    (seed_max_d >= 7 and dur >= 900)
                    or (seed_max_d >= 5 and is_win and dur >= 1200)
                ):
                    unparsed_high_queue.append((seed_max_d, is_win, start_t, dur, mid))
                continue

            parsed_found += 1
            if mid not in candidates:
                candidates[mid] = {
                    "match_id": mid,
                    "start_time": start_t,
                    "duration": dur,
                    "radiant_win": 1 if m.get("radiant_win") else 0,
                    "parsed": 1,
                    "seen_count": 1,
                    "source": "high_diff" if (seed_max_d >= 7 or int(s.get("priority") or 0) >= 9) else "tracked",
                    "score": score_high_diff_candidate(m, s, 1),
                }
            else:
                c = candidates[mid]
                c["seen_count"] += 1
                new_score = score_high_diff_candidate(m, s, c["seen_count"])
                if new_score > c["score"]:
                    c["score"] = new_score

        # Auto-boost OpenDota-tracked goldmine accounts (>= 8 parsed Midway matches!)
        base_prio = int(s.get("priority") or 1)
        if parsed_found >= 12:
            new_prio = max(base_prio, 14 if seed_max_d >= 7 else 9)
        elif parsed_found >= 5:
            new_prio = max(base_prio, 11 if seed_max_d >= 7 else 7)
        else:
            new_prio = base_prio

        crawled_updates.append(
            {
                "account_id": aid,
                "priority": new_prio,
                "last_crawled_at": now,
                "matches_found": parsed_found,
            }
        )

    return candidates, crawled_updates, seed_calls


def expand_high_diff_peers(
    od: PoliteODClient,
    vip_seeds: list,
    existing_aids: set,
    max_peer_calls: int = 6,
    max_peers_per_vip: int = 8,
):
    """
    Auto-discover Midway of Madness squadmates/friends of 难20+ climbers via OpenDota
    `/players/{aid}/peers?significant=0&game_mode=19` (works even if Steam friends list is private!).
    Returns (new_peer_seeds, crawler_updates, calls_used).
    """
    now = int(time.time())
    recent_cutoff = now - 21 * 86400
    peer_seeds = {}
    crawler_updates = []
    calls_used = 0

    for s in vip_seeds:
        if calls_used >= max_peer_calls or not od.can_call():
            break
        aid = int(s.get("account_id") or 0)
        if aid <= 0:
            continue
        vip_d = int(s.get("max_difficulty") or 20)
        data, st = od.get_json(f"/players/{aid}/peers?significant=0&game_mode=19", timeout=15)
        calls_used += 1
        if st != "OK":
            if "LIMIT" in st or "MAX_CALLS" in st:
                break
            continue
        peers = data if isinstance(data, list) else []
        added_here = 0
        for p in peers:
            if added_here >= max_peers_per_vip:
                break
            pid = int(p.get("account_id") or 0)
            wg = int(p.get("with_games") or 0)
            lp = int(p.get("last_played") or 0)
            if pid <= 0 or pid == aid or wg < 2 or lp < recent_cutoff:
                continue
            added_here += 1
            prio = 19 if vip_d >= 25 else 18
            if pid not in peer_seeds:
                peer_seeds[pid] = {
                    "account_id": pid,
                    "max_difficulty": max(15, vip_d - 2),
                    "priority": prio,
                    "last_crawled_at": 0,
                    "matches_found": wg,
                    "source": f"diff20_peer_of_{aid}",
                }
            if pid not in existing_aids:
                crawler_updates.append(
                    {
                        "account_id": pid,
                        "priority": prio,
                        "last_crawled_at": 0,
                        "matches_found": wg,
                    }
                )
    return list(peer_seeds.values()), crawler_updates, calls_used


def discover_balanced_explorer(
    od: PoliteODClient,
    existing_ids: set,
    min_start_time: int,
    min_duration: int,
    target_count: int,
):
    if target_count <= 0 or not od.can_call():
        return []
    sql = (
        "SELECT match_id, radiant_win, duration, start_time, avg_rank_tier, cluster "
        "FROM public_matches "
        f"WHERE game_mode = 19 AND array_length(radiant_team, 1) = 4 "
        f"AND start_time >= {int(min_start_time)} "
        f"AND duration >= {int(min_duration)} AND duration <= 10800 "
        "ORDER BY match_id DESC LIMIT 1200"
    )
    qs = urllib.parse.urlencode({"sql": sql})
    data, st = od.get_json(f"/explorer?{qs}", timeout=30)
    if st != "OK" or not isinstance(data, dict):
        print(f"  [Explorer] skipped ({st})", flush=True)
        return []
    rows = data.get("rows") or []
    wins = []
    losses = []
    for r in rows:
        mid = str(r.get("match_id") or "")
        if not mid.isdigit() or int(mid) < MIN_MIDWAY_MATCH_ID or mid in existing_ids:
            continue
        dur = int(r.get("duration") or 0)
        rt = int(r.get("avg_rank_tier") or 0)
        score = (30 if rt >= 55 else 0) + (20 if dur >= 2100 else (10 if dur >= 1500 else 0))
        entry = {
            "match_id": mid,
            "start_time": int(r.get("start_time") or 0),
            "duration": dur,
            "radiant_win": 1 if r.get("radiant_win") else 0,
            "parsed": 0,
            "seen_count": 1,
            "source": "balanced",
            "score": score,
        }
        if entry["radiant_win"]:
            wins.append(entry)
        else:
            losses.append(entry)

    # Sort each by priority score + recent start_time, then interleave Wins & Losses cleanly
    wins.sort(key=lambda x: (-x["score"], -x["start_time"]))
    losses.sort(key=lambda x: (-x["score"], -x["start_time"]))
    interleaved = []
    wi = li = 0
    while len(interleaved) < target_count and (wi < len(wins) or li < len(losses)):
        if wi < len(wins):
            interleaved.append(wins[wi])
            wi += 1
        if len(interleaved) < target_count and li < len(losses):
            interleaved.append(losses[li])
            li += 1
    return interleaved


def main():
    ap = argparse.ArgumentParser(description="100,000-Match Midway Replay-Verified Snowball Harvester")
    ap.add_argument("--dem-diff", default=str(HERE / "dem_diff"), help="Path to compiled dem_diff binary")
    ap.add_argument(
        "--worker-url",
        default="https://midway-leaderboard-api.cuteyouu.workers.dev",
        help="Cloudflare Worker base URL",
    )
    ap.add_argument("--secret-env", default="INGEST_SECRET", help="Environment variable holding INGEST_SECRET")
    ap.add_argument("--mode", choices=("high_diff", "balanced", "mixed", "radar", "pro"), default="mixed")
    ap.add_argument("--max-calls", type=int, default=800, help="Max total OpenDota API calls for this run")
    ap.add_argument("--workers", type=int, default=12, help="Concurrent dem_diff threads")
    ap.add_argument("--min-day-reserve", type=int, default=40, help="Stop when OpenDota rem_day <= reserve")
    ap.add_argument("--flush-size", type=int, default=40, help="Flush to D1 every N verified matches")
    ap.add_argument("--min-start-time", type=int, default=DEFAULT_MIN_START_TIME)
    ap.add_argument("--min-duration", type=int, default=900)
    ap.add_argument("--max-gc-salts", type=int, default=0, help="Max unparsed matches to resolve via Steam GC (0=auto)")
    ap.add_argument("--skip-recompute", action="store_true")
    ap.add_argument("--no-global-refresh", action="store_true", help="Skip 40-unit global 7d Explorer refresh")
    args = ap.parse_args()

    dem_diff_bin = Path(args.dem_diff).resolve()
    if not dem_diff_bin.exists():
        print(f"ERROR: dem_diff binary not found at {dem_diff_bin}", file=sys.stderr)
        sys.exit(1)

    secret = os.environ.get(args.secret_env, "").strip()
    if not secret:
        print(f"ERROR: Environment variable {args.secret_env} is not set", file=sys.stderr)
        sys.exit(1)

    worker = WorkerClient(args.worker_url, secret)
    od = PoliteODClient(max_calls=args.max_calls, min_day_reserve=args.min_day_reserve)

    print(
        f"=== 100k Snowball Harvester START | mode={args.mode} max_calls={args.max_calls} workers={args.workers} ===",
        flush=True,
    )

    # 1. Stateless startup sync from D1 via Worker
    # Radar & Pro runs only need match_id dedup at startup (ids_only=True -> ~10x lighter on D1!)
    t0 = time.time()
    use_ids_only_startup = args.mode in ("radar", "pro")
    existing_verified = worker.export_all_verified(ids_only=use_ids_only_startup)
    existing_ids = set(existing_verified.keys())
    gc_skip_ids = set()
    try:
        skip_snap = worker.get_snapshot("gc_skip_ids")
        if isinstance(skip_snap, dict) and isinstance(skip_snap.get("ids"), list):
            gc_skip_ids = {str(x) for x in skip_snap["ids"] if str(x).isdigit()}
            existing_ids.update(gc_skip_ids)
            print(f"[GC Skip Cache] Loaded {len(gc_skip_ids):,} permanently skipped non-Midway/short/expired match IDs", flush=True)
    except Exception as e:
        print(f"  [Warn] gc_skip_ids load skipped: {e}", flush=True)
    seeds = []
    unverified_parsed_d1 = []
    lfg_watched_seeds = []
    if args.mode != "pro":
        try:
            seed_resp = worker.get_high_diff_seeds(limit=250)
            seeds = seed_resp.get("seeds") or []
            unverified_parsed_d1 = seed_resp.get("unverified_parsed") or []
        except Exception as e:
            print(f"  [Warn] high_diff_seeds fetch skipped: {e}", flush=True)
        try:
            wl_resp = worker.get_lfg_watchlist()
            lfg_watched_seeds = wl_resp.get("accounts") or []
        except Exception as e:
            print(f"  [Warn] LFG watchlist fetch skipped: {e}", flush=True)
    if lfg_watched_seeds:
        # Merge LFG/watched climbers WITHOUT overwriting VIP max_difficulty or priority!
        seed_by_aid = {}
        for s in seeds:
            aid = int(s.get("account_id") or 0)
            if aid > 0:
                seed_by_aid[aid] = dict(s)
        for ws in lfg_watched_seeds:
            aid = int(ws.get("account_id") or 0)
            if aid <= 0:
                continue
            if aid in seed_by_aid:
                cur = seed_by_aid[aid]
                cur["max_difficulty"] = max(int(cur.get("max_difficulty") or 0), int(ws.get("max_difficulty") or 0))
                cur["priority"] = max(int(cur.get("priority") or 0), int(ws.get("priority") or 0))
                cur["watched"] = True
            else:
                entry = dict(ws)
                entry["watched"] = True
                seed_by_aid[aid] = entry
        seeds = list(seed_by_aid.values())
    before_diff_counts = Counter(int(r.get("difficulty") or 0) for r in existing_verified.values())
    before_8plus = sum(v for k, v in before_diff_counts.items() if k >= 8)
    print(
        f"[Sync] Exported {len(existing_verified)} verified_matches (难8+: {before_8plus}), "
        f"{len(lfg_watched_seeds)} LFG-watched climbers, {len(seeds)} total priority seeds & "
        f"{len(unverified_parsed_d1)} D1 unverified-parsed matches in {time.time() - t0:.1f}s",
        flush=True,
    )

    # 2. Dual Candidate Discovery (100% ALREADY-PARSED `version != None` for ~95%+ dem_diff hit rate!)
    already_crawled_aids = set()
    crawled_updates_pending = []
    unparsed_high_queue = []
    high_candidates = {}
    balanced_candidates = []

    # Separate seeds into high-diff seeds vs OpenDota-tracked goldmine/general seeds
    high_diff_seeds = [s for s in seeds if int(s.get("max_difficulty") or 0) >= 7 or int(s.get("priority") or 0) >= 10]
    tracked_seeds = [s for s in seeds if s not in high_diff_seeds]

    # Seed balanced pool first with D1's already-known unverified `parsed = 1` matches (zero discovery cost!)
    d1_balanced = []
    for r in unverified_parsed_d1:
        mid = str(r.get("match_id") or "")
        if not mid.isdigit() or mid in existing_ids:
            continue
        st = int(r.get("start_time") or 0)
        d1_balanced.append(
            {
                "match_id": mid,
                "start_time": st,
                "duration": int(r.get("duration") or 0),
                "radiant_win": 1 if int(r.get("radiant_win") or 0) else 0,
                "parsed": 1,
                "seen_count": 1,
                "source": "d1_parsed",
                "score": 60 if st >= args.min_start_time else 30,
            }
        )
    if d1_balanced:
        dw = sum(1 for c in d1_balanced if c["radiant_win"])
        print(
            f"[Discovery: D1 Parsed] Loaded {len(d1_balanced)} unverified parsed matches ({dw}W / {len(d1_balanced)-dw}L)",
            flush=True,
        )

    # Load Liquipedia × OpenDota verified Pro Players list if present
    pro_players_path = HERE.parent / "data" / "pro_players.json"
    pro_raw_players = []
    pro_seeds = []
    if pro_players_path.exists():
        try:
            pro_json = json.loads(pro_players_path.read_text(encoding="utf-8"))
            pro_raw_players = pro_json.get("players", [])
            for pp in pro_raw_players:
                aid_p = int(pp.get("account_id") or 0)
                if aid_p > 0:
                    pro_seeds.append({
                        "account_id": aid_p,
                        "max_difficulty": 15 if int(pp.get("midway_games") or 0) >= 10 else 10,
                        "priority": 24 if int(pp.get("midway_games") or 0) > 0 else 16,
                        "last_crawled_at": 0,
                        "pro_name": pp.get("name", ""),
                        "midway_games": int(pp.get("midway_games") or 0),
                    })
        except Exception as e:
            print(f"  [Warn] Failed to load pro_players.json: {e}", flush=True)

    if args.mode == "pro":
        # Dedicated Liquipedia Pro Players & Streamers Harvester (Valve Web API First -> ZERO OpenDota Bottleneck!):
        # Tier 0: Active Midway pros/streamers with 0 .dem verified matches yet (immediate 100% backfill!)
        # Tier 1: All other active Midway pros/streamers (scanned EVERY 15-min run for near-real-time updates!)
        # Tier 2: Remaining roster pros/streamers (round-robin 80/run -> full 582 roster swept every ~1.2h!)
        seed_crawl_ts = {int(s.get("account_id") or 0): int(s.get("last_crawled_at") or 0) for s in seeds}
        verified_pro_aids = set()
        try:
            pl_snap = worker._req("GET", "/api/pro-leaderboard", timeout=15)
            for pp in (pl_snap or {}).get("players") or []:
                if int(pp.get("max_win_diff") or 0) > 0 or int(pp.get("max_any_diff") or 0) > 0:
                    verified_pro_aids.add(int(pp.get("account_id") or 0))
        except Exception as e:
            print(f"  [Warn] Could not read live pro-leaderboard snapshot: {e}", flush=True)

        for ps in pro_seeds:
            ps["last_crawled_at"] = seed_crawl_ts.get(ps["account_id"], 0)
            ps["has_d1_verified"] = ps["account_id"] in verified_pro_aids
            # Boost unverified active pros so their matches get top GC priority!
            if ps.get("midway_games", 0) > 0 and not ps["has_d1_verified"]:
                ps["max_difficulty"] = 28
            elif ps.get("midway_games", 0) > 0:
                ps["max_difficulty"] = 22

        pro_ordered = sorted(
            pro_seeds,
            key=lambda s: (
                0 if (s.get("midway_games", 0) > 0 and not s.get("has_d1_verified")) else (1 if (s.get("midway_games", 0) > 0 or s.get("has_d1_verified")) else 2),
                int(s.get("last_crawled_at") or 0),
                -int(s.get("midway_games") or 0),
            ),
        )
        active_cnt = sum(1 for x in pro_ordered if x.get("midway_games", 0) > 0 or x.get("has_d1_verified"))
        unver_active_cnt = sum(1 for x in pro_ordered if x.get("midway_games", 0) > 0 and not x.get("has_d1_verified"))
        valve = ValveSteamAPI()
        if valve.enabled:
            # Scan ALL active pros/streamers + 80 round-robin roster pros directly via Valve WebAPI (0 OpenDota calls!)
            # Only fetch last 14 days so we don't waste GC calls on expired Valve CDN replays!
            pro_min_start = max(args.min_start_time, int(time.time()) - 14 * 86400)
            max_valve_pros = len(pro_ordered)
            print(
                f"[Pro Harvester: Valve WebAPI Direct] Scanning ALL {max_valve_pros}/{len(pro_ordered)} pros/streamers "
                f"(unverified_active={unver_active_cnt}, total_active={active_cnt}, 0 OpenDota calls)...",
                flush=True,
            )
            rr_q, crawled_updates, scanned_n, found_n = discover_from_valve_seeds(
                valve=valve,
                seeds=pro_ordered,
                existing_ids=existing_ids,
                min_start_time=pro_min_start,
                max_players=max_valve_pros,
                limit_per_player=100,
                already_crawled_aids=already_crawled_aids,
                max_workers=12,
            )
            unparsed_high_queue.extend(rr_q)
            crawled_updates_pending.extend(crawled_updates)
            print(
                f"  [Pro Harvester: Valve Direct] Scanned {scanned_n} pros in {valve.calls} Valve calls -> "
                f"found {found_n} fresh (<14d) unverified pro matches queued round-robin for parallel Valve GC!",
                flush=True,
            )
            # Targeted OpenDota fallback for any still-unverified active pros whose Valve history returned 0 matches
            # (e.g. pros who play >100 Ranked games/week or only have matches indexed via OpenDota teammates)
            valve_empty_unver = [
                ps for ps in pro_ordered
                if ps.get("midway_games", 0) > 0 and not ps.get("has_d1_verified")
            ][:30]
            if valve_empty_unver and od.can_call():
                od_fb_aids = set()
                fb_unparsed = []
                fb_parsed, _, fb_sc = discover_from_seeds(
                    od=od,
                    seeds=valve_empty_unver,
                    existing_ids=existing_ids,
                    min_start_time=pro_min_start,
                    min_duration=max(600, args.min_duration),
                    max_seed_calls=min(len(valve_empty_unver), max(10, args.max_calls)),
                    already_crawled_aids=od_fb_aids,
                    unparsed_high_queue=fb_unparsed,
                )
                # Put ALL newly discovered unverified-pro matches at the VERY FRONT of GC queue (incl. parsed ones -> 0 OD /matches calls!)
                fb_front = []
                for c in fb_parsed.values():
                    fb_front.append((28, int(c.get("radiant_win") or 0), int(c.get("start_time") or 0), int(c.get("duration") or 1800), c["match_id"]))
                fb_front.extend(sorted(fb_unparsed, key=lambda x: (-x[1], -x[2])))
                if fb_front:
                    unparsed_high_queue[:0] = fb_front
                print(
                    f"  [Pro Harvester: OD Unverified Fallback] Checked {fb_sc} still-unverified pros -> "
                    f"prepended {len(fb_front)} matches to front of parallel Valve GC queue!",
                    flush=True,
                )
        else:
            max_pro_seed_calls = max(20, min(len(pro_ordered), args.max_calls // 2))
            print(
                f"[Pro Harvester: OpenDota Fallback] Scanning {max_pro_seed_calls}/{len(pro_ordered)} pro players "
                f"(active={active_cnt})...",
                flush=True,
            )
            high_candidates, crawled_updates, sc = discover_from_seeds(
                od=od,
                seeds=pro_ordered[:max_pro_seed_calls],
                existing_ids=existing_ids,
                min_start_time=args.min_start_time,
                min_duration=max(600, args.min_duration),
                max_seed_calls=max_pro_seed_calls,
                already_crawled_aids=already_crawled_aids,
                unparsed_high_queue=unparsed_high_queue,
            )
            crawled_updates_pending.extend(crawled_updates)
            print(
                f"  [Pro Harvester] Found {len(high_candidates)} parsed & {len(unparsed_high_queue)} unparsed pro matches (calls={sc}, rem_day={od.rem_day})",
                flush=True,
            )
        if crawled_updates_pending:
            try:
                worker.ingest_batch([], [], [], crawled_updates_pending)
                crawled_updates_pending = []
            except Exception as e:
                print(f"  [Warn] Pro seed flush deferred: {e}", flush=True)

    if args.mode == "radar":
        # 30-min World-Record + 难20+ VIP + Peer Friends + Watched Climber Radar:
        # Tier-0a: ALL 难25+ world-record climbers (ALWAYS scanned EVERY 30-min radar run, highest diff first!)
        # Tier-0b: 难20–24 climbers (oldest last_crawled_at first)
        # Tier-1: 难20+ climbers' active Midway peers/friends (priority >= 18) + 难10–19 climbers
        # Tier-2: LFG/watched climbers (round-robin)
        vip25_seeds = sorted(
            [s for s in seeds if int(s.get("max_difficulty") or 0) >= 25],
            key=lambda s: (-int(s.get("max_difficulty") or 0), int(s.get("last_crawled_at") or 0)),
        )
        vip20_only_seeds = sorted(
            [s for s in seeds if 20 <= int(s.get("max_difficulty") or 0) < 25],
            key=lambda s: (int(s.get("last_crawled_at") or 0), -int(s.get("max_difficulty") or 0)),
        )
        vip20_seeds = vip25_seeds + vip20_only_seeds
        vip20_aids = {int(s.get("account_id") or 0) for s in vip20_seeds}
        watched_aid_set = {int(s.get("account_id") or 0) for s in lfg_watched_seeds if int(s.get("account_id") or 0) > 0}
        wr_seeds = sorted(
            [
                s for s in seeds
                if int(s.get("account_id") or 0) not in vip20_aids
                and (int(s.get("max_difficulty") or 0) >= 10 or int(s.get("priority") or 0) >= 18)
            ],
            key=lambda s: (-int(s.get("priority") or 0), -int(s.get("max_difficulty") or 0), int(s.get("last_crawled_at") or 0)),
        )
        max_seed_calls = max(24, min(52, args.max_calls // 2))
        # Expand Midway friends/peers of up to 5 难20+ climbers each radar run so their squadmates auto-enter tracking!
        peer_seeds_new = []
        if vip20_seeds and od.can_call():
            known_all_aids = {int(s.get("account_id") or 0) for s in seeds}
            peer_seeds_new, peer_cu, p_calls = expand_high_diff_peers(
                od, vip20_seeds[:5], known_all_aids, max_peer_calls=5, max_peers_per_vip=6
            )
            crawled_updates_pending.extend(peer_cu)
            print(
                f"[Radar: 难20+ Friend/Peer Expansion] Expanded {p_calls} 难20+ VIPs -> "
                f"{len(peer_seeds_new)} active squadmates ({len(peer_cu)} brand-new saved to D1!)",
                flush=True,
            )

        vip_quota = min(len(vip20_seeds), max(len(vip25_seeds) + 8, max_seed_calls // 2))
        rem_slots = max_seed_calls - vip_quota
        peer_quota = min(len(peer_seeds_new), max(6, rem_slots // 3))
        rem_slots2 = max(0, rem_slots - peer_quota)
        watched_only = [s for s in lfg_watched_seeds if int(s.get("account_id") or 0) not in vip20_aids]
        watched_quota = min(len(watched_only), rem_slots2 // 2)
        wr_quota = min(len(wr_seeds), rem_slots2 - watched_quota)
        # Rotate 4 active Liquipedia pro players into every 30-min radar run!
        seed_ts_map = {int(s.get("account_id") or 0): int(s.get("last_crawled_at") or 0) for s in seeds}
        active_pros_rot = sorted(
            [p for p in pro_seeds if p.get("midway_games", 0) > 0 and p["account_id"] not in vip20_aids],
            key=lambda p: (seed_ts_map.get(p["account_id"], 0), -p.get("midway_games", 0)),
        )[:4]
        radar_seeds = []
        seen_r = set()
        for bucket in (
            vip20_seeds[:vip_quota],
            active_pros_rot,
            peer_seeds_new[:peer_quota],
            wr_seeds[:wr_quota],
            watched_only[:watched_quota],
            vip20_seeds[vip_quota:],
            wr_seeds[wr_quota:],
            watched_only[watched_quota:],
            high_diff_seeds,
        ):
            for s in bucket:
                aid_s = int(s.get("account_id") or 0)
                if aid_s and aid_s not in seen_r:
                    radar_seeds.append(s)
                    seen_r.add(aid_s)
                    if len(radar_seeds) >= max_seed_calls:
                        break
            if len(radar_seeds) >= max_seed_calls:
                break
        max_seed_calls = min(len(radar_seeds), max_seed_calls)
        radar_min_start = max(args.min_start_time, int(time.time()) - 48 * 3600)
        # Route 0 (ZERO OpenDota lag!): Scan Top 100 highest-diff VIP climbers EVERY 15m + 60 rotating Diff 20-45 climbers!
        valve_radar = ValveSteamAPI()
        if valve_radar.enabled and vip20_seeds:
            top_always = vip20_seeds[:100]
            rest_rot = sorted(
                vip20_seeds[100:],
                key=lambda s: (int(s.get("last_crawled_at") or 0), -int(s.get("max_difficulty") or 0)),
            )[:60]
            valve_vip_batch = top_always + rest_rot
            v_rr, v_cu, v_scanned, v_found = discover_from_valve_seeds(
                valve=valve_radar,
                seeds=valve_vip_batch,
                existing_ids=existing_ids,
                min_start_time=radar_min_start,
                max_players=len(valve_vip_batch),
                limit_per_player=15,
                already_crawled_aids=None,
                max_workers=8,
            )
            unparsed_high_queue.extend(v_rr)
            crawled_updates_pending.extend(v_cu)
            print(
                f"[Radar: Valve WebAPI 难20+ Direct] Scanned {v_scanned} VIP climbers (top {len(top_always)} + {len(rest_rot)} rotating, 0 lag, 0 OD calls) -> "
                f"found {v_found} brand-new (<48h) matches for direct GC!",
                flush=True,
            )
        print(
            f"[Radar: 难20+ VIP + Friends + Watchlist (Last 48h Priority)] Scanning {max_seed_calls} climbers "
            f"({vip_quota} 难20+ VIP + {peer_quota} 难20+ friends + {wr_quota} 难10–19 + {watched_quota} watched)...",
            flush=True,
        )
        high_candidates, crawled_updates, sc = discover_from_seeds(
            od=od,
            seeds=radar_seeds,
            existing_ids=existing_ids,
            min_start_time=radar_min_start,
            min_duration=max(900, args.min_duration),
            max_seed_calls=max_seed_calls,
            already_crawled_aids=already_crawled_aids,
            unparsed_high_queue=unparsed_high_queue,
        )
        crawled_updates_pending.extend(crawled_updates)
        print(
            f"  [Radar] Found {len(high_candidates)} fresh PARSED high-diff candidates & "
            f"{len(unparsed_high_queue)} unparsed candidates to queue (calls={sc}, rem_day={od.rem_day})",
            flush=True,
        )
        # Route 2: Global All-Anonymous High-Diff Sweep (catches even 4-player all-hidden-profile 39min+ clears!)
        discover_global_high_diff_sweep(od, existing_ids, unparsed_high_queue, lookback_hours=12, min_dur=2340, limit=24)
        if crawled_updates_pending:
            try:
                worker.ingest_batch([], [], [], crawled_updates_pending)
                crawled_updates_pending = []
            except Exception as e:
                print(f"  [Warn] Seed timestamp flush deferred: {e}", flush=True)

    if args.mode in ("high_diff", "mixed"):
        # Auto-expand Midway squadmates/friends of top 难20+ climbers in hourly run too!
        vip20_hourly = sorted(
            [s for s in seeds if int(s.get("max_difficulty") or 0) >= 20],
            key=lambda s: (int(s.get("last_crawled_at") or 0), -int(s.get("max_difficulty") or 0)),
        )
        hourly_peers = []
        if vip20_hourly and od.can_call():
            known_all_aids = {int(s.get("account_id") or 0) for s in seeds}
            hourly_peers, peer_cu, p_calls = expand_high_diff_peers(
                od, vip20_hourly[:10], known_all_aids, max_peer_calls=10, max_peers_per_vip=8
            )
            crawled_updates_pending.extend(peer_cu)
            print(
                f"[Hourly: 难20+ Friend/Peer Expansion] Expanded {p_calls} 难20+ VIPs -> "
                f"{len(hourly_peers)} active squadmates ({len(peer_cu)} brand-new saved to D1!)",
                flush=True,
            )
        # Crawl 难20+ VIPs + their friends + high-diff seeds first, then OpenDota-tracked goldmine accounts
        ordered_seeds = vip20_hourly + hourly_peers + high_diff_seeds + tracked_seeds
        max_seed_calls = min(len(ordered_seeds), max(30, args.max_calls // 7 if args.mode == "high_diff" else args.max_calls // 6))
        print(
            f"[Discovery: High-Diff + Tracked] Crawling up to {max_seed_calls} seeds "
            f"({len(high_diff_seeds)} high-diff + {len(tracked_seeds)} tracked/crawler)...",
            flush=True,
        )
        high_candidates, crawled_updates, sc = discover_from_seeds(
            od=od,
            seeds=ordered_seeds,
            existing_ids=existing_ids,
            min_start_time=args.min_start_time,
            min_duration=args.min_duration,
            max_seed_calls=max_seed_calls,
            already_crawled_aids=already_crawled_aids,
            unparsed_high_queue=unparsed_high_queue,
        )
        crawled_updates_pending.extend(crawled_updates)
        hc_wins = sum(1 for c in high_candidates.values() if c["radiant_win"])
        hc_losses = len(high_candidates) - hc_wins
        print(
            f"  Found {len(high_candidates)} fresh PARSED candidates ({hc_wins}W / {hc_losses}L) "
            f"using {sc} calls (rem_day={od.rem_day})",
            flush=True,
        )
        # Immediately persist crawled seed timestamps so concurrent runners pick fresh seeds
        # Also run Global All-Anonymous Sweep (38min+ wins, last 24h) so hourly 60-salt GC catches hidden high-diff teams!
        discover_global_high_diff_sweep(od, existing_ids, unparsed_high_queue, lookback_hours=24, min_dur=2280, limit=40)
        if crawled_updates_pending:
            try:
                worker.ingest_batch([], [], [], crawled_updates_pending)
                crawled_updates_pending = []
            except Exception as e:
                print(f"  [Warn] Seed timestamp flush deferred: {e}", flush=True)

    if args.mode == "balanced":
        # Crawl OpenDota-tracked goldmine & general accounts for balanced parsed Wins & Losses
        bal_seeds = tracked_seeds + high_diff_seeds
        bal_cands, cu, sc = discover_from_seeds(
            od=od,
            seeds=bal_seeds,
            existing_ids=existing_ids | {c["match_id"] for c in d1_balanced},
            min_start_time=args.min_start_time,
            min_duration=args.min_duration,
            max_seed_calls=min(len(bal_seeds), max(25, args.max_calls // 8)),
            already_crawled_aids=already_crawled_aids,
        )
        crawled_updates_pending.extend(cu)
        balanced_candidates = d1_balanced + sorted(bal_cands.values(), key=lambda x: (-x["start_time"], -x["score"]))
    elif args.mode == "mixed":
        balanced_candidates = [c for c in d1_balanced if c["match_id"] not in high_candidates]
    elif args.mode == "high_diff":
        # Keep D1 parsed losses/wins at the tail so we NEVER waste budget if high_diff runs low
        balanced_candidates = [c for c in d1_balanced if c["match_id"] not in high_candidates]

    # Merge queue according to mode ratios (65% high_diff / 35% balanced in mixed mode)
    ordered_high = sorted(high_candidates.values(), key=lambda x: (-x["score"], -x["start_time"]))
    queue = []
    if args.mode in ("radar", "pro"):
        queue = ordered_high
    elif args.mode == "high_diff":
        queue = ordered_high + balanced_candidates
    elif args.mode == "balanced":
        queue = balanced_candidates
    else:
        hi = bi = 0
        while hi < len(ordered_high) or bi < len(balanced_candidates):
            for _ in range(2):
                if hi < len(ordered_high):
                    queue.append(ordered_high[hi])
                    hi += 1
            if bi < len(balanced_candidates):
                queue.append(balanced_candidates[bi])
                bi += 1

    queued_ids = set(c["match_id"] for c in queue)

    # 2b. Direct Steam GC Salt Resolution for unparsed high-diff matches (bypasses OpenDota 400 block!)
    backfill_cap = 16 if args.mode in ("radar", "pro") else 40
    has_gc_tokens = bool(os.environ.get("STEAM_GC_TOKENS", "").strip())
    max_parse_reqs = 0 if has_gc_tokens else (12 if args.mode in ("radar", "pro") else 10)
    reserved_tail_calls = (backfill_cap + max_parse_reqs) if args.max_calls >= 60 else 0
    main_loop_call_cap = max(10, args.max_calls - reserved_tail_calls)
    hydrate_room = max(0, main_loop_call_cap - od.calls)

    gc_budget = int(args.max_gc_salts or 0)
    if gc_budget < 0:
        gc_budget = 0
    elif gc_budget == 0:
        # Auto-scale GC budget to 44 background accounts (~4,400 bg GC queries/day + 16 dedicated instant accounts!):
        # Since GC now returns FULL CMsgDOTAMatch details (ZERO OpenDota calls!), do NOT cap by OpenDota hydrate_room!
        gc_budget = 240 if args.mode == "pro" else (60 if args.mode == "radar" else 120)
    if unparsed_high_queue and gc_budget > 0 and has_gc_tokens:
        now_gc = int(time.time())
        if args.mode == "pro":
            # Preserve fair round-robin order across all pro players (every unverified pro gets covered first!)
            seen_pro_m = set()
            prioritized_gc = []
            for item in unparsed_high_queue:
                mid = item[4]
                if mid in existing_ids or mid in queued_ids or mid in seen_pro_m:
                    continue
                seen_pro_m.add(mid)
                prioritized_gc.append(item)
                if len(prioritized_gc) >= gc_budget:
                    break
        else:
            dedup_unparsed = {}
            for seed_d, is_win, st_t, dur_s, mid in unparsed_high_queue:
                if mid in existing_ids or mid in queued_ids:
                    continue
                # In radar mode, strictly spend GC salts on fresh (<=48h) Diff 20+ candidates!
                if args.mode == "radar" and (seed_d < 20 or is_win != 1 or st_t < now_gc - 48 * 3600):
                    continue
                prev = dedup_unparsed.get(mid)
                cand_tuple = (seed_d, is_win, st_t, dur_s, mid)
                if prev is None or (seed_d, is_win, st_t) > (prev[0], prev[1], prev[2]):
                    dedup_unparsed[mid] = cand_tuple
            ranked_all = sorted(
                dedup_unparsed.values(),
                key=lambda it: (
                    1 if (it[0] >= 20 and it[1] == 1 and it[2] >= now_gc - 48 * 3600) else 0,
                    1 if (it[0] >= 20 and it[2] >= now_gc - 48 * 3600) else 0,
                    1 if (it[0] >= 10 and it[1] == 1 and it[2] >= now_gc - 72 * 3600) else 0,
                    1 if (it[0] >= 10 and it[2] >= now_gc - 72 * 3600) else 0,
                    1 if (it[1] == 1 and it[2] >= now_gc - 48 * 3600) else 0,
                    it[0],
                    it[1],
                    it[2],
                ),
                reverse=True,
            )
            if args.mode == "radar":
                prioritized_gc = ranked_all[:gc_budget]
            else:
                # Reserve up to 25% of hourly mixed/snowball GC slots for deep-run losses (calibrates hero build winrates!)
                loss_quota = min(max(12, gc_budget // 4), sum(1 for it in ranked_all if it[1] == 0))
                win_quota = gc_budget - loss_quota
                wins_pick = [it for it in ranked_all if it[1] == 1][:win_quota]
                losses_pick = [it for it in ranked_all if it[1] == 0][:loss_quota]
                prioritized_gc = wins_pick + losses_pick
                if len(prioritized_gc) < gc_budget:
                    picked_ids = {it[4] for it in prioritized_gc}
                    for it in ranked_all:
                        if it[4] not in picked_ids:
                            prioritized_gc.append(it)
                            if len(prioritized_gc) >= gc_budget:
                                break
        if prioritized_gc:
            gc_lane = "pro" if args.mode == "pro" else ("radar" if args.mode == "radar" else "snowball")
            gc_mids = [it[4] for it in prioritized_gc]
            print(
                f"[GC Discovery] Resolving {len(gc_mids)} matches in parallel via Valve GC (lane={gc_lane}, 0 OD calls needed!)...",
                flush=True,
            )
            gc_resolved = resolve_gc_replay_urls(gc_mids, lane=gc_lane, max_per_account=min(48, max(20, gc_budget)))
            gc_cands = []
            skipped_non_midway = 0
            new_skip_ids = set()
            for seed_d, is_win, st_t, dur_s, mid in prioritized_gc:
                info = gc_resolved.get(mid)
                if not info:
                    continue
                if info.get("replay_expired"):
                    # Only permanently blacklist true Valve EXPIRED (replay_state==2) matches older than 14 days!
                    # Never permanently skip replay_state==1 (NOT_RECORDED, transient on fresh matches).
                    r_state = int(info.get("replay_state") or 0)
                    r_st = int(info.get("start_time") or st_t or 0)
                    if r_state == 2 and r_st > 0 and (now_gc - r_st) > 14 * 86400:
                        new_skip_ids.add(mid)
                    continue
                if not info.get("replay_url"):
                    continue
                if int(info.get("game_mode") or 0) != 19:
                    skipped_non_midway += 1
                    new_skip_ids.add(mid)
                    continue
                gc_match = info.get("match") if isinstance(info.get("match"), dict) else None
                real_dur = int(info.get("duration") or dur_s or 0)
                real_win = 1 if info.get("radiant_win") else 0
                real_st = int(info.get("start_time") or st_t or 0)
                if real_dur < 600 or real_dur > 14400:
                    skipped_non_midway += 1
                    new_skip_ids.add(mid)
                    continue
                if gc_match and len(gc_match.get("players") or []) != 4:
                    skipped_non_midway += 1
                    new_skip_ids.add(mid)
                    continue
                # In radar mode (non-pro), prioritize wins (or Diff 25+ attempts) to keep radar blazing fast
                if args.mode == "radar" and not real_win and seed_d < 25:
                    continue
                queued_ids.add(mid)
                gc_cands.append(
                    {
                        "match_id": mid,
                        "start_time": real_st,
                        "duration": real_dur,
                        "radiant_win": real_win,
                        "parsed": 1,
                        "seen_count": 1,
                        "source": "steam_gc",
                        "score": 1000 + seed_d * 20 + (80 if real_win else 0),
                        "gc_replay_url": info["replay_url"],
                        "gc_cluster": int(info.get("cluster") or 0),
                        "gc_match": gc_match,
                    }
                )
            if new_skip_ids:
                try:
                    # Re-read latest remote skip list before writing to avoid concurrent overwrite between Pro/Snowball runs
                    latest_snap = worker.get_snapshot("gc_skip_ids")
                    remote_ids = {str(x) for x in (latest_snap.get("ids") or []) if str(x).isdigit()} if isinstance(latest_snap, dict) else set()
                    merged_skips = sorted(remote_ids | gc_skip_ids | new_skip_ids, key=lambda x: int(x), reverse=True)[:25000]
                    worker.put_snapshot("gc_skip_ids", {"ids": merged_skips, "updated_at": int(time.time())}, len(merged_skips))
                    print(f"[GC Skip Cache] Saved +{len(new_skip_ids)} non-Midway/short/expired IDs (total cached={len(merged_skips):,}) — never re-queried again!", flush=True)
                except Exception as e:
                    print(f"  [Warn] Failed to persist gc_skip_ids: {e}", flush=True)
            if gc_cands:
                # Prepend Steam-GC resolved full matches to front of queue!
                queue = gc_cands + queue
                print(
                    f"[GC Discovery] Prepended {len(gc_cands)} full Valve-GC Midway matches to queue "
                    f"(skipped={skipped_non_midway}, 0 OpenDota /matches calls needed!)",
                    flush=True,
                )

    print(f"[Queue] Total unique candidates queued: {len(queue)} | OD calls used so far: {od.calls}", flush=True)

    # 3. Hydration + Parallel dem_diff + Live 2-Hop Teammate Snowball + Incremental Flushing
    lock = threading.Lock()
    buf_verified = []
    buf_runs = []
    buf_player_items = []
    buf_crawler_accounts = []
    buf_match_builds = []
    newly_verified_total = 0
    newly_wins = 0
    newly_losses = 0
    newly_builds = 0
    failed_dem = 0
    new_diff_hist = Counter()
    discovered_2hop_aids = {}  # aid -> max_diff found in this run (includes ALL newly seen teammates!)
    two_hop_rounds_done = 0
    max_2hop_seed_calls = 15 if args.mode == "radar" else (40 if args.mode == "high_diff" else 25)
    two_hop_calls_used = 0

    def flush_buffers(force=False):
        nonlocal buf_verified, buf_runs, buf_player_items, buf_crawler_accounts, buf_match_builds, crawled_updates_pending
        with lock:
            if not force and len(buf_verified) < args.flush_size and len(buf_match_builds) < args.flush_size:
                return
            vm = buf_verified
            rn = buf_runs
            pi = buf_player_items
            ca = buf_crawler_accounts + crawled_updates_pending
            mb = buf_match_builds
            if not (vm or rn or pi or ca or mb):
                return
            buf_verified = []
            buf_runs = []
            buf_player_items = []
            buf_crawler_accounts = []
            buf_match_builds = []
            crawled_updates_pending = []

        resp = worker.ingest_batch(vm, rn, pi, ca, match_builds=mb)
        print(
            f"  [Flush -> D1] verified={len(vm)} runs={len(rn)} items={len(pi)} builds={len(mb)} accounts={len(ca)} "
            f"-> ok={resp.get('ok')} stmts={resp.get('statements')}",
            flush=True,
        )

    def process_match(mid: str, od_match: dict, gc_replay_url: str = "", gc_cluster: int = 0):
        nonlocal newly_verified_total, newly_wins, newly_losses, newly_builds, failed_dem
        rurl = od_match.get("replay_url") or gc_replay_url or ""
        if gc_cluster and not od_match.get("cluster"):
            od_match["cluster"] = gc_cluster
        dem = extract_replay_difficulty(dem_diff_bin, mid, rurl, full_build=True)
        rdiff = int(dem.get("difficulty") or 0) if dem.get("ok") else 0
        if rdiff < 1:
            with lock:
                failed_dem += 1
            return mid, 0, dem.get("error", "no_diff")

        b_obj = dem.get("build")
        parsed = parse_verified_match(od_match, rdiff, dem_build=b_obj)
        if not parsed:
            with lock:
                failed_dem += 1
            return mid, 0, "invalid_midway_match"

        vm = parsed["verified_match"]
        b_json = json.dumps(b_obj, ensure_ascii=False, separators=(",", ":")) if (isinstance(b_obj, dict) and b_obj.get("p")) else ""
        with lock:
            existing_verified[mid] = vm
            buf_verified.append(vm)
            if parsed["run"]:
                buf_runs.append(parsed["run"])
            buf_player_items.extend(parsed["player_items"])
            if b_json:
                buf_match_builds.append({"match_id": mid, "builds_json": b_json})
                newly_builds += 1
            buf_crawler_accounts.extend(parsed["crawler_accounts"])
            newly_verified_total += 1
            if vm["radiant_win"]:
                newly_wins += 1
            else:
                newly_losses += 1
            new_diff_hist[rdiff] += 1
            # Record ALL teammates of verified matches (prioritized by rdiff) for 2-hop tracked-player snowball!
            for aid in parsed["account_ids"]:
                if aid not in already_crawled_aids:
                    discovered_2hop_aids[aid] = max(discovered_2hop_aids.get(aid, 0), rdiff)

        return mid, rdiff, "OK"

    futures = []
    q_idx = 0
    hydrated = 0
    try:
        with ThreadPoolExecutor(max_workers=args.workers) as ex:
            while True:
                # Check if we discovered fresh 2-hop teammates (skip in pure Valve pro mode when max_calls <= 20)
                if (
                    args.mode != "pro"
                    and od.can_call()
                    and od.calls < main_loop_call_cap
                    and two_hop_calls_used < max_2hop_seed_calls
                    and (q_idx >= len(queue) or (hydrated > 0 and hydrated % 90 == 0))
                ):
                    with lock:
                        min_d_filter = 1 if q_idx >= len(queue) else 7
                        fresh_2hop = sorted(
                            [
                                {
                                    "account_id": aid,
                                    "max_difficulty": md,
                                    "priority": 12 if md >= 10 else (10 if md >= 8 else (6 if md >= 6 else 4)),
                                }
                                for aid, md in discovered_2hop_aids.items()
                                if aid not in already_crawled_aids and md >= min_d_filter
                            ],
                            key=lambda x: -x["max_difficulty"],
                        )[: min(10, max_2hop_seed_calls - two_hop_calls_used)]
                    if fresh_2hop:
                        two_hop_rounds_done += 1
                        print(
                            f"  [2-Hop Snowball #{two_hop_rounds_done}] Expanding {len(fresh_2hop)} newly discovered teammates (top diff=难{fresh_2hop[0]['max_difficulty']})...",
                            flush=True,
                        )
                        new_cands, cu, sc = discover_from_seeds(
                            od=od,
                            seeds=fresh_2hop,
                            existing_ids=existing_ids | queued_ids,
                            min_start_time=args.min_start_time,
                            min_duration=args.min_duration,
                            max_seed_calls=len(fresh_2hop),
                            already_crawled_aids=already_crawled_aids,
                            unparsed_high_queue=unparsed_high_queue,
                        )
                        two_hop_calls_used += sc
                        with lock:
                            crawled_updates_pending.extend(cu)
                        if new_cands:
                            top_new = sorted(new_cands.values(), key=lambda x: (-x["score"], -x["start_time"]))
                            for c in top_new:
                                queued_ids.add(c["match_id"])
                            # Prepend high-priority 2-hop matches right after current cursor!
                            queue[q_idx:q_idx] = top_new
                            print(
                                f"    -> Prepended {len(top_new)} fresh PARSED 2-hop candidates (rem_day={od.rem_day})",
                                flush=True,
                            )

                if q_idx >= len(queue):
                    break

                cand = queue[q_idx]
                q_idx += 1
                mid = cand["match_id"]
                if mid in existing_verified:
                    continue

                if isinstance(cand.get("gc_match"), dict) and cand["gc_match"].get("match_id"):
                    # ZERO OpenDota API calls: Valve GC already delivered complete CMsgDOTAMatch + replay_url!
                    od_match = cand["gc_match"]
                else:
                    if not od.can_call() or od.calls >= main_loop_call_cap:
                        continue
                    od_match, st = od.get_json(f"/matches/{mid}")
                    if st != "OK":
                        if "LIMIT" in st or "MAX_CALLS" in st:
                            print(f"  [STOP OD] {st} (continuing any Valve GC matches)", flush=True)
                            continue
                        continue

                hydrated += 1
                futures.append(
                    ex.submit(
                        process_match,
                        mid,
                        od_match,
                        cand.get("gc_replay_url") or "",
                        int(cand.get("gc_cluster") or 0),
                    )
                )

                # Periodically drain completed futures & flush every 40 verified matches
                if hydrated % 15 == 0:
                    still = []
                    for f in futures:
                        if f.done():
                            try:
                                f.result()
                            except Exception as e:
                                print(f"  [Worker err] {e}", flush=True)
                        else:
                            still.append(f)
                    futures = still
                    flush_buffers(force=False)
                    if hydrated % 30 == 0:
                        with lock:
                            hist_str = dict(sorted(new_diff_hist.items()))
                            n_ver = newly_verified_total
                            n_w = newly_wins
                            n_l = newly_losses
                            n_fail = failed_dem
                        print(
                            f"  [Progress] calls={od.calls}/{args.max_calls} hydrated={hydrated} "
                            f"new_verified={n_ver} ({n_w}W/{n_l}L) dem_fail={n_fail} "
                            f"rem_min={od.rem_min} rem_day={od.rem_day} new_diffs={hist_str}",
                            flush=True,
                        )

            for f in as_completed(futures):
                try:
                    f.result()
                except Exception as e:
                    print(f"  [Worker err] {e}", flush=True)
                flush_buffers(force=False)
    finally:
        flush_buffers(force=True)

    # 3b. Backfill Full Builds (Relics + Socketed Augments) for existing D1 verified_matches (highest diff first!)
    if od.rem_day > args.min_day_reserve + 20 and od.calls < args.max_calls - 2:
        try:
            miss_resp = worker.get_missing_builds(limit=backfill_cap)
            miss_list = miss_resp.get("matches") or []
            if miss_list:
                print(
                    f"[Build Backfill] Backfilling Relics & Socketed Gems for up to {len(miss_list)} existing D1 replays "
                    f"(already unpacked: {miss_resp.get('builds_total', 0)})...",
                    flush=True,
                )
                bf_builds = []
                bf_runs = []
                bf_vms = []

                def backfill_one(mid: str, rurl: str, od_m: dict, known_diff: int):
                    dem = extract_replay_difficulty(dem_diff_bin, mid, rurl, full_build=True)
                    b_obj = dem.get("build") if dem.get("ok") else None
                    if isinstance(b_obj, dict) and b_obj.get("p"):
                        rdiff = int(dem.get("difficulty") or known_diff or 0)
                        parsed_bf = parse_verified_match(od_m, rdiff, dem_build=b_obj) if rdiff >= 1 else None
                        return (
                            mid,
                            json.dumps(b_obj, ensure_ascii=False, separators=(",", ":")),
                            parsed_bf.get("run") if parsed_bf else None,
                            parsed_bf.get("verified_match") if parsed_bf else None,
                        )
                    return mid, "", None, None

                with ThreadPoolExecutor(max_workers=min(10, args.workers)) as bex:
                    bf_futs = []
                    bf_used = 0
                    for row in miss_list:
                        if bf_used >= backfill_cap or not od.can_call() or od.calls >= args.max_calls - 2:
                            break
                        mid = str(row.get("match_id") or "")
                        if not mid:
                            continue
                        od_m, st = od.get_json(f"/matches/{mid}")
                        bf_used += 1
                        if st != "OK":
                            if "LIMIT" in st or "MAX_CALLS" in st:
                                break
                            continue
                        rurl = od_m.get("replay_url") or ""
                        if rurl:
                            bf_futs.append(bex.submit(backfill_one, mid, rurl, od_m, int(row.get("difficulty") or 0)))
                    for f in as_completed(bf_futs):
                        try:
                            mid_b, b_str, run_b, vm_b = f.result()
                            if b_str:
                                bf_builds.append({"match_id": mid_b, "builds_json": b_str})
                                if run_b:
                                    bf_runs.append(run_b)
                                if vm_b:
                                    bf_vms.append(vm_b)
                        except Exception:
                            pass
                if bf_builds:
                    for i_bf in range(0, len(bf_builds), 15):
                        chunk_b = bf_builds[i_bf : i_bf + 15]
                        c_mids = {x["match_id"] for x in chunk_b}
                        chunk_r = [r for r in bf_runs if r["match_id"] in c_mids]
                        chunk_v = [v for v in bf_vms if v["match_id"] in c_mids]
                        r_bf = worker.ingest_batch(chunk_v, chunk_r, [], [], match_builds=chunk_b)
                        print(
                            f"  [Build Backfill -> D1] Saved {len(chunk_b)} builds + {len(chunk_r)} upgraded runs (ok={r_bf.get('ok')})",
                            flush=True,
                        )
        except Exception as e:
            print(f"  [Warn] Build backfill skipped: {e}", flush=True)

    # Queue ultra-high-diff (难10+) unparsed matches for OpenDota background parsing ONLY if STEAM_GC_TOKENS is unavailable
    # (OpenDota commit 694eed4c rejects POST /api/request for game_mode=19 event matches with HTTP 400).
    if (
        not os.environ.get("STEAM_GC_TOKENS", "").strip()
        and unparsed_high_queue
        and od.rem_day > args.min_day_reserve + 15
        and od.calls < args.max_calls
    ):
        seen_req = set()
        req_sent = 0
        attempts = 0
        now_req = int(time.time())
        prioritized_unparsed = sorted(
            unparsed_high_queue,
            key=lambda item: (
                1 if (item[0] >= 20 and item[2] >= now_req - 48 * 3600) else 0,
                1 if item[2] >= now_req - 86400 else 0,
                item[0],
                item[1],
                item[2],
            ),
            reverse=True,
        )
        for item in prioritized_unparsed:
            mid = item[4]
            if req_sent >= max_parse_reqs or attempts >= max_parse_reqs + 4 or not od.can_call():
                break
            if mid in seen_req or mid in existing_verified:
                continue
            seen_req.add(mid)
            attempts += 1
            if od.post_parse_request(mid):
                req_sent += 1
        if req_sent:
            print(f"[Parse Queue] Requested OpenDota background parse for {req_sent} 难10+ matches for next wave!", flush=True)

    # 4. Full 100k-Ready Per-Difficulty Meta Recomputation & Push
    after_diff_counts = Counter(int(r.get("difficulty") or 0) for r in existing_verified.values())
    after_8plus = sum(v for k, v in after_diff_counts.items() if k >= 8)

    print(
        f"\n=== Harvest Complete | calls={od.calls} stop={od.stop_reason or 'QUEUE_DONE'} "
        f"new_verified={newly_verified_total} ({newly_wins}W/{newly_losses}L) dem_fail={failed_dem} "
        f"rem_day={od.rem_day} ===",
        flush=True,
    )
    print(f"  New diffs harvested: {dict(sorted(new_diff_hist.items()))}", flush=True)
    print(f"  Total verified_matches now: {len(existing_verified)} | 难8+: {before_8plus} -> {after_8plus} (+{after_8plus - before_8plus})", flush=True)

    if not args.skip_recompute and (newly_verified_total > 0 or args.mode not in ("pro", "radar")):
        print("=== Re-syncing full verified_matches from D1 & recomputing 100k-ready snapshots ===", flush=True)
        try:
            fresh_verified = worker.export_all_verified(ids_only=False)
            if len(fresh_verified) >= len(existing_verified) or use_ids_only_startup:
                existing_verified = fresh_verified
        except Exception as e:
            print(f"  [Warn] Re-sync failed ({e}), using in-memory set ({len(existing_verified)})", flush=True)
        full_rows = [r for r in existing_verified.values() if int(r.get("difficulty") or 0) >= 1]
        if full_rows:
            by_diff, progress, by_exact = compute_full_snapshots(full_rows)
            try:
                r2 = worker.put_snapshot("verified_progress", progress, progress["total_matches"])
            except Exception as e:
                print(f"  [Warn] verified_progress snapshot failed: {e}", flush=True)
                r2 = {}
            try:
                r1 = worker.put_snapshot("by_difficulty", by_diff, by_diff["total_matches"])
            except Exception as e:
                print(f"  [Warn] by_difficulty snapshot failed: {e}", flush=True)
                r1 = {}
            exact_pushed = 0
            exact_items = [
                {
                    "key": f"per_diff_exact:{dk}",
                    "payload": ex_val,
                    "sample_matches": int(ex_val.get("total_matches", 0)),
                }
                for dk, ex_val in by_exact.items()
            ]
            for i_ex in range(0, len(exact_items), 12):
                chunk_ex = exact_items[i_ex : i_ex + 12]
                try:
                    worker.put_snapshots_batch(chunk_ex)
                    exact_pushed += len(chunk_ex)
                except Exception:
                    for item in chunk_ex:
                        try:
                            worker.put_snapshot(item["key"], item["payload"], item["sample_matches"])
                            exact_pushed += 1
                        except Exception as e:
                            print(f"  [Warn] {item['key']} snapshot failed: {e}", flush=True)
            print(
                f"  [Snapshot OK] by_difficulty ({r1.get('bytes', 0):,} bytes) | "
                f"verified_progress ({r2.get('bytes', 0):,} bytes) | per_diff_exact ({exact_pushed}/{len(by_exact)} diffs)",
                flush=True,
            )
            print(
                f"  [Progress Tracker] {progress['total_matches']:,} / {progress['target']:,} "
                f"({progress['progress_pct']}%) | W={progress['total_wins']} L={progress['total_losses']} "
                f"WR={progress['overall_clear_rate_pct']}% | max_diff=难{progress['max_difficulty']}",
                flush=True,
            )
            print(f"  [Breakdown by diff] {json.dumps(progress['breakdown_by_diff'], ensure_ascii=False)}", flush=True)

        # Auto-refresh Liquipedia Pro Players Leaderboard snapshot from live D1
        if pro_raw_players:
            try:
                rp = worker.refresh_pro_leaderboard(pro_raw_players)
                print(
                    f"  [Pro Leaderboard OK] active={rp.get('active_pros')} verified={rp.get('verified_pros')} "
                    f"matches={rp.get('unique_verified_matches')} max=难{rp.get('max_pro_diff')} ({rp.get('bytes', 0):,} bytes)",
                    flush=True,
                )
            except Exception as e:
                print(f"  [Warn] Pro leaderboard refresh skipped: {e}", flush=True)

        # Also refresh Global 7-day Explorer snapshots on clean IP (skip in fast 30-min radar mode)
        if not args.no_global_refresh and args.mode != "radar" and od.rem_day > args.min_day_reserve + 45:
            if od.rem_min <= 8:
                print(f"  [Explorer] Waiting 62s for OpenDota minute quota reset (rem_min={od.rem_min})...", flush=True)
                time.sleep(62)
            refresh_global_explorer_snapshots(od, worker)


def refresh_global_explorer_snapshots(od, worker):
    """Refresh 7-day global_stats, daily_trend, hero_meta, comp_meta, and speedruns via OpenDota Explorer."""
    print("=== Refreshing Global 7-Day Explorer Snapshots (clean IP) ===", flush=True)
    now = int(time.time())
    since7d = now - 7 * 86400
    hero_ids_csv = ",".join(str(k) for k in sorted(HERO_ID_TO_SLUG.keys()))

    def run_sql(sql, label):
        q_url = "https://api.opendota.com/api/explorer?sql=" + urllib.parse.quote(sql)
        for attempt in range(3):
            req = urllib.request.Request(q_url, headers={"User-Agent": "dota2midway-snowball/2.2"})
            try:
                with urllib.request.urlopen(req, timeout=30) as r:
                    data = json.loads(r.read().decode("utf-8"))
                    if data.get("err"):
                        print(f"  [Explorer {label} SQL err] {data.get('err')}", flush=True)
                        return []
                    return data.get("rows") or []
            except urllib.error.HTTPError as e:
                if e.code == 429 and attempt < 2:
                    wait_s = 35 if attempt == 0 else 65
                    print(f"  [Explorer {label} 429] Cooling down {wait_s}s before retry {attempt + 1}/2...", flush=True)
                    time.sleep(wait_s)
                    continue
                print(f"  [Explorer {label} err] {e}", flush=True)
                return []
            except Exception as e:
                print(f"  [Explorer {label} err] {e}", flush=True)
                return []
        return []

    # 1. Daily trend + 7d global summary
    daily_rows = run_sql(
        f"""
        SELECT
          to_char(to_timestamp(start_time) AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day,
          COUNT(*)::int AS total_matches,
          SUM(CASE WHEN radiant_win THEN 1 ELSE 0 END)::int AS wins,
          ROUND(AVG(CASE WHEN radiant_win THEN duration END))::int AS avg_win_dur
        FROM public_matches
        WHERE game_mode = 19 AND array_length(radiant_team, 1) = 4
          AND start_time >= {since7d} AND duration >= 60
        GROUP BY 1 ORDER BY 1 ASC
        """,
        "daily_trend",
    )
    if daily_rows:
        tm_all, w_all = 0, 0
        trend = []
        for r in daily_rows:
            tm = int(r.get("total_matches") or 0)
            w = int(r.get("wins") or 0)
            tm_all += tm
            w_all += w
            trend.append({
                "day": r.get("day"),
                "matches": tm,
                "wins": w,
                "winrate": round((w / tm) * 100.0, 2) if tm > 0 else 0.0,
                "avg_win_duration": int(r.get("avg_win_dur") or 0),
            })
        worker.put_snapshot("daily_trend", trend, tm_all)
        worker.put_snapshot(
            "global_stats",
            {
                "window_days": 7,
                "total_matches": tm_all,
                "total_wins": w_all,
                "clear_rate": round((w_all / tm_all) * 100.0, 2) if tm_all > 0 else 0.0,
                "updated_at": now,
            },
            tm_all,
        )
        print(f"  [Global OK] 7d={tm_all:,} matches ({w_all:,} wins, {len(trend)} days incl. {trend[-1]['day']})", flush=True)

    time.sleep(1.2)
    # 2. Hero meta across 250k recent matches
    hero_rows = run_sql(
        f"""
        WITH recent AS MATERIALIZED (
          SELECT radiant_team, radiant_win, duration
          FROM public_matches
          WHERE game_mode = 19 AND array_length(radiant_team, 1) = 4
            AND start_time >= {since7d} AND duration >= 120
          ORDER BY match_id DESC LIMIT 250000
        )
        SELECT
          h::int AS hero_id,
          COUNT(*)::int AS picks,
          SUM(CASE WHEN radiant_win THEN 1 ELSE 0 END)::int AS wins,
          ROUND(AVG(CASE WHEN radiant_win THEN duration END))::int AS avg_win_dur
        FROM recent, unnest(recent.radiant_team) AS h
        WHERE h IN ({hero_ids_csv})
        GROUP BY h
        ORDER BY SUM(CASE WHEN radiant_win THEN 1 ELSE 0 END)::float / NULLIF(COUNT(*), 0) DESC
        """,
        "hero_meta",
    )
    if hero_rows:
        tot_picks = sum(int(r.get("picks") or 0) for r in hero_rows)
        sample_m = max(1, round(tot_picks / 4))
        hmeta = []
        for r in hero_rows:
            hid = int(r.get("hero_id") or 0)
            p = int(r.get("picks") or 0)
            w = int(r.get("wins") or 0)
            hmeta.append({
                "hero_id": hid,
                "slug": HERO_ID_TO_SLUG.get(hid, f"hero_{hid}"),
                "picks": p,
                "wins": w,
                "winrate": round((w / p) * 100.0, 2) if p > 0 else 0.0,
                "pickrate": round((p / sample_m) * 100.0, 2),
                "avg_win_duration": int(r.get("avg_win_dur") or 0),
            })
        worker.put_snapshot("hero_meta", hmeta, sample_m)
        print(f"  [HeroMeta OK] {len(hmeta)} heroes across {sample_m:,} matches", flush=True)

    time.sleep(1.2)
    # 3. Top 20 4-hero comps
    comp_rows = run_sql(
        f"""
        WITH recent AS MATERIALIZED (
          SELECT (SELECT array_agg(x ORDER BY x) FROM unnest(radiant_team) x) AS sorted_team,
                 radiant_win, duration
          FROM public_matches
          WHERE game_mode = 19 AND array_length(radiant_team, 1) = 4
            AND start_time >= {since7d} AND duration >= 120
          ORDER BY match_id DESC LIMIT 250000
        )
        SELECT sorted_team, COUNT(*)::int AS matches,
               SUM(CASE WHEN radiant_win THEN 1 ELSE 0 END)::int AS wins,
               ROUND(AVG(CASE WHEN radiant_win THEN duration END))::int AS avg_win_dur
        FROM recent GROUP BY sorted_team HAVING COUNT(*) >= 40
        ORDER BY COUNT(*) DESC LIMIT 20
        """,
        "comp_meta",
    )
    if comp_rows:
        comps = []
        for r in comp_rows:
            hids = [int(x) for x in (r.get("sorted_team") or [])]
            m_cnt = int(r.get("matches") or 0)
            w_cnt = int(r.get("wins") or 0)
            comps.append({
                "hero_ids": hids,
                "slugs": [HERO_ID_TO_SLUG.get(h, f"hero_{h}") for h in hids],
                "matches": m_cnt,
                "wins": w_cnt,
                "winrate": round((w_cnt / m_cnt) * 100.0, 2) if m_cnt > 0 else 0.0,
                "avg_win_duration": int(r.get("avg_win_dur") or 0),
            })
        worker.put_snapshot("comp_meta", comps, 250000)
        print(f"  [CompMeta OK] {len(comps)} comps", flush=True)

    time.sleep(1.2)
    # 4. Top 60 verified speedruns
    speed_rows = run_sql(
        f"""
        SELECT match_id, duration, start_time, avg_rank_tier, cluster, radiant_team
        FROM public_matches
        WHERE game_mode = 19 AND array_length(radiant_team, 1) = 4
          AND radiant_win = true AND start_time >= {since7d}
          AND duration >= 900 AND duration <= 1800
        ORDER BY duration ASC LIMIT 60
        """,
        "speedruns",
    )
    if speed_rows:
        speeds = []
        for r in speed_rows:
            dur = int(r.get("duration") or 0)
            st = int(r.get("start_time") or 0)
            hids = [int(x) for x in (r.get("radiant_team") or [])]
            speeds.append({
                "match_id": str(r.get("match_id")),
                "duration_sec": dur,
                "duration_str": f"{dur // 60}:{dur % 60:02d}",
                "start_time": st,
                "date": time.strftime("%Y-%m-%d", time.gmtime(st)) if st else "",
                "avg_rank_tier": int(r.get("avg_rank_tier") or 0),
                "cluster": int(r.get("cluster") or 0),
                "hero_ids": hids,
                "slugs": [HERO_ID_TO_SLUG.get(h, f"hero_{h}") for h in hids],
            })
        worker.put_snapshot("speedruns", speeds, len(speeds))
        print(f"  [Speedruns OK] {len(speeds)} speedruns (fastest={speeds[0]['duration_str']})", flush=True)


if __name__ == "__main__":
    main()
