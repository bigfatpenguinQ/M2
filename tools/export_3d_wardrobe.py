#!/usr/bin/env python3
"""
Flagship 3D Dota 2 Hero, Persona, Full-Set & Multi-Style GLB Exporter.

Upgrades in v500:
- Reads complete per-hero cosmetics from dota2/data/cos/{slug}.json (ALL set parts included!).
- HD Textures: 1024px base/Arcana color textures (q90) & 512px cosmetic textures (q90).
- Real 3D Personas: exports Toy Butcher (pudge_cute), Kid Invoker (invoker_kid),
  and Exile Unveiled (phantom_assassin_persona) with real Persona defaults & outfits!
- Real 3D Multi-Style Skins: reads m_materialGroups -> .vmat_c -> g_tColor -> .vtex_c
  so Style 0 / Style 1 / Style 2 switch actual 3D textures in Three.js!
- Auto-discovers real Loadout / Idle / Run / Attack animations on every hero, Arcana & Persona!
"""

from __future__ import annotations
import hashlib
import io
import json
import re
import struct
import subprocess
import sys
import tempfile
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, "/Users/minic/dota2-midway-bot/web_codex")
import extract_dota2_codex as ex
import extract_assets as vtex_dec

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "dota2" / "data"
COS_DATA_DIR = DATA_DIR / "cos"
OUT_3D_DIR = ROOT / "dota2" / "art" / "3d"
VRF_CLI = Path("/Users/minic/.local/bin/vrf/Source2Viewer-CLI")

DEFAULT_HEROES = [
    "pudge", "juggernaut", "axe", "phantom_assassin",
    "invoker", "nevermore", "rubick", "undying",
]

PERSONA_BASES = {
    "pudge": "models/heroes/pudge_cute/pudge_cute.vmdl",
    "invoker": "models/heroes/invoker_kid/invoker_kid.vmdl",
    "phantom_assassin": "models/heroes/phantom_assassin_persona/phantom_assassin_persona.vmdl",
}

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


def parse_items_3d_metadata(items_game_txt: str, target_slugs: set[str]):
    defaults: dict[str, dict[str, str]] = {s: {} for s in target_slugs}
    persona_defaults: dict[str, dict[str, str]] = {s: {} for s in target_slugs}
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
    in_styles = False
    cur_style_key = ""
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
                    "style_skins": {},
                }
            elif depth == 3 and cur is not None:
                if pending == "used_by_heroes": in_used = True
                elif pending == "bundle": in_bundle = True
                elif pending == "visuals": in_vis = True
            elif in_vis and depth == 4:
                if pending.startswith("asset_modifier"):
                    in_am = True
                    am_buf = {}
                elif pending == "styles":
                    in_styles = True
            elif in_styles and depth == 5:
                cur_style_key = pending
            pending = ""
            continue
        if line == "}":
            if in_styles and depth == 5:
                cur_style_key = ""
            elif in_styles and depth == 4:
                in_styles = False
            elif in_am and depth == 4 and cur is not None:
                mt = am_buf.get("type", "").lower()
                if mt == "entity_model" and am_buf.get("asset", "").startswith("npc_dota_hero_") and am_buf.get("modifier", "").endswith(".vmdl"):
                    cur["entity_model"] = am_buf["modifier"]
                elif mt == "model_skin" and "style" in am_buf and "skin" in am_buf:
                    cur["style_skins"][am_buf["style"]] = am_buf["skin"]
                in_am = False
            elif depth == 3:
                in_used = in_bundle = in_vis = in_styles = False
            elif depth == 2 and cur is not None:
                matched_heroes = [h for h in cur["heroes"] if h in target_slugs]
                if matched_heroes:
                    raw_slot = cur["slot"]
                    is_persona_slot = bool(re.search(r"_persona_\d+$", raw_slot))
                    clean_slot = re.sub(r"_persona_\d+$", "", raw_slot) if is_persona_slot else raw_slot
                    slot = clean_slot or ("bundle" if cur["prefab"] == "bundle" else "weapon")
                    if cur["baseitem"] or cur["prefab"] == "default_item":
                        if cur["model"] and slot not in ("taunt", "voice", "summon_unit", "ambient_effects"):
                            target_def = persona_defaults if is_persona_slot else defaults
                            for hs in matched_heroes:
                                if slot not in target_def[hs]:
                                    target_def[hs][slot] = cur["model"]
                    else:
                        cur["slot"] = slot
                        cur["is_persona"] = is_persona_slot or cur["prefab"] == "persona_selector"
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
                if kl in ("type", "asset", "modifier", "style", "skin"):
                    am_buf[kl] = v
            elif in_styles and depth == 5 and cur is not None and cur_style_key and k.lower() == "skin":
                cur["style_skins"].setdefault(cur_style_key, v)
            pending = ""
            continue
        mk = KEY_ONLY_RE.match(line)
        if mk:
            pending = mk.group(1)

    return defaults, persona_defaults, by_id, by_en


def parse_vmat_color_vtex(vt: str) -> str | None:
    """Parse g_tColor texture from vmat_c DATA regardless of whether m_pValue precedes or follows m_name."""
    for blk in re.findall(r"\{([^{}]*)\}", vt):
        if '"g_tColor"' in blk:
            m = re.search(r'm_pValue\s*=\s*resource:"([^"]+\.vtex)"', blk)
            if m:
                return m.group(1).lstrip("/") + "_c"
    return None


def extract_vmdl_style_skins(
    vmdl_path: str,
    slug: str,
    vpk_idx: dict,
    style_skins: dict[str, str] | None = None,
    force: bool = False,
) -> tuple[dict[str, str], str]:
    """Extract alternate style color textures from vmdl_c m_materialGroups -> vmat_c -> g_tColor -> vtex_c."""
    vmdl_c = to_vmdl_c(vmdl_path)
    try:
        res = subprocess.run(
            [str(VRF_CLI), "-i", str(ex.VPK_PATH), "-f", vmdl_c, "-b", "DATA"],
            capture_output=True, text=True, timeout=15, check=False,
        )
        txt = res.stdout or ""
    except Exception:
        return {}, ""
    mg = re.search(r"m_materialGroups\s*=\s*\[(.*?)\n\t\]", txt, re.S)
    if not mg:
        return {}, ""
    groups = re.findall(r'm_name\s*=\s*"([^"]+)".*?m_materials\s*=\s*\[(.*?)\]', mg.group(1), re.S)
    if len(groups) < 2:
        return {}, ""

    raw_by_name: dict[str, str] = {}
    raw_by_idx: list[str | None] = []
    target_mat = ""
    mh = model_hash(vmdl_path)

    for idx, (gname, mats_str) in enumerate(groups):
        vmat_matches = re.findall(r'resource:"([^"]+\.vmat)"', mats_str)
        if not vmat_matches:
            raw_by_idx.append(None)
            continue
        if not target_mat:
            target_mat = Path(vmat_matches[0]).stem
        vmat_c = vmat_matches[0].lstrip("/") + "_c"
        try:
            r2 = subprocess.run(
                [str(VRF_CLI), "-i", str(ex.VPK_PATH), "-f", vmat_c, "-b", "DATA"],
                capture_output=True, text=True, timeout=12, check=False,
            )
            vt = r2.stdout or ""
        except Exception:
            raw_by_idx.append(None)
            continue
        vtex_c = parse_vmat_color_vtex(vt)
        vinfo = vpk_idx.get(vtex_c) if vtex_c else None
        if not vinfo:
            raw_by_idx.append(None)
            continue
        safe_gn = re.sub(r"[^a-zA-Z0-9_-]", "_", gname)
        out_tex = OUT_3D_DIR / slug / f"skin_{mh}_{safe_gn}.webp"
        if force or not out_tex.exists():
            try:
                vb = vtex_dec.extract_vpk_bytes(vinfo)
                im = vtex_dec.vtex_to_image(vb)
                if im is not None:
                    im = im.convert("RGB")
                    if max(im.size) > 768:
                        im.thumbnail((768, 768), Image.Resampling.LANCZOS)
                    out_tex.parent.mkdir(parents=True, exist_ok=True)
                    im.save(out_tex, "WEBP", quality=90, method=4)
            except Exception:
                raw_by_idx.append(None)
                continue
        rel = f"art/3d/{slug}/skin_{mh}_{safe_gn}.webp" if out_tex.exists() else None
        raw_by_idx.append(rel)
        if rel:
            raw_by_name[gname] = rel

    # Map cleanly to Valve UI style keys ("0", "1", "2"...) via items_game style_skins!
    skins: dict[str, str] = {}
    if style_skins:
        for st_k, skin_id in style_skins.items():
            hit = raw_by_name.get(str(skin_id))
            if not hit and str(skin_id).isdigit():
                si = int(skin_id)
                if 0 <= si < len(raw_by_idx):
                    hit = raw_by_idx[si]
            if hit:
                skins[str(st_k)] = hit
    if len(skins) < 2:
        for idx, rel in enumerate(raw_by_idx):
            if rel:
                skins[str(idx)] = rel
    return (skins, target_mat) if len(skins) >= 2 else ({}, "")


def pick_best_animations(vmdl_c: str) -> list[str]:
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
    groups = [
        [lambda n: "loadout" in n.lower() and "idle" in n.lower(), lambda n: "loadout" in n.lower() and "spawn" not in n.lower()],
        [lambda n: re.search(r"(^|_)idle(_alt|_anim)?$", n, re.I) is not None, lambda n: "idle" in n.lower()],
        [lambda n: re.search(r"(^|_)run(_anim)?$", n, re.I) is not None],
        [lambda n: re.search(r"(^|_)attack(1|01|_01|_anim)?$", n, re.I) is not None, lambda n: "attack" in n.lower() and "cast" not in n.lower()],
        [lambda n: re.search(r"(^|_)victory", n, re.I) is not None],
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


def pack_glb_textures(src_glb: Path, out_glb: Path, max_tex: int = 768) -> bool:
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
            limit = 512 if is_normal_or_orm else max_tex
            if max(im.size) > limit:
                im.thumbnail((limit, limit), Image.Resampling.LANCZOS)
            buf = io.BytesIO()
            has_alpha = im.mode in ("RGBA", "LA") and im.getchannel("A").getextrema()[0] < 250
            if not is_normal_or_orm and not has_alpha:
                im.convert("RGB").save(buf, "JPEG", quality=90, optimize=True)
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


def export_one_vmdl(vmdl_path: str, out_glb: Path, with_anims: bool = False, force: bool = False, max_tex: int = 512) -> bool:
    if not force and out_glb.exists() and out_glb.stat().st_size > 2000:
        return True
    vmdl_c = to_vmdl_c(vmdl_path)
    if not vmdl_c:
        return False
    anim_list = pick_best_animations(vmdl_c) if with_anims else []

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
        return pack_glb_textures(tmp_glb, out_glb, max_tex=max_tex)


def main() -> None:
    if not VRF_CLI.exists():
        print(f"ERROR: {VRF_CLI} not found!")
        sys.exit(1)

    cli_heroes = [a for a in sys.argv[1:] if not a.startswith("-")]
    target_heroes = cli_heroes if cli_heroes else DEFAULT_HEROES
    target_set = set(target_heroes)
    force_base = "--force-anims" in sys.argv or "--force-hd" in sys.argv
    force_skins = "--force-skins" in sys.argv or "--force-hd" in sys.argv

    print(f"Loading hero definitions, items_game.txt & VPK index for {len(target_heroes)} 3D heroes...", flush=True)
    hero_files = {f"scripts/npc/heroes/npc_dota_hero_{s}.txt" for s in target_heroes}
    raw = ex.extract_vpk_batch(ex.VPK_PATH, lambda p: p == "scripts/items/items_game.txt" or p in hero_files)
    defaults, persona_defaults, by_id, by_en = parse_items_3d_metadata(raw["scripts/items/items_game.txt"], target_set)
    vpk_idx = vtex_dec.read_vpk_index(ex.VPK_PATH)

    out_manifest_path = DATA_DIR / "wardrobe_3d.json"
    manifest = json.loads(out_manifest_path.read_text(encoding="utf-8")) if out_manifest_path.exists() else {"heroes": {}}

    for slug in target_heroes:
        htxt = raw.get(f"scripts/npc/heroes/npc_dota_hero_{slug}.txt", "")
        mm = re.search(r'"Model"\s+"([^"]+\.vmdl)"', htxt)
        base_vmdl = mm.group(1) if mm else ""
        if not base_vmdl:
            continue

        h_dir = OUT_3D_DIR / slug
        base_glb = h_dir / "base.glb"
        ok_base = export_one_vmdl(base_vmdl, base_glb, with_anims=True, force=force_base, max_tex=1024)
        print(f"\n[{slug}] base={base_vmdl} -> {'OK ' + str(base_glb.stat().st_size//1024) + 'KB' if ok_base else 'FAIL'}", flush=True)
        if not ok_base:
            continue

        def_map: dict[str, str] = {}
        for slot, dvmdl in defaults.get(slug, {}).items():
            dh = model_hash(dvmdl)
            d_glb = h_dir / f"def_{slot}_{dh}.glb"
            if export_one_vmdl(dvmdl, d_glb, with_anims=False, max_tex=512):
                def_map[slot] = f"art/3d/{slug}/def_{slot}_{dh}.glb"

        hero_cos_path = COS_DATA_DIR / f"{slug}.json"
        hero_cos = json.loads(hero_cos_path.read_text(encoding="utf-8")) if hero_cos_path.exists() else []

        item_map: dict[str, dict] = {}
        persona_item_map: dict[str, dict] = {}
        exported_base_n = 0
        exported_pers_n = 0

        for c in hero_cos:
            if c["slot"] == "taunt":
                continue
            is_p = bool(c.get("p"))
            # Export ALL Arcanas/Personas/Immortals/Ancients/Legendaries + top Mythicals (up to 48 base + 20 persona!)
            is_high = c["r"] in ("arcana", "persona", "ancient", "immortal", "legendary")
            if is_p:
                if exported_pers_n >= 22 and not is_high:
                    continue
            else:
                if exported_base_n >= 48 and not is_high:
                    continue
                if c["r"] in ("uncommon", "common") and exported_base_n >= 24:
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

            skins_map: dict[str, str] = {}
            skin_mat = ""
            item_st_map = meta.get("style_skins") or {}
            if ent_mdl:
                eh = model_hash(ent_mdl)
                e_glb = h_dir / f"base_{eh}.glb"
                if export_one_vmdl(ent_mdl, e_glb, with_anims=True, force=force_base, max_tex=1024):
                    entry["base"] = f"art/3d/{slug}/base_{eh}.glb"
                    if c.get("st"):
                        skins_map, skin_mat = extract_vmdl_style_skins(ent_mdl, slug, vpk_idx, item_st_map, force=force_skins)

            glbs: list[dict] = []
            seen_m = set()
            for pslot, pmdl in part_models:
                if pmdl.lower() in seen_m:
                    continue
                seen_m.add(pmdl.lower())
                ph = model_hash(pmdl)
                p_glb = h_dir / f"it_{ph}.glb"
                if export_one_vmdl(pmdl, p_glb, with_anims=False, max_tex=512):
                    glbs.append({"slot": pslot, "glb": f"art/3d/{slug}/it_{ph}.glb"})
                    if c.get("st") and not skins_map:
                        skins_map, skin_mat = extract_vmdl_style_skins(pmdl, slug, vpk_idx, item_st_map, force=force_skins)

            if glbs:
                entry["parts"] = glbs
            if skins_map:
                entry["skins"] = skins_map
                if skin_mat:
                    entry["skin_mat"] = skin_mat
            if entry:
                if is_p:
                    persona_item_map[cid] = entry
                    exported_pers_n += 1
                else:
                    item_map[cid] = entry
                    exported_base_n += 1

        hero_entry: dict = {
            "base": f"art/3d/{slug}/base.glb",
            "defaults": def_map,
            "items": item_map,
        }

        # Real 3D Persona base + defaults + outfits!
        if slug in PERSONA_BASES:
            p_base_glb = h_dir / "persona_base.glb"
            if export_one_vmdl(PERSONA_BASES[slug], p_base_glb, with_anims=True, force=force_base, max_tex=1024):
                p_def_map: dict[str, str] = {}
                for pslot, pdvmdl in persona_defaults.get(slug, {}).items():
                    pdh = model_hash(pdvmdl)
                    pd_glb = h_dir / f"pdef_{pslot}_{pdh}.glb"
                    if export_one_vmdl(pdvmdl, pd_glb, with_anims=False, max_tex=512):
                        p_def_map[pslot] = f"art/3d/{slug}/pdef_{pslot}_{pdh}.glb"
                hero_entry["persona"] = {
                    "base": f"art/3d/{slug}/persona_base.glb",
                    "defaults": p_def_map,
                    "items": persona_item_map,
                }
                print(f"  [3D Persona] exported base + {len(p_def_map)} defaults + {exported_pers_n} persona cosmetics!", flush=True)

        skin_cnt = sum(1 for v in item_map.values() if v.get("skins"))
        print(f"  3D items={exported_base_n}, style-skins={skin_cnt}", flush=True)
        manifest["heroes"][slug] = hero_entry

    out_manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    total_mb = sum(p.stat().st_size for p in OUT_3D_DIR.rglob("*") if p.is_file()) / (1024 * 1024)
    print(f"\nDONE! Total 3D storage across {len(manifest['heroes'])} heroes = {total_mb:.2f} MB -> {out_manifest_path}")


if __name__ == "__main__":
    main()
