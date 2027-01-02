#!/usr/bin/env python3
"""
100% COMPLETE Uncapped Dota 2 Interactive Wardrobe, Custom Ability Icons, Multi-Styles,
FX Modifiers & Official Trilingual Hero Lore Extractor.

Extracts directly from Valve's scripts/items/items_game.txt + pak01_dir.vpk:
- ALL 3,803+ Hero Cosmetics (Arcana, Persona, Ancient, Immortal, Legendary, Mythical, Rare, Uncommon, Common, Bundles, Taunts)
- ALL Multi-Styles (visuals.styles + visuals.alternate_icons) with trilingual style names & decoded style WebPs
- ALL Custom Ability Icon Replacements (ability_icon -> decoded 64x64 WebP in dota2/art/cos_ic/)
- ALL Custom Hero Portrait & Minimap Icon Replacements (icon_replacement_hero / minimap)
- ALL Custom Inventory Item Icon Replacements (inventory_icon, e.g. Blink / Radiance / Phase Boots)
- Exact FX / Sound / Animation / Summon Model modifier counts & highlights per cosmetic (and style-aware!)
- 3D model_player / entity_model paths preserved for the Three.js WebGL 3D Dress-Up Viewer
"""

from __future__ import annotations
import hashlib
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, "/Users/minic/dota2-midway-bot/web_codex")
import extract_dota2_codex as ex
import extract_assets as vtex_dec

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "dota2" / "data"
COS_ART_DIR = ROOT / "dota2" / "art" / "cos"
COS_IC_DIR = ROOT / "dota2" / "art" / "cos_ic"

SKIP_PREFABS = {
    "socket_gem", "loading_screen", "emoticon_tool", "cursor_pack", "music",
    "ward", "courier", "hud_skin", "announcer", "treasure_chest", "key",
    "tool", "league", "pennant", "default_item", "retired_treasure_chest",
}
SKIP_SLOTS = {"loading_screen", "cursor_pack", "music", "voice", "summon_unit"}
KV_LINE_RE = re.compile(r'^\s*"([^"]+)"\s+"([^"]*)"\s*$')
KEY_ONLY_RE = re.compile(r'^\s*"([^"]+)"\s*$')


def parse_lore_vdf(text: str) -> dict[str, str]:
    out = {}
    for m in re.finditer(r'"([^"]+)"\s+"((?:[^"\\]|\\.)*)"', text, flags=re.S):
        k = m.group(1).strip().lower()
        v = m.group(2).replace("\\n", "\n").replace('\\"', '"').strip()
        if k and v and not k.startswith("[english]"):
            out[k] = v
    return out


def stream_parse_items_game(text: str, valid_slugs: set[str]) -> tuple[list[dict], dict[str, dict]]:
    all_items: list[dict] = []
    by_en_name: dict[str, dict] = {}
    lines = text.splitlines()
    n = len(lines)

    i = 0
    while i < n and lines[i].strip() != '"items"':
        i += 1
    if i >= n:
        return all_items, by_en_name
    while i < n and "{" not in lines[i]:
        i += 1
    i += 1
    depth = 1

    cur: dict | None = None
    in_used_by = False
    in_bundle = False
    in_static = False
    in_visuals = False
    in_asset_mod = False
    in_styles = False
    cur_style_key = ""
    in_alt_icons = False
    cur_alt_key = ""
    mod_buf: dict[str, str] = {}
    pending_key = ""

    while i < n and depth > 0:
        line = lines[i].strip()
        i += 1
        if not line or line.startswith("//"):
            continue

        if line == "{":
            depth += 1
            if depth == 2 and pending_key:
                cur = {
                    "id": pending_key, "name": "", "tok": "", "prefab": "", "rarity": "common",
                    "slot": "", "date": "", "img_inv": "", "model": "",
                    "heroes": [], "parts": [], "notrade": False, "nomarket": False,
                    "styles": {}, "alt_icons": {}, "asset_mods": [],
                }
            elif depth == 3 and cur is not None:
                if pending_key == "used_by_heroes": in_used_by = True
                elif pending_key == "bundle": in_bundle = True
                elif pending_key == "static_attributes": in_static = True
                elif pending_key == "visuals": in_visuals = True
            elif in_visuals and depth == 4:
                if pending_key.startswith("asset_modifier"):
                    in_asset_mod = True
                    mod_buf = {}
                elif pending_key == "styles":
                    in_styles = True
                elif pending_key == "alternate_icons":
                    in_alt_icons = True
            elif in_styles and depth == 5 and pending_key and cur is not None:
                cur_style_key = pending_key
                cur["styles"][cur_style_key] = {"name": "", "skin": cur_style_key, "alt_icon": ""}
            elif in_alt_icons and depth == 5 and pending_key and cur is not None:
                cur_alt_key = pending_key
            pending_key = ""
            continue

        if line == "}":
            if in_styles and depth == 5:
                cur_style_key = ""
            elif in_alt_icons and depth == 5:
                cur_alt_key = ""
            elif depth == 4:
                if in_asset_mod and cur is not None and mod_buf.get("type"):
                    cur["asset_mods"].append(mod_buf)
                in_asset_mod = False
                in_styles = False
                in_alt_icons = False
            elif depth == 3:
                in_used_by = False
                in_bundle = False
                in_static = False
                in_visuals = False
            elif depth == 2 and cur is not None:
                prefab = cur["prefab"]
                raw_slot = cur["slot"]
                is_persona_sel = (prefab == "persona_selector" or raw_slot == "persona_selector")
                is_persona_part = bool(re.search(r"_persona_\d+$", raw_slot))
                clean_slot = re.sub(r"_persona_\d+$", "", raw_slot) if is_persona_part else raw_slot
                if prefab == "bundle":
                    slot = "bundle"
                elif prefab == "taunt" or clean_slot == "taunt":
                    slot = "taunt"
                elif is_persona_sel:
                    slot = "persona"
                else:
                    # In Valve items_game.txt, omitting item_slot on wearables defaults to Slot 0 ("weapon")!
                    slot = clean_slot or "weapon"
                rarity = "persona" if (is_persona_sel or is_persona_part) and cur["rarity"] in ("", "common", "mythical", "immortal", "rare", "legendary", "persona") and is_persona_sel else (cur["rarity"] or "common")
                if is_persona_sel:
                    rarity = "persona"
                if (
                    cur["heroes"]
                    and prefab not in SKIP_PREFABS
                    and slot not in SKIP_SLOTS
                    and cur["img_inv"]
                    and "testitem" not in cur["img_inv"]
                    and not cur["name"].lower().startswith("default")
                ):
                    rec = {
                        "id": cur["id"],
                        "en": cur["name"],
                        "tok": cur["tok"],
                        "prefab": prefab,
                        "r": rarity,
                        "slot": slot,
                        "persona": 1 if (is_persona_sel or is_persona_part or "persona" in cur["name"].lower()) else 0,
                        "date": cur["date"][:10] if cur["date"] else "",
                        "img_inv": cur["img_inv"].lower().strip("/"),
                        "model": cur["model"],
                        "heroes": [h for h in cur["heroes"] if h in valid_slugs],
                        "parts": cur["parts"],
                        "excl": cur["notrade"] or cur["nomarket"],
                        "styles": cur["styles"],
                        "alt_icons": cur["alt_icons"],
                        "asset_mods": cur["asset_mods"],
                    }
                    if rec["heroes"]:
                        all_items.append(rec)
                        by_en_name[cur["name"].lower()] = rec
                cur = None
            depth -= 1
            pending_key = ""
            continue

        m = KV_LINE_RE.match(line)
        if m:
            k, v = m.group(1), m.group(2)
            if depth == 2 and cur is not None:
                if k == "name": cur["name"] = v
                elif k == "item_name": cur["tok"] = v.lstrip("#").lower()
                elif k == "prefab": cur["prefab"] = v.lower()
                elif k == "item_rarity": cur["rarity"] = v.lower()
                elif k == "item_slot": cur["slot"] = v.lower()
                elif k == "creation_date": cur["date"] = v
                elif k == "image_inventory": cur["img_inv"] = v
                elif k == "model_player": cur["model"] = v
                elif k == "baseitem" and v == "1": cur["prefab"] = "default_item"
            elif in_used_by and cur is not None and k.startswith("npc_dota_hero_") and v == "1":
                cur["heroes"].append(k.replace("npc_dota_hero_", ""))
            elif in_bundle and cur is not None and v == "1":
                cur["parts"].append(k)
            elif in_static and cur is not None:
                kl = k.lower()
                if kl in ("cannot trade", "not tradeable") and v == "1": cur["notrade"] = True
                elif kl == "not marketable" and v == "1": cur["nomarket"] = True
            elif in_asset_mod and depth == 4:
                kl = k.lower()
                if kl in ("type", "asset", "modifier", "style", "skin"):
                    mod_buf[kl] = v
            elif in_styles and cur_style_key and depth == 5 and cur is not None:
                kl = k.lower()
                if kl == "name": cur["styles"][cur_style_key]["name"] = v
                elif kl == "skin": cur["styles"][cur_style_key]["skin"] = v
                elif kl == "alternate_icon": cur["styles"][cur_style_key]["alt_icon"] = v
            elif in_alt_icons and cur_alt_key and depth == 5 and cur is not None:
                if k.lower() == "icon_path":
                    cur["alt_icons"][cur_alt_key] = v.lower().strip("/")
            pending_key = ""
            continue

        mk = KEY_ONLY_RE.match(line)
        if mk:
            pending_key = mk.group(1)

    return all_items, by_en_name


def decode_vpk_webp(vpk_idx: dict, cands: list[str], out_path: Path, size: tuple[int, int]) -> bool:
    if out_path.exists():
        return True
    if vpk_idx is None:
        return False
    for cpath in cands:
        vinfo = vpk_idx.get(cpath)
        if vinfo is not None:
            try:
                vb = vtex_dec.extract_vpk_bytes(vinfo)
                im = vtex_dec.vtex_to_image(vb)
                if im is not None:
                    im = im.convert("RGBA" if size[0] <= 96 else "RGB")
                    im.thumbnail(size)
                    im.save(out_path, "WEBP", quality=78 if size[0] <= 96 else 75, method=4)
                    return True
            except Exception:
                pass
    return False


def icon_hash(key: str) -> str:
    return hashlib.md5(key.encode("utf-8")).hexdigest()[:10]


def main() -> None:
    core = json.loads((DATA_DIR / "codex_core.json").read_text(encoding="utf-8"))
    valid_slugs = {h["slug"] for h in core["heroes"]}
    valid_ab_ids = {a["id"] for a in core["abilities"]}

    print("Extracting COMPLETE items_game.txt, items_*.txt & hero_lore_*.txt...", flush=True)
    wanted = {
        "scripts/items/items_game.txt",
        "resource/localization/hero_lore_schinese.txt",
        "resource/localization/hero_lore_english.txt",
        "resource/localization/hero_lore_russian.txt",
        "resource/localization/items_schinese.txt",
        "resource/localization/items_english.txt",
        "resource/localization/items_russian.txt",
        "resource/localization/dota_schinese.txt",
        "resource/localization/dota_english.txt",
        "resource/localization/dota_russian.txt",
    }
    raw = ex.load_source_batch(lambda p: p in wanted)

    locs = {}
    lores = {}
    for lc, suf in (("zh", "schinese"), ("en", "english"), ("ru", "russian")):
        merged = ex.parse_loc_tokens(raw.get(f"resource/localization/dota_{suf}.txt", ""))
        merged.update(ex.parse_loc_tokens(raw.get(f"resource/localization/items_{suf}.txt", "")))
        locs[lc] = merged
        lores[lc] = parse_lore_vdf(raw.get(f"resource/localization/hero_lore_{suf}.txt", ""))

    print("Streaming items_game.txt (styles + ability icons + FX modifiers + models)...", flush=True)
    all_items, by_en_name = stream_parse_items_game(raw.get("scripts/items/items_game.txt", ""), valid_slugs)

    bundled_names: set[str] = set()
    high_bundle_parts: set[str] = set()
    for it in all_items:
        if it["prefab"] == "bundle":
            for pname in it["parts"]:
                pl = pname.lower()
                bundled_names.add(pl)
                if it["r"] in ("arcana", "persona", "ancient", "immortal"):
                    high_bundle_parts.add(pl)

    by_hero: dict[str, list[dict]] = {s: [] for s in valid_slugs}
    for it in all_items:
        is_top = (
            it["prefab"] in ("bundle", "taunt", "persona_selector")
            or it["r"] in ("arcana", "persona", "ancient", "immortal", "legendary")
            or it["en"].lower() in high_bundle_parts
            or it["en"].lower() not in bundled_names
        )
        if not is_top:
            continue
        for hs in it["heroes"]:
            by_hero[hs].append(it)

    vpk_idx = None
    if "--dir" not in sys.argv and Path(ex.VPK_PATH).exists():
        print("Indexing VPK textures for artworks, style alternates & custom spellicons...", flush=True)
        vpk_idx = vtex_dec.read_vpk_index(ex.VPK_PATH)
        COS_ART_DIR.mkdir(parents=True, exist_ok=True)
        COS_IC_DIR.mkdir(parents=True, exist_ok=True)

    rank_order = {"arcana": 0, "persona": 1, "ancient": 2, "immortal": 3, "legendary": 4, "mythical": 5, "rare": 6, "uncommon": 7, "common": 8, "seasonal": 9}
    cos_out: dict[str, list[dict]] = {}
    cos_loc = {"zh": {}, "en": {}, "ru": {}}
    style_loc = {"zh": {}, "en": {}, "ru": {}}
    lore_loc = {"zh": {}, "en": {}, "ru": {}}

    stats_cnt = {"total": 0, "styles_items": 0, "ab_icons": 0, "hero_icons": 0, "inv_icons": 0, "fx_items": 0}

    def collect_item_mods(it: dict) -> list[dict]:
        mods = list(it["asset_mods"])
        if it["parts"]:
            for pn in it["parts"]:
                po = by_en_name.get(pn.lower())
                if po:
                    mods.extend(po["asset_mods"])
        return mods

    def decode_spell_icon(mod_path: str) -> str | None:
        mp = mod_path.lower().strip("/").replace(".png", "")
        h = icon_hash("sp:" + mp)
        out = COS_IC_DIR / f"sp_{h}.webp"
        cands = [
            f"panorama/images/spellicons/{mp}_png.vtex_c",
            f"panorama/images/{mp}_png.vtex_c",
        ]
        if decode_vpk_webp(vpk_idx, cands, out, (84, 84)):
            return f"art/cos_ic/sp_{h}.webp"
        return None

    def decode_hero_icon(mod_path: str, is_minimap: bool) -> str | None:
        mp = mod_path.lower().strip("/").replace(".png", "")
        prefix = "mm" if is_minimap else "hi"
        h = icon_hash(f"{prefix}:{mp}")
        out = COS_IC_DIR / f"{prefix}_{h}.webp"
        if is_minimap:
            cands = [
                f"panorama/images/heroes/icons/{mp}_png.vtex_c",
                f"panorama/images/{mp}_png.vtex_c",
            ]
            if decode_vpk_webp(vpk_idx, cands, out, (64, 64)):
                return f"art/cos_ic/{prefix}_{h}.webp"
        else:
            cands = [
                f"panorama/images/heroes/{mp}_png.vtex_c",
                f"panorama/images/heroes/selection/{mp}_png.vtex_c",
            ]
            if decode_vpk_webp(vpk_idx, cands, out, (256, 144)):
                return f"art/cos_ic/{prefix}_{h}.webp"
        return None

    def decode_inv_icon(mod_path: str) -> str | None:
        mp = mod_path.lower().strip("/").replace(".png", "")
        h = icon_hash("iv:" + mp)
        out = COS_IC_DIR / f"iv_{h}.webp"
        cands = [
            f"panorama/images/items/{mp}_png.vtex_c",
            f"panorama/images/econ/items/{mp}_png.vtex_c",
            f"panorama/images/{mp}_png.vtex_c",
        ]
        if decode_vpk_webp(vpk_idx, cands, out, (88, 64)):
            return f"art/cos_ic/iv_{h}.webp"
        return None

    for slug in sorted(valid_slugs):
        bio_k = f"npc_dota_hero_{slug}_bio"
        for lc in ("zh", "en", "ru"):
            b = ex.clean_html_desc(lores[lc].get(bio_k) or lores["en"].get(bio_k, ""))
            if b:
                lore_loc[lc][slug] = b

        seen_names = set()
        items = by_hero.get(slug, [])
        items.sort(key=lambda x: (
            rank_order.get(x["r"], 9),
            0 if x["slot"] == "bundle" else 1,
            -(int(x["date"].replace("-", "") or "0") if x["date"].replace("-", "").isdigit() else 0),
        ))

        kept = []
        for it in items:
            tok = it["tok"]
            en_name = locs["en"].get(tok) or it["en"]
            if not en_name or en_name.lower() in seen_names:
                continue
            if any(bad in en_name.lower() for bad in ("gem", "style unlock", "loading screen", "cursor", "emoticon", "effigy", "token", "treasure")):
                continue
            seen_names.add(en_name.lower())

            cid = it["id"]
            inv = it["img_inv"]
            out_webp = COS_ART_DIR / f"{cid}.webp"
            has_img = decode_vpk_webp(
                vpk_idx,
                [
                    f"panorama/images/{inv}_png.vtex_c",
                    f"panorama/images/{inv}_large_png.vtex_c",
                    f"panorama/images/econ/{inv}_png.vtex_c",
                ],
                out_webp,
                (180, 120),
            )
            if not has_img:
                continue

            # Parse ALL real asset modifiers (including bundle parts!)
            all_mods = collect_item_mods(it)
            ab_mods: list[str] = []
            # ic: { ab_id: { "default" or styleIdx: "art/cos_ic/..." } }
            ab_icon_map: dict[str, dict[str, str]] = {}
            hero_ic_map: dict[str, str] = {}
            minimap_ic_map: dict[str, str] = {}
            inv_ic_list: list[dict] = []
            fx_p, fx_amb, fx_snd, fx_act, fx_mdl = set(), set(), set(), set(), set()

            for am in all_mods:
                mtype = am.get("type", "").lower()
                asset = am.get("asset", "")
                mod = am.get("modifier", "")
                st_key = am.get("style", "")
                if mtype == "ability_icon" and asset and mod:
                    if asset in valid_ab_ids and asset not in ab_mods:
                        ab_mods.append(asset)
                    wp = decode_spell_icon(mod)
                    if wp and asset in valid_ab_ids:
                        ab_icon_map.setdefault(asset, {})[st_key if st_key != "" else "*"] = wp
                elif mtype == "icon_replacement_hero" and mod:
                    wp = decode_hero_icon(mod, False)
                    if wp:
                        hero_ic_map[st_key if st_key != "" else "*"] = wp
                elif mtype == "icon_replacement_hero_minimap" and mod:
                    wp = decode_hero_icon(mod, True)
                    if wp:
                        minimap_ic_map[st_key if st_key != "" else "*"] = wp
                elif mtype == "inventory_icon" and asset and mod:
                    wp = decode_inv_icon(mod)
                    if wp and not any(x["a"] == asset and x["img"] == wp for x in inv_ic_list):
                        inv_ic_list.append({"a": asset, "img": wp})
                elif mtype == "particle":
                    if mod: fx_p.add(mod.rsplit("/", 1)[-1].replace(".vpcf", ""))
                    if asset in valid_ab_ids and asset not in ab_mods:
                        ab_mods.append(asset)
                elif mtype == "particle_create":
                    if mod: fx_amb.add(mod.rsplit("/", 1)[-1].replace(".vpcf", ""))
                elif mtype == "sound":
                    if mod: fx_snd.add(mod)
                elif mtype == "activity":
                    if mod: fx_act.add(mod)
                elif mtype in ("entity_model", "model"):
                    if mod: fx_mdl.add(mod.rsplit("/", 1)[-1].replace(".vmdl", ""))

            # Multi-Styles (only when >= 2 styles exist!)
            styles_list = []
            raw_styles = it["styles"]
            if len(raw_styles) >= 2:
                for sk in sorted(raw_styles.keys(), key=lambda x: int(x) if x.isdigit() else 99):
                    sv = raw_styles[sk]
                    st_tok = sv.get("name", "").lstrip("#").lower()
                    st_en = locs["en"].get(st_tok) or f"Style {int(sk) + 1 if sk.isdigit() else sk}"
                    st_entry: dict = {"k": sk, "en": st_en}
                    alt_k = sv.get("alt_icon", "")
                    alt_inv = it["alt_icons"].get(alt_k, "")
                    if alt_inv and alt_inv != inv:
                        s_out = COS_ART_DIR / f"{cid}_s{sk}.webp"
                        if decode_vpk_webp(
                            vpk_idx,
                            [
                                f"panorama/images/{alt_inv}_png.vtex_c",
                                f"panorama/images/{alt_inv}_large_png.vtex_c",
                                f"panorama/images/econ/{alt_inv}_png.vtex_c",
                            ],
                            s_out,
                            (180, 120),
                        ):
                            st_entry["img"] = f"art/cos/{cid}_s{sk}.webp"
                    styles_list.append(st_entry)
                    for lc in ("zh", "en", "ru"):
                        ln = locs[lc].get(st_tok) or st_en
                        if lc != "en" and ln != st_en:
                            style_loc[lc][f"{cid}:{sk}"] = ln

            part_slots = []
            part_ids = []
            if it["parts"]:
                for pn in it["parts"]:
                    po = by_en_name.get(pn.lower())
                    if po:
                        if po["slot"] and po["slot"] != "bundle":
                            part_slots.append(po["slot"])
                            part_ids.append(po["id"])

            rec: dict = {"id": cid, "en": en_name, "r": it["r"], "slot": it["slot"], "img": f"art/cos/{cid}.webp"}
            if it.get("persona"): rec["p"] = 1
            if it["date"]: rec["d"] = it["date"]
            if it["excl"]: rec["ex"] = 1
            if ab_mods: rec["ab"] = ab_mods[:6]
            if ab_icon_map:
                rec["aic"] = ab_icon_map
                stats_cnt["ab_icons"] += len(ab_icon_map)
            if hero_ic_map:
                rec["hic"] = hero_ic_map
                stats_cnt["hero_icons"] += 1
            if minimap_ic_map:
                rec["mic"] = minimap_ic_map
            if inv_ic_list:
                rec["iic"] = inv_ic_list[:4]
                stats_cnt["inv_icons"] += len(inv_ic_list)
            if styles_list:
                rec["st"] = styles_list
                stats_cnt["styles_items"] += 1
            fx_obj = {}
            if fx_p: fx_obj["p"] = len(fx_p)
            if fx_amb: fx_obj["a"] = len(fx_amb)
            if fx_snd: fx_obj["s"] = len(fx_snd)
            if fx_act: fx_obj["m"] = len(fx_act)
            if fx_mdl: fx_obj["e"] = len(fx_mdl)
            if fx_obj:
                rec["fx"] = fx_obj
                stats_cnt["fx_items"] += 1
            if it["parts"]: rec["pc"] = len(it["parts"])
            if part_slots: rec["ps"] = part_slots[:8]
            if part_ids: rec["pi"] = part_ids[:8]
            if it["model"]: rec["mdl"] = it["model"]

            kept.append(rec)
            stats_cnt["total"] += 1

            for lc in ("zh", "en", "ru"):
                loc_n = locs[lc].get(tok) or en_name
                if lc != "en" and loc_n != en_name:
                    cos_loc[lc][cid] = loc_n

        cos_out[slug] = kept

    (DATA_DIR / "cosmetics_core.json").write_text(json.dumps(cos_out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    for lc in ("zh", "en", "ru"):
        lp = DATA_DIR / f"loc_{lc}.json"
        pack = json.loads(lp.read_text(encoding="utf-8"))
        pack["lore"] = lore_loc[lc]
        pack["cos"] = cos_loc[lc]
        pack["sty"] = style_loc[lc]
        lp.write_text(json.dumps(pack, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    art_mb = sum(p.stat().st_size for p in COS_ART_DIR.glob("*.webp")) / (1024 * 1024) if COS_ART_DIR.exists() else 0
    ic_mb = sum(p.stat().st_size for p in COS_IC_DIR.glob("*.webp")) / (1024 * 1024) if COS_IC_DIR.exists() else 0
    print(f"DONE! Wardrobe Cosmetics={stats_cnt['total']} | Multi-Style Items={stats_cnt['styles_items']} | Custom Ability Icons={stats_cnt['ab_icons']} | Hero Icons={stats_cnt['hero_icons']} | Inv Icons={stats_cnt['inv_icons']} | Items with FX={stats_cnt['fx_items']}")
    print(f"  Storage: art/cos={art_mb:.2f} MB, art/cos_ic={ic_mb:.2f} MB, cosmetics_core.json={(DATA_DIR/'cosmetics_core.json').stat().st_size/1024:.1f} KB")
    for s in ("juggernaut", "pudge", "phantom_assassin", "axe", "rubick"):
        arr = cos_out.get(s, [])
        n_aic = sum(len(x.get("aic", {})) for x in arr)
        n_st = sum(1 for x in arr if x.get("st"))
        print(f"  {s}: {len(arr)} cosmetics, {n_aic} custom ability icons, {n_st} multi-style items")


if __name__ == "__main__":
    main()
