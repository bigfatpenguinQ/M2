#!/usr/bin/env python3
"""
Static SEO Page, Sitemap, and llms.txt Generator for dota2midway.site.

Generates 50 real, crawlable, clean-URL HTML landing pages on GitHub Pages
(11 core hubs + 8 flagship tools + 31 hero guides) using index.html as the
live SPA shell with <base href="/">, unique metadata, JSON-LD structured data,
hreflang alternates, and pre-rendered semantic HTML content.

Zero redirect penalty: Googlebot, Bingbot, YandexBot, and real visitors all
receive HTTP 200 directly on the clean canonical URL while the SPA hydrates
the exact interactive view in place.
"""

import html
import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://dota2midway.site"
OG_IMAGE = f"{BASE_URL}/art/brand/og_cover.jpg"
TODAY = datetime.now(timezone.utc).strftime("%Y-%m-%d")

# Static hub & tool page specs
STATIC_PAGES = [
    {
        "path": "/tools/",
        "view": "tools",
        "priority": "0.95",
        "title": "10 Midway of Madness Calculators & Simulators (近战格挡/商店刷新/拉比克/24箱开箱) — dota2midway",
        "desc": "All 10 free Dota 2 Midway of Madness interactive tools: Melee Block Calc (Diff 1–999), Backstage Shop Reroll Simulator, Rubick Exchange Calculator, 0.2s Stage 10 24-Box Auto-Tracker, 3-in-1 Achievement Screenshot Scanner, Armor/CDR/EHP/Kill Calc & 31-Hero Roulette.",
        "keywords": "Midway of Madness tools,Midway of Madness calculator,迷乱奇境小工具,近战格挡计算器,商店刷新模拟器,拉比克兑换,第10关开箱,калькулятор Ярмарка безумия Dota 2",
        "h1": "Dota 2 Midway of Madness — 10 Interactive Tools & Calculators",
        "summary": "Engine-verified interactive calculators and simulators extracted directly from Valve's libserver.dylib and Dark Carnival VPK vdata.",
        "bullets": [
            ("Melee Damage Block Calculator (/tools/block/)", "Diff 1–999 zero-damage tank thresholds, Eldritch +14/+4 scaling, all 9 Bosses, unblockable magic mobs, and hits-to-die."),
            ("Backstage Shop Reroll Simulator (/tools/shop/)", "Exact 12× upgrade weights, Active Item Augment odds (10% on standalone 2× scroll), 12 real shop rounds, and LTO pool."),
            ("Rubick Exchange Calculator (/tools/rubick/)", "All 31 heroes' exact Antique and Holy Gem exchange probabilities."),
            ("Stage 10 24-Box Auto-Tracker (/tools/shuffle/)", "Zero-install local browser CV tracker solving all 7 shuffle waves in 0.2 seconds."),
            ("3-in-1 Achievement Screenshot Scanner (/tools/souvenirs/)", "Instant missing checklist for all 184 Souvenirs, 22 Antiques, and 31 Heroes."),
            ("Armor / CDR / EHP / Boss Kill Calculator (/tools/armor/)", "Exact physical damage amp curves, CDR stacking, and Diff-N Boss kill lines."),
        ],
        "links": [
            ("/tools/block/", "Melee Damage Block Calculator"),
            ("/tools/shop/", "Backstage Shop Reroll Simulator"),
            ("/tools/rubick/", "Rubick Exchange Calculator"),
            ("/tools/shuffle/", "Stage 10 24-Box Auto-Tracker"),
            ("/tools/souvenirs/", "3-in-1 Souvenir Screenshot Scanner"),
            ("/tools/armor/", "Armor / CDR / EHP / Boss Kill Calculator"),
            ("/tools/wheel/", "31-Hero Squad Roulette Wheel"),
        ],
    },
    {
        "path": "/tools/block/",
        "view": "tools",
        "priority": "0.95",
        "title": "Melee Damage Block Calculator (Diff 1–999) · 近战格挡计算器 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Calculate exact 100% guaranteed innate melee damage block 10 + (Lv-1)*(Diff+1) for Diff 1–999 in Dota 2 Midway of Madness. Includes Eldritch +14/+4 scaling, all 9 Bosses, Deadly +25% affix, unblockable magic mobs, and hits-to-die HP calculator.",
        "keywords": "Midway of Madness melee block calculator,Dota 2 Midway block formula,近战格挡计算器,迷乱奇境格挡公式,邪异怪攻击力,калькулятор блока урона Dota 2",
        "h1": "Dota 2 Midway of Madness — Melee Damage Block Calculator (Diff 1–999)",
        "summary": "Verified from Valve's libserver.dylib: melee heroes gain 100% guaranteed pre-armor physical damage block equal to 10 + (Hero Level - 1) × (Difficulty + 1). Takes MAX with Vanguard/Crimson Guard rather than stacking.",
        "bullets": [
            ("Formula", "Innate Melee Block = 10 + (Hero Level - 1) × (Difficulty + 1), evaluated before armor."),
            ("Eldritch Scaling", "Eldritch trash creeps gain +14 levels (+4 + 10) while Eldritch heavies/casters gain +4 levels of full DamageGain."),
            ("Unblockable Mobs", "Crowdworker magic bolts and magic-type attacks bypass physical damage block; tune Hero Magic Resist & Max HP to see exact hits to die."),
            ("All 9 Bosses & Custom Diff", "Supports Diff 1 to 999 direct input, Deadly (+25% outgoing damage) toggle, and armor/DR sliders."),
        ],
        "links": [
            ("/tools/armor/", "Armor Reduction & EHP Calculator"),
            ("/boss/", "All 9 Bosses & 36 Creeps Mechanics"),
            ("/tools/shop/", "Backstage Shop Reroll Simulator"),
            ("/leaderboard/", "Global Diff 1–109+ Leaderboard"),
        ],
    },
    {
        "path": "/tools/shop/",
        "view": "tools",
        "priority": "0.95",
        "title": "Backstage Shop Reroll Simulator · 商店刷新模拟器 — Dota 2 Midway of Madness | dota2midway",
        "desc": "1:1 engine-accurate Dota 2 Midway of Madness Backstage Shop simulator. Test 12× upgrade weights, 12 real shop rounds, Active Item Augment odds (10% on standalone 2× scroll, 0% on component augments), Boots/Blink exclusion, and LTO slots.",
        "keywords": "Midway of Madness shop simulator,Active Item Augment odds,商店刷新模拟器,迷乱奇境主动物品强化概率,死灵书主动宝石,симулятор магазина Dota 2",
        "h1": "Dota 2 Midway of Madness — Backstage Shop Reroll Simulator",
        "summary": "Rebuilt 1:1 from Valve's master__dark_carnival_game_mode.vdata and libserver.dylib to simulate exact shop columns, reroll budgets, and Active Item Bonus augment probabilities.",
        "bullets": [
            ("Exact Augment Rules", "m_flNonAbilityAffixChanceForComponents = 0 (pre-socketed component augments never roll universal item affixes); ONLY the 1 standalone Augment Scroll (2.0× cost) rolls the 10% universal item affix pool."),
            ("Upgrade Weights", "12× weight for craftable upgrades (9.25× for antiques), 0.02× penalty for low-cost items <= 20% gold, and hard exclusion for items already rolled this round."),
            ("12 Real Shop Rounds", "Covers Act 1 (1-1 to SS1), Act 2 (2-1 to SS2), and Act 3 (3-1 to 3-4) with exact stage gold caps and LTO hero overrides."),
        ],
        "links": [
            ("/tools/rubick/", "Rubick Exchange Calculator"),
            ("/heroes/arc_warden/", "Arc Warden Build & 80-Pt Cogwheel Guide"),
            ("/upgrades/", "80-Point Cogwheel Tree Planner"),
            ("/tools/", "All 10 Midway of Madness Tools"),
        ],
    },
    {
        "path": "/tools/rubick/",
        "view": "tools",
        "priority": "0.95",
        "title": "Rubick Exchange Calculator · 拉比克兑换计算器 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Calculate exact Rubick item exchange drop rates for all 31 heroes in Dota 2 Midway of Madness. See which shop items convert into rare Antiques, tier upgrades, and Holy Gems with exact probabilities.",
        "keywords": "Midway of Madness Rubick exchange,Rubick antique calculator,拉比克兑换计算器,迷乱奇境拉比克古董概率,обмен Рубика Dota 2",
        "h1": "Dota 2 Midway of Madness — Rubick Exchange Calculator",
        "summary": "Select any of the 31 heroes and any input item to compute exact Rubick exchange pools, Antique hit odds, and Holy Gem conversion value.",
        "bullets": [
            ("All 31 Heroes Supported", "Dynamically computes each hero's exact purchasable item pool and valid exchange targets."),
            ("Antique & Tier Targeting", "Highlights optimal sacrifice items for hunting rare Antiques and achievement completion."),
        ],
        "links": [
            ("/tools/shop/", "Backstage Shop Reroll Simulator"),
            ("/catalog/", "22 Antiques & 184 Souvenirs Encyclopedia"),
            ("/tools/souvenirs/", "3-in-1 Achievement Screenshot Scanner"),
        ],
    },
    {
        "path": "/tools/shuffle/",
        "view": "tools",
        "priority": "0.95",
        "title": "Stage 10 24-Box Auto-Tracker (0.2s Solver) · 第10关开箱追踪器 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Zero-install browser window-capture tracker for Stage 10's 4×6 24-box shuffle minigame in Dota 2 Midway of Madness. Locks all 7 shuffle waves in 0.2s and generates a 4-player 500g gold bag callout.",
        "keywords": "Midway of Madness box tracker,Stage 10 shuffle solver,迷乱奇境第10关开箱追踪器,24箱子自动识别,трекер сундуков Dota 2",
        "h1": "Stage 10 24-Box Auto-Tracker — 0.2s Browser CV Solver",
        "summary": "100% local in-browser computer vision solver for Stage 10's 4×6 (24-box) cup shuffle bonus round. Never leaves your browser and requires zero software installation.",
        "bullets": [
            ("0.2s Auto-Solve", "Tracks all 7 shuffle waves automatically via browser screen/window capture and separates 500g bags, 150g bags, and scrolls."),
            ("4-Player Callout Grid", "Generates an instant 4×6 coordinate callout for your co-op squad."),
        ],
        "links": [
            ("/tools/", "All 10 Midway of Madness Tools"),
            ("/tools/souvenirs/", "3-in-1 Achievement Screenshot Scanner"),
            ("/leaderboard/", "Global Diff 1–109+ Leaderboard"),
        ],
    },
    {
        "path": "/tools/souvenirs/",
        "view": "tools",
        "priority": "0.90",
        "title": "3-in-1 Achievement Screenshot Scanner (184 Souvenirs / 22 Antiques / 31 Heroes) · 成就截图识别 — dota2midway",
        "desc": "Paste one Dota 2 Midway of Madness achievement screenshot to instantly detect missing items across all 184 Souvenirs, 22 Antiques, and 31 Heroes Diff 5 clears — with best hero routing to finish 100% achievements.",
        "keywords": "Midway of Madness souvenir tracker,achievement screenshot scanner,迷乱奇境纪念品截图识别,184纪念品查漏补缺,сканер сувениров Dota 2",
        "h1": "3-in-1 Achievement Screenshot Scanner (184 Souvenirs · 22 Antiques · 31 Heroes)",
        "summary": "Paste your in-game achievement grid screenshot (`Ctrl+V` / `Cmd+V`) to automatically identify every unlocked and missing Souvenir, Antique, and Hero clear.",
        "bullets": [
            ("184 Souvenirs", "Separates hero-exclusive vs universal souvenirs and tells you which heroes have the highest missing count."),
            ("22 Antiques & 31 Heroes", "Full checklist sync with local browser save and manual toggle override."),
        ],
        "links": [
            ("/catalog/", "184 Souvenirs & 22 Antiques Full Encyclopedia"),
            ("/tools/rubick/", "Rubick Exchange Calculator"),
            ("/heroes/", "All 31 Heroes Guide"),
        ],
    },
    {
        "path": "/tools/armor/",
        "view": "tools",
        "priority": "0.90",
        "title": "Armor Reduction, CDR, EHP & Diff-N Boss Kill Calculator · 减甲增伤/斩杀计算器 — dota2midway",
        "desc": "Interactive Dota 2 Midway of Madness combat math suite: negative armor damage amplification curve, multiplicative CDR stacking, Effective HP (EHP), attack speed breakpoints, and Diff-N Boss kill thresholds.",
        "keywords": "Dota 2 armor reduction calculator,Midway of Madness CDR EHP calculator,减甲增伤图表,迷乱奇境斩杀线计算器,калькулятор брони Dota 2",
        "h1": "Armor Reduction, CDR, EHP & Diff-N Boss Kill Calculator",
        "summary": "Visualize exact Dota 2 negative armor physical damage multipliers, multiplicative cooldown reduction caps, Effective HP, and high-difficulty Boss HP kill lines.",
        "bullets": [
            ("Negative Armor Curve", "Exact formula 1 - (0.06 × Armor) / (1 + 0.06 × |Armor|) with interactive item presets (Desolator, Assault Cuirass, Solar Crest)."),
            ("CDR, EHP & Diff-N Bosses", "Compare effective HP and exact damage needed across Diff 1–109+ bosses."),
        ],
        "links": [
            ("/tools/block/", "Melee Damage Block Calculator"),
            ("/boss/", "All 9 Bosses & 36 Creeps Mechanics"),
            ("/builder/", "6-Slot Gear & Gem Socket Builder"),
        ],
    },
    {
        "path": "/tools/wheel/",
        "view": "tools",
        "priority": "0.85",
        "title": "31-Hero Squad Roulette Wheel · 31英雄命运转盘 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Spin a random 4-player co-op squad from all 31 Dota 2 Midway of Madness heroes with hero exclusion filters and automatic team synergy checks.",
        "keywords": "Midway of Madness hero wheel,Dota 2 random squad roulette,迷乱奇境英雄转盘,4人随机车队",
        "h1": "31-Hero Squad Roulette Wheel & Synergy Check",
        "summary": "Exclude heroes you don't want to play, spin a random 4-player squad, and jump straight into the 4-Player Comp & Shop Pool Synergy Analyzer.",
        "links": [
            ("/comp/", "4-Player Squad Comp & Shop Pool Synergy"),
            ("/heroes/", "All 31 Heroes Guide"),
        ],
    },
    {
        "path": "/meta/",
        "view": "meta",
        "priority": "0.95",
        "title": "Live Meta & Diff 1–109+ Hero Winrate Tier List · 迷乱奇境实时大数据胜率榜 — dota2midway",
        "desc": "Real-time Dota 2 Midway of Madness meta tier list backed by 140,000+ verified .dem replays: per-difficulty hero winrates, pick rates, top 4-player squad comps, and winning item builds across Diff 1–109+.",
        "keywords": "Midway of Madness tier list,Midway of Madness meta,迷乱奇境英雄强度排行,迷乱奇境胜率大数据,мета Ярмарка безумия Dota 2",
        "h1": "Dota 2 Midway of Madness — Live Meta & Hero Winrate Tier List",
        "summary": "Filter real .dem-verified hero winrates, pick rates, and top 4-player co-op team compositions across low, mid, and Diff 40–109+ high-difficulty clears.",
        "links": [
            ("/heroes/", "All 31 Heroes Build Guides"),
            ("/leaderboard/", "Global Diff 1–109+ Leaderboard"),
            ("/comp/", "4-Player Comp Analyzer"),
        ],
    },
    {
        "path": "/heroes/",
        "view": "heroes",
        "priority": "0.95",
        "title": "All 31 Heroes Build Guides, 80-Pt Cogwheel & Souvenirs · 全31英雄攻略 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Complete Dota 2 Midway of Madness guides for all 31 playable heroes: 80-point Cogwheel upgrade paths by difficulty, core builds, exclusive souvenirs, reworked abilities, and .dem-verified high-diff loadouts.",
        "keywords": "Midway of Madness hero builds,Midway of Madness cogwheel guide,迷乱奇境英雄攻略,80点齿轮加点推荐,гайды на героев Ярмарка безумия",
        "h1": "Dota 2 Midway of Madness — All 31 Playable Heroes Build Guides",
        "summary": "Browse all 31 playable Midway of Madness heroes with difficulty-tailored 80-point Cogwheel builds, exclusive souvenirs, reworked abilities, and live .dem clear loadouts.",
        "links": [],  # populated dynamically with all 31 heroes
    },
    {
        "path": "/leaderboard/",
        "view": "leaderboard",
        "priority": "0.95",
        "title": "Global Diff 1–109+ & Secret Boss Aghanim Leaderboard · 全球难度排行榜 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Official .dem replay-verified global leaderboard for Dota 2 Midway of Madness (Diff 1–109+), including the dedicated Secret Boss Aghanim clear rankings, fastest clear times, 4-player DPS/healing breakdowns, and instant Match ID import.",
        "keywords": "Midway of Madness leaderboard,Midway of Madness Diff 100 clear,Secret Boss Aghanim leaderboard,迷乱奇境全球排行榜,阿哈利姆隐藏关榜,таблица лидеров Ярмарка безумия",
        "h1": "Global Diff 1–109+ & Secret Boss Aghanim Leaderboard",
        "summary": "Every run on the leaderboard is verified directly from official Valve .dem replay files, showing full 4-player gear, socketed gems, DPS, healing, and clear time.",
        "links": [
            ("/pro/", "580+ Liquipedia Pros & Streamers Leaderboard"),
            ("/meta/", "Live Meta & Hero Tier List"),
            ("/boss/", "All 9 Bosses & Secret Boss Aghanim Guide"),
        ],
    },
    {
        "path": "/pro/",
        "view": "pro",
        "priority": "0.90",
        "title": "580+ Liquipedia Pros & Streamers Leaderboard · 职业选手与主播榜 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Track 580+ Liquipedia Dota 2 pro players and streamers playing Midway of Madness: highest verified difficulty clears, favorite heroes, and exact socketed builds.",
        "keywords": "Dota 2 pros Midway of Madness,Midway of Madness pro builds,迷乱奇境职业选手榜,职业哥出装",
        "h1": "580+ Liquipedia Pros & Streamers Leaderboard",
        "summary": "Live tracking of verified Dota 2 pro players and top streamers conquering Midway of Madness with clickable replay build reports.",
        "links": [
            ("/leaderboard/", "Global Diff 1–109+ Leaderboard"),
            ("/meta/", "Live Meta & Tier List"),
        ],
    },
    {
        "path": "/builder/",
        "view": "builder",
        "priority": "0.90",
        "title": "6-Slot Gear & Gem Socket Builder · 装备与宝石构筑台 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Theorycraft 6-slot builds for all 31 Dota 2 Midway of Madness heroes with per-socket Gem quality tuning (Common to Eldritch +50%), Cogwheel Tree sync, live Boss TTK dummy, and 1200×630 shareable build cards.",
        "keywords": "Midway of Madness build planner,Dota 2 Midway gem builder,迷乱奇境构筑台,宝石孔位模拟器",
        "h1": "6-Slot Gear & Gem Socket Build Planner",
        "summary": "Build and share complete 6-slot loadouts with exact Gem socket scaling, Eldritch Curse multipliers, and Diff 1–100 Boss TTK simulation.",
        "links": [
            ("/comp/", "4-Player Squad Comp & Shop Pool Synergy"),
            ("/upgrades/", "80-Point Cogwheel Tree Planner"),
            ("/heroes/", "All 31 Heroes Guide"),
        ],
    },
    {
        "path": "/comp/",
        "view": "comp",
        "priority": "0.85",
        "title": "4-Player Squad Comp & Shop Pool Synergy Analyzer · 4人配阵器 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Analyze 4-player co-op team compositions in Dota 2 Midway of Madness: shared Backstage Shop direct buys, component overlaps, discounted upgrades, and squad synergy.",
        "keywords": "Midway of Madness team comp,4 player shop pool synergy,迷乱奇境4人配阵,阵容商店池联动",
        "h1": "4-Player Squad Comp & Shop Pool Synergy Analyzer",
        "summary": "Pick any 4 heroes to inspect combined Backstage Shop pools, upgrade discounts, role balance, and meta squad winrates.",
        "links": [
            ("/builder/", "6-Slot Gear & Gem Builder"),
            ("/tools/wheel/", "31-Hero Squad Roulette Wheel"),
            ("/meta/", "Live Meta Tier List"),
        ],
    },
    {
        "path": "/boss/",
        "view": "boss",
        "priority": "0.90",
        "title": "All 9 Bosses & 36 Creeps Mechanics + Difficulty Scaling · Boss与小怪图鉴 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Complete VPK-extracted bestiary for Dota 2 Midway of Madness: all 9 Bosses (including Secret Boss Aghanim), 36 creeps, phase abilities, Eldritch affixes, and exact HP/damage scaling formulas.",
        "keywords": "Midway of Madness bosses,Secret Boss Aghanim guide,Midway of Madness creeps,迷乱奇境Boss机制图鉴,邪异词缀",
        "h1": "All 9 Bosses & 36 Creeps — Mechanics & Difficulty Scaling",
        "summary": "Exact phase mechanics, HP/attack scaling curves, and Eldritch modifier breakdowns for every Boss and creep wave in Dark Carnival Act 2.",
        "links": [
            ("/tools/block/", "Melee Damage Block Calculator"),
            ("/tools/armor/", "Armor Reduction & Boss Kill Calculator"),
            ("/leaderboard/", "Global & Secret Boss Aghanim Leaderboard"),
        ],
    },
    {
        "path": "/upgrades/",
        "view": "upgrades",
        "priority": "0.90",
        "title": "80-Point Cogwheel Upgrade Tree Planner (64 Nodes) · 齿轮树星盘模拟器 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Plan and share 80-point Cogwheel Upgrade Tree builds across all 8 branches (Power, Resources, Attack, Spells, Survival, Shop, Discounts, Fortune) in Dota 2 Midway of Madness.",
        "keywords": "Midway of Madness cogwheel tree,80 point upgrade planner,迷乱奇境齿轮树加点模拟器,64节点星盘",
        "h1": "80-Point Cogwheel Upgrade Tree Planner (64 Nodes)",
        "summary": "Interactive 8-branch, 64-node Cogwheel upgrade simulator with exact 80-point cap math and per-hero build recommendations.",
        "links": [
            ("/heroes/", "All 31 Heroes 80-Pt Cogwheel Guides"),
            ("/tools/shop/", "Backstage Shop Reroll Simulator"),
        ],
    },
    {
        "path": "/catalog/",
        "view": "catalog",
        "priority": "0.90",
        "title": "184 Souvenirs, 22 Antiques & 84 Gems Full Encyclopedia · 全图鉴百科 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Searchable 5-language encyclopedia of all 184 Souvenirs, 22 Antiques, 84 Gem Affixes, Event NPCs, and Achievements in Dota 2 Midway of Madness extracted from Valve VPK data.",
        "keywords": "Midway of Madness souvenirs list,Midway of Madness antiques,Midway of Madness gems,迷乱奇境全图鉴,纪念品古董宝石百科",
        "h1": "184 Souvenirs, 22 Antiques & 84 Gems Full Encyclopedia",
        "summary": "Complete searchable reference for every Souvenir, Antique, Gem affix, and Event NPC in Dark Carnival Act 2.",
        "links": [
            ("/tools/souvenirs/", "3-in-1 Achievement Screenshot Scanner"),
            ("/tools/rubick/", "Rubick Exchange Calculator"),
            ("/heroes/", "All 31 Heroes Guide"),
        ],
    },
    {
        "path": "/lfg/",
        "view": "lfg",
        "priority": "0.85",
        "title": "Co-op LFG Hall · 开黑名片大厅 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Find Dota 2 Midway of Madness co-op teammates by difficulty range, region, and hero pool — auto-synced with verified .dem max clear difficulty.",
        "keywords": "Midway of Madness LFG,find teammates Dota 2 Midway,迷乱奇境开黑组队,冲层找队友",
        "h1": "Midway of Madness Co-op LFG Hall",
        "summary": "Post a permanent player card auto-synced to your live verified difficulty clear and match with teammates pushing the same tier.",
        "links": [
            ("/leaderboard/", "Global Diff 1–109+ Leaderboard"),
            ("/comp/", "4-Player Squad Comp Analyzer"),
        ],
    },
    {
        "path": "/updates/",
        "view": "updates",
        "priority": "0.85",
        "title": "Live Valve Hotfix & Patch Diff Monitor · 实时热修更新监控 — Dota 2 Midway of Madness | dota2midway",
        "desc": "Automated Valve VPK & client patch tracker for Dota 2 Midway of Madness: undocumented balance hotfixes, hero/item/souvenir numeric diffs, and Dark Carnival changelog history.",
        "keywords": "Midway of Madness patch notes,Valve hotfix tracker,迷乱奇境热修日志,底层数值更新",
        "h1": "Live Valve Hotfix & Patch Diff Monitor",
        "summary": "Every official and undocumented Midway of Madness balance change automatically diffed from Valve's client files.",
        "links": [
            ("/meta/", "Live Meta & Hero Tier List"),
            ("/tools/", "All 10 Midway of Madness Tools"),
        ],
    },
]


def load_template() -> str:
    return (ROOT / "index.html").read_text(encoding="utf-8")


def build_json_ld(page_url: str, title: str, desc: str, h1: str, is_hero: bool = False, is_tool: bool = False, image: str = OG_IMAGE) -> str:
    crumbs = [
        {"@type": "ListItem", "position": 1, "name": "dota2midway", "item": f"{BASE_URL}/"}
    ]
    parts = [p for p in page_url.replace(BASE_URL, "").strip("/").split("/") if p]
    if len(parts) >= 1:
        crumbs.append({"@type": "ListItem", "position": 2, "name": parts[0].title(), "item": f"{BASE_URL}/{parts[0]}/"})
    if len(parts) >= 2:
        crumbs.append({"@type": "ListItem", "position": 3, "name": h1, "item": page_url})

    main_type = "WebApplication" if is_tool else ("Article" if is_hero else "WebPage")
    main_obj = {
        "@type": main_type,
        "name": title,
        "headline": h1,
        "url": page_url,
        "description": desc,
        "image": image,
        "inLanguage": ["zh-CN", "en", "ru", "es", "th"],
    }
    if is_tool:
        main_obj["applicationCategory"] = "GameApplication"
        main_obj["operatingSystem"] = "Web"
        main_obj["offers"] = {"@type": "Offer", "price": "0", "priceCurrency": "USD"}
    elif is_hero:
        main_obj["dateModified"] = TODAY
        main_obj["author"] = {"@type": "Organization", "name": "dota2midway · bigfatpenguinQ"}
        main_obj["publisher"] = {"@type": "Organization", "name": "dota2midway"}

    graph = {
        "@context": "https://schema.org",
        "@graph": [
            main_obj,
            {"@type": "BreadcrumbList", "itemListElement": crumbs},
        ],
    }
    return json.dumps(graph, ensure_ascii=False, indent=2)


def render_prerender_block(spec: dict) -> str:
    bullets_html = "".join(
        f'<li><strong>{html.escape(k)}:</strong> {html.escape(v)}</li>'
        for k, v in spec.get("bullets", [])
    )
    links_html = "".join(
        f'<a href="{html.escape(href)}" class="btn-ghost btn-xs" style="margin:3px">{html.escape(label)}</a>'
        for href, label in spec.get("links", [])
    )
    return f"""<div class="boot-skeleton theater-frame seo-prerender-shell" style="text-align:left;max-width:960px;margin:0 auto">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
          <img src="{html.escape(spec.get('icon', 'art/brand/emblem_act2.webp'))}" alt="{html.escape(spec['h1'])}" width="52" height="52" style="border-radius:10px;object-fit:cover">
          <div>
            <h1 class="display-title boot-title" style="margin:0;font-size:22px">{html.escape(spec['h1'])}</h1>
            <p class="boot-sub" style="margin:4px 0 0">{html.escape(spec['summary'])}</p>
          </div>
        </div>
        {f'<ul style="margin:12px 0 14px 18px;line-height:1.65;color:#d6cde8;font-size:13.5px">{bullets_html}</ul>' if bullets_html else ''}
        {f'<nav aria-label="Related guides and tools" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px">{links_html}</nav>' if links_html else ''}
      </div>"""


def build_page_html(base_html: str, spec: dict) -> str:
    page_url = f"{BASE_URL}{spec['path']}"
    og_img = spec.get("og_image", OG_IMAGE)
    title_esc = html.escape(spec["title"])
    desc_esc = html.escape(spec["desc"])
    kw_esc = html.escape(spec["keywords"])
    ld_json = build_json_ld(
        page_url,
        spec["title"],
        spec["desc"],
        spec["h1"],
        is_hero=spec.get("is_hero", False),
        is_tool=spec.get("is_tool", False),
        image=og_img,
    )

    out = base_html
    # 1. Inject <base href="/"> right after <meta charset="UTF-8"> so all relative assets resolve from site root
    out = out.replace(
        '<meta charset="UTF-8">',
        '<meta charset="UTF-8">\n  <base href="/">',
        1,
    )
    # 2. Replace title, description, keywords, canonical, hreflang, OG, Twitter, and JSON-LD
    out = re.sub(r"<title>.*?</title>", f"<title>{title_esc}</title>", out, count=1, flags=re.S)
    out = re.sub(r'<meta name="description" content=".*?">', f'<meta name="description" content="{desc_esc}">', out, count=1, flags=re.S)
    out = re.sub(r'<meta name="keywords" content=".*?">', f'<meta name="keywords" content="{kw_esc}">', out, count=1, flags=re.S)
    out = re.sub(
        r'<link rel="canonical" href=".*?">.*?<meta name="theme-color"',
        f'''<link rel="canonical" href="{page_url}">
  <link rel="alternate" hreflang="zh-CN" href="{page_url}?lang=zh">
  <link rel="alternate" hreflang="en" href="{page_url}?lang=en">
  <link rel="alternate" hreflang="ru" href="{page_url}?lang=ru">
  <link rel="alternate" hreflang="es" href="{page_url}?lang=es">
  <link rel="alternate" hreflang="th" href="{page_url}?lang=th">
  <link rel="alternate" hreflang="x-default" href="{page_url}">
  <meta name="theme-color"''',
        out,
        count=1,
        flags=re.S,
    )
    out = re.sub(r'<meta property="og:title" content=".*?">', f'<meta property="og:title" content="{title_esc}">', out, count=1)
    out = re.sub(r'<meta property="og:description" content=".*?">', f'<meta property="og:description" content="{desc_esc}">', out, count=1)
    out = re.sub(r'<meta property="og:url" content=".*?">', f'<meta property="og:url" content="{page_url}">', out, count=1)
    out = re.sub(r'<meta property="og:image" content=".*?">', f'<meta property="og:image" content="{og_img}">', out, count=1)
    out = re.sub(r'<meta name="twitter:title" content=".*?">', f'<meta name="twitter:title" content="{title_esc}">', out, count=1)
    out = re.sub(r'<meta name="twitter:description" content=".*?">', f'<meta name="twitter:description" content="{desc_esc}">', out, count=1)
    out = re.sub(r'<meta name="twitter:image" content=".*?">', f'<meta name="twitter:image" content="{og_img}">', out, count=1)
    out = re.sub(
        r'<script type="application/ld\+json">.*?</script>',
        f'<script type="application/ld+json">\n{ld_json}\n  </script>',
        out,
        count=1,
        flags=re.S,
    )

    # 3. Put pre-rendered semantic HTML inside the target view section and mark that section active before JS boots
    target_view = spec["view"]
    prerender = render_prerender_block(spec)
    # Remove active class & boot skeleton from view-home
    out = re.sub(
        r'<section id="view-home" class="app-view active" data-view="home">.*?</section>',
        '<section id="view-home" class="app-view" data-view="home"></section>',
        out,
        count=1,
        flags=re.S,
    )
    # Activate and populate target view section
    out = out.replace(
        f'<section id="view-{target_view}" class="app-view" data-view="{target_view}"></section>',
        f'<section id="view-{target_view}" class="app-view active" data-view="{target_view}">\n      {prerender}\n    </section>',
        1,
    )
    return out


def build_hero_pages(catalog: dict) -> list[dict]:
    heroes = catalog.get("heroes", [])
    abilities_map = catalog.get("hero_abilities", {})
    guides_map = catalog.get("hero_guides", {})
    pages = []
    for h in heroes:
        slug = h["slug"]
        cn = h.get("cn", slug)
        en = h.get("en", slug)
        abs_list = abilities_map.get(slug, [])
        ab_names = ", ".join(f"{a.get('en', '')} ({a.get('cn', '')})" for a in abs_list[:5] if a.get("en"))
        guide = guides_map.get(slug, {}) if isinstance(guides_map, dict) else {}
        g_summary = ""
        if isinstance(guide, dict):
            g_summary = str(guide.get("overview") or guide.get("summary") or guide.get("role_note") or "").strip()

        bullets = [
            ("Hero Role & Pool", f"{en} ({cn}) — {h.get('exclusive_relics', 0)} exclusive souvenirs, {h.get('total_relics', 0)} total souvenirs, {h.get('antiques', 0)} antiques, {h.get('skill_affixes', 0)} skill affixes."),
        ]
        if ab_names:
            bullets.append(("Midway Reworked Abilities", ab_names))
        if g_summary:
            bullets.append(("High-Diff Playstyle Note", g_summary[:260]))
        bullets.append(("80-Point Cogwheel & Builds", f"Full difficulty-tiered 80-point Cogwheel upgrade paths, .dem-verified winning builds, and socketed gem priorities for {en} ({cn})."))

        pages.append({
            "path": f"/heroes/{slug}/",
            "view": "heroes",
            "priority": "0.85",
            "is_hero": True,
            "icon": h.get("icon", "art/brand/emblem_act2.webp"),
            "title": f"{en} ({cn}) Build Guide, 80-Pt Cogwheel & Souvenirs — Dota 2 Midway of Madness | dota2midway",
            "desc": f"Dota 2 Midway of Madness {en} ({cn}) guide: .dem-verified Diff 1–109+ builds, 80-point Cogwheel upgrade paths, {h.get('exclusive_relics', 0)} exclusive souvenirs, {h.get('antiques', 0)} antiques, and reworked Midway abilities.",
            "keywords": f"{en} Midway of Madness,{en} build Dark Carnival,{cn} 迷乱奇境攻略,{cn} 齿轮加点,{en} гайд Ярмарка безумия Dota 2",
            "h1": f"{en} ({cn}) — Midway of Madness Build Guide & 80-Pt Cogwheel",
            "summary": f"Engine-verified abilities, exclusive souvenirs, antique pool, 80-point Cogwheel builds, and .dem-verified winning loadouts for {en} ({cn}).",
            "bullets": bullets,
            "links": [
                ("/heroes/", "All 31 Heroes Index"),
                ("/builder/", f"Open {en} in 6-Slot Gem Builder"),
                ("/tools/shop/", "Backstage Shop Reroll Simulator"),
                ("/tools/rubick/", "Rubick Exchange Calculator"),
                ("/tools/block/", "Melee Damage Block Calculator"),
                ("/leaderboard/", "Global Diff 1–109+ Leaderboard"),
            ],
        })
    return pages


def write_sitemap(all_pages: list[dict]) -> None:
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        "  <url>",
        f"    <loc>{BASE_URL}/</loc>",
        f"    <lastmod>{TODAY}</lastmod>",
        "    <changefreq>daily</changefreq>",
        "    <priority>1.0</priority>",
        "  </url>",
    ]
    for p in all_pages:
        freq = "daily" if p["path"] in ("/meta/", "/leaderboard/", "/pro/", "/updates/", "/lfg/") else "weekly"
        lines.extend([
            "  <url>",
            f"    <loc>{BASE_URL}{p['path']}</loc>",
            f"    <lastmod>{TODAY}</lastmod>",
            f"    <changefreq>{freq}</changefreq>",
            f"    <priority>{p['priority']}</priority>",
            "  </url>",
        ])
    lines.append("</urlset>\n")
    (ROOT / "sitemap.xml").write_text("\n".join(lines), encoding="utf-8")


def write_llms_txt(hero_pages: list[dict]) -> None:
    lines = [
        "# dota2midway.site — Dota 2 Midway of Madness (Dark Carnival) Hub",
        "",
        "> Free 5-language (ZH / EN / RU / ES / TH) data hub, .dem replay leaderboard, and interactive calculator suite for Dota 2's Midway of Madness (Dark Carnival Act 2) mode. Built from Valve VPK/vdata & libserver.dylib mechanics + 140,000+ verified .dem replays.",
        "",
        "## Interactive Calculators & Simulators",
        f"- [All 10 Tools Hub]({BASE_URL}/tools/)",
        f"- [Melee Damage Block Calculator (Diff 1–999)]({BASE_URL}/tools/block/): Exact formula `10 + (HeroLv - 1) * (Diff + 1)`, Eldritch +14/+4 scaling, all 9 Bosses, unblockable magic mobs, Hits-to-Die.",
        f"- [Backstage Shop Reroll Simulator]({BASE_URL}/tools/shop/): 1:1 engine simulation — 12× upgrade weight, 12 real shop rounds, Active Item Augment odds (10% on standalone 2× scroll, 0% on component augments).",
        f"- [Rubick Exchange Calculator]({BASE_URL}/tools/rubick/): Exact Antique & Holy Gem drop probabilities for all 31 heroes.",
        f"- [Stage 10 24-Box Auto-Tracker]({BASE_URL}/tools/shuffle/): Local browser CV solver locking all 7 shuffle waves in 0.2s.",
        f"- [3-in-1 Achievement Screenshot Scanner]({BASE_URL}/tools/souvenirs/): Scans 184 Souvenirs, 22 Antiques, and 31 Heroes Diff 5 clears from 1 screenshot.",
        f"- [Armor Reduction, CDR, EHP & Boss Kill Calculator]({BASE_URL}/tools/armor/): Negative armor damage curves and Diff-N Boss kill lines.",
        f"- [31-Hero Squad Roulette Wheel]({BASE_URL}/tools/wheel/): Random 4-player squad generator with synergy checks.",
        "",
        "## Leaderboards, Meta & Encyclopedia",
        f"- [Live Meta & Hero Winrate Tier List]({BASE_URL}/meta/)",
        f"- [Global Diff 1–109+ & Secret Boss Aghanim Leaderboard]({BASE_URL}/leaderboard/)",
        f"- [580+ Liquipedia Pros & Streamers Leaderboard]({BASE_URL}/pro/)",
        f"- [6-Slot Gear & Gem Socket Builder]({BASE_URL}/builder/)",
        f"- [4-Player Squad Comp & Shop Pool Synergy]({BASE_URL}/comp/)",
        f"- [All 9 Bosses & 36 Creeps Mechanics]({BASE_URL}/boss/)",
        f"- [80-Point Cogwheel Upgrade Tree Planner]({BASE_URL}/upgrades/)",
        f"- [184 Souvenirs, 22 Antiques & 84 Gems Encyclopedia]({BASE_URL}/catalog/)",
        f"- [Co-op LFG Hall]({BASE_URL}/lfg/)",
        f"- [Live Valve Hotfix & Patch Monitor]({BASE_URL}/updates/)",
        "",
        "## All 31 Playable Hero Guides",
    ]
    for hp in hero_pages:
        lines.append(f"- [{hp['h1']}]({BASE_URL}{hp['path']})")
    lines.extend([
        "",
        "## Contact",
        "- Official Contact / Partnerships / Bug Reports: contact@dota2midway.site",
        "",
    ])
    (ROOT / "llms.txt").write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    catalog = json.loads((ROOT / "catalog.json").read_text(encoding="utf-8"))
    base_html = load_template()
    hero_pages = build_hero_pages(catalog)

    # Populate all 31 hero links on /heroes/ index page
    for sp in STATIC_PAGES:
        if sp["path"] == "/heroes/":
            sp["links"] = [(hp["path"], hp["h1"].split(" — ")[0]) for hp in hero_pages]
        if sp["path"].startswith("/tools/"):
            sp["is_tool"] = True

    all_pages = STATIC_PAGES + hero_pages
    for spec in all_pages:
        rel = spec["path"].strip("/")
        out_dir = ROOT / rel
        out_dir.mkdir(parents=True, exist_ok=True)
        out_html = build_page_html(base_html, spec)
        (out_dir / "index.html").write_text(out_html, encoding="utf-8")

    write_sitemap(all_pages)
    write_llms_txt(hero_pages)
    print(f"Generated {len(all_pages)} clean-URL SEO pages + sitemap.xml ({len(all_pages) + 1} URLs) + llms.txt")


if __name__ == "__main__":
    main()
