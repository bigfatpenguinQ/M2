/* ============================================================================
   Dota 2 Midway of Madness — #/lfg 同层冲层开黑大厅 + 7天固排通讯录
   dota2midway.site · js/views_lfg.js
   Registers: 'lfg'
   ============================================================================ */
(function () {
  'use strict';

  const KOOK_URL = 'https://kook.vip/0sAFQF';
  const KOOK_ID = '43627612';
  const OWNER_STEAM_ID = '359749304';

  const LS_MY_DIFF = 'dc_lfg_my_diff_v1';
  const LS_PROFILE = 'dc_lfg_profile_v1';
  const LS_ROOM_TOKENS = 'dc_lfg_room_tokens_v1';
  const LS_CARD_TOKENS = 'dc_lfg_card_tokens_v1';
  const LS_WATCH_TOKENS = 'dc_lfg_watch_tokens_v1';
  const LS_PINGED_ROOMS = 'dc_lfg_pinged_rooms_v1';

  const SERVERS = [
    '完美世界国服',
    '东南亚 SEA',
    '日服·港服',
    '欧美服',
  ];

  const BOSS_TARGETS = [
    '全程通杀 (Act 3 终极Boss)',
    '高难首通冲层',
    'Act 2 稳步推图',
    '速通冲榜',
    'Act 1 刷齿轮/熟悉机制',
  ];

  const ROLE_OPTIONS = [
    '前排坦克',
    'Boss主C',
    '清波炮台',
    '保命奶辅',
    '任意补位',
  ];

  const PLAY_HOUR_PRESETS = [
    '工作日晚 20:00–24:00',
    '周末全天',
    '深夜冲层 23:00–03:00',
    '白天在线 10:00–18:00',
    '灵活可约',
  ];

  const QUICK_DIFFS = [6, 10, 14, 16, 20, 25];

  function readLS(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeLS(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore private mode / storage quota errors
    }
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function toMs(ts) {
    if (!ts) return 0;
    if (typeof ts === 'number') {
      return ts < 1e12 ? ts * 1000 : ts;
    }
    const asNum = Number(ts);
    if (!Number.isNaN(asNum) && /^\d+(\.\d+)?$/.test(String(ts).trim())) {
      return asNum < 1e12 ? asNum * 1000 : asNum;
    }
    const parsed = Date.parse(String(ts));
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  function parseListField(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val.map((x) => String(x || '').trim()).filter(Boolean);
    const s = String(val).trim();
    if (!s) return [];
    if (s.startsWith('[')) {
      try {
        const arr = JSON.parse(s);
        if (Array.isArray(arr)) return arr.map((x) => String(x || '').trim()).filter(Boolean);
      } catch {
        // fallback split
      }
    }
    return s.split(/[,，、/|]+/).map((x) => x.trim()).filter(Boolean);
  }

  function parseHeroSlugs(val) {
    const raw = parseListField(val);
    const out = [];
    raw.forEach((item) => {
      let slug = item;
      if (/^\d+$/.test(item) && DC.HERO_ID_TO_SLUG[Number(item)]) {
        slug = DC.HERO_ID_TO_SLUG[Number(item)];
      }
      if (DC.heroBySlug[slug] && !out.includes(slug)) {
        out.push(slug);
      }
    });
    return out;
  }

  function remainingMinutes(expiresAt, nowRef) {
    const expMs = toMs(expiresAt);
    const nowMs = nowRef ? toMs(nowRef) : Date.now();
    if (!expMs) return null;
    return Math.max(0, Math.ceil((expMs - nowMs) / 60000));
  }

  function remainingDaysLabel(expiresAt, nowRef) {
    const expMs = toMs(expiresAt);
    const nowMs = nowRef ? toMs(nowRef) : Date.now();
    if (!expMs) return '7天有效';
    const diffMs = Math.max(0, expMs - nowMs);
    const hours = Math.ceil(diffMs / 3600000);
    if (hours <= 24) return `剩余 ${Math.max(1, hours)} 小时`;
    const days = Math.ceil(hours / 24);
    return `剩余 ${days} 天`;
  }

  function renderVoiceBadge(voiceStr) {
    const text = String(voiceStr || '').trim();
    if (!text) return '<span class="lfg-meta-pill">🔇 队内打字/未填语音</span>';
    if (text.includes(KOOK_ID) || /kook\.vip/i.test(text)) {
      return `<a href="${KOOK_URL}" target="_blank" rel="noopener" class="lfg-meta-pill is-kook" title="点击直达 M2 KOOK 语音频道">🎧 ${DC.esc(text)} ↗</a>`;
    }
    return `<span class="lfg-meta-pill">🎙️ ${DC.esc(text)}</span>`;
  }

  function renderHeroAvatars(slugs, maxCount = 4) {
    if (!slugs.length) return '';
    return `<div class="lfg-hero-strip">${slugs.slice(0, maxCount).map((slug) => {
      const h = DC.heroBySlug[slug];
      if (!h) return '';
      const src = String(h.vert_icon || h.icon || '').trim();
      return `<a href="#/hero/${DC.esc(slug)}" class="lfg-hero-mini" ${DC.tipAttrs('hero', slug)} title="${DC.esc(h.cn)}">
        ${src ? `<img src="${DC.esc(src)}" alt="${DC.esc(h.cn)}" loading="lazy">` : ''}
        <span>${DC.esc(h.cn)}</span>
      </a>`;
    }).join('')}</div>`;
  }

  // --------------------------------------------------------------------------
  // Scoped Styles (injected once using theater.css CSS variables)
  // --------------------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById('dc-style-lfg')) return;
    const style = document.createElement('style');
    style.id = 'dc-style-lfg';
    style.textContent = `
      /* ===== LFG Hero Stage ===== */
      #view-lfg .lfg-hero {
        padding: 24px 26px 20px;
        margin-bottom: 18px;
        background:
          radial-gradient(ellipse 80% 90% at 15% 0%, rgba(16, 185, 129, 0.16) 0%, transparent 62%),
          radial-gradient(ellipse 75% 80% at 88% 10%, rgba(229, 193, 107, 0.15) 0%, transparent 60%),
          linear-gradient(180deg, rgba(28, 19, 44, 0.96) 0%, rgba(15, 10, 25, 0.98) 100%);
        border: 1px solid rgba(229, 193, 107, 0.36);
      }
      #view-lfg .lfg-hero-top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
      }
      #view-lfg .lfg-kicker {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--emerald);
        margin-bottom: 5px;
      }
      #view-lfg .lfg-live-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--emerald);
        box-shadow: 0 0 10px var(--emerald);
        display: inline-block;
        animation: lfgPulse 2s infinite;
      }
      @keyframes lfgPulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.45; transform: scale(0.8); }
      }
      #view-lfg .lfg-title {
        font-family: var(--font-display);
        font-size: clamp(22px, 2.8vw, 30px);
        font-weight: 800;
        color: var(--gold-bright);
        line-height: 1.2;
      }
      #view-lfg .lfg-sub {
        margin: 6px 0 0;
        font-size: 13.5px;
        color: var(--text-dim);
        max-width: 720px;
      }
      #view-lfg .lfg-hero-stats {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
      }
      #view-lfg .lfg-stat-box {
        padding: 8px 13px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.68);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 1px;
        min-width: 96px;
      }
      #view-lfg .lfg-stat-k {
        font-size: 11px;
        color: var(--text-muted);
      }
      #view-lfg .lfg-stat-v {
        font-family: var(--font-display);
        font-size: 18px;
        font-weight: 800;
        color: var(--gold-bright);
        font-variant-numeric: tabular-nums;
      }
      #view-lfg .lfg-hot-floors {
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1px solid var(--border-subtle);
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 7px;
      }
      #view-lfg .lfg-hot-label {
        font-size: 12px;
        font-weight: 700;
        color: var(--text-dim);
        margin-right: 4px;
      }
      #view-lfg .lfg-floor-chip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid rgba(229, 193, 107, 0.34);
        background: rgba(229, 193, 107, 0.1);
        color: var(--gold-bright);
        font-size: 12px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        transition: all 0.15s ease;
      }
      #view-lfg .lfg-floor-chip:hover,
      #view-lfg .lfg-floor-chip.is-active {
        color: #160d20;
        background: linear-gradient(135deg, var(--gold-bright), var(--gold));
        border-color: var(--gold-bright);
      }

      /* ===== Radar Control Bar ===== */
      #view-lfg .lfg-radar-bar {
        padding: 16px 18px;
        margin-bottom: 18px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      #view-lfg .lfg-radar-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px 14px;
      }
      #view-lfg .lfg-radar-group {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
      }
      #view-lfg .lfg-field-label {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--gold);
        white-space: nowrap;
      }
      #view-lfg .lfg-check {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 10px;
        border-radius: var(--radius-xs);
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid var(--border);
        font-size: 12.5px;
        font-weight: 600;
        color: var(--text-dim);
        cursor: pointer;
        user-select: none;
      }
      #view-lfg .lfg-check input {
        accent-color: var(--gold);
        width: 15px;
        height: 15px;
        cursor: pointer;
      }
      #view-lfg .lfg-check.is-on {
        color: var(--emerald);
        border-color: rgba(52, 211, 153, 0.42);
        background: rgba(16, 185, 129, 0.1);
      }

      /* ===== Collapsible Publish Form ===== */
      #view-lfg .lfg-form-panel {
        padding: 20px;
        margin-bottom: 20px;
        border: 1px solid rgba(229, 193, 107, 0.48);
        background: linear-gradient(180deg, rgba(35, 23, 56, 0.96), rgba(18, 12, 31, 0.98));
        box-shadow: var(--shadow-elev), var(--shadow-gold-glow);
      }
      #view-lfg .lfg-form-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px 14px;
        margin-top: 14px;
      }
      #view-lfg .lfg-fitem {
        display: flex;
        flex-direction: column;
        gap: 5px;
        min-width: 0;
      }
      #view-lfg .lfg-fitem.span-2 { grid-column: span 2; }
      #view-lfg .lfg-fitem.span-3 { grid-column: 1 / -1; }
      #view-lfg .lfg-flabel {
        font-size: 12px;
        font-weight: 700;
        color: var(--text-dim);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      #view-lfg .lfg-flabel .req { color: var(--crimson-bright); }
      #view-lfg .lfg-fitem .dc-input,
      #view-lfg .lfg-fitem .dc-select {
        width: 100%;
      }
      #view-lfg .lfg-voice-row {
        display: flex;
        gap: 6px;
        align-items: center;
      }
      #view-lfg .lfg-voice-row .dc-input {
        flex: 1;
        min-width: 0;
      }
      #view-lfg .lfg-chip-group {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      #view-lfg .lfg-choice-chip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 11px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.04);
        color: var(--text-dim);
        font-size: 12px;
        font-weight: 600;
        transition: all 0.14s ease;
      }
      #view-lfg .lfg-choice-chip:hover {
        border-color: var(--border-strong);
        color: var(--text);
      }
      #view-lfg .lfg-choice-chip.is-selected {
        color: #160d20;
        background: linear-gradient(135deg, var(--gold-bright), var(--gold));
        border-color: var(--gold-bright);
      }
      #view-lfg .lfg-hero-picker {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        max-height: 156px;
        overflow-y: auto;
        padding: 8px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.65);
        border: 1px solid var(--border);
      }
      #view-lfg .lfg-hpick-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 8px 3px 4px;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: rgba(255, 255, 255, 0.035);
        color: var(--text-dim);
        font-size: 11.5px;
        font-weight: 600;
        transition: all 0.14s ease;
      }
      #view-lfg .lfg-hpick-btn img {
        width: 22px;
        height: 22px;
        border-radius: 5px;
        object-fit: cover;
      }
      #view-lfg .lfg-hpick-btn:hover {
        border-color: var(--border-strong);
        color: var(--text);
      }
      #view-lfg .lfg-hpick-btn.is-selected {
        color: var(--gold-bright);
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.18);
        box-shadow: 0 0 10px rgba(229, 193, 107, 0.25);
      }
      #view-lfg .lfg-form-foot {
        margin-top: 16px;
        padding-top: 14px;
        border-top: 1px solid var(--border-subtle);
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
      }

      /* ===== Zone Headers & Room Grid ===== */
      #view-lfg .lfg-zone {
        margin-bottom: 24px;
      }
      #view-lfg .lfg-zone-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        margin-bottom: 12px;
      }
      #view-lfg .lfg-zone-title {
        font-family: var(--font-display);
        font-size: 17px;
        font-weight: 700;
        color: var(--text);
        display: flex;
        align-items: center;
        gap: 8px;
      }
      #view-lfg .lfg-zone-title.is-exact { color: var(--gold-bright); }
      #view-lfg .lfg-zone-title.is-near  { color: var(--cyan); }
      #view-lfg .lfg-cards-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
      }

      /* ===== Room Card & Player Card ===== */
      #view-lfg .lfg-card {
        display: flex;
        flex-direction: column;
        gap: 11px;
        padding: 16px 18px;
        border-radius: var(--radius-md);
        background: linear-gradient(165deg, rgba(31, 21, 50, 0.94), rgba(17, 11, 29, 0.98));
        border: 1px solid var(--border);
        box-shadow: var(--shadow-card);
        min-width: 0;
        transition: border-color 0.18s ease, transform 0.18s var(--ease-out), box-shadow 0.18s ease;
      }
      #view-lfg .lfg-card:hover {
        border-color: var(--border-strong);
        transform: translateY(-2px);
        box-shadow: var(--shadow-elev);
      }
      #view-lfg .lfg-card.is-exact-match {
        border-color: rgba(229, 193, 107, 0.52);
        box-shadow: var(--shadow-card), 0 0 18px rgba(229, 193, 107, 0.12);
      }
      #view-lfg .lfg-card.is-full {
        opacity: 0.72;
        border-color: rgba(255, 255, 255, 0.1);
      }
      #view-lfg .lfg-card-top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
      }
      #view-lfg .lfg-card-head-left {
        display: flex;
        align-items: center;
        gap: 11px;
        min-width: 0;
        flex: 1;
      }
      #view-lfg .lfg-diff-badge {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-width: 66px;
        padding: 6px 10px;
        border-radius: var(--radius-sm);
        background: linear-gradient(145deg, rgba(247, 220, 148, 0.2), rgba(229, 193, 107, 0.08));
        border: 1.5px solid rgba(247, 220, 148, 0.58);
        color: var(--gold-bright);
        flex-shrink: 0;
        line-height: 1.1;
      }
      #view-lfg .lfg-diff-num {
        font-family: var(--font-display);
        font-size: 18px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }
      #view-lfg .lfg-diff-flex {
        margin-top: 2px;
        font-size: 10px;
        font-weight: 700;
        color: var(--text-dim);
        white-space: nowrap;
      }
      #view-lfg .lfg-host-meta {
        min-width: 0;
        flex: 1;
      }
      #view-lfg .lfg-host-name {
        font-size: 15.5px;
        font-weight: 700;
        color: var(--text);
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        line-height: 1.3;
      }
      #view-lfg .lfg-verified-badge {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        color: #ecfdf5;
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.34), rgba(229, 193, 107, 0.24));
        border: 1px solid rgba(52, 211, 153, 0.58);
        white-space: nowrap;
      }
      #view-lfg .lfg-owner-tag {
        display: inline-flex;
        align-items: center;
        padding: 1px 6px;
        border-radius: 5px;
        font-size: 10px;
        font-weight: 700;
        color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.16);
        border: 1px solid rgba(229, 193, 107, 0.42);
      }
      #view-lfg .lfg-sub-line {
        margin-top: 3px;
        font-size: 12px;
        color: var(--text-muted);
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
      }

      /* 4-Dot Slot Meter */
      #view-lfg .lfg-slots-box {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 4px;
        flex-shrink: 0;
      }
      #view-lfg .lfg-dots {
        display: flex;
        align-items: center;
        gap: 5px;
      }
      #view-lfg .lfg-dot {
        width: 11px;
        height: 11px;
        border-radius: 50%;
        border: 1.5px solid rgba(229, 193, 107, 0.45);
        background: rgba(255, 255, 255, 0.06);
      }
      #view-lfg .lfg-dot.is-filled {
        background: var(--emerald);
        border-color: #6ee7b7;
        box-shadow: 0 0 8px rgba(52, 211, 153, 0.65);
      }
      #view-lfg .lfg-slot-label {
        font-size: 11.5px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: var(--emerald);
      }
      #view-lfg .lfg-slot-label.is-full {
        color: var(--text-muted);
      }

      /* Hero Mini Avatars Strip */
      #view-lfg .lfg-hero-strip {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 7px;
      }
      #view-lfg .lfg-hero-mini {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 8px 3px 3px;
        border-radius: 8px;
        background: rgba(11, 7, 18, 0.64);
        border: 1px solid rgba(229, 193, 107, 0.24);
        color: var(--text);
        font-size: 11.5px;
        font-weight: 600;
        transition: border-color 0.15s ease;
      }
      #view-lfg .lfg-hero-mini:hover {
        border-color: var(--gold-bright);
        color: var(--gold-bright);
      }
      #view-lfg .lfg-hero-mini img {
        width: 24px;
        height: 31px;
        border-radius: 5px;
        object-fit: cover;
        object-position: center top;
        border: 1px solid rgba(229, 193, 107, 0.35);
      }

      /* Pills & Note */
      #view-lfg .lfg-meta-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }
      #view-lfg .lfg-meta-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 600;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.09);
        color: var(--text-dim);
      }
      #view-lfg .lfg-meta-pill.is-role {
        color: var(--amber);
        background: var(--amber-soft);
        border-color: rgba(251, 191, 36, 0.36);
      }
      #view-lfg .lfg-meta-pill.is-kook {
        color: #a7f3d0;
        background: rgba(16, 185, 129, 0.14);
        border-color: rgba(52, 211, 153, 0.45);
      }
      #view-lfg .lfg-meta-pill.is-kook:hover {
        color: #ffffff;
        background: rgba(16, 185, 129, 0.28);
        border-color: var(--emerald);
      }
      #view-lfg .lfg-meta-pill.is-time {
        color: var(--cyan);
        background: var(--cyan-soft);
        border-color: rgba(56, 217, 245, 0.32);
      }
      #view-lfg .lfg-note {
        padding: 8px 11px;
        border-radius: var(--radius-xs);
        background: rgba(11, 7, 18, 0.56);
        border-left: 3px solid rgba(229, 193, 107, 0.45);
        color: var(--text-dim);
        font-size: 12.5px;
        line-height: 1.5;
        word-break: break-word;
      }

      /* Card Actions & Host Bar */
      #view-lfg .lfg-card-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 7px;
        margin-top: auto;
        padding-top: 6px;
        border-top: 1px solid var(--border-subtle);
      }
      #view-lfg .lfg-host-controls {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        padding: 8px 10px;
        border-radius: var(--radius-xs);
        background: rgba(229, 193, 107, 0.08);
        border: 1px dashed rgba(229, 193, 107, 0.36);
      }
      #view-lfg .lfg-host-controls-lbl {
        font-size: 11px;
        font-weight: 700;
        color: var(--gold);
        margin-right: 2px;
      }

      /* 7-Day Card Diff Pill */
      #view-lfg .lfg-progress-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: var(--radius-xs);
        background: linear-gradient(135deg, rgba(229, 193, 107, 0.16), rgba(56, 217, 245, 0.1));
        border: 1px solid rgba(229, 193, 107, 0.42);
        font-size: 12.5px;
        font-weight: 800;
        color: var(--gold-bright);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }

      /* Empty State */
      #view-lfg .lfg-empty-box {
        padding: 28px 20px;
        border-radius: var(--radius-md);
        border: 1px dashed rgba(229, 193, 107, 0.34);
        background: linear-gradient(160deg, rgba(28, 19, 44, 0.72), rgba(15, 10, 26, 0.85));
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      #view-lfg .lfg-empty-title {
        font-family: var(--font-display);
        font-size: 17px;
        font-weight: 700;
        color: var(--gold-bright);
      }
      #view-lfg .lfg-empty-sub {
        font-size: 13px;
        color: var(--text-dim);
        max-width: 540px;
      }
      #view-lfg .lfg-empty-btns {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 10px;
        margin-top: 4px;
      }

      /* Community Direct Sub-Tab */
      #view-lfg .lfg-comm-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
      }
      #view-lfg .lfg-comm-card {
        padding: 22px 20px;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 12px;
      }
      #view-lfg .lfg-comm-qr-wrap {
        padding: 10px;
        border-radius: 16px;
        background: #ffffff;
        border: 2px solid rgba(229, 193, 107, 0.65);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);
        cursor: pointer;
        transition: transform 0.18s var(--ease-out);
      }
      #view-lfg .lfg-comm-qr-wrap:hover {
        transform: scale(1.03);
      }
      #view-lfg .lfg-comm-qr-wrap img {
        width: 200px;
        height: 200px;
        border-radius: 8px;
        object-fit: contain;
      }
      #view-lfg .lfg-comm-big-ico {
        width: 68px;
        height: 68px;
        border-radius: 18px;
        display: grid;
        place-items: center;
        font-size: 32px;
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(229, 193, 107, 0.14));
        border: 1px solid rgba(52, 211, 153, 0.45);
      }
      #view-lfg .lfg-guide-steps {
        margin-top: 18px;
        padding: 20px 22px;
      }
      #view-lfg .lfg-steps-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
        margin-top: 14px;
      }
      #view-lfg .lfg-step-box {
        padding: 14px 15px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.62);
        border: 1px solid var(--border);
      }
      #view-lfg .lfg-step-num {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: linear-gradient(135deg, var(--gold-bright), var(--gold));
        color: #160d20;
        font-size: 12px;
        font-weight: 800;
        margin-right: 7px;
      }

      /* Responsive */
      @media (max-width: 1024px) {
        #view-lfg .lfg-form-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        #view-lfg .lfg-fitem.span-2 { grid-column: 1 / -1; }
        #view-lfg .lfg-comm-grid { grid-template-columns: minmax(0, 1fr); }
        #view-lfg .lfg-steps-grid { grid-template-columns: minmax(0, 1fr); }
      }
      @media (max-width: 860px) {
        #view-lfg .lfg-cards-grid { grid-template-columns: minmax(0, 1fr); }
      }
      @media (max-width: 640px) {
        #view-lfg .lfg-hero { padding: 16px 14px; }
        #view-lfg .lfg-radar-bar { padding: 14px; }
        #view-lfg .lfg-form-panel { padding: 14px; }
        #view-lfg .lfg-form-grid { grid-template-columns: minmax(0, 1fr); }
        #view-lfg .lfg-card { padding: 14px; }
        #view-lfg .lfg-card-actions > * { flex: 1 1 auto; justify-content: center; }
        #view-lfg .lfg-voice-row { flex-direction: column; align-items: stretch; }
        #view-lfg .lfg-sub-sep { display: none; }
        #view-lfg .lfg-sub-line { gap: 4px 10px; }
        #view-lfg .lfg-smart-bar { padding: 14px; }
        #view-lfg .lfg-smart-input-row { flex-direction: column; align-items: stretch; }
        #view-lfg .lfg-smart-result-head { flex-direction: column; align-items: flex-start; }
      }

      /* ===== Steam ID Auto-Detect & Persistent Tracking Bar ===== */
      #view-lfg .lfg-smart-bar {
        padding: 18px 20px;
        margin-bottom: 18px;
        background:
          radial-gradient(ellipse 65% 110% at 6% 0%, rgba(56, 189, 248, 0.14) 0%, transparent 62%),
          radial-gradient(ellipse 60% 100% at 95% 100%, rgba(16, 185, 129, 0.12) 0%, transparent 60%),
          linear-gradient(180deg, rgba(24, 17, 39, 0.96) 0%, rgba(15, 10, 26, 0.98) 100%);
        border: 1px solid rgba(56, 189, 248, 0.34);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      #view-lfg .lfg-smart-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      #view-lfg .lfg-smart-title {
        font-family: var(--font-display);
        font-size: 15.5px;
        font-weight: 800;
        color: var(--gold-bright);
        display: flex;
        align-items: center;
        gap: 7px;
      }
      #view-lfg .lfg-smart-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 700;
        background: rgba(56, 189, 248, 0.12);
        border: 1px solid rgba(56, 189, 248, 0.36);
        color: #7dd3fc;
      }
      #view-lfg .lfg-smart-badge.is-tracked {
        background: rgba(16, 185, 129, 0.14);
        border-color: rgba(16, 185, 129, 0.42);
        color: #6ee7b7;
      }
      #view-lfg .lfg-smart-input-row {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
      #view-lfg .lfg-smart-input-row .dc-input {
        flex: 1 1 260px;
        min-width: 0;
      }
      #view-lfg .lfg-smart-result {
        padding: 14px 16px;
        border-radius: var(--radius-sm);
        background: rgba(10, 7, 19, 0.72);
        border: 1px solid rgba(229, 193, 107, 0.24);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      #view-lfg .lfg-smart-result-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      #view-lfg .lfg-smart-user {
        display: flex;
        align-items: center;
        gap: 11px;
        min-width: 0;
      }
      #view-lfg .lfg-smart-avatar {
        width: 44px;
        height: 44px;
        border-radius: 9px;
        border: 1px solid rgba(229, 193, 107, 0.45);
        object-fit: cover;
        flex-shrink: 0;
        background: rgba(255, 255, 255, 0.05);
      }
      #view-lfg .lfg-smart-floor-box {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        padding: 8px 11px;
        border-radius: var(--radius-sm);
        background: rgba(229, 193, 107, 0.08);
        border: 1px solid rgba(229, 193, 107, 0.28);
      }
      #view-lfg .lfg-smart-hint {
        padding: 9px 12px;
        border-radius: var(--radius-sm);
        font-size: 12.5px;
        line-height: 1.5;
        background: rgba(245, 158, 11, 0.1);
        border: 1px solid rgba(245, 158, 11, 0.34);
        color: #fde68a;
      }
      #view-lfg .lfg-smart-hint.is-ok {
        background: rgba(16, 185, 129, 0.1);
        border-color: rgba(16, 185, 129, 0.32);
        color: #a7f3d0;
      }
      #view-lfg .lfg-smart-watch-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        padding-top: 10px;
        border-top: 1px solid var(--border-subtle);
      }
      #view-lfg .lfg-smart-match-strip {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        padding: 10px 12px;
        border-radius: var(--radius-sm);
        background: rgba(56, 189, 248, 0.08);
        border: 1px solid rgba(56, 189, 248, 0.26);
      }
      #view-lfg .lfg-autotrack-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        background: rgba(56, 189, 248, 0.13);
        border: 1px solid rgba(56, 189, 248, 0.36);
        color: #7dd3fc;
      }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // State
  // --------------------------------------------------------------------------
  const savedProfile = readLS(LS_PROFILE, {}) || {};
  const savedDiff = readLS(LS_MY_DIFF, 'all');

  const state = {
    subtab: 'rooms', // 'rooms' | 'cards' | 'community'
    myDiff: savedDiff === 'all' ? 'all' : clamp(Number(savedDiff) || 16, 1, 999),

    // Rooms filter
    roomServer: 'all',
    onlyOpen: true,
    autoRefresh: true,
    showRoomForm: false,

    // Rooms data
    rooms: [],
    roomsNow: null,
    roomsTotal: 0,
    roomsOpenCount: 0,
    countsByDiff: {},
    roomsLoading: false,
    roomsError: '',
    roomsLoadedOnce: false,

    // Room form draft
    rf: {
      host_name: savedProfile.nickname || '',
      steam_friend_id: savedProfile.steam_friend_id || '',
      difficulty: savedDiff === 'all' ? 16 : clamp(Number(savedDiff) || 16, 1, 999),
      diff_flex: 1,
      slots_filled: 1,
      server: savedProfile.server || SERVERS[0],
      boss_target: BOSS_TARGETS[0],
      needed_roles: ['前排坦克', 'Boss主C'],
      heroes: [],
      voice_tool: savedProfile.voice_tool || `KOOK ${KOOK_ID}`,
      note: '',
      submitting: false,
    },

    // Cards filter
    cardRange: 'all', // 'all' | 'around' | '1-5' | '6-10' | '11-15' | '16-20' | '21+'
    cardServer: 'all',
    cardHours: 'all',
    cardQuery: '',
    showCardForm: false,

    // Cards data
    cards: [],
    cardsNow: null,
    cardsTotal: 0,
    watchedCount: 0,
    cardsLoading: false,
    cardsError: '',
    cardsLoadedOnce: false,

    // Steam ID Auto-Detect & Persistent Tracking state
    smart: {
      inputId: savedProfile.steam_friend_id || '',
      loading: false,
      saving: false,
      error: '',
      result: null,
      chosenDiff: savedDiff === 'all' ? 16 : clamp(Number(savedDiff) || 16, 1, 999),
      autoTrack: true,
      syncCard: true,
    },

    // Card form draft
    cf: {
      nickname: savedProfile.nickname || '',
      steam_friend_id: savedProfile.steam_friend_id || '',
      current_diff: savedDiff === 'all' ? 14 : clamp(Number(savedDiff) || 14, 1, 999),
      target_diff: savedDiff === 'all' ? 16 : clamp((Number(savedDiff) || 14) + 2, 1, 999),
      server: savedProfile.server || SERVERS[0],
      play_hours: savedProfile.play_hours || PLAY_HOUR_PRESETS[0],
      voice_tool: savedProfile.voice_tool || `KOOK ${KOOK_ID}`,
      roles: ['Boss主C'],
      heroes: [],
      note: '',
      submitting: false,
    },

    // Local ownership tokens & pinged rooms
    roomTokens: readLS(LS_ROOM_TOKENS, {}) || {},
    cardTokens: readLS(LS_CARD_TOKENS, {}) || {},
    watchTokens: readLS(LS_WATCH_TOKENS, {}) || {},
    pingedRooms: readLS(LS_PINGED_ROOMS, {}) || {},
  };

  let hostEl = null;
  let refreshTimer = null;

  function saveProfile(partial) {
    const cur = readLS(LS_PROFILE, {}) || {};
    const next = { ...cur, ...partial };
    writeLS(LS_PROFILE, next);
  }

  function setMyDiff(val) {
    state.myDiff = val === 'all' ? 'all' : clamp(Number(val) || 16, 1, 999);
    writeLS(LS_MY_DIFF, state.myDiff);
    if (state.myDiff !== 'all') {
      state.rf.difficulty = state.myDiff;
    }
  }

  // --------------------------------------------------------------------------
  // Live API Loaders
  // --------------------------------------------------------------------------
  async function loadRooms(silent = false) {
    if (!silent) {
      state.roomsLoading = true;
      state.roomsError = '';
      rerender();
    }
    try {
      const res = await DC.apiGet('/api/lfg/rooms', 12000);
      if (!res || res.ok === false) {
        throw new Error((res && res.error) || '拉取车队列表失败');
      }
      state.rooms = Array.isArray(res.rooms) ? res.rooms : [];
      state.roomsNow = res.now || Date.now();
      state.roomsTotal = Number(res.total ?? state.rooms.length);
      state.roomsOpenCount = Number(res.open_count ?? state.rooms.filter((r) => isRoomOpen(r)).length);
      state.countsByDiff = (res.counts_by_diff && typeof res.counts_by_diff === 'object') ? res.counts_by_diff : {};
      state.roomsError = '';
      state.roomsLoadedOnce = true;
    } catch (err) {
      state.roomsError = (err && err.message) || '网络连接异常，请稍后重试';
    } finally {
      state.roomsLoading = false;
      if (DC.state.route === 'lfg') rerender();
    }
  }

  async function loadCards(silent = false) {
    if (!silent) {
      state.cardsLoading = true;
      state.cardsError = '';
      rerender();
    }
    try {
      const res = await DC.apiGet('/api/lfg/cards', 12000);
      if (!res || res.ok === false) {
        throw new Error((res && res.error) || '拉取固排通讯录失败');
      }
      state.cards = Array.isArray(res.cards) ? res.cards : [];
      state.cardsNow = res.now || Date.now();
      state.cardsTotal = Number(res.total ?? state.cards.length);
      if (res.watched_count !== undefined) {
        state.watchedCount = Number(res.watched_count || 0);
      }
      state.cardsError = '';
      state.cardsLoadedOnce = true;
    } catch (err) {
      state.cardsError = (err && err.message) || '网络连接异常，请稍后重试';
    } finally {
      state.cardsLoading = false;
      if (DC.state.route === 'lfg') rerender();
    }
  }

  function ensureAutoRefresh() {
    if (refreshTimer) {
      clearInterval(refreshTimer);
      refreshTimer = null;
    }
    if (!state.autoRefresh) return;
    refreshTimer = setInterval(() => {
      if (DC.state.route !== 'lfg') return;
      if (state.subtab !== 'rooms') return;
      if (state.showRoomForm) return; // Never interrupt typing inside form
      loadRooms(true);
    }, 15000);
  }

  // --------------------------------------------------------------------------
  // Filtering & 3-Zone Matching Logic
  // --------------------------------------------------------------------------
  function isRoomOpen(r) {
    const filled = Number(r.slots_filled || 1);
    const total = Number(r.slots_total || 4);
    const status = String(r.status || 'open').toLowerCase();
    return status === 'open' && filled < total;
  }

  function getFilteredRooms() {
    return state.rooms.filter((r) => {
      const status = String(r.status || 'open').toLowerCase();
      if (status === 'closed') return false;
      if (state.onlyOpen && !isRoomOpen(r)) return false;
      if (state.roomServer !== 'all' && String(r.server || '') !== state.roomServer) return false;
      return true;
    });
  }

  function sortRoomsDefault(list) {
    return list.slice().sort((a, b) => {
      const aOpen = isRoomOpen(a) ? 1 : 0;
      const bOpen = isRoomOpen(b) ? 1 : 0;
      if (bOpen !== aOpen) return bOpen - aOpen;
      const ta = toMs(a.updated_at || a.created_at);
      const tb = toMs(b.updated_at || b.created_at);
      if (tb !== ta) return tb - ta;
      return Number(b.difficulty || 0) - Number(a.difficulty || 0);
    });
  }

  function getFilteredCards() {
    const q = state.cardQuery.trim().toLowerCase();
    return state.cards.filter((c) => {
      const curD = Number(c.current_diff || 1);
      const tgtD = Number(c.target_diff || curD);
      if (state.cardRange === 'around' && state.myDiff !== 'all') {
        const md = Number(state.myDiff);
        const matchCur = Math.abs(curD - md) <= 2;
        const matchTgt = Math.abs(tgtD - md) <= 2;
        const spans = curD <= md && tgtD >= md;
        if (!matchCur && !matchTgt && !spans) return false;
      } else if (state.cardRange === '1-5') {
        if (tgtD > 5 && curD > 5) return false;
      } else if (state.cardRange === '6-10') {
        if (tgtD < 6 || curD > 10) return false;
      } else if (state.cardRange === '11-15') {
        if (tgtD < 11 || curD > 15) return false;
      } else if (state.cardRange === '16-20') {
        if (tgtD < 16 || curD > 20) return false;
      } else if (state.cardRange === '21+') {
        if (tgtD < 21 && curD < 21) return false;
      }

      if (state.cardServer !== 'all' && String(c.server || '') !== state.cardServer) return false;
      if (state.cardHours !== 'all') {
        const ph = String(c.play_hours || '');
        if (!ph.includes(state.cardHours)) return false;
      }
      if (q) {
        const heroesText = parseHeroSlugs(c.heroes || c.heroes_json).map((s) => (DC.heroBySlug[s] && DC.heroBySlug[s].cn) || s).join(' ');
        const hay = `${c.nickname || ''} ${c.steam_friend_id || ''} ${c.note || ''} ${c.roles || ''} ${c.play_hours || ''} ${heroesText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      const ta = toMs(a.updated_at || a.created_at);
      const tb = toMs(b.updated_at || b.created_at);
      if (tb !== ta) return tb - ta;
      return Number(b.target_diff || 0) - Number(a.target_diff || 0);
    });
  }

  // --------------------------------------------------------------------------
  // Render Helpers
  // --------------------------------------------------------------------------
  function getDynamicMaxDiff(selected) {
    const liveMax = Number(
      (DC.meta && DC.meta.verified_progress && DC.meta.verified_progress.max_difficulty) ||
      (DC.meta && DC.meta.d1_counts && DC.meta.d1_counts.max_difficulty) ||
      27
    );
    const selNum = selected !== 'all' ? (Number(selected) || 0) : 0;
    return Math.max(50, liveMax + 20, selNum + 10);
  }

  function renderDiffOptions(selected, includeAll = false) {
    const out = [];
    const maxOpt = getDynamicMaxDiff(selected);
    if (includeAll) {
      out.push(`<option value="all"${selected === 'all' ? ' selected' : ''}>全部层数 (不设上限 · 动态至 难 ${maxOpt})</option>`);
    }
    for (let d = 1; d <= maxOpt; d++) {
      out.push(`<option value="${d}"${Number(selected) === d ? ' selected' : ''}>难 ${d}</option>`);
    }
    return out.join('');
  }

  function renderHeroPickerGrid(selectedSlugs, maxCount, dataAttr) {
    const heroes = (DC.data && DC.data.heroes) || [];
    return `
      <div class="lfg-hero-picker">
        ${heroes.map((h) => {
          const isSel = selectedSlugs.includes(h.slug);
          return `<button type="button" class="lfg-hpick-btn${isSel ? ' is-selected' : ''}" ${dataAttr}="${DC.esc(h.slug)}" aria-pressed="${isSel}">
            ${h.icon ? `<img src="${DC.esc(h.icon)}" alt="" decoding="async">` : ''}
            <span>${DC.esc(h.cn)}</span>
          </button>`;
        }).join('')}
      </div>
      <div class="text-muted" style="font-size:11px;margin-top:2px">已选 ${selectedSlugs.length} / ${maxCount} 位常用英雄（点击切换）</div>
    `;
  }

  function renderRoomCard(r, isExact = false) {
    const id = String(r.id);
    const diff = clamp(Number(r.difficulty || 1), 1, 999);
    const flex = Number(r.diff_flex || 0);
    const filled = clamp(Number(r.slots_filled || 1), 1, 4);
    const total = clamp(Number(r.slots_total || 4), 2, 4);
    const missing = Math.max(0, total - filled);
    const open = isRoomOpen(r);
    const fid = String(r.steam_friend_id || '').trim();
    const verifiedMax = Number(r.verified_max_diff || 0);
    const pings = Number(r.join_pings || 0);
    const roles = parseListField(r.needed_roles);
    const heroes = parseHeroSlugs(r.heroes || r.heroes_json);
    const remMin = remainingMinutes(r.expires_at, state.roomsNow);
    const hasToken = Boolean(state.roomTokens[id]);
    const hasPinged = Boolean(state.pingedRooms[id]);

    const dotsHtml = Array.from({ length: total }, (_, idx) => (
      `<span class="lfg-dot${idx < filled ? ' is-filled' : ''}" aria-hidden="true"></span>`
    )).join('');

    return `
      <article class="lfg-card${isExact ? ' is-exact-match' : ''}${!open ? ' is-full' : ''}">
        <div class="lfg-card-top">
          <div class="lfg-card-head-left">
            <div class="lfg-diff-badge">
              <span class="lfg-diff-num">难 ${diff}</span>
              <span class="lfg-diff-flex">${flex > 0 ? `可跨 ±${flex}层` : '仅同层'}</span>
            </div>
            <div class="lfg-host-meta">
              <div class="lfg-host-name">
                <span>${DC.esc(DC.cleanName(r.host_name || '匿名队长'))}</span>
                ${verifiedMax > 0 ? `<span class="lfg-verified-badge" title="Cloudflare D1 录像实证历史最高通关难度">✓ D1实证通难 ${verifiedMax}</span>` : ''}
                ${hasToken ? '<span class="lfg-owner-tag">我发的车</span>' : ''}
              </div>
              <div class="lfg-sub-line">
                <span>${DC.esc(r.server || '完美世界国服')}</span>
                ${r.boss_target ? `<span class="lfg-sub-sep">·</span><span>🎯 ${DC.esc(r.boss_target)}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="lfg-slots-box">
            <div class="lfg-dots" aria-label="当前人数 ${filled}/${total}">${dotsHtml}</div>
            <span class="lfg-slot-label${open ? '' : ' is-full'}">${open ? `${filled}/${total} · 缺 ${missing} 人` : `${filled}/${total} · 已满员`}</span>
          </div>
        </div>

        ${heroes.length ? renderHeroAvatars(heroes, 4) : ''}

        <div class="lfg-meta-row">
          ${roles.map((role) => `<span class="lfg-meta-pill is-role">缺: ${DC.esc(role)}</span>`).join('')}
          ${renderVoiceBadge(r.voice_tool)}
          ${remMin !== null ? `<span class="lfg-meta-pill is-time">⏱ 剩余 ${remMin} 分钟</span>` : ''}
        </div>

        ${r.note ? `<div class="lfg-note">${DC.esc(r.note)}</div>` : ''}

        <div class="lfg-card-actions">
          ${fid ? `<button type="button" class="btn-gold btn-xs" data-copy-steam="${DC.esc(fid)}">📋 复制好友码 ${DC.esc(fid)}</button>` : ''}
          ${fid ? `<a href="#/player/${DC.esc(fid)}" class="btn-ghost btn-xs">📊 验队长战绩</a>` : ''}
          <button type="button" class="btn-ghost btn-xs" data-lfg-ping="${DC.esc(id)}"${!open ? ' disabled' : ''}>
            ${hasPinged ? `✅ 已预约 (${pings})` : `✋ 预约上车 (${pings})`}
          </button>
        </div>

        ${hasToken ? `
          <div class="lfg-host-controls">
            <span class="lfg-host-controls-lbl">👑 队长控制台：</span>
            <button type="button" class="btn-ghost btn-xs" data-lfg-slot-delta="${DC.esc(id)}:1"${filled >= total ? ' disabled' : ''}>+1人</button>
            <button type="button" class="btn-ghost btn-xs" data-lfg-slot-delta="${DC.esc(id)}:-1"${filled <= 1 ? ' disabled' : ''}>-1人</button>
            <button type="button" class="btn-ghost btn-xs" data-lfg-bump="${DC.esc(id)}">🔄 顶置续时90分</button>
            <button type="button" class="btn-crimson btn-xs" data-lfg-close="${DC.esc(id)}">✅ 满员收车</button>
          </div>
        ` : ''}
      </article>
    `;
  }

  function renderPlayerCard(c) {
    const id = String(c.id);
    const curD = clamp(Number(c.current_diff || 1), 1, 999);
    const tgtD = clamp(Number(c.target_diff || curD), 1, 999);
    const fid = String(c.steam_friend_id || '').trim();
    const verifiedMax = Number(c.verified_max_diff || 0);
    const latestDiff = Number(c.latest_diff || 0);
    const autoTracked = Boolean(c.auto_tracked);
    const roles = parseListField(c.roles);
    const heroes = parseHeroSlugs(c.heroes || c.heroes_json);
    const hasToken = Boolean(state.cardTokens[id]);
    const expLabel = remainingDaysLabel(c.expires_at, state.cardsNow);

    return `
      <article class="lfg-card">
        <div class="lfg-card-top">
          <div class="lfg-host-meta">
            <div class="lfg-host-name">
              <span>${DC.esc(DC.cleanName(c.nickname || '冲层玩家'))}</span>
              ${verifiedMax > 0 ? `<span class="lfg-verified-badge" title="Cloudflare D1 录像实证历史最高通关难度">✓ D1实证通难 ${verifiedMax}</span>` : ''}
              ${autoTracked ? '<span class="lfg-autotrack-pill" title="已加入云端每 30 分钟自动同步最新层数">🛰️ 自动同步</span>' : ''}
              ${hasToken ? '<span class="lfg-owner-tag">我的名片</span>' : ''}
            </div>
            <div class="lfg-sub-line">
              <span>${DC.esc(c.server || '完美世界国服')}</span>
              ${c.play_hours ? `<span class="lfg-sub-sep">·</span><span>🕒 ${DC.esc(c.play_hours)}</span>` : ''}
              ${latestDiff > verifiedMax ? `<span class="lfg-sub-sep">·</span><span style="color:#7dd3fc">🕹️ 近期录像 难${latestDiff}</span>` : ''}
            </div>
          </div>
          <span class="lfg-progress-pill">当前 难${curD} → 目标 难${tgtD}</span>
        </div>

        ${heroes.length ? renderHeroAvatars(heroes, 4) : ''}

        <div class="lfg-meta-row">
          ${roles.map((role) => `<span class="lfg-meta-pill is-role">擅长: ${DC.esc(role)}</span>`).join('')}
          ${renderVoiceBadge(c.voice_tool)}
          <span class="lfg-meta-pill is-time">📅 ${DC.esc(expLabel)}</span>
        </div>

        ${c.note ? `<div class="lfg-note">${DC.esc(c.note)}</div>` : ''}

        <div class="lfg-card-actions">
          ${fid ? `<button type="button" class="btn-gold btn-xs" data-copy-steam="${DC.esc(fid)}">📋 复制好友码 ${DC.esc(fid)}</button>` : ''}
          ${fid ? `<a href="#/player/${DC.esc(fid)}" class="btn-ghost btn-xs">📊 查战绩</a>` : ''}
          ${hasToken ? `<button type="button" class="btn-crimson btn-xs" data-lfg-del-card="${DC.esc(id)}" style="margin-left:auto">🗑️ 下架名片</button>` : ''}
        </div>
      </article>
    `;
  }

  function renderRoomPublishForm() {
    const rf = state.rf;
    return `
      <form class="theater-frame lfg-form-panel" id="lfg-room-form" autocomplete="off">
        <div class="flex-between" style="flex-wrap:wrap;gap:8px">
          <div>
            <h3 class="display-title text-gold-bright" style="font-size:17px">🚀 10 秒快速发车 · 实时召唤同层队友</h3>
            <p class="text-dim" style="margin:3px 0 0;font-size:12.5px">发车默认在线 90 分钟，支持随时 +1/-1 人、续时顶置或满员收车；填写好友码将自动核验 D1 通关实绩。</p>
          </div>
          <button type="button" class="btn-ghost btn-xs" data-lfg-action="toggle-room-form">收起表单 ✕</button>
        </div>

        <div class="lfg-form-grid">
          <div class="lfg-fitem">
            <label class="lfg-flabel" for="rf-name"><span>队长昵称 <span class="req">*</span></span></label>
            <input type="text" id="rf-name" class="dc-input" maxlength="24" placeholder="如：老王 / M2" value="${DC.esc(rf.host_name)}" required>
          </div>
          <div class="lfg-fitem">
            <label class="lfg-flabel" for="rf-fid"><span>Steam / Dota 2 好友码 <span class="req">*</span></span><span class="text-muted">好友码或Steam64</span></label>
            <input type="text" id="rf-fid" class="dc-input tabular" inputmode="numeric" maxlength="20" placeholder="如：359749304" value="${DC.esc(rf.steam_friend_id)}" required>
          </div>
          <div class="lfg-fitem">
            <label class="lfg-flabel" for="rf-diff"><span>目标层数 <span class="req">*</span></span></label>
            <select id="rf-diff" class="dc-select">${renderDiffOptions(rf.difficulty, false)}</select>
          </div>

          <div class="lfg-fitem">
            <label class="lfg-flabel" for="rf-flex"><span>跨层接受范围</span></label>
            <select id="rf-flex" class="dc-select">
              <option value="0"${Number(rf.diff_flex) === 0 ? ' selected' : ''}>0 · 仅限精确同层</option>
              <option value="1"${Number(rf.diff_flex) === 1 ? ' selected' : ''}>±1 层可组</option>
              <option value="2"${Number(rf.diff_flex) === 2 ? ' selected' : ''}>±2 层可互带低层</option>
              <option value="5"${Number(rf.diff_flex) === 5 ? ' selected' : ''}>±5 层欢迎跨层开车</option>
            </select>
          </div>
          <div class="lfg-fitem">
            <label class="lfg-flabel" for="rf-slots"><span>当前队内人数</span></label>
            <select id="rf-slots" class="dc-select">
              <option value="1"${Number(rf.slots_filled) === 1 ? ' selected' : ''}>1 / 4（缺 3 人）</option>
              <option value="2"${Number(rf.slots_filled) === 2 ? ' selected' : ''}>2 / 4（缺 2 人）</option>
              <option value="3"${Number(rf.slots_filled) === 3 ? ' selected' : ''}>3 / 4（缺 1 人 · 等一位秒开）</option>
            </select>
          </div>
          <div class="lfg-fitem">
            <label class="lfg-flabel" for="rf-server"><span>服务器</span></label>
            <select id="rf-server" class="dc-select">
              ${SERVERS.map((s) => `<option value="${DC.esc(s)}"${rf.server === s ? ' selected' : ''}>${DC.esc(s)}</option>`).join('')}
            </select>
          </div>

          <div class="lfg-fitem">
            <label class="lfg-flabel" for="rf-boss"><span>本车目标</span></label>
            <select id="rf-boss" class="dc-select">
              ${BOSS_TARGETS.map((b) => `<option value="${DC.esc(b)}"${rf.boss_target === b ? ' selected' : ''}>${DC.esc(b)}</option>`).join('')}
            </select>
          </div>
          <div class="lfg-fitem span-2">
            <label class="lfg-flabel" for="rf-voice"><span>语音频道（推荐 KOOK 43627612）</span></label>
            <div class="lfg-voice-row">
              <input type="text" id="rf-voice" class="dc-input" maxlength="48" placeholder="如：KOOK 43627612 3号房 / YY / 队内麦" value="${DC.esc(rf.voice_tool)}">
              <button type="button" class="btn-ghost btn-sm" data-lfg-fill-kook="room">🎧 填入 KOOK ${KOOK_ID}</button>
            </div>
          </div>

          <div class="lfg-fitem span-3">
            <span class="lfg-flabel"><span>急缺位置（可多选）</span></span>
            <div class="lfg-chip-group">
              ${ROLE_OPTIONS.map((role) => {
                const on = rf.needed_roles.includes(role);
                return `<button type="button" class="lfg-choice-chip${on ? ' is-selected' : ''}" data-rf-role="${DC.esc(role)}">${DC.esc(role)}</button>`;
              }).join('')}
            </div>
          </div>

          <div class="lfg-fitem span-3">
            <span class="lfg-flabel"><span>队内已选/擅长英雄（最多 3 位）</span></span>
            ${renderHeroPickerGrid(rf.heroes, 3, 'data-rf-hero')}
          </div>

          <div class="lfg-fitem span-3">
            <label class="lfg-flabel" for="rf-note"><span>车队备注（选填）</span><span class="text-muted">最多 120 字</span></label>
            <input type="text" id="rf-note" class="dc-input" maxlength="120" placeholder="如：求稳不跳车，会处理 Boss 点名机制，来有麦兄弟直接加好友！" value="${DC.esc(rf.note)}">
          </div>
        </div>

        <div class="lfg-form-foot">
          <span class="text-muted" style="font-size:12px">💡 您的昵称与好友码会自动保存在本地浏览器，下次发车一键填好。</span>
          <div class="flex-wrap">
            <button type="button" class="btn-ghost btn-sm" data-lfg-action="toggle-room-form">取消</button>
            <button type="submit" class="btn-gold btn-sm"${rf.submitting ? ' disabled' : ''}>${rf.submitting ? '正在发车…' : '🚀 立即发车上线'}</button>
          </div>
        </div>
      </form>
    `;
  }

  function renderCardPublishForm() {
    const cf = state.cf;
    return `
      <form class="theater-frame lfg-form-panel" id="lfg-card-form" autocomplete="off">
        <div class="flex-between" style="flex-wrap:wrap;gap:8px">
          <div>
            <h3 class="display-title text-gold-bright" style="font-size:17px">📝 登记我的 7 天冲层固排名片</h3>
            <p class="text-dim" style="margin:3px 0 0;font-size:12.5px">就算暂时没碰上实时发车，留一张名片让同层高难队友主动加你好友！名片自动保留 7 天，随时可下架。</p>
          </div>
          <button type="button" class="btn-ghost btn-xs" data-lfg-action="toggle-card-form">收起表单 ✕</button>
        </div>

        <div class="lfg-form-grid">
          <div class="lfg-fitem">
            <label class="lfg-flabel" for="cf-name"><span>玩家昵称 <span class="req">*</span></span></label>
            <input type="text" id="cf-name" class="dc-input" maxlength="24" placeholder="如：站长 M2" value="${DC.esc(cf.nickname)}" required>
          </div>
          <div class="lfg-fitem">
            <label class="lfg-flabel" for="cf-fid"><span>Steam / Dota 2 好友码 <span class="req">*</span></span><span class="text-muted">好友码或Steam64</span></label>
            <input type="text" id="cf-fid" class="dc-input tabular" inputmode="numeric" maxlength="20" placeholder="如：359749304" value="${DC.esc(cf.steam_friend_id)}" required>
          </div>
          <div class="lfg-fitem">
            <label class="lfg-flabel" for="cf-server"><span>常驻服务器</span></label>
            <select id="cf-server" class="dc-select">
              ${SERVERS.map((s) => `<option value="${DC.esc(s)}"${cf.server === s ? ' selected' : ''}>${DC.esc(s)}</option>`).join('')}
            </select>
          </div>

          <div class="lfg-fitem">
            <label class="lfg-flabel" for="cf-cur"><span>当前已通/所在层数</span></label>
            <select id="cf-cur" class="dc-select">${renderDiffOptions(cf.current_diff, false)}</select>
          </div>
          <div class="lfg-fitem">
            <label class="lfg-flabel" for="cf-tgt"><span>目标冲刺层数</span></label>
            <select id="cf-tgt" class="dc-select">${renderDiffOptions(cf.target_diff, false)}</select>
          </div>
          <div class="lfg-fitem">
            <label class="lfg-flabel" for="cf-hours"><span>常在线时段</span></label>
            <input type="text" id="cf-hours" class="dc-input" maxlength="32" placeholder="如：工作日晚 20:00–24:00" value="${DC.esc(cf.play_hours)}">
          </div>

          <div class="lfg-fitem span-3">
            <span class="lfg-flabel"><span>快捷填入在线时段</span></span>
            <div class="lfg-chip-group">
              ${PLAY_HOUR_PRESETS.map((p) => (
                `<button type="button" class="lfg-choice-chip${cf.play_hours === p ? ' is-selected' : ''}" data-cf-hour="${DC.esc(p)}">${DC.esc(p)}</button>`
              )).join('')}
            </div>
          </div>

          <div class="lfg-fitem span-3">
            <label class="lfg-flabel" for="cf-voice"><span>常用语音</span></label>
            <div class="lfg-voice-row">
              <input type="text" id="cf-voice" class="dc-input" maxlength="48" placeholder="如：KOOK 43627612" value="${DC.esc(cf.voice_tool)}">
              <button type="button" class="btn-ghost btn-sm" data-lfg-fill-kook="card">🎧 填入 KOOK ${KOOK_ID}</button>
            </div>
          </div>

          <div class="lfg-fitem span-3">
            <span class="lfg-flabel"><span>擅长定位（可多选）</span></span>
            <div class="lfg-chip-group">
              ${ROLE_OPTIONS.map((role) => {
                const on = cf.roles.includes(role);
                return `<button type="button" class="lfg-choice-chip${on ? ' is-selected' : ''}" data-cf-role="${DC.esc(role)}">${DC.esc(role)}</button>`;
              }).join('')}
            </div>
          </div>

          <div class="lfg-fitem span-3">
            <span class="lfg-flabel"><span>拿手英雄（最多 4 位）</span></span>
            ${renderHeroPickerGrid(cf.heroes, 4, 'data-cf-hero')}
          </div>

          <div class="lfg-fitem span-3">
            <label class="lfg-flabel" for="cf-note"><span>固排宣言 / 备注（选填）</span><span class="text-muted">最多 120 字</span></label>
            <input type="text" id="cf-note" class="dc-input" maxlength="120" placeholder="如：主玩马尔斯/火枪，心态好不压力，想找长期冲难16–20固定队！" value="${DC.esc(cf.note)}">
          </div>
        </div>

        <div class="lfg-form-foot">
          <span class="text-muted" style="font-size:12px">💡 同一好友码重复登记会自动更新并刷新 7 天有效期。</span>
          <div class="flex-wrap">
            <button type="button" class="btn-ghost btn-sm" data-lfg-action="toggle-card-form">取消</button>
            <button type="submit" class="btn-gold btn-sm"${cf.submitting ? ' disabled' : ''}>${cf.submitting ? '正在登记…' : '📝 保存并上架名片 (7天)'}</button>
          </div>
        </div>
      </form>
    `;
  }

  function renderRoomsTab() {
    const filtered = getFilteredRooms();
    const isFloorMode = state.myDiff !== 'all';
    const myDiffNum = isFloorMode ? Number(state.myDiff) : null;

    let bodyHtml = '';
    if (state.roomsLoading && !state.roomsLoadedOnce) {
      bodyHtml = `
        <div class="lfg-cards-grid">
          <div class="skeleton-pulse" style="height:190px"></div>
          <div class="skeleton-pulse" style="height:190px"></div>
        </div>
      `;
    } else if (state.roomsError) {
      bodyHtml = `
        <div class="error-state">
          <strong>实时车队列表暂时无法连接</strong>
          <p style="margin:8px 0 14px">${DC.esc(state.roomsError)}</p>
          <button type="button" class="btn-gold btn-sm" data-lfg-action="refresh-rooms">🔄 重新连接</button>
        </div>
      `;
    } else if (isFloorMode) {
      const exactRooms = sortRoomsDefault(filtered.filter((r) => Number(r.difficulty) === myDiffNum));
      const nearRooms = sortRoomsDefault(filtered.filter((r) => {
        const d = Number(r.difficulty || 0);
        if (d === myDiffNum) return false;
        const allowSpan = Math.max(2, Number(r.diff_flex) || 1);
        return Math.abs(d - myDiffNum) <= allowSpan;
      }));
      const nearIds = new Set([...exactRooms, ...nearRooms].map((r) => String(r.id)));
      const otherRooms = sortRoomsDefault(filtered.filter((r) => !nearIds.has(String(r.id))));

      bodyHtml = `
        <!-- Zone 1: Exact Same Floor -->
        <section class="lfg-zone">
          <div class="lfg-zone-head">
            <h3 class="lfg-zone-title is-exact">🎯 精确同层（难 ${myDiffNum} · 秒组） <span class="tag-pill text-gold">${exactRooms.length} 车</span></h3>
          </div>
          ${exactRooms.length
            ? `<div class="lfg-cards-grid">${exactRooms.map((r) => renderRoomCard(r, true)).join('')}</div>`
            : `
              <div class="lfg-empty-box">
                <div class="lfg-empty-title">当前暂无「难 ${myDiffNum}」实时车队</div>
                <div class="lfg-empty-sub">高难同层最怕没人先开团——发一条 10 秒车贴，让所有正在搜「难 ${myDiffNum}」的队友秒看到你；或先去 7 天固排通讯录捞同层老哥！</div>
                <div class="lfg-empty-btns">
                  <button type="button" class="btn-gold btn-sm" data-lfg-open-room-for="${myDiffNum}">🚀 成为第一个发难 ${myDiffNum} 车的人 →</button>
                  <button type="button" class="btn-ghost btn-sm" data-lfg-goto-cards-for="${myDiffNum}">📇 去常驻固排通讯录找难 ${myDiffNum} 队友 →</button>
                </div>
              </div>
            `}
        </section>

        <!-- Zone 2: Nearby Cross-Floor -->
        <section class="lfg-zone">
          <div class="lfg-zone-head">
            <h3 class="lfg-zone-title is-near">🌉 临近跨层可互带（±1～±2 层） <span class="tag-pill text-cyan">${nearRooms.length} 车</span></h3>
          </div>
          ${nearRooms.length
            ? `<div class="lfg-cards-grid">${nearRooms.map((r) => renderRoomCard(r, false)).join('')}</div>`
            : `<div class="empty-state" style="padding:18px">当前暂无临近 难 ${Math.max(1, myDiffNum - 2)}–难 ${Math.min(999, myDiffNum + 2)} 的跨层互带车队。</div>`}
        </section>

        <!-- Zone 3: Other Active Rooms -->
        ${otherRooms.length ? `
          <section class="lfg-zone">
            <div class="lfg-zone-head">
              <h3 class="lfg-zone-title">🌐 其他活跃车队 <span class="tag-pill">${otherRooms.length} 车</span></h3>
            </div>
            <div class="lfg-cards-grid">${otherRooms.map((r) => renderRoomCard(r, false)).join('')}</div>
          </section>
        ` : ''}
      `;
    } else {
      const sorted = sortRoomsDefault(filtered);
      bodyHtml = sorted.length
        ? `
          <section class="lfg-zone">
            <div class="lfg-zone-head">
              <h3 class="lfg-zone-title is-exact">⚡ 全部实时活跃车队 <span class="tag-pill text-gold">${sorted.length} 车</span></h3>
              <span class="text-muted" style="font-size:12px">优先展示未满最新车队 · 选择上方「我的当前层数」可开启精准同层雷达</span>
            </div>
            <div class="lfg-cards-grid">${sorted.map((r) => renderRoomCard(r, false)).join('')}</div>
          </section>
        `
        : `
          <div class="lfg-empty-box">
            <div class="lfg-empty-title">实时大厅虚位以待 · 快来发第一班冲层车！</div>
            <div class="lfg-empty-sub">填写好友码与目标层数，10 秒即可挂车招人；也可以先浏览「7 天常驻固排通讯录」直接加同层好友或进 KOOK 43627612 语音开黑！</div>
            <div class="lfg-empty-btns">
              <button type="button" class="btn-gold btn-sm" data-lfg-open-room-for="16">🚀 成为第一个发车的人 →</button>
              <button type="button" class="btn-ghost btn-sm" data-lfg-subtab="cards">📇 去常驻固排通讯录找队友 →</button>
              <a href="${KOOK_URL}" target="_blank" rel="noopener" class="btn-ghost btn-sm">🎧 直达 KOOK 43627612</a>
            </div>
          </div>
        `;
    }

    return `
      <!-- 「我的层数同层雷达」Control Bar -->
      <div class="theater-frame lfg-radar-bar">
        <div class="lfg-radar-row">
          <div class="lfg-radar-group">
            <span class="lfg-field-label">📡 我的当前层数：</span>
            <select id="lfg-my-diff-select" class="dc-select" aria-label="选择我的目标难度层数">
              ${renderDiffOptions(state.myDiff, true)}
            </select>
            <div class="pill-tabs">
              <button type="button" class="pill-tab${state.myDiff === 'all' ? ' is-active' : ''}" data-lfg-diff="all">全部</button>
              ${QUICK_DIFFS.map((d) => (
                `<button type="button" class="pill-tab${Number(state.myDiff) === d ? ' is-active' : ''}" data-lfg-diff="${d}">难${d}</button>`
              )).join('')}
            </div>
          </div>
          <button type="button" class="btn-gold" data-lfg-action="toggle-room-form">
            ${state.showRoomForm ? '收起发车面板 ✕' : '🚀 我要发车找队友'}
          </button>
        </div>

        <div class="lfg-radar-row">
          <div class="lfg-radar-group">
            <select id="lfg-room-server" class="dc-select" aria-label="按服务器筛选">
              <option value="all"${state.roomServer === 'all' ? ' selected' : ''}>全部服务器</option>
              ${SERVERS.map((s) => `<option value="${DC.esc(s)}"${state.roomServer === s ? ' selected' : ''}>${DC.esc(s)}</option>`).join('')}
            </select>

            <label class="lfg-check${state.onlyOpen ? ' is-on' : ''}">
              <input type="checkbox" id="lfg-only-open"${state.onlyOpen ? ' checked' : ''}>
              <span>仅看未满</span>
            </label>

            <label class="lfg-check${state.autoRefresh ? ' is-on' : ''}">
              <input type="checkbox" id="lfg-auto-refresh"${state.autoRefresh ? ' checked' : ''}>
              <span>15秒自动刷新</span>
            </label>

            <button type="button" class="btn-ghost btn-sm" data-lfg-action="refresh-rooms">🔄 立即刷新</button>
          </div>

          <div class="text-muted" style="font-size:12px">
            ${state.myDiff !== 'all'
              ? `同层雷达已锁定 <strong class="text-gold-bright">难 ${state.myDiff}</strong>（自动高亮精确同层 + ±2 层可互带）`
              : '提示：点选「难14 / 难16 / 难20」自动开启 3 区同层精准匹配'}
          </div>
        </div>
      </div>

      ${state.showRoomForm ? renderRoomPublishForm() : ''}

      ${bodyHtml}
    `;
  }

  function renderCardsTab() {
    const list = getFilteredCards();
    const ranges = [
      { key: 'all', label: '全部层数' },
      ...(state.myDiff !== 'all' ? [{ key: 'around', label: `🎯 围绕 难${state.myDiff} (±2)` }] : []),
      { key: '1-5', label: '难1–5' },
      { key: '6-10', label: '难6–10' },
      { key: '11-15', label: '难11–15' },
      { key: '16-20', label: '难16–20' },
      { key: '21+', label: '难21+' },
    ];

    let bodyHtml = '';
    if (state.cardsLoading && !state.cardsLoadedOnce) {
      bodyHtml = `
        <div class="lfg-cards-grid">
          <div class="skeleton-pulse" style="height:185px"></div>
          <div class="skeleton-pulse" style="height:185px"></div>
        </div>
      `;
    } else if (state.cardsError) {
      bodyHtml = `
        <div class="error-state">
          <strong>固排通讯录加载失败</strong>
          <p style="margin:8px 0 14px">${DC.esc(state.cardsError)}</p>
          <button type="button" class="btn-gold btn-sm" data-lfg-action="refresh-cards">🔄 重试</button>
        </div>
      `;
    } else if (!list.length) {
      bodyHtml = `
        <div class="lfg-empty-box">
          <div class="lfg-empty-title">当前筛选条件下暂无固排名片</div>
          <div class="lfg-empty-sub">放宽层数/时段筛选看看，或者现在登记一张你的 7 天冲层名片，让同层战友主动加你好友！</div>
          <div class="lfg-empty-btns">
            <button type="button" class="btn-gold btn-sm" data-lfg-action="toggle-card-form">📝 登记我的冲层名片</button>
            <button type="button" class="btn-ghost btn-sm" data-lfg-action="reset-card-filters">查看全部名片</button>
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="flex-between" style="margin-bottom:12px;flex-wrap:wrap;gap:8px">
          <h3 class="lfg-zone-title is-exact">📇 活跃冲层名片 <span class="tag-pill text-gold">${list.length} 人</span></h3>
          <span class="text-muted" style="font-size:12px">名片有效期 7 天 · 复制好友码直接进 Dota 2 添加固排</span>
        </div>
        <div class="lfg-cards-grid">
          ${list.map((c) => renderPlayerCard(c)).join('')}
        </div>
      `;
    }

    return `
      <div class="theater-frame lfg-radar-bar">
        <div class="lfg-radar-row">
          <div class="pill-tabs">
            ${ranges.map((r) => (
              `<button type="button" class="pill-tab${state.cardRange === r.key ? ' is-active' : ''}" data-lfg-crange="${DC.esc(r.key)}">${DC.esc(r.label)}</button>`
            )).join('')}
          </div>
          <button type="button" class="btn-gold" data-lfg-action="toggle-card-form">
            ${state.showCardForm ? '收起登记表单 ✕' : '📝 登记我的冲层名片'}
          </button>
        </div>

        <div class="lfg-radar-row">
          <div class="lfg-radar-group" style="flex:1;min-width:0">
            <select id="lfg-card-server" class="dc-select" aria-label="按服务器筛选">
              <option value="all"${state.cardServer === 'all' ? ' selected' : ''}>全部服务器</option>
              ${SERVERS.map((s) => `<option value="${DC.esc(s)}"${state.cardServer === s ? ' selected' : ''}>${DC.esc(s)}</option>`).join('')}
            </select>

            <select id="lfg-card-hours" class="dc-select" aria-label="按常在线时段筛选">
              <option value="all"${state.cardHours === 'all' ? ' selected' : ''}>全部在线时段</option>
              <option value="晚"${state.cardHours === '晚' ? ' selected' : ''}>工作日晚间</option>
              <option value="周末"${state.cardHours === '周末' ? ' selected' : ''}>周末全天</option>
              <option value="深夜"${state.cardHours === '深夜' ? ' selected' : ''}>深夜冲层</option>
              <option value="白天"${state.cardHours === '白天' ? ' selected' : ''}>白天在线</option>
              <option value="灵活"${state.cardHours === '灵活' ? ' selected' : ''}>灵活可约</option>
            </select>

            <input type="search" id="lfg-card-q" class="dc-input" style="flex:1;min-width:180px" placeholder="搜索昵称 / 好友码 / 擅长英雄 / 备注…" value="${DC.esc(state.cardQuery)}">
            <button type="button" class="btn-ghost btn-sm" data-lfg-action="refresh-cards">🔄 刷新</button>
          </div>
        </div>
      </div>

      ${state.showCardForm ? renderCardPublishForm() : ''}

      ${bodyHtml}
    `;
  }

  function renderCommunityTab() {
    return `
      <div class="lfg-comm-grid">
        <!-- Card 1: WeChat QR -->
        <div class="theater-frame lfg-comm-card">
          <span class="patch-badge-new">微信高难交流群</span>
          <h3 class="display-title text-gold-bright" style="font-size:18px">💬 M2 迷乱奇境开黑交流群</h3>
          <button type="button" class="lfg-comm-qr-wrap" data-open-wechat aria-label="点击放大微信群二维码">
            <img src="art/wechat_group_qr.jpg" alt="M2 迷乱奇境微信开黑交流群二维码" width="200" height="200">
          </button>
          <p class="text-dim" style="margin:0;font-size:12.5px">点击二维码可全屏放大 · 手机端长按即可直接识别入群，日常聊高难构筑、晒通关战报、喊人秒补位。</p>
          <button type="button" class="btn-gold btn-sm" data-open-wechat style="width:100%">🔍 放大微信群二维码</button>
        </div>

        <!-- Card 2: KOOK Voice -->
        <div class="theater-frame lfg-comm-card">
          <span class="tag-pill text-emerald">13 个 4 人开黑语音房 · 永久有效</span>
          <div class="lfg-comm-big-ico" aria-hidden="true">🎧</div>
          <h3 class="display-title text-gold-bright" style="font-size:18px">M2 KOOK 官方语音服务器</h3>
          <div style="font-family:var(--font-display);font-size:28px;font-weight:800;color:var(--emerald);letter-spacing:0.06em" class="tabular">${KOOK_ID}</div>
          <p class="text-dim" style="margin:0;font-size:12.5px">内置 13 个独立 4 人冲层语音房，低延迟无杂音，高难 Boss 躲点名、交保命薄葬沟通效率直接拉满！</p>
          <div class="flex-wrap" style="width:100%;justify-content:center;margin-top:auto">
            <a href="${KOOK_URL}" target="_blank" rel="noopener" class="btn-gold btn-sm" style="flex:1">🎧 一键进入 KOOK 语音 ↗</a>
            <button type="button" class="btn-ghost btn-sm" data-lfg-copy-kook="${KOOK_ID}">📋 复制频道号</button>
          </div>
        </div>

        <!-- Card 3: Site Owner Steam ID -->
        <div class="theater-frame lfg-comm-card">
          <span class="tag-pill text-gold">站长本人 · 欢迎一起冲高难</span>
          <div class="lfg-comm-big-ico" aria-hidden="true">🎮</div>
          <h3 class="display-title text-gold-bright" style="font-size:18px">站长 Steam / Dota 2 好友码</h3>
          <div style="font-family:var(--font-display);font-size:28px;font-weight:800;color:var(--gold-bright);letter-spacing:0.05em" class="tabular">${OWNER_STEAM_ID}</div>
          <p class="text-dim" style="margin:0;font-size:12.5px">迷乱奇境中文数据站（dota2midway.site）维护者。遇到数据问题、构筑交流或想约难 16+ 车队都可以直接加好友！</p>
          <div class="flex-wrap" style="width:100%;justify-content:center;margin-top:auto">
            <button type="button" class="btn-gold btn-sm" data-copy-steam="${OWNER_STEAM_ID}" style="flex:1">📋 复制好友码 ${OWNER_STEAM_ID}</button>
            <a href="#/player/${OWNER_STEAM_ID}" class="btn-ghost btn-sm">📊 查站长战绩 →</a>
          </div>
        </div>
      </div>

      <!-- Practical 3-Step High-Difficulty Squad Guide -->
      <div class="theater-frame lfg-guide-steps">
        <div class="flex-between" style="flex-wrap:wrap;gap:8px">
          <h3 class="display-title text-gold-bright" style="font-size:17px">⚡ 怎么用「大厅发车 + 固排名片 + KOOK ${KOOK_ID}」10 分钟组齐同层高难车队？</h3>
          <button type="button" class="btn-ghost btn-xs" data-lfg-subtab="rooms">回到实时发车大厅 →</button>
        </div>
        <div class="lfg-steps-grid">
          <div class="lfg-step-box">
            <div style="font-weight:700;color:var(--gold-bright);margin-bottom:6px"><span class="lfg-step-num">1</span>锁定你的目标层数 + 实时发车</div>
            <p class="text-dim" style="margin:0;font-size:12.5px">在「实时发车大厅」先选定你的层数（如 <strong>难 16</strong>），看看有没有同层或 ±2 层车队；如果没有，点「我要发车找队友」10 秒挂出车贴，并自动展示你的 D1 历史实证通关层数。</p>
          </div>
          <div class="lfg-step-box">
            <div style="font-weight:700;color:var(--cyan);margin-bottom:6px"><span class="lfg-step-num">2</span>顺手挂一张 7 天固排名片</div>
            <p class="text-dim" style="margin:0;font-size:12.5px">切到「常驻固排通讯录」登记你的常在线时段与当前→目标层数（如 <strong>难14 → 难16</strong>），主动复制同层高胜率队友的好友码，一次凑齐长期冲层固定班底。</p>
          </div>
          <div class="lfg-step-box">
            <div style="font-weight:700;color:var(--emerald);margin-bottom:6px"><span class="lfg-step-num">3</span>进 KOOK ${KOOK_ID} 任选空房秒开</div>
            <p class="text-dim" style="margin:0;font-size:12.5px">加好 Steam 好友后，直接进 KOOK <strong>${KOOK_ID}</strong> 的 13 个 4 人开黑房之一报好配阵（坦克+主C+清波+奶辅），打完还能顺手把 Match ID 导入排行榜永久留档！</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderSmartDetectBar() {
    const sm = state.smart;
    const res = sm.result;
    let resultHtml = '';

    if (sm.error) {
      resultHtml = `<div class="lfg-smart-hint">⚠️ ${DC.esc(sm.error)}</div>`;
    } else if (res) {
      const fid = String(res.steam_friend_id || '');
      const d1 = res.d1 || {};
      const verifiedMax = Number(d1.verified_max_diff || 0);
      const latestDiff = Number(d1.latest_diff || 0);
      const latestWin = Boolean(d1.latest_win);
      const detectedDiff = Number(res.detected_diff || 0);
      const activeDiff = clamp(Number(sm.chosenDiff || detectedDiff || 16), 1, 999);
      const heroes = parseHeroSlugs(res.top_heroes || []);
      const isWatched = Boolean(res.watched && res.watched.auto_track);
      const hasWatchToken = Boolean(state.watchTokens[fid]);

      // Instant match counts around activeDiff
      const matchingRooms = getFilteredRooms().filter((r) => {
        const d = Number(r.difficulty || 0);
        const span = Math.max(2, Number(r.diff_flex) || 1);
        return Math.abs(d - activeDiff) <= span;
      }).length;
      const matchingCards = state.cards.filter((c) => {
        const cur = Number(c.current_diff || 1);
        const tgt = Number(c.target_diff || cur);
        return Math.abs(cur - activeDiff) <= 2 || Math.abs(tgt - activeDiff) <= 2 || (cur <= activeDiff && tgt >= activeDiff);
      }).length;

      let hintHtml = '';
      if (detectedDiff >= 1) {
        const srcText = res.diff_source === 'd1_verified'
          ? `已从 D1 录像库自动识别你的当前进度为 <strong>难 ${detectedDiff}</strong>（已自动锁定下方同层雷达并回填表单）；若你刚打上更高层，直接用右侧下拉框手调即可自动保存。`
          : `已读取你保存的冲层进度 <strong>难 ${detectedDiff}</strong>（已自动锁定同层雷达）；云端每 30 分钟会自动抓你最新录像同步层数！`;
        hintHtml = `<div class="lfg-smart-hint is-ok">✅ ${srcText}</div>`;
      } else if (!res.public_data_exposed) {
        hintHtml = `<div class="lfg-smart-hint">⚠️ 暂未读到公开战绩（可能未在 Dota 2 设置中开启「公开比赛数据」，或暂无已收录录像）→ 请直接用上方下拉框<strong>手动选择当前层数</strong>即可自动保存并秒匹配同层队友！</div>`;
      } else {
        hintHtml = `<div class="lfg-smart-hint">ℹ️ 已读取到你近期 ${res.recent_midway_matches} 局迷乱记录，但精确难度录像尚未入库 → 请先<strong>手动选择当前层数</strong>立即匹配，你的 Steam ID 已自动加入云端每 30 分钟同步队列！</div>`;
      }

      resultHtml = `
        <div class="lfg-smart-result">
          <div class="lfg-smart-result-head">
            <div class="lfg-smart-user">
              ${res.avatar ? `<img src="${DC.esc(res.avatar)}" alt="" class="lfg-smart-avatar" decoding="async">` : ''}
              <div>
                <div class="lfg-host-name">
                  <span>${DC.esc(DC.cleanName(res.nickname || `玩家 ${fid.slice(-4)}`))}</span>
                  <span class="tag-pill tabular">ID: ${DC.esc(fid)}</span>
                  ${verifiedMax > 0 ? `<span class="lfg-verified-badge">✓ D1实证通难 ${verifiedMax}</span>` : ''}
                  ${latestDiff > 0 ? `<span class="lfg-autotrack-pill">🕹️ 最近录像 难${latestDiff}${latestWin ? ' 胜' : ' 冲层中'}</span>` : ''}
                  ${isWatched ? '<span class="lfg-smart-badge is-tracked">🛰️ 已开启长期自动追踪</span>' : ''}
                </div>
                <div class="lfg-sub-line" style="margin-top:4px">
                  <span>D1 已录 ${Number(d1.verified_matches_count || 0)} 局精确录像</span>
                  <span class="lfg-sub-sep">·</span>
                  <span>${res.public_data_exposed ? `近期公开迷乱 ${res.recent_midway_matches} 局 (${res.recent_midway_wins} 胜)` : '未开启公开比赛数据或暂无新局'}</span>
                </div>
              </div>
            </div>

            <div class="lfg-smart-floor-box">
              <label for="lfg-smart-diff" style="font-size:12.5px;font-weight:700;color:var(--gold-bright)">当前层数（可手调）：</label>
              <select id="lfg-smart-diff" class="dc-select" aria-label="确认或手动修改我的当前难度">
                ${renderDiffOptions(activeDiff, false)}
              </select>
            </div>
          </div>

          ${heroes.length ? `
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span class="text-muted" style="font-size:12px">自动识别常用英雄：</span>
              ${renderHeroAvatars(heroes, 4)}
            </div>
          ` : ''}

          ${hintHtml}

          <div class="lfg-smart-match-strip">
            <div style="font-size:13px">
              🎯 已按 <strong class="text-gold-bright">难 ${activeDiff}</strong> 自动匹配：
              <strong class="text-emerald">${matchingRooms}</strong> 班同层/临近实时车队 ·
              <strong class="text-gold-bright">${matchingCards}</strong> 位同层 7 天固排战友
            </div>
            <div class="flex-wrap">
              <button type="button" class="btn-ghost btn-xs" data-lfg-diff="${activeDiff}">⚡ 看同层实时车</button>
              <button type="button" class="btn-ghost btn-xs" data-lfg-goto-cards-for="${activeDiff}">📇 看同层固排 (${matchingCards}人)</button>
              <button type="button" class="btn-gold btn-xs" data-lfg-open-room-for="${activeDiff}">🚀 一键免填发 难${activeDiff} 车</button>
            </div>
          </div>

          <div class="lfg-smart-watch-row">
            <div style="font-size:12.5px;color:#a7f3d0;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <span>🛰️ <strong>${isWatched || res.auto_saved ? '已自动为你开启云端长期追踪' : '已校验有效 Steam 账号'}</strong>：每 30 分钟自动同步最新录像层数，无需重复填写。</span>
            </div>
            <div class="flex-wrap">
              <button type="button" class="btn-gold btn-sm" data-lfg-action="smart-save-watch"${sm.saving ? ' disabled' : ''}>
                ${sm.saving ? '正在同步名片…' : (res.active_card ? '🔄 刷新我的 7 天固排名片' : `📇 一键上架 难${activeDiff} 固排名片 (7天)`)}
              </button>
              ${isWatched && hasWatchToken ? '<button type="button" class="btn-ghost btn-xs" data-lfg-action="smart-stop-watch">暂停追踪</button>' : ''}
            </div>
          </div>
        </div>
      `;
    }

    return `
      <section class="theater-frame lfg-smart-bar" aria-label="Steam ID 智能读取难度与长期追踪匹配">
        <div class="lfg-smart-top">
          <div class="lfg-smart-title">
            <span>🛰️ Steam ID 智能识层 · 自动保存长期追踪 & 一键同层匹配</span>
          </div>
          <span class="lfg-smart-badge is-tracked">
            <span class="lfg-live-dot" aria-hidden="true"></span>
            云端长期追踪：${DC.fmtNum(state.watchedCount)} 人 · 每 30 分钟自动更新最新难度
          </span>
        </div>
        <div class="lfg-smart-input-row">
          <input type="text" id="lfg-smart-id" class="dc-input tabular" inputmode="numeric" maxlength="24" placeholder="输入 Steam / Dota 2 好友码（如 359749304）或 17 位 Steam64，自动读取你的当前难度与常用英雄…" value="${DC.esc(sm.inputId)}">
          <button type="button" class="btn-gold" data-lfg-action="smart-detect"${sm.loading ? ' disabled' : ''}>
            ${sm.loading ? '正在识别战绩…' : '⚡ 自动读取难度并匹配'}
          </button>
        </div>
        ${resultHtml}
      </section>
    `;
  }

  // --------------------------------------------------------------------------
  // Main View Renderer
  // --------------------------------------------------------------------------
  function renderLfgView(container, params = {}) {
    injectStyles();
    hostEl = container;

    // Apply URL params if provided on route entry
    if (params && params.subtab) {
      const st = String(params.subtab).toLowerCase();
      if (st === 'rooms' || st === 'cards' || st === 'community') {
        state.subtab = st;
      }
    }
    if (params && params.diff) {
      const d = parseInt(params.diff, 10);
      if (d >= 1 && d <= 999) {
        setMyDiff(d);
      }
    }

    // Trigger initial fetches cleanly
    if (!state.roomsLoadedOnce && !state.roomsLoading) {
      loadRooms(false);
    }
    if (!state.cardsLoadedOnce && !state.cardsLoading) {
      loadCards(true);
    }
    ensureAutoRefresh();

    const hotFloors = Object.entries(state.countsByDiff || {})
      .map(([d, cnt]) => ({ diff: Number(d), count: Number(cnt || 0) }))
      .filter((x) => x.diff >= 1 && x.diff <= 999 && x.count > 0)
      .sort((a, b) => b.count - a.count || b.diff - a.diff)
      .slice(0, 8);

    container.innerHTML = `
      <!-- Top Hero Header -->
      <section class="theater-frame lfg-hero">
        <div class="lfg-hero-top">
          <div>
            <div class="lfg-kicker">
              <span class="lfg-live-dot" aria-hidden="true"></span>
              <span>SAME-FLOOR SQUAD HALL · CLOUDFLARE D1 LIVE</span>
            </div>
            <h1 class="lfg-title">⚡ 同层冲层开黑大厅 · 全难度不设上限精准找队友</h1>
            <p class="lfg-sub">彻底告别「难 13/14 排不到难 16、难 16 找不到同层」的野排痛点！实时发车自动核验 D1 通关实绩 + 7 天固排通讯录 + M2 KOOK 13 个语音房。</p>
          </div>

          <div class="lfg-hero-stats">
            <div class="lfg-stat-box">
              <span class="lfg-stat-k">招人中车队</span>
              <span class="lfg-stat-v text-emerald">${DC.fmtNum(state.roomsOpenCount)}</span>
            </div>
            <div class="lfg-stat-box">
              <span class="lfg-stat-k">7天固排名片</span>
              <span class="lfg-stat-v">${DC.fmtNum(state.cardsTotal || state.cards.length)}</span>
            </div>
            <div class="lfg-stat-box">
              <span class="lfg-stat-k">云端长期追踪</span>
              <span class="lfg-stat-v" style="color:#7dd3fc">${DC.fmtNum(state.watchedCount)}</span>
            </div>
            <div class="flex-wrap">
              <button type="button" class="btn-ghost btn-sm" data-open-wechat>💬 微信群码</button>
              <a href="${KOOK_URL}" target="_blank" rel="noopener" class="btn-ghost btn-sm">🎧 KOOK ${KOOK_ID}</a>
            </div>
          </div>
        </div>

        ${hotFloors.length ? `
          <div class="lfg-hot-floors">
            <span class="lfg-hot-label">🔥 当前在发车层数：</span>
            ${hotFloors.map((x) => (
              `<button type="button" class="lfg-floor-chip${Number(state.myDiff) === x.diff ? ' is-active' : ''}" data-lfg-diff="${x.diff}">难 ${x.diff} <span>(${x.count})</span></button>`
            )).join('')}
          </div>
        ` : ''}
      </section>

      <!-- Steam ID Smart Auto-Detect & Persistent Auto-Track Bar -->
      ${renderSmartDetectBar()}

      <!-- 3 Crisp Sub-Tabs -->
      <div class="sub-tabs" role="tablist" aria-label="开黑大厅功能切换">
        <button type="button" role="tab" aria-selected="${state.subtab === 'rooms'}" class="sub-tab${state.subtab === 'rooms' ? ' is-active' : ''}" data-lfg-subtab="rooms">
          <span>⚡ 实时发车大厅</span>
          <span class="tag-pill text-emerald">${state.roomsOpenCount}</span>
        </button>
        <button type="button" role="tab" aria-selected="${state.subtab === 'cards'}" class="sub-tab${state.subtab === 'cards' ? ' is-active' : ''}" data-lfg-subtab="cards">
          <span>📇 常驻固排通讯录 (7天)</span>
          <span class="tag-pill text-gold">${state.cardsTotal || state.cards.length}</span>
        </button>
        <button type="button" role="tab" aria-selected="${state.subtab === 'community'}" class="sub-tab${state.subtab === 'community' ? ' is-active' : ''}" data-lfg-subtab="community">
          <span>💬 微信群 & KOOK 语音直通</span>
        </button>
      </div>

      <!-- Active Tab Body -->
      <div id="lfg-tab-body">
        ${state.subtab === 'rooms' ? renderRoomsTab() : (state.subtab === 'cards' ? renderCardsTab() : renderCommunityTab())}
      </div>
    `;

    bindEvents(container);
  }

  function rerender() {
    if (hostEl && DC.state.route === 'lfg') {
      renderLfgView(hostEl, {});
    }
  }

  // --------------------------------------------------------------------------
  // Form Draft Sync Helpers
  // --------------------------------------------------------------------------
  function syncRoomFormFromDom(container) {
    if (!container) return;
    const g = (id) => container.querySelector(id);
    if (g('#rf-name')) state.rf.host_name = g('#rf-name').value;
    if (g('#rf-fid')) state.rf.steam_friend_id = g('#rf-fid').value;
    if (g('#rf-diff')) state.rf.difficulty = clamp(parseInt(g('#rf-diff').value, 10) || 16, 1, 999);
    if (g('#rf-flex')) state.rf.diff_flex = clamp(parseInt(g('#rf-flex').value, 10) || 0, 0, 10);
    if (g('#rf-slots')) state.rf.slots_filled = clamp(parseInt(g('#rf-slots').value, 10) || 1, 1, 3);
    if (g('#rf-server')) state.rf.server = g('#rf-server').value;
    if (g('#rf-boss')) state.rf.boss_target = g('#rf-boss').value;
    if (g('#rf-voice')) state.rf.voice_tool = g('#rf-voice').value;
    if (g('#rf-note')) state.rf.note = g('#rf-note').value;
  }

  function syncCardFormFromDom(container) {
    if (!container) return;
    const g = (id) => container.querySelector(id);
    if (g('#cf-name')) state.cf.nickname = g('#cf-name').value;
    if (g('#cf-fid')) state.cf.steam_friend_id = g('#cf-fid').value;
    if (g('#cf-cur')) state.cf.current_diff = clamp(parseInt(g('#cf-cur').value, 10) || 14, 1, 999);
    if (g('#cf-tgt')) state.cf.target_diff = clamp(parseInt(g('#cf-tgt').value, 10) || 16, 1, 999);
    if (g('#cf-server')) state.cf.server = g('#cf-server').value;
    if (g('#cf-hours')) state.cf.play_hours = g('#cf-hours').value;
    if (g('#cf-voice')) state.cf.voice_tool = g('#cf-voice').value;
    if (g('#cf-note')) state.cf.note = g('#cf-note').value;
  }

  // --------------------------------------------------------------------------
  // API Actions (Publish, Ping, Host Controls, Delete Card)
  // --------------------------------------------------------------------------
  async function handlePublishRoom(container) {
    syncRoomFormFromDom(container);
    const rf = state.rf;
    const hostName = rf.host_name.trim();
    const fid = rf.steam_friend_id.replace(/\D/g, '');
    if (!hostName) {
      DC.toast('请填写队长昵称', 'warn');
      return;
    }
    if (!/^\d{6,17}$/.test(fid)) {
      DC.toast('请填写有效的 Steam 好友码（或 17 位 Steam64 ID）', 'warn');
      return;
    }

    rf.submitting = true;
    rerender();
    try {
      const existingToken = state.roomTokens[`fid:${fid}`] || '';
      const payload = {
        host_name: hostName,
        steam_friend_id: fid,
        difficulty: clamp(Number(rf.difficulty) || 16, 1, 999),
        diff_flex: clamp(Number(rf.diff_flex) || 0, 0, 10),
        server: rf.server || SERVERS[0],
        boss_target: rf.boss_target || BOSS_TARGETS[0],
        slots_filled: clamp(Number(rf.slots_filled) || 1, 1, 3),
        slots_total: 4,
        needed_roles: rf.needed_roles.join(','),
        heroes: rf.heroes.slice(0, 3),
        voice_tool: rf.voice_tool.trim(),
        note: rf.note.trim(),
        ...(existingToken ? { host_token: existingToken } : {}),
      };
      const res = await DC.apiPost('/api/lfg/rooms', payload, 15000);
      if (!res || res.ok === false || !res.room) {
        throw new Error((res && res.error) || '发车失败，请稍后重试');
      }
      const normFid = String(res.room.steam_friend_id || fid);
      if (res.host_token && res.room.id !== undefined) {
        state.roomTokens[String(res.room.id)] = res.host_token;
        state.roomTokens[`fid:${normFid}`] = res.host_token;
        writeLS(LS_ROOM_TOKENS, state.roomTokens);
      }
      saveProfile({
        nickname: hostName,
        steam_friend_id: normFid,
        server: payload.server,
        voice_tool: payload.voice_tool,
      });
      state.rf.steam_friend_id = normFid;
      state.cf.nickname = hostName;
      state.cf.steam_friend_id = normFid;
      state.rf.note = '';
      state.showRoomForm = false;
      DC.toast(`🚀 难 ${payload.difficulty} 车队已发车上线！可随时在卡片下方管理人数与续时`, 'success', 4000);
      await loadRooms(true);
    } catch (err) {
      DC.toast(`发车失败：${(err && err.message) || '网络异常'}`, 'error');
    } finally {
      rf.submitting = false;
      rerender();
    }
  }

  async function handlePublishCard(container) {
    syncCardFormFromDom(container);
    const cf = state.cf;
    const nickname = cf.nickname.trim();
    const fid = cf.steam_friend_id.replace(/\D/g, '');
    if (!nickname) {
      DC.toast('请填写玩家昵称', 'warn');
      return;
    }
    if (!/^\d{6,17}$/.test(fid)) {
      DC.toast('请填写有效的 Steam 好友码（或 17 位 Steam64 ID）', 'warn');
      return;
    }

    cf.submitting = true;
    rerender();
    try {
      const existingToken = state.cardTokens[`fid:${fid}`] || '';
      const payload = {
        nickname,
        steam_friend_id: fid,
        current_diff: clamp(Number(cf.current_diff) || 14, 1, 999),
        target_diff: clamp(Number(cf.target_diff) || 16, 1, 999),
        server: cf.server || SERVERS[0],
        play_hours: cf.play_hours.trim() || PLAY_HOUR_PRESETS[0],
        voice_tool: cf.voice_tool.trim(),
        heroes: cf.heroes.slice(0, 4),
        roles: cf.roles.join(','),
        note: cf.note.trim(),
        ...(existingToken ? { host_token: existingToken } : {}),
      };
      const res = await DC.apiPost('/api/lfg/cards', payload, 15000);
      if (!res || res.ok === false || !res.card) {
        throw new Error((res && res.error) || '名片登记失败');
      }
      const normFid = String(res.card.steam_friend_id || fid);
      if (res.host_token && res.card.id !== undefined) {
        state.cardTokens[String(res.card.id)] = res.host_token;
        state.cardTokens[`fid:${normFid}`] = res.host_token;
        writeLS(LS_CARD_TOKENS, state.cardTokens);
      }
      saveProfile({
        nickname,
        steam_friend_id: normFid,
        server: payload.server,
        voice_tool: payload.voice_tool,
        play_hours: payload.play_hours,
      });
      state.cf.steam_friend_id = normFid;
      state.rf.host_name = nickname;
      state.rf.steam_friend_id = normFid;
      state.showCardForm = false;
      DC.toast(`📝 你的 7 天固排名片（难 ${payload.current_diff} → 难 ${payload.target_diff}）已上架！`, 'success', 4000);
      await loadCards(true);
    } catch (err) {
      DC.toast(`名片登记失败：${(err && err.message) || '网络异常'}`, 'error');
    } finally {
      cf.submitting = false;
      rerender();
    }
  }

  async function handlePingRoom(roomId) {
    if (!roomId) return;
    if (state.pingedRooms[roomId]) {
      DC.toast('已向该车队发送过预约，复制队长好友码直接进游戏加好友即可！', 'info');
      return;
    }
    try {
      const res = await DC.apiPatch(`/api/lfg/rooms/${encodeURIComponent(roomId)}`, { action: 'ping_join' });
      if (!res || res.ok === false) throw new Error((res && res.error) || '预约失败');
      state.pingedRooms[roomId] = Date.now();
      writeLS(LS_PINGED_ROOMS, state.pingedRooms);
      const target = state.rooms.find((r) => String(r.id) === String(roomId));
      if (target) {
        target.join_pings = res.room && res.room.join_pings !== undefined
          ? res.room.join_pings
          : Number(target.join_pings || 0) + 1;
      }
      DC.toast('✋ 已预约上车！记得点击「复制好友码」进 Dota 2 加队长好友！', 'success');
      rerender();
    } catch (err) {
      DC.toast(`预约失败：${(err && err.message) || '请稍后重试'}`, 'error');
    }
  }

  async function handleHostPatch(roomId, patchBody, successMsg) {
    const token = state.roomTokens[String(roomId)];
    if (!token) {
      DC.toast('未找到该车队的队长凭证', 'warn');
      return;
    }
    try {
      const res = await DC.apiPatch(
        `/api/lfg/rooms/${encodeURIComponent(roomId)}`,
        patchBody,
        { 'X-Host-Token': token }
      );
      if (!res || res.ok === false) throw new Error((res && res.error) || '更新失败');
      DC.toast(successMsg, 'success');
      await loadRooms(true);
    } catch (err) {
      DC.toast(`操作失败：${(err && err.message) || '请稍后重试'}`, 'error');
    }
  }

  async function handleSmartDetect(container) {
    const inp = container && container.querySelector('#lfg-smart-id');
    const raw = inp ? inp.value : state.smart.inputId;
    state.smart.inputId = raw;
    const digits = String(raw || '').replace(/\D/g, '');
    if (!/^\d{6,17}$/.test(digits)) {
      state.smart.error = '请输入有效的 Steam / Dota 2 好友码（6–10 位数字）或 17 位 Steam64 ID';
      DC.toast(state.smart.error, 'warn');
      rerender();
      return;
    }

    state.smart.loading = true;
    state.smart.error = '';
    rerender();
    try {
      const res = await DC.apiGet(`/api/lfg/detect?id=${encodeURIComponent(digits)}`, 14000);
      if (!res || res.ok === false) {
        throw new Error((res && res.error) || '自动读取失败，请稍后重试');
      }
      state.smart.result = res;
      state.smart.inputId = String(res.steam_friend_id || digits);
      if (res.watched_count !== undefined) {
        state.watchedCount = Number(res.watched_count || state.watchedCount || 0);
      }

      const detected = Number(res.detected_diff || 0);
      const effDiff = detected >= 1 ? clamp(detected, 1, 999) : clamp(Number(state.smart.chosenDiff) || 16, 1, 999);
      state.smart.chosenDiff = effDiff;
      state.smart.autoTrack = true;
      state.smart.syncCard = true;

      // Auto-lock same-floor radar & auto-prefill both Room & Card forms
      if (detected >= 1) {
        setMyDiff(effDiff);
      }
      const fid = String(res.steam_friend_id || digits);
      const nick = res.nickname || state.rf.host_name || '';
      const topHeroes = parseHeroSlugs(res.top_heroes || []);
      state.rf.steam_friend_id = fid;
      state.cf.steam_friend_id = fid;
      if (nick) {
        state.rf.host_name = nick;
        state.cf.nickname = nick;
      }
      state.rf.difficulty = effDiff;
      state.cf.current_diff = effDiff;
      state.cf.target_diff = Math.min(999, effDiff + 1);
      if (topHeroes.length) {
        state.rf.heroes = topHeroes.slice(0, 3);
        state.cf.heroes = topHeroes.slice(0, 4);
      }
      saveProfile({
        steam_friend_id: fid,
        ...(nick ? { nickname: nick } : {}),
      });

      DC.toast(
        detected >= 1
          ? `🎯 已识别 ${nick || fid}（难 ${detected}）并自动开启云端每 30 分钟追踪同步！`
          : `🛰️ 已验证 ${nick || fid} 并自动加入追踪！请在下方选择当前层数秒匹配同层`,
        detected >= 1 ? 'success' : 'info',
        3800
      );
    } catch (err) {
      state.smart.error = (err && err.message) || '网络连接异常，请稍后重试';
      DC.toast(`读取失败：${state.smart.error}`, 'error');
    } finally {
      state.smart.loading = false;
      rerender();
    }
  }

  async function handleSmartSaveWatch(container, enableTrack = true) {
    const res = state.smart.result;
    if (!res || !res.steam_friend_id) {
      DC.toast('请先点击「自动读取难度并匹配」', 'warn');
      return;
    }
    const diffSel = container && container.querySelector('#lfg-smart-diff');
    if (diffSel) {
      state.smart.chosenDiff = clamp(parseInt(diffSel.value, 10) || 16, 1, 999);
    }
    const fid = String(res.steam_friend_id);
    const chosenDiff = clamp(Number(state.smart.chosenDiff) || 16, 1, 999);
    const existingToken = state.watchTokens[fid] || state.cardTokens[`fid:${fid}`] || '';

    state.smart.saving = true;
    rerender();
    try {
      const payload = {
        steam_friend_id: fid,
        nickname: res.nickname || state.cf.nickname || state.rf.host_name || `玩家 ${fid.slice(-4)}`,
        avatar: res.avatar || '',
        manual_diff: chosenDiff,
        target_diff: Math.min(999, chosenDiff + 1),
        top_heroes: parseHeroSlugs(res.top_heroes || state.cf.heroes || []),
        server: state.cf.server || SERVERS[0],
        play_hours: state.cf.play_hours || PLAY_HOUR_PRESETS[0],
        voice_tool: state.cf.voice_tool || `KOOK ${KOOK_ID}`,
        auto_track: Boolean(enableTrack),
        discoverable: Boolean(enableTrack),
        sync_card: Boolean(enableTrack),
        ...(existingToken ? { host_token: existingToken } : {}),
      };
      const saved = await DC.apiPost('/api/lfg/watch', payload, 15000);
      if (!saved || saved.ok === false) {
        throw new Error((saved && saved.error) || '保存失败');
      }
      if (saved.host_token) {
        state.watchTokens[fid] = saved.host_token;
        writeLS(LS_WATCH_TOKENS, state.watchTokens);
      }
      if (saved.card && saved.card.id && (saved.card_token || saved.host_token)) {
        const ct = saved.card_token || saved.host_token;
        state.cardTokens[String(saved.card.id)] = ct;
        state.cardTokens[`fid:${fid}`] = ct;
        writeLS(LS_CARD_TOKENS, state.cardTokens);
      }
      if (saved.watched) {
        state.smart.result.watched = saved.watched;
      }
      if (saved.card) {
        state.smart.result.active_card = saved.card;
      }
      setMyDiff(chosenDiff);
      DC.toast(
        enableTrack && payload.auto_track
          ? `🛰️ 已开启长期自动追踪（当前 难 ${chosenDiff}）！云端每 30 分钟会自动同步你的最新难度`
          : '已暂停该账号的云端自动追踪',
        enableTrack && payload.auto_track ? 'success' : 'info',
        4200
      );
      await loadCards(true);
    } catch (err) {
      DC.toast(`保存失败：${(err && err.message) || '网络异常'}`, 'error');
    } finally {
      state.smart.saving = false;
      rerender();
    }
  }

  async function handleDeleteCard(cardId) {
    const token = state.cardTokens[String(cardId)];
    if (!token) {
      DC.toast('未找到该名片的管理凭证', 'warn');
      return;
    }
    try {
      const res = await DC.apiDelete(`/api/lfg/cards/${encodeURIComponent(cardId)}`, { 'X-Host-Token': token });
      if (!res || res.ok === false) throw new Error((res && res.error) || '下架失败');
      delete state.cardTokens[String(cardId)];
      writeLS(LS_CARD_TOKENS, state.cardTokens);
      DC.toast('🗑️ 已下架你的冲层固排名片', 'info');
      await loadCards(true);
    } catch (err) {
      DC.toast(`下架失败：${(err && err.message) || '请稍后重试'}`, 'error');
    }
  }

  // --------------------------------------------------------------------------
  // Event Binding
  // --------------------------------------------------------------------------
  function bindEvents(container) {
    // Smart Steam ID detect inputs
    const smartIdInp = container.querySelector('#lfg-smart-id');
    if (smartIdInp) {
      smartIdInp.addEventListener('input', () => {
        state.smart.inputId = smartIdInp.value;
      });
      smartIdInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleSmartDetect(container);
        }
      });
    }

    const smartDiffSel = container.querySelector('#lfg-smart-diff');
    if (smartDiffSel) {
      smartDiffSel.addEventListener('change', () => {
        const d = clamp(parseInt(smartDiffSel.value, 10) || 16, 1, 999);
        state.smart.chosenDiff = d;
        setMyDiff(d);
        state.rf.difficulty = d;
        state.cf.current_diff = d;
        state.cf.target_diff = Math.min(999, d + 1);
        rerender();
        // Silently persist the manually chosen floor for this legit Steam ID
        const res = state.smart.result;
        if (res && res.steam_friend_id) {
          const fid = String(res.steam_friend_id);
          const tok = state.watchTokens[fid] || state.cardTokens[`fid:${fid}`] || '';
          DC.apiPost('/api/lfg/watch', {
            steam_friend_id: fid,
            nickname: res.nickname || state.cf.nickname || '',
            avatar: res.avatar || '',
            manual_diff: d,
            target_diff: Math.min(999, d + 1),
            top_heroes: parseHeroSlugs(res.top_heroes || []),
            auto_track: true,
            discoverable: true,
            sync_card: false,
            ...(tok ? { host_token: tok } : {}),
          }, 10000).catch(() => {});
        }
      });
    }

    // Select & Checkbox listeners
    const myDiffSel = container.querySelector('#lfg-my-diff-select');
    if (myDiffSel) {
      myDiffSel.addEventListener('change', () => {
        setMyDiff(myDiffSel.value);
        rerender();
      });
    }

    const rServerSel = container.querySelector('#lfg-room-server');
    if (rServerSel) {
      rServerSel.addEventListener('change', () => {
        state.roomServer = rServerSel.value;
        rerender();
      });
    }

    const onlyOpenCb = container.querySelector('#lfg-only-open');
    if (onlyOpenCb) {
      onlyOpenCb.addEventListener('change', () => {
        state.onlyOpen = onlyOpenCb.checked;
        rerender();
      });
    }

    const autoRefCb = container.querySelector('#lfg-auto-refresh');
    if (autoRefCb) {
      autoRefCb.addEventListener('change', () => {
        state.autoRefresh = autoRefCb.checked;
        ensureAutoRefresh();
        rerender();
      });
    }

    const cServerSel = container.querySelector('#lfg-card-server');
    if (cServerSel) {
      cServerSel.addEventListener('change', () => {
        state.cardServer = cServerSel.value;
        rerender();
      });
    }

    const cHoursSel = container.querySelector('#lfg-card-hours');
    if (cHoursSel) {
      cHoursSel.addEventListener('change', () => {
        state.cardHours = cHoursSel.value;
        rerender();
      });
    }

    const cQueryInp = container.querySelector('#lfg-card-q');
    if (cQueryInp) {
      cQueryInp.addEventListener('input', () => {
        const pos = cQueryInp.selectionStart;
        state.cardQuery = cQueryInp.value;
        rerender();
        const nextInp = hostEl && hostEl.querySelector('#lfg-card-q');
        if (nextInp) {
          nextInp.focus();
          try { nextInp.setSelectionRange(pos, pos); } catch { /* ignore */ }
        }
      });
    }

    // Form submit listeners
    const roomForm = container.querySelector('#lfg-room-form');
    if (roomForm) {
      roomForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handlePublishRoom(container);
      });
    }

    const cardForm = container.querySelector('#lfg-card-form');
    if (cardForm) {
      cardForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handlePublishCard(container);
      });
    }

    // Delegated click handler inside #view-lfg
    container.onclick = (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      // Sub-tab switch
      const tabBtn = target.closest('[data-lfg-subtab]');
      if (tabBtn) {
        const nextTab = tabBtn.getAttribute('data-lfg-subtab');
        if (nextTab) {
          state.subtab = nextTab;
          if (nextTab === 'cards' && !state.cardsLoadedOnce) loadCards(false);
          if (nextTab === 'rooms' && !state.roomsLoadedOnce) loadRooms(false);
          rerender();
        }
        return;
      }

      // Quick difficulty pill or hot floor chip
      const diffBtn = target.closest('[data-lfg-diff]');
      if (diffBtn) {
        const val = diffBtn.getAttribute('data-lfg-diff');
        setMyDiff(val === 'all' ? 'all' : Number(val));
        if (state.subtab !== 'rooms') state.subtab = 'rooms';
        rerender();
        return;
      }

      // Open room form pre-filled for floor X
      const openRoomFor = target.closest('[data-lfg-open-room-for]');
      if (openRoomFor) {
        const d = clamp(parseInt(openRoomFor.getAttribute('data-lfg-open-room-for'), 10) || 16, 1, 999);
        state.rf.difficulty = d;
        state.showRoomForm = true;
        rerender();
        return;
      }

      // Jump to cards filtered around floor X
      const gotoCardsFor = target.closest('[data-lfg-goto-cards-for]');
      if (gotoCardsFor) {
        const d = clamp(parseInt(gotoCardsFor.getAttribute('data-lfg-goto-cards-for'), 10) || 16, 1, 999);
        setMyDiff(d);
        state.cardRange = 'around';
        state.subtab = 'cards';
        if (!state.cardsLoadedOnce) loadCards(false);
        rerender();
        return;
      }

      // Card floor range filter
      const crangeBtn = target.closest('[data-lfg-crange]');
      if (crangeBtn) {
        state.cardRange = crangeBtn.getAttribute('data-lfg-crange') || 'all';
        rerender();
        return;
      }

      // General LFG actions
      const actBtn = target.closest('[data-lfg-action]');
      if (actBtn) {
        const act = actBtn.getAttribute('data-lfg-action');
        if (act === 'toggle-room-form') {
          if (state.showRoomForm) syncRoomFormFromDom(container);
          state.showRoomForm = !state.showRoomForm;
          rerender();
        } else if (act === 'toggle-card-form') {
          if (state.showCardForm) syncCardFormFromDom(container);
          state.showCardForm = !state.showCardForm;
          rerender();
        } else if (act === 'refresh-rooms') {
          loadRooms(false);
        } else if (act === 'refresh-cards') {
          loadCards(false);
        } else if (act === 'reset-card-filters') {
          state.cardRange = 'all';
          state.cardServer = 'all';
          state.cardHours = 'all';
          state.cardQuery = '';
          rerender();
        } else if (act === 'smart-detect') {
          handleSmartDetect(container);
        } else if (act === 'smart-save-watch') {
          handleSmartSaveWatch(container, true);
        } else if (act === 'smart-stop-watch') {
          handleSmartSaveWatch(container, false);
        }
        return;
      }

      // 1-click fill KOOK 43627612 into voice input
      const fillKook = target.closest('[data-lfg-fill-kook]');
      if (fillKook) {
        const which = fillKook.getAttribute('data-lfg-fill-kook');
        if (which === 'room') {
          syncRoomFormFromDom(container);
          state.rf.voice_tool = `KOOK ${KOOK_ID}`;
          const inp = container.querySelector('#rf-voice');
          if (inp) inp.value = state.rf.voice_tool;
        } else {
          syncCardFormFromDom(container);
          state.cf.voice_tool = `KOOK ${KOOK_ID}`;
          const inp = container.querySelector('#cf-voice');
          if (inp) inp.value = state.cf.voice_tool;
        }
        DC.toast(`🎧 已填入 M2 KOOK 频道：${KOOK_ID}`, 'success', 2000);
        return;
      }

      // Copy KOOK ID
      const copyKook = target.closest('[data-lfg-copy-kook]');
      if (copyKook) {
        const kid = copyKook.getAttribute('data-lfg-copy-kook') || KOOK_ID;
        DC.copyText(kid).then((ok) => {
          DC.toast(ok ? `✅ 已复制 KOOK 频道号：${kid}` : `请手动复制 KOOK 频道号：${kid}`, ok ? 'success' : 'warn');
        });
        return;
      }

      // Room Form role multi-select
      const rfRole = target.closest('[data-rf-role]');
      if (rfRole) {
        syncRoomFormFromDom(container);
        const role = rfRole.getAttribute('data-rf-role');
        const idx = state.rf.needed_roles.indexOf(role);
        if (idx >= 0) state.rf.needed_roles.splice(idx, 1);
        else state.rf.needed_roles.push(role);
        rerender();
        return;
      }

      // Room Form hero multi-select (max 3)
      const rfHero = target.closest('[data-rf-hero]');
      if (rfHero) {
        syncRoomFormFromDom(container);
        const slug = rfHero.getAttribute('data-rf-hero');
        const idx = state.rf.heroes.indexOf(slug);
        if (idx >= 0) {
          state.rf.heroes.splice(idx, 1);
        } else if (state.rf.heroes.length < 3) {
          state.rf.heroes.push(slug);
        } else {
          DC.toast('最多选择 3 位英雄', 'warn', 2000);
          return;
        }
        rerender();
        return;
      }

      // Card Form play hours preset
      const cfHour = target.closest('[data-cf-hour]');
      if (cfHour) {
        syncCardFormFromDom(container);
        state.cf.play_hours = cfHour.getAttribute('data-cf-hour') || '';
        rerender();
        return;
      }

      // Card Form role multi-select
      const cfRole = target.closest('[data-cf-role]');
      if (cfRole) {
        syncCardFormFromDom(container);
        const role = cfRole.getAttribute('data-cf-role');
        const idx = state.cf.roles.indexOf(role);
        if (idx >= 0) state.cf.roles.splice(idx, 1);
        else state.cf.roles.push(role);
        rerender();
        return;
      }

      // Card Form hero multi-select (max 4)
      const cfHero = target.closest('[data-cf-hero]');
      if (cfHero) {
        syncCardFormFromDom(container);
        const slug = cfHero.getAttribute('data-cf-hero');
        const idx = state.cf.heroes.indexOf(slug);
        if (idx >= 0) {
          state.cf.heroes.splice(idx, 1);
        } else if (state.cf.heroes.length < 4) {
          state.cf.heroes.push(slug);
        } else {
          DC.toast('最多选择 4 位拿手英雄', 'warn', 2000);
          return;
        }
        rerender();
        return;
      }

      // Visitor join ping
      const pingBtn = target.closest('[data-lfg-ping]');
      if (pingBtn) {
        handlePingRoom(pingBtn.getAttribute('data-lfg-ping'));
        return;
      }

      // Host +1 / -1 slots
      const deltaBtn = target.closest('[data-lfg-slot-delta]');
      if (deltaBtn) {
        const [rid, deltaStr] = deltaBtn.getAttribute('data-lfg-slot-delta').split(':');
        const room = state.rooms.find((r) => String(r.id) === String(rid));
        if (!room) return;
        const total = clamp(Number(room.slots_total || 4), 2, 4);
        const nextFilled = clamp(Number(room.slots_filled || 1) + Number(deltaStr || 0), 1, total);
        const nextStatus = nextFilled >= total ? 'full' : 'open';
        handleHostPatch(rid, { slots_filled: nextFilled, status: nextStatus }, `已更新队内人数为 ${nextFilled}/${total}`);
        return;
      }

      // Host bump +90 min
      const bumpBtn = target.closest('[data-lfg-bump]');
      if (bumpBtn) {
        const rid = bumpBtn.getAttribute('data-lfg-bump');
        handleHostPatch(rid, { bump: true }, '🔄 已顶置车队并续时 90 分钟！');
        return;
      }

      // Host close room
      const closeBtn = target.closest('[data-lfg-close]');
      if (closeBtn) {
        const rid = closeBtn.getAttribute('data-lfg-close');
        handleHostPatch(rid, { status: 'closed' }, '✅ 已满员收车，祝你们高难一把过！');
        return;
      }

      // Owner delete 7-day card
      const delCardBtn = target.closest('[data-lfg-del-card]');
      if (delCardBtn) {
        const cid = delCardBtn.getAttribute('data-lfg-del-card');
        handleDeleteCard(cid);
      }
    };
  }

  if (window.DC) {
    DC.registerView('lfg', renderLfgView);
  }
})();
