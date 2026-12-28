/* ============================================================================
 * Midway of Madness — Carnival Tools Hub (#/tools)
 * 1. Mystery Shuffle Chest Tracker (Local 0.25x Screen-Capture Slow-Mo + Overlay Pins + 12-Chest Interactive Board)
 * 2. "Who to Play?" Dark Carnival 32-Hero Roulette Wheel + 4-Player Squad Randomizer
 * 3. Souvenir Collection Checklist & In-Run 3-Slot Target Tracker (localStorage)
 * ============================================================================ */
(() => {
  'use strict';

  const STORAGE_SOUV_COL = 'dc_tools_souv_collected_v1';
  const STORAGE_SOUV_RUN = 'dc_tools_souv_run_targets_v1';
  const STORAGE_WHEEL_EXCL = 'dc_tools_wheel_excluded_v1';

  const HIGH_DIFF_SLUGS = new Set([
    'kez', 'legion_commander', 'snapfire', 'kunkka',
    'windrunner', 'ursa', 'hoodwink', 'marci',
    'muerta', 'mars', 'dawnbreaker', 'dazzle',
  ]);

  const TANK_SLUGS = new Set(['kunkka', 'legion_commander', 'mars', 'axe', 'dawnbreaker', 'shredder', 'spirit_breaker', 'marci']);
  const DISPEL_SLUGS = new Set(['legion_commander', 'oracle', 'dazzle']);
  const CARRY_SLUGS = new Set(['kez', 'windrunner', 'ursa', 'hoodwink', 'muerta', 'sniper', 'troll_warlord', 'marci', 'snapfire', 'gyrocopter', 'arc_warden']);

  const PIN_TYPES = [
    { id: 'gold500', icon: '💰', label: '500金币', short: '500g', color: '#facc15', bg: 'rgba(250, 204, 21, 0.24)' },
    { id: 'life', icon: '❤️', label: '+1 生命', short: '+1命', color: '#fb7185', bg: 'rgba(251, 113, 133, 0.26)' },
    { id: 'bomb', icon: '💣', label: '地雷避坑', short: '地雷', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.24)' },
    { id: 'p1', icon: '1️⃣', label: '1P负责', short: '1P', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.24)' },
    { id: 'p2', icon: '2️⃣', label: '2P负责', short: '2P', color: '#4ade80', bg: 'rgba(74, 222, 128, 0.24)' },
    { id: 'p3', icon: '3️⃣', label: '3P负责', short: '3P', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.24)' },
    { id: 'p4', icon: '4️⃣', label: '4P负责', short: '4P', color: '#fb923c', bg: 'rgba(251, 146, 60, 0.24)' },
  ];

  const CHEST_MARKS = [
    { id: 'empty', icon: '📦', label: '未标记', short: '空', cls: '' },
    { id: 'gold500', icon: '💰', label: '500金币', short: '500g', cls: 'is-gold' },
    { id: 'life', icon: '❤️', label: '+1 生命', short: '+1命', cls: 'is-life' },
    { id: 'gold150', icon: '🪙', label: '小金币', short: '小币', cls: 'is-small' },
    { id: 'bomb', icon: '💣', label: '地雷', short: '雷', cls: 'is-bomb' },
  ];

  const WHEEL_PALETTE = [
    '#2a163f', '#1c2444', '#381533', '#192a3a',
    '#2e1d3e', '#24183a', '#351b2c', '#1b263c',
  ];

  let stylesInjected = false;
  let toolsContainer = null;

  function loadJsonLS(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJsonLS(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // ignore quota/private mode errors
    }
  }

  const toolsState = {
    subtab: 'shuffle', // 'shuffle' | 'wheel' | 'souvenirs'

    // Tab 1: Mystery Shuffle
    shuffleMode: 'video', // 'video' | 'board'
    captureStream: null,
    mediaRecorder: null,
    recordedChunks: [],
    isRecording: false,
    recStartMs: 0,
    recTimer: null,
    videoUrl: '',
    playbackRate: 0.25,
    activePinType: 'gold500',
    pins: [], // { xPct, yPct, typeId }
    // Interactive 12-chest board
    chests: Array.from({ length: 12 }, (_, i) => ({ slot: i + 1, mark: 'empty' })),
    boardBrush: 'gold500',
    swapMode: false,
    swapFirstIdx: -1,
    swapHistory: [],

    // Tab 2: Roulette Wheel
    wheelPool: 'all', // 'all' | 'highdiff'
    wheelExcluded: new Set(loadJsonLS(STORAGE_WHEEL_EXCL, [])),
    wheelMuted: false,
    wheelSpinning: false,
    wheelAngle: 0,
    wheelWinner: null,
    squadResult: null,
    wheelImgCache: {},

    // Tab 3: Souvenirs
    souvCollected: new Set(loadJsonLS(STORAGE_SOUV_COL, [])),
    souvRunTargets: loadJsonLS(STORAGE_SOUV_RUN, []),
    souvFilter: 'all', // 'all' | 'collected' | 'missing'
    souvHeroFilter: 'all',
    souvSearch: '',
  };

  function injectToolsStyles() {
    if (stylesInjected) return;
    stylesInjected = true;
    const style = document.createElement('style');
    style.id = 'dc-tools-styles';
    style.textContent = `
      .tl-tabs-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 18px;
        padding: 7px;
        border-radius: 14px;
        background: rgba(16, 10, 30, 0.78);
        border: 1px solid rgba(229, 193, 107, 0.22);
      }
      .tl-tab-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 9px 16px;
        border-radius: 10px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--text-dim);
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.18s ease;
      }
      .tl-tab-btn:hover {
        color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.08);
      }
      .tl-tab-btn.is-active {
        color: #140c1f;
        background: linear-gradient(135deg, #f7dc94, #e5b857);
        border-color: #fde68a;
        box-shadow: 0 4px 16px rgba(245, 197, 66, 0.26);
      }
      .tl-tab-badge {
        font-size: 10.5px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(0, 0, 0, 0.22);
      }
      .tl-tab-btn:not(.is-active) .tl-tab-badge {
        background: rgba(229, 193, 107, 0.14);
        color: #f7dc94;
      }

      /* ===== SHUFFLE HELPER ===== */
      .tl-shuffle-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.55fr) minmax(300px, 1fr);
        gap: 16px;
        align-items: start;
      }
      @media (max-width: 980px) {
        .tl-shuffle-grid { grid-template-columns: 1fr; }
      }
      .tl-video-stage {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 14px;
        overflow: hidden;
        background: radial-gradient(circle at 50% 35%, rgba(62, 32, 92, 0.45), rgba(10, 7, 18, 0.96));
        border: 1px solid rgba(229, 193, 107, 0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .tl-video-stage video {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
        background: #07050d;
      }
      .tl-pin-layer {
        position: absolute;
        inset: 0;
        cursor: crosshair;
        z-index: 4;
      }
      .tl-pin-dot {
        position: absolute;
        transform: translate(-50%, -50%);
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 800;
        color: #fff;
        border: 2px solid #facc15;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.72);
        pointer-events: auto;
        cursor: pointer;
        user-select: none;
        animation: tlPinPop 0.16s ease-out;
      }
      @keyframes tlPinPop {
        from { transform: translate(-50%, -50%) scale(0.5); opacity: 0.4; }
        to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
      }
      .tl-stage-empty {
        text-align: center;
        padding: 28px 20px;
        max-width: 480px;
        z-index: 2;
      }
      .tl-rec-pill {
        position: absolute;
        top: 12px;
        left: 12px;
        z-index: 6;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 11px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 800;
        background: rgba(190, 18, 60, 0.92);
        color: #fff5f7;
        border: 1px solid rgba(254, 205, 211, 0.65);
      }
      .tl-rec-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #fff;
        animation: tlPulse 1s infinite;
      }
      @keyframes tlPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.25; }
      }
      .tl-ctrl-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 7px;
        margin-top: 10px;
      }
      .tl-pin-palette {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 10px;
        padding: 9px 10px;
        border-radius: 11px;
        background: rgba(14, 10, 26, 0.68);
        border: 1px solid rgba(229, 193, 107, 0.18);
      }
      .tl-brush-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 5px 10px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 700;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(255, 255, 255, 0.04);
        color: var(--text-dim);
        cursor: pointer;
      }
      .tl-brush-btn.is-active {
        border-color: var(--gold-bright);
        background: rgba(250, 204, 21, 0.18);
        color: #fff8e1;
      }

      /* Interactive 12-chest grid */
      .tl-chest-board {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin-top: 12px;
      }
      @media (max-width: 560px) {
        .tl-chest-board { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      }
      .tl-chest-cell {
        position: relative;
        padding: 14px 8px;
        border-radius: 12px;
        background: rgba(24, 16, 42, 0.85);
        border: 1.5px solid rgba(229, 193, 107, 0.22);
        text-align: center;
        cursor: pointer;
        transition: transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
        user-select: none;
      }
      .tl-chest-cell:hover {
        transform: translateY(-2px);
        border-color: rgba(250, 204, 21, 0.55);
      }
      .tl-chest-cell.is-gold {
        background: linear-gradient(145deg, rgba(250, 204, 21, 0.18), rgba(28, 19, 44, 0.92));
        border-color: rgba(250, 204, 21, 0.72);
        box-shadow: 0 0 14px rgba(250, 204, 21, 0.18);
      }
      .tl-chest-cell.is-life {
        background: linear-gradient(145deg, rgba(251, 113, 133, 0.22), rgba(32, 16, 42, 0.92));
        border-color: rgba(251, 113, 133, 0.75);
        box-shadow: 0 0 14px rgba(251, 113, 133, 0.22);
      }
      .tl-chest-cell.is-small {
        border-color: rgba(56, 189, 248, 0.5);
        background: rgba(56, 189, 248, 0.09);
      }
      .tl-chest-cell.is-bomb {
        border-color: rgba(148, 163, 184, 0.45);
        background: rgba(30, 34, 48, 0.85);
        opacity: 0.75;
      }
      .tl-chest-cell.is-swap-src {
        outline: 2.5px solid #38bdf8;
        box-shadow: 0 0 18px rgba(56, 189, 248, 0.45);
      }
      .tl-chest-num {
        position: absolute;
        top: 6px;
        left: 8px;
        font-size: 11px;
        font-weight: 800;
        color: var(--text-muted);
      }
      .tl-chest-ico {
        font-size: 28px;
        line-height: 1.2;
      }
      .tl-chest-lbl {
        font-size: 12px;
        font-weight: 700;
        margin-top: 4px;
        color: #f8f2ff;
      }

      /* ===== ROULETTE WHEEL ===== */
      .tl-wheel-layout {
        display: grid;
        grid-template-columns: minmax(0, 500px) minmax(0, 1fr);
        gap: 20px;
        align-items: start;
      }
      @media (max-width: 960px) {
        .tl-wheel-layout { grid-template-columns: 1fr; }
      }
      .tl-wheel-wrap {
        position: relative;
        width: 100%;
        max-width: 480px;
        margin: 0 auto;
        aspect-ratio: 1 / 1;
      }
      .tl-wheel-canvas {
        width: 100%;
        height: 100%;
        display: block;
      }
      .tl-wheel-pointer {
        position: absolute;
        top: -8px;
        left: 50%;
        transform: translateX(-50%);
        width: 0;
        height: 0;
        border-left: 14px solid transparent;
        border-right: 14px solid transparent;
        border-top: 28px solid #facc15;
        filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.85));
        z-index: 4;
      }
      .tl-wheel-center-btn {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 78px;
        height: 78px;
        border-radius: 50%;
        border: 3px solid #fde68a;
        background: radial-gradient(circle at 35% 30%, #f7dc94, #b45309 85%);
        color: #160c1f;
        font-size: 14px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 0 22px rgba(250, 204, 21, 0.45);
        transition: transform 0.15s ease;
        z-index: 5;
      }
      .tl-wheel-center-btn:hover { transform: translate(-50%, -50%) scale(1.06); }
      .tl-wheel-center-btn:disabled { opacity: 0.65; cursor: wait; }

      .tl-winner-card {
        padding: 16px;
        border-radius: 16px;
        background: linear-gradient(135deg, rgba(250, 204, 21, 0.14), rgba(26, 16, 44, 0.92) 55%);
        border: 1.5px solid rgba(250, 204, 21, 0.48);
        display: flex;
        align-items: center;
        gap: 14px;
        flex-wrap: wrap;
      }
      .tl-winner-av {
        width: 92px;
        height: 54px;
        border-radius: 10px;
        object-fit: cover;
        border: 2px solid #facc15;
      }
      .tl-squad-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        margin-top: 12px;
      }
      @media (max-width: 560px) {
        .tl-squad-grid { grid-template-columns: 1fr; }
      }
      .tl-sq-card {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px;
        border-radius: 12px;
        background: rgba(20, 14, 36, 0.85);
        border: 1px solid rgba(229, 193, 107, 0.24);
      }
      .tl-sq-card img {
        width: 64px;
        height: 38px;
        border-radius: 8px;
        object-fit: cover;
        border: 1.5px solid rgba(229, 193, 107, 0.45);
      }

      /* ===== SOUVENIR CHECKLIST ===== */
      .tl-souv-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 12px;
      }
      .tl-prog-track {
        width: 100%;
        height: 10px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        overflow: hidden;
        margin: 8px 0 14px;
      }
      .tl-prog-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #34d399, #facc15);
        transition: width 0.25s ease;
      }
      .tl-run-slots {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 14px;
      }
      @media (max-width: 720px) {
        .tl-run-slots { grid-template-columns: 1fr; }
      }
      .tl-run-slot {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(22, 16, 40, 0.82);
        border: 1px dashed rgba(229, 193, 107, 0.32);
        min-height: 60px;
      }
      .tl-run-slot.is-filled {
        border-style: solid;
        border-color: rgba(52, 211, 153, 0.55);
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(22, 16, 40, 0.9));
      }
      .tl-run-slot img {
        width: 40px;
        height: 40px;
        border-radius: 8px;
        object-fit: cover;
        border: 1.5px solid rgba(52, 211, 153, 0.65);
      }
      .tl-souv-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 10px;
      }
      .tl-souv-card {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 10px;
        border-radius: 11px;
        background: rgba(18, 13, 32, 0.84);
        border: 1px solid rgba(255, 255, 255, 0.08);
        transition: all 0.15s ease;
      }
      .tl-souv-card.is-collected {
        border-color: rgba(250, 204, 21, 0.55);
        background: linear-gradient(135deg, rgba(250, 204, 21, 0.12), rgba(24, 17, 42, 0.92));
      }
      .tl-souv-card img {
        width: 44px;
        height: 44px;
        border-radius: 9px;
        object-fit: cover;
        flex-shrink: 0;
        border: 1.5px solid rgba(229, 193, 107, 0.35);
      }
      .tl-souv-card:not(.is-collected) img {
        filter: grayscale(0.45) brightness(0.82);
      }
      .tl-souv-acts {
        display: flex;
        gap: 4px;
        margin-top: 5px;
      }
      .tl-mini-btn {
        font-size: 11px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 6px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.05);
        color: var(--text-dim);
        cursor: pointer;
      }
      .tl-mini-btn:hover { border-color: var(--gold-bright); color: var(--gold-bright); }
      .tl-mini-btn.is-on {
        background: rgba(250, 204, 21, 0.22);
        border-color: #facc15;
        color: #fef08a;
      }
      .tl-mini-btn.is-pin-on {
        background: rgba(52, 211, 153, 0.22);
        border-color: #34d399;
        color: #a7f3d0;
      }
    `;
    document.head.appendChild(style);
  }

  // ---- WebAudio roulette tick ----
  let audioCtx = null;
  function playTick(freq = 640, dur = 0.03) {
    if (toolsState.wheelMuted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch {
      // ignore autoplay blocks
    }
  }

  function getActiveWheelHeroes() {
    const all = Object.values(DC.heroBySlug || {}).sort((a, b) => (a.cn || a.slug).localeCompare(b.cn || b.slug, 'zh'));
    let pool = toolsState.wheelPool === 'highdiff'
      ? all.filter((h) => HIGH_DIFF_SLUGS.has(h.slug))
      : all;
    const filtered = pool.filter((h) => !toolsState.wheelExcluded.has(h.slug));
    return filtered.length >= 2 ? filtered : pool;
  }

  function drawWheelCanvas() {
    const canvas = toolsContainer && toolsContainer.querySelector('#tl-wheel-canvas');
    if (!canvas) return;
    const heroes = getActiveWheelHeroes();
    const n = heroes.length;
    if (!n) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = 480;
    if (canvas.width !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 14;
    const slice = (Math.PI * 2) / n;

    // Outer gold halo ring
    ctx.beginPath();
    ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
    ctx.fillStyle = '#18102a';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#e5c16b';
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(toolsState.wheelAngle);

    for (let i = 0; i < n; i++) {
      const h = heroes[i];
      const a0 = i * slice - Math.PI / 2;
      const a1 = a0 + slice;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = WHEEL_PALETTE[i % WHEEL_PALETTE.length];
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(229, 193, 107, 0.35)';
      ctx.stroke();

      // Label along slice radius
      ctx.save();
      ctx.rotate(a0 + slice / 2);
      const isNonZh = DC.state && DC.state.lang && DC.state.lang !== 'zh';
      const label = (isNonZh ? (h.en || h.slug) : (h.cn || h.slug)).slice(0, isNonZh ? 11 : 5);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = HIGH_DIFF_SLUGS.has(h.slug) ? '#fde68a' : '#e9e2f8';
      ctx.font = `700 ${n > 20 ? 11 : 13.5}px system-ui, -apple-system, sans-serif`;
      ctx.fillText(label, r - 12, 0);

      // Mini circular dot for high-diff meta heroes
      if (HIGH_DIFF_SLUGS.has(h.slug)) {
        ctx.beginPath();
        ctx.arc(r - 5, 0, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#facc15';
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }

  function spinWheel() {
    if (toolsState.wheelSpinning) return;
    const heroes = getActiveWheelHeroes();
    const n = heroes.length;
    if (!n) return;

    toolsState.wheelSpinning = true;
    const spinBtn = toolsContainer && toolsContainer.querySelector('#tl-spin-btn');
    if (spinBtn) spinBtn.disabled = true;

    const startAngle = toolsState.wheelAngle;
    const extraSpins = (5 + Math.random() * 3) * Math.PI * 2;
    const targetOffset = Math.random() * Math.PI * 2;
    const totalDelta = extraSpins + targetOffset;
    const duration = 3600;
    const t0 = performance.now();
    const slice = (Math.PI * 2) / n;
    let lastSliceIdx = -1;

    function frame(now) {
      const elapsed = now - t0;
      const p = Math.min(1, elapsed / duration);
      // easeOutQuart
      const eased = 1 - Math.pow(1 - p, 4);
      toolsState.wheelAngle = startAngle + totalDelta * eased;

      const norm = ((-toolsState.wheelAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const curIdx = Math.floor(norm / slice) % n;
      if (curIdx !== lastSliceIdx) {
        lastSliceIdx = curIdx;
        playTick(540 + (1 - p) * 280, 0.025);
      }

      drawWheelCanvas();
      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        toolsState.wheelSpinning = false;
        toolsState.wheelWinner = heroes[curIdx];
        playTick(880, 0.14);
        setTimeout(() => playTick(1174, 0.18), 90);
        renderToolsDOM();
      }
    }
    requestAnimationFrame(frame);
  }

  function rollRandomSquad() {
    const heroes = getActiveWheelHeroes().slice();
    if (heroes.length < 4) {
      DC.toast('候选英雄不足 4 个，请先放开英雄池筛选！', 'info', 2500);
      return;
    }
    for (let i = heroes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [heroes[i], heroes[j]] = [heroes[j], heroes[i]];
    }
    const picked = heroes.slice(0, 4);
    const slugs = picked.map((h) => h.slug);
    const hasTank = slugs.some((s) => TANK_SLUGS.has(s));
    const hasDispel = slugs.some((s) => DISPEL_SLUGS.has(s));
    const hasCarry = slugs.some((s) => CARRY_SLUGS.has(s));
    const score = (hasTank ? 1 : 0) + (hasDispel ? 1 : 0) + (hasCarry ? 1 : 0) + (slugs.includes('kunkka') || slugs.includes('snapfire') ? 1 : 0);

    let verdict = '🎪 整活娱乐队：能过算我输，但快乐值直接拉满！';
    if (score >= 4) verdict = '👑 天胡冲层队：前排、驱散、主 C 齐全，直接干高难！';
    else if (score === 3) verdict = '⚔️ 扎实开黑队：结构很稳，中低难稳推、高难看手法！';
    else if (score === 2) verdict = '🎲 野生杂耍队：伤害或者生存缺一环，靠神抽纪念品救场！';

    toolsState.squadResult = { picked, hasTank, hasDispel, hasCarry, verdict };
    playTick(780, 0.1);
    renderToolsDOM();
  }

  // ---- Screen Capture & Local Slow-Mo for Mystery Shuffle ----
  function stopCaptureStream() {
    if (toolsState.recTimer) {
      clearInterval(toolsState.recTimer);
      toolsState.recTimer = null;
    }
    if (toolsState.mediaRecorder && toolsState.mediaRecorder.state !== 'inactive') {
      try { toolsState.mediaRecorder.stop(); } catch {}
    }
    if (toolsState.captureStream) {
      toolsState.captureStream.getTracks().forEach((tr) => {
        try { tr.stop(); } catch {}
      });
      toolsState.captureStream = null;
    }
    toolsState.isRecording = false;
  }

  async function startShuffleCapture() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      DC.toast('当前浏览器不支持网页录屏，请使用桌面版 Chrome / Edge，或直接拖入本地录屏视频！', 'info', 3800);
      return;
    }
    try {
      stopCaptureStream();
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 30, max: 60 } },
        audio: false,
      });
      toolsState.captureStream = stream;
      toolsState.recordedChunks = [];
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : (MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : '');
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      toolsState.mediaRecorder = rec;
      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) toolsState.recordedChunks.push(ev.data);
      };
      rec.onstop = () => {
        if (toolsState.recordedChunks.length) {
          if (toolsState.videoUrl) URL.revokeObjectURL(toolsState.videoUrl);
          const blob = new Blob(toolsState.recordedChunks, { type: mime || 'video/webm' });
          toolsState.videoUrl = URL.createObjectURL(blob);
          toolsState.pins = [];
          DC.toast('🎬 洗牌片段已录制完成！已自动切换 0.25× 慢放，可点击画面直接插旗标记！', 'info', 3500);
        }
        stopCaptureStream();
        renderToolsDOM();
        setTimeout(() => {
          const v = toolsContainer && toolsContainer.querySelector('#tl-shuffle-video');
          if (v) {
            v.playbackRate = toolsState.playbackRate;
            v.play().catch(() => {});
          }
        }, 120);
      };
      stream.getVideoTracks()[0].onended = () => {
        if (toolsState.isRecording && toolsState.mediaRecorder && toolsState.mediaRecorder.state !== 'inactive') {
          toolsState.mediaRecorder.stop();
        }
      };

      rec.start(250);
      toolsState.isRecording = true;
      toolsState.recStartMs = Date.now();
      renderToolsDOM();

      // Show live preview while recording
      setTimeout(() => {
        const liveV = toolsContainer && toolsContainer.querySelector('#tl-live-video');
        if (liveV && toolsState.captureStream) {
          liveV.srcObject = toolsState.captureStream;
          liveV.play().catch(() => {});
        }
      }, 60);

      toolsState.recTimer = setInterval(() => {
        const el = toolsContainer && toolsContainer.querySelector('#tl-rec-sec');
        if (el) {
          const sec = ((Date.now() - toolsState.recStartMs) / 1000).toFixed(1);
          el.textContent = `${sec}s`;
        }
      }, 200);
    } catch {
      DC.toast('已取消窗口捕获。你也可以直接点击「导入本地视频」或切换到「12 格手标板」。', 'info', 2800);
    }
  }

  function finishShuffleRecording() {
    if (toolsState.mediaRecorder && toolsState.mediaRecorder.state !== 'inactive') {
      toolsState.mediaRecorder.stop();
    } else {
      stopCaptureStream();
      renderToolsDOM();
    }
  }

  function generateChestCallout() {
    const lives = toolsState.chests.filter((c) => c.mark === 'life').map((c) => `#${c.slot}`);
    const g500 = toolsState.chests.filter((c) => c.mark === 'gold500').map((c) => `#${c.slot}`);
    const bombs = toolsState.chests.filter((c) => c.mark === 'bomb').map((c) => `#${c.slot}`);
    const prio = [...lives, ...g500];
    if (!prio.length) return '请先在左侧点选标出 ❤️ 生命 或 💰 500 金币箱子位置，即可自动生成 4 人分工报点！';

    const buckets = [[], [], [], []];
    prio.forEach((slotStr, idx) => {
      buckets[idx % 4].push(slotStr);
    });
    const lines = [
      `🎁 盲盒报点 | ❤️生命: ${lives.length ? lives.join(' ') : '未标'} | 💰500金: ${g500.length ? g500.join(' ') : '未标'}${bombs.length ? ` | 💣避雷: ${bombs.join(' ')}` : ''}`,
      `1P开: ${buckets[0].join(' ') || '补位'} | 2P开: ${buckets[1].join(' ') || '补位'} | 3P开: ${buckets[2].join(' ') || '补位'} | 4P开: ${buckets[3].join(' ') || '补位'}`,
    ];
    return lines.join('\n');
  }

  function renderShuffleTab() {
    const activePin = PIN_TYPES.find((p) => p.id === toolsState.activePinType) || PIN_TYPES[0];
    const callout = generateChestCallout();
    const g500Cnt = toolsState.chests.filter((c) => c.mark === 'gold500').length;
    const lifeCnt = toolsState.chests.filter((c) => c.mark === 'life').length;

    return `
      <div class="theater-frame card-pad" style="margin-bottom:16px">
        <div class="flex-between" style="flex-wrap:wrap;gap:10px;margin-bottom:12px">
          <div>
            <h2 class="display-title text-gold-bright" style="font-size:18px;margin:0">🎁 神秘盲盒派对 · 洗牌开箱助手</h2>
            <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">第 10 关开箱神器：支持浏览器免安装捕获 Dota 2 窗口 <strong>0.25× 极慢速回放 + 逐帧核对 + 画面直接插旗</strong>，或直接用 12 格手动交换板生成 4 人报点！</p>
          </div>
          <div class="flex-row" style="gap:6px">
            <button type="button" class="pill-tab${toolsState.shuffleMode === 'video' ? ' is-active' : ''}" data-tl-shufmode="video">🎥 录屏慢放标点</button>
            <button type="button" class="pill-tab${toolsState.shuffleMode === 'board' ? ' is-active' : ''}" data-tl-shufmode="board">🧩 12 格交互追踪板</button>
          </div>
        </div>

        ${toolsState.shuffleMode === 'video' ? `
          <div class="tl-shuffle-grid">
            <div>
              <div class="tl-video-stage" id="tl-video-stage">
                ${toolsState.isRecording ? `
                  <div class="tl-rec-pill"><span class="tl-rec-dot"></span> 正在录制洗牌 · <span id="tl-rec-sec">0.0s</span></div>
                  <video id="tl-live-video" muted playsinline></video>
                ` : toolsState.videoUrl ? `
                  <video id="tl-shuffle-video" src="${DC.esc(toolsState.videoUrl)}" playsinline loop></video>
                  <div class="tl-pin-layer" id="tl-pin-layer" title="点击视频画面任意箱子插上标记图钉，点击已有图钉可删除">
                    ${toolsState.pins.map((pin, idx) => {
                      const pt = PIN_TYPES.find((p) => p.id === pin.typeId) || PIN_TYPES[0];
                      return `<span class="tl-pin-dot" data-tl-delpin="${idx}" style="left:${pin.xPct.toFixed(2)}%;top:${pin.yPct.toFixed(2)}%;border-color:${pt.color};background:${pt.bg}" title="点击移除该标记">${pt.icon} ${DC.esc(pt.short)}</span>`;
                    }).join('')}
                  </div>
                ` : `
                  <div class="tl-stage-empty">
                    <div style="font-size:40px;margin-bottom:8px">🎥</div>
                    <div class="display-title text-gold-bright" style="font-size:17px;margin-bottom:6px">零安装 · 100% 浏览器本地慢放洗牌</div>
                    <p class="text-dim" style="font-size:12.5px;line-height:1.65;margin:0 0 14px">
                      进第 10 关前点下方「开始捕获 Dota 2 窗口」→ 等 12 个箱子洗完牌后游戏内按 <strong>F9 暂停</strong> → 点「停止录制」立刻 <strong>0.25× 慢放 + 逐帧核对</strong>，全程纯本地内存处理、不上传任何画面！
                    </p>
                    <div class="flex-row" style="justify-content:center;gap:8px;flex-wrap:wrap">
                      <button type="button" class="btn-gold" id="tl-start-rec">🔴 捕获 Dota 2 窗口开始录制</button>
                      <label class="btn-ghost" style="cursor:pointer;display:inline-flex;align-items:center">
                        📂 导入本地录屏视频
                        <input type="file" id="tl-file-video" accept="video/*" style="display:none">
                      </label>
                    </div>
                  </div>
                `}
              </div>

              <div class="tl-ctrl-bar">
                ${toolsState.isRecording ? `
                  <button type="button" class="btn-gold" id="tl-stop-rec" style="background:linear-gradient(135deg,#fb7185,#be123c);color:#fff">⏹️ 洗完了！停止并立刻 0.25× 慢放</button>
                ` : `
                  <button type="button" class="btn-gold btn-sm" id="tl-start-rec">🔴 ${toolsState.videoUrl ? '重新录制' : '捕获窗口录制'}</button>
                  <label class="btn-ghost btn-sm" style="cursor:pointer;display:inline-flex;align-items:center">
                    📂 导入视频
                    <input type="file" id="tl-file-video" accept="video/*" style="display:none">
                  </label>
                `}
                ${toolsState.videoUrl && !toolsState.isRecording ? `
                  <button type="button" class="btn-ghost btn-sm" id="tl-vid-toggle">⏯ 播放/暂停</button>
                  <button type="button" class="btn-ghost btn-sm" data-tl-seek="-0.5">-0.5s</button>
                  <button type="button" class="btn-ghost btn-sm" data-tl-seek="-0.04">-1帧</button>
                  <button type="button" class="btn-ghost btn-sm" data-tl-seek="0.04">+1帧</button>
                  <button type="button" class="btn-ghost btn-sm" data-tl-seek="0.5">+0.5s</button>
                  ${[0.25, 0.5, 1].map((sp) => `
                    <button type="button" class="pill-tab${toolsState.playbackRate === sp ? ' is-active' : ''}" data-tl-speed="${sp}">${sp}×</button>
                  `).join('')}
                ` : ''}
              </div>

              ${toolsState.videoUrl && !toolsState.isRecording ? `
                <div style="margin-top:8px;display:flex;align-items:center;gap:10px">
                  <input type="range" id="tl-vid-scrub" min="0" max="1000" value="0" style="flex:1;accent-color:#facc15;cursor:pointer">
                  <span class="text-muted tabular" id="tl-vid-time" style="font-size:11.5px;min-width:74px;text-align:right">0.00s</span>
                </div>
                <div class="tl-pin-palette">
                  <span class="text-gold" style="font-size:12px;font-weight:700;align-self:center;margin-right:4px">📌 点击画面插旗：</span>
                  ${PIN_TYPES.map((pt) => `
                    <button type="button" class="tl-brush-btn${toolsState.activePinType === pt.id ? ' is-active' : ''}" data-tl-pinbrush="${pt.id}">${pt.icon} ${DC.esc(pt.label)}</button>
                  `).join('')}
                  ${toolsState.pins.length ? `<button type="button" class="btn-ghost btn-xs" id="tl-clear-pins" style="margin-left:auto">🗑️ 清空图钉 (${toolsState.pins.length})</button>` : ''}
                </div>
              ` : ''}
            </div>

            <div class="velvet-card card-pad" style="padding:14px">
              <strong class="display-title text-gold-bright" style="font-size:14.5px">⚡ 第 10 关 4 人吃满「11×500金 + 1命」保姆流程</strong>
              <ol class="text-dim" style="font-size:12.5px;line-height:1.75;padding-left:18px;margin:10px 0 12px">
                <li><strong>开局亮箱前</strong>：点左侧「捕获 Dota 2 窗口」开始录制（需游戏设为「无边框全屏」或「窗口化」）。</li>
                <li><strong>洗牌结束后</strong>：队友立刻按 <strong>F9 暂停</strong>，切回网页点「停止录制」，视频自动 <strong>0.25× 慢放</strong>。</li>
                <li><strong>逐帧盯箱插旗</strong>：先倒回开头确认 <strong>❤️ 生命</strong> 与 <strong>💰 500 金币</strong> 的起始位置，用 <code>+1帧</code> / 拖动进度条跟到终点，直接在画面上点箱子插上 <strong>1P/2P/3P/4P</strong> 分工图钉。</li>
                <li><strong>取消暂停 4 人同步开</strong>：每人固定开 3 个不重叠的箱子，4 个人刚好拿满全部 12 个最高价值奖励，绝不踩雷！</li>
              </ol>
              <div style="padding:10px 12px;border-radius:10px;background:rgba(250,204,21,0.09);border:1px solid rgba(250,204,21,0.28);font-size:12px;color:#fde68a;line-height:1.55">
                💡 <strong>隐私与性能说明</strong>：本工具 100% 在你本机浏览器内存中录制与回放，不经过任何服务器、零延迟、关闭标签页即自动销毁内存。
              </div>
              <div style="margin-top:10px;font-size:12px;color:var(--text-muted)">
                当前图钉画笔：<strong style="color:${activePin.color}">${activePin.icon} ${DC.esc(activePin.label)}</strong>（点击视频上的箱子即可标注，点击已标图钉可单独移除）
              </div>
            </div>
          </div>
        ` : `
          <div class="tl-shuffle-grid">
            <div>
              <div class="tl-pin-palette" style="margin-top:0">
                <span class="text-gold" style="font-size:12px;font-weight:700;align-self:center">1. 标记画笔：</span>
                ${CHEST_MARKS.map((m) => `
                  <button type="button" class="tl-brush-btn${!toolsState.swapMode && toolsState.boardBrush === m.id ? ' is-active' : ''}" data-tl-boardbrush="${m.id}">${m.icon} ${DC.esc(m.label)}</button>
                `).join('')}
                <button type="button" class="tl-brush-btn${toolsState.swapMode ? ' is-active' : ''}" id="tl-toggle-swap" style="border-color:rgba(56,189,248,0.55);color:${toolsState.swapMode ? '#fff' : '#7dd3fc'}">🔀 2. 交换两箱追踪模式${toolsState.swapMode ? ' (开启中)' : ''}</button>
              </div>

              <div class="tl-chest-board">
                ${toolsState.chests.map((c, idx) => {
                  const meta = CHEST_MARKS.find((m) => m.id === c.mark) || CHEST_MARKS[0];
                  return `
                    <div class="tl-chest-cell ${meta.cls}${toolsState.swapFirstIdx === idx ? ' is-swap-src' : ''}" data-tl-chest="${idx}">
                      <span class="tl-chest-num tabular">#${c.slot}</span>
                      <div class="tl-chest-ico">${meta.icon}</div>
                      <div class="tl-chest-lbl">${DC.esc(meta.short)}</div>
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="tl-ctrl-bar">
                <button type="button" class="btn-ghost btn-sm" id="tl-undo-swap"${toolsState.swapHistory.length ? '' : ' disabled'}>↩️ 撤销上次交换 (${toolsState.swapHistory.length})</button>
                <button type="button" class="btn-ghost btn-sm" id="tl-reset-board">🔄 重置 12 个箱子</button>
                <span class="text-muted" style="font-size:12px;margin-left:auto">已标：💰 ${g500Cnt} 个 · ❤️ ${lifeCnt} 个</span>
              </div>
            </div>

            <div class="velvet-card card-pad" style="padding:14px">
              <strong class="display-title text-gold-bright" style="font-size:14.5px">📢 自动生成 4 人开黑语音/队聊报点</strong>
              <p class="text-dim" style="font-size:12px;margin:6px 0 10px">先用画笔标出亮箱时的 ❤️ 和 💰，再切「交换模式」依次点被互换的两个箱子即可同步追踪最终落点！</p>
              <pre style="margin:0;padding:11px;border-radius:10px;background:rgba(10,7,18,0.85);border:1px solid rgba(229,193,107,0.22);color:#fef3c7;font-size:12px;line-height:1.65;white-space:pre-wrap;font-family:var(--font-mono)">${DC.esc(callout)}</pre>
              <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn-gold btn-sm" id="tl-copy-callout">📋 一键复制报点发队聊</button>
              </div>
            </div>
          </div>
        `}
      </div>
    `;
  }

  function renderWheelTab() {
    const heroes = getActiveWheelHeroes();
    const w = toolsState.wheelWinner;
    const sq = toolsState.squadResult;
    const isNonZh = DC.state && DC.state.lang && DC.state.lang !== 'zh';

    return `
      <div class="theater-frame card-pad">
        <div class="flex-between" style="flex-wrap:wrap;gap:10px;margin-bottom:14px">
          <div>
            <h2 class="display-title text-gold-bright" style="font-size:18px;margin:0">🎡 今天玩谁？奇境命运大转盘</h2>
            <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">开黑选人困难症救星！支持全 31 英雄混沌大转盘、高难冲层精选池，以及 <strong>4 人整队一键随机摇号 + 阵容体检</strong>！</p>
          </div>
          <div class="flex-row" style="gap:6px;flex-wrap:wrap">
            <button type="button" class="pill-tab${toolsState.wheelPool === 'all' ? ' is-active' : ''}" data-tl-wpool="all">🎪 全英雄大乱斗 (${Object.keys(DC.heroBySlug || {}).length})</button>
            <button type="button" class="pill-tab${toolsState.wheelPool === 'highdiff' ? ' is-active' : ''}" data-tl-wpool="highdiff">🔥 高难冲层推荐池 (12)</button>
            <button type="button" class="pill-tab${!toolsState.wheelMuted ? ' is-active' : ''}" id="tl-wheel-mute">${toolsState.wheelMuted ? '🔇 已静音' : '🔊 音效开'}</button>
          </div>
        </div>

        <div class="tl-wheel-layout">
          <div>
            <div class="tl-wheel-wrap">
              <div class="tl-wheel-pointer" aria-hidden="true"></div>
              <canvas id="tl-wheel-canvas" class="tl-wheel-canvas"></canvas>
              <button type="button" class="tl-wheel-center-btn" id="tl-spin-btn"${toolsState.wheelSpinning ? ' disabled' : ''}>${toolsState.wheelSpinning ? '转!' : '开转!'}</button>
            </div>
            <div style="display:flex;justify-content:center;gap:10px;margin-top:14px;flex-wrap:wrap">
              <button type="button" class="btn-gold" id="tl-spin-btn-2"${toolsState.wheelSpinning ? ' disabled' : ''}>🎡 转动命运转盘</button>
              <button type="button" class="btn-ghost" id="tl-roll-squad" style="border-color:rgba(52,211,153,0.55);color:#6ee7b7">🤝 4 人整队一键摇阵容</button>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:14px">
            ${w ? `
              <div class="tl-winner-card">
                <img class="tl-winner-av" src="${DC.esc(w.icon)}" alt="${DC.esc(w.cn)}">
                <div style="flex:1;min-width:160px">
                  <div class="text-gold" style="font-size:11.5px;font-weight:800;letter-spacing:0.04em">✨ 命运选中英雄</div>
                  <div class="display-title" style="font-size:22px;color:#fff8e1;margin:2px 0">${DC.esc(isNonZh ? (w.en || w.cn) : w.cn)} <span class="text-muted" style="font-size:13px;font-weight:600">${DC.esc(isNonZh ? '' : (w.en || ''))}</span></div>
                  <div class="text-dim" style="font-size:12px">${HIGH_DIFF_SLUGS.has(w.slug) ? '🔥 高难难 50–100 热门实证英雄，冲层放心锁！' : '🎪 娱乐黑科技整活英雄，看看这把能抽到什么离谱纪念品！'}</div>
                </div>
                <div class="flex-row" style="gap:6px;flex-wrap:wrap">
                  <a href="#/hero/${DC.esc(w.slug)}" class="btn-gold btn-sm">⚔️ 抄高难作业 →</a>
                  <a href="#/builder/${DC.esc(w.slug)}" class="btn-ghost btn-sm">🛠️ 去构筑台</a>
                </div>
              </div>
            ` : `
              <div class="velvet-card card-pad" style="padding:16px">
                <div class="text-gold" style="font-size:13.5px;font-weight:800">👉 点击左侧「开转!」或「4 人整队一键摇阵容」</div>
                <p class="text-dim" style="font-size:12.5px;margin:6px 0 0;line-height:1.6">当前转盘候选池共 <strong>${heroes.length}</strong> 名英雄（金色圆点代表高难实证强势英雄）。摇完直接跳转该英雄的实证宝石、纪念品和出装攻略！</p>
              </div>
            `}

            ${sq ? `
              <div class="velvet-card card-pad" style="padding:14px">
                <div class="flex-between" style="flex-wrap:wrap;gap:6px">
                  <strong class="display-title text-emerald" style="font-size:15px">🤝 随机 4 人车队体检结果</strong>
                  <button type="button" class="btn-ghost btn-xs" id="tl-copy-squad">📋 复制阵容发群里</button>
                </div>
                <div style="margin-top:8px;padding:8px 11px;border-radius:9px;background:rgba(250,204,21,0.1);border:1px solid rgba(250,204,21,0.3);font-size:12.5px;font-weight:700;color:#fde68a">
                  ${DC.esc(sq.verdict)}
                </div>
                <div class="flex-wrap" style="gap:6px;margin-top:8px">
                  <span class="tag-pill ${sq.hasTank ? 'text-emerald' : 'text-crimson'}">${sq.hasTank ? '✅ 有前排/保命' : '⚠️ 缺前排坦度'}</span>
                  <span class="tag-pill ${sq.hasDispel ? 'text-emerald' : 'text-amber'}">${sq.hasDispel ? '✅ 有强驱散解冻结' : '⚠️ 无强驱散'}</span>
                  <span class="tag-pill ${sq.hasCarry ? 'text-emerald' : 'text-crimson'}">${sq.hasCarry ? '✅ 有核心大 C' : '⚠️ 缺 Boss 攻坚 DPS'}</span>
                </div>
                <div class="tl-squad-grid">
                  ${sq.picked.map((h, i) => `
                    <a href="#/hero/${DC.esc(h.slug)}" class="tl-sq-card" ${DC.tipAttrs('hero', h.slug)} style="text-decoration:none">
                      <img src="${DC.esc(h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy">
                      <div style="min-width:0">
                        <div style="font-size:11px;color:var(--gold-bright);font-weight:800">${i + 1} 号位</div>
                        <div style="font-size:13.5px;font-weight:800;color:#fff8e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(isNonZh ? (h.en || h.cn) : h.cn)}</div>
                      </div>
                    </a>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <div class="velvet-card card-pad" style="padding:14px">
              <div class="flex-between" style="margin-bottom:8px">
                <strong style="font-size:13px;color:var(--gold-bright)">🎯 自定义剔除英雄（点击置灰不参与摇号）</strong>
                ${toolsState.wheelExcluded.size ? `<button type="button" class="btn-ghost btn-xs" id="tl-wheel-reset-excl">恢复全部 (${toolsState.wheelExcluded.size} 已剔除)</button>` : ''}
              </div>
              <div class="flex-wrap" style="gap:5px">
                ${Object.values(DC.heroBySlug || {}).sort((a, b) => (a.cn || a.slug).localeCompare(b.cn || b.slug, 'zh')).map((h) => {
                  const ex = toolsState.wheelExcluded.has(h.slug);
                  return `<button type="button" class="tl-mini-btn${ex ? '' : ' is-on'}" data-tl-toggle-excl="${DC.esc(h.slug)}" data-no-i18n style="${ex ? 'opacity:0.42;text-decoration:line-through' : ''}">${DC.esc(isNonZh ? (h.en || h.cn) : h.cn)}</button>`;
                }).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderSouvenirsTab() {
    const allRelics = ((DC.entriesByCategory && DC.entriesByCategory.relic) || []).slice()
      .sort((a, b) => String(a.title || a.id).localeCompare(String(b.title || b.id), 'zh'));
    const total = allRelics.length;
    const colCount = allRelics.filter((r) => toolsState.souvCollected.has(r.id)).length;
    const pct = total ? ((colCount / total) * 100).toFixed(1) : '0.0';

    const q = toolsState.souvSearch.trim().toLowerCase();
    const list = allRelics.filter((r) => {
      if (toolsState.souvFilter === 'collected' && !toolsState.souvCollected.has(r.id)) return false;
      if (toolsState.souvFilter === 'missing' && toolsState.souvCollected.has(r.id)) return false;
      if (q) {
        const hay = `${r.title || ''} ${r.cn || ''} ${r.en || ''} ${r.desc || ''} ${r.id || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const targets = toolsState.souvRunTargets.slice(0, 3);
    const isNonZh = DC.state && DC.state.lang && DC.state.lang !== 'zh';

    return `
      <div class="theater-frame card-pad">
        <div class="tl-souv-bar">
          <div>
            <h2 class="display-title text-gold-bright" style="font-size:18px;margin:0">🏺 纪念品全收集打卡 & 本局 3 槽追踪器</h2>
            <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">免登录自动保存在本地浏览器！一边记录全图鉴收集进度，一边把本局准备蹲的 3 件核心纪念品钉在顶部随时核对。</p>
          </div>
          <div class="flex-row" style="gap:8px;flex-wrap:wrap">
            <span class="tag-pill text-gold" style="font-size:13px">已收集 <strong class="tabular">${colCount} / ${total}</strong> (${pct}%)</span>
            <button type="button" class="btn-ghost btn-xs" id="tl-copy-souv-prog">📋 复制进度炫耀</button>
          </div>
        </div>

        <div class="tl-prog-track"><div class="tl-prog-fill" style="width:${pct}%"></div></div>

        <!-- 3-Slot In-Run Target Scratchpad -->
        <div class="flex-between" style="margin-bottom:8px;flex-wrap:wrap;gap:6px">
          <strong style="font-size:13px;color:#6ee7b7">🎯 本局心愿单（最多钉选 3 个准备凑的纪念品）</strong>
          ${targets.length ? `<button type="button" class="btn-ghost btn-xs" id="tl-clear-run-targets">清空本局槽位</button>` : ''}
        </div>
        <div class="tl-run-slots">
          ${[0, 1, 2].map((slotIdx) => {
            const rid = targets[slotIdx];
            const ent = rid ? DC.entryById[rid] : null;
            if (!ent) {
              return `<div class="tl-run-slot"><span class="text-muted" style="font-size:12px">槽位 #${slotIdx + 1} · 在下方点「🎯 钉选」加入本局目标</span></div>`;
            }
            const name = DC.cleanName(isNonZh ? (ent.en || ent.title) : (ent.title || ent.en));
            return `
              <div class="tl-run-slot is-filled" ${DC.tipAttrs('entry', ent.id)}>
                <img src="${DC.esc(ent.icon || '')}" alt="${DC.esc(name)}">
                <div style="flex:1;min-width:0">
                  <div style="font-size:10.5px;color:#6ee7b7;font-weight:800">本局目标 #${slotIdx + 1}</div>
                  <div style="font-size:13px;font-weight:800;color:#fff8e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(name)}</div>
                </div>
                <button type="button" class="tl-mini-btn" data-tl-toggle-target="${DC.esc(ent.id)}" title="移出槽位">✕</button>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Filters -->
        <div class="flex-between" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <div class="flex-row" style="gap:6px;flex-wrap:wrap">
            <button type="button" class="pill-tab${toolsState.souvFilter === 'all' ? ' is-active' : ''}" data-tl-sfilter="all">全部 (${total})</button>
            <button type="button" class="pill-tab${toolsState.souvFilter === 'collected' ? ' is-active' : ''}" data-tl-sfilter="collected">✅ 已收集 (${colCount})</button>
            <button type="button" class="pill-tab${toolsState.souvFilter === 'missing' ? ' is-active' : ''}" data-tl-sfilter="missing">⬜ 未收集 (${total - colCount})</button>
          </div>
          <input type="search" id="tl-souv-search" class="dc-input" value="${DC.esc(toolsState.souvSearch)}" placeholder="搜索纪念品中英文名或效果（如 隼影 / 龙鳞 / 月刃）…" style="min-width:240px;height:34px;font-size:12.5px">
        </div>

        <div class="tl-souv-grid">
          ${list.map((r) => {
            const isCol = toolsState.souvCollected.has(r.id);
            const isPinned = toolsState.souvRunTargets.includes(r.id);
            const title = DC.cleanName(isNonZh ? (r.en || r.title) : (r.title || r.en));
            return `
              <div class="tl-souv-card${isCol ? ' is-collected' : ''}" ${DC.tipAttrs('entry', r.id)}>
                <img src="${DC.esc(r.icon || '')}" alt="${DC.esc(title)}" loading="lazy">
                <div style="flex:1;min-width:0">
                  <div style="font-size:12.5px;font-weight:700;color:${isCol ? '#fef08a' : '#e5dff5'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(title)}</div>
                  <div class="tl-souv-acts">
                    <button type="button" class="tl-mini-btn${isCol ? ' is-on' : ''}" data-tl-toggle-col="${DC.esc(r.id)}">${isCol ? '✅ 已收' : '⬜ 打卡'}</button>
                    <button type="button" class="tl-mini-btn${isPinned ? ' is-pin-on' : ''}" data-tl-toggle-target="${DC.esc(r.id)}">${isPinned ? '🎯 已钉' : '🎯 钉选'}</button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderToolsDOM() {
    if (!toolsContainer) return;
    const allRelics = (DC.entriesByCategory && DC.entriesByCategory.relic) || [];
    const colCnt = allRelics.filter((r) => toolsState.souvCollected.has(r.id)).length;

    toolsContainer.innerHTML = `
      <div class="page-head">
        <div>
          <div class="section-kicker">CARNIVAL TOOLBOX · IN-GAME UTILITIES</div>
          <h1 class="display-title page-title">🎪 游乐场实用小工具</h1>
          <p class="text-dim" style="margin:4px 0 0;font-size:13px">专为迷乱奇境开黑打造的零安装网页神器：<strong>第 10 关洗牌慢放开箱助手</strong> · <strong>31 英雄命运转盘 & 4 人摇阵容</strong> · <strong>纪念品全收集打卡</strong></p>
        </div>
      </div>

      <div class="tl-tabs-bar" role="tablist">
        <button type="button" class="tl-tab-btn${toolsState.subtab === 'shuffle' ? ' is-active' : ''}" data-tl-tab="shuffle">
          <span>🎁 洗牌开箱助手</span>
          <span class="tl-tab-badge">0.25×慢放</span>
        </button>
        <button type="button" class="tl-tab-btn${toolsState.subtab === 'wheel' ? ' is-active' : ''}" data-tl-tab="wheel">
          <span>🎡 今天玩谁转盘</span>
          <span class="tl-tab-badge">4人摇阵容</span>
        </button>
        <button type="button" class="tl-tab-btn${toolsState.subtab === 'souvenirs' ? ' is-active' : ''}" data-tl-tab="souvenirs">
          <span>🏺 纪念品记录器</span>
          <span class="tl-tab-badge tabular">${colCnt}/${allRelics.length}</span>
        </button>
      </div>

      ${toolsState.subtab === 'shuffle' ? renderShuffleTab()
        : toolsState.subtab === 'wheel' ? renderWheelTab()
        : renderSouvenirsTab()}
    `;

    bindToolsEvents();
    if (toolsState.subtab === 'wheel') {
      drawWheelCanvas();
    }
    if (toolsState.subtab === 'shuffle' && toolsState.videoUrl && !toolsState.isRecording) {
      bindVideoScrubber();
    }
    if (window.DC_I18N && typeof window.DC_I18N.apply === 'function') {
      window.DC_I18N.apply(toolsContainer);
    }
  }

  function bindVideoScrubber() {
    const vid = toolsContainer.querySelector('#tl-shuffle-video');
    const scrub = toolsContainer.querySelector('#tl-vid-scrub');
    const tLbl = toolsContainer.querySelector('#tl-vid-time');
    if (!vid) return;
    vid.playbackRate = toolsState.playbackRate;
    vid.ontimeupdate = () => {
      if (scrub && vid.duration && Number.isFinite(vid.duration)) {
        scrub.value = String(Math.round((vid.currentTime / vid.duration) * 1000));
      }
      if (tLbl) {
        tLbl.textContent = `${vid.currentTime.toFixed(2)}s`;
      }
    };
    if (scrub) {
      scrub.oninput = () => {
        if (vid.duration && Number.isFinite(vid.duration)) {
          vid.pause();
          vid.currentTime = (Number(scrub.value) / 1000) * vid.duration;
          if (tLbl) tLbl.textContent = `${vid.currentTime.toFixed(2)}s`;
        }
      };
    }
  }

  function bindToolsEvents() {
    if (!toolsContainer) return;

    const fileInput = toolsContainer.querySelector('#tl-file-video');
    if (fileInput) {
      fileInput.onchange = (e) => {
        const file = e.target && e.target.files && e.target.files[0];
        if (!file) return;
        stopCaptureStream();
        if (toolsState.videoUrl) URL.revokeObjectURL(toolsState.videoUrl);
        toolsState.videoUrl = URL.createObjectURL(file);
        toolsState.pins = [];
        DC.toast(`📂 已载入视频「${file.name}」，已开启 ${toolsState.playbackRate}× 慢放！`, 'info', 2800);
        renderToolsDOM();
      };
    }

    const souvSearch = toolsContainer.querySelector('#tl-souv-search');
    if (souvSearch) {
      souvSearch.oninput = (e) => {
        toolsState.souvSearch = e.target.value || '';
        renderToolsDOM();
        const nextInp = toolsContainer.querySelector('#tl-souv-search');
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length);
        }
      };
    }

    toolsContainer.onclick = (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      // Top subtab switch
      const tabBtn = target.closest('[data-tl-tab]');
      if (tabBtn) {
        const nextTab = tabBtn.getAttribute('data-tl-tab');
        if (nextTab && nextTab !== toolsState.subtab) {
          toolsState.subtab = nextTab;
          window.history.replaceState(null, '', `#/tools/${nextTab}`);
          renderToolsDOM();
        }
        return;
      }

      // Shuffle mode switch
      const shufMode = target.closest('[data-tl-shufmode]');
      if (shufMode) {
        toolsState.shuffleMode = shufMode.getAttribute('data-tl-shufmode') || 'video';
        renderToolsDOM();
        return;
      }

      // Video capture controls
      if (target.closest('#tl-start-rec')) {
        startShuffleCapture();
        return;
      }
      if (target.closest('#tl-stop-rec')) {
        finishShuffleRecording();
        return;
      }
      if (target.closest('#tl-vid-toggle')) {
        const vid = toolsContainer.querySelector('#tl-shuffle-video');
        if (vid) {
          if (vid.paused) {
            vid.playbackRate = toolsState.playbackRate;
            vid.play().catch(() => {});
          } else {
            vid.pause();
          }
        }
        return;
      }
      const seekBtn = target.closest('[data-tl-seek]');
      if (seekBtn) {
        const vid = toolsContainer.querySelector('#tl-shuffle-video');
        if (vid && Number.isFinite(vid.duration)) {
          vid.pause();
          const delta = Number(seekBtn.getAttribute('data-tl-seek') || 0);
          vid.currentTime = Math.max(0, Math.min(vid.duration, vid.currentTime + delta));
        }
        return;
      }
      const speedBtn = target.closest('[data-tl-speed]');
      if (speedBtn) {
        toolsState.playbackRate = Number(speedBtn.getAttribute('data-tl-speed') || 0.25);
        const vid = toolsContainer.querySelector('#tl-shuffle-video');
        if (vid) vid.playbackRate = toolsState.playbackRate;
        renderToolsDOM();
        return;
      }
      const pinBrush = target.closest('[data-tl-pinbrush]');
      if (pinBrush) {
        toolsState.activePinType = pinBrush.getAttribute('data-tl-pinbrush') || 'gold500';
        renderToolsDOM();
        return;
      }
      if (target.closest('#tl-clear-pins')) {
        toolsState.pins = [];
        renderToolsDOM();
        return;
      }
      const delPin = target.closest('[data-tl-delpin]');
      if (delPin) {
        const idx = Number(delPin.getAttribute('data-tl-delpin'));
        if (idx >= 0 && idx < toolsState.pins.length) {
          toolsState.pins.splice(idx, 1);
          renderToolsDOM();
        }
        return;
      }
      const pinLayer = target.closest('#tl-pin-layer');
      if (pinLayer && target === pinLayer) {
        const rect = pinLayer.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const xPct = ((e.clientX - rect.left) / rect.width) * 100;
          const yPct = ((e.clientY - rect.top) / rect.height) * 100;
          toolsState.pins.push({ xPct, yPct, typeId: toolsState.activePinType });
          renderToolsDOM();
        }
        return;
      }

      // 12-chest interactive board
      const bBrush = target.closest('[data-tl-boardbrush]');
      if (bBrush) {
        toolsState.swapMode = false;
        toolsState.swapFirstIdx = -1;
        toolsState.boardBrush = bBrush.getAttribute('data-tl-boardbrush') || 'gold500';
        renderToolsDOM();
        return;
      }
      if (target.closest('#tl-toggle-swap')) {
        toolsState.swapMode = !toolsState.swapMode;
        toolsState.swapFirstIdx = -1;
        renderToolsDOM();
        return;
      }
      const chestCell = target.closest('[data-tl-chest]');
      if (chestCell) {
        const idx = Number(chestCell.getAttribute('data-tl-chest'));
        if (toolsState.swapMode) {
          if (toolsState.swapFirstIdx < 0) {
            toolsState.swapFirstIdx = idx;
          } else if (toolsState.swapFirstIdx === idx) {
            toolsState.swapFirstIdx = -1;
          } else {
            const a = toolsState.swapFirstIdx;
            const tmp = toolsState.chests[a].mark;
            toolsState.chests[a].mark = toolsState.chests[idx].mark;
            toolsState.chests[idx].mark = tmp;
            toolsState.swapHistory.push([a, idx]);
            toolsState.swapFirstIdx = -1;
          }
        } else {
          toolsState.chests[idx].mark = toolsState.chests[idx].mark === toolsState.boardBrush ? 'empty' : toolsState.boardBrush;
        }
        renderToolsDOM();
        return;
      }
      if (target.closest('#tl-undo-swap')) {
        const last = toolsState.swapHistory.pop();
        if (last) {
          const [a, b] = last;
          const tmp = toolsState.chests[a].mark;
          toolsState.chests[a].mark = toolsState.chests[b].mark;
          toolsState.chests[b].mark = tmp;
          renderToolsDOM();
        }
        return;
      }
      if (target.closest('#tl-reset-board')) {
        toolsState.chests = Array.from({ length: 12 }, (_, i) => ({ slot: i + 1, mark: 'empty' }));
        toolsState.swapFirstIdx = -1;
        toolsState.swapHistory = [];
        renderToolsDOM();
        return;
      }
      if (target.closest('#tl-copy-callout')) {
        const txt = generateChestCallout();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() => DC.toast('📋 4 人分工报点已复制，快发队聊！', 'info', 2200));
        }
        return;
      }

      // Wheel controls
      const wPool = target.closest('[data-tl-wpool]');
      if (wPool) {
        toolsState.wheelPool = wPool.getAttribute('data-tl-wpool') || 'all';
        renderToolsDOM();
        return;
      }
      if (target.closest('#tl-wheel-mute')) {
        toolsState.wheelMuted = !toolsState.wheelMuted;
        renderToolsDOM();
        return;
      }
      if (target.closest('#tl-spin-btn') || target.closest('#tl-spin-btn-2')) {
        spinWheel();
        return;
      }
      if (target.closest('#tl-roll-squad')) {
        rollRandomSquad();
        return;
      }
      if (target.closest('#tl-copy-squad') && toolsState.squadResult) {
        const names = toolsState.squadResult.picked.map((h, i) => `${i + 1}P:${h.cn}`).join(' · ');
        const txt = `🎡 迷乱奇境命运随机车队：${names}\n${toolsState.squadResult.verdict}\n👉 dota2midway.site/#/tools/wheel`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() => DC.toast('📋 随机车队文案已复制！', 'info', 2200));
        }
        return;
      }
      const toggleExcl = target.closest('[data-tl-toggle-excl]');
      if (toggleExcl) {
        const slug = toggleExcl.getAttribute('data-tl-toggle-excl');
        if (slug) {
          if (toolsState.wheelExcluded.has(slug)) toolsState.wheelExcluded.delete(slug);
          else toolsState.wheelExcluded.add(slug);
          saveJsonLS(STORAGE_WHEEL_EXCL, Array.from(toolsState.wheelExcluded));
          renderToolsDOM();
        }
        return;
      }
      if (target.closest('#tl-wheel-reset-excl')) {
        toolsState.wheelExcluded.clear();
        saveJsonLS(STORAGE_WHEEL_EXCL, []);
        renderToolsDOM();
        return;
      }

      // Souvenir checklist controls
      const sFilter = target.closest('[data-tl-sfilter]');
      if (sFilter) {
        toolsState.souvFilter = sFilter.getAttribute('data-tl-sfilter') || 'all';
        renderToolsDOM();
        return;
      }
      const tCol = target.closest('[data-tl-toggle-col]');
      if (tCol) {
        const rid = tCol.getAttribute('data-tl-toggle-col');
        if (rid) {
          if (toolsState.souvCollected.has(rid)) toolsState.souvCollected.delete(rid);
          else toolsState.souvCollected.add(rid);
          saveJsonLS(STORAGE_SOUV_COL, Array.from(toolsState.souvCollected));
          renderToolsDOM();
        }
        return;
      }
      const tTarget = target.closest('[data-tl-toggle-target]');
      if (tTarget) {
        const rid = tTarget.getAttribute('data-tl-toggle-target');
        if (rid) {
          const idx = toolsState.souvRunTargets.indexOf(rid);
          if (idx >= 0) {
            toolsState.souvRunTargets.splice(idx, 1);
          } else {
            if (toolsState.souvRunTargets.length >= 3) {
              toolsState.souvRunTargets.shift();
            }
            toolsState.souvRunTargets.push(rid);
          }
          saveJsonLS(STORAGE_SOUV_RUN, toolsState.souvRunTargets);
          renderToolsDOM();
        }
        return;
      }
      if (target.closest('#tl-clear-run-targets')) {
        toolsState.souvRunTargets = [];
        saveJsonLS(STORAGE_SOUV_RUN, []);
        renderToolsDOM();
        return;
      }
      if (target.closest('#tl-copy-souv-prog')) {
        const allRelics = (DC.entriesByCategory && DC.entriesByCategory.relic) || [];
        const cnt = allRelics.filter((r) => toolsState.souvCollected.has(r.id)).length;
        const pct = allRelics.length ? ((cnt / allRelics.length) * 100).toFixed(1) : '0.0';
        const txt = `🏺 我的迷乱奇境纪念品图鉴进度：已收集 ${cnt} / ${allRelics.length} (${pct}%)！\n来打卡查高难作业 👉 dota2midway.site/#/tools/souvenirs`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() => DC.toast('📋 纪念品收集进度已复制！', 'info', 2200));
        }
        return;
      }
    };
  }

  function renderToolsView(container, params) {
    injectToolsStyles();
    toolsContainer = container;
    const sub = String((params && (params.subtab || params.arg)) || '').toLowerCase();
    if (sub === 'shuffle' || sub === 'wheel' || sub === 'souvenirs') {
      toolsState.subtab = sub;
    }
    renderToolsDOM();
  }

  if (window.DC && typeof window.DC.registerView === 'function') {
    window.DC.registerView('tools', renderToolsView);
  }
})();
