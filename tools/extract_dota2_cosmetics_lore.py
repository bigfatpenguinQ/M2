#!/usr/bin/env python3
"""
Fast Streaming Extractor for All 128 Dota 2 Heroes' Cosmetics (Arcana / Persona / Immortal / Legendary / Mythical)
and Official Trilingual Hero Lore (ZH / EN / RU) directly from Valve's pak01_dir.vpk!

Outputs:
- /Users/minic/M2/dota2/data/cosmetics_core.json (compact per-hero cosmetics index)
- Updates /Users/minic/M2/dota2/data/loc_{zh,en,ru}.json with `lore` and `cos` (localized cosmetic names)
"""

from __future__ import annotations
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import extract_dota2_codex as ex

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "dota2" / "data"

RARITY_RANK = {
    "arcana": 1,
    "ancient": 2,
    "immortal": 3,
    "legendary": 4,
    "mythical": 5,
}
SKIP_PREFABS = {
    "socket_gem", "loading_screen", "emoticon_tool", "cursor_pack", "music",
    "ward", "courier", "hud_skin", "announcer", "treasure_chest", "key",
    "tool", "league", "pennant", "default_item", "retired_treasure_chest",
}
SKIP_SLOTS = {"loading_screen", "cursor_pack", "music", "voice", "summon_unit"}
def parse_lore_vdf(text: str) -> dict[str, str]:
    """Parse hero_lore_*.txt supporting multiline quoted strings."""
    out = {}
    for m in re.finditer(r'"([^"]+)"\s+"((?:[^"\\]|\\.)*)"', text, flags=re.S):
        k = m.group(1).strip().lower()
        v = m.group(2).replace("\\n", "\n").replace('\\"', '"').strip()
        if k and v and not k.startswith("[english]"):
            out[k] = v
    return out
KV_LINE_RE = re.compile(r'^\s*"([^"]+)"\s+"([^"]*)"\s*$')
KEY_ONLY_RE = re.compile(r'^\s*"([^"]+)"\s*$')


def stream_parse_items_game(text: str, valid_slugs: set[str]) -> dict[str, list[dict]]:
    """
    Fast line-by-line state machine over the 52MB items_game.txt 'items' block.
    Extracts every Arcana, Persona, Immortal, Ancient, Legendary, Mythical wearable/bundle/taunt per hero.
    """
    by_hero: dict[str, list[dict]] = {s: [] for s in valid_slugs}
    lines = text.splitlines()
    n = len(lines)

    # Locate top-level "items" block
    i = 0
    while i < n and lines[i].strip() != '"items"':
        i += 1
    if i >= n:
        return by_hero

    # Advance to opening brace of "items"
    while i < n and "{" not in lines[i]:
        i += 1
    i += 1
    depth = 1  # inside "items"

    cur_id = None
    cur: dict | None = None
    in_used_by = False
    used_by_depth = 0
    in_visuals = False
    visuals_depth = 0
    in_asset_mod = False
    mod_depth = 0
    mod_type = ""
    mod_asset = ""
    pending_key = ""

    while i < n and depth > 0:
        line = lines[i].strip()
        i += 1
        if not line or line.startswith("//"):
            continue

        if line == "{":
            depth += 1
            if depth == 2 and pending_key:
                cur_id = pending_key
                cur = {
                    "id": cur_id, "name": "", "tok": "", "prefab": "", "rarity": "",
                    "slot": "", "date": "", "heroes": [], "mods": [], "persona": False,
                }
            elif depth == 3 and cur is not None:
                if pending_key == "used_by_heroes":
                    in_used_by = True
                    used_by_depth = depth
                elif pending_key == "visuals":
                    in_visuals = True
                    visuals_depth = depth
            elif in_visuals and depth == 4 and pending_key.startswith("asset_modifier"):
                in_asset_mod = True
                mod_depth = depth
                mod_type = ""
                mod_asset = ""
            pending_key = ""
            continue

        if line == "}":
            if in_asset_mod and depth == mod_depth:
                if cur is not None and mod_asset and ("ability" in mod_type or "icon" in mod_type or "particle" in mod_type):
                    if mod_asset not in cur["mods"] and len(cur["mods"]) < 4:
                        cur["mods"].append(mod_asset)
                in_asset_mod = False
            if in_used_by and depth == used_by_depth:
                in_used_by = False
            if in_visuals and depth == visuals_depth:
                in_visuals = False
            if depth == 2 and cur is not None:
                # Commit entry if relevant hero cosmetic
                prefab = cur["prefab"]
                rarity = cur["rarity"]
                slot = cur["slot"]
                is_persona = (prefab == "persona_selector" or slot == "persona_selector" or "persona" in slot) and prefab != "taunt"
                if is_persona and not rarity:
                    rarity = "persona"
                if (
                    cur["heroes"]
                    and prefab not in SKIP_PREFABS
                    and slot not in SKIP_SLOTS
                    and (rarity in RARITY_RANK or is_persona)
                    and not cur["name"].lower().startswith("default")
                    and not cur["name"].lower().startswith("default_")
                ):
                    for hs in cur["heroes"]:
                        if hs in by_hero:
                            by_hero[hs].append({
                                "id": cur["id"],
                                "en": cur["name"],
                                "tok": cur["tok"],
                                "r": "persona" if is_persona else rarity,
                                "slot": "bundle" if prefab == "bundle" else ("taunt" if prefab == "taunt" else ("persona" if is_persona else (slot or "wearable"))),
                                "date": cur["date"][:10] if cur["date"] else "",
                                "mods": cur["mods"],
                            })
                cur = None
                cur_id = None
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
                elif k == "baseitem" and v == "1": cur["prefab"] = "default_item"
                elif k == "persona" and v != "0": cur["persona"] = True
            elif in_used_by and cur is not None and k.startswith("npc_dota_hero_") and v == "1":
                cur["heroes"].append(k.replace("npc_dota_hero_", ""))
            elif in_asset_mod:
                if k == "type": mod_type = v.lower()
                elif k == "asset": mod_asset = v
            pending_key = ""
            continue

        mk = KEY_ONLY_RE.match(line)
        if mk:
            pending_key = mk.group(1)

    return by_hero


def main() -> None:
    core = json.loads((DATA_DIR / "codex_core.json").read_text(encoding="utf-8"))
    valid_slugs = {h["slug"] for h in core["heroes"]}
    valid_ab_ids = {a["id"] for a in core["abilities"]}

    print("Extracting items_game.txt, items_*.txt & hero_lore_*.txt from VPK...", flush=True)
    wanted = {
        "scripts/items/items_game.txt",
        "resource/localization/hero_lore_schinese.txt",
        "resource/localization/hero_lore_english.txt",
        "resource/localization/hero_lore_russian.txt",
        "resource/localization/items_schinese.txt",
        "resource/localization/items_english.txt",
        "resource/localization/items_russian.txt",
    }
    raw = ex.load_source_batch(lambda p: p in wanted)

    locs = {}
    lores = {}
    for lc, suf in (("zh", "schinese"), ("en", "english"), ("ru", "russian")):
        locs[lc] = ex.parse_loc_tokens(raw.get(f"resource/localization/items_{suf}.txt", ""))
        lores[lc] = parse_lore_vdf(raw.get(f"resource/localization/hero_lore_{suf}.txt", ""))
        print(f"  [{lc}] item_tokens={len(locs[lc]):,}, lore_tokens={len(lores[lc]):,}", flush=True)

    print("Streaming items_game.txt...", flush=True)
    by_hero_raw = stream_parse_items_game(raw.get("scripts/items/items_game.txt", ""), valid_slugs)

    rank_order = {"arcana": 0, "persona": 1, "ancient": 2, "immortal": 3, "legendary": 4, "mythical": 5}
    cos_out: dict[str, list[dict]] = {}
    cos_loc = {"zh": {}, "en": {}, "ru": {}}
    lore_loc = {"zh": {}, "en": {}, "ru": {}}

    total_cos = 0
    arcana_cnt = 0
    immortal_cnt = 0

    for slug in sorted(valid_slugs):
        # Hero Lore
        bio_k = f"npc_dota_hero_{slug}_bio"
        for lc in ("zh", "en", "ru"):
            b = ex.clean_html_desc(lores[lc].get(bio_k) or lores["en"].get(bio_k, ""))
            if b:
                lore_loc[lc][slug] = b

        # Deduplicate & prioritize hero cosmetics: keep ALL arcana/persona/ancient/immortal + top 14 legendary/mythical bundles/wearables
        seen_names = set()
        items = by_hero_raw.get(slug, [])
        items.sort(key=lambda x: (rank_order.get(x["r"], 9), 0 if x["slot"] == "bundle" else 1, -(int(x["date"].replace("-", "") or "0") if x["date"].replace("-", "").isdigit() else 0)))

        kept = []
        extra_cnt = 0
        for it in items:
            tok = it["tok"]
            en_name = locs["en"].get(tok) or it["en"]
            if not en_name or en_name.lower() in seen_names:
                continue
            if any(bad in en_name.lower() for bad in ("gem", "style unlock", "loading screen", "cursor", "emoticon", "effigy")):
                continue
            seen_names.add(en_name.lower())

            r = it["r"]
            if r in ("legendary", "mythical"):
                if extra_cnt >= 14:
                    continue
                extra_cnt += 1

            # Filter mods to known ability IDs so we can display real Valve CDN ability icons!
            ab_mods = [m for m in it["mods"] if m in valid_ab_ids][:3]
            cid = it["id"]
            rec = {"id": cid, "en": en_name, "r": r, "slot": it["slot"]}
            if it["date"]:
                rec["d"] = it["date"]
            if ab_mods:
                rec["ab"] = ab_mods
            kept.append(rec)
            total_cos += 1
            if r in ("arcana", "persona"):
                arcana_cnt += 1
            elif r == "immortal":
                immortal_cnt += 1

            for lc in ("zh", "en", "ru"):
                loc_n = locs[lc].get(tok) or en_name
                if lc != "en" and loc_n != en_name:
                    cos_loc[lc][cid] = loc_n

        cos_out[slug] = kept

    (DATA_DIR / "cosmetics_core.json").write_text(json.dumps(cos_out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    # Merge lore & cos names into loc_{zh,en,ru}.json
    for lc in ("zh", "en", "ru"):
        lp = DATA_DIR / f"loc_{lc}.json"
        pack = json.loads(lp.read_text(encoding="utf-8"))
        pack["lore"] = lore_loc[lc]
        pack["cos"] = cos_loc[lc]
        lp.write_text(json.dumps(pack, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"  Updated loc_{lc}.json: {lp.stat().st_size/1024:.1f} KB (lores={len(lore_loc[lc])}, cos_names={len(cos_loc[lc])})")

    print(f"DONE! Total curated cosmetics={total_cos} (Arcana/Persona={arcana_cnt}, Immortal={immortal_cnt}) -> cosmetics_core.json ({(DATA_DIR/'cosmetics_core.json').stat().st_size/1024:.1f} KB)")


if __name__ == "__main__":
    main()
