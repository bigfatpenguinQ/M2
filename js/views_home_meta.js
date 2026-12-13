/* ============================================================================
   Dota 2 Midway of Madness — Views: Home (#/) & Global Meta (#/meta)
   dota2midway.site · js/views_home_meta.js
   Registers: 'home', 'meta'
   ============================================================================ */
(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // Scoped Styles (injected once using theater.css tokens)
  // --------------------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById('dc-style-hm')) return;
    const style = document.createElement('style');
    style.id = 'dc-style-hm';
    style.textContent = `
      /* ===== HOME: Full-Bleed Dark Carnival Hero Stage ===== */
      .hm-hero-stage {
        position: relative;
        padding: 32px 28px 26px;
        background:
          radial-gradient(ellipse 85% 75% at 50% 0%, rgba(111, 21, 38, 0.52) 0%, rgba(28, 16, 46, 0.72) 55%, rgba(13, 8, 22, 0.96) 100%),
          url('art/brand/hero_banner_bg.webp') center/cover no-repeat;
        border: 1px solid rgba(229, 193, 107, 0.36);
        box-shadow: var(--shadow-elev), inset 0 0 60px rgba(0, 0, 0, 0.45);
      }
      .hm-hero-stage .hm-stage-scrim {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(180deg, rgba(11, 7, 18, 0.56) 0%, rgba(13, 8, 23, 0.72) 48%, rgba(11, 7, 18, 0.94) 100%),
          radial-gradient(circle 420px at 50% 18%, rgba(229, 193, 107, 0.12), transparent 72%);
        pointer-events: none;
      }
      .hm-stage-inner {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        gap: 20px;
      }
      .hm-hero-top {
        display: flex;
        align-items: center;
        gap: 20px;
        flex-wrap: wrap;
      }
      .hm-emblem-wrap {
        width: 78px;
        height: 78px;
        flex-shrink: 0;
        border-radius: 50%;
        padding: 6px;
        background: radial-gradient(circle, rgba(229, 193, 107, 0.24), rgba(19, 13, 30, 0.85));
        border: 1px solid rgba(229, 193, 107, 0.48);
        box-shadow: 0 0 28px rgba(229, 193, 107, 0.24);
        display: grid;
        place-items: center;
      }
      .hm-emblem-wrap img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
      .hm-headline-col {
        flex: 1 1 320px;
        min-width: 0;
      }
      .hm-kicker {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 11.5px;
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--gold);
        margin-bottom: 6px;
      }
      .hm-live-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--emerald);
        box-shadow: 0 0 10px var(--emerald);
        display: inline-block;
        animation: hmPulse 2s infinite;
      }
      @keyframes hmPulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.45; transform: scale(0.82); }
      }
      .hm-title {
        font-family: var(--font-display);
        font-size: clamp(22px, 3vw, 34px);
        font-weight: 800;
        line-height: 1.2;
        text-wrap: balance;
        background: linear-gradient(180deg, #fff6dd 0%, var(--gold-bright) 52%, var(--gold) 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        text-shadow: 0 4px 22px rgba(229, 193, 107, 0.16);
      }
      .hm-value-prop {
        margin: 8px 0 0;
        font-size: 13.5px;
        color: var(--text-dim);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .hm-value-prop .vp-sep {
        color: var(--gold-dim);
      }

      /* Quick Dual Action Bar */
      .hm-action-bar {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        padding: 10px 12px;
        border-radius: var(--radius-md);
        background: rgba(11, 7, 18, 0.72);
        border: 1px solid rgba(229, 193, 107, 0.28);
        backdrop-filter: blur(10px);
      }
      .hm-action-input-wrap {
        flex: 1 1 260px;
        min-width: 0;
        position: relative;
        display: flex;
        align-items: center;
      }
      .hm-action-input-wrap svg {
        position: absolute;
        left: 12px;
        color: var(--gold);
        pointer-events: none;
      }
      .hm-action-input {
        width: 100%;
        height: 40px;
        padding: 0 12px 0 36px;
        border-radius: var(--radius-sm);
        border: 1px solid rgba(229, 193, 107, 0.22);
        background: rgba(24, 16, 38, 0.85);
        color: var(--text);
        font-size: 13.5px;
        outline: none;
        transition: border-color 0.18s ease, box-shadow 0.18s ease;
      }
      .hm-action-input:focus {
        border-color: var(--gold-bright);
        box-shadow: 0 0 0 3px rgba(229, 193, 107, 0.16);
      }
      .hm-action-input::placeholder {
        color: var(--text-muted);
      }
      .hm-action-btns {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .hm-action-btns .btn-gold,
      .hm-action-btns .btn-ghost {
        height: 40px;
      }

      /* Home KPI Pulse Strip */
      .hm-kpi-card {
        position: relative;
        overflow: hidden;
        background: linear-gradient(160deg, rgba(31, 21, 50, 0.86), rgba(16, 10, 28, 0.92));
      }
      .hm-kpi-card::after {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        top: 0;
        height: 2px;
        background: linear-gradient(90deg, transparent, rgba(229, 193, 107, 0.55), transparent);
      }
      .hm-kpi-sub-row {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: var(--text-dim);
        margin-top: 2px;
      }

      /* Home 31 Hero Portrait Showcase Grid (Balanced: 8 / 7 / 4 / 3 cols, zero 1-card orphan) */
      .hm-hero-grid {
        display: grid;
        grid-template-columns: repeat(8, minmax(0, 1fr));
        gap: 11px;
      }
      .hm-hero-grid .hero-card-v .hcv-name {
        font-size: 12.5px;
      }
      .hm-hero-grid .hero-card-v .hcv-meta {
        font-size: 10.5px;
      }

      /* Home Meta Highlights 3-Column Cards */
      .hm-hl-card {
        display: flex;
        flex-direction: column;
        padding: 18px;
        background: linear-gradient(180deg, rgba(28, 19, 44, 0.92), rgba(17, 11, 28, 0.96));
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-card);
      }
      .hm-hl-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 14px;
        padding-bottom: 10px;
        border-bottom: 1px solid var(--border-subtle);
      }
      .hm-hl-title {
        font-family: var(--font-display);
        font-size: 15.5px;
        font-weight: 700;
        color: var(--gold-bright);
        display: flex;
        align-items: center;
        gap: 7px;
        text-wrap: balance;
      }
      .hm-top-hero-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .hm-top-hero-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 7px 9px;
        border-radius: var(--radius-sm);
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.06);
        color: var(--text);
        transition: all 0.16s ease;
      }
      .hm-top-hero-row:hover {
        border-color: var(--border-strong);
        background: rgba(229, 193, 107, 0.09);
        transform: translateX(2px);
      }
      .hm-rank-num {
        width: 22px;
        height: 22px;
        border-radius: 6px;
        display: grid;
        place-items: center;
        font-size: 11.5px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        background: rgba(255, 255, 255, 0.06);
        color: var(--text-dim);
        flex-shrink: 0;
      }
      .hm-rank-num.r1 { background: linear-gradient(135deg, #ffe28a, #d99b26); color: #1a1004; }
      .hm-rank-num.r2 { background: linear-gradient(135deg, #e2e8f0, #94a3b8); color: #0f172a; }
      .hm-rank-num.r3 { background: linear-gradient(135deg, #f59e0b, #b45309); color: #1c0f04; }
      .hm-mini-vert {
        width: 30px;
        height: 40px;
        border-radius: 5px;
        object-fit: cover;
        object-position: center top;
        border: 1px solid rgba(229, 193, 107, 0.34);
        flex-shrink: 0;
      }
      .hm-top-hero-info {
        flex: 1;
        min-width: 0;
      }
      .hm-top-hero-name {
        font-weight: 700;
        font-size: 13px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hm-top-hero-sub {
        font-size: 11px;
        color: var(--text-muted);
      }
      .hm-wr-val {
        font-weight: 800;
        font-size: 13.5px;
        font-variant-numeric: tabular-nums;
        flex-shrink: 0;
      }
      .hm-wr-high { color: var(--emerald); }
      .hm-wr-mid  { color: var(--gold-bright); }
      .hm-wr-low  { color: var(--crimson-bright); }

      /* Home Top Comps */
      .hm-comp-list {
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .hm-comp-card {
        padding: 10px 11px;
        border-radius: var(--radius-sm);
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.07);
        display: flex;
        flex-direction: column;
        gap: 8px;
        transition: border-color 0.16s ease, background 0.16s ease;
      }
      .hm-comp-card:hover {
        border-color: var(--border-strong);
        background: rgba(229, 193, 107, 0.06);
      }
      .hm-comp-avatars {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .hm-comp-av {
        width: 34px;
        height: 34px;
        border-radius: 7px;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.34);
        background: var(--bg-elev);
        transition: transform 0.15s ease, border-color 0.15s ease;
      }
      .hm-comp-av:hover {
        transform: scale(1.1);
        border-color: var(--gold-bright);
      }

      /* Home Tools + Speedrun Spotlight */
      .hm-tool-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 12px;
      }
      .hm-tool-link {
        display: flex;
        flex-direction: column;
        gap: 3px;
        padding: 10px 11px;
        border-radius: var(--radius-sm);
        background: rgba(255, 255, 255, 0.035);
        border: 1px solid var(--border);
        color: var(--text);
        transition: all 0.16s ease;
      }
      .hm-tool-link:hover {
        border-color: var(--gold);
        background: rgba(229, 193, 107, 0.11);
        transform: translateY(-2px);
      }
      .hm-tool-name {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--gold-bright);
      }
      .hm-tool-desc {
        font-size: 11px;
        color: var(--text-muted);
      }
      .hm-sr-spot {
        margin-top: auto;
        padding: 12px;
        border-radius: var(--radius-sm);
        background: linear-gradient(135deg, rgba(64, 34, 24, 0.42), rgba(24, 15, 39, 0.92));
        border: 1px solid rgba(229, 193, 107, 0.36);
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .hm-sr-time {
        font-family: var(--font-display);
        font-size: 22px;
        font-weight: 800;
        color: var(--gold-bright);
        font-variant-numeric: tabular-nums;
      }

      /* ===== META VIEW (#/meta) ===== */
      .mt-trend-card {
        padding: 20px 22px 16px;
        margin-bottom: 22px;
      }
      .mt-svg-wrap {
        width: 100%;
        overflow-x: auto;
        margin-top: 10px;
      }
      .mt-svg-wrap svg {
        width: 100%;
        min-width: 580px;
        height: auto;
        display: block;
      }
      .mt-legend {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 14px;
        font-size: 12px;
        color: var(--text-dim);
        margin-top: 8px;
      }
      .mt-legend-dot {
        display: inline-block;
        width: 10px;
        height: 10px;
        border-radius: 3px;
        margin-right: 5px;
        vertical-align: -1px;
      }

      /* Meta Tier Rows */
      .mt-tier-summary {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-bottom: 14px;
      }
      .mt-hero-rows {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .mt-hero-row {
        display: grid;
        grid-template-columns: 44px 190px 132px 118px 82px minmax(200px, 1fr) 136px;
        align-items: center;
        gap: 12px;
        padding: 10px 14px;
        border-radius: var(--radius-md);
        background: linear-gradient(180deg, rgba(28, 19, 44, 0.9), rgba(19, 13, 30, 0.94));
        border: 1px solid var(--border);
        transition: border-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
      }
      .mt-hero-row:hover {
        border-color: var(--border-strong);
        transform: translateY(-1px);
        box-shadow: 0 10px 26px rgba(4, 2, 10, 0.55);
      }
      .mt-hero-id {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .mt-hero-thumb {
        width: 40px;
        height: 53px;
        border-radius: 7px;
        object-fit: cover;
        object-position: center top;
        border: 1px solid rgba(229, 193, 107, 0.36);
        flex-shrink: 0;
      }
      .mt-hero-name-col {
        min-width: 0;
      }
      .mt-hero-name {
        font-family: var(--font-display);
        font-size: 14px;
        font-weight: 700;
        color: var(--text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        display: block;
      }
      .mt-hero-name:hover {
        color: var(--gold-bright);
      }
      .mt-hero-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 3px;
      }
      .mt-metric-box {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .mt-metric-val {
        font-size: 15px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        line-height: 1.15;
      }
      .mt-metric-sub {
        font-size: 11px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }
      .mt-items-strip {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }
      .mt-item-pill {
        position: relative;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        padding: 3px;
        border-radius: 7px;
        background: rgba(11, 7, 18, 0.65);
        border: 1px solid rgba(229, 193, 107, 0.22);
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .mt-item-pill:hover {
        border-color: var(--gold-bright);
        transform: translateY(-2px);
        background: rgba(229, 193, 107, 0.12);
      }
      .mt-item-pill img {
        width: 36px;
        height: 27px;
        border-radius: 4px;
        object-fit: cover;
      }
      .mt-item-wr {
        font-size: 10px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: var(--emerald);
        margin-top: 2px;
        line-height: 1;
      }
      .mt-row-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 6px;
      }

      /* Meta Speedruns Grid */
      .mt-sr-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .mt-sr-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        border-radius: var(--radius-sm);
        background: rgba(24, 16, 38, 0.86);
        border: 1px solid var(--border);
        transition: border-color 0.16s ease, background 0.16s ease;
      }
      .mt-sr-card:hover {
        border-color: var(--border-strong);
        background: rgba(229, 193, 107, 0.06);
      }
      .mt-sr-left {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .mt-sr-dur {
        font-family: var(--font-display);
        font-size: 16px;
        font-weight: 800;
        color: var(--gold-bright);
        font-variant-numeric: tabular-nums;
        min-width: 50px;
      }
      .mt-sr-right {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }

      @media (max-width: 1120px) {
        .hm-hero-grid {
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 10px;
        }
        .mt-hero-row {
          grid-template-columns: 40px 180px 110px 104px 72px minmax(160px, 1fr);
        }
        .mt-row-actions {
          grid-column: 1 / -1;
          justify-content: flex-start;
          padding-top: 6px;
          border-top: 1px solid var(--border-subtle);
        }
      }
      @media (max-width: 820px) {
        .hm-hero-stage { padding: 20px 16px; }
        .hm-hero-grid {
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 9px;
        }
        .mt-hero-row {
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .mt-hero-row .mt-tier-col { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; }
        .mt-hero-row .mt-hero-id { grid-column: 1 / -1; }
        .mt-hero-row .mt-items-strip { grid-column: 1 / -1; }
        .mt-sr-grid { grid-template-columns: minmax(0, 1fr); }
      }
      @media (max-width: 640px) {
        .hm-hero-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
        }
        .hm-emblem-wrap { width: 58px; height: 58px; }
        .hm-action-btns { width: 100%; }
        .hm-action-btns > button { flex: 1; }
        .mt-sr-card { flex-direction: column; align-items: flex-start; }
        .mt-sr-right { width: 100%; justify-content: space-between; }
      }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // View State
  // --------------------------------------------------------------------------
  const homeState = {
    attr: 'all',
    sort: 'default', // default | wr | pr
  };

  const metaState = {
    role: 'all',      // all | carry | aoe | tank | support
    unlock: 'all',    // all | free | cog
    sort: 'tier',     // tier | wr | pr | dur
    tierFilter: 'all',// all | S+ | S | A | B | C
    query: '',
    compSort: 'wr',   // wr | matches | dur
  };

  // --------------------------------------------------------------------------
  // Shared Analytics Helpers
  // --------------------------------------------------------------------------
  const ROLE_BUCKETS = [
    { key: 'all', label: '全部职业' },
    { key: 'carry', label: 'Boss主C' },
    { key: 'aoe', label: '清波炮台' },
    { key: 'tank', label: '前排坦克' },
    { key: 'support', label: '辅助功能' },
  ];

  function classifyHeroRoles(hero) {
    const rolesText = ((hero.guide && hero.guide.roles) || []).join(' ');
    const slug = hero.slug;
    const out = new Set();

    if (/物理|单体|爆发|攻速|核心|叠伤|破甲|吸血|站撸|双姿态|分身/.test(rolesText) ||
        ['sniper', 'troll_warlord', 'ursa', 'marci', 'kez', 'arc_warden', 'legion_commander', 'muerta', 'windrunner', 'lina'].includes(slug)) {
      out.add('carry');
    }
    if (/清场|炮台|AOE|弹射|召唤|蛇棒|法核|法系|范围|反击|溅射|机关枪|聚怪/.test(rolesText) ||
        ['gyrocopter', 'lina', 'sniper', 'snapfire', 'techies', 'invoker', 'venomancer', 'shredder', 'hoodwink', 'keeper_of_the_light', 'kunkka', 'muerta'].includes(slug)) {
      out.add('aoe');
    }
    if (/坦|肉盾|嘲讽|减伤|护卫|盾|冲锋|副坦|高甲/.test(rolesText) ||
        ['mars', 'axe', 'shredder', 'kunkka', 'dawnbreaker', 'legion_commander', 'spirit_breaker', 'ursa', 'bex'].includes(slug)) {
      out.add('tank');
    }
    if (/辅|奶|保命|免死|驱散|救人|光环|减CD|回蓝|薄葬|增伤|功能|歌辅|控场/.test(rolesText) ||
        ['oracle', 'dazzle', 'largo', 'crystal_maiden', 'keeper_of_the_light', 'dark_seer', 'mirana', 'dawnbreaker', 'marci', 'mars'].includes(slug)) {
      out.add('support');
    }
    if (!out.size) out.add('carry');
    return out;
  }

  function normPct(val) {
    if (val === null || val === undefined || Number.isNaN(Number(val))) return null;
    const n = Number(val);
    return Math.abs(n) <= 1 && n !== 0 ? n * 100 : n;
  }

  function wrColorClass(wr) {
    if (wr === null || wr === undefined) return 'text-dim';
    // Post-Dec-10 Insanity true clear rates sit around ~23%–39% (mean ~32%)
    // Also gracefully adapts if global clear rate is higher (e.g. >50%)
    const g = DC.meta && DC.meta.global_stats ? normPct(DC.meta.global_stats.clear_rate) : 32;
    const pivot = g && g > 48 ? 54 : 32;
    if (wr >= pivot + 2.2) return 'hm-wr-high';
    if (wr >= pivot - 1.8) return 'hm-wr-mid';
    return 'hm-wr-low';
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

  function computeRankedHeroes() {
    const heroes = (DC.data && DC.data.heroes ? DC.data.heroes : [])
      .map((h) => DC.heroBySlug[h.slug])
      .filter(Boolean);

    const hasMeta = Boolean(DC.meta && Array.isArray(DC.meta.hero_meta) && DC.meta.hero_meta.length);
    const items = heroes.map((h, idx) => {
      const m = DC.getHeroMeta(h.slug);
      const wr = m ? normPct(m.winrate) : null;
      const pr = m ? normPct(m.pickrate) : null;
      const picks = m ? Number(m.picks || 0) : 0;
      const wins = m ? Number(m.wins || 0) : 0;
      const avgDur = m ? Number(m.avg_win_duration || 0) : 0;
      const topItems = getHeroTopItems(h.slug);
      return {
        hero: h,
        slug: h.slug,
        idx,
        wr,
        pr,
        picks,
        wins,
        avgDur,
        topItems,
        roles: classifyHeroRoles(h),
        score: 0,
        tier: 'B',
        tierCls: 'tier-badge-b',
      };
    });

    if (hasMeta) {
      const wrs = items.map((x) => x.wr).filter((v) => v !== null);
      const minWr = Math.min(...wrs);
      const maxWr = Math.max(...wrs);
      const prs = items.map((x) => Math.log10((x.pr || 0.5) + 1));
      const minPr = Math.min(...prs);
      const maxPr = Math.max(...prs);

      items.forEach((x) => {
        const wrNorm = maxWr > minWr && x.wr !== null ? (x.wr - minWr) / (maxWr - minWr) : 0.5;
        const prLog = Math.log10((x.pr || 0.5) + 1);
        const prNorm = maxPr > minPr ? (prLog - minPr) / (maxPr - minPr) : 0.5;
        x.score = wrNorm * 0.72 + prNorm * 0.28;
      });
    } else {
      const hintMap = { 'T0': 0.95, 'T0.5': 0.85, 'T1': 0.72, 'T2': 0.52, 'T3': 0.35 };
      items.forEach((x) => {
        const hint = (x.hero.guide && x.hero.guide.tier_hint) || 'T2';
        x.score = (hintMap[hint] || 0.5) - x.idx * 0.001;
      });
    }

    const byScore = items.slice().sort((a, b) => b.score - a.score);
    byScore.forEach((item, rank) => {
      item.compositeRank = rank + 1;
      if (rank < 4) { item.tier = 'S+'; item.tierCls = 'tier-badge-sp'; }
      else if (rank < 10) { item.tier = 'S'; item.tierCls = 'tier-badge-s'; }
      else if (rank < 18) { item.tier = 'A'; item.tierCls = 'tier-badge-a'; }
      else if (rank < 25) { item.tier = 'B'; item.tierCls = 'tier-badge-b'; }
      else { item.tier = 'C'; item.tierCls = 'tier-badge-c'; }
    });

    return items;
  }

  function loadCompAndNavigate(slugs) {
    const clean = (Array.isArray(slugs) ? slugs : []).filter((s) => DC.heroBySlug[s]).slice(0, 4);
    if (!clean.length) return;
    if (typeof DC.loadComp === 'function') {
      DC.loadComp(clean);
    } else {
      DC.state.compSquad = clean;
      DC.navigate(`#/comp?heroes=${clean.join(',')}`);
    }
  }

  // --------------------------------------------------------------------------
  // VIEW 1: Theater Home (#/)
  // --------------------------------------------------------------------------
  function renderHome(container) {
    injectStyles();
    const meta = DC.meta;
    const gs = (meta && meta.global_stats) || null;
    const d1 = (meta && meta.d1_counts) || null;
    const ver = (DC.data && DC.data.version) || '7030';
    const entryCount = (DC.data && DC.data.summary && DC.data.summary.total) || (DC.data && DC.data.entries ? DC.data.entries.length : 1187);

    const kpiMatches = gs ? DC.fmtCompact(gs.total_matches) : '859.5万+';
    const kpiClearRate = gs ? `通关率 ${Number(gs.clear_rate).toFixed(1)}%` : '正在同步实时数据…';
    const kpiRuns = d1 ? `${DC.fmtNum(d1.total_runs)} 局` : '2,169+ 局';
    const kpiParsed = d1 ? `${DC.fmtNum(d1.parsed_runs)} 深度解析` : 'D1 战报库实时同步';
    const kpiItems = d1 ? `${DC.fmtNum(d1.item_rows)} 条` : '11,121+ 条';
    const kpiCatalog = `Client ${ver}`;

    // 31 Heroes filtered & sorted
    const ranked = computeRankedHeroes();
    const attrCounts = { all: ranked.length, str: 0, agi: 0, int: 0, all_attr: 0 };
    ranked.forEach((r) => {
      const a = r.hero.primary_attr || 'all';
      if (a === 'str') attrCounts.str += 1;
      else if (a === 'agi') attrCounts.agi += 1;
      else if (a === 'int') attrCounts.int += 1;
      else attrCounts.all_attr += 1;
    });

    let shownHeroes = ranked.filter((r) => {
      if (homeState.attr === 'all') return true;
      if (homeState.attr === 'universal') return (r.hero.primary_attr || 'all') === 'all';
      return r.hero.primary_attr === homeState.attr;
    });
    if (homeState.sort === 'wr') {
      shownHeroes = shownHeroes.slice().sort((a, b) => (b.wr || 0) - (a.wr || 0));
    } else if (homeState.sort === 'pr') {
      shownHeroes = shownHeroes.slice().sort((a, b) => (b.pr || 0) - (a.pr || 0));
    }

    // Highlight 1: Top 6 True Winrate Heroes
    const top6Wr = ranked
      .slice()
      .sort((a, b) => (b.wr !== null ? b.wr : b.score * 40) - (a.wr !== null ? a.wr : a.score * 40))
      .slice(0, 6);

    // Highlight 2: Top 4 4-Hero Winning Comps
    const rawComps = (meta && Array.isArray(meta.comp_meta) && meta.comp_meta.length)
      ? meta.comp_meta.slice().sort((a, b) => Number(b.winrate || 0) - Number(a.winrate || 0)).slice(0, 4)
      : [
          { slugs: ['lina', 'sniper', 'gyrocopter', 'legion_commander'], matches: 885, winrate: 40.34, avg_win_duration: 2427 },
          { slugs: ['lina', 'sniper', 'troll_warlord', 'legion_commander'], matches: 1026, winrate: 36.65, avg_win_duration: 2440 },
          { slugs: ['sniper', 'gyrocopter', 'troll_warlord', 'legion_commander'], matches: 873, winrate: 35.05, avg_win_duration: 2445 },
          { slugs: ['mars', 'sniper', 'lina', 'oracle'], matches: 420, winrate: 38.2, avg_win_duration: 2490 },
        ];

    // Highlight 3: Fastest Speedrun
    const fastestRun = meta && Array.isArray(meta.speedruns) && meta.speedruns.length ? meta.speedruns[0] : null;

    container.innerHTML = `
      <!-- 1. Full-Bleed Dark Carnival Hero Stage -->
      <section class="theater-frame hm-hero-stage">
        <div class="hm-stage-scrim" aria-hidden="true"></div>
        <div class="hm-stage-inner">
          <div class="hm-hero-top">
            <div class="hm-emblem-wrap">
              <img src="art/brand/emblem_act2.webp" alt="迷乱奇境纹章" width="66" height="66">
            </div>
            <div class="hm-headline-col">
              <div class="hm-kicker">
                <span class="hm-live-dot" aria-hidden="true"></span>
                <span>DOTA 2 MIDWAY OF MADNESS · LIVE TELEMETRY</span>
              </div>
              <h1 class="hm-title">迷乱奇境 · 暗黑狂欢全能数据中心</h1>
              <p class="hm-value-prop">
                <span>Valve 客户端 ${DC.esc(ver)} 底层解包</span>
                <span class="vp-sep">◆</span>
                <span>${gs ? DC.fmtCompact(gs.total_matches) : '859万+'} 全服真实对局</span>
                <span class="vp-sep">◆</span>
                <span>免费开源无广 · 中英双语图鉴</span>
              </p>
            </div>
          </div>

          <!-- Live 4-KPI Pulse Strip -->
          <div class="kpi-grid">
            <a href="#/meta" class="kpi-card hm-kpi-card">
              <span class="kpi-label">7日全服对局</span>
              <span class="kpi-value">${DC.esc(kpiMatches)}</span>
              <div class="hm-kpi-sub-row">
                <span class="hm-live-dot" style="width:6px;height:6px"></span>
                <span class="text-emerald">${DC.esc(kpiClearRate)}</span>
              </div>
            </a>
            <a href="#/leaderboard" class="kpi-card hm-kpi-card">
              <span class="kpi-label">实测入库战绩</span>
              <span class="kpi-value">${DC.esc(kpiRuns)}</span>
              <div class="hm-kpi-sub-row">
                <span class="text-cyan">${DC.esc(kpiParsed)}</span>
              </div>
            </a>
            <a href="#/meta" class="kpi-card hm-kpi-card">
              <span class="kpi-label">英雄出装样本</span>
              <span class="kpi-value">${DC.esc(kpiItems)}</span>
              <div class="hm-kpi-sub-row">
                <span class="text-gold">31/31 全英雄覆盖</span>
              </div>
            </a>
            <a href="#/catalog" class="kpi-card hm-kpi-card">
              <span class="kpi-label">底层图鉴同步</span>
              <span class="kpi-value">${DC.esc(kpiCatalog)}</span>
              <div class="hm-kpi-sub-row">
                <span class="text-emerald">${DC.fmtNum(entryCount)} 条目零缺图</span>
              </div>
            </a>
          </div>

          <!-- Quick Dual Action Bar -->
          <form class="hm-action-bar" id="hm-quick-form" autocomplete="off">
            <div class="hm-action-input-wrap">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>
              </svg>
              <input type="text" id="hm-quick-input" class="hm-action-input"
                placeholder="输入 Steam 好友码 / 昵称 / 对局号..."
                aria-label="输入 Steam 好友码、昵称或对局号">
            </div>
            <div class="hm-action-btns">
              <button type="submit" class="btn-gold">查个人战绩 →</button>
              <button type="button" class="btn-ghost" id="hm-open-search">搜全站 <kbd style="margin-left:3px;padding:1px 5px;border-radius:4px;border:1px solid var(--border);color:var(--gold);font-family:var(--font-mono);font-size:11px">/</kbd></button>
            </div>
          </form>
        </div>
      </section>

      <!-- 2. 31 Vertical Hero Portraits Showcase -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <div class="section-kicker">HERO ROSTER · 31 PLAYABLE CHAMPIONS</div>
            <h2 class="section-title">全 31 英雄竖版图鉴殿堂</h2>
            <p class="section-sub">悬停即看基础属性与实时胜率，点击直达「选前必看」攻略、奇境技能魔改与专属纪念品</p>
          </div>
          <div class="flex-wrap">
            <div class="pill-tabs" id="hm-attr-tabs">
              <button type="button" class="pill-tab${homeState.attr === 'all' ? ' is-active' : ''}" data-attr="all">全部 ${attrCounts.all}</button>
              <button type="button" class="pill-tab${homeState.attr === 'str' ? ' is-active' : ''}" data-attr="str"><span style="color:var(--attr-str)">●</span> 力量 ${attrCounts.str}</button>
              <button type="button" class="pill-tab${homeState.attr === 'agi' ? ' is-active' : ''}" data-attr="agi"><span style="color:var(--attr-agi)">●</span> 敏捷 ${attrCounts.agi}</button>
              <button type="button" class="pill-tab${homeState.attr === 'int' ? ' is-active' : ''}" data-attr="int"><span style="color:var(--attr-int)">●</span> 智力 ${attrCounts.int}</button>
              <button type="button" class="pill-tab${homeState.attr === 'universal' ? ' is-active' : ''}" data-attr="universal"><span style="color:var(--attr-all)">●</span> 全才 ${attrCounts.all_attr}</button>
            </div>
            <div class="pill-tabs" id="hm-sort-tabs">
              <button type="button" class="pill-tab${homeState.sort === 'default' ? ' is-active' : ''}" data-sort="default">默认</button>
              <button type="button" class="pill-tab${homeState.sort === 'wr' ? ' is-active' : ''}" data-sort="wr">按真实胜率</button>
              <button type="button" class="pill-tab${homeState.sort === 'pr' ? ' is-active' : ''}" data-sort="pr">按出场率</button>
            </div>
          </div>
        </div>

        <div class="hm-hero-grid" id="hm-hero-grid">
          ${shownHeroes.map((r) => DC.renderHeroCardV(r.slug, { asLink: true })).join('')}
        </div>
      </section>

      <!-- 3. Live Meta Highlights (3-Column Grid) -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <div class="section-kicker">LIVE META PULSE · REAL WIN/LOSS TELEMETRY</div>
            <h2 class="section-title">实时疯魔环境风向标</h2>
            <p class="section-sub">基于数百万局真实胜负数据自动刷新，一键载入高胜率 4 人配阵与核心工具</p>
          </div>
        </div>

        <div class="card-grid-3">
          <!-- Card 1: Top 6 True Winrate -->
          <div class="hm-hl-card">
            <div class="hm-hl-head">
              <h3 class="hm-hl-title">🔥 全服真实胜率 Top 6</h3>
              <a href="#/meta" class="text-gold" style="font-size:12px;font-weight:600">完整榜单 →</a>
            </div>
            <div class="hm-top-hero-list">
              ${top6Wr.map((r, i) => `
                <a href="#/hero/${DC.esc(r.slug)}" class="hm-top-hero-row" ${DC.tipAttrs('hero', r.slug)}>
                  <span class="hm-rank-num${i < 3 ? ` r${i + 1}` : ''}">${i + 1}</span>
                  <img class="hm-mini-vert" src="${DC.esc(r.hero.vert_icon || r.hero.icon)}" alt="${DC.esc(r.hero.cn)}" loading="lazy">
                  <div class="hm-top-hero-info">
                    <div class="hm-top-hero-name">${DC.nameHtml(r.hero)}</div>
                    <div class="hm-top-hero-sub">${r.pr !== null ? `出场率 ${r.pr.toFixed(1)}% · ${DC.fmtCompact(r.picks)}场` : `梯度 ${r.tier}`}</div>
                  </div>
                  <span class="hm-wr-val ${wrColorClass(r.wr)}">${r.wr !== null ? `${r.wr.toFixed(1)}%` : r.tier}</span>
                </a>
              `).join('')}
            </div>
          </div>

          <!-- Card 2: Top 4 4-Hero Winning Comps -->
          <div class="hm-hl-card">
            <div class="hm-hl-head">
              <h3 class="hm-hl-title">🤝 40万局高胜率阵容 Top 4</h3>
              <a href="#/comp" class="text-gold" style="font-size:12px;font-weight:600">配阵分析 →</a>
            </div>
            <div class="hm-comp-list">
              ${rawComps.map((c, i) => {
                const slugs = (c.slugs || (c.hero_ids || []).map((id) => DC.HERO_ID_TO_SLUG[id])).filter((s) => DC.heroBySlug[s]);
                const wr = normPct(c.winrate);
                return `
                  <div class="hm-comp-card">
                    <div class="flex-between">
                      <div class="hm-comp-avatars">
                        <span class="hm-rank-num${i < 3 ? ` r${i + 1}` : ''}">${i + 1}</span>
                        ${slugs.map((s) => {
                          const h = DC.heroBySlug[s];
                          return `<a href="#/hero/${DC.esc(s)}" ${DC.tipAttrs('hero', s)}><img class="hm-comp-av" src="${DC.esc(h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy"></a>`;
                        }).join('')}
                      </div>
                      <span class="hm-wr-val ${wrColorClass(wr)}">${wr !== null ? `${wr.toFixed(1)}%` : '—'}</span>
                    </div>
                    <div class="flex-between" style="font-size:11.5px">
                      <span class="text-muted tabular">${DC.fmtNum(c.matches)} 局 · 均时 ${DC.fmtTime(c.avg_win_duration)}</span>
                      <button type="button" class="btn-ghost btn-xs" data-load-comp="${DC.esc(slugs.join(','))}">载入配阵 →</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Card 3: Core Tools + Fastest Speedrun -->
          <div class="hm-hl-card">
            <div class="hm-hl-head">
              <h3 class="hm-hl-title">⚡ 核心工具直达 & 速通纪录</h3>
              <a href="#/leaderboard" class="text-gold" style="font-size:12px;font-weight:600">疯魔榜单 →</a>
            </div>
            <div class="hm-tool-grid">
              <a href="#/builder" class="hm-tool-link">
                <span class="hm-tool-name">🛠️ 构筑台 Pro</span>
                <span class="hm-tool-desc">6格装备·宝石孔位计算</span>
              </a>
              <a href="#/upgrades" class="hm-tool-link">
                <span class="hm-tool-name">⚙️ 64节点齿轮树</span>
                <span class="hm-tool-desc">星座星盘永久加点</span>
              </a>
              <a href="#/catalog?subtab=tarot" class="hm-tool-link">
                <span class="hm-tool-name">🃏 3D竖版塔罗牌</span>
                <span class="hm-tool-desc">22张大阿卡纳翻面详查</span>
              </a>
              <a href="#/catalog?subtab=shop" class="hm-tool-link">
                <span class="hm-tool-name">💎 装备宝石矩阵</span>
                <span class="hm-tool-desc">149装直出与宝石生效</span>
              </a>
            </div>

            <div class="hm-sr-spot">
              <div class="flex-between">
                <span class="tag-pill text-gold">🏆 全服最快速通纪录</span>
                <span class="text-muted" style="font-size:11.5px">${fastestRun ? DC.esc(fastestRun.date || '') : '同步中…'}</span>
              </div>
              ${fastestRun ? `
                <div class="flex-between">
                  <div>
                    <div class="hm-sr-time">${DC.esc(fastestRun.duration_str || DC.fmtTime(fastestRun.duration_sec))}</div>
                    <div class="text-muted" style="font-size:11px">Match #${DC.esc(fastestRun.match_id)}</div>
                  </div>
                  <div class="hm-comp-avatars">
                    ${(fastestRun.slugs || []).filter((s) => DC.heroBySlug[s]).map((s) => {
                      const h = DC.heroBySlug[s];
                      return `<a href="#/hero/${DC.esc(s)}" ${DC.tipAttrs('hero', s)}><img class="hm-comp-av" style="width:32px;height:32px" src="${DC.esc(h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy"></a>`;
                    }).join('')}
                  </div>
                </div>
                <div class="flex-between" style="margin-top:2px">
                  <button type="button" class="btn-ghost btn-xs" data-copy-match="${DC.esc(fastestRun.match_id)}">📋 复制对局号</button>
                  <a href="#/leaderboard?import=${DC.esc(fastestRun.match_id)}" class="btn-gold btn-xs">查看/导入战报 →</a>
                </div>
              ` : `
                <div class="text-dim" style="font-size:12.5px">正在连接 Cloudflare D1 获取实时全服最速通关纪录…</div>
              `}
            </div>
          </div>
        </div>
      </section>
    `;

    // Note: fix attribute filter matching 'universal' -> primary_attr === 'all'
    // Bind Home events
    const form = container.querySelector('#hm-quick-form');
    const input = container.querySelector('#hm-quick-input');
    if (form && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = input.value.trim();
        if (!val) {
          DC.navigate('#/player');
          return;
        }
        DC.navigate(`#/player/${encodeURIComponent(val)}`);
      });
    }
    const openSearchBtn = container.querySelector('#hm-open-search');
    if (openSearchBtn) {
      openSearchBtn.addEventListener('click', () => DC.openSearch(input ? input.value.trim() : ''));
    }

    const attrTabs = container.querySelector('#hm-attr-tabs');
    if (attrTabs) {
      attrTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-attr]');
        if (!btn) return;
        const val = btn.getAttribute('data-attr');
        homeState.attr = val === 'universal' ? 'universal' : val;
        renderHome(container);
      });
    }

    const sortTabs = container.querySelector('#hm-sort-tabs');
    if (sortTabs) {
      sortTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-sort]');
        if (!btn) return;
        homeState.sort = btn.getAttribute('data-sort') || 'default';
        renderHome(container);
      });
    }

    container.querySelectorAll('[data-load-comp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slugs = (btn.getAttribute('data-load-comp') || '').split(',').filter(Boolean);
        loadCompAndNavigate(slugs);
      });
    });

    container.querySelectorAll('[data-copy-match]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mid = btn.getAttribute('data-copy-match');
        if (!mid) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(mid).then(() => DC.toast(`已复制对局号 ${mid}`, 'success')).catch(() => DC.toast(`对局号：${mid}`, 'info'));
        } else {
          DC.toast(`对局号：${mid}`, 'info');
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // Pure Responsive SVG 7-Day Global Clear Rate Trend Chart
  // --------------------------------------------------------------------------
  function renderTrendSvg(dailyTrend) {
    if (!Array.isArray(dailyTrend) || !dailyTrend.length) {
      return `<div class="empty-state" style="padding:28px">正在拉取全服 7 日趋势曲线…</div>`;
    }
    const W = 880;
    const H = 316;
    const padL = 58;
    const padR = 54;
    const padT = 64;
    const padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const n = dailyTrend.length;

    const maxMatches = Math.max(100000, ...dailyTrend.map((d) => Number(d.matches || 0))) * 1.15;
    const maxWr = 74;
    const minWr = 18;

    const slotW = plotW / n;
    const barW = Math.min(54, slotW * 0.48);

    const points = dailyTrend.map((d, i) => {
      const cx = padL + slotW * i + slotW / 2;
      const mVal = Number(d.matches || 0);
      const wrVal = normPct(d.winrate) || 0;
      const barH = Math.max(4, (mVal / maxMatches) * plotH);
      const barY = padT + plotH - barH;
      const wrClamped = Math.max(minWr, Math.min(maxWr, wrVal));
      const lineY = padT + plotH - ((wrClamped - minWr) / (maxWr - minWr)) * plotH;
      return {
        day: d.day || '',
        shortDay: String(d.day || '').slice(5),
        matches: mVal,
        wins: Number(d.wins || 0),
        wr: wrVal,
        avgDur: Number(d.avg_win_duration || 0),
        cx,
        barX: cx - barW / 2,
        barY,
        barH,
        lineY,
      };
    });

    // Identify Dec 10 Insanity Patch cliff point (or sharpest drop)
    let cliffIdx = points.findIndex((p) => p.day.endsWith('12-10'));
    if (cliffIdx < 0 && points.length >= 2) {
      let maxDrop = 0;
      for (let i = 1; i < points.length; i++) {
        const drop = points[i - 1].wr - points[i].wr;
        if (drop > maxDrop) { maxDrop = drop; cliffIdx = i; }
      }
    }

    // Horizontal grid lines (WR ticks: 20%, 35%, 50%, 65%)
    const wrTicks = [20, 35, 50, 65];
    const gridLines = wrTicks.map((t) => {
      const y = padT + plotH - ((t - minWr) / (maxWr - minWr)) * plotH;
      const mTick = Math.round(((t - minWr) / (maxWr - minWr)) * maxMatches);
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(229,193,107,0.12)" stroke-dasharray="3 4"/>
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#8b7da1" font-size="11" font-family="var(--font-mono)">${DC.fmtCompact(mTick)}</text>
        <text x="${W - padR + 8}" y="${(y + 4).toFixed(1)}" text-anchor="start" fill="#c9a95c" font-size="11" font-family="var(--font-mono)">${t}%</text>
      `;
    }).join('');

    const polyPoints = points.map((p) => `${p.cx.toFixed(1)},${p.lineY.toFixed(1)}`).join(' ');
    const areaPath = `M ${points[0].cx.toFixed(1)},${(padT + plotH).toFixed(1)} ` +
      points.map((p) => `L ${p.cx.toFixed(1)},${p.lineY.toFixed(1)}`).join(' ') +
      ` L ${points[points.length - 1].cx.toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

    let cliffHtml = '';
    if (cliffIdx > 0 && cliffIdx < points.length) {
      const cp = points[cliffIdx];
      const prev = points[cliffIdx - 1];
      const pillW = 312;
      const pillH = 22;
      const pillY = 8;
      const pillX = Math.min(W - padR - pillW, Math.max(padL, cp.cx - pillW / 2));
      cliffHtml = `
        <line x1="${cp.cx.toFixed(1)}" y1="${pillY + pillH}" x2="${cp.cx.toFixed(1)}" y2="${padT + plotH}" stroke="rgba(255,92,112,0.72)" stroke-width="1.5" stroke-dasharray="4 3"/>
        <rect x="${pillX.toFixed(1)}" y="${pillY}" width="${pillW}" height="${pillH}" rx="11" fill="rgba(46,14,28,0.95)" stroke="rgba(255,92,112,0.78)" stroke-width="1.2"/>
        <text x="${(pillX + pillW / 2).toFixed(1)}" y="${pillY + 15}" text-anchor="middle" fill="#ff8a9a" font-size="11" font-weight="700">⚡ 12/10 疯魔高层难度实装 · 通关率 ${prev.wr.toFixed(1)}% → ${cp.wr.toFixed(1)}%</text>
      `;
    }

    return `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="近7日全服对局量与通关率趋势图">
        <defs>
          <linearGradient id="mtBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c084fc" stop-opacity="0.46"/>
            <stop offset="55%" stop-color="#e5c16b" stop-opacity="0.26"/>
            <stop offset="100%" stop-color="#e5c16b" stop-opacity="0.06"/>
          </linearGradient>
          <linearGradient id="mtLineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#f7dc94"/>
            <stop offset="48%" stop-color="#e5c16b"/>
            <stop offset="58%" stop-color="#ff5c70"/>
            <stop offset="100%" stop-color="#e03e52"/>
          </linearGradient>
          <linearGradient id="mtAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e5c16b" stop-opacity="0.2"/>
            <stop offset="100%" stop-color="#e03e52" stop-opacity="0.01"/>
          </linearGradient>
          <filter id="mtGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        <!-- Axis titles cleanly placed in upper header band below callout pill -->
        <text x="${padL}" y="50" fill="#a998c2" font-size="11" font-weight="600">日对局量（柱）</text>
        <text x="${W - padR}" y="50" text-anchor="end" fill="#e5c16b" font-size="11" font-weight="600">全服真实通关率（折线）</text>

        ${gridLines}

        <!-- Baseline -->
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="rgba(229,193,107,0.28)"/>

        <!-- Match Volume Bars -->
        ${points.map((p) => {
          const volY = p.barH >= 24 ? (padT + plotH - 8) : Math.max(padT + 12, p.barY - 5);
          return `
          <g>
            <rect x="${p.barX.toFixed(1)}" y="${p.barY.toFixed(1)}" width="${barW.toFixed(1)}" height="${p.barH.toFixed(1)}"
              rx="6" fill="url(#mtBarGrad)" stroke="rgba(229,193,107,0.34)" stroke-width="1">
              <title>${p.day}：${DC.fmtNum(p.matches)} 局 · 通关 ${DC.fmtNum(p.wins)} 局 (${p.wr.toFixed(2)}%) · 均时 ${DC.fmtTime(p.avgDur)}</title>
            </rect>
            <text x="${p.cx.toFixed(1)}" y="${volY.toFixed(1)}"
              text-anchor="middle" fill="rgba(243,237,248,0.82)" font-size="10" font-family="var(--font-mono)">${DC.fmtCompact(p.matches)}</text>
          </g>
        `;
        }).join('')}

        <!-- Clear Rate Glow Area + Polyline -->
        <path d="${areaPath}" fill="url(#mtAreaGrad)"/>
        <polyline points="${polyPoints}" fill="none" stroke="url(#mtLineGrad)" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" filter="url(#mtGlow)"/>

        ${cliffHtml}

        <!-- Data Dots & Value Labels -->
        ${points.map((p, i) => {
          const isPostPatch = cliffIdx >= 0 && i >= cliffIdx;
          const isCliffPoint = cliffIdx > 0 && i === cliffIdx;
          const dotColor = isPostPatch ? '#ff5c70' : '#f7dc94';
          const labelX = isCliffPoint ? (p.cx + 8) : p.cx;
          const labelAnchor = isCliffPoint ? 'start' : 'middle';
          const labelY = isCliffPoint ? (p.lineY - 9) : Math.max(padT + 12, p.lineY - 12);
          return `
            <g>
              <circle cx="${p.cx.toFixed(1)}" cy="${p.lineY.toFixed(1)}" r="5" fill="#130d1e" stroke="${dotColor}" stroke-width="2.5">
                <title>${p.day}：真实通关率 ${p.wr.toFixed(2)}%（${DC.fmtNum(p.wins)} / ${DC.fmtNum(p.matches)}）</title>
              </circle>
              <text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="${labelAnchor}" fill="${dotColor}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">${p.wr.toFixed(1)}%</text>
              <text x="${p.cx.toFixed(1)}" y="${padT + plotH + 18}" text-anchor="middle" fill="#b4a7c5" font-size="11.5" font-weight="600">${DC.esc(p.shortDay)}</text>
              <text x="${p.cx.toFixed(1)}" y="${padT + plotH + 33}" text-anchor="middle" fill="#7c6f91" font-size="10">${DC.fmtTime(p.avgDur)}</text>
            </g>
          `;
        }).join('')}
      </svg>
    `;
  }

  // --------------------------------------------------------------------------
  // VIEW 2: 8.59M-Match Global Meta & Tier List (#/meta)
  // --------------------------------------------------------------------------
  function renderMeta(container) {
    injectStyles();
    const meta = DC.meta;
    const gs = (meta && meta.global_stats) || null;
    const trend = (meta && meta.daily_trend) || [];
    const comps = (meta && meta.comp_meta) || [];
    const speedruns = (meta && meta.speedruns) || [];

    const allRanked = computeRankedHeroes();
    const tierCounts = { 'S+': 0, 'S': 0, 'A': 0, 'B': 0, 'C': 0 };
    allRanked.forEach((r) => { tierCounts[r.tier] = (tierCounts[r.tier] || 0) + 1; });

    // Filter Heroes
    const ql = metaState.query.trim().toLowerCase();
    let list = allRanked.filter((r) => {
      if (metaState.role !== 'all' && !r.roles.has(metaState.role)) return false;
      if (metaState.unlock === 'free' && !r.hero.isFree) return false;
      if (metaState.unlock === 'cog' && r.hero.isFree) return false;
      if (metaState.tierFilter !== 'all' && r.tier !== metaState.tierFilter) return false;
      if (ql) {
        const hay = `${r.hero.cn} ${r.hero.en} ${r.slug} ${(r.hero.aliases || []).join(' ')}`.toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });

    if (metaState.sort === 'tier') {
      list.sort((a, b) => a.compositeRank - b.compositeRank);
    } else if (metaState.sort === 'wr') {
      list.sort((a, b) => (b.wr || 0) - (a.wr || 0));
    } else if (metaState.sort === 'pr') {
      list.sort((a, b) => (b.pr || 0) - (a.pr || 0));
    } else if (metaState.sort === 'dur') {
      list.sort((a, b) => (a.avgDur || 99999) - (b.avgDur || 99999));
    }

    // Sort 4-hero comps
    const sortedComps = comps.slice().sort((a, b) => {
      if (metaState.compSort === 'matches') return Number(b.matches || 0) - Number(a.matches || 0);
      if (metaState.compSort === 'dur') return Number(a.avg_win_duration || 99999) - Number(b.avg_win_duration || 99999);
      return Number(b.winrate || 0) - Number(a.winrate || 0);
    });

    const minWrBar = 20;
    const maxWrBar = Math.max(42, ...allRanked.map((x) => x.wr || 35));

    container.innerHTML = `
      <!-- Header -->
      <div class="section-head">
        <div>
          <div class="section-kicker">GLOBAL META ANALYTICS · TRUE WIN/LOSS ENGINE</div>
          <h1 class="section-title">全服实时大数据与 31 英雄梯度榜</h1>
          <p class="section-sub">覆盖 ${gs ? DC.fmtCompact(gs.total_matches) : '859万+'} 局全服真实胜负统计（彻底消除“仅通关样本”幸存者偏差），含出装胜率与 40 万局 4 人阵容矩阵</p>
        </div>
        <div class="flex-wrap">
          ${gs ? `<span class="stat-chip text-gold">📊 7日对局 ${DC.fmtCompact(gs.total_matches)}</span>` : ''}
          ${gs ? `<span class="stat-chip text-emerald">🏆 累计通关 ${DC.fmtCompact(gs.total_wins)} (${Number(gs.clear_rate).toFixed(1)}%)</span>` : ''}
          ${meta && meta.updated_at ? `<span class="tag-pill">更新：${DC.timeAgo(meta.updated_at)}</span>` : '<span class="tag-pill text-amber">实时数据同步中…</span>'}
        </div>
      </div>

      <!-- 7-Day Global Clear Rate Trend Chart -->
      <section class="theater-frame mt-trend-card">
        <div class="flex-between" style="flex-wrap:wrap">
          <div>
            <h2 class="display-title" style="font-size:18px;color:var(--gold-bright)">近 7 日全服对局热度与通关率走势</h2>
            <p class="text-dim" style="margin:3px 0 0;font-size:12.5px">12 月 10 日疯魔高层补丁上线后，全服日对局量飙升至 163 万/日，真实通关率由 ~60% 断崖式下探至 ~32%</p>
          </div>
          <div class="mt-legend" style="margin:0">
            <span><i class="mt-legend-dot" style="background:#c084fc"></i>日对局量</span>
            <span><i class="mt-legend-dot" style="background:#f7dc94"></i>补丁前通关率</span>
            <span><i class="mt-legend-dot" style="background:#ff5c70"></i>疯魔补丁后通关率</span>
          </div>
        </div>
        <div class="mt-svg-wrap">
          ${renderTrendSvg(trend)}
        </div>
      </section>

      <!-- Real Data-Driven 31-Hero Tier List -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <div class="section-kicker">300,000+ TRUE WIN/LOSS HERO MATRIX</div>
            <h2 class="section-title">全 31 英雄真实胜率梯度与核心出装</h2>
            <p class="section-sub">综合梯度结合「真实胜率 72% + 对数出场率 28%」自动计算 · 点击任意装备图标即可展开递归合成树与宝石规则</p>
          </div>
          <div class="mt-tier-summary" id="mt-tier-pills" style="margin:0">
            <button type="button" class="pill-tab${metaState.tierFilter === 'all' ? ' is-active' : ''}" data-tier="all">全部 ${allRanked.length}</button>
            ${['S+', 'S', 'A', 'B', 'C'].map((t) => `
              <button type="button" class="pill-tab${metaState.tierFilter === t ? ' is-active' : ''}" data-tier="${t}">${t} (${tierCounts[t]})</button>
            `).join('')}
          </div>
        </div>

        <div class="filter-bar">
          <div class="pill-tabs" id="mt-role-tabs">
            ${ROLE_BUCKETS.map((rb) => `
              <button type="button" class="pill-tab${metaState.role === rb.key ? ' is-active' : ''}" data-role="${rb.key}">${rb.label}</button>
            `).join('')}
          </div>
          <div class="pill-tabs" id="mt-unlock-tabs">
            <button type="button" class="pill-tab${metaState.unlock === 'all' ? ' is-active' : ''}" data-unlock="all">全部解锁</button>
            <button type="button" class="pill-tab${metaState.unlock === 'free' ? ' is-active' : ''}" data-unlock="free">免费</button>
            <button type="button" class="pill-tab${metaState.unlock === 'cog' ? ' is-active' : ''}" data-unlock="cog">100齿轮</button>
          </div>
          <select id="mt-sort-select" class="dc-select" aria-label="排序方式">
            <option value="tier"${metaState.sort === 'tier' ? ' selected' : ''}>排序：综合梯度</option>
            <option value="wr"${metaState.sort === 'wr' ? ' selected' : ''}>排序：真实胜率</option>
            <option value="pr"${metaState.sort === 'pr' ? ' selected' : ''}>排序：出场率</option>
            <option value="dur"${metaState.sort === 'dur' ? ' selected' : ''}>排序：最快均时</option>
          </select>
          <input type="search" id="mt-search-input" class="dc-input" style="flex:1 1 160px;min-width:140px"
            placeholder="搜英雄或简称（火枪 / 电狗）…" value="${DC.esc(metaState.query)}">
        </div>

        <div class="mt-hero-rows">
          ${list.length ? list.map((r) => {
            const h = r.hero;
            const attr = DC.ATTR_META[h.primary_attr] || DC.ATTR_META.all;
            const wrPct = r.wr !== null ? r.wr : 0;
            const barFill = r.wr !== null ? Math.max(8, Math.min(100, ((wrPct - minWrBar) / (maxWrBar - minWrBar)) * 100)) : 50;
            const barGrad = wrColorClass(r.wr) === 'hm-wr-high'
              ? 'linear-gradient(90deg,#10b981,#34d399)'
              : wrColorClass(r.wr) === 'hm-wr-mid'
                ? 'linear-gradient(90deg,#d99b26,#f7dc94)'
                : 'linear-gradient(90deg,#b91c1c,#ff5c70)';
            const top5 = (r.topItems || []).slice(0, 5);
            return `
              <div class="mt-hero-row">
                <div class="mt-tier-col">
                  <span class="tier-badge ${r.tierCls}">${r.tier}</span>
                </div>
                <div class="mt-hero-id">
                  <a href="#/hero/${DC.esc(h.slug)}" ${DC.tipAttrs('hero', h.slug)}>
                    <img class="mt-hero-thumb" src="${DC.esc(h.vert_icon || h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy">
                  </a>
                  <div class="mt-hero-name-col">
                    <a href="#/hero/${DC.esc(h.slug)}" class="mt-hero-name" ${DC.tipAttrs('hero', h.slug)}>${DC.nameHtml(h)}</a>
                    <div class="mt-hero-tags">
                      <span class="attr-badge ${attr.cls}">${attr.short}</span>
                      ${h.isFree ? '<span class="unlock-badge is-free">免费</span>' : `<span class="unlock-badge is-cog">⚙${h.unlockCost}</span>`}
                    </div>
                  </div>
                </div>
                <div class="mt-metric-box">
                  <div class="mt-metric-val ${wrColorClass(r.wr)}">${r.wr !== null ? `${r.wr.toFixed(1)}%` : '—'}</div>
                  <div class="progress-bar"><div class="progress-fill" style="width:${barFill.toFixed(0)}%;background:${barGrad}"></div></div>
                  <div class="mt-metric-sub">真实胜率</div>
                </div>
                <div class="mt-metric-box">
                  <div class="mt-metric-val text-gold-bright">${r.pr !== null ? `${r.pr.toFixed(1)}%` : '—'}</div>
                  <div class="mt-metric-sub">${r.picks ? `${DC.fmtCompact(r.picks)} 场` : '出场率'}</div>
                </div>
                <div class="mt-metric-box">
                  <div class="mt-metric-val" style="font-size:14px">${r.avgDur ? DC.fmtTime(r.avgDur) : '—'}</div>
                  <div class="mt-metric-sub">平均通关</div>
                </div>
                <div class="mt-items-strip">
                  ${top5.length ? top5.map((ti) => {
                    const it = DC.itemById[ti.key];
                    const itemWr = normPct(ti.winrate);
                    if (!it) return '';
                    return `
                      <button type="button" class="mt-item-pill" data-open-recipe="${DC.esc(ti.key)}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', ti.key)}>
                        ${it.icon ? `<img src="${DC.esc(it.icon)}" alt="${DC.esc(it.cn)}" loading="lazy">` : ''}
                        <span class="mt-item-wr">${itemWr !== null ? `${itemWr.toFixed(0)}%` : '—'}</span>
                      </button>
                    `;
                  }).join('') : '<span class="text-muted" style="font-size:12px">出装样本同步中…</span>'}
                </div>
                <div class="mt-row-actions">
                  <a href="#/hero/${DC.esc(h.slug)}" class="btn-ghost btn-xs">详情</a>
                  <a href="#/builder/${DC.esc(h.slug)}" class="btn-gold btn-xs">去配装</a>
                </div>
              </div>
            `;
          }).join('') : `<div class="empty-state">没有符合筛选条件的英雄，试试清空搜索或切换职业分组。</div>`}
        </div>
      </section>

      <!-- Top 20 4-Hero Winning Comps Table -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <div class="section-kicker">400,000+ SQUAD TELEMETRY · TOP 20 COMPS</div>
            <h2 class="section-title">全服热门 4 人开黑高胜率阵容 Top 20</h2>
            <p class="section-sub">真实全服 4 人阵容胜率排行 · 一键载入「4人配阵」自动检查 10 件高难保命/光环装商店池覆盖</p>
          </div>
          <div class="pill-tabs" id="mt-comp-sort">
            <button type="button" class="pill-tab${metaState.compSort === 'wr' ? ' is-active' : ''}" data-csort="wr">按真实胜率</button>
            <button type="button" class="pill-tab${metaState.compSort === 'matches' ? ' is-active' : ''}" data-csort="matches">按热度场次</button>
            <button type="button" class="pill-tab${metaState.compSort === 'dur' ? ' is-active' : ''}" data-csort="dur">按最快均时</button>
          </div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:54px">排名</th>
                <th>4 人阵容搭配（悬停查看英雄 / 点击直达）</th>
                <th>对局样本</th>
                <th>真实胜率</th>
                <th>平均通关时长</th>
                <th style="text-align:right">配阵协同分析</th>
              </tr>
            </thead>
            <tbody>
              ${sortedComps.length ? sortedComps.slice(0, 20).map((c, idx) => {
                const slugs = (c.slugs || (c.hero_ids || []).map((id) => DC.HERO_ID_TO_SLUG[id])).filter((s) => DC.heroBySlug[s]);
                const wr = normPct(c.winrate);
                const wrBarW = wr !== null ? Math.max(10, Math.min(100, ((wr - 20) / 28) * 100)) : 50;
                return `
                  <tr>
                    <td><span class="hm-rank-num${idx < 3 ? ` r${idx + 1}` : ''}">${idx + 1}</span></td>
                    <td>
                      <div class="flex-wrap" style="gap:8px">
                        ${slugs.map((s) => {
                          const h = DC.heroBySlug[s];
                          return `
                            <a href="#/hero/${DC.esc(s)}" class="item-chip" style="padding:3px 8px 3px 4px" ${DC.tipAttrs('hero', s)}>
                              <img src="${DC.esc(h.icon)}" alt="${DC.esc(h.cn)}" style="width:24px;height:24px;border-radius:5px" loading="lazy">
                              <span>${DC.esc(h.cn)}</span>
                            </a>
                          `;
                        }).join('')}
                      </div>
                    </td>
                    <td>
                      <div style="font-weight:700">${DC.fmtNum(c.matches)} 局</div>
                      <div class="text-muted" style="font-size:11px">${DC.fmtNum(c.wins)} 胜</div>
                    </td>
                    <td style="min-width:128px">
                      <div class="hm-wr-val ${wrColorClass(wr)}">${wr !== null ? `${wr.toFixed(2)}%` : '—'}</div>
                      <div class="progress-bar" style="margin-top:4px;max-width:110px">
                        <div class="progress-fill" style="width:${wrBarW.toFixed(0)}%"></div>
                      </div>
                    </td>
                    <td><strong>${DC.fmtTime(c.avg_win_duration)}</strong></td>
                    <td style="text-align:right">
                      <button type="button" class="btn-gold btn-xs" data-load-comp="${DC.esc(slugs.join(','))}">载入配阵分析 →</button>
                    </td>
                  </tr>
                `;
              }).join('') : `<tr><td colspan="6" style="text-align:center;padding:28px" class="text-dim">正在拉取全服 4 人阵容大数据…</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Top 20 Verified Speedruns Strip -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <div class="section-kicker">VERIFIED GLOBAL SPEEDRUNS · TOP 20</div>
            <h2 class="section-title">全服最速通关纪录榜 Top 20</h2>
            <p class="section-sub">经 Valve 对局校验的最速 4 人通关记录 · 支持一键复制 Match ID 或直达榜单导入详细战报</p>
          </div>
          <a href="#/leaderboard" class="btn-ghost btn-sm">前往完整疯魔榜单 →</a>
        </div>

        <div class="mt-sr-grid">
          ${speedruns.length ? speedruns.slice(0, 20).map((sr, i) => {
            const slugs = (sr.slugs || (sr.hero_ids || []).map((id) => DC.HERO_ID_TO_SLUG[id])).filter((s) => DC.heroBySlug[s]);
            return `
              <div class="mt-sr-card">
                <div class="mt-sr-left">
                  <span class="hm-rank-num${i < 3 ? ` r${i + 1}` : ''}">${i + 1}</span>
                  <span class="mt-sr-dur">${DC.esc(sr.duration_str || DC.fmtTime(sr.duration_sec))}</span>
                  <div class="hm-comp-avatars">
                    ${slugs.map((s) => {
                      const h = DC.heroBySlug[s];
                      return `<a href="#/hero/${DC.esc(s)}" ${DC.tipAttrs('hero', s)}><img class="hm-comp-av" style="width:30px;height:30px" src="${DC.esc(h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy"></a>`;
                    }).join('')}
                  </div>
                </div>
                <div class="mt-sr-right">
                  <span class="text-muted" style="font-size:11.5px;white-space:nowrap">${DC.esc(sr.date || '')}</span>
                  <button type="button" class="btn-ghost btn-xs" data-copy-match="${DC.esc(sr.match_id)}" title="复制对局号 ${DC.esc(sr.match_id)}">#${DC.esc(String(sr.match_id).slice(-5))}</button>
                  <a href="#/leaderboard?import=${DC.esc(sr.match_id)}" class="btn-gold btn-xs">战报 →</a>
                </div>
              </div>
            `;
          }).join('') : `<div class="empty-state" style="grid-column:1/-1">正在拉取全服最速通关纪录…</div>`}
        </div>
      </section>
    `;

    // Bind Meta View Events
    const roleTabs = container.querySelector('#mt-role-tabs');
    if (roleTabs) {
      roleTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-role]');
        if (!btn) return;
        metaState.role = btn.getAttribute('data-role') || 'all';
        renderMeta(container);
      });
    }
    const unlockTabs = container.querySelector('#mt-unlock-tabs');
    if (unlockTabs) {
      unlockTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-unlock]');
        if (!btn) return;
        metaState.unlock = btn.getAttribute('data-unlock') || 'all';
        renderMeta(container);
      });
    }
    const tierPills = container.querySelector('#mt-tier-pills');
    if (tierPills) {
      tierPills.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tier]');
        if (!btn) return;
        metaState.tierFilter = btn.getAttribute('data-tier') || 'all';
        renderMeta(container);
      });
    }
    const sortSel = container.querySelector('#mt-sort-select');
    if (sortSel) {
      sortSel.addEventListener('change', () => {
        metaState.sort = sortSel.value;
        renderMeta(container);
      });
    }
    const searchInput = container.querySelector('#mt-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        metaState.query = searchInput.value;
        const pos = searchInput.selectionStart;
        renderMeta(container);
        const nextInput = container.querySelector('#mt-search-input');
        if (nextInput) {
          nextInput.focus();
          if (pos !== null) nextInput.setSelectionRange(pos, pos);
        }
      });
    }
    const compSort = container.querySelector('#mt-comp-sort');
    if (compSort) {
      compSort.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-csort]');
        if (!btn) return;
        metaState.compSort = btn.getAttribute('data-csort') || 'wr';
        renderMeta(container);
      });
    }

    container.querySelectorAll('[data-load-comp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slugs = (btn.getAttribute('data-load-comp') || '').split(',').filter(Boolean);
        loadCompAndNavigate(slugs);
      });
    });

    container.querySelectorAll('[data-copy-match]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mid = btn.getAttribute('data-copy-match');
        if (!mid) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(mid).then(() => DC.toast(`已复制对局号 ${mid}`, 'success')).catch(() => DC.toast(`对局号：${mid}`, 'info'));
        } else {
          DC.toast(`对局号：${mid}`, 'info');
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // Register Views & Live Meta Auto-Hydration
  // --------------------------------------------------------------------------
  function init() {
    if (!window.DC) return;
    DC.registerView('home', renderHome);
    DC.registerView('meta', renderMeta);

    window.addEventListener('dc:meta-ready', () => {
      if (DC.state.route === 'home' || DC.state.route === 'meta') {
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
