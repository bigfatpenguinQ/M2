#!/usr/bin/env python3
"""
Valve Dota 2 Live VPK Mechanics & Interactions Extractor -> /Users/minic/M2/dota2/data/

Directly parses:
- scripts/npc/npc_heroes.txt (all 128+ heroes, base stats, BAT, cast/attack points, turn rate, vision, Facets, Talents)
- scripts/npc/heroes/npc_dota_hero_*.txt (all ~900+ hero abilities, Innates, Scepter/Shard flags,
  SpellImmunityType [BKB pierce], SpellDispellableType [Basic/Strong/Undispellable],
  IsBreakable [Break], AbilityBehavior [Linken's/Lotus/Target], DamageType, CastPoint, CastRange, CD, Mana, AbilityValues)
- scripts/npc/items.txt + scripts/npc/neutral_items.txt (all active/passive/neutral items + recipes + flags)
- resource/localization/{dota,abilities}_{schinese,english,russian}.txt (official Valve ZH/EN/RU names, descriptions, notes, facets)
- Optional live OpenDota heroStats winrates (if cached in /Users/minic/dota2-ai-coach/data/opendota_hero_stats.json)

Outputs:
- /Users/minic/M2/dota2/data/codex_core.json      (compact core mechanics index)
- /Users/minic/M2/dota2/data/loc_zh.json          (ZH descriptions, notes, facet/item text)
- /Users/minic/M2/dota2/data/loc_en.json          (EN descriptions, notes, facet/item text)
- /Users/minic/M2/dota2/data/loc_ru.json          (RU descriptions, notes, facet/item text)
"""

from __future__ import annotations
import json
import os
import re
import struct
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

VPK_PATH = "/Users/minic/Library/Application Support/Steam/steamapps/common/dota 2 beta/game/dota/pak01_dir.vpk"
OPENDOTA_STATS = Path("/Users/minic/dota2-ai-coach/data/opendota_hero_stats.json")
OUT_DIR = Path("/Users/minic/M2/dota2/data")
CDN_BASE = "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react"

KV_PAIR_RE = re.compile(r'"([^"\\]*(?:\\.[^"\\]*)*)"\s+"([^"\\]*(?:\\.[^"\\]*)*)"')
TOKEN_RE = re.compile(r'"([^"\\]*(?:\\.[^"\\]*)*)"|(\{)|(\})|([^\s"{}]+)')


def read_zstr(f) -> str:
    b = bytearray()
    while True:
        c = f.read(1)
        if not c or c == b"\x00":
            return b.decode("utf-8", errors="replace")
        b.extend(c)


def extract_vpk_batch(vpk_path: str, predicate) -> dict[str, str]:
    out = {}
    with open(vpk_path, "rb") as f:
        sig, ver, tree_len = struct.unpack("<III", f.read(12))
        if ver == 2:
            f.read(16)
        tree_end = f.tell() + tree_len
        while True:
            ext = read_zstr(f)
            if not ext:
                break
            while True:
                path = read_zstr(f)
                if not path:
                    break
                while True:
                    name = read_zstr(f)
                    if not name:
                        break
                    crc, preload_bytes, arch_idx, entry_off, entry_len, term = struct.unpack("<IHHIIH", f.read(18))
                    preload = f.read(preload_bytes)
                    full = f"{path}/{name}.{ext}" if path != " " else f"{name}.{ext}"
                    if predicate(full):
                        data = bytearray(preload)
                        if entry_len > 0:
                            if arch_idx == 0x7FFF:
                                cur = f.tell()
                                f.seek(tree_end + entry_off)
                                data.extend(f.read(entry_len))
                                f.seek(cur)
                            else:
                                arch_path = vpk_path.replace("_dir.vpk", f"_{arch_idx:03d}.vpk")
                                with open(arch_path, "rb") as af:
                                    af.seek(entry_off)
                                    data.extend(af.read(entry_len))
                        raw = bytes(data)
                        if raw[:2] in (b"\xff\xfe", b"\xfe\xff"):
                            out[full] = raw.decode("utf-16", errors="replace")
                        else:
                            out[full] = raw.decode("utf-8-sig", errors="replace")
    return out


def strip_comments(text: str) -> str:
    # Remove // line comments outside quotes
    out_lines = []
    for line in text.splitlines():
        in_q = False
        esc = False
        cut = len(line)
        for i, ch in enumerate(line):
            if esc:
                esc = False
                continue
            if ch == "\\":
                esc = True
                continue
            if ch == '"':
                in_q = not in_q
            elif not in_q and ch == "/" and i + 1 < len(line) and line[i + 1] == "/":
                cut = i
                break
        out_lines.append(line[:cut])
    return "\n".join(out_lines)


def parse_vdf(text: str) -> dict[str, Any]:
    """Fast iterative Valve KeyValues (VDF) parser handling nested dicts."""
    clean = strip_comments(text)
    tokens = []
    for m in TOKEN_RE.finditer(clean):
        if m.group(1) is not None:
            tokens.append(("STR", m.group(1).replace('\\"', '"').replace("\\n", "\n")))
        elif m.group(2):
            tokens.append(("LBRACE", "{"))
        elif m.group(3):
            tokens.append(("RBRACE", "}"))
        elif m.group(4):
            tok = m.group(4)
            if tok.startswith("#base"):
                continue
            tokens.append(("STR", tok))

    root: dict[str, Any] = {}
    stack: list[dict[str, Any]] = [root]
    i = 0
    n = len(tokens)
    while i < n:
        kind, val = tokens[i]
        if kind == "RBRACE":
            if len(stack) > 1:
                stack.pop()
            i += 1
            continue
        if kind == "STR":
            # Lookahead
            if i + 1 < n and tokens[i + 1][0] == "LBRACE":
                cur = stack[-1]
                existing = cur.get(val)
                if isinstance(existing, dict):
                    child = existing
                else:
                    child = {}
                    cur[val] = child
                stack.append(child)
                i += 2
                continue
            if i + 1 < n and tokens[i + 1][0] == "STR":
                stack[-1][val] = tokens[i + 1][1]
                i += 2
                continue
        i += 1
    return root


LINE_KV_RE = re.compile(r'^\s*"([^"]+)"\s*"(.*)"\s*$')


def parse_loc_tokens(text: str) -> dict[str, str]:
    toks = {}
    for line in text.splitlines():
        m = LINE_KV_RE.match(line)
        if not m:
            continue
        k = m.group(1).strip().lower()
        v = m.group(2).replace("\\n", "\n").replace('\\"', '"').strip()
        if not k or not v or k.startswith("[english]"):
            continue
        toks[k] = v
        # Valve uses ":n" grammatical noun suffix for hero/unit names (e.g. npc_dota_hero_axe:n -> 斧王)
        if ":" in k:
            base_k = k.split(":", 1)[0]
            if base_k and base_k not in toks:
                toks[base_k] = v
        if k.startswith("#"):
            bare = k[1:]
            if bare and bare not in toks:
                toks[bare] = v
    return toks


def clean_html_desc(text: str, values_map: dict[str, str] | None = None) -> str:
    if not text:
        return ""
    s = text.replace("\\n", "\n")
    if values_map:
        def repl_pct(m):
            key = m.group(1).lower()
            v = values_map.get(key)
            if v is not None:
                return str(v).lstrip("+=")
            return m.group(0)
        def repl_brace(m):
            key = m.group(1).lower()
            v = values_map.get(key)
            if v is None and key.startswith("bonus_"):
                v = values_map.get(key[6:])
            if v is not None:
                return str(v).lstrip("+=-") if m.start() > 0 and s[m.start()-1] in "+-" else str(v).lstrip("=")
            return ""
        s = re.sub(r"%([a-zA-Z0-9_]+)%", repl_pct, s)
        s = re.sub(r"\{s:([a-zA-Z0-9_]+)\}", repl_brace, s)
    s = s.replace("%%", "%")
    s = re.sub(r"<br\s*/?>", "\n", s, flags=re.I)
    s = re.sub(r"</?(?:font|span|b|i|h1|h2|h3|p|div)[^>]*>", "", s, flags=re.I)
    s = re.sub(r"\+\+", "+", s)
    s = re.sub(r"--", "-", s)
    return re.sub(r"\n{3,}", "\n\n", s).strip()


def norm_val_entry(val: Any) -> str:
    if isinstance(val, dict):
        return str(val.get("value", "")).strip()
    return str(val or "").strip()


def extract_ability_values(ab_dict: dict[str, Any]) -> tuple[list[dict[str, Any]], dict[str, str], dict[str, str], dict[str, str], dict[str, Any]]:
    av = ab_dict.get("AbilityValues")
    if not isinstance(av, dict):
        return [], {}, {}, {}, {}
    rows = []
    flat_map: dict[str, str] = {}
    scep_map: dict[str, str] = {}
    shard_map: dict[str, str] = {}
    meta_mods: dict[str, Any] = {"aoe_inc": False, "amp_yes": False, "amp_no": False, "cd_mod": [], "cr_mod": [], "mc_mod": []}
    for k, v in av.items():
        if k.startswith("LinkedSpecialBonus"):
            continue
        kl = k.lower()
        if isinstance(v, dict):
            base = str(v.get("value", "")).strip()
            scep = str(v.get("special_bonus_scepter", "")).strip()
            shard = str(v.get("special_bonus_shard", "")).strip()
            lv_up = str(v.get("hero_levelup", "")).strip()
            aoe_inc = str(v.get("affected_by_aoe_increase", "0")).strip() == "1"
            calc_amp = str(v.get("CalculateSpellDamageTooltip", "")).strip()
            tal_mods = [str(fv.get("value", fv) if isinstance(fv, dict) else fv).strip() for fk, fv in v.items() if fk.startswith("special_bonus_unique_")]
            tal_mod = tal_mods[0] if tal_mods else ""
            if aoe_inc:
                meta_mods["aoe_inc"] = True
            if calc_amp == "1":
                meta_mods["amp_yes"] = True
            elif calc_amp == "0":
                meta_mods["amp_no"] = True
            # Track CD / CastRange / ManaCost inline talent/scepter/shard modifiers!
            for stat_key, bucket in (("abilitycooldown", "cd_mod"), ("abilitycastrange", "cr_mod"), ("abilitymanacost", "mc_mod")):
                if kl == stat_key:
                    if tal_mod: meta_mods[bucket].append({"src": "tal", "v": tal_mod})
                    if scep: meta_mods[bucket].append({"src": "scep", "v": scep})
                    if shard: meta_mods[bucket].append({"src": "shard", "v": shard})
            if base:
                flat_map[kl] = base
                row: dict[str, Any] = {"k": k, "v": base}
                if scep: row["scep"] = scep
                if shard: row["shard"] = shard
                if tal_mod: row["tal"] = tal_mod
                if lv_up: row["lv"] = lv_up
                if aoe_inc: row["aoe"] = True
                if calc_amp == "1": row["amp"] = 1
                elif calc_amp == "0": row["amp"] = 0
                rows.append(row)
            if scep:
                sc_clean = scep.lstrip("+=-xX")
                scep_map[kl] = sc_clean
                scep_map[f"bonus_{kl}"] = sc_clean
            if shard:
                sh_clean = shard.lstrip("+=-xX")
                shard_map[kl] = sh_clean
                shard_map[f"bonus_{kl}"] = sh_clean
        else:
            sv = str(v or "").strip()
            if sv:
                flat_map[kl] = sv
                rows.append({"k": k, "v": sv})
    return rows[:18], flat_map, scep_map, shard_map, meta_mods


def infer_interactions(ab: dict[str, Any], notes_en: list[str]) -> dict[str, Any]:
    beh = str(ab.get("AbilityBehavior") or "")
    imm = str(ab.get("SpellImmunityType") or "")
    disp = str(ab.get("SpellDispellableType") or "")
    dmg = str(ab.get("AbilityUnitDamageType") or "")
    is_breakable_raw = str(ab.get("IsBreakable") or "")
    notes_blob = " ".join(notes_en).lower()

    # 1. BKB / Debuff Immunity Pierce
    if "SPELL_IMMUNITY_ENEMIES_YES" in imm:
        bkb = "yes"
    elif "SPELL_IMMUNITY_ENEMIES_NO" in imm:
        bkb = "no"
    elif "SPELL_IMMUNITY_ALLIES_YES" in imm:
        bkb = "allies_yes"
    elif "DOTA_ABILITY_BEHAVIOR_PASSIVE" in beh and not imm:
        bkb = "passive"
    else:
        bkb = "no" if "DAMAGE_TYPE_MAGICAL" in dmg else "partial"

    # 2. Dispel Level
    if "SPELL_DISPELLABLE_YES_STRONG" in disp:
        dispel = "strong"
    elif "SPELL_DISPELLABLE_YES" in disp:
        dispel = "basic"
    elif "SPELL_DISPELLABLE_NO" in disp:
        dispel = "no"
    else:
        dispel = "none"

    # 2b. Distinguish whether dispellable effect is a self/ally BUFF vs enemy DEBUFF
    target_team_str = str(ab.get("AbilityUnitTargetTeam") or "")
    is_ally_only = ("DOTA_UNIT_TARGET_TEAM_FRIENDLY" in target_team_str) and ("ENEMY" not in target_team_str)
    is_no_dmg = not dmg or "DAMAGE_TYPE_NONE" in dmg
    is_no_target = "DOTA_ABILITY_BEHAVIOR_NO_TARGET" in beh
    is_aoe_or_enemy = ("DOTA_UNIT_TARGET_TEAM_ENEMY" in target_team_str) or ("DOTA_ABILITY_BEHAVIOR_AOE" in beh) or ("DOTA_ABILITY_BEHAVIOR_POINT" in beh)
    ab_id_hint = str(ab.get("_ab_id") or "")
    self_buff_overrides = {
        "axe_culling_blade", "clinkz_strafe", "pangolier_shield_crash",
        "void_spirit_resonant_pulse", "spirit_breaker_planar_pocket", "zuus_lightning_hands",
        "antimage_counterspell", "ember_spirit_flame_guard", "dark_seer_surge",
        "bloodseeker_bloodrage", "necrolyte_sadist", "ursa_overpower", "troll_warlord_battle_trance",
    }
    if dispel in ("basic", "strong"):
        if ab_id_hint in self_buff_overrides:
            dispel_target = "buff"
        elif is_ally_only or "SPELL_IMMUNITY_ALLIES_YES" in imm or (is_no_target and is_no_dmg and "SPELL_IMMUNITY_ENEMIES" not in imm):
            dispel_target = "buff"
        elif is_no_target and not is_aoe_or_enemy and "SPELL_IMMUNITY_ENEMIES" not in imm:
            dispel_target = "buff"
        else:
            dispel_target = "debuff"
    else:
        dispel_target = "none"
    # Note: Valve occasionally sets IsBreakable=1 on active abilities that have a passive component (e.g. Counterspell, Borrowed Time).
    is_passive_beh = ("DOTA_ABILITY_BEHAVIOR_PASSIVE" in beh) or ("DOTA_ABILITY_BEHAVIOR_AURA" in beh) or ("DOTA_ABILITY_BEHAVIOR_AUTOCAST" in beh) or ("DOTA_ABILITY_BEHAVIOR_TOGGLE" in beh)
    passive_active_whitelist = {
        "abaddon_borrowed_time", "antimage_counterspell", "bounty_hunter_jinada", "kunkka_tidebringer",
        "mars_bulwark", "medusa_split_shot", "mirana_celestial_quiver", "muerta_gunslinger",
        "omniknight_hammer_of_purity", "obsidian_destroyer_objurgation", "chen_divine_favor",
    }
    ab_id_hint = str(ab.get("_ab_id") or "")
    if (is_breakable_raw == "1" and (is_passive_beh or ab_id_hint in passive_active_whitelist)) or "is disabled by break" in notes_blob or "disabled by break" in notes_blob:
        breakable = "yes"
    elif "not disabled by break" in notes_blob or "cannot be broken" in notes_blob:
        breakable = "no"
    elif "DOTA_ABILITY_BEHAVIOR_PASSIVE" in beh:
        breakable = "likely"
    else:
        breakable = "na"

    # 4. Linken's Sphere & Lotus Orb (unit-targeted enemy spells)
    is_unit_target = "DOTA_ABILITY_BEHAVIOR_UNIT_TARGET" in beh
    target_team = str(ab.get("AbilityUnitTargetTeam") or "")
    is_friendly_only = ("DOTA_UNIT_TARGET_TEAM_FRIENDLY" in target_team) and ("ENEMY" not in target_team) and ("BOTH" not in target_team)
    is_enemy_target = ("DOTA_UNIT_TARGET_TEAM_ENEMY" in target_team) or ("DOTA_UNIT_TARGET_TEAM_BOTH" in target_team) or (is_unit_target and not is_friendly_only and str(ab.get("SpellImmunityType") or "") != "SPELL_IMMUNITY_ALLIES_YES")
    if "not blocked by linken" in notes_blob or "ignores linken" in notes_blob or "pierces spell block" in notes_blob:
        linkens = "no"
    elif "blocked by linken" in notes_blob or (is_unit_target and is_enemy_target):
        linkens = "yes"
    else:
        linkens = "no"

    if "not reflected by lotus" in notes_blob or "cannot be reflected" in notes_blob:
        lotus = "no"
    elif is_unit_target and is_enemy_target:
        lotus = "yes"
    else:
        lotus = "no"

    # 5. Damage type
    if "DAMAGE_TYPE_PURE" in dmg:
        dmg_type = "pure"
    elif "DAMAGE_TYPE_PHYSICAL" in dmg:
        dmg_type = "physical"
    elif "DAMAGE_TYPE_MAGICAL" in dmg:
        dmg_type = "magical"
    else:
        dmg_type = "none"

    # 6. Deep engine behavior & targeting flags (straight from Valve VPK!)
    btags = []
    if "DOTA_ABILITY_BEHAVIOR_PASSIVE" in beh: btags.append("passive")
    if "DOTA_ABILITY_BEHAVIOR_UNIT_TARGET" in beh: btags.append("unit_target")
    if "DOTA_ABILITY_BEHAVIOR_POINT" in beh: btags.append("point")
    if "DOTA_ABILITY_BEHAVIOR_NO_TARGET" in beh: btags.append("no_target")
    if "DOTA_ABILITY_BEHAVIOR_AOE" in beh: btags.append("aoe")
    if "DOTA_ABILITY_BEHAVIOR_CHANNELLED" in beh: btags.append("channelled")
    if "DOTA_ABILITY_BEHAVIOR_TOGGLE" in beh: btags.append("toggle")
    if "DOTA_ABILITY_BEHAVIOR_AURA" in beh: btags.append("aura")
    if "DOTA_ABILITY_BEHAVIOR_AUTOCAST" in beh: btags.append("autocast")

    tgt_type = str(ab.get("AbilityUnitTargetType") or "")
    tgt_flags = str(ab.get("AbilityUnitTargetFlags") or "")
    eng: dict[str, Any] = {}
    if "DOTA_ABILITY_BEHAVIOR_ROOT_DISABLES" in beh: eng["root_dis"] = 1
    if "DOTA_ABILITY_BEHAVIOR_IGNORE_BACKSWING" in beh: eng["ign_bs"] = 1
    if "DOTA_ABILITY_BEHAVIOR_IGNORE_TURN" in beh: eng["ign_turn"] = 1
    if "DOTA_ABILITY_BEHAVIOR_IMMEDIATE" in beh: eng["imm"] = 1
    if "DOTA_ABILITY_BEHAVIOR_DONT_CANCEL_CHANNEL" in beh or "DOTA_ABILITY_BEHAVIOR_IGNORE_CHANNEL" in beh: eng["no_cc"] = 1
    if "DOTA_ABILITY_BEHAVIOR_DONT_CANCEL_MOVEMENT" in beh: eng["no_cm"] = 1
    if "DOTA_ABILITY_BEHAVIOR_IGNORE_SILENCE" in beh: eng["ign_sil"] = 1
    if "DOTA_ABILITY_BEHAVIOR_UNRESTRICTED" in beh or "DOTA_ABILITY_BEHAVIOR_IGNORE_PSEUDO_QUEUE" in beh: eng["unrest"] = 1
    if "DOTA_ABILITY_BEHAVIOR_DONT_PROC_OTHER_ABILITIES" in beh: eng["no_proc"] = 1
    if "DOTA_ABILITY_BEHAVIOR_IGNORE_INVISIBLE" in beh: eng["ign_inv"] = 1
    if "DOTA_ABILITY_BEHAVIOR_ALT_CASTABLE" in beh: eng["alt_cast"] = 1
    if "DOTA_ABILITY_BEHAVIOR_VECTOR_TARGETING" in beh: eng["vec"] = 1
    if "DOTA_ABILITY_BEHAVIOR_AFFECTED_BY_MUTE" in beh: eng["mute_dis"] = 1
    if "DOTA_ABILITY_BEHAVIOR_CAN_SELF_CAST" in beh: eng["self_cast"] = 1
    if "DOTA_UNIT_TARGET_BUILDING" in tgt_type: eng["bldg"] = 1
    if "DOTA_UNIT_TARGET_TREE" in tgt_type: eng["tree"] = 1
    if "DOTA_UNIT_TARGET_FLAG_INVULNERABLE" in tgt_flags: eng["invul"] = 1
    if "DOTA_UNIT_TARGET_FLAG_NOT_ANCIENTS" in tgt_flags: eng["no_anc"] = 1
    if "DOTA_UNIT_TARGET_FLAG_NOT_CREEP_HERO" in tgt_flags: eng["no_ch"] = 1
    if "DOTA_UNIT_TARGET_FLAG_NOT_ILLUSIONS" in tgt_flags: eng["no_illu"] = 1
    if "DOTA_UNIT_TARGET_FLAG_DEAD" in tgt_flags: eng["dead"] = 1
    if "DOTA_UNIT_TARGET_FLAG_NO_INVIS" in tgt_flags: eng["no_invis_t"] = 1
    if "DOTA_UNIT_TARGET_FLAG_NOT_ATTACK_IMMUNE" in tgt_flags: eng["no_eth"] = 1

    return {
        "bkb": bkb,
        "dispel": dispel,
        "dispel_target": dispel_target,
        "breakable": breakable,
        "linkens": linkens,
        "lotus": lotus,
        "dmg": dmg_type,
        "beh": btags,
        "eng": eng,
    }


def read_dir_batch(base_dir: str, predicate) -> dict[str, str]:
    out = {}
    root = Path(base_dir)
    for p in root.rglob("*.txt"):
        rel = p.relative_to(root).as_posix()
        if predicate(rel):
            raw = p.read_bytes()
            if raw[:2] in (b"\xff\xfe", b"\xfe\xff"):
                out[rel] = raw.decode("utf-16", errors="replace")
            else:
                out[rel] = raw.decode("utf-8-sig", errors="replace")
    return out


def load_source_batch(predicate) -> dict[str, str]:
    dir_arg = None
    for idx, a in enumerate(sys.argv):
        if a == "--dir" and idx + 1 < len(sys.argv):
            dir_arg = sys.argv[idx + 1]
    if not dir_arg:
        dir_arg = os.environ.get("DOTA2_UNPACKED_DIR", "").strip() or None
    if dir_arg and Path(dir_arg).is_dir():
        print(f"Reading unpacked Dota 2 files from {dir_arg}...")
        return read_dir_batch(dir_arg, predicate)
    print("Reading Valve pak01_dir.vpk...")
    return extract_vpk_batch(VPK_PATH, predicate)


def main() -> None:
    wanted = {
        "scripts/npc/npc_abilities.txt",
        "scripts/npc/items.txt",
        "scripts/npc/neutral_items.txt",
        "resource/localization/dota_schinese.txt",
        "resource/localization/dota_english.txt",
        "resource/localization/dota_russian.txt",
        "resource/localization/abilities_schinese.txt",
        "resource/localization/abilities_english.txt",
        "resource/localization/abilities_russian.txt",
        "resource/localization/richpresence_schinese.txt",
        "resource/localization/richpresence_english.txt",
        "resource/localization/richpresence_russian.txt",
    }
    raw_files = load_source_batch(
        lambda p: p in wanted or (p.startswith("scripts/npc/heroes/") and p.endswith(".txt")) or (p.startswith("scripts/npc/abilities/") and p.endswith(".txt")),
    )
    print(f"Extracted {len(raw_files)} files from VPK.")

    # Parse localization maps for ZH / EN / RU
    locs = {}
    for code, suffix in (("zh", "schinese"), ("en", "english"), ("ru", "russian")):
        m = {}
        m.update(parse_loc_tokens(raw_files.get(f"resource/localization/dota_{suffix}.txt", "")))
        m.update(parse_loc_tokens(raw_files.get(f"resource/localization/abilities_{suffix}.txt", "")))
        m.update(parse_loc_tokens(raw_files.get(f"resource/localization/richpresence_{suffix}.txt", "")))
        locs[code] = m
        print(f"  loc[{code}]: {len(m):,} tokens")

    # Optional OpenDota live winrates
    od_by_slug = {}
    if OPENDOTA_STATS.exists():
        for h in json.loads(OPENDOTA_STATS.read_text(encoding="utf-8")):
            slug = h["name"].replace("npc_dota_hero_", "")
            hi_p = int(h.get("7_pick") or 0) + int(h.get("8_pick") or 0)
            hi_w = int(h.get("7_win") or 0) + int(h.get("8_win") or 0)
            if hi_p < 50:
                hi_p = int(h.get("pub_pick") or 100)
                hi_w = int(h.get("pub_win") or 50)
            od_by_slug[slug] = {
                "wr": round(100.0 * hi_w / max(1, hi_p), 1),
                "picks": hi_p,
                "pro_pick": int(h.get("pro_pick") or 0),
                "pro_ban": int(h.get("pro_ban") or 0),
            }

    # Parse all per-hero VDF files (scripts/npc/heroes/*.txt) AND their nested AbilityDefinitions
    heroes_vdf: dict[str, dict[str, Any]] = {}
    all_abilities_vdf: dict[str, dict[str, Any]] = {}
    for path, content in raw_files.items():
        if path.startswith("scripts/npc/heroes/"):
            parsed = parse_vdf(content).get("DOTAHeroes", {})
            if isinstance(parsed, dict):
                for hk, hv in parsed.items():
                    if isinstance(hv, dict):
                        heroes_vdf[hk] = hv
                        ab_defs = hv.get("AbilityDefinitions")
                        if isinstance(ab_defs, dict):
                            for ab_k, ab_v in ab_defs.items():
                                if isinstance(ab_v, dict):
                                    all_abilities_vdf[ab_k] = ab_v
    base_hero = heroes_vdf.get("npc_dota_hero_base", {})

    # Parse shared abilities (npc_abilities.txt + any scripts/npc/abilities/*.txt)
    for path, content in raw_files.items():
        if path == "scripts/npc/npc_abilities.txt" or path.startswith("scripts/npc/abilities/"):
            parsed = parse_vdf(content).get("DOTAAbilities", {})
            if isinstance(parsed, dict):
                for ab_k, ab_v in parsed.items():
                    if isinstance(ab_v, dict) and ab_k not in all_abilities_vdf:
                        all_abilities_vdf[ab_k] = ab_v
    print(f"Parsed {len(heroes_vdf)} hero entries & {len(all_abilities_vdf)} ability entries.")

    def hval(hd, key, default="0"):
        return hd.get(key, base_hero.get(key, default))

    heroes_out = []
    abilities_out = []
    loc_pack = {"zh": {"ab": {}, "it": {}, "fa": {}, "ta": {}}, "en": {"ab": {}, "it": {}, "fa": {}, "ta": {}}, "ru": {"ab": {}, "it": {}, "fa": {}, "ta": {}}}

    attr_map = {
        "DOTA_ATTRIBUTE_STRENGTH": "str",
        "DOTA_ATTRIBUTE_AGILITY": "agi",
        "DOTA_ATTRIBUTE_INTELLECT": "int",
        "DOTA_ATTRIBUTE_ALL": "uni",
    }

    for hkey, hd in heroes_vdf.items():
        if not isinstance(hd, dict) or not hkey.startswith("npc_dota_hero_") or hkey in ("npc_dota_hero_base", "npc_dota_hero_target_dummy"):
            continue
        if str(hd.get("Enabled", "1")) == "0":
            continue
        slug = hkey.replace("npc_dota_hero_", "")
        hid = int(hd.get("HeroID") or 0)
        if hid <= 0:
            continue

        # Names
        en_name = locs["en"].get(hkey.lower()) or slug.replace("_", " ").title()
        zh_name = locs["zh"].get(hkey.lower()) or en_name
        ru_name = locs["ru"].get(hkey.lower()) or en_name

        # Facets
        facets = []
        raw_facets = hd.get("Facets")
        if isinstance(raw_facets, dict):
            for fkey, fobj in raw_facets.items():
                if not isinstance(fobj, dict) or str(fobj.get("Deprecated", "0")).lower() in ("1", "true"):
                    continue
                fk_l = fkey.lower()
                f_en = locs["en"].get(f"dota_tooltip_facet_{fk_l}") or fkey.replace("_", " ").title()
                f_zh = locs["zh"].get(f"dota_tooltip_facet_{fk_l}") or f_en
                f_ru = locs["ru"].get(f"dota_tooltip_facet_{fk_l}") or f_en
                facets.append({
                    "id": fkey,
                    "color": str(fobj.get("Color") or "Gray"),
                    "icon": str(fobj.get("Icon") or ""),
                    "zh": f_zh, "en": f_en, "ru": f_ru,
                })
                for lc in ("zh", "en", "ru"):
                    fdesc = clean_html_desc(locs[lc].get(f"dota_tooltip_facet_{fk_l}_description", ""))
                    if fdesc:
                        loc_pack[lc]["fa"][fkey] = fdesc

        # Pre-collect talent substitution values from this hero's AbilityDefinitions + global all_abilities_vdf
        talent_vals_map: dict[str, dict[str, str]] = {}
        ab_defs = hd.get("AbilityDefinitions")
        if isinstance(ab_defs, dict):
            for _ak, _av in ab_defs.items():
                if not isinstance(_av, dict):
                    continue
                _avs = _av.get("AbilityValues")
                if not isinstance(_avs, dict):
                    continue
                for _vk, _vv in _avs.items():
                    if isinstance(_vv, dict):
                        for _sk, _sv in _vv.items():
                            if _sk.startswith("special_bonus_"):
                                _tmap = talent_vals_map.setdefault(_sk, {})
                                _sv_clean = str(_sv.get("value", _sv) if isinstance(_sv, dict) else _sv).strip()
                                _tmap[f"bonus_{_vk.lower()}"] = _sv_clean
                                _tmap[_vk.lower()] = _sv_clean

        # Collect Hero Abilities & Talents (Ability1..Ability24 + Scepter/Shard granted in AbilityDefinitions)
        hero_abs = []
        talents = []
        seen_abs = set()
        candidate_abs = []
        for idx in range(1, 25):
            ab_name = hd.get(f"Ability{idx}")
            if not ab_name or ab_name in ("generic_hidden", "attribute_bonus"):
                continue
            if ab_name.startswith("special_bonus_"):
                talents.append(ab_name)
                t_vmap = dict(talent_vals_map.get(ab_name, {}))
                # Also extract from shared special_bonus_* definition in npc_abilities.txt
                t_def = all_abilities_vdf.get(ab_name)
                if isinstance(t_def, dict):
                    _, t_flat, _, _, _ = extract_ability_values(t_def)
                    for tk2, tv2 in t_flat.items():
                        t_vmap.setdefault(tk2, tv2)
                        t_vmap.setdefault(f"bonus_{tk2}", tv2)
                for lc in ("zh", "en", "ru"):
                    raw_tn = locs[lc].get(f"dota_tooltip_ability_{ab_name.lower()}") or locs["en"].get(f"dota_tooltip_ability_{ab_name.lower()}") or ab_name
                    tn = clean_html_desc(raw_tn, t_vmap)
                    loc_pack[lc]["ta"][ab_name] = tn
                continue
            if ab_name not in seen_abs:
                seen_abs.add(ab_name)
                candidate_abs.append(ab_name)
        # Also include Scepter/Shard-granted abilities defined in AbilityDefinitions
        if isinstance(ab_defs, dict):
            for extra_k, extra_v in ab_defs.items():
                if extra_k in seen_abs or not isinstance(extra_v, dict):
                    continue
                if str(extra_v.get("IsGrantedByScepter", "0")) == "1" or str(extra_v.get("IsGrantedByShard", "0")) == "1":
                    if locs["en"].get(f"dota_tooltip_ability_{extra_k.lower()}"):
                        seen_abs.add(extra_k)
                        candidate_abs.append(extra_k)

        for ab_name in candidate_abs:
            ab_vdf = all_abilities_vdf.get(ab_name)
            if not ab_vdf:
                continue
            # Skip purely hidden sub-abilities unless innate/shard/scepter
            beh_str = str(ab_vdf.get("AbilityBehavior") or "")
            is_innate = str(ab_vdf.get("Innate", "0")) == "1" or "DOTA_ABILITY_BEHAVIOR_INNATE_UI" in beh_str
            is_scep_grant = str(ab_vdf.get("IsGrantedByScepter", "0")) == "1"
            is_shard_grant = str(ab_vdf.get("IsGrantedByShard", "0")) == "1"
            if "DOTA_ABILITY_BEHAVIOR_HIDDEN" in beh_str and not (is_innate or is_scep_grant or is_shard_grant):
                continue

            ab_low = ab_name.lower()
            vals, flat_map, scep_map, shard_map, meta_mods = extract_ability_values(ab_vdf)
            for _top_k in ("AbilityDuration", "AbilityChannelTime", "AbilityCastRange", "AbilityCastPoint", "AbilityCooldown", "AbilityManaCost", "AbilityCharges", "AbilityChargeRestoreTime", "AbilityDamage"):
                _tv = norm_val_entry(ab_vdf.get(_top_k))
                if _tv and _top_k.lower() not in flat_map:
                    flat_map[_top_k.lower()] = _tv
            full_scep_map = {**flat_map, **scep_map}
            full_shard_map = {**flat_map, **shard_map}

            # Skip internal/sub-abilities with no description at all (e.g. *_end toggles)
            desc_en_check = clean_html_desc(locs["en"].get(f"dota_tooltip_ability_{ab_low}_description", ""), flat_map)
            if not desc_en_check and not is_innate:
                continue

            # Extract Valve interaction notes (_Note0.._Note5) in EN for flag inference, and store per lang
            notes_by_lang = {}
            for lc in ("zh", "en", "ru"):
                ns = []
                for ni in range(6):
                    nt = locs[lc].get(f"dota_tooltip_ability_{ab_low}_note{ni}")
                    if nt:
                        ns.append(clean_html_desc(nt, flat_map))
                notes_by_lang[lc] = ns

            ab_vdf_hint = dict(ab_vdf)
            ab_vdf_hint["_ab_id"] = ab_name
            inter = infer_interactions(ab_vdf_hint, notes_by_lang["en"])
            has_scep = str(ab_vdf.get("HasScepterUpgrade", "0")) == "1" or is_scep_grant or bool(locs["en"].get(f"dota_tooltip_ability_{ab_low}_scepter_description"))
            has_shard = str(ab_vdf.get("HasShardUpgrade", "0")) == "1" or is_shard_grant or bool(locs["en"].get(f"dota_tooltip_ability_{ab_low}_shard_description"))
            is_ult = str(ab_vdf.get("AbilityType") or "") == "ABILITY_TYPE_ULTIMATE"

            cd = norm_val_entry(ab_vdf.get("AbilityCooldown"))
            mc = norm_val_entry(ab_vdf.get("AbilityManaCost"))
            cr = norm_val_entry(ab_vdf.get("AbilityCastRange"))
            cp = norm_val_entry(ab_vdf.get("AbilityCastPoint"))
            if not cd and "abilitycooldown" in flat_map: cd = flat_map["abilitycooldown"]
            if not mc and "abilitymanacost" in flat_map: mc = flat_map["abilitymanacost"]
            if not cr and "abilitycastrange" in flat_map: cr = flat_map["abilitycastrange"]
            if not cp and "abilitycastpoint" in flat_map: cp = flat_map["abilitycastpoint"]

            def clean_stat_str(s: str) -> str:
                if not s: return ""
                parts = [p for p in s.split() if p]
                if not parts: return ""
                if len(set(parts)) == 1:
                    s = parts[0]
                if s in ("0", "0.0", "0.00", "-1"):
                    return ""
                return s

            cd = clean_stat_str(cd)
            mc = clean_stat_str(mc)
            cr = clean_stat_str(cr)
            cp = clean_stat_str(cp)
            chg = clean_stat_str(norm_val_entry(ab_vdf.get("AbilityCharges")) or flat_map.get("abilitycharges", ""))
            chgt = clean_stat_str(norm_val_entry(ab_vdf.get("AbilityChargeRestoreTime")) or flat_map.get("abilitychargerestoretime", ""))
            tex_name = str(ab_vdf.get("AbilityTextureName") or ab_name).strip()

            # Enrich eng dict with AOE/SpellAmp/Charges/Stat-Mod metadata
            if meta_mods.get("aoe_inc"): inter["eng"]["aoe_inc"] = 1
            if meta_mods.get("amp_yes"): inter["eng"]["amp"] = 1
            elif meta_mods.get("amp_no"): inter["eng"]["amp"] = 0
            if chg: inter["eng"]["chg"] = chg
            if chgt: inter["eng"]["chgt"] = chgt
            if meta_mods.get("cd_mod"): inter["eng"]["cd_m"] = meta_mods["cd_mod"]
            if meta_mods.get("cr_mod"): inter["eng"]["cr_m"] = meta_mods["cr_mod"]

            # Filter AbilityValues to exclude duplicate top-level keys (keep up to 16 full values!)
            vals = [v for v in vals if v["k"].lower() not in ("abilitycooldown", "abilitymanacost", "abilitycastrange", "abilitycastpoint", "abilitycharges", "abilitychargerestoretime")]

            ab_en = locs["en"].get(f"dota_tooltip_ability_{ab_low}") or ab_name.replace("_", " ").title()
            ab_zh = locs["zh"].get(f"dota_tooltip_ability_{ab_low}") or ab_en
            ab_ru = locs["ru"].get(f"dota_tooltip_ability_{ab_low}") or ab_en

            ab_rec = {
                "id": ab_name,
                "hero": slug,
                "zh": ab_zh, "en": ab_en, "ru": ab_ru,
                "icon": f"{CDN_BASE}/abilities/{tex_name}.png",
                "tex": tex_name,
                "ult": is_ult,
                "innate": is_innate,
                "scep": has_scep,
                "shard": has_shard,
                "scep_new": is_scep_grant,
                "shard_new": is_shard_grant,
                "cd": cd, "mc": mc, "cr": cr, "cp": cp,
                **inter,
                "vals": vals[:16],
            }
            hero_abs.append(ab_name)
            abilities_out.append(ab_rec)

            for lc in ("zh", "en", "ru"):
                desc = clean_html_desc(locs[lc].get(f"dota_tooltip_ability_{ab_low}_description", ""), flat_map)
                scep_txt = clean_html_desc(locs[lc].get(f"dota_tooltip_ability_{ab_low}_scepter_description", ""), full_scep_map)
                shard_txt = clean_html_desc(locs[lc].get(f"dota_tooltip_ability_{ab_low}_shard_description", ""), full_shard_map)
                vlabels = {}
                for vr in vals[:16]:
                    vk = vr["k"]
                    lbl = locs[lc].get(f"dota_tooltip_ability_{ab_low}_{vk.lower()}")
                    if lbl:
                        vlabels[vk] = clean_html_desc(lbl).lstrip("%").rstrip(":").rstrip("：").strip()
                loc_pack[lc]["ab"][ab_name] = {
                    "d": desc,
                    **({"s": scep_txt} if scep_txt else {}),
                    **({"sh": shard_txt} if shard_txt else {}),
                    **({"n": notes_by_lang[lc]} if notes_by_lang[lc] else {}),
                    **({"vl": vlabels} if vlabels else {}),
                }

        od = od_by_slug.get(slug, {})
        heroes_out.append({
            "id": hid,
            "slug": slug,
            "zh": zh_name, "en": en_name, "ru": ru_name,
            "img": f"{CDN_BASE}/heroes/{slug}.png",
            "icon": f"{CDN_BASE}/heroes/icons/{slug}.png",
            "attr": attr_map.get(str(hval(hd, "AttributePrimary")), "uni"),
            "atk": "Ranged" if "RANGED" in str(hval(hd, "AttackCapabilities")) else "Melee",
            "roles": [r.strip() for r in str(hd.get("Role") or "").split(",") if r.strip()],
            "comp": int(hd.get("Complexity") or 1),
            "wr": od.get("wr", 50.0),
            "picks": od.get("picks", 0),
            "stats": {
                "str": float(hval(hd, "AttributeBaseStrength", 20)),
                "str_g": float(hval(hd, "AttributeStrengthGain", 2.0)),
                "agi": float(hval(hd, "AttributeBaseAgility", 20)),
                "agi_g": float(hval(hd, "AttributeAgilityGain", 2.0)),
                "int": float(hval(hd, "AttributeBaseIntelligence", 20)),
                "int_g": float(hval(hd, "AttributeIntelligenceGain", 2.0)),
                "ms": int(float(hval(hd, "MovementSpeed", 300))),
                "turn": float(hval(hd, "MovementTurnRate", 0.6)),
                "arm": float(hval(hd, "ArmorPhysical", 0)),
                "mr": int(float(hval(hd, "MagicalResistance", 25))),
                "bat": float(hval(hd, "AttackRate", 1.7)),
                "bas": int(float(hval(hd, "BaseAttackSpeed", 100))),
                "ap": float(hval(hd, "AttackAnimationPoint", 0.3)),
                "rng": int(float(hval(hd, "AttackRange", 150))),
                "proj": int(float(hval(hd, "ProjectileSpeed", 0))),
                "amin": int(float(hval(hd, "AttackDamageMin", 25))),
                "amax": int(float(hval(hd, "AttackDamageMax", 35))),
                "day": int(float(hval(hd, "VisionDaytimeRange", 1800))),
                "night": int(float(hval(hd, "VisionNighttimeRange", 800))),
                "hpr": float(hval(hd, "StatusHealthRegen", 0.25)),
                "mpr": float(hval(hd, "StatusManaRegen", 0.0)),
                "smana": int(float(hval(hd, "StatusMana", 75))),
                "hull": 8 if "SMALL" in str(hval(hd, "BoundsHullName", "DOTA_HULL_SIZE_HERO")) else 24,
                "acq": int(float(hval(hd, "AttackAcquisitionRange", 600))),
                "legs": int(float(hval(hd, "Legs", 2))),
            },
            "facets": facets,
            "abilities": hero_abs,
            "talents": talents[:8],
        })

    # Parse Items (scripts/npc/items.txt + neutral_items.txt)
    items_vdf = parse_vdf(raw_files.get("scripts/npc/items.txt", "")).get("DOTAAbilities", {})
    neutral_vdf = parse_vdf(raw_files.get("scripts/npc/neutral_items.txt", "")).get("neutral_items", {})
    neutral_tier_map = {}
    if isinstance(neutral_vdf, dict):
        for tk, tv in neutral_vdf.items():
            if isinstance(tv, dict) and isinstance(tv.get("items"), dict):
                for ik in tv["items"].keys():
                    neutral_tier_map[ik] = int(tk) if str(tk).isdigit() else 0

    recipe_map = {}
    for ik, iv in items_vdf.items():
        if isinstance(iv, dict) and ik.startswith("item_recipe_") and iv.get("ItemResult"):
            reqs = iv.get("ItemRequirements")
            comps = []
            if isinstance(reqs, dict):
                first_req = next(iter(reqs.values()), "")
                comps = [c.strip() for c in str(first_req).split(";") if c.strip()]
            recipe_map[iv["ItemResult"]] = {"cost": int(iv.get("ItemCost") or 0), "comps": comps}

    items_out = []
    for ik, iv in items_vdf.items():
        if not isinstance(iv, dict) or not ik.startswith("item_") or ik.startswith("item_recipe_"):
            continue
        if str(iv.get("ItemIsNeutralActiveDrop", "0")) == "0" and str(iv.get("ItemPurchasable", "1")) == "0" and ik not in neutral_tier_map:
            continue
        if any(x in ik for x in ("halloween", "river_painter", "event", "greevil", "winter_", "mutation_", "pocket_roshan")):
            continue
        short_k = ik.replace("item_", "")
        ilow = ik.lower()
        en_n = locs["en"].get(f"dota_tooltip_ability_{ilow}")
        if not en_n:
            continue
        zh_n = locs["zh"].get(f"dota_tooltip_ability_{ilow}") or en_n
        ru_n = locs["ru"].get(f"dota_tooltip_ability_{ilow}") or en_n
        cost = int(iv.get("ItemCost") or 0)
        ntier = neutral_tier_map.get(ik, 0)
        if cost == 0 and ntier == 0 and ik not in ("item_ward_observer", "item_ward_dispenser", "item_aegis", "item_cheese", "item_refresher_shard"):
            continue

        vals, flat_map, _, _, _ = extract_ability_values(iv)
        inter = infer_interactions(iv, [])
        cd = norm_val_entry(iv.get("AbilityCooldown"))
        mc = norm_val_entry(iv.get("AbilityManaCost"))
        cr = norm_val_entry(iv.get("AbilityCastRange"))
        qual = str(iv.get("ItemQuality") or "")
        rec = recipe_map.get(ik)

        items_out.append({
            "id": ik,
            "k": short_k,
            "zh": zh_n, "en": en_n, "ru": ru_n,
            "icon": f"{CDN_BASE}/items/{short_k}.png",
            "cost": cost,
            "ntier": ntier,
            "qual": qual,
            "cd": cd, "mc": mc, "cr": cr,
            "dispel": inter["dispel"],
            "bkb": inter["bkb"],
            "beh": inter["beh"],
            "comps": rec["comps"] if rec else [],
            "rcost": rec["cost"] if rec else 0,
            "vals": vals[:8],
        })
        for lc in ("zh", "en", "ru"):
            desc = clean_html_desc(locs[lc].get(f"dota_tooltip_ability_{ilow}_description", ""), flat_map)
            lore = clean_html_desc(locs[lc].get(f"dota_tooltip_ability_{ilow}_lore", ""))
            loc_pack[lc]["it"][ik] = {"d": desc, **({"l": lore} if lore else {})}

    heroes_out.sort(key=lambda h: h["en"])
    items_out.sort(key=lambda it: (it["ntier"], -it["cost"], it["en"]))

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    core = {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "counts": {
            "heroes": len(heroes_out),
            "abilities": len(abilities_out),
            "items": len(items_out),
        },
        "heroes": heroes_out,
        "abilities": abilities_out,
        "items": items_out,
    }
    (OUT_DIR / "codex_core.json").write_text(json.dumps(core, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    for lc in ("zh", "en", "ru"):
        (OUT_DIR / f"loc_{lc}.json").write_text(json.dumps(loc_pack[lc], ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    print(f"DONE! Heroes={len(heroes_out)}, Abilities={len(abilities_out)}, Items={len(items_out)}")
    for fn in ("codex_core.json", "loc_zh.json", "loc_en.json", "loc_ru.json"):
        sz = (OUT_DIR / fn).stat().st_size
        print(f"  {fn}: {sz / 1024:.1f} KB")


if __name__ == "__main__":
    main()
