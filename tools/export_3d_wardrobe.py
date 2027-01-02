#!/usr/bin/env python3
"""
Flagship 3D Dota 2 Hero & Cosmetics GLB Exporter (Source2Viewer-CLI -> Self-Contained WebGL .glb).

Exports real Valve Source 2 .vmdl_c models directly from pak01_dir.vpk into compact,
self-contained glTF 2.0 .glb binaries (embedded 512px JPEG/PNG PBR textures + skeleton +
real Idle/Run/Attack animations for base/Arcana models, zero animations for cosmetic attachments
which dynamically bind to the hero's live skeleton in Three.js!).

Usage:
  python3 tools/export_3d_wardrobe.py                       # exports 8 flagship heroes
  python3 tools/export_3d_wardrobe.py pudge juggernaut    # specific heroes
"""

from __future__ import annotations
import hashlib
import io
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import tempfile
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import extract_dota2_codex as ex

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "dota2" / "data"
OUT_3D_DIR = ROOT / "dota2" / "art" / "3d"
VRF_CLI = Path("/Users/minic/.local/bin/vrf/Source2Viewer-CLI")

DEFAULT_HEROES = [
    "pudge", "juggernaut", "axe", "phantom_assassin",
    "invoker", "nevermore", "rubick", "undying",
]

KV_LINE_RE = re.compile(r'^\s*"([^"]+)"\s+"([^"]*)"\s*$')
KEY_ONLY_RE = re.compile(r'^\s*"([^"]+)"\s*$')


def to_vmdl_c(path: str) -> str:
    p = path.strip().replace("\\", "/").lstrip("/")
    if not p:
        return ""
    if p.endswith(".vmdl"):
        return p + "_c"
    if not p.endswith(".vmdl_c"):
        return p + ".vmdl_c"
    return p


def model_hash(vmdl_path: str) -> str:
    return hashlib.md5(vmdl_path.lower().encode("utf-8")).hexdigest()[:10]


def parse_items_3d_metadata(items_game_txt: str, target_slugs: set[str]) -> tuple[dict, dict, dict]:
    """
    Returns:
      defaults[slug][slot] = vmdl_path
      by_id[id] = { id, en, slot, prefab, model, entity_model, parts, heroes, styles_skin }
      by_en[en_lower] = item_dict
    """
    defaults: dict[str, dict[str, str]] = {s: {} for s in target_slugs}
    by_id: dict[str, dict] = {}
    by_en: dict[str, dict] = {}

    lines = items_game_txt.splitlines()
    n = len(lines)
    i = 0
    while i < n and lines[i].strip() != '"items"':
        i += 1
    while i < n and "{" not in lines[i]:
        i += 1
    i += 1
    depth = 1

    cur: dict | None = None
    in_used = False
    in_bundle = False
    in_vis = False
    in_am = False
    am_buf: dict[str, str] = {}
    pending = ""

    while i < n and depth > 0:
        line = lines[i].strip()
        i += 1
        if not line or line.startswith("//"):
            continue
        if line == "{":
            depth += 1
            if depth == 2 and pending:
                cur = {
                    "id": pending, "en": "", "prefab": "", "slot": "", "baseitem": False,
                    "model": "", "entity_model": "", "heroes": [], "parts": [],
                }
            elif depth == 3 and cur is not None:
                if pending == "used_by_heroes": in_used = True
                elif pending == "bundle": in_bundle = True
                elif pending == "visuals": in_vis = True
            elif in_vis and depth == 4 and pending.startswith("asset_modifier"):
                in_am = True
                am_buf = {}
            pending = ""
            continue
        if line == "}":
            if in_am and depth == 4 and cur is not None:
                mt = am_buf.get("type", "").lower()
                if mt == "entity_model" and am_buf.get("asset", "").startswith("npc_dota_hero_") and am_buf.get("modifier", "").endswith(".vmdl"):
                    cur["entity_model"] = am_buf["modifier"]
                in_am = False
            elif depth == 3:
                in_used = in_bundle = in_vis = False
            elif depth == 2 and cur is not None:
                matched_heroes = [h for h in cur["heroes"] if h in target_slugs]
                if matched_heroes:
                    raw_slot = cur["slot"]
                    is_persona_slot = bool(re.search(r"_persona_\d+$", raw_slot))
                    # In Valve items_game.txt, omitting item_slot on a wearable defaults to "weapon"!
                    slot = raw_slot or ("bundle" if cur["prefab"] == "bundle" else "weapon")
                    if cur["baseitem"] or cur["prefab"] == "default_item":
                        if cur["model"] and not is_persona_slot and slot not in ("taunt", "voice", "summon_unit", "ambient_effects"):
                            for hs in matched_heroes:
                                if slot not in defaults[hs]:
                                    defaults[hs][slot] = cur["model"]
                    else:
                        cur["slot"] = slot
                        by_id[cur["id"]] = cur
                        if cur["en"]:
                            by_en[cur["en"].lower()] = cur
                cur = None
            depth -= 1
            pending = ""
            continue

        m = KV_LINE_RE.match(line)
        if m:
            k, v = m.group(1), m.group(2)
            if depth == 2 and cur is not None:
                if k == "name": cur["en"] = v
                elif k == "prefab": cur["prefab"] = v.lower()
                elif k == "item_slot": cur["slot"] = v.lower()
                elif k == "model_player": cur["model"] = v
                elif k == "baseitem" and v == "1": cur["baseitem"] = True
            elif in_used and cur is not None and k.startswith("npc_dota_hero_") and v == "1":
                cur["heroes"].append(k.replace("npc_dota_hero_", ""))
            elif in_bundle and cur is not None and v == "1":
                cur["parts"].append(k)
            elif in_am and depth == 4:
                kl = k.lower()
                if kl in ("type", "asset", "modifier"):
                    am_buf[kl] = v
            pending = ""
            continue
        mk = KEY_ONLY_RE.match(line)
        if mk:
            pending = mk.group(1)

    return defaults, by_id, by_en


def discover_key_animations(vmdl_c: str) -> list[str]:
    """Quickly inspect animation names in a hero .vmdl_c via Source2Viewer-CLI -b DATA."""
    try:
        res = subprocess.run(
            [str(VRF_CLI), "-i", str(ex.VPK_PATH), "-f", vmdl_c, "-b", "DATA", "-o", "-"],
            capture_output=True, text=True, timeout=15,
        )
        # Fallback: also query with quick no-material export if DATA doesn't list embedded anims
        txt = res.stdout or ""
    except Exception:
        txt = ""
    # Common Dota 2 animation names to try matching
    wanted_patterns = [
        ("idle", [r"\bidle\b", r"\b[a-z_]+_idle\b", r"\bidle_alt\b", r"\bloadout_idle\b"]),
        ("loadout", [r"\bloadout\b", r"\bloadout_default_anim\b", r"\b[a-z_]+_loadout\b", r"\bportrait\b"]),
        ("run", [r"\brun\b", r"\b[a-z_]+_run\b", r"\brun_haste\b"]),
        ("attack", [r"\battack\b", r"\battack1\b", r"\battack01\b", r"\b[a-z_]+_attack\b"]),
    ]
    found = []
    # Scan referenced anim names if present in DATA
    all_words = set(re.findall(r'"([A-Za-z0-9_]{3,40})"', txt))
    for _, pats in wanted_patterns:
        for pat in pats:
            for w in sorted(all_words, key=len):
                if re.fullmatch(pat, w, re.I) and w not in found:
                    found.append(w)
                    break
            else:
                continue
            break
    if not found:
        return ["idle", "run", "attack", "attack1", "loadout", "victory"]
    return found


def pack_glb_textures(src_glb: Path, out_glb: Path, max_tex: int = 512) -> bool:
    """Embed sibling PNG textures directly inside a single self-contained glTF 2.0 .glb."""
    raw = src_glb.read_bytes()
    if len(raw) < 20 or raw[:4] != b"glTF":
        return False
    json_len, json_type = struct.unpack("<II", raw[12:20])
    if json_type != 0x4E4F534A:
        return False
    gltf = json.loads(raw[20:20 + json_len].decode("utf-8"))

    bin_offset = 20 + json_len
    bin_data = bytearray()
    if bin_offset + 8 <= len(raw):
        bin_len, bin_type = struct.unpack("<II", raw[bin_offset:bin_offset + 8])
        if bin_type == 0x004E4942:
            bin_data.extend(raw[bin_offset + 8:bin_offset + 8 + bin_len])

    while len(bin_data) % 4 != 0:
        bin_data.append(0)

    bvs = gltf.setdefault("bufferViews", [])
    images = gltf.get("images", [])
    tex_dir = src_glb.parent

    for img_obj in images:
        uri = img_obj.get("uri")
        if not uri or uri.startswith("data:"):
            continue
        img_file = tex_dir / uri
        if not img_file.exists():
            continue
        is_normal_or_orm = any(tag in uri.lower() for tag in ("normal", "_orm_", "specmask", "metal", "rough"))
        try:
            im = Image.open(img_file)
            if max(im.size) > max_tex:
                im.thumbnail((max_tex, max_tex), Image.Resampling.LANCZOS)
            buf = io.BytesIO()
            has_alpha = im.mode in ("RGBA", "LA") and im.getchannel("A").getextrema()[0] < 250
            if not is_normal_or_orm and not has_alpha:
                im.convert("RGB").save(buf, "JPEG", quality=84, optimize=True)
                mime = "image/jpeg"
            else:
                im.save(buf, "PNG", optimize=True)
                mime = "image/png"
            img_bytes = buf.getvalue()
        except Exception:
            img_bytes = img_file.read_bytes()
            mime = "image/png"

        offset = len(bin_data)
        bin_data.extend(img_bytes)
        while len(bin_data) % 4 != 0:
            bin_data.append(0)

        bv_idx = len(bvs)
        bvs.append({"buffer": 0, "byteOffset": offset, "byteLength": len(img_bytes)})
        del img_obj["uri"]
        img_obj["bufferView"] = bv_idx
        img_obj["mimeType"] = mime

    if gltf.get("buffers"):
        gltf["buffers"][0]["byteLength"] = len(bin_data)
    elif bin_data:
        gltf["buffers"] = [{"byteLength": len(bin_data)}]

    json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(json_bytes) % 4 != 0:
        json_bytes += b" "

    total_len = 12 + 8 + len(json_bytes) + (8 + len(bin_data) if bin_data else 0)
    out = bytearray()
    out.extend(struct.pack("<III", 0x46546C67, 2, total_len))
    out.extend(struct.pack("<II", len(json_bytes), 0x4E4F534A))
    out.extend(json_bytes)
    if bin_data:
        out.extend(struct.pack("<II", len(bin_data), 0x004E4942))
        out.extend(bin_data)

    out_glb.parent.mkdir(parents=True, exist_ok=True)
    out_glb.write_bytes(bytes(out))
    return True


def pick_best_animations(vmdl_c: str) -> list[str]:
    """Export geometry+anims without textures (fast ~0.6s) to read exact real animation names and select best 4."""
    with tempfile.TemporaryDirectory(prefix="vrfanim_") as td:
        probe = Path(td) / "probe.glb"
        try:
            subprocess.run(
                [str(VRF_CLI), "-i", str(ex.VPK_PATH), "-f", vmdl_c, "-o", str(probe), "--gltf_export_format", "glb", "--gltf_export_animations", "-q"],
                capture_output=True, text=True, timeout=45, check=False,
            )
            if not probe.exists():
                return []
            raw = probe.read_bytes()
            jl = struct.unpack("<I", raw[12:16])[0]
            g = json.loads(raw[20:20 + jl].decode("utf-8"))
            names = [a.get("name", "") for a in g.get("animations", []) if a.get("name")]
        except Exception:
            return []

    bad = ("@", "injured", "death", "die", "stun", "flail", "portrait", "teleport", "haste", "fast", "drop", "agg_", "_agg", "turns", "turn_", "ef_", "effigy", "versus", "spawn")
    clean = [n for n in names if not any(b in n.lower() for b in bad)]
    pool = clean or names

    chosen: list[str] = []
    buckets = [
        lambda n: "loadout" in n.lower() and "idle" in n.lower(),
        lambda n: "loadout" in n.lower() and "spawn" not in n.lower(),
        lambda n: re.search(r"(^|_)idle(_alt|_anim)?$", n, re.I) is not None,
        lambda n: "idle" in n.lower(),
        lambda n: re.search(r"(^|_)run(_anim)?$", n, re.I) is not None,
        lambda n: re.search(r"(^|_)attack(1|01|_01|_anim)?$", n, re.I) is not None,
        lambda n: "attack" in n.lower() and "cast" not in n.lower(),
        lambda n: re.search(r"(^|_)victory", n, re.I) is not None,
    ]
    # Pick at most 1 loadout/idle + 1 idle + 1 run + 1 attack + 1 victory (up to 4 total!)
    groups = [
        buckets[0:2],  # loadout
        buckets[2:4],  # idle
        buckets[4:5],  # run
        buckets[5:7],  # attack
        buckets[7:8],  # victory
    ]
    for grp in groups:
        for pred in grp:
            hits = sorted([n for n in pool if pred(n) and n not in chosen], key=len)
            if hits:
                chosen.append(hits[0])
                break
        if len(chosen) >= 4:
            break
    return chosen


def export_one_vmdl(vmdl_path: str, out_glb: Path, with_anims: bool = False, force: bool = False) -> bool:
    if not force and out_glb.exists() and out_glb.stat().st_size > 2000:
        return True
    vmdl_c = to_vmdl_c(vmdl_path)
    if not vmdl_c:
        return False

    anim_list: list[str] = []
    if with_anims:
        anim_list = pick_best_animations(vmdl_c)

    with tempfile.TemporaryDirectory(prefix="vrf3d_") as td:
        tmp_glb = Path(td) / "model.glb"
        cmd = [
            str(VRF_CLI), "-i", str(ex.VPK_PATH), "-f", vmdl_c,
            "-o", str(tmp_glb),
            "--gltf_export_format", "glb",
            "--gltf_textures_adapt",
            "-q",
        ]
        if anim_list:
            cmd.extend(["--gltf_animation_list", ",".join(anim_list)])
        try:
            subprocess.run(cmd, capture_output=True, text=True, timeout=60, check=False)
        except Exception:
            return False
        if not tmp_glb.exists():
            return False
        return pack_glb_textures(tmp_glb, out_glb, max_tex=512 if with_anims else 384)


def main() -> None:
    if not VRF_CLI.exists():
        print(f"ERROR: {VRF_CLI} not found!")
        sys.exit(1)

    cli_heroes = [a for a in sys.argv[1:] if not a.startswith("-")]
    target_heroes = cli_heroes if cli_heroes else DEFAULT_HEROES
    target_set = set(target_heroes)
    cos_core = json.loads((DATA_DIR / "cosmetics_core.json").read_text(encoding="utf-8"))

    print(f"Loading hero definitions & items_game.txt for {len(target_heroes)} flagship 3D heroes...", flush=True)
    hero_files = {f"scripts/npc/heroes/npc_dota_hero_{s}.txt" for s in target_heroes}
    raw = ex.extract_vpk_batch(ex.VPK_PATH, lambda p: p == "scripts/items/items_game.txt" or p in hero_files)
    defaults, by_id, by_en = parse_items_3d_metadata(raw["scripts/items/items_game.txt"], target_set)

    out_manifest_path = DATA_DIR / "wardrobe_3d.json"
    manifest = json.loads(out_manifest_path.read_text(encoding="utf-8")) if out_manifest_path.exists() else {"heroes": {}}

    for slug in target_heroes:
        htxt = raw.get(f"scripts/npc/heroes/npc_dota_hero_{slug}.txt", "")
        mm = re.search(r'"Model"\s+"([^"]+\.vmdl)"', htxt)
        base_vmdl = mm.group(1) if mm else ""
        if not base_vmdl:
            print(f"  [SKIP] {slug}: no base Model in npc_dota_hero_{slug}.txt")
            continue

        h_dir = OUT_3D_DIR / slug
        base_glb = h_dir / "base.glb"
        force_base = "--force-anims" in sys.argv
        ok_base = export_one_vmdl(base_vmdl, base_glb, with_anims=True, force=force_base)
        print(f"\n[{slug}] base={base_vmdl} -> {'OK ' + str(base_glb.stat().st_size//1024) + 'KB' if ok_base else 'FAIL'}", flush=True)
        if not ok_base:
            continue

        # Export default slot wearables so hero wears real default gear when slots are empty!
        def_map: dict[str, str] = {}
        for slot, dvmdl in defaults.get(slug, {}).items():
            dh = model_hash(dvmdl)
            d_glb = h_dir / f"def_{slot}_{dh}.glb"
            if export_one_vmdl(dvmdl, d_glb, with_anims=False):
                def_map[slot] = f"art/3d/{slug}/def_{slot}_{dh}.glb"
        print(f"  default slots exported: {list(def_map.keys())}", flush=True)

        # Export Arcanas, Personas, Immortals, Ancients & top Legendaries!
        hero_cos = cos_core.get(slug, [])
        item_map: dict[str, dict] = {}
        exported_n = 0
        for c in hero_cos:
            if c.get("p") and c["slot"] != "persona":
                continue
            if exported_n >= 22 and c["r"] not in ("arcana", "persona", "immortal"):
                continue
            if c["r"] not in ("arcana", "persona", "ancient", "immortal", "legendary"):
                continue
            if c["slot"] == "taunt":
                continue

            cid = c["id"]
            meta = by_id.get(cid)
            if not meta:
                continue

            entry: dict = {}
            ent_mdl = meta.get("entity_model", "")
            part_models: list[tuple[str, str]] = []
            if meta.get("model"):
                part_models.append((c["slot"], meta["model"]))
            if meta.get("parts"):
                for pn in meta["parts"]:
                    po = by_en.get(pn.lower())
                    if not po:
                        continue
                    if po.get("entity_model") and not ent_mdl:
                        ent_mdl = po["entity_model"]
                    if po.get("model"):
                        part_models.append((po.get("slot") or "weapon", po["model"]))

            if ent_mdl:
                eh = model_hash(ent_mdl)
                e_glb = h_dir / f"base_{eh}.glb"
                if export_one_vmdl(ent_mdl, e_glb, with_anims=True, force=force_base):
                    entry["base"] = f"art/3d/{slug}/base_{eh}.glb"

            glbs: list[dict] = []
            seen_m = set()
            for pslot, pmdl in part_models:
                if pmdl.lower() in seen_m:
                    continue
                seen_m.add(pmdl.lower())
                ph = model_hash(pmdl)
                p_glb = h_dir / f"it_{ph}.glb"
                if export_one_vmdl(pmdl, p_glb, with_anims=False):
                    glbs.append({"slot": pslot, "glb": f"art/3d/{slug}/it_{ph}.glb"})

            if glbs:
                entry["parts"] = glbs
            if entry:
                item_map[cid] = entry
                exported_n += 1

        print(f"  cosmetics 3D exported: {exported_n} items (Arcanas/Immortals/Sets)", flush=True)
        manifest["heroes"][slug] = {
            "base": f"art/3d/{slug}/base.glb",
            "defaults": def_map,
            "items": item_map,
        }

    out_manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    total_mb = sum(p.stat().st_size for p in OUT_3D_DIR.rglob("*.glb")) / (1024 * 1024)
    total_files = len(list(OUT_3D_DIR.rglob("*.glb")))
    print(f"\nDONE! Exported {total_files} self-contained 3D .glb models across {len(manifest['heroes'])} heroes ({total_mb:.2f} MB total) -> {out_manifest_path}")


if __name__ == "__main__":
    main()
