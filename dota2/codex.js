(() => {
  "use strict";

  const VER = "495";
  const CDN_ITEMS = "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/items";

  const RAW_COMPONENTS = new Set([
    "ogre_axe", "staff_of_wizardry", "blade_of_alacrity", "mithril_hammer", "broadsword",
    "reaver", "point_booster", "vitality_booster", "energy_booster", "soul_booster",
    "diadem", "claymore", "platemail", "hyperstone", "ultimate_orb", "mystic_staff",
    "eagle", "relic", "demon_edge", "talisman_of_evasion", "javelin", "blitz_knuckles",
    "tiara_of_selemene", "ring_of_tarrasque", "crown", "cornucopia", "helm_of_iron_will",
    "chainmail", "quarterstaff", "void_stone", "ring_of_health", "cloak", "gloves",
    "belt_of_strength", "boots_of_elves", "robe", "fluffy_hat", "ring_of_regen",
    "sobi_mask", "wind_lace", "ring_of_protection", "blades_of_attack", "blight_stone",
    "orb_of_venom", "voodoo_mask", "lifesteal", "shadow_amulet", "band_of_elvenskin",
    "boots", "tango", "branches", "flask", "clarity", "enchanted_mango", "faerie_fire",
    "quelling_blade", "gauntlets", "slippers", "mantle", "circlet",
  ]);

  const ROLE_I18N = {
    Carry: { zh: "核心", en: "Carry", ru: "Керри" },
    Support: { zh: "辅助", en: "Support", ru: "Саппорт" },
    Nuker: { zh: "爆发", en: "Nuker", ru: "Нюкер" },
    Disabler: { zh: "控制", en: "Disabler", ru: "Дизейблер" },
    Jungler: { zh: "打野", en: "Jungler", ru: "Лесник" },
    Durable: { zh: "耐久", en: "Durable", ru: "Стойкость" },
    Escape: { zh: "逃生", en: "Escape", ru: "Побег" },
    Pusher: { zh: "推进", en: "Pusher", ru: "Пушер" },
    Initiator: { zh: "先手", en: "Initiator", ru: "Инициатор" },
  };

  const SLOT_I18N = {
    bundle: { zh: "套装捆绑包", en: "Bundle", ru: "Набор" },
    weapon: { zh: "武器", en: "Weapon", ru: "Оружие" },
    offhand_weapon: { zh: "副手武器", en: "Off-Hand", ru: "Вторая рука" },
    head: { zh: "头部", en: "Head", ru: "Голова" },
    arms: { zh: "手臂", en: "Arms", ru: "Руки" },
    back: { zh: "背部", en: "Back", ru: "Спина" },
    shoulder: { zh: "肩部", en: "Shoulder", ru: "Плечи" },
    armor: { zh: "护甲", en: "Armor", ru: "Броня" },
    belt: { zh: "腰带", en: "Belt", ru: "Пояс" },
    legs: { zh: "腿部", en: "Legs", ru: "Ноги" },
    neck: { zh: "颈部", en: "Neck", ru: "Шея" },
    tail: { zh: "尾部", en: "Tail", ru: "Хвост" },
    mount: { zh: "坐骑", en: "Mount", ru: "Питомец/Скакун" },
    misc: { zh: "杂项", en: "Misc", ru: "Разное" },
    persona: { zh: "英雄身心", en: "Persona", ru: "Личность" },
    taunt: { zh: "嘲讽动作", en: "Taunt", ru: "Насмешка" },
    wearable: { zh: "饰品部件", en: "Wearable", ru: "Предмет" },
    ability1: { zh: "技能槽位 1", en: "Ability Slot 1", ru: "Слот умения 1" },
    ability2: { zh: "技能槽位 2", en: "Ability Slot 2", ru: "Слот умения 2" },
    ability3: { zh: "技能槽位 3", en: "Ability Slot 3", ru: "Слот умения 3" },
    ability4: { zh: "终极技能槽", en: "Ultimate Slot", ru: "Слот ульты" },
    shapeshift: { zh: "变身形态", en: "Shapeshift", ru: "Облик" },
    summon: { zh: "召唤单位", en: "Summon", ru: "Призыв" },
    ambient_effects: { zh: "特效槽位", en: "Ambient FX", ru: "Эффект" },
    hero_base: { zh: "基础模型", en: "Hero Base", ru: "Основа" },
    gloves: { zh: "手套", en: "Gloves", ru: "Перчатки" },
  };

  const I18N = {
    zh: {
      page_title: "Dota 2 机制百科 & 交互实验室 — 128 英雄出装克制、745 技能交互、至宝不朽饰品图鉴",
      brand_title: "Dota 2 机制百科",
      brand_sub: "VPK 实提取 · 交互实验室",
      back_midway: "← 迷乱奇境主站",
      back_midway_short: "返回迷乱奇境主站",
      nav_heroes: "全 128 英雄",
      nav_meta: "版本 Meta 榜",
      nav_lab: "交互实验室",
      nav_items: "装备图鉴",
      nav_compare: "英雄对比",
      kicker: "VALVE PAK01_DIR.VPK LIVE MECHANICS + META",
      hero_h1: "Dota 2 终极英雄百科 · 版本出装克制 & 交互实验室",
      hero_lead: "一页看完单个英雄全部细节：当前版本高分局出装与天克/被克、745 技能 6 维交互（穿 BKB/强弱驱散/破被动/林肯/莲花）、英雄专属针对手册、全至宝/身心/不朽饰品图鉴与三语官方背景故事。",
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
      search_meta: "搜索英雄名或位置角色（如 斧王、Carry、Support）…",
      all: "全部",
      str: "力量", agi: "敏捷", int: "智力", uni: "全才",
      melee: "近战", ranged: "远程",
      sort_name: "默认排序", sort_wr: "高分局胜率 ↓", sort_ms: "移动速度 ↓", sort_bat: "基础攻击间隔 (BAT) ↑", sort_ap: "攻击前摇 ↑", sort_arm: "初始护甲 ↓",
      sort_picks: "高分局出场 ↓", sort_pro: "职业赛 BP ↓",
      heroes_shown: (n, t) => `显示 ${n} / ${t} 位英雄`,
      abs_shown: (n, t) => `命中 ${n} / ${t} 个技能`,
      items_shown: (n, t) => `显示 ${n} / ${t} 件物品`,
      bkb_cnt: (n) => `穿BKB ×${n}`,
      back_list: "← 返回全英雄列表",
      copy_link: "🔗 复制直达链接",
      compare_hero: "⚖️ 对比其他英雄",
      copied: "已复制分享链接！",
      // 4 Dossier sub-tabs
      sub_skills: "⚔️ 技能数值 & 天赋",
      sub_meta: "🔥 版本出装 & 克制",
      sub_inter: "🧪 机制交互与针对",
      sub_cos: "👑 皮肤饰品 & 传记",
      // Stats & Abilities
      lvl_calc: "等级动态属性演算",
      bonus_stats: "含黄点 (+2×7)",
      stat_hp: "生命值 (HP)", stat_mana: "魔法值 (MP)", stat_dmg: "攻击力", stat_arm: "护甲 / 物理减伤",
      stat_ehp: "物理等效血量", stat_aps: "攻速 / BAT (BAS)", stat_ap: "攻击前摇", stat_ms: "移动速度",
      stat_turn: "转身速率", stat_rng: "攻击距离 / 弹道", stat_vis: "白天 / 夜晚视野", stat_hpr: "回血 / 回蓝 / 魔抗",
      stat_hull: "碰撞体积 / 索敌 / 腿",
      hull_small: "8 (小体积)", hull_std: "24 (标准)", legs_u: "腿",
      sec_abilities: "⚔️ 全技能深层引擎解剖 & Valve 官方注释",
      sec_talents: "🌳 天赋树 (Lv 10 / 15 / 20 / 25)",
      cd: "冷却", mc: "耗蓝", cr: "施法距离", cp: "施法前摇", chg: "充能",
      v_aoe: "🔵 吃血精石 AOE", v_amp_y: "⚡ 吃技能增强", v_amp_n: "🚫 不吃技强", v_tal: "🌳 天赋", v_scep: "📘 A杖", v_shard: "💎 魔晶", v_lv: "📈 每级",
      eng_lbl: "🔬 引擎判定",
      e_root_dis: "🔒 缠绕时禁用", e_ign_bs: "⚡ 无视后摇", e_ign_turn: "💨 无视转身", e_imm: "⚡ 瞬发不打断", e_no_cc: "🎯 不打断持续施法",
      e_bldg: "🏰 对建筑/塔有效", e_invul: "✨ 对无敌有效", e_no_anc: "🚫 不作用远古野", e_no_illu: "🚫 不作用幻象", e_dead: "💀 对阵亡目标有效",
      matrix_title: "🔬 全技能底层引擎交互矩阵（一表看穿全部机制）",
      m_ab: "技能", m_bkb: "穿 BKB", m_disp: "驱散/对象", m_brk: "大隐刀破", m_lnk: "林肯/莲花", m_root: "缠绕禁用", m_aoe: "血精石AOE", m_amp: "技能增强", m_dmg: "伤害类型",
      yes_s: "✓ 是", no_s: "—", buff_s: "增益", debuff_s: "减益",
      bkb_yes: "🛡️ 穿 BKB", bkb_no: "🛡️ 不穿 BKB", bkb_ally: "🛡️ 穿友军 BKB",
      disp_strong: "✨ 仅强驱散", disp_basic: "✨ 弱驱散可解", disp_no: "🔒 不可驱散",
      brk_yes: "🗡️ 大隐刀可破", brk_no: "🗡️ 不可破被动",
      lnk_yes: "🔮 触发林肯", lotus_yes: "🪷 莲花反弹",
      dmg_pure: "💎 纯粹伤害", dmg_physical: "⚔️ 物理伤害", dmg_magical: "🔮 魔法伤害",
      tag_innate: "🌟 先天技能", tag_ult: "👑 终极技能", tag_scep: "📘 A 杖升级", tag_shard: "💎 魔晶升级",
      tag_scep_new: "📘 A 杖新增技能", tag_shard_new: "💎 魔晶新增技能",
      scep_label: "📘 阿哈利姆神杖升级：", shard_label: "💎 阿哈利姆魔晶升级：",
      notes_title: "Valve 官方底层交互注释",
      // Builds & Matchups
      sec_builds: "🛒 当前版本分阶段热门出装（OpenDota 实时统计）",
      ph_start: "🌱 出门装 (Start)", ph_early: "🥾 前期过渡 (Early)", ph_mid: "⚔️ 中期核心 (Mid)", ph_late: "👑 后期神装 (Late)",
      sec_matchups: "⚔️ 实时对局克制关系（点击直达对手百科）",
      mu_best: "✅ 最克制的对手（胜率优势最高）",
      mu_worst: "⚠️ 最怕遇到的克星（劣势最大）",
      games_n: (n) => `${n} 局`,
      meta_syncing: "正在加载当前版本实时出装与克制数据…",
      meta_updated: (d) => `云端同步：${d}`,
      src_vpk: (d) => `📦 英雄底层参数 / 745 技能引擎解剖 / 3,803 件完整饰品库 / 传记：直读 Valve 客户端 pak01_dir.vpk（同步于 ${d}）`,
      src_meta: (d) => `📊 胜率 / 4 阶段出装 / 对局克制：OpenDota 公开 API 近期实统计（超凡+冠绝高分局 & 全分段；克制优势经贝叶斯 K=50 平滑，过滤小样本噪音 · ${d}）`,
      all_wr_lbl: "全分段", hi_wr_lbl: "超凡+冠绝",
      // Meta table
      th_rank: "#", th_hero: "英雄", th_hiwr: "高分局胜率", th_picks: "高分样本", th_pro: "职业 BP", th_core: "核心出装", th_counter: "最大克星",
      // Hero Interaction Handbook
      ih_threats_title: "⚡ 本英雄核心机制威胁",
      ih_threats_desc: "敌方与本英雄对线或团战时，必须重点提防的穿透/高优先级机制技能：",
      ih_no_threats: "本英雄技能以常规物理/魔法输出与功能为主，无穿 BKB 或纯粹伤害硬穿透技能。",
      ih_break_title: "🗡️ 破坏（Break）针对分析",
      ih_break_yes: (n) => `本英雄有 ${n} 个技能可被【破坏】禁用！对局中推荐出【白银之锋（大隐刀）】或选择带破坏技能的克星：`,
      ih_break_no: "本英雄核心技能不依赖可被大隐刀破坏的被动，一般无需专门为其出白银之锋。",
      ih_linken_title: "🔮 林肯法球 & 🪷 莲花宝珠价值",
      ih_linken_yes: (n) => `本英雄有 ${n} 个关键指向技能会被林肯格挡或莲花反弹，出林肯/莲花收益极高：`,
      ih_linken_no: "本英雄技能以非指向或范围技能为主，林肯/莲花对其直接克制有限。",
      ih_dispel_title: "✨ 驱散（Dispel）对策建议",
      ih_dispel_buff: "本英雄有以下【可被进攻驱散的自身/友军增益】！推荐出否决挂件（Nullifier）、吹风或选神谕/暗影恶魔直接扒掉：",
      ih_dispel_strong: "本英雄有【仅强驱散可解】的高危控制/减益！推荐强驱散救人（亚巴顿/神谕/军团/全能）或提前开 BKB：",
      ih_dispel_basic: "以下敌方减益/控制可用【防御弱驱散】化解（分身斧、吹风、莲花、撒旦、大鞋）：",
      ih_dispel_none: "本英雄几乎没有需要专门靠驱散解除的持续减益或关键可驱散增益，优先考虑护甲/魔抗或切入装备。",
      ih_sig_title: "📚 Fandom 级深度英雄交互与冷知识",
      ih_sig_empty: "已为你完整解析上方 6 维引擎机制针对方案；更多本英雄冷门实战交互持续扩充中。",
      // Lore & Cosmetics
      lore_title: "📜 官方英雄背景故事（Lore）",
      cos_title: (n) => `👑 全量皮肤与饰品档案（完整收录 ${n} 项 · 含套装与全稀有度）`,
      cos_search: "搜索饰品/套装名（中文或英文）…",
      cos_all: "全部", cos_arcana: "至宝 / 身心", cos_immortal: "不朽", cos_bundle: "完整套装", cos_excl: "🔒 绝版限定", cos_taunt: "嘲讽", cos_single: "独立单件",
      r_arcana: "至宝 Arcana", r_persona: "身心 Persona", r_immortal: "不朽 Immortal", r_ancient: "远古 Ancient", r_legendary: "传说", r_mythical: "神话", r_rare: "稀有", r_uncommon: "罕见", r_common: "普通", r_seasonal: "赛季限定",
      cos_excl_badge: "🔒 绝版 / 不可交易",
      cos_parts: (n) => `🎁 含 ${n} 件部件`,
      cos_mods: "改变技能特效",
      steam_market: "🛒 Steam 市场查价",
      // Lab
      lab_f_bkb: "🛡️ 穿 BKB", lab_f_strong: "✨ 仅强驱散", lab_f_basic: "✨ 弱驱散可解",
      lab_f_undisp: "🔒 不可驱散", lab_f_brk: "🗡️ 大隐刀可破", lab_f_lnk: "🔮 触发林肯",
      lab_f_lotus: "🪷 莲花反弹", lab_f_pure: "💎 纯粹伤害", lab_f_innate: "🌟 先天技能",
      lab_f_scep: "📘 A 杖升级", lab_f_shard: "💎 魔晶升级", lab_f_chan: "🎯 持续施法",
      lab_f_aoe: "🔵 吃血精石 AOE", lab_f_root: "🔒 缠绕时禁用", lab_f_bldg: "🏰 可打建筑/塔",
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
      page_title: "Dota 2 Mechanics Codex — 128 Hero Builds, Matchups, BKB/Dispel/Break Lab & Cosmetics",
      brand_title: "Dota 2 Mechanics Codex",
      brand_sub: "Live VPK · Meta & Lab",
      back_midway: "← Midway Hub",
      back_midway_short: "Back to Midway of Madness Hub",
      nav_heroes: "128 Heroes",
      nav_meta: "Live Meta",
      nav_lab: "Interaction Lab",
      nav_items: "Items",
      nav_compare: "Compare",
      kicker: "VALVE PAK01_DIR.VPK LIVE MECHANICS + META",
      hero_h1: "Dota 2 Deep Hero Encyclopedia, Live Builds & Interaction Lab",
      hero_lead: "Everything about every Dota 2 hero in one ad-free place: live current-patch item builds & counters, 745 abilities 6-axis interaction filter (BKB/Dispel/Break/Linken's/Lotus), Hero Counter Playbooks, Arcana/Persona/Immortal gallery & official Lore.",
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
      search_meta: "Search hero or role (e.g. Axe, Carry, Support)…",
      all: "All",
      str: "Strength", agi: "Agility", int: "Intelligence", uni: "Universal",
      melee: "Melee", ranged: "Ranged",
      sort_name: "Name A–Z", sort_wr: "Immortal+ WR ↓", sort_ms: "Move Speed ↓", sort_bat: "Lowest BAT ↑", sort_ap: "Fastest Attack Pt ↑", sort_arm: "Base Armor ↓",
      sort_picks: "High-MMR Picks ↓", sort_pro: "Pro Pick+Ban ↓",
      heroes_shown: (n, t) => `Showing ${n} / ${t} heroes`,
      abs_shown: (n, t) => `Matched ${n} / ${t} abilities`,
      items_shown: (n, t) => `Showing ${n} / ${t} items`,
      bkb_cnt: (n) => `BKB ×${n}`,
      back_list: "← Back to All Heroes",
      copy_link: "🔗 Copy Share Link",
      compare_hero: "⚖️ Compare Hero",
      copied: "Share link copied!",
      sub_skills: "⚔️ Abilities & Stats",
      sub_meta: "🔥 Builds & Matchups",
      sub_inter: "🧪 Interactions & Counters",
      sub_cos: "👑 Cosmetics & Lore",
      lvl_calc: "Dynamic Level Stat Calculator",
      bonus_stats: "+2×7 Bonus Stats",
      stat_hp: "Max HP", stat_mana: "Max Mana", stat_dmg: "Attack Damage", stat_arm: "Armor / Phys Red.",
      stat_ehp: "Physical EHP", stat_aps: "APS / BAT (BAS)", stat_ap: "Attack Point", stat_ms: "Move Speed",
      stat_turn: "Turn Rate", stat_rng: "Range / Projectile", stat_vis: "Day / Night Vision", stat_hpr: "HP/MP Regen · MR",
      stat_hull: "Hull / Acq / Legs",
      hull_small: "8 (Small)", hull_std: "24 (Hero)", legs_u: "legs",
      sec_abilities: "⚔️ Deep Engine Ability Dissection & Valve Notes",
      sec_talents: "🌳 Talent Tree (Lv 10 / 15 / 20 / 25)",
      cd: "CD", mc: "Mana", cr: "Cast Range", cp: "Cast Point", chg: "Charges",
      v_aoe: "🔵 AoE+", v_amp_y: "⚡ Spell Amp", v_amp_n: "🚫 No Amp", v_tal: "🌳 Talent", v_scep: "📘 Scepter", v_shard: "💎 Shard", v_lv: "📈 /Lv",
      eng_lbl: "🔬 Engine Flags",
      e_root_dis: "🔒 Root Disables", e_ign_bs: "⚡ Ignores Backswing", e_ign_turn: "💨 No Turn Needed", e_imm: "⚡ Instant Cast", e_no_cc: "🎯 Doesn't Cancel Channel",
      e_bldg: "🏰 Affects Buildings", e_invul: "✨ Hits Invulnerable", e_no_anc: "🚫 No Ancients", e_no_illu: "🚫 No Illusions", e_dead: "💀 Targets Dead",
      matrix_title: "🔬 Complete Hero Engine Mechanics Matrix",
      m_ab: "Ability", m_bkb: "BKB", m_disp: "Dispel", m_brk: "Break", m_lnk: "Linken/Lotus", m_root: "Root Block", m_aoe: "AoE+", m_amp: "Spell Amp", m_dmg: "Damage",
      yes_s: "✓ Yes", no_s: "—", buff_s: "Buff", debuff_s: "Debuff",
      bkb_yes: "🛡️ Pierces BKB", bkb_no: "🛡️ Blocked by BKB", bkb_ally: "🛡️ Pierces Ally BKB",
      disp_strong: "✨ Strong Dispel Only", disp_basic: "✨ Basic Dispel", disp_no: "🔒 Undispellable",
      brk_yes: "🗡️ Breakable", brk_no: "🗡️ Unbreakable",
      lnk_yes: "🔮 Linken's Block", lotus_yes: "🪷 Lotus Reflect",
      dmg_pure: "💎 Pure", dmg_physical: "⚔️ Physical", dmg_magical: "🔮 Magical",
      tag_innate: "🌟 Innate", tag_ult: "👑 Ultimate", tag_scep: "📘 Scepter", tag_shard: "💎 Shard",
      tag_scep_new: "📘 Granted by Scepter", tag_shard_new: "💎 Granted by Shard",
      scep_label: "📘 Aghanim's Scepter: ", shard_label: "💎 Aghanim's Shard: ",
      notes_title: "Valve Official Interaction Notes",
      sec_builds: "🛒 Current-Patch Popular Item Builds (Live OpenDota)",
      ph_start: "🌱 Starting Items", ph_early: "🥾 Early Game", ph_mid: "⚔️ Mid Game Core", ph_late: "👑 Late Game",
      sec_matchups: "⚔️ Live Hero Matchups (Click any hero to open dossier)",
      mu_best: "✅ Best Against (Highest Advantage)",
      mu_worst: "⚠️ Worst Against (Hardest Counters)",
      games_n: (n) => `${n} games`,
      meta_syncing: "Loading live current-patch builds & matchups…",
      meta_updated: (d) => `Cloud Sync: ${d}`,
      src_vpk: (d) => `📦 Deep Engine Stats / 745 Abilities Dissection / Complete 3,803 Cosmetics Archive / Lore: Direct Valve pak01_dir.vpk (${d})`,
      src_meta: (d) => `📊 Winrates / 4-Phase Builds / Matchups: Live OpenDota Public API (Divine+Immortal & All-Bracket; Matchup advantage smoothed via Empirical Bayes K=50 · ${d})`,
      all_wr_lbl: "All Pubs", hi_wr_lbl: "Divine+Immortal",
      th_rank: "#", th_hero: "Hero", th_hiwr: "High-MMR WR", th_picks: "Picks", th_pro: "Pro P+B", th_core: "Core Items", th_counter: "Hardest Counter",
      ih_threats_title: "⚡ Signature Kit Threats",
      ih_threats_desc: "High-priority piercing or undispellable mechanics opponents must plan around:",
      ih_no_threats: "No BKB-piercing or Pure damage threats in base kit; standard defensive itemization applies.",
      ih_break_title: "🗡️ Break (Silver Edge) Value",
      ih_break_yes: (n) => `This hero has ${n} ability/abilities disabled by Break! Buy Silver Edge or draft Break heroes:`,
      ih_break_no: "No critical Break-vulnerable passives — Silver Edge is generally not required specifically for this hero.",
      ih_linken_title: "🔮 Linken's Sphere & 🪷 Lotus Orb Value",
      ih_linken_yes: (n) => `This hero has ${n} key unit-target spells blocked by Linken's or reflected by Lotus:`,
      ih_linken_no: "Primarily AoE or non-targeted spells; Linken's Sphere / Lotus Orb provide limited direct counter value.",
      ih_dispel_title: "✨ Dispel Counter Strategy",
      ih_dispel_buff: "Purgeable Enemy Self/Ally Buffs! Use Offensive Dispels (Nullifier, Eul's, Oracle Q, Shadow Demon) to strip them:",
      ih_dispel_strong: "Applies Strong-Dispel-Only disables/debuffs! Pair with Strong Dispel saves (Abaddon, Oracle, Legion, Omniknight) or early BKB:",
      ih_dispel_basic: "Enemy debuffs cleanly removed by Defensive Basic Dispels (Manta Style, Eul's, Lotus Orb, Satanic, Greaves):",
      ih_dispel_none: "Minimal dispellable debuffs or buffs in kit; prioritize raw survivability or mobility items.",
      ih_sig_title: "📚 Deep Hero-vs-Hero Interactions & Trivia",
      ih_sig_empty: "Full engine-derived counter matrix shown above; additional hero-specific edge cases are continuously expanded.",
      lore_title: "📜 Official Hero Lore",
      cos_title: (n) => `👑 Complete Cosmetics Archive (${n} Sets, Immortals, Arcanas & Singles)`,
      cos_search: "Search cosmetics or sets…",
      cos_all: "All", cos_arcana: "Arcana / Persona", cos_immortal: "Immortal", cos_bundle: "Full Sets", cos_excl: "🔒 Exclusive", cos_taunt: "Taunts", cos_single: "Singles",
      r_arcana: "Arcana", r_persona: "Persona", r_immortal: "Immortal", r_ancient: "Ancient", r_legendary: "Legendary", r_mythical: "Mythical", r_rare: "Rare", r_uncommon: "Uncommon", r_common: "Common", r_seasonal: "Seasonal",
      cos_excl_badge: "🔒 Exclusive / Untradable",
      cos_parts: (n) => `🎁 ${n} Parts`,
      cos_mods: "Modifies Ability",
      steam_market: "🛒 Steam Market",
      lab_f_bkb: "🛡️ Pierces BKB", lab_f_strong: "✨ Strong Dispel", lab_f_basic: "✨ Basic Dispel",
      lab_f_undisp: "🔒 Undispellable", lab_f_brk: "🗡️ Breakable", lab_f_lnk: "🔮 Linken's",
      lab_f_lotus: "🪷 Lotus", lab_f_pure: "💎 Pure DMG", lab_f_innate: "🌟 Innate",
      lab_f_scep: "📘 Scepter", lab_f_shard: "💎 Shard", lab_f_chan: "🎯 Channelled",
      lab_f_aoe: "🔵 AoE+ Scaling", lab_f_root: "🔒 Root Disables", lab_f_bldg: "🏰 Hits Buildings",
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
      page_title: "Энциклопедия Dota 2 — Билды, Контрпики, Лаборатория БКБ/Истощения и Арканы/Имморталки",
      brand_title: "Механики Dota 2",
      brand_sub: "Из VPK · Мета и база",
      back_midway: "← Ярмарка безумия",
      back_midway_short: "На главную Ярмарки безумия",
      nav_heroes: "128 Героев",
      nav_meta: "Мета патча",
      nav_lab: "Лаборатория",
      nav_items: "Предметы",
      nav_compare: "Сравнение",
      kicker: "VALVE PAK01_DIR.VPK LIVE MECHANICS + META",
      hero_h1: "Полная база героев Dota 2: билды, контрпики, взаимодействия и скины",
      hero_lead: "Всё об одном герое на одной странице без рекламы: актуальные сборки и контрпики, 6-мерная матрица взаимодействий 745 способностей, руководство по контре, все Арканы/Личности/Имморталки и официальный лор.",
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
      search_meta: "Поиск героя или роли…",
      all: "Все",
      str: "Сила", agi: "Ловкость", int: "Интеллект", uni: "Универсал",
      melee: "Ближний", ranged: "Дальний",
      sort_name: "По имени", sort_wr: "Винрейт ↓", sort_ms: "Скорость ↓", sort_bat: "Мин. BAT ↑", sort_ap: "Анимация ↑", sort_arm: "Броня ↓",
      sort_picks: "Пики (Хай-ММР) ↓", sort_pro: "Про P+B ↓",
      heroes_shown: (n, t) => `Показано ${n} / ${t} героев`,
      abs_shown: (n, t) => `Найдено ${n} / ${t} способностей`,
      items_shown: (n, t) => `Показано ${n} / ${t} предметов`,
      bkb_cnt: (n) => `БКБ ×${n}`,
      back_list: "← К списку героев",
      copy_link: "🔗 Скопировать ссылку",
      compare_hero: "⚖️ Сравнить героя",
      copied: "Ссылка скопирована!",
      sub_skills: "⚔️ Способности и статы",
      sub_meta: "🔥 Сборки и контрпики",
      sub_inter: "🧪 Взаимодействия и контра",
      sub_cos: "👑 Скины и Лор",
      lvl_calc: "Калькулятор статов по уровню",
      bonus_stats: "+2×7 Бонус статы",
      stat_hp: "Макс. здоровье", stat_mana: "Макс. мана", stat_dmg: "Урон с руки", stat_arm: "Броня / Физ. блок",
      stat_ehp: "Физ. EHP", stat_aps: "Атак/с · BAT (BAS)", stat_ap: "Анимация атаки", stat_ms: "Скорость передв.",
      stat_turn: "Скорость поворота", stat_rng: "Дальность / Снаряд", stat_vis: "Обзор день / ночь", stat_hpr: "Реген ХП/МП · Сопр.",
      stat_hull: "Хитбокс / Агр / Ноги",
      hull_small: "8 (Малый)", hull_std: "24 (Обычный)", legs_u: "ног",
      sec_abilities: "⚔️ Глубокий разбор способностей из VPK и заметки Valve",
      sec_talents: "🌳 Древо талантов (Ур. 10 / 15 / 20 / 25)",
      cd: "КД", mc: "Мана", cr: "Дальность", cp: "Каст-поинт", chg: "Заряды",
      v_aoe: "🔵 AoE+", v_amp_y: "⚡ Усил. закл.", v_amp_n: "🚫 Без усил.", v_tal: "🌳 Талант", v_scep: "📘 Аганим", v_shard: "💎 Осколок", v_lv: "📈 /Ур",
      eng_lbl: "🔬 Флаги движка",
      e_root_dis: "🔒 Блок в рутах", e_ign_bs: "⚡ Без бэксвинга", e_ign_turn: "💨 Без поворота", e_imm: "⚡ Мгновенный каст", e_no_cc: "🎯 Не сбивает канал",
      e_bldg: "🏰 По строениям", e_invul: "✨ По неуязвимым", e_no_anc: "🚫 Не на древних", e_no_illu: "🚫 Не на иллюзии", e_dead: "💀 На мёртвых",
      matrix_title: "🔬 Полная матрица механик способностей героя",
      m_ab: "Способность", m_bkb: "БКБ", m_disp: "Развеив.", m_brk: "Истощ.", m_lnk: "Линка/Лотос", m_root: "Руты", m_aoe: "AoE+", m_amp: "Усил.", m_dmg: "Урон",
      yes_s: "✓ Да", no_s: "—", buff_s: "Бафф", debuff_s: "Дебафф",
      bkb_yes: "🛡️ Сквозь БКБ", bkb_no: "🛡️ Блок БКБ", bkb_ally: "🛡️ На союзника в БКБ",
      disp_strong: "✨ Сильное разв.", disp_basic: "✨ Базовое разв.", disp_no: "🔒 Не развеивается",
      brk_yes: "🗡️ Откл. истощением", brk_no: "🗡️ Не откл. истощ.",
      lnk_yes: "🔮 Блок Линкой", lotus_yes: "🪷 Отраж. Лотосом",
      dmg_pure: "💎 Чистый", dmg_physical: "⚔️ Физический", dmg_magical: "🔮 Магический",
      tag_innate: "🌟 Врождённая", tag_ult: "👑 Ультимейт", tag_scep: "📘 Аганим", tag_shard: "💎 Осколок",
      tag_scep_new: "📘 Даётся Аганимом", tag_shard_new: "💎 Даётся Осколком",
      scep_label: "📘 Aghanim's Scepter: ", shard_label: "💎 Aghanim's Shard: ",
      notes_title: "Официальные заметки Valve",
      sec_builds: "🛒 Актуальные сборки патча (OpenDota Live)",
      ph_start: "🌱 Старт", ph_early: "🥾 Ранняя игра", ph_mid: "⚔️ Мидгейм кор", ph_late: "👑 Лейтгейм",
      sec_matchups: "⚔️ Матчапы и контрпики (нажмите на героя)",
      mu_best: "✅ Лучше всего против",
      mu_worst: "⚠️ Главные контрпики",
      games_n: (n) => `${n} игр`,
      meta_syncing: "Загрузка актуальных сборок и матчапов…",
      meta_updated: (d) => `Обновлено: ${d}`,
      src_vpk: (d) => `📦 Глубокие статы / 745 способностей / Полный архив 3 803 скинов / Лор: напрямую из Valve pak01_dir.vpk (${d})`,
      src_meta: (d) => `📊 Винрейты / Сборки / Матчапы: OpenDota API (Divine+Immortal и все рейтинги; матчапы сглажены по Байесу K=50 · ${d})`,
      all_wr_lbl: "Все игры", hi_wr_lbl: "Divine+Immortal",
      th_rank: "#", th_hero: "Герой", th_hiwr: "Винрейт", th_picks: "Игры", th_pro: "Про P+B", th_core: "Основные предметы", th_counter: "Главный контр",
      ih_threats_title: "⚡ Ключевые угрозы героя",
      ih_threats_desc: "Способности сквозь БКБ, чистый урон или неразвеиваемые эффекты, к которым нужно готовиться:",
      ih_no_threats: "Нет пробивающих БКБ или чистых угроз в базовом наборе умений.",
      ih_break_title: "🗡️ Эффективность истощения (Silver Edge)",
      ih_break_yes: (n) => `У героя ${n} способностей отключаются истощением! Рекомендуем Silver Edge или героев с истощением:`,
      ih_break_no: "Нет критичных пассивок под истощение — Silver Edge обычно не обязателен.",
      ih_linken_title: "🔮 Линка и 🪷 Лотос против героя",
      ih_linken_yes: (n) => `У героя ${n} направленных заклинаний, которые блокирует Linken's или отражает Lotus Orb:`,
      ih_linken_no: "Преимущественно ненаправленные или AoE-умения; Линка и Лотос менее эффективны.",
      ih_dispel_title: "✨ Советы по развеиванию (Dispel)",
      ih_dispel_buff: "Снимаемые баффы героя! Используйте атакующее развеивание (Nullifier, Eul's, Oracle Q, Shadow Demon):",
      ih_dispel_strong: "Есть дебаффы, снимаемые только сильным развеиванием (Abaddon, Oracle, Legion, Omniknight):",
      ih_dispel_basic: "Эти вражеские дебаффы снимаются защитным базовым развеиванием (Manta, Eul's, Lotus Orb, Satanic):",
      ih_dispel_none: "Минимум развеиваемых баффов и дебаффов — делайте упор на выживаемость или мобильность.",
      ih_sig_title: "📚 Особые взаимодействия и фишки героя",
      ih_sig_empty: "Выше собрана полная матрица контры из VPK; база особых взаимодействий постоянно пополняется.",
      lore_title: "📜 Официальная история героя (Лор)",
      cos_title: (n) => `👑 Полный архив скинов (${n} наборов и предметов всех редкостей)`,
      cos_search: "Поиск скинов и наборов…",
      cos_all: "Все", cos_arcana: "Arcana / Persona", cos_immortal: "Immortal", cos_bundle: "Наборы", cos_excl: "🔒 Эксклюзив", cos_taunt: "Насмешки", cos_single: "Отдельные",
      r_arcana: "Arcana", r_persona: "Persona", r_immortal: "Immortal", r_ancient: "Ancient", r_legendary: "Legendary", r_mythical: "Mythical", r_rare: "Rare", r_uncommon: "Uncommon", r_common: "Common", r_seasonal: "Seasonal",
      cos_excl_badge: "🔒 Нельзя передать",
      cos_parts: (n) => `🎁 ${n} частей`,
      cos_mods: "Меняет способность",
      steam_market: "🛒 Торговая площадка Steam",
      lab_f_bkb: "🛡️ Сквозь БКБ", lab_f_strong: "✨ Сильное разв.", lab_f_basic: "✨ Базовое разв.",
      lab_f_undisp: "🔒 Не развеив.", lab_f_brk: "🗡️ Истощение", lab_f_lnk: "🔮 Линка",
      lab_f_lotus: "🪷 Лотос", lab_f_pure: "💎 Чистый урон", lab_f_innate: "🌟 Врождённая",
      lab_f_scep: "📘 Аганим", lab_f_shard: "💎 Осколок", lab_f_chan: "🎯 Прерываемая",
      lab_f_aoe: "🔵 Бонус AoE+", lab_f_root: "🔒 Блок в рутах", lab_f_bldg: "🏰 По строениям",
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
    meta: null,
    cosmetics: null,
    interactions: null,
    locCache: {},
    heroMap: new Map(),
    abMap: new Map(),
    itemMap: new Map(),
    itemByKey: new Map(),
    heroBkbCount: new Map(),
    tab: "heroes",
    heroSlug: null,
    heroSub: "skills", // skills | meta | interactions | cosmetics
    heroLvl: 18,
    heroBonusStats: true,
    cosFilter: "all",
    cosSearch: "",
    // Heroes filter
    hSearch: "", hAttr: "all", hAtk: "all", hSort: "name",
    // Meta table filter
    mSearch: "", mAttr: "all", mSort: "wr",
    // Lab filter
    lSearch: "", lFlags: new Set(["bkb"]), lLimit: 48,
    // Items filter
    iSearch: "", iCat: "all",
    // Compare
    cmpA: "axe", cmpB: "antimage", cmpLvl: 18,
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
    const r = await fetch(`data/loc_${lang}.json?v=${VER}`);
    if (!r.ok) throw new Error(`loc_${lang} HTTP ${r.status}`);
    const data = await r.json();
    state.locCache[lang] = data;
    return data;
  }

  async function ensureExtraData(kind) {
    if (kind === "meta" && !state.meta) {
      const r = await fetch(`data/meta_live.json?v=${VER}`);
      if (r.ok) state.meta = await r.json();
    } else if (kind === "cosmetics" && !state.cosmetics) {
      const r = await fetch(`data/cosmetics_core.json?v=${VER}`);
      if (r.ok) state.cosmetics = await r.json();
    } else if (kind === "interactions" && !state.interactions) {
      const r = await fetch(`data/hero_interactions.json?v=${VER}`);
      if (r.ok) state.interactions = await r.json();
    }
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
    const hubHref = state.lang === "en" ? "../en/" : state.lang === "ru" ? "../ru/" : "../";
    const backEl = document.getElementById("cx-back-hub");
    if (backEl) backEl.setAttribute("href", hubHref);
  }

  const BONUS_STAT_LEVELS = [17, 19, 21, 22, 23, 24, 26];

  function calcHeroStats(h, lvl, includeBonus = state.heroBonusStats) {
    const s = h.stats;
    const d = Math.max(0, lvl - 1);
    const bonusPts = includeBonus ? BONUS_STAT_LEVELS.filter((lv) => lvl >= lv).length * 2 : 0;
    const str = s.str + s.str_g * d + bonusPts;
    const agi = s.agi + s.agi_g * d + bonusPts;
    const intel = s.int + s.int_g * d + bonusPts;
    const hp = Math.round(120 + str * 22);
    const mana = Math.round((s.smana ?? 75) + intel * 12);
    const armor = s.arm + agi / 6;
    const physRed = (0.06 * armor) / (1 + 0.06 * Math.abs(armor));
    const ehp = Math.round(hp / Math.max(0.05, 1 - physRed));
    let mainBonus = 0;
    if (h.attr === "str") mainBonus = str;
    else if (h.attr === "agi") mainBonus = agi;
    else if (h.attr === "int") mainBonus = intel;
    else mainBonus = (str + agi + intel) * 0.45;
    const dmin = Math.round(s.amin + mainBonus);
    const dmax = Math.round(s.amax + mainBonus);
    const ias = (s.bas ?? 100) + agi;
    const aps = (ias / 100) / Math.max(0.5, s.bat);
    const hpRegen = Math.max(0.1, s.hpr + str * 0.1);
    const mpRegen = Math.max(0, (s.mpr ?? 0) + intel * 0.05);
    const baseMr = (s.mr ?? 25) / 100;
    const mrTotal = (1 - (1 - baseMr) * (1 - intel * 0.001)) * 100;
    return { str, agi, intel, hp, mana, armor, physRed, ehp, dmin, dmax, aps, hpRegen, mpRegen, mrTotal, bonusPts };
  }

  function renderHeroStatGridInner(h, lvl) {
    const st = calcHeroStats(h, lvl);
    const s = h.stats;
    const hullTxt = (s.hull === 8) ? t("hull_small") : t("hull_std");
    return `
      <div class="cx-stat-cell"><span>${t("stat_hp")}</span><strong class="green">${st.hp.toLocaleString()}</strong></div>
      <div class="cx-stat-cell"><span>${t("stat_mana")}</span><strong class="blue">${st.mana.toLocaleString()}</strong></div>
      <div class="cx-stat-cell"><span>${t("stat_dmg")}</span><strong class="gold">${st.dmin}–${st.dmax}</strong></div>
      <div class="cx-stat-cell"><span>${t("stat_arm")}</span><strong>${st.armor.toFixed(1)} (${(st.physRed * 100).toFixed(1)}%)</strong></div>
      <div class="cx-stat-cell"><span>${t("stat_ehp")}</span><strong>${st.ehp.toLocaleString()}</strong></div>
      <div class="cx-stat-cell"><span>${t("stat_aps")}</span><strong>${st.aps.toFixed(2)}/s · ${s.bat} (${s.bas ?? 100})</strong></div>
      <div class="cx-stat-cell"><span>${t("stat_ap")}</span><strong>${s.ap}s</strong></div>
      <div class="cx-stat-cell"><span>${t("stat_ms")}</span><strong>${s.ms}</strong></div>
      <div class="cx-stat-cell"><span>${t("stat_turn")}</span><strong>${s.turn}</strong></div>
      <div class="cx-stat-cell"><span>${t("stat_rng")}</span><strong>${s.rng}${h.atk === "Ranged" && s.proj ? " / " + s.proj : " · " + t(h.atk.toLowerCase())}</strong></div>
      <div class="cx-stat-cell"><span>${t("stat_vis")}</span><strong>${s.day} / ${s.night}</strong></div>
      <div class="cx-stat-cell"><span>${t("stat_hpr")}</span><strong>+${st.hpRegen.toFixed(1)} · +${st.mpRegen.toFixed(1)} · ${st.mrTotal.toFixed(1)}%</strong></div>
      <div class="cx-stat-cell"><span>${t("stat_hull")}</span><strong>${hullTxt} · ${s.acq ?? 600} · ${s.legs ?? 2}${t("legs_u")}</strong></div>
    `;
  }

  function filterPhaseItems(arr, phaseKey) {
    if (!arr || !arr.length) return [];
    if (phaseKey !== "mid" && phaseKey !== "late") return arr;
    const finished = arr.filter((it) => !RAW_COMPONENTS.has(it.k));
    return finished.length >= 2 ? finished : arr;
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

  function itemNameByKey(k) {
    const it = state.itemByKey.get(k);
    return it ? nameOf(it) : k.replace(/_/g, " ");
  }

  function itemIconByKey(k) {
    const it = state.itemByKey.get(k);
    return (it && it.icon) ? it.icon : `${CDN_ITEMS}/${k}.png`;
  }

  function roleLabel(role) {
    const e = ROLE_I18N[role];
    return e ? (e[state.lang] || e.en) : role;
  }

  function slotLabel(slot) {
    const s = String(slot || "wearable").toLowerCase();
    const e = SLOT_I18N[s];
    if (e) return e[state.lang] || e.en;
    if (s.startsWith("ability")) return (SLOT_I18N.ability1[state.lang] || "Ability").replace("1", s.replace("ability", ""));
    return SLOT_I18N.wearable[state.lang] || s;
  }

  function heroChipHtml(slug) {
    const h = state.heroMap.get(slug);
    if (!h) return "";
    return `<button type="button" class="cx-mini-entity" data-open-hero="${esc(slug)}"><img src="${esc(h.img)}" alt="" loading="lazy">${esc(nameOf(h))}</button>`;
  }

  function itemChipHtml(itemKey) {
    return `<span class="cx-mini-entity item-chip" data-jump-item="${esc(itemKey)}"><img src="${esc(itemIconByKey(itemKey))}" alt="" loading="lazy" onerror="this.style.display='none'">${esc(itemNameByKey(itemKey))}</span>`;
  }

  function abChipHtml(ab) {
    return `<span class="cx-mini-entity"><img src="${esc(ab.icon)}" alt="" loading="lazy" onerror="this.style.opacity=0.25">${esc(nameOf(ab))}</span>`;
  }

  function buildHeroesResults() {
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
    return {
      countText: t("heroes_shown", list.length, state.core.heroes.length),
      html: list.length ? `<div class="cx-hero-grid">${cards}</div>` : `<div class="cx-loading">${esc(t("empty"))}</div>`,
    };
  }

  function renderHeroesView() {
    const res = buildHeroesResults();
    return `
      <div class="cx-source-bar">
        <span class="cx-source-pill">${esc(t("src_vpk", state.core.generated_at || ""))}</span>
      </div>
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
        <span class="cx-count-tag" id="cx-count-tag">${res.countText}</span>
      </div>
      <div id="cx-results">${res.html}</div>
    `;
  }

  function buildMetaResults() {
    const q = state.mSearch.trim().toLowerCase();
    let rows = state.core.heroes.map((h) => {
      const m = (state.meta.heroes && state.meta.heroes[h.slug]) || {};
      return { h, m, wr: m.hi_wr ?? h.wr ?? 50, picks: m.hi_picks ?? h.picks ?? 0, pro: (m.pro_pick || 0) + (m.pro_ban || 0) };
    }).filter(({ h }) => {
      if (state.mAttr !== "all" && h.attr !== state.mAttr) return false;
      if (!q) return true;
      return `${h.zh} ${h.en} ${h.ru} ${h.roles.map(roleLabel).join(" ")} ${h.roles.join(" ")}`.toLowerCase().includes(q);
    });

    rows.sort((a, b) => {
      if (state.mSort === "picks") return b.picks - a.picks;
      if (state.mSort === "pro") return b.pro - a.pro;
      return b.wr - a.wr;
    });

    const tbody = rows.map(({ h, m, wr, picks, pro }, i) => {
      const coreItems = filterPhaseItems((m.builds && m.builds.mid) || [], "mid").slice(0, 4);
      const worst = (m.worst && m.worst[0]) || null;
      const wHero = worst ? state.heroMap.get(worst.s) : null;
      const wrColor = wr >= 52 ? "var(--ok)" : wr < 48 ? "#fb7185" : "#fff";
      return `
        <tr data-open-hero-meta="${esc(h.slug)}">
          <td style="color:var(--text-dim);font-weight:700">${i + 1}</td>
          <td>
            <div class="cx-meta-hero-cell">
              <img src="${esc(h.img)}" alt="" loading="lazy">
              <div>
                <div>${esc(nameOf(h))}</div>
                <span style="font-size:11px;color:var(--text-dim);font-weight:500">${t(h.attr)} · ${t(h.atk.toLowerCase())}</span>
              </div>
            </div>
          </td>
          <td style="font-weight:800;color:${wrColor}">${wr.toFixed(1)}%</td>
          <td>${picks.toLocaleString()}</td>
          <td>${pro > 0 ? pro.toLocaleString() : "—"}</td>
          <td>
            <div class="cx-meta-items-cell">
              ${coreItems.map((ci) => `<img src="${esc(itemIconByKey(ci.k))}" alt="${esc(itemNameByKey(ci.k))}" title="${esc(itemNameByKey(ci.k))}" loading="lazy" onerror="this.style.display='none'">`).join("")}
            </div>
          </td>
          <td>
            ${wHero ? `<span style="color:#fda4af;font-weight:700">${esc(nameOf(wHero))} (${worst.adv > 0 ? "+" : ""}${worst.adv.toFixed(1)}%)</span>` : "—"}
          </td>
        </tr>`;
    }).join("");
    return {
      countText: t("heroes_shown", rows.length, state.core.heroes.length),
      html: `
        <div class="cx-meta-table-wrap">
          <table class="cx-meta-table">
            <thead>
              <tr>
                <th>${t("th_rank")}</th>
                <th>${t("th_hero")}</th>
                <th>${t("th_hiwr")}</th>
                <th>${t("th_picks")}</th>
                <th>${t("th_pro")}</th>
                <th>${t("th_core")}</th>
                <th>${t("th_counter")}</th>
              </tr>
            </thead>
            <tbody>${tbody}</tbody>
          </table>
        </div>`,
    };
  }

  function renderMetaTableView() {
    if (!state.meta) {
      ensureExtraData("meta").then(() => render());
      return `<div class="cx-loading"><div class="cx-spinner"></div><span>${esc(t("meta_syncing"))}</span></div>`;
    }
    const res = buildMetaResults();
    return `
      <div class="cx-source-bar">
        <span class="cx-source-pill">${esc(t("src_meta", state.meta.updated_at || ""))}</span>
      </div>
      <div class="cx-toolbar">
        <div class="cx-search-wrap">
          <span class="cx-search-ico">🔍</span>
          <input type="search" id="m-search" class="cx-search-input" value="${esc(state.mSearch)}" placeholder="${esc(t("search_meta"))}">
        </div>
        <div class="cx-pill-group">
          ${["all", "str", "agi", "int", "uni"].map((a) => `
            <button type="button" class="cx-pill attr-${a} ${state.mAttr === a ? "is-active" : ""}" data-mattr="${a}">${t(a)}</button>
          `).join("")}
        </div>
        <select id="m-sort" class="cx-select">
          <option value="wr" ${state.mSort === "wr" ? "selected" : ""}>${t("sort_wr")}</option>
          <option value="picks" ${state.mSort === "picks" ? "selected" : ""}>${t("sort_picks")}</option>
          <option value="pro" ${state.mSort === "pro" ? "selected" : ""}>${t("sort_pro")}</option>
        </select>
        <span class="cx-count-tag" id="cx-count-tag">${res.countText}</span>
      </div>
      <div id="cx-results">${res.html}</div>
    `;
  }

  function renderEngineFlagsStrip(ab) {
    const e = ab.eng || {};
    const pills = [];
    if (e.aoe_inc) pills.push(`<span class="cx-eng-pill info">${t("v_aoe")}</span>`);
    if (e.amp === 1) pills.push(`<span class="cx-eng-pill good">${t("v_amp_y")}</span>`);
    else if (e.amp === 0) pills.push(`<span class="cx-eng-pill">${t("v_amp_n")}</span>`);
    if (e.root_dis) pills.push(`<span class="cx-eng-pill warn">${t("e_root_dis")}</span>`);
    if (e.imm) pills.push(`<span class="cx-eng-pill good">${t("e_imm")}</span>`);
    if (e.ign_bs) pills.push(`<span class="cx-eng-pill">${t("e_ign_bs")}</span>`);
    if (e.ign_turn) pills.push(`<span class="cx-eng-pill good">${t("e_ign_turn")}</span>`);
    if (e.no_cc) pills.push(`<span class="cx-eng-pill">${t("e_no_cc")}</span>`);
    if (e.bldg) pills.push(`<span class="cx-eng-pill info">${t("e_bldg")}</span>`);
    if (e.invul) pills.push(`<span class="cx-eng-pill info">${t("e_invul")}</span>`);
    if (e.no_anc) pills.push(`<span class="cx-eng-pill warn">${t("e_no_anc")}</span>`);
    if (e.no_illu) pills.push(`<span class="cx-eng-pill">${t("e_no_illu")}</span>`);
    if (e.dead) pills.push(`<span class="cx-eng-pill">${t("e_dead")}</span>`);
    if (!pills.length) return "";
    return `<div class="cx-eng-strip"><span class="cx-eng-lbl">${t("eng_lbl")}</span>${pills.join("")}</div>`;
  }

  function renderDossierSkillsTab(h, loc) {
    const fmtMod = (mods) => (mods || []).map((m) => `<span class="cx-vtag ${m.src}" style="margin-left:4px">${t("v_" + m.src)} ${esc(m.v)}</span>`).join("");
    const abCards = h.abilities.map((aid) => {
      const ab = state.abMap.get(aid);
      if (!ab) return "";
      const l = loc.ab[aid] || {};
      const e = ab.eng || {};
      const meta = [];
      if (ab.cd) meta.push(`<span>⏱️ ${t("cd")}: <strong>${esc(ab.cd.replace(/\s+/g, " / "))}</strong>${fmtMod(e.cd_m)}</span>`);
      if (ab.mc) meta.push(`<span>💧 ${t("mc")}: <strong>${esc(ab.mc.replace(/\s+/g, " / "))}</strong></span>`);
      if (ab.cr && ab.cr !== "0") meta.push(`<span>🎯 ${t("cr")}: <strong>${esc(ab.cr.replace(/\s+/g, " / "))}</strong>${fmtMod(e.cr_m)}</span>`);
      if (ab.cp) meta.push(`<span>⚡ ${t("cp")}: <strong>${esc(ab.cp)}s</strong></span>`);
      if (e.chg) meta.push(`<span>🔋 ${t("chg")}: <strong>×${esc(e.chg)}${e.chgt ? " (" + esc(e.chgt.replace(/\s+/g, "/")) + "s)" : ""}</strong></span>`);

      const shownVals = (ab.vals || []).filter((vr) => !(vr.v === "0" && !vr.tal && !vr.scep && !vr.shard && !vr.lv));
      const valsHtml = shownVals.length ? `
        <div class="cx-val-grid">
          ${shownVals.map((vr) => {
            const label = (l.vl && l.vl[vr.k]) || vr.k.replace(/_/g, " ");
            const vtags = [];
            if (vr.aoe) vtags.push(`<span class="cx-vtag aoe">${t("v_aoe")}</span>`);
            if (vr.amp === 1) vtags.push(`<span class="cx-vtag amp-y">${t("v_amp_y")}</span>`);
            else if (vr.amp === 0) vtags.push(`<span class="cx-vtag amp-n">${t("v_amp_n")}</span>`);
            if (vr.lv) vtags.push(`<span class="cx-vtag lv">${t("v_lv")} ${esc(vr.lv)}</span>`);
            if (vr.tal) vtags.push(`<span class="cx-vtag tal">${t("v_tal")} ${esc(vr.tal)}</span>`);
            if (vr.scep) vtags.push(`<span class="cx-vtag scep">${t("v_scep")} ${esc(vr.scep)}</span>`);
            if (vr.shard) vtags.push(`<span class="cx-vtag shard">${t("v_shard")} ${esc(vr.shard)}</span>`);
            return `<div class="cx-val-item">
              <div class="cx-val-top"><span class="cx-val-k" title="${esc(vr.k)}">${esc(label)}</span><span class="cx-val-v">${esc(vr.v.replace(/\s+/g, " / "))}</span></div>
              ${vtags.length ? `<div class="cx-val-tags">${vtags.join("")}</div>` : ""}
            </div>`;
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
          ${renderEngineFlagsStrip(ab)}
          ${scepHtml}
          ${shardHtml}
          ${notesHtml}
        </article>`;
    }).join("");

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
      <h3 class="cx-sec-title" style="margin-top:4px">${t("sec_abilities")}</h3>
      <div class="cx-ab-list">${abCards}</div>
      ${tRows.length ? `<h3 class="cx-sec-title">${t("sec_talents")}</h3><div class="cx-talent-tree">${tRows.join("")}</div>` : ""}
    `;
  }

  function renderDossierMetaTab(h) {
    if (!state.meta) {
      ensureExtraData("meta").then(() => render());
      return `<div class="cx-loading"><div class="cx-spinner"></div><span>${esc(t("meta_syncing"))}</span></div>`;
    }
    const hm = (state.meta.heroes && state.meta.heroes[h.slug]) || null;
    if (!hm) return `<div class="cx-loading">${esc(t("empty"))}</div>`;

    const phases = [
      ["start", "ph_start"],
      ["early", "ph_early"],
      ["mid", "ph_mid"],
      ["late", "ph_late"],
    ];
    const buildCards = phases.map(([pk, tk]) => {
      const arr = filterPhaseItems((hm.builds && hm.builds[pk]) || [], pk);
      const maxC = arr.length ? Math.max(1, arr[0].c) : 1;
      return `
        <div class="cx-phase-card">
          <h4 class="cx-phase-title">${t(tk)}</h4>
          <div class="cx-build-list">
            ${arr.map((it) => `
              <div class="cx-build-row">
                <img src="${esc(itemIconByKey(it.k))}" alt="" loading="lazy" onerror="this.style.opacity=0.2">
                <div class="cx-build-info">
                  <div class="cx-build-name">${esc(itemNameByKey(it.k))}</div>
                  <div class="cx-bar-track"><div class="cx-bar-fill" style="width:${Math.max(8, Math.round(100 * it.c / maxC))}%"></div></div>
                </div>
                <span class="cx-build-cnt">${it.c.toLocaleString()}</span>
              </div>`).join("") || `<span style="font-size:12px;color:var(--text-dim)">—</span>`}
          </div>
        </div>`;
    }).join("");

    const renderMuList = (arr, isBest) => (arr || []).map((m) => {
      const opp = state.heroMap.get(m.s);
      if (!opp) return "";
      const sign = m.adv > 0 ? "+" : "";
      return `
        <div class="cx-mu-row" data-open-hero="${esc(opp.slug)}">
          <img src="${esc(opp.img)}" alt="" loading="lazy">
          <div class="cx-mu-name">${esc(nameOf(opp))}<small>${t("games_n", m.g)}</small></div>
          <div class="cx-mu-stat">
            <span class="cx-mu-adv ${isBest ? "pos" : "neg"}">${sign}${m.adv.toFixed(1)}%</span>
            <span class="cx-mu-wr">WR ${m.wr.toFixed(1)}%</span>
          </div>
        </div>`;
    }).join("");

    return `
      <div class="cx-source-bar">
        <span class="cx-source-pill">${esc(t("src_meta", state.meta.updated_at || ""))}</span>
        <span class="cx-source-pill"><strong>${t("hi_wr_lbl")}:</strong> ${(hm.hi_wr ?? 50).toFixed(1)}% (${(hm.hi_picks || 0).toLocaleString()} ${t("games_n", "").trim()}) · <strong>${t("all_wr_lbl")}:</strong> ${(hm.all_wr ?? 50).toFixed(1)}% (${(hm.all_picks || 0).toLocaleString()})</span>
      </div>
      <h3 class="cx-sec-title" style="margin-top:4px">${t("sec_builds")}</h3>
      <div class="cx-build-phases">${buildCards}</div>
      <h3 class="cx-sec-title">${t("sec_matchups")}</h3>
      <div class="cx-mu-grid">
        <div class="cx-mu-card">
          <h4 class="cx-phase-title" style="color:var(--ok)">${t("mu_best")}</h4>
          <div class="cx-mu-list">${renderMuList(hm.best, true)}</div>
        </div>
        <div class="cx-mu-card">
          <h4 class="cx-phase-title" style="color:#fb7185">${t("mu_worst")}</h4>
          <div class="cx-mu-list">${renderMuList(hm.worst, false)}</div>
        </div>
      </div>
    `;
  }

  function renderDossierInteractionsTab(h) {
    if (!state.interactions) {
      ensureExtraData("interactions").then(() => render());
      return `<div class="cx-loading"><div class="cx-spinner"></div><span>${esc(t("loading"))}</span></div>`;
    }
    const abs = h.abilities.map((id) => state.abMap.get(id)).filter(Boolean);
    const threats = abs.filter((a) => a.bkb === "yes" || a.dmg === "pure" || a.dispel === "no");
    const breakables = abs.filter((a) => a.breakable === "yes");
    const targeted = abs.filter((a) => a.linkens === "yes" || a.lotus === "yes");
    const strongDebuffs = abs.filter((a) => a.dispel === "strong" && a.dispel_target !== "buff");
    const basicDebuffs = abs.filter((a) => a.dispel === "basic" && a.dispel_target !== "buff");
    const purgeBuffs = abs.filter((a) => (a.dispel === "basic" || a.dispel === "strong") && a.dispel_target === "buff");

    // Bidirectional curated interactions: direct entries + cross-referenced entries mentioning this hero in `vs`!
    const direct = (state.interactions && state.interactions[h.slug]) || [];
    const cross = [];
    for (const [otherSlug, list] of Object.entries(state.interactions || {})) {
      if (otherSlug === h.slug) continue;
      for (const entry of list) {
        if ((entry.vs || []).includes(h.slug)) {
          cross.push({ ...entry, vs: [otherSlug, ...(entry.vs || []).filter((x) => x !== h.slug)] });
        }
      }
    }
    const allSig = [...direct, ...cross];

    const matrixRows = abs.map((ab) => {
      const e = ab.eng || {};
      const bkbCell = ab.bkb === "yes" ? `<span class="cx-m-gold">${t("yes_s")}</span>` : ab.bkb === "allies_yes" ? `<span class="cx-m-yes">${t("bkb_ally")}</span>` : `<span class="cx-m-no">${t("no_s")}</span>`;
      let dispCell = `<span class="cx-m-no">${t("no_s")}</span>`;
      const tgtLbl = ab.dispel_target === "buff" ? ` (${t("buff_s")})` : ab.dispel_target === "debuff" ? ` (${t("debuff_s")})` : "";
      if (ab.dispel === "strong") dispCell = `<span class="cx-m-warn">${t("disp_strong")}${tgtLbl}</span>`;
      else if (ab.dispel === "basic") dispCell = `<span class="cx-m-yes">${t("disp_basic")}${tgtLbl}</span>`;
      else if (ab.dispel === "no") dispCell = `<span style="color:#d8b4fe;font-weight:700">${t("disp_no")}</span>`;
      const brkCell = ab.breakable === "yes" ? `<span class="cx-m-warn">${t("yes_s")}</span>` : `<span class="cx-m-no">${t("no_s")}</span>`;
      const lnkCell = (ab.linkens === "yes" || ab.lotus === "yes") ? `<span style="color:#93c5fd;font-weight:700">${ab.linkens === "yes" ? "🔮" : ""}${ab.lotus === "yes" ? "🪷" : ""}</span>` : `<span class="cx-m-no">${t("no_s")}</span>`;
      const rootCell = e.root_dis ? `<span class="cx-m-warn">${t("yes_s")}</span>` : `<span class="cx-m-no">${t("no_s")}</span>`;
      const aoeCell = e.aoe_inc ? `<span style="color:#7dd3fc;font-weight:800">${t("yes_s")}</span>` : `<span class="cx-m-no">${t("no_s")}</span>`;
      const ampCell = e.amp === 1 ? `<span class="cx-m-yes">${t("yes_s")}</span>` : e.amp === 0 ? `<span class="cx-m-no">✗</span>` : `<span class="cx-m-no">${t("no_s")}</span>`;
      const dmgCell = ab.dmg !== "none" ? `<span class="cx-badge dmg-${ab.dmg}" style="padding:1px 7px;font-size:10.5px">${t("dmg_" + ab.dmg)}</span>` : `<span class="cx-m-no">${t("no_s")}</span>`;
      return `
        <tr>
          <td><div style="display:flex;align-items:center;gap:8px;font-weight:700;color:#fff"><img src="${esc(ab.icon)}" alt="" style="width:28px;height:28px;border-radius:6px;object-fit:cover">${esc(nameOf(ab))}</div></td>
          <td>${bkbCell}</td>
          <td>${dispCell}</td>
          <td>${brkCell}</td>
          <td>${lnkCell}</td>
          <td>${rootCell}</td>
          <td>${aoeCell}</td>
          <td>${ampCell}</td>
          <td>${dmgCell}</td>
        </tr>`;
    }).join("");

    return `
      <h3 class="cx-sec-title" style="margin-top:4px">${t("matrix_title")}</h3>
      <div class="cx-matrix-wrap">
        <table class="cx-matrix-table">
          <thead>
            <tr>
              <th>${t("m_ab")}</th><th>${t("m_bkb")}</th><th>${t("m_disp")}</th><th>${t("m_brk")}</th>
              <th>${t("m_lnk")}</th><th>${t("m_root")}</th><th>${t("m_aoe")}</th><th>${t("m_amp")}</th><th>${t("m_dmg")}</th>
            </tr>
          </thead>
          <tbody>${matrixRows}</tbody>
        </table>
      </div>

      <div class="cx-inter-grid">
        <div class="cx-inter-box">
          <h4>${t("ih_threats_title")}</h4>
          <p class="cx-inter-sub">${threats.length ? t("ih_threats_desc") : t("ih_no_threats")}</p>
          ${threats.length ? `<div class="cx-chip-list">${threats.map((a) => abChipHtml(a)).join("")}</div>` : ""}
        </div>

        <div class="cx-inter-box">
          <h4>${t("ih_break_title")}</h4>
          <p class="cx-inter-sub">${breakables.length ? t("ih_break_yes", breakables.length) : t("ih_break_no")}</p>
          ${breakables.length ? `
            <div class="cx-chip-list">${breakables.map((a) => abChipHtml(a)).join("")}</div>
            <div class="cx-chip-list">${itemChipHtml("silver_edge")}${heroChipHtml("viper")}${heroChipHtml("shadow_demon")}${heroChipHtml("hoodwink")}</div>
          ` : ""}
        </div>

        <div class="cx-inter-box">
          <h4>${t("ih_linken_title")}</h4>
          <p class="cx-inter-sub">${targeted.length ? t("ih_linken_yes", targeted.length) : t("ih_linken_no")}</p>
          ${targeted.length ? `
            <div class="cx-chip-list">${targeted.map((a) => abChipHtml(a)).join("")}</div>
            <div class="cx-chip-list">${itemChipHtml("sphere")}${itemChipHtml("lotus_orb")}${heroChipHtml("antimage")}</div>
          ` : ""}
        </div>

        <div class="cx-inter-box">
          <h4>${t("ih_dispel_title")}</h4>
          ${strongDebuffs.length ? `
            <p class="cx-inter-sub">${t("ih_dispel_strong")}</p>
            <div class="cx-chip-list">${strongDebuffs.map((a) => abChipHtml(a)).join("")}</div>
            <div class="cx-chip-list">${heroChipHtml("abaddon")}${heroChipHtml("oracle")}${heroChipHtml("legion_commander")}${itemChipHtml("black_king_bar")}</div>
          ` : ""}
          ${basicDebuffs.length ? `
            <p class="cx-inter-sub">${t("ih_dispel_basic")}</p>
            <div class="cx-chip-list">${basicDebuffs.map((a) => abChipHtml(a)).join("")}</div>
            <div class="cx-chip-list">${itemChipHtml("manta")}${itemChipHtml("cyclone")}${itemChipHtml("lotus_orb")}${itemChipHtml("satanic")}</div>
          ` : ""}
          ${purgeBuffs.length ? `
            <p class="cx-inter-sub">${t("ih_dispel_buff")}</p>
            <div class="cx-chip-list">${purgeBuffs.map((a) => abChipHtml(a)).join("")}</div>
            <div class="cx-chip-list">${itemChipHtml("nullifier")}${itemChipHtml("cyclone")}${heroChipHtml("oracle")}${heroChipHtml("shadow_demon")}</div>
          ` : ""}
          ${(!strongDebuffs.length && !basicDebuffs.length && !purgeBuffs.length) ? `<p class="cx-inter-sub">${t("ih_dispel_none")}</p>` : ""}
        </div>
      </div>

      <h3 class="cx-sec-title">${t("ih_sig_title")}</h3>
      ${allSig.length ? `
        <div class="cx-sig-list">
          ${allSig.map((e) => `
            <div class="cx-sig-card">
              <p class="cx-sig-text">${esc(e[state.lang] || e.en)}</p>
              <div class="cx-chip-list">${(e.vs || []).filter((s) => state.heroMap.has(s)).map((s) => heroChipHtml(s)).join("")}</div>
            </div>`).join("")}
        </div>
      ` : `<div class="cx-inter-box"><p class="cx-inter-sub">${t("ih_sig_empty")}</p></div>`}
    `;
  }

  function buildCosmeticsGridHtml(h, loc) {
    const allCos = (state.cosmetics && state.cosmetics[h.slug]) || [];
    const q = state.cosSearch.trim().toLowerCase();
    const filtered = allCos.filter((c) => {
      if (state.cosFilter === "arcana" && c.r !== "arcana" && c.r !== "persona" && c.r !== "ancient") return false;
      if (state.cosFilter === "immortal" && c.r !== "immortal") return false;
      if (state.cosFilter === "bundle" && c.slot !== "bundle") return false;
      if (state.cosFilter === "excl" && !c.ex) return false;
      if (state.cosFilter === "taunt" && c.slot !== "taunt") return false;
      if (state.cosFilter === "single" && (c.slot === "bundle" || c.slot === "taunt")) return false;
      if (!q) return true;
      const locN = (loc.cos && loc.cos[c.id]) || c.en;
      return `${locN} ${c.en} ${slotLabel(c.slot)}`.toLowerCase().includes(q);
    });

    const cards = filtered.map((c) => {
      const locN = (loc.cos && loc.cos[c.id]) || c.en;
      const mUrl = `https://steamcommunity.com/market/search?appid=570&q=${encodeURIComponent(c.en)}`;
      const modsHtml = (c.ab && c.ab.length) ? `
        <div class="cx-chip-list" style="margin-top:2px">
          ${c.ab.map((aid) => {
            const ab = state.abMap.get(aid);
            return ab ? `<span class="cx-mini-entity" style="cursor:default;font-size:11px"><img src="${esc(ab.icon)}" alt="" style="width:18px;height:18px" loading="lazy">${esc(nameOf(ab))}</span>` : "";
          }).join("")}
        </div>` : "";
      const partsHtml = c.pc ? `<div class="cx-parts-line">${t("cos_parts", c.pc)}${(c.ps && c.ps.length) ? " · " + c.ps.map((s) => esc(slotLabel(s))).join(" / ") : ""}</div>` : "";
      return `
        <article class="cx-cos-card r-${esc(c.r)}">
          <div class="cx-cos-thumb">
            <img src="${esc(c.img)}?v=${VER}" alt="${esc(locN)}" loading="lazy" width="180" height="120">
            ${c.ex ? `<span class="cx-excl-tag">${t("cos_excl_badge")}</span>` : ""}
            <span class="cx-rarity-tag ${esc(c.r)}">${t("r_" + c.r)}</span>
          </div>
          <div class="cx-cos-body">
            <div>
              <div class="cx-cos-name">${esc(locN)}</div>
              ${locN !== c.en ? `<div class="cx-cos-en">${esc(c.en)}</div>` : ""}
            </div>
            ${partsHtml}
            ${modsHtml}
            <div class="cx-cos-foot">
              <span>${esc(slotLabel(c.slot))}${c.d ? " · " + esc(c.d) : ""}</span>
              <a href="${esc(mUrl)}" target="_blank" rel="noopener" class="cx-market-link">${t("steam_market")}</a>
            </div>
          </div>
        </article>`;
    }).join("");
    return {
      count: filtered.length,
      html: filtered.length ? `<div class="cx-cos-grid">${cards}</div>` : `<div class="cx-loading">${esc(t("empty"))}</div>`,
    };
  }

  function renderDossierCosmeticsTab(h, loc) {
    if (!state.cosmetics) {
      ensureExtraData("cosmetics").then(() => render());
      return `<div class="cx-loading"><div class="cx-spinner"></div><span>${esc(t("loading"))}</span></div>`;
    }
    const lore = (loc.lore && loc.lore[h.slug]) || "";
    const allCos = state.cosmetics[h.slug] || [];
    const cntArc = allCos.filter((c) => c.r === "arcana" || c.r === "persona" || c.r === "ancient").length;
    const cntImm = allCos.filter((c) => c.r === "immortal").length;
    const cntBun = allCos.filter((c) => c.slot === "bundle").length;
    const cntEx = allCos.filter((c) => !!c.ex).length;
    const cntTnt = allCos.filter((c) => c.slot === "taunt").length;
    const cntSng = allCos.filter((c) => c.slot !== "bundle" && c.slot !== "taunt").length;
    const res = buildCosmeticsGridHtml(h, loc);

    return `
      <div class="cx-source-bar">
        <span class="cx-source-pill">${esc(t("src_vpk", state.core.generated_at || ""))}</span>
      </div>

      <div class="cx-toolbar">
        <strong style="color:var(--gold-bright);font-size:14px">${t("cos_title", allCos.length)}</strong>
        <div class="cx-search-wrap" style="max-width:260px">
          <span class="cx-search-ico">🔍</span>
          <input type="search" id="cos-search" class="cx-search-input" value="${esc(state.cosSearch)}" placeholder="${esc(t("cos_search"))}">
        </div>
        <div class="cx-pill-group" style="width:100%">
          ${[
            ["all", "cos_all", allCos.length],
            ["arcana", "cos_arcana", cntArc],
            ["immortal", "cos_immortal", cntImm],
            ["bundle", "cos_bundle", cntBun],
            ["excl", "cos_excl", cntEx],
            ["taunt", "cos_taunt", cntTnt],
            ["single", "cos_single", cntSng],
          ].filter(([, , n], idx) => idx === 0 || n > 0).map(([ck, tk, n]) => `
            <button type="button" class="cx-pill ${state.cosFilter === ck ? "is-active" : ""}" data-cosf="${ck}">${t(tk)} (${n})</button>
          `).join("")}
        </div>
      </div>
      <div id="cx-cos-results">${res.html}</div>

      ${lore ? `
        <section class="cx-lore-card" style="margin-top:20px">
          <h3 class="cx-sec-title" style="margin:0">${t("lore_title")}</h3>
          <p class="cx-lore-text">${esc(lore)}</p>
        </section>` : ""}
    `;
  }

  function renderHeroDossier(slug) {
    const h = state.heroMap.get(slug);
    if (!h) return renderHeroesView();
    const loc = state.locCache[state.lang] || { ab: {}, ta: {}, lore: {}, cos: {} };
    const st = calcHeroStats(h, state.heroLvl);
    const s = h.stats;

    let subHtml = "";
    if (state.heroSub === "meta") subHtml = renderDossierMetaTab(h);
    else if (state.heroSub === "interactions") subHtml = renderDossierInteractionsTab(h);
    else if (state.heroSub === "cosmetics") subHtml = renderDossierCosmeticsTab(h, loc);
    else subHtml = renderDossierSkillsTab(h, loc);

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
            ${h.roles.map((r) => `<span class="cx-role-tag">${esc(roleLabel(r))}</span>`).join("")}
          </div>

          <div class="cx-lvl-panel">
            <div class="cx-lvl-head">
              <strong>📈 ${t("lvl_calc")}: Lv <span id="lvl-val">${state.heroLvl}</span></strong>
              <input type="range" id="lvl-slider" class="cx-lvl-slider" min="1" max="30" value="${state.heroLvl}">
              <div class="cx-lvl-presets">
                ${[1, 6, 12, 18, 25, 30].map((lv) => `<button type="button" class="${state.heroLvl === lv ? "is-active" : ""}" data-set-lvl="${lv}">${lv}</button>`).join("")}
              </div>
              <label class="cx-bonus-toggle"><input type="checkbox" id="bonus-stats-cb" ${state.heroBonusStats ? "checked" : ""}><span>${t("bonus_stats")}</span></label>
            </div>
            <div class="cx-stat-grid" id="dossier-stat-grid">
              ${renderHeroStatGridInner(h, state.heroLvl)}
            </div>
          </div>
        </div>
      </section>

      <div class="cx-subtabs" role="tablist">
        ${[["skills", "sub_skills"], ["meta", "sub_meta"], ["interactions", "sub_inter"], ["cosmetics", "sub_cos"]].map(([sk, tk]) => `
          <button type="button" class="cx-subtab ${state.heroSub === sk ? "is-active" : ""}" data-hsub="${sk}" role="tab">${t(tk)}</button>
        `).join("")}
      </div>

      ${subHtml}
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
    if (flag === "aoe_inc") return !!(ab.eng && ab.eng.aoe_inc);
    if (flag === "root_dis") return !!(ab.eng && ab.eng.root_dis);
    if (flag === "bldg") return !!(ab.eng && ab.eng.bldg);
    return true;
  }

  function buildLabResults() {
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

    return {
      countText: t("abs_shown", matched.length, state.core.abilities.length),
      html: matched.length ? `
        <div class="cx-lab-grid">${cards}</div>
        ${matched.length > state.lLimit ? `<button type="button" class="cx-btn primary cx-load-more" id="lab-more">${t("load_more", matched.length - state.lLimit)}</button>` : ""}
      ` : `<div class="cx-loading">${esc(t("empty"))}</div>`,
    };
  }

  function renderLabView() {
    const flagDefs = [
      ["bkb", "lab_f_bkb"], ["strong", "lab_f_strong"], ["basic", "lab_f_basic"],
      ["undisp", "lab_f_undisp"], ["brk", "lab_f_brk"], ["lnk", "lab_f_lnk"],
      ["lotus", "lab_f_lotus"], ["pure", "lab_f_pure"], ["innate", "lab_f_innate"],
      ["scep", "lab_f_scep"], ["shard", "lab_f_shard"], ["chan", "lab_f_chan"],
      ["aoe_inc", "lab_f_aoe"], ["root_dis", "lab_f_root"], ["bldg", "lab_f_bldg"],
    ];
    const presets = (I18N[state.lang] || I18N.en).presets;
    const res = buildLabResults();
    return `
      <div class="cx-source-bar">
        <span class="cx-source-pill">${esc(t("src_vpk", state.core.generated_at || ""))}</span>
      </div>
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
        <span class="cx-count-tag" id="cx-count-tag">${res.countText}</span>
        <div class="cx-lab-filters">
          ${flagDefs.map(([fk, tk]) => `
            <button type="button" class="cx-pill ${state.lFlags.has(fk) ? "is-active" : ""}" data-lflag="${fk}">${t(tk)}</button>
          `).join("")}
        </div>
      </div>
      <div id="cx-results">${res.html}</div>
    `;
  }

  function buildItemsResults() {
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
        return `<span class="cx-recipe-chip"><img src="${esc(itemIconByKey(ck))}" alt="" loading="lazy">${esc(cn)}</span>`;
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

    return {
      countText: t("items_shown", list.length, state.core.items.length),
      html: list.length ? `<div class="cx-item-grid">${cards}</div>` : `<div class="cx-loading">${esc(t("empty"))}</div>`,
    };
  }

  function renderItemsView() {
    const res = buildItemsResults();
    return `
      <div class="cx-source-bar">
        <span class="cx-source-pill">${esc(t("src_vpk", state.core.generated_at || ""))}</span>
      </div>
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
        <span class="cx-count-tag" id="cx-count-tag">${res.countText}</span>
      </div>
      <div id="cx-results">${res.html}</div>
    `;
  }

  function buildCompareRowsHtml(hA, hB, lvl) {
    const sA = calcHeroStats(hA, lvl);
    const sB = calcHeroStats(hB, lvl);
    const cmpHi = (a, b) => (a > b ? 1 : b > a ? 2 : 0);
    const cmpLo = (a, b) => (a < b ? 1 : b < a ? 2 : 0);
    const countFlag = (h, fn) => h.abilities.filter((id) => { const a = state.abMap.get(id); return a && fn(a); }).length;
    const rows = [
      [t("wr_label"), `${hA.wr.toFixed(1)}%`, `${hB.wr.toFixed(1)}%`, cmpHi(hA.wr, hB.wr)],
      [t("stat_hp"), sA.hp.toLocaleString(), sB.hp.toLocaleString(), cmpHi(sA.hp, sB.hp)],
      [t("stat_mana"), sA.mana.toLocaleString(), sB.mana.toLocaleString(), cmpHi(sA.mana, sB.mana)],
      [t("stat_dmg"), `${sA.dmin}–${sA.dmax}`, `${sB.dmin}–${sB.dmax}`, cmpHi(sA.dmin + sA.dmax, sB.dmin + sB.dmax)],
      [t("stat_arm"), `${sA.armor.toFixed(1)}`, `${sB.armor.toFixed(1)}`, cmpHi(sA.armor, sB.armor)],
      [t("stat_ehp"), sA.ehp.toLocaleString(), sB.ehp.toLocaleString(), cmpHi(sA.ehp, sB.ehp)],
      [t("stat_hpr"), `+${sA.hpRegen.toFixed(1)}/s · ${sA.mrTotal.toFixed(1)}%`, `+${sB.hpRegen.toFixed(1)}/s · ${sB.mrTotal.toFixed(1)}%`, cmpHi(sA.hpRegen, sB.hpRegen)],
      [t("stat_ms"), `${hA.stats.ms}`, `${hB.stats.ms}`, cmpHi(hA.stats.ms, hB.stats.ms)],
      ["BAT / APS", `${hA.stats.bat} (${sA.aps.toFixed(2)}/s)`, `${hB.stats.bat} (${sB.aps.toFixed(2)}/s)`, cmpHi(sA.aps, sB.aps)],
      [t("stat_ap"), `${hA.stats.ap}s`, `${hB.stats.ap}s`, cmpLo(hA.stats.ap, hB.stats.ap)],
      [t("stat_turn"), `${hA.stats.turn}`, `${hB.stats.turn}`, cmpHi(hA.stats.turn, hB.stats.turn)],
      [t("stat_vis"), `${hA.stats.day} / ${hA.stats.night}`, `${hB.stats.day} / ${hB.stats.night}`, cmpHi(hA.stats.day + hA.stats.night, hB.stats.day + hB.stats.night)],
      [t("cmp_bkb_spells"), countFlag(hA, (a) => a.bkb === "yes"), countFlag(hB, (a) => a.bkb === "yes"), 0],
      [t("cmp_brk_spells"), countFlag(hA, (a) => a.breakable === "yes"), countFlag(hB, (a) => a.breakable === "yes"), 0],
      [t("cmp_strong_spells"), countFlag(hA, (a) => a.dispel === "strong"), countFlag(hB, (a) => a.dispel === "strong"), 0],
    ];
    return rows.map(([lbl, va, vb, w]) => `
      <tr>
        <td class="${w === 1 ? "cx-win" : ""}">${esc(va)}</td>
        <td>${esc(lbl)}</td>
        <td class="${w === 2 ? "cx-win" : ""}">${esc(vb)}</td>
      </tr>`).join("");
  }

  function renderCompareView() {
    const hA = state.heroMap.get(state.cmpA) || state.core.heroes[0];
    const hB = state.heroMap.get(state.cmpB) || state.core.heroes[1];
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
        <strong>${t("cmp_lv")}: Lv <span id="cmp-lvl-val">${state.cmpLvl}</span></strong>
        <input type="range" id="cmp-lvl" class="cx-lvl-slider" style="max-width:300px" min="1" max="30" value="${state.cmpLvl}">
        <div class="cx-lvl-presets">
          ${[1, 6, 12, 18, 25, 30].map((lv) => `<button type="button" class="${state.cmpLvl === lv ? "is-active" : ""}" data-cmplvl="${lv}">${lv}</button>`).join("")}
        </div>
      </div>

      <table class="cx-cmp-table">
        <thead>
          <tr>
            <th style="text-align:right">${esc(nameOf(hA))}</th>
            <th style="text-align:center" id="cmp-th-lvl">Lv ${state.cmpLvl}</th>
            <th style="text-align:left">${esc(nameOf(hB))}</th>
          </tr>
        </thead>
        <tbody id="cmp-tbody">
          ${buildCompareRowsHtml(hA, hB, state.cmpLvl)}
        </tbody>
      </table>
    `;
  }

  function render() {
    if (!state.core) return;
    applyStaticI18n();

    document.querySelectorAll(".cx-nav-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.tab === state.tab);
    });
    const banner = document.getElementById("cx-hero-banner");
    if (banner) banner.style.display = (state.tab === "heroes" && state.heroSlug) ? "none" : "";

    const view = document.getElementById("cx-view");
    if (!view) return;
    if (state.tab === "heroes") {
      view.innerHTML = state.heroSlug ? renderHeroDossier(state.heroSlug) : renderHeroesView();
    } else if (state.tab === "meta") {
      view.innerHTML = renderMetaTableView();
    } else if (state.tab === "lab") {
      view.innerHTML = renderLabView();
    } else if (state.tab === "items") {
      view.innerHTML = renderItemsView();
    } else if (state.tab === "compare") {
      view.innerHTML = renderCompareView();
    }
    bindViewEvents();
  }

  function syncHash(push = false) {
    let h = "#heroes";
    if (state.tab === "heroes" && state.heroSlug) {
      h = state.heroSub === "skills" ? `#hero/${state.heroSlug}` : `#hero/${state.heroSlug}/${state.heroSub}`;
    } else if (state.tab === "meta") h = "#meta";
    else if (state.tab === "lab") {
      const f = Array.from(state.lFlags).join(",");
      h = f ? `#lab/${f}` : "#lab";
    } else if (state.tab === "items") h = "#items";
    else if (state.tab === "compare") h = `#compare/${state.cmpA}/${state.cmpB}`;
    if (location.hash !== h) {
      if (push) history.pushState(null, "", h);
      else history.replaceState(null, "", h);
    }
  }

  function parseHash() {
    const raw = (location.hash || "#heroes").replace(/^#\/?/, "");
    const parts = raw.split("/").filter(Boolean);
    const head = parts[0] || "heroes";
    if (head === "hero" && parts[1] && state.heroMap.has(parts[1])) {
      state.tab = "heroes";
      state.heroSlug = parts[1];
      state.heroSub = ["skills", "meta", "interactions", "cosmetics"].includes(parts[2]) ? parts[2] : "skills";
    } else if (head === "meta") {
      state.tab = "meta";
      state.heroSlug = null;
    } else if (head === "lab") {
      state.tab = "lab";
      state.heroSlug = null;
      if (parts[1]) state.lFlags = new Set(parts[1].split(",").filter(Boolean));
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

  function bindCardClicks(container) {
    if (!container) return;
    container.querySelectorAll("[data-open-hero]").forEach((el) => {
      const open = () => {
        state.tab = "heroes";
        state.heroSlug = el.dataset.openHero;
        state.heroSub = "skills";
        state.cosFilter = "all";
        state.cosSearch = "";
        syncHash(true);
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
      el.addEventListener("click", open);
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
    container.querySelectorAll("[data-open-hero-meta]").forEach((el) => {
      el.addEventListener("click", () => {
        state.tab = "heroes";
        state.heroSlug = el.dataset.openHeroMeta;
        state.heroSub = "meta";
        syncHash(true);
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
    container.querySelectorAll("[data-jump-item]").forEach((el) => {
      el.addEventListener("click", () => {
        state.tab = "items";
        state.heroSlug = null;
        state.iCat = "all";
        state.iSearch = itemNameByKey(el.dataset.jumpItem);
        syncHash(true);
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
    const lMore = container.querySelector("#lab-more");
    if (lMore) lMore.addEventListener("click", () => { state.lLimit += 60; updateResultsOnly(); });
  }

  function updateResultsOnly() {
    const resEl = document.getElementById("cx-results");
    const cntEl = document.getElementById("cx-count-tag");
    if (!resEl) return;
    let res = null;
    if (state.tab === "heroes" && !state.heroSlug) res = buildHeroesResults();
    else if (state.tab === "meta" && state.meta) res = buildMetaResults();
    else if (state.tab === "lab") res = buildLabResults();
    else if (state.tab === "items") res = buildItemsResults();
    if (!res) return;
    resEl.innerHTML = res.html;
    if (cntEl) cntEl.textContent = res.countText;
    bindCardClicks(resEl);
  }

  function bindSearchImeSafe(inputEl, onCommit) {
    if (!inputEl) return;
    let composing = false;
    inputEl.addEventListener("compositionstart", () => { composing = true; });
    inputEl.addEventListener("compositionend", () => {
      composing = false;
      onCommit(inputEl.value);
    });
    inputEl.addEventListener("input", (e) => {
      if (composing || e.isComposing) return;
      onCommit(inputEl.value);
    });
  }

  function updateHeroLvlInPlace(newLvl) {
    state.heroLvl = newLvl;
    const h = state.heroMap.get(state.heroSlug);
    if (!h) return;
    const lvSpan = document.getElementById("lvl-val");
    const grid = document.getElementById("dossier-stat-grid");
    const slider = document.getElementById("lvl-slider");
    if (lvSpan) lvSpan.textContent = String(newLvl);
    if (slider) slider.value = String(newLvl);
    if (grid) grid.innerHTML = renderHeroStatGridInner(h, newLvl);
    document.querySelectorAll("[data-set-lvl]").forEach((b) => {
      b.classList.toggle("is-active", Number(b.dataset.setLvl) === newLvl);
    });
  }

  function updateCmpLvlInPlace(newLvl) {
    state.cmpLvl = newLvl;
    const hA = state.heroMap.get(state.cmpA) || state.core.heroes[0];
    const hB = state.heroMap.get(state.cmpB) || state.core.heroes[1];
    const lvSpan = document.getElementById("cmp-lvl-val");
    const thLv = document.getElementById("cmp-th-lvl");
    const tb = document.getElementById("cmp-tbody");
    const slider = document.getElementById("cmp-lvl");
    if (lvSpan) lvSpan.textContent = String(newLvl);
    if (thLv) thLv.textContent = `Lv ${newLvl}`;
    if (slider) slider.value = String(newLvl);
    if (tb) tb.innerHTML = buildCompareRowsHtml(hA, hB, newLvl);
    document.querySelectorAll("[data-cmplvl]").forEach((b) => {
      b.classList.toggle("is-active", Number(b.dataset.cmplvl) === newLvl);
    });
  }

  function bindViewEvents() {
    const view = document.getElementById("cx-view");
    if (!view) return;
    bindCardClicks(view);

    // Dossier Sub-tabs
    view.querySelectorAll("[data-hsub]").forEach((b) => b.addEventListener("click", () => {
      state.heroSub = b.dataset.hsub;
      syncHash(false);
      render();
    }));
    view.querySelectorAll("[data-cosf]").forEach((b) => b.addEventListener("click", () => {
      state.cosFilter = b.dataset.cosf;
      render();
    }));
    bindSearchImeSafe(document.getElementById("cos-search"), (v) => {
      state.cosSearch = v;
      const h = state.heroMap.get(state.heroSlug);
      const el = document.getElementById("cx-cos-results");
      if (h && el) el.innerHTML = buildCosmeticsGridHtml(h, state.locCache[state.lang] || { cos: {} }).html;
    });
    const bonusCb = document.getElementById("bonus-stats-cb");
    if (bonusCb) bonusCb.addEventListener("change", () => {
      state.heroBonusStats = bonusCb.checked;
      updateHeroLvlInPlace(state.heroLvl);
    });

    // Heroes filters (IME-safe: never destroys search <input>!)
    bindSearchImeSafe(document.getElementById("h-search"), (v) => { state.hSearch = v; updateResultsOnly(); });
    view.querySelectorAll("[data-hattr]").forEach((b) => b.addEventListener("click", () => { state.hAttr = b.dataset.hattr; render(); }));
    view.querySelectorAll("[data-hatk]").forEach((b) => b.addEventListener("click", () => { state.hAtk = b.dataset.hatk; render(); }));
    const hsort = document.getElementById("h-sort");
    if (hsort) hsort.addEventListener("change", () => { state.hSort = hsort.value; updateResultsOnly(); });

    // Meta table filters (IME-safe)
    bindSearchImeSafe(document.getElementById("m-search"), (v) => { state.mSearch = v; updateResultsOnly(); });
    view.querySelectorAll("[data-mattr]").forEach((b) => b.addEventListener("click", () => { state.mAttr = b.dataset.mattr; render(); }));
    const msort = document.getElementById("m-sort");
    if (msort) msort.addEventListener("change", () => { state.mSort = msort.value; updateResultsOnly(); });

    // Dossier header actions
    const dBack = document.getElementById("dossier-back");
    if (dBack) dBack.addEventListener("click", () => { state.heroSlug = null; syncHash(true); render(); });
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
      syncHash(true);
      render();
    });
    const lvlS = document.getElementById("lvl-slider");
    if (lvlS) lvlS.addEventListener("input", () => updateHeroLvlInPlace(Number(lvlS.value)));
    view.querySelectorAll("[data-set-lvl]").forEach((b) => b.addEventListener("click", () => updateHeroLvlInPlace(Number(b.dataset.setLvl))));

    // Lab events (IME-safe)
    bindSearchImeSafe(document.getElementById("l-search"), (v) => { state.lSearch = v; state.lLimit = 48; updateResultsOnly(); });
    view.querySelectorAll("[data-lflag]").forEach((b) => b.addEventListener("click", () => {
      const fk = b.dataset.lflag;
      if (state.lFlags.has(fk)) state.lFlags.delete(fk); else state.lFlags.add(fk);
      state.lLimit = 48;
      syncHash(false);
      render();
    }));
    view.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => {
      const p = (I18N[state.lang] || I18N.en).presets[Number(b.dataset.preset)];
      if (p) {
        state.lFlags = new Set(p.f);
        state.lSearch = "";
        state.lLimit = 48;
        syncHash(false);
        render();
      }
    }));
    const lReset = document.getElementById("lab-reset");
    if (lReset) lReset.addEventListener("click", () => { state.lFlags.clear(); state.lSearch = ""; state.lLimit = 48; syncHash(false); render(); });
    const lCopy = document.getElementById("lab-copy");
    if (lCopy) lCopy.addEventListener("click", () => {
      navigator.clipboard?.writeText(location.href).catch(() => {});
      toast(t("copied"));
    });

    // Items events (IME-safe)
    bindSearchImeSafe(document.getElementById("i-search"), (v) => { state.iSearch = v; updateResultsOnly(); });
    view.querySelectorAll("[data-icat]").forEach((b) => b.addEventListener("click", () => { state.iCat = b.dataset.icat; render(); }));

    // Compare events (60fps in-place slider)
    const cmpA = document.getElementById("cmp-a");
    const cmpB = document.getElementById("cmp-b");
    if (cmpA) cmpA.addEventListener("change", () => { state.cmpA = cmpA.value; syncHash(false); render(); });
    if (cmpB) cmpB.addEventListener("change", () => { state.cmpB = cmpB.value; syncHash(false); render(); });
    const cmpLvl = document.getElementById("cmp-lvl");
    if (cmpLvl) cmpLvl.addEventListener("input", () => updateCmpLvlInPlace(Number(cmpLvl.value)));
    view.querySelectorAll("[data-cmplvl]").forEach((b) => b.addEventListener("click", () => updateCmpLvlInPlace(Number(b.dataset.cmplvl))));
  }

  async function init() {
    state.lang = detectLang();
    applyStaticI18n();

    document.querySelectorAll(".cx-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tab = btn.dataset.tab;
        if (state.tab === "heroes") state.heroSlug = null;
        syncHash(true);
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
      syncHash(true);
      render();
    });
    const onNavBack = () => { parseHash(); render(); };
    window.addEventListener("hashchange", onNavBack);
    window.addEventListener("popstate", onNavBack);

    try {
      const [coreRes, locData] = await Promise.all([
        fetch(`data/codex_core.json?v=${VER}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
        ensureLoc(state.lang),
      ]);
      state.core = coreRes;
      state.locCache[state.lang] = locData;

      for (const h of coreRes.heroes) state.heroMap.set(h.slug, h);
      for (const a of coreRes.abilities) {
        state.abMap.set(a.id, a);
        if (a.bkb === "yes") state.heroBkbCount.set(a.hero, (state.heroBkbCount.get(a.hero) || 0) + 1);
      }
      for (const it of coreRes.items) {
        state.itemMap.set(it.id, it);
        state.itemByKey.set(it.k, it);
      }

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
