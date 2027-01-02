#!/usr/bin/env python3
"""
Extracts & transcodes authentic Valve in-game Arcana / Persona / Hero FX WebM preview clips
from the local Dota 2 installation into lightweight looping web clips (dota2/art/fx/*.webm)
and builds dota2/data/wardrobe_fx_clips.json.

Also maps all Valve official CDN ability demo videos automatically in the frontend.
"""

from __future__ import annotations
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "dota2" / "data"
FX_DIR = ROOT / "dota2" / "art" / "fx"
DOTA_VIDS = Path("/Users/minic/Library/Application Support/Steam/steamapps/common/dota 2 beta/game/dota/panorama/videos")

# Real Valve official promo/persona showcase WebMs -> mapped by hero slug & cosmetic category
CLIP_SOURCES = [
    ("pudge", "persona", DOTA_VIDS / "heroes/npc_dota_hero_pudge_persona1.webm", "pudge_persona.webm", 6),
    ("invoker", "persona", DOTA_VIDS / "heroes/npc_dota_hero_invoker_persona1.webm", "invoker_persona.webm", 6),
    ("phantom_assassin", "persona", DOTA_VIDS / "heroes/npc_dota_hero_phantom_assassin_persona1.webm", "pa_persona.webm", 6),
    ("antimage", "persona", DOTA_VIDS / "heroes/npc_dota_hero_antimage_persona1.webm", "am_persona.webm", 6),
    ("crystal_maiden", "persona", DOTA_VIDS / "heroes/npc_dota_hero_crystal_maiden_persona1.webm", "cm_persona.webm", 6),
    ("dragon_knight", "persona", DOTA_VIDS / "heroes/npc_dota_hero_dragon_knight_persona1.webm", "dk_persona.webm", 6),
    ("mirana", "persona", DOTA_VIDS / "heroes/npc_dota_hero_mirana_persona1.webm", "mirana_persona.webm", 6),
    ("skywrath_mage", "arcana", DOTA_VIDS / "promo/skywrath_arcana.webm", "skywrath_arcana.webm", 7),
    ("vengefulspirit", "arcana", DOTA_VIDS / "promo/venge_arcana.webm", "venge_arcana.webm", 7),
    ("razor", "arcana", DOTA_VIDS / "promo/razor_arcana.webm", "razor_arcana.webm", 7),
    ("faceless_void", "arcana", DOTA_VIDS / "promo/faceless_void_arcana.webm", "void_arcana.webm", 7),
    ("tidehunter", "carnival", DOTA_VIDS / "heroes/npc_dota_hero_tidehunter_carnival.webm", "tide_carnival.webm", 6),
]


def transcode_clip(src: Path, dst: Path, max_sec: int = 6) -> bool:
    if dst.exists() and dst.stat().st_size > 10000:
        return True
    if not src.exists():
        return False
    dst.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y", "-i", str(src),
        "-t", str(max_sec),
        "-an",
        "-vf", "scale=560:-2:flags=lanczos,fps=24",
        "-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "0", "-deadline", "good", "-cpu-used", "4",
        str(dst),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    return res.returncode == 0 and dst.exists() and dst.stat().st_size > 5000


def main() -> None:
    FX_DIR.mkdir(parents=True, exist_ok=True)
    clips: dict[str, str] = {}
    for slug, kind, src, fname, dur in CLIP_SOURCES:
        dst = FX_DIR / fname
        ok = transcode_clip(src, dst, dur)
        if ok:
            clips[f"{slug}:{kind}"] = f"art/fx/{fname}"
            print(f"  OK {slug}:{kind} -> {fname} ({dst.stat().st_size//1024} KB)", flush=True)
        else:
            print(f"  SKIP {slug}:{kind} (missing or failed)", flush=True)

    out_path = DATA_DIR / "wardrobe_fx_clips.json"
    out_path.write_text(json.dumps(clips, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    tot_mb = sum(p.stat().st_size for p in FX_DIR.glob("*.webm")) / (1024 * 1024)
    print(f"DONE! {len(clips)} official Valve Arcana/Persona WebM FX clips ready ({tot_mb:.2f} MB) -> {out_path}")


if __name__ == "__main__":
    main()
