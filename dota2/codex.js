(() => {
  "use strict";

  const VER = "500";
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
    costume: { zh: "主题装扮", en: "Costume", ru: "Костюм" },
  };

  const I18N = {
    zh: {
      page_title: "Dota 2 机制百科 & 交互实验室 — 128 英雄出装克制、745 技能交互、至宝不朽饰品图鉴",
      brand_title: "Dota 2 机制百科",
      brand_sub: "VPK 实提取 · 交互实验室",
      back_midway: "← 迷乱奇境主站",
      back_midway_short: "返回迷乱奇境主站",
      nav_heroes: "全 128 英雄",
      nav_draft: "BP 阵容胜率",
      nav_meta: "版本 Meta 榜",
      nav_lab: "交互实验室",
      nav_mechanics: "底层公式",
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
      e_ign_sil: "🔓 无视沉默", e_unrest: "⚡ 眩晕时可放", e_no_proc: "🛡️ 不触发魔棒/被动", e_ign_inv: "👁️ 隐身施法不显形",
      e_alt_cast: "🔄 Alt 切换模式", e_vec: "↗️ 矢量施法", e_mute_dis: "🔇 锁闭时禁用", e_self_cast: "🔁 可双击自施",
      e_bldg: "🏰 对建筑/塔有效", e_tree: "🌲 可选定树木", e_invul: "✨ 对无敌有效", e_no_anc: "🚫 不作用远古野", e_no_ch: "🐻 不作用英雄级单位", e_no_cm: "🏃 移动施法不停顿",
      e_no_illu: "🚫 不作用幻象", e_dead: "💀 对阵亡目标有效", e_no_invis_t: "👁️‍🗨️ 不作用隐身目标", e_no_eth: "👻 不作用虚无目标",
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
      // Interactive Armory Wardrobe
      wd_title: "✨ 武装库互动试穿台（自由穿搭 · 实时技能图标 & 款式 & 特效）",
      wd_auto: "👑 一键穿至宝/不朽", wd_rand: "🎲 随机混搭", wd_reset: "🔄 恢复原版", wd_share: "🔗 分享穿搭",
      wd_skillbar: "🎮 实时技能栏（点任意被改图标查看原版 vs 皮肤版对比）",
      wd_inv_title: "🎒 专属装备图标替换",
      wd_mod_badge: "改图标", wd_orig_lbl: "原版图标", wd_new_lbl: "饰品图标",
      wd_portrait_mod: "✨ 专属头像/小地图",
      wd_fx_p: (n) => `✨ 技能粒子 ×${n}`, wd_fx_a: (n) => `🌟 周身特效 ×${n}`,
      wd_fx_s: (n) => `🔊 专属音效 ×${n}`, wd_fx_m: (n) => `🎬 专属动作 ×${n}`, wd_fx_e: (n) => `👾 改模型 ×${n}`,
      wd_fx_none: "当前为原版外观，点击下方任意饰品或右上角「一键穿至宝/不朽」立即体验换装",
      wd_slot_empty: "点击下方饰品试穿", wd_slot_filter: (s) => `当前仅显示槽位：${s}（点此清除）`,
      wd_equip: "👔 试穿", wd_equipped: "✓ 已穿戴",
      wd_tag_ic: (n) => `🖼️ 改${n}图标`, wd_tag_st: (n) => `🎨 ${n}款式`, wd_tag_fx: (n) => `✨ 特效×${n}`, wd_tag_snd: "🔊 改音效",
      wd_by_item: "来自已穿戴：", wd_style_lbl: "款式",
      wd_3d_mode: "🧊 3D 试穿", wd_2d_mode: "🖼️ 2D 头像", wd_3d_loading: "正在载入 Valve 3D 骨骼与饰品模型…",
      wd_3d_spin: "🔄 自动旋转", wd_3d_drag: "拖拽 360° 旋转 · 滚轮缩放", wd_tag_3d: "🧊 3D可穿",
      wd_fx_video: "🎬 原版技能演示 (Valve)", wd_promo_video: "🎬 官方至宝/身心实机展示", wd_filter_3d: "🧊 3D可试穿",
      wd_base_form: "⚔️ 本体", wd_persona_form: "🎭 身心", wd_rack_search: "搜本槽位饰品…", wd_rack_all: "全部槽位", wd_rack_empty: "该槽位暂无匹配饰品", wd_archive_title: "📚 完整饰品档案 & Steam 市场查价",
      // Lab
      lab_f_bkb: "🛡️ 穿 BKB", lab_f_strong: "✨ 仅强驱散", lab_f_basic: "✨ 弱驱散可解",
      lab_f_undisp: "🔒 不可驱散", lab_f_brk: "🗡️ 大隐刀可破", lab_f_lnk: "🔮 触发林肯",
      lab_f_lotus: "🪷 莲花反弹", lab_f_pure: "💎 纯粹伤害", lab_f_innate: "🌟 先天技能",
      lab_f_scep: "📘 A 杖升级", lab_f_shard: "💎 魔晶升级", lab_f_chan: "🎯 持续施法",
      lab_f_aoe: "🔵 吃血精石 AOE", lab_f_root: "🔒 缠绕时禁用", lab_f_bldg: "🏰 可打建筑/塔",
      lab_f_unrest: "⚡ 眩晕时可放", lab_f_ign_sil: "🔓 无视沉默", lab_f_vec: "↗️ 矢量施法", lab_f_no_proc: "🛡️ 不触发魔棒",
      // Draft 5v5 Calculator
      draft_rad: "🌿 天辉 Radiant", draft_dire: "🔥 夜魇 Dire",
      draft_pick_for: "当前选人目标", draft_empty_slot: "空位",
      draft_demo: "⚡ 载入经典 5v5", draft_swap: "⇄ 互换阵营", draft_clear: "🗑️ 清空",
      draft_search: "搜索候选英雄（中文 / 英文，如 斧王、敌法、Axe）…",
      draft_base_delta: "英雄基础胜率差", draft_mu_delta: "阵容克制净优势",
      draft_pairs_title: "关键单点克制（影响最大的对位）",
      draft_rec_title: (side, n) => n > 0 ? `🎯 为【${side}】推荐的最佳克制选人（按对敌方总克制分排序）` : `🎯 点击英雄加入【${side}】（按当前版本胜率排序）`,
      draft_add_rad: "+ 天辉", draft_add_dire: "+ 夜魇",
      draft_vs_prefix: "对", draft_full_toast: "该阵营已满 5 人，点击头像右上角 × 可移除。",
      draft_audit_title: "🔬 双方阵容 VPK 底层机制审计（独有引擎维度对比）",
      da_bkb: "🛡️ 穿 BKB 技能", da_pure: "💎 纯粹伤害", da_brk: "🗡️ 可被大隐刀破除被动",
      da_strong: "✨ 仅强驱散硬控", da_lnk: "🔮 林肯/莲花高价值指向", da_root_bldg: "🔒 缠绕禁用 / 🏰 拆塔",
      da_tip_bkb: (r, d) => r > d ? "天辉拥有更多穿 BKB 硬控/输出，夜魇核心不能完全依赖 BKB 硬顶。" : d > r ? "夜魇穿 BKB 穿透能力更强，天辉核心需提前准备林肯/吹风/站位。" : "双方 BKB 穿透手段相当，团战拉扯决定胜负。",
      da_tip_pure: (r, d) => r > d ? "天辉纯粹伤害更足，高护甲/高魔抗前排在天辉面前收益下降，建议撑纯血量。" : d > r ? "夜魇纯粹伤害更强，天辉前排优先堆生命值而非纯堆护甲/魔抗。" : "双方纯粹伤害输出均衡。",
      da_tip_brk: (rList, dList) => {
        const parts = [];
        if (dList.length) parts.push(`天辉推荐出大隐刀针对：${dList.join("、")}`);
        if (rList.length) parts.push(`夜魇推荐出大隐刀针对：${rList.join("、")}`);
        return parts.length ? parts.join("；") : "双方均无高优先级可破坏被动，一般无需强出白银之锋。";
      },
      da_tip_strong: (r, d) => r > d ? "天辉强驱散级硬控更多，夜魇团战需重点防先手或补黑皇杖/强驱散救人。" : d > r ? "夜魇强驱散硬控更多，天辉建议尽早 BKB 或辅助补微光/盘子。" : "双方高优先级硬控数量接近。",
      da_tip_lnk: (r, d) => r > d ? "天辉单体指向技能密集，夜魇核心出林肯/莲花回报极高。" : d > r ? "夜魇指向点控较多，天辉核心出林肯/莲花能极大提升容错。" : "双方指向性技能数量相近。",
      da_tip_rb: (rr, dr, rb, db) => `缠绕禁用位移：天辉 ${rr} vs 夜魇 ${dr} · 可打建筑技能：天辉 ${rb} vs 夜魇 ${db}。`,
      src_matrix: (d) => `🎯 128×128 完整英雄克制矩阵：OpenDota 全量对位实时统计 + 经验贝叶斯 K=50 平滑去噪（同步于 ${d}）· 机制审计直读 Valve VPK`,
      // Mechanics & Formulas
      mech_h2: "📖 Dota 2 Valve C++ 底层公式演算器 & 核心机制速查",
      mech_lead: "所有公式均直接核对自 Valve 官方客户端底层逻辑与 7.33+ 新版减益免疫机制，拖动滑块实时演算，点击标签一键反查全 745 技能。",
      mc_armor_t: "🛡️ 护甲与物理等效血量 (Armor & Physical EHP)",
      mc_armor_lbl: "护甲值 (Armor)", mc_hp_lbl: "最大生命值 (HP)",
      mc_phys_red: "物理减伤 / 增伤", mc_ehp_out: "物理等效血量", mc_per_arm: "每 +1 正护甲收益",
      mc_mr_t: "🔮 魔抗乘法叠算 · 智力魔抗 · 7.33+ BKB",
      mc_int_lbl: "英雄智力 (INT)", mc_mr_extra: "装备/技能魔抗", mc_mr_bkb: "开启 BKB（7.33+ 减益免疫 +60% 魔抗）",
      mc_mr_tot: "总魔法抗性", mc_mr_mult: "实际受魔伤倍率", mc_mr_ehp: "每 1000 HP 魔法 EHP",
      mc_as_t: "⚡ 攻速 / BAT / 实际攻击前摇演算器",
      mc_hero_preset: "载入英雄真实 VPK 参数", mc_agi_lbl: "敏捷 (AGI)", mc_bonus_as: "额外攻速 (Bonus AS)",
      mc_aps_out: "每秒攻击 (APS)", mc_int_out: "攻击间隔", mc_ap_out: "实际攻击前摇",
      mc_rules_h3: "🔬 核心底层判定规则与一键反查",
      mc_jump_bkb: "🛡️ 查全 125 个穿 BKB 技能", mc_jump_bkb_pure: "⚡ 穿 BKB + 纯粹伤害",
      mc_jump_strong: "✨ 查仅强驱散技能", mc_jump_undisp: "🔒 查不可驱散技能",
      mc_jump_brk: "🗡️ 查全可破被动", mc_jump_unrest: "⚡ 查眩晕时可放技能",
      mc_jump_root: "🔒 查缠绕禁用技能", mc_jump_noproc: "🛡️ 查不触发魔棒技能",
      mc_jump_aoe: "🔵 查吃血精石 AOE 技能", mc_jump_bldg: "🏰 查可打建筑/塔技能",
      mc_jump_heroes: "⚔️ 去全 128 英雄参数表",
      mc_r1_t: "1. 7.33+ 减益免疫（BKB / Debuff Immunity）真实机制",
      mc_r1_b: "黑皇杖自 7.33 起不再提供 100% 魔免，而是给予【减益免疫 + 60% 魔法抗性 + 对纯伤与反弹伤免疫】。不穿 BKB 的魔法技能依然可以对 BKB 目标施放但无 debuff 且只造成 40% 伤（若减益持续时间超过 BKB 结束，剩余时间会在 BKB 结束后立刻生效！）；穿 BKB 技能则无视减益免疫直接触发控制与全额纯粹伤害。",
      mc_r2_t: "2. 驱散层级（弱驱散 / 强驱散 / 不可驱散 / 进攻驱散）",
      mc_r2_b: "弱驱散（分身斧、吹风、莲花、大鞋、撒旦）可解除绝大多数减速、沉默与持续伤害；强驱散（亚巴顿套、神谕大、军团强攻、全能天恩、海象/潮汐海妖外壳）额外解除绝大多数眩晕；进攻驱散（否决挂件 Nullifier、吹风、暗影恶魔大）专门用于扒掉敌方身上的增益 Buff（如微光、推推、风杖、绿杖、斧王淘汰加速、电魂/死灵法等）。",
      mc_r3_t: "3. 破坏（Break）与主动附带被动判定",
      mc_r3_b: "破坏（白银之锋大隐刀、毒龙大、毒狗 A 杖、森海飞霞大）会禁用技能的被动部分，但不会关闭光环的独立判定或不可破坏核心机制（如某些先天技能或带 IsBreakable=0 标记的技能）。本站已严格交叉核对 Valve VPK 的 IsBreakable 与官方 Notes，剔除了 50+ 个纯主动技能的误报。",
      mc_r4_t: "4. 施法判定链：无视沉默、眩晕可放、缠绕禁用与魔棒触发",
      mc_r4_b: "Valve 引擎通过独立的 AbilityBehavior 位掩码控制细节：UNRESTRICTED 允许在被眩晕时依然手动施放（如亚巴顿大招、熊战士 A 杖大）；ROOT_DISABLES 标记所有在缠绕（阿托斯/老树/冰女）状态下灰掉无法按出的位移技；DONT_PROC_OTHER_ABILITIES 不会给敌方魔棒充能也不会触发余震/炽魂/反击螺旋类技能响应。",
      mc_r5_t: "5. 属性公式、碰撞体积（Hull Radius 8 vs 24）与全才 0.45",
      mc_r5_b: "1 力量 = +22 HP & +0.1 回血；1 敏捷 = +1 攻速 & +1/6 护甲；1 智力 = +12 MP & +0.05 回蓝 & +0.1% 乘法魔抗；全才英雄每点全属性提供 +0.45 攻击力。绝大多数英雄碰撞半径为 24，仅有极少数小体积英雄（如娜迦海妖、猴子、狼人等）为 8，穿兵卡位手感显著更滑溜。Lv 17/19/21/22/23/24/26 共 7 个黄点可提供 +14 全属性。",
      mc_r6_t: "6. 血精石 AOE 加成、技能增强（Spell Amp）与拆塔判定",
      mc_r6_b: "并非所有范围技能都吃血精石/格雷普尼尔的 AOE 范围加成——只有 VPK 中显式标记 affected_by_aoe_increase=1 的数值项才生效；同理，CalculateSpellDamageTooltip=0 的技能（如基于最大生命百分比或特定固定伤）不吃技能增强。本站已逐项解析全部 745 个技能的字段并支持一键反查。",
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
      nav_draft: "5v5 Draft WR",
      nav_meta: "Live Meta",
      nav_lab: "Interaction Lab",
      nav_mechanics: "Formulas",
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
      e_ign_sil: "🔓 Ignores Silence", e_unrest: "⚡ Castable Stunned", e_no_proc: "🛡️ No Stick/Proc", e_ign_inv: "👁️ Casts in Invis",
      e_alt_cast: "🔄 Alt-Cast Mode", e_vec: "↗️ Vector Target", e_mute_dis: "🔇 Mute Disables", e_self_cast: "🔁 Self-Castable",
      e_bldg: "🏰 Affects Buildings", e_tree: "🌲 Targets Trees", e_invul: "✨ Hits Invulnerable", e_no_anc: "🚫 No Ancients", e_no_ch: "🐻 No Creep-Heroes", e_no_cm: "🏃 Castable Moving",
      e_no_illu: "🚫 No Illusions", e_dead: "💀 Targets Dead", e_no_invis_t: "👁️‍🗨️ Ignores Invis", e_no_eth: "👻 Ignores Ethereal",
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
      wd_title: "✨ Interactive Armory Wardrobe (Mix & Match · Live Skill Icons & Styles)",
      wd_auto: "👑 Auto-Equip Arcana/Immortal", wd_rand: "🎲 Randomize", wd_reset: "🔄 Default", wd_share: "🔗 Share Outfit",
      wd_skillbar: "🎮 Live Ability Bar (Click any modified icon for Before vs After)",
      wd_inv_title: "🎒 Custom Item Icons",
      wd_mod_badge: "Custom", wd_orig_lbl: "Default", wd_new_lbl: "Equipped",
      wd_portrait_mod: "✨ Custom Portrait/Minimap",
      wd_fx_p: (n) => `✨ Spell FX ×${n}`, wd_fx_a: (n) => `🌟 Ambient ×${n}`,
      wd_fx_s: (n) => `🔊 Custom Sound ×${n}`, wd_fx_m: (n) => `🎬 Custom Anim ×${n}`, wd_fx_e: (n) => `👾 Custom Model ×${n}`,
      wd_fx_none: "Wearing default hero look — equip any item below or click Auto-Equip Arcana/Immortal.",
      wd_slot_empty: "Click an item below", wd_slot_filter: (s) => `Filtering slot: ${s} (click to clear)`,
      wd_equip: "👔 Equip", wd_equipped: "✓ Equipped",
      wd_tag_ic: (n) => `🖼️ ${n} Icon${n > 1 ? "s" : ""}`, wd_tag_st: (n) => `🎨 ${n} Styles`, wd_tag_fx: (n) => `✨ FX×${n}`, wd_tag_snd: "🔊 Sound",
      wd_by_item: "Modified by: ", wd_style_lbl: "Style",
      wd_3d_mode: "🧊 3D View", wd_2d_mode: "🖼️ 2D Portrait", wd_3d_loading: "Loading Valve 3D skeleton & cosmetics…",
      wd_3d_spin: "🔄 Auto-Spin", wd_3d_drag: "Drag 360° · Scroll zoom", wd_tag_3d: "🧊 3D",
      wd_fx_video: "🎬 Default Ability Demo (Valve)", wd_promo_video: "🎬 Official Arcana/Persona Showcase", wd_filter_3d: "🧊 3D Try-On",
      wd_base_form: "⚔️ Base Hero", wd_persona_form: "🎭 Persona", wd_rack_search: "Search slot items…", wd_rack_all: "All Slots", wd_rack_empty: "No items in this slot", wd_archive_title: "📚 Full Cosmetics Archive & Steam Market",
      lab_f_bkb: "🛡️ Pierces BKB", lab_f_strong: "✨ Strong Dispel", lab_f_basic: "✨ Basic Dispel",
      lab_f_undisp: "🔒 Undispellable", lab_f_brk: "🗡️ Breakable", lab_f_lnk: "🔮 Linken's",
      lab_f_lotus: "🪷 Lotus", lab_f_pure: "💎 Pure DMG", lab_f_innate: "🌟 Innate",
      lab_f_scep: "📘 Scepter", lab_f_shard: "💎 Shard", lab_f_chan: "🎯 Channelled",
      lab_f_aoe: "🔵 AoE+ Scaling", lab_f_root: "🔒 Root Disables", lab_f_bldg: "🏰 Hits Buildings",
      lab_f_unrest: "⚡ Castable Stunned", lab_f_ign_sil: "🔓 Ignores Silence", lab_f_vec: "↗️ Vector Target", lab_f_no_proc: "🛡️ No Stick/Proc",
      draft_rad: "🌿 Radiant", draft_dire: "🔥 Dire",
      draft_pick_for: "Picking for", draft_empty_slot: "Empty",
      draft_demo: "⚡ Load 5v5 Demo", draft_swap: "⇄ Swap Sides", draft_clear: "🗑️ Clear",
      draft_search: "Search candidate hero (e.g. Axe, Anti-Mage, Invoker)…",
      draft_base_delta: "Baseline WR Delta", draft_mu_delta: "Counter Matchup Swing",
      draft_pairs_title: "Most Decisive Pairwise Matchups",
      draft_rec_title: (side, n) => n > 0 ? `🎯 Best Counter Picks for ${side} (Ranked by Total Matchup Advantage)` : `🎯 Pick Heroes for ${side} (Ranked by Current Patch WR)`,
      draft_add_rad: "+ Radiant", draft_add_dire: "+ Dire",
      draft_vs_prefix: "vs", draft_full_toast: "That side already has 5 heroes. Click × on a slot to remove one.",
      draft_audit_title: "🔬 Exclusive VPK Lineup Mechanics Audit (Radiant vs Dire)",
      da_bkb: "🛡️ BKB-Piercing Spells", da_pure: "💎 Pure Damage Spells", da_brk: "🗡️ Breakable Passives",
      da_strong: "✨ Strong-Dispel Disables", da_lnk: "🔮 Linken's / Lotus Targets", da_root_bldg: "🔒 Root-Blocked / 🏰 Tower Hit",
      da_tip_bkb: (r, d) => r > d ? "Radiant has more BKB-piercing disables/damage — Dire cores cannot rely solely on BKB." : d > r ? "Dire has stronger BKB-piercing tools — Radiant cores need positioning, Linken's, or saves." : "Balanced BKB-piercing pressure across both lineups.",
      da_tip_pure: (r, d) => r > d ? "Radiant packs more Pure damage — raw HP outperforms pure Armor/MR stacking for Dire." : d > r ? "Dire packs more Pure damage — Radiant frontliners should prioritize raw HP." : "Balanced Pure damage output on both sides.",
      da_tip_brk: (rList, dList) => {
        const parts = [];
        if (dList.length) parts.push(`Radiant Silver Edge value vs: ${dList.join(", ")}`);
        if (rList.length) parts.push(`Dire Silver Edge value vs: ${rList.join(", ")}`);
        return parts.length ? parts.join(" · ") : "Neither draft relies heavily on Break-vulnerable passives.";
      },
      da_tip_strong: (r, d) => r > d ? "Radiant has more Strong-Dispel-only disables — Dire needs early BKB or Strong Dispel saves." : d > r ? "Dire has more Strong-Dispel-only disables — Radiant needs BKB or defensive saves." : "Even Strong-Dispel disable pressure.",
      da_tip_lnk: (r, d) => r > d ? "Radiant has dense unit-target spells — high Linken's Sphere / Lotus Orb value for Dire." : d > r ? "Dire has dense unit-target spells — high Linken's Sphere / Lotus Orb value for Radiant." : "Similar unit-target spell density on both teams.",
      da_tip_rb: (rr, dr, rb, db) => `Root-disabled mobility: Rad ${rr} vs Dire ${dr} · Building-hit spells: Rad ${rb} vs Dire ${db}.`,
      src_matrix: (d) => `🎯 Complete 128×128 Matchup Matrix: Live OpenDota Head-to-Head + Empirical Bayes K=50 Smoothing (${d}) · Mechanics Audit straight from Valve VPK`,
      mech_h2: "📖 Dota 2 Valve C++ Engine Formula Calculators & Rules Reference",
      mech_lead: "Every formula is verified directly against Valve's live engine & 7.33+ Debuff Immunity rules. Drag sliders to calculate live and jump straight into the 745-ability Interaction Lab.",
      mc_armor_t: "🛡️ Armor & Physical EHP Calculator",
      mc_armor_lbl: "Armor", mc_hp_lbl: "Max HP",
      mc_phys_red: "Physical Reduction", mc_ehp_out: "Physical EHP", mc_per_arm: "EHP per +1 Armor",
      mc_mr_t: "🔮 Magic Resistance Stacking · INT · 7.33+ BKB",
      mc_int_lbl: "Hero INT", mc_mr_extra: "Item / Skill MR", mc_mr_bkb: "BKB Active (7.33+ Debuff Immunity +60% MR)",
      mc_mr_tot: "Total Magic Resist", mc_mr_mult: "Magic DMG Taken", mc_mr_ehp: "Magic EHP / 1000 HP",
      mc_as_t: "⚡ Attack Speed / BAT / Actual Attack Point",
      mc_hero_preset: "Load Hero VPK Preset", mc_agi_lbl: "Agility (AGI)", mc_bonus_as: "Bonus Attack Speed",
      mc_aps_out: "Attacks / Sec", mc_int_out: "Attack Interval", mc_ap_out: "Actual Attack Point",
      mc_rules_h3: "🔬 Verified Valve Engine Rules & One-Click Lab Lookups",
      mc_jump_bkb: "🛡️ All 125 BKB-Piercing", mc_jump_bkb_pure: "⚡ BKB-Piercing + Pure",
      mc_jump_strong: "✨ Strong Dispel Only", mc_jump_undisp: "🔒 Undispellable",
      mc_jump_brk: "🗡️ All Breakable Passives", mc_jump_unrest: "⚡ Castable While Stunned",
      mc_jump_root: "🔒 Root-Disabled Spells", mc_jump_noproc: "🛡️ No Stick/Proc Spells",
      mc_jump_aoe: "🔵 AoE+ Scaling Spells", mc_jump_bldg: "🏰 Building-Hit Spells",
      mc_jump_heroes: "⚔️ Browse All 128 Heroes",
      mc_r1_t: "1. 7.33+ Debuff Immunity (BKB) Engine Mechanics",
      mc_r1_b: "Since 7.33, Black King Bar grants Debuff Immunity + 60% Magic Resistance + immunity to Pure & Reflected damage rather than 100% magic immunity. Non-piercing magical spells still deal 40% damage and apply their remaining debuff duration if they outlast BKB; BKB-piercing spells bypass Debuff Immunity for full disable and Pure damage.",
      mc_r2_t: "2. Dispel Hierarchy (Basic / Strong / Undispellable / Offensive)",
      mc_r2_b: "Basic Dispels (Manta, Eul's, Lotus Orb, Greaves, Satanic) remove slows, silences, and DoTs; Strong Dispels (Abaddon Shield, Oracle Ult, Legion Press the Attack, Omniknight Repel) also remove most stuns; Offensive Dispels (Nullifier, Eul's, Shadow Demon Purge) strip enemy self/ally buffs like Glimmer, Ghost, Eul's, and Axe Culling Blade haste.",
      mc_r3_t: "3. Break (Silver Edge) & Hybrid Active-Passive Verification",
      mc_r3_b: "Break disables passive components (Silver Edge, Viper Ult, Shadow Demon Scepter, Hoodwink Ult), but ignores abilities explicitly flagged unbreakable. This Codex cross-checks Valve VPK IsBreakable flags against AbilityBehavior & official Valve Notes to eliminate 50+ false-positive active abilities.",
      mc_r4_t: "4. Cast Bitmasks: Unrestricted, Ignore Silence, Root-Disables & No-Proc",
      mc_r4_b: "Valve's engine controls edge-case cast rules via AbilityBehavior bitmasks: UNRESTRICTED allows casting while stunned (Abaddon Borrowed Time, Ursa Enrage Scepter); ROOT_DISABLES greys out mobility spells while rooted; DONT_PROC_OTHER_ABILITIES prevents Magic Stick charges and reactive passives.",
      mc_r5_t: "5. Attribute Scaling, Hull Radius (8 vs 24) & Universal 0.45",
      mc_r5_b: "1 STR = +22 HP & +0.1 HP regen; 1 AGI = +1 AS & +1/6 Armor; 1 INT = +12 Mana, +0.05 Mana regen & +0.1% multiplicative MR; Universal heroes gain +0.45 attack damage per attribute point. Standard hero hull radius is 24, while nimble heroes (Naga Siren, Phantom Lancer, Lycan) use 8. Seven bonus stat nodes at Lv 17/19/21/22/23/24/26 grant +14 all stats.",
      mc_r6_t: "6. Bloodstone AoE+ Scaling, Spell Amp & Building Targeting",
      mc_r6_b: "Only values explicitly tagged affected_by_aoe_increase=1 in Valve VPK expand with Bloodstone / Gleipnir AoE bonuses; similarly, CalculateSpellDamageTooltip=0 values ignore Spell Amplification. All 745 abilities are parsed per-value and filterable directly in the Lab.",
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
      nav_draft: "5v5 Драфт WR",
      nav_meta: "Мета патча",
      nav_lab: "Лаборатория",
      nav_mechanics: "Формулы",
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
      e_ign_sil: "🔓 Игнор. безмолвие", e_unrest: "⚡ Можно в стане", e_no_proc: "🛡️ Не триггерит стики", e_ign_inv: "👁️ Не снимает инвиз",
      e_alt_cast: "🔄 Альт-каст", e_vec: "↗️ Векторный каст", e_mute_dis: "🔇 Блок при заглуш.", e_self_cast: "🔁 Каст на себя",
      e_bldg: "🏰 По строениям", e_tree: "🌲 По деревьям", e_invul: "✨ По неуязвимым", e_no_anc: "🚫 Не на древних", e_no_ch: "🐻 Не на крип-героев", e_no_cm: "🏃 Каст на ходу",
      e_no_illu: "🚫 Не на иллюзии", e_dead: "💀 На мёртвых", e_no_invis_t: "👁️‍🗨️ Не по невидимым", e_no_eth: "👻 Не по астралу",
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
      wd_title: "✨ Интерактивная примерочная (Слоты · Иконки умений · Стили · Эффекты)",
      wd_auto: "👑 Надеть Аркану/Иммортал", wd_rand: "🎲 Случайный сет", wd_reset: "🔄 Сбросить", wd_share: "🔗 Поделиться",
      wd_skillbar: "🎮 Панель способностей (нажмите на изменённую иконку для сравнения)",
      wd_inv_title: "🎒 Кастомные иконки предметов",
      wd_mod_badge: "Скин", wd_orig_lbl: "Обычная", wd_new_lbl: "Скин",
      wd_portrait_mod: "✨ Портрет/Миникарта",
      wd_fx_p: (n) => `✨ Эффекты ×${n}`, wd_fx_a: (n) => `🌟 Аура ×${n}`,
      wd_fx_s: (n) => `🔊 Звуки ×${n}`, wd_fx_m: (n) => `🎬 Анимации ×${n}`, wd_fx_e: (n) => `👾 Модели ×${n}`,
      wd_fx_none: "Базовый облик героя — примерьте предметы ниже или нажмите «Надеть Аркану/Иммортал».",
      wd_slot_empty: "Выберите предмет ниже", wd_slot_filter: (s) => `Фильтр слота: ${s} (сбросить)`,
      wd_equip: "👔 Примерить", wd_equipped: "✓ Надето",
      wd_tag_ic: (n) => `🖼️ ${n} икон.`, wd_tag_st: (n) => `🎨 ${n} стил.`, wd_tag_fx: (n) => `✨ FX×${n}`, wd_tag_snd: "🔊 Звук",
      wd_by_item: "Изменяет предмет: ", wd_style_lbl: "Стиль",
      wd_3d_mode: "🧊 3D Модель", wd_2d_mode: "🖼️ 2D Портрет", wd_3d_loading: "Загрузка 3D-модели и скинов Valve…",
      wd_3d_spin: "🔄 Вращение", wd_3d_drag: "Вращайте 360° · Колёсико зум", wd_tag_3d: "🧊 3D",
      wd_fx_video: "🎬 Базовое видео умения (Valve)", wd_promo_video: "🎬 Официальный обзор Арканы/Личности", wd_filter_3d: "🧊 3D Примерка",
      wd_base_form: "⚔️ Основа", wd_persona_form: "🎭 Личность", wd_rack_search: "Поиск по слоту…", wd_rack_all: "Все слоты", wd_rack_empty: "Нет предметов в этом слоте", wd_archive_title: "📚 Полный архив и торговая площадка Steam",
      lab_f_bkb: "🛡️ Сквозь БКБ", lab_f_strong: "✨ Сильное разв.", lab_f_basic: "✨ Базовое разв.",
      lab_f_undisp: "🔒 Не развеив.", lab_f_brk: "🗡️ Истощение", lab_f_lnk: "🔮 Линка",
      lab_f_lotus: "🪷 Лотос", lab_f_pure: "💎 Чистый урон", lab_f_innate: "🌟 Врождённая",
      lab_f_scep: "📘 Аганим", lab_f_shard: "💎 Осколок", lab_f_chan: "🎯 Прерываемая",
      lab_f_aoe: "🔵 Бонус AoE+", lab_f_root: "🔒 Блок в рутах", lab_f_bldg: "🏰 По строениям",
      lab_f_unrest: "⚡ Можно в стане", lab_f_ign_sil: "🔓 Игнор. безмолвие", lab_f_vec: "↗️ Векторный каст", lab_f_no_proc: "🛡️ Без стиков",
      draft_rad: "🌿 Силы Света", draft_dire: "🔥 Силы Тьмы",
      draft_pick_for: "Выбор для", draft_empty_slot: "Пусто",
      draft_demo: "⚡ Демо 5v5", draft_swap: "⇄ Поменять стороны", draft_clear: "🗑️ Очистить",
      draft_search: "Поиск героя (Axe, Anti-Mage, Invoker)…",
      draft_base_delta: "Разница базового WR", draft_mu_delta: "Перевес по контрпикам",
      draft_pairs_title: "Решающие матчапы 1 на 1",
      draft_rec_title: (side, n) => n > 0 ? `🎯 Лучшие контрпики для «${side}» (по суммарному перевесу)` : `🎯 Выберите героев для «${side}» (по винрейту патча)`,
      draft_add_rad: "+ Свет", draft_add_dire: "+ Тьма",
      draft_vs_prefix: "против", draft_full_toast: "В команде уже 5 героев. Нажмите × чтобы убрать героя.",
      draft_audit_title: "🔬 Аудит механик драфта из VPK (Свет vs Тьма)",
      da_bkb: "🛡️ Сквозь БКБ", da_pure: "💎 Чистый урон", da_brk: "🗡️ Пассивки под истощение",
      da_strong: "✨ Сильное развеивание", da_lnk: "🔮 Цели Линки/Лотоса", da_root_bldg: "🔒 Руты / 🏰 По башням",
      da_tip_bkb: (r, d) => r > d ? "У Света больше способностей сквозь БКБ — корам Тьмы нельзя полагаться только на БКБ." : d > r ? "У Тьмы сильнее контроль сквозь БКБ — Свету важны позиционка и сейвы." : "Давление сквозь БКБ сбалансировано.",
      da_tip_pure: (r, d) => r > d ? "У Света больше чистого урона — Тьме выгоднее наращивать ХП, а не только броню." : d > r ? "У Тьмы больше чистого урона — танкам Света лучше собирать чистое ХП." : "Чистый урон сбалансирован.",
      da_tip_brk: (rList, dList) => {
        const parts = [];
        if (dList.length) parts.push(`Свету полезен Silver Edge против: ${dList.join(", ")}`);
        if (rList.length) parts.push(`Тьме полезен Silver Edge против: ${rList.join(", ")}`);
        return parts.length ? parts.join(" · ") : "Критичных пассивок под истощение почти нет.";
      },
      da_tip_strong: (r, d) => r > d ? "У Света больше контроля под сильное развеивание — Тьме нужен ранний БКБ или сейв." : d > r ? "У Тьмы больше контроля под сильное развеивание — Свету нужен БКБ или сейвы." : "Уровень тяжёлого контроля примерно равен.",
      da_tip_lnk: (r, d) => r > d ? "У Света много направленных заклинаний — Тьме отлично зайдут Linken's и Lotus Orb." : d > r ? "У Тьмы много направленных заклинаний — Свету выгодны Linken's и Lotus Orb." : "Количество направленных заклинаний сопоставимо.",
      da_tip_rb: (rr, dr, rb, db) => `Блок в рутах: Свет ${rr} vs Тьма ${dr} · Урон по строениям: Свет ${rb} vs Тьма ${db}.`,
      src_matrix: (d) => `🎯 Полная матрица матчапов 128×128: статистика OpenDota + сглаживание по Байесу K=50 (${d}) · Аудит механик из Valve VPK`,
      mech_h2: "📖 Калькуляторы формул движка Dota 2 и справочник механик",
      mech_lead: "Все формулы проверены по движку Valve и правилам невосприимчивости к эффектам 7.33+. Двигайте ползунки и переходите в Лабораторию в один клик.",
      mc_armor_t: "🛡️ Калькулятор брони и физ. EHP",
      mc_armor_lbl: "Броня (Armor)", mc_hp_lbl: "Макс. ХП",
      mc_phys_red: "Физ. сопротивление", mc_ehp_out: "Физический EHP", mc_per_arm: "За +1 брони",
      mc_mr_t: "🔮 Маг. сопротивление · Интеллект · 7.33+ БКБ",
      mc_int_lbl: "Интеллект (INT)", mc_mr_extra: "Сопр. от предметов", mc_mr_bkb: "Активен БКБ (7.33+ +60% маг. сопр.)",
      mc_mr_tot: "Итоговое маг. сопр.", mc_mr_mult: "Множитель маг. урона", mc_mr_ehp: "Маг. EHP / 1000 ХП",
      mc_as_t: "⚡ Скорость атаки / BAT / Анимация атаки",
      mc_hero_preset: "Загрузить героя из VPK", mc_agi_lbl: "Ловкость (AGI)", mc_bonus_as: "Доп. скорость атаки",
      mc_aps_out: "Атак в сек (APS)", mc_int_out: "Интервал атак", mc_ap_out: "Реальная анимация",
      mc_rules_h3: "🔬 Ключевые правила движка и быстрые фильтры",
      mc_jump_bkb: "🛡️ Все 125 сквозь БКБ", mc_jump_bkb_pure: "⚡ Сквозь БКБ + Чистый",
      mc_jump_strong: "✨ Сильное развеивание", mc_jump_undisp: "🔒 Не развеивается",
      mc_jump_brk: "🗡️ Все под истощение", mc_jump_unrest: "⚡ Каст в стане",
      mc_jump_root: "🔒 Блок в рутах", mc_jump_noproc: "🛡️ Без стиков",
      mc_jump_aoe: "🔵 Бонус AoE+", mc_jump_bldg: "🏰 По строениям",
      mc_jump_heroes: "⚔️ Все 128 героев",
      mc_r1_t: "1. Невосприимчивость к эффектам (7.33+ БКБ)",
      mc_r1_b: "С патча 7.33 БКБ даёт невосприимчивость к дебаффам + 60% маг. сопротивления + защиту от чистого и отражённого урона. Непробивающие заклинания всё ещё наносят 40% урона, а их остаточный дебафф срабатывает после окончания БКБ.",
      mc_r2_t: "2. Иерархия развеивания (Базовое / Сильное / Атакующее)",
      mc_r2_b: "Базовое развеивание (Manta, Eul's, Lotus, Greaves, Satanic) снимает замедления и безмолвие; Сильное (Abaddon, Oracle, Legion, Omniknight) снимает оглушения; Атакующее (Nullifier, Eul's, Shadow Demon) снимает вражеские баффы.",
      mc_r3_t: "3. Истощение (Silver Edge) и гибридные способности",
      mc_r3_b: "Истощение отключает пассивные компоненты способностей. Наша база сверяет флаг IsBreakable из VPK с AbilityBehavior и заметками Valve, исключая ложные срабатывания на чистых активках.",
      mc_r4_t: "4. Битовые маски каста: в стане, в рутах и без стиков",
      mc_r4_b: "UNRESTRICTED позволяет нажать умение в оглушении (Abaddon Ult); ROOT_DISABLES блокирует мобильность в рутах; DONT_PROC_OTHER_ABILITIES не заряжает Magic Stick и не вызывает триггер-пассивки.",
      mc_r5_t: "5. Атрибуты, хитбокс (8 против 24) и универсалы 0.45",
      mc_r5_b: "1 Сила = +22 ХП и +0.1 реген; 1 Ловкость = +1 АС и +1/6 брони; 1 Интеллект = +12 маны и +0.1% маг. сопр.; Универсалы получают +0.45 урона за единицу любого стата. Хитбокс 8 (вместо 24) имеют Naga, PL и Lycan.",
      mc_r6_t: "6. Бонус AoE+ (Bloodstone), усиление заклинаний и урон по башням",
      mc_r6_b: "Только параметры с флагом affected_by_aoe_increase=1 в VPK растут от Bloodstone/Gleipnir; параметры с CalculateSpellDamageTooltip=0 не усиливаются от Spell Amp.",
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
    matrix: null,
    matrixIdx: new Map(),
    cosmetics: null,
    cosCache: new Map(),
    cosLoadingSlug: null,
    wardrobe3d: null,
    fxClips: null,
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
    wdEquipped: {},
    wdSlotFilter: "all",
    wdRackSlot: "weapon",
    wdRackSearch: "",
    wdRackOnly3d: false,
    wdPersonaMode: false,
    wdSelAb: null,
    wdPopOpen: false,
    wdPendingEq: null,
    wdViewMode: "3d", // 3d | 2d
    wd3dInstance: null,
    wd3dKey: "",
    // Heroes filter
    hSearch: "", hAttr: "all", hAtk: "all", hSort: "name",
    // Meta table filter
    mSearch: "", mAttr: "all", mSort: "wr",
    // Draft 5v5 Winrate & Counter Picker
    draftRad: [], draftDire: [], draftSide: "rad", draftBracket: "hi",
    draftSearch: "", draftRole: "all", draftAttr: "all",
    // Engine Formula Calculators (#mechanics)
    calcArmor: 10, calcHp: 2000,
    calcMrInt: 80, calcMrExtra: 20, calcMrBkb: false,
    calcAsHero: "antimage", calcAsAgi: 60, calcAsBonus: 100,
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
    } else if (kind === "matrix" && !state.matrix) {
      const r = await fetch(`data/matchup_matrix.json?v=${VER}`);
      if (r.ok) {
        state.matrix = await r.json();
        state.matrixIdx.clear();
        (state.matrix.slugs || []).forEach((s, i) => state.matrixIdx.set(s, i));
      }
    } else if (kind === "cosmetics" && !state.wardrobe3d) {
      const [w3Res, fxRes] = await Promise.all([
        fetch(`data/wardrobe_3d.json?v=${VER}`).catch(() => null),
        fetch(`data/wardrobe_fx_clips.json?v=${VER}`).catch(() => null),
      ]);
      state.wardrobe3d = (w3Res && w3Res.ok) ? await w3Res.json() : { heroes: {} };
      state.fxClips = (fxRes && fxRes.ok) ? await fxRes.json() : {};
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

    const buffSuffix = ab.dispel_target === "buff" ? ` (${t("buff_s")})` : "";
    if (ab.dispel === "strong") out.push(`<span class="cx-badge disp-strong">${t("disp_strong")}${buffSuffix}</span>`);
    else if (ab.dispel === "basic") out.push(`<span class="cx-badge disp-basic">${t("disp_basic")}${buffSuffix}</span>`);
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
    if (e.unrest) pills.push(`<span class="cx-eng-pill good">${t("e_unrest")}</span>`);
    if (e.ign_sil) pills.push(`<span class="cx-eng-pill good">${t("e_ign_sil")}</span>`);
    if (e.root_dis) pills.push(`<span class="cx-eng-pill warn">${t("e_root_dis")}</span>`);
    if (e.mute_dis) pills.push(`<span class="cx-eng-pill warn">${t("e_mute_dis")}</span>`);
    if (e.imm) pills.push(`<span class="cx-eng-pill good">${t("e_imm")}</span>`);
    if (e.ign_bs) pills.push(`<span class="cx-eng-pill">${t("e_ign_bs")}</span>`);
    if (e.ign_turn) pills.push(`<span class="cx-eng-pill good">${t("e_ign_turn")}</span>`);
    if (e.no_cc) pills.push(`<span class="cx-eng-pill">${t("e_no_cc")}</span>`);
    if (e.no_cm) pills.push(`<span class="cx-eng-pill good">${t("e_no_cm")}</span>`);
    if (e.no_proc) pills.push(`<span class="cx-eng-pill info">${t("e_no_proc")}</span>`);
    if (e.ign_inv) pills.push(`<span class="cx-eng-pill good">${t("e_ign_inv")}</span>`);
    if (e.alt_cast) pills.push(`<span class="cx-eng-pill info">${t("e_alt_cast")}</span>`);
    if (e.vec) pills.push(`<span class="cx-eng-pill info">${t("e_vec")}</span>`);
    if (e.self_cast) pills.push(`<span class="cx-eng-pill">${t("e_self_cast")}</span>`);
    if (e.bldg) pills.push(`<span class="cx-eng-pill info">${t("e_bldg")}</span>`);
    if (e.tree) pills.push(`<span class="cx-eng-pill">${t("e_tree")}</span>`);
    if (e.invul) pills.push(`<span class="cx-eng-pill info">${t("e_invul")}</span>`);
    if (e.no_anc) pills.push(`<span class="cx-eng-pill warn">${t("e_no_anc")}</span>`);
    if (e.no_ch) pills.push(`<span class="cx-eng-pill warn">${t("e_no_ch")}</span>`);
    if (e.no_illu) pills.push(`<span class="cx-eng-pill">${t("e_no_illu")}</span>`);
    if (e.dead) pills.push(`<span class="cx-eng-pill">${t("e_dead")}</span>`);
    if (e.no_invis_t) pills.push(`<span class="cx-eng-pill">${t("e_no_invis_t")}</span>`);
    if (e.no_eth) pills.push(`<span class="cx-eng-pill">${t("e_no_eth")}</span>`);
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
            <img src="${esc(ab.icon)}" alt="${esc(nameOf(ab))}" class="cx-ab-icon" onerror="this.style.opacity=0.25">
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

  async function ensureHeroCosmetics(slug) {
    await ensureExtraData("cosmetics");
    if (state.cosCache.has(slug)) return state.cosCache.get(slug);
    const r = await fetch(`data/cos/${slug}.json?v=${VER}`);
    const arr = r.ok ? await r.json() : [];
    state.cosCache.set(slug, arr);
    return arr;
  }

  function getHeroCosList(slug) {
    return state.cosCache.get(slug) || null;
  }

  function cosNameOf(c) {
    if (!c) return "";
    return c[state.lang] || c.en || "";
  }

  function getWardrobeKey(slug, personaMode = state.wdPersonaMode) {
    return personaMode ? `${slug}:p` : slug;
  }

  function getHeroWardrobe(slug, personaMode = state.wdPersonaMode) {
    const k = getWardrobeKey(slug, personaMode);
    if (!state.wdEquipped[k]) state.wdEquipped[k] = {};
    return state.wdEquipped[k];
  }

  function getActive3dPack(slug, personaMode = state.wdPersonaMode) {
    const h3d = state.wardrobe3d && state.wardrobe3d.heroes && state.wardrobe3d.heroes[slug];
    if (!h3d) return null;
    if (personaMode) return h3d.persona || null;
    return h3d;
  }

  function applyPendingWardrobeEq(slug, allCos) {
    if (!state.wdPendingEq || state.wdPendingEq.slug !== slug) return;
    const byId = new Map(allCos.map((c) => [c.id, c]));
    let anyPersona = false;
    const eqBase = {};
    const eqPers = {};
    for (const tok of state.wdPendingEq.items) {
      const [id, st] = tok.split("@");
      const c = byId.get(id);
      if (!c) continue;
      const target = c.p ? eqPers : eqBase;
      if (c.p) anyPersona = true;
      target[c.slot] = { id: c.id, style: st || "0" };
      if (c.slot === "bundle" && c.pi) {
        for (const pid of c.pi) {
          const po = byId.get(pid);
          if (po && po.slot && po.slot !== "bundle" && !target[po.slot]) {
            target[po.slot] = { id: po.id, style: st || "0" };
          }
        }
      }
    }
    if (Object.keys(eqBase).length) state.wdEquipped[slug] = eqBase;
    if (Object.keys(eqPers).length) state.wdEquipped[`${slug}:p`] = eqPers;
    if (anyPersona && !Object.keys(eqBase).length) state.wdPersonaMode = true;
    state.wdPendingEq = null;
  }

  function cosImgForStyle(c, styleKey) {
    if (c.st && c.st.length) {
      const hit = c.st.find((s) => s.k === String(styleKey));
      if (hit && hit.img) return hit.img;
    }
    return c.img;
  }

  function styleNameOf(c, sObj) {
    const locStr = sObj[state.lang];
    if (locStr) return locStr;
    if (/^Style \d+$/i.test(sObj.en)) return `${t("wd_style_lbl")} ${sObj.en.replace(/^Style /i, "")}`;
    return sObj.en;
  }

  function pickStyleMapVal(mapObj, styleKey) {
    if (!mapObj) return null;
    return mapObj[String(styleKey)] || mapObj["*"] || mapObj["0"] || Object.values(mapObj)[0] || null;
  }

  function resolveWardrobeEffects(h, allCos) {
    const eq = getHeroWardrobe(h.slug);
    const byId = new Map(allCos.map((c) => [c.id, c]));
    const ordered = Object.entries(eq)
      .map(([slot, entry]) => ({ slot, entry, cos: byId.get(entry.id) }))
      .filter((x) => x.cos)
      .sort((a, b) => (a.slot === "bundle" ? 0 : 1) - (b.slot === "bundle" ? 0 : 1));

    let heroPortrait = null;
    let minimapIcon = null;
    const abOverrides = {};
    const invOverrides = [];
    const fxTotals = { p: 0, a: 0, s: 0, m: 0, e: 0 };

    for (const { entry, cos } of ordered) {
      const sk = entry.style || "0";
      if (cos.hic) {
        const hp = pickStyleMapVal(cos.hic, sk);
        if (hp) heroPortrait = hp;
      }
      if (cos.mic) {
        const mp = pickStyleMapVal(cos.mic, sk);
        if (mp) minimapIcon = mp;
      }
      if (cos.aic) {
        for (const [aid, smap] of Object.entries(cos.aic)) {
          const ic = pickStyleMapVal(smap, sk);
          if (ic) abOverrides[aid] = { img: ic, cos, style: sk };
        }
      }
      if (cos.iic) {
        for (const iv of cos.iic) {
          if (!invOverrides.some((x) => x.a === iv.a)) invOverrides.push({ ...iv, cos });
        }
      }
      if (cos.fx) {
        fxTotals.p += cos.fx.p || 0;
        fxTotals.a += cos.fx.a || 0;
        fxTotals.s += cos.fx.s || 0;
        fxTotals.m += cos.fx.m || 0;
        fxTotals.e += cos.fx.e || 0;
      }
    }
    return { ordered, heroPortrait, minimapIcon, abOverrides, invOverrides, fxTotals };
  }

  function toggleEquipItem(h, allCos, cosObj) {
    const eq = getHeroWardrobe(h.slug);
    const byId = new Map(allCos.map((c) => [c.id, c]));
    if (eq[cosObj.slot] && eq[cosObj.slot].id === cosObj.id) {
      delete eq[cosObj.slot];
      if (cosObj.slot === "bundle" && cosObj.pi) {
        for (const pid of cosObj.pi) {
          const po = byId.get(pid);
          if (po && eq[po.slot] && eq[po.slot].id === po.id) delete eq[po.slot];
        }
      }
    } else {
      // If equipping a full set bundle, clear covered slots first so old pieces don't clash,
      // then equip every constituent part cleanly!
      if (cosObj.slot === "bundle") {
        for (const sl of (cosObj.ps || [])) delete eq[sl];
      }
      eq[cosObj.slot] = { id: cosObj.id, style: "0" };
      if (cosObj.slot === "bundle" && cosObj.pi) {
        for (const pid of cosObj.pi) {
          const po = byId.get(pid);
          if (po && po.slot && po.slot !== "bundle") {
            eq[po.slot] = { id: po.id, style: "0" };
          }
        }
      }
    }
    syncHash(false);
  }

  function autoEquipHeroBest(h, allCos) {
    const eq = {};
    const pool = allCos.filter((c) => (state.wdPersonaMode ? !!c.p : !c.p));
    const byId = new Map(allCos.map((c) => [c.id, c]));
    const arcBundle = pool.find((b) => b.slot === "bundle" && (b.r === "arcana" || (state.wdPersonaMode && b.r === "immortal")));
    if (arcBundle) {
      eq.bundle = { id: arcBundle.id, style: "0" };
      for (const pid of (arcBundle.pi || [])) {
        const po = byId.get(pid);
        if (po && po.slot && po.slot !== "bundle") eq[po.slot] = { id: po.id, style: "0" };
      }
    }
    const mode3d = getActive3dPack(h.slug);
    for (const c of pool) {
      if (c.slot === "bundle" || c.slot === "taunt" || eq[c.slot]) continue;
      const is3d = !!(mode3d && mode3d.items && mode3d.items[c.id]);
      if (c.r === "arcana" || c.r === "persona" || c.r === "immortal" || c.r === "ancient" || is3d) {
        eq[c.slot] = { id: c.id, style: "0" };
      }
    }
    if (!Object.keys(eq).length && pool.length) {
      eq[pool[0].slot] = { id: pool[0].id, style: "0" };
    }
    state.wdEquipped[getWardrobeKey(h.slug)] = eq;
    syncHash(false);
  }

  function getArmorySlotsForMode(allCos) {
    const pool = allCos.filter((c) => (state.wdPersonaMode ? !!c.p : !c.p));
    const slotOrder = ["bundle", "hero_base", "persona", "weapon", "offhand_weapon", "head", "back", "arms", "shoulder", "armor", "belt", "legs", "neck", "tail", "mount", "misc", "ability1", "ability2", "ability3", "ability4", "summon", "shapeshift", "taunt"];
    return Array.from(new Set(pool.map((c) => c.slot)))
      .sort((a, b) => (slotOrder.indexOf(a) === -1 ? 99 : slotOrder.indexOf(a)) - (slotOrder.indexOf(b) === -1 ? 99 : slotOrder.indexOf(b)));
  }

  function buildArmoryBadgesHtml(eff) {
    return `
      ${eff.minimapIcon ? `<img src="${esc(eff.minimapIcon)}?v=${VER}" alt="Minimap" class="cx-wd-minimap">` : ""}
      ${eff.heroPortrait ? `<img src="${esc(eff.heroPortrait)}?v=${VER}" alt="Custom Portrait" class="cx-armory-custom-port">` : ""}
    `;
  }

  function buildArmoryHudHtml(h, allCos, eff) {
    const fxPills = [];
    if (eff.fxTotals.p) fxPills.push(`<span class="cx-wd-fx-pill">${t("wd_fx_p", eff.fxTotals.p)}</span>`);
    if (eff.fxTotals.a) fxPills.push(`<span class="cx-wd-fx-pill">${t("wd_fx_a", eff.fxTotals.a)}</span>`);
    if (eff.fxTotals.s) fxPills.push(`<span class="cx-wd-fx-pill">${t("wd_fx_s", eff.fxTotals.s)}</span>`);
    if (eff.fxTotals.m) fxPills.push(`<span class="cx-wd-fx-pill">${t("wd_fx_m", eff.fxTotals.m)}</span>`);
    if (eff.fxTotals.e) fxPills.push(`<span class="cx-wd-fx-pill">${t("wd_fx_e", eff.fxTotals.e)}</span>`);

    const heroAbs = h.abilities.map((id) => state.abMap.get(id)).filter(Boolean);
    const rawSelAb = (state.wdPopOpen && state.wdSelAb) ? state.abMap.get(state.wdSelAb) : null;
    const selAb = (rawSelAb && rawSelAb.hero === h.slug) ? rawSelAb : null;
    const selOv = selAb ? eff.abOverrides[selAb.id] : null;

    const skillBarHtml = heroAbs.map((ab) => {
      const ov = eff.abOverrides[ab.id];
      const iconSrc = ov ? `${ov.img}?v=${VER}` : ab.icon;
      return `
        <button type="button" class="cx-wd-ab ${ov ? "is-mod" : ""} ${selAb && selAb.id === ab.id ? "is-sel" : ""}" data-wd-ab="${esc(ab.id)}" title="${esc(nameOf(ab))}">
          ${ov ? `<span class="cx-wd-ab-tag">${t("wd_mod_badge")}</span>` : ""}
          <img src="${esc(iconSrc)}" alt="${esc(nameOf(ab))}" class="cx-wd-ab-img" onerror="this.style.opacity=0.25">
          <span class="cx-wd-ab-name">${esc(nameOf(ab))}</span>
        </button>`;
    }).join("");

    const showcaseClip = state.fxClips
      ? ((state.wdPersonaMode && state.fxClips[`${h.slug}:persona`]) || state.fxClips[`${h.slug}:arcana`] || state.fxClips[`${h.slug}:persona`] || null)
      : null;

    const invHtml = eff.invOverrides.length ? `
      <div class="cx-wd-inv-row">
        ${eff.invOverrides.map((iv) => {
          const cleanKey = iv.a.replace(/^item_/, "");
          return `<span class="cx-wd-inv-chip">
            <img src="${esc(itemIconByKey(cleanKey))}" alt="" style="opacity:0.65" onerror="this.style.display='none'">
            <span style="color:var(--gold)">→</span>
            <img src="${esc(iv.img)}?v=${VER}" alt="">
            <span>${esc(itemNameByKey(cleanKey))}</span>
          </span>`;
        }).join("")}
      </div>` : "";

    let popoverHtml = "";
    if (selAb) {
      const cdnAbVideo = !selAb.innate
        ? `https://cdn.cloudflare.steamstatic.com/apps/dota2/videos/dota_react/abilities/${h.slug}/${selAb.id}.webm`
        : null;
      popoverHtml = `
        <div class="cx-armory-popover" id="armory-popover">
          <div class="cx-armory-pop-head">
            <strong style="color:var(--gold-bright);font-size:13px">${esc(nameOf(selAb))}</strong>
            <button type="button" class="cx-armory-pop-close" id="armory-pop-close" aria-label="Close">×</button>
          </div>
          ${selOv ? `
            <div class="cx-wd-cmp-row">
              <div class="cx-wd-cmp-box"><img src="${esc(selAb.icon)}" alt=""><span>${t("wd_orig_lbl")}</span></div>
              <span style="font-size:18px;color:var(--gold-bright);font-weight:800">→</span>
              <div class="cx-wd-cmp-box new"><img src="${esc(selOv.img)}?v=${VER}" alt=""><span style="color:#d9f99d">${t("wd_new_lbl")}</span></div>
              <div style="flex:1;min-width:0;font-size:11.5px;color:var(--text-muted)">
                ${t("wd_by_item")}<strong style="color:var(--gold-bright)">${esc(cosNameOf(selOv.cos))}</strong>
              </div>
            </div>` : ""}
          ${cdnAbVideo ? `
            <div class="cx-wd-video-box">
              <video src="${esc(cdnAbVideo)}" autoplay loop muted playsinline onerror="this.parentElement.style.display='none'"></video>
              <span class="cx-wd-video-cap">${t("wd_fx_video")}</span>
            </div>` : ""}
        </div>`;
    } else if (state.wdPopOpen && state.wdSelAb === "__showcase__" && showcaseClip) {
      popoverHtml = `
        <div class="cx-armory-popover" id="armory-popover">
          <div class="cx-armory-pop-head">
            <strong style="color:var(--gold-bright);font-size:13px">${t("wd_promo_video")}</strong>
            <button type="button" class="cx-armory-pop-close" id="armory-pop-close" aria-label="Close">×</button>
          </div>
          <div class="cx-wd-video-box" style="margin-top:0">
            <video src="${esc(showcaseClip)}?v=${VER}" autoplay loop muted playsinline></video>
          </div>
        </div>`;
    }

    return {
      popoverHtml,
      fxHtml: fxPills.join("") + (showcaseClip ? ` <button type="button" class="cx-wd-3d-pill" data-wd-ab="__showcase__">${t("wd_promo_video")}</button>` : ""),
      skillsHtml: skillBarHtml,
      invHtml,
    };
  }

  function buildArmorySlotStripHtml(h, allCos) {
    const eq = getHeroWardrobe(h.slug);
    const byId = new Map(allCos.map((c) => [c.id, c]));
    const pool = allCos.filter((c) => (state.wdPersonaMode ? !!c.p : !c.p));
    const presentSlots = getArmorySlotsForMode(allCos);
    if (!presentSlots.includes(state.wdRackSlot)) {
      state.wdRackSlot = presentSlots.find((s) => s === "bundle") || presentSlots.find((s) => s === "weapon") || presentSlots[0] || "all";
    }
    return presentSlots.map((slot) => {
      const entry = eq[slot];
      const cos = entry ? byId.get(entry.id) : null;
      const cnt = pool.filter((c) => c.slot === slot).length;
      const isSel = state.wdRackSlot === slot;
      if (cos) {
        const locN = cosNameOf(cos);
        const imgSrc = cosImgForStyle(cos, entry.style);
        return `
          <div class="cx-rslot is-equipped ${isSel ? "is-selected" : ""}" data-rack-slot="${esc(slot)}">
            <div class="cx-rslot-head"><span>${esc(slotLabel(slot))}</span></div>
            <button type="button" class="cx-rslot-x" data-wd-unequip="${esc(slot)}" aria-label="Remove">×</button>
            <div class="cx-rslot-body">
              <img src="${esc(imgSrc)}?v=${VER}" alt="">
              <span class="cx-rslot-lbl">${esc(locN)}</span>
            </div>
          </div>`;
      }
      return `
        <div class="cx-rslot ${isSel ? "is-selected" : ""}" data-rack-slot="${esc(slot)}">
          <div class="cx-rslot-head"><span>${esc(slotLabel(slot))}</span><span>${cnt}</span></div>
          <div class="cx-rslot-body"><span class="cx-rslot-empty">+ ${t("wd_equip")}</span></div>
        </div>`;
    }).join("");
  }

  function buildArmoryStyleBarHtml(h, allCos) {
    const eq = getHeroWardrobe(h.slug);
    const byId = new Map(allCos.map((c) => [c.id, c]));
    const activeEntry = eq[state.wdRackSlot];
    const activeCos = activeEntry ? byId.get(activeEntry.id) : null;
    const styleTarget = (activeCos && activeCos.st && activeCos.st.length >= 2)
      ? { slot: state.wdRackSlot, entry: activeEntry, cos: activeCos }
      : Object.entries(eq).map(([sl, en]) => ({ slot: sl, entry: en, cos: byId.get(en.id) })).find((x) => x.cos && x.cos.st && x.cos.st.length >= 2);
    if (!styleTarget) return "";
    return `
      <div class="cx-rack-styles">
        <span style="font-size:11px;font-weight:800;color:#d9f99d">🎨 ${esc(cosNameOf(styleTarget.cos))}:</span>
        ${styleTarget.cos.st.map((sObj) => `
          <button type="button" class="cx-wd-style-btn ${String(styleTarget.entry.style) === String(sObj.k) ? "is-active" : ""}" data-wd-style="${esc(styleTarget.slot)}:${esc(sObj.k)}">${esc(styleNameOf(styleTarget.cos, sObj))}</button>
        `).join("")}
      </div>`;
  }

  function buildArmoryRackItemsHtml(h, allCos) {
    const eq = getHeroWardrobe(h.slug);
    const pool = allCos.filter((c) => (state.wdPersonaMode ? !!c.p : !c.p));
    const mode3d = getActive3dPack(h.slug);
    const rq = state.wdRackSearch.trim().toLowerCase();
    const slotItems = pool.filter((c) => {
      if (state.wdRackSlot !== "all" && c.slot !== state.wdRackSlot) return false;
      if (state.wdRackOnly3d && !(mode3d && mode3d.items && mode3d.items[c.id])) return false;
      if (!rq) return true;
      return `${cosNameOf(c)} ${c.en}`.toLowerCase().includes(rq);
    });
    const html = slotItems.length ? slotItems.map((c) => {
      const locN = cosNameOf(c);
      const isEq = !!(eq[c.slot] && eq[c.slot].id === c.id);
      const curSt = isEq ? (eq[c.slot].style || "0") : "0";
      const thumbImg = cosImgForStyle(c, curSt);
      const has3dItem = !!(mode3d && mode3d.items && mode3d.items[c.id]);
      const icCnt = c.aic ? Object.keys(c.aic).length : 0;
      const mUrl = `https://steamcommunity.com/market/search?appid=570&q=${encodeURIComponent(c.en)}`;
      return `
        <div class="cx-rack-item r-${esc(c.r)} ${isEq ? "is-equipped" : ""}" data-wd-toggle="${esc(c.id)}" data-item-slot="${esc(c.slot)}">
          <div class="cx-rack-item-img">
            <img src="${esc(thumbImg)}?v=${VER}" alt="${esc(locN)}" loading="lazy" width="255" height="170">
            <span class="cx-rack-item-on" style="display:${isEq ? "" : "none"}">✓</span>
            <span class="cx-rack-item-badge">${t("r_" + c.r)}</span>
            <a href="${esc(mUrl)}" target="_blank" rel="noopener" class="cx-rack-item-mkt" title="${esc(t("steam_market"))}" onclick="event.stopPropagation()">🛒</a>
          </div>
          <div class="cx-rack-item-meta">
            <div class="cx-rack-item-name">${esc(locN)}</div>
            <div class="cx-rack-item-tags">
              ${has3dItem ? `<span class="cx-cos-fx-tag hi">${t("wd_tag_3d")}</span>` : ""}
              ${icCnt ? `<span class="cx-cos-fx-tag hi">${t("wd_tag_ic", icCnt)}</span>` : ""}
              ${(c.st && c.st.length >= 2) ? `<span class="cx-cos-fx-tag">${t("wd_tag_st", c.st.length)}</span>` : ""}
              ${c.pc ? `<span class="cx-cos-fx-tag">${t("cos_parts", c.pc)}</span>` : ""}
            </div>
          </div>
        </div>`;
    }).join("") : `<div style="grid-column:1/-1;text-align:center;padding:24px;color:var(--text-dim);font-size:12px">${esc(t("wd_rack_empty"))}</div>`;
    return { count: slotItems.length, html };
  }

  function renderWardrobePanel(h, allCos) {
    applyPendingWardrobeEq(h.slug, allCos);
    const eff = resolveWardrobeEffects(h, allCos);
    const mode3d = getActive3dPack(h.slug);
    const has3d = !!mode3d;
    const use3d = has3d && state.wdViewMode === "3d";
    const hasPersona = allCos.some((c) => !!c.p);
    const hud = buildArmoryHudHtml(h, allCos, eff);
    const slotStripHtml = buildArmorySlotStripHtml(h, allCos);
    const styleBarHtml = buildArmoryStyleBarHtml(h, allCos);
    const rackItems = buildArmoryRackItemsHtml(h, allCos);
    const hdRenderUrl = `https://cdn.cloudflare.steamstatic.com/apps/dota2/videos/dota_react/heroes/renders/${h.slug}.png`;

    const stageMediaHtml = use3d ? `
      <div class="cx-armory-canvas-wrap" title="${esc(t("wd_3d_drag"))}">
        <div class="cx-armory-canvas" id="wd-3d-canvas"></div>
        <div class="cx-wd-3d-status" id="wd-3d-status">${esc(t("wd_3d_loading"))}</div>
      </div>` : `
      <div class="cx-armory-2d" id="armory-2d-box">
        <img src="${esc(hdRenderUrl)}" alt="${esc(nameOf(h))}" id="armory-2d-img" onerror="this.onerror=null;this.src='${esc(h.img)}'">
      </div>`;

    return `
      <section class="cx-armory-wrap" id="cx-wardrobe">
        <div class="cx-armory-toolbar">
          <div class="cx-armory-tb-left">
            <strong style="color:var(--gold-bright);font-size:14px">${esc(nameOf(h))} · ${allCos.length}</strong>
            ${hasPersona ? `
              <div class="cx-wd-3d-pills">
                <button type="button" class="cx-wd-3d-pill ${!state.wdPersonaMode ? "is-active" : ""}" data-wd-form="base">${t("wd_base_form")}</button>
                <button type="button" class="cx-wd-3d-pill ${state.wdPersonaMode ? "is-active" : ""}" data-wd-form="persona">${t("wd_persona_form")}</button>
              </div>` : ""}
          </div>
          <div class="cx-armory-tb-right">
            ${has3d ? `
              <button type="button" class="cx-wd-3d-pill ${use3d ? "is-active" : ""}" data-wd-mode="3d">${t("wd_3d_mode")}</button>
              <button type="button" class="cx-wd-3d-pill ${!use3d ? "is-active" : ""}" data-wd-mode="2d">${t("wd_2d_mode")}</button>
            ` : ""}
            <button type="button" class="cx-wd-3d-pill is-active" id="wd-auto-best">${t("wd_auto")}</button>
            <button type="button" class="cx-wd-3d-pill" id="wd-reset">${t("wd_reset")}</button>
            <button type="button" class="cx-wd-3d-pill" id="wd-share">${t("wd_share")}</button>
          </div>
        </div>

        <div class="cx-armory">
          <div class="cx-armory-stage">
            <div class="cx-armory-badges" id="armory-badges">${buildArmoryBadgesHtml(eff)}</div>
            ${stageMediaHtml}
            <div id="armory-popover-host">${hud.popoverHtml}</div>
            <div class="cx-armory-hud">
              <div class="cx-armory-hud-row">
                <div class="cx-wd-3d-pills" id="wd-3d-anims"></div>
                <div class="cx-wd-3d-pills" id="armory-fx-pills">${hud.fxHtml}</div>
                ${use3d ? `<button type="button" class="cx-wd-3d-pill is-active" id="wd-3d-spin">${t("wd_3d_spin")}</button>` : ""}
              </div>
              <div class="cx-armory-skills" id="armory-skillbar">${hud.skillsHtml}</div>
              <div id="armory-inv-host">${hud.invHtml}</div>
            </div>
          </div>

          <div class="cx-armory-rack">
            <div class="cx-rack-slots" id="armory-slot-strip">${slotStripHtml}</div>
            <div id="armory-style-bar">${styleBarHtml}</div>
            <div class="cx-rack-picker-bar">
              <input type="search" id="rack-search" class="cx-rack-search" value="${esc(state.wdRackSearch)}" placeholder="${esc(t("wd_rack_search"))}">
              ${has3d ? `<button type="button" class="cx-wd-3d-pill ${state.wdRackOnly3d ? "is-active" : ""}" id="rack-3d-only">${t("wd_tag_3d")}</button>` : ""}
              <span style="font-size:11px;color:var(--text-dim)" id="rack-count">${rackItems.count}</span>
            </div>
            <div class="cx-rack-list" id="armory-rack-list">${rackItems.html}</div>
          </div>
        </div>
      </section>
    `;
  }

  function buildCosmeticsGridHtml(h) {
    const allCos = getHeroCosList(h.slug) || [];
    const eq = getHeroWardrobe(h.slug);
    const q = state.cosSearch.trim().toLowerCase();
    const mode3d = getActive3dPack(h.slug);
    const filtered = allCos.filter((c) => {
      if (state.cosFilter === "3d" && !(mode3d && mode3d.items && mode3d.items[c.id])) return false;
      if (state.cosFilter === "arcana" && c.r !== "arcana" && c.r !== "persona" && c.r !== "ancient") return false;
      if (state.cosFilter === "immortal" && c.r !== "immortal") return false;
      if (state.cosFilter === "bundle" && c.slot !== "bundle") return false;
      if (state.cosFilter === "excl" && !c.ex) return false;
      if (state.cosFilter === "taunt" && c.slot !== "taunt") return false;
      if (state.cosFilter === "single" && (c.slot === "bundle" || c.slot === "taunt")) return false;
      if (!q) return true;
      return `${cosNameOf(c)} ${c.en} ${slotLabel(c.slot)}`.toLowerCase().includes(q);
    }).slice(0, 120);

    const cards = filtered.map((c) => {
      const locN = cosNameOf(c);
      const mUrl = `https://steamcommunity.com/market/search?appid=570&q=${encodeURIComponent(c.en)}`;
      const isEq = !!(eq[c.slot] && eq[c.slot].id === c.id);
      const curSt = isEq ? (eq[c.slot].style || "0") : "0";
      const thumbImg = cosImgForStyle(c, curSt);

      const fxTags = [];
      if (mode3d && mode3d.items && mode3d.items[c.id]) fxTags.push(`<span class="cx-cos-fx-tag hi">${t("wd_tag_3d")}</span>`);
      const icCnt = c.aic ? Object.keys(c.aic).length : 0;
      if (icCnt) fxTags.push(`<span class="cx-cos-fx-tag hi">${t("wd_tag_ic", icCnt)}</span>`);
      if (c.st && c.st.length >= 2) fxTags.push(`<span class="cx-cos-fx-tag hi">${t("wd_tag_st", c.st.length)}</span>`);
      const pTot = ((c.fx && c.fx.p) || 0) + ((c.fx && c.fx.a) || 0);
      if (pTot) fxTags.push(`<span class="cx-cos-fx-tag">${t("wd_tag_fx", pTot)}</span>`);
      if (c.fx && c.fx.s) fxTags.push(`<span class="cx-cos-fx-tag">${t("wd_tag_snd")}</span>`);

      const partsHtml = c.pc ? `<div class="cx-parts-line">${t("cos_parts", c.pc)}${(c.ps && c.ps.length) ? " · " + c.ps.map((s) => esc(slotLabel(s))).join(" / ") : ""}</div>` : "";
      return `
        <article class="cx-cos-card r-${esc(c.r)} ${isEq ? "is-equipped" : ""}">
          <div class="cx-cos-thumb">
            <img src="${esc(thumbImg)}?v=${VER}" alt="${esc(locN)}" loading="lazy" width="255" height="170">
            ${c.ex ? `<span class="cx-excl-tag">${t("cos_excl_badge")}</span>` : ""}
            <span class="cx-rarity-tag ${esc(c.r)}">${t("r_" + c.r)}</span>
          </div>
          <div class="cx-cos-body">
            <div>
              <div class="cx-cos-name">${esc(locN)}</div>
              ${locN !== c.en ? `<div class="cx-cos-en">${esc(c.en)}</div>` : ""}
            </div>
            ${fxTags.length ? `<div class="cx-cos-fx-tags">${fxTags.join("")}</div>` : ""}
            ${partsHtml}
            <div class="cx-cos-foot">
              <span>${esc(slotLabel(c.slot))}${c.d ? " · " + esc(c.d) : ""}</span>
              <div style="display:flex;gap:5px;align-items:center">
                <button type="button" class="cx-equip-btn ${isEq ? "is-on" : ""}" data-wd-toggle="${esc(c.id)}">${isEq ? t("wd_equipped") : t("wd_equip")}</button>
                <a href="${esc(mUrl)}" target="_blank" rel="noopener" class="cx-market-link" title="${esc(t("steam_market"))}">🛒</a>
              </div>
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
    const allCos = getHeroCosList(h.slug);
    if (!allCos) {
      if (state.cosLoadingSlug !== h.slug) {
        state.cosLoadingSlug = h.slug;
        ensureHeroCosmetics(h.slug).then(() => {
          state.cosLoadingSlug = null;
          if (state.heroSlug === h.slug && state.heroSub === "cosmetics") render();
        });
      }
      return `<div class="cx-loading"><div class="cx-spinner"></div><span>${esc(t("loading"))}</span></div>`;
    }
    const lore = (loc.lore && loc.lore[h.slug]) || "";
    const mode3d = getActive3dPack(h.slug);
    const cnt3d = mode3d && mode3d.items ? allCos.filter((c) => !!mode3d.items[c.id]).length : 0;
    const cntArc = allCos.filter((c) => c.r === "arcana" || c.r === "persona" || c.r === "ancient").length;
    const cntImm = allCos.filter((c) => c.r === "immortal").length;
    const cntBun = allCos.filter((c) => c.slot === "bundle").length;
    const cntEx = allCos.filter((c) => !!c.ex).length;
    const cntTnt = allCos.filter((c) => c.slot === "taunt").length;
    const cntSng = allCos.filter((c) => c.slot !== "bundle" && c.slot !== "taunt").length;
    const wardrobeHtml = allCos.length ? renderWardrobePanel(h, allCos) : "";

    return `
      <div class="cx-source-bar">
        <span class="cx-source-pill">${esc(t("src_vpk", state.core.generated_at || ""))}</span>
      </div>

      ${wardrobeHtml}

      <details class="cx-archive-details" id="cx-archive-details">
        <summary>
          <span>${t("wd_archive_title")} (${allCos.length})</span>
          <span style="font-size:12px;color:var(--text-dim)">▼</span>
        </summary>
        <div class="cx-toolbar">
          <div class="cx-search-wrap" style="max-width:260px">
            <span class="cx-search-ico">🔍</span>
            <input type="search" id="cos-search" class="cx-search-input" value="${esc(state.cosSearch)}" placeholder="${esc(t("cos_search"))}">
          </div>
          <div class="cx-pill-group" style="width:100%">
            ${[
              ["all", "cos_all", allCos.length],
              ["3d", "wd_filter_3d", cnt3d],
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
        <div id="cx-cos-results"></div>
      </details>

      ${lore ? `
        <section class="cx-lore-card" style="margin-top:14px">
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
    if (flag === "unrest") return !!(ab.eng && ab.eng.unrest);
    if (flag === "ign_sil") return !!(ab.eng && ab.eng.ign_sil);
    if (flag === "vec") return !!(ab.eng && ab.eng.vec);
    if (flag === "no_proc") return !!(ab.eng && ab.eng.no_proc);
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
      ["unrest", "lab_f_unrest"], ["ign_sil", "lab_f_ign_sil"], ["vec", "lab_f_vec"], ["no_proc", "lab_f_no_proc"],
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

  /* ==================== #draft (5v5 Winrate & Counter Picker) ==================== */
  function getMatrixWr(slug) {
    if (state.matrix && state.matrixIdx.has(slug)) {
      const idx = state.matrixIdx.get(slug);
      const arr = state.draftBracket === "hi" ? state.matrix.hi_wr : state.matrix.all_wr;
      if (arr && typeof arr[idx] === "number") return arr[idx];
    }
    const h = state.heroMap.get(slug);
    return h ? (h.wr || 50) : 50;
  }

  function pairAdv(a, b) {
    if (!state.matrix || a === b) return 0;
    const ia = state.matrixIdx.get(a);
    const ib = state.matrixIdx.get(b);
    if (ia === undefined || ib === undefined) return 0;
    const rowA = state.matrix.adv && state.matrix.adv[a];
    const rowB = state.matrix.adv && state.matrix.adv[b];
    const vAB = rowA ? (rowA[ib] || 0) : 0;
    const vBA = rowB ? (rowB[ia] || 0) : 0;
    return (vAB - vBA) / 20;
  }

  function calcDraftWinProb() {
    const R = state.draftRad;
    const D = state.draftDire;
    const radBase = R.reduce((acc, s) => acc + (getMatrixWr(s) - 50) * 0.45, 0);
    const direBase = D.reduce((acc, s) => acc + (getMatrixWr(s) - 50) * 0.45, 0);
    const baseDelta = radBase - direBase;

    const pairs = [];
    let pairSum = 0;
    for (const r of R) {
      for (const d of D) {
        const adv = pairAdv(r, d);
        pairSum += adv;
        pairs.push({ r, d, adv });
      }
    }
    const counterDelta = pairSum * 0.22;
    const radWin = Math.max(15, Math.min(85, 50 + baseDelta + counterDelta));
    pairs.sort((x, y) => Math.abs(y.adv) - Math.abs(x.adv));
    return { radWin, direWin: 100 - radWin, baseDelta, counterDelta, topPairs: pairs.slice(0, 8) };
  }

  function renderDraftAuditHtml() {
    if (!state.draftRad.length && !state.draftDire.length) return "";
    const auditTeam = (slugs) => {
      let bkb = 0, pure = 0, brk = 0, strong = 0, lnk = 0, root = 0, bldg = 0;
      const brkHeroes = [];
      for (const s of slugs) {
        const h = state.heroMap.get(s);
        if (!h) continue;
        let hasBrk = false;
        for (const aid of h.abilities) {
          const ab = state.abMap.get(aid);
          if (!ab) continue;
          if (ab.bkb === "yes") bkb++;
          if (ab.dmg === "pure") pure++;
          if (ab.breakable === "yes") { brk++; hasBrk = true; }
          if (ab.dispel === "strong" && ab.dispel_target !== "buff") strong++;
          if (ab.linkens === "yes" || ab.lotus === "yes") lnk++;
          if (ab.eng && ab.eng.root_dis) root++;
          if (ab.eng && ab.eng.bldg) bldg++;
        }
        if (hasBrk) brkHeroes.push(nameOf(h));
      }
      return { bkb, pure, brk, strong, lnk, root, bldg, brkHeroes };
    };
    const rA = auditTeam(state.draftRad);
    const dA = auditTeam(state.draftDire);
    const rowNums = (rv, dv) => `<div class="cx-audit-nums"><span style="color:#4ade80">${rv}</span><span style="font-size:11px;color:var(--text-dim);align-self:center">VS</span><span style="color:#fb7185">${dv}</span></div>`;

    return `
      <h3 class="cx-sec-title" style="margin-top:14px">${t("draft_audit_title")}</h3>
      <div class="cx-draft-audit">
        <div class="cx-audit-card">
          <h4>${t("da_bkb")}</h4>
          ${rowNums(rA.bkb, dA.bkb)}
          <p class="cx-audit-tip">${esc(t("da_tip_bkb", rA.bkb, dA.bkb))}</p>
        </div>
        <div class="cx-audit-card">
          <h4>${t("da_pure")}</h4>
          ${rowNums(rA.pure, dA.pure)}
          <p class="cx-audit-tip">${esc(t("da_tip_pure", rA.pure, dA.pure))}</p>
        </div>
        <div class="cx-audit-card">
          <h4>${t("da_brk")}</h4>
          ${rowNums(rA.brk, dA.brk)}
          <p class="cx-audit-tip">${esc(t("da_tip_brk", rA.brkHeroes, dA.brkHeroes))}</p>
        </div>
        <div class="cx-audit-card">
          <h4>${t("da_strong")}</h4>
          ${rowNums(rA.strong, dA.strong)}
          <p class="cx-audit-tip">${esc(t("da_tip_strong", rA.strong, dA.strong))}</p>
        </div>
        <div class="cx-audit-card">
          <h4>${t("da_lnk")}</h4>
          ${rowNums(rA.lnk, dA.lnk)}
          <p class="cx-audit-tip">${esc(t("da_tip_lnk", rA.lnk, dA.lnk))}</p>
        </div>
        <div class="cx-audit-card">
          <h4>${t("da_root_bldg")}</h4>
          ${rowNums(`${rA.root}/${rA.bldg}`, `${dA.root}/${dA.bldg}`)}
          <p class="cx-audit-tip">${esc(t("da_tip_rb", rA.root, dA.root, rA.bldg, dA.bldg))}</p>
        </div>
      </div>`;
  }

  function buildDraftResults() {
    const picked = new Set([...state.draftRad, ...state.draftDire]);
    const enemies = state.draftSide === "rad" ? state.draftDire : state.draftRad;
    const q = state.draftSearch.trim().toLowerCase();

    const cands = [];
    for (const h of state.core.heroes) {
      if (picked.has(h.slug)) continue;
      if (state.draftAttr !== "all" && h.attr !== state.draftAttr) continue;
      if (state.draftRole !== "all" && !(h.roles || []).includes(state.draftRole)) continue;
      if (q && !`${h.zh} ${h.en} ${h.ru} ${h.slug}`.toLowerCase().includes(q)) continue;

      const baseWr = getMatrixWr(h.slug);
      const breakdown = enemies.map((eSlug) => ({ eSlug, adv: pairAdv(h.slug, eSlug) }));
      const muSum = breakdown.reduce((a, b) => a + b.adv, 0);
      const score = enemies.length ? (muSum + (baseWr - 50) * 0.45) : (baseWr - 50);
      breakdown.sort((a, b) => Math.abs(b.adv) - Math.abs(a.adv));
      cands.push({ h, baseWr, muSum, score, breakdown });
    }
    cands.sort((a, b) => b.score - a.score);

    const shown = cands.slice(0, 40);
    const cards = shown.map(({ h, baseWr, score, breakdown }) => {
      const sign = score >= 0 ? "+" : "";
      const scCls = score >= 0.3 ? "pos" : score <= -0.3 ? "neg" : "";
      const chips = breakdown.slice(0, 3).map(({ eSlug, adv }) => {
        const eh = state.heroMap.get(eSlug);
        const cls = adv >= 0.4 ? "pos" : adv <= -0.4 ? "neg" : "";
        return eh ? `<span class="cx-pair-chip ${cls}" style="font-size:10.5px;padding:2px 6px">${t("draft_vs_prefix")} ${esc(nameOf(eh))} ${adv >= 0 ? "+" : ""}${adv.toFixed(1)}%</span>` : "";
      }).join("");
      return `
        <article class="cx-pick-card">
          <div class="cx-pick-top">
            <img src="${esc(h.img)}" alt="${esc(nameOf(h))}" loading="lazy" data-open-hero="${esc(h.slug)}">
            <div style="min-width:0">
              <div style="font-size:13.5px;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(nameOf(h))}</div>
              <div style="font-size:11px;color:var(--text-dim)">${t(h.attr)} · WR ${baseWr.toFixed(1)}%</div>
            </div>
            <span class="cx-pick-score ${scCls}">${enemies.length ? `${sign}${score.toFixed(1)}%` : `${baseWr.toFixed(1)}%`}</span>
          </div>
          ${chips ? `<div style="display:flex;flex-wrap:wrap;gap:4px">${chips}</div>` : ""}
          <div class="cx-pick-actions">
            <button type="button" class="cx-pick-rad" data-draft-add="rad:${esc(h.slug)}">${t("draft_add_rad")}</button>
            <button type="button" class="cx-pick-dire" data-draft-add="dire:${esc(h.slug)}">${t("draft_add_dire")}</button>
          </div>
        </article>`;
    }).join("");

    return {
      countText: t("heroes_shown", shown.length, cands.length),
      html: shown.length ? `<div class="cx-draft-grid">${cards}</div>` : `<div class="cx-loading">${esc(t("empty"))}</div>`,
    };
  }

  function renderDraftView() {
    if (!state.matrix) {
      ensureExtraData("matrix").then(() => render());
      return `<div class="cx-loading"><div class="cx-spinner"></div><span>${esc(t("meta_syncing"))}</span></div>`;
    }
    const prob = calcDraftWinProb();
    const renderSlots = (side, list) => {
      const cells = [];
      for (let i = 0; i < 5; i++) {
        const slug = list[i];
        const h = slug ? state.heroMap.get(slug) : null;
        if (h) {
          cells.push(`
            <div class="cx-slot filled" title="${esc(nameOf(h))}">
              <img src="${esc(h.img)}" alt="${esc(nameOf(h))}" data-open-hero="${esc(h.slug)}">
              <span class="cx-slot-name">${esc(nameOf(h))}</span>
              <button type="button" class="cx-slot-rm" data-draft-rm="${side}:${esc(slug)}" aria-label="Remove">×</button>
            </div>`);
        } else {
          cells.push(`<div class="cx-slot" data-draft-side="${side}">+${i + 1}</div>`);
        }
      }
      return cells.join("");
    };

    const sideLabel = state.draftSide === "rad" ? t("draft_rad") : t("draft_dire");
    const enemyCnt = state.draftSide === "rad" ? state.draftDire.length : state.draftRad.length;
    const fmtSign = (v) => `${v >= 0 ? "+" : ""}${v.toFixed(1)}%`;
    const res = buildDraftResults();

    return `
      <div class="cx-source-bar">
        <span class="cx-source-pill">${esc(t("src_matrix", state.matrix.updated_at || ""))}</span>
      </div>

      <section class="cx-draft-bar">
        <div class="cx-winbar-head">
          <span class="cx-team-rad">${t("draft_rad")} · ${prob.radWin.toFixed(1)}%</span>
          <span style="font-size:12px;color:var(--text-muted);text-align:center">
            ${t("draft_base_delta")}: <strong>${fmtSign(prob.baseDelta)}</strong> · ${t("draft_mu_delta")}: <strong style="color:${prob.counterDelta >= 0 ? "#4ade80" : "#fb7185"}">${fmtSign(prob.counterDelta)}</strong>
          </span>
          <span class="cx-team-dire">${prob.direWin.toFixed(1)}% · ${t("draft_dire")}</span>
        </div>
        <div class="cx-winbar-track" role="progressbar" aria-valuenow="${Math.round(prob.radWin)}" aria-valuemin="0" aria-valuemax="100">
          <div class="cx-winbar-rad" style="width:${prob.radWin.toFixed(1)}%"></div>
          <div class="cx-winbar-dire"></div>
        </div>

        <div class="cx-draft-teams">
          <div class="cx-team-box rad ${state.draftSide === "rad" ? "is-target" : ""}" data-draft-side="rad">
            <div class="cx-team-box-head">
              <span style="color:#4ade80">${t("draft_rad")} (${state.draftRad.length}/5)</span>
              ${state.draftSide === "rad" ? `<span class="cx-badge bkb-yes" style="font-size:10px;padding:1px 7px">✓ ${t("draft_pick_for")}</span>` : ""}
            </div>
            <div class="cx-slots-row">${renderSlots("rad", state.draftRad)}</div>
          </div>

          <div class="cx-team-box dire ${state.draftSide === "dire" ? "is-target" : ""}" data-draft-side="dire">
            <div class="cx-team-box-head">
              <span style="color:#fb7185">${t("draft_dire")} (${state.draftDire.length}/5)</span>
              ${state.draftSide === "dire" ? `<span class="cx-badge disp-strong" style="font-size:10px;padding:1px 7px">✓ ${t("draft_pick_for")}</span>` : ""}
            </div>
            <div class="cx-slots-row">${renderSlots("dire", state.draftDire)}</div>
          </div>
        </div>

        ${prob.topPairs.length ? `
          <div style="margin-top:12px;font-size:11.5px;color:var(--text-dim);font-weight:700">${t("draft_pairs_title")}:</div>
          <div class="cx-draft-pairs">
            ${prob.topPairs.map(({ r, d, adv }) => {
              const hr = state.heroMap.get(r), hd = state.heroMap.get(d);
              const cls = adv >= 0.4 ? "pos" : adv <= -0.4 ? "neg" : "";
              return `<span class="cx-pair-chip ${cls}">${esc(nameOf(hr))} vs ${esc(nameOf(hd))}: ${adv >= 0 ? "+" : ""}${adv.toFixed(1)}%</span>`;
            }).join("")}
          </div>` : ""}

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center">
          <div class="cx-pill-group">
            <button type="button" class="cx-pill ${state.draftBracket === "hi" ? "is-active" : ""}" data-dbracket="hi">${t("hi_wr_lbl")}</button>
            <button type="button" class="cx-pill ${state.draftBracket === "all" ? "is-active" : ""}" data-dbracket="all">${t("all_wr_lbl")}</button>
          </div>
          <button type="button" class="cx-btn primary" id="draft-demo">${t("draft_demo")}</button>
          <button type="button" class="cx-btn" id="draft-swap">${t("draft_swap")}</button>
          <button type="button" class="cx-btn" id="draft-clear">${t("draft_clear")}</button>
          <button type="button" class="cx-btn" id="draft-copy" style="margin-left:auto">${t("copy_link")}</button>
        </div>
      </section>

      ${renderDraftAuditHtml()}

      <h3 class="cx-sec-title" style="margin-top:10px">${t("draft_rec_title", sideLabel, enemyCnt)}</h3>
      <div class="cx-toolbar">
        <div class="cx-search-wrap">
          <span class="cx-search-ico">🔍</span>
          <input type="search" id="d-search" class="cx-search-input" value="${esc(state.draftSearch)}" placeholder="${esc(t("draft_search"))}">
        </div>
        <div class="cx-pill-group">
          ${["all", "str", "agi", "int", "uni"].map((a) => `
            <button type="button" class="cx-pill attr-${a} ${state.draftAttr === a ? "is-active" : ""}" data-dattr="${a}">${t(a)}</button>
          `).join("")}
        </div>
        <select id="d-role" class="cx-select" aria-label="Role">
          <option value="all" ${state.draftRole === "all" ? "selected" : ""}>${t("all")}</option>
          ${["Carry", "Support", "Disabler", "Initiator", "Nuker", "Durable", "Escape", "Pusher"].map((rk) => `
            <option value="${rk}" ${state.draftRole === rk ? "selected" : ""}>${esc(roleLabel(rk))}</option>
          `).join("")}
        </select>
        <span class="cx-count-tag" id="cx-count-tag">${res.countText}</span>
      </div>
      <div id="cx-results">${res.html}</div>
    `;
  }

  /* ==================== #mechanics (Live Engine Calculators & Rules) ==================== */
  function renderArmorCalcOut() {
    const a = state.calcArmor;
    const hp = state.calcHp;
    const red = (0.06 * a) / (1 + 0.06 * Math.abs(a));
    const ehp = Math.round(hp / Math.max(0.05, 1 - red));
    const redNext = (0.06 * (a + 1)) / (1 + 0.06 * Math.abs(a + 1));
    const ehpNext = Math.round(hp / Math.max(0.05, 1 - redNext));
    const diffEhp = ehpNext - ehp;
    const perArm = `+${diffEhp.toLocaleString()} EHP (${a >= 0 ? "+6.0% HP" : `+${((ehpNext / Math.max(1, ehp) - 1) * 100).toFixed(1)}%`})`;
    return `
      <div class="cx-stat-cell"><span>${t("mc_phys_red")}</span><strong class="${red >= 0 ? "green" : ""}" style="${red < 0 ? "color:#fb7185" : ""}">${(red * 100).toFixed(1)}%</strong></div>
      <div class="cx-stat-cell"><span>${t("mc_ehp_out")}</span><strong class="gold">${ehp.toLocaleString()}</strong></div>
      <div class="cx-stat-cell"><span>${t("mc_per_arm")}</span><strong>${perArm}</strong></div>`;
  }

  function renderMrCalcOut() {
    const base = 0.25;
    const intMr = Math.min(0.9, state.calcMrInt * 0.001);
    const ext = state.calcMrExtra / 100;
    const bkb = state.calcMrBkb ? 0.60 : 0;
    const mult = (1 - base) * (1 - intMr) * (1 - ext) * (1 - bkb);
    const tot = (1 - mult) * 100;
    const ehp1k = Math.round(1000 / Math.max(0.02, mult));
    return `
      <div class="cx-stat-cell"><span>${t("mc_mr_tot")}</span><strong class="blue">${tot.toFixed(1)}%</strong></div>
      <div class="cx-stat-cell"><span>${t("mc_mr_mult")}</span><strong>×${mult.toFixed(3)}</strong></div>
      <div class="cx-stat-cell"><span>${t("mc_mr_ehp")}</span><strong class="gold">${ehp1k.toLocaleString()}</strong></div>`;
  }

  function renderAsCalcOut() {
    const h = state.heroMap.get(state.calcAsHero) || state.core.heroes[0];
    const bas = (h && h.stats && h.stats.bas) || 100;
    const bat = (h && h.stats && h.stats.bat) || 1.7;
    const ap = (h && h.stats && h.stats.ap) || 0.3;
    const totAs = Math.max(20, Math.min(700, bas + state.calcAsAgi + state.calcAsBonus));
    const aps = (totAs / 100) / Math.max(0.5, bat);
    const interval = 1 / aps;
    const actualAp = ap / (totAs / 100);
    return `
      <div class="cx-stat-cell"><span>${t("mc_aps_out")}</span><strong class="green">${aps.toFixed(2)} / s</strong></div>
      <div class="cx-stat-cell"><span>${t("mc_int_out")}</span><strong class="gold">${interval.toFixed(2)} s</strong></div>
      <div class="cx-stat-cell"><span>${t("mc_ap_out")}</span><strong>${actualAp.toFixed(3)} s</strong></div>`;
  }

  function renderMechanicsView() {
    const hSel = state.heroMap.get(state.calcAsHero) || state.core.heroes[0];
    const heroOpts = state.core.heroes.map((h) => `<option value="${esc(h.slug)}" ${h.slug === hSel.slug ? "selected" : ""}>${esc(nameOf(h))} (BAT ${h.stats.bat} · BAS ${h.stats.bas ?? 100} · AP ${h.stats.ap}s)</option>`).join("");
    const rules = [
      { t: "mc_r1_t", b: "mc_r1_b", jumps: [["bkb", "mc_jump_bkb"], ["bkb,pure", "mc_jump_bkb_pure"]] },
      { t: "mc_r2_t", b: "mc_r2_b", jumps: [["strong", "mc_jump_strong"], ["undisp", "mc_jump_undisp"]] },
      { t: "mc_r3_t", b: "mc_r3_b", jumps: [["brk", "mc_jump_brk"], ["unrest", "mc_jump_unrest"]] },
      { t: "mc_r4_t", b: "mc_r4_b", jumps: [["root_dis", "mc_jump_root"], ["no_proc", "mc_jump_noproc"]] },
      { t: "mc_r5_t", b: "mc_r5_b", jumps: [["__heroes", "mc_jump_heroes"]] },
      { t: "mc_r6_t", b: "mc_r6_b", jumps: [["aoe_inc", "mc_jump_aoe"], ["bldg", "mc_jump_bldg"]] },
    ];

    return `
      <div class="cx-source-bar">
        <span class="cx-source-pill">${esc(t("src_vpk", state.core.generated_at || ""))}</span>
      </div>
      <h2 class="cx-sec-title" style="margin-top:4px">${t("mech_h2")}</h2>
      <p style="margin:0 0 16px;font-size:13px;color:var(--text-muted);line-height:1.6">${esc(t("mech_lead"))}</p>

      <div class="cx-mech-grid">
        <article class="cx-mech-card">
          <h3>${t("mc_armor_t")}</h3>
          <div class="cx-formula-pill">Red = (0.06 × A) / (1 + 0.06 × |A|) · EHP = HP / (1 − Red)</div>
          <div class="cx-calc-row">
            <span>${t("mc_armor_lbl")}: <strong id="calc-arm-val" style="color:#fff">${state.calcArmor}</strong></span>
            <input type="range" id="calc-arm-sl" min="-30" max="80" step="1" value="${state.calcArmor}">
          </div>
          <div class="cx-calc-row">
            <span>${t("mc_hp_lbl")}: <strong id="calc-hp-val" style="color:#fff">${state.calcHp}</strong></span>
            <input type="range" id="calc-hp-sl" min="500" max="8000" step="100" value="${state.calcHp}">
          </div>
          <div class="cx-calc-out" id="calc-arm-out">${renderArmorCalcOut()}</div>
        </article>

        <article class="cx-mech-card">
          <h3>${t("mc_mr_t")}</h3>
          <div class="cx-formula-pill">MR = 1 − 0.75 × (1 − 0.001·INT) × (1 − Item) × (1 − BKB 0.60)</div>
          <div class="cx-calc-row">
            <span>${t("mc_int_lbl")}: <strong id="calc-int-val" style="color:#fff">${state.calcMrInt}</strong> (<span id="calc-int-pct">+${(state.calcMrInt * 0.1).toFixed(1)}%</span>)</span>
            <input type="range" id="calc-int-sl" min="15" max="250" step="1" value="${state.calcMrInt}">
          </div>
          <div class="cx-calc-row">
            <span>${t("mc_mr_extra")}: <strong id="calc-mre-val" style="color:#fff">${state.calcMrExtra}%</strong></span>
            <input type="range" id="calc-mre-sl" min="0" max="65" step="1" value="${state.calcMrExtra}">
          </div>
          <label class="cx-bonus-toggle" style="font-size:12.5px">
            <input type="checkbox" id="calc-bkb-cb" ${state.calcMrBkb ? "checked" : ""}>
            <span>${t("mc_mr_bkb")}</span>
          </label>
          <div class="cx-calc-out" id="calc-mr-out">${renderMrCalcOut()}</div>
        </article>

        <article class="cx-mech-card">
          <h3>${t("mc_as_t")}</h3>
          <div class="cx-formula-pill">APS = clamp(BAS + AGI + BonusAS, 20, 700) / (100 × BAT)</div>
          <div class="cx-calc-row">
            <span>${t("mc_hero_preset")}:</span>
            <select id="calc-as-hero" class="cx-select" style="flex:1;min-width:180px">${heroOpts}</select>
          </div>
          <div class="cx-calc-row">
            <span>${t("mc_agi_lbl")}: <strong id="calc-agi-val" style="color:#fff">${state.calcAsAgi}</strong></span>
            <input type="range" id="calc-agi-sl" min="0" max="250" step="1" value="${state.calcAsAgi}">
          </div>
          <div class="cx-calc-row">
            <span>${t("mc_bonus_as")}: <strong id="calc-bas-val" style="color:#fff">${state.calcAsBonus >= 0 ? "+" : ""}${state.calcAsBonus}</strong></span>
            <input type="range" id="calc-bas-sl" min="-80" max="500" step="5" value="${state.calcAsBonus}">
          </div>
          <div class="cx-calc-out" id="calc-as-out">${renderAsCalcOut()}</div>
        </article>
      </div>

      <h3 class="cx-sec-title">${t("mc_rules_h3")}</h3>
      <div class="cx-mech-grid">
        ${rules.map((r) => `
          <article class="cx-mech-card">
            <h3>${t(r.t)}</h3>
            <p style="margin:0;font-size:13px;color:var(--text-muted);line-height:1.65">${esc(t(r.b))}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:4px">
              ${r.jumps.map(([jf, lk]) => `<button type="button" class="cx-btn primary" data-jump-lab="${esc(jf)}">${t(lk)} →</button>`).join("")}
            </div>
          </article>`).join("")}
      </div>
    `;
  }

  function disposeWardrobe3D() {
    if (state.wd3dInstance) {
      try { state.wd3dInstance.dispose(); } catch {}
      state.wd3dInstance = null;
      state.wd3dKey = "";
    }
  }

  function getOrderedEquippedEntries(slug) {
    const eq = getHeroWardrobe(slug);
    return Object.entries(eq)
      .sort((a, b) => (a[0] === "bundle" ? 0 : 1) - (b[0] === "bundle" ? 0 : 1))
      .map(([, e]) => ({ id: e.id, style: e.style || "0" }));
  }

  async function mountWardrobe3D() {
    const canvasWrap = document.getElementById("wd-3d-canvas");
    if (!canvasWrap || state.tab !== "heroes" || state.heroSub !== "cosmetics" || !state.heroSlug) {
      disposeWardrobe3D();
      return;
    }
    const mode3d = getActive3dPack(state.heroSlug);
    if (!mode3d || state.wdViewMode !== "3d") {
      disposeWardrobe3D();
      return;
    }
    const entries = getOrderedEquippedEntries(state.heroSlug);
    const statusEl = document.getElementById("wd-3d-status");
    const animsEl = document.getElementById("wd-3d-anims");
    const spinBtn = document.getElementById("wd-3d-spin");

    disposeWardrobe3D();
    try {
      const mod = await import(`./viewer3d.js?v=${VER}`);
      if (!document.body.contains(canvasWrap)) return;
      const viewer = new mod.DotaWardrobe3D(canvasWrap, {
        onStatus: (st, msg) => {
          if (!statusEl) return;
          if (st === "ready") statusEl.style.display = "none";
          else if (st === "error") { statusEl.style.display = "grid"; statusEl.textContent = `3D: ${msg || "Load failed"}`; }
          else { statusEl.style.display = "grid"; statusEl.textContent = t("wd_3d_loading"); }
        },
        onAnimsReady: (names, activeName) => {
          if (!animsEl) return;
          const ANIM_LBL = {
            loadout: { zh: "展示", en: "Loadout", ru: "Стойка" },
            idle: { zh: "待机", en: "Idle", ru: "Покой" },
            run: { zh: "奔跑", en: "Run", ru: "Бег" },
            attack: { zh: "攻击", en: "Attack", ru: "Атака" },
            victory: { zh: "胜利", en: "Victory", ru: "Победа" },
          };
          const seenLbl = new Map();
          const fmtAnim = (raw) => {
            const lo = raw.toLowerCase();
            let k = null;
            if (lo.includes("loadout")) k = "loadout";
            else if (lo.includes("victory")) k = "victory";
            else if (lo.includes("attack")) k = "attack";
            else if (lo.includes("run")) k = "run";
            else if (lo.includes("idle")) k = "idle";
            const base = k ? (ANIM_LBL[k][state.lang] || ANIM_LBL[k].en) : raw.replace(/_anim$/i, "").replace(/_/g, " ");
            const cnt = (seenLbl.get(base) || 0) + 1;
            seenLbl.set(base, cnt);
            return cnt > 1 ? `${base} ${cnt}` : base;
          };
          const shown = names.slice(0, 5);
          animsEl.innerHTML = shown.map((n) => `
            <button type="button" class="cx-wd-3d-pill ${n === activeName ? "is-active" : ""}" data-wd-anim="${esc(n)}">${esc(fmtAnim(n))}</button>
          `).join("");
          animsEl.querySelectorAll("[data-wd-anim]").forEach((b) => b.addEventListener("click", () => {
            viewer.playAnimation(b.dataset.wdAnim);
            animsEl.querySelectorAll("[data-wd-anim]").forEach((x) => x.classList.toggle("is-active", x === b));
          }));
        },
      });
      state.wd3dInstance = viewer;
      if (spinBtn) {
        spinBtn.addEventListener("click", () => {
          const next = !viewer.autoRotate;
          viewer.setAutoRotate(next);
          spinBtn.classList.toggle("is-active", next);
        });
      }
      await viewer.loadOutfit(mode3d, entries, VER, false);
    } catch (err) {
      if (statusEl) { statusEl.style.display = "grid"; statusEl.textContent = `3D: ${err?.message || err}`; }
    }
  }

  function render() {
    if (!state.core) return;
    disposeWardrobe3D();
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
    } else if (state.tab === "draft") {
      view.innerHTML = renderDraftView();
    } else if (state.tab === "meta") {
      view.innerHTML = renderMetaTableView();
    } else if (state.tab === "lab") {
      view.innerHTML = renderLabView();
    } else if (state.tab === "mechanics") {
      view.innerHTML = renderMechanicsView();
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
      if (state.heroSub === "cosmetics") {
        const eq = getHeroWardrobe(state.heroSlug);
        const eqStr = Object.values(eq).map((e) => `${e.id}@${e.style || "0"}`).join(",");
        h = eqStr ? `#hero/${state.heroSlug}/cosmetics/eq:${eqStr}` : `#hero/${state.heroSlug}/cosmetics`;
      } else {
        h = state.heroSub === "skills" ? `#hero/${state.heroSlug}` : `#hero/${state.heroSlug}/${state.heroSub}`;
      }
    } else if (state.tab === "draft") {
      const rp = state.draftRad.length ? `/r:${state.draftRad.join(",")}` : "";
      const dp = state.draftDire.length ? `/d:${state.draftDire.join(",")}` : "";
      h = `#draft${rp}${dp}`;
    } else if (state.tab === "meta") h = "#meta";
    else if (state.tab === "lab") {
      const f = Array.from(state.lFlags).join(",");
      h = f ? `#lab/${f}` : "#lab";
    } else if (state.tab === "mechanics") h = "#mechanics";
    else if (state.tab === "items") h = "#items";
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
      if (state.heroSlug !== parts[1]) {
        state.wdPopOpen = false;
        state.wdSelAb = null;
        state.wdPersonaMode = false;
        state.wdRackSearch = "";
      }
      state.tab = "heroes";
      state.heroSlug = parts[1];
      state.heroSub = ["skills", "meta", "interactions", "cosmetics"].includes(parts[2]) ? parts[2] : "skills";
      const eqPart = parts.find((p) => p.startsWith("eq:"));
      if (eqPart) {
        state.wdPendingEq = { slug: parts[1], items: eqPart.slice(3).split(",").filter(Boolean) };
      }
    } else if (head === "draft") {
      state.tab = "draft";
      state.heroSlug = null;
      const rPart = parts.find((p) => p.startsWith("r:"));
      const dPart = parts.find((p) => p.startsWith("d:"));
      if (rPart || dPart) {
        state.draftRad = rPart ? rPart.slice(2).split(",").filter((s) => state.heroMap.has(s)).slice(0, 5) : [];
        state.draftDire = dPart ? dPart.slice(2).split(",").filter((s) => state.heroMap.has(s) && !state.draftRad.includes(s)).slice(0, 5) : [];
      }
    } else if (head === "meta") {
      state.tab = "meta";
      state.heroSlug = null;
    } else if (head === "lab") {
      state.tab = "lab";
      state.heroSlug = null;
      if (parts[1]) state.lFlags = new Set(parts[1].split(",").filter(Boolean));
    } else if (head === "mechanics") {
      state.tab = "mechanics";
      state.heroSlug = null;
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
        state.wdSlotFilter = "all";
        state.wdSelAb = null;
        state.wdPopOpen = false;
        state.wdPersonaMode = false;
        state.wdRackSearch = "";
        state.wdRackOnly3d = false;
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
    container.querySelectorAll("[data-draft-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [side, slug] = btn.dataset.draftAdd.split(":");
        const arr = side === "rad" ? state.draftRad : state.draftDire;
        const opp = side === "rad" ? state.draftDire : state.draftRad;
        if (arr.includes(slug) || opp.includes(slug)) return;
        if (arr.length >= 5) { toast(t("draft_full_toast")); return; }
        arr.push(slug);
        syncHash(false);
        render();
      });
    });
  }

  function updateResultsOnly() {
    const resEl = document.getElementById("cx-results");
    const cntEl = document.getElementById("cx-count-tag");
    if (!resEl) return;
    let res = null;
    if (state.tab === "heroes" && !state.heroSlug) res = buildHeroesResults();
    else if (state.tab === "draft" && state.matrix) res = buildDraftResults();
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

  function syncArmoryVisuals({ update3d = true, rebuildList = false, preserveCamera = true } = {}) {
    const h = state.heroMap.get(state.heroSlug);
    const allCos = h ? getHeroCosList(h.slug) : null;
    if (!h || !allCos || !allCos.length) return;
    const eq = getHeroWardrobe(h.slug);
    const eff = resolveWardrobeEffects(h, allCos);
    const hud = buildArmoryHudHtml(h, allCos, eff);

    const badgesEl = document.getElementById("armory-badges");
    const popH = document.getElementById("armory-popover-host");
    const fxP = document.getElementById("armory-fx-pills");
    const skB = document.getElementById("armory-skillbar");
    const invH = document.getElementById("armory-inv-host");
    const stripEl = document.getElementById("armory-slot-strip");
    const styleEl = document.getElementById("armory-style-bar");
    const listEl = document.getElementById("armory-rack-list");
    const cntEl = document.getElementById("rack-count");

    if (badgesEl) badgesEl.innerHTML = buildArmoryBadgesHtml(eff);
    if (popH) popH.innerHTML = hud.popoverHtml;
    if (fxP) fxP.innerHTML = hud.fxHtml;
    if (skB) skB.innerHTML = hud.skillsHtml;
    if (invH) invH.innerHTML = hud.invHtml;
    if (stripEl) stripEl.innerHTML = buildArmorySlotStripHtml(h, allCos);
    if (styleEl) styleEl.innerHTML = buildArmoryStyleBarHtml(h, allCos);

    if (rebuildList && listEl) {
      const rackItems = buildArmoryRackItemsHtml(h, allCos);
      listEl.innerHTML = rackItems.html;
      listEl.scrollTop = 0;
      if (cntEl) cntEl.textContent = String(rackItems.count);
      bindRackListClicks(listEl, h, allCos);
    } else if (listEl) {
      // ZERO-CHURN SCROLL-PRESERVING UPDATE: toggle equipped border/checkmark & style thumb in place!
      const byId = new Map(allCos.map((c) => [c.id, c]));
      listEl.querySelectorAll(".cx-rack-item[data-wd-toggle]").forEach((card) => {
        const cid = card.dataset.wdToggle;
        const sl = card.dataset.itemSlot;
        const isEq = !!(eq[sl] && eq[sl].id === cid);
        card.classList.toggle("is-equipped", isEq);
        const badge = card.querySelector(".cx-rack-item-on");
        if (badge) badge.style.display = isEq ? "" : "none";
        const cObj = byId.get(cid);
        if (cObj && cObj.st && cObj.st.length) {
          const img = card.querySelector(".cx-rack-item-img img");
          const wantSrc = `${cosImgForStyle(cObj, isEq ? eq[sl].style : "0")}?v=${VER}`;
          if (img && img.getAttribute("src") !== wantSrc) img.setAttribute("src", wantSrc);
        }
      });
    }

    // Update archive details only if user has opened it
    const archDet = document.getElementById("cx-archive-details");
    const cosRes = document.getElementById("cx-cos-results");
    if (archDet && archDet.open && cosRes) {
      cosRes.innerHTML = buildCosmeticsGridHtml(h).html;
      bindRackListClicks(cosRes, h, allCos);
    }

    bindArmoryStripAndHudEvents(h, allCos);

    if (update3d && state.wd3dInstance && state.wdViewMode === "3d") {
      const mode3d = getActive3dPack(h.slug);
      if (mode3d) {
        state.wd3dInstance.loadOutfit(mode3d, getOrderedEquippedEntries(h.slug), VER, preserveCamera);
      }
    }
  }

  function bindRackListClicks(container, h, allCos) {
    if (!container) return;
    container.querySelectorAll("[data-wd-toggle]").forEach((btn) => btn.addEventListener("click", () => {
      const c = allCos.find((x) => x.id === btn.dataset.wdToggle);
      if (!c) return;
      toggleEquipItem(h, allCos, c);
      syncArmoryVisuals({ update3d: true, rebuildList: false, preserveCamera: true });
    }));
  }

  function bindArmoryStripAndHudEvents(h, allCos) {
    const view = document.getElementById("cx-view");
    if (!view) return;
    view.querySelectorAll("[data-rack-slot]").forEach((el) => el.addEventListener("click", (e) => {
      if (e.target.closest("[data-wd-unequip]")) return;
      state.wdRackSlot = el.dataset.rackSlot;
      state.wdRackSearch = "";
      const rs = document.getElementById("rack-search");
      if (rs) rs.value = "";
      syncArmoryVisuals({ update3d: false, rebuildList: true });
    }));
    view.querySelectorAll("[data-wd-unequip]").forEach((btn) => btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const eq = getHeroWardrobe(h.slug);
      delete eq[btn.dataset.wdUnequip];
      syncHash(false);
      syncArmoryVisuals({ update3d: true, rebuildList: false, preserveCamera: true });
    }));
    view.querySelectorAll("[data-wd-style]").forEach((btn) => btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const [sl, sk] = btn.dataset.wdStyle.split(":");
      const eq = getHeroWardrobe(h.slug);
      if (eq[sl]) {
        eq[sl].style = sk;
        syncHash(false);
        syncArmoryVisuals({ update3d: true, rebuildList: false, preserveCamera: true });
      }
    }));
    view.querySelectorAll("[data-wd-ab]").forEach((btn) => btn.addEventListener("click", () => {
      const aid = btn.dataset.wdAb;
      if (state.wdPopOpen && state.wdSelAb === aid) state.wdPopOpen = false;
      else { state.wdSelAb = aid; state.wdPopOpen = true; }
      syncArmoryVisuals({ update3d: false, rebuildList: false });
    }));
    const popClose = document.getElementById("armory-pop-close");
    if (popClose) popClose.addEventListener("click", () => { state.wdPopOpen = false; syncArmoryVisuals({ update3d: false, rebuildList: false }); });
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
    // Armory Studio bindings (scroll-preserving, zero-churn!)
    const curHero = state.heroMap.get(state.heroSlug);
    const curCos = curHero ? getHeroCosList(curHero.slug) : null;
    if (curHero && curCos) {
      bindArmoryStripAndHudEvents(curHero, curCos);
      bindRackListClicks(document.getElementById("armory-rack-list"), curHero, curCos);

      bindSearchImeSafe(document.getElementById("rack-search"), (v) => {
        state.wdRackSearch = v;
        syncArmoryVisuals({ update3d: false, rebuildList: true });
      });
      const r3d = document.getElementById("rack-3d-only");
      if (r3d) r3d.addEventListener("click", () => {
        state.wdRackOnly3d = !state.wdRackOnly3d;
        r3d.classList.toggle("is-active", state.wdRackOnly3d);
        syncArmoryVisuals({ update3d: false, rebuildList: true });
      });
      view.querySelectorAll("[data-wd-form]").forEach((btn) => btn.addEventListener("click", () => {
        const nextP = btn.dataset.wdForm === "persona";
        if (nextP === state.wdPersonaMode) return;
        state.wdPersonaMode = nextP;
        state.wdRackSearch = "";
        state.wdPopOpen = false;
        // Re-render Armory cleanly when switching Base Hero <-> Persona (may swap 3D availability!)
        const next3d = getActive3dPack(curHero.slug, nextP);
        if (next3d && state.wd3dInstance && state.wdViewMode === "3d") {
          view.querySelectorAll("[data-wd-form]").forEach((x) => x.classList.toggle("is-active", (x.dataset.wdForm === "persona") === nextP));
          syncArmoryVisuals({ update3d: true, rebuildList: true, preserveCamera: false });
        } else {
          render();
        }
      }));
      const wdAuto = document.getElementById("wd-auto-best");
      if (wdAuto) wdAuto.addEventListener("click", () => {
        autoEquipHeroBest(curHero, curCos);
        syncArmoryVisuals({ update3d: true, rebuildList: false, preserveCamera: true });
      });
      const wdReset = document.getElementById("wd-reset");
      if (wdReset) wdReset.addEventListener("click", () => {
        state.wdEquipped[getWardrobeKey(curHero.slug)] = {};
        state.wdPopOpen = false;
        syncHash(false);
        syncArmoryVisuals({ update3d: true, rebuildList: false, preserveCamera: true });
      });
      const wdShare = document.getElementById("wd-share");
      if (wdShare) wdShare.addEventListener("click", () => {
        syncHash(false);
        navigator.clipboard?.writeText(location.href).catch(() => {});
        toast(t("copied"));
      });
      view.querySelectorAll("[data-wd-mode]").forEach((btn) => btn.addEventListener("click", () => {
        state.wdViewMode = btn.dataset.wdMode;
        render();
      }));

      // Collapsible full archive lazy render (only renders DOM cards when user opens it!)
      const archDet = document.getElementById("cx-archive-details");
      const cosRes = document.getElementById("cx-cos-results");
      if (archDet && cosRes) {
        const fillArchive = () => {
          cosRes.innerHTML = buildCosmeticsGridHtml(curHero).html;
          bindRackListClicks(cosRes, curHero, curCos);
        };
        archDet.addEventListener("toggle", () => { if (archDet.open && !cosRes.children.length) fillArchive(); });
        view.querySelectorAll("[data-cosf]").forEach((b) => b.addEventListener("click", () => {
          state.cosFilter = b.dataset.cosf;
          view.querySelectorAll("[data-cosf]").forEach((x) => x.classList.toggle("is-active", x === b));
          fillArchive();
        }));
        bindSearchImeSafe(document.getElementById("cos-search"), (v) => { state.cosSearch = v; fillArchive(); });
      }

      if (document.getElementById("wd-3d-canvas")) {
        mountWardrobe3D();
      }
    }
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

    // Draft 5v5 events (IME-safe search + slots + controls)
    bindSearchImeSafe(document.getElementById("d-search"), (v) => { state.draftSearch = v; updateResultsOnly(); });
    view.querySelectorAll("[data-draft-side]").forEach((el) => el.addEventListener("click", (e) => {
      if (e.target.closest("[data-draft-rm]") || e.target.closest("[data-open-hero]")) return;
      state.draftSide = el.dataset.draftSide;
      render();
    }));
    view.querySelectorAll("[data-draft-rm]").forEach((btn) => btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const [side, slug] = btn.dataset.draftRm.split(":");
      if (side === "rad") state.draftRad = state.draftRad.filter((s) => s !== slug);
      else state.draftDire = state.draftDire.filter((s) => s !== slug);
      syncHash(false);
      render();
    }));
    view.querySelectorAll("[data-dbracket]").forEach((b) => b.addEventListener("click", () => { state.draftBracket = b.dataset.dbracket; render(); }));
    view.querySelectorAll("[data-dattr]").forEach((b) => b.addEventListener("click", () => { state.draftAttr = b.dataset.dattr; render(); }));
    const dRole = document.getElementById("d-role");
    if (dRole) dRole.addEventListener("change", () => { state.draftRole = dRole.value; updateResultsOnly(); });
    const dDemo = document.getElementById("draft-demo");
    if (dDemo) dDemo.addEventListener("click", () => {
      state.draftRad = ["axe", "invoker", "juggernaut", "lion", "abaddon"].filter((s) => state.heroMap.has(s));
      state.draftDire = ["antimage", "dazzle", "pudge", "phantom_assassin", "crystal_maiden"].filter((s) => state.heroMap.has(s));
      syncHash(false);
      render();
    });
    const dSwap = document.getElementById("draft-swap");
    if (dSwap) dSwap.addEventListener("click", () => {
      const tmp = state.draftRad;
      state.draftRad = state.draftDire;
      state.draftDire = tmp;
      syncHash(false);
      render();
    });
    const dClear = document.getElementById("draft-clear");
    if (dClear) dClear.addEventListener("click", () => {
      state.draftRad = [];
      state.draftDire = [];
      syncHash(false);
      render();
    });
    const draftCopyBtn = document.getElementById("draft-copy");
    if (draftCopyBtn) draftCopyBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(location.href).catch(() => {});
      toast(t("copied"));
    });

    // Mechanics 60fps in-place calculators + Lab jumps
    const armSl = document.getElementById("calc-arm-sl");
    const hpSl = document.getElementById("calc-hp-sl");
    const updArm = () => {
      const av = document.getElementById("calc-arm-val");
      const hv = document.getElementById("calc-hp-val");
      const out = document.getElementById("calc-arm-out");
      if (av) av.textContent = String(state.calcArmor);
      if (hv) hv.textContent = String(state.calcHp);
      if (out) out.innerHTML = renderArmorCalcOut();
    };
    if (armSl) armSl.addEventListener("input", () => { state.calcArmor = Number(armSl.value); updArm(); });
    if (hpSl) hpSl.addEventListener("input", () => { state.calcHp = Number(hpSl.value); updArm(); });

    const intSl = document.getElementById("calc-int-sl");
    const mreSl = document.getElementById("calc-mre-sl");
    const bkbCb = document.getElementById("calc-bkb-cb");
    const updMr = () => {
      const iv = document.getElementById("calc-int-val");
      const ip = document.getElementById("calc-int-pct");
      const ev = document.getElementById("calc-mre-val");
      const out = document.getElementById("calc-mr-out");
      if (iv) iv.textContent = String(state.calcMrInt);
      if (ip) ip.textContent = `+${(state.calcMrInt * 0.1).toFixed(1)}%`;
      if (ev) ev.textContent = `${state.calcMrExtra}%`;
      if (out) out.innerHTML = renderMrCalcOut();
    };
    if (intSl) intSl.addEventListener("input", () => { state.calcMrInt = Number(intSl.value); updMr(); });
    if (mreSl) mreSl.addEventListener("input", () => { state.calcMrExtra = Number(mreSl.value); updMr(); });
    if (bkbCb) bkbCb.addEventListener("change", () => { state.calcMrBkb = bkbCb.checked; updMr(); });

    const asHero = document.getElementById("calc-as-hero");
    const agiSl = document.getElementById("calc-agi-sl");
    const basSl = document.getElementById("calc-bas-sl");
    const updAs = () => {
      const gv = document.getElementById("calc-agi-val");
      const bv = document.getElementById("calc-bas-val");
      const out = document.getElementById("calc-as-out");
      if (gv) gv.textContent = String(state.calcAsAgi);
      if (bv) bv.textContent = `${state.calcAsBonus >= 0 ? "+" : ""}${state.calcAsBonus}`;
      if (out) out.innerHTML = renderAsCalcOut();
    };
    if (asHero) asHero.addEventListener("change", () => { state.calcAsHero = asHero.value; updAs(); });
    if (agiSl) agiSl.addEventListener("input", () => { state.calcAsAgi = Number(agiSl.value); updAs(); });
    if (basSl) basSl.addEventListener("input", () => { state.calcAsBonus = Number(basSl.value); updAs(); });

    view.querySelectorAll("[data-jump-lab]").forEach((btn) => btn.addEventListener("click", () => {
      const jf = btn.dataset.jumpLab;
      if (jf === "__heroes") {
        state.tab = "heroes";
        state.heroSlug = null;
      } else {
        state.tab = "lab";
        state.heroSlug = null;
        state.lSearch = "";
        state.lLimit = 48;
        state.lFlags = new Set(jf.split(",").filter(Boolean));
      }
      syncHash(true);
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }));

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
