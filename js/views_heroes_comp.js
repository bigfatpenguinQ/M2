/* ============================================================================
   Dota 2 Midway of Madness — Views: Hero Hall (#/heroes) & 4-Hero Comp (#/comp)
   dota2midway.site · js/views_heroes_comp.js
   Registers: 'heroes', 'comp'
   ============================================================================ */
(function () {
  'use strict';

  // Exact hero slug -> 2K loading screen art map (verified zero-404 files in art/loading/)
  const HERO_LOADING_BG = {
    axe: 'art/loading/axe.webp',
    bex: 'art/loading/bex_and_bogg.webp',
    legion_commander: 'art/loading/legioncommander.webp',
    oracle: 'art/loading/oracle.webp',
  };

  // 10 Verified Crucial High-Difficulty Lifesaver & Team Aura/DPS Items in catalog.json
  const KEY_DIFFICULTY_ITEMS = [
    { id: 'item_dc_arcanists_armor', role: '全队护甲+反伤屏障（高层核心）', priority: 'defense' },
    { id: 'item_pipe', role: '全队魔抗+450魔法吸收盾', priority: 'defense' },
    { id: 'item_crimson_guard', role: '全队物理格挡减伤盾', priority: 'defense' },
    { id: 'item_guardian_greaves', role: '全队群体驱散+奶+回蓝光环', priority: 'sustain' },
    { id: 'item_dc_boots_of_bearing', role: '全队爆发移速攻速+免疫减速', priority: 'utility' },
    { id: 'item_solar_crest', role: '单体厚盾+攻速护甲保C神器', priority: 'sustain' },
    { id: 'item_mage_slayer', role: '压制 Boss 40% 技能伤害', priority: 'debuff' },
    { id: 'item_assault', role: '全队攻速护甲+Boss群体减甲', priority: 'offense' },
    { id: 'item_shivas_guard', role: '群体降疗+魔法易伤+减攻速', priority: 'debuff' },
    { id: 'item_vladmir', role: '全队物理吸血+18%攻击光环', priority: 'offense' },
  ];

  // Curated High-Difficulty Flagship Presets (100% verified 31-roster slugs)
  const CURATED_COMPS = [
    {
      label: '马尔斯+炮台护甲流',
      tag: '高层稳健',
      slugs: ['mars', 'sniper', 'lina', 'oracle'],
    },
    {
      label: '双炮台爆破流',
      tag: '速清爆发',
      slugs: ['lina', 'gyrocopter', 'legion_commander', 'marci'],
    },
    {
      label: '阿哈利姆高难攻坚队',
      tag: 'Boss专精',
      slugs: ['arc_warden', 'legion_commander', 'shredder', 'oracle'],
    },
  ];

  const RARITY_TIERS = [
    { label: '普通', cls: 'rarity-common' },
    { label: '罕见', cls: 'rarity-uncommon' },
    { label: '稀有', cls: 'rarity-rare' },
    { label: '传说', cls: 'rarity-legendary' },
  ];

  // Compact hero short names for crisp #/comp preset pills (zero awkward wrapping)
  const HERO_SHORT_NAMES = {
    lina: '火女',
    sniper: '火枪',
    troll_warlord: '巨魔',
    legion_commander: '军团',
    gyrocopter: '飞机',
    mars: '马尔斯',
    oracle: '神谕',
    arc_warden: '电狗',
    shredder: '伐木机',
    marci: '玛西',
    crystal_maiden: '冰女',
    keeper_of_the_light: '光法',
    spirit_breaker: '白牛',
    dawnbreaker: '大锤',
    void_spirit: '紫猫',
    venomancer: '剧毒',
    dark_seer: '黑贤',
    hoodwink: '松鼠',
    windrunner: '风行',
    snapfire: '老奶奶',
    techies: '炸弹人',
    dazzle: '暗牧',
    invoker: '卡尔',
    mirana: '白虎',
    kunkka: '船长',
    muerta: '奶绿',
    ursa: '拍拍',
    axe: '斧王',
    kez: '凯',
    bex: '贝格',
    largo: '蛤蟆',
  };

  function heroShortName(slug) {
    if (HERO_SHORT_NAMES[slug]) return HERO_SHORT_NAMES[slug];
    const h = window.DC && window.DC.heroBySlug ? window.DC.heroBySlug[slug] : null;
    return h ? h.cn : slug;
  }

  // --------------------------------------------------------------------------
  // Scoped Styles (injected once using theater.css tokens)
  // --------------------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById('dc-style-hc')) return;
    const style = document.createElement('style');
    style.id = 'dc-style-hc';
    style.textContent = `
      /* ===== HEROES VIEW (#/heroes) — ABOVE THE FOLD LAYOUT ===== */
      .hc-heroes-split {
        display: grid;
        grid-template-columns: 252px minmax(0, 1fr);
        gap: 18px;
        align-items: start;
      }
      .hc-rail {
        position: sticky;
        top: calc(var(--canopy-h) + var(--header-h) + 12px);
        max-height: calc(100vh - var(--canopy-h) - var(--header-h) - 24px);
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 12px;
        border-radius: var(--radius-md);
        background: linear-gradient(180deg, rgba(26, 18, 40, 0.94), rgba(16, 10, 27, 0.96));
        border: 1px solid var(--border);
        box-shadow: var(--shadow-card);
      }
      .hc-rail-attrs {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 4px;
      }
      .hc-rail-attr-btn {
        height: 26px;
        padding: 0 2px;
        border-radius: 6px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.03);
        color: var(--text-dim);
        font-size: 11px;
        font-weight: 700;
        transition: all 0.14s ease;
      }
      .hc-rail-attr-btn:hover {
        border-color: var(--border-strong);
        color: var(--text);
      }
      .hc-rail-attr-btn.is-active {
        color: #160e22;
        background: linear-gradient(135deg, var(--gold-bright), var(--gold));
        border-color: var(--gold-bright);
      }
      .hc-rail-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        grid-auto-rows: max-content;
        align-content: start;
        gap: 6px;
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        padding: 2px 3px 4px 1px;
      }
      .hc-rail-item {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: stretch;
        border-radius: 8px;
        overflow: hidden;
        padding: 0;
        border: 1px solid rgba(229, 193, 107, 0.2);
        background: var(--bg-elev);
        cursor: pointer;
        transition: border-color 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;
      }
      .hc-rail-item:hover {
        border-color: var(--gold);
        transform: translateY(-2px);
      }
      .hc-rail-item.is-active {
        border-color: var(--gold-bright);
        box-shadow: 0 0 0 2px rgba(247, 220, 148, 0.78), 0 6px 16px rgba(229, 193, 107, 0.26);
      }
      .hc-rail-item img {
        width: 100%;
        height: 68px;
        display: block;
        flex-shrink: 0;
        object-fit: cover;
        object-position: center top;
      }
      .hc-rail-item-name {
        display: block;
        padding: 4px 3px;
        background: rgba(13, 8, 22, 0.94);
        border-top: 1px solid rgba(229, 193, 107, 0.14);
        font-size: 10.5px;
        line-height: 1.25;
        font-weight: 700;
        color: var(--text);
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hc-rail-wr {
        position: absolute;
        top: 3px;
        right: 3px;
        padding: 0 4px;
        border-radius: 4px;
        background: rgba(11, 7, 18, 0.84);
        font-size: 9px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }

      /* Mobile Horizontal Avatar Strip (< 1024px) */
      .hc-mobile-strip-wrap {
        display: none;
        margin-bottom: 12px;
      }
      .hc-mobile-strip {
        display: flex;
        align-items: center;
        gap: 8px;
        overflow-x: auto;
        padding: 6px 2px 8px;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: thin;
      }
      .hc-mob-chip {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
        flex-shrink: 0;
        width: 58px;
        padding: 4px;
        border-radius: 10px;
        border: 1px solid var(--border);
        background: rgba(24, 16, 38, 0.88);
        color: var(--text-dim);
        font-size: 10.5px;
        font-weight: 600;
        transition: all 0.14s ease;
      }
      .hc-mob-chip img {
        width: 44px;
        height: 44px;
        border-radius: 8px;
        object-fit: cover;
        object-position: center top;
      }
      .hc-mob-chip span {
        max-width: 100%;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hc-mob-chip.is-active {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.16);
        color: var(--gold-bright);
        box-shadow: 0 0 0 1px var(--gold-bright);
      }

      /* Atmospheric Hero Banner */
      .hc-main {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }
      .hc-banner {
        position: relative;
        padding: 22px 24px;
        background-size: cover;
        background-position: center 22%;
        border: 1px solid rgba(229, 193, 107, 0.36);
      }
      .hc-banner-scrim {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(95deg, rgba(11, 7, 18, 0.94) 0%, rgba(16, 10, 28, 0.84) 55%, rgba(11, 7, 18, 0.72) 100%),
          linear-gradient(180deg, rgba(11, 7, 18, 0.32) 0%, rgba(11, 7, 18, 0.88) 100%);
        pointer-events: none;
      }
      .hc-banner-inner {
        position: relative;
        z-index: 1;
        display: flex;
        gap: 20px;
        align-items: center;
      }
      .hc-portrait-frame {
        width: 132px;
        aspect-ratio: 142 / 188;
        flex-shrink: 0;
        border-radius: var(--radius-md);
        overflow: hidden;
        border: 2px solid rgba(229, 193, 107, 0.65);
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.72), var(--shadow-gold-glow);
        background: var(--bg-elev);
      }
      .hc-portrait-frame img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center top;
      }
      .hc-banner-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .hc-hero-h1 {
        font-family: var(--font-display);
        font-size: clamp(22px, 2.5vw, 30px);
        font-weight: 800;
        color: var(--gold-bright);
        line-height: 1.2;
      }
      .hc-banner-kpis {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin-top: 2px;
      }
      .hc-mini-kpi {
        padding: 8px 11px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.68);
        border: 1px solid rgba(229, 193, 107, 0.22);
        backdrop-filter: blur(8px);
      }
      .hc-mini-kpi-l {
        font-size: 11px;
        color: var(--text-muted);
      }
      .hc-mini-kpi-v {
        font-family: var(--font-display);
        font-size: 17px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        color: var(--text);
        line-height: 1.2;
        margin-top: 2px;
      }

      /* Per-Difficulty Replay Pick-Rate Strip in Hero Banner */
      .hc-diff-strip {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        padding: 7px 10px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.62);
        border: 1px solid rgba(229, 193, 107, 0.22);
      }
      .hc-diff-strip-label {
        font-size: 11px;
        font-weight: 700;
        color: var(--gold);
        margin-right: 4px;
        white-space: nowrap;
      }
      .hc-diff-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.045);
        border: 1px solid rgba(229, 193, 107, 0.22);
        font-size: 11px;
        color: var(--text-dim);
        font-variant-numeric: tabular-nums;
        transition: all 0.14s ease;
      }
      .hc-diff-pill:hover {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.14);
        color: var(--text);
      }
      .hc-diff-pill.is-high {
        border-color: rgba(229, 193, 107, 0.42);
        background: rgba(229, 193, 107, 0.1);
      }
      .hc-diff-pill.is-extreme {
        border-color: rgba(255, 92, 112, 0.44);
        background: rgba(255, 92, 112, 0.1);
      }
      .hc-diff-pill strong {
        color: var(--text);
        font-weight: 700;
      }
      .hc-item-diff-tabs {
        display: inline-flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .hc-item-diff-btn {
        height: 24px;
        padding: 0 8px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.03);
        color: var(--text-dim);
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.14s ease;
      }
      .hc-item-diff-btn:hover {
        border-color: var(--border-strong);
        color: var(--text);
      }
      .hc-item-diff-btn.is-active {
        color: #160e22;
        background: linear-gradient(135deg, var(--gold-bright), var(--gold));
        border-color: var(--gold-bright);
        font-weight: 700;
      }

      /* Curated Guidance 3-Col Card */
      .hc-guide-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }
      .hc-guide-col {
        padding: 14px 15px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.52);
        border: 1px solid var(--border-subtle);
        font-size: 13px;
        line-height: 1.6;
        color: var(--text-dim);
      }
      .hc-guide-col.is-pro { border-top: 2px solid var(--emerald); }
      .hc-guide-col.is-con { border-top: 2px solid var(--crimson-bright); }
      .hc-guide-col.is-tip { border-top: 2px solid var(--gold); }
      .hc-guide-title {
        font-size: 13px;
        font-weight: 700;
        margin-bottom: 6px;
        display: flex;
        align-items: center;
        gap: 6px;
      }

      /* Base Stats + Live Top 8 Items */
      .hc-stats-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .hc-stat-box {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 8px 11px;
        border-radius: var(--radius-xs);
        background: rgba(11, 7, 18, 0.52);
        border: 1px solid var(--border-subtle);
        font-size: 12.5px;
      }
      .hc-stat-box .k { color: var(--text-muted); }
      .hc-stat-box .v { font-weight: 700; font-variant-numeric: tabular-nums; color: var(--text); }

      .hc-top-items-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
      }
      .hc-meta-item-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 8px 6px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.56);
        border: 1px solid var(--border);
        text-align: center;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .hc-meta-item-card:hover {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.1);
        transform: translateY(-2px);
      }
      .hc-meta-item-card img {
        width: 44px;
        height: 33px;
        border-radius: 5px;
        object-fit: cover;
        border: 1px solid rgba(255, 255, 255, 0.14);
      }
      .hc-meta-item-name {
        font-size: 11.5px;
        font-weight: 600;
        color: var(--text);
        max-width: 100%;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hc-meta-item-stats {
        font-size: 10.5px;
        font-variant-numeric: tabular-nums;
      }

      /* Abilities Grid */
      .hc-abilities-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
      }
      .hc-ab-card {
        padding: 15px 16px;
        border-radius: var(--radius-md);
        background: linear-gradient(180deg, rgba(28, 19, 44, 0.92), rgba(18, 12, 29, 0.96));
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .hc-ab-head {
        display: flex;
        align-items: flex-start;
        gap: 11px;
      }
      .hc-ab-icon {
        width: 50px;
        height: 50px;
        border-radius: 9px;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.42);
        background: var(--bg-elev);
        flex-shrink: 0;
      }
      .hc-ab-title {
        font-family: var(--font-display);
        font-size: 15px;
        font-weight: 700;
        color: var(--gold-bright);
        line-height: 1.25;
      }
      .hc-ab-desc {
        font-size: 12.5px;
        color: var(--text-dim);
        line-height: 1.58;
        white-space: pre-line;
      }
      .hc-ab-vals {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 5px 10px;
        padding: 8px 10px;
        border-radius: var(--radius-xs);
        background: rgba(11, 7, 18, 0.5);
        font-size: 11.5px;
      }
      .hc-ab-val-row {
        display: flex;
        justify-content: space-between;
        gap: 6px;
      }

      /* Shop Pool Grid */
      .hc-shop-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 10px;
      }
      .hc-shop-item {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 7px;
        padding: 10px 11px;
        border-radius: var(--radius-sm);
        background: rgba(24, 16, 38, 0.88);
        border: 1px solid var(--border);
        text-align: left;
        cursor: pointer;
        transition: all 0.16s ease;
      }
      .hc-shop-item:hover {
        border-color: var(--gold);
        background: rgba(229, 193, 107, 0.09);
        transform: translateY(-2px);
      }
      .hc-shop-item-head {
        display: flex;
        align-items: center;
        gap: 9px;
      }
      .hc-shop-item img {
        width: 42px;
        height: 31px;
        border-radius: 5px;
        object-fit: cover;
        border: 1px solid rgba(255, 255, 255, 0.14);
        flex-shrink: 0;
      }
      .hc-shop-item-name {
        font-weight: 700;
        font-size: 13px;
        color: var(--text);
        line-height: 1.25;
      }
      .hc-ov-dot {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 1px 6px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 700;
        color: var(--cyan);
        background: var(--cyan-soft);
        border: 1px solid rgba(56, 217, 245, 0.42);
      }

      /* Relics & 4-Tier Augments */
      .hc-relic-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
        gap: 12px;
      }
      .hc-relic-card {
        padding: 13px 14px;
        border-radius: var(--radius-sm);
        background: rgba(24, 16, 38, 0.88);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .hc-relic-head {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .hc-relic-icon {
        width: 42px;
        height: 42px;
        border-radius: 8px;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.36);
        background: var(--bg-elev);
        flex-shrink: 0;
      }
      .hc-tier-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 8px;
        border-radius: 6px;
        background: rgba(11, 7, 18, 0.5);
        font-size: 12px;
      }
      .hc-tier-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .hc-tier-pill {
        padding: 1px 6px;
        border-radius: 4px;
        font-size: 11px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid;
      }

      /* ===== COMP VIEW (#/comp) ===== */
      .cp-presets {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 16px;
      }
      .cp-preset-btn {
        display: inline-flex;
        align-items: center;
        flex-wrap: nowrap;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: rgba(24, 16, 38, 0.86);
        color: var(--text);
        font-size: 12px;
        font-weight: 600;
        white-space: nowrap;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        transition: all 0.16s ease;
      }
      .cp-preset-btn > span {
        white-space: nowrap;
      }
      .cp-preset-btn:hover {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.14);
        transform: translateY(-1px);
      }
      .cp-preset-btn.is-active {
        border-color: var(--gold-bright);
        background: linear-gradient(135deg, rgba(229, 193, 107, 0.24), rgba(229, 193, 107, 0.1));
        color: var(--gold-bright);
      }

      .cp-slots-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 14px;
      }
      .cp-slot-card {
        position: relative;
        border-radius: var(--radius-md);
        overflow: hidden;
        background: linear-gradient(180deg, rgba(31, 21, 50, 0.92), rgba(16, 10, 27, 0.96));
        border: 2px solid rgba(229, 193, 107, 0.28);
        box-shadow: var(--shadow-card);
        cursor: pointer;
        text-align: left;
        padding: 0;
        transition: all 0.2s var(--ease-out);
      }
      .cp-slot-card:hover {
        border-color: var(--gold);
        transform: translateY(-3px);
        box-shadow: var(--shadow-elev), var(--shadow-gold-glow);
      }
      .cp-slot-card.is-editing {
        border-color: var(--gold-bright);
        box-shadow: 0 0 0 3px rgba(247, 220, 148, 0.45), var(--shadow-gold-glow);
      }
      .cp-slot-media {
        position: relative;
        aspect-ratio: 142 / 150;
        overflow: hidden;
        background: var(--bg-elev);
      }
      .cp-slot-media img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center top;
        transition: transform 0.3s ease;
      }
      .cp-slot-card:hover .cp-slot-media img {
        transform: scale(1.05);
      }
      .cp-slot-vignette {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(11, 7, 18, 0.38) 0%, transparent 40%, rgba(11, 7, 18, 0.96) 100%);
      }
      .cp-slot-num {
        position: absolute;
        top: 8px;
        left: 8px;
        padding: 2px 8px;
        border-radius: 6px;
        background: rgba(11, 7, 18, 0.84);
        border: 1px solid rgba(229, 193, 107, 0.45);
        font-size: 11px;
        font-weight: 800;
        color: var(--gold-bright);
      }
      .cp-slot-swap {
        position: absolute;
        top: 8px;
        right: 8px;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(229, 193, 107, 0.18);
        border: 1px solid rgba(229, 193, 107, 0.48);
        font-size: 10.5px;
        font-weight: 700;
        color: var(--gold-bright);
        backdrop-filter: blur(6px);
      }
      .cp-slot-body {
        padding: 11px 12px 13px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .cp-slot-name {
        font-family: var(--font-display);
        font-size: 16px;
        font-weight: 800;
        color: var(--text);
        line-height: 1.2;
      }

      /* Inline Hero Picker Drawer */
      .cp-picker-box {
        margin-top: 14px;
        padding: 16px;
        border-radius: var(--radius-md);
        background: linear-gradient(180deg, rgba(28, 19, 46, 0.98), rgba(16, 10, 28, 0.98));
        border: 1px solid var(--gold);
        box-shadow: var(--shadow-elev);
      }
      .cp-picker-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
        gap: 8px;
        margin-top: 12px;
      }
      .cp-pick-btn {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 5px;
        border-radius: 9px;
        border: 1px solid var(--border);
        background: rgba(11, 7, 18, 0.56);
        color: var(--text);
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.14s ease;
      }
      .cp-pick-btn:hover {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.12);
        transform: translateY(-2px);
      }
      .cp-pick-btn.is-in-squad {
        border-color: rgba(52, 211, 153, 0.55);
        background: rgba(52, 211, 153, 0.1);
      }
      .cp-pick-btn.is-current {
        border-color: var(--gold-bright);
        box-shadow: 0 0 0 2px rgba(247, 220, 148, 0.65);
      }
      .cp-pick-btn img {
        width: 52px;
        height: 52px;
        border-radius: 7px;
        object-fit: cover;
        object-position: center top;
      }
      .cp-pick-btn span {
        max-width: 100%;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* Balance Radar & Coverage Matrix */
      .cp-radar-grid {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 10px;
      }
      .cp-radar-card {
        padding: 12px 13px;
        border-radius: var(--radius-sm);
        background: rgba(24, 16, 38, 0.88);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .cp-radar-val {
        font-family: var(--font-display);
        font-size: 20px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }
      .cp-meta-match-banner {
        margin-top: 12px;
        padding: 13px 16px;
        border-radius: var(--radius-sm);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .cp-meta-match-banner.is-found {
        background: linear-gradient(135deg, rgba(52, 211, 153, 0.14), rgba(229, 193, 107, 0.14));
        border: 1px solid rgba(52, 211, 153, 0.48);
      }
      .cp-meta-match-banner.is-custom {
        background: rgba(255, 255, 255, 0.035);
        border: 1px solid var(--border);
      }

      .cp-matrix-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .cp-matrix-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 11px 13px;
        border-radius: var(--radius-sm);
        background: rgba(24, 16, 38, 0.88);
        border: 1px solid var(--border);
      }
      .cp-matrix-row.is-covered {
        border-left: 3px solid var(--emerald);
      }
      .cp-matrix-row.is-missing {
        border-left: 3px solid var(--crimson-bright);
        background: rgba(46, 16, 28, 0.42);
      }
      .cp-matrix-item {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
        background: transparent;
        border: 0;
        padding: 0;
        text-align: left;
        cursor: pointer;
      }
      .cp-matrix-item img {
        width: 42px;
        height: 31px;
        border-radius: 5px;
        object-fit: cover;
        border: 1px solid rgba(255, 255, 255, 0.16);
        flex-shrink: 0;
      }
      .cp-cov-carriers {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: 6px;
        flex-shrink: 0;
      }
      .cp-carrier-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 7px 2px 3px;
        border-radius: 999px;
        background: rgba(52, 211, 153, 0.12);
        border: 1px solid rgba(52, 211, 153, 0.4);
        font-size: 11px;
        font-weight: 600;
        color: var(--text);
      }
      .cp-carrier-pill img {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        object-fit: cover;
      }
      .cp-carrier-pill.is-via {
        background: rgba(56, 217, 245, 0.11);
        border-color: rgba(56, 217, 245, 0.38);
      }
      .cp-carrier-pill.is-lto {
        background: rgba(251, 191, 36, 0.11);
        border-color: rgba(251, 191, 36, 0.42);
      }

      /* Smart 4-Player Shopping Assignment */
      .cp-assign-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 14px;
      }
      .cp-assign-card {
        display: flex;
        flex-direction: column;
        gap: 11px;
        padding: 15px;
        border-radius: var(--radius-md);
        background: linear-gradient(180deg, rgba(28, 19, 44, 0.92), rgba(17, 11, 28, 0.96));
        border: 1px solid var(--border);
      }
      .cp-assign-head {
        display: flex;
        align-items: center;
        gap: 10px;
        padding-bottom: 9px;
        border-bottom: 1px solid var(--border-subtle);
      }
      .cp-assign-head img {
        width: 42px;
        height: 42px;
        border-radius: 9px;
        object-fit: cover;
        object-position: center top;
        border: 1px solid rgba(229, 193, 107, 0.45);
      }
      .cp-assign-sec-title {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.05em;
        color: var(--gold);
        margin-bottom: 6px;
      }

      @media (max-width: 1023px) {
        .hc-heroes-split {
          grid-template-columns: minmax(0, 1fr);
        }
        .hc-rail {
          display: none;
        }
        .hc-mobile-strip-wrap {
          display: block;
        }
        .cp-radar-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .cp-assign-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (max-width: 820px) {
        .hc-banner-inner {
          flex-direction: column;
          align-items: flex-start;
        }
        .hc-portrait-frame {
          width: 104px;
        }
        .hc-banner-kpis {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .hc-guide-grid,
        .hc-abilities-grid,
        .cp-matrix-grid {
          grid-template-columns: minmax(0, 1fr);
        }
        .hc-top-items-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .cp-slots-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (max-width: 640px) {
        .hc-banner { padding: 16px; }
        .cp-radar-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .cp-assign-grid { grid-template-columns: minmax(0, 1fr); }
        .cp-matrix-row { flex-direction: column; align-items: flex-start; }
        .cp-cov-carriers { justify-content: flex-start; }
      }
      /* ===== DATA-DRIVEN HERO CHEAT SHEET (SOUVENIRS + TALENTS/AUGMENTS + ITEMS) ===== */
      .hc-cheatsheet {
        border: 1px solid rgba(229, 193, 107, 0.44);
        background: linear-gradient(160deg, rgba(36, 20, 48, 0.94), rgba(16, 10, 28, 0.97));
        box-shadow: 0 10px 30px rgba(4, 2, 12, 0.45), inset 0 1px 0 rgba(247, 220, 148, 0.16);
      }
      .hc-cs-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 14px;
      }
      .hc-cs-tabs {
        display: inline-flex;
        flex-wrap: wrap;
        gap: 6px;
        padding: 4px;
        border-radius: 10px;
        background: rgba(10, 6, 20, 0.72);
        border: 1px solid rgba(229, 193, 107, 0.22);
      }
      .hc-cs-tab {
        padding: 6px 12px;
        border-radius: 7px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--text-dim);
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.15s ease;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .hc-cs-tab:hover {
        color: var(--text);
        background: rgba(255, 255, 255, 0.05);
      }
      .hc-cs-tab.is-active {
        color: #160e22;
        background: linear-gradient(135deg, var(--gold-bright), var(--gold));
        border-color: var(--gold-bright);
        box-shadow: 0 2px 10px rgba(229, 193, 107, 0.32);
      }
      .hc-cs-tab .hc-cs-cnt {
        font-size: 10.5px;
        opacity: 0.8;
        font-variant-numeric: tabular-nums;
      }
      .hc-cs-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
      }
      .hc-cs-col {
        background: rgba(12, 8, 22, 0.68);
        border: 1px solid rgba(229, 193, 107, 0.18);
        border-radius: var(--radius-md);
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .hc-cs-col-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-size: 13.5px;
        font-weight: 800;
        color: var(--gold-bright);
        padding-bottom: 6px;
        border-bottom: 1px solid rgba(229, 193, 107, 0.14);
      }
      .hc-cs-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .hc-cs-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 8px;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.06);
        transition: border-color 0.15s ease, background 0.15s ease;
        text-align: left;
        width: 100%;
        color: var(--text);
      }
      .hc-cs-row:hover {
        border-color: rgba(229, 193, 107, 0.36);
        background: rgba(229, 193, 107, 0.06);
      }

      /* ===== PER-HERO DIFFICULTY COGWHEEL UPGRADE GUIDE ===== */
      .hc-cog-card {
        border: 1px solid rgba(56, 189, 248, 0.36);
        background: linear-gradient(160deg, rgba(18, 24, 44, 0.94), rgba(13, 10, 26, 0.97));
        box-shadow: 0 10px 28px rgba(4, 2, 12, 0.42), inset 0 1px 0 rgba(125, 211, 252, 0.14);
      }
      .hc-cog-tip-bar {
        padding: 9px 12px;
        border-radius: 10px;
        background: rgba(56, 189, 248, 0.09);
        border: 1px solid rgba(56, 189, 248, 0.28);
        font-size: 12.5px;
        line-height: 1.55;
        color: #e0f2fe;
        margin-bottom: 12px;
      }
      .hc-cog-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
      }
      @media (max-width: 1120px) {
        .hc-cog-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 600px) {
        .hc-cog-grid { grid-template-columns: 1fr; }
      }
      .hc-cog-br {
        padding: 10px 11px;
        border-radius: 11px;
        background: rgba(10, 7, 20, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .hc-cog-br.is-core {
        border-color: rgba(250, 204, 21, 0.42);
        background: linear-gradient(145deg, rgba(250, 204, 21, 0.09), rgba(14, 10, 26, 0.88));
      }
      .hc-cog-br.is-skip {
        opacity: 0.62;
      }
      .hc-cog-br-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .hc-cog-rank {
        font-size: 10.5px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(250, 204, 21, 0.18);
        color: #fde68a;
        white-space: nowrap;
      }
      .hc-cog-rank.is-mid {
        background: rgba(56, 189, 248, 0.18);
        color: #7dd3fc;
      }
      .hc-cog-rank.is-low {
        background: rgba(148, 163, 184, 0.16);
        color: #94a3b8;
      }
      .hc-cog-bar-track {
        height: 5px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        overflow: hidden;
      }
      .hc-cog-bar-fill {
        height: 100%;
        border-radius: 999px;
        transition: width 0.2s ease;
      }
      .hc-cog-miles {
        font-size: 11px;
        color: var(--text-dim);
        line-height: 1.4;
      }
      .hc-cog-foot {
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
        border-color: rgba(229, 193, 107, 0.45);
        background: rgba(229, 193, 107, 0.08);
      }
      .hc-cs-rank {
        width: 18px;
        font-size: 11px;
        font-weight: 900;
        color: var(--text-muted);
        text-align: center;
        flex-shrink: 0;
        font-variant-numeric: tabular-nums;
      }
      .hc-cs-row.is-top1 .hc-cs-rank {
        color: var(--gold-bright);
      }
      .hc-cs-icon {
        width: 32px;
        height: 32px;
        border-radius: 6px;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.35);
        flex-shrink: 0;
        background: rgba(0, 0, 0, 0.35);
      }
      .hc-cs-icon.is-item {
        width: 38px;
        height: 28px;
      }
      .hc-cs-main {
        min-width: 0;
        flex: 1;
      }
      .hc-cs-name {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .hc-cs-sub {
        font-size: 11px;
        color: var(--text-muted);
        margin-top: 2px;
        font-variant-numeric: tabular-nums;
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .hc-cs-egems {
        margin-top: 4px;
        padding-top: 8px;
        border-top: 1px dashed rgba(229, 193, 107, 0.16);
      }
      .hc-cs-egem-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        margin-top: 5px;
      }
      .hc-cs-egem-pill {
        font-size: 11px;
        padding: 3px 8px;
        border-radius: 999px;
        background: rgba(168, 85, 247, 0.14);
        border: 1px solid rgba(192, 132, 252, 0.32);
        color: #e9d5ff;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .hc-cs-item-gems {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 4px;
      }
      .hc-cs-item-gem-chip {
        font-size: 10px;
        padding: 1.5px 6px;
        border-radius: 6px;
        background: rgba(56, 189, 248, 0.11);
        border: 1px solid rgba(56, 189, 248, 0.28);
        color: #bae6fd;
        display: inline-flex;
        align-items: center;
        gap: 3px;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .hc-cs-deep-strip {
        margin-top: 12px;
        padding: 10px 12px;
        border-radius: 10px;
        background: rgba(10, 7, 19, 0.65);
        border: 1px solid rgba(229, 193, 107, 0.16);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .hc-cs-econ-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px 14px;
        font-size: 11.5px;
        color: var(--text-dim);
      }
      .hc-cs-sk-seq {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        align-items: center;
      }
      .hc-cs-sk-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 7px;
        border-radius: 7px;
        background: rgba(245, 197, 94, 0.10);
        border: 1px solid rgba(245, 197, 94, 0.26);
        font-size: 11px;
        color: var(--text);
      }
      .hc-cs-sk-lv {
        font-weight: 800;
        color: var(--gold-bright);
        font-size: 10px;
      }
      .hc-cs-tl-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .hc-cs-tl-box {
        padding: 7px 9px;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.025);
        border: 1px solid rgba(255, 255, 255, 0.07);
      }
      @media (max-width: 780px) {
        .hc-cs-tl-grid { grid-template-columns: 1fr; }
      }
      .hc-cs-examples {
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1px solid rgba(229, 193, 107, 0.16);
      }
      .hc-cs-ex-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
        margin-top: 8px;
      }
      .hc-cs-ex-card {
        padding: 10px 12px;
        border-radius: 10px;
        background: rgba(12, 8, 22, 0.78);
        border: 1px solid rgba(229, 193, 107, 0.24);
        display: flex;
        flex-direction: column;
        gap: 7px;
        transition: border-color 0.15s ease, transform 0.15s ease;
        cursor: pointer;
      }
      .hc-cs-ex-card:hover {
        border-color: var(--gold-bright);
        transform: translateY(-1px);
      }
      .hc-cs-ex-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-size: 12px;
      }
      .hc-cs-ex-icons {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
      }
      .hc-cs-ex-icons img {
        width: 26px;
        height: 20px;
        border-radius: 4px;
        object-fit: cover;
        border: 1px solid rgba(255, 255, 255, 0.16);
      }
      .hc-cs-ex-icons img.is-relic {
        width: 22px;
        height: 22px;
        border-color: rgba(229, 193, 107, 0.55);
      }
      @media (max-width: 980px) {
        .hc-cs-grid,
        .hc-cs-ex-grid {
          grid-template-columns: 1fr;
        }
      }
      /* Inline 4-Tier Augments inside Ability & Souvenir Cards */
      .hc-inline-affixes {
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px dashed rgba(229, 193, 107, 0.22);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .hc-ia-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-size: 11px;
        font-weight: 800;
        color: var(--gold-bright);
      }
      .hc-ia-item {
        padding: 5px 7px;
        border-radius: 7px;
        background: rgba(10, 6, 20, 0.58);
        border: 1px solid rgba(255, 255, 255, 0.06);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .hc-ia-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
        font-size: 11.5px;
      }
      .hc-stat-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 1px 7px;
        border-radius: 999px;
        background: rgba(229, 193, 107, 0.11);
        border: 1px solid rgba(229, 193, 107, 0.30);
        font-size: 10.5px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      .hc-relic-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        margin-bottom: 10px;
      }
      .hc-sort-pills {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .hc-sort-btn {
        padding: 4px 10px;
        border-radius: 7px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.03);
        color: var(--text-dim);
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.14s ease;
      }
      .hc-sort-btn:hover {
        color: var(--text);
        border-color: var(--border-strong);
      }
      .hc-sort-btn.is-active {
        color: #160e22;
        background: linear-gradient(135deg, var(--gold-bright), var(--gold));
        border-color: var(--gold-bright);
      }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // State
  // --------------------------------------------------------------------------
  const heroViewState = {
    railAttr: 'all', // all | str | agi | int | universal
    railQuery: '',
    guideTier: 'all', // 'all' | 'd10' | 'd20'
    cogTier: 'starter', // 'starter' (Diff 1-5) | 'mid' (Diff 6-20) | 'high' (Diff 30-100+)
    itemDiffTab: '6-9', // '6-9' | '1-5' | 'mixed'
    shopTab: 'all',  // all | core | antique | lto | stat_gem | active_gem
    relicTab: 'exclusive', // exclusive | shared | skill_affix | relic_affix
    relicSort: 'pick', // 'pick' | 'win' | 'default'
  };

  // ==========================================================================
  // Per-Hero Difficulty-Split Cogwheel Upgrade Tree Recommendations (64 Nodes)
  // Branches: 1=商店(Shop), 2=相关资源(Resources), 3=强化(Reinforce), 4=折扣(Discount),
  //           5=运气(Luck), 6=生存(Survival), 7=进攻(Offense), 8=技能(Skill)
  // ==========================================================================
  const HERO_COG_ARCHETYPE = {
    // Physical / Attack-Speed Carries
    kez: 'phys_carry',
    ursa: 'phys_carry',
    troll_warlord: 'phys_carry',
    sniper: 'phys_carry',
    windrunner: 'phys_carry',
    muerta: 'phys_carry',
    marci: 'phys_carry',
    gyrocopter: 'phys_carry',
    arc_warden: 'phys_carry',
    mirana: 'phys_carry',
    // Spell Nukers / Cooldown Casters
    lina: 'spell_nuker',
    invoker: 'spell_nuker',
    snapfire: 'spell_nuker',
    hoodwink: 'spell_nuker',
    techies: 'spell_nuker',
    venomancer: 'spell_nuker',
    void_spirit: 'spell_nuker',
    crystal_maiden: 'spell_nuker',
    keeper_of_the_light: 'spell_nuker',
    bex: 'spell_nuker',
    // Frontline Tanks / Bruisers
    kunkka: 'tank_frontline',
    mars: 'tank_frontline',
    axe: 'tank_frontline',
    shredder: 'tank_frontline',
    spirit_breaker: 'tank_frontline',
    dawnbreaker: 'tank_frontline',
    dark_seer: 'tank_frontline',
    // Dispel / Aura / Healing Supports
    legion_commander: 'support_aura',
    oracle: 'support_aura',
    dazzle: 'support_aura',
    largo: 'support_aura',
  };

  const COG_BRANCH_META = {
    1: { zh: '商店', en: 'Shop', ru: 'Лавка', color: '#facc15', k3zh: '限时特惠槽 · 免费刷新', k7zh: '+1 商店物品格', k3en: 'LTO Slot · Free Reroll', k7en: '+1 Shop Item Slot', k3ru: 'Слот акции · Беспл. реролл', k7ru: '+1 слот предмета в лавке' },
    2: { zh: '相关资源', en: 'Resources', ru: 'Ресурсы', color: '#34d399', k3zh: '+1 起始命 · 药水效率', k7zh: '+1 起始与最大生命', k3en: '+1 Starting Life · Potion%', k7en: '+1 Max & Starting Life', k3ru: '+1 нач. жизнь · Зелья%', k7ru: '+1 макс. и нач. жизнь' },
    3: { zh: '强化', en: 'Reinforce', ru: 'Усиление', color: '#a78bfa', k3zh: '开局附魔卷轴 · 属性', k7zh: '开局卷轴品质+2', k3en: 'Start Enchant Scroll · Stats', k7en: 'Start Scroll Quality +2', k3ru: 'Старт. свиток · Статы', k7ru: 'Качество старт. свитка +2' },
    4: { zh: '折扣', en: 'Discount', ru: 'Скидки', color: '#fb923c', k3zh: '宝石降价 · 买命-15%', k7zh: '更多折扣 +50%', k3en: 'Gem Cost- · Life -15%', k7en: 'More Discounts +50%', k3ru: 'Примочки дешевле · Жизнь -15%', k7ru: 'Больше скидок +50%' },
    5: { zh: '运气', en: 'Luck', ru: 'Удача', color: '#f472b6', k3zh: '传奇强化概率提升', k7zh: '额外强化掉率', k3en: 'Legendary Augment Chance', k7en: 'Extra Augment Frequency', k3ru: 'Шанс лег. примочек', k7ru: 'Чаще доп. примочки' },
    6: { zh: '生存', en: 'Survival', ru: 'Выживание', color: '#38bdf8', k3zh: '移速 · 护甲 · 闪避4%', k7zh: '移速 +5% · 魔抗', k3en: 'MS · Armor · 4% Evasion', k7en: '+5% Move Speed · MR', k3ru: 'Скор. · Броня · 4% уклон.', k7ru: '+5% скор. бега · MR' },
    7: { zh: '进攻', en: 'Offense', ru: 'Атака', color: '#fb7185', k3zh: '攻击力 · 攻速 · 射程+80', k7zh: '8% 物理吸血 · 攻速%', k3en: 'DMG · AS · +80 Range', k7en: '8% Lifesteal · AS%', k3ru: 'Урон · Скор. атаки · +80 дальн.', k7ru: '8% вампиризм · Скор. атаки%' },
    8: { zh: '技能', en: 'Skill', ru: 'Способности', color: '#818cf8', k3zh: '施法距离 · 5% 冷却缩减', k7zh: 'AoE+50 · 8% 技能吸血', k3en: 'Cast Range · 5% CDR', k7en: '+50 AoE · 8% Spell Lifesteal', k3ru: 'Дальн. каста · 5% CDR', k7ru: '+50 AoE · 8% маг. вампиризм' },
  };

  // Official in-game hard cap: players can spend at MOST 80 cogwheel points across all 8 branches (146 total exist in tree)!
  const MAX_COG_POINTS = 80;

  // Ordered branch plans: [branchId, maxTier (-1 = skip)] strictly within the 80-point in-game hard cap!
  // Branch cumulative costs: B1..B7 -> T0=1, T1=2, T2=3, T3=6, T4=8, T5=10, T6=12, T7=18 | B8(Skill) -> T5=12, T6=14, T7=20
  const COG_PLANS = {
    phys_carry: {
      roleZh: '物理/平A大核', roleEn: 'Physical Attack Carry', roleRu: 'Физ. керри (автоатаки)',
      starter: {
        // EXACT 30 / 80 pts: B7 T7(18) + B1 T3(6) + B2 T3(6)
        order: [[7, 7], [1, 3], [2, 3], [6, -1], [4, -1], [5, -1], [8, -1], [3, -1]],
        tipZh: '难1–5 开荒（30/80点）：前期点数紧缺，先点满「进攻 T7」拿 8% 物理吸血直接站撸质变；余下 12 点给「商店 T3（限时特惠）」和「相关资源 T3（+1 起始命）」稳过木偶王。',
        tipEn: 'Diff 1–5 Starter (30/80 pts): Rush Offense T7 (18 pts) for 8% lifesteal sustain, then put 12 pts into Shop T3 (LTO deal) + Resources T3 (+1 Life) for clean Puppet King clears.',
        tipRu: 'Сложн. 1–5 Старт (30/80 очк.): сначала максите Атаку T7 (18 очк.) ради 8% вампиризма, а оставшиеся 12 очк. вложите в Лавку T3 (акции) и Ресурсы T3 (+1 жизнь) для уверенного Короля марионеток.',
      },
      mid: {
        // EXACT 58 / 80 pts: B7 T7(18) + B1 T7(18) + B4 T4(8) + B5 T3(6) + B2 T3(6) + B6 T1(2)
        order: [[7, 7], [1, 7], [4, 4], [5, 3], [2, 3], [6, 1], [8, -1], [3, -1]],
        tipZh: '难6–20 进阶（58/80点）：保留「进攻 T7」续航的同时补满「商店 T7（+1 物品格 + 2次免费刷新）」，再点出「折扣 T4（宝石降价 + 买命-15%）」与「运气 T3（传奇强化）」。',
        tipEn: 'Diff 6–20 Mid (58/80 pts): Keep Offense T7 while maxing Shop T7 (+1 slot & 2 free rerolls), plus Discount T4 (cheaper gems & lives) and Luck T3 (legendary augments).',
        tipRu: 'Сложн. 6–20 Мид (58/80 очк.): оставьте Атаку T7, замаксьте Лавку T7 (+1 слот и 2 беспл. реролла), затем доберите Скидки T4 (дешевле примочки и жизни) и Удачу T3 (лег. примочки).',
      },
      high: {
        // EXACT 80 / 80 pts HARD CAP: B5 T7(18) + B1 T7(18) + B4 T7(18) + B6 T7(18) + B8 T3(6) + B7 T1(2) = 80!
        order: [[5, 7], [1, 7], [4, 7], [6, 7], [8, 3], [7, 1], [2, -1], [3, -1]],
        tipZh: '难30–100+ 满配 80/80 点硬上限取舍：高难必须果断洗掉「进攻 T7 / 资源 / 强化」！把 80 点全砸进「运气 + 商店 + 折扣 + 生存（4×18=72点）」+「技能 T3（5% 冷却缩减 6点）」+「进攻 T1（2点）」，靠顶级宝石+满移速躲技能+经济碾压通关！',
        tipEn: 'Diff 30–100+ (80/80 Hard Cap): Drop Offense T7, Resources & Reinforce! Spend all 80 pts on max Luck + Shop + Discount + Survival (72 pts) + Skill T3 (5% CDR, 6 pts) + Offense T1 (2 pts).',
        tipRu: 'Сложн. 30–100+ (лимит 80/80 очк.): сбрасывайте Атаку T7, Ресурсы и Усиление! Все 80 очк. идут в макс. Удачу + Лавку + Скидки + Выживание (72 очк.) + Способности T3 (5% CDR, 6 очк.) + Атаку T1 (2 очк.).',
      },
    },
    spell_nuker: {
      roleZh: '法系爆发/技能核', roleEn: 'Spell Nuker / Caster', roleRu: 'Маг / Прокастер',
      starter: {
        // EXACT 32 / 80 pts: B8 T7(20) + B1 T3(6) + B2 T3(6)
        order: [[8, 7], [1, 3], [2, 3], [5, -1], [4, -1], [6, -1], [3, -1], [7, -1]],
        tipZh: '难1–5 开荒（32/80点）：优先拉满「技能 T7（20点）」拿下 5% CDR + 50 AoE + 8% 技能吸血直接变永动机，再补商店 T3（限时特惠）和资源 T3（+1 起始命）。',
        tipEn: 'Diff 1–5 Starter (32/80 pts): Max Skill T7 (20 pts) first for 5% CDR, +50 AoE & 8% spell lifesteal, then take Shop T3 + Resources T3 (+1 Life).',
        tipRu: 'Сложн. 1–5 Старт (32/80 очк.): сначала максите Способности T7 (20 очк.) ради 5% CDR, +50 AoE и 8% маг. вампиризма, затем берите Лавку T3 и Ресурсы T3 (+1 жизнь).',
      },
      mid: {
        // EXACT 60 / 80 pts: B8 T7(20) + B5 T7(18) + B1 T4(8) + B4 T4(8) + B2 T3(6)
        order: [[8, 7], [5, 7], [1, 4], [4, 4], [2, 3], [6, -1], [3, -1], [7, -1]],
        tipZh: '难6–20 进阶（60/80点）：法核最吃宝石数量与品质，直接「技能 T7 + 运气 T7」双满，配「商店 T4（免费刷新）+ 折扣 T4（宝石降价）+ 资源 T3（+1 命）」。',
        tipEn: 'Diff 6–20 Mid (60/80 pts): Casters live on augment quality — dual-max Skill T7 + Luck T7, backed by Shop T4 (free reroll), Discount T4 (cheaper gems) & Resources T3 (+1 Life).',
        tipRu: 'Сложн. 6–20 Мид (60/80 очк.): магам критично качество примочек — максите Способности T7 + Удачу T7, плюс Лавка T4 (беспл. реролл), Скидки T4 и Ресурсы T3 (+1 жизнь).',
      },
      high: {
        // EXACT 80 / 80 pts HARD CAP: B8 T7(20) + B5 T7(18) + B1 T7(18) + B4 T7(18) + B6 T3(6) = 80!
        order: [[8, 7], [5, 7], [1, 7], [4, 7], [6, 3], [2, -1], [3, -1], [7, -1]],
        tipZh: '难30–100+ 满配 80/80 点硬上限取舍：精准卡满 80 点 ——「技能 T7（20点）+ 运气 T7（18点）+ 商店 T7（18点）+ 折扣 T7（18点）」四大核全满，尾数 6 点给「生存 T3（护甲/魔抗/移速/4%闪避）」，战略放弃资源/强化/进攻！',
        tipEn: 'Diff 30–100+ (80/80 Hard Cap): Exact 80-pt split — max Skill (20) + Luck (18) + Shop (18) + Discount (18), putting the final 6 pts into Survival T3 (armor/MR/MS/4% evasion).',
        tipRu: 'Сложн. 30–100+ (лимит 80/80 очк.): ровно 80 очков — максите Способности (20) + Удачу (18) + Лавку (18) + Скидки (18), а последние 6 очк. отдайте в Выживание T3 (броня/MR/скорость/4% уклонения).',
      },
    },
    tank_frontline: {
      roleZh: '前排主坦/控制', roleEn: 'Frontline Tank / Bruiser', roleRu: 'Танк / Фронтлайн',
      starter: {
        // EXACT 30 / 80 pts: B6 T3(6) + B2 T3(6) + B8 T3(6) + B1 T3(6) + B4 T3(6)
        order: [[6, 3], [2, 3], [8, 3], [1, 3], [4, 3], [5, -1], [3, -1], [7, -1]],
        tipZh: '难1–5 开荒（30/80点）：前排前期不必硬砸 18 点冲单个 T7，把 30 点均匀点出 5 个黄金 T3 节点（生存闪避 + 起始+1命 + 5%冷却 + 限时特惠 + 买命打折），性价比拉满！',
        tipEn: 'Diff 1–5 Starter (30/80 pts): Instead of rushing one 18-pt T7, grab five high-value T3 milestones (Survival, +1 Life, 5% CDR, LTO slot & Discount) for maximum early tankiness.',
        tipRu: 'Сложн. 1–5 Старт (30/80 очк.): вместо одного дорогого T7 (18 очк.) возьмите 5 выгодных узлов T3 (Выживание, +1 жизнь, 5% CDR, слот акции и Скидки) для максимальной живучести.',
      },
      mid: {
        // EXACT 58 / 80 pts: B6 T7(18) + B8 T5(12) + B1 T6(12) + B4 T4(8) + B5 T3(6) + B2 T1(2)
        order: [[6, 7], [8, 5], [1, 6], [4, 4], [5, 3], [2, 1], [3, -1], [7, -1]],
        tipZh: '难6–20 进阶（58/80点）：优先拉满「生存 T7（移速+5%方便聚怪拉扯）」+「技能 T5（5% CDR + 50 AoE 覆盖船油/盾/吼）」+「商店 T6（2次免费刷新）」，其余补折扣与运气。',
        tipEn: 'Diff 6–20 Mid (58/80 pts): Max Survival T7 (% MS for pulling/kiting) + Skill T5 (5% CDR + 50 AoE) + Shop T6 (2 free rerolls), plus Discount T4 & Luck T3.',
        tipRu: 'Сложн. 6–20 Мид (58/80 очк.): максите Выживание T7 (% скор. бега для кайта) + Способности T5 (5% CDR + 50 AoE) + Лавка T6 (2 беспл. реролла), затем Скидки T4 и Удача T3.',
      },
      high: {
        // EXACT 80 / 80 pts HARD CAP: B6 T7(18) + B5 T7(18) + B1 T7(18) + B8 T5(12) + B4 T6(12) + B2 T1(2) = 80!
        order: [[6, 7], [5, 7], [1, 7], [8, 5], [4, 6], [2, 1], [3, -1], [7, -1]],
        tipZh: '难30–100+ 满配 80/80 点硬上限取舍：「生存 + 运气 + 商店（3×18=54点）」全满，技能点到「T5（12点拿 5% CDR + 50 AoE，省下 8 点法术吸血）」，折扣点到「T6（12点拿满 3 档宝石降价）」，尾数 2 点补血蓝！',
        tipEn: 'Diff 30–100+ (80/80 Hard Cap): Max Survival + Luck + Shop (54 pts), take Skill to T5 (12 pts for CDR + 50 AoE, skipping spell lifesteal), Discount to T6 (12 pts for all 3 gem-cost tiers) + 2 pts Resources.',
        tipRu: 'Сложн. 30–100+ (лимит 80/80 очк.): максите Выживание + Удачу + Лавку (54 очк.), Способности до T5 (12 очк. за CDR + 50 AoE, без маг. вампиризма), Скидки до T6 (12 очк.) + 2 очк. в Ресурсы.',
      },
    },
    support_aura: {
      roleZh: '驱散/光环/保命辅', roleEn: 'Dispel / Aura / Save Support', roleRu: 'Саппорт (сейв / развеивание / ауры)',
      starter: {
        // EXACT 30 / 80 pts: B8 T3(6) + B1 T4(8) + B4 T3(6) + B2 T3(6) + B6 T2(3) + B3 T0(1)
        order: [[8, 3], [1, 4], [4, 3], [2, 3], [6, 2], [3, 0], [5, -1], [7, -1]],
        tipZh: '难1–5 开荒（30/80点）：优先「技能 T3（施法距离 + 5% CDR）」保队友不断档，配「商店 T4（免费刷新）+ 折扣 T3（买命/宝石降价）+ 资源 T3（+1 起始命）」。',
        tipEn: 'Diff 1–5 Starter (30/80 pts): Rush Skill T3 (cast range + 5% CDR) for reliable saves/dispels, plus Shop T4 (free reroll), Discount T3 & Resources T3 (+1 Life).',
        tipRu: 'Сложн. 1–5 Старт (30/80 очк.): сначала Способности T3 (дальность каста + 5% CDR) для надёжного сейва и развеивания, затем Лавка T4 (беспл. реролл), Скидки T3 и Ресурсы T3 (+1 жизнь).',
      },
      mid: {
        // EXACT 58 / 80 pts: B4 T7(18) + B8 T5(12) + B1 T6(12) + B6 T4(8) + B5 T3(6) + B2 T1(2)
        order: [[4, 7], [8, 5], [1, 6], [6, 4], [5, 3], [2, 1], [3, -1], [7, -1]],
        tipZh: '难6–20 进阶（58/80点）：辅助最缺钱做圣洁吊坠/刷新球，优先拉满「折扣 T7（更多折扣+50%）」+「技能 T5（CDR+AoE）」+「商店 T6（双免费刷新）」，再补生存移速与运气。',
        tipEn: 'Diff 6–20 Mid (58/80 pts): Supports starve for gold for Locket/Refresher — max Discount T7 (+50% more deals) + Skill T5 (CDR+AoE) + Shop T6, plus Survival T4 & Luck T3.',
        tipRu: 'Сложн. 6–20 Мид (58/80 очк.): саппортам не хватает золота на Locket/Refresher — максите Скидки T7 (+50% акций) + Способности T5 (CDR+AoE) + Лавка T6, плюс Выживание T4 и Удача T3.',
      },
      high: {
        // EXACT 80 / 80 pts HARD CAP: B5 T7(18) + B4 T7(18) + B1 T7(18) + B6 T7(18) + B8 T3(6) + B2 T1(2) = 80!
        order: [[5, 7], [4, 7], [1, 7], [6, 7], [8, 3], [2, 1], [3, -1], [7, -1]],
        tipZh: '难30–100+ 满配 80/80 点硬上限取舍：辅助零阵亡铁三角 ——「运气 + 折扣 + 商店 + 生存（4×18=72点）」全满保移速与经济，余下 6 点拿「技能 T3（施法距离+5% CDR）」+ 2 点血蓝（朗戈/戴泽若偏范围治疗，可将生存换到 T3、技能补到 T5 拿 +50 AoE）！',
        tipEn: 'Diff 30–100+ (80/80 Hard Cap): Max Luck + Discount + Shop + Survival (72 pts) for economy & zero-death MS, plus Skill T3 (6 pts CDR) + 2 pts Resources (Largo/Dazzle can swap Survival T3 ↔ Skill T5 for +50 AoE).',
        tipRu: 'Сложн. 30–100+ (лимит 80/80 очк.): максите Удачу + Скидки + Лавку + Выживание (72 очк.) ради экономики и скорости без смертей, плюс Способности T3 (6 очк. CDR) + 2 очк. Ресурсы (Largo/Dazzle могут поменять Выживание T3 ↔ Способности T5 ради +50 AoE).',
      },
    },
  };

  const HERO_COG_SPECIAL_NOTE = {
    kez: {
      zh: '凯专属提示：隼影护符双大招循环极度依赖「技能 T3 (5% 冷却)」与「运气 T7 (额外/传奇强化)」刷三技能与大招词缀，冲高难必满！',
      en: 'Kez Tip: Shadowhawk dual-ult loops love Skill T3 (5% CDR) + Luck T7 (extra/legendary augments) for Kazurai Katana & ult gems!',
      ru: 'Совет для Kez: связка Shadowhawk с двойным ультом обожает Способности T3 (5% CDR) + Удачу T7 (доп./лег. примочки) ради примочек Kazurai Katana и ульты!',
    },
    legion_commander: {
      zh: '军团专属提示：强攻驱散与战鼓光环吃「技能 T3/T5 (施法距离+CDR+AoE)」和「折扣 T7」买刷新球，冲难80–100 必满生存移速防暴毙。',
      en: 'LC Tip: Press the Attack & aura scaling rely on Skill (cast range/CDR/AoE) + Discount T7 for Refresher; max Survival MS at Diff 80+.',
      ru: 'Совет для LC: Press the Attack и ауры зависят от Способностей (дальность/CDR/AoE) + Скидки T7 под Refresher; на сложн. 80+ обязательно максите скорость в Выживании.',
    },
    kunkka: {
      zh: '昆卡专属提示：船油 50% 延迟减伤 + 洪流控制高度吃「技能 T7 (CDR+AoE)」与「生存 T7 (移速拉怪)」，物理分支在高难可最后补。',
      en: 'Kunkka Tip: Ghostship rum mitigation & Torrent CC scale massively with Skill T7 (CDR/AoE) + Survival T7; Offense can wait.',
      ru: 'Совет для Kunkka: ром корабля (50% снижения урона) и контроль Torrent сильно скейлятся от Способностей T7 (CDR/AoE) + Выживания T7; Атаку можно отложить.',
    },
    snapfire: {
      zh: '老奶奶专属提示：蜥蜴绝吻/霹雳铁手极吃「技能 T7 (AoE+技能吸血)」与「运气 T7」叠加多重强化，难10+ 起务必拉满运气。',
      en: 'Snapfire Tip: Mortimer Kisses & Lil\' Shredder scale insanely with Skill T7 (AoE/spell lifesteal) + Luck T7 extra augments.',
      ru: 'Совет для Snapfire: Mortimer Kisses и Lil\' Shredder безумно скейлятся от Способностей T7 (AoE/маг. вампиризм) + Удачи T7 на доп. примочки.',
    },
    ursa: {
      zh: '拍拍熊专属提示：前期开荒「进攻 T7 (8% 物理吸血)」配合激怒直接无伤打怪；难30+ 起转重「生存移速 + 运气 + 商店/折扣」刷满愤怒词缀。',
      en: 'Ursa Tip: Offense T7 (8% lifesteal) + Enrage crushes early diffs; at Diff 30+, prioritize Survival MS, Luck & Shop/Discount for Fury gems.',
      ru: 'Совет для Ursa: Атака T7 (8% вампиризм) + Enrage легко тащит ранние сложности; с 30+ переходите в скорость Выживания, Удачу и Лавку/Скидки.',
    },
    windrunner: {
      zh: '风行专属提示：集中火力射程与走A极吃「进攻 T3 (+80 射程) + 生存 T7 (移速%) + 运气 T7」，风筝木偶王容错拉满。',
      en: 'WR Tip: Focus Fire kiting shines with Offense T3 (+80 range) + Survival T7 (% MS) + Luck T7 for high-diff Cogliacci.',
      ru: 'Совет для WR: кайт под Focus Fire отлично работает с Атакой T3 (+80 дальность) + Выживанием T7 (% скорости) + Удачей T7 против Cogliacci.',
    },
    hoodwink: {
      zh: '松鼠专属提示：橡果弹射/一箭穿心同时吃「技能 T7 (施法距离/CDR/技能吸血)」和「进攻 T3 (+80 射程)」，高难务必优先满运气与商店。',
      en: 'Hoodwink Tip: Acorn Shot & Sharpshooter benefit from both Skill T7 (CDR/cast range) and Offense T3 (+80 range); max Luck & Shop early.',
      ru: 'Совет для Hoodwink: Acorn Shot и Sharpshooter выигрывают от Способностей T7 (CDR/дальность) и Атаки T3 (+80 дальность); раньше максите Удачу и Лавку.',
    },
    dazzle: {
      zh: '戴泽专属提示：薄葬 + 暗影波无缝奶全靠「技能 T7 (CDR+AoE+施法距离)」与「折扣 T7」速出圣洁吊坠/刷新球。',
      en: 'Dazzle Tip: Shallow Grave & Shadow Wave loops hinge on Skill T7 (CDR/AoE/cast range) + Discount T7 for Holy Locket & Refresher.',
      ru: 'Совет для Dazzle: бесперебойные Shallow Grave и Shadow Wave держатся на Способностях T7 (CDR/AoE/дальность) + Скидках T7 под Holy Locket и Refresher.',
    },
    oracle: {
      zh: '神谕专属提示：虚妄之诺保核与气运之末驱散极度吃「技能 T7 (施法距离+5% CDR)」与「生存 T7 (移速站位)」。',
      en: 'Oracle Tip: False Promise saves & Fortune\'s End dispels depend on Skill T7 (cast range + 5% CDR) and Survival T7 positioning.',
      ru: 'Совет для Oracle: сейвы False Promise и развеивание Fortune\'s End зависят от Способностей T7 (дальность + 5% CDR) и позиционки через Выживание T7.',
    },
    largo: {
      zh: '朗戈专属提示：乐章范围光环与治疗共振吃满「技能 T7 (AoE+50 & CDR)」与「运气 T7」叠满乐章强化宝石。',
      en: 'Largo Tip: Song auras & healing scale hugely with Skill T7 (+50 AoE & CDR) and Luck T7 to stack Song augments.',
      ru: 'Совет для Largo: ауры песен и лечение мощно растут от Способностей T7 (+50 AoE и CDR) и Удачи T7 для стака примочек песен.',
    },
    mars: {
      zh: '玛尔斯专属提示：护身甲盾格挡 + 竞技场控场优先「生存 T7 (移速/闪避)」与「技能 T7 (AoE/CDR)」，站桩稳如泰山。',
      en: 'Mars Tip: Bulwark & Arena control shine with Survival T7 (MS/evasion) + Skill T7 (AoE/CDR) for rock-solid frontline uptime.',
      ru: 'Совет для Mars: щит Bulwark и контроль Arena раскрываются с Выживанием T7 (скорость/уклонение) + Способностями T7 (AoE/CDR).',
    },
  };

  function buildHeroCogPlan(slug, tierKey) {
    const graph = DC.data && DC.data.blessings_graph;
    const archKey = HERO_COG_ARCHETYPE[slug] || 'phys_carry';
    const arch = COG_PLANS[archKey] || COG_PLANS.phys_carry;
    const tier = arch[tierKey] || arch.starter;
    const nodes = (graph && graph.nodes) || [];

    const selectedIds = [];
    let totalPts = 0;
    const branches = tier.order.map(([bid, maxT], rankIdx) => {
      const brNodes = nodes.filter((n) => n.branch_id === bid).sort((a, b) => a.tier - b.tier);
      const picked = maxT >= 0 ? brNodes.filter((n) => n.tier <= maxT) : [];
      const brPts = picked.reduce((s, n) => s + Number(n.cost || 1), 0);
      const brMaxPts = brNodes.reduce((s, n) => s + Number(n.cost || 1), 0) || (bid === 8 ? 20 : 18);
      picked.forEach((n) => selectedIds.push(n.id));
      totalPts += brPts;
      return {
        bid,
        rank: rankIdx + 1,
        maxTier: maxT,
        pickedCount: picked.length,
        totalCount: brNodes.length || 8,
        pts: brPts,
        maxPts: brMaxPts,
        meta: COG_BRANCH_META[bid] || { zh: `分支${bid}`, en: `Branch ${bid}`, color: '#e5c16b' },
      };
    });

    const cogCost = totalPts * (19 + totalPts);
    return {
      archKey,
      arch,
      tierKey,
      tier,
      branches,
      selectedIds,
      totalPts,
      cogCost,
      special: HERO_COG_SPECIAL_NOTE[slug] || null,
    };
  }

  function renderHeroCogGuide(hero) {
    const graph = DC.data && DC.data.blessings_graph;
    if (!graph || !Array.isArray(graph.nodes) || !graph.nodes.length) return '';
    const langCode = String((DC.state && DC.state.lang) || 'zh').toLowerCase();
    const isZh = langCode.startsWith('zh');
    const isRu = langCode.startsWith('ru');
    const L = (zh, en, ru) => (isZh ? zh : (isRu && ru ? ru : en));
    const tierKey = heroViewState.cogTier || 'starter';
    const plan = buildHeroCogPlan(hero.slug, tierKey);
    const heroName = isZh ? (hero.cn || hero.en) : (hero.en || hero.cn);

    return `
      <section class="velvet-card card-pad hc-cog-card" id="hc-cog-guide" data-no-i18n>
        <div class="hc-cs-head">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <h2 class="display-title" style="font-size:17.5px;color:#7dd3fc;margin:0">⚙️ ${DC.esc(heroName)} · ${L('推荐齿轮升级加点（分难度）', 'Recommended Cogwheel Tree (By Difficulty)', 'Рекомендуемое древо шестерёнок (по сложности)')}</h2>
              <span class="tag-pill" style="border-color:rgba(125,211,252,0.42);color:#bae6fd;font-size:11px">${DC.esc(L(plan.arch.roleZh, plan.arch.roleEn, plan.arch.roleRu))}</span>
            </div>
            <p class="text-dim" style="margin:4px 0 0;font-size:12px">
              ${L(
                '严格遵守游戏内 <strong>最多 80 点上限</strong>（全树共 146 点无法全满），按不同难度给出真实取舍方案，点击下方按钮可一键载入「齿轮树模拟器」。',
                'Strictly capped at the real in-game <strong>80-point limit</strong> (out of 146 total nodes — you cannot max all 8 branches). Real difficulty trade-offs with 1-click load into the Cog Tree.',
                'Строго в рамках реального <strong>лимита 80 очков</strong> (из 146 в древе — все 8 веток не замаксить). Реальные приоритеты по сложности с загрузкой в симулятор в 1 клик.'
              )}
            </p>
          </div>
          <div class="hc-cs-tabs" id="hc-cog-tabs">
            <button type="button" class="hc-cs-tab${tierKey === 'starter' ? ' is-active' : ''}" data-cogtier="starter">
              🌱 ${L('难1–5 开荒', 'Diff 1–5 Starter', 'Сложн. 1–5 Старт')}
            </button>
            <button type="button" class="hc-cs-tab${tierKey === 'mid' ? ' is-active' : ''}" data-cogtier="mid">
              🔥 ${L('难6–20 进阶', 'Diff 6–20 Mid', 'Сложн. 6–20 Мид')}
            </button>
            <button type="button" class="hc-cs-tab${tierKey === 'high' ? ' is-active' : ''}" data-cogtier="high">
              👑 ${L('难30–100+ 冲层', 'Diff 30–100+ Push', 'Сложн. 30–100+ Пуш')}
            </button>
          </div>
        </div>

        <div class="hc-cog-tip-bar">
          <div><strong style="color:#fde68a">💡 ${L('本档位核心思路：', 'Core Strategy:', 'Главная стратегия:')}</strong> ${DC.esc(L(plan.tier.tipZh, plan.tier.tipEn, plan.tier.tipRu))}</div>
          ${plan.special ? `<div style="margin-top:4px;color:#a7f3d0">✨ ${DC.esc(L(plan.special.zh, plan.special.en, plan.special.ru))}</div>` : ''}
        </div>

        <div class="hc-cog-grid">
          ${plan.branches.map((br) => {
            const pct = br.maxPts ? Math.round((br.pts / br.maxPts) * 100) : 0;
            const isFull = br.maxTier >= 7;
            const isSkip = br.maxTier < 0;
            const isCore = !isSkip && br.rank <= 4;
            const rankCls = isSkip ? ' is-low' : (br.rank <= 3 ? '' : (br.rank <= 5 ? ' is-mid' : ' is-low'));
            const statusText = isSkip
              ? L('放弃 0点', 'Skip 0pt', 'Пропуск 0')
              : isFull
                ? L(`①②③④⑤⑥⑦⑧`[br.rank - 1] + ' 满T7', `#${br.rank} Max`, `#${br.rank} Макс`)
                : L(`①②③④⑤⑥⑦⑧`[br.rank - 1] + ` 到T${br.maxTier}`, `#${br.rank} T${br.maxTier}`, `#${br.rank} T${br.maxTier}`);
            const milestoneTxt = isSkip
              ? L('80点上限战略舍弃，把点数留给核心分支', 'Cut under 80-pt cap — save points for core trees', 'Сброшено под лимит 80 очк. ради ключевых веток')
              : isFull
                ? `${DC.esc(L(br.meta.k3zh, br.meta.k3en, br.meta.k3ru))} · <strong style="color:#fef08a">${DC.esc(L(br.meta.k7zh, br.meta.k7en, br.meta.k7ru))}</strong>`
                : br.maxTier >= 3
                  ? `<strong style="color:#e2e8f0">${DC.esc(L(br.meta.k3zh, br.meta.k3en, br.meta.k3ru))}</strong>`
                  : L(`点前 ${br.pickedCount} 个过渡基础节点`, `Take first ${br.pickedCount} base nodes`, `Первые ${br.pickedCount} базовых узлов`);
            return `
              <div class="hc-cog-br${isCore ? ' is-core' : ''}${isSkip ? ' is-skip' : ''}">
                <div class="hc-cog-br-top">
                  <strong style="font-size:13px;color:${br.meta.color}">${DC.esc(L(br.meta.zh, br.meta.en, br.meta.ru))}</strong>
                  <span class="hc-cog-rank${rankCls}">${DC.esc(statusText)}</span>
                </div>
                <div class="hc-cog-bar-track">
                  <div class="hc-cog-bar-fill" style="width:${pct}%;background:${br.meta.color}"></div>
                </div>
                <div class="flex-between" style="font-size:11px;color:var(--text-muted)">
                  <span class="tabular">${br.pickedCount}/${br.totalCount} ${L('节点', 'nodes', 'узлов')}</span>
                  <span class="tabular" style="color:${isSkip ? 'var(--text-muted)' : '#fde68a'};font-weight:700">${br.pts} ${L('点', 'pts', 'очк.')}</span>
                </div>
                <div class="hc-cog-miles">${milestoneTxt}</div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="hc-cog-foot">
          <div class="flex-row" style="gap:10px;flex-wrap:wrap;font-size:12px">
            <span class="tag-pill text-gold tabular">⚙️ ${L(`共 ${plan.totalPts} / ${MAX_COG_POINTS} 点上限`, `${plan.totalPts} / ${MAX_COG_POINTS} pt cap`, `${plan.totalPts} / ${MAX_COG_POINTS} очк. лимита`)}</span>
            <span class="tag-pill text-cyan tabular">🪙 ${L(`预估总耗 ${DC.fmtNum(plan.cogCost)} 齿轮`, `Est. ${DC.fmtNum(plan.cogCost)} Cogs`, `Около ${DC.fmtNum(plan.cogCost)} шестер.`)}</span>
            <span class="text-muted">${L('（官方公式：第 n 点消耗 20 + 2(n-1) 齿轮）', '(Official cost: 20 + 2(n-1) cogs per point)', '(Офиц. формула: 20 + 2(n-1) шестерёнок за очко)')}</span>
          </div>
          <button type="button" class="btn-gold btn-sm" id="hc-apply-cog-build">⚙️ ${L('一键套用到 64 节点齿轮树 →', 'Load into 64-Node Cog Tree →', 'Загрузить в древо шестерёнок →')}</button>
        </div>
      </section>
    `;
  }

  function getActiveHeroGuideTier(slug) {
    const hData = DC.heroGuides && DC.heroGuides.heroes ? DC.heroGuides.heroes[slug] : null;
    if (!hData || !hData.tiers) return null;
    const t = heroViewState.guideTier || 'all';
    return hData.tiers[t] || hData.tiers.all || null;
  }

  function lookupRelicStat(slug, relicId) {
    const td = getActiveHeroGuideTier(slug);
    if (!td) return null;
    const baseWr = Number(td.wr || 0);
    const shortId = String(relicId || '').replace(/^item_dark_carnival_relic_/, '');
    if (td.rmap && td.rmap[shortId]) {
      const [p, w, n] = td.rmap[shortId];
      return { p: Number(p), w: Number(w), n: Number(n), baseWr };
    }
    const hit = (td.relics || []).find((r) => r.id === shortId);
    return hit ? { p: Number(hit.p), w: Number(hit.w), n: Number(hit.n), baseWr } : null;
  }

  function lookupGemStat(slug, affixId) {
    const td = getActiveHeroGuideTier(slug);
    if (!td) return null;
    const baseWr = Number(td.wr || 0);
    const shortId = String(affixId || '').replace(/^item_dark_carnival_affix_/, '');
    if (td.gmap && td.gmap[shortId]) {
      const [p, w, n, s] = td.gmap[shortId];
      return { p: Number(p), w: Number(w), n: Number(n), s: Number(s || 0), baseWr };
    }
    const hit = (td.gems || []).find((g) => g.id === shortId);
    return hit ? { p: Number(hit.p), w: Number(hit.w), n: Number(hit.n), s: Number(hit.s || 0), baseWr } : null;
  }

  function renderWrDeltaHtml(itemWr, baseWr, n) {
    const w = Number(itemWr);
    const b = Number(baseWr);
    if (!Number.isFinite(w)) return '';
    if (!Number.isFinite(b) || b <= 0) {
      return `<span style="color:${diffWrColor(w)};font-weight:700">${w.toFixed(1)}% 胜</span>`;
    }
    const rawDelta = Math.round((w - b) * 10) / 10;
    const delta = Math.abs(rawDelta) < 0.05 ? 0 : rawDelta;
    const signStr = `${delta >= 0 ? '+' : ''}${delta.toFixed(1)}%`;
    let col = 'var(--text-dim)';
    if (delta >= 2.0) col = '#34d399';
    else if (delta >= 0.5) col = '#6ee7b7';
    else if (delta <= -2.0) col = '#fb7185';
    else if (delta <= -0.5) col = '#fbbf24';
    const isNonZh = Boolean(DC.state && DC.state.lang && DC.state.lang !== 'zh');
    const tip = isNonZh
      ? `Raw .dem WR: ${w.toFixed(1)}% (Hero tier baseline: ${b.toFixed(1)}%, Δ ${signStr}${n ? ` · ${n} runs` : ''})`
      : `原始录像胜率 ${w.toFixed(1)}%（该档位英雄均值 ${b.toFixed(1)}%，增益 ${signStr}${n ? ` · ${n} 局` : ''}）`;
    const suffix = isNonZh ? 'vs avg' : '较均值';
    return `<span style="color:${col};font-weight:700" title="${DC.esc(tip)}">${signStr} ${suffix}</span>`;
  }

  function renderStatPillHtml(st, isGem) {
    if (!st || !st.n) return '';
    return `<span class="hc-stat-badge"><strong class="${isGem ? 'text-cyan' : 'text-gold-bright'}">${st.p}% 选</strong>${renderWrDeltaHtml(st.w, st.baseWr, st.n)}<span class="text-muted">· ${st.n} 局</span></span>`;
  }

  function renderInlineAffixesBox(affixes, heroSlug, headingText) {
    if (!affixes || !affixes.length) return '';
    const sorted = affixes.slice().sort((a, b) => {
      const sa = lookupGemStat(heroSlug, a.id);
      const sb = lookupGemStat(heroSlug, b.id);
      return (sb ? sb.p : -1) - (sa ? sa.p : -1);
    });
    return `
      <div class="hc-inline-affixes">
        <div class="hc-ia-head">
          <span>💎 ${DC.esc(headingText)} (${sorted.length})</span>
          <span class="text-muted" style="font-size:10px;font-weight:600">普通 / 罕见 / 稀有 / 传说</span>
        </div>
        ${sorted.map((af) => {
          const rows = Array.isArray(af.rows) ? af.rows : [];
          const st = lookupGemStat(heroSlug, af.id);
          const rawTitle = DC.cleanName(af.cn || af.title || af.en || af.id);
          const shortTitle = rawTitle.includes('·') ? rawTitle.split('·').slice(1).join('·').trim() : rawTitle;
          return `
            <div class="hc-ia-item" ${DC.tipAttrs('entry', af.id)}>
              <div class="hc-ia-top">
                <strong style="color:var(--text)">${DC.esc(shortTitle)}</strong>
                ${renderStatPillHtml(st, true)}
              </div>
              ${rows.map((row) => {
                const tiers = Array.isArray(row.tiers) && row.tiers.length ? row.tiers : [row.raw || '—'];
                return `
                  <div class="hc-tier-row">
                    <span class="text-dim" style="font-size:11px">${DC.esc(DC.localizeStatKey(row.label || row.key))}</span>
                    <div class="hc-tier-pills">
                      ${tiers.slice(0, 4).map((val, idx) => {
                        const rMeta = RARITY_TIERS[idx] || RARITY_TIERS[3];
                        return `<span class="hc-tier-pill ${rMeta.cls}" title="${rMeta.label}">${DC.esc(DC.fmtCleanVal(val))}</span>`;
                      }).join('')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  const UNIVERSAL_GEM_FALLBACK_CN = {
    item_stat_bonus: '物品基础属性强化',
    item_all_stats: '物品全属性强化',
    item_active_bonus: '物品主动强化',
    item_extra_charge: '物品额外充能 (+1)',
    item_cooldown_reduction: '物品冷却缩减',
    support_all: '全体队友辅助增幅',
    support_adjacent: '相邻格子辅助增幅',
    eldritch_max_health: '邪异·最大生命值',
    eldritch_max_mana: '邪异·最大魔法值',
    eldritch_spell_amplification: '邪异·技能增强',
    eldritch_attack_speed: '邪异·攻击速度',
    eldritch_attack_damage: '邪异·攻击力',
    eldritch_all_stats: '邪异·全属性',
    eldritch_strength: '邪异·力量',
    eldritch_agility: '邪异·敏捷',
    eldritch_intellect: '邪异·智力',
    eldritch_armor: '邪异·护甲',
    eldritch_magic_resistance: '邪异·魔法抗性',
    eldritch_move_speed: '邪异·移动速度',
    eldritch_movement_speed: '邪异·移动速度',
    eldritch_lifesteal: '邪异·物理吸血',
    eldritch_spell_lifesteal: '邪异·技能吸血',
    eldritch_cooldown_reduction: '邪异·冷却缩减',
    eldritch_cast_range: '邪异·施法距离',
    event_npc_tiny_grow: '奇遇·长大',
    event_npc_tiny_shrink: '奇遇·缩小',
    event_npc_tonko_cooldown_reduction: '奇遇·憨包冷却缩减',
    event_npc_tonko_aoe_bonus: '奇遇·憨包范围加成',
    event_npc_glass_cannon: '奇遇·玻璃大炮',
    event_npc_life_broker_shop_discount: '奇遇·诅咒特价',
    event_npc_zappy_spell_amp: '奇遇·闪闪技能增强',
    event_npc_zappy_magic_resistance: '奇遇·闪闪魔抗',
    event_npc_splashy_plunge: '奇遇·深潜 (属性互换)',
    event_npc_splashy_splash: '奇遇·浅溅 (属性互换)',
  };

  function resolveGuideGem(gid) {
    const fullId = gid.startsWith('item_') ? gid : `item_dark_carnival_affix_${gid}`;
    const ent = DC.entryById[fullId] || null;
    if (ent) {
      const baseTitle = DC.cleanName(ent.cn || ent.title || ent.name || ent.en || ent.id || '');
      let extraStat = '';
      if (!baseTitle.includes('·') && Array.isArray(ent.rows) && ent.rows.length) {
        const rawLbl = ent.rows[0].label || ent.rows[0].key || '';
        const locLbl = typeof DC.localizeStatKey === 'function' ? DC.localizeStatKey(rawLbl) : rawLbl;
        if (locLbl && !baseTitle.toLowerCase().includes(String(locLbl).toLowerCase())) {
          extraStat = ` · ${locLbl}`;
        }
      }
      return {
        ent,
        titleHtml: extraStat ? `${DC.esc(baseTitle)}<span class="text-dim" style="font-weight:600">${DC.esc(extraStat)}</span>` : DC.nameHtml(ent),
        icon: ent.icon || '',
        tip: DC.tipAttrs('entry', ent.id),
      };
    }
    const clean = UNIVERSAL_GEM_FALLBACK_CN[gid] || gid.replace(/^eldritch_/, '邪异·').replace(/^event_npc_/, '奇遇·').replace(/_/g, ' ');
    return { ent: null, titleHtml: DC.esc(clean), icon: '', tip: '' };
  }

  function renderHeroCheatSheet(hero) {
    const guidesRoot = DC.heroGuides;
    const hData = guidesRoot && guidesRoot.heroes ? guidesRoot.heroes[hero.slug] : null;
    const loading = !guidesRoot && DC.heroGuidesStatus === 'loading';
    const totalAnalyzed = guidesRoot ? Number(guidesRoot.analyzed_matches || 0) : 0;

    if (loading) {
      return `
        <section class="velvet-card card-pad hc-cheatsheet" id="hc-cheatsheet">
          <div class="hc-cs-head">
            <div>
              <h2 class="display-title" style="font-size:18px;color:var(--gold-bright)">🎯 一键抄作业 · 推荐纪念品 / 天赋强化 / 毕业出装</h2>
              <p class="text-dim" style="margin:3px 0 0;font-size:12px">正在同步全服官方 .dem 录像实证推荐构筑…</p>
            </div>
          </div>
          <div class="hc-cs-grid">
            <div class="skeleton-pulse" style="height:220px;border-radius:10px"></div>
            <div class="skeleton-pulse" style="height:220px;border-radius:10px"></div>
            <div class="skeleton-pulse" style="height:220px;border-radius:10px"></div>
          </div>
        </section>
      `;
    }

    if (!hData || !hData.tiers) {
      if (DC.heroGuidesStatus === 'error') {
        return `
          <section class="velvet-card card-pad hc-cheatsheet" id="hc-cheatsheet">
            <div class="hc-cs-head" style="margin-bottom:0">
              <div>
                <h2 class="display-title" style="font-size:18px;color:var(--gold-bright)">🎯 一键抄作业 · 推荐纪念品 / 天赋强化 / 毕业出装</h2>
                <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">⚠️ 纪念品选率/胜率数据加载超时（可能是网络波动），点击右侧按钮重新拉取：</p>
              </div>
              <button type="button" class="btn-gold btn-sm" id="hc-retry-guides">🔄 重新加载纪念品胜率</button>
            </div>
          </section>
        `;
      }
      return '';
    }

    const tiers = hData.tiers;
    let activeTier = heroViewState.guideTier || 'all';
    if (!tiers[activeTier]) activeTier = 'all';
    const td = tiers[activeTier] || tiers.all;
    const relics = Array.isArray(td.relics) ? td.relics : [];
    const gems = Array.isArray(td.gems) ? td.gems : [];
    const egems = Array.isArray(td.egems) ? td.egems : [];
    const items = Array.isArray(td.items) ? td.items : [];
    const examples = Array.isArray(hData.examples) ? hData.examples : [];

    const fmtDur = (sec) => {
      const s = Math.max(0, Number(sec || 0));
      return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    };
    const fmtDmg = (d) => {
      const n = Number(d || 0);
      if (n >= 1000000) return `${(n / 10000).toFixed(0)}万 伤害`;
      if (n >= 10000) return `${(n / 10000).toFixed(1)}万 伤害`;
      return `${n}`;
    };

    const tierEmpty = Number(td.n || 0) < 3 && !relics.length && !gems.length;

    return `
      <section class="velvet-card card-pad hc-cheatsheet" id="hc-cheatsheet">
        <div class="hc-cs-head">
          <div>
            <h2 class="display-title" style="font-size:18px;color:var(--gold-bright)">🎯 一键抄作业 · 推荐纪念品 / 天赋强化 / 毕业出装</h2>
            <p class="text-dim" style="margin:4px 0 0;font-size:12px">
              <strong class="text-gold-bright">${DC.fmtNum(totalAnalyzed)}</strong> 场录像实证（当前档位 <strong class="text-gold-bright">${DC.fmtNum(td.n || 0)}</strong> 局 · 采样基准 <strong style="color:${diffWrColor(td.wr)}">${Number(td.wr || 0).toFixed(1)}%</strong>）· <code>±较均值</code> = 相对该英雄均值的真实胜率增益（悬停看原始胜率）
            </p>
          </div>
          <div class="hc-cs-tabs" id="hc-cs-tabs">
            <button type="button" class="hc-cs-tab${activeTier === 'all' ? ' is-active' : ''}" data-gtier="all">
              🌱 新手稳过推荐 <span class="hc-cs-cnt">(${DC.fmtNum(tiers.all ? tiers.all.n : 0)})</span>
            </button>
            <button type="button" class="hc-cs-tab${activeTier === 'd10' ? ' is-active' : ''}" data-gtier="d10">
              🔥 难10+ 高难推荐 <span class="hc-cs-cnt">(${DC.fmtNum(tiers.d10 ? tiers.d10.n : 0)})</span>
            </button>
            <button type="button" class="hc-cs-tab${activeTier === 'd20' ? ' is-active' : ''}" data-gtier="d20">
              👑 难20+ 冲层推荐 <span class="hc-cs-cnt">(${DC.fmtNum(tiers.d20 ? tiers.d20.n : 0)})</span>
            </button>
          </div>
        </div>

        ${tierEmpty ? `
          <div class="empty-state" style="padding:20px 14px">
            该英雄在当前高难档位样本较少（${td.n || 0} 局），建议先切换「新手稳过推荐」或「难10+ 高难推荐」抄作业。
          </div>
        ` : `
          <div class="hc-cs-grid">
            <!-- Col 1: Top 6 Recommended Souvenirs / Relics -->
            <div class="hc-cs-col">
              <div class="hc-cs-col-title">
                <span>🏺 必拿纪念品推荐</span>
                <button type="button" class="text-cyan" data-scroll-relics style="background:none;border:none;padding:0;font-size:11px;font-weight:700;cursor:pointer">全部选率/胜率 ↓</button>
              </div>
              <div class="hc-cs-list">
                ${relics.length ? relics.map((r, idx) => {
                  const fullId = r.id.startsWith('item_') ? r.id : `item_dark_carnival_relic_${r.id}`;
                  const ent = DC.entryById[fullId] || null;
                  const nameHtml = ent ? DC.nameHtml(ent) : DC.esc(r.id.replace(/_/g, ' '));
                  const icon = ent && ent.icon ? ent.icon : '';
                  const tip = ent ? DC.tipAttrs('entry', ent.id) : '';
                  return `
                    <div class="hc-cs-row${idx === 0 ? ' is-top1' : ''}" ${tip}>
                      <span class="hc-cs-rank">#${idx + 1}</span>
                      ${icon ? `<img class="hc-cs-icon" src="${DC.esc(icon)}" alt="" loading="lazy">` : ''}
                      <div class="hc-cs-main">
                        <div class="hc-cs-name">
                          <span style="min-width:0;overflow:hidden;text-overflow:ellipsis">${nameHtml}</span>
                          ${ent && ent.exclusive ? '<span class="gem-badge-active" style="padding:0 5px;font-size:9.5px;flex-shrink:0">专属</span>' : ''}
                        </div>
                        <div class="hc-cs-sub">
                          <strong class="text-gold-bright">${r.p}% 选</strong>
                          ${renderWrDeltaHtml(r.w, td.wr, r.n)}
                          <span>· ${r.n} 局</span>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('') : '<div class="text-muted" style="font-size:12px;padding:8px 0">暂无足够样本</div>'}
              </div>
            </div>

            <!-- Col 2: Top 6 Recommended Skill Augments / Talents + Universal Gems -->
            <div class="hc-cs-col">
              <div class="hc-cs-col-title">
                <span>✨ 天赋 / 技能强化推荐</span>
                <span class="text-muted" style="font-size:11px;font-weight:600">优先刷词缀</span>
              </div>
              <div class="hc-cs-list">
                ${gems.length ? gems.map((g, idx) => {
                  const info = resolveGuideGem(g.id);
                  return `
                    <div class="hc-cs-row${idx === 0 ? ' is-top1' : ''}" ${info.tip}>
                      <span class="hc-cs-rank">#${idx + 1}</span>
                      ${info.icon ? `<img class="hc-cs-icon" src="${DC.esc(info.icon)}" alt="" loading="lazy">` : ''}
                      <div class="hc-cs-main">
                        <div class="hc-cs-name">${info.titleHtml}</div>
                        <div class="hc-cs-sub">
                          <strong class="text-cyan">${g.p}% 选</strong>
                          ${renderWrDeltaHtml(g.w, td.wr, g.n)}
                          ${g.s ? `<span>· 均带 ${g.s} 颗</span>` : ''}
                        </div>
                      </div>
                    </div>
                  `;
                }).join('') : '<div class="text-muted" style="font-size:12px;padding:8px 0">暂无足够样本</div>'}
              </div>
              ${egems.length ? `
                <div class="hc-cs-egems">
                  <div style="font-size:11px;font-weight:700;color:#d8b4fe">🔮 推荐邪异 / 通用宝石</div>
                  <div class="hc-cs-egem-pills">
                    ${egems.slice(0, 4).map((eg) => {
                      const info = resolveGuideGem(eg.id);
                      return `<span class="hc-cs-egem-pill" ${info.tip}>${info.titleHtml} <strong>${eg.p}%</strong></span>`;
                    }).join('')}
                  </div>
                </div>
              ` : ''}
            </div>

            <!-- Col 3: Top 6 Recommended Core Items -->
            <div class="hc-cs-col">
              <div class="hc-cs-col-title">
                <span>⚔️ 毕业出装推荐</span>
                <span class="text-muted" style="font-size:11px;font-weight:600">点击看合成树</span>
              </div>
              <div class="hc-cs-list">
                ${items.length ? items.map((it, idx) => {
                  const fullId = it.id.startsWith('item_') ? it.id : `item_${it.id}`;
                  const itemObj = DC.itemById[fullId] || null;
                  const entObj = !itemObj ? (DC.entryById[fullId] || null) : null;
                  const icon = (itemObj && itemObj.icon) || (entObj && entObj.icon) || '';
                  const nameHtml = itemObj ? DC.nameHtml(itemObj) : (entObj ? DC.nameHtml(entObj) : DC.esc(it.id.replace(/_/g, ' ')));
                  const tip = itemObj ? DC.tipAttrs(itemObj.kind === 'antique' ? 'antique' : 'item', itemObj.id) : (entObj ? DC.tipAttrs('entry', entObj.id) : '');
                  const sockGems = Array.isArray(it.gems) ? it.gems : [];
                  return `
                    <button type="button" class="hc-cs-row${idx === 0 ? ' is-top1' : ''}" ${itemObj ? `data-open-recipe="${DC.esc(itemObj.id)}"` : ''} ${tip} style="cursor:${itemObj ? 'pointer' : 'default'}">
                      <span class="hc-cs-rank">#${idx + 1}</span>
                      ${icon ? `<img class="hc-cs-icon is-item" src="${DC.esc(icon)}" alt="" loading="lazy">` : ''}
                      <div class="hc-cs-main">
                        <div class="hc-cs-name">
                          <span style="min-width:0;overflow:hidden;text-overflow:ellipsis">${nameHtml}</span>
                          ${itemObj && itemObj.kind === 'antique' ? '<span class="tag-pill text-gold" style="padding:0 5px;font-size:9.5px;flex-shrink:0">古董</span>' : ''}
                        </div>
                        <div class="hc-cs-sub">
                          <strong class="text-gold-bright">${it.p}% 选</strong>
                          ${renderWrDeltaHtml(it.w, td.wr, it.n)}
                          <span>· ${it.n} 局</span>
                        </div>
                        ${sockGems.length ? `
                          <div class="hc-cs-item-gems">
                            ${sockGems.slice(0, 2).map((sg) => {
                              const gInfo = resolveGuideGem(sg.id);
                              return `<span class="hc-cs-item-gem-chip" ${gInfo.tip}>💎 ${gInfo.titleHtml} <strong>${sg.p}%</strong></span>`;
                            }).join('')}
                          </div>
                        ` : ''}
                      </div>
                    </button>
                  `;
                }).join('') : '<div class="text-muted" style="font-size:12px;padding:8px 0">暂无足够样本</div>'}
              </div>
            </div>
          </div>

          ${(td.econ || td.skills || td.timeline) ? `
            <div class="hc-cs-deep-strip">
              ${td.econ ? `
                <div class="hc-cs-econ-row">
                  <strong style="color:var(--gold-bright)">💰 录像局均经济节奏：</strong>
                  <span>❤️ 买活 <strong style="color:var(--text)">${Number(td.econ.l || 0).toFixed(1)}</strong> 次</span>
                  <span>🎲 商店刷新 <strong style="color:var(--text)">${Number(td.econ.rr || 0).toFixed(1)}</strong> 次</span>
                  <span>📖 经验书 <strong style="color:var(--text)">${Number(td.econ.t || 0).toFixed(1)}</strong> 本</span>
                  <span class="text-muted" style="font-size:11px">· 每个毕业装备下方「💎」为该装备最常镶嵌宝石</span>
                </div>
              ` : ''}
              ${td.skills && Array.isArray(td.skills.lv) && td.skills.lv.some(Boolean) ? `
                <div>
                  <div style="font-size:11.5px;font-weight:800;color:var(--gold-bright);margin-bottom:5px">📘 推荐前 10 级加点顺序 <span class="text-muted" style="font-weight:600">(${td.skills.n} 局实测)</span></div>
                  <div class="hc-cs-sk-seq">
                    ${td.skills.lv.map((sv, i) => {
                      if (!sv || !sv.a) return '';
                      const rawA = String(sv.a);
                      const baseA = rawA.replace(/_dc$/, '');
                      const abList = (hero && Array.isArray(hero.abilities)) ? hero.abilities : [];
                      const abObj =
                        abList.find((x) => x.id === `${hero.slug}_${rawA}` || x.id === rawA || x.id === `${hero.slug}_${baseA}` || x.id === `${hero.slug}_${baseA}_dc` || x.id === baseA) ||
                        DC.abilityById[`${hero.slug}_${rawA}`] ||
                        DC.abilityById[rawA] ||
                        DC.abilityById[`${hero.slug}_${baseA}`] ||
                        null;
                      const EXTRA_SKILL_NAMES = {
                        radiant_bind_dc: { cn: '炎阳之缚', en: 'Solar Bind' },
                        radiant_bind: { cn: '炎阳之缚', en: 'Solar Bind' },
                        focusfire_cancel_dc: { cn: '集中火力', en: 'Focus Fire' },
                        focusfire_cancel: { cn: '集中火力', en: 'Focus Fire' },
                      };
                      const extra = EXTRA_SKILL_NAMES[rawA] || EXTRA_SKILL_NAMES[baseA] || null;
                      const isNonZh = Boolean(DC.state && DC.state.lang && DC.state.lang !== 'zh');
                      const skillLabel = abObj
                        ? DC.esc(abObj.cn || abObj.en || baseA.replace(/_/g, ' '))
                        : (extra ? DC.esc(isNonZh ? extra.en : extra.cn) : DC.esc(baseA.replace(/_/g, ' ')));
                      const skIcon = abObj && abObj.icon ? `<img src="${DC.esc(abObj.icon)}" alt="" style="width:15px;height:15px;border-radius:3px;object-fit:cover" loading="lazy">` : '';
                      return `<span class="hc-cs-sk-pill"><span class="hc-cs-sk-lv">Lv${i + 1}</span>${skIcon}<span>${skillLabel}</span><span class="text-muted" style="font-size:10px">${sv.p}%</span></span>`;
                    }).join('')}
                  </div>
                </div>
              ` : ''}
              ${td.timeline && ((td.timeline.a1 && td.timeline.a1.length) || (td.timeline.a2 && td.timeline.a2.length) || (td.timeline.a3 && td.timeline.a3.length)) ? `
                <div>
                  <div style="font-size:11.5px;font-weight:800;color:#7dd3fc;margin-bottom:5px">🛤️ 分阶段过渡出装路线 <span class="text-muted" style="font-weight:600">(${td.timeline.n} 局实测)</span></div>
                  <div class="hc-cs-tl-grid">
                    ${[
                      { k: 'a1', lbl: '第一幕 · 第 1–5 关起步' },
                      { k: 'a2', lbl: '第二幕 · 第 6–10 关发力' },
                      { k: 'a3', lbl: '第三幕 · 第 11–15 关成型' },
                    ].map((st) => {
                      const arr = Array.isArray(td.timeline[st.k]) ? td.timeline[st.k] : [];
                      return `
                        <div class="hc-cs-tl-box">
                          <div style="font-size:11px;font-weight:700;color:var(--text-dim);margin-bottom:4px">${st.lbl}</div>
                          <div style="display:flex;flex-wrap:wrap;gap:5px">
                            ${arr.length ? arr.map((ti) => {
                              const fid = ti.id.startsWith('item_') ? ti.id : `item_${ti.id}`;
                              const io = DC.itemById[fid] || null;
                              const nm = io ? DC.nameHtml(io) : DC.esc(ti.id.replace(/_/g, ' '));
                              const ic = io && io.icon ? `<img src="${DC.esc(io.icon)}" style="width:18px;height:14px;border-radius:3px;object-fit:cover" loading="lazy">` : '';
                              return `<span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08)">${ic}${nm} <strong class="text-gold-bright">${ti.p}%</strong></span>`;
                            }).join('') : '<span class="text-muted" style="font-size:11px">数据积累中</span>'}
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          ` : ''}
        `}

        ${examples.length ? `
          <div class="hc-cs-examples">
            <div class="flex-between" style="flex-wrap:wrap;gap:6px">
              <div style="font-size:13px;font-weight:800;color:var(--gold-bright)">🎬 最新高难实证范例（点击直接看整局出装、宝石与录像号）</div>
              <a href="#/leaderboard" class="text-cyan" style="font-size:11.5px;font-weight:700">更多高难战报 →</a>
            </div>
            <div class="hc-cs-ex-grid">
              ${examples.map((ex) => `
                <div class="hc-cs-ex-card" data-cs-open-run="${DC.esc(ex.mid)}">
                  <div class="hc-cs-ex-top">
                    <span class="tag-pill text-gold" style="font-size:11px;padding:1px 7px;font-weight:800">🏆 难 ${ex.diff} ✓</span>
                    <span class="text-dim tabular" style="font-size:11px">${fmtDur(ex.dur)}${ex.dmg ? ` · ${fmtDmg(ex.dmg)}` : ''}</span>
                  </div>
                  <div style="font-size:12px;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                    <span data-no-i18n>${DC.esc(ex.nm || `#${ex.mid}`)}</span>
                    <span class="text-muted tabular" style="font-size:11px;margin-left:4px">#${DC.esc(ex.mid)}</span>
                  </div>
                  <div class="hc-cs-ex-icons">
                    ${(ex.r || []).slice(0, 3).map((rid) => {
                      const ent = DC.entryById[rid.startsWith('item_') ? rid : `item_dark_carnival_relic_${rid}`];
                      return ent && ent.icon ? `<img class="is-relic" src="${DC.esc(ent.icon)}" alt="" title="${DC.esc(ent.title || rid)}" loading="lazy">` : '';
                    }).join('')}
                    ${(ex.i || []).slice(0, 5).map((iid) => {
                      const it = DC.itemById[iid.startsWith('item_') ? iid : `item_${iid}`];
                      return it && it.icon ? `<img src="${DC.esc(it.icon)}" alt="" title="${DC.esc(it.cn || iid)}" loading="lazy">` : '';
                    }).join('')}
                  </div>
                  <div class="text-cyan" style="font-size:11.5px;font-weight:700">🔬 抄这套完整构筑 →</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </section>
    `;
  }

  const compState = {
    squad: ['lina', 'sniper', 'troll_warlord', 'legion_commander'],
    editingSlot: -1, // 0..3 when picker is open, -1 when closed
    pickerAttr: 'all',
    pickerQuery: '',
  };

  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------
  function normPct(val) {
    if (val === null || val === undefined || val === '' || !Number.isFinite(Number(val))) return null;
    return Number(val);
  }

  function wrColor(wr) {
    if (wr === null || wr === undefined) return 'var(--text-dim)';
    const g = DC.meta && DC.meta.global_stats ? normPct(DC.meta.global_stats.clear_rate) : 32;
    const pivot = g && g > 48 ? 54 : 32;
    if (wr >= pivot + 2.2) return 'var(--emerald)';
    if (wr >= pivot - 1.8) return 'var(--gold-bright)';
    return 'var(--crimson-bright)';
  }

  function getHeroTopItems(slug) {
    const hm = DC.getHeroMeta(slug);
    if (hm && Array.isArray(hm.top_items) && hm.top_items.length) return hm.top_items;
    const hid = DC.SLUG_TO_HERO_ID[slug];
    if (hid && DC.meta && DC.meta.item_meta && DC.meta.item_meta[String(hid)]) {
      return DC.meta.item_meta[String(hid)].top_items || [];
    }
    return [];
  }

  function findBucketHero(bucketKey, slug) {
    const bd = DC.meta && DC.meta.by_difficulty;
    const b = bd && bd.buckets && bd.buckets[bucketKey];
    if (!b || !Array.isArray(b.heroes)) return null;
    return b.heroes.find((h) => h.slug === slug) || null;
  }

  function diffWrColor(wr) {
    if (wr === null || wr === undefined || Number.isNaN(Number(wr))) return 'var(--text-dim)';
    const n = Number(wr);
    if (n >= 75) return 'var(--emerald)';
    if (n >= 55) return 'var(--gold-bright)';
    return 'var(--crimson-bright)';
  }

  function getHeroDiffStats(slug) {
    const defs = [
      { key: '1-3', label: '难1–难3', cls: '' },
      { key: '4-5', label: '难4–难5', cls: '' },
      { key: '6-9', label: '难6–难9', cls: 'is-high' },
      { key: '10+', label: '难10+', cls: 'is-extreme' },
    ];
    const bd = DC.meta && DC.meta.by_difficulty;
    const buckets = (bd && bd.buckets) || {};
    return defs.map((d) => {
      const b = buckets[d.key];
      const h = b && Array.isArray(b.heroes) ? b.heroes.find((x) => x.slug === slug) : null;
      const games = h ? Number(h.games ?? h.picks ?? 0) : 0;
      const wins = h ? Number(h.wins ?? 0) : 0;
      const losses = h ? Number(h.losses ?? Math.max(0, games - wins)) : 0;
      const winRate = h && h.win_rate_pct !== undefined && h.win_rate_pct !== null
        ? Number(h.win_rate_pct)
        : (games > 0 ? Number(((wins / games) * 100).toFixed(1)) : null);
      return {
        ...d,
        totalMatches: b ? Number(b.total_matches ?? b.run_count ?? 0) : 0,
        games,
        wins,
        losses,
        picks: games,
        pickRate: h && h.pick_rate_pct !== undefined ? Number(h.pick_rate_pct) : null,
        winRate,
        avgClear: h ? Number(h.avg_clear_sec || 0) : 0,
      };
    });
  }

  function getHeroItemsByDiffTab(slug, tab) {
    if (tab === '6-9') {
      const h69 = findBucketHero('6-9', slug);
      const items = (h69 && Array.isArray(h69.top_items) ? h69.top_items : [])
        .filter((ti) => DC.itemById[ti.key])
        .slice(0, 8);
      return {
        items,
        isReplay: true,
        picks: h69 ? Number(h69.games ?? h69.picks ?? 0) : 0,
        scopeLabel: '难6–难9 录像实证胜负出装',
      };
    }
    if (tab === '1-5') {
      const h13 = findBucketHero('1-3', slug);
      const h45 = findBucketHero('4-5', slug);
      const totalPicks = (h13 ? Number(h13.games ?? h13.picks ?? 0) : 0) + (h45 ? Number(h45.games ?? h45.picks ?? 0) : 0);
      const merged = {};
      [h13, h45].forEach((src) => {
        if (!src || !Array.isArray(src.top_items)) return;
        src.top_items.forEach((ti) => {
          if (!ti || !ti.key) return;
          if (!merged[ti.key]) merged[ti.key] = { picks: 0, wins: 0 };
          merged[ti.key].picks += Number(ti.picks || 0);
          merged[ti.key].wins += Number(ti.wins || 0);
        });
      });
      const items = Object.keys(merged)
        .filter((k) => DC.itemById[k])
        .map((k) => ({
          key: k,
          picks: merged[k].picks,
          wins: merged[k].wins,
          win_rate_pct: merged[k].picks > 0 ? Number(((merged[k].wins / merged[k].picks) * 100).toFixed(1)) : null,
          pickrate: totalPicks > 0 ? Number(((merged[k].picks / totalPicks) * 100).toFixed(1)) : 0,
        }))
        .sort((a, b) => b.picks - a.picks)
        .slice(0, 8);
      return {
        items,
        isReplay: true,
        picks: totalPicks,
        scopeLabel: '难1–难5 录像实证胜负出装',
      };
    }
    return {
      items: getHeroTopItems(slug).filter((ti) => DC.itemById[ti.key]).slice(0, 8),
      isReplay: false,
      picks: 0,
      scopeLabel: '全难度混合（难1–难50+ 含胜负）出装',
    };
  }

  function getHeroTierBadge(slug) {
    const heroes = (DC.data && DC.data.heroes) || [];
    if (DC.meta && Array.isArray(DC.meta.hero_meta) && DC.meta.hero_meta.length) {
      const rows = heroes.map((h) => {
        const m = DC.getHeroMeta(h.slug);
        return {
          slug: h.slug,
          wr: m ? normPct(m.winrate) || 0 : 0,
          prLog: Math.log10((m ? normPct(m.pickrate) || 0.5 : 0.5) + 1),
        };
      });
      const minWr = Math.min(...rows.map((r) => r.wr));
      const maxWr = Math.max(...rows.map((r) => r.wr));
      const minPr = Math.min(...rows.map((r) => r.prLog));
      const maxPr = Math.max(...rows.map((r) => r.prLog));
      rows.forEach((r) => {
        const w = maxWr > minWr ? (r.wr - minWr) / (maxWr - minWr) : 0.5;
        const p = maxPr > minPr ? (r.prLog - minPr) / (maxPr - minPr) : 0.5;
        r.score = w * 0.72 + p * 0.28;
      });
      rows.sort((a, b) => b.score - a.score);
      const idx = rows.findIndex((r) => r.slug === slug);
      if (idx >= 0) {
        if (idx < 4) return { tier: 'S+', cls: 'tier-badge-sp' };
        if (idx < 10) return { tier: 'S', cls: 'tier-badge-s' };
        if (idx < 18) return { tier: 'A', cls: 'tier-badge-a' };
        if (idx < 25) return { tier: 'B', cls: 'tier-badge-b' };
        return { tier: 'C', cls: 'tier-badge-c' };
      }
    }
    const h = DC.heroBySlug[slug];
    const hint = (h && h.guide && h.guide.tier_hint) || 'T1';
    if (hint === 'T0') return { tier: 'S+', cls: 'tier-badge-sp' };
    if (hint === 'T0.5') return { tier: 'S', cls: 'tier-badge-s' };
    if (hint === 'T1') return { tier: 'A', cls: 'tier-badge-a' };
    return { tier: 'B', cls: 'tier-badge-b' };
  }

  function cleanAbilityDesc(str) {
    if (!str) return '';
    return String(str).replace(/%[a-zA-Z0-9_]+%/g, '').replace(/\s{2,}/g, ' ').trim();
  }

  function getHeroShopPool(slug) {
    const allShop = (DC.data && DC.data.shop_matrix && DC.data.shop_matrix.items) || [];
    const out = [];
    const seen = new Set();

    allShop.forEach((it) => {
      const isDirect = Array.isArray(it.direct_heroes) && it.direct_heroes.includes(slug);
      const viaList = it.via_heroes && it.via_heroes[slug];
      const isVia = Array.isArray(viaList) && viaList.length > 0;
      const ltoList = it.lto_upgrade_heroes && it.lto_upgrade_heroes[slug];
      const isLtoUp = Array.isArray(ltoList) && ltoList.length > 0;
      const full = DC.itemById[it.id] || it;
      const isLtoGlobal = Boolean(it.lto_global || full.lto_global);

      if (isDirect || isVia || isLtoUp || isLtoGlobal) {
        seen.add(it.id);
        out.push({
          item: full,
          isDirect,
          isVia,
          viaParents: isVia ? viaList : [],
          isLtoUp,
          isLtoGlobal,
        });
      }
    });

    // Also include hero.shop_items if any wasn't already covered
    const h = DC.heroBySlug[slug];
    ((h && h.shop_items) || []).forEach((si) => {
      if (!seen.has(si.id) && DC.itemById[si.id]) {
        seen.add(si.id);
        out.push({
          item: DC.itemById[si.id],
          isDirect: true,
          isVia: false,
          viaParents: [],
          isLtoUp: false,
          isLtoGlobal: Boolean(DC.itemById[si.id].lto_global),
        });
      }
    });

    // Sort: personal direct items -> personal via/LTO upgrades -> universal 8-折 LTO discount pool, high cost first
    out.sort((a, b) => {
      const tierOf = (x) => (x.isDirect ? 0 : (x.isVia || x.isLtoUp) ? 1 : 2);
      const aPri = tierOf(a) * 100000 - (a.item.cost || 0);
      const bPri = tierOf(b) * 100000 - (b.item.cost || 0);
      return aPri - bPri;
    });
    return out;
  }

  function heroItemAccess(itemId, slug) {
    const it = DC.itemById[itemId];
    if (!it) return null;
    if (Array.isArray(it.direct_heroes) && it.direct_heroes.includes(slug)) {
      return { mode: 'direct', label: '直出' };
    }
    if (it.via_heroes && Array.isArray(it.via_heroes[slug]) && it.via_heroes[slug].length) {
      return { mode: 'via', label: '合成带出', parents: it.via_heroes[slug] };
    }
    if (it.lto_upgrade_heroes && Array.isArray(it.lto_upgrade_heroes[slug]) && it.lto_upgrade_heroes[slug].length) {
      return { mode: 'lto', label: 'LTO升级' };
    }
    return null;
  }

  function classifySquadRoles(slug) {
    const h = DC.heroBySlug[slug];
    const rolesText = ((h && h.guide && h.guide.roles) || []).join(' ');
    return {
      phys: /物理|单体|攻速|破甲|吸血|站撸|双姿态|分身|机关枪|爆头/.test(rolesText) ||
        ['sniper', 'troll_warlord', 'ursa', 'marci', 'kez', 'arc_warden', 'legion_commander', 'windrunner', 'gyrocopter', 'muerta'].includes(slug),
      magic: /法核|法系|炮台|清场|AOE|弹射|召唤|蛇棒|范围|毒伤|纯粹/.test(rolesText) ||
        ['lina', 'invoker', 'snapfire', 'techies', 'venomancer', 'shredder', 'hoodwink', 'keeper_of_the_light', 'kunkka', 'crystal_maiden', 'muerta', 'void_spirit', 'dark_seer'].includes(slug),
      tank: /坦|肉盾|嘲讽|减伤|护卫|盾|冲锋|副坦|高甲/.test(rolesText) ||
        ['mars', 'axe', 'shredder', 'kunkka', 'dawnbreaker', 'legion_commander', 'spirit_breaker', 'ursa', 'bex'].includes(slug),
      save: /辅|奶|保命|免死|驱散|救人|光环|减CD|回蓝|薄葬|歌辅/.test(rolesText) ||
        ['oracle', 'dazzle', 'largo', 'crystal_maiden', 'keeper_of_the_light', 'dark_seer', 'dawnbreaker', 'marci', 'mirana'].includes(slug),
    };
  }

  function addHeroToCompAndGo(slug) {
    if (!DC.heroBySlug[slug]) return;
    const sq = compState.squad.slice();
    if (!sq.includes(slug)) {
      sq[sq.length - 1] = slug;
    }
    compState.squad = sq;
    DC.state.compSquad = sq.slice();
    DC.toast(`已将「${DC.heroBySlug[slug].cn}」加入 4 人配阵`, 'success');
    DC.navigate(`#/comp?heroes=${sq.join(',')}`);
  }

  // Expose public loadComp helper for views_home_meta.js & cross-view links
  function registerCompBridge() {
    if (!window.DC) return;
    window.DC.loadComp = function (slugs) {
      const clean = (Array.isArray(slugs) ? slugs : []).filter((s) => DC.heroBySlug[s]).slice(0, 4);
      if (!clean.length) return;
      while (clean.length < 4) {
        const fallback = (DC.data.heroes || []).find((h) => !clean.includes(h.slug));
        if (!fallback) break;
        clean.push(fallback.slug);
      }
      compState.squad = clean;
      compState.editingSlot = -1;
      DC.state.compSquad = clean.slice();
      DC.navigate(`#/comp?heroes=${clean.join(',')}`);
    };
  }

  // --------------------------------------------------------------------------
  // VIEW 3: Above-the-Fold Hero Hall (#/heroes & #/hero/<slug>)
  // --------------------------------------------------------------------------
  function renderHeroes(container, params = {}) {
    injectStyles();
    const allHeroes = (DC.data && DC.data.heroes ? DC.data.heroes : [])
      .map((h) => DC.heroBySlug[h.slug])
      .filter(Boolean);
    if (!allHeroes.length) return;

    const reqSlug = params.slug || DC.state.selectedHero || allHeroes[0].slug;
    const hero = DC.heroBySlug[reqSlug] || allHeroes[0];
    if (DC.state.selectedHero !== hero.slug) {
      DC.state.selectedHero = hero.slug;
      DC.saveState();
    }

    const attr = DC.ATTR_META[hero.primary_attr] || DC.ATTR_META.all;
    const st = hero.stats || {};
    const guide = hero.guide || null;
    const meta = DC.getHeroMeta(hero.slug);
    const wr = meta ? normPct(meta.winrate) : null;
    const pr = meta ? normPct(meta.pickrate) : null;
    const avgDur = meta ? Number(meta.avg_win_duration || 0) : 0;
    const picks = meta ? Number(meta.picks || 0) : 0;
    const tierInfo = getHeroTierBadge(hero.slug);
    const diffStats = getHeroDiffStats(hero.slug);
    const hasByDiff = Boolean(DC.meta && DC.meta.by_difficulty && DC.meta.by_difficulty.buckets);
    const activeItemTab = hasByDiff ? heroViewState.itemDiffTab : 'mixed';
    const itemBundle = getHeroItemsByDiffTab(hero.slug, activeItemTab);
    const topItems = itemBundle.items;
    const bgImg = HERO_LOADING_BG[hero.slug] || 'art/brand/curtain_bg.webp';

    // Filtered Rail Heroes
    const rql = heroViewState.railQuery.trim().toLowerCase();
    const railHeroes = allHeroes.filter((h) => {
      if (heroViewState.railAttr === 'universal') {
        if ((h.primary_attr || 'all') !== 'all') return false;
      } else if (heroViewState.railAttr !== 'all') {
        if (h.primary_attr !== heroViewState.railAttr) return false;
      }
      if (rql) {
        const hay = `${h.cn} ${h.en} ${h.slug} ${(h.aliases || []).join(' ')}`.toLowerCase();
        if (!hay.includes(rql)) return false;
      }
      return true;
    });

    // Hero Shop Pool & Tab Counts
    const pool = getHeroShopPool(hero.slug);
    const poolCounts = {
      all: pool.length,
      core: pool.filter((p) => (p.isDirect || p.isVia) && p.item.kind === 'item' && (p.item.cost || 0) >= 2400).length,
      antique: pool.filter((p) => p.item.kind === 'antique').length,
      lto: pool.filter((p) => p.isLtoUp || p.isLtoGlobal).length,
      stat_gem: pool.filter((p) => p.item.gem_rules && p.item.gem_rules.scales_stat).length,
      active_gem: pool.filter((p) => p.item.gem_rules && p.item.gem_rules.scales_active).length,
    };
    const filteredPool = pool.filter((p) => {
      if (heroViewState.shopTab === 'core') return (p.isDirect || p.isVia) && p.item.kind === 'item' && (p.item.cost || 0) >= 2400;
      if (heroViewState.shopTab === 'antique') return p.item.kind === 'antique';
      if (heroViewState.shopTab === 'lto') return p.isLtoUp || p.isLtoGlobal;
      if (heroViewState.shopTab === 'stat_gem') return Boolean(p.item.gem_rules && p.item.gem_rules.scales_stat);
      if (heroViewState.shopTab === 'active_gem') return Boolean(p.item.gem_rules && p.item.gem_rules.scales_active);
      return true;
    });

    // Relics & Augments
    const allRelics = DC.entriesByCategory.relic || [];
    const exclRelics = allRelics.filter((r) => r.exclusive && (r.hero === hero.slug || (Array.isArray(r.heroes) && r.heroes.includes(hero.slug))));
    const sharedRelics = allRelics.filter((r) => !r.exclusive && Array.isArray(r.heroes) && r.heroes.includes(hero.slug));
    const skillAffixes = (DC.entriesByCategory.hero || []).filter((e) => e.hero === hero.slug || (Array.isArray(e.heroes) && e.heroes.includes(hero.slug)));
    const souvenirAffixes = (DC.entriesByCategory.souvenir || []).filter((e) => e.hero === hero.slug || (Array.isArray(e.heroes) && e.heroes.includes(hero.slug)));

    const computedHp = (st.base_health || 200) + Math.round((st.base_str || 20) * 22);
    const computedArmor = ((st.base_armor || 0) + (st.base_agi || 20) * 0.167).toFixed(1);

    container.innerHTML = `
      <!-- Mobile/Tablet Compact Horizontal Hero Strip (< 1024px) -->
      <div class="hc-mobile-strip-wrap">
        <div class="hc-mobile-strip" id="hc-mobile-strip">
          ${allHeroes.map((h) => `
            <button type="button" class="hc-mob-chip${h.slug === hero.slug ? ' is-active' : ''}" data-pick-hero="${DC.esc(h.slug)}">
              <img src="${DC.esc(h.vert_icon || h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy">
              <span>${DC.esc(h.cn)}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="hc-heroes-split">
        <!-- Left Sticky Compact 31-Hero Rail (>= 1024px) -->
        <aside class="hc-rail" aria-label="全 31 英雄快速切换">
          <div class="flex-between">
            <span class="text-gold" style="font-size:12px;font-weight:700">⚔️ 全 31 英雄</span>
            <span class="text-muted" style="font-size:11px">${railHeroes.length} / 31</span>
          </div>
          <input type="search" id="hc-rail-search" class="dc-input" style="height:31px;font-size:12px"
            placeholder="搜英雄 / 简称…" value="${DC.esc(heroViewState.railQuery)}">
          <div class="hc-rail-attrs" id="hc-rail-attrs">
            <button type="button" class="hc-rail-attr-btn${heroViewState.railAttr === 'all' ? ' is-active' : ''}" data-rattr="all">全部</button>
            <button type="button" class="hc-rail-attr-btn${heroViewState.railAttr === 'str' ? ' is-active' : ''}" data-rattr="str" style="color:${heroViewState.railAttr === 'str' ? '' : 'var(--attr-str)'}">力</button>
            <button type="button" class="hc-rail-attr-btn${heroViewState.railAttr === 'agi' ? ' is-active' : ''}" data-rattr="agi" style="color:${heroViewState.railAttr === 'agi' ? '' : 'var(--attr-agi)'}">敏</button>
            <button type="button" class="hc-rail-attr-btn${heroViewState.railAttr === 'int' ? ' is-active' : ''}" data-rattr="int" style="color:${heroViewState.railAttr === 'int' ? '' : 'var(--attr-int)'}">智</button>
            <button type="button" class="hc-rail-attr-btn${heroViewState.railAttr === 'universal' ? ' is-active' : ''}" data-rattr="universal" style="color:${heroViewState.railAttr === 'universal' ? '' : 'var(--attr-all)'}">全</button>
          </div>
          <div class="hc-rail-grid" id="hc-rail-grid">
            ${railHeroes.map((h) => {
              const hm = DC.getHeroMeta(h.slug);
              const hwr = hm ? normPct(hm.winrate) : null;
              return `
                <button type="button" class="hc-rail-item${h.slug === hero.slug ? ' is-active' : ''}" data-pick-hero="${DC.esc(h.slug)}" ${DC.tipAttrs('hero', h.slug)}>
                  <img src="${DC.esc(h.vert_icon || h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy">
                  ${hwr !== null ? `<span class="hc-rail-wr" style="color:${wrColor(hwr)}">${hwr.toFixed(0)}%</span>` : ''}
                  <span class="hc-rail-item-name">${DC.esc(h.cn)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </aside>

        <!-- Right Main Hero Profile Pane (STARTS IMMEDIATELY AT y = 0 ABOVE THE FOLD) -->
        <div class="hc-main">
          <!-- 1. Atmospheric Hero Banner -->
          <section class="theater-frame hc-banner" style="background-image:url('${DC.esc(bgImg)}')">
            <div class="hc-banner-scrim" aria-hidden="true"></div>
            <div class="hc-banner-inner">
              <div class="hc-portrait-frame">
                <img src="${DC.esc(hero.vert_icon || hero.icon)}" alt="${DC.esc(hero.cn)}">
              </div>
              <div class="hc-banner-info">
                <div class="flex-between" style="flex-wrap:wrap;gap:10px">
                  <div>
                    <div class="flex-wrap" style="gap:6px;margin-bottom:6px">
                      <span class="tier-badge ${tierInfo.cls}">${tierInfo.tier}</span>
                      <span class="attr-badge ${attr.cls}">${attr.cn}英雄</span>
                      ${hero.isFree ? '<span class="unlock-badge is-free">初始免费</span>' : `<span class="unlock-badge is-cog">⚙ ${hero.unlockCost} 齿轮解锁</span>`}
                      ${st.attack_type ? `<span class="tag-pill">${st.attack_type === 'Melee' ? '近战' : '远程'}</span>` : ''}
                    </div>
                    <h1 class="hc-hero-h1">${DC.nameHtml(hero)}</h1>
                  </div>
                  <div class="flex-wrap">
                    <a href="#/builder/${DC.esc(hero.slug)}" class="btn-gold btn-sm">进入构筑模拟器 →</a>
                    <button type="button" class="btn-ghost btn-sm" id="hc-add-comp-btn">加入4人配阵 →</button>
                  </div>
                </div>

                ${guide && Array.isArray(guide.roles) && guide.roles.length ? `
                  <div class="flex-wrap" style="gap:6px">
                    ${guide.roles.map((role) => `<span class="tag-pill text-gold">${DC.esc(role)}</span>`).join('')}
                  </div>
                ` : ''}

                <!-- Live 300k-Match Meta KPIs -->
                <div class="hc-banner-kpis">
                  <div class="hc-mini-kpi">
                    <div class="hc-mini-kpi-l">全难度混合胜率</div>
                    <div class="hc-mini-kpi-v" style="color:${wrColor(wr)}">${wr !== null ? `${wr.toFixed(2)}%` : '同步中…'}</div>
                  </div>
                  <div class="hc-mini-kpi">
                    <div class="hc-mini-kpi-l">全难度混合出场率</div>
                    <div class="hc-mini-kpi-v text-gold-bright">${pr !== null ? `${pr.toFixed(1)}%` : '—'} <span style="font-size:11px;font-family:var(--font-sans);color:var(--text-muted)">${picks ? DC.fmtCompact(picks) : ''}</span></div>
                  </div>
                  <div class="hc-mini-kpi">
                    <div class="hc-mini-kpi-l">平均通关时长</div>
                    <div class="hc-mini-kpi-v">${avgDur ? DC.fmtTime(avgDur) : '—'}</div>
                  </div>
                  <div class="hc-mini-kpi">
                    <div class="hc-mini-kpi-l">专属纪念品 / 商店装</div>
                    <div class="hc-mini-kpi-v text-cyan">${exclRelics.length} <span style="font-size:12px;color:var(--text-muted)">/ ${pool.length}装</span></div>
                  </div>
                </div>

                <!-- Per-Difficulty Replay-Verified Performance Strip -->
                <div class="hc-diff-strip">
                  <span class="hc-diff-strip-label">📊 各难度实战表现</span>
                  ${diffStats.map((ds) => {
                    const hasWr = ds.games >= 3 && ds.winRate !== null;
                    const tip = ds.totalMatches
                      ? `${ds.label}：共 ${ds.games} 场 (${ds.wins}胜/${ds.losses}负) · 出场率 ${ds.pickRate !== null ? ds.pickRate.toFixed(1) : '0.0'}%${hasWr ? ` · 真实胜率 ${ds.winRate.toFixed(1)}%` : ''} · 点击查看该难度全部实证数据`
                      : `点击查看 ${ds.label} 全部录像实证数据`;
                    return `
                      <a href="#/meta?bucket=${encodeURIComponent(ds.key)}" class="hc-diff-pill ${ds.cls}" title="${DC.esc(tip)}">
                        <span>${DC.esc(ds.label)}</span>
                        <strong>出场 ${ds.pickRate !== null ? `${ds.pickRate.toFixed(1)}%` : '—'}</strong>
                        ${hasWr
                          ? `<span style="color:${diffWrColor(ds.winRate)};font-weight:800">胜率 ${ds.winRate.toFixed(1)}%</span>`
                          : (ds.games > 0 ? `<span class="text-muted">样本${ds.games}局</span>` : '<span class="text-muted">暂无</span>')}
                      </a>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </section>

          <!-- 1.5. Data-Driven One-Click Build Cheat Sheet (Souvenirs + Skill Augments/Talents + Core Items) -->
          ${renderHeroCheatSheet(hero)}

          <!-- 1.6. Per-Difficulty Recommended Cogwheel Upgrade Tree -->
          ${renderHeroCogGuide(hero)}

          <!-- 2. "选前必看" Curated Guidance Card -->
          ${guide ? `
            <section class="velvet-card card-pad">
              <div class="flex-between" style="margin-bottom:12px">
                <h2 class="display-title" style="font-size:17px;color:var(--gold-bright)">📌 选前必看 · 实战定位速览</h2>
                ${guide.tier_hint ? `<span class="tag-pill text-gold">攻略参考评级 ${DC.esc(guide.tier_hint)}</span>` : ''}
              </div>
              <div class="hc-guide-grid">
                <div class="hc-guide-col is-pro">
                  <div class="hc-guide-title text-emerald">✅ 核心优势</div>
                  <div>${DC.esc(guide.pros || '—')}</div>
                </div>
                <div class="hc-guide-col is-con">
                  <div class="hc-guide-title text-crimson">⚠️ 短板注意</div>
                  <div>${DC.esc(guide.cons || '—')}</div>
                </div>
                <div class="hc-guide-col is-tip">
                  <div class="hc-guide-title text-gold">🎯 选人时机与核心连招</div>
                  <div style="margin-bottom:6px"><strong style="color:var(--text)">何时选：</strong>${DC.esc(guide.when_to_pick || '—')}</div>
                  <div><strong style="color:var(--gold-bright)">核心连招：</strong>${DC.esc(guide.core_combo || '—')}</div>
                </div>
              </div>
            </section>
          ` : ''}

          <!-- 3. Official Base Stats & Live Meta Top 8 Items -->
          <section class="card-grid-2">
            <div class="velvet-card card-pad">
              <div class="flex-between" style="margin-bottom:12px">
                <h2 class="display-title" style="font-size:16px;color:var(--gold-bright)">📊 官方基础面板（1级）</h2>
                <span class="text-muted" style="font-size:11.5px">Client ${DC.esc(DC.data.version || '7030')}</span>
              </div>
              <div class="hc-stats-grid">
                <div class="hc-stat-box"><span class="k">❤️ 初始生命</span><span class="v text-emerald">${DC.fmtNum(computedHp)}</span></div>
                <div class="hc-stat-box"><span class="k">🛡️ 初始护甲</span><span class="v">${computedArmor}</span></div>
                <div class="hc-stat-box"><span class="k">⚔️ 基础攻击</span><span class="v">${st.base_attack_min || 0} – ${st.base_attack_max || 0}</span></div>
                <div class="hc-stat-box"><span class="k">🏹 攻击距离</span><span class="v">${st.attack_range || 0}</span></div>
                <div class="hc-stat-box"><span class="k">👟 移动速度</span><span class="v">${st.move_speed || 0}</span></div>
                <div class="hc-stat-box"><span class="k">🔮 基础魔抗</span><span class="v">${st.base_mr || 25}%</span></div>
                <div class="hc-stat-box"><span class="k" style="color:var(--attr-str)">● 力量</span><span class="v">${st.base_str || 0} <span class="text-muted">(+${st.str_gain || 0})</span></span></div>
                <div class="hc-stat-box"><span class="k" style="color:var(--attr-agi)">● 敏捷</span><span class="v">${st.base_agi || 0} <span class="text-muted">(+${st.agi_gain || 0})</span></span></div>
                <div class="hc-stat-box"><span class="k" style="color:var(--attr-int)">● 智力</span><span class="v">${st.base_int || 0} <span class="text-muted">(+${st.int_gain || 0})</span></span></div>
                <div class="hc-stat-box"><span class="k">⏱ 攻击间隔</span><span class="v">${st.attack_rate || 1.7}s</span></div>
              </div>
            </div>

            <div class="velvet-card card-pad">
              <div class="flex-between" style="margin-bottom:8px;flex-wrap:wrap;gap:8px">
                <h2 class="display-title" style="font-size:16px;color:var(--gold-bright)">🔥 热门出装 Top 8</h2>
                <div class="hc-item-diff-tabs" id="hc-item-diff-tabs">
                  <button type="button" class="hc-item-diff-btn${activeItemTab === '6-9' ? ' is-active' : ''}" data-idiff="6-9">难6–难9 出装</button>
                  <button type="button" class="hc-item-diff-btn${activeItemTab === '1-5' ? ' is-active' : ''}" data-idiff="1-5">难1–难5 出装</button>
                  <button type="button" class="hc-item-diff-btn${activeItemTab === 'mixed' ? ' is-active' : ''}" data-idiff="mixed">全难度胜负出装</button>
                </div>
              </div>
              <div class="flex-between" style="margin-bottom:10px;font-size:11px;color:var(--text-muted)">
                <span>口径：${DC.esc(itemBundle.scopeLabel)}${itemBundle.isReplay && itemBundle.picks ? `（${itemBundle.picks} 局样本）` : ''}</span>
                <span>点击查看合成树</span>
              </div>
              ${topItems.length ? `
                <div class="hc-top-items-grid">
                  ${topItems.map((ti) => {
                    const it = DC.itemById[ti.key];
                    if (!it) return '';
                    const tPicks = Number(ti.picks || 0);
                    const replayWr = itemBundle.isReplay && tPicks >= 3 && ti.win_rate_pct !== undefined && ti.win_rate_pct !== null
                      ? Number(ti.win_rate_pct)
                      : null;
                    const iwr = itemBundle.isReplay ? replayWr : normPct(ti.winrate);
                    const ipr = normPct(ti.pickrate);
                    return `
                      <button type="button" class="hc-meta-item-card" data-open-recipe="${DC.esc(ti.key)}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', ti.key)}>
                        ${it.icon ? `<img src="${DC.esc(it.icon)}" alt="${DC.esc(it.cn)}" loading="lazy">` : ''}
                        <span class="hc-meta-item-name">${DC.esc(DC.cleanName(it.cn))}</span>
                        <span class="hc-meta-item-stats">
                          ${itemBundle.isReplay
                            ? (replayWr !== null
                                ? `<strong style="color:${diffWrColor(replayWr)}">${replayWr.toFixed(0)}%胜</strong><span class="text-muted"> · ${ipr !== null ? `${ipr.toFixed(0)}%选` : `${tPicks}次`}</span>`
                                : `<strong class="text-gold-bright">${ipr !== null ? `${ipr.toFixed(0)}%装配` : '—'}</strong><span class="text-muted"> · ${tPicks}次</span>`)
                            : `<strong class="text-emerald">${iwr !== null ? `${iwr.toFixed(0)}%胜` : '—'}</strong><span class="text-muted"> · ${ipr !== null ? `${ipr.toFixed(0)}%选` : ''}</span>`}
                        </span>
                      </button>
                    `;
                  }).join('')}
                </div>
              ` : `<div class="empty-state" style="padding:26px 14px">${hasByDiff ? '该难度区间暂无该英雄出装样本，请切换上方「难6–难9 出装」或「全难度胜负出装」查看。' : '正在同步分难度出装样本…'}</div>`}
            </div>
          </section>

          <!-- 4. Official Hero Abilities Grid (with Inline 4-Tier Augments!) -->
          ${(() => {
            const abIds = new Set((hero.abilities || []).map((a) => a.id).filter(Boolean));
            const affixesByAbility = {};
            const unmatchedSkillAffixes = [];
            skillAffixes.forEach((af) => {
              const tgt = af.target || '';
              if (tgt && abIds.has(tgt)) {
                if (!affixesByAbility[tgt]) affixesByAbility[tgt] = [];
                affixesByAbility[tgt].push(af);
              } else {
                const short = String(af.id || '').replace(/^item_dark_carnival_affix_/, '');
                const hitAb = (hero.abilities || []).find((a) => a.id && (short === a.id || short.startsWith(`${a.id}_`)));
                if (hitAb) {
                  if (!affixesByAbility[hitAb.id]) affixesByAbility[hitAb.id] = [];
                  affixesByAbility[hitAb.id].push(af);
                } else {
                  unmatchedSkillAffixes.push(af);
                }
              }
            });
            return `
          <section class="velvet-card card-pad">
            <div class="flex-between" style="margin-bottom:14px;flex-wrap:wrap">
              <div>
                <h2 class="display-title" style="font-size:17px;color:var(--gold-bright)">✨ 官方英雄技能、奇境魔改与 4 档强化数值 (${(hero.abilities || []).length})</h2>
                <p class="text-dim" style="margin:3px 0 0;font-size:12px">青色高亮为「迷乱奇境魔改」，每个技能下方直接内联该技能可能刷出的全部强化词缀、4 档数值与 .dem 实证选率/胜率</p>
              </div>
            </div>
            <div class="hc-abilities-grid">
              ${(hero.abilities || []).map((ab) => {
                const mc = Array.isArray(ab.midway_changes) ? ab.midway_changes : [];
                const vals = Array.isArray(ab.values) ? ab.values.slice(0, 6) : [];
                const desc = cleanAbilityDesc(ab.desc);
                const abAffixes = affixesByAbility[ab.id] || [];
                return `
                  <article class="hc-ab-card" ${DC.tipAttrs('ability', ab.id)}>
                    <div class="hc-ab-head">
                      ${ab.icon ? `<img class="hc-ab-icon" src="${DC.esc(ab.icon)}" alt="${DC.esc(ab.cn)}" loading="lazy">` : ''}
                      <div style="flex:1;min-width:0">
                        <div class="hc-ab-title">${DC.nameHtml(ab)}</div>
                        <div class="flex-wrap" style="gap:5px;margin-top:5px">
                          ${ab.cooldown && ab.cooldown !== '0' ? `<span class="stat-chip" style="padding:1px 7px;font-size:11px">⏱ ${DC.esc(DC.fmtCleanVal(ab.cooldown))}s</span>` : ''}
                          ${ab.mana_cost && ab.mana_cost !== '0' ? `<span class="stat-chip text-cyan" style="padding:1px 7px;font-size:11px">💧 ${DC.esc(DC.fmtCleanVal(ab.mana_cost))}</span>` : ''}
                          ${ab.damage_type ? `<span class="tag-pill">${DC.esc(ab.damage_type)}</span>` : ''}
                          ${ab.pierces_bkb === '是' ? '<span class="tag-pill text-crimson" style="border-color:rgba(224,62,82,0.4)">无视BKB</span>' : ''}
                        </div>
                      </div>
                    </div>

                    ${desc ? `<div class="hc-ab-desc">${DC.esc(desc)}</div>` : ''}

                    ${mc.length ? `
                      <div class="override-cyan">
                        <div class="ov-title">⚡ 迷乱奇境魔改</div>
                        ${mc.map((line) => `<div>• ${DC.esc(DC.fmtCleanVal(line))}</div>`).join('')}
                      </div>
                    ` : ''}

                    ${vals.length ? `
                      <div class="hc-ab-vals">
                        ${vals.map((v) => `
                          <div class="hc-ab-val-row">
                            <span class="text-muted">${DC.esc(DC.localizeStatKey(v.label || v.key))}</span>
                            <span class="${v.scales_affix ? 'text-amber' : ''}" style="font-weight:700;font-variant-numeric:tabular-nums">${DC.esc(DC.fmtCleanVal(v.val))}${v.scales_affix ? ' ★' : ''}</span>
                          </div>
                        `).join('')}
                      </div>
                    ` : ''}

                    ${renderInlineAffixesBox(abAffixes, hero.slug, '本技能强化词缀 · 4 档数值')}
                  </article>
                `;
              }).join('')}
              ${unmatchedSkillAffixes.length ? `
                <article class="hc-ab-card">
                  <div class="hc-ab-title" style="margin-bottom:4px">🌟 先天 / 副姿态专属强化词缀</div>
                  <div class="text-dim" style="font-size:11.5px;margin-bottom:4px">该英雄先天技能或切换姿态技能对应的强化词缀与 4 档数值</div>
                  ${renderInlineAffixesBox(unmatchedSkillAffixes, hero.slug, '相关技能强化词缀 · 4 档数值')}
                </article>
              ` : ''}
            </div>
          </section>`;
          })()}

          <!-- 5. Hero Shop Pool & Key High-Difficulty Item Radar -->
          <section class="velvet-card card-pad">
            <div class="flex-between" style="margin-bottom:12px;flex-wrap:wrap">
              <div>
                <h2 class="display-title" style="font-size:17px;color:var(--gold-bright)">🛒 英雄专属商店池、全英雄打折池与宝石雷达</h2>
                <p class="text-dim" style="margin:3px 0 0;font-size:12px">点击任意装备查看递归合成树与全套宝石明细 · 除专属池外，全 31 英雄均可在「限时特惠打折格 (8折)」刷到 27 件全局共享装备（含祭品 / 炎阳纹章 / 笛子 / 赤红甲 / 辉耀 / 强袭 / 卫士胫甲 / 宽容之靴 / 银月 / 5级大根等）</p>
              </div>
            </div>

            <div class="pill-tabs" id="hc-shop-tabs" style="margin-bottom:14px">
              <button type="button" class="pill-tab${heroViewState.shopTab === 'all' ? ' is-active' : ''}" data-stab="all">全部可买装 (${poolCounts.all})</button>
              <button type="button" class="pill-tab${heroViewState.shopTab === 'core' ? ' is-active' : ''}" data-stab="core">专属核心装 (${poolCounts.core})</button>
              <button type="button" class="pill-tab${heroViewState.shopTab === 'antique' ? ' is-active' : ''}" data-stab="antique">专属古董池 (${poolCounts.antique})</button>
              <button type="button" class="pill-tab${heroViewState.shopTab === 'lto' ? ' is-active' : ''}" data-stab="lto">🏷️ 全英雄打折池 (${poolCounts.lto})</button>
              <button type="button" class="pill-tab${heroViewState.shopTab === 'stat_gem' ? ' is-active' : ''}" data-stab="stat_gem">仅吃基础宝石 (${poolCounts.stat_gem})</button>
              <button type="button" class="pill-tab${heroViewState.shopTab === 'active_gem' ? ' is-active' : ''}" data-stab="active_gem">仅吃主动宝石 (${poolCounts.active_gem})</button>
            </div>

            <div class="hc-shop-grid">
              ${filteredPool.length ? filteredPool.map((p) => {
                const it = p.item;
                const sockets = DC.recursiveSockets(it.id);
                const gr = it.gem_rules || {};
                const hasOv = Array.isArray(it.midway_override) && it.midway_override.length > 0;
                return `
                  <button type="button" class="hc-shop-item" data-open-recipe="${DC.esc(it.id)}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', it.id)}>
                    <div class="hc-shop-item-head">
                      ${it.icon ? `<img src="${DC.esc(it.icon)}" alt="${DC.esc(it.cn)}" loading="lazy">` : ''}
                      <div style="flex:1;min-width:0">
                        <div class="hc-shop-item-name">${DC.nameHtml(it)}</div>
                        <div class="flex-wrap" style="gap:5px;margin-top:3px">
                          ${it.cost ? `<span class="text-gold tabular" style="font-size:11.5px;font-weight:700">🪙${DC.fmtNum(it.cost)}</span>` : ''}
                          <span class="socket-chip" style="padding:1px 5px;font-size:10px">🔩${sockets}孔</span>
                          ${hasOv ? '<span class="hc-ov-dot">⚡魔改</span>' : ''}
                        </div>
                      </div>
                    </div>
                    <div class="flex-wrap" style="gap:4px">
                      ${it.kind === 'antique' ? '<span class="tag-pill text-amber" style="font-size:10px">古董</span>' : ''}
                      ${p.isDirect ? '<span class="tag-pill text-emerald" style="font-size:10px">直出</span>' : p.isVia ? '<span class="tag-pill text-cyan" style="font-size:10px">合成带出</span>' : p.isLtoUp ? '<span class="tag-pill text-gold" style="font-size:10px">打折定向升级</span>' : '<span class="tag-pill text-gold" style="font-size:10px">全英雄打折池</span>'}
                      ${(p.isDirect || p.isVia) && p.isLtoGlobal ? '<span class="tag-pill text-gold" style="font-size:10px">8折池</span>' : ''}
                      ${gr.scales_stat ? '<span class="gem-badge-stat" style="padding:1px 6px;font-size:10px">基础宝石✅</span>' : ''}
                      ${gr.scales_active ? '<span class="gem-badge-active" style="padding:1px 6px;font-size:10px">主动宝石✅</span>' : ''}
                    </div>
                  </button>
                `;
              }).join('') : `<div class="empty-state" style="grid-column:1/-1">该分类下暂无装备。</div>`}
            </div>
          </section>

          <!-- 6. Exclusive & Shared Souvenirs (with Inline 4-Tier Augments + .dem Pick/Win Stats & Sorting!) -->
          <section class="velvet-card card-pad" id="hc-relics-section">
            <div class="flex-between" style="margin-bottom:8px;flex-wrap:wrap;gap:8px">
              <div>
                <h2 class="display-title" style="font-size:17px;color:var(--gold-bright)">🏺 全量纪念品选率/胜率 &amp; 4 档专属强化词缀</h2>
                <p class="text-dim" style="margin:3px 0 0;font-size:12px">每件纪念品卡片直接内联其专属 4 档强化数值与 .dem 实证选率/胜率，无需翻找对照（随上方难度档位联动）</p>
              </div>
              <div class="hc-sort-pills" id="hc-relic-sort">
                <button type="button" class="hc-sort-btn${heroViewState.relicSort === 'pick' ? ' is-active' : ''}" data-rsort="pick">按选取率↓</button>
                <button type="button" class="hc-sort-btn${heroViewState.relicSort === 'win' ? ' is-active' : ''}" data-rsort="win">按胜率↓</button>
                <button type="button" class="hc-sort-btn${heroViewState.relicSort === 'default' ? ' is-active' : ''}" data-rsort="default">默认排序</button>
              </div>
            </div>

            <div class="sub-tabs" id="hc-relic-tabs">
              <button type="button" class="sub-tab${heroViewState.relicTab === 'exclusive' ? ' is-active' : ''}" data-rtab="exclusive">专属纪念品 (${exclRelics.length})</button>
              <button type="button" class="sub-tab${heroViewState.relicTab === 'shared' ? ' is-active' : ''}" data-rtab="shared">通用纪念品 (${sharedRelics.length})</button>
              <button type="button" class="sub-tab${heroViewState.relicTab === 'skill_affix' ? ' is-active' : ''}" data-rtab="skill_affix">全部技能强化 (${skillAffixes.length})</button>
              <button type="button" class="sub-tab${heroViewState.relicTab === 'relic_affix' ? ' is-active' : ''}" data-rtab="relic_affix">全部纪念品强化 (${souvenirAffixes.length})</button>
            </div>

            ${renderRelicTabBody(heroViewState.relicTab, { exclRelics, sharedRelics, skillAffixes, souvenirAffixes }, hero.slug)}
          </section>
        </div>
      </div>
    `;

    // Mobile #hc-mobile-strip Auto-Center without jumping vertical scroll
    const mobStrip = container.querySelector('#hc-mobile-strip');
    if (mobStrip) {
      const activeChip = mobStrip.querySelector('.hc-mob-chip.is-active');
      if (activeChip) {
        requestAnimationFrame(() => {
          const targetLeft = activeChip.offsetLeft - (mobStrip.clientWidth / 2) + (activeChip.offsetWidth / 2);
          mobStrip.scrollLeft = Math.max(0, targetLeft);
        });
      }
    }

    // Bind Hero View Events
    container.querySelectorAll('[data-pick-hero]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slug = btn.getAttribute('data-pick-hero');
        if (!slug || slug === hero.slug) return;
        DC.state.selectedHero = slug;
        DC.saveState();
        DC.navigate(`#/hero/${slug}`, { noScroll: false });
      });
    });

    const railSearch = container.querySelector('#hc-rail-search');
    if (railSearch) {
      DC.bindImeInput(railSearch, () => {
        heroViewState.railQuery = railSearch.value;
        const pos = railSearch.selectionStart;
        renderHeroes(container, { slug: hero.slug });
        const next = container.querySelector('#hc-rail-search');
        if (next) {
          next.focus();
          if (pos !== null) {
            try { next.setSelectionRange(pos, pos); } catch { /* ignore */ }
          }
        }
      });
    }

    const railAttrs = container.querySelector('#hc-rail-attrs');
    if (railAttrs) {
      railAttrs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-rattr]');
        if (!btn) return;
        heroViewState.railAttr = btn.getAttribute('data-rattr') || 'all';
        renderHeroes(container, { slug: hero.slug });
      });
    }

    const addCompBtn = container.querySelector('#hc-add-comp-btn');
    if (addCompBtn) {
      addCompBtn.addEventListener('click', () => addHeroToCompAndGo(hero.slug));
    }

    const retryGuidesBtn = container.querySelector('#hc-retry-guides');
    if (retryGuidesBtn && typeof DC.reloadHeroGuides === 'function') {
      retryGuidesBtn.addEventListener('click', () => {
        DC.reloadHeroGuides();
      });
    }

    const csTabs = container.querySelector('#hc-cs-tabs');
    if (csTabs) {
      csTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-gtier]');
        if (!btn) return;
        heroViewState.guideTier = btn.getAttribute('data-gtier') || 'all';
        const syncMap = { all: 'starter', d10: 'mid', d20: 'high' };
        if (syncMap[heroViewState.guideTier]) heroViewState.cogTier = syncMap[heroViewState.guideTier];
        renderHeroes(container, { slug: hero.slug });
      });
    }

    const cogTabs = container.querySelector('#hc-cog-tabs');
    if (cogTabs) {
      cogTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cogtier]');
        if (!btn) return;
        heroViewState.cogTier = btn.getAttribute('data-cogtier') || 'starter';
        renderHeroes(container, { slug: hero.slug });
      });
    }

    const applyCogBtn = container.querySelector('#hc-apply-cog-build');
    if (applyCogBtn) {
      applyCogBtn.addEventListener('click', () => {
        const plan = buildHeroCogPlan(hero.slug, heroViewState.cogTier || 'starter');
        DC.state.cogNodes = Array.from(new Set(plan.selectedIds));
        if (typeof DC.saveState === 'function') DC.saveState();
        const langCode = String((DC.state && DC.state.lang) || 'zh').toLowerCase();
        const isZh = langCode.startsWith('zh');
        const isRu = langCode.startsWith('ru');
        const hName = isZh ? (hero.cn || hero.en) : (hero.en || hero.cn);
        const tLbl = isZh
          ? ({ starter: '难1–5开荒', mid: '难6–20进阶', high: '难30–100+冲层' }[plan.tierKey] || '')
          : isRu
            ? ({ starter: 'Сложн. 1–5 Старт', mid: 'Сложн. 6–20 Мид', high: 'Сложн. 30–100+ Пуш' }[plan.tierKey] || '')
            : ({ starter: 'Diff 1–5 Starter', mid: 'Diff 6–20 Mid', high: 'Diff 30–100+ Push' }[plan.tierKey] || '');
        DC.toast(
          isZh
            ? `⚙️ 已为【${hName} · ${tLbl}】一键载入 ${plan.totalPts} 点齿轮方案！`
            : isRu
              ? `⚙️ Загружен билд шестерёнок (${plan.totalPts} очк.) для ${hName} (${tLbl})!`
              : `⚙️ Loaded ${plan.totalPts}-pt Cogwheel build for ${hName} (${tLbl})!`,
          'success',
          3200
        );
        window.location.hash = '#/upgrades';
      });
    }

    container.querySelectorAll('[data-cs-open-run]').forEach((card) => {
      card.addEventListener('click', () => {
        const mid = card.getAttribute('data-cs-open-run');
        if (mid && typeof DC.openRunReportById === 'function') {
          DC.openRunReportById(mid);
        }
      });
    });

    const itemDiffTabs = container.querySelector('#hc-item-diff-tabs');
    if (itemDiffTabs) {
      itemDiffTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-idiff]');
        if (!btn) return;
        heroViewState.itemDiffTab = btn.getAttribute('data-idiff') || '6-9';
        renderHeroes(container, { slug: hero.slug });
      });
    }

    const shopTabs = container.querySelector('#hc-shop-tabs');
    if (shopTabs) {
      shopTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-stab]');
        if (!btn) return;
        heroViewState.shopTab = btn.getAttribute('data-stab') || 'all';
        renderHeroes(container, { slug: hero.slug });
      });
    }

    const relicTabs = container.querySelector('#hc-relic-tabs');
    if (relicTabs) {
      relicTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-rtab]');
        if (!btn) return;
        heroViewState.relicTab = btn.getAttribute('data-rtab') || 'exclusive';
        renderHeroes(container, { slug: hero.slug });
      });
    }

    const relicSort = container.querySelector('#hc-relic-sort');
    if (relicSort) {
      relicSort.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-rsort]');
        if (!btn) return;
        heroViewState.relicSort = btn.getAttribute('data-rsort') || 'pick';
        renderHeroes(container, { slug: hero.slug });
      });
    }

    const scrollRelicsBtn = container.querySelector('[data-scroll-relics]');
    if (scrollRelicsBtn) {
      scrollRelicsBtn.addEventListener('click', () => {
        const sec = container.querySelector('#hc-relics-section');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function renderRelicTabBody(tab, lists, heroSlug) {
    const sortMode = heroViewState.relicSort || 'pick';
    const sortByStat = (arr, isGem) => {
      if (sortMode === 'default') return arr;
      return arr.slice().sort((a, b) => {
        const sa = isGem ? lookupGemStat(heroSlug, a.id) : lookupRelicStat(heroSlug, a.id);
        const sb = isGem ? lookupGemStat(heroSlug, b.id) : lookupRelicStat(heroSlug, b.id);
        if (sortMode === 'win') {
          const wa = sa && sa.n >= 3 ? sa.w : -1;
          const wb = sb && sb.n >= 3 ? sb.w : -1;
          if (wb !== wa) return wb - wa;
          return (sb ? sb.p : -1) - (sa ? sa.p : -1);
        }
        return (sb ? sb.p : -1) - (sa ? sa.p : -1);
      });
    };

    if (tab === 'exclusive' || tab === 'shared') {
      const rawItems = tab === 'exclusive' ? lists.exclRelics : lists.sharedRelics;
      if (!rawItems.length) return `<div class="empty-state">该分类下暂无纪念品。</div>`;
      const items = sortByStat(rawItems, false);
      const allSouvAfs = (DC.entriesByCategory && DC.entriesByCategory.souvenir) || lists.souvenirAffixes || [];
      return `
        <div class="hc-relic-grid">
          ${items.map((r) => {
            const st = lookupRelicStat(heroSlug, r.id);
            const rShort = String(r.id || '').replace(/^item_dark_carnival_relic_/, '');
            const matchedAfs = allSouvAfs.filter((af) => {
              if (af.target && (af.target === r.id || af.target === rShort)) return true;
              const afShort = String(af.id || '').replace(/^item_dark_carnival_affix_relic_/, '');
              return afShort === rShort || afShort.startsWith(`${rShort}_`);
            });
            return `
            <article class="hc-relic-card" ${DC.tipAttrs('entry', r.id)}>
              <div class="hc-relic-head">
                ${r.icon ? `<img class="hc-relic-icon" src="${DC.esc(r.icon)}" alt="${DC.esc(r.title)}" loading="lazy">` : ''}
                <div style="flex:1;min-width:0">
                  <div style="font-weight:700;font-size:13.5px;color:var(--gold-bright)">${DC.nameHtml(r)}</div>
                  <div class="flex-wrap" style="gap:4px;margin-top:4px">
                    ${r.exclusive ? '<span class="gem-badge-active" style="padding:1px 6px;font-size:10px">英雄专属</span>' : '<span class="tag-pill" style="font-size:10px">通用纪念品</span>'}
                    ${renderStatPillHtml(st, false)}
                    ${r.patch === 'NEW' ? '<span class="patch-badge-new">NEW</span>' : ''}
                    ${r.patch === 'CHANGED' ? '<span class="patch-badge-changed">改动</span>' : ''}
                  </div>
                </div>
              </div>
              <div style="font-size:12.5px;color:var(--text-dim);line-height:1.55;white-space:pre-line">${DC.esc(r.desc || '—')}</div>
              ${renderInlineAffixesBox(matchedAfs, heroSlug, '该纪念品强化词缀 · 4 档数值')}
            </article>
          `;
          }).join('')}
        </div>
      `;
    }

    const rawAffixes = tab === 'skill_affix' ? lists.skillAffixes : lists.souvenirAffixes;
    if (!rawAffixes.length) return `<div class="empty-state">暂无对应强化词缀数据。</div>`;
    const affixes = sortByStat(rawAffixes, true);

    return `
      <div class="hc-relic-grid">
        ${affixes.map((af) => {
          const rows = Array.isArray(af.rows) ? af.rows : [];
          const st = lookupGemStat(heroSlug, af.id);
          return `
            <article class="hc-relic-card" ${DC.tipAttrs('entry', af.id)}>
              <div class="hc-relic-head">
                ${af.icon ? `<img class="hc-relic-icon" src="${DC.esc(af.icon)}" alt="${DC.esc(af.title)}" loading="lazy">` : ''}
                <div style="flex:1;min-width:0">
                  <div style="font-weight:700;font-size:13px;color:var(--text)">${DC.nameHtml(af)}</div>
                  <div class="flex-wrap" style="gap:4px;margin-top:4px">
                    ${renderStatPillHtml(st, true)}
                    ${af.patch === 'NEW' ? '<span class="patch-badge-new">NEW</span>' : ''}
                    ${af.patch === 'CHANGED' ? '<span class="patch-badge-changed">改动</span>' : ''}
                    <span class="text-muted" style="font-size:10.5px">普通 / 罕见 / 稀有 / 传说</span>
                  </div>
                </div>
              </div>
              ${rows.map((row) => {
                const tiers = Array.isArray(row.tiers) && row.tiers.length ? row.tiers : [row.raw || '—'];
                return `
                  <div class="hc-tier-row">
                    <span class="text-dim">${DC.esc(DC.localizeStatKey(row.label || row.key))}</span>
                    <div class="hc-tier-pills">
                      ${tiers.slice(0, 4).map((val, idx) => {
                        const rMeta = RARITY_TIERS[idx] || RARITY_TIERS[3];
                        return `<span class="hc-tier-pill ${rMeta.cls}" title="${rMeta.label}">${DC.esc(DC.fmtCleanVal(val))}</span>`;
                      }).join('')}
                    </div>
                  </div>
                `;
              }).join('')}
            </article>
          `;
        }).join('')}
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // VIEW 4: Dynamic 4-Hero Squad Matrix & Synergy Analyzer (#/comp)
  // --------------------------------------------------------------------------
  function renderComp(container, params = {}) {
    injectStyles();
    const allHeroes = (DC.data && DC.data.heroes ? DC.data.heroes : [])
      .map((h) => DC.heroBySlug[h.slug])
      .filter(Boolean);
    if (!allHeroes.length) return;

    // Hydrate squad from URL query ?heroes=a,b,c,d or DC.state.compSquad
    if (params.heroes) {
      const parsed = String(params.heroes).split(',').map((s) => s.trim()).filter((s) => DC.heroBySlug[s]);
      if (parsed.length) {
        const next = [];
        parsed.forEach((s) => { if (!next.includes(s) && next.length < 4) next.push(s); });
        while (next.length < 4) {
          const fb = allHeroes.find((h) => !next.includes(h.slug));
          if (!fb) break;
          next.push(fb.slug);
        }
        compState.squad = next;
        DC.state.compSquad = next.slice();
      }
    } else if (Array.isArray(DC.state.compSquad) && DC.state.compSquad.length === 4) {
      compState.squad = DC.state.compSquad.filter((s) => DC.heroBySlug[s]);
    }

    // Ensure exactly 4 valid distinct heroes
    const squad = compState.squad.filter((s) => DC.heroBySlug[s]).slice(0, 4);
    while (squad.length < 4) {
      const fb = allHeroes.find((h) => !squad.includes(h.slug));
      if (!fb) break;
      squad.push(fb.slug);
    }
    compState.squad = squad;
    DC.state.compSquad = squad.slice();

    const squadKey = squad.slice().sort().join(',');

    // Build Preset Chips: Top 4 from live DC.meta.comp_meta + 3 Curated Flagships
    const liveComps = (DC.meta && Array.isArray(DC.meta.comp_meta)) ? DC.meta.comp_meta : [];
    const livePresets = liveComps.slice(0, 4).map((c, idx) => {
      const slugs = (c.slugs || (c.hero_ids || []).map((id) => DC.HERO_ID_TO_SLUG[id])).filter((s) => DC.heroBySlug[s]);
      const names = slugs.map((s) => heroShortName(s)).join('·');
      const wr = normPct(c.winrate);
      return {
        label: `#${idx + 1} ${names}`,
        badge: wr !== null ? `${wr.toFixed(1)}%` : '',
        slugs,
        isLive: true,
      };
    }).filter((p) => p.slugs.length === 4);

    // 1. Scan 10-Item High-Difficulty Coverage Matrix
    const matrixResults = KEY_DIFFICULTY_ITEMS.map((spec) => {
      const it = DC.itemById[spec.id];
      const carriers = [];
      squad.forEach((slug) => {
        const acc = heroItemAccess(spec.id, slug);
        if (acc) carriers.push({ slug, hero: DC.heroBySlug[slug], ...acc });
      });
      // Suggest top 2 heroes if missing
      const suggestions = [];
      if (!carriers.length && it) {
        const poolSug = (it.direct_heroes || []).length ? it.direct_heroes : Object.keys(it.via_heroes || {});
        poolSug.slice(0, 2).forEach((s) => { if (DC.heroBySlug[s]) suggestions.push(DC.heroBySlug[s]); });
      }
      return {
        ...spec,
        item: it,
        carriers,
        covered: carriers.length > 0,
        ltoFallback: Boolean(it && it.lto_global),
        suggestions,
      };
    });
    const coveredCount = matrixResults.filter((m) => m.covered).length;

    // 2. Squad Balance Radar & Real Meta Check
    let physCount = 0;
    let magicCount = 0;
    let tankCount = 0;
    let saveCount = 0;
    const uniqueShopIds = new Set();
    const wrList = [];

    squad.forEach((slug) => {
      const r = classifySquadRoles(slug);
      if (r.phys) physCount += 1;
      if (r.magic) magicCount += 1;
      if (r.tank) tankCount += 1;
      if (r.save) saveCount += 1;
      getHeroShopPool(slug).forEach((p) => uniqueShopIds.add(p.item.id));
      const hm = DC.getHeroMeta(slug);
      if (hm && hm.winrate != null) wrList.push(normPct(hm.winrate));
    });
    const avgSquadWr = wrList.length ? (wrList.reduce((a, b) => a + b, 0) / wrList.length) : null;

    // Check exact 4-hero match in live DC.meta.comp_meta
    let matchedComp = null;
    let matchedRank = -1;
    liveComps.forEach((c, idx) => {
      const cSlugs = (c.slugs || (c.hero_ids || []).map((id) => DC.HERO_ID_TO_SLUG[id])).filter(Boolean);
      if (cSlugs.slice().sort().join(',') === squadKey) {
        matchedComp = c;
        matchedRank = idx + 1;
      }
    });

    // 3. Smart 4-Player Shopping Assignment (greedy unique-first aura allocation)
    const assignedAuras = {};
    squad.forEach((s) => { assignedAuras[s] = []; });
    const sortedCoverage = matrixResults
      .filter((m) => m.covered && m.item)
      .slice()
      .sort((a, b) => a.carriers.length - b.carriers.length);

    sortedCoverage.forEach((m) => {
      // Pick the eligible carrier who has fewest assigned auras so far, preferring direct access & support/tank role
      const best = m.carriers.slice().sort((a, b) => {
        const loadDiff = assignedAuras[a.slug].length - assignedAuras[b.slug].length;
        if (loadDiff !== 0) return loadDiff;
        const aDirect = a.mode === 'direct' ? 0 : 1;
        const bDirect = b.mode === 'direct' ? 0 : 1;
        if (aDirect !== bDirect) return aDirect - bDirect;
        const aSupp = classifySquadRoles(a.slug).save || classifySquadRoles(a.slug).tank ? 0 : 1;
        const bSupp = classifySquadRoles(b.slug).save || classifySquadRoles(b.slug).tank ? 0 : 1;
        return aSupp - bSupp;
      })[0];
      if (best && assignedAuras[best.slug].length < 2) {
        assignedAuras[best.slug].push({
          item: m.item,
          role: m.role,
          modeLabel: best.label,
          isUnique: m.carriers.length === 1,
        });
      }
    });

    // Picker filtered list (when a slot is open for editing)
    const pql = compState.pickerQuery.trim().toLowerCase();
    const pickerHeroes = allHeroes.filter((h) => {
      if (compState.pickerAttr === 'universal') {
        if ((h.primary_attr || 'all') !== 'all') return false;
      } else if (compState.pickerAttr !== 'all') {
        if (h.primary_attr !== compState.pickerAttr) return false;
      }
      if (pql) {
        const hay = `${h.cn} ${h.en} ${h.slug} ${(h.aliases || []).join(' ')}`.toLowerCase();
        if (!hay.includes(pql)) return false;
      }
      return true;
    });

    container.innerHTML = `
      <div class="section-head">
        <div>
          <div class="section-kicker">4-HERO SQUAD MATRIX · SHOP POOL SYNERGY</div>
          <h1 class="section-title">4 人开黑配阵与高难商店池协同分析器</h1>
          <p class="section-sub">点击任意位次切换英雄，实时扫描 4 人共享商店池对 10 件高难保命/光环神装的覆盖缺口与分工出装</p>
        </div>
        <div class="flex-wrap">
          <button type="button" class="btn-ghost btn-sm" id="cp-random-btn">🎲 随机配阵</button>
          <button type="button" class="btn-gold btn-sm" id="cp-share-btn">🔗 复制阵容链接</button>
        </div>
      </div>

      <!-- Curated + Live Meta Preset Chips -->
      <div class="cp-presets" id="cp-presets">
        ${livePresets.map((p) => {
          const active = p.slugs.slice().sort().join(',') === squadKey;
          return `
            <button type="button" class="cp-preset-btn${active ? ' is-active' : ''}" data-preset="${DC.esc(p.slugs.join(','))}">
              <span>🔥 ${DC.esc(p.label)}</span>
              ${p.badge ? `<span class="text-emerald tabular">${DC.esc(p.badge)}</span>` : ''}
            </button>
          `;
        }).join('')}
        ${CURATED_COMPS.map((p) => {
          const active = p.slugs.slice().sort().join(',') === squadKey;
          const names = p.slugs.map((s) => heroShortName(s)).join('·');
          return `
            <button type="button" class="cp-preset-btn${active ? ' is-active' : ''}" data-preset="${DC.esc(p.slugs.join(','))}" title="${DC.esc(p.label)}：${DC.esc(names)}">
              <span class="text-gold">★ ${DC.esc(p.label)}</span>
              <span class="text-dim">${DC.esc(names)}</span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- 4 Large Vertical Hero Slots -->
      <section class="cp-slots-grid">
        ${squad.map((slug, idx) => {
          const h = DC.heroBySlug[slug];
          const attr = DC.ATTR_META[h.primary_attr] || DC.ATTR_META.all;
          const hm = DC.getHeroMeta(slug);
          const wr = hm ? normPct(hm.winrate) : null;
          const roles = ((h.guide && h.guide.roles) || []).slice(0, 2);
          const isEdit = compState.editingSlot === idx;
          return `
            <button type="button" class="cp-slot-card${isEdit ? ' is-editing' : ''}" data-edit-slot="${idx}" ${DC.tipAttrs('hero', slug)}>
              <div class="cp-slot-media">
                <img src="${DC.esc(h.vert_icon || h.icon)}" alt="${DC.esc(h.cn)}">
                <div class="cp-slot-vignette"></div>
                <span class="cp-slot-num">位次 ${idx + 1}</span>
                <span class="cp-slot-swap">${isEdit ? '正在挑选…' : '点击更换'}</span>
              </div>
              <div class="cp-slot-body">
                <div class="flex-between">
                  <span class="cp-slot-name">${DC.nameHtml(h)}</span>
                  <span class="attr-badge ${attr.cls}">${attr.short}</span>
                </div>
                <div class="flex-between" style="font-size:12px">
                  <span class="text-muted">全服真实胜率</span>
                  <strong class="tabular" style="color:${wrColor(wr)}">${wr !== null ? `${wr.toFixed(1)}%` : '—'}</strong>
                </div>
                <div class="flex-wrap" style="gap:4px">
                  ${roles.map((r) => `<span class="tag-pill" style="font-size:10.5px">${DC.esc(r)}</span>`).join('')}
                </div>
              </div>
            </button>
          `;
        }).join('')}
      </section>

      <!-- Inline 31-Hero Quick Selector (opens when any slot is clicked) -->
      ${compState.editingSlot >= 0 ? `
        <section class="cp-picker-box" id="cp-picker-box">
          <div class="flex-between" style="flex-wrap:wrap;gap:10px">
            <div class="flex-row">
              <strong class="text-gold-bright" style="font-size:14.5px">选择「位次 ${compState.editingSlot + 1}」英雄</strong>
              <span class="text-muted" style="font-size:12px">点击已在队中的英雄可自动互换位置</span>
            </div>
            <div class="flex-wrap">
              <div class="pill-tabs" id="cp-picker-attrs">
                <button type="button" class="pill-tab${compState.pickerAttr === 'all' ? ' is-active' : ''}" data-pattr="all">全部</button>
                <button type="button" class="pill-tab${compState.pickerAttr === 'str' ? ' is-active' : ''}" data-pattr="str">力量</button>
                <button type="button" class="pill-tab${compState.pickerAttr === 'agi' ? ' is-active' : ''}" data-pattr="agi">敏捷</button>
                <button type="button" class="pill-tab${compState.pickerAttr === 'int' ? ' is-active' : ''}" data-pattr="int">智力</button>
                <button type="button" class="pill-tab${compState.pickerAttr === 'universal' ? ' is-active' : ''}" data-pattr="universal">全才</button>
              </div>
              <input type="search" id="cp-picker-search" class="dc-input" style="height:32px;width:160px;font-size:12px"
                placeholder="搜英雄 / 简称…" value="${DC.esc(compState.pickerQuery)}">
              <button type="button" class="icon-btn" id="cp-picker-close" aria-label="关闭选择器">✕</button>
            </div>
          </div>
          <div class="cp-picker-grid">
            ${pickerHeroes.map((h) => {
              const inSquad = squad.includes(h.slug);
              const isCur = squad[compState.editingSlot] === h.slug;
              return `
                <button type="button" class="cp-pick-btn${inSquad ? ' is-in-squad' : ''}${isCur ? ' is-current' : ''}" data-select-hero="${DC.esc(h.slug)}">
                  <img src="${DC.esc(h.vert_icon || h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy">
                  <span>${DC.esc(h.cn)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </section>
      ` : ''}

      <!-- Diagnostic 1: Squad Balance Radar & Real Meta Check -->
      <section class="section-block velvet-card card-pad">
        <div class="flex-between" style="margin-bottom:14px;flex-wrap:wrap">
          <div>
            <h2 class="display-title" style="font-size:17px;color:var(--gold-bright)">📡 阵容职能雷达与全服大数据校验</h2>
            <p class="text-dim" style="margin:3px 0 0;font-size:12px">自动检测物理/法系/坦克/保命均衡度与 4 人联合商店池深度</p>
          </div>
          <span class="stat-chip ${coveredCount >= 8 ? 'text-emerald' : coveredCount >= 6 ? 'text-gold' : 'text-crimson'}">
            关键高难装覆盖 ${coveredCount} / ${KEY_DIFFICULTY_ITEMS.length}
          </span>
        </div>

        <div class="cp-radar-grid">
          <div class="cp-radar-card">
            <span class="text-muted" style="font-size:11.5px">⚔️ 物理核心</span>
            <span class="cp-radar-val ${physCount >= 1 ? 'text-emerald' : 'text-crimson'}">${physCount} / 4</span>
            <span class="text-muted" style="font-size:11px">${physCount >= 1 ? 'Boss单体输出达标' : '缺物理点杀'}</span>
          </div>
          <div class="cp-radar-card">
            <span class="text-muted" style="font-size:11.5px">🔥 法系/清波</span>
            <span class="cp-radar-val ${magicCount >= 1 ? 'text-emerald' : 'text-amber'}">${magicCount} / 4</span>
            <span class="text-muted" style="font-size:11px">${magicCount >= 1 ? '群怪清波充裕' : '建议补清波'}</span>
          </div>
          <div class="cp-radar-card">
            <span class="text-muted" style="font-size:11.5px">🛡️ 前排承伤</span>
            <span class="cp-radar-val ${tankCount >= 1 ? 'text-emerald' : 'text-crimson'}">${tankCount} / 4</span>
            <span class="text-muted" style="font-size:11px">${tankCount >= 1 ? '前排抗线稳健' : '缺前排肉盾'}</span>
          </div>
          <div class="cp-radar-card">
            <span class="text-muted" style="font-size:11.5px">💚 救人/续航</span>
            <span class="cp-radar-val ${saveCount >= 1 ? 'text-emerald' : 'text-amber'}">${saveCount} / 4</span>
            <span class="text-muted" style="font-size:11px">${saveCount >= 1 ? '团队容错在线' : '高层需靠装备保命'}</span>
          </div>
          <div class="cp-radar-card">
            <span class="text-muted" style="font-size:11.5px">🛒 联合商店池</span>
            <span class="cp-radar-val text-cyan">${uniqueShopIds.size}</span>
            <span class="text-muted" style="font-size:11px">不重复装备/古董</span>
          </div>
          <div class="cp-radar-card">
            <span class="text-muted" style="font-size:11.5px">📈 均真实胜率</span>
            <span class="cp-radar-val" style="color:${wrColor(avgSquadWr)}">${avgSquadWr !== null ? `${avgSquadWr.toFixed(1)}%` : '—'}</span>
            <span class="text-muted" style="font-size:11px">4 英雄单人均值</span>
          </div>
        </div>

        ${matchedComp ? `
          <div class="cp-meta-match-banner is-found">
            <div>
              <div style="font-weight:700;color:var(--emerald);font-size:13.5px">🏆 命中全服 40 万局热门阵容榜 #${matchedRank}！</div>
              <div class="text-dim" style="font-size:12.5px;margin-top:2px">
                全服实测 <strong class="text-gold-bright">${DC.fmtNum(matchedComp.matches)} 局</strong>（${DC.fmtNum(matchedComp.wins)} 胜）·
                真实胜率 <strong class="text-emerald">${Number(matchedComp.winrate).toFixed(2)}%</strong> ·
                平均通关时长 <strong>${DC.fmtTime(matchedComp.avg_win_duration)}</strong>
              </div>
            </div>
            <a href="#/meta" class="btn-ghost btn-xs">查看全服 Top 20 阵容 →</a>
          </div>
        ` : `
          <div class="cp-meta-match-banner is-custom">
            <div style="font-size:12.5px;color:var(--text-dim)">
              💡 当前为自定义 4 人组合（未落入全服热度前 20 固定阵容）。
              ${tankCount === 0 ? '<strong class="text-crimson">提醒：队伍缺少前排承伤英雄，高层容易被 Boss 突脸秒杀。</strong>' : coveredCount < 7 ? '<strong class="text-amber">提醒：部分高难团队装存在商店池缺口，请留意下方红色预警。</strong>' : '<strong class="text-emerald">阵容结构与关键商店池覆盖非常健康！</strong>'}
            </div>
          </div>
        `}
      </section>

      <!-- Diagnostic 2: 10-Item High-Difficulty Key Coverage Matrix -->
      <section class="section-block velvet-card card-pad">
        <div class="flex-between" style="margin-bottom:14px;flex-wrap:wrap">
          <div>
            <h2 class="display-title" style="font-size:17px;color:var(--gold-bright)">🛡️ 10 件高难保命 & 光环核心装覆盖矩阵</h2>
            <p class="text-dim" style="margin:3px 0 0;font-size:12px">实时扫描 4 人商店直出、合成散件带出与打折升级池 · 点击装备可查合成树与宝石规则</p>
          </div>
          <div class="flex-wrap" style="font-size:11.5px">
            <span class="cp-carrier-pill" style="padding:2px 8px">绿色：直出</span>
            <span class="cp-carrier-pill is-via" style="padding:2px 8px">青色：合成带出</span>
            <span class="cp-carrier-pill is-lto" style="padding:2px 8px">金色：打折升级</span>
          </div>
        </div>

        <div class="cp-matrix-grid">
          ${matrixResults.map((m) => {
            const it = m.item;
            if (!it) return '';
            return `
              <div class="cp-matrix-row ${m.covered ? 'is-covered' : 'is-missing'}">
                <button type="button" class="cp-matrix-item" data-open-recipe="${DC.esc(it.id)}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', it.id)}>
                  ${it.icon ? `<img src="${DC.esc(it.icon)}" alt="${DC.esc(it.cn)}" loading="lazy">` : ''}
                  <div style="min-width:0">
                    <div style="font-weight:700;font-size:13px;color:var(--text)">${DC.nameHtml(it)}</div>
                    <div class="text-muted" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(m.role)}</div>
                  </div>
                </button>
                <div class="cp-cov-carriers">
                  ${m.covered ? m.carriers.map((c) => `
                    <a href="#/hero/${DC.esc(c.slug)}" class="cp-carrier-pill${c.mode === 'via' ? ' is-via' : c.mode === 'lto' ? ' is-lto' : ''}" ${DC.tipAttrs('hero', c.slug)}>
                      <img src="${DC.esc(c.hero.icon)}" alt="${DC.esc(c.hero.cn)}" loading="lazy">
                      <span>${DC.esc(c.hero.cn)}·${DC.esc(c.label)}</span>
                    </a>
                  `).join('') : `
                    <div style="text-align:right">
                      <span class="tag-pill text-crimson" style="border-color:rgba(224,62,82,0.48)">🚨 队伍缺口${m.ltoFallback ? '（仅限全局LTO赌）' : ''}</span>
                      ${m.suggestions.length ? `<div class="text-muted" style="font-size:10.5px;margin-top:3px">可换入：${m.suggestions.map((s) => DC.esc(s.cn)).join(' / ')}</div>` : ''}
                    </div>
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Diagnostic 3: Smart 4-Player Shopping Assignment -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <div class="section-kicker">SMART 4-PLAYER SHOPPING ASSIGNMENT</div>
            <h2 class="section-title">智能 4 人团队分工与核心出装建议</h2>
            <p class="section-sub">优先将「唯一覆盖」的团队光环/保命装分配给对应英雄避免重复出装，并附全服真实大数据 Top 3 核心装</p>
          </div>
        </div>

        <div class="cp-assign-grid">
          ${squad.map((slug, idx) => {
            const h = DC.heroBySlug[slug];
            const auras = assignedAuras[slug] || [];
            const top3 = getHeroTopItems(slug).slice(0, 3);
            const roles = ((h.guide && h.guide.roles) || []).slice(0, 2).join(' · ');
            return `
              <article class="cp-assign-card">
                <div class="cp-assign-head">
                  <img src="${DC.esc(h.vert_icon || h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy">
                  <div style="flex:1;min-width:0">
                    <div style="font-weight:800;font-size:14px;color:var(--gold-bright)">P${idx + 1} · ${DC.nameHtml(h)}</div>
                    <div class="text-muted" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(roles || '全能位')}</div>
                  </div>
                </div>

                <div>
                  <div class="cp-assign-sec-title">🛡️ 推荐团队光环/保命分工</div>
                  <div class="flex-wrap" style="gap:6px">
                    ${auras.length ? auras.map((a) => `
                      <button type="button" class="item-chip" style="width:100%;justify-content:space-between" data-open-recipe="${DC.esc(a.item.id)}" ${DC.tipAttrs(a.item.kind === 'antique' ? 'antique' : 'item', a.item.id)}>
                        <span class="flex-row" style="gap:6px;min-width:0">
                          ${a.item.icon ? `<img src="${DC.esc(a.item.icon)}" alt="${DC.esc(a.item.cn)}" loading="lazy">` : ''}
                          <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(DC.cleanName(a.item.cn))}</span>
                        </span>
                        <span class="tag-pill ${a.isUnique ? 'text-amber' : 'text-emerald'}" style="font-size:10px">${a.isUnique ? '唯一覆盖' : a.modeLabel}</span>
                      </button>
                    `).join('') : `<div class="text-muted" style="font-size:12px;padding:4px 0">专注纯输出/核心装，光环由队友兜底</div>`}
                  </div>
                </div>

                <div>
                  <div class="cp-assign-sec-title">🔥 实时大数据核心三件套</div>
                  <div class="flex-wrap" style="gap:6px">
                    ${top3.length ? top3.map((ti) => {
                      const it = DC.itemById[ti.key];
                      if (!it) return '';
                      const iwr = normPct(ti.winrate);
                      return `
                        <button type="button" class="item-chip" style="width:100%;justify-content:space-between" data-open-recipe="${DC.esc(ti.key)}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', ti.key)}>
                          <span class="flex-row" style="gap:6px;min-width:0">
                            ${it.icon ? `<img src="${DC.esc(it.icon)}" alt="${DC.esc(it.cn)}" loading="lazy">` : ''}
                            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(DC.cleanName(it.cn))}</span>
                          </span>
                          <span class="text-emerald tabular" style="font-size:11px;font-weight:700">${iwr !== null ? `${iwr.toFixed(0)}%胜` : ''}</span>
                        </button>
                      `;
                    }).join('') : `<div class="text-muted" style="font-size:12px">出装大数据同步中…</div>`}
                  </div>
                </div>

                <div style="margin-top:auto;padding-top:6px">
                  <a href="#/builder/${DC.esc(slug)}" class="btn-gold btn-sm" style="width:100%">打开构筑台 →</a>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `;

    // Bind Comp View Events
    const presetsWrap = container.querySelector('#cp-presets');
    if (presetsWrap) {
      presetsWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-preset]');
        if (!btn) return;
        const slugs = (btn.getAttribute('data-preset') || '').split(',').filter((s) => DC.heroBySlug[s]);
        if (slugs.length === 4) {
          compState.squad = slugs;
          compState.editingSlot = -1;
          DC.state.compSquad = slugs.slice();
          renderComp(container, {});
        }
      });
    }

    container.querySelectorAll('[data-edit-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-edit-slot'));
        compState.editingSlot = compState.editingSlot === idx ? -1 : idx;
        renderComp(container, {});
        if (compState.editingSlot >= 0) {
          const box = container.querySelector('#cp-picker-box');
          if (box) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });

    const pickerAttrs = container.querySelector('#cp-picker-attrs');
    if (pickerAttrs) {
      pickerAttrs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pattr]');
        if (!btn) return;
        compState.pickerAttr = btn.getAttribute('data-pattr') || 'all';
        renderComp(container, {});
      });
    }

    const pickerSearch = container.querySelector('#cp-picker-search');
    if (pickerSearch) {
      DC.bindImeInput(pickerSearch, () => {
        compState.pickerQuery = pickerSearch.value;
        const pos = pickerSearch.selectionStart;
        renderComp(container, {});
        const next = container.querySelector('#cp-picker-search');
        if (next) {
          next.focus();
          if (pos !== null) {
            try { next.setSelectionRange(pos, pos); } catch { /* ignore */ }
          }
        }
      });
    }

    const pickerClose = container.querySelector('#cp-picker-close');
    if (pickerClose) {
      pickerClose.addEventListener('click', () => {
        compState.editingSlot = -1;
        renderComp(container, {});
      });
    }

    container.querySelectorAll('[data-select-hero]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = btn.getAttribute('data-select-hero');
        const slotIdx = compState.editingSlot;
        if (!picked || slotIdx < 0 || slotIdx > 3) return;
        const next = compState.squad.slice();
        const existingIdx = next.indexOf(picked);
        if (existingIdx >= 0 && existingIdx !== slotIdx) {
          // Swap positions cleanly
          const tmp = next[slotIdx];
          next[slotIdx] = picked;
          next[existingIdx] = tmp;
        } else {
          next[slotIdx] = picked;
        }
        compState.squad = next;
        compState.editingSlot = -1;
        DC.state.compSquad = next.slice();
        renderComp(container, {});
      });
    });

    const randBtn = container.querySelector('#cp-random-btn');
    if (randBtn) {
      randBtn.addEventListener('click', () => {
        const pool = allHeroes.map((h) => h.slug);
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
        }
        compState.squad = pool.slice(0, 4);
        compState.editingSlot = -1;
        DC.state.compSquad = compState.squad.slice();
        renderComp(container, {});
      });
    }

    const shareBtn = container.querySelector('#cp-share-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', () => {
        const url = `${window.location.origin}${window.location.pathname}#/comp?heroes=${compState.squad.join(',')}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(() => DC.toast('已复制 4 人配阵分享链接！', 'success')).catch(() => DC.toast(url, 'info'));
        } else {
          DC.toast(url, 'info');
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // Register Views & Live Meta Auto-Hydration
  // --------------------------------------------------------------------------
  function init() {
    if (!window.DC) return;
    registerCompBridge();
    DC.registerView('heroes', renderHeroes);
    DC.registerView('comp', renderComp);

    window.addEventListener('dc:meta-ready', () => {
      if (DC.state.route === 'heroes' || DC.state.route === 'comp') {
        DC.rerenderCurrentView();
      }
    });

    window.addEventListener('dc:hero-guides-ready', () => {
      if (DC.state.route === 'heroes') {
        DC.rerenderCurrentView();
      }
    });
  }

  if (window.DC) {
    init();
  } else {
    window.addEventListener('DOMContentLoaded', init);
  }
})();
