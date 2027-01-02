#!/usr/bin/env python3
"""
Builds the COMPLETE 128x128 Hero-vs-Hero Bayesian-Smoothed Matchup Advantage Matrix
for the #draft (Dota2Picker-grade 5v5 Lineup Winrate & Counter-Pick Calculator).

Output: /Users/minic/M2/dota2/data/matchup_matrix.json (~65 KB compact JSON)
Format:
{
  "updated_at": "...",
  "slugs": ["abaddon", "alchemist", ...],        // ordered hero index 0..127
  "hi_wr": [51.2, ...],                          // Divine+Immortal baseline WR
  "all_wr": [52.1, ...],                         // All-bracket baseline WR
  "adv": { "axe": [0, 12, -18, ...], ... }       // advantage * 10 (int, e.g. 12 => +1.2% vs slugs[j])
}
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
META_LIVE = ROOT / "dota2" / "data" / "meta_live.json"
OUT_PATH = ROOT / "dota2" / "data" / "matchup_matrix.json"
API_BASE = "https://api.opendota.com/api"
API_KEY = os.environ.get("OPENDOTA_API_KEY", "").strip()
K_SMOOTH = 50.0


def fetch_json(endpoint: str, retries: int = 5):
    sep = "&" if "?" in endpoint else "?"
    url = f"{API_BASE}{endpoint}" + (f"{sep}api_key={API_KEY}" if API_KEY else "")
    for attempt in range(retries):
        req = urllib.request.Request(url, headers={"User-Agent": "dota2midway-draft/1.0"})
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 429:
                wait = min(30, 4 * (attempt + 1))
                print(f"  [429] {endpoint}, sleep {wait}s", flush=True)
                time.sleep(wait)
                continue
            if e.code >= 500:
                time.sleep(3 * (attempt + 1))
                continue
            raise
        except Exception:
            if attempt < retries - 1:
                time.sleep(2 * (attempt + 1))
                continue
            raise
    return None


def main() -> None:
    core = json.loads(CODEX_CORE.read_text(encoding="utf-8"))
    meta = json.loads(META_LIVE.read_text(encoding="utf-8"))
    heroes = sorted(core["heroes"], key=lambda h: h["slug"])
    slugs = [h["slug"] for h in heroes]
    slug_to_idx = {s: i for i, s in enumerate(slugs)}
    id_to_slug = {h["id"]: h["slug"] for h in heroes}
    n = len(slugs)

    hi_wr_arr = [round(float((meta["heroes"].get(s) or {}).get("hi_wr", 50.0)), 1) for s in slugs]
    all_wr_arr = [round(float((meta["heroes"].get(s) or {}).get("all_wr", 50.0)), 1) for s in slugs]
    base_wr = {s: hi_wr_arr[i] for i, s in enumerate(slugs)}

    adv_rows: dict[str, list[int]] = {}
    if OUT_PATH.exists() and "--force" not in sys.argv:
        try:
            old = json.loads(OUT_PATH.read_text(encoding="utf-8"))
            if old.get("slugs") == slugs:
                adv_rows = old.get("adv", {})
        except Exception:
            pass

    delay = 0.25 if API_KEY else 1.05
    print(f"Building full {n}x{n} matchup matrix (existing={len(adv_rows)}/{n}, delay={delay}s)...", flush=True)
    for i, h in enumerate(heroes, 1):
        slug = h["slug"]
        if slug in adv_rows and len(adv_rows[slug]) == n:
            continue
        m_raw = fetch_json(f"/heroes/{h['id']}/matchups") or []
        time.sleep(delay)

        row = [0] * n
        my_base = base_wr[slug]
        for m in m_raw:
            opp_slug = id_to_slug.get(int(m.get("hero_id") or 0))
            gp = int(m.get("games_played") or 0)
            wins = int(m.get("wins") or 0)
            if not opp_slug or opp_slug == slug or gp < 10:
                continue
            opp_base = base_wr[opp_slug]
            expected = max(35.0, min(65.0, my_base + (50.0 - opp_base)))
            smooth_wr = 100.0 * (wins + K_SMOOTH * (expected / 100.0)) / (gp + K_SMOOTH)
            adv_tenths = int(round((smooth_wr - expected) * 10))
            row[slug_to_idx[opp_slug]] = adv_tenths
        adv_rows[slug] = row

        if i % 16 == 0 or i == n:
            out_obj = {
                "updated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
                "slugs": slugs,
                "hi_wr": hi_wr_arr,
                "all_wr": all_wr_arr,
                "adv": adv_rows,
            }
            OUT_PATH.write_text(json.dumps(out_obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            print(f"  Matrix progress: {i}/{n} ({OUT_PATH.stat().st_size/1024:.1f} KB)", flush=True)

    print(f"DONE! Full {n}x{n} matchup_matrix.json ready ({OUT_PATH.stat().st_size/1024:.1f} KB).", flush=True)


if __name__ == "__main__":
    main()
