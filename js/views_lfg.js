/* ============================================================================
   Dota 2 Midway of Madness — #/lfg 永久开黑名片大厅（自动追层 ±3）
   dota2midway.site · js/views_lfg.js
   Registers: 'lfg'
   ============================================================================ */
(function () {
  'use strict';

  const KOOK_URL = 'https://kook.vip/0sAFQF';
  const KOOK_ID = '43627612';
  const OWNER_STEAM_ID = '359749304';

  const LS_PROFILE = 'dc_lfg_profile_v1';
  const LS_CARD_TOKENS = 'dc_lfg_card_tokens_v1';

  const SERVERS = ['完美世界国服', '东南亚 SEA', '日服·港服', '欧美服'];
  const PLAY_HOUR_PRESETS = [
    '晚间 / 深夜冲层',
    '工作日晚 20:00–24:00',
    '周末全天',
    '白天在线 10:00–18:00',
    '灵活可约',
  ];
  const RANGE_PRESETS = [
    { key: 'all', label: '全部难度', min: 0, max: 0 },
    { key: '6-9', label: '难6–9', min: 6, max: 9 },
    { key: '10-15', label: '难10–15', min: 10, max: 15 },
    { key: '16-22', label: '难16–22', min: 16, max: 22 },
    { key: '22-30', label: '难22–30', min: 22, max: 30 },
    { key: '30-999', label: '难30+', min: 30, max: 999 },
  ];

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
    } catch { /* ignore */ }
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function toMs(ts) {
    if (!ts) return 0;
    const n = Number(ts);
    if (!Number.isNaN(n) && n > 0) return n < 1e12 ? n * 1000 : n;
    const p = Date.parse(String(ts));
    return Number.isNaN(p) ? 0 : p;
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
      } catch { /* fallback */ }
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

  function getDynamicMaxDiff(extra = 0) {
    const liveMax = Number(
      (DC.meta && DC.meta.verified_progress && DC.meta.verified_progress.max_difficulty) ||
      (DC.meta && DC.meta.d1_counts && DC.meta.d1_counts.max_difficulty) ||
      27
    );
    return Math.max(40, liveMax + 15, Number(extra || 0) + 5);
  }

  function renderDiffOptions(selected, includeAny = false, anyLabel = '不限') {
    const maxOpt = getDynamicMaxDiff(selected);
    const out = [];
    if (includeAny) {
      out.push(`<option value="0"${Number(selected) === 0 ? ' selected' : ''}>${DC.esc(anyLabel)}</option>`);
    }
    for (let d = 1; d <= maxOpt; d++) {
      out.push(`<option value="${d}"${Number(selected) === d ? ' selected' : ''}>难 ${d}</option>`);
    }
    return out.join('');
  }

  function updatedAgoLabel(ts, nowRef) {
    const tMs = toMs(ts);
    const nowMs = nowRef ? toMs(nowRef) : Date.now();
    if (!tMs) return '';
    const mins = Math.max(1, Math.floor(Math.max(0, nowMs - tMs) / 60000));
    if (mins < 60) return `${mins} 分钟前同步`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} 小时前同步`;
    return `${Math.floor(hours / 24)} 天前同步`;
  }

  function renderVoiceBadge(voiceStr) {
    const text = String(voiceStr || '').trim();
    if (!text) return '<span class="lfg-meta-pill">🔇 队内打字</span>';
    if (text.includes(KOOK_ID) || /kook\.vip/i.test(text)) {
      return `<a href="${KOOK_URL}" target="_blank" rel="noopener" class="lfg-meta-pill is-kook" title="点击直达大肥鹅Q KOOK 语音频道">🎧 ${DC.esc(text)} ↗</a>`;
    }
    return `<span class="lfg-meta-pill" data-no-i18n>🎙️ ${DC.esc(text)}</span>`;
  }

  function renderHeroAvatars(slugs, maxCount = 4) {
    if (!slugs.length) return '';
    return `<div class="lfg-hero-strip">${slugs.slice(0, maxCount).map((slug) => {
      const h = DC.heroBySlug[slug];
      if (!h) return '';
      const src = String(h.vert_icon || h.icon || '').trim();
      return `<a href="#/hero/${DC.esc(slug)}" class="lfg-hero-mini" ${DC.tipAttrs('hero', slug)} title="${DC.esc(h.cn)}">
        ${src ? `<img src="${DC.esc(src)}" alt="${DC.esc(h.cn)}" decoding="async">` : ''}
        <span>${DC.esc(h.cn)}</span>
      </a>`;
    }).join('')}</div>`;
  }

  // --------------------------------------------------------------------------
  // Scoped Styles
  // --------------------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById('dc-style-lfg')) return;
    const style = document.createElement('style');
    style.id = 'dc-style-lfg';
    style.textContent = `
      #view-lfg .lfg-hero {
        padding: 22px 24px 18px;
        margin-bottom: 16px;
        background:
          radial-gradient(ellipse 80% 90% at 15% 0%, rgba(16, 185, 129, 0.15) 0%, transparent 62%),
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
        letter-spacing: 0.11em;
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
      }
      #view-lfg .lfg-title {
        font-family: var(--font-display);
        font-size: clamp(22px, 2.7vw, 29px);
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
      #view-lfg .lfg-hero-right {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
      }
      #view-lfg .lfg-stat-box {
        padding: 7px 13px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.68);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        min-width: 96px;
      }
      #view-lfg .lfg-stat-k { font-size: 11px; color: var(--text-muted); }
      #view-lfg .lfg-stat-v {
        font-family: var(--font-display);
        font-size: 18px;
        font-weight: 800;
        color: var(--gold-bright);
        font-variant-numeric: tabular-nums;
      }

      /* Smart Steam ID Auto-Detect Bar */
      #view-lfg .lfg-smart-bar {
        padding: 16px 18px;
        margin-bottom: 16px;
        background:
          radial-gradient(ellipse 65% 110% at 6% 0%, rgba(56, 189, 248, 0.13) 0%, transparent 62%),
          linear-gradient(180deg, rgba(24, 17, 39, 0.96) 0%, rgba(15, 10, 26, 0.98) 100%);
        border: 1px solid rgba(56, 189, 248, 0.32);
        display: flex;
        flex-direction: column;
        gap: 11px;
      }
      #view-lfg .lfg-smart-title {
        font-family: var(--font-display);
        font-size: 15px;
        font-weight: 800;
        color: var(--gold-bright);
      }
      #view-lfg .lfg-smart-input-row {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
      #view-lfg .lfg-smart-input-row .dc-input { flex: 1 1 260px; min-width: 0; }
      #view-lfg .lfg-smart-result {
        padding: 12px 14px;
        border-radius: var(--radius-sm);
        background: rgba(10, 7, 19, 0.72);
        border: 1px solid rgba(229, 193, 107, 0.24);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      #view-lfg .lfg-smart-head {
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
        width: 42px;
        height: 42px;
        border-radius: 9px;
        border: 1px solid rgba(229, 193, 107, 0.45);
        object-fit: cover;
        flex-shrink: 0;
      }
      #view-lfg .lfg-smart-hint {
        padding: 8px 11px;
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

      /* Flexible Range Filter Bar */
      #view-lfg .lfg-filter-bar {
        padding: 16px 18px;
        margin-bottom: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      #view-lfg .lfg-filter-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      #view-lfg .lfg-range-picker {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      #view-lfg .lfg-range-label {
        font-size: 13px;
        font-weight: 700;
        color: var(--gold-bright);
        white-space: nowrap;
      }
      #view-lfg .lfg-range-sep {
        font-size: 13px;
        font-weight: 700;
        color: var(--text-dim);
      }

      /* Simplified Card Form */
      #view-lfg .lfg-form-panel {
        padding: 18px 20px;
        margin-bottom: 18px;
        border: 1px solid rgba(229, 193, 107, 0.42);
        background: linear-gradient(180deg, rgba(28, 19, 44, 0.96), rgba(15, 10, 25, 0.98));
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      #view-lfg .lfg-form-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }
      #view-lfg .lfg-fitem { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
      #view-lfg .lfg-fitem.span-2 { grid-column: span 2; }
      #view-lfg .lfg-fitem.span-3 { grid-column: 1 / -1; }
      #view-lfg .lfg-flabel {
        font-size: 12px;
        font-weight: 700;
        color: var(--text-dim);
        display: flex;
        justify-content: space-between;
        gap: 6px;
      }
      #view-lfg .lfg-flabel .req { color: var(--crimson-bright); }
      #view-lfg .lfg-range-inputs {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      #view-lfg .lfg-range-inputs .dc-select { flex: 1; min-width: 0; }
      #view-lfg .lfg-voice-row { display: flex; gap: 8px; align-items: center; }
      #view-lfg .lfg-voice-row .dc-input { flex: 1; min-width: 0; }
      #view-lfg .lfg-chip-group { display: flex; flex-wrap: wrap; gap: 6px; }
      #view-lfg .lfg-choice-chip {
        padding: 5px 10px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
        border: 1px solid var(--border);
        background: rgba(11, 7, 18, 0.6);
        color: var(--text-dim);
        cursor: pointer;
        transition: all var(--t-fast);
      }
      #view-lfg .lfg-choice-chip.is-selected {
        background: rgba(229, 193, 107, 0.16);
        border-color: var(--gold);
        color: var(--gold-bright);
      }
      #view-lfg .lfg-hero-picker {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        max-height: 156px;
        overflow-y: auto;
        padding: 8px;
        border-radius: var(--radius-sm);
        background: rgba(10, 7, 18, 0.65);
        border: 1px solid var(--border-subtle);
      }
      #view-lfg .lfg-hpick-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 8px 4px 4px;
        border-radius: 8px;
        border: 1px solid var(--border-subtle);
        background: rgba(25, 17, 40, 0.72);
        color: var(--text-dim);
        font-size: 12px;
        cursor: pointer;
      }
      #view-lfg .lfg-hpick-btn img { width: 22px; height: 22px; border-radius: 5px; object-fit: cover; }
      #view-lfg .lfg-hpick-btn.is-selected {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.2);
        color: var(--gold-bright);
        font-weight: 700;
      }
      #view-lfg .lfg-form-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        padding-top: 10px;
        border-top: 1px solid var(--border-subtle);
      }

      /* Player Cards Grid */
      #view-lfg .lfg-cards-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
        margin-bottom: 22px;
      }
      #view-lfg .lfg-card {
        padding: 16px 18px;
        border-radius: var(--radius-md);
        background: linear-gradient(180deg, rgba(25, 17, 41, 0.94), rgba(14, 9, 24, 0.96));
        border: 1px solid rgba(229, 193, 107, 0.24);
        display: flex;
        flex-direction: column;
        gap: 11px;
        min-width: 0;
        transition: border-color var(--t-fast);
      }
      #view-lfg .lfg-card:hover { border-color: rgba(229, 193, 107, 0.52); }
      #view-lfg .lfg-card-top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      #view-lfg .lfg-host-name {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
        font-size: 16px;
        font-weight: 800;
        color: var(--text);
      }
      #view-lfg .lfg-verified-badge {
        display: inline-flex;
        align-items: center;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        background: rgba(16, 185, 129, 0.14);
        border: 1px solid rgba(16, 185, 129, 0.42);
        color: #6ee7b7;
      }
      #view-lfg .lfg-owner-tag {
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        background: rgba(229, 193, 107, 0.16);
        border: 1px solid rgba(229, 193, 107, 0.45);
        color: var(--gold-bright);
      }
      #view-lfg .lfg-sub-line {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        font-size: 12px;
        color: var(--text-muted);
        margin-top: 3px;
      }
      #view-lfg .lfg-range-pill {
        padding: 6px 12px;
        border-radius: 10px;
        font-family: var(--font-display);
        font-size: 14px;
        font-weight: 800;
        background: rgba(229, 193, 107, 0.14);
        border: 1px solid rgba(229, 193, 107, 0.48);
        color: var(--gold-bright);
        white-space: nowrap;
      }
      #view-lfg .lfg-hero-strip {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      #view-lfg .lfg-hero-mini {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 9px 3px 3px;
        border-radius: 8px;
        background: rgba(11, 7, 19, 0.72);
        border: 1px solid var(--border-subtle);
        color: var(--text);
        font-size: 12px;
        font-weight: 600;
        text-decoration: none;
      }
      #view-lfg .lfg-hero-mini img {
        width: 24px;
        height: 31px;
        border-radius: 5px;
        object-fit: cover;
      }
      #view-lfg .lfg-meta-row {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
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
        border: 1px solid var(--border-subtle);
        color: var(--text-dim);
        text-decoration: none;
      }
      #view-lfg .lfg-meta-pill.is-kook {
        background: rgba(16, 185, 129, 0.12);
        border-color: rgba(16, 185, 129, 0.36);
        color: #6ee7b7;
      }
      #view-lfg .lfg-meta-pill.is-time {
        background: rgba(56, 189, 248, 0.1);
        border-color: rgba(56, 189, 248, 0.32);
        color: #7dd3fc;
      }
      #view-lfg .lfg-note {
        padding: 9px 11px;
        border-radius: var(--radius-sm);
        background: rgba(10, 7, 18, 0.64);
        border: 1px solid var(--border-subtle);
        font-size: 12.5px;
        color: var(--text-dim);
        line-height: 1.5;
      }
      #view-lfg .lfg-card-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: auto;
      }
      #view-lfg .lfg-empty-box {
        padding: 28px 20px;
        text-align: center;
        border-radius: var(--radius-md);
        background: rgba(18, 12, 31, 0.78);
        border: 1px dashed rgba(229, 193, 107, 0.32);
        margin-bottom: 22px;
      }

      /* Compact Bottom Community Strip */
      #view-lfg .lfg-comm-strip {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }
      #view-lfg .lfg-comm-box {
        padding: 14px 16px;
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }
      #view-lfg .lfg-comm-qr-pair {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      #view-lfg .lfg-comm-qr {
        width: 52px;
        height: 52px;
        border-radius: 8px;
        background: #fff;
        padding: 3px;
        border: 1.5px solid rgba(52, 211, 153, 0.7);
        cursor: pointer;
        flex-shrink: 0;
      }
      #view-lfg .lfg-comm-qr.is-highdiff {
        border-color: rgba(251, 191, 36, 0.9);
      }
      #view-lfg .lfg-comm-qr img { width: 100%; height: 100%; object-fit: contain; border-radius: 4px; display: block; }

      @media (max-width: 1024px) {
        #view-lfg .lfg-form-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        #view-lfg .lfg-fitem.span-2 { grid-column: 1 / -1; }
        #view-lfg .lfg-comm-strip { grid-template-columns: minmax(0, 1fr); }
      }
      @media (max-width: 860px) {
        #view-lfg .lfg-cards-grid { grid-template-columns: minmax(0, 1fr); }
      }
      @media (max-width: 640px) {
        #view-lfg .lfg-hero { padding: 16px 14px; }
        #view-lfg .lfg-smart-bar { padding: 14px; }
        #view-lfg .lfg-filter-bar { padding: 14px; }
        #view-lfg .lfg-form-panel { padding: 14px; }
        #view-lfg .lfg-form-grid { grid-template-columns: minmax(0, 1fr); }
        #view-lfg .lfg-card { padding: 14px; }
        #view-lfg .lfg-card-actions > * { flex: 1 1 auto; justify-content: center; }
        #view-lfg .lfg-smart-input-row { flex-direction: column; align-items: stretch; }
        #view-lfg .lfg-voice-row { flex-direction: column; align-items: stretch; }
        #view-lfg .lfg-sub-sep { display: none; }
        #view-lfg .lfg-sub-line { gap: 4px 10px; }
      }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // State
  // --------------------------------------------------------------------------
  const savedProfile = readLS(LS_PROFILE, {}) || {};

  const state = {
    filterMin: 0,      // 0 = any
    filterMax: 0,      // 0 = any
    filterServer: 'all',
    filterQuery: '',
    showForm: false,

    cards: [],
    cardsNow: null,
    cardsLoading: false,
    cardsError: '',
    cardsLoadedOnce: false,

    smart: {
      inputId: savedProfile.steam_friend_id || '',
      loading: false,
      error: '',
      result: null,
    },

    cf: {
      nickname: savedProfile.nickname || '',
      steam_friend_id: savedProfile.steam_friend_id || '',
      anchor_diff: 10,
      server: savedProfile.server || SERVERS[0],
      play_hours: savedProfile.play_hours || PLAY_HOUR_PRESETS[0],
      voice_tool: savedProfile.voice_tool || `KOOK ${KOOK_ID}`,
      heroes: [],
      note: '',
      submitting: false,
    },

    cardTokens: readLS(LS_CARD_TOKENS, {}) || {},
  };

  let hostEl = null;

  function saveProfile(partial) {
    const cur = readLS(LS_PROFILE, {}) || {};
    writeLS(LS_PROFILE, { ...cur, ...partial });
  }

  async function loadCards(silent = false) {
    if (!silent) {
      state.cardsLoading = true;
      state.cardsError = '';
      rerender();
    }
    try {
      const res = await DC.apiGet('/api/lfg/cards', 12000);
      if (!res || res.ok === false) throw new Error((res && res.error) || '拉取开黑名片失败');
      state.cards = Array.isArray(res.cards) ? res.cards : [];
      state.cardsNow = res.now || Date.now();
      state.cardsError = '';
      state.cardsLoadedOnce = true;
    } catch (err) {
      state.cardsError = (err && err.message) || '网络连接异常，请稍后重试';
    } finally {
      state.cardsLoading = false;
      if (DC.state.route === 'lfg') rerender();
    }
  }

  function getFilteredCards() {
    const q = state.filterQuery.trim().toLowerCase();
    const fMin = Number(state.filterMin || 0);
    const fMax = Number(state.filterMax || 0);
    const effMin = fMin > 0 ? fMin : 1;
    const effMax = fMax > 0 ? fMax : 999;
    const low = Math.min(effMin, effMax);
    const high = Math.max(effMin, effMax);
    const hasRangeFilter = fMin > 0 || fMax > 0;

    return state.cards.filter((c) => {
      const anchor = Number(c.anchor_diff || Math.max(Number(c.verified_max_diff || 0), Number(c.latest_diff || 0), Number(c.current_diff || 1)));
      const cMin = Math.max(1, anchor - 3);
      const cMax = anchor + 3;
      if (hasRangeFilter && (cMax < low || cMin > high)) return false;
      if (state.filterServer !== 'all' && String(c.server || '') !== state.filterServer) return false;
      if (q) {
        const diffMatch = q.match(/^(?:难|n)\s*(\d{1,3})$/i) || (/^\d{1,2}$/.test(q) ? [q, q] : null);
        if (diffMatch) {
          const targetN = parseInt(diffMatch[1], 10);
          if (targetN >= 1 && targetN >= cMin && targetN <= cMax) return true;
        }
        const heroesText = parseHeroSlugs(c.heroes || c.heroes_json).map((s) => (DC.heroBySlug[s] && DC.heroBySlug[s].cn) || s).join(' ');
        const hay = `${c.nickname || ''} ${c.steam_friend_id || ''} ${c.note || ''} ${c.play_hours || ''} 难${anchor} 难${cMin} 难${cMax} ${heroesText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      const da = Number(a.anchor_diff || a.verified_max_diff || a.current_diff || 0);
      const db = Number(b.anchor_diff || b.verified_max_diff || b.current_diff || 0);
      if (db !== da) return db - da;
      const ta = toMs(a.updated_at || a.created_at);
      const tb = toMs(b.updated_at || b.created_at);
      return tb - ta;
    });
  }

  // --------------------------------------------------------------------------
  // Render Helpers
  // --------------------------------------------------------------------------
  function renderSmartBar() {
    const sm = state.smart;
    const res = sm.result;
    let resHtml = '';

    if (sm.error) {
      resHtml = `<div class="lfg-smart-hint">⚠️ ${DC.esc(sm.error)}</div>`;
    } else if (res) {
      const fid = String(res.steam_friend_id || '');
      const d1 = res.d1 || {};
      const verifiedMax = Number(d1.verified_max_diff || 0);
      const latestDiff = Number(d1.latest_diff || 0);
      const detected = Number(res.detected_diff || 0);
      const heroes = parseHeroSlugs(res.top_heroes || []);
      const effAnchor = Math.max(1, Number(state.cf.anchor_diff || detected || 1));
      const rMin = Math.max(1, effAnchor - 3);
      const rMax = effAnchor + 3;

      resHtml = `
        <div class="lfg-smart-result">
          <div class="lfg-smart-head">
            <div class="lfg-smart-user">
              ${res.avatar ? `<img src="${DC.esc(res.avatar)}" alt="" class="lfg-smart-avatar" decoding="async">` : ''}
              <div>
                <div class="lfg-host-name">
                  <span data-no-i18n>${DC.esc(DC.cleanName(res.nickname || `Player ${fid.slice(-4)}`))}</span>
                  <span class="tag-pill tabular">ID: ${DC.esc(fid)}</span>
                  ${verifiedMax > 0 ? `<span class="lfg-verified-badge">✓ 实证通难 ${verifiedMax}</span>` : ''}
                  ${latestDiff > verifiedMax ? `<span class="tag-pill text-cyan">近期打过 难${latestDiff}</span>` : ''}
                </div>
                <div class="lfg-sub-line">
                  <span>${detected >= 1 ? `已按当前 难 ${detected} 自动定位上下 ±3 层冲层区间：难 ${rMin} – 难 ${rMax}` : '未读到精确层数，先点右侧实时拉取或直接填参考层数永久挂牌'}</span>
                </div>
                ${sm.syncNote ? `<div style="margin-top:5px;font-size:11.5px;color:${sm.syncStatus === 'done' ? '#6ee7b7' : '#fcd34d'}">${sm.syncStatus === 'running' ? '⚡ ' : (sm.syncStatus === 'done' ? '✅ ' : 'ℹ️ ')}${DC.esc(sm.syncNote)}</div>` : ''}
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              <button type="button" class="btn-ghost btn-sm" data-lfg-action="smart-sync-now"${sm.syncStatus === 'running' ? ' disabled' : ''}>${sm.syncStatus === 'running' ? '⏳ 解包中…' : '⚡ 实时拉取最新层数'}</button>
              ${fid ? `<a href="#/player/${DC.esc(fid)}?card=1" class="btn-ghost btn-sm" style="border-color:rgba(229,193,107,.55);color:var(--gold-bright)">📸 导出个人名片 PNG</a>` : ''}
              <button type="button" class="btn-gold btn-sm" data-lfg-action="open-form-prefilled">♾️ 永久挂牌（自动追层 ±3）→</button>
            </div>
          </div>
          ${heroes.length ? `
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span class="text-muted" style="font-size:12px">常用英雄：</span>
              ${renderHeroAvatars(heroes, 4)}
            </div>
          ` : ''}
        </div>
      `;
    }

    return `
      <section class="theater-frame lfg-smart-bar" aria-label="输入 Steam ID 自动识层匹配">
        <div class="lfg-smart-title">🎯 输入 Steam / Dota 2 好友码 · 自动读取你的层数与常用英雄</div>
        <div class="lfg-smart-input-row">
          <input type="text" id="lfg-smart-id" class="dc-input tabular" inputmode="numeric" maxlength="24" placeholder="输入好友码（如 359749304）或 17 位 Steam64，自动填好名片并定位难度范围…" value="${DC.esc(sm.inputId)}">
          <button type="button" class="btn-gold" data-lfg-action="smart-detect"${sm.loading ? ' disabled' : ''}>
            ${sm.loading ? '识别中…' : '⚡ 自动读取并匹配'}
          </button>
        </div>
        ${resHtml}
      </section>
    `;
  }

  function renderCardForm() {
    const cf = state.cf;
    const heroes = (DC.data && DC.data.heroes) || [];
    const anchor = clamp(Number(cf.anchor_diff || 10), 1, 999);
    const previewMin = Math.max(1, anchor - 3);
    const previewMax = anchor + 3;
    return `
      <form class="theater-frame lfg-form-panel" id="lfg-card-form" autocomplete="off">
        <div class="flex-between" style="flex-wrap:wrap;gap:8px">
          <div>
            <h3 class="display-title text-gold-bright" style="font-size:17px">♾️ 发布我的永久冲层名片（自动更新最新层数）</h3>
            <p class="text-dim" style="margin:3px 0 0;font-size:12.5px">留下 Steam 好友码即永久挂牌，无需续期：系统自动同步你的最新实证难度，并按当前层数上下浮动 ±3 层展示想冲层区间。</p>
          </div>
          <button type="button" class="btn-ghost btn-xs" data-lfg-action="toggle-form">收起 ✕</button>
        </div>

        <div class="lfg-form-grid">
          <div class="lfg-fitem">
            <label class="lfg-flabel" for="cf-name"><span>昵称 <span class="req">*</span></span></label>
            <input type="text" id="cf-name" class="dc-input" maxlength="24" placeholder="你的游戏昵称" value="${DC.esc(cf.nickname)}" required>
          </div>

          <div class="lfg-fitem">
            <label class="lfg-flabel" for="cf-fid"><span>Steam / Dota 2 好友码 <span class="req">*</span></span></label>
            <input type="text" id="cf-fid" class="dc-input tabular" inputmode="numeric" maxlength="20" placeholder="如：359749304" value="${DC.esc(cf.steam_friend_id)}" required>
          </div>

          <div class="lfg-fitem">
            <label class="lfg-flabel" for="cf-anchor"><span>当前参考层数（自动同步）</span><span style="color:var(--gold-bright);font-weight:700">冲 难${previewMin}–难${previewMax} (±3)</span></label>
            <select id="cf-anchor" class="dc-select" aria-label="当前参考层数">${renderDiffOptions(anchor, false)}</select>
          </div>

          <div class="lfg-fitem">
            <label class="lfg-flabel" for="cf-server"><span>服务器</span></label>
            <select id="cf-server" class="dc-select">
              ${SERVERS.map((s) => `<option value="${DC.esc(s)}"${cf.server === s ? ' selected' : ''}>${DC.esc(s)}</option>`).join('')}
            </select>
          </div>

          <div class="lfg-fitem">
            <label class="lfg-flabel" for="cf-hours"><span>常在线时段</span></label>
            <input type="text" id="cf-hours" class="dc-input" maxlength="32" value="${DC.esc(cf.play_hours)}" placeholder="如：晚间 20:00–24:00">
          </div>

          <div class="lfg-fitem">
            <label class="lfg-flabel" for="cf-voice"><span>语音方式</span></label>
            <div class="lfg-voice-row">
              <input type="text" id="cf-voice" class="dc-input" maxlength="40" value="${DC.esc(cf.voice_tool)}" placeholder="KOOK 43627612 / 游戏内语音">
              <button type="button" class="btn-ghost btn-xs" data-lfg-fill-kook style="white-space:nowrap">🎧 KOOK</button>
            </div>
          </div>

          <div class="lfg-fitem span-3">
            <span class="lfg-flabel"><span>快捷选时段</span></span>
            <div class="lfg-chip-group">
              ${PLAY_HOUR_PRESETS.map((p) => (
                `<button type="button" class="lfg-choice-chip${cf.play_hours === p ? ' is-selected' : ''}" data-cf-hour="${DC.esc(p)}">${DC.esc(p)}</button>`
              )).join('')}
            </div>
          </div>

          <div class="lfg-fitem span-3">
            <span class="lfg-flabel"><span>常用英雄（选填 · 最多 4 位）</span><span class="text-muted">已选 ${cf.heroes.length} / 4</span></span>
            <div class="lfg-hero-picker">
              ${heroes.map((h) => {
                const isSel = cf.heroes.includes(h.slug);
                return `<button type="button" class="lfg-hpick-btn${isSel ? ' is-selected' : ''}" data-cf-hero="${DC.esc(h.slug)}" aria-pressed="${isSel}">
                  ${h.icon ? `<img src="${DC.esc(h.icon)}" alt="" decoding="async">` : ''}
                  <span>${DC.esc(h.cn)}</span>
                </button>`;
              }).join('')}
            </div>
          </div>

          <div class="lfg-fitem span-3">
            <label class="lfg-flabel" for="cf-note"><span>一句话备注（选填）</span><span class="text-muted">最多 120 字</span></label>
            <input type="text" id="cf-note" class="dc-input" maxlength="120" placeholder="如：长驻冲层找同层稳过队友，主玩马尔斯/电炎绝手，心态好可开麦！" value="${DC.esc(cf.note)}">
          </div>
        </div>

        <div class="lfg-form-foot">
          <span class="text-muted" style="font-size:12px">💡 永久挂牌无需续期，打通更高层后名片会自动更新为「最新层数 ± 3 层」；原设备随时可下架。</span>
          <div class="flex-wrap">
            <button type="button" class="btn-ghost btn-sm" data-lfg-action="toggle-form">取消</button>
            <button type="submit" class="btn-gold btn-sm"${cf.submitting ? ' disabled' : ''}>${cf.submitting ? '正在挂牌…' : '♾️ 永久挂牌（自动追层 ±3）'}</button>
          </div>
        </div>
      </form>
    `;
  }

  function renderPlayerCard(c) {
    const id = String(c.id);
    const verifiedMax = Number(c.verified_max_diff || 0);
    const latestDiff = Number(c.latest_diff || 0);
    const liveDiff = Number(c.live_diff || Math.max(verifiedMax, latestDiff));
    const anchor = clamp(
      Number(c.anchor_diff || (liveDiff >= 1 ? liveDiff : Number(c.current_diff || 1))),
      1,
      999
    );
    const minD = Math.max(1, anchor - 3);
    const maxD = anchor + 3;
    const rangeText = `难 ${minD} – 难 ${maxD}`;
    const fid = String(c.steam_friend_id || '').trim();
    const heroes = parseHeroSlugs(c.heroes || c.heroes_json);
    const hasToken = Boolean(state.cardTokens[id]);
    const syncAgo = updatedAgoLabel(c.updated_at || c.created_at, state.cardsNow);

    return `
      <article class="lfg-card">
        <div class="lfg-card-top">
          <div style="display:flex;align-items:center;gap:10px;min-width:0">
            ${c.avatar ? `<img src="${DC.esc(c.avatar)}" alt="" class="lfg-smart-avatar" style="width:40px;height:40px;border-radius:10px" decoding="async">` : ''}
            <div style="min-width:0">
              <div class="lfg-host-name">
                <span data-no-i18n>${DC.esc(DC.cleanName(c.nickname || '冲层玩家'))}</span>
                ${verifiedMax > 0 ? `<span class="lfg-verified-badge" title="官方录像实证最新最高通关难度，自动同步">✓ 实证通难 ${verifiedMax}</span>` : ''}
                ${hasToken ? '<span class="lfg-owner-tag">我的名片</span>' : ''}
              </div>
              <div class="lfg-sub-line">
                <span>${DC.esc(c.server || '完美世界国服')}</span>
                ${c.play_hours ? `<span class="lfg-sub-sep">·</span><span>🕒 ${DC.esc(c.play_hours)}</span>` : ''}
                ${latestDiff > verifiedMax ? `<span class="lfg-sub-sep">·</span><span style="color:#7dd3fc">刚打过 难${latestDiff}</span>` : ''}
              </div>
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0">
            <span class="lfg-range-pill">🔥 想冲 ${rangeText}</span>
            <div style="font-size:11px;color:var(--text-muted);margin-top:4px">${liveDiff >= 1 ? `最新 难${liveDiff} · 上下 ±3 层` : `参考 难${anchor} · 上下 ±3 层`}</div>
          </div>
        </div>

        ${heroes.length ? renderHeroAvatars(heroes, 4) : ''}

        <div class="lfg-meta-row">
          ${renderVoiceBadge(c.voice_tool)}
          <span class="lfg-meta-pill is-time" title="永久挂牌并随玩家最新实证战绩自动更新层数">♾️ 永久挂牌 · 自动追层${syncAgo ? ` (${DC.esc(syncAgo)})` : ''}</span>
        </div>

        ${c.note ? `<div class="lfg-note" data-no-i18n>${DC.esc(c.note)}</div>` : ''}

        <div class="lfg-card-actions">
          ${fid ? `<button type="button" class="btn-gold btn-xs" data-copy-steam="${DC.esc(fid)}">📋 复制好友码 ${DC.esc(fid)}</button>` : ''}
          ${fid ? `<a href="#/player/${DC.esc(fid)}" class="btn-ghost btn-xs">📊 查战绩</a>` : ''}
          ${fid ? `<a href="#/player/${DC.esc(fid)}?card=1" class="btn-ghost btn-xs" style="border-color:rgba(229,193,107,.5);color:var(--gold-bright)">📸 导出名片 PNG</a>` : ''}
          ${hasToken ? `<button type="button" class="btn-crimson btn-xs" data-lfg-del-card="${DC.esc(id)}" style="margin-left:auto">🗑️ 下架</button>` : ''}
        </div>
      </article>
    `;
  }

  function renderLfgView(container, params = {}) {
    injectStyles();
    hostEl = container;

    if (params && params.diff) {
      const d = parseInt(params.diff, 10);
      if (d >= 1) {
        state.filterMin = Math.max(1, d - 3);
        state.filterMax = d + 3;
      }
    }

    if (!state.cardsLoadedOnce && !state.cardsLoading) {
      loadCards(false);
    }

    const list = getFilteredCards();
    const activePresetKey = RANGE_PRESETS.find((p) => p.min === Number(state.filterMin) && p.max === Number(state.filterMax))?.key || '';
    const hasFilter = Number(state.filterMin) > 0 || Number(state.filterMax) > 0;

    let cardsHtml = '';
    if (state.cardsLoading && !state.cardsLoadedOnce) {
      cardsHtml = `
        <div class="lfg-cards-grid">
          <div class="skeleton-pulse" style="height:185px"></div>
          <div class="skeleton-pulse" style="height:185px"></div>
        </div>
      `;
    } else if (state.cardsError) {
      cardsHtml = `
        <div class="error-state" style="margin-bottom:18px">
          <strong>开黑名片加载失败</strong>
          <p style="margin:8px 0 12px">${DC.esc(state.cardsError)}</p>
          <button type="button" class="btn-gold btn-sm" data-lfg-action="refresh">🔄 重试</button>
        </div>
      `;
    } else if (!list.length) {
      cardsHtml = `
        <div class="lfg-empty-box">
          <div style="font-size:16px;font-weight:800;color:var(--gold-bright);margin-bottom:6px">该难度区间暂时还没有玩家名片</div>
          <div class="text-dim" style="font-size:13px;margin-bottom:14px">可以放宽难度范围看看，或者成为第一个挂上本区间名片的人，让同层队友直接复制好友码找你！</div>
          <div class="flex-wrap" style="justify-content:center;gap:8px">
            <button type="button" class="btn-gold btn-sm" data-lfg-action="toggle-form">📝 发一张我的冲层名片</button>
            ${hasFilter ? '<button type="button" class="btn-ghost btn-sm" data-lfg-preset="all">查看全部难度名片</button>' : ''}
          </div>
        </div>
      `;
    } else {
      cardsHtml = `
        <div class="flex-between" style="margin-bottom:10px;flex-wrap:wrap;gap:8px">
          <strong class="display-title text-gold-bright" style="font-size:16px">📇 活跃冲层名片 <span class="tag-pill text-gold">${list.length} 人</span></strong>
          <span class="text-muted" style="font-size:12px">点击「复制好友码」直接进 Dota 2 加好友，或点进 KOOK ${KOOK_ID} 开麦</span>
        </div>
        <div class="lfg-cards-grid">
          ${list.map((c) => renderPlayerCard(c)).join('')}
        </div>
      `;
    }

    container.innerHTML = `
      <!-- Top Hero -->
      <section class="theater-frame lfg-hero">
        <div class="lfg-hero-top">
          <div>
            <div class="lfg-kicker">
              <span class="lfg-live-dot" aria-hidden="true"></span>
              <span>PERMANENT AUTO-TRACKING SQUAD CARDS · 永久冲层名片 · 自动追层 ±3</span>
            </div>
            <h1 class="lfg-title">⚡ 迷乱奇境永久开黑名片大厅 · 自动同步层数找队友</h1>
            <p class="lfg-sub">留下 Steam 好友码即<strong>永久挂牌</strong>：系统自动追踪你的最新实证难度，按当前层数<strong>上下浮动 ±3 层</strong>展示想冲层区间，同层队友随时复制好友码 / 进 KOOK ${KOOK_ID} 开黑！</p>
          </div>
          <div class="lfg-hero-right">
            <div class="lfg-stat-box">
              <span class="lfg-stat-k">永久冲层名片</span>
              <span class="lfg-stat-v">${DC.fmtNum(state.cards.length)}</span>
            </div>
            <button type="button" class="btn-ghost btn-sm" data-open-wechat>💬 综合群 / 高难群</button>
            <a href="https://discord.gg/HhKQ9VsnXX" target="_blank" rel="noopener" class="btn-ghost btn-sm" style="border-color:rgba(129,140,248,.55);color:#c7d2fe">🌐 Discord 语音</a>
            <a href="${KOOK_URL}" target="_blank" rel="noopener" class="btn-ghost btn-sm">🎧 KOOK ${KOOK_ID}</a>
          </div>
        </div>
      </section>

      <!-- Steam ID Auto-Detect -->
      ${renderSmartBar()}

      <!-- Flexible Difficulty Range Filter + Publish Trigger -->
      <div class="theater-frame lfg-filter-bar">
        <div class="lfg-filter-row">
          <div class="lfg-range-picker">
            <span class="lfg-range-label">🎯 想找难度范围：</span>
            <select id="lfg-f-min" class="dc-select" aria-label="筛选最低难度">${renderDiffOptions(state.filterMin, true, '不限最低')}</select>
            <span class="lfg-range-sep">到</span>
            <select id="lfg-f-max" class="dc-select" aria-label="筛选最高难度">${renderDiffOptions(state.filterMax, true, '不限最高')}</select>
            ${hasFilter ? '<button type="button" class="btn-ghost btn-xs" data-lfg-preset="all">清除范围</button>' : ''}
          </div>
          <button type="button" class="btn-gold" data-lfg-action="toggle-form">
            ${state.showForm ? '收起名片表单 ✕' : '♾️ 永久挂一张我的冲层名片'}
          </button>
        </div>

        <div class="lfg-filter-row">
          <div class="pill-tabs">
            ${RANGE_PRESETS.map((p) => (
              `<button type="button" class="pill-tab${activePresetKey === p.key ? ' is-active' : ''}" data-lfg-preset="${DC.esc(p.key)}">${DC.esc(p.label)}</button>`
            )).join('')}
          </div>
          <div class="flex-wrap" style="gap:8px;flex:1;justify-content:flex-end;min-width:220px">
            <select id="lfg-f-server" class="dc-select" aria-label="按服务器筛选">
              <option value="all"${state.filterServer === 'all' ? ' selected' : ''}>全部服务器</option>
              ${SERVERS.map((s) => `<option value="${DC.esc(s)}"${state.filterServer === s ? ' selected' : ''}>${DC.esc(s)}</option>`).join('')}
            </select>
            <input type="search" id="lfg-f-q" class="dc-input" style="max-width:230px;min-width:150px" placeholder="搜昵称 / 好友码 / 英雄…" value="${DC.esc(state.filterQuery)}">
            <button type="button" class="btn-ghost btn-sm" data-lfg-action="refresh">🔄 刷新</button>
          </div>
        </div>
      </div>

      <!-- Collapsible Simple Card Form -->
      ${state.showForm ? renderCardForm() : ''}

      <!-- Cards List -->
      ${cardsHtml}

      <!-- Compact Community Strip -->
      <section class="lfg-comm-strip" aria-label="微信群、KOOK 与站长联系方式">
        <div class="theater-frame lfg-comm-box">
          <div class="lfg-comm-qr-pair">
            <button type="button" class="lfg-comm-qr" data-open-wechat aria-label="放大加站长好友邀请进综合2群二维码" title="综合 2 群已满200人·扫码加站长好友邀请进2群">
              <img src="art/wechat_group_qr.jpg?v=395" alt="加站长好友邀请进综合2群二维码">
            </button>
            <button type="button" class="lfg-comm-qr is-highdiff" data-open-wechat aria-label="放大迷乱奇境高难冲层群二维码" title="迷乱奇境高难冲层群">
              <img src="art/wechat_highdiff_qr.jpg?v=415" alt="迷乱奇境高难冲层群二维码">
            </button>
          </div>
          <div style="min-width:0">
            <div style="font-weight:800;color:var(--gold-bright);font-size:14px">💬 综合 2 群 + 🔥 高难冲层群</div>
            <div class="text-dim" style="font-size:12px;margin-top:2px">2 群已满 200 人 · 扫码加站长好友拉进 2 群 / 直扫高难群</div>
          </div>
        </div>

        <div class="theater-frame lfg-comm-box">
          <div style="font-size:28px;flex-shrink:0" aria-hidden="true">🎧</div>
          <div style="min-width:0;flex:1">
            <div style="font-weight:800;color:var(--emerald);font-size:14px">KOOK 语音 · ID: ${KOOK_ID}</div>
            <div class="text-dim" style="font-size:12px;margin-top:2px">25 个 4 人冲层语音房 · 永久有效</div>
          </div>
          <a href="${KOOK_URL}" target="_blank" rel="noopener" class="btn-ghost btn-xs">进入 ↗</a>
        </div>

        <div class="theater-frame lfg-comm-box">
          <div style="font-size:28px;flex-shrink:0" aria-hidden="true">🎮</div>
          <div style="min-width:0;flex:1">
            <div style="font-weight:800;color:var(--gold-bright);font-size:14px">站长好友码 ${OWNER_STEAM_ID}</div>
            <div class="text-dim" style="font-size:12px;margin-top:2px">欢迎一起冲高层 · 反馈网站建议</div>
          </div>
          <button type="button" class="btn-gold btn-xs" data-copy-steam="${OWNER_STEAM_ID}">复制</button>
        </div>
      </section>
    `;

    bindEvents(container);
  }

  function rerender() {
    if (hostEl && DC.state.route === 'lfg') {
      renderLfgView(hostEl, {});
    }
  }

  // --------------------------------------------------------------------------
  // Actions & Events
  // --------------------------------------------------------------------------
  function syncFormFromDom(container) {
    if (!container) return;
    const g = (s) => container.querySelector(s);
    if (g('#cf-name')) state.cf.nickname = g('#cf-name').value;
    if (g('#cf-fid')) state.cf.steam_friend_id = g('#cf-fid').value;
    if (g('#cf-anchor')) state.cf.anchor_diff = clamp(parseInt(g('#cf-anchor').value, 10) || 10, 1, 999);
    if (g('#cf-server')) state.cf.server = g('#cf-server').value;
    if (g('#cf-hours')) state.cf.play_hours = g('#cf-hours').value;
    if (g('#cf-voice')) state.cf.voice_tool = g('#cf-voice').value;
    if (g('#cf-note')) state.cf.note = g('#cf-note').value;
  }

  function stopLfgSyncPoll() {
    if (state.smart.syncTimer) {
      clearInterval(state.smart.syncTimer);
      state.smart.syncTimer = null;
    }
  }

  async function triggerLfgInstantSync(fid, isManual = false) {
    if (!fid) return;
    stopLfgSyncPoll();
    const baseMax = Number((state.smart.result && state.smart.result.d1 && state.smart.result.d1.verified_max_diff) || 0);
    state.smart.syncStatus = 'running';
    state.smart.syncNote = '正在云端实时解包最新 .dem 录像获取精确难度（预计 30–60 秒），完成后自动更新…';
    rerender();
    try {
      const sRes = await DC.apiPost(`/api/player/${encodeURIComponent(fid)}/sync`, {}, 14000);
      if (!sRes || sRes.ok === false) {
        state.smart.syncStatus = 'error';
        state.smart.syncNote = '云端实时同步暂未就绪，已加入 30 分钟雷达自动追踪。';
        rerender();
        return;
      }
      state.smart.syncStatus = sRes.status || 'running';
      state.smart.syncNote = sRes.note || '正在云端实时解包最新录像…';
      rerender();
      if (state.smart.syncStatus === 'running') {
        let polls = 0;
        state.smart.syncTimer = setInterval(async () => {
          polls += 1;
          if (polls > 14 || DC.state.route !== 'lfg' || state.smart.inputId !== fid) {
            stopLfgSyncPoll();
            if (state.smart.syncStatus === 'running') {
              state.smart.syncStatus = 'done';
              state.smart.syncNote = '后台持续同步中，稍后重新点读取即可看到最新层数。';
              rerender();
            }
            return;
          }
          try {
            const st = await DC.apiGet(`/api/player/${encodeURIComponent(fid)}/sync-status`, 10000);
            if (!st || !st.ok) return;
            const curMax = Number(st.d1_max_diff || 0);
            if (st.status === 'done' || curMax > baseMax) {
              stopLfgSyncPoll();
              const fresh = await DC.apiGet(`/api/lfg/detect?id=${encodeURIComponent(fid)}`, 12000).catch(() => null);
              if (fresh && fresh.ok !== false) {
                state.smart.result = fresh;
                const nd = Number(fresh.detected_diff || 0);
                if (nd >= 1) {
                  state.cf.anchor_diff = nd;
                  state.filterMin = Math.max(1, nd - 3);
                  state.filterMax = nd + 3;
                }
              }
              state.smart.syncStatus = 'done';
              state.smart.syncNote = st.note || (curMax > baseMax ? `已实时解包更新：最高实证通难 ${curMax}！` : '实时同步完成，当前已是最新难度！');
              rerender();
              if (curMax > baseMax || Number(st.newly_verified || 0) > 0) {
                DC.toast(`🎯 ${state.smart.syncNote}`, 'success', 4200);
              }
            }
          } catch { /* non-fatal */ }
        }, 8000);
      } else if (isManual) {
        DC.toast(state.smart.syncNote, 'info', 3000);
      }
    } catch {
      state.smart.syncStatus = 'queued_radar';
      state.smart.syncNote = '已加入高优追踪池，下轮 30 分钟雷达将自动补全最新难度。';
      rerender();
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

    stopLfgSyncPoll();
    state.smart.syncStatus = 'idle';
    state.smart.syncNote = '';
    state.smart.loading = true;
    state.smart.error = '';
    rerender();
    try {
      const res = await DC.apiGet(`/api/lfg/detect?id=${encodeURIComponent(digits)}`, 14000);
      if (!res || res.ok === false) throw new Error((res && res.error) || '自动读取失败');
      state.smart.result = res;
      const fid = String(res.steam_friend_id || digits);
      state.smart.inputId = fid;
      const nick = res.nickname || state.cf.nickname || '';
      const topHeroes = parseHeroSlugs(res.top_heroes || []);
      const detected = Number(res.detected_diff || 0);

      state.cf.steam_friend_id = fid;
      if (nick) state.cf.nickname = nick;
      if (topHeroes.length) state.cf.heroes = topHeroes.slice(0, 4);
      if (detected >= 1) {
        const low = Math.max(1, detected - 3);
        const high = detected + 3;
        state.cf.anchor_diff = detected;
        state.filterMin = low;
        state.filterMax = high;
      }
      saveProfile({ steam_friend_id: fid, ...(nick ? { nickname: nick } : {}) });
      DC.toast(
        detected >= 1
          ? `🎯 已识别 ${nick || fid}，已自动匹配 难 ${state.filterMin}–难 ${state.filterMax} 区间并预填名片！`
          : `✅ 已加载 ${nick || fid}，正在云端自动拉取最新录像层数…`,
        'success',
        3500
      );
      const shouldInstantSync = Boolean(
        res.has_newer_unverified_match || detected < 1 || !res.d1 || Number(res.d1.verified_matches_count || 0) === 0
      );
      if (shouldInstantSync) {
        setTimeout(() => triggerLfgInstantSync(fid, false), 150);
      }
    } catch (err) {
      state.smart.error = (err && err.message) || '网络异常，请稍后重试';
      DC.toast(`读取失败：${state.smart.error}`, 'error');
    } finally {
      state.smart.loading = false;
      rerender();
    }
  }

  async function handlePublishCard(container) {
    syncFormFromDom(container);
    const cf = state.cf;
    const nickname = cf.nickname.trim();
    const fid = cf.steam_friend_id.replace(/\D/g, '');
    if (!nickname) { DC.toast('请填写游戏昵称', 'warn'); return; }
    if (!/^\d{6,17}$/.test(fid)) { DC.toast('请填写有效的 Steam 好友码（或 17 位 Steam64 ID）', 'warn'); return; }

    const anchor = clamp(Number(cf.anchor_diff) || 10, 1, 999);
    const minD = Math.max(1, anchor - 3);
    const maxD = anchor + 3;
    cf.anchor_diff = anchor;

    cf.submitting = true;
    rerender();
    try {
      const existingToken = state.cardTokens[`fid:${fid}`] || '';
      const payload = {
        nickname,
        steam_friend_id: fid,
        anchor_diff: anchor,
        current_diff: minD,
        target_diff: maxD,
        server: cf.server || SERVERS[0],
        play_hours: cf.play_hours.trim() || PLAY_HOUR_PRESETS[0],
        voice_tool: cf.voice_tool.trim() || `KOOK ${KOOK_ID}`,
        heroes: cf.heroes.slice(0, 4),
        roles: '',
        note: cf.note.trim(),
        ...(existingToken ? { host_token: existingToken } : {}),
      };
      const res = await DC.apiPost('/api/lfg/cards', payload, 15000);
      if (!res || res.ok === false || !res.card) throw new Error((res && res.error) || '名片发布失败');
      const normFid = String(res.card.steam_friend_id || fid);
      const savedMin = Number(res.card.current_diff || minD);
      const savedMax = Number(res.card.target_diff || maxD);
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
      state.showForm = false;
      DC.toast(`♾️ 你的永久冲层名片已上线（想冲 难 ${savedMin}–难 ${savedMax}，后续自动同步最新层数）！`, 'success', 4200);
      await loadCards(true);
    } catch (err) {
      DC.toast(`发布失败：${(err && err.message) || '网络异常'}`, 'error');
    } finally {
      cf.submitting = false;
      rerender();
    }
  }

  async function handleDeleteCard(cardId) {
    const token = state.cardTokens[String(cardId)];
    if (!token) { DC.toast('未找到该名片的管理凭证', 'warn'); return; }
    try {
      const res = await DC.apiDelete(`/api/lfg/cards/${encodeURIComponent(cardId)}`, { 'X-Host-Token': token });
      if (!res || res.ok === false) throw new Error((res && res.error) || '下架失败');
      delete state.cardTokens[String(cardId)];
      writeLS(LS_CARD_TOKENS, state.cardTokens);
      DC.toast('🗑️ 已下架你的开黑名片', 'info');
      await loadCards(true);
    } catch (err) {
      DC.toast(`下架失败：${(err && err.message) || '请稍后重试'}`, 'error');
    }
  }

  function bindEvents(container) {
    const smartInp = container.querySelector('#lfg-smart-id');
    if (smartInp) {
      smartInp.addEventListener('input', () => { state.smart.inputId = smartInp.value; });
      smartInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); handleSmartDetect(container); }
      });
    }

    const fMin = container.querySelector('#lfg-f-min');
    if (fMin) {
      fMin.addEventListener('change', () => {
        state.filterMin = parseInt(fMin.value, 10) || 0;
        if (state.filterMax > 0 && state.filterMin > state.filterMax) state.filterMax = state.filterMin;
        rerender();
      });
    }
    const fMax = container.querySelector('#lfg-f-max');
    if (fMax) {
      fMax.addEventListener('change', () => {
        state.filterMax = parseInt(fMax.value, 10) || 0;
        if (state.filterMin > 0 && state.filterMax > 0 && state.filterMax < state.filterMin) state.filterMin = state.filterMax;
        rerender();
      });
    }
    const fServer = container.querySelector('#lfg-f-server');
    if (fServer) {
      fServer.addEventListener('change', () => { state.filterServer = fServer.value; rerender(); });
    }
    const fQ = container.querySelector('#lfg-f-q');
    if (fQ) {
      fQ.addEventListener('input', () => {
        const pos = fQ.selectionStart;
        state.filterQuery = fQ.value;
        rerender();
        const next = hostEl && hostEl.querySelector('#lfg-f-q');
        if (next) {
          next.focus();
          try { next.setSelectionRange(pos, pos); } catch { /* ignore */ }
        }
      });
    }

    const cfAnchor = container.querySelector('#cf-anchor');
    if (cfAnchor) {
      cfAnchor.addEventListener('change', () => {
        syncFormFromDom(container);
        rerender();
      });
    }

    const form = container.querySelector('#lfg-card-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        handlePublishCard(container);
      });
    }

    container.onclick = (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      const preset = target.closest('[data-lfg-preset]');
      if (preset) {
        const key = preset.getAttribute('data-lfg-preset');
        const found = RANGE_PRESETS.find((p) => p.key === key);
        if (found) {
          state.filterMin = found.min;
          state.filterMax = found.max;
          rerender();
        }
        return;
      }

      const actBtn = target.closest('[data-lfg-action]');
      if (actBtn) {
        const act = actBtn.getAttribute('data-lfg-action');
        if (act === 'smart-detect') {
          handleSmartDetect(container);
        } else if (act === 'smart-sync-now') {
          const fid = String((state.smart.result && state.smart.result.steam_friend_id) || state.smart.inputId || '').replace(/\D/g, '');
          if (fid) triggerLfgInstantSync(fid, true);
        } else if (act === 'toggle-form') {
          if (state.showForm) syncFormFromDom(container);
          state.showForm = !state.showForm;
          rerender();
        } else if (act === 'open-form-prefilled') {
          state.showForm = true;
          rerender();
        } else if (act === 'refresh') {
          loadCards(false);
        }
        return;
      }

      if (target.closest('[data-lfg-fill-kook]')) {
        syncFormFromDom(container);
        state.cf.voice_tool = `KOOK ${KOOK_ID}`;
        const inp = container.querySelector('#cf-voice');
        if (inp) inp.value = state.cf.voice_tool;
        DC.toast(`🎧 已填入 KOOK ${KOOK_ID}`, 'success', 1800);
        return;
      }

      const hourBtn = target.closest('[data-cf-hour]');
      if (hourBtn) {
        syncFormFromDom(container);
        state.cf.play_hours = hourBtn.getAttribute('data-cf-hour') || '';
        rerender();
        return;
      }

      const heroBtn = target.closest('[data-cf-hero]');
      if (heroBtn) {
        syncFormFromDom(container);
        const slug = heroBtn.getAttribute('data-cf-hero');
        const idx = state.cf.heroes.indexOf(slug);
        if (idx >= 0) state.cf.heroes.splice(idx, 1);
        else if (state.cf.heroes.length < 4) state.cf.heroes.push(slug);
        else { DC.toast('最多选择 4 位英雄', 'warn', 1800); return; }
        rerender();
        return;
      }

      const delBtn = target.closest('[data-lfg-del-card]');
      if (delBtn) {
        handleDeleteCard(delBtn.getAttribute('data-lfg-del-card'));
      }
    };
  }

  if (window.DC) {
    DC.registerView('lfg', renderLfgView);
  }
})();
