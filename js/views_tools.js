/* ============================================================================
 * Midway of Madness — Carnival Toolbox (#/tools)
 * 1. Mystery Shuffle Chest Tracker (Real 4x6=24 Box Grid, Local 0.25x Screen-Capture
 *    Slow-Mo with Chrome WebM Duration Fix, 4x6 Zoom, Reveal Snapshot, Overlay Pins,
 *    Keyboard Hotkeys & Interactive 4x6 Swap Board)
 * 2. "Who to Play?" Dark Carnival 31-Hero Roulette Wheel + 4P Squad Randomizer
 * 3. Souvenir Collection Checklist & In-Run 3-Slot Target Tracker (localStorage)
 * Full native ZH / EN bilingualism (zero mixed-language leaks).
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

  function isZh() {
    const lang = String((window.DC && window.DC.state && window.DC.state.lang) || 'zh').toLowerCase();
    return lang.startsWith('zh');
  }

  function L(zh, en) {
    return isZh() ? zh : en;
  }

  const PIN_TYPES = [
    { id: 'gold500', icon: '💰', zh: '500金币', en: '500g Coin', shortZh: '500g', shortEn: '500g', color: '#facc15', bg: 'rgba(250, 204, 21, 0.28)' },
    { id: 'life', icon: '❤️', zh: '+1 生命', en: '+1 Life', shortZh: '+1命', shortEn: 'Life', color: '#fb7185', bg: 'rgba(251, 113, 133, 0.30)' },
    { id: 'tome', icon: '📘', zh: '属性书', en: 'Stat Tome', shortZh: '书', shortEn: 'Tome', color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.28)' },
    { id: 'p1', icon: '1️⃣', zh: '1P负责', en: 'P1 Open', shortZh: '1P', shortEn: 'P1', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.28)' },
    { id: 'p2', icon: '2️⃣', zh: '2P负责', en: 'P2 Open', shortZh: '2P', shortEn: 'P2', color: '#4ade80', bg: 'rgba(74, 222, 128, 0.28)' },
    { id: 'p3', icon: '3️⃣', zh: '3P负责', en: 'P3 Open', shortZh: '3P', shortEn: 'P3', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.28)' },
    { id: 'p4', icon: '4️⃣', zh: '4P负责', en: 'P4 Open', shortZh: '4P', shortEn: 'P4', color: '#fb923c', bg: 'rgba(251, 146, 60, 0.28)' },
  ];

  // Real Stage 10 Mystery Shuffle rewards (4 rows x 6 cols = 24 boxes, NO bombs!)
  const CHEST_MARKS = [
    { id: 'empty', icon: '📦', zh: '空/未标', en: 'Empty', shortZh: '空', shortEn: '—', cls: '' },
    { id: 'gold500', icon: '💰', zh: '500大金币', en: '500g Big Coin', shortZh: '500g', shortEn: '500g', cls: 'is-gold' },
    { id: 'life', icon: '❤️', zh: '+1 生命', en: '+1 Life', shortZh: '+1命', shortEn: 'Life', cls: 'is-life' },
    { id: 'tome', icon: '📘', zh: '属性书', en: 'Stat Tome', shortZh: '属性书', shortEn: 'Tome', cls: 'is-tome' },
    { id: 'gold150', icon: '🪙', zh: '150小金币', en: '150g Coin', shortZh: '150g', shortEn: '150g', cls: 'is-small' },
  ];

  const WHEEL_PALETTE = [
    '#2a163f', '#1c2444', '#381533', '#192a3a',
    '#2e1d3e', '#24183a', '#351b2c', '#1b263c',
  ];

  let stylesInjected = false;
  let toolsContainer = null;
  let keydownBound = false;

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

  function make24Boxes() {
    const arr = [];
    for (let r = 1; r <= 4; r++) {
      for (let c = 1; c <= 6; c++) {
        arr.push({ row: r, col: c, code: `${r}-${c}`, mark: 'empty' });
      }
    }
    return arr;
  }

  const toolsState = {
    subtab: 'shuffle', // 'shuffle' | 'wheel' | 'souvenirs'

    // Tab 1: Mystery Shuffle (Real 4x6 = 24 boxes)
    shuffleMode: 'video', // 'video' | 'board'
    captureStream: null,
    mediaRecorder: null,
    recordedChunks: [],
    isRecording: false,
    recStartMs: 0,
    recDurationSec: 0,
    recTimer: null,
    videoUrl: '',
    videoZoomGrid: false,
    revealSnapUrl: '',
    playbackRate: 0.25,
    activePinType: 'gold500',
    pins: [], // { xPct, yPct, typeId }
    // Interactive 4x6 = 24-box board
    chests: make24Boxes(),
    boardBrush: 'gold500',
    swapMode: false,
    swapFirstIdx: -1,
    swapHistory: [],
    // Auto-Tracker CV solver state (DCBoxSolver)
    liveFrames: [],
    liveTimes: [],
    liveWidth: 320,
    liveHeight: 180,
    savedLiveFrames: [],
    savedLiveTimes: [],
    savedLiveWidth: 320,
    savedLiveHeight: 180,
    liveCapTimer: null,
    liveTrackReader: null,
    autoSolving: false,
    autoSolvePct: 0,
    autoSolveStage: '',
    autoSolve: null,
    autoOverlayFilter: 'top', // 'top' | 'all' | 'off'

    // Tab 2: Roulette Wheel
    wheelPool: 'all', // 'all' | 'highdiff'
    wheelExcluded: new Set(loadJsonLS(STORAGE_WHEEL_EXCL, [])),
    wheelMuted: false,
    wheelSpinning: false,
    wheelAngle: 0,
    wheelWinner: null,
    squadResult: null,

    // Tab 3: Souvenirs
    souvCollected: new Set(loadJsonLS(STORAGE_SOUV_COL, [])),
    souvRunTargets: loadJsonLS(STORAGE_SOUV_RUN, []),
    souvFilter: 'all', // 'all' | 'collected' | 'missing' | 'exclusive' | 'universal'
    souvHeroFilter: '', // '' or hero slug
    souvSearch: '',
    souvShowAllHeroes: false,
    souvScanning: false,
    souvScanError: '',
    souvScanMode: 'auto', // 'auto' | 'replace' | 'merge'
    souvScanResult: null, // latest scan result from MidwaySouvenirScanner
    souvScanPreviewHover: '',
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
        grid-template-columns: minmax(0, 1.65fr) minmax(300px, 1fr);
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
      .tl-video-viewport {
        position: relative;
        width: 100%;
        height: 100%;
        transition: transform 0.22s ease;
        transform-origin: 48% 36%;
      }
      .tl-video-stage.is-zoomed .tl-video-viewport {
        transform: scale(1.42) translateY(9%);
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
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.78);
        pointer-events: auto;
        cursor: pointer;
        user-select: none;
        white-space: nowrap;
        animation: tlPinPop 0.16s ease-out;
      }
      .tl-video-stage.is-zoomed .tl-pin-dot {
        transform: translate(-50%, -50%) scale(0.74);
      }
      .tl-auto-pin {
        position: absolute;
        transform: translate(-50%, -50%);
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: 1px;
        padding: 2px 6px;
        border-radius: 8px;
        font-size: 10.5px;
        font-weight: 800;
        line-height: 1.15;
        color: #fff;
        border: 1.5px solid #facc15;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.85);
        pointer-events: none;
        user-select: none;
        white-space: nowrap;
        z-index: 3;
      }
      .tl-video-stage.is-zoomed .tl-auto-pin {
        transform: translate(-50%, -50%) scale(0.76);
      }
      .tl-auto-pin .tl-ap-sub {
        font-size: 9px;
        opacity: 0.92;
        letter-spacing: 0.02em;
      }
      .tl-solve-box {
        padding: 11px 12px;
        border-radius: 12px;
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(250, 204, 21, 0.08));
        border: 1px solid rgba(52, 211, 153, 0.42);
        margin-bottom: 12px;
      }
      .tl-rev-mini-grid {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 4px;
        margin-top: 8px;
      }
      .tl-rev-cell {
        position: relative;
        padding: 5px 2px 4px;
        border-radius: 7px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(16, 11, 28, 0.9);
        color: #e5dff5;
        font-size: 11px;
        font-weight: 800;
        text-align: center;
        cursor: pointer;
        transition: transform 0.1s ease, border-color 0.12s ease;
        line-height: 1.15;
      }
      .tl-rev-cell:hover { transform: translateY(-1px); border-color: #facc15; }
      .tl-rev-cell.is-gold { border-color: rgba(250, 204, 21, 0.72); background: rgba(250, 204, 21, 0.18); color: #fef08a; }
      .tl-rev-cell.is-life { border-color: rgba(251, 113, 133, 0.85); background: rgba(251, 113, 133, 0.24); color: #fecdd3; }
      .tl-rev-cell.is-tome { border-color: rgba(96, 165, 250, 0.78); background: rgba(96, 165, 250, 0.20); color: #bfdbfe; }
      .tl-rev-cell .tl-rc-code { display: block; font-size: 8.5px; opacity: 0.7; font-weight: 700; }
      .tl-solve-prog {
        height: 6px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.1);
        overflow: hidden;
        margin-top: 6px;
      }
      .tl-solve-prog-fill {
        height: 100%;
        background: linear-gradient(90deg, #34d399, #facc15);
        transition: width 0.15s ease;
      }
      @keyframes tlPinPop {
        from { transform: translate(-50%, -50%) scale(0.5); opacity: 0.4; }
        to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
      }
      .tl-stage-empty {
        text-align: center;
        padding: 28px 20px;
        max-width: 500px;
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
      .tl-snap-card {
        margin-bottom: 12px;
        padding: 10px;
        border-radius: 12px;
        background: rgba(14, 10, 28, 0.88);
        border: 1px solid rgba(250, 204, 21, 0.36);
      }
      .tl-snap-card img {
        width: 100%;
        border-radius: 8px;
        display: block;
        margin-top: 6px;
        border: 1px solid rgba(255, 255, 255, 0.12);
      }

      /* Interactive 4x6 = 24-box grid */
      .tl-chest-board {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 8px;
        margin-top: 12px;
      }
      @media (max-width: 680px) {
        .tl-chest-board { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      }
      .tl-chest-cell {
        position: relative;
        padding: 12px 6px 9px;
        border-radius: 11px;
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
        background: linear-gradient(145deg, rgba(250, 204, 21, 0.2), rgba(28, 19, 44, 0.92));
        border-color: rgba(250, 204, 21, 0.78);
        box-shadow: 0 0 12px rgba(250, 204, 21, 0.18);
      }
      .tl-chest-cell.is-life {
        background: linear-gradient(145deg, rgba(251, 113, 133, 0.24), rgba(32, 16, 42, 0.92));
        border-color: rgba(251, 113, 133, 0.8);
        box-shadow: 0 0 12px rgba(251, 113, 133, 0.22);
      }
      .tl-chest-cell.is-tome {
        background: linear-gradient(145deg, rgba(96, 165, 250, 0.22), rgba(22, 18, 44, 0.92));
        border-color: rgba(96, 165, 250, 0.75);
      }
      .tl-chest-cell.is-small {
        border-color: rgba(52, 211, 153, 0.45);
        background: rgba(16, 185, 129, 0.08);
      }
      .tl-chest-cell.is-swap-src {
        outline: 2.5px solid #38bdf8;
        box-shadow: 0 0 18px rgba(56, 189, 248, 0.48);
      }
      .tl-chest-num {
        position: absolute;
        top: 4px;
        left: 6px;
        font-size: 10px;
        font-weight: 800;
        color: var(--text-muted);
      }
      .tl-chest-ico {
        font-size: 22px;
        line-height: 1.2;
        margin-top: 4px;
      }
      .tl-chest-lbl {
        font-size: 11px;
        font-weight: 700;
        margin-top: 2px;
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
        font-size: 13.5px;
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
        grid-template-columns: repeat(auto-fill, minmax(226px, 1fr));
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

      /* ===== SOUVENIR SCREENSHOT SCANNER & HERO RECOMMENDER ===== */
      .tl-scan-box {
        margin-bottom: 16px;
        padding: 14px 16px;
        border-radius: 14px;
        background: linear-gradient(135deg, rgba(250, 204, 21, 0.08), rgba(16, 185, 129, 0.06) 55%, rgba(16, 11, 28, 0.92));
        border: 1.5px dashed rgba(250, 204, 21, 0.42);
        transition: all 0.16s ease;
      }
      .tl-scan-box.is-dragover {
        border-color: #34d399;
        background: linear-gradient(135deg, rgba(52, 211, 153, 0.18), rgba(250, 204, 21, 0.12));
        box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.18);
      }
      .tl-scan-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
      }
      .tl-scan-preview-wrap {
        margin-top: 12px;
        padding-top: 12px;
        border-top: 1px solid rgba(255, 255, 255, 0.09);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .tl-scan-canvas-frame {
        position: relative;
        width: 100%;
        max-width: 560px;
        border-radius: 10px;
        overflow: hidden;
        background: #0d1014;
        border: 1px solid rgba(229, 193, 107, 0.32);
      }
      .tl-scan-canvas-frame canvas {
        display: block;
        width: 100%;
        height: auto;
        cursor: pointer;
      }
      .tl-hero-rec-box {
        margin-bottom: 16px;
        padding: 13px 14px;
        border-radius: 14px;
        background: rgba(16, 11, 30, 0.88);
        border: 1px solid rgba(229, 193, 107, 0.24);
      }
      .tl-hero-rec-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
        gap: 8px;
        margin-top: 10px;
      }
      .tl-hero-rec-card {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 8px 9px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.035);
        border: 1px solid rgba(255, 255, 255, 0.09);
        cursor: pointer;
        text-align: left;
        transition: all 0.14s ease;
      }
      .tl-hero-rec-card:hover {
        border-color: rgba(250, 204, 21, 0.55);
        background: rgba(250, 204, 21, 0.08);
      }
      .tl-hero-rec-card.is-active {
        border-color: #facc15;
        background: linear-gradient(135deg, rgba(250, 204, 21, 0.18), rgba(24, 16, 42, 0.92));
        box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.35);
      }
      .tl-hero-rec-card img {
        width: 48px;
        height: 28px;
        border-radius: 6px;
        object-fit: cover;
        flex-shrink: 0;
        border: 1px solid rgba(229, 193, 107, 0.4);
      }
      .tl-souv-origin {
        font-size: 10.5px;
        margin-top: 2px;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tl-souv-origin.is-excl {
        color: #fcd34d;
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

  function getHeroDisplayName(h) {
    if (!h) return '';
    return isZh() ? (h.cn || h.en || h.slug) : (h.en || h.cn || h.slug);
  }

  function getActiveWheelHeroes() {
    const all = Object.values(DC.heroBySlug || {}).sort((a, b) =>
      getHeroDisplayName(a).localeCompare(getHeroDisplayName(b), isZh() ? 'zh' : 'en')
    );
    const pool = toolsState.wheelPool === 'highdiff'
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

    const zh = isZh();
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

      ctx.save();
      ctx.rotate(a0 + slice / 2);
      const rawName = getHeroDisplayName(h);
      const label = rawName.length > (zh ? 5 : 13) ? rawName.slice(0, zh ? 5 : 12) + '…' : rawName;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = HIGH_DIFF_SLUGS.has(h.slug) ? '#fde68a' : '#e9e2f8';
      ctx.font = `700 ${n > 20 ? (zh ? 11.5 : 10.5) : 13.5}px system-ui, -apple-system, sans-serif`;
      ctx.fillText(label, r - 12, 0);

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
    const duration = 3400;
    const t0 = performance.now();
    const slice = (Math.PI * 2) / n;
    let lastSliceIdx = -1;

    function frame(now) {
      const elapsed = now - t0;
      const p = Math.min(1, elapsed / duration);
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
      DC.toast(L('候选英雄不足 4 个，请先放开英雄池筛选！', 'Need at least 4 heroes in the pool — unexclude some heroes first!'), 'info', 2500);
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

    let verdictZh = '🎪 整活娱乐队：能过算我输，但快乐值直接拉满！';
    let verdictEn = '🎪 Pure Chaos Comp: Zero guarantees, maximum meme value!';
    if (score >= 4) {
      verdictZh = '👑 天胡冲层队：前排、强驱散、主 C 齐全，直接干高难！';
      verdictEn = '👑 High-Diff Ready: Tank, strong dispel & carry all covered — send it!';
    } else if (score === 3) {
      verdictZh = '⚔️ 扎实开黑队：结构很稳，中低难稳推、高难看手法！';
      verdictEn = '⚔️ Solid 4-Stack: Balanced core — smooth clear up to mid-high Insanity!';
    } else if (score === 2) {
      verdictZh = '🎲 野生杂耍队：伤害或者生存缺一环，靠神抽纪念品救场！';
      verdictEn = '🎲 Wildcard Stack: Missing a key role — pray for god-tier souvenirs!';
    }

    toolsState.squadResult = { picked, hasTank, hasDispel, hasCarry, verdictZh, verdictEn };
    playTick(780, 0.1);
    renderToolsDOM();
  }

  // ---- Screen Capture & Local Slow-Mo for Mystery Shuffle ----
  function getEffectiveDuration(vid) {
    if (!vid) return toolsState.recDurationSec || 0;
    if (vid.duration && Number.isFinite(vid.duration) && vid.duration > 0) return vid.duration;
    if (vid.seekable && vid.seekable.length > 0) {
      const end = vid.seekable.end(vid.seekable.length - 1);
      if (Number.isFinite(end) && end > 0) return end;
    }
    return toolsState.recDurationSec || 0;
  }

  function stopCaptureStream() {
    if (toolsState.recTimer) {
      clearInterval(toolsState.recTimer);
      toolsState.recTimer = null;
    }
    if (toolsState.liveCapTimer) {
      clearInterval(toolsState.liveCapTimer);
      toolsState.liveCapTimer = null;
    }
    if (toolsState.liveTrackReader) {
      try { toolsState.liveTrackReader.cancel(); } catch {}
      toolsState.liveTrackReader = null;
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

  function mapSolverRewardToMark(r) {
    if (r === 'gold500') return 'gold500';
    if (r === 'life') return 'life';
    if (r === 'tome') return 'tome';
    if (r === 'coin150') return 'gold150';
    return 'empty';
  }

  function syncSolvedToChests() {
    const sol = toolsState.autoSolve;
    if (!sol || !sol.ok) return;
    const nextChests = make24Boxes();
    for (let orig = 0; orig < 24; orig++) {
      const fin = sol.perm[orig];
      nextChests[fin].mark = mapSolverRewardToMark(sol.startRewards[orig]);
    }
    toolsState.chests = nextChests;
  }

  function buildSolvedOverlayHtml() {
    const sol = toolsState.autoSolve;
    if (!sol || !sol.ok || toolsState.autoOverlayFilter === 'off') return '';

    // Build priority order for P1..P4 auto-assignment (up to 3 boxes per player = 12 total)
    const prioRank = { life: 0, gold500: 1, tome: 2, coin150: 3, empty: 4 };
    const entries = [];
    for (let orig = 0; orig < 24; orig++) {
      const r = sol.startRewards[orig] || 'empty';
      const fin = sol.perm[orig];
      entries.push({ orig, fin, reward: r, rank: prioRank[r] ?? 4 });
    }
    const topOrdered = entries
      .filter((e) => e.reward === 'life' || e.reward === 'gold500' || e.reward === 'tome')
      .sort((a, b) => a.rank - b.rank || a.fin - b.fin);

    const playerOfFinal = {};
    topOrdered.slice(0, 12).forEach((e, idx) => {
      playerOfFinal[e.fin] = (idx % 4) + 1;
    });

    const metaByR = {
      life:    { icon: '❤️', zh: '+1命', en: 'Life',  color: '#fb7185', bg: 'rgba(190, 18, 60, 0.88)' },
      gold500: { icon: '💰', zh: '500g', en: '500g',  color: '#facc15', bg: 'rgba(133, 77, 14, 0.88)' },
      tome:    { icon: '📘', zh: '书',   en: 'Tome',  color: '#60a5fa', bg: 'rgba(30, 64, 175, 0.86)' },
      coin150: { icon: '🪙', zh: '150g', en: '150g',  color: '#94a3b8', bg: 'rgba(30, 41, 59, 0.78)' },
      empty:   { icon: '📦', zh: '箱',   en: 'Box',   color: '#94a3b8', bg: 'rgba(30, 41, 59, 0.72)' },
    };

    const showAll = toolsState.autoOverlayFilter === 'all';
    const zh = isZh();
    return entries.map((e) => {
      const isTop = e.reward === 'life' || e.reward === 'gold500' || e.reward === 'tome';
      if (!showAll && !isTop) return '';
      const pt = sol.gridPts[e.fin];
      if (!pt) return '';
      const m = metaByR[e.reward] || metaByR.empty;
      const pNum = playerOfFinal[e.fin];
      const pTag = pNum ? (zh ? `${pNum}P · ${pt.code}` : `P${pNum} · ${pt.code}`) : pt.code;
      return `<div class="tl-auto-pin" style="left:${pt.xPct.toFixed(2)}%;top:${pt.yPct.toFixed(2)}%;border-color:${m.color};background:${m.bg}">
        <span>${m.icon} ${DC.esc(zh ? m.zh : m.en)}</span>
        <span class="tl-ap-sub">${DC.esc(pTag)}</span>
      </div>`;
    }).join('');
  }

  function getZoomViewportStyle() {
    if (!toolsState.videoZoomGrid) return '';
    const sol = toolsState.autoSolve;
    if (sol && sol.ok && sol.gridNorm) {
      // Dynamically center the 4x6 grid based on the detected replay camera position!
      const gn = sol.gridNorm;
      const midY = (gn.yTop + gn.yBot) * 0.5;
      const ox = (gn.cx * 100).toFixed(1);
      const oy = (midY * 100).toFixed(1);
      const gridW = Math.max(0.45, (gn.hwBot * 2) + 0.16);
      const scale = Math.min(1.36, Math.max(1.22, 0.88 / gridW));
      const shiftY = ((0.48 - midY) * 100 * 0.55).toFixed(1);
      const shiftX = ((0.50 - gn.cx) * 100 * 0.55).toFixed(1);
      return `transform-origin:${ox}% ${oy}%;transform:scale(${scale.toFixed(3)}) translate(${shiftX}%,${shiftY}%);`;
    }
    return '';
  }

  async function runAutoSolveOnVideo() {
    if (toolsState.autoSolving) return;
    if (!window.DCBoxSolver) {
      DC.toast(L('自动追踪引擎加载中，请刷新页面重试。', 'Auto-tracker module not loaded yet — please refresh.'), 'info', 2500);
      return;
    }
    const vid = toolsContainer && toolsContainer.querySelector('#tl-shuffle-video');
    if (!vid || !vid.videoWidth) {
      DC.toast(L('请先录制或导入第 10 关洗牌视频！', 'Record or load a Stage 10 Mystery Shuffle clip first!'), 'info', 2600);
      return;
    }
    toolsState.autoSolving = true;
    toolsState.autoSolvePct = 4;
    toolsState.autoSolveStage = 'scan';
    updateSolveProgressUI();

    try {
      let res = null;
      // If we have lossless 30fps live RAM frames from MediaStreamTrackProcessor, solve in 0.2s without WebM seeking!
      if (toolsState.savedLiveFrames && toolsState.savedLiveFrames.length >= 120) {
        toolsState.autoSolvePct = 85;
        toolsState.autoSolveStage = 'solve';
        updateSolveProgressUI();
        res = window.DCBoxSolver.solveFromFrames({
          width: toolsState.savedLiveWidth || 320,
          height: toolsState.savedLiveHeight || 180,
          frames: toolsState.savedLiveFrames,
          times: toolsState.savedLiveTimes,
        });
      }
      if (!res || !res.ok) {
        res = await window.DCBoxSolver.solveFromVideoElement(vid, (pct, stage) => {
          toolsState.autoSolvePct = pct;
          toolsState.autoSolveStage = stage;
          updateSolveProgressUI();
        }, { fallbackDur: toolsState.recDurationSec || 0 });
      }
      toolsState.autoSolving = false;
      if (!res || !res.ok) {
        const diag = res && res.reason === 'waves_not_found'
          ? L(`（仅检测到 ${res.burstsCount || 0}/7 轮洗牌波动）`, ` (detected only ${res.burstsCount || 0}/7 shuffle waves)`)
          : (res && res.reason === 'too_short'
            ? L(`（视频有效时长不足 8 秒）`, ` (clip duration under 8s)`)
            : '');
        DC.toast(L(
          `⚠️ 未在视频中检测到完整的 7 轮洗牌${diag}：请确保录制覆盖完整 7 轮洗牌且洗牌期间镜头保持静止（切回浏览器前请等第 7 轮彻底停稳）。你仍可使用 0.25× 慢放手动追踪！`,
          `⚠️ Could not detect all 7 shuffle waves${diag} — make sure the capture covers all 7 shuffles with a steady camera before switching back. You can still scrub manually in 0.25× slow-mo!`
        ), 'info', 5400);
        updateSolveProgressUI();
        return;
      }
      toolsState.autoSolve = res;
      if (res.isUnreliable) {
        toolsState.videoZoomGrid = false;
        toolsState.autoOverlayFilter = 'off';
      } else {
        toolsState.videoZoomGrid = true;
        toolsState.autoOverlayFilter = res.hasReveal ? 'top' : 'all';
      }
      syncSolvedToChests();

      // Auto-capture Reveal Snapshot from res.revealSec if reveal was detected
      if (res.hasReveal && Number.isFinite(res.revealSec)) {
        const snapDone = await new Promise((resolve) => {
          const prevT = vid.currentTime;
          const onSeek = () => {
            try {
              const vw = vid.videoWidth, vh = vid.videoHeight;
              const gn = res.gridNorm;
              const sx = Math.max(0, Math.round(vw * (gn.cx - gn.hwBot - 0.08)));
              const sy = Math.max(0, Math.round(vh * Math.max(0, gn.yTop - 0.06)));
              const sw = Math.min(vw - sx, Math.round(vw * (gn.hwBot * 2 + 0.16)));
              const sh = Math.min(vh - sy, Math.round(vh * (gn.yBot - gn.yTop + 0.18)));
              const cv = document.createElement('canvas');
              cv.width = 760;
              cv.height = Math.round(760 * (sh / Math.max(1, sw)));
              cv.getContext('2d').drawImage(vid, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
              toolsState.revealSnapUrl = cv.toDataURL('image/jpeg', 0.88);
            } catch {}
            vid.currentTime = prevT;
            resolve(true);
          };
          vid.addEventListener('seeked', onSeek, { once: true });
          vid.currentTime = res.revealSec;
          setTimeout(() => resolve(false), 600);
        });
        void snapDone;
      }

      const g500 = res.startRewards.filter((x) => x === 'gold500').length;
      const life = res.startRewards.filter((x) => x === 'life').length;
      DC.toast(
        res.isUnreliable
          ? L(
              '⚠️ 检测到画面晃动 / 手机拍屏或严重遮挡，已自动隐藏不可靠标注！请使用电脑浏览器捕获窗口或 0.25× 慢放手动追踪。',
              '⚠️ Camera shake / phone filming or heavy occlusion detected — unreliable auto-pins hidden! Use PC Window Capture or manual 0.25× slow-mo.'
            )
          : res.hasReveal
            ? L(
                `🎯 自动追踪完成（${res.elapsedMs}ms）！已锁定全部 7 轮洗牌与 24 箱终点：检出 ${g500} 个 500 金 + ${life} 颗命！`,
                `🎯 Auto-tracked all 7 shuffles & 24 boxes (${res.elapsedMs}ms): found ${g500}× 500g + ${life}× Life!`
              )
            : L(
                `🎯 7 轮洗牌 24 箱轨迹已 100% 锁定（${res.elapsedMs}ms）！此片段不含开局亮箱画面，点右侧起始格标出 500 金/生命即可实时映射终点！`,
                `🎯 Locked all 7 shuffles & 24 box paths (${res.elapsedMs}ms)! Clip starts after Reveal — click starting slots on the right to project their final boxes!`
              ),
        'info',
        4600
      );
      renderToolsDOM();
    } catch (err) {
      toolsState.autoSolving = false;
      DC.toast(L('自动追踪出现异常，可继续使用 0.25× 慢放逐帧功能。', 'Auto-track encountered an error — manual 0.25× slow-mo still works.'), 'info', 3000);
      updateSolveProgressUI();
    }
  }

  function updateSolveProgressUI() {
    if (!toolsContainer) return;
    const btn = toolsContainer.querySelector('#tl-auto-solve');
    const bar = toolsContainer.querySelector('#tl-solve-progress-wrap');
    const fill = toolsContainer.querySelector('#tl-solve-progress-fill');
    const txt = toolsContainer.querySelector('#tl-solve-progress-txt');
    if (btn) {
      btn.disabled = toolsState.autoSolving;
      btn.textContent = toolsState.autoSolving
        ? L(`🤖 追踪中 ${toolsState.autoSolvePct}%…`, `🤖 Tracking ${toolsState.autoSolvePct}%…`)
        : L('🤖 自动追踪 24 箱', '🤖 Auto-Track 24 Boxes');
    }
    if (bar) bar.style.display = toolsState.autoSolving ? '' : 'none';
    if (fill) fill.style.width = `${toolsState.autoSolvePct}%`;
    if (txt) {
      const stageLabel = toolsState.autoSolveStage === 'scan'
        ? L('正在扫描 7 轮洗牌区间…', 'Scanning 7 shuffle waves…')
        : toolsState.autoSolveStage === 'extract'
          ? L('正在按 30fps 提取洗牌关键帧…', 'Sampling 30fps shuffle frames…')
          : toolsState.autoSolveStage === 'reveal'
            ? L('正在识别亮箱奖励（500金 / +1命 / 属性书）…', 'Classifying Reveal rewards (500g / Life / Tome)…')
            : L('正在解算 7 轮洗牌 24 箱精确轨迹…', 'Solving exact 7-wave 24-box permutation…');
      txt.textContent = `${stageLabel} (${toolsState.autoSolvePct}%)`;
    }
  }

  async function startShuffleCapture() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      DC.toast(L('当前浏览器不支持网页录屏，请使用桌面版 Chrome / Edge，或直接导入本地录屏视频！', 'Screen capture requires desktop Chrome/Edge — or load a local video clip directly!'), 'info', 3800);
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
      toolsState.liveFrames = [];
      toolsState.liveTimes = [];
      toolsState.savedLiveFrames = [];
      toolsState.savedLiveTimes = [];
      toolsState.autoSolve = null;
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : (MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : '');
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      toolsState.mediaRecorder = rec;
      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) toolsState.recordedChunks.push(ev.data);
      };
      rec.onstop = () => {
        const elapsedSec = Math.max(0.5, (Date.now() - toolsState.recStartMs) / 1000);
        const capturedFrames = toolsState.liveFrames;
        const capturedTimes = toolsState.liveTimes;
        toolsState.liveFrames = [];
        toolsState.liveTimes = [];
        if (toolsState.recordedChunks.length) {
          if (toolsState.videoUrl) URL.revokeObjectURL(toolsState.videoUrl);
          const blob = new Blob(toolsState.recordedChunks, { type: mime || 'video/webm' });
          toolsState.videoUrl = URL.createObjectURL(blob);
          toolsState.recDurationSec = elapsedSec;
          toolsState.revealSnapUrl = '';
          toolsState.pins = [];
          toolsState.autoSolve = null;

          // Keep lossless 30fps live frames in RAM so user can re-solve in 0.2s without WebM seeking!
          const capW = toolsState.liveWidth || 320;
          const capH = toolsState.liveHeight || 180;
          toolsState.savedLiveFrames = capturedFrames;
          toolsState.savedLiveTimes = capturedTimes;
          toolsState.savedLiveWidth = capW;
          toolsState.savedLiveHeight = capH;

          // Instant 0.2s Auto-Solve directly from our background-safe 30fps live RAM ring buffer!
          if (window.DCBoxSolver && capturedFrames.length >= 120) {
            const res = window.DCBoxSolver.solveFromFrames({
              width: capW,
              height: capH,
              frames: capturedFrames,
              times: capturedTimes,
            });
            if (res && res.ok) {
              toolsState.autoSolve = res;
              if (res.isUnreliable) {
                toolsState.videoZoomGrid = false;
                toolsState.autoOverlayFilter = 'off';
                DC.toast(L('⚠️ 检测到洗牌期间镜头晃动或严重遮挡，已暂停自动标注；可使用 0.25× 慢放手动核对！', '⚠️ Camera shake or heavy occlusion detected — auto-pins paused. Use 0.25× slow-mo to verify manually.'), 'info', 4600);
              } else {
                toolsState.videoZoomGrid = true;
                toolsState.autoOverlayFilter = res.hasReveal ? 'top' : 'all';
                // Auto-build Reveal Snapshot straight from our RAM reveal frame!
                if (res.hasReveal && Number.isFinite(res.revealSec) && capturedTimes.length) {
                  try {
                    let bestRi = 0, bestD = 1e9;
                    for (let i = 0; i < capturedTimes.length; i++) {
                      const d = Math.abs(capturedTimes[i] - res.revealSec);
                      if (d < bestD) { bestD = d; bestRi = i; }
                    }
                    const rgb = capturedFrames[bestRi];
                    const gn = res.gridNorm;
                    const RW = capW, RH = capH;
                    const fullCv = document.createElement('canvas');
                    fullCv.width = RW; fullCv.height = RH;
                    const fCtx = fullCv.getContext('2d');
                    const imgData = fCtx.createImageData(RW, RH);
                    for (let i = 0, j = 0; j < rgb.length; i += 4, j += 3) {
                      imgData.data[i] = rgb[j]; imgData.data[i + 1] = rgb[j + 1]; imgData.data[i + 2] = rgb[j + 2]; imgData.data[i + 3] = 255;
                    }
                    fCtx.putImageData(imgData, 0, 0);
                    const sx = Math.max(0, Math.round(RW * (gn.cx - gn.hwBot - 0.08)));
                    const sy = Math.max(0, Math.round(RH * Math.max(0, gn.yTop - 0.06)));
                    const sw = Math.min(RW - sx, Math.round(RW * (gn.hwBot * 2 + 0.16)));
                    const sh = Math.min(RH - sy, Math.round(RH * (gn.yBot - gn.yTop + 0.18)));
                    const cropCv = document.createElement('canvas');
                    cropCv.width = 640; cropCv.height = Math.round(640 * (sh / Math.max(1, sw)));
                    cropCv.getContext('2d').drawImage(fullCv, sx, sy, sw, sh, 0, 0, cropCv.width, cropCv.height);
                    toolsState.revealSnapUrl = cropCv.toDataURL('image/jpeg', 0.88);
                  } catch {}
                }
                DC.toast(L(`🎯 录制完成并已瞬间自动解出全部 24 箱（${res.elapsedMs}ms）！右侧可直接复制 4 人开箱报点！`, `🎯 Clip ready & auto-solved all 24 boxes in ${res.elapsedMs}ms! Copy the 4-player callout on the right!`), 'info', 4600);
              }
              syncSolvedToChests();
            } else {
              const diag = res && res.reason === 'waves_not_found'
                ? L(`（捕获 ${capturedFrames.length} 帧 / 仅检出 ${res.burstsCount || 0}/7 轮）`, ` (${capturedFrames.length} frames / ${res.burstsCount || 0}/7 waves)`)
                : '';
              DC.toast(L(`🎬 洗牌片段已录好${diag}！可点「🤖 自动追踪 24 箱」重试，或用 0.25× 慢放手动追踪！`, `🎬 Shuffle clip ready${diag}! Click "Auto-Track 24 Boxes" or scrub manually in 0.25× slow-mo.`), 'info', 4400);
            }
          } else {
            DC.toast(L('🎬 洗牌片段已录好！自动进入 0.25× 慢放，可点「🤖 自动追踪 24 箱」或手动逐帧标点！', '🎬 Shuffle clip ready in 0.25× slow-mo! Click "Auto-Track 24 Boxes" or scrub manually.'), 'info', 4000);
          }
        }
        stopCaptureStream();
        renderToolsDOM();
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

      // Capture square-pixel 180p @ 30fps ring buffer (preserves 16:9, 16:10 MacBook & 21:9 Ultrawide!)
      // Primary: MediaStreamTrackProcessor — 100% immune to Chrome background-tab setInterval throttling when Alt-Tabbed into Dota 2!
      const vTrack = stream.getVideoTracks()[0];
      const trSet = vTrack && typeof vTrack.getSettings === 'function' ? vTrack.getSettings() : {};
      const srcAR = (trSet.width && trSet.height) ? (trSet.width / trSet.height) : (16 / 9);
      const capH = 180;
      const capW = Math.max(240, Math.min(480, Math.round(capH * srcAR)));
      toolsState.liveWidth = capW;
      toolsState.liveHeight = capH;
      const capCan = document.createElement('canvas');
      capCan.width = capW;
      capCan.height = capH;
      const capCtx = capCan.getContext('2d', { willReadFrequently: true });
      const t0Live = performance.now();

      const pushFrameFromSource = (src, nowMs) => {
        capCtx.drawImage(src, 0, 0, capW, capH);
        const rgba = capCtx.getImageData(0, 0, capW, capH).data;
        const rgb = new Uint8Array(capW * capH * 3);
        for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
          rgb[j] = rgba[i]; rgb[j + 1] = rgba[i + 1]; rgb[j + 2] = rgba[i + 2];
        }
        toolsState.liveFrames.push(rgb);
        toolsState.liveTimes.push((nowMs - t0Live) / 1000);
        if (toolsState.liveFrames.length > 1200) {
          toolsState.liveFrames.shift();
          toolsState.liveTimes.shift();
        }
      };

      const useTrackProcessor = typeof window.MediaStreamTrackProcessor === 'function' && vTrack;
      if (useTrackProcessor) {
        try {
          const proc = new window.MediaStreamTrackProcessor({ track: vTrack });
          const reader = proc.readable.getReader();
          toolsState.liveTrackReader = reader;
          let lastCapMs = -100;
          (async () => {
            try {
              while (toolsState.isRecording) {
                const { value: frame, done } = await reader.read();
                if (done || !frame) break;
                try {
                  const nowMs = performance.now();
                  if (nowMs - lastCapMs >= 30) {
                    lastCapMs = nowMs;
                    pushFrameFromSource(frame, nowMs);
                  }
                } finally {
                  frame.close();
                }
              }
            } catch {}
          })();
        } catch {}
      }

      setTimeout(() => {
        const liveV = toolsContainer && toolsContainer.querySelector('#tl-live-video');
        if (liveV && toolsState.captureStream) {
          liveV.srcObject = toolsState.captureStream;
          liveV.play().catch(() => {});
          if (!useTrackProcessor) {
            toolsState.liveCapTimer = setInterval(() => {
              if (!toolsState.isRecording || !liveV.videoWidth) return;
              try {
                pushFrameFromSource(liveV, performance.now());
              } catch {}
            }, 33);
          }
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
      DC.toast(L('已取消窗口捕获，可点「导入本地视频」或切换「4×6 手标追踪板」。', 'Window capture cancelled. You can also load a local clip or use the 4×6 Interactive Board.'), 'info', 2800);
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

  function captureRevealSnapshot() {
    const vid = toolsContainer && toolsContainer.querySelector('#tl-shuffle-video');
    if (!vid || !vid.videoWidth || !vid.videoHeight) {
      DC.toast(L('视频帧尚未加载完毕，请稍等一秒再截！', 'Video frame not ready yet — wait a moment and try again.'), 'info', 2200);
      return;
    }
    const vw = vid.videoWidth;
    const vh = vid.videoHeight;
    // Crop tightly onto the 4x6 Mystery Shuffle box area (16:9 proportional box: x=13%, y=7%, w=71%, h=58%)
    const sx = Math.round(vw * 0.13);
    const sy = Math.round(vh * 0.07);
    const sw = Math.round(vw * 0.71);
    const sh = Math.round(vh * 0.58);
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = Math.round(760 * (sh / sw));
    const ctx = canvas.getContext('2d');
    ctx.drawImage(vid, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    toolsState.revealSnapUrl = canvas.toDataURL('image/jpeg', 0.88);
    DC.toast(L('📸 已锁定亮箱对照图！现在拖动进度条慢慢跟 7 轮洗牌即可！', '📸 Reveal reference frame pinned! Now scrub the 7 shuffles at 0.25× slow-mo.'), 'info', 3000);
    renderToolsDOM();
  }

  function generateChestCallout() {
    const lives = toolsState.chests.filter((c) => c.mark === 'life').map((c) => c.code);
    const g500 = toolsState.chests.filter((c) => c.mark === 'gold500').map((c) => c.code);
    const tomes = toolsState.chests.filter((c) => c.mark === 'tome').map((c) => c.code);
    const prio = [...lives, ...g500, ...tomes];
    if (!prio.length) {
      return L(
        '请先在左侧 4×6 箱子格中标出 ❤️ 生命、💰 500大金币 或 📘 属性书位置（格式为 行-列，如 2-4 = 第2行第4列），即可自动生成 4 人分工报点！',
        'Mark ❤️ Life, 💰 500g Big Coin, or 📘 Stat Tome cells on the 4×6 grid (Row-Col, e.g. 2-4 = Row 2 Col 4) to auto-generate a 4-player callout!'
      );
    }

    const buckets = [[], [], [], []];
    prio.forEach((code, idx) => {
      buckets[idx % 4].push(code);
    });
    if (isZh()) {
      return [
        `🎁 盲盒坐标(行-列) | ❤️生命: ${lives.length ? lives.join(' ') : '无'} | 💰500金: ${g500.length ? g500.join(' ') : '无'}${tomes.length ? ` | 📘属性书: ${tomes.join(' ')}` : ''}`,
        `1P开: ${buckets[0].join(' ') || '补位'} | 2P开: ${buckets[1].join(' ') || '补位'} | 3P开: ${buckets[2].join(' ') || '补位'} | 4P开: ${buckets[3].join(' ') || '补位'}`,
      ].join('\n');
    }
    return [
      `🎁 Mystery Shuffle (Row-Col) | ❤️Life: ${lives.length ? lives.join(' ') : 'none'} | 💰500g: ${g500.length ? g500.join(' ') : 'none'}${tomes.length ? ` | 📘Tome: ${tomes.join(' ')}` : ''}`,
      `P1: ${buckets[0].join(' ') || 'flex'} | P2: ${buckets[1].join(' ') || 'flex'} | P3: ${buckets[2].join(' ') || 'flex'} | P4: ${buckets[3].join(' ') || 'flex'}`,
    ].join('\n');
  }

  function renderShuffleTab() {
    const activePin = PIN_TYPES.find((p) => p.id === toolsState.activePinType) || PIN_TYPES[0];
    const callout = generateChestCallout();
    const g500Cnt = toolsState.chests.filter((c) => c.mark === 'gold500').length;
    const lifeCnt = toolsState.chests.filter((c) => c.mark === 'life').length;
    const tomeCnt = toolsState.chests.filter((c) => c.mark === 'tome').length;

    return `
      <div class="theater-frame card-pad" style="margin-bottom:16px">
        <div class="flex-between" style="flex-wrap:wrap;gap:10px;margin-bottom:12px">
          <div>
            <h2 class="display-title text-gold-bright" style="font-size:18px;margin:0">${L('🎁 神秘盲盒派对 · 洗牌开箱助手 (4×6 24箱)', '🎁 Mystery Shuffle · 4×6 Chest Slow-Mo & Pin Tracker')}</h2>
            <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">${L(
              '第 10 关开箱神器：浏览器免安装捕获 Dota 2 窗口 <strong>0.25× 慢放 + 逐帧核对 + 亮箱对照图 + 画面直接插旗</strong>，或直接用 4×6 交互追踪板自动生成 4 人分工报点！',
              'Stage 10 Sideshow helper: capture your Dota 2 window right in the browser with <strong>0.25× slow-mo, frame-stepping, pinned Reveal snapshot & clickable overlay pins</strong> — or use the 4×6 interactive swap board!'
            )}</p>
          </div>
          <div class="flex-row" style="gap:6px">
            <button type="button" class="pill-tab${toolsState.shuffleMode === 'video' ? ' is-active' : ''}" data-tl-shufmode="video">${L('🎥 录屏慢放标点', '🎥 Screen-Capture Slow-Mo')}</button>
            <button type="button" class="pill-tab${toolsState.shuffleMode === 'board' ? ' is-active' : ''}" data-tl-shufmode="board">${L('🧩 4×6 交互追踪板', '🧩 4×6 Interactive Board')}</button>
          </div>
        </div>

        ${toolsState.shuffleMode === 'video' ? `
          <div class="tl-shuffle-grid">
            <div>
              <div class="tl-video-stage${toolsState.videoZoomGrid ? ' is-zoomed' : ''}" id="tl-video-stage">
                ${toolsState.isRecording ? `
                  <div class="tl-rec-pill"><span class="tl-rec-dot"></span> ${L('正在录制洗牌', 'Recording Shuffle')} · <span id="tl-rec-sec">0.0s</span></div>
                  <video id="tl-live-video" muted playsinline></video>
                ` : toolsState.videoUrl ? `
                  <div class="tl-video-viewport" id="tl-video-viewport" style="${getZoomViewportStyle()}">
                    <video id="tl-shuffle-video" src="${DC.esc(toolsState.videoUrl)}" preload="auto" playsinline loop></video>
                    <div class="tl-pin-layer" id="tl-pin-layer" title="${DC.esc(L('点击视频画面任意箱子插上标记图钉，点击已有图钉可删除', 'Click any box on the video to drop a pin; click a pin to remove it'))}">
                      ${buildSolvedOverlayHtml()}
                      ${toolsState.pins.map((pin, idx) => {
                        const pt = PIN_TYPES.find((p) => p.id === pin.typeId) || PIN_TYPES[0];
                        return `<span class="tl-pin-dot" data-tl-delpin="${idx}" style="left:${pin.xPct.toFixed(2)}%;top:${pin.yPct.toFixed(2)}%;border-color:${pt.color};background:${pt.bg}" title="${DC.esc(L('点击移除标记', 'Click to remove pin'))}">${pt.icon} ${DC.esc(isZh() ? pt.shortZh : pt.shortEn)}</span>`;
                      }).join('')}
                    </div>
                  </div>
                ` : `
                  <div class="tl-stage-empty">
                    <div style="font-size:40px;margin-bottom:8px">🎥</div>
                    <div class="display-title text-gold-bright" style="font-size:17px;margin-bottom:6px">${L('零安装 · 100% 浏览器本地自动追踪 + 慢放洗牌', 'Zero-Install · 100% Local Auto-Tracker & Slow-Mo')}</div>
                    <p class="text-dim" style="font-size:12.5px;line-height:1.65;margin:0 0 10px">
                      ${L(
                        '进第 10 关亮箱前点下方「捕获 Dota 2 窗口」→ 等 7 轮洗牌结束后按 <strong>F9 暂停</strong> → 点「停止录制」<strong>0.2 秒自动解出全部 24 箱</strong>！全程纯本地内存运行、不上传任何画面。',
                        'Click "Capture Dota 2 Window" before the reveal → hit <strong>F9 pause</strong> after the 7 shuffles → click Stop for an <strong>instant ~0.2s auto-solve of all 24 boxes</strong>! 100% local in browser memory.'
                      )}
                    </p>
                    <div style="margin:0 auto 14px;max-width:520px;padding:7px 11px;border-radius:9px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.42);font-size:11.8px;color:#fde68a;line-height:1.5">
                      ${(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia)
                        ? L('💻 <strong>请勿用手机拍显示器！</strong>手机拍屏会产生手抖、画面倾斜与屏幕泛蓝反光导致识别失真，请直接用电脑浏览器「捕获窗口」或导入电脑录屏。', '💻 <strong>Do NOT film your monitor with a phone!</strong> Handheld shake, tilt & LCD blue glare break box tracking — use PC "Capture Window" or a PC screen clip.')
                        : L('📱 <strong>检测到移动端浏览器：</strong>手机拍屏会因手抖与屏幕反光导致自动追踪失真。建议切换上方「🧩 4×6 交互追踪板」手动点选，或在电脑 Chrome/Edge 开启一键窗口捕获！', '📱 <strong>Mobile browser detected:</strong> Filming a PC screen with a phone breaks auto-tracking (shake & glare). Use the "🧩 4×6 Interactive Board" tab above, or open on PC Chrome/Edge for 1-click Window Capture!')}
                    </div>
                    <div class="flex-row" style="justify-content:center;gap:8px;flex-wrap:wrap">
                      <button type="button" class="btn-gold" id="tl-start-rec">${L('🔴 捕获 Dota 2 窗口开始录制', '🔴 Capture Dota 2 Window')}</button>
                      <label class="btn-ghost" style="cursor:pointer;display:inline-flex;align-items:center">
                        ${L('📂 导入电脑录屏视频', '📂 Load PC Screen Clip')}
                        <input type="file" id="tl-file-video-empty" class="tl-file-video-input" accept="video/*" style="display:none">
                      </label>
                    </div>
                  </div>
                `}
              </div>

              <div class="tl-ctrl-bar">
                ${toolsState.isRecording ? `
                  <button type="button" class="btn-gold" id="tl-stop-rec" style="background:linear-gradient(135deg,#fb7185,#be123c);color:#fff">${L('⏹️ 洗完了！停止并立刻自动追踪 24 箱', '⏹️ Shuffles Done! Stop & Auto-Track')}</button>
                ` : `
                  <button type="button" class="btn-gold btn-sm" id="tl-start-rec">${toolsState.videoUrl ? L('🔴 重新录制', '🔴 Re-Record') : L('🔴 捕获窗口录制', '🔴 Capture Window')}</button>
                  <label class="btn-ghost btn-sm" style="cursor:pointer;display:inline-flex;align-items:center">
                    ${L('📂 导入视频', '📂 Load Video')}
                    <input type="file" id="tl-file-video" class="tl-file-video-input" accept="video/*" style="display:none">
                  </label>
                `}
                ${toolsState.videoUrl && !toolsState.isRecording ? `
                  <button type="button" class="btn-gold btn-sm" id="tl-auto-solve" style="background:linear-gradient(135deg,#34d399,#059669);color:#042f2e;font-weight:800" ${toolsState.autoSolving ? 'disabled' : ''}>${toolsState.autoSolving ? L(`🤖 追踪中 ${toolsState.autoSolvePct}%…`, `🤖 Tracking ${toolsState.autoSolvePct}%…`) : L('🤖 自动追踪 24 箱', '🤖 Auto-Track 24 Boxes')}</button>
                  <button type="button" class="pill-tab${toolsState.videoZoomGrid ? ' is-active' : ''}" id="tl-toggle-zoom" style="margin-left:auto">${L('🔍 放大4×6', '🔍 Zoom 4×6')}</button>
                  <button type="button" class="btn-ghost btn-sm" id="tl-snap-reveal">${L('📸 亮箱图', '📸 Reveal Snap')}</button>
                ` : ''}
              </div>

              ${toolsState.videoUrl && !toolsState.isRecording ? `
                <div id="tl-solve-progress-wrap" style="margin-top:8px;${toolsState.autoSolving ? '' : 'display:none'}">
                  <div class="text-gold" id="tl-solve-progress-txt" style="font-size:12px;font-weight:700">${L('正在分析洗牌轨迹…', 'Analyzing shuffle paths…')}</div>
                  <div class="tl-solve-prog"><div class="tl-solve-prog-fill" id="tl-solve-progress-fill" style="width:${toolsState.autoSolvePct}%"></div></div>
                </div>
                <div style="margin-top:8px;padding:7px 10px;border-radius:10px;background:rgba(14,9,24,0.68);border:1px solid rgba(229,193,107,0.18)">
                  <div style="display:flex;align-items:center;gap:10px">
                    <button type="button" class="btn-ghost btn-xs" id="tl-vid-toggle">${L('⏯ 播放/暂停', '⏯ Play')}</button>
                    <input type="range" id="tl-vid-scrub" min="0" max="1000" value="0" style="flex:1;accent-color:#facc15;cursor:pointer">
                    <span class="text-muted tabular" id="tl-vid-time" style="font-size:11.5px;min-width:86px;text-align:right">0.00s</span>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.06)">
                    <div class="flex-row" style="gap:4px">
                      <button type="button" class="btn-ghost btn-xs" data-tl-seek="-0.5">-0.5s</button>
                      <button type="button" class="btn-ghost btn-xs" data-tl-seek="-0.04">${L('-1帧', '-1f')}</button>
                      <button type="button" class="btn-ghost btn-xs" data-tl-seek="0.04">${L('+1帧', '+1f')}</button>
                      <button type="button" class="btn-ghost btn-xs" data-tl-seek="0.5">+0.5s</button>
                    </div>
                    <div class="flex-row" style="gap:4px">
                      ${[0.25, 0.5, 1].map((sp) => `
                        <button type="button" class="tl-mini-btn${toolsState.playbackRate === sp ? ' is-on' : ''}" data-tl-speed="${sp}">${sp}×</button>
                      `).join('')}
                    </div>
                  </div>
                </div>
                <div class="tl-pin-palette">
                  <span class="text-gold" style="font-size:12px;font-weight:700;align-self:center;margin-right:4px">${L('📌 点击画面插旗：', '📌 Click Video to Pin:')}</span>
                  ${PIN_TYPES.map((pt) => `
                    <button type="button" class="tl-brush-btn${toolsState.activePinType === pt.id ? ' is-active' : ''}" data-tl-pinbrush="${pt.id}">${pt.icon} ${DC.esc(isZh() ? pt.zh : pt.en)}</button>
                  `).join('')}
                  <button type="button" class="btn-ghost btn-xs" id="tl-clear-pins" style="margin-left:auto;${toolsState.pins.length ? '' : 'display:none'}">${L(`🗑️ 清空图钉 (${toolsState.pins.length})`, `🗑️ Clear Pins (${toolsState.pins.length})`)}</button>
                </div>
                <div class="text-muted" style="font-size:11.5px;margin-top:6px">
                  ${L('⌨️ 快捷键：Space 播放/暂停 · ← / → 逐帧微调 · A / D ±0.5秒 · 1 / 2 / 3 切换 0.25×/0.5×/1×', '⌨️ Hotkeys: Space Play/Pause · ← / → ±1 frame · A / D ±0.5s · 1 / 2 / 3 speed (0.25×/0.5×/1×)')}
                </div>
              ` : ''}
            </div>

            <div class="velvet-card card-pad" style="padding:14px">
              ${toolsState.autoSolve && toolsState.autoSolve.ok ? (toolsState.autoSolve.isUnreliable ? `
                <div class="tl-solve-box" style="background:rgba(190,18,60,0.12);border-color:rgba(251,113,133,0.55)">
                  <div class="flex-between" style="gap:6px;flex-wrap:wrap">
                    <strong style="color:#fda4af;font-size:13px">${L('⚠️ 检测到画面晃动 / 手机拍屏 · 已自动隐藏错误标注', '⚠️ Camera Shake / Phone Video Detected · Auto-Pins Suppressed')}</strong>
                    <div class="flex-row" style="gap:4px">
                      <button type="button" class="tl-mini-btn${toolsState.autoOverlayFilter === 'top' ? ' is-on' : ''}" data-tl-ovfilter="top">${L('仍显示参考', 'Show Anyway')}</button>
                      <button type="button" class="tl-mini-btn${toolsState.autoOverlayFilter === 'off' ? ' is-on' : ''}" data-tl-ovfilter="off">${L('隐藏标注', 'Hidden')}</button>
                    </div>
                  </div>
                  <p class="text-dim" style="font-size:12px;line-height:1.58;margin:7px 0 8px">
                    ${L(
                      `本视频有 <strong>${toolsState.autoSolve.lowConfWaves.length}/7 轮</strong>未能稳定锁定${toolsState.autoSolve.bgDrift > 16 ? `（背景漂移 ${toolsState.autoSolve.bgDrift}）` : ''}。常见原因：洗牌期间镜头滚屏/手机拍屏晃动，或大范围技能特效/多位英雄叠站挡住箱阵。`,
                      `<strong>${toolsState.autoSolve.lowConfWaves.length}/7 waves</strong> failed to lock cleanly${toolsState.autoSolve.bgDrift > 16 ? ` (bg drift ${toolsState.autoSolve.bgDrift})` : ''}. Common causes: camera panning/phone shake during shuffles, or heavy hero/spell overlap covering the chests.`
                    )}
                    <span class="text-muted" style="display:block;font-size:10.5px;margin-top:4px;font-family:var(--font-mono)">diag: ${toolsState.autoSolve.solveWidth || 320}×${toolsState.autoSolve.solveHeight || 180} · ${toolsState.autoSolve.frameCount || 0}f · drift=${toolsState.autoSolve.bgDrift} · sim=${toolsState.autoSolve.selfSimMAD ? toolsState.autoSolve.selfSimMAD.toFixed(1) : '-'} · lowConf=${toolsState.autoSolve.lowConfWaves.length}/7</span>
                  </p>
                  <ul class="text-dim" style="font-size:11.8px;line-height:1.6;padding-left:16px;margin:0 0 10px">
                    <li>${L('<strong>推荐方案</strong>：在电脑浏览器直接点「🔴 捕获 Dota 2 窗口」（无边框全屏，仅 0.2 秒解算，9/9 干净对局 100% 命中）。', '<strong>Recommended</strong>: Use PC browser "🔴 Capture Dota 2 Window" (Borderless Windowed — 0.2s solve, 100% on 9/9 clean replays).')}</li>
                    <li>${L('<strong>当前视频兜底</strong>：直接用左侧 <code>0.25×</code> 慢放 + <code>←/→</code> 逐帧核对，点击视频里的箱子手动插旗！', '<strong>Use this clip manually</strong>: Scrub on the left at <code>0.25×</code> + <code>←/→</code> frame-step and click boxes directly to drop pins!')}</li>
                  </ul>
                  <div class="flex-row" style="gap:6px;flex-wrap:wrap">
                    ${toolsState.autoSolve.waves && toolsState.autoSolve.waves.length ? `<button type="button" class="btn-gold btn-sm" data-tl-jump-sec="${Math.max(0, (toolsState.autoSolve.waves[0].startSec || 0) - 0.3).toFixed(2)}">${L('⏯ 跳到第 1 轮 0.25× 慢放', '⏯ Jump to Wave 1 (0.25×)')}</button>` : ''}
                    <button type="button" class="btn-ghost btn-sm" data-tl-shufmode="board">${L('🧩 切到 4×6 手动追踪板', '🧩 Switch to 4×6 Manual Board')}</button>
                  </div>
                </div>
              ` : `
                <div class="tl-solve-box">
                  <div class="flex-between" style="gap:6px;flex-wrap:wrap">
                    <strong style="color:#6ee7b7;font-size:13px">${L(`🤖 已锁定 7 轮洗牌 · 24 箱精确终点 (${toolsState.autoSolve.elapsedMs}ms)`, `🤖 Locked 7 Shuffles · All 24 Final Boxes (${toolsState.autoSolve.elapsedMs}ms)`)}</strong>
                    <div class="flex-row" style="gap:4px">
                      <button type="button" class="tl-mini-btn${toolsState.autoOverlayFilter === 'top' ? ' is-on' : ''}" data-tl-ovfilter="top">${L('高价值', 'Top Loot')}</button>
                      <button type="button" class="tl-mini-btn${toolsState.autoOverlayFilter === 'all' ? ' is-on' : ''}" data-tl-ovfilter="all">${L('全24箱', 'All 24')}</button>
                      <button type="button" class="tl-mini-btn${toolsState.autoOverlayFilter === 'off' ? ' is-on' : ''}" data-tl-ovfilter="off">${L('隐藏', 'Hide')}</button>
                    </div>
                  </div>
                  ${toolsState.autoSolve.lowConfWaves && toolsState.autoSolve.lowConfWaves.length ? `
                    <div style="margin-top:6px;padding:6px 8px;border-radius:8px;background:rgba(245,158,11,0.16);border:1px solid rgba(245,158,11,0.52);font-size:11.5px;color:#fde68a;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">
                      <span>⚠️ ${L(
                        `第 ${toolsState.autoSolve.lowConfWaves.map((w) => w.wave).join('、')} 轮局部有英雄遮挡（${toolsState.autoSolve.lowConfWaves.map((w) => w.pair).join(', ')}），建议 0.25× 复核`,
                        `Hero occlusion on Wave ${toolsState.autoSolve.lowConfWaves.map((w) => w.wave).join(', ')} (${toolsState.autoSolve.lowConfWaves.map((w) => w.pair).join(', ')}) — quick 0.25× verify recommended`
                      )}</span>
                      <button type="button" class="tl-mini-btn is-on" data-tl-jump-sec="${Math.max(0, (toolsState.autoSolve.lowConfWaves[0].startSec || 0) - 0.15).toFixed(2)}">${L('⏯ 跳到该轮', '⏯ Jump to Wave')}</button>
                    </div>
                  ` : `
                    <div style="margin-top:5px;font-size:11px;color:#6ee7b7;font-weight:700">
                      ✅ ${L(
                        `7/7 轮全高置信度锁定（最低分差 ${toolsState.autoSolve.minWaveMargin ? toolsState.autoSolve.minWaveMargin.toFixed(0) : '—'}）`,
                        `High-Confidence Lock on 7/7 Waves (min margin ${toolsState.autoSolve.minWaveMargin ? toolsState.autoSolve.minWaveMargin.toFixed(0) : '—'})`
                      )}
                    </div>
                  `}
                  <div class="text-dim" style="font-size:11.5px;margin-top:5px;line-height:1.45">
                    ${toolsState.autoSolve.hasReveal
                      ? L('下方是<strong>开局亮箱</strong>自动识别结果（若英雄挡住某格，点击该格即可一键修正，终点画面和报点会立刻同步更新！）：', '<strong>Starting Reveal</strong> auto-classification below (if a hero stood over a pad, click that cell to cycle its reward — final overlay & callout update instantly!):')
                      : L('此片段不含开局亮箱画面，但 7 轮轨迹已 100% 锁定！点击下方<strong>起始格</strong>标出 500 金/红心，左侧画面会立刻高亮它的终点箱：', 'Clip starts after Reveal, but all 7 shuffle paths are 100% locked! Click any <strong>starting cell</strong> below to project its exact final box on the video:')}
                  </div>
                  <div class="tl-rev-mini-grid">
                    ${toolsState.autoSolve.startRewards.map((rw, origIdx) => {
                      const finCode = window.DCBoxSolver ? window.DCBoxSolver.slotCode(toolsState.autoSolve.perm[origIdx]) : '';
                      const origCode = window.DCBoxSolver ? window.DCBoxSolver.slotCode(origIdx) : '';
                      const ico = rw === 'life' ? '❤️' : rw === 'gold500' ? '💰' : rw === 'tome' ? '📘' : '🪙';
                      const cls = rw === 'life' ? ' is-life' : rw === 'gold500' ? ' is-gold' : rw === 'tome' ? ' is-tome' : '';
                      return `<button type="button" class="tl-rev-cell${cls}" data-tl-cycle-orig="${origIdx}" title="${DC.esc(L(`起始 ${origCode} → 终点 ${finCode}（点击切换奖励类型）`, `Start ${origCode} → Final ${finCode} (click to cycle)`))}"><span>${ico}</span><span class="tl-rc-code">${origCode}→${finCode}</span></button>`;
                    }).join('')}
                  </div>
                  <div class="tl-callout-box" data-no-i18n style="margin-top:8px;padding:8px 10px;border-radius:8px;background:rgba(10,7,18,0.78);border:1px solid rgba(229,193,107,0.24);font-size:11.5px;line-height:1.65;white-space:pre-wrap;font-family:var(--font-mono);color:#fef3c7" id="tl-auto-callout">${DC.esc(callout)}</div>
                  <button type="button" class="btn-gold btn-sm" id="tl-copy-callout" style="width:100%;margin-top:6px">${L('📋 一键复制 4 人开箱分工报点', '📋 Copy 4-Player Box Callout')}</button>
                  <div class="gratitude-strip">
                    <span>${L('🎁 刚帮你多吃好几个 500 金？请站长喝杯奶茶解锁暗金名片框', '🎁 Just scored extra 500g boxes? Support the free tracker & unlock the Gold Card Frame')}</span>
                    <button type="button" class="gratitude-strip-btn" data-open-sponsor>${L('☕ 请喝奶茶', '☕ Support')}</button>
                  </div>
                </div>
              `) : ''}
              ${toolsState.revealSnapUrl ? `
                <div class="tl-snap-card">
                  <div class="flex-between">
                    <strong class="text-gold-bright" style="font-size:12.5px">${L('📸 亮箱起始对照图（4×6 区域）', '📸 Pinned Reveal Reference (4×6 Grid)')}</strong>
                    <button type="button" class="btn-ghost btn-xs" id="tl-clear-snap">${L('清除', 'Clear')}</button>
                  </div>
                  <img src="${toolsState.revealSnapUrl}" alt="Reveal Snapshot">
                </div>
              ` : ''}
              <details ${toolsState.autoSolve && toolsState.autoSolve.ok ? '' : 'open'} style="margin-top:${toolsState.autoSolve && toolsState.autoSolve.ok ? '10px' : '0'}">
                <summary class="display-title text-gold-bright" style="cursor:pointer;font-size:13.5px;padding:6px 2px;list-style:none;display:flex;align-items:center;justify-content:space-between">
                  <span>${L('📖 实测成功率 · 3 条黄金规则 · 使用教程', '📖 Success Rate · 3 Golden Rules · How to Use')}</span>
                  <span class="text-muted" style="font-size:11px;font-family:var(--font-sans)">${L('展开/收起 ▾', 'Toggle ▾')}</span>
                </summary>
                <div style="margin-top:8px">
                  <!-- Verified Success Rate + 3 Golden Rules Banner -->
                  <div style="padding:10px 12px;border-radius:11px;background:linear-gradient(135deg,rgba(16,185,129,0.14),rgba(250,204,21,0.08));border:1px solid rgba(52,211,153,0.42);margin-bottom:12px">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:6px">
                      <strong style="color:#6ee7b7;font-size:13px">${L('🎯 10 场真实录像 .dem 真值实测成功率', '🎯 Verified Success Rate (10 Real .dem Replays)')}</strong>
                      <span style="font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.25);color:#a7f3d0;border:1px solid rgba(52,211,153,0.5)">${L('守规 9/9 场 24/24 (100%)', '9/9 Clean Games · 24/24 (100%)')}</span>
                    </div>
                    <div class="text-dim" style="font-size:11.8px;line-height:1.55">
                      ${L(
                        '10 场不同对局 / 70 轮洗牌 / 700 对交换实测：<strong>遵循下方 3 条黄金规则时 9/9 场 24/24 全满命中（100%）</strong>；含英雄叠站遮挡综合 <strong>698/700 对（99.7%）</strong>，并自带低置信度告警 + 一键 0.25× 复核！',
                        'Benchmarked against official <code>.dem</code> ground truth across 10 real matches (70 waves / 700 swaps): <strong>9/9 games (100% · 24/24 boxes)</strong> when following the 3 Golden Rules below; <strong>698/700 swaps (99.7%)</strong> overall even with heavy hero occlusion, plus automatic low-confidence alerts!'
                      )}
                    </div>
                  </div>

                  <strong class="display-title text-gold-bright" style="font-size:14px">${L('🛡️ 必看：稳吃 24/24 的 3 条黄金规则', '🛡️ 3 Golden Rules for 100% Accuracy')}</strong>
                  <ul class="text-dim" style="font-size:12px;line-height:1.65;padding-left:18px;margin:6px 0 12px">
                    <li>${L('<strong>规则 1 · 4 人站箱阵外围</strong>：亮箱和 12 秒洗牌期间，全队站在 4×6 箱阵外侧边缘，<strong>不要站箱子上或丢大特效盖箱子</strong>（唯一误差来源就是英雄挡住箱子）。', '<strong>Rule 1 · Stand Outside the 4×6 Grid</strong>: During Reveal & the 12s shuffles, all 4 players should stand outside the box edges — <strong>don\'t stand on top of chests or drop big AoE spells over them</strong>.')}</li>
                    <li>${L('<strong>规则 2 · 电脑捕获、12 秒不动镜头（勿用手机拍屏）</strong>：请用电脑浏览器「捕获窗口」或电脑录屏（勿用手机拍显示器），Dota 2 设为「无边框全屏」且洗牌期间不滚屏。', '<strong>Rule 2 · PC Capture & Steady Camera (No Phone Filming)</strong>: Use PC Window Capture or PC screen recording (not a handheld phone), Borderless Windowed mode at <code>≥25fps</code>, and don\'t pan the camera for 12s.')}</li>
                    <li>${L('<strong>规则 3 · 扫一眼亮箱格</strong>：自动追踪出结果后，对照亮箱图扫一眼右侧 24 格（若某格被英雄踩错，点 1 下秒修正，终点和报点瞬间同步）。', '<strong>Rule 3 · 2-Second Reveal Check</strong>: Glance at the 4×6 Reveal grid on the right — if a hero stood over a pad, 1 click cycles it and updates the final box & callout instantly.')}</li>
                  </ul>

                  <strong class="display-title text-gold-bright" style="font-size:14px">${L('⚡ 保姆级使用教程（实战 F9 暂停仅 6–8 秒！）', '⚡ How to Use (Only 6–8s F9 Pause in Live Games!)')}</strong>
                  <ol class="text-dim" style="font-size:12px;line-height:1.7;padding-left:18px;margin:6px 0 12px">
                    <li>${L('<strong>方式 A（实战最快 · 推荐）</strong>：进第 10 关亮箱前点「🔴 捕获 Dota 2 窗口」开始录制 → 正常看 7 轮洗牌 → 洗完队友按 <strong>F9 暂停</strong> → 切回网页点「⏹️ 停止」<strong>0.2 秒瞬间自动解出 24 箱</strong> → 点「📋 复制 4 人报点」贴进队聊取消暂停！（总暂停仅 <strong>6–8 秒</strong>）', '<strong>Method A (Fastest · Live Game)</strong>: Click "🔴 Capture Dota 2 Window" before Reveal → wait out the 7 shuffles → teammate hits <strong>F9 Pause</strong> → click Stop for an <strong>instant ~0.2s auto-solve</strong> → click Copy Callout & paste in team chat! (Total pause: <strong>6–8 seconds</strong>)')}</li>
                    <li>${L('<strong>方式 B（导入本地录屏 / 录像）</strong>：点「📂 导入视频」选 `.mp4`/`.webm` → 点绿色「🤖 自动追踪 24 箱」等待约 <strong>12 秒</strong> 本地解码即可出全部 24 箱终点。', '<strong>Method B (Local Clip / Replay)</strong>: Click "📂 Load Video" (`.mp4`/`.webm`) → click green "🤖 Auto-Track 24 Boxes" (~<strong>12s</strong> local browser decode).')}</li>
                    <li>${L('<strong>手动 0.25× 兜底</strong>：如果某轮弹出 ⚠️ 遮挡警告，点「⏯ 跳到该轮」即可 <code>0.25×</code> 慢放 + <code>←/→</code> 逐帧核对并点击画面自由插旗。', '<strong>Manual 0.25× Backup</strong>: If a wave shows a ⚠️ occlusion warning, click "⏯ Jump to Wave" to verify in <code>0.25×</code> slow-mo with <code>←/→</code> frame-stepping.')}</li>
                  </ol>
                  <div style="padding:10px 12px;border-radius:10px;background:rgba(250,204,21,0.09);border:1px solid rgba(250,204,21,0.28);font-size:12px;color:#fde68a;line-height:1.55">
                    💡 ${L('<strong>100% 本地隐私</strong>：所有录屏与截图均只在你的浏览器本地内存中处理，不经过任何服务器、零延迟、关掉页面自动清空。', '<strong>100% Local & Private</strong>: Recording and snapshots run strictly in your local browser memory — zero uploads, zero lag.')}
                  </div>
                </div>
              </details>
              <div style="margin-top:10px;font-size:12px;color:var(--text-muted)">
                ${L('当前画笔：', 'Active Pin: ')}<strong id="tl-active-pin-label" style="color:${activePin.color}">${activePin.icon} ${DC.esc(isZh() ? activePin.zh : activePin.en)}</strong>
              </div>
            </div>
          </div>
        ` : `
          <div class="tl-shuffle-grid">
            <div>
              <div class="tl-pin-palette" style="margin-top:0">
                <span class="text-gold" style="font-size:12px;font-weight:700;align-self:center">${L('1. 标记内容：', '1. Mark Contents:')}</span>
                ${CHEST_MARKS.map((m) => `
                  <button type="button" class="tl-brush-btn${!toolsState.swapMode && toolsState.boardBrush === m.id ? ' is-active' : ''}" data-tl-boardbrush="${m.id}">${m.icon} ${DC.esc(isZh() ? m.zh : m.en)}</button>
                `).join('')}
                <button type="button" class="tl-brush-btn${toolsState.swapMode ? ' is-active' : ''}" id="tl-toggle-swap" style="border-color:rgba(56,189,248,0.55);color:${toolsState.swapMode ? '#fff' : '#7dd3fc'}">${L(`🔀 2. 交换两箱模式${toolsState.swapMode ? ' (开启中)' : ''}`, `🔀 2. Swap Two Boxes${toolsState.swapMode ? ' (ON)' : ''}`)}</button>
              </div>

              <div class="tl-chest-board">
                ${toolsState.chests.map((c, idx) => {
                  const meta = CHEST_MARKS.find((m) => m.id === c.mark) || CHEST_MARKS[0];
                  return `
                    <div class="tl-chest-cell ${meta.cls}${toolsState.swapFirstIdx === idx ? ' is-swap-src' : ''}" data-tl-chest="${idx}">
                      <span class="tl-chest-num tabular">${c.code}</span>
                      <div class="tl-chest-ico">${meta.icon}</div>
                      <div class="tl-chest-lbl">${DC.esc(isZh() ? meta.shortZh : meta.shortEn)}</div>
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="tl-ctrl-bar">
                <button type="button" class="btn-ghost btn-sm" id="tl-undo-swap"${toolsState.swapHistory.length ? '' : ' disabled'}>${L(`↩️ 撤销交换 (${toolsState.swapHistory.length})`, `↩️ Undo Swap (${toolsState.swapHistory.length})`)}</button>
                <button type="button" class="btn-ghost btn-sm" id="tl-reset-board">${L('🔄 重置 24 格', '🔄 Reset 24 Boxes')}</button>
                <span class="text-muted tabular" style="font-size:12px;margin-left:auto">${L(`已标：💰 ${g500Cnt} · ❤️ ${lifeCnt} · 📘 ${tomeCnt}`, `Marked: 💰 ${g500Cnt} · ❤️ ${lifeCnt} · 📘 ${tomeCnt}`)}</span>
              </div>
            </div>

            <div class="velvet-card card-pad" style="padding:14px">
              <strong class="display-title text-gold-bright" style="font-size:14.5px">${L('📢 自动生成 4 人开黑坐标报点 (行-列)', '📢 Auto 4-Player Callout (Row-Col)')}</strong>
              <p class="text-dim" style="font-size:12px;margin:6px 0 10px">${L(
                '与游戏内真实 4 行 × 6 列（24 箱）完全一致！先标出亮箱时的 ❤️ 生命 / 💰 500 金币 / 📘 属性书，再切「交换模式」依次点被互换的两个箱子同步追踪！',
                'Matches the exact in-game 4×6 (24-box) grid! Mark ❤️ Life / 💰 500g / 📘 Tome during reveal, then switch to Swap Mode and tap exchanged pairs.'
              )}</p>
              <pre style="margin:0;padding:11px;border-radius:10px;background:rgba(10,7,18,0.85);border:1px solid rgba(229,193,107,0.22);color:#fef3c7;font-size:12px;line-height:1.65;white-space:pre-wrap;font-family:var(--font-mono)">${DC.esc(callout)}</pre>
              <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn-gold btn-sm" id="tl-copy-callout">${L('📋 一键复制报点发队聊', '📋 Copy Team Callout')}</button>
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
    const totalHeroes = Object.keys(DC.heroBySlug || {}).length;

    return `
      <div class="theater-frame card-pad">
        <div class="flex-between" style="flex-wrap:wrap;gap:10px;margin-bottom:14px">
          <div>
            <h2 class="display-title text-gold-bright" style="font-size:18px;margin:0">${L('🎡 今天玩谁？奇境命运大转盘', '🎡 Who to Play? Dark Carnival Roulette Wheel')}</h2>
            <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">${L(
              '开黑选人困难症救星！支持全 31 英雄混沌大转盘、高难冲层精选池，以及 <strong>4 人整队一键随机摇号 + 阵容体检</strong>！',
              'Can’t decide who to pick? Spin all 31 Midway heroes, filter to the high-Insanity meta pool, or <strong>roll a full 4-player squad with instant synergy check</strong>!'
            )}</p>
          </div>
          <div class="flex-row" style="gap:6px;flex-wrap:wrap">
            <button type="button" class="pill-tab${toolsState.wheelPool === 'all' ? ' is-active' : ''}" data-tl-wpool="all">${L(`🎪 全英雄大乱斗 (${totalHeroes})`, `🎪 All Heroes (${totalHeroes})`)}</button>
            <button type="button" class="pill-tab${toolsState.wheelPool === 'highdiff' ? ' is-active' : ''}" data-tl-wpool="highdiff">${L('🔥 高难冲层推荐池 (12)', '🔥 High-Diff Meta Pool (12)')}</button>
            <button type="button" class="pill-tab${!toolsState.wheelMuted ? ' is-active' : ''}" id="tl-wheel-mute">${toolsState.wheelMuted ? L('🔇 已静音', '🔇 Muted') : L('🔊 音效开', '🔊 Sound ON')}</button>
          </div>
        </div>

        <div class="tl-wheel-layout">
          <div>
            <div class="tl-wheel-wrap">
              <div class="tl-wheel-pointer" aria-hidden="true"></div>
              <canvas id="tl-wheel-canvas" class="tl-wheel-canvas"></canvas>
              <button type="button" class="tl-wheel-center-btn" id="tl-spin-btn"${toolsState.wheelSpinning ? ' disabled' : ''}>${toolsState.wheelSpinning ? L('转!', '...') : L('开转!', 'SPIN!')}</button>
            </div>
            <div style="display:flex;justify-content:center;gap:10px;margin-top:14px;flex-wrap:wrap">
              <button type="button" class="btn-gold" id="tl-spin-btn-2"${toolsState.wheelSpinning ? ' disabled' : ''}>${L('🎡 转动命运转盘', '🎡 Spin the Wheel')}</button>
              <button type="button" class="btn-ghost" id="tl-roll-squad" style="border-color:rgba(52,211,153,0.55);color:#6ee7b7">${L('🤝 4 人整队一键摇阵容', '🤝 Roll 4-Player Squad')}</button>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:14px">
            ${w ? `
              <div class="tl-winner-card">
                <img class="tl-winner-av" src="${DC.esc(w.icon)}" alt="${DC.esc(getHeroDisplayName(w))}">
                <div style="flex:1;min-width:160px">
                  <div class="text-gold" style="font-size:11.5px;font-weight:800;letter-spacing:0.04em">${L('✨ 命运选中英雄', '✨ FATE HAS CHOSEN')}</div>
                  <div class="display-title" style="font-size:22px;color:#fff8e1;margin:2px 0">${DC.esc(getHeroDisplayName(w))}${isZh() && w.en ? ` <span class="text-muted" style="font-size:13px;font-weight:600">${DC.esc(w.en)}</span>` : ''}</div>
                  <div class="text-dim" style="font-size:12px">${HIGH_DIFF_SLUGS.has(w.slug)
                    ? L('🔥 高难 50–100 热门实证英雄，冲层放心锁！', '🔥 Proven Insanity 50–100 meta hero — safe to lock for pushing!')
                    : L('🎪 娱乐黑科技整活英雄，看看这把能抽到什么离谱纪念品！', '🎪 Off-meta spice pick — see what wild souvenir combo you can cook!')}</div>
                </div>
                <div class="flex-row" style="gap:6px;flex-wrap:wrap">
                  <a href="#/hero/${DC.esc(w.slug)}" class="btn-gold btn-sm">${L('⚔️ 抄高难作业 →', '⚔️ Hero Guide →')}</a>
                  <a href="#/builder/${DC.esc(w.slug)}" class="btn-ghost btn-sm">${L('🛠️ 去构筑台', '🛠️ Builder')}</a>
                </div>
              </div>
            ` : `
              <div class="velvet-card card-pad" style="padding:16px">
                <div class="text-gold" style="font-size:13.5px;font-weight:800">${L('👉 点击左侧「开转!」或「4 人整队一键摇阵容」', '👉 Click "SPIN!" or "Roll 4-Player Squad" on the left')}</div>
                <p class="text-dim" style="font-size:12.5px;margin:6px 0 0;line-height:1.6">${L(
                  `当前转盘候选池共 <strong>${heroes.length}</strong> 名英雄（金色圆点代表高难实证强势英雄）。摇完直接跳转该英雄的实证宝石、纪念品和出装攻略！`,
                  `Currently <strong>${heroes.length}</strong> heroes in the wheel (gold dots mark proven high-diff meta heroes). Jump straight to live .dem builds after spinning!`
                )}</p>
              </div>
            `}

            ${sq ? `
              <div class="velvet-card card-pad" style="padding:14px">
                <div class="flex-between" style="flex-wrap:wrap;gap:6px">
                  <strong class="display-title text-emerald" style="font-size:15px">${L('🤝 随机 4 人车队体检结果', '🤝 Random 4-Player Squad Synergy')}</strong>
                  <button type="button" class="btn-ghost btn-xs" id="tl-copy-squad">${L('📋 复制阵容发群里', '📋 Copy Squad')}</button>
                </div>
                <div style="margin-top:8px;padding:8px 11px;border-radius:9px;background:rgba(250,204,21,0.1);border:1px solid rgba(250,204,21,0.3);font-size:12.5px;font-weight:700;color:#fde68a">
                  ${DC.esc(isZh() ? sq.verdictZh : sq.verdictEn)}
                </div>
                <div class="flex-wrap" style="gap:6px;margin-top:8px">
                  <span class="tag-pill ${sq.hasTank ? 'text-emerald' : 'text-crimson'}">${sq.hasTank ? L('✅ 有前排/保命', '✅ Frontline / Save') : L('⚠️ 缺前排坦度', '⚠️ No Frontline')}</span>
                  <span class="tag-pill ${sq.hasDispel ? 'text-emerald' : 'text-amber'}">${sq.hasDispel ? L('✅ 有强驱散解冻结', '✅ Strong Dispel') : L('⚠️ 无强驱散', '⚠️ No Strong Dispel')}</span>
                  <span class="tag-pill ${sq.hasCarry ? 'text-emerald' : 'text-crimson'}">${sq.hasCarry ? L('✅ 有核心大 C', '✅ Boss Carry DPS') : L('⚠️ 缺 Boss 攻坚 DPS', '⚠️ Low Boss DPS')}</span>
                </div>
                <div class="tl-squad-grid">
                  ${sq.picked.map((h, i) => `
                    <a href="#/hero/${DC.esc(h.slug)}" class="tl-sq-card" ${DC.tipAttrs('hero', h.slug)} style="text-decoration:none">
                      <img src="${DC.esc(h.icon)}" alt="${DC.esc(getHeroDisplayName(h))}" loading="lazy">
                      <div style="min-width:0">
                        <div style="font-size:11px;color:var(--gold-bright);font-weight:800">${L(`${i + 1} 号位`, `Player ${i + 1}`)}</div>
                        <div style="font-size:13.5px;font-weight:800;color:#fff8e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(getHeroDisplayName(h))}</div>
                      </div>
                    </a>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <div class="velvet-card card-pad" style="padding:14px">
              <div class="flex-between" style="margin-bottom:8px;flex-wrap:wrap;gap:6px">
                <strong style="font-size:13px;color:var(--gold-bright)">${L('🎯 自定义剔除英雄（点击置灰不参与摇号）', '🎯 Exclude Heroes (Click to toggle out of wheel)')}</strong>
                ${toolsState.wheelExcluded.size ? `<button type="button" class="btn-ghost btn-xs" id="tl-wheel-reset-excl">${L(`恢复全部 (${toolsState.wheelExcluded.size} 已剔除)`, `Restore All (${toolsState.wheelExcluded.size} excluded)`)}</button>` : ''}
              </div>
              <div class="flex-wrap" style="gap:5px">
                ${Object.values(DC.heroBySlug || {}).sort((a, b) => getHeroDisplayName(a).localeCompare(getHeroDisplayName(b), isZh() ? 'zh' : 'en')).map((h) => {
                  const ex = toolsState.wheelExcluded.has(h.slug);
                  return `<button type="button" class="tl-mini-btn${ex ? '' : ' is-on'}" data-tl-toggle-excl="${DC.esc(h.slug)}" style="${ex ? 'opacity:0.42;text-decoration:line-through' : ''}">${DC.esc(getHeroDisplayName(h))}</button>`;
                }).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function getHeroDisplayName(slug) {
    if (!slug) return '';
    const zh = isZh();
    const h = (DC.heroesBySlug && DC.heroesBySlug[slug])
      || (DC.data && Array.isArray(DC.data.heroes) && DC.data.heroes.find((x) => x.slug === slug));
    if (h) return DC.cleanName(zh ? (h.cn || h.name || h.en || slug) : (h.en || h.name || h.cn || slug));
    return slug.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function getHeroPortrait(slug) {
    const h = (DC.heroesBySlug && DC.heroesBySlug[slug])
      || (DC.data && Array.isArray(DC.data.heroes) && DC.data.heroes.find((x) => x.slug === slug));
    if (h && h.icon) return h.icon;
    return `art/heroes/${slug}.png`;
  }

  function computeMissingHeroRecs(allRelics) {
    const byHero = {};
    for (const r of allRelics) {
      const missing = !toolsState.souvCollected.has(r.id);
      const exclHero = r.hero || '';
      const pool = Array.isArray(r.heroes) && r.heroes.length ? r.heroes : (exclHero ? [exclHero] : []);
      for (const slug of pool) {
        if (!slug) continue;
        if (!byHero[slug]) {
          byHero[slug] = { slug, exclMissing: 0, exclTotal: 0, univMissing: 0, univTotal: 0 };
        }
        const isExcl = exclHero === slug;
        if (isExcl) {
          byHero[slug].exclTotal++;
          if (missing) byHero[slug].exclMissing++;
        } else {
          byHero[slug].univTotal++;
          if (missing) byHero[slug].univMissing++;
        }
      }
    }
    return Object.values(byHero)
      .map((h) => ({
        ...h,
        totalMissing: h.exclMissing + h.univMissing,
        score: h.exclMissing * 3 + h.univMissing,
      }))
      .filter((h) => h.totalMissing > 0)
      .sort((a, b) => (b.score !== a.score ? b.score - a.score : (b.exclMissing !== a.exclMissing ? b.exclMissing - a.exclMissing : b.totalMissing - a.totalMissing)));
  }

  function drawSouvenirScanCanvas() {
    const res = toolsState.souvScanResult;
    const cv = toolsContainer && toolsContainer.querySelector('#tl-souv-scan-canvas');
    if (!res || !res.ok || !res.sourceCanvas || !cv) return;
    const { x, y, w, h } = res.crop;
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d');
    ctx.drawImage(res.sourceCanvas, x, y, w, h, 0, 0, w, h);

    for (const cell of res.cells) {
      const dx = cell.cx - x;
      const dy = cell.cy - y;
      const rad = cell.step * 0.44;
      const owned = toolsState.souvCollected.has(cell.id);
      ctx.save();
      ctx.beginPath();
      ctx.arc(dx, dy, rad, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(2, cell.step * 0.055);
      ctx.strokeStyle = owned ? 'rgba(52, 211, 153, 0.95)' : 'rgba(251, 113, 133, 0.92)';
      ctx.stroke();

      // Tiny corner status pill
      const bx = dx + rad * 0.66;
      const by = dy - rad * 0.66;
      const br = Math.max(5.5, cell.step * 0.16);
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = owned ? '#10b981' : '#e11d48';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.max(8, Math.round(br * 1.45))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(owned ? '✓' : '✕', bx, by + 0.5);
      ctx.restore();
    }
  }

  function applySouvenirScanToCollection(res, mode) {
    if (!res || !res.ok || !res.cells.length) return;
    const effMode = mode === 'auto' ? (res.totalDetected >= 100 ? 'replace' : 'merge') : mode;
    if (effMode === 'replace') {
      toolsState.souvCollected.clear();
      for (const c of res.cells) {
        if (c.collected) toolsState.souvCollected.add(c.id);
      }
    } else {
      for (const c of res.cells) {
        if (c.collected) toolsState.souvCollected.add(c.id);
      }
    }
    saveJsonLS(STORAGE_SOUV_COL, Array.from(toolsState.souvCollected));
  }

  async function handleSouvenirScreenshotFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f && /^image\//i.test(f.type || 'image/png'));
    if (!files.length) return;
    if (!window.MidwaySouvenirScanner) {
      DC.toast(L('扫描引擎尚未加载完成，请稍等 1 秒重试', 'Scanner engine still loading, please retry in 1s'), 'warn', 2400);
      return;
    }

    toolsState.souvScanning = true;
    toolsState.souvScanError = '';
    renderToolsDOM();

    try {
      let lastRes = null;
      let mergedCollected = 0;
      let totalCells = 0;

      for (let idx = 0; idx < files.length; idx++) {
        const file = files[idx];
        const img = await new Promise((resolve, reject) => {
          const url = URL.createObjectURL(file);
          const el = new Image();
          el.onload = () => { URL.revokeObjectURL(url); resolve(el); };
          el.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Failed to decode image')); };
          el.src = url;
        });

        const res = await window.MidwaySouvenirScanner.scanSouvenirImage(img);
        if (res && res.ok) {
          lastRes = res;
          totalCells += res.totalDetected;
          mergedCollected += res.collectedCount;
          const modeToUse = files.length > 1 ? 'merge' : toolsState.souvScanMode;
          applySouvenirScanToCollection(res, modeToUse);
        }
      }

      toolsState.souvScanning = false;
      if (!lastRes) {
        toolsState.souvScanError = L(
          '未能识别到纪念品图标网格。请确保截取的是游戏内「成就 → 收集所有纪念品」弹出的 13 列圆形图标弹窗（支持全屏截图或框选弹窗截图）。',
          'No souvenir icon grid detected. Please capture the in-game "Achievements → Collect every souvenir" tooltip showing the 13-column circular souvenir icons (fullscreen or cropped).'
        );
        toolsState.souvScanResult = null;
        renderToolsDOM();
        return;
      }

      toolsState.souvScanResult = lastRes;
      if (lastRes.missingCount > 0) {
        toolsState.souvFilter = 'missing';
      }
      renderToolsDOM();
      DC.toast(
        L(
          `📸 识别成功！检测到 ${lastRes.totalDetected} 件（✅ ${lastRes.collectedCount} 已收集 · ⬜ ${lastRes.missingCount} 未收集 · ${lastRes.elapsedMs}ms）`,
          `📸 Scanned ${lastRes.totalDetected} souvenirs (✅ ${lastRes.collectedCount} owned · ⬜ ${lastRes.missingCount} missing · ${lastRes.elapsedMs}ms)`
        ),
        'success',
        3600
      );
    } catch (err) {
      toolsState.souvScanning = false;
      toolsState.souvScanError = String((err && err.message) || err);
      renderToolsDOM();
    }
  }

  function renderSouvenirsTab() {
    const zh = isZh();
    const allRelics = ((DC.entriesByCategory && DC.entriesByCategory.relic) || []).slice()
      .sort((a, b) => {
        // Put missing first when viewing all, then Hero-exclusive before universal, then alphabetical
        const na = DC.cleanName(zh ? (a.title || a.en || a.id) : (a.en || a.title || a.id));
        const nb = DC.cleanName(zh ? (b.title || b.en || b.id) : (b.en || b.title || b.id));
        return na.localeCompare(nb, zh ? 'zh' : 'en');
      });
    const total = allRelics.length;
    const colCount = allRelics.filter((r) => toolsState.souvCollected.has(r.id)).length;
    const missingTotal = total - colCount;
    const exclTotal = allRelics.filter((r) => Boolean(r.hero)).length;
    const univTotal = total - exclTotal;
    const pct = total ? ((colCount / total) * 100).toFixed(1) : '0.0';

    const heroRecs = computeMissingHeroRecs(allRelics);
    const visibleRecs = toolsState.souvShowAllHeroes ? heroRecs : heroRecs.slice(0, 8);
    const activeHero = toolsState.souvHeroFilter;

    const q = toolsState.souvSearch.trim().toLowerCase();
    const list = allRelics.filter((r) => {
      if (toolsState.souvFilter === 'collected' && !toolsState.souvCollected.has(r.id)) return false;
      if (toolsState.souvFilter === 'missing' && toolsState.souvCollected.has(r.id)) return false;
      if (toolsState.souvFilter === 'exclusive' && !r.hero) return false;
      if (toolsState.souvFilter === 'universal' && r.hero) return false;
      if (activeHero) {
        const pool = Array.isArray(r.heroes) && r.heroes.length ? r.heroes : (r.hero ? [r.hero] : []);
        if (!pool.includes(activeHero)) return false;
      }
      if (q) {
        const hName = r.hero ? getHeroDisplayName(r.hero) : '';
        const hay = `${r.title || ''} ${r.cn || ''} ${r.en || ''} ${r.desc || ''} ${r.id || ''} ${r.hero || ''} ${hName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      // When filtering by a specific hero, always surface that hero's Exclusive relics first!
      if (activeHero) {
        const ae = a.hero === activeHero ? 0 : 1;
        const be = b.hero === activeHero ? 0 : 1;
        if (ae !== be) return ae - be;
      }
      const am = toolsState.souvCollected.has(a.id) ? 1 : 0;
      const bm = toolsState.souvCollected.has(b.id) ? 1 : 0;
      if (am !== bm) return am - bm;
      return 0;
    });

    const targets = toolsState.souvRunTargets.slice(0, 3);
    const scanRes = toolsState.souvScanResult;

    return `
      <div class="theater-frame card-pad">
        <div class="tl-souv-bar">
          <div>
            <h2 class="display-title text-gold-bright" style="font-size:18px;margin:0">${L('📸 纪念品截图一键查 · 全收集 & 选人推荐器', '📸 Souvenir Screenshot Scanner & Hero Recommender')}</h2>
            <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">${L(
              '100% 本地浏览器识别，无需登录！粘贴游戏内「收集所有纪念品」成就截图，0.3 秒标出哪些还没拿到、下一把该玩谁最高效。',
              '100% local browser CV (no login, no uploads). Paste your in-game "Collect every souvenir" achievement tooltip screenshot to instantly highlight missing souvenirs and the best heroes to play next.'
            )}</p>
          </div>
          <div class="flex-row" style="gap:8px;flex-wrap:wrap">
            <span class="tag-pill text-gold" style="font-size:13px">${L('已收集', 'Collected')} <strong class="tabular">${colCount} / ${total}</strong> (${pct}%)</span>
            <button type="button" class="btn-ghost btn-xs" id="tl-copy-souv-prog">${L('📋 复制进度/缺失清单', '📋 Copy Progress')}</button>
          </div>
        </div>

        <div class="tl-prog-track"><div class="tl-prog-fill" style="width:${pct}%"></div></div>

        <!-- 1. One-Click Screenshot Import / Paste Scanner -->
        <div class="tl-scan-box" id="tl-souv-dropzone">
          <div class="tl-scan-top">
            <div style="flex:1;min-width:240px">
              <div style="font-size:14px;font-weight:800;color:#fef08a">${L('📸 导入 / 粘贴成就截图，一键识别 184 件纪念品', '📸 Paste or Upload Screenshot to Auto-Scan All 184 Souvenirs')}</div>
              <div class="text-dim" style="font-size:12px;line-height:1.55;margin-top:3px">
                ${L(
                  '游戏内打开「暗黑狂欢 → 成就」把鼠标悬停在 <strong>「收集所有纪念品」</strong> 上截图，然后直接按 <kbd style="padding:1px 5px;border-radius:4px;border:1px solid rgba(250,204,21,0.4);color:#fef08a;font-family:var(--font-mono)">Ctrl+V</kbd> / <kbd style="padding:1px 5px;border-radius:4px;border:1px solid rgba(250,204,21,0.4);color:#fef08a;font-family:var(--font-mono)">Cmd+V</kbd> 粘贴，或拖入图片（支持全屏 / 裁切 / 任意分辨率）。',
                  'In Dota 2, hover over the <strong>"Collect every souvenir"</strong> achievement tooltip, take a screenshot, then press <kbd style="padding:1px 5px;border-radius:4px;border:1px solid rgba(250,204,21,0.4);color:#fef08a;font-family:var(--font-mono)">Ctrl+V</kbd> / <kbd style="padding:1px 5px;border-radius:4px;border:1px solid rgba(250,204,21,0.4);color:#fef08a;font-family:var(--font-mono)">Cmd+V</kbd> anywhere on this page or drop the image here (fullscreen or cropped, any resolution).'
                )}
              </div>
            </div>
            <div class="flex-row" style="gap:8px;flex-wrap:wrap">
              <label class="btn-gold btn-sm" style="cursor:pointer;display:inline-flex;align-items:center;gap:6px">
                <span>${toolsState.souvScanning ? L('⏳ 识别中…', '⏳ Scanning…') : L('📂 选择截图文件', '📂 Upload Screenshot')}</span>
                <input type="file" id="tl-souv-file" accept="image/*" multiple style="display:none">
              </label>
              <select id="tl-souv-scan-mode" class="dc-input" style="height:34px;font-size:12px;padding:0 10px" title="${DC.esc(L('导入模式', 'Import mode'))}">
                <option value="auto"${toolsState.souvScanMode === 'auto' ? ' selected' : ''}>${L('智能模式（全图覆盖 / 局部合并）', 'Auto (Full Replace / Partial Merge)')}</option>
                <option value="replace"${toolsState.souvScanMode === 'replace' ? ' selected' : ''}>${L('覆盖当前进度', 'Replace Progress')}</option>
                <option value="merge"${toolsState.souvScanMode === 'merge' ? ' selected' : ''}>${L('合并到已有进度', 'Merge into Existing')}</option>
              </select>
            </div>
          </div>

          ${toolsState.souvScanError ? `
            <div style="margin-top:10px;padding:9px 12px;border-radius:9px;background:rgba(225,29,72,0.16);border:1px solid rgba(251,113,133,0.45);color:#fecdd3;font-size:12px">
              ⚠️ ${DC.esc(toolsState.souvScanError)}
            </div>
          ` : ''}

          ${scanRes && scanRes.ok ? `
            <div class="tl-scan-preview-wrap">
              <div class="flex-between" style="flex-wrap:wrap;gap:8px">
                <div class="flex-row" style="gap:8px;flex-wrap:wrap;font-size:12px">
                  <span class="tag-pill" style="border-color:rgba(52,211,153,0.45);color:#6ee7b7">✅ ${L(`已识别 ${scanRes.totalDetected} 件`, `Detected ${scanRes.totalDetected}`)} (${scanRes.elapsedMs}ms)</span>
                  <span style="color:#6ee7b7">● ${L('绿圈 = 已收集', 'Green = Owned')} (${scanRes.cells.filter((c) => toolsState.souvCollected.has(c.id)).length})</span>
                  <span style="color:#fda4af">● ${L('红圈 = 未收集', 'Red = Missing')} (${scanRes.cells.filter((c) => !toolsState.souvCollected.has(c.id)).length})</span>
                  <span class="text-muted">${L('（点图中任意圆圈可手动纠偏）', '(Click any circle to toggle)')}</span>
                </div>
                <button type="button" class="btn-ghost btn-xs" id="tl-souv-clear-scan">${L('收起预览', 'Hide Preview')}</button>
              </div>
              <div class="tl-scan-canvas-frame">
                <canvas id="tl-souv-scan-canvas"></canvas>
              </div>
              <div id="tl-souv-scan-hover" class="text-dim" style="font-size:12px;min-height:18px">${DC.esc(toolsState.souvScanPreviewHover || L('把鼠标移到预览图图标上查看识别名称，点击可快速切换已收/未收。', 'Hover over any detected icon to inspect its name; click to toggle Owned / Missing.'))}</div>
            </div>
          ` : ''}
        </div>

        <!-- 2. Smart Hero Recommender ("Who Should I Play Next?") -->
        ${heroRecs.length ? `
          <div class="tl-hero-rec-box">
            <div class="flex-between" style="flex-wrap:wrap;gap:8px">
              <div>
                <strong style="font-size:13.5px;color:#fef08a">${L('🎯 下一把该玩谁？（按未收集专属 + 通用纪念品效率排序）', '🎯 Best Heroes to Play Next (Ranked by Missing Exclusives + Pool)')}</strong>
                <div class="text-muted" style="font-size:11.5px;margin-top:2px">${L(
                  '专属纪念品只有玩对应英雄才会掉落；点任意英雄头像，下方立刻只显示玩这个英雄能刷出的未收集纪念品！',
                  'Exclusive souvenirs only drop on their specific hero. Click any hero below to filter only the missing souvenirs you can unlock with them!'
                )}</div>
              </div>
              <div class="flex-row" style="gap:6px;flex-wrap:wrap">
                ${activeHero ? `<button type="button" class="btn-ghost btn-xs" id="tl-souv-clear-hero">${L('✕ 取消英雄筛选', '✕ Clear Hero Filter')}</button>` : ''}
                ${heroRecs.length > 8 ? `<button type="button" class="btn-ghost btn-xs" id="tl-souv-toggle-all-heroes">${toolsState.souvShowAllHeroes ? L('收起只看前 8', 'Show Top 8') : L(`展开全部 ${heroRecs.length} 名英雄`, `Show All ${heroRecs.length} Heroes`)}</button>` : ''}
              </div>
            </div>
            <div class="tl-hero-rec-grid">
              ${visibleRecs.map((h) => {
                const hName = getHeroDisplayName(h.slug);
                const isAct = activeHero === h.slug;
                return `
                  <button type="button" class="tl-hero-rec-card${isAct ? ' is-active' : ''}" data-tl-souv-hero="${DC.esc(h.slug)}">
                    <img src="${DC.esc(getHeroPortrait(h.slug))}" alt="${DC.esc(hName)}" loading="lazy">
                    <div style="flex:1;min-width:0">
                      <div style="font-size:12.5px;font-weight:800;color:#fff8e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(hName)}</div>
                      <div style="font-size:11px;margin-top:2px;display:flex;gap:5px;flex-wrap:wrap">
                        ${h.exclMissing > 0 ? `<span style="color:#fda4af;font-weight:800">${L(`缺${h.exclMissing}专属`, `${h.exclMissing} excl`)}</span>` : `<span style="color:#6ee7b7">${L('专属已齐', 'Excl ✓')}</span>`}
                        ${h.univMissing > 0 ? `<span style="color:#93c5fd">+${h.univMissing}${L('通用', ' pool')}</span>` : ''}
                      </div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : `
          <div class="tl-hero-rec-box" style="border-color:rgba(52,211,153,0.45);background:rgba(16,185,129,0.10)">
            <strong style="font-size:14px;color:#6ee7b7">🏆 ${L('恭喜！全部 184 件纪念品已 100% 收集完成！', 'Congratulations! All 184 Souvenirs 100% Collected!')}</strong>
          </div>
        `}

        <!-- 3. 3-Slot In-Run Target Scratchpad -->
        <div class="flex-between" style="margin-bottom:8px;flex-wrap:wrap;gap:6px">
          <strong style="font-size:13px;color:#6ee7b7">${L('🎯 本局心愿单（最多钉选 3 个准备凑的纪念品）', '🎯 Current Run Wishlist (Pin up to 3 Target Souvenirs)')}</strong>
          ${targets.length ? `<button type="button" class="btn-ghost btn-xs" id="tl-clear-run-targets">${L('清空本局槽位', 'Clear Slots')}</button>` : ''}
        </div>
        <div class="tl-run-slots">
          ${[0, 1, 2].map((slotIdx) => {
            const rid = targets[slotIdx];
            const ent = rid ? DC.entryById[rid] : null;
            if (!ent) {
              return `<div class="tl-run-slot"><span class="text-muted" style="font-size:12px">${L(`槽位 #${slotIdx + 1} · 在下方点「🎯 钉选」加入本局目标`, `Slot #${slotIdx + 1} · Click "🎯 Pin" below to add target`)}</span></div>`;
            }
            const name = DC.cleanName(zh ? (ent.title || ent.en) : (ent.en || ent.title));
            return `
              <div class="tl-run-slot is-filled" ${DC.tipAttrs('entry', ent.id)}>
                <img src="${DC.esc(ent.icon || '')}" alt="${DC.esc(name)}">
                <div style="flex:1;min-width:0">
                  <div style="font-size:10.5px;color:#6ee7b7;font-weight:800">${L(`本局目标 #${slotIdx + 1}`, `Run Target #${slotIdx + 1}`)}</div>
                  <div style="font-size:13px;font-weight:800;color:#fff8e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(name)}</div>
                </div>
                <button type="button" class="tl-mini-btn" data-tl-toggle-target="${DC.esc(ent.id)}" title="${DC.esc(L('移出槽位', 'Remove'))}">✕</button>
              </div>
            `;
          }).join('')}
        </div>

        <!-- 4. Filters & Quick Actions -->
        <div class="flex-between" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <div class="flex-row" style="gap:6px;flex-wrap:wrap">
            <button type="button" class="pill-tab${toolsState.souvFilter === 'all' ? ' is-active' : ''}" data-tl-sfilter="all">${L(`全部 (${total})`, `All (${total})`)}</button>
            <button type="button" class="pill-tab${toolsState.souvFilter === 'missing' ? ' is-active' : ''}" data-tl-sfilter="missing">${L(`⬜ 未收集 (${missingTotal})`, `⬜ Missing (${missingTotal})`)}</button>
            <button type="button" class="pill-tab${toolsState.souvFilter === 'collected' ? ' is-active' : ''}" data-tl-sfilter="collected">${L(`✅ 已收集 (${colCount})`, `✅ Owned (${colCount})`)}</button>
            <button type="button" class="pill-tab${toolsState.souvFilter === 'exclusive' ? ' is-active' : ''}" data-tl-sfilter="exclusive">${L(`⭐ 专属 (${exclTotal})`, `⭐ Exclusive (${exclTotal})`)}</button>
            <button type="button" class="pill-tab${toolsState.souvFilter === 'universal' ? ' is-active' : ''}" data-tl-sfilter="universal">${L(`🌐 通用 (${univTotal})`, `🌐 Pool (${univTotal})`)}</button>
            ${activeHero ? `<a href="#/hero/${encodeURIComponent(activeHero)}" class="pill-tab" style="border-color:rgba(250,204,21,0.55);color:#fef08a;text-decoration:none">📖 ${DC.esc(getHeroDisplayName(activeHero))} ${L('高难攻略 →', 'Guide →')}</a>` : ''}
          </div>
          <div class="flex-row" style="gap:6px;flex-wrap:wrap">
            <input type="search" id="tl-souv-search" class="dc-input" value="${DC.esc(toolsState.souvSearch)}" placeholder="${DC.esc(L('搜索纪念品或英雄名（如 隼影 / 凯 / 拍拍）…', 'Search souvenir or hero (e.g. Shadowhawk, Kez)…'))}" style="min-width:220px;height:34px;font-size:12.5px">
            ${colCount > 0 ? `<button type="button" class="btn-ghost btn-xs" id="tl-souv-reset-all" title="${DC.esc(L('清空全部已收集记录', 'Clear all collected'))}">${L('重置', 'Reset')}</button>` : ''}
          </div>
        </div>

        <div class="tl-souv-grid">
          ${list.length ? list.map((r) => {
            const isCol = toolsState.souvCollected.has(r.id);
            const isPinned = toolsState.souvRunTargets.includes(r.id);
            const title = DC.cleanName(zh ? (r.title || r.en) : (r.en || r.title));
            const isExcl = Boolean(r.hero);
            const originLabel = isExcl
              ? L(`⭐ 专属 · ${getHeroDisplayName(r.hero)}`, `⭐ Exclusive · ${getHeroDisplayName(r.hero)}`)
              : L(`🌐 通用池 · ${(r.heroes || []).length} 英雄可刷`, `🌐 Pool · ${(r.heroes || []).length} heroes`);
            return `
              <div class="tl-souv-card${isCol ? ' is-collected' : ''}" ${DC.tipAttrs('entry', r.id)}>
                <img src="${DC.esc(r.icon || '')}" alt="${DC.esc(title)}" decoding="async">
                <div style="flex:1;min-width:0">
                  <div style="font-size:12.5px;font-weight:700;color:${isCol ? '#fef08a' : '#e5dff5'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(title)}</div>
                  <div class="tl-souv-origin${isExcl ? ' is-excl' : ''}">${DC.esc(originLabel)}</div>
                  <div class="tl-souv-acts">
                    <button type="button" class="tl-mini-btn${isCol ? ' is-on' : ''}" data-tl-toggle-col="${DC.esc(r.id)}">${isCol ? L('✅ 已收', '✅ Owned') : L('⬜ 打卡', '⬜ Check')}</button>
                    <button type="button" class="tl-mini-btn${isPinned ? ' is-pin-on' : ''}" data-tl-toggle-target="${DC.esc(r.id)}">${isPinned ? L('🎯 已钉', '🎯 Pinned') : L('🎯 钉选', '🎯 Pin')}</button>
                  </div>
                </div>
              </div>
            `;
          }).join('') : `
            <div style="grid-column:1/-1;padding:24px;text-align:center;color:var(--text-muted);font-size:13px">
              ${L('当前筛选条件下没有纪念品。', 'No souvenirs match the current filter.')}
            </div>
          `}
        </div>
      </div>
    `;
  }

  function renderToolsDOM() {
    if (!toolsContainer) return;
    const allRelics = (DC.entriesByCategory && DC.entriesByCategory.relic) || [];
    const colCnt = allRelics.filter((r) => toolsState.souvCollected.has(r.id)).length;

    // Preserve video playback time across state re-renders (e.g. when dropping pins or toggling zoom!)
    const prevVid = toolsContainer.querySelector('#tl-shuffle-video');
    const savedTime = prevVid ? prevVid.currentTime : null;
    const wasPaused = prevVid ? prevVid.paused : false;

    toolsContainer.innerHTML = `
      <div class="tl-root" data-no-i18n>
        <div class="page-head">
          <div>
            <div class="section-kicker">CARNIVAL TOOLBOX · IN-GAME UTILITIES</div>
            <h1 class="display-title page-title">${L('🎪 游乐场实用小工具', '🎪 Carnival Toolbox')}</h1>
            <p class="text-dim" style="margin:4px 0 0;font-size:13px">${L(
              '专为迷乱奇境开黑打造的零安装网页神器：<strong>第 10 关 4×6 洗牌慢放开箱助手</strong> · <strong>31 英雄命运转盘 & 4 人摇阵容</strong> · <strong>184 件纪念品全收集打卡</strong>',
              'Zero-install browser utilities built for Midway of Madness squads: <strong>Stage 10 Mystery Shuffle 0.25× Slow-Mo Helper</strong> · <strong>31-Hero Roulette & 4P Squad Roller</strong> · <strong>184 Souvenir Checklist</strong>'
            )}</p>
          </div>
        </div>

        <div class="tl-tabs-bar" role="tablist">
          <button type="button" class="tl-tab-btn${toolsState.subtab === 'shuffle' ? ' is-active' : ''}" data-tl-tab="shuffle">
            <span>${L('🎁 洗牌开箱助手', '🎁 Mystery Shuffle Helper')}</span>
            <span class="tl-tab-badge">${L('自动追踪', 'Auto-Track')}</span>
          </button>
          <button type="button" class="tl-tab-btn${toolsState.subtab === 'wheel' ? ' is-active' : ''}" data-tl-tab="wheel">
            <span>${L('🎡 今天玩谁转盘', '🎡 Who to Play? Wheel')}</span>
            <span class="tl-tab-badge">${L('4人摇阵容', '4P Roll')}</span>
          </button>
          <button type="button" class="tl-tab-btn${toolsState.subtab === 'souvenirs' ? ' is-active' : ''}" data-tl-tab="souvenirs">
            <span>${L('📸 纪念品截图记录器', '📸 Souvenir Scanner')}</span>
            <span class="tl-tab-badge tabular">${colCnt}/${allRelics.length}</span>
          </button>
        </div>

        ${toolsState.subtab === 'shuffle' ? renderShuffleTab()
          : toolsState.subtab === 'wheel' ? renderWheelTab()
          : renderSouvenirsTab()}
      </div>
    `;

    bindToolsEvents();
    if (toolsState.subtab === 'wheel') {
      drawWheelCanvas();
    }
    if (toolsState.subtab === 'souvenirs') {
      drawSouvenirScanCanvas();
    }
    if (toolsState.subtab === 'shuffle' && toolsState.videoUrl && !toolsState.isRecording) {
      bindVideoScrubber(savedTime, wasPaused);
    }
  }

  function bindVideoScrubber(savedTime, wasPaused) {
    const vid = toolsContainer.querySelector('#tl-shuffle-video');
    const scrub = toolsContainer.querySelector('#tl-vid-scrub');
    const tLbl = toolsContainer.querySelector('#tl-vid-time');
    if (!vid) return;

    const updateTimeUI = () => {
      const dur = getEffectiveDuration(vid);
      if (scrub && dur > 0) {
        scrub.value = String(Math.min(1000, Math.round((vid.currentTime / dur) * 1000)));
      }
      if (tLbl) {
        tLbl.textContent = dur > 0 ? `${vid.currentTime.toFixed(2)}s / ${dur.toFixed(1)}s` : `${vid.currentTime.toFixed(2)}s`;
      }
    };

    vid.playbackRate = toolsState.playbackRate;

    const targetRestore = (savedTime != null && Number.isFinite(savedTime) && savedTime > 0.05)
      ? savedTime
      : (toolsState.autoSolve && toolsState.autoSolve.ok && Number.isFinite(toolsState.autoSolve.staticSec)
        ? toolsState.autoSolve.staticSec
        : (savedTime != null && Number.isFinite(savedTime) ? savedTime : null));
    const shouldPause = wasPaused || (toolsState.autoSolve && toolsState.autoSolve.ok);

    // Chrome MediaRecorder WebM duration === Infinity workaround + guaranteed frame paint on paused restore
    vid.onloadedmetadata = () => {
      vid.playbackRate = toolsState.playbackRate;
      if (!Number.isFinite(vid.duration)) {
        const resolveFix = () => {
          vid.removeEventListener('timeupdate', resolveFix);
          if (Number.isFinite(vid.duration) && vid.duration > 0) {
            toolsState.recDurationSec = vid.duration;
          }
          vid.currentTime = targetRestore != null ? targetRestore : 0;
          updateTimeUI();
          if (!shouldPause) vid.play().catch(() => {});
        };
        vid.addEventListener('timeupdate', resolveFix);
        try { vid.currentTime = 1e101; } catch {}
      } else {
        if (vid.duration > 0) toolsState.recDurationSec = vid.duration;
        if (targetRestore != null && Number.isFinite(targetRestore)) {
          vid.currentTime = Math.min(Math.max(0, vid.duration - 0.05), Math.max(0, targetRestore));
        }
        updateTimeUI();
        if (!shouldPause) vid.play().catch(() => {});
      }
    };
    vid.onloadeddata = () => {
      if (targetRestore != null && Number.isFinite(targetRestore) && Math.abs(vid.currentTime - targetRestore) > 0.12) {
        const dur = getEffectiveDuration(vid);
        vid.currentTime = dur > 0 ? Math.min(Math.max(0, dur - 0.05), Math.max(0, targetRestore)) : targetRestore;
      }
      updateTimeUI();
    };

    vid.ontimeupdate = updateTimeUI;
    vid.onseeked = updateTimeUI;
    if (vid.readyState >= 1) {
      if (targetRestore != null && Number.isFinite(targetRestore)) {
        vid.currentTime = targetRestore;
      }
      updateTimeUI();
    }

    if (scrub) {
      scrub.oninput = () => {
        const dur = getEffectiveDuration(vid);
        if (dur > 0) {
          vid.pause();
          vid.currentTime = (Number(scrub.value) / 1000) * dur;
          updateTimeUI();
        }
      };
    }
  }

  function ensureKeyboardHotkeys() {
    if (keydownBound) return;
    keydownBound = true;
    window.addEventListener('keydown', (e) => {
      if (!toolsContainer || !window.DC || DC.state.route !== 'tools' || toolsState.subtab !== 'shuffle' || toolsState.shuffleMode !== 'video') return;
      if (!toolsState.videoUrl || toolsState.isRecording) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const vid = toolsContainer.querySelector('#tl-shuffle-video');
      if (!vid) return;

      const dur = getEffectiveDuration(vid);
      if (e.code === 'Space') {
        e.preventDefault();
        if (vid.paused) {
          vid.playbackRate = toolsState.playbackRate;
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        vid.pause();
        vid.currentTime = Math.max(0, vid.currentTime - 0.04);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        vid.pause();
        vid.currentTime = dur > 0 ? Math.min(dur, vid.currentTime + 0.04) : vid.currentTime + 0.04;
      } else if (e.key === 'a' || e.key === 'A') {
        vid.pause();
        vid.currentTime = Math.max(0, vid.currentTime - 0.5);
      } else if (e.key === 'd' || e.key === 'D') {
        vid.pause();
        vid.currentTime = dur > 0 ? Math.min(dur, vid.currentTime + 0.5) : vid.currentTime + 0.5;
      } else if (e.key === '1' || e.key === '2' || e.key === '3') {
        const map = { '1': 0.25, '2': 0.5, '3': 1 };
        toolsState.playbackRate = map[e.key];
        vid.playbackRate = toolsState.playbackRate;
        renderToolsDOM();
      }
    });
  }

  function updatePinsDOM() {
    if (!toolsContainer) return;
    const pinLayer = toolsContainer.querySelector('#tl-pin-layer');
    if (pinLayer) {
      pinLayer.innerHTML = buildSolvedOverlayHtml() + toolsState.pins.map((pin, idx) => {
        const pt = PIN_TYPES.find((p) => p.id === pin.typeId) || PIN_TYPES[0];
        return `<span class="tl-pin-dot" data-tl-delpin="${idx}" style="left:${pin.xPct.toFixed(2)}%;top:${pin.yPct.toFixed(2)}%;border-color:${pt.color};background:${pt.bg}" title="${DC.esc(L('点击移除标记', 'Click to remove pin'))}">${pt.icon} ${DC.esc(isZh() ? pt.shortZh : pt.shortEn)}</span>`;
      }).join('');
    }
    const clearBtn = toolsContainer.querySelector('#tl-clear-pins');
    if (clearBtn) {
      clearBtn.style.display = toolsState.pins.length ? '' : 'none';
      clearBtn.textContent = L(`🗑️ 清空图钉 (${toolsState.pins.length})`, `🗑️ Clear Pins (${toolsState.pins.length})`);
    }
  }

  function bindToolsEvents() {
    if (!toolsContainer) return;

    const handleVideoFile = (e) => {
      const file = e.target && e.target.files && e.target.files[0];
      if (!file) return;
      stopCaptureStream();
      if (toolsState.videoUrl) URL.revokeObjectURL(toolsState.videoUrl);
      toolsState.videoUrl = URL.createObjectURL(file);
      toolsState.recDurationSec = 0;
      toolsState.savedLiveFrames = [];
      toolsState.savedLiveTimes = [];
      toolsState.revealSnapUrl = '';
      toolsState.pins = [];
      toolsState.autoSolve = null;
      toolsState.autoSolving = false;
      DC.toast(L(`📂 已载入视频「${file.name}」，点「🤖 自动追踪 24 箱」即可自动解算全部 7 轮洗牌！`, `📂 Loaded "${file.name}" — click "Auto-Track 24 Boxes" to solve all 7 shuffles!`), 'info', 3000);
      renderToolsDOM();
    };
    toolsContainer.querySelectorAll('.tl-file-video-input').forEach((inp) => {
      inp.onchange = handleVideoFile;
    });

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

      const shufMode = target.closest('[data-tl-shufmode]');
      if (shufMode) {
        toolsState.shuffleMode = shufMode.getAttribute('data-tl-shufmode') || 'video';
        renderToolsDOM();
        return;
      }

      if (target.closest('#tl-start-rec')) {
        startShuffleCapture();
        return;
      }
      if (target.closest('#tl-stop-rec')) {
        finishShuffleRecording();
        return;
      }
      if (target.closest('#tl-auto-solve')) {
        runAutoSolveOnVideo();
        return;
      }
      const ovFilter = target.closest('[data-tl-ovfilter]');
      if (ovFilter) {
        toolsState.autoOverlayFilter = ovFilter.getAttribute('data-tl-ovfilter') || 'top';
        toolsContainer.querySelectorAll('[data-tl-ovfilter]').forEach((b) => {
          b.classList.toggle('is-on', b.getAttribute('data-tl-ovfilter') === toolsState.autoOverlayFilter);
        });
        updatePinsDOM();
        return;
      }
      const jumpSec = target.closest('[data-tl-jump-sec]');
      if (jumpSec) {
        const vid = toolsContainer.querySelector('#tl-shuffle-video');
        const ts = Number(jumpSec.getAttribute('data-tl-jump-sec') || 0);
        if (vid && Number.isFinite(ts)) {
          vid.currentTime = Math.max(0, ts);
          vid.playbackRate = 0.25;
          toolsState.playbackRate = 0.25;
          vid.play().catch(() => {});
        }
        return;
      }
      const cycCell = target.closest('[data-tl-cycle-orig]');
      if (cycCell && toolsState.autoSolve && toolsState.autoSolve.ok) {
        const origIdx = Number(cycCell.getAttribute('data-tl-cycle-orig'));
        if (origIdx >= 0 && origIdx < 24) {
          const order = ['coin150', 'gold500', 'life', 'tome'];
          const cur = toolsState.autoSolve.startRewards[origIdx] || 'coin150';
          const next = order[(order.indexOf(cur) + 1) % order.length];
          toolsState.autoSolve.startRewards[origIdx] = next;
          syncSolvedToChests();
          // Update cell visual + callout + overlay pins in-place with ZERO video flicker!
          cycCell.classList.remove('is-gold', 'is-life', 'is-tome');
          if (next === 'gold500') cycCell.classList.add('is-gold');
          else if (next === 'life') cycCell.classList.add('is-life');
          else if (next === 'tome') cycCell.classList.add('is-tome');
          const icoSpan = cycCell.querySelector('span');
          if (icoSpan) icoSpan.textContent = next === 'life' ? '❤️' : next === 'gold500' ? '💰' : next === 'tome' ? '📘' : '🪙';
          const coEl = toolsContainer.querySelector('#tl-auto-callout');
          if (coEl) coEl.textContent = generateChestCallout();
          updatePinsDOM();
        }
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
        if (vid) {
          vid.pause();
          const dur = getEffectiveDuration(vid);
          const delta = Number(seekBtn.getAttribute('data-tl-seek') || 0);
          const nextT = Math.max(0, vid.currentTime + delta);
          vid.currentTime = dur > 0 ? Math.min(dur, nextT) : nextT;
        }
        return;
      }
      const speedBtn = target.closest('[data-tl-speed]');
      if (speedBtn) {
        toolsState.playbackRate = Number(speedBtn.getAttribute('data-tl-speed') || 0.25);
        const vid = toolsContainer.querySelector('#tl-shuffle-video');
        if (vid) vid.playbackRate = toolsState.playbackRate;
        toolsContainer.querySelectorAll('[data-tl-speed]').forEach((b) => {
          b.classList.toggle('is-active', Number(b.getAttribute('data-tl-speed')) === toolsState.playbackRate);
        });
        return;
      }
      if (target.closest('#tl-toggle-zoom')) {
        toolsState.videoZoomGrid = !toolsState.videoZoomGrid;
        const stage = toolsContainer.querySelector('#tl-video-stage');
        if (stage) stage.classList.toggle('is-zoomed', toolsState.videoZoomGrid);
        const vp = toolsContainer.querySelector('#tl-video-viewport');
        if (vp) vp.setAttribute('style', getZoomViewportStyle());
        const zBtn = toolsContainer.querySelector('#tl-toggle-zoom');
        if (zBtn) zBtn.classList.toggle('is-active', toolsState.videoZoomGrid);
        return;
      }
      if (target.closest('#tl-snap-reveal')) {
        captureRevealSnapshot();
        return;
      }
      if (target.closest('#tl-clear-snap')) {
        toolsState.revealSnapUrl = '';
        renderToolsDOM();
        return;
      }
      const pinBrush = target.closest('[data-tl-pinbrush]');
      if (pinBrush) {
        toolsState.activePinType = pinBrush.getAttribute('data-tl-pinbrush') || 'gold500';
        toolsContainer.querySelectorAll('[data-tl-pinbrush]').forEach((b) => {
          b.classList.toggle('is-active', b.getAttribute('data-tl-pinbrush') === toolsState.activePinType);
        });
        const lbl = toolsContainer.querySelector('#tl-active-pin-label');
        const ap = PIN_TYPES.find((p) => p.id === toolsState.activePinType) || PIN_TYPES[0];
        if (lbl && ap) {
          lbl.style.color = ap.color;
          lbl.textContent = `${ap.icon} ${isZh() ? ap.zh : ap.en}`;
        }
        return;
      }
      if (target.closest('#tl-clear-pins')) {
        toolsState.pins = [];
        updatePinsDOM();
        return;
      }
      const delPin = target.closest('[data-tl-delpin]');
      if (delPin) {
        const idx = Number(delPin.getAttribute('data-tl-delpin'));
        if (idx >= 0 && idx < toolsState.pins.length) {
          toolsState.pins.splice(idx, 1);
          updatePinsDOM();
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
          updatePinsDOM();
        }
        return;
      }

      // 4x6 interactive board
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
        toolsState.chests = make24Boxes();
        toolsState.swapFirstIdx = -1;
        toolsState.swapHistory = [];
        renderToolsDOM();
        return;
      }
      if (target.closest('#tl-copy-callout')) {
        const txt = generateChestCallout();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() =>
            DC.toast(L('📋 4 人分工报点已复制，快发队聊！', '📋 4-Player callout copied to clipboard!'), 'info', 2200)
          );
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
        const names = toolsState.squadResult.picked.map((h, i) => `P${i + 1}: ${getHeroDisplayName(h)}`).join(' · ');
        const verdict = isZh() ? toolsState.squadResult.verdictZh : toolsState.squadResult.verdictEn;
        const txt = isZh()
          ? `🎡 迷乱奇境命运随机车队：${names}\n${verdict}\n👉 dota2midway.site/#/tools/wheel`
          : `🎡 Midway of Madness Random 4-Stack: ${names}\n${verdict}\n👉 dota2midway.site/#/tools/wheel`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() =>
            DC.toast(L('📋 随机车队文案已复制！', '📋 Random squad copied to clipboard!'), 'info', 2200)
          );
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

      // Souvenir checklist, screenshot scanner & hero recommender controls
      const sHero = target.closest('[data-tl-souv-hero]');
      if (sHero) {
        const slug = sHero.getAttribute('data-tl-souv-hero') || '';
        toolsState.souvHeroFilter = toolsState.souvHeroFilter === slug ? '' : slug;
        if (toolsState.souvHeroFilter) toolsState.souvFilter = 'missing';
        renderToolsDOM();
        return;
      }
      if (target.closest('#tl-souv-clear-hero')) {
        toolsState.souvHeroFilter = '';
        renderToolsDOM();
        return;
      }
      if (target.closest('#tl-souv-toggle-all-heroes')) {
        toolsState.souvShowAllHeroes = !toolsState.souvShowAllHeroes;
        renderToolsDOM();
        return;
      }
      if (target.closest('#tl-souv-clear-scan')) {
        toolsState.souvScanResult = null;
        toolsState.souvScanError = '';
        renderToolsDOM();
        return;
      }
      if (target.closest('#tl-souv-reset-all')) {
        toolsState.souvCollected.clear();
        toolsState.souvScanResult = null;
        saveJsonLS(STORAGE_SOUV_COL, []);
        renderToolsDOM();
        DC.toast(L('已清空纪念品收集进度', 'Cleared souvenir checklist'), 'info', 2000);
        return;
      }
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
        const recs = computeMissingHeroRecs(allRelics).slice(0, 3);
        const recLine = recs.length
          ? (isZh()
            ? `\n🎯 推荐优先刷：${recs.map((h) => `${getHeroDisplayName(h.slug)}(缺${h.exclMissing}专+${h.univMissing}通)`).join('、')}`
            : `\n🎯 Best heroes next: ${recs.map((h) => `${getHeroDisplayName(h.slug)} (${h.exclMissing} excl + ${h.univMissing} pool)`).join(', ')}`)
          : '';
        const txt = isZh()
          ? `🏺 我的迷乱奇境纪念品图鉴进度：已收集 ${cnt} / ${allRelics.length} (${pct}%)！${recLine}\n📸 截图一键查缺漏 👉 dota2midway.site/#/tools/souvenirs`
          : `🏺 My Midway of Madness Souvenir Codex: ${cnt} / ${allRelics.length} (${pct}%) collected!${recLine}\n📸 Auto-scan your screenshot 👉 dota2midway.site/#/tools/souvenirs`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() =>
            DC.toast(L('📋 纪念品收集进度与推荐英雄已复制！', '📋 Progress & recommended heroes copied!'), 'info', 2200)
          );
        }
        return;
      }
    };

    // Bind screenshot file input, drag-drop, scan-mode select, and interactive preview canvas
    const souvFile = toolsContainer.querySelector('#tl-souv-file');
    if (souvFile) {
      souvFile.onchange = (e) => {
        const files = e.target && e.target.files;
        if (files && files.length) handleSouvenirScreenshotFiles(files);
        e.target.value = '';
      };
    }
    const scanModeEl = toolsContainer.querySelector('#tl-souv-scan-mode');
    if (scanModeEl) {
      scanModeEl.onchange = () => {
        toolsState.souvScanMode = scanModeEl.value || 'auto';
      };
    }
    const dropzone = toolsContainer.querySelector('#tl-souv-dropzone');
    if (dropzone) {
      dropzone.ondragover = (e) => {
        e.preventDefault();
        dropzone.classList.add('is-dragover');
      };
      dropzone.ondragleave = () => dropzone.classList.remove('is-dragover');
      dropzone.ondrop = (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-dragover');
        const files = e.dataTransfer && e.dataTransfer.files;
        if (files && files.length) handleSouvenirScreenshotFiles(files);
      };
    }
    const scanCanvas = toolsContainer.querySelector('#tl-souv-scan-canvas');
    if (scanCanvas && toolsState.souvScanResult && toolsState.souvScanResult.ok) {
      const findNearestCell = (ev) => {
        const res = toolsState.souvScanResult;
        const rect = scanCanvas.getBoundingClientRect();
        const fx = ((ev.clientX - rect.left) / rect.width) * res.crop.w + res.crop.x;
        const fy = ((ev.clientY - rect.top) / rect.height) * res.crop.h + res.crop.y;
        let best = null;
        let bestD2 = (res.grid.step * 0.55) ** 2;
        for (const c of res.cells) {
          const d2 = (c.cx - fx) ** 2 + (c.cy - fy) ** 2;
          if (d2 < bestD2) { bestD2 = d2; best = c; }
        }
        return best;
      };
      scanCanvas.onmousemove = (ev) => {
        const c = findNearestCell(ev);
        const hoverEl = toolsContainer.querySelector('#tl-souv-scan-hover');
        if (!hoverEl) return;
        if (!c) {
          hoverEl.textContent = L('把鼠标移到预览图图标上查看识别名称，点击可快速切换已收/未收。', 'Hover over any icon to inspect; click to toggle Owned / Missing.');
          return;
        }
        const ent = DC.entryById && DC.entryById[c.id];
        const name = ent ? DC.cleanName(isZh() ? (ent.title || ent.en) : (ent.en || ent.title)) : c.id;
        const owned = toolsState.souvCollected.has(c.id);
        const origin = ent && ent.hero ? ` · ${L('专属', 'Exclusive')}: ${getHeroDisplayName(ent.hero)}` : ` · ${L('通用池', 'Pool')}`;
        hoverEl.textContent = `${owned ? '✅' : '⬜'} ${name}${origin} (${Math.round(c.confidence * 100)}%) — ${L('点击切换状态', 'Click to toggle')}`;
      };
      scanCanvas.onclick = (ev) => {
        const c = findNearestCell(ev);
        if (!c) return;
        if (toolsState.souvCollected.has(c.id)) toolsState.souvCollected.delete(c.id);
        else toolsState.souvCollected.add(c.id);
        saveJsonLS(STORAGE_SOUV_COL, Array.from(toolsState.souvCollected));
        renderToolsDOM();
      };
    }
  }

  let souvPasteBound = false;
  function ensureSouvenirPasteListener() {
    if (souvPasteBound) return;
    souvPasteBound = true;
    document.addEventListener('paste', (e) => {
      if (!toolsContainer || !document.body.contains(toolsContainer)) return;
      if (toolsState.subtab !== 'souvenirs') return;
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      const imgFiles = [];
      for (const it of items) {
        if (it.kind === 'file' && /^image\//i.test(it.type || '')) {
          const f = it.getAsFile();
          if (f) imgFiles.push(f);
        }
      }
      if (imgFiles.length) {
        e.preventDefault();
        handleSouvenirScreenshotFiles(imgFiles);
      }
    });
  }

  function renderToolsView(container, params) {
    injectToolsStyles();
    ensureKeyboardHotkeys();
    ensureSouvenirPasteListener();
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
