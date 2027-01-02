(() => {
  "use strict";

  const I18N = {
    zh: {
      page_title: "Dota 2 机制百科 & 交互实验室 — 全 128 英雄、745 技能穿 BKB / 驱散 / 破被动反查",
      brand_title: "Dota 2 机制百科",
      brand_sub: "VPK 实提取 · 交互实验室",
      back_midway: "← 迷乱奇境主站",
      back_midway_short: "返回迷乱奇境主站",
      nav_heroes: "全 128 英雄",
      nav_lab: "交互实验室",
      nav_items: "装备图鉴",
      nav_compare: "英雄对比",
      kicker: "VALVE PAK01_DIR.VPK LIVE MECHANICS",
      hero_h1: "Dota 2 全英雄底层机制百科 & 交互反查实验室",
      hero_lead: "直读官方客户端 VPK 底层参数：秒查全 745 技能穿 BKB、强/弱驱散、大隐刀破被动、林肯/莲花触发、施法前摇、BAT/转身速率、Lv 1–30 属性成长与 Valve 官方交互注释。",
      kpi_heroes: "全英雄档案",
      kpi_abilities: "交互技能库",
      kpi_bkb: "穿 BKB 技能",
      kpi_items: "装备 & 中立",
      loading: "正在载入 Valve VPK 底层机制数据库…",
      footer_brand: "Dota 2 机制百科 & 交互实验室",
      footer_disclaimer: "Dota 2 是 Valve Corporation 的注册商标。本社区机制数据库与 Valve 无官方隶属关系。",
      search_heroes: "搜索英雄或技能名（中文 / 英文，如 斧王、敌法、Black Hole）…",
      search_lab: "搜索技能名、英雄名或机制说明（如 眩晕、沉默、Axe、BKB）…",
      search_items: "搜索装备或中立物品（如 黑皇杖、大隐刀、BKB、莲花）…",
      all: "全部",
      str: "力量", agi: "敏捷", int: "智力", uni: "全才",
      melee: "近战", ranged: "远程",
      sort_name: "默认排序", sort_wr: "高分局胜率 ↓", sort_ms: "移动速度 ↓", sort_bat: "基础攻击间隔 (BAT) ↑", sort_ap: "攻击前摇 ↑", sort_arm: "初始护甲 ↓",
      heroes_shown: (n, t) => `显示 ${n} / ${t} 位英雄`,
      abs_shown: (n, t) => `命中 ${n} / ${t} 个技能`,
      items_shown: (n, t) => `显示 ${n} / ${t} 件物品`,
      bkb_cnt: (n) => `穿BKB ×${n}`,
      back_list: "← 返回全英雄列表",
      copy_link: "🔗 复制直达链接",
      compare_hero: "⚖️ 对比其他英雄",
      copied: "已复制分享链接！",
      lvl_calc: "等级动态属性演算",
      stat_hp: "生命值 (HP)", stat_mana: "魔法值 (MP)", stat_dmg: "攻击力", stat_arm: "护甲 / 物理减伤",
      stat_ehp: "物理等效血量", stat_aps: "每秒攻击 / BAT", stat_ap: "攻击前摇", stat_ms: "移动速度",
      stat_turn: "转身速率", stat_rng: "攻击距离 / 弹道", stat_vis: "白天 / 夜晚视野", stat_hpr: "基础生命恢复 / 魔抗",
      sec_abilities: "⚔️ 全技能 6 维交互矩阵 & Valve 官方注释",
      sec_talents: "🌳 天赋树 (Lv 10 / 15 / 20 / 25)",
      cd: "冷却", mc: "耗蓝", cr: "施法距离", cp: "施法前摇",
      bkb_yes: "🛡️ 穿 BKB", bkb_no: "🛡️ 不穿 BKB", bkb_ally: "🛡️ 穿友军 BKB",
      disp_strong: "✨ 仅强驱散", disp_basic: "✨ 弱驱散可解", disp_no: "🔒 不可驱散",
      brk_yes: "🗡️ 大隐刀可破", brk_no: "🗡️ 不可破被动",
      lnk_yes: "🔮 触发林肯", lotus_yes: "🪷 莲花反弹",
      dmg_pure: "💎 纯粹伤害", dmg_physical: "⚔️ 物理伤害", dmg_magical: "🔮 魔法伤害",
      tag_innate: "🌟 先天技能", tag_ult: "👑 终极技能", tag_scep: "📘 A 杖升级", tag_shard: "💎 魔晶升级",
      tag_scep_new: "📘 A 杖新增技能", tag_shard_new: "💎 魔晶新增技能",
      scep_label: "📘 阿哈利姆神杖升级：", shard_label: "💎 阿哈利姆魔晶升级：",
      notes_title: "Valve 官方底层交互注释",
      lab_f_bkb: "🛡️ 穿 BKB", lab_f_strong: "✨ 仅强驱散", lab_f_basic: "✨ 弱驱散可解",
      lab_f_undisp: "🔒 不可驱散", lab_f_brk: "🗡️ 大隐刀可破", lab_f_lnk: "🔮 触发林肯",
      lab_f_lotus: "🪷 莲花反弹", lab_f_pure: "💎 纯粹伤害", lab_f_innate: "🌟 先天技能",
      lab_f_scep: "📘 A 杖升级", lab_f_shard: "💎 魔晶升级", lab_f_chan: "🎯 持续施法",
      lab_reset: "重置筛选",
      presets: [
        { label: "⚡ 穿 BKB + 纯粹伤害", f: ["bkb", "pure"] },
        { label: "🔒 穿 BKB + 不可驱散", f: ["bkb", "undisp"] },
        { label: "✨ 仅强驱散可解硬控", f: ["strong"] },
        { label: "🗡️ 大隐刀必破关键被动", f: ["brk"] },
        { label: "🔮 穿 BKB 但防林肯点控", f: ["bkb", "lnk"] },
      ],
      load_more: (rem) => `加载更多（剩余 ${rem} 条）`,
      item_shop: "商店装备", item_neutral: "中立物品", item_active: "有主动技能", item_disp: "可驱散效果",
      tier: (t) => `T${t} 中立`,
      recipe: "合成卷轴",
      cmp_title: "⚖️ 英雄硬数据 & 机制交互横评",
      cmp_lv: "对比等级",
      cmp_bkb_spells: "穿 BKB 技能数", cmp_brk_spells: "可被大隐刀破除技能数", cmp_strong_spells: "仅强驱散技能数",
      wr_label: "高分局胜率",
      empty: "当前筛选条件下无匹配结果，试试放宽条件或清空搜索词。",
    },
    en: {
      page_title: "Dota 2 Mechanics Codex & Interaction Lab — 128 Heroes, 745 Abilities, BKB / Dispel / Break Filter",
      brand_title: "Dota 2 Mechanics Codex",
      brand_sub: "Live VPK · Interaction Lab",
      back_midway: "← Midway Hub",
      back_midway_short: "Back to Midway of Madness Hub",
      nav_heroes: "128 Heroes",
      nav_lab: "Interaction Lab",
      nav_items: "Items",
      nav_compare: "Hero Compare",
      kicker: "VALVE PAK01_DIR.VPK LIVE MECHANICS",
      hero_h1: "Dota 2 Deep Mechanics Wiki & Reverse Interaction Lab",
      hero_lead: "Extracted directly from Valve's live pak01_dir.vpk: filter all 745 abilities by BKB Pierce, Strong/Basic/Undispellable, Breakable by Silver Edge, Linken's/Lotus, Pure Damage, Cast Point, BAT, Turn Rate, Lv 1–30 stats & Valve interaction notes.",
      kpi_heroes: "All Heroes",
      kpi_abilities: "Abilities",
      kpi_bkb: "BKB-Piercing",
      kpi_items: "Items & Neutrals",
      loading: "Loading Valve VPK mechanics database…",
      footer_brand: "Dota 2 Mechanics Codex & Interaction Lab",
      footer_disclaimer: "Dota 2 is a registered trademark of Valve Corporation. Not affiliated with or endorsed by Valve.",
      search_heroes: "Search hero or ability (e.g. Axe, Anti-Mage, Black Hole)…",
      search_lab: "Search ability, hero, or mechanic (e.g. stun, silence, Axe, BKB)…",
      search_items: "Search shop or neutral items (e.g. Black King Bar, Silver Edge, Lotus)…",
      all: "All",
      str: "Strength", agi: "Agility", int: "Intelligence", uni: "Universal",
      melee: "Melee", ranged: "Ranged",
      sort_name: "Name A–Z", sort_wr: "Immortal+ WR ↓", sort_ms: "Move Speed ↓", sort_bat: "Lowest BAT ↑", sort_ap: "Fastest Attack Pt ↑", sort_arm: "Base Armor ↓",
      heroes_shown: (n, t) => `Showing ${n} / ${t} heroes`,
      abs_shown: (n, t) => `Matched ${n} / ${t} abilities`,
      items_shown: (n, t) => `Showing ${n} / ${t} items`,
      bkb_cnt: (n) => `BKB ×${n}`,
      back_list: "← Back to All Heroes",
      copy_link: "🔗 Copy Share Link",
      compare_hero: "⚖️ Compare Hero",
      copied: "Share link copied!",
      lvl_calc: "Dynamic Level Stat Calculator",
      stat_hp: "Max HP", stat_mana: "Max Mana", stat_dmg: "Attack Damage", stat_arm: "Armor / Phys Red.",
      stat_ehp: "Physical EHP", stat_aps: "Attacks/s · BAT", stat_ap: "Attack Point", stat_ms: "Move Speed",
      stat_turn: "Turn Rate", stat_rng: "Range / Projectile", stat_vis: "Day / Night Vision", stat_hpr: "Base HP Regen / MR",
      sec_abilities: "⚔️ Abilities 6-Axis Interaction Matrix & Valve Notes",
      sec_talents: "🌳 Talent Tree (Lv 10 / 15 / 20 / 25)",
      cd: "CD", mc: "Mana", cr: "Cast Range", cp: "Cast Point",
      bkb_yes: "🛡️ Pierces BKB", bkb_no: "🛡️ Blocked by BKB", bkb_ally: "🛡️ Pierces Ally BKB",
      disp_strong: "✨ Strong Dispel Only", disp_basic: "✨ Basic Dispel", disp_no: "🔒 Undispellable",
      brk_yes: "🗡️ Breakable", brk_no: "🗡️ Unbreakable",
      lnk_yes: "🔮 Linken's Block", lotus_yes: "🪷 Lotus Reflect",
      dmg_pure: "💎 Pure", dmg_physical: "⚔️ Physical", dmg_magical: "🔮 Magical",
      tag_innate: "🌟 Innate", tag_ult: "👑 Ultimate", tag_scep: "📘 Scepter", tag_shard: "💎 Shard",
      tag_scep_new: "📘 Granted by Scepter", tag_shard_new: "💎 Granted by Shard",
      scep_label: "📘 Aghanim's Scepter: ", shard_label: "💎 Aghanim's Shard: ",
      notes_title: "Valve Official Interaction Notes",
      lab_f_bkb: "🛡️ Pierces BKB", lab_f_strong: "✨ Strong Dispel", lab_f_basic: "✨ Basic Dispel",
      lab_f_undisp: "🔒 Undispellable", lab_f_brk: "🗡️ Breakable", lab_f_lnk: "🔮 Linken's",
      lab_f_lotus: "🪷 Lotus", lab_f_pure: "💎 Pure DMG", lab_f_innate: "🌟 Innate",
      lab_f_scep: "📘 Scepter", lab_f_shard: "💎 Shard", lab_f_chan: "🎯 Channelled",
      lab_reset: "Reset Filters",
      presets: [
        { label: "⚡ BKB-Piercing + Pure DMG", f: ["bkb", "pure"] },
        { label: "🔒 BKB-Piercing + Undispellable", f: ["bkb", "undisp"] },
        { label: "✨ Strong Dispel Only", f: ["strong"] },
        { label: "🗡️ Silver Edge Breakables", f: ["brk"] },
        { label: "🔮 BKB-Piercing Linken's Targets", f: ["bkb", "lnk"] },
      ],
      load_more: (rem) => `Load More (${rem} remaining)`,
      item_shop: "Shop Items", item_neutral: "Neutral Items", item_active: "Active", item_disp: "Dispellable",
      tier: (t) => `Tier ${t} Neutral`,
      recipe: "Recipe",
      cmp_title: "⚖️ Hero Hard Stats & Mechanics Side-by-Side",
      cmp_lv: "Compare Level",
      cmp_bkb_spells: "BKB-Piercing Abilities", cmp_brk_spells: "Breakable Abilities", cmp_strong_spells: "Strong-Dispel Abilities",
      wr_label: "Immortal+ WR",
      empty: "No matches for this filter combination. Try clearing a pill or search term.",
    },
    ru: {
      page_title: "База механик Dota 2 и лаборатория взаимодействий — 128 героев, 745 способностей, БКБ / Развеивание / Истощение",
      brand_title: "Механики Dota 2",
      brand_sub: "Из VPK · Лаборатория",
      back_midway: "← Ярмарка безумия",
      back_midway_short: "На главную Ярмарки безумия",
      nav_heroes: "128 Героев",
      nav_lab: "Лаборатория",
      nav_items: "Предметы",
      nav_compare: "Сравнение",
      kicker: "VALVE PAK01_DIR.VPK LIVE MECHANICS",
      hero_h1: "Энциклопедия механик Dota 2 и фильтр взаимодействий",
      hero_lead: "Данные напрямую из клиента Valve pak01_dir.vpk: мгновенный поиск по 745 способностям — сквозь БКБ, сильное/базовое развеивание, истощение (Silver Edge), Линка, Лотос, чистый урон, анимация, BAT и заметки Valve.",
      kpi_heroes: "Все герои",
      kpi_abilities: "Способности",
      kpi_bkb: "Сквозь БКБ",
      kpi_items: "Предметы",
      loading: "Загрузка базы механик из Valve VPK…",
      footer_brand: "Энциклопедия механик Dota 2",
      footer_disclaimer: "Dota 2 является зарегистрированной торговой маркой Valve Corporation. Неофициальная база сообщества.",
      search_heroes: "Поиск героя или способности (Axe, Invoker, Black Hole)…",
      search_lab: "Поиск способности, героя или механики…",
      search_items: "Поиск предметов и нейтральных артефактов…",
      all: "Все",
      str: "Сила", agi: "Ловкость", int: "Интеллект", uni: "Универсал",
      melee: "Ближний", ranged: "Дальний",
      sort_name: "По имени", sort_wr: "Винрейт ↓", sort_ms: "Скорость ↓", sort_bat: "Мин. BAT ↑", sort_ap: "Анимация ↑", sort_arm: "Броня ↓",
      heroes_shown: (n, t) => `Показано ${n} / ${t} героев`,
      abs_shown: (n, t) => `Найдено ${n} / ${t} способностей`,
      items_shown: (n, t) => `Показано ${n} / ${t} предметов`,
      bkb_cnt: (n) => `БКБ ×${n}`,
      back_list: "← К списку героев",
      copy_link: "🔗 Скопировать ссылку",
      compare_hero: "⚖️ Сравнить героя",
      copied: "Ссылка скопирована!",
      lvl_calc: "Калькулятор статов по уровню",
      stat_hp: "Макс. здоровье", stat_mana: "Макс. мана", stat_dmg: "Урон с руки", stat_arm: "Броня / Физ. блок",
      stat_ehp: "Физ. EHP", stat_aps: "Атак/с · BAT", stat_ap: "Анимация атаки", stat_ms: "Скорость передв.",
      stat_turn: "Скорость поворота", stat_rng: "Дальность / Снаряд", stat_vis: "Обзор день / ночь", stat_hpr: "Реген ХП / Сопр. магии",
      sec_abilities: "⚔️ Матрица взаимодействий способностей и заметки Valve",
      sec_talents: "🌳 Древо талантов (Ур. 10 / 15 / 20 / 25)",
      cd: "КД", mc: "Мана", cr: "Дальность", cp: "Каст-поинт",
      bkb_yes: "🛡️ Сквозь БКБ", bkb_no: "🛡️ Блок БКБ", bkb_ally: "🛡️ На союзника в БКБ",
      disp_strong: "✨ Сильное разв.", disp_basic: "✨ Базовое разв.", disp_no: "🔒 Не развеивается",
      brk_yes: "🗡️ Откл. истощением", brk_no: "🗡️ Не откл. истощ.",
      lnk_yes: "🔮 Блок Линкой", lotus_yes: "🪷 Отраж. Лотосом",
      dmg_pure: "💎 Чистый", dmg_physical: "⚔️ Физический", dmg_magical: "🔮 Магический",
      tag_innate: "🌟 Врождённая", tag_ult: "👑 Ультимейт", tag_scep: "📘 Аганим", tag_shard: "💎 Осколок",
      tag_scep_new: "📘 Даётся Аганимом", tag_shard_new: "💎 Даётся Осколком",
      scep_label: "📘 Aghanim's Scepter: ", shard_label: "💎 Aghanim's Shard: ",
      notes_title: "Официальные заметки Valve",
      lab_f_bkb: "🛡️ Сквозь БКБ", lab_f_strong: "✨ Сильное разв.", lab_f_basic: "✨ Базовое разв.",
      lab_f_undisp: "🔒 Не развеив.", lab_f_brk: "🗡️ Истощение", lab_f_lnk: "🔮 Линка",
      lab_f_lotus: "🪷 Лотос", lab_f_pure: "💎 Чистый урон", lab_f_innate: "🌟 Врождённая",
      lab_f_scep: "📘 Аганим", lab_f_shard: "💎 Осколок", lab_f_chan: "🎯 Прерываемая",
      lab_reset: "Сбросить",
      presets: [
        { label: "⚡ Сквозь БКБ + Чистый урон", f: ["bkb", "pure"] },
        { label: "🔒 Сквозь БКБ + Не развеивается", f: ["bkb", "undisp"] },
        { label: "✨ Только сильное развеивание", f: ["strong"] },
        { label: "🗡️ Отключается Silver Edge", f: ["brk"] },
        { label: "🔮 Сквозь БКБ, но блок Линкой", f: ["bkb", "lnk"] },
      ],
      load_more: (rem) => `Показать ещё (осталось ${rem})`,
      item_shop: "Лавка", item_neutral: "Нейтральные", item_active: "Активные", item_disp: "Развеиваемые",
      tier: (t) => `Разряд ${t}`,
      recipe: "Рецепт",
      cmp_title: "⚖️ Сравнение характеристик и механик героев",
      cmp_lv: "Уровень сравнения",
      cmp_bkb_spells: "Способностей сквозь БКБ", cmp_brk_spells: "Отключаемых истощением", cmp_strong_spells: "Сильное развеивание",
      wr_label: "Винрейт",
      empty: "Нет совпадений по заданным фильтрам. Попробуйте изменить условия.",
    },
  };

  const state = {
    lang: "zh",
    core: null,
    locCache: {},
    heroMap: new Map(),
    abMap: new Map(),
    itemMap: new Map(),
    heroBkbCount: new Map(),
    tab: "heroes",
    heroSlug: null,
    heroLvl: 18,
    // Heroes filter
    hSearch: "",
    hAttr: "all",
    hAtk: "all",
    hSort: "name",
    // Lab filter
    lSearch: "",
    lFlags: new Set(["bkb"]),
    lLimit: 48,
    // Items filter
    iSearch: "",
    iCat: "all",
    // Compare
    cmpA: "axe",
    cmpB: "antimage",
    cmpLvl: 18,
  };

  function detectLang() {
    const qp = new URLSearchParams(location.search).get("lang");
    if (qp && I18N[qp]) return qp;
    const saved = localStorage.getItem("dc_lang");
    if (saved && I18N[saved]) return saved;
    const nav = (navigator.language || "en").toLowerCase();
    if (nav.startsWith("zh")) return "zh";
    if (nav.startsWith("ru")) return "ru";
    return "en";
  }

  function t(key, ...args) {
    const dict = I18N[state.lang] || I18N.en;
    const val = dict[key] ?? I18N.en[key] ?? key;
    return typeof val === "function" ? val(...args) : val;
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function nameOf(obj) {
    if (!obj) return "";
    return obj[state.lang] || obj.en || obj.id || obj.slug || "";
  }

  function toast(msg) {
    const el = document.getElementById("cx-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2200);
  }

  async function ensureLoc(lang) {
    if (state.locCache[lang]) return state.locCache[lang];
    const r = await fetch(`data/loc_${lang}.json?v=489`);
    if (!r.ok) throw new Error(`loc_${lang} HTTP ${r.status}`);
    const data = await r.json();
    state.locCache[lang] = data;
    return data;
  }

  function applyStaticI18n() {
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : state.lang;
    document.title = t("page_title");
    document.querySelectorAll("[data-t]").forEach((el) => {
      const k = el.getAttribute("data-t");
      if (k) el.textContent = t(k);
    });
    document.querySelectorAll(".cx-lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === state.lang);
    });
    // Back hub link preserves language
    const hubHref = state.lang === "en" ? "../en/" : state.lang === "ru" ? "../ru/" : "../";
    const backEl = document.getElementById("cx-back-hub");
    if (backEl) backEl.setAttribute("href", hubHref);
  }

  function calcHeroStats(h, lvl) {
    const s = h.stats;
    const d = Math.max(0, lvl - 1);
    const str = s.str + s.str_g * d;
    const agi = s.agi + s.agi_g * d;
    const intel = s.int + s.int_g * d;
    const hp = Math.round(120 + str * 22);
    const mana = Math.round(75 + intel * 12);
    const armor = s.arm + agi * 0.167;
    const physRed = (0.06 * armor) / (1 + 0.06 * Math.abs(armor));
    const ehp = Math.round(hp / Math.max(0.05, 1 - physRed));
    let mainBonus = 0;
    if (h.attr === "str") mainBonus = str;
    else if (h.attr === "agi") mainBonus = agi;
    else if (h.attr === "int") mainBonus = intel;
    else mainBonus = (str + agi + intel) * 0.45;
    const dmin = Math.round(s.amin + mainBonus);
    const dmax = Math.round(s.amax + mainBonus);
    const ias = 100 + agi;
    const aps = (ias / 100) / Math.max(0.5, s.bat);
    return { str, agi, intel, hp, mana, armor, physRed, ehp, dmin, dmax, aps };
  }

  function renderAbilityBadges(ab) {
    const out = [];
    if (ab.innate) out.push(`<span class="cx-badge tag-innate">${t("tag_innate")}</span>`);
    if (ab.ult) out.push(`<span class="cx-badge tag-ult">${t("tag_ult")}</span>`);
    if (ab.bkb === "yes") out.push(`<span class="cx-badge bkb-yes">${t("bkb_yes")}</span>`);
    else if (ab.bkb === "allies_yes") out.push(`<span class="cx-badge bkb-ally">${t("bkb_ally")}</span>`);
    else if (ab.bkb === "no") out.push(`<span class="cx-badge bkb-no">${t("bkb_no")}</span>`);

    if (ab.dispel === "strong") out.push(`<span class="cx-badge disp-strong">${t("disp_strong")}</span>`);
    else if (ab.dispel === "basic") out.push(`<span class="cx-badge disp-basic">${t("disp_basic")}</span>`);
    else if (ab.dispel === "no") out.push(`<span class="cx-badge disp-no">${t("disp_no")}</span>`);

    if (ab.breakable === "yes") out.push(`<span class="cx-badge brk-yes">${t("brk_yes")}</span>`);
    else if (ab.breakable === "no") out.push(`<span class="cx-badge brk-no">${t("brk_no")}</span>`);

    if (ab.linkens === "yes") out.push(`<span class="cx-badge lnk-yes">${t("lnk_yes")}</span>`);
    if (ab.lotus === "yes") out.push(`<span class="cx-badge lotus-yes">${t("lotus_yes")}</span>`);

    if (ab.dmg === "pure") out.push(`<span class="cx-badge dmg-pure">${t("dmg_pure")}</span>`);
    else if (ab.dmg === "physical") out.push(`<span class="cx-badge dmg-physical">${t("dmg_physical")}</span>`);
    else if (ab.dmg === "magical") out.push(`<span class="cx-badge dmg-magical">${t("dmg_magical")}</span>`);

    if (ab.scep_new) out.push(`<span class="cx-badge tag-scep">${t("tag_scep_new")}</span>`);
    else if (ab.scep) out.push(`<span class="cx-badge tag-scep">${t("tag_scep")}</span>`);
    if (ab.shard_new) out.push(`<span class="cx-badge tag-shard">${t("tag_shard_new")}</span>`);
    else if (ab.shard) out.push(`<span class="cx-badge tag-shard">${t("tag_shard")}</span>`);

    return `<div class="cx-badges">${out.join("")}</div>`;
  }

  function renderHeroesView() {
    const q = state.hSearch.trim().toLowerCase();
    let list = state.core.heroes.filter((h) => {
      if (state.hAttr !== "all" && h.attr !== state.hAttr) return false;
      if (state.hAtk !== "all" && h.atk.toLowerCase() !== state.hAtk) return false;
      if (!q) return true;
      if (
        h.zh.toLowerCase().includes(q) ||
        h.en.toLowerCase().includes(q) ||
        h.ru.toLowerCase().includes(q) ||
        h.slug.includes(q)
      ) return true;
      // Also match any of the hero's ability names!
      return h.abilities.some((aid) => {
        const ab = state.abMap.get(aid);
        return ab && (ab.zh.toLowerCase().includes(q) || ab.en.toLowerCase().includes(q) || ab.ru.toLowerCase().includes(q));
      });
    });

    list = list.slice().sort((a, b) => {
      if (state.hSort === "wr") return (b.wr || 0) - (a.wr || 0);
      if (state.hSort === "ms") return b.stats.ms - a.stats.ms;
      if (state.hSort === "bat") return a.stats.bat - b.stats.bat;
      if (state.hSort === "ap") return a.stats.ap - b.stats.ap;
      if (state.hSort === "arm") return b.stats.arm - a.stats.arm;
      return nameOf(a).localeCompare(nameOf(b));
    });

    const cards = list.map((h) => {
      const bkbN = state.heroBkbCount.get(h.slug) || 0;
      const wrCls = h.wr >= 51 ? "hi" : h.wr < 48.5 ? "lo" : "";
      return `
        <article class="cx-hero-card" data-open-hero="${esc(h.slug)}" tabindex="0" role="button">
          <div class="cx-hero-thumb">
            <img src="${esc(h.img)}" alt="${esc(nameOf(h))}" loading="lazy" width="256" height="144">
            <span class="cx-attr-dot ${h.attr}">${t(h.attr)}</span>
            <span class="cx-wr-pill ${wrCls}">${h.wr.toFixed(1)}%</span>
          </div>
          <div class="cx-hero-card-body">
            <div class="cx-hero-name">${esc(nameOf(h))}</div>
            <div class="cx-hero-sub">
              <span>${t(h.atk.toLowerCase())} · MS ${h.stats.ms}</span>
              <span>BAT ${h.stats.bat}</span>
            </div>
            <div class="cx-hero-mini-stats">
              <span class="cx-mini-chip">AP ${h.stats.ap}s</span>
              <span class="cx-mini-chip">TR ${h.stats.turn}</span>
              ${bkbN > 0 ? `<span class="cx-mini-chip bkb">${t("bkb_cnt", bkbN)}</span>` : ""}
            </div>
          </div>
        </article>`;
    }).join("");

    return `
      <div class="cx-toolbar">
        <div class="cx-search-wrap">
          <span class="cx-search-ico">🔍</span>
          <input type="search" id="h-search" class="cx-search-input" value="${esc(state.hSearch)}" placeholder="${esc(t("search_heroes"))}">
        </div>
        <div class="cx-pill-group">
          ${["all", "str", "agi", "int", "uni"].map((a) => `
            <button type="button" class="cx-pill attr-${a} ${state.hAttr === a ? "is-active" : ""}" data-hattr="${a}">${t(a)}</button>
          `).join("")}
        </div>
        <div class="cx-pill-group">
          ${["all", "melee", "ranged"].map((a) => `
            <button type="button" class="cx-pill ${state.hAtk === a ? "is-active" : ""}" data-hatk="${a}">${t(a)}</button>
          `).join("")}
        </div>
        <select id="h-sort" class="cx-select" aria-label="Sort">
          ${["name", "wr", "ms", "bat", "ap", "arm"].map((sk) => `
            <option value="${sk}" ${state.hSort === sk ? "selected" : ""}>${t("sort_" + sk)}</option>
          `).join("")}
        </select>
        <span class="cx-count-tag">${t("heroes_shown", list.length, state.core.heroes.length)}</span>
      </div>
      ${list.length ? `<div class="cx-hero-grid">${cards}</div>` : `<div class="cx-loading">${esc(t("empty"))}</div>`}
    `;
  }

  function renderHeroDossier(slug) {
    const h = state.heroMap.get(slug);
    if (!h) return renderHeroesView();
    const loc = state.locCache[state.lang] || { ab: {}, ta: {} };
    const st = calcHeroStats(h, state.heroLvl);
    const s = h.stats;

    const abCards = h.abilities.map((aid) => {
      const ab = state.abMap.get(aid);
      if (!ab) return "";
      const l = loc.ab[aid] || {};
      const meta = [];
      if (ab.cd) meta.push(`<span>⏱️ ${t("cd")}: <strong>${esc(ab.cd.replace(/\s+/g, " / "))}</strong></span>`);
      if (ab.mc) meta.push(`<span>💧 ${t("mc")}: <strong>${esc(ab.mc.replace(/\s+/g, " / "))}</strong></span>`);
      if (ab.cr && ab.cr !== "0") meta.push(`<span>🎯 ${t("cr")}: <strong>${esc(ab.cr.replace(/\s+/g, " / "))}</strong></span>`);
      if (ab.cp) meta.push(`<span>⚡ ${t("cp")}: <strong>${esc(ab.cp)}s</strong></span>`);

      const valsHtml = (ab.vals || []).length ? `
        <div class="cx-val-grid">
          ${ab.vals.map((vr) => {
            const label = (l.vl && l.vl[vr.k]) || vr.k.replace(/_/g, " ");
            return `<div class="cx-val-item"><span class="cx-val-k" title="${esc(vr.k)}">${esc(label)}</span><span class="cx-val-v">${esc(vr.v.replace(/\s+/g, " / "))}</span></div>`;
          }).join("")}
        </div>` : "";

      const scepHtml = l.s ? `<div class="cx-upgrade-box scep"><strong>${t("scep_label")}</strong>${esc(l.s)}</div>` : "";
      const shardHtml = l.sh ? `<div class="cx-upgrade-box shard"><strong>${t("shard_label")}</strong>${esc(l.sh)}</div>` : "";
      const notesHtml = (l.n && l.n.length) ? `
        <div class="cx-notes-box">
          <div class="cx-notes-title">📌 ${t("notes_title")} (${l.n.length})</div>
          <ul>${l.n.map((line) => `<li>${esc(line)}</li>`).join("")}</ul>
        </div>` : "";

      return `
        <article class="cx-ab-card ${ab.ult ? "is-ult" : ""} ${ab.innate ? "is-innate" : ""}">
          <div class="cx-ab-head">
            <img src="${esc(ab.icon)}" alt="${esc(nameOf(ab))}" class="cx-ab-icon" loading="lazy" onerror="this.style.opacity=0.25">
            <div class="cx-ab-title-wrap">
              <div class="cx-ab-name-row">
                <span class="cx-ab-name">${esc(nameOf(ab))}</span>
                ${state.lang !== "en" ? `<span style="font-size:12px;color:var(--text-dim)">${esc(ab.en)}</span>` : ""}
              </div>
              ${meta.length ? `<div class="cx-ab-meta">${meta.join("")}</div>` : ""}
              ${renderAbilityBadges(ab)}
            </div>
          </div>
          ${l.d ? `<p class="cx-ab-desc">${esc(l.d)}</p>` : ""}
          ${valsHtml}
          ${scepHtml}
          ${shardHtml}
          ${notesHtml}
        </article>`;
    }).join("");

    // Talents paired [0,1]=Lv10, [2,3]=Lv15, [4,5]=Lv20, [6,7]=Lv25 (display Lv25 top -> Lv10 bottom)
    const tRows = [];
    const lvls = [25, 20, 15, 10];
    for (let i = 0; i < 4; i++) {
      const idx = (3 - i) * 2;
      const rightId = h.talents[idx];
      const leftId = h.talents[idx + 1];
      if (!leftId && !rightId) continue;
      tRows.push(`
        <div class="cx-talent-row">
          <div class="cx-talent-cell left">${esc((loc.ta && loc.ta[leftId]) || leftId || "—")}</div>
          <div class="cx-talent-lv">Lv ${lvls[i]}</div>
          <div class="cx-talent-cell">${esc((loc.ta && loc.ta[rightId]) || rightId || "—")}</div>
        </div>`);
    }

    return `
      <div class="cx-dossier-top">
        <button type="button" class="cx-btn" id="dossier-back">${t("back_list")}</button>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="cx-btn" id="dossier-cmp" data-cmp-hero="${esc(h.slug)}">${t("compare_hero")}</button>
          <button type="button" class="cx-btn primary" id="dossier-copy">${t("copy_link")}</button>
        </div>
      </div>

      <section class="cx-dossier-hero">
        <div class="cx-dossier-portrait">
          <img src="${esc(h.img)}" alt="${esc(nameOf(h))}" width="280" height="157">
          <div class="cx-dossier-attr-bar">
            <div class="cx-attr-box ${h.attr === "str" ? "is-primary" : ""}">
              <small style="color:var(--str)">STR</small>
              <strong>${s.str}</strong>
              <em>+${s.str_g}/lv</em>
            </div>
            <div class="cx-attr-box ${h.attr === "agi" ? "is-primary" : ""}">
              <small style="color:var(--agi)">AGI</small>
              <strong>${s.agi}</strong>
              <em>+${s.agi_g}/lv</em>
            </div>
            <div class="cx-attr-box ${h.attr === "int" ? "is-primary" : ""}">
              <small style="color:var(--int)">INT</small>
              <strong>${s.int}</strong>
              <em>+${s.int_g}/lv</em>
            </div>
          </div>
        </div>

        <div>
          <div class="cx-dossier-head">
            <div>
              <h2 class="cx-dossier-title">
                ${esc(nameOf(h))}
                <span class="cx-attr-dot ${h.attr}" style="position:static">${t(h.attr)}</span>
              </h2>
              <div class="cx-dossier-alt">${esc(h.en)} · ${t(h.atk.toLowerCase())} · ${t("wr_label")}: <strong style="color:${h.wr >= 50 ? "var(--ok)" : "#fb7185"}">${h.wr.toFixed(1)}%</strong></div>
            </div>
          </div>
          <div class="cx-role-tags">
            ${h.roles.map((r) => `<span class="cx-role-tag">${esc(r)}</span>`).join("")}
          </div>

          <div class="cx-lvl-panel">
            <div class="cx-lvl-head">
              <strong>📈 ${t("lvl_calc")}: Lv <span id="lvl-val">${state.heroLvl}</span></strong>
              <input type="range" id="lvl-slider" class="cx-lvl-slider" min="1" max="30" value="${state.heroLvl}">
              <div class="cx-lvl-presets">
                ${[1, 6, 12, 18, 25, 30].map((lv) => `<button type="button" class="${state.heroLvl === lv ? "is-active" : ""}" data-set-lvl="${lv}">${lv}</button>`).join("")}
              </div>
            </div>
            <div class="cx-stat-grid" id="dossier-stat-grid">
              <div class="cx-stat-cell"><span>${t("stat_hp")}</span><strong class="green">${st.hp.toLocaleString()}</strong></div>
              <div class="cx-stat-cell"><span>${t("stat_mana")}</span><strong class="blue">${st.mana.toLocaleString()}</strong></div>
              <div class="cx-stat-cell"><span>${t("stat_dmg")}</span><strong class="gold">${st.dmin}–${st.dmax}</strong></div>
              <div class="cx-stat-cell"><span>${t("stat_arm")}</span><strong>${st.armor.toFixed(1)} (${(st.physRed * 100).toFixed(1)}%)</strong></div>
              <div class="cx-stat-cell"><span>${t("stat_ehp")}</span><strong>${st.ehp.toLocaleString()}</strong></div>
              <div class="cx-stat-cell"><span>${t("stat_aps")}</span><strong>${st.aps.toFixed(2)}/s · ${s.bat}</strong></div>
              <div class="cx-stat-cell"><span>${t("stat_ap")}</span><strong>${s.ap}s</strong></div>
              <div class="cx-stat-cell"><span>${t("stat_ms")}</span><strong>${s.ms}</strong></div>
              <div class="cx-stat-cell"><span>${t("stat_turn")}</span><strong>${s.turn}</strong></div>
              <div class="cx-stat-cell"><span>${t("stat_rng")}</span><strong>${s.rng}${s.proj ? " / " + s.proj : ""}</strong></div>
              <div class="cx-stat-cell"><span>${t("stat_vis")}</span><strong>${s.day} / ${s.night}</strong></div>
              <div class="cx-stat-cell"><span>${t("stat_hpr")}</span><strong>+${s.hpr} · ${s.mr}%</strong></div>
            </div>
          </div>
        </div>
      </section>

      <h3 class="cx-sec-title">${t("sec_abilities")}</h3>
      <div class="cx-ab-list">${abCards}</div>

      ${tRows.length ? `<h3 class="cx-sec-title">${t("sec_talents")}</h3><div class="cx-talent-tree">${tRows.join("")}</div>` : ""}
    `;
  }

  function matchLabFlag(ab, flag) {
    if (flag === "bkb") return ab.bkb === "yes";
    if (flag === "strong") return ab.dispel === "strong";
    if (flag === "basic") return ab.dispel === "basic";
    if (flag === "undisp") return ab.dispel === "no";
    if (flag === "brk") return ab.breakable === "yes";
    if (flag === "lnk") return ab.linkens === "yes";
    if (flag === "lotus") return ab.lotus === "yes";
    if (flag === "pure") return ab.dmg === "pure";
    if (flag === "innate") return !!ab.innate;
    if (flag === "scep") return !!ab.scep;
    if (flag === "shard") return !!ab.shard;
    if (flag === "chan") return (ab.beh || []).includes("channelled");
    return true;
  }

  function renderLabView() {
    const loc = state.locCache[state.lang] || { ab: {} };
    const q = state.lSearch.trim().toLowerCase();
    const activeFlags = Array.from(state.lFlags);

    const matched = state.core.abilities.filter((ab) => {
      for (const fl of activeFlags) {
        if (!matchLabFlag(ab, fl)) return false;
      }
      if (!q) return true;
      const h = state.heroMap.get(ab.hero);
      const l = loc.ab[ab.id] || {};
      const blob = `${ab.zh} ${ab.en} ${ab.ru} ${h ? h.zh + " " + h.en : ""} ${l.d || ""} ${(l.n || []).join(" ")}`.toLowerCase();
      return blob.includes(q);
    });

    const flagDefs = [
      ["bkb", "lab_f_bkb"],
      ["strong", "lab_f_strong"],
      ["basic", "lab_f_basic"],
      ["undisp", "lab_f_undisp"],
      ["brk", "lab_f_brk"],
      ["lnk", "lab_f_lnk"],
      ["lotus", "lab_f_lotus"],
      ["pure", "lab_f_pure"],
      ["innate", "lab_f_innate"],
      ["scep", "lab_f_scep"],
      ["shard", "lab_f_shard"],
      ["chan", "lab_f_chan"],
    ];

    const slice = matched.slice(0, state.lLimit);
    const cards = slice.map((ab) => {
      const h = state.heroMap.get(ab.hero);
      const l = loc.ab[ab.id] || {};
      const meta = [];
      if (ab.cd) meta.push(`⏱️ ${ab.cd.replace(/\s+/g, "/")}`);
      if (ab.mc) meta.push(`💧 ${ab.mc.replace(/\s+/g, "/")}`);
      if (ab.cp) meta.push(`⚡ ${ab.cp}s`);
      return `
        <article class="cx-lab-card">
          <div class="cx-ab-head">
            <img src="${esc(ab.icon)}" alt="${esc(nameOf(ab))}" class="cx-ab-icon" style="width:48px;height:48px" loading="lazy" onerror="this.style.opacity=0.25">
            <div class="cx-ab-title-wrap">
              <div class="cx-ab-name-row">
                <span class="cx-ab-name" style="font-size:15px">${esc(nameOf(ab))}</span>
                ${h ? `<button type="button" class="cx-ab-hero-link" data-open-hero="${esc(h.slug)}">${esc(nameOf(h))} →</button>` : ""}
              </div>
              ${meta.length ? `<div class="cx-ab-meta" style="margin-top:4px">${meta.join(" · ")}</div>` : ""}
            </div>
          </div>
          ${renderAbilityBadges(ab)}
          ${l.d ? `<p class="cx-ab-desc" style="margin-top:4px;font-size:12.5px">${esc(l.d.length > 220 ? l.d.slice(0, 220) + "…" : l.d)}</p>` : ""}
          ${(l.n && l.n.length) ? `<div class="cx-notes-box" style="margin-top:2px;padding:7px 10px"><ul><li>${esc(l.n[0])}</li></ul></div>` : ""}
        </article>`;
    }).join("");

    const presets = (I18N[state.lang] || I18N.en).presets;
    return `
      <div class="cx-lab-presets">
        ${presets.map((p, idx) => `<button type="button" class="cx-preset-btn" data-preset="${idx}">${esc(p.label)}</button>`).join("")}
        <button type="button" class="cx-btn" id="lab-copy" style="margin-left:auto">${t("copy_link")}</button>
      </div>
      <div class="cx-toolbar">
        <div class="cx-search-wrap">
          <span class="cx-search-ico">🔍</span>
          <input type="search" id="l-search" class="cx-search-input" value="${esc(state.lSearch)}" placeholder="${esc(t("search_lab"))}">
        </div>
        <button type="button" class="cx-btn" id="lab-reset">${t("lab_reset")}</button>
        <span class="cx-count-tag">${t("abs_shown", matched.length, state.core.abilities.length)}</span>
        <div class="cx-lab-filters">
          ${flagDefs.map(([fk, tk]) => `
            <button type="button" class="cx-pill ${state.lFlags.has(fk) ? "is-active" : ""}" data-lflag="${fk}">${t(tk)}</button>
          `).join("")}
        </div>
      </div>
      ${matched.length ? `
        <div class="cx-lab-grid">${cards}</div>
        ${matched.length > state.lLimit ? `<button type="button" class="cx-btn primary cx-load-more" id="lab-more">${t("load_more", matched.length - state.lLimit)}</button>` : ""}
      ` : `<div class="cx-loading">${esc(t("empty"))}</div>`}
    `;
  }

  function renderItemsView() {
    const loc = state.locCache[state.lang] || { it: {} };
    const q = state.iSearch.trim().toLowerCase();
    const list = state.core.items.filter((it) => {
      if (state.iCat === "shop" && it.ntier > 0) return false;
      if (state.iCat === "neutral" && it.ntier === 0) return false;
      if (state.iCat === "active" && (it.beh || []).includes("passive")) return false;
      if (state.iCat === "disp" && it.dispel !== "basic" && it.dispel !== "strong") return false;
      if (!q) return true;
      const l = loc.it[it.id] || {};
      return `${it.zh} ${it.en} ${it.ru} ${it.k} ${l.d || ""}`.toLowerCase().includes(q);
    });

    const cards = list.map((it) => {
      const l = loc.it[it.id] || {};
      const meta = [];
      if (it.cd) meta.push(`⏱️ ${it.cd}`);
      if (it.mc) meta.push(`💧 ${it.mc}`);
      if (it.cr && it.cr !== "0") meta.push(`🎯 ${it.cr}`);
      const comps = (it.comps || []).map((cid) => {
        const cObj = state.itemMap.get(cid);
        const ck = cid.replace(/^item_/, "");
        const cn = cObj ? nameOf(cObj) : ck;
        return `<span class="cx-recipe-chip"><img src="https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/items/${esc(ck)}.png" alt="" loading="lazy">${esc(cn)}</span>`;
      });
      if (it.rcost > 0) comps.push(`<span class="cx-recipe-chip">📜 ${t("recipe")} ${it.rcost}g</span>`);

      return `
        <article class="cx-item-card">
          <div class="cx-item-head">
            <img src="${esc(it.icon)}" alt="${esc(nameOf(it))}" class="cx-item-icon" loading="lazy" onerror="this.style.opacity=0.25">
            <div style="flex:1;min-width:0">
              <div class="cx-ab-name" style="font-size:14.5px">${esc(nameOf(it))}</div>
              <div style="display:flex;gap:8px;align-items:center;margin-top:3px;flex-wrap:wrap">
                ${it.cost > 0 ? `<span class="cx-item-cost">🪙 ${it.cost.toLocaleString()}</span>` : ""}
                ${it.ntier > 0 ? `<span class="cx-badge tag-shard" style="padding:1px 7px;font-size:10.5px">${t("tier", it.ntier)}</span>` : ""}
                ${it.dispel === "basic" ? `<span class="cx-badge disp-basic" style="padding:1px 7px;font-size:10.5px">${t("disp_basic")}</span>` : ""}
                ${it.dispel === "strong" ? `<span class="cx-badge disp-strong" style="padding:1px 7px;font-size:10.5px">${t("disp_strong")}</span>` : ""}
                ${it.dispel === "no" ? `<span class="cx-badge disp-no" style="padding:1px 7px;font-size:10.5px">${t("disp_no")}</span>` : ""}
              </div>
              ${meta.length ? `<div class="cx-ab-meta" style="margin-top:4px;font-size:11.5px">${meta.join(" · ")}</div>` : ""}
            </div>
          </div>
          ${l.d ? `<p class="cx-ab-desc" style="margin-top:2px;font-size:12.5px">${esc(l.d.length > 260 ? l.d.slice(0, 260) + "…" : l.d)}</p>` : ""}
          ${comps.length ? `<div class="cx-recipe-row">${comps.join("")}</div>` : ""}
        </article>`;
    }).join("");

    return `
      <div class="cx-toolbar">
        <div class="cx-search-wrap">
          <span class="cx-search-ico">🔍</span>
          <input type="search" id="i-search" class="cx-search-input" value="${esc(state.iSearch)}" placeholder="${esc(t("search_items"))}">
        </div>
        <div class="cx-pill-group">
          ${[["all", "all"], ["shop", "item_shop"], ["neutral", "item_neutral"], ["active", "item_active"], ["disp", "item_disp"]].map(([ck, tk]) => `
            <button type="button" class="cx-pill ${state.iCat === ck ? "is-active" : ""}" data-icat="${ck}">${t(tk)}</button>
          `).join("")}
        </div>
        <span class="cx-count-tag">${t("items_shown", list.length, state.core.items.length)}</span>
      </div>
      ${list.length ? `<div class="cx-item-grid">${cards}</div>` : `<div class="cx-loading">${esc(t("empty"))}</div>`}
    `;
  }

  function renderCompareView() {
    const hA = state.heroMap.get(state.cmpA) || state.core.heroes[0];
    const hB = state.heroMap.get(state.cmpB) || state.core.heroes[1];
    const sA = calcHeroStats(hA, state.cmpLvl);
    const sB = calcHeroStats(hB, state.cmpLvl);

    const countFlag = (h, fn) => h.abilities.filter((id) => { const a = state.abMap.get(id); return a && fn(a); }).length;
    const rows = [
      [t("wr_label"), `${hA.wr.toFixed(1)}%`, `${hB.wr.toFixed(1)}%`, hA.wr > hB.wr ? 1 : hB.wr > hA.wr ? 2 : 0],
      [t("stat_hp"), sA.hp.toLocaleString(), sB.hp.toLocaleString(), sA.hp > sB.hp ? 1 : sB.hp > sA.hp ? 2 : 0],
      [t("stat_mana"), sA.mana.toLocaleString(), sB.mana.toLocaleString(), sA.mana > sB.mana ? 1 : sB.mana > sA.mana ? 2 : 0],
      [t("stat_dmg"), `${sA.dmin}–${sA.dmax}`, `${sB.dmin}–${sB.dmax}`, (sA.dmin + sA.dmax) > (sB.dmin + sB.dmax) ? 1 : 2],
      [t("stat_arm"), `${sA.armor.toFixed(1)}`, `${sB.armor.toFixed(1)}`, sA.armor > sB.armor ? 1 : 2],
      [t("stat_ehp"), sA.ehp.toLocaleString(), sB.ehp.toLocaleString(), sA.ehp > sB.ehp ? 1 : 2],
      [t("stat_ms"), `${hA.stats.ms}`, `${hB.stats.ms}`, hA.stats.ms > hB.stats.ms ? 1 : hB.stats.ms > hA.stats.ms ? 2 : 0],
      ["BAT", `${hA.stats.bat}`, `${hB.stats.bat}`, hA.stats.bat < hB.stats.bat ? 1 : hB.stats.bat < hA.stats.bat ? 2 : 0],
      [t("stat_ap"), `${hA.stats.ap}s`, `${hB.stats.ap}s`, hA.stats.ap < hB.stats.ap ? 1 : hB.stats.ap < hA.stats.ap ? 2 : 0],
      [t("stat_turn"), `${hA.stats.turn}`, `${hB.stats.turn}`, hA.stats.turn > hB.stats.turn ? 1 : hB.stats.turn > hA.stats.turn ? 2 : 0],
      [t("stat_vis"), `${hA.stats.day} / ${hA.stats.night}`, `${hB.stats.day} / ${hB.stats.night}`, (hA.stats.day + hA.stats.night) > (hB.stats.day + hB.stats.night) ? 1 : (hB.stats.day + hB.stats.night) > (hA.stats.day + hA.stats.night) ? 2 : 0],
      [t("cmp_bkb_spells"), countFlag(hA, (a) => a.bkb === "yes"), countFlag(hB, (a) => a.bkb === "yes"), 0],
      [t("cmp_brk_spells"), countFlag(hA, (a) => a.breakable === "yes"), countFlag(hB, (a) => a.breakable === "yes"), 0],
      [t("cmp_strong_spells"), countFlag(hA, (a) => a.dispel === "strong"), countFlag(hB, (a) => a.dispel === "strong"), 0],
    ];

    const opts = (sel) => state.core.heroes.map((h) => `<option value="${esc(h.slug)}" ${h.slug === sel ? "selected" : ""}>${esc(nameOf(h))} (${esc(h.en)})</option>`).join("");

    return `
      <h2 class="cx-sec-title" style="margin-top:4px">${t("cmp_title")}</h2>
      <div class="cx-cmp-pickers">
        <div style="display:flex;align-items:center;gap:10px">
          <img src="${esc(hA.img)}" alt="" style="width:76px;height:43px;border-radius:8px;object-fit:cover;border:1px solid var(--border-strong);cursor:pointer" data-open-hero="${esc(hA.slug)}">
          <select id="cmp-a" class="cx-select" style="flex:1">${opts(hA.slug)}</select>
        </div>
        <div class="cx-cmp-vs">VS</div>
        <div style="display:flex;align-items:center;gap:10px">
          <select id="cmp-b" class="cx-select" style="flex:1">${opts(hB.slug)}</select>
          <img src="${esc(hB.img)}" alt="" style="width:76px;height:43px;border-radius:8px;object-fit:cover;border:1px solid var(--border-strong);cursor:pointer" data-open-hero="${esc(hB.slug)}">
        </div>
      </div>

      <div class="cx-toolbar" style="justify-content:center">
        <strong>${t("cmp_lv")}: Lv ${state.cmpLvl}</strong>
        <input type="range" id="cmp-lvl" class="cx-lvl-slider" style="max-width:300px" min="1" max="30" value="${state.cmpLvl}">
        <div class="cx-lvl-presets">
          ${[1, 6, 12, 18, 25, 30].map((lv) => `<button type="button" class="${state.cmpLvl === lv ? "is-active" : ""}" data-cmplvl="${lv}">${lv}</button>`).join("")}
        </div>
      </div>

      <table class="cx-cmp-table">
        <thead>
          <tr>
            <th style="text-align:right">${esc(nameOf(hA))}</th>
            <th style="text-align:center">Lv ${state.cmpLvl}</th>
            <th style="text-align:left">${esc(nameOf(hB))}</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(([lbl, va, vb, w]) => `
            <tr>
              <td class="${w === 1 ? "cx-win" : ""}">${esc(va)}</td>
              <td>${esc(lbl)}</td>
              <td class="${w === 2 ? "cx-win" : ""}">${esc(vb)}</td>
            </tr>`).join("")}
        </tbody>
      </table>
    `;
  }

  function render() {
    if (!state.core) return;
    applyStaticI18n();

    // Update nav active states
    document.querySelectorAll(".cx-nav-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.tab === state.tab);
    });
    // Compact hero banner when inside a hero dossier
    const banner = document.getElementById("cx-hero-banner");
    if (banner) banner.style.display = (state.tab === "heroes" && state.heroSlug) ? "none" : "";

    const view = document.getElementById("cx-view");
    if (!view) return;
    if (state.tab === "heroes") {
      view.innerHTML = state.heroSlug ? renderHeroDossier(state.heroSlug) : renderHeroesView();
    } else if (state.tab === "lab") {
      view.innerHTML = renderLabView();
    } else if (state.tab === "items") {
      view.innerHTML = renderItemsView();
    } else if (state.tab === "compare") {
      view.innerHTML = renderCompareView();
    }
    bindViewEvents();
  }

  function syncHash() {
    let h = "#heroes";
    if (state.tab === "heroes" && state.heroSlug) h = `#hero/${state.heroSlug}`;
    else if (state.tab === "lab") {
      const f = Array.from(state.lFlags).join(",");
      h = f ? `#lab/${f}` : "#lab";
    } else if (state.tab === "items") h = "#items";
    else if (state.tab === "compare") h = `#compare/${state.cmpA}/${state.cmpB}`;
    if (location.hash !== h) history.replaceState(null, "", h);
  }

  function parseHash() {
    const raw = (location.hash || "#heroes").replace(/^#\/?/, "");
    const parts = raw.split("/").filter(Boolean);
    const head = parts[0] || "heroes";
    if (head === "hero" && parts[1] && state.heroMap.has(parts[1])) {
      state.tab = "heroes";
      state.heroSlug = parts[1];
    } else if (head === "lab") {
      state.tab = "lab";
      state.heroSlug = null;
      if (parts[1]) {
        state.lFlags = new Set(parts[1].split(",").filter(Boolean));
      }
    } else if (head === "items") {
      state.tab = "items";
      state.heroSlug = null;
    } else if (head === "compare") {
      state.tab = "compare";
      state.heroSlug = null;
      if (parts[1] && state.heroMap.has(parts[1])) state.cmpA = parts[1];
      if (parts[2] && state.heroMap.has(parts[2])) state.cmpB = parts[2];
    } else {
      state.tab = "heroes";
      state.heroSlug = null;
    }
  }

  function bindViewEvents() {
    const view = document.getElementById("cx-view");
    if (!view) return;

    // Open Hero Dossier
    view.querySelectorAll("[data-open-hero]").forEach((el) => {
      const open = () => {
        state.tab = "heroes";
        state.heroSlug = el.dataset.openHero;
        syncHash();
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
      el.addEventListener("click", open);
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });

    // Heroes filters
    const hs = document.getElementById("h-search");
    if (hs) hs.addEventListener("input", () => {
      const pos = hs.selectionStart;
      state.hSearch = hs.value;
      render();
      const el = document.getElementById("h-search");
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
    });
    view.querySelectorAll("[data-hattr]").forEach((b) => b.addEventListener("click", () => { state.hAttr = b.dataset.hattr; render(); }));
    view.querySelectorAll("[data-hatk]").forEach((b) => b.addEventListener("click", () => { state.hAtk = b.dataset.hatk; render(); }));
    const hsort = document.getElementById("h-sort");
    if (hsort) hsort.addEventListener("change", () => { state.hSort = hsort.value; render(); });

    // Dossier events
    const dBack = document.getElementById("dossier-back");
    if (dBack) dBack.addEventListener("click", () => { state.heroSlug = null; syncHash(); render(); });
    const dCopy = document.getElementById("dossier-copy");
    if (dCopy) dCopy.addEventListener("click", () => {
      navigator.clipboard?.writeText(location.href).catch(() => {});
      toast(t("copied"));
    });
    const dCmp = document.getElementById("dossier-cmp");
    if (dCmp) dCmp.addEventListener("click", () => {
      state.cmpA = dCmp.dataset.cmpHero;
      if (state.cmpB === state.cmpA) state.cmpB = state.cmpA === "axe" ? "antimage" : "axe";
      state.tab = "compare";
      state.heroSlug = null;
      syncHash();
      render();
    });
    const lvlS = document.getElementById("lvl-slider");
    if (lvlS) lvlS.addEventListener("input", () => { state.heroLvl = Number(lvlS.value); render(); });
    view.querySelectorAll("[data-set-lvl]").forEach((b) => b.addEventListener("click", () => { state.heroLvl = Number(b.dataset.setLvl); render(); }));

    // Lab events
    const ls = document.getElementById("l-search");
    if (ls) ls.addEventListener("input", () => {
      const pos = ls.selectionStart;
      state.lSearch = ls.value;
      state.lLimit = 48;
      render();
      const el = document.getElementById("l-search");
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
    });
    view.querySelectorAll("[data-lflag]").forEach((b) => b.addEventListener("click", () => {
      const fk = b.dataset.lflag;
      if (state.lFlags.has(fk)) state.lFlags.delete(fk); else state.lFlags.add(fk);
      state.lLimit = 48;
      syncHash();
      render();
    }));
    view.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => {
      const p = (I18N[state.lang] || I18N.en).presets[Number(b.dataset.preset)];
      if (p) {
        state.lFlags = new Set(p.f);
        state.lSearch = "";
        state.lLimit = 48;
        syncHash();
        render();
      }
    }));
    const lReset = document.getElementById("lab-reset");
    if (lReset) lReset.addEventListener("click", () => { state.lFlags.clear(); state.lSearch = ""; state.lLimit = 48; syncHash(); render(); });
    const lCopy = document.getElementById("lab-copy");
    if (lCopy) lCopy.addEventListener("click", () => {
      navigator.clipboard?.writeText(location.href).catch(() => {});
      toast(t("copied"));
    });
    const lMore = document.getElementById("lab-more");
    if (lMore) lMore.addEventListener("click", () => { state.lLimit += 60; render(); });

    // Items events
    const is = document.getElementById("i-search");
    if (is) is.addEventListener("input", () => {
      const pos = is.selectionStart;
      state.iSearch = is.value;
      render();
      const el = document.getElementById("i-search");
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
    });
    view.querySelectorAll("[data-icat]").forEach((b) => b.addEventListener("click", () => { state.iCat = b.dataset.icat; render(); }));

    // Compare events
    const cmpA = document.getElementById("cmp-a");
    const cmpB = document.getElementById("cmp-b");
    if (cmpA) cmpA.addEventListener("change", () => { state.cmpA = cmpA.value; syncHash(); render(); });
    if (cmpB) cmpB.addEventListener("change", () => { state.cmpB = cmpB.value; syncHash(); render(); });
    const cmpLvl = document.getElementById("cmp-lvl");
    if (cmpLvl) cmpLvl.addEventListener("input", () => { state.cmpLvl = Number(cmpLvl.value); render(); });
    view.querySelectorAll("[data-cmplvl]").forEach((b) => b.addEventListener("click", () => { state.cmpLvl = Number(b.dataset.cmplvl); render(); }));
  }

  async function init() {
    state.lang = detectLang();
    applyStaticI18n();

    // Header navigation bindings
    document.querySelectorAll(".cx-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tab = btn.dataset.tab;
        if (state.tab === "heroes") state.heroSlug = null;
        syncHash();
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
    document.querySelectorAll(".cx-lang-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const nl = btn.dataset.lang;
        if (!I18N[nl] || nl === state.lang) return;
        state.lang = nl;
        localStorage.setItem("dc_lang", nl);
        await ensureLoc(nl);
        render();
      });
    });
    document.getElementById("cx-brand-link")?.addEventListener("click", (e) => {
      e.preventDefault();
      state.tab = "heroes";
      state.heroSlug = null;
      syncHash();
      render();
    });
    window.addEventListener("hashchange", () => { parseHash(); render(); });

    try {
      const [coreRes, locData] = await Promise.all([
        fetch("data/codex_core.json?v=489").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
        ensureLoc(state.lang),
      ]);
      state.core = coreRes;
      state.locCache[state.lang] = locData;

      for (const h of coreRes.heroes) state.heroMap.set(h.slug, h);
      for (const a of coreRes.abilities) {
        state.abMap.set(a.id, a);
        if (a.bkb === "yes") state.heroBkbCount.set(a.hero, (state.heroBkbCount.get(a.hero) || 0) + 1);
      }
      for (const it of coreRes.items) state.itemMap.set(it.id, it);

      const kH = document.getElementById("kpi-heroes");
      const kA = document.getElementById("kpi-abilities");
      const kB = document.getElementById("kpi-bkb");
      const kI = document.getElementById("kpi-items");
      const sd = document.getElementById("cx-sync-date");
      if (kH) kH.textContent = coreRes.counts.heroes;
      if (kA) kA.textContent = coreRes.counts.abilities;
      if (kB) kB.textContent = coreRes.abilities.filter((a) => a.bkb === "yes").length;
      if (kI) kI.textContent = coreRes.counts.items;
      if (sd) sd.textContent = `VPK ${coreRes.generated_at}`;

      parseHash();
      render();
    } catch (err) {
      const view = document.getElementById("cx-view");
      if (view) view.innerHTML = `<div class="cx-loading">⚠️ Failed to load codex data (${esc(err.message)}).</div>`;
    }
  }

  init();
})();
