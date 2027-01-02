#!/usr/bin/env python3
"""
Trilingual Static SEO Page, International Sitemap (xhtml:link hreflang), and llms.txt Generator
for dota2midway.site.

Generates 152 static pre-rendered clean-URL HTML pages (plus root index.html = 153 canonical URLs):
- Default / ZH root: 50 sub-pages (/tools/block/, /heroes/arc_warden/, /leaderboard/, ...)
- Pure English /en/: 51 pages (/en/, /en/tools/block/, /en/heroes/arc_warden/, ...)
- Pure Russian /ru/: 51 pages (/ru/, /ru/tools/block/, /ru/heroes/arc_warden/, ...)

Zero soft-redirect penalty: every URL returns HTTP 200 directly from GitHub Pages + Cloudflare Edge
with <base href="/">, exact <html lang>, canonical, bi-directional hreflang, OpenGraph, JSON-LD,
and pre-rendered semantic HTML, then hydrates the interactive SPA view in place.
"""

import html
import json
import re
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://dota2midway.site"
OG_IMAGE = f"{BASE_URL}/art/brand/og_cover.jpg"
TODAY = datetime.now(timezone.utc).strftime("%Y-%m-%d")

# Core + Tool Pages (with dedicated zh/default, en, and ru metadata & pre-rendered copy)
CORE_SPECS = [
    {
        "path": "/",
        "view": "home",
        "priority": "1.0",
        "skip_default": True,  # root /index.html is already maintained directly
        "en": {
            "title": "dota2midway · Dota 2 Midway of Madness Diff 109+ Ranks, 10 Calculators & 31 Hero Guides",
            "desc": "Free Dota 2 Midway of Madness (Dark Carnival Act 2) stats hub & calculator suite: 140,000+ .dem verified replays, Diff 1–109+ & Secret Boss Aghanim leaderboards, 580+ Pros, Melee Block Calc, Backstage Shop Simulator, Rubick Exchange & 0.2s Stage 10 Box Tracker.",
            "keywords": "Dota 2 Midway of Madness,Midway of Madness leaderboard,Midway of Madness builds,Midway of Madness block calculator,Midway of Madness shop simulator,Midway of Madness rubick exchange,Midway of Madness box tracker,Dark Carnival Dota 2",
            "h1": "Dota 2 Midway of Madness — Diff 109+ Leaderboard, 10 Calculators & 31 Hero Guides",
            "summary": "Engine-verified Dark Carnival Act 2 hub built from Valve VPK/libserver.dylib mechanics and 140,000+ parsed .dem replays.",
            "bullets": [
                ("Global & Aghanim Leaderboards", "Official .dem replay-verified Diff 1–109+ rankings, Secret Boss Aghanim board, and 580+ Liquipedia Pros."),
                ("10 Interactive Calculators & Simulators", "Melee Block Calc (Diff 1–999), Backstage Shop Reroll Simulator, Rubick Exchange, 0.2s Stage 10 24-Box Tracker, 3-in-1 Souvenir Scanner, and Armor/CDR/EHP/Kill Calc."),
                ("All 31 Hero Guides", "Difficulty-tailored 80-point Cogwheel upgrade paths, exclusive souvenirs, and winning socketed gem builds."),
            ],
            "links": [
                ("/en/tools/block/", "Melee Block Calculator"),
                ("/en/tools/shop/", "Backstage Shop Simulator"),
                ("/en/tools/rubick/", "Rubick Exchange Calculator"),
                ("/en/tools/shuffle/", "Stage 10 24-Box Tracker"),
                ("/en/leaderboard/", "Diff 1–109+ Leaderboard"),
                ("/en/heroes/", "All 31 Hero Guides"),
                ("/en/meta/", "Live Meta Tier List"),
            ],
        },
        "ru": {
            "title": "dota2midway · Dota 2 Ярмарка безумия (Midway of Madness) — Топ Сложн. 109+, 10 калькуляторов и 31 гайд",
            "desc": "Бесплатный портал по Dota 2 Ярмарка безумия / Тёмный карнавал (Midway of Madness): 140 000+ проверенных .dem реплеев, мировой топ Сложн. 1–109+ и Аганим, 580+ про-игроков, калькулятор блока урона, симулятор магазина, обмен Рубика и трекер 24 сундуков.",
            "keywords": "Dota 2 Ярмарка безумия,Midway of Madness гайд,Тёмный карнавал Dota 2,калькулятор блока урона Dota 2,симулятор магазина Midway,обмен Рубика,таблица лидеров Ярмарка безумия,билды 80 шестерён",
            "h1": "Dota 2 Ярмарка безумия (Midway of Madness) — Топ Сложн. 109+, 10 калькуляторов и 31 гайд",
            "summary": "База знаний и интерактивные калькуляторы по данным Valve VPK / libserver.dylib и более чем 140 000 разобранных .dem реплеев.",
            "bullets": [
                ("Мировой топ и скрытый босс Аганим", "Проверенные по .dem реплеям прохождения Сложн. 1–109+, отдельный топ Аганима и 580+ про-игроков."),
                ("10 интерактивных инструментов", "Калькулятор блока ближнего боя (Сложн. 1–999), симулятор рероллов магазина, обмен Рубика, авто-трекер 24 сундуков за 0.2с и сканер сувениров по скриншоту."),
                ("Гайды на всех 31 героев", "Готовые билды на 80 очков шестерён по сложностям, эксклюзивные сувениры и сборки самоцветов."),
            ],
            "links": [
                ("/ru/tools/block/", "Калькулятор блока урона"),
                ("/ru/tools/shop/", "Симулятор магазина"),
                ("/ru/tools/rubick/", "Калькулятор обмена Рубика"),
                ("/ru/tools/shuffle/", "Трекер 24 сундуков (0.2с)"),
                ("/ru/leaderboard/", "Мировой топ Сложн. 1–109+"),
                ("/ru/heroes/", "Гайды на всех 31 героев"),
                ("/ru/meta/", "Мета и тир-лист"),
            ],
        },
    },
    {
        "path": "/tools/",
        "view": "tools",
        "priority": "0.95",
        "is_tool": True,
        "zh": {
            "title": "10 Midway of Madness Calculators & Simulators (近战格挡/商店刷新/拉比克/24箱开箱) — dota2midway",
            "desc": "Dota 2 迷乱奇境 10 大免费实用计算器与模拟器：近战格挡计算器(难1–999)、商店刷新模拟器、拉比克兑换概率、第10关 24箱 0.2秒追踪器、3合1成就截图扫描、减甲/CDR/EHP/斩杀线与31英雄转盘。",
            "keywords": "Midway of Madness tools,迷乱奇境小工具,近战格挡计算器,商店刷新模拟器,拉比克兑换,第10关开箱追踪器",
            "h1": "迷乱奇境 10 大实战计算器与模拟器",
            "summary": "基于 Valve libserver.dylib 与 VPK vdata 底层规则精校的 10 款零安装网页工具。",
            "bullets": [
                ("近战格挡计算器 (/tools/block/)", "支持难 1–999 自由输入、邪异怪 +14/+4 等级缩放、9 大 Boss 与不可格挡魔伤怪及承伤次数计算。"),
                ("后台商店刷新模拟器 (/tools/shop/)", "1:1 还原 12× 升级权重、独立 2× 卷轴 10% 通用词缀概率与 12 轮真实商店刷新预算。"),
                ("拉比克兑换计算器 (/tools/rubick/)", "全 31 英雄精确古董与神圣宝石兑换概率查询。"),
                ("第 10 关 24 箱追踪器 (/tools/shuffle/)", "本地浏览器画面捕捉，0.2 秒锁定 7 轮洗牌位置并生成 4 人 500 金报点。"),
                ("3 合 1 成就截图扫描 (/tools/souvenirs/)", "粘贴截图一键查漏 184 纪念品 / 22 古董 / 31 英雄难 5 通关。"),
                ("减甲 / CDR / EHP / 斩杀计算器 (/tools/armor/)", "负护甲增伤曲线、冷却缩减叠加与难 N Boss 秒杀线。"),
            ],
            "links": [
                ("/tools/block/", "近战格挡计算器"),
                ("/tools/shop/", "商店刷新模拟器"),
                ("/tools/rubick/", "拉比克兑换计算器"),
                ("/tools/shuffle/", "第10关24箱追踪器"),
                ("/tools/souvenirs/", "3合1成就截图扫描"),
                ("/tools/armor/", "减甲/CDR/EHP/斩杀计算器"),
                ("/tools/wheel/", "31英雄命运转盘"),
            ],
        },
        "en": {
            "title": "10 Dota 2 Midway of Madness Calculators & Simulators — dota2midway",
            "desc": "All 10 free Dota 2 Midway of Madness tools: Melee Damage Block Calc (Diff 1–999), Backstage Shop Reroll Simulator, Rubick Exchange Calculator, 0.2s Stage 10 24-Box Auto-Tracker, 3-in-1 Souvenir Screenshot Scanner & Armor/CDR/EHP Calc.",
            "keywords": "Midway of Madness tools,Midway of Madness calculator,Melee Block Calculator,Shop Reroll Simulator,Rubick Exchange,Stage 10 Box Tracker,Souvenir Scanner",
            "h1": "Dota 2 Midway of Madness — 10 Interactive Calculators & Simulators",
            "summary": "Engine-verified interactive tools extracted directly from Valve's libserver.dylib and Dark Carnival VPK vdata.",
            "bullets": [
                ("Melee Damage Block Calculator", "Diff 1–999 zero-damage thresholds, Eldritch +14/+4 scaling, all 9 Bosses, unblockable magic mobs, and Hits-to-Die."),
                ("Backstage Shop Reroll Simulator", "Exact 12× upgrade weights, Active Item Augment odds (10% on standalone 2× scroll), 12 real shop rounds, and LTO pool."),
                ("Rubick Exchange Calculator", "All 31 heroes' exact Antique and Holy Gem exchange probabilities."),
                ("Stage 10 24-Box Auto-Tracker", "Zero-install local browser CV tracker solving all 7 shuffle waves in 0.2 seconds."),
                ("3-in-1 Achievement Screenshot Scanner", "Instant missing checklist for all 184 Souvenirs, 22 Antiques, and 31 Heroes."),
                ("Armor / CDR / EHP / Boss Kill Calc", "Negative armor amplification curves, CDR stacking, and Diff-N Boss kill lines."),
            ],
            "links": [
                ("/en/tools/block/", "Melee Damage Block Calculator"),
                ("/en/tools/shop/", "Backstage Shop Reroll Simulator"),
                ("/en/tools/rubick/", "Rubick Exchange Calculator"),
                ("/en/tools/shuffle/", "Stage 10 24-Box Auto-Tracker"),
                ("/en/tools/souvenirs/", "3-in-1 Souvenir Screenshot Scanner"),
                ("/en/tools/armor/", "Armor / CDR / EHP / Boss Kill Calc"),
                ("/en/tools/wheel/", "31-Hero Squad Roulette Wheel"),
            ],
        },
        "ru": {
            "title": "10 калькуляторов и симуляторов — Dota 2 Ярмарка безумия (Midway of Madness) | dota2midway",
            "desc": "Все 10 бесплатных инструментов для Dota 2 Ярмарка безумия: калькулятор блока ближнего боя (Сложн. 1–999), симулятор рероллов магазина, обмен Рубика, трекер 24 сундуков за 0.2с, сканер сувениров и калькулятор брони/КД/EHP.",
            "keywords": "калькулятор Ярмарка безумия Dota 2,симулятор магазина Midway of Madness,калькулятор блока урона,обмен Рубика Dota 2,трекер сундуков 10 этап,сканер сувениров",
            "h1": "10 интерактивных калькуляторов и симуляторов — Ярмарка безумия",
            "summary": "Точные игровые инструменты на основе исходных формул Valve (libserver.dylib и VPK vdata).",
            "bullets": [
                ("Калькулятор блока ближнего боя", "Порог 0 урона для Сложн. 1–999, жуткие крипы +14/+4, все 9 боссов, неблокируемая магия и число ударов до смерти."),
                ("Симулятор магазина и рероллов", "Точный вес улучшений 12×, шанс усиления активных предметов (10% на свитке 2×), 12 реальных раундов магазина."),
                ("Калькулятор обмена Рубика", "Точные шансы выпадения антиков и священных самоцветов для всех 31 героев."),
                ("Трекер 24 сундуков 10-го этапа (0.2с)", "Локальный захват окна в браузере — отслеживает все 7 волн перемешивания и мешки по 500 золота."),
                ("Сканер достижений 3-в-1 по скриншоту", "Мгновенный поиск недостающих 184 сувениров, 22 антиков и 31 героя."),
                ("Калькулятор брони, КД, EHP и боссов", "Кривая снижения брони, стакинг КД и пороги убийства боссов."),
            ],
            "links": [
                ("/ru/tools/block/", "Калькулятор блока урона"),
                ("/ru/tools/shop/", "Симулятор магазина"),
                ("/ru/tools/rubick/", "Калькулятор обмена Рубика"),
                ("/ru/tools/shuffle/", "Трекер 24 сундуков"),
                ("/ru/tools/souvenirs/", "Сканер сувениров 3-в-1"),
                ("/ru/tools/armor/", "Калькулятор брони / КД / EHP"),
                ("/ru/tools/wheel/", "Рулетка 31 героя"),
            ],
        },
    },
    {
        "path": "/tools/block/",
        "view": "tools",
        "priority": "0.95",
        "is_tool": True,
        "zh": {
            "title": "近战格挡计算器 (难1–999 邪异/Boss零伤线) — Dota 2 迷乱奇境 | dota2midway",
            "desc": "基于 libserver.dylib 实证公式 10 + (英雄等级-1)×(难度+1)，精确计算难 1–999 近战英雄零伤格挡阈值、邪异小怪(+14级)/精英(+4级)、全 9 大 Boss、致命(+25%)词缀、不可格挡魔伤怪与可扛几下血量线。",
            "keywords": "近战格挡计算器,迷乱奇境格挡公式,邪异怪攻击力,Midway of Madness block calculator",
            "h1": "迷乱奇境近战格挡计算器（难 1–999 · 邪异/Boss 零伤阈值）",
            "summary": "实证底层机制：近战英雄 100% 触发固定物理格挡 10 + (Lv-1)×(Diff+1)，护甲前结算，与先锋盾/赤红甲取最大值不叠加。",
            "bullets": [
                ("精确公式", "自带近战格挡 = 10 + (英雄等级 - 1) × (难度 + 1)，100% 概率护甲前减免。"),
                ("邪异怪等级缩放", "邪异普通小怪获得 +14 级完整攻击成长，邪异重装/法系怪获得 +4 级攻击成长。"),
                ("不可格挡魔伤与血量估算", "标出无视物理格挡的魔法弹幕怪（如 Crowdworker），支持直接输入血量与魔抗查看被几下打死。"),
            ],
            "links": [("/tools/armor/", "减甲与 EHP 计算器"), ("/boss/", "全 9 大 Boss 与 36 小怪图鉴"), ("/tools/shop/", "商店刷新模拟器")],
        },
        "en": {
            "title": "Melee Damage Block Calculator (Diff 1–999) — Dota 2 Midway of Madness | dota2midway",
            "desc": "Calculate exact 100% guaranteed melee damage block 10 + (Hero Lv - 1) * (Diff + 1) for Diff 1–999 in Dota 2 Midway of Madness. Includes Eldritch +14/+4 scaling, all 9 Bosses, Deadly +25% affix, unblockable magic mobs, and Hits-to-Die.",
            "keywords": "Midway of Madness melee block calculator,Dota 2 Midway block formula,Eldritch creep damage,zero damage tank threshold,Midway of Madness Diff 100",
            "h1": "Melee Damage Block Calculator (Diff 1–999) — Midway of Madness",
            "summary": "Verified from Valve's libserver.dylib: melee heroes receive 100% guaranteed pre-armor physical block = 10 + (Hero Level - 1) × (Difficulty + 1), taking MAX with Vanguard/Crimson Guard.",
            "bullets": [
                ("100% Guaranteed Pre-Armor Block", "Innate Melee Block = 10 + (Hero Lv - 1) × (Diff + 1); enemy ATK slows to 1/3 scaling after Diff 5 while melee block scales linearly."),
                ("Eldritch / Elite Scaling", "Eldritch trash creeps gain +14 full DamageGain levels (+4 + 10); heavies/casters gain +4 levels."),
                ("Unblockable Magic Mobs & Hits-to-Die", "Flags magic-bolt enemies that bypass physical block and lets you input custom Max HP & Magic Resist."),
            ],
            "links": [("/en/tools/armor/", "Armor & EHP Calculator"), ("/en/boss/", "All 9 Bosses & 36 Creeps"), ("/en/tools/shop/", "Backstage Shop Simulator")],
        },
        "ru": {
            "title": "Калькулятор блока урона ближнего боя (Сложн. 1–999) — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Точный расчёт 100% врождённого блока урона ближнего боя 10 + (Ур-1)×(Сложн+1) для Сложн. 1–999 в Dota 2 Ярмарка безумия: жуткие крипы +14/+4, все 9 боссов, аффикс +25% урона, неблокируемая магия и число ударов до смерти.",
            "keywords": "калькулятор блока урона Dota 2,Ярмарка безумия блок ближнего боя,формула блока Midway of Madness,урон боссов и жутких крипов",
            "h1": "Калькулятор блока урона ближнего боя (Сложн. 1–999)",
            "summary": "Проверено по libserver.dylib: герои ближнего боя получают 100% блок физ. урона до брони по формуле 10 + (Уровень - 1) × (Сложность + 1).",
            "bullets": [
                ("Формула блока до брони", "10 + (Ур - 1) × (Сложн + 1). Не складывается с Vanguard/Crimson — берётся максимум."),
                ("Жуткие / элитные враги", "Обычные жуткие крипы получают +14 уровней урона, тяжёлые и кастеры — +4 уровня."),
                ("Магические мобы и расчёт ХП", "Отмечает неблокируемый магический урон и показывает точное число ударов до смерти при вашем ХП и маг. резисте."),
            ],
            "links": [("/ru/tools/armor/", "Калькулятор брони и EHP"), ("/ru/boss/", "Все 9 боссов и 36 крипов"), ("/ru/tools/shop/", "Симулятор магазина")],
        },
    },
    {
        "path": "/tools/shop/",
        "view": "tools",
        "priority": "0.95",
        "is_tool": True,
        "zh": {
            "title": "后台商店刷新模拟器 (主动强化概率/12×权重) — Dota 2 迷乱奇境 | dota2midway",
            "desc": "1:1 复刻 Valve 底层 vdata 与 libserver.dylib 的后台商店刷新模拟器：12 轮真实商店、12× 升级权重、独立 2× 强化卷轴 10% 通用词缀概率（散件附带强化为 0%）、鞋子/跳刀互斥与 LTO 限购池。",
            "keywords": "迷乱奇境商店刷新模拟器,主动物品强化概率,死灵书主动宝石,Midway of Madness shop simulator",
            "h1": "后台商店刷新模拟器（1:1 底层概率与 12 轮实战模拟）",
            "summary": "严格遵循 master__dark_carnival_game_mode.vdata 与 libserver.dylib 逻辑，精确模拟每一轮刷新预算与主动强化出货率。",
            "bullets": [
                ("主动物品强化真相", "m_flNonAbilityAffixChanceForComponents = 0（散件自带强化 0% 出通用物品词缀）；仅右侧 1 张 2.0× 独立强化卷轴拥有 10% 通用词缀概率。"),
                ("12× 升级权重与互斥规则", "可合成升级权重 12×（古董 9.25×）、低价过滤 0.02×、鞋子/跳刀互斥及本轮已刷硬排除。"),
            ],
            "links": [("/tools/rubick/", "拉比克兑换计算器"), ("/heroes/arc_warden/", "电狗 80 点齿轮与出装攻略"), ("/upgrades/", "80 点齿轮树模拟器")],
        },
        "en": {
            "title": "Backstage Shop Reroll Simulator (Active Item Augment Odds) — Dota 2 Midway of Madness | dota2midway",
            "desc": "1:1 engine-accurate Dota 2 Midway of Madness Backstage Shop simulator. Test 12× upgrade weights, 12 real shop rounds, Active Item Augment odds (10% on standalone 2× scroll, 0% on component augments), Boots/Blink exclusion & LTO slots.",
            "keywords": "Midway of Madness shop simulator,Active Item Augment odds,Backstage Shop reroll calculator,Dota 2 Dark Carnival shop rules",
            "h1": "Backstage Shop Reroll Simulator — Exact Engine Odds",
            "summary": "Rebuilt 1:1 from Valve's master__dark_carnival_game_mode.vdata and libserver.dylib to simulate exact columns, reroll costs, and Active Item Bonus probabilities.",
            "bullets": [
                ("Exact Augment Scroll Rules", "Component pre-socketed augments have 0% universal item affix chance; ONLY the 1 standalone Augment Scroll (2.0× cost) rolls the 10% universal item affix pool."),
                ("12× Upgrade Weight & 12 Real Rounds", "Simulates exact stage gold caps, Boots/Blink exclusion, 12× upgrade / 9.25× antique weighting, and 0g complete-column refills."),
            ],
            "links": [("/en/tools/rubick/", "Rubick Exchange Calculator"), ("/en/heroes/arc_warden/", "Arc Warden Build & 80-Pt Cogwheel"), ("/en/upgrades/", "80-Point Cogwheel Tree")],
        },
        "ru": {
            "title": "Симулятор магазина и рероллов (шанс усиления активных предметов) — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Точный 1:1 симулятор закулисного магазина Dota 2 Ярмарка безумия: вес улучшений 12×, 12 раундов магазина, точный шанс усиления активных предметов (10% на свитке 2×, 0% на компонентах) и лимитированные предложения.",
            "keywords": "симулятор магазина Dota 2 Ярмарка безумия,шанс усиления активных предметов,рероллы магазина Midway of Madness",
            "h1": "Симулятор магазина и рероллов — точная механика Valve",
            "summary": "Воссоздан 1:1 по vdata и libserver.dylib для проверки бюджета рероллов и шансов выпадения Active Item Bonus.",
            "bullets": [
                ("Точные правила свитков усиления", "Усиления на компонентах имеют 0% шанс на универсальный аффикс предмета — ТОЛЬКО 1 отдельный свиток (2.0× цена) даёт 10% шанс."),
                ("Вес улучшений 12× и 12 раундов", "Учитывает лимиты золота по актам, исключение сапог/блинка и точный пул LTO."),
            ],
            "links": [("/ru/tools/rubick/", "Калькулятор обмена Рубика"), ("/ru/heroes/arc_warden/", "Гайд на Arc Warden"), ("/ru/upgrades/", "Дерево 80 шестерён")],
        },
    },
    {
        "path": "/tools/rubick/",
        "view": "tools",
        "priority": "0.95",
        "is_tool": True,
        "zh": {
            "title": "拉比克兑换计算器 (全31英雄古董与神圣宝石概率) — Dota 2 迷乱奇境 | dota2midway",
            "desc": "选择任意英雄与待兑换装备，精确计算拉比克兑换产出稀有古董、跨阶升级与神圣宝石的概率分布。",
            "keywords": "拉比克兑换计算器,迷乱奇境拉比克古董概率,Midway of Madness Rubick exchange",
            "h1": "拉比克兑换计算器（全 31 英雄古董与神圣宝石概率）",
            "summary": "一键查询任意英雄可买装备交给拉比克后的精确目标池与稀有古董命中率。",
            "bullets": [
                ("全 31 英雄商店池联动", "精确过滤各英雄可购装备与有效兑换池。"),
                ("古董冲成就最优解", "直观标注最容易换出缺失古董与神圣宝石的献祭装备。"),
            ],
            "links": [("/tools/shop/", "商店刷新模拟器"), ("/catalog/", "22 古董与 184 纪念品全图鉴"), ("/tools/souvenirs/", "3 合 1 成就截图扫描")],
        },
        "en": {
            "title": "Rubick Exchange Calculator (All 31 Heroes & Antiques) — Dota 2 Midway of Madness | dota2midway",
            "desc": "Calculate exact Rubick item exchange drop probabilities for all 31 heroes in Dota 2 Midway of Madness — target rare Antiques, tier upgrades, and Holy Gems.",
            "keywords": "Midway of Madness Rubick exchange,Rubick antique drop rate,Dota 2 Dark Carnival Rubick calculator",
            "h1": "Rubick Exchange Calculator — All 31 Heroes & Antique Odds",
            "summary": "Pick any hero and sacrifice item to calculate exact Rubick exchange pools, Antique hit chances, and Holy Gem conversion value.",
            "bullets": [
                ("All 31 Hero Shop Pools", "Accurately computes each hero's purchasable items and valid Rubick exchange outputs."),
                ("Antique Achievement Targeting", "Highlights the highest-odds sacrifice items for completing all 22 Antiques."),
            ],
            "links": [("/en/tools/shop/", "Backstage Shop Simulator"), ("/en/catalog/", "22 Antiques & 184 Souvenirs"), ("/en/tools/souvenirs/", "3-in-1 Souvenir Scanner")],
        },
        "ru": {
            "title": "Калькулятор обмена Рубика (все 31 герой и антики) — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Точный расчёт шансов обмена предметов у Рубика для всех 31 героев в Dota 2 Ярмарка безумия: антики, апгрейды и священные самоцветы.",
            "keywords": "обмен Рубика Dota 2 Ярмарка безумия,калькулятор антиков Рубика,Midway of Madness Rubick",
            "h1": "Калькулятор обмена Рубика — точные шансы антиков",
            "summary": "Выберите любого из 31 героев и предмет для обмена, чтобы увидеть точный пул наград и шанс антиков.",
            "bullets": [
                ("Все 31 пулов магазина", "Точный расчёт доступных предметов и исходов обмена для каждого героя."),
                ("Фарм 22 антиков", "Подсказывает лучшие предметы для быстрого закрытия достижения по антикам."),
            ],
            "links": [("/ru/tools/shop/", "Симулятор магазина"), ("/ru/catalog/", "Энциклопедия антиков и сувениров"), ("/ru/tools/souvenirs/", "Сканер сувениров 3-в-1")],
        },
    },
    {
        "path": "/tools/shuffle/",
        "view": "tools",
        "priority": "0.95",
        "is_tool": True,
        "zh": {
            "title": "第10关 24箱开箱追踪器 (0.2秒自动解算) — Dota 2 迷乱奇境 | dota2midway",
            "desc": "零安装纯浏览器本地窗口捕捉，0.2 秒锁定第 10 关 4×6 24 箱 7 轮洗牌轨迹，自动区分 500 金钱袋 / 150 金钱袋 / 卷轴并生成 4 人开黑报点。",
            "keywords": "迷乱奇境第10关开箱追踪器,24箱子自动识别,Midway of Madness box tracker",
            "h1": "第 10 关 24 箱开箱追踪器（0.2 秒本地自动解算）",
            "summary": "纯本地浏览器视觉追踪，不上传画面、无需安装任何插件，自动锁定全部 7 轮 24 箱洗牌位置。",
            "bullets": [
                ("0.2 秒精准解算", "自动区分 500g 大钱袋、150g 钱袋与卷轴，一键生成 4×6 坐标报点。"),
            ],
            "links": [("/tools/", "全部 10 款小工具"), ("/tools/souvenirs/", "3 合 1 成就截图扫描"), ("/leaderboard/", "全球难 109+ 排行榜")],
        },
        "en": {
            "title": "Stage 10 24-Box Auto-Tracker (0.2s CV Solver) — Dota 2 Midway of Madness | dota2midway",
            "desc": "Zero-install local browser window-capture tracker for Stage 10's 4×6 24-box shuffle minigame in Dota 2 Midway of Madness. Solves all 7 shuffle waves in 0.2s with 4-player 500g bag callouts.",
            "keywords": "Midway of Madness box tracker,Stage 10 24 box solver,Dota 2 Dark Carnival shuffle tracker",
            "h1": "Stage 10 24-Box Auto-Tracker — 0.2s Local Browser Solver",
            "summary": "100% local in-browser computer vision solver for Stage 10's 4×6 cup shuffle bonus round — zero install, instant 500g callouts.",
            "bullets": [
                ("0.2s All-Wave Tracking", "Locks all 7 shuffle waves automatically and distinguishes 500g bags, 150g bags, and scrolls."),
            ],
            "links": [("/en/tools/", "All 10 Tools"), ("/en/tools/souvenirs/", "3-in-1 Achievement Scanner"), ("/en/leaderboard/", "Global Diff 109+ Ranks")],
        },
        "ru": {
            "title": "Трекер 24 сундуков 10-го этапа (0.2с авто-решатель) — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Браузерный авто-трекер без установки программ для 10-го этапа (24 сундука 4×6) в Dota 2 Ярмарка безумия: отслеживает все 7 волн за 0.2с и подсвечивает мешки на 500 золота.",
            "keywords": "трекер сундуков Dota 2 Ярмарка безумия,10 этап 24 сундука,Midway of Madness box tracker",
            "h1": "Трекер 24 сундуков 10-го этапа — авто-решение за 0.2с",
            "summary": "Локальный захват окна в браузере без установки софта — мгновенно определяет все мешки по 500 золота для отряда.",
            "bullets": [
                ("Решение за 0.2 секунды", "Отслеживает все 7 волн перемешивания и отличает мешки 500g, 150g и свитки."),
            ],
            "links": [("/ru/tools/", "Все 10 инструментов"), ("/ru/tools/souvenirs/", "Сканер сувениров 3-в-1"), ("/ru/leaderboard/", "Мировой топ Сложн. 109+")],
        },
    },
    {
        "path": "/tools/souvenirs/",
        "view": "tools",
        "priority": "0.90",
        "is_tool": True,
        "zh": {
            "title": "3合1成就截图识别 (184纪念品/22古董/31英雄) — Dota 2 迷乱奇境 | dota2midway",
            "desc": "粘贴游戏内成就网格截图，一键自动识别缺失的 184 件纪念品、22 件古董与 31 英雄难 5 通关，并推荐刷成就效率最高的英雄顺序。",
            "keywords": "迷乱奇境纪念品截图识别,184纪念品查漏补缺,全成就工具,Midway of Madness souvenir scanner",
            "h1": "3 合 1 成就截图扫描（184 纪念品 · 22 古董 · 31 英雄）",
            "summary": "Ctrl+V 直接粘贴成就界面截图，秒出缺漏清单与最优补齐英雄路线。",
            "bullets": [
                ("三合一自动识别", "自动区分英雄专属与通用纪念品，支持手动微调与本地保存进度。"),
            ],
            "links": [("/catalog/", "184 纪念品与 22 古董全图鉴"), ("/tools/rubick/", "拉比克兑换计算器"), ("/heroes/", "全 31 英雄攻略")],
        },
        "en": {
            "title": "3-in-1 Souvenir & Achievement Screenshot Scanner — Dota 2 Midway of Madness | dota2midway",
            "desc": "Paste one in-game achievement screenshot to automatically detect missing items across all 184 Souvenirs, 22 Antiques, and 31 Heroes Diff 5 clears in Dota 2 Midway of Madness.",
            "keywords": "Midway of Madness souvenir tracker,achievement screenshot scanner,184 souvenirs checklist,Dota 2 Dark Carnival achievements",
            "h1": "3-in-1 Achievement Screenshot Scanner (184 Souvenirs · 22 Antiques · 31 Heroes)",
            "summary": "Paste your in-game achievement grid screenshot to instantly detect every missing Souvenir, Antique, and Hero clear with best hero routing.",
            "bullets": [
                ("Instant Missing Routing", "Ranks heroes by highest missing exclusive souvenirs so you finish 100% achievements in the fewest runs."),
            ],
            "links": [("/en/catalog/", "184 Souvenirs & 22 Antiques Encyclopedia"), ("/en/tools/rubick/", "Rubick Exchange Calculator"), ("/en/heroes/", "All 31 Heroes Guide")],
        },
        "ru": {
            "title": "Сканер сувениров и достижений 3-в-1 по скриншоту — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Вставьте скриншот достижений из Dota 2 Ярмарка безумия, чтобы мгновенно найти недостающие из 184 сувениров, 22 антиков и 31 героя на Сложн. 5.",
            "keywords": "сканер сувениров Dota 2 Ярмарка безумия,184 сувенира чеклист,достижения Midway of Madness",
            "h1": "Сканер достижений 3-в-1 по скриншоту (184 сувенира · 22 антика · 31 герой)",
            "summary": "Просто нажмите Ctrl+V со скриншотом из игры — инструмент сам определит недостающие сувениры и подскажет лучших героев для фарма.",
            "bullets": [
                ("Оптимальный маршрут фарма", "Показывает героев с наибольшим числом невыбитых эксклюзивных сувениров."),
            ],
            "links": [("/ru/catalog/", "Энциклопедия сувениров и антиков"), ("/ru/tools/rubick/", "Калькулятор обмена Рубика"), ("/ru/heroes/", "Все 31 герой")],
        },
    },
    {
        "path": "/tools/armor/",
        "view": "tools",
        "priority": "0.90",
        "is_tool": True,
        "zh": {
            "title": "减甲增伤 / CDR / EHP / 难N Boss斩杀计算器 — Dota 2 迷乱奇境 | dota2midway",
            "desc": "交互式 Dota 2 迷乱奇境战斗数学计算套件：负护甲增伤曲线、乘算冷却缩减叠加、有效血量 EHP、攻速档位与难 N Boss 斩杀线。",
            "keywords": "Dota 2 减甲增伤图表,CDR 叠加计算,EHP 计算器,迷乱奇境 Boss 斩杀线",
            "h1": "减甲增伤 / CDR / EHP / 难 N Boss 斩杀计算器",
            "summary": "实时可视化 Dota 2 负护甲物理增伤倍率、冷却缩减乘算曲线与高难 Boss 血量斩杀线。",
            "bullets": [("精确护甲与 EHP 曲线", "内置暗灭、强袭、炎阳纹章等常用减甲装备预设与全 9 大 Boss 血量联动。")],
            "links": [("/tools/block/", "近战格挡计算器"), ("/boss/", "全 9 大 Boss 机制图鉴"), ("/builder/", "6 格装备构筑台")],
        },
        "en": {
            "title": "Armor Reduction, CDR, EHP & Diff-N Boss Kill Calculator — Dota 2 Midway of Madness | dota2midway",
            "desc": "Interactive Dota 2 Midway of Madness combat math tools: negative armor physical damage amplification chart, multiplicative CDR stacking, Effective HP (EHP) & Diff-N Boss kill thresholds.",
            "keywords": "Dota 2 armor reduction calculator,Midway of Madness CDR calculator,EHP calculator,Boss kill threshold Dota 2",
            "h1": "Armor Reduction, CDR, EHP & Diff-N Boss Kill Calculator",
            "summary": "Visualize exact Dota 2 negative armor physical damage amplification, multiplicative CDR stacking, EHP, and Diff 1–109+ Boss kill lines.",
            "bullets": [("Item Presets & Boss Kill Lines", "Includes Desolator, Assault Cuirass, Solar Crest presets and Diff-N scaling across all 9 Bosses.")],
            "links": [("/en/tools/block/", "Melee Damage Block Calculator"), ("/en/boss/", "All 9 Bosses Mechanics"), ("/en/builder/", "6-Slot Gem Builder")],
        },
        "ru": {
            "title": "Калькулятор брони, КД, EHP и порога убийства боссов — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Интерактивный расчёт снижения брони, стакинга сокращения перезарядки (CDR), эффективного здоровья (EHP) и урона для убийства боссов Сложн. N в Dota 2.",
            "keywords": "калькулятор брони Dota 2,снижение брони таблица,EHP и КД калькулятор Ярмарка безумия",
            "h1": "Калькулятор снижения брони, КД, EHP и боссов",
            "summary": "Точная кривая усиления физ. урона при минусовой броне, мультипликативный CDR и расчёт EHP для высоких сложностей.",
            "bullets": [("Пресеты предметов и боссы", "Готовые пресеты Desolator, Assault Cuirass, Solar Crest и масштабирование всех 9 боссов.")],
            "links": [("/ru/tools/block/", "Калькулятор блока урона"), ("/ru/boss/", "Механики всех 9 боссов"), ("/ru/builder/", "Конструктор сборок")],
        },
    },
    {
        "path": "/tools/wheel/",
        "view": "tools",
        "priority": "0.85",
        "is_tool": True,
        "zh": {
            "title": "31英雄命运转盘 & 4人阵容体检 — Dota 2 迷乱奇境 | dota2midway",
            "desc": "自由排除不想玩的英雄，一键随机抽取 4 人开黑车队并自动联动商店池协同体检。",
            "keywords": "迷乱奇境英雄转盘,4人随机车队,Midway of Madness hero roulette",
            "h1": "31 英雄命运转盘与 4 人车队协同体检",
            "summary": "一键排除英雄并随机抽取 4 人开黑阵容，直达商店池联动分析。",
            "links": [("/comp/", "4 人配阵器"), ("/heroes/", "全 31 英雄攻略")],
        },
        "en": {
            "title": "31-Hero Squad Roulette Wheel — Dota 2 Midway of Madness | dota2midway",
            "desc": "Spin a random 4-player co-op squad from all 31 Dota 2 Midway of Madness heroes with exclusion filters and automatic team synergy checks.",
            "keywords": "Midway of Madness hero wheel,Dota 2 random squad generator,Dark Carnival roulette",
            "h1": "31-Hero Squad Roulette Wheel & Synergy Check",
            "summary": "Exclude any heroes you want to skip, roll a random 4-player squad, and check full Backstage Shop pool synergy.",
            "links": [("/en/comp/", "4-Player Squad Comp Analyzer"), ("/en/heroes/", "All 31 Heroes Guide")],
        },
        "ru": {
            "title": "Рулетка 31 героя и синергия отряда — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Случайный подбор отряда из 4 героев среди всех 31 героя Dota 2 Ярмарка безумия с фильтром исключений и проверкой синергии.",
            "keywords": "рулетка героев Dota 2 Ярмарка безумия,рандом отряд Midway of Madness",
            "h1": "Рулетка 31 героя и проверка синергии отряда",
            "summary": "Исключите ненужных героев, крутите рулетку на 4 игроков и сразу проверьте синергию магазина.",
            "links": [("/ru/comp/", "Подбор отряда из 4 героев"), ("/ru/heroes/", "Все 31 герой")],
        },
    },
    {
        "path": "/meta/",
        "view": "meta",
        "priority": "0.95",
        "zh": {
            "title": "实时大数据与分难度英雄胜率榜 — Dota 2 迷乱奇境 | dota2midway",
            "desc": "基于 140,000+ 官方 .dem 实证录像的迷乱奇境实时大数据：分难度英雄胜率梯度、出场率、最强 4 人开黑阵容与通关出装统计。",
            "keywords": "迷乱奇境英雄强度排行,迷乱奇境胜率大数据,Midway of Madness tier list",
            "h1": "迷乱奇境实时大数据与分难度英雄胜率榜",
            "summary": "按难度区间筛选 14 万+ 实证对局的英雄胜率、出场率与高难 4 人国家队阵容。",
            "links": [("/heroes/", "全 31 英雄攻略"), ("/leaderboard/", "全球难 109+ 排行榜"), ("/comp/", "4 人配阵器")],
        },
        "en": {
            "title": "Live Meta & Diff 1–109+ Hero Winrate Tier List — Dota 2 Midway of Madness | dota2midway",
            "desc": "Real-time Dota 2 Midway of Madness meta tier list backed by 140,000+ verified .dem replays: per-difficulty hero winrates, pick rates, top 4-player comps & high-diff builds.",
            "keywords": "Midway of Madness tier list,Midway of Madness meta,best heroes Dark Carnival Dota 2,Diff 100 meta",
            "h1": "Live Meta & Diff 1–109+ Hero Winrate Tier List",
            "summary": "Filter real .dem-verified hero winrates, pick rates, and top 4-player co-op team compositions across every difficulty bracket.",
            "links": [("/en/heroes/", "All 31 Hero Guides"), ("/en/leaderboard/", "Global Diff 109+ Leaderboard"), ("/en/comp/", "4-Player Comp Analyzer")],
        },
        "ru": {
            "title": "Мета и тир-лист героев (Сложн. 1–109+) — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Актуальная мета и тир-лист героев Dota 2 Ярмарка безумия по 140 000+ .dem реплеям: винрейт по сложностям, пикрейт и лучшие составы из 4 героев.",
            "keywords": "тир лист Ярмарка безумия Dota 2,мета Midway of Madness,лучшие герои Dark Carnival",
            "h1": "Мета и тир-лист героев (Сложн. 1–109+)",
            "summary": "Реальный винрейт и лучшие составы из 4 героев по данным 140 000+ проверенных реплеев.",
            "links": [("/ru/heroes/", "Гайды на всех 31 героев"), ("/ru/leaderboard/", "Мировой топ Сложн. 109+"), ("/ru/comp/", "Подбор отряда")],
        },
    },
    {
        "path": "/heroes/",
        "view": "heroes",
        "priority": "0.95",
        "zh": {
            "title": "全 31 英雄攻略、80点齿轮加点与出装 — Dota 2 迷乱奇境 | dota2midway",
            "desc": "全 31 位迷乱奇境英雄完整攻略：分难度 80 点齿轮加点推荐、高难通关出装、专属纪念品与重制技能数值。",
            "keywords": "迷乱奇境英雄攻略,80点齿轮加点推荐,全31英雄出装",
            "h1": "迷乱奇境全 31 英雄攻略与 80 点齿轮加点",
            "summary": "点击任意英雄查看专属重制技能、80 点齿轮加点方案、纪念品与 .dem 高难实证出装。",
            "links": [],
        },
        "en": {
            "title": "All 31 Heroes Build Guides & 80-Pt Cogwheel — Dota 2 Midway of Madness | dota2midway",
            "desc": "Complete Dota 2 Midway of Madness guides for all 31 playable heroes: 80-point Cogwheel upgrade paths by difficulty, core builds, exclusive souvenirs & reworked abilities.",
            "keywords": "Midway of Madness hero builds,80 point cogwheel guide,all 31 heroes Dark Carnival Dota 2",
            "h1": "All 31 Playable Heroes — Build Guides & 80-Pt Cogwheel Paths",
            "summary": "Select any hero for difficulty-tiered 80-point Cogwheel builds, exclusive souvenirs, reworked abilities, and verified high-diff loadouts.",
            "links": [],
        },
        "ru": {
            "title": "Гайды на всех 31 героев и билды 80 шестерён — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Полные гайды на всех 31 героя Dota 2 Ярмарка безумия: прокачка дерева на 80 шестерён, лучшие сборки предметов, эксклюзивные сувениры и умения.",
            "keywords": "гайды на героев Ярмарка безумия Dota 2,билды Midway of Madness,80 шестерён прокачка",
            "h1": "Все 31 герой — гайды, сборки и 80 очков шестерён",
            "summary": "Выберите героя для просмотра билдов по сложностям, эксклюзивных сувениров и сборок из реальных реплеев.",
            "links": [],
        },
    },
    {
        "path": "/leaderboard/",
        "view": "leaderboard",
        "priority": "0.95",
        "zh": {
            "title": "全球难109+排行榜与阿哈利姆隐藏关榜 — Dota 2 迷乱奇境 | dota2midway",
            "desc": "官方 .dem 实证录像全球难度排行榜（难 1–109+）与阿哈利姆隐藏关专属榜，支持 4 人输出/治疗/宝石明细查看与对局 ID 秒导。",
            "keywords": "迷乱奇境全球排行榜,难100通关,阿哈利姆隐藏关榜,Midway of Madness leaderboard",
            "h1": "全球难 1–109+ 排行榜与阿哈利姆隐藏关榜",
            "summary": "每一场榜单记录均经官方 .dem 录像精校，完整呈现 4 人装备、宝石镶嵌、输出治疗与通关用时。",
            "links": [("/pro/", "580+ 职业选手榜"), ("/meta/", "实时大数据"), ("/boss/", "9 大 Boss 与阿哈利姆机制")],
        },
        "en": {
            "title": "Global Diff 1–109+ & Secret Boss Aghanim Leaderboard — Dota 2 Midway of Madness | dota2midway",
            "desc": "Official .dem replay-verified global leaderboard for Dota 2 Midway of Madness (Diff 1–109+), including Secret Boss Aghanim clears, fastest times, 4-player DPS & gem builds.",
            "keywords": "Midway of Madness leaderboard,Diff 100 clear Dota 2,Secret Boss Aghanim leaderboard,Dark Carnival top runs",
            "h1": "Global Diff 1–109+ & Secret Boss Aghanim Leaderboard",
            "summary": "Every ranked run is verified directly from official Valve .dem replay files with complete 4-player gear, socketed gems, DPS, and clear time.",
            "links": [("/en/pro/", "580+ Pros & Streamers Leaderboard"), ("/en/meta/", "Live Meta Tier List"), ("/en/boss/", "All 9 Bosses & Aghanim Guide")],
        },
        "ru": {
            "title": "Мировой топ Сложн. 1–109+ и скрытый босс Аганим — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Проверенный по .dem реплеям мировой рейтинг Dota 2 Ярмарка безумия (Сложн. 1–109+) и отдельная таблица побед над скрытым боссом Аганимом.",
            "keywords": "таблица лидеров Ярмарка безумия Dota 2,прохождение Сложн 100,скрытый босс Аганим рейтинг",
            "h1": "Мировой топ Сложн. 1–109+ и рейтинг скрытого босса Аганима",
            "summary": "Каждое прохождение подтверждено официальным .dem реплеем с полными сборками, самоцветами и уроном всех 4 игроков.",
            "links": [("/ru/pro/", "Топ 580+ про-игроков"), ("/ru/meta/", "Мета и тир-лист"), ("/ru/boss/", "Все 9 боссов и Аганим")],
        },
    },
    {
        "path": "/pro/",
        "view": "pro",
        "priority": "0.90",
        "zh": {
            "title": "580+ 职业选手与主播排行榜 — Dota 2 迷乱奇境 | dota2midway",
            "desc": "实时追踪 580+ 位 Liquipedia 职业选手与头部主播在迷乱奇境的最高通关难度与出装录像。",
            "keywords": "迷乱奇境职业选手榜,职业哥出装,Dota 2 pros Midway of Madness",
            "h1": "580+ 职业选手与主播迷乱奇境排行榜",
            "summary": "查看全球知名职业选手与主播的最高实证难度通关与完整 4 人战报。",
            "links": [("/leaderboard/", "全球难度排行榜"), ("/meta/", "实时大数据")],
        },
        "en": {
            "title": "580+ Liquipedia Pros & Streamers Leaderboard — Dota 2 Midway of Madness | dota2midway",
            "desc": "Track 580+ Liquipedia Dota 2 pro players and streamers playing Midway of Madness: highest verified difficulty clears, favorite heroes, and exact socketed builds.",
            "keywords": "Dota 2 pros Midway of Madness,pro player builds Dark Carnival,Midway pro leaderboard",
            "h1": "580+ Liquipedia Pros & Streamers Leaderboard",
            "summary": "Live tracker of verified Dota 2 pro players and streamers conquering Midway of Madness with clickable replay build reports.",
            "links": [("/en/leaderboard/", "Global Diff 1–109+ Leaderboard"), ("/en/meta/", "Live Meta Tier List")],
        },
        "ru": {
            "title": "Топ 580+ про-игроков и стримеров — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Рейтинг 580+ про-игроков Dota 2 и стримеров в режиме Ярмарка безумия: максимальная сложность, любимые герои и точные сборки.",
            "keywords": "про игроки Dota 2 Ярмарка безумия,сборки про игроков Midway of Madness",
            "h1": "Топ 580+ про-игроков и стримеров",
            "summary": "Отслеживание рекордов и сборок профессиональных игроков Dota 2 по .dem реплеям.",
            "links": [("/ru/leaderboard/", "Мировой топ Сложн. 1–109+"), ("/ru/meta/", "Мета и тир-лист")],
        },
    },
    {
        "path": "/builder/",
        "view": "builder",
        "priority": "0.90",
        "zh": {
            "title": "6格装备与宝石孔位构筑台 — Dota 2 迷乱奇境 | dota2midway",
            "desc": "全 31 英雄 6 格装备与逐孔宝石品质调节（普通到邪异 +50%）、齿轮树联动、难 1–100 Boss 木桩 TTK 实算与高清分享卡导出。",
            "keywords": "迷乱奇境构筑台,宝石孔位模拟器,Midway of Madness build planner",
            "h1": "6 格装备与宝石孔位构筑台",
            "summary": "自由搭配装备与邪异宝石词缀，实时测算高难 Boss 击杀时间并导出分享卡。",
            "links": [("/comp/", "4 人配阵器"), ("/upgrades/", "80 点齿轮树"), ("/heroes/", "全 31 英雄攻略")],
        },
        "en": {
            "title": "6-Slot Gear & Gem Socket Builder — Dota 2 Midway of Madness | dota2midway",
            "desc": "Theorycraft 6-slot builds for all 31 Dota 2 Midway of Madness heroes with per-socket Gem quality tuning (Common to Eldritch +50%), Cogwheel sync, Boss TTK dummy & HD share cards.",
            "keywords": "Midway of Madness build planner,Dota 2 gem socket builder,Dark Carnival loadout simulator",
            "h1": "6-Slot Gear & Gem Socket Build Planner",
            "summary": "Build and share complete 6-slot loadouts with exact Gem quality scaling, Eldritch Curse multipliers, and Diff 1–100 Boss TTK simulation.",
            "links": [("/en/comp/", "4-Player Squad Comp Analyzer"), ("/en/upgrades/", "80-Point Cogwheel Tree"), ("/en/heroes/", "All 31 Heroes Guide")],
        },
        "ru": {
            "title": "Конструктор сборок и самоцветов (6 слотов) — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Симулятор сборок для всех 31 героев Dota 2 Ярмарка безумия: настройка качества самоцветов до жуткого (+50%), дерево шестерён и манекен TTK боссов.",
            "keywords": "конструктор сборок Dota 2 Ярмарка безумия,симулятор самоцветов Midway of Madness",
            "h1": "Конструктор сборок и самоцветов (6 слотов)",
            "summary": "Создавайте билды с точным расчётом жутких аффиксов, синергии шестерён и TTK по боссам Сложн. 1–100.",
            "links": [("/ru/comp/", "Подбор отряда из 4 героев"), ("/ru/upgrades/", "Дерево 80 шестерён"), ("/ru/heroes/", "Все 31 герой")],
        },
    },
    {
        "path": "/comp/",
        "view": "comp",
        "priority": "0.85",
        "zh": {
            "title": "4人阵容配阵器与商店池联动 — Dota 2 迷乱奇境 | dota2midway",
            "desc": "实时分析 4 人开黑阵容的商店池直出装备、散件重叠、打折升级与团队协同评分。",
            "keywords": "迷乱奇境4人配阵,阵容商店池联动,Midway of Madness team comp",
            "h1": "4 人阵容配阵器与商店池联动分析",
            "summary": "自由挑选 4 位英雄，一键扫描全队共享商店池、打折升级路线与协同表现。",
            "links": [("/builder/", "单英雄构筑台"), ("/tools/wheel/", "31 英雄转盘"), ("/meta/", "实时大数据")],
        },
        "en": {
            "title": "4-Player Squad Comp & Shop Pool Synergy Analyzer — Dota 2 Midway of Madness | dota2midway",
            "desc": "Analyze 4-player co-op team compositions in Dota 2 Midway of Madness: shared Backstage Shop pools, component overlaps, discounted upgrades & squad synergy.",
            "keywords": "Midway of Madness team comp,4 player shop pool synergy,best 4 man squad Dark Carnival",
            "h1": "4-Player Squad Comp & Shop Pool Synergy Analyzer",
            "summary": "Pick any 4 heroes to inspect combined Backstage Shop pools, upgrade discounts, role balance, and meta squad winrates.",
            "links": [("/en/builder/", "6-Slot Gem Builder"), ("/en/tools/wheel/", "31-Hero Roulette Wheel"), ("/en/meta/", "Live Meta Tier List")],
        },
        "ru": {
            "title": "Подбор отряда из 4 героев и синергия магазина — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Анализ составов из 4 героев для Dota 2 Ярмарка безумия: общий пул магазина, скидки на улучшения и командная синергия.",
            "keywords": "подбор отряда Dota 2 Ярмарка безумия,лучший состав 4 героя Midway of Madness",
            "h1": "Подбор отряда из 4 героев и синергия магазина",
            "summary": "Выберите 4 героев для анализа общего пула магазина, скидок и винрейта связок.",
            "links": [("/ru/builder/", "Конструктор сборок"), ("/ru/tools/wheel/", "Рулетка 31 героя"), ("/ru/meta/", "Мета и тир-лист")],
        },
    },
    {
        "path": "/boss/",
        "view": "boss",
        "priority": "0.90",
        "zh": {
            "title": "全9大Boss与36种小怪机制图鉴 — Dota 2 迷乱奇境 | dota2midway",
            "desc": "从 Valve VPK 完整拆解的迷乱奇境全 9 大 Boss（含隐藏 Boss 阿哈利姆）与 36 种小怪图鉴：阶段技能、邪异词缀与难度血量/攻击缩放公式。",
            "keywords": "迷乱奇境Boss机制图鉴,隐藏Boss阿哈利姆,邪异词缀,Midway of Madness bosses",
            "h1": "全 9 大 Boss 与 36 种小怪机制图鉴",
            "summary": "完整拆解每位 Boss 的阶段机制、36 种小怪攻击类型与高难血量攻击倍率。",
            "links": [("/tools/block/", "近战格挡计算器"), ("/tools/armor/", "减甲与斩杀计算器"), ("/leaderboard/", "全球与阿哈利姆榜单")],
        },
        "en": {
            "title": "All 9 Bosses & 36 Creeps Mechanics + Scaling — Dota 2 Midway of Madness | dota2midway",
            "desc": "Complete VPK-extracted bestiary for Dota 2 Midway of Madness: all 9 Bosses (including Secret Boss Aghanim), 36 creeps, phase abilities, Eldritch affixes & HP/damage scaling.",
            "keywords": "Midway of Madness bosses,Secret Boss Aghanim guide,Midway of Madness creeps,Eldritch affixes Dota 2",
            "h1": "All 9 Bosses & 36 Creeps — Mechanics & Difficulty Scaling",
            "summary": "Exact phase mechanics, HP/attack scaling curves, and Eldritch modifier breakdowns for every Boss and creep wave.",
            "links": [("/en/tools/block/", "Melee Damage Block Calculator"), ("/en/tools/armor/", "Armor & Boss Kill Calculator"), ("/en/leaderboard/", "Global & Aghanim Ranks")],
        },
        "ru": {
            "title": "Все 9 боссов и 36 крипов — механики и скейлинг | Dota 2 Ярмарка безумия",
            "desc": "Полный бестиарий Dota 2 Ярмарка безумия из файлов VPK: все 9 боссов (включая скрытого Аганима), 36 крипов, жуткие аффиксы и масштабирование ХП/урона.",
            "keywords": "боссы Ярмарка безумия Dota 2,скрытый босс Аганим гайд,крипы и жуткие аффиксы Midway of Madness",
            "h1": "Все 9 боссов и 36 крипов — механики и скейлинг",
            "summary": "Точные фазы боссов, типы урона всех 36 крипов и формулы масштабирования по сложностям.",
            "links": [("/ru/tools/block/", "Калькулятор блока урона"), ("/ru/tools/armor/", "Калькулятор брони и боссов"), ("/ru/leaderboard/", "Топ Сложн. 109+ и Аганим")],
        },
    },
    {
        "path": "/upgrades/",
        "view": "upgrades",
        "priority": "0.90",
        "zh": {
            "title": "80点齿轮树星盘加点模拟器 (64节点) — Dota 2 迷乱奇境 | dota2midway",
            "desc": "迷乱奇境 8 大分支 64 节点永久齿轮树模拟器，精确遵循 80 点上限规则，支持规划与分享各难度毕业加点。",
            "keywords": "迷乱奇境齿轮树加点模拟器,80点齿轮加点,Midway of Madness cogwheel tree",
            "h1": "80 点齿轮树星盘加点模拟器（8 分支 64 节点）",
            "summary": "互动式模拟力量、资源、攻击、法术、生存、商店、折扣、运气 8 大分支 80 点加点分配。",
            "links": [("/heroes/", "全 31 英雄 80 点齿轮推荐"), ("/tools/shop/", "商店刷新模拟器")],
        },
        "en": {
            "title": "80-Point Cogwheel Upgrade Tree Planner (64 Nodes) — Dota 2 Midway of Madness | dota2midway",
            "desc": "Plan and share 80-point Cogwheel Upgrade Tree builds across all 8 branches (Power, Resources, Attack, Spells, Survival, Shop, Discounts, Fortune) in Dota 2 Midway of Madness.",
            "keywords": "Midway of Madness cogwheel tree,80 point upgrade planner,best cogwheel build Dark Carnival Dota 2",
            "h1": "80-Point Cogwheel Upgrade Tree Planner (64 Nodes)",
            "summary": "Interactive 8-branch, 64-node Cogwheel upgrade simulator with exact 80-point cap math and hero build guides.",
            "links": [("/en/heroes/", "All 31 Heroes 80-Pt Cogwheel Guides"), ("/en/tools/shop/", "Backstage Shop Simulator")],
        },
        "ru": {
            "title": "Дерево улучшений (80 очков шестерён, 64 узла) — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Интерактивный планировщик дерева улучшений на 80 очков шестерён по всем 8 веткам (Сила, Ресурсы, Атака, Заклинания, Выживание, Магазин, Скидки, Удача) в Dota 2.",
            "keywords": "дерево шестерён Ярмарка безумия Dota 2,80 очков улучшений билд Midway of Madness",
            "h1": "Планировщик дерева улучшений (80 очков шестерён)",
            "summary": "Точный симулятор всех 64 узлов и 8 веток с соблюдением лимита в 80 очков.",
            "links": [("/ru/heroes/", "Гайды на 80 шестерён по героям"), ("/ru/tools/shop/", "Симулятор магазина")],
        },
    },
    {
        "path": "/catalog/",
        "view": "catalog",
        "priority": "0.90",
        "zh": {
            "title": "184纪念品 / 22古董 / 84宝石全图鉴百科 — Dota 2 迷乱奇境 | dota2midway",
            "desc": "Dota 2 迷乱奇境全图鉴百科：184 件纪念品、22 件古董、84 种宝石强化词缀、事件 NPC 与成就系统完整检索。",
            "keywords": "迷乱奇境全图鉴,184纪念品百科,22古董效果,84宝石词缀",
            "h1": "184 纪念品 · 22 古董 · 84 宝石全图鉴百科",
            "summary": "一站式检索全部纪念品、古董、强化词缀与事件 NPC 完整官方数值。",
            "links": [("/tools/souvenirs/", "3 合 1 成就截图扫描"), ("/tools/rubick/", "拉比克兑换计算器"), ("/heroes/", "全 31 英雄攻略")],
        },
        "en": {
            "title": "184 Souvenirs, 22 Antiques & 84 Gems Encyclopedia — Dota 2 Midway of Madness | dota2midway",
            "desc": "Searchable 5-language encyclopedia of all 184 Souvenirs, 22 Antiques, 84 Gem Affixes, Event NPCs & Achievements in Dota 2 Midway of Madness from Valve VPK data.",
            "keywords": "Midway of Madness souvenirs list,22 antiques Dota 2,84 gem affixes,Dark Carnival encyclopedia",
            "h1": "184 Souvenirs, 22 Antiques & 84 Gems Full Encyclopedia",
            "summary": "Searchable database of every Souvenir, Antique, Gem affix, and Event NPC extracted from Valve VPK files.",
            "links": [("/en/tools/souvenirs/", "3-in-1 Souvenir Screenshot Scanner"), ("/en/tools/rubick/", "Rubick Exchange Calculator"), ("/en/heroes/", "All 31 Heroes Guide")],
        },
        "ru": {
            "title": "Энциклопедия: 184 сувенира, 22 антика и 84 самоцвета — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Полная база данных всех 184 сувениров, 22 антиков, 84 аффиксов самоцветов и NPC событий режима Dota 2 Ярмарка безумия.",
            "keywords": "сувениры Ярмарка безумия Dota 2,все антики и самоцветы Midway of Madness,энциклопедия Dark Carnival",
            "h1": "Энциклопедия: 184 сувенира, 22 антика и 84 самоцвета",
            "summary": "Полный поиск по всем сувенирам, антикам, усилениям и NPC события из данных VPK.",
            "links": [("/ru/tools/souvenirs/", "Сканер сувениров 3-в-1"), ("/ru/tools/rubick/", "Калькулятор обмена Рубика"), ("/ru/heroes/", "Все 31 герой")],
        },
    },
    {
        "path": "/lfg/",
        "view": "lfg",
        "priority": "0.85",
        "zh": {
            "title": "开黑名片大厅 — 找同难度队友 — Dota 2 迷乱奇境 | dota2midway",
            "desc": "迷乱奇境联机开黑大厅：自动同步 .dem 实证最高难度，自由选择难度区间挂名片找同层队友，配套 KOOK 与 Discord 语音房。",
            "keywords": "迷乱奇境开黑组队,冲层找队友,Midway of Madness LFG",
            "h1": "迷乱奇境开黑名片大厅",
            "summary": "自动追踪实证难度进度，快速匹配同层冲刺队友。",
            "links": [("/leaderboard/", "全球难度排行榜"), ("/comp/", "4 人配阵器")],
        },
        "en": {
            "title": "Co-op LFG Hall — Find Teammates | Dota 2 Midway of Madness",
            "desc": "Find Dota 2 Midway of Madness co-op teammates by difficulty bracket, server region & hero pool — auto-synced with verified .dem max clear difficulty.",
            "keywords": "Midway of Madness LFG,find teammates Dark Carnival Dota 2,co-op squad finder",
            "h1": "Midway of Madness Co-op LFG Hall",
            "summary": "Post a player card auto-synced to your verified .dem clear difficulty and find teammates pushing the same bracket.",
            "links": [("/en/leaderboard/", "Global Diff 1–109+ Ranks"), ("/en/comp/", "4-Player Squad Comp Analyzer")],
        },
        "ru": {
            "title": "Поиск отряда (LFG) — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Найдите тиммейтов для прохождения Dota 2 Ярмарка безумия по сложности, региону и пулу героев с авто-синхронизацией рекорда.",
            "keywords": "поиск команды Ярмарка безумия Dota 2,LFG Midway of Madness,найти тиммейтов",
            "h1": "Поиск отряда (LFG) — Ярмарка безумия",
            "summary": "Разместите карточку игрока с автоматической синхронизацией сложности и найдите команду на свой уровень.",
            "links": [("/ru/leaderboard/", "Мировой топ Сложн. 1–109+"), ("/ru/comp/", "Подбор отряда")],
        },
    },
    {
        "path": "/updates/",
        "view": "updates",
        "priority": "0.85",
        "zh": {
            "title": "Valve 实时热修与底层更新监控 — Dota 2 迷乱奇境 | dota2midway",
            "desc": "自动监控 Valve 客户端 VPK 底层变动，第一时间披露迷乱奇境隐藏热修、英雄/装备/纪念品数值调整记录。",
            "keywords": "迷乱奇境热修日志,底层数值更新,Midway of Madness patch notes",
            "h1": "Valve 实时热修与底层更新监控",
            "summary": "自动比对官方客户端文件，实时捕捉每一条明改与暗改平衡补丁。",
            "links": [("/meta/", "实时大数据"), ("/tools/", "全部 10 款小工具")],
        },
        "en": {
            "title": "Live Valve Hotfix & Patch Diff Monitor — Dota 2 Midway of Madness | dota2midway",
            "desc": "Automated Valve VPK & client patch tracker for Dota 2 Midway of Madness: undocumented balance hotfixes, hero/item/souvenir numeric diffs & changelog.",
            "keywords": "Midway of Madness patch notes,Valve hotfix tracker,Dark Carnival undocumented changes Dota 2",
            "h1": "Live Valve Hotfix & Patch Diff Monitor",
            "summary": "Every official and undocumented Midway of Madness balance change automatically diffed from Valve's client files.",
            "links": [("/en/meta/", "Live Meta Tier List"), ("/en/tools/", "All 10 Tools")],
        },
        "ru": {
            "title": "Мониторинг хотфиксов и скрытых патчей Valve — Dota 2 Ярмарка безумия | dota2midway",
            "desc": "Автоматический трекер обновлений и скрытых балансных правок Valve в файлах VPK для Dota 2 Ярмарка безумия.",
            "keywords": "патчноуты Ярмарка безумия Dota 2,хотфиксы Valve Midway of Madness",
            "h1": "Мониторинг хотфиксов и патчей Valve",
            "summary": "Автоматическое сравнение файлов клиента Valve с точными изменениями цифр героев, предметов и сувениров.",
            "links": [("/ru/meta/", "Мета и тир-лист"), ("/ru/tools/", "Все 10 инструментов")],
        },
    },
]

HTML_LANG_MAP = {"zh": "zh-CN", "en": "en", "ru": "ru"}
OG_LOCALE_MAP = {"zh": "zh_CN", "en": "en_US", "ru": "ru_RU"}


def full_url(lang: str, base_path: str) -> str:
    if lang == "zh":
        return f"{BASE_URL}{base_path}"
    return f"{BASE_URL}/{lang}{base_path}"


def build_json_ld(lang: str, base_path: str, data: dict, is_hero: bool = False, is_tool: bool = False, image: str = OG_IMAGE) -> str:
    page_url = full_url(lang, base_path)
    home_url = full_url(lang, "/")
    crumbs = [{"@type": "ListItem", "position": 1, "name": "dota2midway", "item": home_url}]
    parts = [p for p in base_path.strip("/").split("/") if p]
    if len(parts) >= 1:
        crumbs.append({"@type": "ListItem", "position": 2, "name": parts[0].title(), "item": full_url(lang, f"/{parts[0]}/")})
    if len(parts) >= 2:
        crumbs.append({"@type": "ListItem", "position": 3, "name": data["h1"], "item": page_url})

    main_type = "WebApplication" if is_tool else ("Article" if is_hero else "WebPage")
    main_obj = {
        "@type": main_type,
        "name": data["title"],
        "headline": data["h1"],
        "url": page_url,
        "description": data["desc"],
        "image": image,
        "inLanguage": HTML_LANG_MAP[lang],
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
        "@graph": [main_obj, {"@type": "BreadcrumbList", "itemListElement": crumbs}],
    }
    return json.dumps(graph, ensure_ascii=False, indent=2)


def render_prerender_block(data: dict, icon: str) -> str:
    bullets_html = "".join(
        f"<li><strong>{html.escape(k)}:</strong> {html.escape(v)}</li>"
        for k, v in data.get("bullets", [])
    )
    links_html = "".join(
        f'<a href="{html.escape(href)}" class="btn-ghost btn-xs" style="margin:3px">{html.escape(label)}</a>'
        for href, label in data.get("links", [])
    )
    return f"""<div class="boot-skeleton theater-frame seo-prerender-shell" style="text-align:left;max-width:960px;margin:0 auto">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
          <img src="{html.escape(icon)}" alt="{html.escape(data['h1'])}" width="52" height="52" style="border-radius:10px;object-fit:cover">
          <div>
            <h1 class="display-title boot-title" style="margin:0;font-size:22px">{html.escape(data['h1'])}</h1>
            <p class="boot-sub" style="margin:4px 0 0">{html.escape(data['summary'])}</p>
          </div>
        </div>
        {f'<ul style="margin:12px 0 14px 18px;line-height:1.65;color:#d6cde8;font-size:13.5px">{bullets_html}</ul>' if bullets_html else ''}
        {f'<nav aria-label="Related guides and tools" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px">{links_html}</nav>' if links_html else ''}
      </div>"""


def build_page_html(base_html: str, lang: str, base_path: str, view: str, data: dict, icon: str, is_hero: bool = False, is_tool: bool = False) -> str:
    page_url = full_url(lang, base_path)
    zh_url = full_url("zh", base_path)
    en_url = full_url("en", base_path)
    ru_url = full_url("ru", base_path)

    title_esc = html.escape(data["title"])
    desc_esc = html.escape(data["desc"])
    kw_esc = html.escape(data["keywords"])
    ld_json = build_json_ld(lang, base_path, data, is_hero=is_hero, is_tool=is_tool)

    out = base_html
    out = out.replace('<html lang="zh-CN">', f'<html lang="{HTML_LANG_MAP[lang]}">', 1)
    out = out.replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n  <base href="/">', 1)
    out = re.sub(r"<title>.*?</title>", f"<title>{title_esc}</title>", out, count=1, flags=re.S)
    out = re.sub(r'<meta name="description" content=".*?">', f'<meta name="description" content="{desc_esc}">', out, count=1, flags=re.S)
    out = re.sub(r'<meta name="keywords" content=".*?">', f'<meta name="keywords" content="{kw_esc}">', out, count=1, flags=re.S)
    out = re.sub(
        r'<link rel="canonical" href=".*?">.*?<meta name="theme-color"',
        f'''<link rel="canonical" href="{page_url}">
  <link rel="alternate" hreflang="zh-CN" href="{zh_url}">
  <link rel="alternate" hreflang="en" href="{en_url}">
  <link rel="alternate" hreflang="ru" href="{ru_url}">
  <link rel="alternate" hreflang="es" href="{zh_url}?lang=es">
  <link rel="alternate" hreflang="th" href="{zh_url}?lang=th">
  <link rel="alternate" hreflang="x-default" href="{en_url}">
  <meta name="theme-color"''',
        out,
        count=1,
        flags=re.S,
    )
    out = re.sub(r'<meta property="og:title" content=".*?">', f'<meta property="og:title" content="{title_esc}">', out, count=1)
    out = re.sub(r'<meta property="og:description" content=".*?">', f'<meta property="og:description" content="{desc_esc}">', out, count=1)
    out = re.sub(r'<meta property="og:url" content=".*?">', f'<meta property="og:url" content="{page_url}">', out, count=1)
    out = re.sub(r'<meta property="og:locale" content=".*?">', f'<meta property="og:locale" content="{OG_LOCALE_MAP[lang]}">', out, count=1)
    out = re.sub(r'<meta name="twitter:title" content=".*?">', f'<meta name="twitter:title" content="{title_esc}">', out, count=1)
    out = re.sub(r'<meta name="twitter:description" content=".*?">', f'<meta name="twitter:description" content="{desc_esc}">', out, count=1)
    out = re.sub(
        r'<script type="application/ld\+json">.*?</script>',
        f'<script type="application/ld+json">\n{ld_json}\n  </script>',
        out,
        count=1,
        flags=re.S,
    )

    prerender = render_prerender_block(data, icon)
    if view == "home":
        out = re.sub(
            r'<section id="view-home" class="app-view active" data-view="home">.*?</section>',
            f'<section id="view-home" class="app-view active" data-view="home">\n      {prerender}\n    </section>',
            out,
            count=1,
            flags=re.S,
        )
    else:
        out = re.sub(
            r'<section id="view-home" class="app-view active" data-view="home">.*?</section>',
            '<section id="view-home" class="app-view" data-view="home"></section>',
            out,
            count=1,
            flags=re.S,
        )
        out = out.replace(
            f'<section id="view-{view}" class="app-view" data-view="{view}"></section>',
            f'<section id="view-{view}" class="app-view active" data-view="{view}">\n      {prerender}\n    </section>',
            1,
        )
    return out


def build_hero_specs(catalog: dict) -> list[dict]:
    heroes = catalog.get("heroes", [])
    abilities_map = catalog.get("hero_abilities", {})
    specs = []
    for h in heroes:
        slug = h["slug"]
        cn = h.get("cn", slug)
        en = h.get("en", slug)
        icon = h.get("icon", "art/brand/emblem_act2.webp")
        abs_list = abilities_map.get(slug, [])
        ab_en = ", ".join(a.get("en", "") for a in abs_list[:5] if a.get("en"))
        ab_cn = "、".join(f"{a.get('cn', '')}({a.get('en', '')})" for a in abs_list[:5] if a.get("cn"))
        excl = h.get("exclusive_relics", 0)
        tot = h.get("total_relics", 0)
        ant = h.get("antiques", 0)
        aff = h.get("skill_affixes", 0)

        specs.append({
            "path": f"/heroes/{slug}/",
            "view": "heroes",
            "priority": "0.85",
            "is_hero": True,
            "icon": icon,
            "zh": {
                "title": f"{cn} ({en}) 迷乱奇境攻略、80点齿轮加点与出装 — dota2midway",
                "desc": f"Dota 2 迷乱奇境 {cn} ({en}) 全攻略：难 1–109+ .dem 实证出装、80 点齿轮加点推荐、{excl} 件专属纪念品、{ant} 件古董与重制技能数值。",
                "keywords": f"{cn} 迷乱奇境攻略,{cn} 80点齿轮加点,{en} Midway of Madness,{cn} 出装纪念品",
                "h1": f"{cn} ({en}) — 迷乱奇境出装与 80 点齿轮攻略",
                "summary": f"{cn} 拥有 {excl} 件专属纪念品、{tot} 件可用纪念品、{ant} 件古董与 {aff} 条技能词缀。",
                "bullets": [
                    ("英雄数据池", f"{excl} 件专属纪念品 · {tot} 件总纪念品 · {ant} 件古董 · {aff} 条技能强化词缀。"),
                    *([("迷乱重制技能", ab_cn)] if ab_cn else []),
                    ("80 点齿轮与出装", f"提供分难度 80 点齿轮推荐加点与 14 万+ .dem 实证通关装备宝石搭配。"),
                ],
                "links": [
                    ("/heroes/", "全 31 英雄列表"),
                    ("/builder/", f"在构筑台配置 {cn}"),
                    ("/tools/shop/", "商店刷新模拟器"),
                    ("/tools/rubick/", "拉比克兑换计算器"),
                    ("/tools/block/", "近战格挡计算器"),
                ],
            },
            "en": {
                "title": f"{en} Build Guide, 80-Pt Cogwheel & Souvenirs — Dota 2 Midway of Madness | dota2midway",
                "desc": f"Dota 2 Midway of Madness {en} build guide: .dem-verified Diff 1–109+ item builds, 80-point Cogwheel upgrade paths, {excl} exclusive souvenirs, {ant} antiques & reworked abilities.",
                "keywords": f"{en} Midway of Madness,{en} build Dark Carnival,{en} 80 point cogwheel,{en} souvenirs Dota 2",
                "h1": f"{en} — Midway of Madness Build Guide & 80-Pt Cogwheel",
                "summary": f"Engine-verified abilities, {excl} exclusive souvenirs, {ant} antiques, 80-point Cogwheel paths, and .dem-verified winning loadouts for {en}.",
                "bullets": [
                    ("Hero Pool", f"{excl} exclusive souvenirs · {tot} total souvenirs · {ant} antiques · {aff} skill affixes."),
                    *([("Midway Reworked Abilities", ab_en)] if ab_en else []),
                    ("80-Point Cogwheel & Builds", f"Difficulty-tiered 80-point Cogwheel upgrade paths and verified high-diff socketed gem builds for {en}."),
                ],
                "links": [
                    ("/en/heroes/", "All 31 Heroes"),
                    ("/en/builder/", f"Build {en} in 6-Slot Planner"),
                    ("/en/tools/shop/", "Backstage Shop Simulator"),
                    ("/en/tools/rubick/", "Rubick Exchange Calculator"),
                    ("/en/tools/block/", "Melee Block Calculator"),
                ],
            },
            "ru": {
                "title": f"{en} — Гайд, билд и 80 шестерён | Dota 2 Ярмарка безумия (Midway of Madness)",
                "desc": f"Полный гайд на {en} в Dota 2 Ярмарка безумия: проверенные по .dem реплеям сборки Сложн. 1–109+, прокачка на 80 очков шестерён, {excl} эксклюзивных сувениров и {ant} антиков.",
                "keywords": f"{en} гайд Ярмарка безумия,{en} билд Dota 2 Midway of Madness,{en} 80 шестерён,{en} сувениры",
                "h1": f"{en} — Гайд, сборки и 80 очков шестерён (Ярмарка безумия)",
                "summary": f"Проверенные сборки из 140 000+ реплеев, {excl} эксклюзивных сувениров, {ant} антиков и оптимальная прокачка шестерён для {en}.",
                "bullets": [
                    ("Пул героя", f"{excl} эксклюзивных сувениров · {tot} всего сувениров · {ant} антиков · {aff} аффиксов умений."),
                    *([("Способности в режиме", ab_en)] if ab_en else []),
                    ("Билды и 80 шестерён", f"Готовые раскладки на 80 очков шестерён по сложностям и сборки самоцветов для {en}."),
                ],
                "links": [
                    ("/ru/heroes/", "Все 31 герой"),
                    ("/ru/builder/", f"Собрать {en} в конструкторе"),
                    ("/ru/tools/shop/", "Симулятор магазина"),
                    ("/ru/tools/rubick/", "Калькулятор обмена Рубика"),
                    ("/ru/tools/block/", "Калькулятор блока урона"),
                ],
            },
        })
    return specs


def write_sitemap(all_specs: list[dict]) -> int:
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ]
    total = 0
    for spec in all_specs:
        bp = spec["path"]
        prio = spec["priority"]
        freq = "daily" if bp in ("/", "/meta/", "/leaderboard/", "/pro/", "/updates/", "/lfg/") else "weekly"
        zh_u = full_url("zh", bp)
        en_u = full_url("en", bp)
        ru_u = full_url("ru", bp)
        for lang, loc in (("zh", zh_u), ("en", en_u), ("ru", ru_u)):
            total += 1
            lines.extend([
                "  <url>",
                f"    <loc>{loc}</loc>",
                f"    <lastmod>{TODAY}</lastmod>",
                f"    <changefreq>{freq}</changefreq>",
                f"    <priority>{prio}</priority>",
                f'    <xhtml:link rel="alternate" hreflang="zh-CN" href="{zh_u}"/>',
                f'    <xhtml:link rel="alternate" hreflang="en" href="{en_u}"/>',
                f'    <xhtml:link rel="alternate" hreflang="ru" href="{ru_u}"/>',
                f'    <xhtml:link rel="alternate" hreflang="x-default" href="{en_u}"/>',
                "  </url>",
            ])
    # Standalone Main Dota 2 Mechanics Codex (/dota2/)
    codex_zh = f"{BASE_URL}/dota2/"
    codex_en = f"{BASE_URL}/dota2/?lang=en"
    codex_ru = f"{BASE_URL}/dota2/?lang=ru"
    total += 1
    lines.extend([
        "  <url>",
        f"    <loc>{codex_zh}</loc>",
        f"    <lastmod>{TODAY}</lastmod>",
        "    <changefreq>weekly</changefreq>",
        "    <priority>0.95</priority>",
        f'    <xhtml:link rel="alternate" hreflang="zh-CN" href="{codex_zh}"/>',
        f'    <xhtml:link rel="alternate" hreflang="en" href="{codex_en}"/>',
        f'    <xhtml:link rel="alternate" hreflang="ru" href="{codex_ru}"/>',
        f'    <xhtml:link rel="alternate" hreflang="x-default" href="{codex_en}"/>',
        "  </url>",
    ])
    lines.append("</urlset>\n")
    (ROOT / "sitemap.xml").write_text("\n".join(lines), encoding="utf-8")
    return total


def write_llms_txt(hero_specs: list[dict]) -> None:
    lines = [
        "# dota2midway.site — Dota 2 Midway of Madness (Dark Carnival) Hub",
        "",
        "> Free 5-language (ZH / EN / RU / ES / TH) data hub, .dem replay leaderboard, and interactive calculator suite for Dota 2's Midway of Madness (Dark Carnival Act 2). Dedicated clean URLs for Chinese (`/`), English (`/en/`), and Russian (`/ru/`).",
        "",
        "## Language Entry Points",
        f"- [English Hub]({BASE_URL}/en/)",
        f"- [Русский портал (Ярмарка безумия)]({BASE_URL}/ru/)",
        f"- [中文主站 (迷乱奇境)]({BASE_URL}/)",
        "",
        "## Interactive Calculators & Simulators (EN / RU / ZH)",
        f"- [Melee Damage Block Calculator (Diff 1–999)]({BASE_URL}/en/tools/block/) | [RU]({BASE_URL}/ru/tools/block/) | [ZH]({BASE_URL}/tools/block/): Exact formula `10 + (HeroLv - 1) * (Diff + 1)`, Eldritch +14/+4 scaling, all 9 Bosses, unblockable magic mobs, Hits-to-Die.",
        f"- [Backstage Shop Reroll Simulator]({BASE_URL}/en/tools/shop/) | [RU]({BASE_URL}/ru/tools/shop/) | [ZH]({BASE_URL}/tools/shop/): 1:1 engine simulation — 12× upgrade weight, 12 real shop rounds, Active Item Augment odds (10% on standalone 2× scroll, 0% on component augments).",
        f"- [Rubick Exchange Calculator]({BASE_URL}/en/tools/rubick/) | [RU]({BASE_URL}/ru/tools/rubick/) | [ZH]({BASE_URL}/tools/rubick/): Exact Antique & Holy Gem drop probabilities for all 31 heroes.",
        f"- [Stage 10 24-Box Auto-Tracker]({BASE_URL}/en/tools/shuffle/) | [RU]({BASE_URL}/ru/tools/shuffle/) | [ZH]({BASE_URL}/tools/shuffle/): Local browser CV solver locking all 7 shuffle waves in 0.2s.",
        f"- [3-in-1 Achievement Screenshot Scanner]({BASE_URL}/en/tools/souvenirs/) | [RU]({BASE_URL}/ru/tools/souvenirs/) | [ZH]({BASE_URL}/tools/souvenirs/): Scans 184 Souvenirs, 22 Antiques, and 31 Heroes Diff 5 clears from 1 screenshot.",
        f"- [Armor Reduction, CDR, EHP & Boss Kill Calculator]({BASE_URL}/en/tools/armor/) | [RU]({BASE_URL}/ru/tools/armor/) | [ZH]({BASE_URL}/tools/armor/)",
        f"- [31-Hero Squad Roulette Wheel]({BASE_URL}/en/tools/wheel/) | [RU]({BASE_URL}/ru/tools/wheel/) | [ZH]({BASE_URL}/tools/wheel/)",
        "",
        "## Leaderboards, Meta & Encyclopedia",
        f"- [Live Meta & Hero Winrate Tier List]({BASE_URL}/en/meta/) | [RU]({BASE_URL}/ru/meta/)",
        f"- [Global Diff 1–109+ & Secret Boss Aghanim Leaderboard]({BASE_URL}/en/leaderboard/) | [RU]({BASE_URL}/ru/leaderboard/)",
        f"- [580+ Liquipedia Pros & Streamers Leaderboard]({BASE_URL}/en/pro/) | [RU]({BASE_URL}/ru/pro/)",
        f"- [6-Slot Gear & Gem Socket Builder]({BASE_URL}/en/builder/) | [RU]({BASE_URL}/ru/builder/)",
        f"- [4-Player Squad Comp & Shop Pool Synergy]({BASE_URL}/en/comp/) | [RU]({BASE_URL}/ru/comp/)",
        f"- [All 9 Bosses & 36 Creeps Mechanics]({BASE_URL}/en/boss/) | [RU]({BASE_URL}/ru/boss/)",
        f"- [80-Point Cogwheel Upgrade Tree Planner]({BASE_URL}/en/upgrades/) | [RU]({BASE_URL}/ru/upgrades/)",
        f"- [184 Souvenirs, 22 Antiques & 84 Gems Encyclopedia]({BASE_URL}/en/catalog/) | [RU]({BASE_URL}/ru/catalog/)",
        f"- [Co-op LFG Hall]({BASE_URL}/en/lfg/) | [RU]({BASE_URL}/ru/lfg/)",
        f"- [Live Valve Hotfix & Patch Monitor]({BASE_URL}/en/updates/) | [RU]({BASE_URL}/ru/updates/)",
        "",
        "## All 31 Playable Hero Guides (EN / RU)",
    ]
    for hs in hero_specs:
        bp = hs["path"]
        name = hs["en"]["h1"].split(" — ")[0]
        lines.append(f"- [{name} Build Guide]({BASE_URL}/en{bp}) | [RU]({BASE_URL}/ru{bp}) | [ZH]({BASE_URL}{bp})")
    lines.extend([
        "",
        "## Main Dota 2 Mechanics Codex & Interaction Lab (128 Heroes / 745 Abilities / 193 Items)",
        f"- [Dota 2 Mechanics Codex & Reverse Interaction Lab]({BASE_URL}/dota2/?lang=en) | [RU]({BASE_URL}/dota2/?lang=ru) | [ZH]({BASE_URL}/dota2/): Valve pak01_dir.vpk-verified database of all 128 heroes, 745 abilities (BKB Pierce, Basic/Strong/Undispellable, Breakable by Silver Edge, Linken's/Lotus, Pure Damage, Cast Point, Valve notes), Lv 1–30 stat calculator, Hero vs Hero compare, and 193 shop & neutral items.",
        "",
        "## Contact",
        "- Official Contact / Partnerships / Bug Reports: contact@dota2midway.site",
        "",
    ])
    (ROOT / "llms.txt").write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    catalog = json.loads((ROOT / "catalog.json").read_text(encoding="utf-8"))
    base_html = (ROOT / "index.html").read_text(encoding="utf-8")
    hero_specs = build_hero_specs(catalog)

    # Populate all 31 hero links on /heroes/ for each language
    for sp in CORE_SPECS:
        if sp["path"] == "/heroes/":
            sp["zh"]["links"] = [(hs["path"], hs["zh"]["h1"].split(" — ")[0]) for hs in hero_specs]
            sp["en"]["links"] = [(f"/en{hs['path']}", hs["en"]["h1"].split(" — ")[0]) for hs in hero_specs]
            sp["ru"]["links"] = [(f"/ru{hs['path']}", hs["ru"]["h1"].split(" — ")[0]) for hs in hero_specs]

    all_specs = CORE_SPECS + hero_specs
    written = 0
    for spec in all_specs:
        bp = spec["path"]
        view = spec["view"]
        icon = spec.get("icon", "art/brand/emblem_act2.webp")
        is_hero = spec.get("is_hero", False)
        is_tool = spec.get("is_tool", False)
        for lang in ("zh", "en", "ru"):
            if lang == "zh" and spec.get("skip_default"):
                continue
            data = spec[lang]
            rel = bp.strip("/") if lang == "zh" else f"{lang}/{bp.strip('/')}".strip("/")
            out_dir = ROOT / rel
            out_dir.mkdir(parents=True, exist_ok=True)
            out_html = build_page_html(base_html, lang, bp, view, data, icon, is_hero=is_hero, is_tool=is_tool)
            (out_dir / "index.html").write_text(out_html, encoding="utf-8")
            written += 1

    total_urls = write_sitemap(all_specs)
    write_llms_txt(hero_specs)
    print(f"Generated {written} static SEO pages across ZH/EN/RU + sitemap.xml ({total_urls} canonical URLs with hreflang) + llms.txt")


if __name__ == "__main__":
    main()
