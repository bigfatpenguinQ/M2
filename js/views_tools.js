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
  const STORAGE_ANT_COL = 'dc_tools_antiques_collected_v1';
  const STORAGE_HERO_PK = 'dc_tools_heroes_pk_v1';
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

  function isRu() {
    const lang = String((window.DC && window.DC.state && window.DC.state.lang) || 'zh').toLowerCase();
    return lang.startsWith('ru');
  }

  function L(zh, en) {
    if (isZh()) return zh;
    if (isRu() && window.MidwayToolsRu) return window.MidwayToolsRu.tr(en, zh);
    return en;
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

    // Tab 3: 3-in-1 Achievement Tracker (Souvenirs 184 / Antiques 22 / Heroes Puppet King 31)
    achSubMode: 'souvenirs', // 'souvenirs' | 'antiques' | 'heroes'
    souvCollected: new Set(loadJsonLS(STORAGE_SOUV_COL, [])),
    souvRunTargets: loadJsonLS(STORAGE_SOUV_RUN, []),
    antCollected: new Set(loadJsonLS(STORAGE_ANT_COL, [])),
    heroPkCollected: new Set(loadJsonLS(STORAGE_HERO_PK, [])),
    souvFilter: 'all', // 'all' | 'collected' | 'missing' | 'exclusive' | 'universal'
    souvHeroFilter: '', // '' or hero slug
    antFilter: 'all', // 'all' | 'missing' | 'collected' | 'craftable'
    antHeroFilter: '',
    heroPkFilter: 'all', // 'all' | 'missing' | 'collected'
    souvSearch: '',
    souvShowAllHeroes: false,
    souvScanning: false,
    souvScanError: '',
    souvScanMode: 'auto', // 'auto' | 'replace' | 'merge'
    souvScanResult: null, // latest scan result from MidwaySouvenirScanner
    souvScanPreviewHover: '',

    // Tab 5: Rubick Exchange Calculator (#/tools/rubick)
    rubickHero: 'arc_warden',
    rubickItemId: '',
    rubickWithin10s: false,
    rubickGemGold: 0,
    rubickLuck: 36,
    rubickTierFilter: 'all',
    rubickItemSearch: '',
    rubickOwnedAntiques: new Set(),
    rubickSimHistory: [],
    // Tab 4: 5-in-1 Combat Math & Kill Calculator (#/tools/armor | block | cdr | ehp | kill)
    calcSubMode: 'armor', // 'armor' | 'block' | 'cdr' | 'ehp' | 'kill'
    armorBase: 20,
    armorMinus: 25,
    armorHover: null,
    // 4E: Melee Innate Damage Block Calculator (#/tools/block)
    blockDiff: 100,
    blockHeroLv: 15,
    blockHeroHp: 4000,
    blockStage: 'all', // 'all' | 'boss' | '1' | '2' | '3' | '4' | '6' | '7' | '8' | '9' | '11' | '12' | '13' | '14' | '16'
    blockForm: 'elite', // 'normal' | 'elite' | 'both'
    blockArmor: 20,
    blockMr: 25,        // % Magic resistance for unblockable magic creeps
    blockExtra: 0,      // Extra block from item/skill (uses max(innate, extra), does NOT stack!)
    blockDmgRed: 0,     // % extra damage reduction after armor (e.g. Rum 50%)
    blockExtraStrong: false, // Eldritch "Deadly" (致命 / EEnemyEliteType_ExtraStrong) +25% TOTALDAMAGEOUTGOING post-block (creeps/elites only, NOT bosses)
    blockSearch: '',
    // 4B: CDR & Attack Speed
    cdrBase: 13,
    cdrDur: 5,
    cdrGemPct: 20,
    cdrFlatSec: 0,
    cdrCog: true,      // Gear Skill T3: 5%
    cdrOctarine: true, // Octarine Core: 25%
    cdrQuick: false,   // Quickening Charm: 10%
    cdrPrism: false,   // Spell Prism: 15%
    asHeroSlug: 'kez',
    asTotal: 350,
    // 4C: Magic Resist & EHP
    ehpHp: 5000,
    ehpArmor: 25,
    ehpBaseMr: 25,
    ehpMrCog: true,     // 6%
    ehpMrPipe: false,   // 25% + 15% aura
    ehpMrShroud: false, // 25%
    ehpMrGlimmer: false,// 25%
    ehpMrMage: false,   // 20%
    ehpMrDelta: 0,      // -60% to +60% extra MR / shred
    ehpEvasion: 10,
    ehpDmgRed: 0,       // e.g. Rum 50%, Enrage 80%, Bulwark 70%
    // 4D: Diff-N Eldritch & Boss Kill Threshold
    killDiff: 98,
    killTarget: 'eld_2_1', // 'eld_1_2'..'eld_3_3' | 'boss_cogliacci' | 'boss_cogliacci_transformed' | 'boss_aghanim'
    killBurst: 50000,
    killDmgType: 'phys', // 'phys' | 'magic' | 'pure'
    killShred: 20,
  };

  function injectToolsStyles() {
    if (stylesInjected) return;
    stylesInjected = true;
    const style = document.createElement('style');
    style.id = 'dc-tools-styles';
    style.textContent = `
      .tl-tabs-wrap {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-bottom: 18px;
        padding: 10px 12px;
        border-radius: 14px;
        background: rgba(16, 10, 30, 0.82);
        border: 1px solid rgba(229, 193, 107, 0.24);
      }
      .tl-tabs-group {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .tl-tabs-group + .tl-tabs-group {
        padding-top: 8px;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
      }
      .tl-tabs-glabel {
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--text-muted);
        padding-left: 2px;
      }
      .tl-tabs-bar {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 6px;
      }
      @media (max-width: 1040px) {
        .tl-tabs-bar { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      }
      @media (max-width: 620px) {
        .tl-tabs-bar { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      .tl-tab-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 8px 10px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.07);
        background: rgba(10, 7, 20, 0.52);
        color: var(--text-dim);
        font-family: var(--font-sans);
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        transition: all 0.16s ease;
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
        font-size: 10px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(0, 0, 0, 0.22);
        flex-shrink: 0;
      }
      .tl-tab-btn:not(.is-active) .tl-tab-badge {
        background: rgba(229, 193, 107, 0.14);
        color: #f7dc94;
      }
      .tl-root {
        font-family: var(--font-sans);
      }
      .tl-root code {
        padding: 1px 6px;
        border-radius: 5px;
        background: rgba(250, 204, 21, 0.10);
        border: 1px solid rgba(250, 204, 21, 0.22);
        font-family: var(--font-mono);
        font-size: 0.88em;
        color: #fde68a;
      }
      .tl-ico-btn {
        width: 18px;
        height: 13px;
        border-radius: 3px;
        object-fit: cover;
        flex-shrink: 0;
        border: 1px solid rgba(255, 255, 255, 0.16);
      }
      .tl-mini-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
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
      .tl-ach-subtabs {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 14px;
      }
      @media (max-width: 720px) {
        .tl-ach-subtabs { grid-template-columns: 1fr; }
      }
      .tl-ach-subtab {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 13px;
        border-radius: 12px;
        background: rgba(18, 12, 34, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.10);
        color: var(--text-dim);
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        transition: all 0.16s ease;
        text-align: left;
      }
      .tl-ach-subtab:hover {
        border-color: rgba(250, 204, 21, 0.45);
        color: #fef08a;
      }
      .tl-ach-subtab.is-active {
        border-color: #facc15;
        background: linear-gradient(135deg, rgba(250, 204, 21, 0.20), rgba(26, 17, 44, 0.94));
        color: #fffbeb;
        box-shadow: 0 4px 16px rgba(250, 204, 21, 0.18);
      }
      .tl-ach-subtab .tl-ach-cnt {
        font-size: 11.5px;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(0, 0, 0, 0.35);
        color: #fde68a;
        white-space: nowrap;
      }
      .tl-ach-subtab .tl-ach-cnt.is-done {
        background: rgba(16, 185, 129, 0.25);
        color: #6ee7b7;
      }
      .tl-ant-recipe-row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 4px;
      }
      .tl-ant-comp {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 1px 5px 1px 2px;
        border-radius: 5px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.08);
        font-size: 10px;
        color: #cbd5e1;
      }
      .tl-ant-comp img {
        width: 16px !important;
        height: 12px !important;
        border-radius: 3px !important;
        border: none !important;
        filter: none !important;
        object-fit: cover;
      }
      .tl-hero-pk-card {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 11px;
        border-radius: 11px;
        background: rgba(18, 13, 32, 0.84);
        border: 1px solid rgba(255, 255, 255, 0.08);
        transition: all 0.15s ease;
      }
      .tl-hero-pk-card.is-collected {
        border-color: rgba(52, 211, 153, 0.55);
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(20, 15, 36, 0.92));
      }
      .tl-hero-pk-card img.tl-hpk-img {
        width: 58px;
        height: 34px;
        border-radius: 7px;
        object-fit: cover;
        flex-shrink: 0;
        border: 1.5px solid rgba(229, 193, 107, 0.35);
      }
      .tl-hero-pk-card:not(.is-collected) img.tl-hpk-img {
        filter: grayscale(0.65) brightness(0.76);
      }

      /* ===== ARMOR REDUCTION & COMBAT MATH CALCULATORS ===== */
      .tl-arm-controls,
      .tl-arm-ctrl-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
        margin-bottom: 14px;
      }
      .tl-arm-ctrl-box > .tl-arm-ctrl-grid {
        margin-bottom: 0;
      }
      @media (max-width: 820px) {
        .tl-arm-controls,
        .tl-arm-ctrl-grid { grid-template-columns: 1fr; }
      }
      .tl-arm-ctrl-box {
        padding: 14px 16px;
        border-radius: 13px;
        background: rgba(14, 10, 26, 0.86);
        border: 1px solid rgba(229, 193, 107, 0.24);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .tl-arm-ctrl {
        display: flex;
        flex-direction: column;
        gap: 7px;
        padding: 11px 13px;
        border-radius: 11px;
        background: rgba(9, 6, 18, 0.62);
        border: 1px solid rgba(255, 255, 255, 0.07);
      }
      .tl-arm-ctrl > label {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 12.5px;
        font-weight: 600;
        color: var(--text-dim);
      }
      .tl-arm-ctrl > label > strong {
        font-size: 13.5px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }
      .tl-arm-ctrl input[type="range"],
      .tl-arm-slider {
        width: 100%;
        accent-color: #facc15;
        cursor: pointer;
        margin: 1px 0;
      }
      .tl-arm-presets {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
      }
      .tl-arm-kpis {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin: 14px 0;
      }
      @media (max-width: 820px) {
        .tl-arm-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      .tl-arm-kpi {
        padding: 12px 14px;
        border-radius: 12px;
        background: rgba(12, 8, 22, 0.88);
        border: 1px solid rgba(255, 255, 255, 0.09);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .tl-arm-kpi-lbl,
      .tl-arm-kpi > .k {
        font-size: 11.5px;
        color: var(--text-muted);
        font-weight: 700;
        letter-spacing: 0.01em;
      }
      .tl-arm-kpi-val,
      .tl-arm-kpi > .v {
        font-size: 22px;
        font-weight: 900;
        line-height: 1.2;
        margin-top: 4px;
        font-variant-numeric: tabular-nums;
      }
      .tl-arm-kpi-sub,
      .tl-arm-kpi > .s {
        font-size: 11.5px;
        color: var(--text-dim);
        margin-top: 3px;
        line-height: 1.35;
      }
      .tl-arm-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
        background: rgba(10, 7, 20, 0.65);
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid rgba(229, 193, 107, 0.20);
      }
      .tl-arm-table thead th {
        text-align: left;
        padding: 10px 12px;
        font-size: 11.5px;
        font-weight: 700;
        color: var(--gold-bright);
        background: rgba(24, 16, 44, 0.88);
        border-bottom: 1px solid rgba(229, 193, 107, 0.22);
        white-space: nowrap;
      }
      .tl-arm-table tbody td {
        padding: 9px 12px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        vertical-align: middle;
        color: var(--text);
      }
      .tl-arm-table tbody tr:last-child td {
        border-bottom: none;
      }
      .tl-arm-table tbody tr:hover {
        background: rgba(229, 193, 107, 0.055);
      }
      .tl-arm-chart-wrap {
        position: relative;
        padding: 14px 12px 10px;
        border-radius: 14px;
        background: rgba(9, 6, 18, 0.92);
        border: 1px solid rgba(229, 193, 107, 0.28);
        margin-bottom: 14px;
        overflow-x: auto;
      }
      .tl-arm-tip {
        position: absolute;
        top: 12px;
        right: 14px;
        padding: 6px 11px;
        border-radius: 8px;
        background: rgba(20, 14, 36, 0.96);
        border: 1px solid rgba(250, 204, 21, 0.45);
        font-size: 12px;
        font-family: var(--font-mono);
        color: #fff8e1;
        pointer-events: none;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.55);
      }
      .tl-calc-subtabs {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 14px;
      }
      @media (max-width: 1020px) {
        .tl-calc-subtabs { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      }
      @media (max-width: 640px) {
        .tl-calc-subtabs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      .tl-ehp-cmp-row {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 14px;
      }
      @media (max-width: 760px) {
        .tl-ehp-cmp-row { grid-template-columns: 1fr; }
      }
      .tl-ehp-cmp-card {
        padding: 11px 13px;
        border-radius: 12px;
        background: rgba(16, 11, 30, 0.88);
        border: 1px solid rgba(255, 255, 255, 0.10);
      }
      .tl-ehp-cmp-card.is-best {
        border-color: rgba(52, 211, 153, 0.62);
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(16, 11, 30, 0.94));
      }
      .tl-kill-verdict {
        padding: 14px 16px;
        border-radius: 14px;
        margin-bottom: 14px;
        border: 1.5px solid rgba(250, 204, 21, 0.45);
        background: linear-gradient(135deg, rgba(250, 204, 21, 0.12), rgba(16, 11, 30, 0.92));
      }
      .tl-kill-verdict.is-oneshot {
        border-color: rgba(52, 211, 153, 0.68);
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.20), rgba(14, 11, 28, 0.94));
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

  function getHeroDisplayName(heroOrSlug) {
    if (!heroOrSlug) return '';
    const zh = isZh();
    if (typeof heroOrSlug === 'object') {
      const h = heroOrSlug;
      return DC.cleanName(zh ? (h.cn || h.name || h.en || h.slug || '') : (h.en || h.name || h.cn || h.slug || ''));
    }
    const slug = String(heroOrSlug);
    const h = (DC.heroBySlug && DC.heroBySlug[slug])
      || (DC.data && Array.isArray(DC.data.heroes) && DC.data.heroes.find((x) => x.slug === slug));
    if (h) return DC.cleanName(zh ? (h.cn || h.name || h.en || slug) : (h.en || h.name || h.cn || slug));
    return slug.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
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
        <span>${m.icon} ${DC.esc(L(m.zh, m.en))}</span>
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
    if (isRu()) {
      return [
        `🎁 Сундуки (Ряд-Кол) | ❤️Жизнь: ${lives.length ? lives.join(' ') : 'нет'} | 💰500g: ${g500.length ? g500.join(' ') : 'нет'}${tomes.length ? ` | 📘Книга: ${tomes.join(' ')}` : ''}`,
        `1P: ${buckets[0].join(' ') || 'своб.'} | 2P: ${buckets[1].join(' ') || 'своб.'} | 3P: ${buckets[2].join(' ') || 'своб.'} | 4P: ${buckets[3].join(' ') || 'своб.'}`,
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
                        return `<span class="tl-pin-dot" data-tl-delpin="${idx}" style="left:${pin.xPct.toFixed(2)}%;top:${pin.yPct.toFixed(2)}%;border-color:${pt.color};background:${pt.bg}" title="${DC.esc(L('点击移除标记', 'Click to remove pin'))}">${pt.icon} ${DC.esc(L(pt.shortZh, pt.shortEn))}</span>`;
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
                    <button type="button" class="tl-brush-btn${toolsState.activePinType === pt.id ? ' is-active' : ''}" data-tl-pinbrush="${pt.id}">${pt.icon} ${DC.esc(L(pt.zh, pt.en))}</button>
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
                ${L('当前画笔：', 'Active Pin: ')}<strong id="tl-active-pin-label" style="color:${activePin.color}">${activePin.icon} ${DC.esc(L(activePin.zh, activePin.en))}</strong>
              </div>
            </div>
          </div>
        ` : `
          <div class="tl-shuffle-grid">
            <div>
              <div class="tl-pin-palette" style="margin-top:0">
                <span class="text-gold" style="font-size:12px;font-weight:700;align-self:center">${L('1. 标记内容：', '1. Mark Contents:')}</span>
                ${CHEST_MARKS.map((m) => `
                  <button type="button" class="tl-brush-btn${!toolsState.swapMode && toolsState.boardBrush === m.id ? ' is-active' : ''}" data-tl-boardbrush="${m.id}">${m.icon} ${DC.esc(L(m.zh, m.en))}</button>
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
                      <div class="tl-chest-lbl">${DC.esc(L(meta.shortZh, meta.shortEn))}</div>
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
                  ${DC.esc(L(sq.verdictZh, sq.verdictEn))}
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
                  return `<button type="button" class="tl-mini-btn${ex ? '' : ' is-on'}" data-tl-toggle-excl="${DC.esc(h.slug)}" style="${ex ? 'opacity:0.42;text-decoration:line-through' : ''}"><img class="tl-ico-btn" src="${DC.esc(getHeroPortrait(h.slug))}" alt="" loading="lazy"><span>${DC.esc(getHeroDisplayName(h))}</span></button>`;
                }).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function getHeroPortrait(slug) {
    const s = typeof slug === 'object' && slug ? slug.slug : String(slug || '');
    const h = (DC.heroBySlug && DC.heroBySlug[s])
      || (DC.data && Array.isArray(DC.data.heroes) && DC.data.heroes.find((x) => x.slug === s));
    if (h && h.icon) return h.icon;
    return `art/heroes/${s}.png`;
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

  function getAchCollectionSet(kind) {
    if (kind === 'antiques') return toolsState.antCollected;
    if (kind === 'heroes') return toolsState.heroPkCollected;
    return toolsState.souvCollected;
  }

  function saveAchCollection(kind) {
    if (kind === 'antiques') saveJsonLS(STORAGE_ANT_COL, Array.from(toolsState.antCollected));
    else if (kind === 'heroes') saveJsonLS(STORAGE_HERO_PK, Array.from(toolsState.heroPkCollected));
    else saveJsonLS(STORAGE_SOUV_COL, Array.from(toolsState.souvCollected));
  }

  function computeMissingAntiqueHeroRecs(allAntiques) {
    const byHero = {};
    for (const a of allAntiques) {
      if (toolsState.antCollected.has(a.id)) continue;
      const pool = Array.isArray(a.heroes) ? a.heroes : [];
      if (!pool.length) continue;
      for (const slug of pool) {
        if (!byHero[slug]) byHero[slug] = { slug, missingCnt: 0, cheapest: Infinity };
        byHero[slug].missingCnt++;
        const c = Number(a.cost || 0);
        if (c > 0 && c < byHero[slug].cheapest) byHero[slug].cheapest = c;
      }
    }
    return Object.values(byHero)
      .sort((a, b) => (b.missingCnt !== a.missingCnt ? b.missingCnt - a.missingCnt : a.cheapest - b.cheapest));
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

    const kind = res.kind || 'souvenirs';
    const colSet = getAchCollectionSet(kind);

    for (const cell of res.cells) {
      const dx = cell.cx - x;
      const dy = cell.cy - y;
      const sx = cell.stepX || cell.step;
      const sy = cell.stepY || cell.step;
      const owned = colSet.has(cell.id);
      ctx.save();
      ctx.lineWidth = Math.max(2, Math.min(sx, sy) * 0.06);
      ctx.strokeStyle = owned ? 'rgba(52, 211, 153, 0.96)' : 'rgba(251, 113, 133, 0.94)';

      let bx, by;
      if (kind === 'souvenirs') {
        const rad = sx * 0.44;
        ctx.beginPath();
        ctx.arc(dx, dy, rad, 0, Math.PI * 2);
        ctx.stroke();
        bx = dx + rad * 0.66;
        by = dy - rad * 0.66;
      } else {
        const bw = sx * 0.88;
        const bh = sy * 0.86;
        const rx0 = dx - bw / 2;
        const ry0 = dy - bh / 2;
        const cr = Math.min(6, bw * 0.14);
        ctx.beginPath();
        ctx.moveTo(rx0 + cr, ry0);
        ctx.arcTo(rx0 + bw, ry0, rx0 + bw, ry0 + bh, cr);
        ctx.arcTo(rx0 + bw, ry0 + bh, rx0, ry0 + bh, cr);
        ctx.arcTo(rx0, ry0 + bh, rx0, ry0, cr);
        ctx.arcTo(rx0, ry0, rx0 + bw, ry0, cr);
        ctx.closePath();
        ctx.stroke();
        bx = rx0 + bw - 2;
        by = ry0 + 2;
      }

      // Tiny corner status pill
      const br = Math.max(5.5, Math.min(sx, sy) * 0.17);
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
    const kind = res.kind || 'souvenirs';
    const colSet = getAchCollectionSet(kind);
    const fullThreshold = kind === 'souvenirs' ? 100 : 18;
    const effMode = mode === 'auto' ? (res.totalDetected >= fullThreshold ? 'replace' : 'merge') : mode;
    if (effMode === 'replace') {
      colSet.clear();
      for (const c of res.cells) {
        if (c.collected) colSet.add(c.id);
      }
    } else {
      for (const c of res.cells) {
        if (c.collected) colSet.add(c.id);
      }
    }
    saveAchCollection(kind);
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

      for (let idx = 0; idx < files.length; idx++) {
        const file = files[idx];
        const img = await new Promise((resolve, reject) => {
          const url = URL.createObjectURL(file);
          const el = new Image();
          el.onload = () => { URL.revokeObjectURL(url); resolve(el); };
          el.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Failed to decode image')); };
          el.src = url;
        });

        const scanFn = window.MidwaySouvenirScanner.scanAchievementImage || window.MidwaySouvenirScanner.scanSouvenirImage;
        const res = await scanFn(img, 'auto');
        if (res && res.ok) {
          lastRes = res;
          const modeToUse = files.length > 1 ? 'merge' : toolsState.souvScanMode;
          applySouvenirScanToCollection(res, modeToUse);
        }
      }

      toolsState.souvScanning = false;
      if (!lastRes) {
        toolsState.souvScanError = L(
          '未能识别到成就图标网格。请确保截取的是游戏内「暗黑狂欢 → 成就」悬停弹窗（支持：184 纪念品 / 22 古董成就 / 31 全英雄难5木偶王，全屏或裁切均可）。',
          'No achievement icon grid detected. Please capture one of the 3 in-game Dark Carnival achievement hover tooltips (184 Souvenirs / 22 Antiques / 31 Puppet King Heroes — fullscreen or cropped).'
        );
        toolsState.souvScanResult = null;
        renderToolsDOM();
        return;
      }

      const detectedKind = lastRes.kind || 'souvenirs';
      toolsState.achSubMode = detectedKind;
      toolsState.souvScanResult = lastRes;
      if (lastRes.missingCount > 0) {
        if (detectedKind === 'antiques') toolsState.antFilter = 'missing';
        else if (detectedKind === 'heroes') toolsState.heroPkFilter = 'missing';
        else toolsState.souvFilter = 'missing';
      }
      renderToolsDOM();
      const kindLabel = detectedKind === 'antiques'
        ? L('⚔️ 古董成就', '⚔️ Antiques')
        : detectedKind === 'heroes'
          ? L('👑 全英雄难5', '👑 Puppet King Heroes')
          : L('🏺 纪念品', '🏺 Souvenirs');
      DC.toast(
        L(
          `📸 自动识别为【${kindLabel}】！共 ${lastRes.totalDetected} 项（✅ ${lastRes.collectedCount} 已达成 · ⬜ ${lastRes.missingCount} 未完成 · ${lastRes.elapsedMs}ms）`,
          `📸 Auto-detected [${kindLabel}]! ${lastRes.totalDetected} icons (✅ ${lastRes.collectedCount} owned · ⬜ ${lastRes.missingCount} missing · ${lastRes.elapsedMs}ms)`
        ),
        'success',
        3800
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
        const na = DC.cleanName(zh ? (a.title || a.en || a.id) : (a.en || a.title || a.id));
        const nb = DC.cleanName(zh ? (b.title || b.en || b.id) : (b.en || b.title || b.id));
        return na.localeCompare(nb, zh ? 'zh' : 'en');
      });
    const allAntiques = ((DC.entriesByCategory && DC.entriesByCategory.antique) || []).slice();
    const allHeroes = ((DC.data && Array.isArray(DC.data.heroes) ? DC.data.heroes : [])).slice();

    const souvColCount = allRelics.filter((r) => toolsState.souvCollected.has(r.id)).length;
    const antColCount = allAntiques.filter((a) => toolsState.antCollected.has(a.id)).length;
    const heroPkCount = allHeroes.filter((h) => toolsState.heroPkCollected.has(h.slug)).length;

    const mode = toolsState.achSubMode || 'souvenirs';
    const scanRes = toolsState.souvScanResult;
    const scanKind = (scanRes && scanRes.kind) || 'souvenirs';
    const scanColSet = getAchCollectionSet(scanKind);

    // Progress bar metrics for active achievement mode
    let curNum = souvColCount;
    let curDen = allRelics.length || 184;
    let progText = L(`已收集 ${souvColCount} / ${curDen}`, `Collected ${souvColCount} / ${curDen}`);
    if (mode === 'antiques') {
      curNum = antColCount;
      curDen = 22;
      progText = antColCount >= 22
        ? L(`🏆 已达成 ${antColCount} / 22（全库共 ${allAntiques.length} 种）`, `🏆 Complete ${antColCount} / 22 (${allAntiques.length} total)`)
        : L(`已合成 ${antColCount} / 22（还差 ${22 - antColCount} 种 · 全库 ${allAntiques.length} 种）`, `Built ${antColCount} / 22 (${22 - antColCount} more needed · ${allAntiques.length} total)`);
    } else if (mode === 'heroes') {
      curNum = heroPkCount;
      curDen = allHeroes.length || 31;
      progText = L(`已通关难5木偶王 ${heroPkCount} / ${curDen}`, `Puppet King Cleared ${heroPkCount} / ${curDen}`);
    }
    const pctNum = Math.min(100, curDen ? (curNum / curDen) * 100 : 0);
    const pct = pctNum.toFixed(1);

    const scanKindBadge = scanKind === 'antiques'
      ? L('⚔️ 古董成就', '⚔️ Antiques')
      : scanKind === 'heroes'
        ? L('👑 全英雄难5', '👑 Puppet King Heroes')
        : L('🏺 纪念品', '🏺 Souvenirs');

    const headerAndScannerHtml = `
      <div class="tl-souv-bar">
        <div>
          <h2 class="display-title text-gold-bright" style="font-size:18px;margin:0">${L('📸 3合1 全成就截图一键查（纪念品 / 古董 / 全英雄难5）', '📸 3-in-1 Achievement Screenshot Scanner (Souvenirs · Antiques · Heroes)')}</h2>
          <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">${L(
            '100% 本地浏览器识别，无需登录！粘贴任意一种游戏内成就悬停截图，自动判断成就类型并在 0.2 秒内标出缺漏、合成配方与下一把最优英雄。',
            '100% local browser CV (no login, no uploads). Paste any of the 3 in-game Dark Carnival achievement tooltip screenshots — auto-detects the achievement type and shows missing items, recipes, and best next heroes.'
          )}</p>
        </div>
        <div class="flex-row" style="gap:8px;flex-wrap:wrap">
          <span class="tag-pill text-gold" style="font-size:12.5px"><strong class="tabular">${DC.esc(progText)}</strong> (${pct}%)</span>
          <button type="button" class="btn-gold btn-xs" id="tl-souv-flex-card">${L('📸 生成成就海报图', '📸 Share Progress Card')}</button>
          <button type="button" class="btn-ghost btn-xs" id="tl-copy-souv-prog">${L('📋 复制当前成就进度', '📋 Copy Progress')}</button>
        </div>
      </div>

      <!-- 3-in-1 Achievement Sub-Mode Switcher -->
      <div class="tl-ach-subtabs" role="tablist">
        <button type="button" class="tl-ach-subtab${mode === 'souvenirs' ? ' is-active' : ''}" data-tl-achmode="souvenirs">
          <span>🏺 ${L('184 纪念品全收集', '184 Souvenirs')}</span>
          <span class="tl-ach-cnt tabular${souvColCount >= allRelics.length && allRelics.length ? ' is-done' : ''}">${souvColCount} / ${allRelics.length}</span>
        </button>
        <button type="button" class="tl-ach-subtab${mode === 'antiques' ? ' is-active' : ''}" data-tl-achmode="antiques">
          <span>⚔️ ${L('22 古董合成成就', '22 Antiques Built')}</span>
          <span class="tl-ach-cnt tabular${antColCount >= 22 ? ' is-done' : ''}">${antColCount >= 22 ? `✓ ${antColCount}/22` : `${antColCount} / 22`}</span>
        </button>
        <button type="button" class="tl-ach-subtab${mode === 'heroes' ? ' is-active' : ''}" data-tl-achmode="heroes">
          <span>👑 ${L('31 英雄通难5木偶王', '31 Puppet King Heroes')}</span>
          <span class="tl-ach-cnt tabular${heroPkCount >= allHeroes.length && allHeroes.length ? ' is-done' : ''}">${heroPkCount} / ${allHeroes.length}</span>
        </button>
      </div>

      <div class="tl-prog-track"><div class="tl-prog-fill" style="width:${pct}%"></div></div>

      <!-- Unified Auto-Detect Screenshot Import / Paste Scanner -->
      <div class="tl-scan-box" id="tl-souv-dropzone">
        <div class="tl-scan-top">
          <div style="flex:1;min-width:240px">
            <div style="font-size:14px;font-weight:800;color:#fef08a">${L('📸 粘贴或拖入游戏内成就截图 — 自动识别 纪念品 / 古董 / 全英雄', '📸 Paste or Drop Any Achievement Tooltip Screenshot — Auto-Detects All 3')}</div>
            <div class="text-dim" style="font-size:12px;line-height:1.55;margin-top:3px">
              ${L(
                '游戏内悬停在「收集所有纪念品」「合成 22 种古董」或「用所有英雄通关木偶王」截图后，直接按 <kbd style="padding:1px 5px;border-radius:4px;border:1px solid rgba(250,204,21,0.4);color:#fef08a;font-family:var(--font-mono)">Ctrl+V</kbd> / <kbd style="padding:1px 5px;border-radius:4px;border:1px solid rgba(250,204,21,0.4);color:#fef08a;font-family:var(--font-mono)">Cmd+V</kbd> 粘贴即可自动切换对应页签（全屏 / 裁切 / 任意分辨率）。',
                'Hover over "Collect every souvenir", "Build 22 different antiques", or "Defeat Cogliacci on Puppet King with every hero" in Dota 2, screenshot, and press <kbd style="padding:1px 5px;border-radius:4px;border:1px solid rgba(250,204,21,0.4);color:#fef08a;font-family:var(--font-mono)">Ctrl+V</kbd> / <kbd style="padding:1px 5px;border-radius:4px;border:1px solid rgba(250,204,21,0.4);color:#fef08a;font-family:var(--font-mono)">Cmd+V</kbd> — auto-switches tabs (fullscreen or cropped, any resolution).'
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
                <span class="tag-pill" style="border-color:rgba(250,204,21,0.5);color:#fef08a">${DC.esc(scanKindBadge)}</span>
                <span class="tag-pill" style="border-color:rgba(52,211,153,0.45);color:#6ee7b7">✅ ${L(`已识别 ${scanRes.totalDetected} 项`, `Detected ${scanRes.totalDetected}`)} (${scanRes.elapsedMs}ms)</span>
                <span style="color:#6ee7b7">● ${L('绿标 = 已达成', 'Green = Owned')} (${scanRes.cells.filter((c) => scanColSet.has(c.id)).length})</span>
                <span style="color:#fda4af">● ${L('红标 = 未完成', 'Red = Missing')} (${scanRes.cells.filter((c) => !scanColSet.has(c.id)).length})</span>
                <span class="text-muted">${L('（点图中任意图标可手动纠偏）', '(Click any detected icon to toggle)')}</span>
              </div>
              <button type="button" class="btn-ghost btn-xs" id="tl-souv-clear-scan">${L('收起预览', 'Hide Preview')}</button>
            </div>
            <div class="tl-scan-canvas-frame">
              <canvas id="tl-souv-scan-canvas"></canvas>
            </div>
            ${Array.isArray(scanRes.ambiguousPairs) && scanRes.ambiguousPairs.length ? `
              <div style="margin-top:8px;padding:8px 11px;border-radius:9px;background:rgba(250,204,21,0.12);border:1px solid rgba(250,204,21,0.42);font-size:12px;color:#fef08a;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
                <span>⚠️ ${L('V社官方复用同图标提示（像素100%完全相同且相邻）：已按通用纪念品优先自动归类，如实际相反可一键互换：', 'Valve reuses 100% identical icon art for this pair (auto-prioritized universal souvenir; click to swap if reversed):')}</span>
                <div style="display:flex;flex-wrap:wrap;gap:6px">
                  ${scanRes.ambiguousPairs.map((ap) => {
                    const e1 = DC.entryById && DC.entryById[ap.idA];
                    const e2 = DC.entryById && DC.entryById[ap.idB];
                    const n1 = e1 ? DC.cleanName(isZh() ? (e1.title || e1.en) : (e1.en || e1.title)) : ap.idA;
                    const n2 = e2 ? DC.cleanName(isZh() ? (e2.title || e2.en) : (e2.en || e2.title)) : ap.idB;
                    const o1 = scanColSet.has(ap.idA);
                    const o2 = scanColSet.has(ap.idB);
                    return `<button type="button" class="tl-mini-btn is-on" data-tl-souv-swap="${DC.esc(ap.idA)}|${DC.esc(ap.idB)}" style="border-color:rgba(250,204,21,0.65);color:#fef08a">🔄 ${DC.esc(o1 ? '✅' : '⬜')}${DC.esc(n1)} ⇄ ${DC.esc(o2 ? '✅' : '⬜')}${DC.esc(n2)}</button>`;
                  }).join('')}
                </div>
              </div>
            ` : ''}
            <div id="tl-souv-scan-hover" class="text-dim" style="font-size:12px;min-height:18px">${DC.esc(toolsState.souvScanPreviewHover || L('把鼠标移到预览图图标上查看识别名称，点击可快速切换已完成/未完成。', 'Hover over any detected icon to inspect its name; click to toggle Owned / Missing.'))}</div>
          </div>
        ` : ''}
      </div>
    `;

    // ---- SUB-MODE B: 22 ANTIQUES ACHIEVEMENT ----
    if (mode === 'antiques') {
      const antRecs = computeMissingAntiqueHeroRecs(allAntiques);
      const visibleAntRecs = toolsState.souvShowAllHeroes ? antRecs : antRecs.slice(0, 8);
      const activeAntHero = toolsState.antHeroFilter;
      const missingCraftable = allAntiques.filter((a) => a.group === 'craftable' && !toolsState.antCollected.has(a.id));
      const missingAntCnt = allAntiques.length - antColCount;
      const q = toolsState.souvSearch.trim().toLowerCase();

      const antList = allAntiques.filter((a) => {
        if (toolsState.antFilter === 'collected' && !toolsState.antCollected.has(a.id)) return false;
        if (toolsState.antFilter === 'missing' && toolsState.antCollected.has(a.id)) return false;
        if (toolsState.antFilter === 'craftable' && a.group !== 'craftable') return false;
        if (activeAntHero) {
          if (a.group !== 'craftable' && !(Array.isArray(a.heroes) && a.heroes.includes(activeAntHero))) return false;
        }
        if (q) {
          const compNames = ((a.recipes && a.recipes[0] && a.recipes[0].components) || []).map((c) => c.cn || c.id).join(' ');
          const hay = `${a.title || ''} ${a.en || ''} ${a.id || ''} ${compNames}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      }).sort((a, b) => {
        const am = toolsState.antCollected.has(a.id) ? 1 : 0;
        const bm = toolsState.antCollected.has(b.id) ? 1 : 0;
        if (am !== bm) return am - bm;
        const ac = a.group === 'craftable' ? 0 : (a.group === 'pool' ? 1 : 2);
        const bc = b.group === 'craftable' ? 0 : (b.group === 'pool' ? 1 : 2);
        if (ac !== bc) return ac - bc;
        return (Number(a.cost) || 99999) - (Number(b.cost) || 99999);
      });

      return `
        <div class="theater-frame card-pad">
          ${headerAndScannerHtml}

          ${antColCount >= 22 ? `
            <div class="tl-hero-rec-box" style="border-color:rgba(52,211,153,0.45);background:rgba(16,185,129,0.10)">
              <strong style="font-size:14px;color:#6ee7b7">🏆 ${L(`恭喜！已合成 ${antColCount} 种古董，达成「合成 22 种不同古董」成就！`, `Congratulations! ${antColCount} Antiques built — "Build 22 Different Antiques" unlocked!`)}</strong>
            </div>
          ` : `
            ${missingCraftable.length ? `
              <div style="margin-bottom:12px;padding:10px 13px;border-radius:11px;background:rgba(16,185,129,0.10);border:1px solid rgba(52,211,153,0.38);font-size:12.5px;color:#a7f3d0">
                ⚡ <strong>${L('最省钱捷径：', 'Fastest Shortcut:')}</strong>
                ${L(
                  `还有 ${missingCraftable.length} 件全英雄通用的低价古董（600g–2700g）未合成，任意英雄进图买小件即可直接凑齐成就进度！`,
                  `${missingCraftable.length} cheap universal starter antiques (600g–2700g) are still unbuilt — any hero can craft them directly in shop!`
                )}
              </div>
            ` : ''}
            ${antRecs.length ? `
              <div class="tl-hero-rec-box">
                <div class="flex-between" style="flex-wrap:wrap;gap:8px">
                  <div>
                    <strong style="font-size:13.5px;color:#fef08a">${L('🎯 下一把选谁刷古董成就？（按可合成未拥有古董数排序）', '🎯 Best Heroes to Build Missing Antiques Next')}</strong>
                    <div class="text-muted" style="font-size:11.5px;margin-top:2px">${L('点任意英雄头像，下方直接显示该英雄商店池能合成的未拥有古董及精确配方！', 'Click any hero to filter only the missing antiques available in their shop pool + crafting recipes!')}</div>
                  </div>
                  <div class="flex-row" style="gap:6px;flex-wrap:wrap">
                    ${activeAntHero ? `<button type="button" class="btn-ghost btn-xs" id="tl-ant-clear-hero">${L('✕ 取消英雄筛选', '✕ Clear Hero Filter')}</button>` : ''}
                    ${antRecs.length > 8 ? `<button type="button" class="btn-ghost btn-xs" id="tl-souv-toggle-all-heroes">${toolsState.souvShowAllHeroes ? L('收起只看前 8', 'Show Top 8') : L(`展开全部 ${antRecs.length} 名英雄`, `Show All ${antRecs.length} Heroes`)}</button>` : ''}
                  </div>
                </div>
                <div class="tl-hero-rec-grid">
                  ${visibleAntRecs.map((h) => {
                    const hName = getHeroDisplayName(h.slug);
                    const isAct = activeAntHero === h.slug;
                    return `
                      <button type="button" class="tl-hero-rec-card${isAct ? ' is-active' : ''}" data-tl-ant-hero="${DC.esc(h.slug)}">
                        <img src="${DC.esc(getHeroPortrait(h.slug))}" alt="${DC.esc(hName)}" loading="lazy">
                        <div style="flex:1;min-width:0">
                          <div style="font-size:12.5px;font-weight:800;color:#fff8e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(hName)}</div>
                          <div style="font-size:11px;margin-top:2px;color:#fda4af;font-weight:800">${L(`可刷 ${h.missingCnt} 件未合成`, `${h.missingCnt} missing in pool`)}</div>
                        </div>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            ` : ''}
          `}

          <div class="flex-between" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">
            <div class="flex-row" style="gap:6px;flex-wrap:wrap">
              <button type="button" class="pill-tab${toolsState.antFilter === 'all' ? ' is-active' : ''}" data-tl-afilter="all">${L(`全部 (${allAntiques.length})`, `All (${allAntiques.length})`)}</button>
              <button type="button" class="pill-tab${toolsState.antFilter === 'missing' ? ' is-active' : ''}" data-tl-afilter="missing">${L(`⬜ 未合成 (${missingAntCnt})`, `⬜ Missing (${missingAntCnt})`)}</button>
              <button type="button" class="pill-tab${toolsState.antFilter === 'collected' ? ' is-active' : ''}" data-tl-afilter="collected">${L(`✅ 已合成 (${antColCount})`, `✅ Built (${antColCount})`)}</button>
              <button type="button" class="pill-tab${toolsState.antFilter === 'craftable' ? ' is-active' : ''}" data-tl-afilter="craftable">${L(`⚡ 低价通用 (${allAntiques.filter((a) => a.group === 'craftable').length})`, `⚡ Cheap Universal (${allAntiques.filter((a) => a.group === 'craftable').length})`)}</button>
            </div>
            <div class="flex-row" style="gap:6px;flex-wrap:wrap">
              <input type="search" id="tl-souv-search" class="dc-input" value="${DC.esc(toolsState.souvSearch)}" placeholder="${DC.esc(L('搜索古董名或散件（如 三叉戟 / 散华）…', 'Search antique or component (e.g. Trident)…'))}" style="min-width:220px;height:34px;font-size:12.5px">
              ${antColCount > 0 ? `<button type="button" class="btn-ghost btn-xs" id="tl-souv-reset-all">${L('重置', 'Reset')}</button>` : ''}
            </div>
          </div>

          <div class="tl-souv-grid" style="grid-template-columns:repeat(auto-fill,minmax(270px,1fr))">
            ${antList.length ? antList.map((a) => {
              const isCol = toolsState.antCollected.has(a.id);
              const title = DC.cleanName(zh ? (a.title || a.en) : (a.en || a.title));
              const rec0 = (a.recipes && a.recipes[0]) || null;
              const comps = (rec0 && Array.isArray(rec0.components)) ? rec0.components : [];
              const scrollCost = rec0 && Number(rec0.scroll_cost || 0);
              const poolTag = a.group === 'craftable'
                ? L('⚡ 全英雄低价直合', '⚡ Any Hero · Cheap')
                : a.group === 'other'
                  ? L('🎁 特殊事件掉落', '🎁 Special Drop')
                  : L(`⚔️ ${(a.heroes || []).length} 英雄商店池`, `⚔️ ${(a.heroes || []).length} heroes pool`);
              return `
                <div class="tl-souv-card${isCol ? ' is-collected' : ''}" style="align-items:flex-start" ${DC.tipAttrs('antique', a.id)}>
                  <img src="${DC.esc(a.icon || '')}" alt="${DC.esc(title)}" style="width:52px;height:38px;border-radius:7px" decoding="async">
                  <div style="flex:1;min-width:0">
                    <div class="flex-between" style="gap:6px">
                      <div style="font-size:13px;font-weight:800;color:${isCol ? '#fef08a' : '#e5dff5'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(title)}</div>
                      ${Number(a.cost || 0) > 0 ? `<span class="tabular" style="font-size:11px;font-weight:800;color:#facc15;flex-shrink:0">💰 ${DC.fmtNum(a.cost)}</span>` : ''}
                    </div>
                    <div class="tl-souv-origin${a.group === 'craftable' ? ' is-excl' : ''}">${DC.esc(poolTag)}</div>
                    ${comps.length ? `
                      <div class="tl-ant-recipe-row">
                        ${comps.map((c) => {
                          const itObj = DC.itemById && DC.itemById[c.id];
                          const cName = zh ? (c.cn || (itObj && itObj.cn) || c.id) : ((itObj && itObj.en) || c.cn || c.id);
                          return `<span class="tl-ant-comp">${c.icon ? `<img src="${DC.esc(c.icon)}" alt="">` : ''}<span>${DC.esc(DC.cleanName(cName))}</span></span>`;
                        }).join('')}
                        ${scrollCost > 0 ? `<span class="tl-ant-comp" style="color:#fde68a">+📜${scrollCost}</span>` : ''}
                      </div>
                    ` : ''}
                    <div class="tl-souv-acts" style="margin-top:6px">
                      <button type="button" class="tl-mini-btn${isCol ? ' is-on' : ''}" data-tl-toggle-ant="${DC.esc(a.id)}">${isCol ? L('✅ 已合成', '✅ Built') : L('⬜ 标记已合', '⬜ Mark Built')}</button>
                      <button type="button" class="tl-mini-btn" data-open-recipe="${DC.esc(a.id)}">${L('🔍 完整配方', '🔍 Recipe')}</button>
                    </div>
                  </div>
                </div>
              `;
            }).join('') : `
              <div style="grid-column:1/-1;padding:24px;text-align:center;color:var(--text-muted);font-size:13px">
                ${L('当前筛选条件下没有古董。', 'No antiques match the current filter.')}
              </div>
            `}
          </div>
        </div>
      `;
    }

    // ---- SUB-MODE C: 31 HEROES PUPPET KING ACHIEVEMENT ----
    if (mode === 'heroes') {
      const missingHeroCnt = allHeroes.length - heroPkCount;
      const q = toolsState.souvSearch.trim().toLowerCase();
      const heroList = allHeroes.filter((h) => {
        if (toolsState.heroPkFilter === 'collected' && !toolsState.heroPkCollected.has(h.slug)) return false;
        if (toolsState.heroPkFilter === 'missing' && toolsState.heroPkCollected.has(h.slug)) return false;
        if (q) {
          const hay = `${h.cn || ''} ${h.en || ''} ${h.slug || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      }).sort((a, b) => {
        const am = toolsState.heroPkCollected.has(a.slug) ? 1 : 0;
        const bm = toolsState.heroPkCollected.has(b.slug) ? 1 : 0;
        if (am !== bm) return am - bm;
        const na = zh ? (a.cn || a.en || a.slug) : (a.en || a.cn || a.slug);
        const nb = zh ? (b.cn || b.en || b.slug) : (b.en || b.cn || b.slug);
        return na.localeCompare(nb, zh ? 'zh' : 'en');
      });

      return `
        <div class="theater-frame card-pad">
          ${headerAndScannerHtml}

          ${heroPkCount >= allHeroes.length && allHeroes.length ? `
            <div class="tl-hero-rec-box" style="border-color:rgba(52,211,153,0.45);background:rgba(16,185,129,0.10)">
              <strong style="font-size:14px;color:#6ee7b7">👑 ${L('恭喜！全 31 位英雄均已通关难5木偶王！', 'Congratulations! All 31 Heroes cleared Puppet King!')}</strong>
            </div>
          ` : `
            <div style="margin-bottom:12px;padding:10px 13px;border-radius:11px;background:rgba(250,204,21,0.08);border:1px solid rgba(250,204,21,0.34);font-size:12.5px;color:#fef08a">
              👑 ${L(
                `还有 <strong>${missingHeroCnt}</strong> 位英雄尚未通关难5木偶王（科里亚奇）。点击下方任意英雄卡片的「📖 高难攻略」直接抄对应英雄的必拿纪念品、天赋强化与毕业出装！`,
                `<strong>${missingHeroCnt}</strong> heroes still need a Puppet King (Cogliacci) clear. Click "📖 Build Guide" on any hero below for top souvenirs, augments & endgame items!`
              )}
            </div>
          `}

          <div class="flex-between" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">
            <div class="flex-row" style="gap:6px;flex-wrap:wrap">
              <button type="button" class="pill-tab${toolsState.heroPkFilter === 'all' ? ' is-active' : ''}" data-tl-hfilter="all">${L(`全部 (${allHeroes.length})`, `All (${allHeroes.length})`)}</button>
              <button type="button" class="pill-tab${toolsState.heroPkFilter === 'missing' ? ' is-active' : ''}" data-tl-hfilter="missing">${L(`⬜ 未通关 (${missingHeroCnt})`, `⬜ Remaining (${missingHeroCnt})`)}</button>
              <button type="button" class="pill-tab${toolsState.heroPkFilter === 'collected' ? ' is-active' : ''}" data-tl-hfilter="collected">${L(`✅ 已通关 (${heroPkCount})`, `✅ Cleared (${heroPkCount})`)}</button>
            </div>
            <div class="flex-row" style="gap:6px;flex-wrap:wrap">
              <input type="search" id="tl-souv-search" class="dc-input" value="${DC.esc(toolsState.souvSearch)}" placeholder="${DC.esc(L('搜索英雄名（如 凯 / 拍拍 / 军团）…', 'Search hero (e.g. Kez, Ursa, Legion)…'))}" style="min-width:220px;height:34px;font-size:12.5px">
              ${heroPkCount > 0 ? `<button type="button" class="btn-ghost btn-xs" id="tl-souv-reset-all">${L('重置', 'Reset')}</button>` : ''}
            </div>
          </div>

          <div class="tl-souv-grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">
            ${heroList.length ? heroList.map((h) => {
              const isCol = toolsState.heroPkCollected.has(h.slug);
              const hName = DC.cleanName(zh ? (h.cn || h.en || h.slug) : (h.en || h.cn || h.slug));
              const isMeta = HIGH_DIFF_SLUGS.has(h.slug);
              return `
                <div class="tl-hero-pk-card${isCol ? ' is-collected' : ''}" ${DC.tipAttrs('hero', h.slug)}>
                  <img class="tl-hpk-img" src="${DC.esc(getHeroPortrait(h.slug))}" alt="${DC.esc(hName)}" loading="lazy">
                  <div style="flex:1;min-width:0">
                    <div class="flex-between" style="gap:4px">
                      <div style="font-size:13px;font-weight:800;color:${isCol ? '#6ee7b7' : '#fff8e1'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(hName)}</div>
                      ${isMeta ? `<span style="font-size:10px;padding:1px 5px;border-radius:4px;background:rgba(250,204,21,0.16);color:#fde68a;font-weight:700;flex-shrink:0">T1</span>` : ''}
                    </div>
                    <div class="tl-souv-acts" style="margin-top:6px">
                      <button type="button" class="tl-mini-btn${isCol ? ' is-pin-on' : ''}" data-tl-toggle-hpk="${DC.esc(h.slug)}">${isCol ? L('✅ 已通难5', '✅ Cleared') : L('⬜ 标记通关', '⬜ Mark Clear')}</button>
                      <a href="#/hero/${encodeURIComponent(h.slug)}" class="tl-mini-btn" style="text-decoration:none;color:#fde68a;border-color:rgba(250,204,21,0.38)">📖 ${L('高难攻略 →', 'Guide →')}</a>
                    </div>
                  </div>
                </div>
              `;
            }).join('') : `
              <div style="grid-column:1/-1;padding:24px;text-align:center;color:var(--text-muted);font-size:13px">
                ${L('当前筛选条件下没有英雄。', 'No heroes match the current filter.')}
              </div>
            `}
          </div>
        </div>
      `;
    }

    // ---- SUB-MODE A: 184 SOUVENIRS (DEFAULT) ----
    const total = allRelics.length;
    const colCount = souvColCount;
    const missingTotal = total - colCount;
    const exclTotal = allRelics.filter((r) => Boolean(r.hero)).length;
    const univTotal = total - exclTotal;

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

    return `
      <div class="theater-frame card-pad">
        ${headerAndScannerHtml}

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

  // ============================================================================
  // TAB 4: DOTA 2 ARMOR REDUCTION & PHYSICAL DPS AMPLIFICATION CALCULATOR
  // Official Formula: DmgMult(A) = 1 - (0.06 * A) / (1 + 0.06 * |A|)
  // ============================================================================
  function armorDmgMult(a) {
    return 1 - (0.06 * a) / (1 + 0.06 * Math.abs(a));
  }

  function armorMarginalPct(a) {
    return ((armorDmgMult(a - 1) / armorDmgMult(a)) - 1) * 100;
  }

  const ARMOR_TARGET_PRESETS = [
    { val: 0, zh: '邪异杂兵 (0甲)', en: 'Eldritch Trash (0)' },
    { val: 12, zh: '大怪/爆笑小丑 (+12)', en: 'Heavy Mob (+12)' },
    { val: 65, zh: '木偶王难1 (+65)', en: 'Cogliacci D1 (+65)' },
    { val: 150, zh: '高难Boss上限 (+150)', en: 'Boss Cap (+150)' },
  ];

  // 100% Verified real Midway of Madness armor-reduction items (from catalog.json)
  const ARMOR_REDUCTION_ADDONS = [
    { delta: 8, zh: '守卫之眼 -8', en: "Watcher's Gaze -8", icon: 'art/items/watchers_gaze.png' },
    { delta: 6, zh: '黯灭 -6', en: 'Desolator -6', icon: 'art/items/desolator.png' },
    { delta: 5, zh: '强袭光环 -5', en: 'Assault Cuirass -5', icon: 'art/items/assault.png' },
    { delta: 2, zh: '枯萎之珠 -2', en: 'Blight Stone -2', icon: 'art/items/blight_stone.png' },
    { delta: 15, zh: '戴泽编织 -15', en: 'Dazzle Weave -15', icon: 'art/heroes/dazzle.png' },
  ];

  const CDR_SKILL_PRESETS = [
    { cd: 13, dur: 5, zh: '军团强攻 (13s/5s)', en: 'LC PtA (13s/5s)' },
    { cd: 15, dur: 5, zh: '戴泽薄葬 (15s/5s)', en: 'Dazzle Grave (15s/5s)' },
    { cd: 70, dur: 10, zh: '神谕虚妄 (70s/10s)', en: 'Oracle Ult (70s/10s)' },
    { cd: 60, dur: 10, zh: '昆卡幽灵船 (60s/10s)', en: 'Kunkka Ship (60s/10s)' },
    { cd: 20, dur: 3, zh: '凯猛禽之舞 (20s/3s)', en: 'Kez Raptor (20s/3s)' },
    { cd: 30, dur: 5, zh: '拍拍激怒 (30s/5s)', en: 'Ursa Enrage (30s/5s)' },
    { cd: 95, dur: 6, zh: '黑皇杖 BKB (95s/6s)', en: 'BKB (95s/6s)' },
  ];

  // Exact .dem-verified Elite/Eldritch Trash HP Floor table (from data/creeps_wiki.json)
  // Verified from creeps_wiki.json: all 3 Eldritch trash creeps (Cosmic Horror / Frog / Clown) have 0 base armor & 0% MR!
  const ELDRITCH_STAGES = [
    { key: 'eld_1_2', stg: 2, code: '1-2', baseFloor: 2450, armor: 0, mr: 0 },
    { key: 'eld_1_3', stg: 3, code: '1-3', baseFloor: 3900, armor: 0, mr: 0 },
    { key: 'eld_2_1', stg: 6, code: '2-1', baseFloor: 6925, armor: 0, mr: 0 },
    { key: 'eld_2_2', stg: 7, code: '2-2', baseFloor: 9175, armor: 0, mr: 0 },
    { key: 'eld_2_3', stg: 8, code: '2-3', baseFloor: 10725, armor: 0, mr: 0 },
    { key: 'eld_3_1', stg: 11, code: '3-1', baseFloor: 21450, armor: 0, mr: 0 },
    { key: 'eld_3_2', stg: 12, code: '3-2', baseFloor: 30750, armor: 0, mr: 0 },
    { key: 'eld_3_3', stg: 13, code: '3-3', baseFloor: 30750, armor: 0, mr: 0 },
  ];

  function calcCreepDiffMult(diffN) {
    const d = Math.max(1, Number(diffN || 1));
    const asc = d - 1;
    const effAsc = asc <= 4 ? asc : 4 + (asc - 4) / 3;
    return {
      d,
      effAsc,
      hpMult: 1 + 0.09 * effAsc,
      dmgMult: 1 + 0.06 * effAsc,
    };
  }

  function renderCalcSubtabsHtml() {
    const cm = toolsState.calcSubMode || 'armor';
    return `
      <div class="tl-calc-subtabs" role="tablist">
        <button type="button" class="tl-ach-subtab${cm === 'armor' ? ' is-active' : ''}" data-tl-calcmode="armor">
          <span>🛡️ ${L('减甲增伤曲线', 'Armor Reduction')}</span>
          <span class="tl-ach-cnt">2.00×</span>
        </button>
        <button type="button" class="tl-ach-subtab${cm === 'block' ? ' is-active' : ''}" data-tl-calcmode="block">
          <span>🧱 ${L('近战格挡计算器', 'Melee Block Calc')}</span>
          <span class="tl-ach-cnt">100%</span>
        </button>
        <button type="button" class="tl-ach-subtab${cm === 'cdr' ? ' is-active' : ''}" data-tl-calcmode="cdr">
          <span>⚡ ${L('CDR & 攻速阈值', 'CDR & Attack Speed')}</span>
          <span class="tl-ach-cnt">700 AS</span>
        </button>
        <button type="button" class="tl-ach-subtab${cm === 'ehp' ? ' is-active' : ''}" data-tl-calcmode="ehp">
          <span>🔮 ${L('魔抗 & EHP 肉度', 'Magic Res & EHP')}</span>
          <span class="tl-ach-cnt">EHP</span>
        </button>
        <button type="button" class="tl-ach-subtab${cm === 'kill' ? ' is-active' : ''}" data-tl-calcmode="kill">
          <span>💀 ${L('难N邪异/Boss斩杀', 'Diff-N Kill Calc')}</span>
          <span class="tl-ach-cnt">Diff 1–999</span>
        </button>
      </div>
    `;
  }

  // ============================================================================
  // Tab 4E: Melee Innate Damage Block Calculator (libserver.dylib 0x93eef1 / 0x2c9dc23)
  // Formula: 100% proc, InnateBlock = 10 + (HeroLv - 1) * (2 + (Diff - 1) * 1)
  //          EffectiveBlock = max(InnateBlock, ExtraBlock) — applied BEFORE Armor!
  // ============================================================================
  let _toolsCreepsCache = null;
  let _toolsCreepsLoading = false;

  // Verified directly against npc_units_custom.txt + libserver.dylib (0x2cc28e0 PerformAttack / 0xe9b0f0 PerformAbilityAttack):
  // - Pugna / Lich / Morphling / Aghanim body all have DOTA_UNIT_CAP_NO_ATTACK (pure spells, bypass Damage Block).
  // - Lifestealer Swipe (0xd558ba) & Sven Cleaving Strike (0xdc5387) call PerformAbilityAttack -> PerformAttack (100% BLOCKABLE!).
  // - Tidehunter Anchor Smash (0xdca892) also calls PerformAttack (100% BLOCKABLE!).
  const BLOCK_AUTO_BOSSES = [
    { id: 'tidehunter_automaton', stg: 4, code: '1-4', zh: '麦尔朗恩的造物 (潮汐构造体 · 平A)', en: "Maelrawn's Fabrication (Tide Auto)", atkMin: 275, atkMax: 325, isBoss: true, icon: 'art/bosses/tidehunter_carnival.png' },
    { id: 'tidehunter_anchor', stg: 4, code: '1-4', zh: '潮汐构造体 · 锚击 (瞬发攻击)', en: 'Tide Automaton · Anchor Smash (PerformAttack)', atkMin: 275, atkMax: 325, bonusTiers: [200, 210, 220, 230, 240], isBoss: true, isPerformAttack: true, icon: 'art/bosses/tidehunter_carnival.png' },
    { id: 'lifestealer_swipe', stg: 4, code: '1-4', zh: '噬魂鬼构造体 · 挥爪 (瞬发攻击)', en: 'Lifestealer Automaton · Swipe (PerformAttack)', tiers: [180, 200, 220, 240, 260], isBoss: true, isPerformAttack: true, icon: 'art/bosses/life_stealer_carnival.png' },
    { id: 'lifestealer_rage_swipe', stg: 4, code: '1-4', zh: '噬魂鬼构造体 · 狂暴爪击 (瞬发攻击)', en: 'Lifestealer Automaton · Rage Swipe (PerformAttack)', tiers: [300, 340, 380, 420, 460], isBoss: true, isPerformAttack: true, icon: 'art/bosses/life_stealer_carnival.png' },
    { id: 'axe_automaton', stg: 9, code: '2-4', zh: '斧王构造体 (平A)', en: 'Axe Automaton (Auto)', atkMin: 320, atkMax: 360, isBoss: true, icon: 'art/bosses/axe_carnival.png' },
    { id: 'sven_cleave', stg: 9, code: '2-4', zh: '斯温构造体 · 顺劈斩 (瞬发攻击)', en: 'Sven Automaton · Cleaving Strike (PerformAttack)', tiers: [975, 1075, 1170, 1270, 1365], isBoss: true, isPerformAttack: true, icon: 'art/bosses/sven_carnival.png' },
    { id: 'sven_gods_cleave', stg: 9, code: '2-4', zh: '斯温构造体 · 神之力量大劈 (瞬发攻击)', en: "Sven Automaton · God's Strength Cleave (PerformAttack)", tiers: [1950, 2145, 2340, 2535, 2730], isBoss: true, isPerformAttack: true, icon: 'art/bosses/sven_carnival.png' },
    { id: 'cogliacci_box_clown', stg: 14, code: '3-4', zh: '木偶王召唤 · 混蛋盒子 (平A)', en: 'Cogliacci Box Clown (Auto)', atkMin: 800, atkMax: 800, isBoss: false, icon: 'art/bosses/cogliacci.png' },
    { id: 'aghanim_minion', stg: 16, code: 'S16', zh: '阿哈利姆召唤傀儡 (平A)', en: 'Aghanim Minion (Auto)', atkMin: 1225, atkMax: 1225, isBoss: false, icon: 'art/bosses/aghanim.png' },
  ];

  // Verified from npc_units_custom.txt + libserver.dylib:
  // These 6 creeps have DOTA_UNIT_CAP_NO_ATTACK and ONLY cast MAGICAL ApplyDamage (0x2c96fc0) abilities — NEVER blocked by Melee Damage Block!
  const UNBLOCKABLE_MAGIC_CREEPS = {
    npc_dota_pie_catapult: { zh: '无平A · 魔法飞天馅饼 (100%攻)', en: 'No Auto · Magic Pie (100% ATK)', pct: 1.0 },
    npc_dota_dark_carnival_whoopie_clown: { zh: '无平A · 魔法气袋冲击 (85%攻)', en: 'No Auto · Magic Blast (85% ATK)', pct: 0.85 },
    npc_dota_ranged_clown: { zh: '无平A · 魔法小丑飞弹 (100%攻)', en: 'No Auto · Magic Bolt (100% ATK)', pct: 1.0 },
    npc_dota_ranged_clown_flamethrower: { zh: '无平A · 魔法火焰喷射 (100%攻)', en: 'No Auto · Magic Flame (100% ATK)', pct: 1.0 },
    npc_dota_dark_carnival_frog_mystic: { zh: '无平A · 魔法泡泡弹 (300%攻)', en: 'No Auto · Magic Bubble (300% ATK)', pct: 3.0 },
    npc_dota_dark_carnival_bubble_frog: { zh: '无平A · 魔法泡泡炮 (100%攻)', en: 'No Auto · Magic Cannon (100% ATK)', pct: 1.0 },
  };

  // Verified from libserver.dylib (0xe134fa / 0xe1ced9 / 0xe1e3df / 0xe32079 -> 0x2cc28e0 PerformAttack):
  // These 6 NO_ATTACK creeps execute instant PerformAttack() on their smash/swing skills -> 100% BLOCKABLE by Melee Block!
  const PERFORM_ATTACK_CREEPS = {
    npc_dota_giga_melee_clown: { zh: '重锤/泰山压顶(175%) 走瞬发攻击·吃格挡', en: 'Smash/Jump(175%) uses PerformAttack (blockable)' },
    npc_dota_giga_melee_frog: { zh: '近战重击吃格挡（远程巨石投掷不吃）', en: 'Melee smash blockable (Rock Throw bypasses)' },
    npc_dota_dark_carnival_gaoler: { zh: '近战重击走瞬发攻击·吃格挡（电击为法伤）', en: 'Smash uses PerformAttack (Shock is magic)' },
    npc_dota_giant_melee_clown: { zh: '重锤砸地走瞬发攻击·吃格挡', en: 'Melee smash uses PerformAttack (blockable)' },
    npc_dota_dark_carnival_frog_shaman: { zh: '挥击走瞬发攻击·吃格挡', en: 'Swing uses PerformAttack (blockable)' },
    npc_dota_dark_carnival_tendril_of_beyond: { zh: '触须重击走瞬发攻击·吃格挡', en: 'Strike uses PerformAttack (blockable)' },
  };

  const BLOCK_STAGE_OPTS = [
    { val: 'all', zh: '全部关卡 + Boss', en: 'All Stages + Bosses' },
    { val: 'boss', zh: '👑 仅看 Boss 普攻', en: '👑 Auto-Attack Bosses Only' },
    { val: '1', zh: '1-1 常规战', en: '1-1 Act 1' },
    { val: '2', zh: '1-2 常规战', en: '1-2 Act 1' },
    { val: '3', zh: '1-3 常规战', en: '1-3 Act 1' },
    { val: '4', zh: '1-4 幕间 Boss', en: '1-4 Act 1 Boss' },
    { val: '6', zh: '2-1 常规战', en: '2-1 Act 2' },
    { val: '7', zh: '2-2 常规战', en: '2-2 Act 2' },
    { val: '8', zh: '2-3 常规战', en: '2-3 Act 2' },
    { val: '9', zh: '2-4 幕间 Boss', en: '2-4 Act 2 Boss' },
    { val: '11', zh: '3-1 常规战', en: '3-1 Act 3' },
    { val: '12', zh: '3-2 常规战', en: '3-2 Act 3' },
    { val: '13', zh: '3-3 竞技场坚守', en: '3-3 Holdout' },
    { val: '14', zh: '3-4 木偶王召唤', en: '3-4 Cogliacci' },
    { val: '16', zh: 'S16 隐藏阿哈利姆', en: 'S16 Secret Aghanim' },
  ];

  function ensureToolsCreepsData() {
    if (_toolsCreepsCache) return _toolsCreepsCache;
    if (!_toolsCreepsLoading) {
      _toolsCreepsLoading = true;
      fetch('data/creeps_wiki.json?v=405')
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          _toolsCreepsCache = json || { creeps: [], scaling: {}, stages: {} };
          _toolsCreepsLoading = false;
          if (toolsContainer && toolsState.subtab === 'armor' && toolsState.calcSubMode === 'block') {
            updateMeleeBlockDOM();
          }
        })
        .catch(() => {
          _toolsCreepsLoading = false;
          _toolsCreepsCache = { creeps: [], scaling: {}, stages: {} };
        });
    }
    return null;
  }

  function calcInnateMeleeBlock(diffN, heroLv) {
    const d = Math.max(1, Math.round(Number(diffN || 1)));
    const lv = Math.max(1, Math.round(Number(heroLv || 1)));
    const asc = d - 1;
    const perLv = 2 + asc; // m_nInnateMeleeDamageBlockPerLevel (2) + asc * PerLevelPerAscension (1)
    const block = 10 + (lv - 1) * perLv; // m_nInnateMeleeDamageBlockAmount (10)
    return { d, lv, asc, perLv, block };
  }

  function minHeroLvForFullBlock(enemyAtkMax, diffN) {
    const d = Math.max(1, Math.round(Number(diffN || 1)));
    const perLv = d + 1;
    if (enemyAtkMax <= 10) return 1;
    return 1 + Math.ceil((enemyAtkMax - 10) / perLv);
  }

  function calcBlockRows() {
    const diff = Math.max(1, Math.min(999, Math.round(Number(toolsState.blockDiff || 100))));
    const lv = Math.max(1, Math.min(30, Number(toolsState.blockHeroLv || 15)));
    const heroHp = Math.max(1, Math.min(9999999, Math.round(Number(toolsState.blockHeroHp || 4000))));
    const stgFilter = String(toolsState.blockStage || 'all');
    const form = String(toolsState.blockForm || 'elite');
    const q = String(toolsState.blockSearch || '').trim().toLowerCase();

    const innate = calcInnateMeleeBlock(diff, lv);
    const extraBlk = Math.max(0, Number(toolsState.blockExtra || 0));
    const effBlock = Math.max(innate.block, extraBlk);
    const extraStrong = !!toolsState.blockExtraStrong;
    const armMult = armorDmgMult(Number(toolsState.blockArmor || 0));
    const mrPct = Math.min(95, Math.max(-50, Number(toolsState.blockMr != null ? toolsState.blockMr : 25)));
    const mrMult = Math.max(0.05, 1 - mrPct / 100);
    const drMult = Math.max(0, 1 - Math.min(95, Math.max(0, Number(toolsState.blockDmgRed || 0))) / 100);
    const takenMult = armMult * drMult;
    const magicTakenMult = mrMult * drMult;

    const calcHitsToDie = (actMin, actMax) => {
      if (actMax <= 0) return { hitsMin: Infinity, hitsMax: Infinity };
      const hitsMin = Math.ceil(heroHp / actMax);
      const hitsMax = actMin > 0 ? Math.ceil(heroHp / actMin) : Infinity;
      return { hitsMin, hitsMax };
    };

    const asc = diff - 1;
    const effAscCreep = asc <= 4 ? asc : 4 + (asc - 4) / 3;
    const dmgMultCreep = 1 + 0.06 * effAscCreep;
    const effAscBoss = asc <= 4 ? 0 : (asc - 4) / 3;
    const dmgMultBoss = 1 + 0.06 * effAscBoss;

    const rows = [];

    // 1. Auto-attacking & PerformAttack Bosses
    const bossTierIdx = Math.min(4, Math.max(0, diff - 1));
    BLOCK_AUTO_BOSSES.forEach((b) => {
      if (stgFilter !== 'all' && stgFilter !== 'boss' && String(b.stg) !== stgFilter) return;
      const mult = b.isBoss ? dmgMultBoss : dmgMultCreep;
      let atkMin, atkMax;
      if (Array.isArray(b.tiers)) {
        const base = b.tiers[bossTierIdx] || b.tiers[b.tiers.length - 1];
        atkMin = Math.round(base * mult);
        atkMax = atkMin;
      } else {
        const bonus = Array.isArray(b.bonusTiers) ? (b.bonusTiers[bossTierIdx] || b.bonusTiers[b.bonusTiers.length - 1]) : 0;
        atkMin = Math.round((b.atkMin + bonus) * mult);
        atkMax = Math.round((b.atkMax + bonus) * mult);
      }
      const name = L(b.zh, b.en);
      if (q && !`${b.zh} ${b.en} ${b.code} boss 邪异`.toLowerCase().includes(q)) return;
      const rawLeakMin = Math.max(0, atkMin - effBlock);
      const rawLeakMax = Math.max(0, atkMax - effBlock);
      // Verified from m_mapBossEliteTypes in dark_carnival_game_mode.vdata: Bosses NEVER roll Deadly (ExtraStrong)!
      const actMin = Math.round(rawLeakMin * takenMult);
      const actMax = Math.round(rawLeakMax * takenMult);
      const { hitsMin, hitsMax } = calcHitsToDie(actMin, actMax);
      const reqLv = minHeroLvForFullBlock(atkMax, diff);
      rows.push({
        id: b.id,
        name,
        stageCode: b.code,
        stg: b.stg,
        kind: b.isBoss ? 'boss' : 'boss_add',
        atkMin,
        atkMax,
        rawLeakMin,
        rawLeakMax,
        actMin,
        actMax,
        hitsMin,
        hitsMax,
        reqLv,
        strongApplied: false,
        unblockable: false,
        note: b.isPerformAttack ? L('底层调用 PerformAttack · 100% 吃近战格挡', 'Uses PerformAttack() · 100% blockable') : '',
        status: rawLeakMax <= 0 ? 'full' : (rawLeakMin <= 0 ? 'partial' : 'pierce'),
        icon: b.icon || '',
      });
    });

    // 2. Creeps & Eldritch/Elites from creeps_wiki.json
    const cw = ensureToolsCreepsData();
    if (cw && Array.isArray(cw.creeps) && stgFilter !== 'boss') {
      const sc = cw.scaling || {};
      const stgMeta = cw.stages || {};
      const modes = form === 'both' ? [false, true] : [form === 'elite'];
      cw.creeps.forEach((c) => {
        if (c.id === 'npc_dota_cogliacci_box_clown') return; // already in bosses list
        const cStages = Array.isArray(c.stages) && c.stages.length ? c.stages : [c.default_stage || 1];
        let useStg = Number(c.default_stage || cStages[0] || 1);
        if (stgFilter !== 'all') {
          const want = Number(stgFilter);
          if (want === 13) {
            // 3-3 Holdout dynamically spawns Act 3 pool at stage 13 level
            if (!cStages.includes(11) && !cStages.includes(12)) return;
            useStg = 13;
          } else {
            if (!cStages.includes(want)) return;
            useStg = want;
          }
        }
        const stgCode = (stgMeta[String(useStg)] && stgMeta[String(useStg)].code) || (useStg === 13 ? '3-3' : `S${useStg}`);
        const zhName = (c.names && c.names.zh) || c.id;
        const enName = (c.names && c.names.en) || c.id;
        const isTrash = Number(c.trash_ratio || 0) > 0;
        const baseLv = Math.max(1, Number(c.base_level || 1));
        const stageDelta = Math.max(0, useStg - baseLv);
        modes.forEach((isEl) => {
          const formKw = isEl ? '邪异 精英 eldritch elite' : '普通 normal';
          if (q && !`${zhName} ${enName} ${c.id} ${stgCode} ${formKw}`.toLowerCase().includes(q)) return;
          const eliteBonusLv = isEl
            ? (isTrash ? (Number(sc.elite_bonus_lv || 4) + Number(sc.elite_trash_bonus_lv || 10)) : Number(sc.elite_bonus_lv || 4))
            : 0;
          const extraLv = stageDelta + eliteBonusLv;
          const atkMin = Math.round((Number(c.atk_min || 0) + Number(c.dmg_gain || 0) * extraLv) * dmgMultCreep);
          const atkMax = Math.round((Number(c.atk_max || 0) + Number(c.dmg_gain || 0) * extraLv) * dmgMultCreep);
          if (atkMax <= 0) return;
          const magicInfo = UNBLOCKABLE_MAGIC_CREEPS[c.id] || null;
          const paInfo = PERFORM_ATTACK_CREEPS[c.id] || null;
          const strongMult = (extraStrong && isEl) ? 1.25 : 1;
          if (magicInfo) {
            const spellMin = Math.round(atkMin * magicInfo.pct);
            const spellMax = Math.round(atkMax * magicInfo.pct);
            const mActMin = Math.round(spellMin * magicTakenMult * strongMult);
            const mActMax = Math.round(spellMax * magicTakenMult * strongMult);
            const { hitsMin, hitsMax } = calcHitsToDie(mActMin, mActMax);
            rows.push({
              id: `${c.id}_${isEl ? 'e' : 'n'}`,
              name: L(zhName, enName),
              stageCode: stgCode,
              stg: useStg,
              kind: isEl ? (isTrash ? 'eldritch_trash' : 'eldritch_heavy') : (c.role === 'heavy' ? 'heavy' : 'normal'),
              atkMin: spellMin,
              atkMax: spellMax,
              rawLeakMin: spellMin,
              rawLeakMax: spellMax,
              actMin: mActMin,
              actMax: mActMax,
              hitsMin,
              hitsMax,
              reqLv: Infinity,
              strongApplied: strongMult > 1,
              unblockable: true,
              note: L(magicInfo.zh, magicInfo.en),
              status: 'unblockable',
              icon: c.icon || '',
            });
            return;
          }
          const rawLeakMin = Math.max(0, atkMin - effBlock);
          const rawLeakMax = Math.max(0, atkMax - effBlock);
          const actMin = Math.round(rawLeakMin * takenMult * strongMult);
          const actMax = Math.round(rawLeakMax * takenMult * strongMult);
          const { hitsMin, hitsMax } = calcHitsToDie(actMin, actMax);
          const reqLv = minHeroLvForFullBlock(atkMax, diff);
          rows.push({
            id: `${c.id}_${isEl ? 'e' : 'n'}`,
            name: L(zhName, enName),
            stageCode: stgCode,
            stg: useStg,
            kind: isEl ? (isTrash ? 'eldritch_trash' : 'eldritch_heavy') : (c.role === 'heavy' ? 'heavy' : 'normal'),
            atkMin,
            atkMax,
            rawLeakMin,
            rawLeakMax,
            actMin,
            actMax,
            hitsMin,
            hitsMax,
            reqLv,
            strongApplied: strongMult > 1,
            unblockable: false,
            note: paInfo ? L(paInfo.zh, paInfo.en) : '',
            status: rawLeakMax <= 0 ? 'full' : (rawLeakMin <= 0 ? 'partial' : 'pierce'),
            icon: c.icon || '',
          });
        });
      });
    }

    rows.sort((a, b) => (a.stg - b.stg) || (b.atkMax - a.atkMax));
    return { innate, heroHp, mrPct, extraBlk, effBlock, armMult, mrMult, drMult, takenMult, rows, loaded: !!cw };
  }

  function renderMeleeBlockSubtab() {
    const diff = toolsState.blockDiff;
    const lv = toolsState.blockHeroLv;
    const stg = toolsState.blockStage;
    const form = toolsState.blockForm;
    return `
      <div class="tl-souv-bar" style="margin-bottom:12px">
        <div>
          <h2 class="display-title text-gold-bright" style="font-size:18px;margin:0">${L('🧱 近战英雄先天格挡计算器（难 1–999 · 邪异小怪/大怪/Boss 零伤阈值）', '🧱 Melee Innate Damage Block Calculator (Diff 1–999 · Eldritch/Elite/Boss Zero-DMG)')}</h2>
          <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">${L(
            '基于服务端源码 <code>libserver.dylib</code> 实测公式：迷乱奇境近战英雄天生拥有 <strong>100% 必触发</strong> 物理格挡 <code>10 + (英雄等级−1) × (难度+1)</code>（在护甲前扣除！），一眼看穿几级能「完全零伤」站撸各关<strong>普通怪 / 邪异怪（小怪+14级 · 大怪+4级）</strong>与 Boss 普攻。',
            'Powered by verified <code>libserver.dylib</code> mechanics: Midway melee heroes have <strong>100% guaranteed</strong> damage block <code>10 + (HeroLv−1) × (Diff+1)</code> applied BEFORE armor — see exactly when you take 0 damage from normal creeps, Eldritch/Elite mobs (+14/+4 Lv), and bosses.'
          )}</p>
        </div>
        <button type="button" class="btn-ghost btn-xs" id="tl-blk-share" style="flex-shrink:0">🔗 ${L('复制当前配置链接', 'Copy Share Link')}</button>
      </div>

      <div class="tl-arm-ctrl-box">
        <div class="tl-arm-ctrl-grid">
          <div class="tl-arm-ctrl">
            <label for="tl-blk-diff-num" style="align-items:center">
              <span>🔥 ${L('游戏难度 (1–999 可直输)', 'Difficulty (1–999)')}</span>
              <span style="display:inline-flex;align-items:center;gap:4px">
                <strong style="color:#fde68a;font-size:13px">N</strong>
                <input type="number" id="tl-blk-diff-num" class="dc-input tabular" min="1" max="999" step="1" inputmode="numeric" value="${diff}" style="width:76px;height:28px;padding:0 8px;font-size:13px;font-weight:800;text-align:right;color:#fde68a">
              </span>
            </label>
            <input type="range" id="tl-blk-diff" min="1" max="200" step="1" value="${Math.min(200, diff)}">
            <div class="tl-arm-presets">
              ${[5, 20, 50, 80, 100, 150, 200].map((d) => `<button type="button" class="tl-mini-btn${diff === d ? ' is-on' : ''}" data-tl-blk-diff="${d}">N${d}</button>`).join('')}
            </div>
          </div>

          <div class="tl-arm-ctrl">
            <label for="tl-blk-lv">
              <span>⬆️ ${L('近战英雄等级', 'Melee Hero Level')}</span>
              <strong id="tl-blk-lv-val" style="color:#34d399">Lv ${lv}</strong>
            </label>
            <input type="range" id="tl-blk-lv" min="1" max="30" step="1" value="${lv}">
            <div class="tl-arm-presets">
              ${[5, 8, 10, 12, 15, 20].map((l) => `<button type="button" class="tl-mini-btn${lv === l ? ' is-on' : ''}" data-tl-blk-lv="${l}">Lv ${l}</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="tl-arm-ctrl-grid" style="margin-top:12px">
          <div class="tl-arm-ctrl">
            <label for="tl-blk-arm">
              <span>🛡️ ${L('穿盾后护甲（仅在格挡不住时生效）', 'Hero Armor (applied to leaked DMG)')}</span>
              <strong id="tl-blk-arm-val" style="color:#7dd3fc">${toolsState.blockArmor}</strong>
            </label>
            <input type="range" id="tl-blk-arm" min="0" max="80" step="1" value="${toolsState.blockArmor}">
            <div class="tl-arm-presets" style="margin-top:4px">
              <span style="font-size:11px;color:var(--text-muted);align-self:center">${L('额外格挡(取高不叠加):', 'Extra Block (takes max):')}</span>
              <button type="button" class="tl-mini-btn${toolsState.blockExtra === 0 ? ' is-on' : ''}" data-tl-blk-extra="0">${L('仅先天', 'Innate')}</button>
              <button type="button" class="tl-mini-btn${toolsState.blockExtra === 75 ? ' is-on' : ''}" data-tl-blk-extra="75">${L('赤红被动 75', 'Crimson 75')}</button>
              <button type="button" class="tl-mini-btn${toolsState.blockExtra === 500 ? ' is-on' : ''}" data-tl-blk-extra="500">${L('赤红主动 500', 'Crimson 500')}</button>
              <button type="button" class="tl-mini-btn${toolsState.blockExtra === 1500 ? ' is-on' : ''}" data-tl-blk-extra="1500">${L('赤红主动 1500', 'Crimson 1500')}</button>
            </div>
          </div>

          <div class="tl-arm-ctrl">
            <label for="tl-blk-dr">
              <span>🧪 ${L('额外百分比减伤（如朗姆酒 50%）', 'Extra % Damage Reduction (e.g. Rum 50%)')}</span>
              <strong id="tl-blk-dr-val" style="color:#c4b5fd">${toolsState.blockDmgRed}%</strong>
            </label>
            <input type="range" id="tl-blk-dr" min="0" max="80" step="5" value="${toolsState.blockDmgRed}">
            <div class="tl-arm-presets" style="margin-top:4px">
              <button type="button" class="tl-mini-btn${toolsState.blockDmgRed === 0 ? ' is-on' : ''}" data-tl-blk-dr="0">0%</button>
              <button type="button" class="tl-mini-btn${toolsState.blockDmgRed === 30 ? ' is-on' : ''}" data-tl-blk-dr="30">30%</button>
              <button type="button" class="tl-mini-btn${toolsState.blockDmgRed === 50 ? ' is-on' : ''}" data-tl-blk-dr="50">${L('朗姆酒 50%', 'Rum 50%')}</button>
              <button type="button" class="tl-mini-btn${toolsState.blockDmgRed === 70 ? ' is-on' : ''}" data-tl-blk-dr="70">${L('护身盾 70%', 'Bulwark 70%')}</button>
            </div>
          </div>
        </div>

        <div class="tl-arm-ctrl-grid" style="margin-top:12px">
          <div class="tl-arm-ctrl">
            <label for="tl-blk-hp-num" style="align-items:center">
              <span>❤️ ${L('英雄最大血量 (HP · 可直接输入)', 'Hero Max HP (Direct Input)')}</span>
              <span style="display:inline-flex;align-items:center;gap:4px">
                <input type="number" id="tl-blk-hp-num" class="dc-input tabular" min="1" max="9999999" step="100" inputmode="numeric" value="${toolsState.blockHeroHp}" style="width:104px;height:28px;padding:0 8px;font-size:13px;font-weight:800;text-align:right;color:#fda4af">
                <strong style="color:#fda4af;font-size:12px">HP</strong>
              </span>
            </label>
            <input type="range" id="tl-blk-hp" min="500" max="30000" step="100" value="${Math.min(30000, Math.max(500, toolsState.blockHeroHp))}">
            <div class="tl-arm-presets">
              ${[2000, 4000, 6000, 10000, 20000].map((h) => `<button type="button" class="tl-mini-btn${toolsState.blockHeroHp === h ? ' is-on' : ''}" data-tl-blk-hp="${h}">${h >= 10000 ? `${h / 1000}k` : h}</button>`).join('')}
            </div>
          </div>

          <div class="tl-arm-ctrl">
            <label for="tl-blk-mr">
              <span>🔮 ${L('英雄魔抗（用于投挞机等纯法伤怪）', 'Hero Magic Resist (for Magic Mobs)')}</span>
              <strong id="tl-blk-mr-val" style="color:#e879f9">${toolsState.blockMr}%</strong>
            </label>
            <input type="range" id="tl-blk-mr" min="0" max="85" step="1" value="${toolsState.blockMr}">
            <div class="tl-arm-presets">
              ${[25, 40, 55, 75].map((m) => `<button type="button" class="tl-mini-btn${toolsState.blockMr === m ? ' is-on' : ''}" data-tl-blk-mr="${m}">${m}%</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="flex-between" style="flex-wrap:wrap;gap:10px;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.06)">
          <div class="flex-row" style="gap:6px;flex-wrap:wrap;align-items:center">
            <select id="tl-blk-stage" class="dc-select" style="min-width:170px">
              ${BLOCK_STAGE_OPTS.map((o) => `<option value="${o.val}"${stg === o.val ? ' selected' : ''}>${DC.esc(L(o.zh, o.en))}</option>`).join('')}
            </select>
            <button type="button" class="tl-mini-btn${form === 'normal' ? ' is-on' : ''}" data-tl-blk-form="normal">${L('普通小怪/大怪', 'Normal')}</button>
            <button type="button" class="tl-mini-btn${form === 'elite' ? ' is-on' : ''}" data-tl-blk-form="elite">${L('🔮 邪异版本 (小怪+14级/大怪+4级)', '🔮 Eldritch/Elite (+14/+4 Lv)')}</button>
            <button type="button" class="tl-mini-btn${form === 'both' ? ' is-on' : ''}" data-tl-blk-form="both">${L('全部对比 (普通 vs 邪异)', 'Both')}</button>
            <button type="button" class="tl-mini-btn${toolsState.blockExtraStrong ? ' is-on' : ''}" data-tl-blk-strong="1" title="${L('邪异「致命 (Deadly)」词缀（仅小怪/大怪可随到，Boss 池无此词缀）：全部输出伤害 +25%，在格挡后结算（零伤仍零伤，破盾后掉血 ×1.25）', 'Eldritch Deadly affix (creeps/elites only, NOT in boss pool): +25% total damage outgoing (applied post-block)')}">${L('⚡ 叠加「致命」邪异词缀 (+25% 破盾伤)', '⚡ +25% Deadly Affix')}</button>
          </div>
          <input type="search" id="tl-blk-search" class="dc-input" value="${DC.esc(toolsState.blockSearch)}" placeholder="${L('搜怪物名/关卡/邪异 (如 爆笑 / 3-2 / 阿哈)…', 'Search creep / stage / boss…')}" style="min-width:185px">
        </div>
      </div>

      <div class="tl-arm-kpis">
        <div class="tl-arm-kpi">
          <div class="k">${L('近战先天格挡 (100% 触发)', 'Innate Melee Block (100%)')}</div>
          <div class="v" id="tl-blk-kpi-innate" style="color:#34d399">—</div>
          <div class="s" id="tl-blk-kpi-innate-sub">—</div>
        </div>
        <div class="tl-arm-kpi">
          <div class="k">${L('当前生效格挡（护甲前扣除）', 'Effective Block (Pre-Armor)')}</div>
          <div class="v" id="tl-blk-kpi-eff" style="color:#fde68a">—</div>
          <div class="s" id="tl-blk-kpi-eff-sub">—</div>
        </div>
        <div class="tl-arm-kpi">
          <div class="k">${L('当前完全零伤抗住比例', 'Zero-Damage Tankable')}</div>
          <div class="v" id="tl-blk-kpi-ratio" style="color:#7dd3fc">—</div>
          <div class="s" id="tl-blk-kpi-ratio-sub">—</div>
        </div>
        <div class="tl-arm-kpi">
          <div class="k">${L('会被一刀秒杀的单位', '1-Shot Threats at Current HP')}</div>
          <div class="v" id="tl-blk-kpi-mult" style="color:#fda4af">—</div>
          <div class="s" id="tl-blk-kpi-mult-sub">—</div>
        </div>
      </div>

      <div style="overflow-x:auto;margin-top:12px">
        <table class="tl-arm-table">
          <thead>
            <tr>
              <th>${L('关卡', 'Stage')}</th>
              <th>${L('敌人 / 形态', 'Enemy / Form')}</th>
              <th>${L('敌方原始伤害', 'Enemy Raw DMG')}</th>
              <th>${L('格挡结果判定', 'Block Verdict')}</th>
              <th>${L('实际掉血', 'Actual HP Lost')}</th>
              <th>${L('几下打死', 'Hits to Die')}</th>
              <th>${L('完全零伤所需等级', 'Zero-DMG Hero Lv')}</th>
            </tr>
          </thead>
          <tbody id="tl-blk-tbody"></tbody>
        </table>
      </div>

      <div class="tl-arm-ctrl-box" style="margin-top:14px;font-size:12.5px;color:var(--text-dim);line-height:1.65">
        <strong style="color:#fde68a">💡 ${L('底层源码机制说明（libserver.dylib 实测）：', 'Verified Engine Mechanics (libserver.dylib):')}</strong>
        <ul style="margin:6px 0 0;padding-left:18px">
          <li>${L('<strong>100% 必格挡公式</strong>：<code>10 + (英雄等级 − 1) × (难度 + 1)</code>。注意敌方普攻在难 5 拐点后按 <strong>1/3 减速成长</strong>（每难 +2%），而近战格挡按<strong>全速线性成长</strong>（每难每级 +1），因此<strong>高难（如 N80~N100）反而比中低难更容易完全零伤抗住小怪与精英普攻！</strong>', '<strong>100% Guaranteed Block</strong>: <code>10 + (HeroLv − 1) × (Diff + 1)</code>. Enemy ATK slows to 1/3 scaling after Diff 5 (+2%/diff), while melee block keeps full linear scaling (+1/Lv/diff) — so high-diff melee heroes actually reach 0-DMG tanking easier than mid-diff!')}</li>
          <li>${L('<strong>不叠加，取最高值</strong>：先天格挡与先锋盾 / 赤红甲 / 潮汐海妖外壳之间执行 <code>max()</code> 而非相加；高难近战先天格挡动辄上千，普通先锋盾（50）与赤红被动（75）对近战完全无效。', '<strong>Does NOT stack (takes MAX)</strong>: Innate block takes <code>max(innate, item/skill)</code>, so Vanguard (50) & Crimson passive (75) add zero block once innate block exceeds them.')}</li>
          <li>${L('<strong>邪异敌人（即代码 Elite）攻击力实测机制</strong>：客户端中文里冒紫光掉宝箱的「邪异敌人」就是代码里的 <code>Elite</code>。邪异化时：<strong>大怪/重型/法系怪直接 +4 级</strong>，而<strong>3 种杂兵小怪（硬核段子手/重装步兵/宇宙恐怖）直接 +14 级</strong>（<code>4 + 10</code>），攻击力按 <code>DamageGain × 额外等级</code> 完整增加；<code>modifier_dark_carnival_elite</code> 本身只加血量与体型，不再额外叠攻击倍率。', '<strong>Eldritch / Elite Enemy ATK Scaling</strong>: In game code, Eldritch enemies = <code>Elite</code>. Heavies/casters gain <strong>+4 levels</strong>, while the 3 trash creeps gain <strong>+14 levels</strong> (<code>4 + 10</code>) of full <code>DamageGain</code>. <code>modifier_dark_carnival_elite</code> itself only adds bonus HP & model scale.')}</li>
          <li>${L('<strong>邪异词缀「致命 (Deadly)」与 Boss 池差异</strong>：20 种邪异词缀里唯一直接加普攻输出的是中文叫「致命」（英文 <code>Deadly</code>，内部枚举 <code>ExtraStrong</code>，<code>TOTALDAMAGEOUTGOING +25%</code>），它在 Dota 2 结算里位于<strong>格挡之后</strong>——所以<strong>完全零伤时依然 0 伤</strong>（<code>0 × 1.25 = 0</code>），破盾后实际掉血再 ×1.25。另经 <code>m_mapBossEliteTypes</code> 核实：<strong>6 位幕间 Boss 半血变邪异的白名单里均不包含「致命」</strong>（只会随到电击/燃烧/冻人/大步流星/迅捷/闪亮）。', '<strong>Deadly Affix & Boss Whitelist</strong>: Among all 20 Eldritch affixes, Deadly (internal <code>ExtraStrong</code>) adds <code>+25% TOTALDAMAGEOUTGOING</code> — evaluated AFTER damage block (0-DMG stays 0, leaked DMG ×1.25). Verified in <code>m_mapBossEliteTypes</code>: none of the 6 Act Bosses can roll Deadly.')}</li>
          <li>${L('<strong>哪些怪「完全不吃格挡」？（libserver.dylib 逐个排查）</strong>：① <strong>投挞机 / 气袋小丑 / 众包工人 / 吐槽大师 / 蛙灵术士 / 两栖法师</strong> 这 6 种怪在官方单位表里是 <code>NO_ATTACK</code>（没有普通平 A），全部伤害都走魔法技能，<strong>100% 无视近战格挡与护甲（只吃魔抗）</strong>；② <strong>帕格纳 / 巫妖 / 水人构造体、木偶王本体、隐藏阿哈利姆本体</strong> 也全是 <code>NO_ATTACK</code> 纯技能 Boss（不吃格挡），只有阿哈利姆召唤的傀儡与混蛋盒子是平 A。', '<strong>Which Enemies Bypass Block Completely? (libserver.dylib Verified)</strong>: (1) <strong>Pie Catapult, Whoopie Clown, Ranged Clown, Flamethrower, Frog Mystic, Bubble Frog</strong> are all <code>NO_ATTACK</code> pure-magic spellcasters — they 100% bypass Damage Block & Armor (mitigated by Magic Resist only). (2) <strong>Pugna / Lich / Morphling Automatons, Cogliacci body & Aghanim body</strong> are also <code>NO_ATTACK</code> pure-spell bosses.')}</li>
          <li>${L('<strong>哪些看似技能实则「100% 吃格挡」？</strong>：反编译发现 <strong>噬魂鬼构造体（挥爪/狂暴抓）、斯温构造体（顺劈斩/神之力量大劈）、潮汐构造体（锚击）</strong> 以及 <strong>爆笑小丑（重锤/泰山压顶）、牛蛙（近战重击，远程石头不吃）、狱卒（重击）、滑稽小丑、变形蝌蚪、彼岸触须</strong> 的底层全部调用了 <code>PerformAttack()</code> 瞬发攻击——所以<strong>全部吃近战先天格挡</strong>！', '<strong>Abilities That DO Trigger Melee Block</strong>: Disassembly proves <strong>Lifestealer Swipe/Rage Swipe, Sven Cleaving Strike/God\'s Strength, Tide Anchor Smash</strong>, plus <strong>Giga Clown, Bullfrog Melee Smash (NOT Rock Throw), Gaoler Smash, Giant Clown, Frog Shaman, Tendril of Beyond</strong> all execute <code>PerformAttack()</code> — 100% subject to Melee Damage Block!')}</li>
        </ul>
      </div>
    `;
  }

  function updateMeleeBlockDOM() {
    if (!toolsContainer) return;
    const res = calcBlockRows();
    const { innate, heroHp, mrPct, extraBlk, effBlock, armMult, drMult, takenMult, rows, loaded } = res;
    const setTxt = (sel, txt) => { const el = toolsContainer.querySelector(sel); if (el) el.textContent = txt; };

    const blkDiffNum = toolsContainer.querySelector('#tl-blk-diff-num');
    if (blkDiffNum && document.activeElement !== blkDiffNum) blkDiffNum.value = String(innate.d);
    const blkDiffSlider = toolsContainer.querySelector('#tl-blk-diff');
    if (blkDiffSlider) blkDiffSlider.value = String(Math.min(200, innate.d));
    const blkHpNum = toolsContainer.querySelector('#tl-blk-hp-num');
    if (blkHpNum && document.activeElement !== blkHpNum) blkHpNum.value = String(heroHp);
    const blkHpSlider = toolsContainer.querySelector('#tl-blk-hp');
    if (blkHpSlider) blkHpSlider.value = String(Math.min(30000, Math.max(500, heroHp)));
    setTxt('#tl-blk-lv-val', `Lv ${innate.lv}`);
    setTxt('#tl-blk-arm-val', `${toolsState.blockArmor}`);
    setTxt('#tl-blk-mr-val', `${mrPct}%`);
    setTxt('#tl-blk-dr-val', `${toolsState.blockDmgRed}%`);

    setTxt('#tl-blk-kpi-innate', DC.fmtNum(innate.block));
    setTxt('#tl-blk-kpi-innate-sub', L(`每升 1 级 +${innate.perLv} 格挡 (10 + ${innate.lv - 1}×${innate.perLv})`, `+${innate.perLv}/Lv (10 + ${innate.lv - 1}×${innate.perLv})`));

    setTxt('#tl-blk-kpi-eff', DC.fmtNum(effBlock));
    setTxt('#tl-blk-kpi-eff-sub', extraBlk > innate.block
      ? L(`额外格挡 (${extraBlk}) 覆盖了先天 (${innate.block})`, `Extra block (${extraBlk}) overrides innate (${innate.block})`)
      : (extraBlk > 0
        ? L(`先天 (${innate.block}) 高于额外 (${extraBlk})，按先天生效`, `Innate (${innate.block}) > extra (${extraBlk}), innate applies`)
        : L('100% 触发 · 先扣格挡再算护甲', '100% proc · deducted before armor')));

    const blockableRows = rows.filter((r) => !r.unblockable);
    const unblockCnt = rows.length - blockableRows.length;
    const fullCnt = blockableRows.filter((r) => r.status === 'full').length;
    const partCnt = blockableRows.filter((r) => r.status === 'partial').length;
    const pierceCnt = blockableRows.length - fullCnt - partCnt;
    setTxt('#tl-blk-kpi-ratio', `${fullCnt} / ${blockableRows.length}`);
    setTxt('#tl-blk-kpi-ratio-sub', L(
      `零伤 ${fullCnt} · 半挡 ${partCnt} · 穿盾 ${pierceCnt}${unblockCnt ? ` · 🚫法伤不吃格挡 ${unblockCnt}` : ''}`,
      `0-DMG ${fullCnt} · Partial ${partCnt} · Pierced ${pierceCnt}${unblockCnt ? ` · 🚫Magic ${unblockCnt}` : ''}`
    ));

    const oneShotCnt = rows.filter((r) => r.hitsMin <= 1).length;
    const twoShotCnt = rows.filter((r) => r.hitsMin === 2).length;
    const multEl = toolsContainer.querySelector('#tl-blk-kpi-mult');
    if (multEl) {
      multEl.textContent = oneShotCnt > 0 ? L(`${oneShotCnt} 种秒杀`, `${oneShotCnt} 1-Shots`) : L('0 秒杀 ✅', '0 1-Shots ✅');
      multEl.style.color = oneShotCnt > 0 ? '#fda4af' : '#34d399';
    }
    setTxt('#tl-blk-kpi-mult-sub', L(
      `${DC.fmtNum(heroHp)} HP · 2下带走 ${twoShotCnt} 种 · 物理承伤 ${(takenMult * 100).toFixed(1)}%`,
      `${DC.fmtNum(heroHp)} HP · ${twoShotCnt} 2-shots · Phys ${(takenMult * 100).toFixed(1)}%`
    ));

    const tbody = toolsContainer.querySelector('#tl-blk-tbody');
    if (!tbody) return;
    if (!loaded && toolsState.blockStage !== 'boss') {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-dim);padding:20px">${L('正在加载 36 种关卡小怪与精英数据…', 'Loading 36 creeps & elite scaling data…')}</td></tr>`;
      return;
    }
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-dim);padding:20px">${L('当前筛选下无匹配单位', 'No matching enemies')}</td></tr>`;
      return;
    }

    tbody.innerHTML = rows.map((r) => {
      const kindBadge = r.kind === 'boss'
        ? `<span class="tag-pill" style="background:rgba(244,63,94,0.18);border-color:rgba(244,63,94,0.45);color:#fda4af;font-size:10px">👑 Boss</span>`
        : r.kind === 'boss_add'
        ? `<span class="tag-pill" style="background:rgba(168,85,247,0.18);border-color:rgba(168,85,247,0.45);color:#d8b4fe;font-size:10px">${L('Boss召唤', 'Boss Add')}</span>`
        : r.kind === 'eldritch_trash'
        ? `<span class="tag-pill" style="background:rgba(217,70,239,0.20);border-color:rgba(217,70,239,0.50);color:#f0abfc;font-size:10px">🔮 ${L('邪异·小怪 +14级', 'Eldritch Trash +14')}${r.strongApplied ? ` · ⚡${L('致命', 'Deadly')}` : ''}</span>`
        : r.kind === 'eldritch_heavy'
        ? `<span class="tag-pill" style="background:rgba(168,85,247,0.22);border-color:rgba(192,132,252,0.55);color:#e9d5ff;font-size:10px">🔮 ${L('邪异·大怪 +4级', 'Eldritch +4 Lv')}${r.strongApplied ? ` · ⚡${L('致命', 'Deadly')}` : ''}</span>`
        : r.kind === 'heavy'
        ? `<span class="tag-pill" style="background:rgba(56,189,248,0.15);border-color:rgba(56,189,248,0.4);color:#7dd3fc;font-size:10px">${L('普通·大怪', 'Normal Heavy')}</span>`
        : `<span class="tag-pill" style="font-size:10px">${L('普通·小怪', 'Normal')}</span>`;

      const atkStr = r.atkMin === r.atkMax ? DC.fmtNum(r.atkMax) : `${DC.fmtNum(r.atkMin)}–${DC.fmtNum(r.atkMax)}`;
      let verdictHtml = '';
      let lostHtml = '';
      let reqHtml = '';
      if (r.unblockable) {
        verdictHtml = `<span style="color:#c084fc;font-weight:800">${L('🚫 无视格挡（纯法伤）', '🚫 Unblockable (Magic)')}</span>`;
        lostHtml = `<span class="tabular" style="color:#c084fc;font-weight:700" title="${L(`按当前 ${mrPct}% 魔抗 + 减伤结算，不扣格挡`, `Calc at ${mrPct}% MR + DR, ignores block`)}">${r.actMin === r.actMax ? DC.fmtNum(r.actMax) : `${DC.fmtNum(r.actMin)}–${DC.fmtNum(r.actMax)}`} <small style="opacity:.75">${L('(法)', '(Mag)')}</small></span>`;
        reqHtml = `<span style="color:#94a3b8;font-size:11.5px">${L('不吃格挡 · 靠魔抗/BKB', 'Bypasses Block · Use MR/BKB')}</span>`;
      } else {
        if (r.status === 'full') {
          verdictHtml = `<span style="color:#34d399;font-weight:800">${L('✅ 完全零伤', '✅ 0 DMG')}</span>`;
          lostHtml = `<span class="tabular" style="color:#34d399;font-weight:700">0</span>`;
        } else if (r.status === 'partial') {
          verdictHtml = `<span style="color:#fde68a;font-weight:700">${L('⚠️ 低刀零伤 / 高刀穿盾', '⚠️ Partial')}</span>`;
          lostHtml = `<span class="tabular" style="color:#fde68a;font-weight:700">0–${DC.fmtNum(r.actMax)}</span>`;
        } else {
          verdictHtml = `<span style="color:#fda4af;font-weight:700">${L(`❌ 穿盾 +${DC.fmtNum(r.rawLeakMax)} 原始`, `❌ Leaks +${DC.fmtNum(r.rawLeakMax)}`)}</span>`;
          lostHtml = `<span class="tabular" style="color:#fda4af;font-weight:800">${r.actMin === r.actMax ? DC.fmtNum(r.actMax) : `${DC.fmtNum(r.actMin)}–${DC.fmtNum(r.actMax)}`}</span>`;
        }
        const met = innate.lv >= r.reqLv;
        reqHtml = r.reqLv > 30
          ? `<span class="tabular" style="color:#fda4af">${L(`需 Lv ${r.reqLv} (超上限)`, `Lv ${r.reqLv} (>30)`)}</span>`
          : met
          ? `<span class="tabular" style="color:#34d399;font-weight:700">${L(`Lv ${r.reqLv} 起零伤 ✅`, `Lv ${r.reqLv}+ ✅`)}</span>`
          : `<span class="tabular" style="color:#fde68a;font-weight:700">${L(`需升至 Lv ${r.reqLv} (差${r.reqLv - innate.lv}级)`, `Need Lv ${r.reqLv} (+${r.reqLv - innate.lv})`)}</span>`;
      }

      let hitsHtml = '';
      if (!isFinite(r.hitsMin)) {
        hitsHtml = `<span style="color:#34d399;font-weight:800">∞ ${L('不死', 'Never')}</span>`;
      } else if (r.hitsMin <= 1) {
        hitsHtml = `<span class="tabular" style="color:#fb7185;font-weight:900">💀 ${L('1 下秒杀', '1-Shot!')}</span>`;
      } else if (r.hitsMin === 2) {
        hitsHtml = `<span class="tabular" style="color:#fda4af;font-weight:800">⚠️ ${L('2 下带走', '2 Hits')}</span>`;
      } else if (!isFinite(r.hitsMax)) {
        const col = r.hitsMin <= 5 ? '#fde68a' : '#7dd3fc';
        hitsHtml = `<span class="tabular" style="color:${col};font-weight:700">${L(`最少 ${r.hitsMin} 下`, `${r.hitsMin}+ Hits`)}</span>`;
      } else if (r.hitsMin === r.hitsMax) {
        const col = r.hitsMin <= 5 ? '#fde68a' : (r.hitsMin <= 15 ? '#7dd3fc' : '#34d399');
        hitsHtml = `<span class="tabular" style="color:${col};font-weight:700">${L(`${r.hitsMin} 下`, `${r.hitsMin} Hits`)}</span>`;
      } else {
        const col = r.hitsMin <= 5 ? '#fde68a' : (r.hitsMin <= 15 ? '#7dd3fc' : '#34d399');
        hitsHtml = `<span class="tabular" style="color:${col};font-weight:700">${L(`${r.hitsMin}–${r.hitsMax} 下`, `${r.hitsMin}–${r.hitsMax} Hits`)}</span>`;
      }

      return `
        <tr${r.unblockable ? ' style="opacity:0.86;background:rgba(168,85,247,0.04)"' : ''}>
          <td><span class="tag-pill" style="font-size:11px;font-weight:700">${DC.esc(r.stageCode)}</span></td>
          <td>
            <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
              ${r.icon ? `<img src="${DC.esc(r.icon)}" alt="" style="width:22px;height:22px;border-radius:4px;object-fit:cover;flex-shrink:0" loading="lazy">` : ''}
              <strong>${DC.esc(r.name)}</strong>
              ${kindBadge}
            </div>
            ${r.note ? `<div style="font-size:10.5px;color:var(--text-muted);margin-top:2px">${DC.esc(r.note)}</div>` : ''}
          </td>
          <td class="tabular" style="font-weight:700;color:#fff">${atkStr}</td>
          <td>${verdictHtml}</td>
          <td>${lostHtml}</td>
          <td>${hitsHtml}</td>
          <td>${reqHtml}</td>
        </tr>
      `;
    }).join('');
  }

  function renderCdrAsSubtab() {
    const allHeroes = ((DC.data && Array.isArray(DC.data.heroes)) ? DC.data.heroes : []).slice()
      .sort((a, b) => getHeroDisplayName(a).localeCompare(getHeroDisplayName(b), isZh() ? 'zh' : 'en'));
    return `
      <div class="tl-souv-bar" style="margin-bottom:12px">
        <div>
          <h2 class="display-title text-gold-bright" style="font-size:18px;margin:0">${L('⚡ 冷却缩减 (CDR) 乘法叠加 & 攻速 BAT 阈值计算器', '⚡ Multiplicative CDR & Hero BAT Attack-Speed Threshold Calculator')}</h2>
          <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">${L(
            '精确计算 Dota 2 冷却缩减乘法叠加（判断是否无缝永动）与全 31 英雄真实基础攻击间隔（BAT）下的每秒攻速、每刀间隔与 700 攻速上限边际收益。',
            'Exact Dota 2 multiplicative CDR stacking (checks 100% uptime loops) plus all-31-hero real Base Attack Time (BAT) attacks/sec & 700 AS cap marginal gains.'
          )}</p>
        </div>
      </div>

      <!-- Part A: CDR Multiplicative Stacking -->
      <div class="tl-arm-ctrl-box" style="margin-bottom:14px">
        <div class="flex-between" style="flex-wrap:wrap;gap:8px">
          <strong style="font-size:14px;color:#7dd3fc">⏱️ ${L('1. 冷却缩减 (CDR) 叠加 & 无缝覆盖计算', '1. Multiplicative CDR & Uptime Calculator')}</strong>
          <div class="flex-row" style="gap:5px;flex-wrap:wrap">
            ${CDR_SKILL_PRESETS.map((p) => `<button type="button" class="tl-mini-btn" data-tl-cdr-preset="${p.cd},${p.dur}">${DC.esc(L(p.zh, p.en))}</button>`).join('')}
          </div>
        </div>

        <div class="tl-arm-controls" style="margin:6px 0">
          <div>
            <div class="flex-between" style="font-size:12.5px;margin-bottom:4px">
              <span class="text-dim">${L('技能基础冷却 (秒)', 'Base Cooldown (s)')}</span>
              <strong id="tl-cdr-base-val" class="text-gold tabular">${toolsState.cdrBase}s</strong>
            </div>
            <input type="range" id="tl-cdr-base" class="tl-arm-slider" min="2" max="150" step="1" value="${toolsState.cdrBase}">

            <div class="flex-between" style="font-size:12.5px;margin:8px 0 4px">
              <span class="text-dim">${L('技能持续时间 (秒，算真空期)', 'Buff / Effect Duration (s)')}</span>
              <strong id="tl-cdr-dur-val" class="text-cyan tabular">${toolsState.cdrDur}s</strong>
            </div>
            <input type="range" id="tl-cdr-dur" class="tl-arm-slider" style="accent-color:#38bdf8" min="0" max="30" step="0.5" value="${toolsState.cdrDur}">
          </div>

          <div>
            <div class="flex-between" style="font-size:12.5px;margin-bottom:4px">
              <span class="text-dim">${L('宝石 / 纪念品百分比减 CD (%)', 'Gem / Souvenir CDR (%)')}</span>
              <strong id="tl-cdr-gem-val" class="text-emerald tabular">${toolsState.cdrGemPct}%</strong>
            </div>
            <input type="range" id="tl-cdr-gem" class="tl-arm-slider" style="accent-color:#34d399" min="0" max="65" step="1" value="${toolsState.cdrGemPct}">

            <div class="flex-between" style="font-size:12.5px;margin:8px 0 4px">
              <span class="text-dim">${L('固定秒数减 CD（天赋 / 词条）', 'Flat Cooldown Reduction (s)')}</span>
              <strong id="tl-cdr-flat-val" style="color:#c084fc" class="tabular">-${toolsState.cdrFlatSec}s</strong>
            </div>
            <input type="range" id="tl-cdr-flat" class="tl-arm-slider" style="accent-color:#c084fc" min="0" max="15" step="0.5" value="${toolsState.cdrFlatSec}">
          </div>
        </div>

        <div class="flex-row" style="gap:7px;flex-wrap:wrap;align-items:center">
          <span class="text-muted" style="font-size:12px">${L('叠加来源（迷乱奇境实装数值 · 乘法叠加）：', 'Midway Verified Sources (Multiplicative):')}</span>
          <button type="button" class="tl-mini-btn${toolsState.cdrCog ? ' is-on' : ''}" data-tl-cdr-tog="cdrCog">${toolsState.cdrCog ? '✅' : '⬜'} ${L('⚙️ 齿轮技能 T3 (5%)', '⚙️ Gear Skill T3 (5%)')}</button>
          <button type="button" class="tl-mini-btn${toolsState.cdrOctarine ? ' is-on' : ''}" data-tl-cdr-tog="cdrOctarine">${toolsState.cdrOctarine ? '✅' : '⬜'} <img class="tl-ico-btn" src="art/items/octarine_core.png" alt=""> ${L('🔮 玲珑心 (20%)', '🔮 Octarine Core (20%)')}</button>
          <button type="button" class="tl-mini-btn${toolsState.cdrQuick ? ' is-on' : ''}" data-tl-cdr-tog="cdrQuick">${toolsState.cdrQuick ? '✅' : '⬜'} <img class="tl-ico-btn" src="art/items/quickening_charm.png" alt=""> ${L('⏱️ 加速护符 (12%)', '⏱️ Quickening Charm (12%)')}</button>
          <button type="button" class="tl-mini-btn${toolsState.cdrPrism ? ' is-on' : ''}" data-tl-cdr-tog="cdrPrism">${toolsState.cdrPrism ? '✅' : '⬜'} <img class="tl-ico-btn" src="art/items/spell_prism.png" alt=""> ${L('💎 法术棱镜 (20%)', '💎 Spell Prism (20%)')}</button>
        </div>

        <div class="tl-arm-kpis" style="margin:10px 0 0">
          <div class="tl-arm-kpi">
            <div class="tl-arm-kpi-lbl">${L('乘法总冷却缩减', 'Total Effective CDR')}</div>
            <div class="tl-arm-kpi-val" id="tl-cdr-kpi-pct" style="color:#fde68a">—</div>
            <div class="tl-arm-kpi-sub" id="tl-cdr-kpi-pct-sub">—</div>
          </div>
          <div class="tl-arm-kpi">
            <div class="tl-arm-kpi-lbl">${L('实际冷却时间', 'Final Cooldown')}</div>
            <div class="tl-arm-kpi-val" id="tl-cdr-kpi-cd" style="color:#7dd3fc">—</div>
            <div class="tl-arm-kpi-sub" id="tl-cdr-kpi-cd-sub">—</div>
          </div>
          <div class="tl-arm-kpi">
            <div class="tl-arm-kpi-lbl">${L('真空期 / 覆盖率', 'Downtime / Uptime')}</div>
            <div class="tl-arm-kpi-val" id="tl-cdr-kpi-up" style="color:#34d399">—</div>
            <div class="tl-arm-kpi-sub" id="tl-cdr-kpi-up-sub">—</div>
          </div>
          <div class="tl-arm-kpi">
            <div class="tl-arm-kpi-lbl">${L('施法频率 / 等效 DPS 提升', 'Cast Rate / DPS Boost')}</div>
            <div class="tl-arm-kpi-val" id="tl-cdr-kpi-dps" style="color:#c084fc">—</div>
            <div class="tl-arm-kpi-sub">${L('CDR 越高单点收益越爆炸', 'Hyper-scaling at high CDR')}</div>
          </div>
        </div>
      </div>

      <!-- Part B: Attack Speed & BAT Thresholds -->
      <div class="tl-arm-ctrl-box">
        <div class="flex-between" style="flex-wrap:wrap;gap:8px">
          <strong style="font-size:14px;color:#fde68a">⚔️ ${L('2. 攻速 (AS) & 英雄基础攻击间隔 (BAT) 阈值曲线', '2. Attack Speed & Hero Base Attack Time (BAT) Thresholds')}</strong>
          <div class="flex-row" style="gap:8px;align-items:center">
            <span class="text-muted" style="font-size:12px">${L('选择英雄（自动读取官方 BAT）：', 'Select Hero (Official BAT):')}</span>
            <select id="tl-as-hero" class="dc-input" style="height:32px;font-size:12.5px;min-width:170px">
              ${allHeroes.map((h) => {
                const st = DC.data && DC.data.hero_stats && DC.data.hero_stats[h.slug];
                const bat = st && Number(st.attack_rate) ? Number(st.attack_rate).toFixed(2) : '1.70';
                return `<option value="${DC.esc(h.slug)}"${toolsState.asHeroSlug === h.slug ? ' selected' : ''}>${DC.esc(getHeroDisplayName(h))} (BAT ${bat}s)</option>`;
              }).join('')}
            </select>
          </div>
        </div>

        <div style="margin:6px 0">
          <div class="flex-between" style="font-size:12.5px;margin-bottom:4px">
            <span class="text-dim">${L('面板总攻速（Dota 2 软/硬上限 700）', 'Total Attack Speed (Hard Cap 700)')}</span>
            <strong id="tl-as-val" class="text-gold tabular">${toolsState.asTotal} / 700</strong>
          </div>
          <input type="range" id="tl-as-slider" class="tl-arm-slider" min="100" max="700" step="5" value="${toolsState.asTotal}">
        </div>

        <div class="tl-arm-kpis" style="margin:6px 0 10px">
          <div class="tl-arm-kpi">
            <div class="tl-arm-kpi-lbl">${L('英雄基础攻击间隔 BAT', 'Hero Base Attack Time')}</div>
            <div class="tl-arm-kpi-val" id="tl-as-kpi-bat" style="color:#fff8e1">—</div>
            <div class="tl-arm-kpi-sub">${L('BAT 越低攻速收益越高', 'Lower BAT = faster cap')}</div>
          </div>
          <div class="tl-arm-kpi">
            <div class="tl-arm-kpi-lbl">${L('每秒攻击次数 (APS)', 'Attacks / Second')}</div>
            <div class="tl-arm-kpi-val" id="tl-as-kpi-aps" style="color:#34d399">—</div>
            <div class="tl-arm-kpi-sub" id="tl-as-kpi-aps-sub">—</div>
          </div>
          <div class="tl-arm-kpi">
            <div class="tl-arm-kpi-lbl">${L('每刀攻击间隔', 'Time Between Hits')}</div>
            <div class="tl-arm-kpi-val" id="tl-as-kpi-int" style="color:#7dd3fc">—</div>
            <div class="tl-arm-kpi-sub" id="tl-as-kpi-int-sub">—</div>
          </div>
          <div class="tl-arm-kpi">
            <div class="tl-arm-kpi-lbl">${L('再堆 +50 攻速实际增伤', 'Next +50 AS DPS Gain')}</div>
            <div class="tl-arm-kpi-val" id="tl-as-kpi-marg" style="color:#fde68a">—</div>
            <div class="tl-arm-kpi-sub" id="tl-as-kpi-marg-sub">—</div>
          </div>
        </div>

        <div class="tl-arm-chart-wrap" style="margin-bottom:0">
          <svg id="tl-as-svg" viewBox="0 0 760 220" style="width:100%;min-width:440px;height:auto;display:block" role="img" aria-label="Attack Speed Curve"></svg>
        </div>
      </div>
    `;
  }

  function updateCdrAsDOM() {
    if (!toolsContainer) return;
    const setTxt = (sel, val) => { const e = toolsContainer.querySelector(sel); if (e) e.textContent = val; };

    // 1. CDR Math (Multiplicative)
    const baseCd = Math.max(0.5, Number(toolsState.cdrBase || 13));
    const dur = Math.max(0, Number(toolsState.cdrDur || 0));
    const gemPct = Math.max(0, Math.min(80, Number(toolsState.cdrGemPct || 0))) / 100;
    const flatSec = Math.max(0, Number(toolsState.cdrFlatSec || 0));

    // Official Midway of Madness CDR values (from catalog.json item_numeric_stats):
    // Gear Skill T3 = 5%, Octarine Core = 20%, Quickening Charm = 12%, Spell Prism = 20%
    let mult = 1;
    if (toolsState.cdrCog) mult *= 0.95;
    if (toolsState.cdrOctarine) mult *= 0.80;
    if (toolsState.cdrQuick) mult *= 0.88;
    if (toolsState.cdrPrism) mult *= 0.80;
    mult *= (1 - gemPct);
    const totalCdrPct = (1 - mult) * 100;
    const finalCd = Math.max(0.2, Math.max(0, baseCd - flatSec) * mult);
    const downtime = Math.max(0, finalCd - dur);
    const uptimePct = dur > 0 ? Math.min(100, (dur / finalCd) * 100) : 0;
    const freqMult = baseCd / finalCd;

    setTxt('#tl-cdr-base-val', `${baseCd}s`);
    setTxt('#tl-cdr-dur-val', `${dur}s`);
    setTxt('#tl-cdr-gem-val', `${toolsState.cdrGemPct}%`);
    setTxt('#tl-cdr-flat-val', `-${flatSec}s`);
    setTxt('#tl-cdr-kpi-pct', `${totalCdrPct.toFixed(1)}%`);
    setTxt('#tl-cdr-kpi-pct-sub', `${L('乘法剩余冷却系数', 'Remaining CD mult')} ${(mult * 100).toFixed(1)}%`);
    setTxt('#tl-cdr-kpi-cd', `${finalCd.toFixed(2)}s`);
    setTxt('#tl-cdr-kpi-cd-sub', `${baseCd}s → ${finalCd.toFixed(2)}s (-${(baseCd - finalCd).toFixed(2)}s)`);
    const upEl = toolsContainer.querySelector('#tl-cdr-kpi-up');
    if (upEl) {
      if (dur <= 0) {
        upEl.textContent = '—';
        upEl.style.color = '#94a3b8';
      } else if (downtime <= 0.01) {
        upEl.textContent = L('✅ 无缝永动', '✅ 100% Loop');
        upEl.style.color = '#34d399';
      } else {
        upEl.textContent = `${downtime.toFixed(2)}s`;
        upEl.style.color = downtime <= 2.5 ? '#fde68a' : '#fb7185';
      }
    }
    setTxt('#tl-cdr-kpi-up-sub', dur > 0 ? `${L('覆盖率', 'Uptime')} ${uptimePct.toFixed(1)}%` : L('拖高持续时间可算无缝覆盖', 'Set duration > 0 to check uptime'));
    setTxt('#tl-cdr-kpi-dps', `+${((freqMult - 1) * 100).toFixed(1)}%`);

    // 2. Attack Speed & BAT Math
    const hStat = DC.data && DC.data.hero_stats && DC.data.hero_stats[toolsState.asHeroSlug];
    const bat = hStat && Number(hStat.attack_rate) > 0 ? Number(hStat.attack_rate) : 1.7;
    const as = Math.max(100, Math.min(700, Number(toolsState.asTotal || 350)));
    const aps = (as / 100) / bat;
    const maxAps = (700 / 100) / bat;
    const hitInt = 1 / aps;
    const nextAs = Math.min(700, as + 50);
    const nextGainPct = as >= 700 ? 0 : ((nextAs / as) - 1) * 100;

    setTxt('#tl-as-val', `${as} / 700`);
    setTxt('#tl-as-kpi-bat', `${bat.toFixed(2)}s`);
    setTxt('#tl-as-kpi-aps', `${aps.toFixed(2)} /s`);
    setTxt('#tl-as-kpi-aps-sub', `${L('700 满攻速上限', '700 AS cap')}: ${maxAps.toFixed(2)} /s`);
    setTxt('#tl-as-kpi-int', `${hitInt.toFixed(3)}s`);
    setTxt('#tl-as-kpi-int-sub', `${L('满攻速极限间隔', 'Min interval')}: ${(1 / maxAps).toFixed(3)}s`);
    const margEl = toolsContainer.querySelector('#tl-as-kpi-marg');
    if (margEl) {
      margEl.textContent = as >= 700 ? L('已达上限', 'CAPPED') : `+${nextGainPct.toFixed(1)}%`;
      margEl.style.color = as >= 650 ? '#fb7185' : (nextGainPct >= 14 ? '#34d399' : '#fde68a');
    }
    setTxt('#tl-as-kpi-marg-sub', as >= 700 ? L('⚠️ 700 攻速已封顶，多余攻速零收益', '⚠️ At 700 cap — extra AS gives 0 DPS') : (nextGainPct < 10 ? L('边际递减明显，可转暴击/攻击', 'Diminishing returns — invest in crit/dmg') : L('堆攻速性价比很高', 'Strong DPS gain from AS')));

    // Render APS & Marginal +50 AS SVG Curve
    const svg = toolsContainer.querySelector('#tl-as-svg');
    if (!svg) return;
    const W = 760, H = 220;
    const pad = { l: 54, r: 54, t: 20, b: 32 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    const xOf = (v) => pad.l + ((v - 100) / 600) * pw;
    const yAps = (v) => pad.t + ph * (1 - v / (maxAps * 1.1));
    const yMg = (v) => pad.t + ph * (1 - Math.min(55, v) / 55);
    const makeEl = (tag, attrs, text) => {
      const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const k in attrs) n.setAttribute(k, attrs[k]);
      if (text !== undefined) n.textContent = text;
      return n;
    };
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    [100, 200, 300, 400, 500, 600, 700].forEach((v) => {
      const x = xOf(v);
      svg.appendChild(makeEl('line', { x1: x, y1: pad.t, x2: x, y2: pad.t + ph, stroke: v === 700 ? '#fb7185' : 'rgba(255,255,255,0.08)', 'stroke-dasharray': v === 700 ? '5 3' : '' }));
      svg.appendChild(makeEl('text', { x, y: H - 10, 'text-anchor': 'middle', fill: v === 700 ? '#fda4af' : '#a395ba', 'font-size': '12', 'font-family': 'ui-monospace, monospace' }, `${v}`));
    });
    [1, 2, 3, 4].filter((v) => v <= maxAps * 1.05).forEach((v) => {
      const y = yAps(v);
      svg.appendChild(makeEl('line', { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: 'rgba(255,255,255,0.08)' }));
      svg.appendChild(makeEl('text', { x: pad.l - 8, y: y + 4, 'text-anchor': 'end', fill: '#fde68a', 'font-size': '12', 'font-family': 'ui-monospace, monospace' }, `${v}/s`));
    });
    [10, 25, 50].forEach((p) => {
      svg.appendChild(makeEl('text', { x: W - pad.r + 8, y: yMg(p) + 4, 'text-anchor': 'start', fill: '#38bdf8', 'font-size': '12', 'font-family': 'ui-monospace, monospace' }, `+${p}%`));
    });

    // APS linear curve (gold) + Marginal +50 AS % gain curve (cyan)
    let apsD = '', mgD = '';
    for (let v = 100; v <= 700; v += 10) {
      const cmd = v === 100 ? 'M' : 'L';
      apsD += `${cmd} ${xOf(v).toFixed(1)} ${yAps((v / 100) / bat).toFixed(1)} `;
      const mPct = v >= 700 ? 0 : ((Math.min(700, v + 50) / v) - 1) * 100;
      mgD += `${cmd} ${xOf(v).toFixed(1)} ${yMg(mPct).toFixed(1)} `;
    }
    svg.appendChild(makeEl('path', { d: mgD, fill: 'none', stroke: '#38bdf8', 'stroke-width': '2', 'stroke-dasharray': '5 3', opacity: '0.9' }));
    svg.appendChild(makeEl('path', { d: apsD, fill: 'none', stroke: '#fde68a', 'stroke-width': '3' }));
    svg.appendChild(makeEl('circle', { cx: xOf(as), cy: yAps(aps), r: '6', fill: '#34d399', stroke: '#0c0716', 'stroke-width': '2' }));
    svg.appendChild(makeEl('text', { x: pad.l + 8, y: pad.t + 14, fill: '#fde68a', 'font-size': '11.5', 'font-weight': '700' }, L('━━ 每秒攻击次数 (APS)   ┅┅ 再堆+50攻速增伤%', '━━ Attacks/sec (APS)   ┅┅ Next +50 AS DPS%')));
  }

  function renderEhpSubtab() {
    return `
      <div class="tl-souv-bar" style="margin-bottom:12px">
        <div>
          <h2 class="display-title text-gold-bright" style="font-size:18px;margin:0">${L('🔮 魔抗乘法叠加 & 综合有效血量 (EHP) 防暴毙计算器', '🔮 Multiplicative Magic Resistance & Combined Survival EHP Calculator')}</h2>
          <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">${L(
            '实时计算多件魔抗装乘法叠加、减魔抗增伤，以及血量 + 护甲 + 魔抗 + 闪避 + 船油/激怒减伤的真实有效血量，并自动对比「+1000 血 vs +10 护甲 vs +25% 魔抗」谁最肉！',
            'Exact multiplicative MR stacking, magic shred amplification, combined physical/magic EHP (with evasion & Rum/Enrage), and live "+1000 HP vs +10 Armor vs +25% MR" efficiency comparison.'
          )}</p>
        </div>
      </div>

      <div class="tl-arm-controls">
        <div class="tl-arm-ctrl-box">
          <strong style="font-size:13.5px;color:#c084fc">🔮 ${L('魔抗叠加 & 减魔抗来源', 'Magic Resistance & Shred Sources')}</strong>
          <div class="flex-row" style="gap:6px;flex-wrap:wrap">
            <button type="button" class="tl-mini-btn${toolsState.ehpMrCog ? ' is-on' : ''}" data-tl-ehp-tog="ehpMrCog">${toolsState.ehpMrCog ? '✅' : '⬜'} ${L('⚙️ 齿轮魔抗 (6%)', '⚙️ Gear MR (6%)')}</button>
            <button type="button" class="tl-mini-btn${toolsState.ehpMrPipe ? ' is-on' : ''}" data-tl-ehp-tog="ehpMrPipe">${toolsState.ehpMrPipe ? '✅' : '⬜'} <img class="tl-ico-btn" src="art/items/pipe.png" alt=""> ${L('🪈 洞察烟斗 (28%+8%光环)', '🪈 Pipe (28%+8% aura)')}</button>
            <button type="button" class="tl-mini-btn${toolsState.ehpMrShroud ? ' is-on' : ''}" data-tl-ehp-tog="ehpMrShroud">${toolsState.ehpMrShroud ? '✅' : '⬜'} <img class="tl-ico-btn" src="art/items/force_field.png" alt=""> ${L('🛡️ 秘术师铠甲 (40%+10%光环)', "🛡️ Arcanist's Armor (40%+10%)")}</button>
            <button type="button" class="tl-mini-btn${toolsState.ehpMrGlimmer ? ' is-on' : ''}" data-tl-ehp-tog="ehpMrGlimmer">${toolsState.ehpMrGlimmer ? '✅' : '⬜'} <img class="tl-ico-btn" src="art/items/glimmer_cape.png" alt=""> ${L('✨ 微光披风 (20%)', '✨ Glimmer (20%)')}</button>
            <button type="button" class="tl-mini-btn${toolsState.ehpMrMage ? ' is-on' : ''}" data-tl-ehp-tog="ehpMrMage">${toolsState.ehpMrMage ? '✅' : '⬜'} <img class="tl-ico-btn" src="art/items/mage_slayer.png" alt=""> ${L('🗡️ 法师克星 (18%)', '🗡️ Mage Slayer (18%)')}</button>
          </div>
          <div>
            <div class="flex-between" style="font-size:12px;margin-bottom:3px">
              <span class="text-dim">${L('额外魔抗 / 敌人减魔抗（如 纷争/虚灵 选负值）', 'Extra MR / Magic Shred (negative = shred)')}</span>
              <strong id="tl-ehp-mrdelta-val" class="tabular" style="color:#c084fc">${toolsState.ehpMrDelta}%</strong>
            </div>
            <input type="range" id="tl-ehp-mrdelta" class="tl-arm-slider" style="accent-color:#c084fc" min="-60" max="60" step="5" value="${toolsState.ehpMrDelta}">
          </div>
          <div>
            <div class="flex-between" style="font-size:12px;margin-bottom:3px">
              <span class="text-dim">${L('额外总减伤%（船油 50% / 激怒 80% / 甲盾 70%）', 'Flat Damage Reduction% (Rum 50% / Enrage 80%)')}</span>
              <strong id="tl-ehp-dr-val" class="tabular text-cyan">${toolsState.ehpDmgRed}%</strong>
            </div>
            <input type="range" id="tl-ehp-dr" class="tl-arm-slider" style="accent-color:#38bdf8" min="0" max="85" step="5" value="${toolsState.ehpDmgRed}">
            <div class="flex-row" style="gap:5px;flex-wrap:wrap;margin-top:5px">
              <button type="button" class="tl-mini-btn" data-tl-ehp-dr="0">${L('无减伤 0%', 'None 0%')}</button>
              <button type="button" class="tl-mini-btn" data-tl-ehp-dr="50">${L('⚓ 昆卡船油 50%', '⚓ Ghostship 50%')}</button>
              <button type="button" class="tl-mini-btn" data-tl-ehp-dr="70">${L('🛡️ 玛尔斯甲盾 70%', '🛡️ Bulwark 70%')}</button>
              <button type="button" class="tl-mini-btn" data-tl-ehp-dr="80">${L('🐻 拍拍激怒 80%', '🐻 Enrage 80%')}</button>
            </div>
          </div>
        </div>

        <div class="tl-arm-ctrl-box">
          <strong style="font-size:13.5px;color:#fde68a">❤️ ${L('面板生存属性', 'Hero Survival Stats')}</strong>
          <div>
            <div class="flex-between" style="font-size:12px;margin-bottom:3px;align-items:center">
              <span class="text-dim">${L('最大生命值 (HP · 可直输)', 'Max Health (HP · Direct Input)')}</span>
              <input type="number" id="tl-ehp-hp-num" class="dc-input tabular" min="100" max="9999999" step="250" inputmode="numeric" value="${toolsState.ehpHp}" style="width:104px;height:26px;padding:0 7px;font-size:12.5px;font-weight:800;text-align:right;color:#34d399">
            </div>
            <input type="range" id="tl-ehp-hp" class="tl-arm-slider" style="accent-color:#34d399" min="1000" max="30000" step="250" value="${Math.min(30000, Math.max(1000, toolsState.ehpHp))}">
          </div>
          <div>
            <div class="flex-between" style="font-size:12px;margin-bottom:3px">
              <span class="text-dim">${L('面板护甲 (Armor)', 'Armor')}</span>
              <strong id="tl-ehp-arm-val" class="text-gold tabular">+${toolsState.ehpArmor}</strong>
            </div>
            <input type="range" id="tl-ehp-arm" class="tl-arm-slider" min="0" max="90" step="1" value="${toolsState.ehpArmor}">
          </div>
          <div>
            <div class="flex-between" style="font-size:12px;margin-bottom:3px">
              <span class="text-dim">${L('闪避率 (Evasion%)', 'Evasion (%)')}</span>
              <strong id="tl-ehp-eva-val" class="text-cyan tabular">${toolsState.ehpEvasion}%</strong>
            </div>
            <input type="range" id="tl-ehp-eva" class="tl-arm-slider" style="accent-color:#38bdf8" min="0" max="80" step="5" value="${toolsState.ehpEvasion}">
          </div>
        </div>
      </div>

      <div class="tl-arm-kpis">
        <div class="tl-arm-kpi">
          <div class="tl-arm-kpi-lbl">${L('乘法叠加总魔抗', 'Total Magic Resistance')}</div>
          <div class="tl-arm-kpi-val" id="tl-ehp-kpi-mr" style="color:#c084fc">—</div>
          <div class="tl-arm-kpi-sub" id="tl-ehp-kpi-mr-sub">—</div>
        </div>
        <div class="tl-arm-kpi">
          <div class="tl-arm-kpi-lbl">${L('物理有效血量 (含减伤)', 'Physical EHP')}</div>
          <div class="tl-arm-kpi-val" id="tl-ehp-kpi-pehp" style="color:#fde68a">—</div>
          <div class="tl-arm-kpi-sub" id="tl-ehp-kpi-pehp-sub">—</div>
        </div>
        <div class="tl-arm-kpi">
          <div class="tl-arm-kpi-lbl">${L('含闪避期望物理 EHP', 'Phys EHP (with Evasion)')}</div>
          <div class="tl-arm-kpi-val" id="tl-ehp-kpi-eehp" style="color:#34d399">—</div>
          <div class="tl-arm-kpi-sub" id="tl-ehp-kpi-eehp-sub">—</div>
        </div>
        <div class="tl-arm-kpi">
          <div class="tl-arm-kpi-lbl">${L('魔法有效血量 (含减伤)', 'Magic EHP')}</div>
          <div class="tl-arm-kpi-val" id="tl-ehp-kpi-mehp" style="color:#7dd3fc">—</div>
          <div class="tl-arm-kpi-sub" id="tl-ehp-kpi-mehp-sub">—</div>
        </div>
      </div>

      <div style="margin-bottom:8px;font-size:13px;font-weight:800;color:#fde68a">🏆 ${L('下一件买什么最肉？（以当前面板为基准实时对比）', 'Best Next Defensive Upgrade (Live Comparison)')}</div>
      <div class="tl-ehp-cmp-row" id="tl-ehp-cmp-row"></div>
    `;
  }

  function updateEhpDOM() {
    if (!toolsContainer) return;
    const setTxt = (sel, val) => { const e = toolsContainer.querySelector(sel); if (e) e.textContent = val; };

    const hp = Number(toolsState.ehpHp || 5000);
    const arm = Number(toolsState.ehpArmor || 25);
    const eva = Math.min(85, Math.max(0, Number(toolsState.ehpEvasion || 0))) / 100;
    const dr = Math.min(90, Math.max(0, Number(toolsState.ehpDmgRed || 0))) / 100;
    const drMult = 1 - dr;

    // Multiplicative MR stacking: taken = Π(1 - r_i)
    // Official Midway of Madness values (catalog.json item_numeric_stats & desc):
    // Gear MR = 6%, Pipe = 28% + 8% aura, Arcanist's Armor = 40% + 10% aura, Glimmer = 20%, Mage Slayer = 18%
    let mTaken = 1 - (Number(toolsState.ehpBaseMr || 25) / 100);
    if (toolsState.ehpMrCog) mTaken *= (1 - 0.06);
    if (toolsState.ehpMrPipe) mTaken *= (1 - 0.28) * (1 - 0.08);
    if (toolsState.ehpMrShroud) mTaken *= (1 - 0.40) * (1 - 0.10);
    if (toolsState.ehpMrGlimmer) mTaken *= (1 - 0.20);
    if (toolsState.ehpMrMage) mTaken *= (1 - 0.18);
    const deltaMr = Number(toolsState.ehpMrDelta || 0) / 100;
    mTaken *= (1 - deltaMr);
    mTaken = Math.max(0.05, mTaken);
    const totalMrPct = (1 - mTaken) * 100;

    const physTaken = armorDmgMult(arm) * drMult;
    const magicTaken = mTaken * drMult;
    const physEhp = hp / physTaken;
    const evaEhp = physEhp / (1 - eva);
    const magicEhp = hp / magicTaken;

    const hpNumEl = toolsContainer.querySelector('#tl-ehp-hp-num');
    if (hpNumEl && document.activeElement !== hpNumEl) hpNumEl.value = String(hp);
    const hpSliderEl = toolsContainer.querySelector('#tl-ehp-hp');
    if (hpSliderEl) hpSliderEl.value = String(Math.min(30000, Math.max(1000, hp)));
    setTxt('#tl-ehp-arm-val', `+${arm}`);
    setTxt('#tl-ehp-eva-val', `${Math.round(eva * 100)}%`);
    setTxt('#tl-ehp-mrdelta-val', `${toolsState.ehpMrDelta > 0 ? '+' : ''}${toolsState.ehpMrDelta}%`);
    setTxt('#tl-ehp-dr-val', `${Math.round(dr * 100)}%`);

    setTxt('#tl-ehp-kpi-mr', `${totalMrPct.toFixed(1)}%`);
    setTxt('#tl-ehp-kpi-mr-sub', `${L('魔法承伤系数', 'Magic taken')} ${(mTaken * 100).toFixed(1)}%`);
    setTxt('#tl-ehp-kpi-pehp', DC.fmtNum(Math.round(physEhp)));
    setTxt('#tl-ehp-kpi-pehp-sub', `${L('物抗', 'Phys Red')} ${((1 - armorDmgMult(arm)) * 100).toFixed(1)}%`);
    setTxt('#tl-ehp-kpi-eehp', DC.fmtNum(Math.round(evaEhp)));
    setTxt('#tl-ehp-kpi-eehp-sub', `${L('闪避等效坦度', 'Evasion boost')} ×${(1 / (1 - eva)).toFixed(2)}`);
    setTxt('#tl-ehp-kpi-mehp', DC.fmtNum(Math.round(magicEhp)));
    setTxt('#tl-ehp-kpi-mehp-sub', `${L('含减伤魔法承伤', 'Net magic taken')} ${(magicTaken * 100).toFixed(1)}%`);

    // Compare 3 upgrades: +1000 HP vs +10 Armor vs +25% Magic Resist
    const gHpPhys = ((hp + 1000) / hp - 1) * 100;
    const gHpMag = gHpPhys;
    const gArmPhys = (armorDmgMult(arm) / armorDmgMult(arm + 10) - 1) * 100;
    const gMrMag = (1 / (1 - 0.25) - 1) * 100; // Always +33.3% magic EHP due to multiplicative stacking!

    const cmpRow = toolsContainer.querySelector('#tl-ehp-cmp-row');
    if (cmpRow) {
      const opts = [
        {
          title: L('❤️ 买 +1,000 血量（如 龙心/散华/极限球）', '❤️ Buy +1,000 HP'),
          physPct: gHpPhys, magPct: gHpMag,
          score: gHpPhys + gHpMag,
          note: L('同时防物理 + 魔法 + 纯粹伤害，血少时最优先', 'Boosts Phys + Magic + Pure survival equally'),
        },
        {
          title: L('🛡️ 买 +10 护甲（如 强袭/希瓦/板甲）', '🛡️ Buy +10 Armor'),
          physPct: gArmPhys, magPct: 0,
          score: gArmPhys,
          note: L(`物理 EHP 提升 +${gArmPhys.toFixed(1)}%（护甲越低收益越大）`, `Phys EHP +${gArmPhys.toFixed(1)}% (best when armor is low)`),
        },
        {
          title: L('🔮 买 +25% 魔抗（如 烟斗/欺诈师斗篷/微光）', '🔮 Buy +25% Magic Resist'),
          physPct: 0, magPct: gMrMag,
          score: gMrMag,
          note: L('因乘法叠加，任何时候买 25% 魔抗都稳定 +33.3% 魔法 EHP！', 'Multiplicative stacking always gives +33.3% Magic EHP!'),
        },
      ];
      const bestScore = Math.max(...opts.map((o) => o.score));
      cmpRow.innerHTML = opts.map((o) => `
        <div class="tl-ehp-cmp-card${o.score === bestScore ? ' is-best' : ''}">
          <div style="font-size:13px;font-weight:800;color:#fff8e1">${DC.esc(o.title)}</div>
          <div class="flex-row" style="gap:10px;margin:6px 0;font-size:12.5px;font-weight:800">
            <span style="color:#fde68a">${L('物理', 'Phys')} +${o.physPct.toFixed(1)}%</span>
            <span style="color:#7dd3fc">${L('魔法', 'Magic')} +${o.magPct.toFixed(1)}%</span>
          </div>
          <div class="text-dim" style="font-size:11.5px">${DC.esc(o.note)}</div>
        </div>
      `).join('');
    }
  }

  function getKillTargetsAtDiff(diffN) {
    const cm = calcCreepDiffMult(diffN);
    const list = ELDRITCH_STAGES.map((e) => ({
      id: e.key,
      group: 'eldritch',
      zh: `邪异/精英怪 · ${e.code}`,
      en: `Eldritch / Elite · ${e.code}`,
      hp: Math.round(e.baseFloor * cm.hpMult),
      armor: e.armor,
      mr: e.mr,
      hpMult: cm.hpMult,
      icon: e.stg <= 3 ? 'art/creeps/clown_melee.png' : 'art/creeps/clown_giga.png',
    }));

    const bestiary = (DC.data && Array.isArray(DC.data.bestiary)) ? DC.data.bestiary : [];
    const bossPick = ['cogliacci', 'cogliacci_transformed', 'aghanim'];
    for (const bid of bossPick) {
      const b = bestiary.find((x) => x.id === bid);
      if (b && typeof DC.calcBossStatsAtDiff === 'function') {
        const bs = DC.calcBossStatsAtDiff(b, diffN);
        list.push({
          id: `boss_${bid}`,
          group: 'boss',
          zh: bid === 'cogliacci' ? '👑 木偶王（一阶段）' : (bid === 'cogliacci_transformed' ? '🔥 木偶王（二阶段真身）' : '🌌 阿哈利姆（隐藏终局）'),
          en: bid === 'cogliacci' ? '👑 Cogliacci (Phase 1)' : (bid === 'cogliacci_transformed' ? '🔥 Cogliacci (Phase 2)' : '🌌 Aghanim (Secret Boss)'),
          hp: bs.hp,
          armor: Number(bs.armor.toFixed(1)),
          mr: Number(bs.mr.toFixed(1)),
          hpMult: bs.hpMult,
          icon: bid === 'cogliacci' ? 'art/bosses/cogliacci.png' : (bid === 'cogliacci_transformed' ? 'art/bosses/cogliacci_alt.png' : 'art/bosses/aghanim.png'),
        });
      }
    }
    return list;
  }

  function renderKillSubtab() {
    const d = Math.max(1, Math.min(999, Math.round(Number(toolsState.killDiff || 98))));
    toolsState.killDiff = d;
    const targets = getKillTargetsAtDiff(d);
    const active = targets.find((t) => t.id === toolsState.killTarget) || targets[2] || targets[0];
    return `
      <div class="tl-souv-bar" style="margin-bottom:12px">
        <div>
          <h2 class="display-title text-gold-bright" style="font-size:18px;margin:0">${L('💀 难 N 邪异怪 & Boss 血量 / 斩杀线速算器', '💀 Diff-N Eldritch Mob & Boss HP / One-Shot Kill Calculator')}</h2>
          <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">${L(
            '采用本站官方 .dem 实证 ±1 血精度公式（难2–5 +9%/级，难6+ +3%/级；Boss 护甲上限 150 / 魔抗上限 90%），输入你的单刀爆发立刻算出能否一刀秒邪异怪或几刀击杀木偶王！',
            'Powered by our .dem-verified (±1 HP) Midway scaling formula (Diff 2–5 +9%/lv, Diff 6+ +3%/lv; Boss cap 150 Armor / 90% MR) — check if your burst one-shots Eldritch mobs or how many hits Bosses take.'
          )}</p>
        </div>
      </div>

      <div class="tl-arm-controls">
        <div class="tl-arm-ctrl-box">
          <div class="flex-between">
            <strong style="font-size:13px;color:#fde68a">🔥 ${L('挑战难度 (1 – 999 可直输)', 'Difficulty Level (1 – 999)')}</strong>
            <span style="display:inline-flex;align-items:center;gap:5px">
              <strong style="color:#fde68a;font-size:12.5px">${L('难', 'Diff')}</strong>
              <input type="number" id="tl-kill-diff-num" class="dc-input tabular" min="1" max="999" step="1" inputmode="numeric" value="${d}" style="width:76px;height:28px;padding:0 8px;font-size:13px;font-weight:800;text-align:right;color:#fde68a">
            </span>
          </div>
          <input type="range" id="tl-kill-diff" class="tl-arm-slider" min="1" max="200" step="1" value="${Math.min(200, d)}">
          <div class="flex-row" style="gap:5px;flex-wrap:wrap">
            ${[5, 20, 50, 80, 100, 150, 200].map((lv) => `<button type="button" class="tl-mini-btn${d === lv ? ' is-on' : ''}" data-tl-kill-diff="${lv}">${L(`难 ${lv}`, `Diff ${lv}`)}</button>`).join('')}
          </div>
          <div style="margin-top:4px">
            <div class="text-muted" style="font-size:11.5px;margin-bottom:4px">${L('选择测算目标：', 'Target Enemy:')}</div>
            <select id="tl-kill-target" class="dc-input" style="width:100%;height:34px;font-size:12.5px">
              ${targets.map((t) => `<option value="${DC.esc(t.id)}"${active && active.id === t.id ? ' selected' : ''}>${DC.esc(L(t.zh, t.en))} — ${DC.fmtNum(t.hp)} HP</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="tl-arm-ctrl-box">
          <div class="flex-between">
            <strong style="font-size:13px;color:#6ee7b7">⚔️ ${L('你的单次爆发 / 每刀原始伤害', 'Your Raw Burst / Per-Hit Damage')}</strong>
            <input type="number" id="tl-kill-burst-num" class="dc-input tabular" min="100" max="10000000" step="1000" value="${toolsState.killBurst}" style="width:120px;height:30px;font-size:13px;font-weight:800;text-align:right">
          </div>
          <input type="range" id="tl-kill-burst" class="tl-arm-slider" style="accent-color:#34d399" min="1000" max="300000" step="1000" value="${Math.min(300000, toolsState.killBurst)}">
          <div class="flex-between" style="flex-wrap:wrap;gap:6px">
            <div class="flex-row" style="gap:5px">
              <button type="button" class="tl-mini-btn${toolsState.killDmgType === 'phys' ? ' is-on' : ''}" data-tl-kill-type="phys">⚔️ ${L('物理', 'Physical')}</button>
              <button type="button" class="tl-mini-btn${toolsState.killDmgType === 'magic' ? ' is-on' : ''}" data-tl-kill-type="magic">🔮 ${L('魔法', 'Magic')}</button>
              <button type="button" class="tl-mini-btn${toolsState.killDmgType === 'pure' ? ' is-on' : ''}" data-tl-kill-type="pure">✨ ${L('纯粹', 'Pure')}</button>
            </div>
            <span class="text-muted" style="font-size:11.5px">${L('穿透/减抗：', 'Shred:')} <strong id="tl-kill-shred-val" class="text-cyan">${toolsState.killShred}</strong></span>
          </div>
          <input type="range" id="tl-kill-shred" class="tl-arm-slider" style="accent-color:#38bdf8" min="0" max="60" step="1" value="${toolsState.killShred}">
        </div>
      </div>

      <div id="tl-kill-verdict" class="tl-kill-verdict"></div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>${L('关卡 / 目标', 'Stage / Target')}</th>
              <th>${L('精确血量 (HP)', 'Exact HP')}</th>
              <th>${L('护甲 / 魔抗', 'Armor / MR')}</th>
              <th>${L('满血一刀斩杀线（原始伤）', '1-Shot Raw Dmg Needed')}</th>
              <th>${L('当前爆发需几刀', 'Hits Needed')}</th>
            </tr>
          </thead>
          <tbody id="tl-kill-tbody"></tbody>
        </table>
      </div>
    `;
  }

  function updateKillDOM() {
    if (!toolsContainer) return;
    const d = Math.max(1, Math.min(999, Math.round(Number(toolsState.killDiff || 98))));
    toolsState.killDiff = d;
    const targets = getKillTargetsAtDiff(d);
    const active = targets.find((t) => t.id === toolsState.killTarget) || targets[2] || targets[0];
    const burst = Math.max(1, Number(toolsState.killBurst || 50000));
    const dtype = toolsState.killDmgType || 'phys';
    const shred = Math.max(0, Number(toolsState.killShred || 0));

    const calcFor = (t) => {
      let mult = 1;
      if (dtype === 'phys') {
        mult = armorDmgMult(t.armor - shred);
      } else if (dtype === 'magic') {
        // Exact Dota 2 multiplicative Magic Resistance reduction:
        // taken = (1 - baseMR) * (1 + shred%)  (e.g. 90% Boss MR with -25% shred = 0.10 * 1.25 = 0.125, NOT 0.35!)
        const baseTaken = Math.max(0.05, 1 - t.mr / 100);
        mult = Math.max(0.05, baseTaken * (1 + shred / 100));
      }
      const actualHit = burst * mult;
      const hits = Math.ceil(t.hp / Math.max(1, actualHit));
      const oneShotRaw = Math.ceil(t.hp / Math.max(0.05, mult));
      const pctPerHit = (actualHit / t.hp) * 100;
      return { mult, actualHit, hits, oneShotRaw, pctPerHit };
    };

    const setTxt = (sel, val) => { const e = toolsContainer.querySelector(sel); if (e) e.textContent = val; };
    const killDiffNumEl = toolsContainer.querySelector('#tl-kill-diff-num');
    if (killDiffNumEl && document.activeElement !== killDiffNumEl) killDiffNumEl.value = String(d);
    const killDiffSliderEl = toolsContainer.querySelector('#tl-kill-diff');
    if (killDiffSliderEl) killDiffSliderEl.value = String(Math.min(200, d));
    setTxt('#tl-kill-shred-val', dtype === 'phys' ? `-${shred} ${L('甲', 'Arm')}` : (dtype === 'magic' ? `-${shred}% ${L('魔抗', 'MR')}` : L('纯粹无视双抗', 'Ignores Armor/MR')));

    // Sync target dropdown labels with live HP at Diff N
    const sel = toolsContainer.querySelector('#tl-kill-target');
    if (sel) {
      Array.from(sel.options).forEach((opt) => {
        const t = targets.find((x) => x.id === opt.value);
        if (t) opt.textContent = `${L(t.zh, t.en)} — ${DC.fmtNum(t.hp)} HP`;
      });
    }

    if (active) {
      const r = calcFor(active);
      const vBox = toolsContainer.querySelector('#tl-kill-verdict');
      if (vBox) {
        vBox.classList.toggle('is-oneshot', r.hits <= 1);
        const typeLbl = dtype === 'phys' ? L('物理', 'Phys') : (dtype === 'magic' ? L('魔法', 'Magic') : L('纯粹', 'Pure'));
        vBox.innerHTML = `
          <div class="flex-between" style="flex-wrap:wrap;gap:10px">
            <div>
              <div style="font-size:16px;font-weight:900;color:${r.hits <= 1 ? '#6ee7b7' : '#fef08a'}">
                ${r.hits <= 1
                  ? L(`✅ 一刀秒杀【难${d} · ${active.zh}】！（实际伤 ${DC.fmtNum(Math.round(r.actualHit))} / 血量 ${DC.fmtNum(active.hp)}）`, `✅ ONE-SHOT on Diff ${d} ${active.en}! (${DC.fmtNum(Math.round(r.actualHit))} vs ${DC.fmtNum(active.hp)} HP)`)
                  : L(`⚔️ 击杀【难${d} · ${active.zh}】需 ${r.hits} 刀（每刀打 ${DC.fmtNum(Math.round(r.actualHit))} = ${r.pctPerHit.toFixed(1)}% 血）`, `⚔️ ${r.hits} Hits to Kill Diff ${d} ${active.en} (${DC.fmtNum(Math.round(r.actualHit))}/hit = ${r.pctPerHit.toFixed(1)}% HP)`)}
              </div>
              <div class="text-dim" style="font-size:12px;margin-top:4px">
                ${L(
                  `目标属性：<strong>${DC.fmtNum(active.hp)} HP</strong> · 护甲 <strong>${active.armor}</strong> · 魔抗 <strong>${active.mr}%</strong> · ${typeLbl}承伤系数 <strong>${(r.mult * 100).toFixed(1)}%</strong> · 满血一刀斩杀线需原始伤害 <strong style="color:#fde68a">${DC.fmtNum(r.oneShotRaw)}</strong>`,
                  `Target: <strong>${DC.fmtNum(active.hp)} HP</strong> · Armor <strong>${active.armor}</strong> · MR <strong>${active.mr}%</strong> · ${typeLbl} mult <strong>${(r.mult * 100).toFixed(1)}%</strong> · Raw 1-shot threshold: <strong style="color:#fde68a">${DC.fmtNum(r.oneShotRaw)}</strong>`
                )}
              </div>
            </div>
          </div>
        `;
      }
    }

    const tbody = toolsContainer.querySelector('#tl-kill-tbody');
    if (tbody) {
      tbody.innerHTML = targets.map((t) => {
        const r = calcFor(t);
        const isAct = active && active.id === t.id;
        return `
          <tr style="${isAct ? 'background:rgba(250,204,21,0.09)' : ''}">
            <td>
              <div style="display:flex;align-items:center;gap:8px">
                ${t.icon ? `<img src="${DC.esc(t.icon)}" alt="" style="width:22px;height:22px;border-radius:5px;object-fit:cover;flex-shrink:0;border:1px solid rgba(229,193,107,0.3)" loading="lazy">` : ''}
                <strong>${DC.esc(L(t.zh, t.en))}</strong>
              </div>
            </td>
            <td class="tabular" style="color:#fde68a;font-weight:800">${DC.fmtNum(t.hp)}</td>
            <td class="tabular">${t.armor} / ${t.mr}%</td>
            <td class="tabular" style="color:#7dd3fc;font-weight:700">${DC.fmtNum(r.oneShotRaw)}</td>
            <td class="tabular" style="font-weight:800;color:${r.hits <= 1 ? '#34d399' : (r.hits <= 3 ? '#fde68a' : '#fda4af')}">${r.hits <= 1 ? L('✅ 1刀秒', '✅ 1-Shot') : L(`${r.hits} 刀`, `${r.hits} hits`)}</td>
          </tr>
        `;
      }).join('');
    }
  }

  function renderArmorTab() {
    const cm = toolsState.calcSubMode || 'armor';
    if (cm === 'block') {
      return `<div class="theater-frame card-pad">${renderMeleeBlockSubtab()}</div>`;
    }
    if (cm === 'cdr') {
      return `<div class="theater-frame card-pad">${renderCdrAsSubtab()}</div>`;
    }
    if (cm === 'ehp') {
      return `<div class="theater-frame card-pad">${renderEhpSubtab()}</div>`;
    }
    if (cm === 'kill') {
      return `<div class="theater-frame card-pad">${renderKillSubtab()}</div>`;
    }

    const a0 = toolsState.armorBase;
    const red = toolsState.armorMinus;
    return `
      <div class="theater-frame card-pad">
        <div class="tl-souv-bar" style="margin-bottom:14px">
          <div>
            <h2 class="display-title text-gold-bright" style="font-size:18px;margin:0">${L('🛡️ Dota 2 减甲增伤曲线 & 边际收益计算器', '🛡️ Dota 2 Armor Reduction & Physical DPS Curve Calculator')}</h2>
            <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">${L(
              '基于 Dota 2 现行官方公式 <code>1 − 0.06A / (1 + 0.06|A|)</code>：拖动滑块或点预设装备，直观查看正甲破甲收益、负甲递减拐点与理论 2.00× 封顶上限。',
              'Powered by the official Dota 2 armor formula <code>1 − 0.06A / (1 + 0.06|A|)</code>: drag sliders or click item presets to inspect positive-armor shredding, negative-armor diminishing returns & the 2.00× cap.'
            )}</p>
          </div>
          <div class="flex-row" style="gap:8px;flex-wrap:wrap">
            <span class="tag-pill text-gold" style="font-size:12px">${L('0甲峰值 +6.0%/甲 · 负甲上限 2.00×', 'Peak at 0 Armor (+6.0%/pt) · Cap 2.00×')}</span>
            <button type="button" class="btn-ghost btn-xs" id="tl-arm-share">🔗 ${L('复制配置链接', 'Copy Share Link')}</button>
          </div>
        </div>

        <div class="tl-arm-controls">
          <div class="tl-arm-ctrl-box">
            <div class="flex-between" style="align-items:center">
              <strong style="font-size:13px;color:#fde68a">🎯 ${L('目标基础护甲 (0–150 可直输)', 'Target Base Armor (0–150)')}</strong>
              <input type="number" id="tl-arm-base-num" class="dc-input tabular" min="0" max="150" step="1" inputmode="numeric" value="${a0}" style="width:72px;height:26px;padding:0 7px;font-size:13px;font-weight:800;text-align:right;color:#fde68a">
            </div>
            <input type="range" id="tl-arm-base" class="tl-arm-slider" min="0" max="150" step="1" value="${a0}">
            <div class="flex-row" style="gap:6px;flex-wrap:wrap">
              ${ARMOR_TARGET_PRESETS.map((p) => `<button type="button" class="tl-mini-btn${a0 === p.val ? ' is-on' : ''}" data-tl-arm-base="${p.val}">${DC.esc(L(p.zh, p.en))}</button>`).join('')}
            </div>
          </div>

          <div class="tl-arm-ctrl-box">
            <div class="flex-between">
              <strong style="font-size:13px;color:#6ee7b7">⚔️ ${L('你的总减甲量', 'Total Armor Reduction')}</strong>
              <div class="flex-row" style="gap:6px">
                <span id="tl-arm-minus-val" class="tag-pill text-emerald tabular" style="font-size:13px;font-weight:800">-${red}</span>
                <button type="button" class="tl-mini-btn" id="tl-arm-reset-minus">${L('清零', 'Reset')}</button>
              </div>
            </div>
            <input type="range" id="tl-arm-minus" class="tl-arm-slider" style="accent-color:#34d399" min="0" max="80" step="1" value="${red}">
            <div class="flex-row" style="gap:5px;flex-wrap:wrap">
              ${ARMOR_REDUCTION_ADDONS.map((p) => `<button type="button" class="tl-mini-btn" data-tl-arm-add="${p.delta}" title="${DC.esc(L('点击叠加减甲', 'Click to add reduction'))}">${p.icon ? `<img class="tl-ico-btn" src="${DC.esc(p.icon)}" alt="">` : ''}+ ${DC.esc(L(p.zh, p.en))}</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="tl-arm-kpis">
          <div class="tl-arm-kpi">
            <div class="tl-arm-kpi-lbl">${L('最终护甲变化', 'Final Armor')}</div>
            <div class="tl-arm-kpi-val" id="tl-arm-kpi-final" style="color:#fff8e1">—</div>
            <div class="tl-arm-kpi-sub" id="tl-arm-kpi-final-sub">—</div>
          </div>
          <div class="tl-arm-kpi">
            <div class="tl-arm-kpi-lbl">${L('物理承伤倍率', 'Phys Damage Taken')}</div>
            <div class="tl-arm-kpi-val" id="tl-arm-kpi-mult" style="color:#fde68a">—</div>
            <div class="tl-arm-kpi-sub" id="tl-arm-kpi-mult-sub">—</div>
          </div>
          <div class="tl-arm-kpi" style="border-color:rgba(52,211,153,0.42);background:linear-gradient(135deg,rgba(16,185,129,0.14),rgba(12,8,22,0.9))">
            <div class="tl-arm-kpi-lbl">${L('实际物理 DPS 提升', 'Actual Physical DPS Gain')}</div>
            <div class="tl-arm-kpi-val" id="tl-arm-kpi-dps" style="color:#34d399">—</div>
            <div class="tl-arm-kpi-sub" id="tl-arm-kpi-dps-sub">—</div>
          </div>
          <div class="tl-arm-kpi">
            <div class="tl-arm-kpi-lbl">${L('再多减 1 甲边际收益', 'Next -1 Armor Marginal Gain')}</div>
            <div class="tl-arm-kpi-val" id="tl-arm-kpi-marg" style="color:#7dd3fc">—</div>
            <div class="tl-arm-kpi-sub" id="tl-arm-kpi-marg-sub">—</div>
          </div>
        </div>

        <div class="tl-arm-chart-wrap">
          <div class="flex-between" style="margin-bottom:8px;flex-wrap:wrap;gap:8px;font-size:12px">
            <div class="flex-row" style="gap:14px;flex-wrap:wrap">
              <span style="color:#fde68a">━━ ${L('物理承伤倍率（左轴，上限 2.00×）', 'Phys Dmg Multiplier (Left axis, 2.00× cap)')}</span>
              <span style="color:#38bdf8">┅┅ ${L('再减 1 甲边际增伤%（右轴，0甲峰值 +6.0%）', 'Marginal Gain per -1 Armor (Right axis, +6.0% peak at 0)')}</span>
              <span style="color:#34d399">━━ ${L('当前减甲生效区间', 'Active Reduction Range')}</span>
            </div>
            <span class="text-muted">${L('鼠标滑过曲线查看任意护甲精确数值', 'Hover curve for exact values at any armor')}</span>
          </div>
          <svg id="tl-arm-svg" viewBox="0 0 760 290" style="width:100%;min-width:460px;height:auto;display:block;user-select:none" role="img" aria-label="Armor Reduction Curve"></svg>
          <div id="tl-arm-tip" class="tl-arm-tip" style="display:none"></div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${L('护甲变化区间', 'Armor Range')}</th>
                <th>${L('承伤倍率变化', 'Damage Multiplier')}</th>
                <th>${L('实际物理 DPS 提升', 'Actual DPS Gain')}</th>
                <th>${L('迷乱奇境实战建议', 'Midway of Madness Practical Verdict')}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="tabular"><strong>+40 → +20</strong> (-20)</td>
                <td class="tabular">0.294× → 0.455×</td>
                <td class="tabular" style="color:#34d399;font-weight:800">+54.5% (1.55×)</td>
                <td>${L('高难重甲怪必破甲，收益极高', 'Huge value vs high-armor Diff 50+ mobs')}</td>
              </tr>
              <tr>
                <td class="tabular"><strong>+20 → 0</strong> (-20)</td>
                <td class="tabular">0.455× → 1.000×</td>
                <td class="tabular" style="color:#34d399;font-weight:800">+120.0% (2.20×)</td>
                <td>${L('🔥 黄金收益区间！物理核输出直接翻倍以上', '🔥 Golden zone! More than doubles physical DPS')}</td>
              </tr>
              <tr>
                <td class="tabular"><strong>0 → -10</strong> (-10)</td>
                <td class="tabular">1.000× → 1.375×</td>
                <td class="tabular" style="color:#6ee7b7;font-weight:800">+37.5% (1.38×)</td>
                <td>${L('单点收益最高区（0甲处每点 +6.0%）', 'Peak per-point return (+6.0%/pt at 0 armor)')}</td>
              </tr>
              <tr>
                <td class="tabular"><strong>-10 → -20</strong> (-10)</td>
                <td class="tabular">1.375× → 1.545×</td>
                <td class="tabular" style="color:#fde68a;font-weight:800">+12.4% (1.12×)</td>
                <td>${L('甜蜜点边界，-15 ~ -20 甲已接近最佳性价比', 'Sweet-spot edge (-15 to -20 armor is optimal)')}</td>
              </tr>
              <tr>
                <td class="tabular"><strong>-20 → -40</strong> (-20)</td>
                <td class="tabular">1.545× → 1.706×</td>
                <td class="tabular" style="color:#fbbf24;font-weight:700">+10.4% (1.10×)</td>
                <td>${L('⚠️ 严重递减：不如把格子换暴击/攻击/增伤乘区', '⚠️ Steep diminishing returns — invest in crit/dmg instead')}</td>
              </tr>
              <tr>
                <td class="tabular"><strong>-40 → -∞</strong></td>
                <td class="tabular">1.706× → 2.000×</td>
                <td class="tabular" style="color:#94a3b8">${L('封顶 2.00×', 'Hard cap 2.00×')}</td>
                <td>${L('负甲永远无法突破 2 倍伤害上限', 'Negative armor can never exceed 2.00× damage')}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function updateArmorChartDOM() {
    if (!toolsContainer) return;
    const svg = toolsContainer.querySelector('#tl-arm-svg');
    if (!svg) return;

    const a0 = toolsState.armorBase;
    const red = toolsState.armorMinus;
    const a1 = a0 - red;
    const m0 = armorDmgMult(a0);
    const m1 = armorDmgMult(a1);
    const ratio = m1 / m0;
    const relGain = (ratio - 1) * 100;
    const marg = armorMarginalPct(a1);

    const setTxt = (sel, val) => { const e = toolsContainer.querySelector(sel); if (e) e.textContent = val; };
    const armBaseNum = toolsContainer.querySelector('#tl-arm-base-num');
    if (armBaseNum && document.activeElement !== armBaseNum) armBaseNum.value = String(a0);
    setTxt('#tl-arm-minus-val', `-${red}`);
    setTxt('#tl-arm-kpi-final', a1 > 0 ? `+${a1}` : `${a1}`);
    setTxt('#tl-arm-kpi-final-sub', `+${a0} → ${a1 > 0 ? '+' + a1 : a1} (${L(`减 ${red} 甲`, `-${red} armor`)})`);
    setTxt('#tl-arm-kpi-mult', `${m1.toFixed(2)}×`);
    setTxt('#tl-arm-kpi-mult-sub', `${(m0 * 100).toFixed(1)}% → ${(m1 * 100).toFixed(1)}%`);
    setTxt('#tl-arm-kpi-dps', `+${relGain.toFixed(1)}%`);
    setTxt('#tl-arm-kpi-dps-sub', `${L('等效伤害倍率', 'Effective DPS')} ${ratio.toFixed(2)}×`);

    const margEl = toolsContainer.querySelector('#tl-arm-kpi-marg');
    if (margEl) {
      margEl.textContent = `+${marg.toFixed(2)}%`;
      margEl.style.color = marg >= 3.0 ? '#34d399' : (marg >= 1.2 ? '#fde68a' : '#fb7185');
    }
    setTxt(
      '#tl-arm-kpi-marg-sub',
      marg >= 3.0
        ? L('🔥 极高性价比，继续减甲超值', '🔥 High value — stack more minus armor!')
        : marg >= 1.2
          ? L('⚡ 中等收益，接近 -20 甲甜蜜点', '⚡ Moderate gain — near -20 sweet spot')
          : L('⚠️ 递减严重，建议转暴击/攻击乘区', '⚠️ Diminishing returns — switch to crit/dmg')
    );

    const W = 760, H = 290;
    const pad = { l: 54, r: 54, t: 24, b: 38 };
    const plotW = W - pad.l - pad.r;
    const plotH = H - pad.t - pad.b;
    const A_MIN = -60, A_MAX = 60;

    const xOf = (a) => pad.l + Math.max(0, Math.min(1, (A_MAX - a) / (A_MAX - A_MIN))) * plotW;
    const yMult = (m) => pad.t + plotH * (1 - m / 2.08);
    const yMarg = (p) => pad.t + plotH * (1 - Math.min(7.0, p) / 7.0);

    const makeEl = (tag, attrs, text) => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const k in attrs) node.setAttribute(k, attrs[k]);
      if (text !== undefined) node.textContent = text;
      return node;
    };

    while (svg.firstChild) svg.removeChild(svg.firstChild);

    // Horizontal grid lines (0.5x, 1.0x, 1.5x, 2.0x)
    [0.5, 1.0, 1.5, 2.0].forEach((m) => {
      const y = yMult(m);
      const isCap = m === 2.0;
      svg.appendChild(makeEl('line', {
        x1: pad.l, y1: y, x2: W - pad.r, y2: y,
        stroke: isCap ? '#fbbf24' : 'rgba(255,255,255,0.10)',
        'stroke-width': isCap ? '1.3' : '1',
        'stroke-dasharray': isCap ? '6 4' : (m === 1.0 ? '3 3' : ''),
        opacity: isCap ? '0.85' : '0.8',
      }));
      svg.appendChild(makeEl('text', {
        x: pad.l - 8, y: y + 4, 'text-anchor': 'end',
        fill: isCap ? '#fde68a' : '#a395ba', 'font-size': '12',
        'font-family': 'ui-monospace, SFMono-Regular, monospace',
      }, `${m.toFixed(1)}×`));
    });

    // Right axis ticks (Marginal gain %: 2%, 4%, 6%)
    [2, 4, 6].forEach((p) => {
      const y = yMarg(p);
      svg.appendChild(makeEl('text', {
        x: W - pad.r + 8, y: y + 4, 'text-anchor': 'start',
        fill: '#38bdf8', 'font-size': '12',
        'font-family': 'ui-monospace, SFMono-Regular, monospace',
      }, `${p}%`));
    });

    // Vertical grid lines (+60 to -60 step 15, plus 0)
    [60, 40, 20, 10, 0, -10, -20, -40, -60].forEach((a) => {
      const x = xOf(a);
      const isZero = a === 0;
      svg.appendChild(makeEl('line', {
        x1: x, y1: pad.t, x2: x, y2: pad.t + plotH,
        stroke: isZero ? '#e5c16b' : 'rgba(255,255,255,0.08)',
        'stroke-width': isZero ? '1.4' : '1',
        'stroke-dasharray': isZero ? '4 3' : '',
        opacity: isZero ? '0.7' : '0.8',
      }));
      svg.appendChild(makeEl('text', {
        x, y: H - 12, 'text-anchor': 'middle',
        fill: isZero ? '#fff8e1' : '#a395ba',
        'font-weight': isZero ? '800' : '500',
        'font-size': '12',
        'font-family': 'ui-monospace, SFMono-Regular, monospace',
      }, a > 0 ? `+${a}` : `${a}`));
    });

    // Shaded active reduction region [a0 -> a1]
    const ca0 = Math.max(A_MIN, Math.min(A_MAX, a0));
    const ca1 = Math.max(A_MIN, Math.min(A_MAX, a1));
    if (ca1 < ca0) {
      let areaD = `M ${xOf(ca0).toFixed(1)} ${(pad.t + plotH).toFixed(1)}`;
      for (let a = ca0; a >= ca1; a -= 1) {
        areaD += ` L ${xOf(a).toFixed(1)} ${yMult(armorDmgMult(a)).toFixed(1)}`;
      }
      areaD += ` L ${xOf(ca1).toFixed(1)} ${(pad.t + plotH).toFixed(1)} Z`;
      svg.appendChild(makeEl('path', { d: areaD, fill: 'rgba(52, 211, 153, 0.16)' }));
    }

    // Curve 2: Marginal % per -1 armor
    let margD = '';
    for (let a = A_MAX; a >= A_MIN; a -= 1) {
      margD += `${a === A_MAX ? 'M' : 'L'} ${xOf(a).toFixed(1)} ${yMarg(armorMarginalPct(a)).toFixed(1)} `;
    }
    svg.appendChild(makeEl('path', {
      d: margD, fill: 'none', stroke: '#38bdf8', 'stroke-width': '2.1', 'stroke-dasharray': '5 3', opacity: '0.9',
    }));

    // Curve 1: Damage Multiplier
    let multD = '';
    for (let a = A_MAX; a >= A_MIN; a -= 1) {
      multD += `${a === A_MAX ? 'M' : 'L'} ${xOf(a).toFixed(1)} ${yMult(armorDmgMult(a)).toFixed(1)} `;
    }
    svg.appendChild(makeEl('path', {
      d: multD, fill: 'none', stroke: '#fde68a', 'stroke-width': '3', 'stroke-linecap': 'round',
    }));

    // Active green highlight arc
    if (ca1 < ca0) {
      let segD = '';
      for (let a = ca0; a >= ca1; a -= 1) {
        segD += `${a === ca0 ? 'M' : 'L'} ${xOf(a).toFixed(1)} ${yMult(armorDmgMult(a)).toFixed(1)} `;
      }
      svg.appendChild(makeEl('path', {
        d: segD, fill: 'none', stroke: '#34d399', 'stroke-width': '4.4', 'stroke-linecap': 'round',
      }));
    }

    // Peak annotation at A = 0
    svg.appendChild(makeEl('text', {
      x: xOf(0) + 8, y: yMarg(6.0) - 5, fill: '#7dd3fc', 'font-size': '12', 'font-weight': '700',
    }, L('0甲收益峰值 +6.0%/甲', '0-Armor Peak +6.0%/pt')));

    // Start & end markers
    svg.appendChild(makeEl('circle', {
      cx: xOf(ca0), cy: yMult(armorDmgMult(ca0)), r: '5.5', fill: '#140c22', stroke: '#fde68a', 'stroke-width': '2.5',
    }));
    svg.appendChild(makeEl('circle', {
      cx: xOf(ca1), cy: yMult(armorDmgMult(ca1)), r: '6.5', fill: '#34d399', stroke: '#0c0716', 'stroke-width': '2',
    }));

    // Hover marker
    if (toolsState.armorHover !== null) {
      const ha = toolsState.armorHover;
      const hx = xOf(ha);
      const hy = yMult(armorDmgMult(ha));
      svg.appendChild(makeEl('line', {
        x1: hx, y1: pad.t, x2: hx, y2: pad.t + plotH, stroke: '#ffffff', 'stroke-width': '1', opacity: '0.45',
      }));
      svg.appendChild(makeEl('circle', {
        cx: hx, cy: hy, r: '5', fill: '#fde68a', stroke: '#0c0716', 'stroke-width': '1.5',
      }));
    }

    // Interactive hover overlay
    const overlay = makeEl('rect', {
      x: pad.l, y: pad.t, width: plotW, height: plotH, fill: 'transparent', style: 'cursor:crosshair',
    });
    const tipEl = toolsContainer.querySelector('#tl-arm-tip');
    overlay.addEventListener('mousemove', (ev) => {
      const rect = svg.getBoundingClientRect();
      const px = ((ev.clientX - rect.left) / rect.width) * W;
      const t = Math.max(0, Math.min(1, (px - pad.l) / plotW));
      const a = Math.round(A_MAX - t * (A_MAX - A_MIN));
      if (a === toolsState.armorHover) return;
      toolsState.armorHover = a;
      const m = armorDmgMult(a);
      const mg = armorMarginalPct(a);
      if (tipEl) {
        tipEl.style.display = 'block';
        tipEl.innerHTML = `${L('护甲', 'Armor')} <strong>${a > 0 ? '+' + a : a}</strong> · ${L('承伤', 'Taken')} <strong style="color:#fde68a">${(m * 100).toFixed(1)}%</strong> (${m.toFixed(2)}×) · ${L('再减1甲', 'Next -1')} <strong style="color:#7dd3fc">+${mg.toFixed(2)}%</strong>`;
      }
      updateArmorChartDOM();
    });
    overlay.addEventListener('mouseleave', () => {
      toolsState.armorHover = null;
      if (tipEl) tipEl.style.display = 'none';
      updateArmorChartDOM();
    });
    svg.appendChild(overlay);
  }

  function renderToolsDOM() {
    if (!toolsContainer) return;
    const allRelics = (DC.entriesByCategory && DC.entriesByCategory.relic) || [];
    const colCnt = allRelics.filter((r) => toolsState.souvCollected.has(r.id)).length;

    // Preserve video playback time across state re-renders (e.g. when dropping pins or toggling zoom!)
    const prevVid = toolsContainer.querySelector('#tl-shuffle-video');
    const savedTime = prevVid ? prevVid.currentTime : null;
    const wasPaused = prevVid ? prevVid.paused : false;

    const activeKey = toolsState.subtab === 'armor' ? (toolsState.calcSubMode || 'armor') : toolsState.subtab;
    toolsContainer.innerHTML = `
      <div class="tl-root" data-no-i18n>
        <div class="page-head">
          <div>
            <div class="section-kicker">CARNIVAL TOOLBOX · IN-GAME UTILITIES</div>
            <h1 class="display-title page-title">${L('🎪 游乐场实用小工具', '🎪 Carnival Toolbox')}</h1>
            <p class="text-dim" style="margin:4px 0 0;font-size:13px">${L(
              '10 款零安装网页神器一字排开，点即直达（全部基于官方 <code>libserver.dylib</code> 与 <code>.dem</code> 录像实测）',
              'All 10 zero-install Midway of Madness utilities laid out directly — 1 click to any simulator or calculator (verified from <code>libserver.dylib</code> &amp; <code>.dem</code> replays).'
            )}</p>
          </div>
        </div>

        <div class="tl-tabs-wrap" role="tablist">
          <div class="tl-tabs-group">
            <div class="tl-tabs-glabel">${L('🎪 局内工具 & 模拟器', '🎪 In-Game Tools & Simulators')}</div>
            <div class="tl-tabs-bar">
              <button type="button" class="tl-tab-btn${activeKey === 'shuffle' ? ' is-active' : ''}" data-tl-tab="shuffle">
                <span>${L('🎁 开箱追踪', '🎁 Box Tracker')}</span>
                <span class="tl-tab-badge">24</span>
              </button>
              <button type="button" class="tl-tab-btn${activeKey === 'shop' ? ' is-active' : ''}" data-tl-tab="shop">
                <span>${L('🛒 商店模拟', '🛒 Shop Reroll')}</span>
                <span class="tl-tab-badge">12×</span>
              </button>
              <button type="button" class="tl-tab-btn${activeKey === 'rubick' ? ' is-active' : ''}" data-tl-tab="rubick">
                <span>${L('🎭 拉比克兑换', '🎭 Rubick Trade')}</span>
                <span class="tl-tab-badge">T1–T6</span>
              </button>
              <button type="button" class="tl-tab-btn${activeKey === 'souvenirs' ? ' is-active' : ''}" data-tl-tab="souvenirs">
                <span>${L('📸 成就扫描', '📸 Achievements')}</span>
                <span class="tl-tab-badge">${L('3合1', '3-in-1')}</span>
              </button>
              <button type="button" class="tl-tab-btn${activeKey === 'wheel' ? ' is-active' : ''}" data-tl-tab="wheel">
                <span>${L('🎡 英雄转盘', '🎡 Hero Wheel')}</span>
                <span class="tl-tab-badge">31</span>
              </button>
            </div>
          </div>

          <div class="tl-tabs-group">
            <div class="tl-tabs-glabel">${L('⚔️ 战斗数值计算器', '⚔️ Combat Calculators')}</div>
            <div class="tl-tabs-bar">
              <button type="button" class="tl-tab-btn${activeKey === 'block' ? ' is-active' : ''}" data-tl-tab="block">
                <span>${L('🧱 近战格挡', '🧱 Melee Block')}</span>
                <span class="tl-tab-badge">100%</span>
              </button>
              <button type="button" class="tl-tab-btn${activeKey === 'armor' ? ' is-active' : ''}" data-tl-tab="armor">
                <span>${L('🛡️ 减甲增伤', '🛡️ Armor Calc')}</span>
                <span class="tl-tab-badge">2.00×</span>
              </button>
              <button type="button" class="tl-tab-btn${activeKey === 'kill' ? ' is-active' : ''}" data-tl-tab="kill">
                <span>${L('💀 难N斩杀', '💀 Kill Calc')}</span>
                <span class="tl-tab-badge">1–999</span>
              </button>
              <button type="button" class="tl-tab-btn${activeKey === 'cdr' ? ' is-active' : ''}" data-tl-tab="cdr">
                <span>${L('⚡ CDR & 攻速', '⚡ CDR & AS')}</span>
                <span class="tl-tab-badge">700</span>
              </button>
              <button type="button" class="tl-tab-btn${activeKey === 'ehp' ? ' is-active' : ''}" data-tl-tab="ehp">
                <span>${L('🔮 魔抗 & EHP', '🔮 MR & EHP')}</span>
                <span class="tl-tab-badge">EHP</span>
              </button>
            </div>
          </div>
        </div>

        ${toolsState.subtab === 'shuffle' ? renderShuffleTab()
          : toolsState.subtab === 'wheel' ? renderWheelTab()
          : toolsState.subtab === 'armor' ? renderArmorTab()
          : toolsState.subtab === 'rubick' ? (window.MidwayRubickTool ? window.MidwayRubickTool.render(toolsState, L, getHeroDisplayName, getHeroPortrait) : '')
          : toolsState.subtab === 'shop' ? (window.MidwayShopTool ? window.MidwayShopTool.render(toolsState, L, getHeroDisplayName, getHeroPortrait) : '')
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
    if (toolsState.subtab === 'armor') {
      if (toolsState.calcSubMode === 'block') updateMeleeBlockDOM();
      else if (toolsState.calcSubMode === 'cdr') updateCdrAsDOM();
      else if (toolsState.calcSubMode === 'ehp') updateEhpDOM();
      else if (toolsState.calcSubMode === 'kill') updateKillDOM();
      else updateArmorChartDOM();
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
      if (!toolsContainer || !window.DC || DC.state.route !== 'tools') return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (toolsState.subtab === 'shop' && (e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const btn = toolsContainer.querySelector('[data-sh-reroll]');
        if (btn && !btn.disabled) {
          e.preventDefault();
          btn.click();
        }
        return;
      }
      if (toolsState.subtab !== 'shuffle' || toolsState.shuffleMode !== 'video') return;
      if (!toolsState.videoUrl || toolsState.isRecording) return;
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
        return `<span class="tl-pin-dot" data-tl-delpin="${idx}" style="left:${pin.xPct.toFixed(2)}%;top:${pin.yPct.toFixed(2)}%;border-color:${pt.color};background:${pt.bg}" title="${DC.esc(L('点击移除标记', 'Click to remove pin'))}">${pt.icon} ${DC.esc(L(pt.shortZh, pt.shortEn))}</span>`;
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

    // Tab 4: 4-in-1 Combat Math live sliders & inputs
    const bindSlider = (sel, key, fn) => {
      const el = toolsContainer.querySelector(sel);
      if (el) el.oninput = () => { toolsState[key] = Number(el.value || 0); fn(); };
    };
    const armBaseRange = toolsContainer.querySelector('#tl-arm-base');
    const armBaseNum = toolsContainer.querySelector('#tl-arm-base-num');
    const syncArmPresets = () => {
      toolsContainer.querySelectorAll('[data-tl-arm-base]').forEach((b) => {
        b.classList.toggle('is-on', Number(b.getAttribute('data-tl-arm-base')) === toolsState.armorBase);
      });
    };
    if (armBaseRange) {
      armBaseRange.oninput = () => {
        toolsState.armorBase = Math.max(0, Math.min(150, Math.round(Number(armBaseRange.value || 0))));
        if (armBaseNum) armBaseNum.value = String(toolsState.armorBase);
        syncArmPresets();
        updateArmorChartDOM();
      };
    }
    if (armBaseNum) {
      armBaseNum.oninput = () => {
        const raw = String(armBaseNum.value || '').trim();
        if (!raw) return;
        const n = Math.round(Number(raw));
        if (!Number.isFinite(n)) return;
        toolsState.armorBase = Math.max(0, Math.min(150, n));
        if (armBaseRange) armBaseRange.value = String(toolsState.armorBase);
        syncArmPresets();
        updateArmorChartDOM();
      };
      armBaseNum.onblur = () => { armBaseNum.value = String(toolsState.armorBase); };
    }
    bindSlider('#tl-arm-minus', 'armorMinus', updateArmorChartDOM);

    // 4E: Melee Block Calculator sliders & controls
    const syncBlkDiffPresets = () => {
      toolsContainer.querySelectorAll('[data-tl-blk-diff]').forEach((b) => {
        b.classList.toggle('is-on', Number(b.getAttribute('data-tl-blk-diff')) === toolsState.blockDiff);
      });
    };
    const blkDiffRange = toolsContainer.querySelector('#tl-blk-diff');
    const blkDiffNum = toolsContainer.querySelector('#tl-blk-diff-num');
    if (blkDiffRange) {
      blkDiffRange.oninput = () => {
        toolsState.blockDiff = Math.max(1, Math.min(999, Math.round(Number(blkDiffRange.value || 1))));
        if (blkDiffNum) blkDiffNum.value = String(toolsState.blockDiff);
        syncBlkDiffPresets();
        updateMeleeBlockDOM();
      };
    }
    if (blkDiffNum) {
      blkDiffNum.oninput = () => {
        const raw = String(blkDiffNum.value || '').trim();
        if (!raw) return;
        const n = Math.round(Number(raw));
        if (!Number.isFinite(n)) return;
        toolsState.blockDiff = Math.max(1, Math.min(999, n));
        if (blkDiffRange) blkDiffRange.value = String(Math.min(200, toolsState.blockDiff));
        syncBlkDiffPresets();
        updateMeleeBlockDOM();
      };
      blkDiffNum.onblur = () => {
        blkDiffNum.value = String(toolsState.blockDiff);
      };
    }
    bindSlider('#tl-blk-lv', 'blockHeroLv', () => {
      toolsContainer.querySelectorAll('[data-tl-blk-lv]').forEach((b) => {
        b.classList.toggle('is-on', Number(b.getAttribute('data-tl-blk-lv')) === toolsState.blockHeroLv);
      });
      updateMeleeBlockDOM();
    });
    bindSlider('#tl-blk-arm', 'blockArmor', updateMeleeBlockDOM);
    bindSlider('#tl-blk-mr', 'blockMr', () => {
      toolsContainer.querySelectorAll('[data-tl-blk-mr]').forEach((b) => {
        b.classList.toggle('is-on', Number(b.getAttribute('data-tl-blk-mr')) === toolsState.blockMr);
      });
      updateMeleeBlockDOM();
    });
    const syncBlkHpPresets = () => {
      toolsContainer.querySelectorAll('[data-tl-blk-hp]').forEach((b) => {
        b.classList.toggle('is-on', Number(b.getAttribute('data-tl-blk-hp')) === toolsState.blockHeroHp);
      });
    };
    const blkHpRange = toolsContainer.querySelector('#tl-blk-hp');
    const blkHpNum = toolsContainer.querySelector('#tl-blk-hp-num');
    if (blkHpRange) {
      blkHpRange.oninput = () => {
        toolsState.blockHeroHp = Math.max(1, Math.min(9999999, Math.round(Number(blkHpRange.value || 4000))));
        if (blkHpNum) blkHpNum.value = String(toolsState.blockHeroHp);
        syncBlkHpPresets();
        updateMeleeBlockDOM();
      };
    }
    if (blkHpNum) {
      blkHpNum.oninput = () => {
        const raw = String(blkHpNum.value || '').trim();
        if (!raw) return;
        const n = Math.round(Number(raw));
        if (!Number.isFinite(n)) return;
        toolsState.blockHeroHp = Math.max(1, Math.min(9999999, n));
        if (blkHpRange) blkHpRange.value = String(Math.min(30000, Math.max(500, toolsState.blockHeroHp)));
        syncBlkHpPresets();
        updateMeleeBlockDOM();
      };
      blkHpNum.onblur = () => {
        blkHpNum.value = String(toolsState.blockHeroHp);
      };
    }
    bindSlider('#tl-blk-dr', 'blockDmgRed', () => {
      toolsContainer.querySelectorAll('[data-tl-blk-dr]').forEach((b) => {
        b.classList.toggle('is-on', Number(b.getAttribute('data-tl-blk-dr')) === toolsState.blockDmgRed);
      });
      updateMeleeBlockDOM();
    });
    const blkStgSel = toolsContainer.querySelector('#tl-blk-stage');
    if (blkStgSel) blkStgSel.onchange = () => { toolsState.blockStage = blkStgSel.value || 'all'; updateMeleeBlockDOM(); };
    const blkSearch = toolsContainer.querySelector('#tl-blk-search');
    if (blkSearch) blkSearch.oninput = () => { toolsState.blockSearch = blkSearch.value || ''; updateMeleeBlockDOM(); };

    bindSlider('#tl-cdr-base', 'cdrBase', updateCdrAsDOM);
    bindSlider('#tl-cdr-dur', 'cdrDur', updateCdrAsDOM);
    bindSlider('#tl-cdr-gem', 'cdrGemPct', updateCdrAsDOM);
    bindSlider('#tl-cdr-flat', 'cdrFlatSec', updateCdrAsDOM);
    bindSlider('#tl-as-slider', 'asTotal', updateCdrAsDOM);
    const asHeroSel = toolsContainer.querySelector('#tl-as-hero');
    if (asHeroSel) asHeroSel.onchange = () => { toolsState.asHeroSlug = asHeroSel.value; updateCdrAsDOM(); };

    const ehpHpRange = toolsContainer.querySelector('#tl-ehp-hp');
    const ehpHpNum = toolsContainer.querySelector('#tl-ehp-hp-num');
    if (ehpHpRange) {
      ehpHpRange.oninput = () => {
        toolsState.ehpHp = Math.max(100, Math.min(9999999, Math.round(Number(ehpHpRange.value || 5000))));
        if (ehpHpNum) ehpHpNum.value = String(toolsState.ehpHp);
        updateEhpDOM();
      };
    }
    if (ehpHpNum) {
      ehpHpNum.oninput = () => {
        const raw = String(ehpHpNum.value || '').trim();
        if (!raw) return;
        const n = Math.round(Number(raw));
        if (!Number.isFinite(n)) return;
        toolsState.ehpHp = Math.max(100, Math.min(9999999, n));
        if (ehpHpRange) ehpHpRange.value = String(Math.min(30000, Math.max(1000, toolsState.ehpHp)));
        updateEhpDOM();
      };
      ehpHpNum.onblur = () => { ehpHpNum.value = String(toolsState.ehpHp); };
    }
    bindSlider('#tl-ehp-arm', 'ehpArmor', updateEhpDOM);
    bindSlider('#tl-ehp-eva', 'ehpEvasion', updateEhpDOM);
    bindSlider('#tl-ehp-mrdelta', 'ehpMrDelta', updateEhpDOM);
    bindSlider('#tl-ehp-dr', 'ehpDmgRed', updateEhpDOM);

    const syncKillDiffPresets = () => {
      toolsContainer.querySelectorAll('[data-tl-kill-diff]').forEach((b) => {
        b.classList.toggle('is-on', Number(b.getAttribute('data-tl-kill-diff')) === toolsState.killDiff);
      });
    };
    const killDiffRange = toolsContainer.querySelector('#tl-kill-diff');
    const killDiffNum = toolsContainer.querySelector('#tl-kill-diff-num');
    if (killDiffRange) {
      killDiffRange.oninput = () => {
        toolsState.killDiff = Math.max(1, Math.min(999, Math.round(Number(killDiffRange.value || 1))));
        if (killDiffNum) killDiffNum.value = String(toolsState.killDiff);
        syncKillDiffPresets();
        updateKillDOM();
      };
    }
    if (killDiffNum) {
      killDiffNum.oninput = () => {
        const raw = String(killDiffNum.value || '').trim();
        if (!raw) return;
        const n = Math.round(Number(raw));
        if (!Number.isFinite(n)) return;
        toolsState.killDiff = Math.max(1, Math.min(999, n));
        if (killDiffRange) killDiffRange.value = String(Math.min(200, toolsState.killDiff));
        syncKillDiffPresets();
        updateKillDOM();
      };
      killDiffNum.onblur = () => {
        killDiffNum.value = String(toolsState.killDiff);
      };
    }
    bindSlider('#tl-kill-shred', 'killShred', updateKillDOM);
    const killBurstRange = toolsContainer.querySelector('#tl-kill-burst');
    const killBurstNum = toolsContainer.querySelector('#tl-kill-burst-num');
    if (killBurstRange) {
      killBurstRange.oninput = () => {
        toolsState.killBurst = Number(killBurstRange.value || 1000);
        if (killBurstNum) killBurstNum.value = String(toolsState.killBurst);
        updateKillDOM();
      };
    }
    if (killBurstNum) {
      killBurstNum.oninput = () => {
        toolsState.killBurst = Math.max(1, Number(killBurstNum.value || 1000));
        if (killBurstRange) killBurstRange.value = String(Math.min(300000, toolsState.killBurst));
        updateKillDOM();
      };
    }
    const killTargetSel = toolsContainer.querySelector('#tl-kill-target');
    if (killTargetSel) killTargetSel.onchange = () => { toolsState.killTarget = killTargetSel.value; updateKillDOM(); };

    if (toolsState.subtab === 'rubick' && window.MidwayRubickTool) {
      window.MidwayRubickTool.bindInputs(toolsContainer, toolsState, renderToolsDOM);
    }
    if (toolsState.subtab === 'shop' && window.MidwayShopTool) {
      window.MidwayShopTool.bindInputs(toolsContainer, toolsState, renderToolsDOM);
    }
    toolsContainer.onclick = (e) => {
      const target = e.target;
      if (!target || !target.closest) return;
      if (toolsState.subtab === 'rubick' && window.MidwayRubickTool && window.MidwayRubickTool.handleAction(toolsContainer, toolsState, target, renderToolsDOM, L)) {
        return;
      }
      if (toolsState.subtab === 'shop' && window.MidwayShopTool && window.MidwayShopTool.handleAction(toolsContainer, toolsState, target, renderToolsDOM, L)) {
        return;
      }

      const tabBtn = target.closest('[data-tl-tab]');
      if (tabBtn) {
        const nextTab = tabBtn.getAttribute('data-tl-tab');
        if (nextTab) {
          const isCalc = nextTab === 'block' || nextTab === 'armor' || nextTab === 'kill' || nextTab === 'cdr' || nextTab === 'ehp';
          const curKey = toolsState.subtab === 'armor' ? (toolsState.calcSubMode || 'armor') : toolsState.subtab;
          if (nextTab !== curKey) {
            if (isCalc) {
              toolsState.subtab = 'armor';
              toolsState.calcSubMode = nextTab;
            } else {
              toolsState.subtab = nextTab;
            }
            window.history.replaceState(null, '', `#/tools/${nextTab}`);
            renderToolsDOM();
          }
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
          lbl.textContent = `${ap.icon} ${L(ap.zh, ap.en)}`;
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
        const verdict = L(toolsState.squadResult.verdictZh, toolsState.squadResult.verdictEn);
        const txt = isZh()
          ? `🎡 迷乱奇境命运随机车队：${names}\n${verdict}\n👉 dota2midway.site/#/tools/wheel`
          : isRu()
            ? `🎡 Случайная пати Midway of Madness: ${names}\n${verdict}\n👉 dota2midway.site/#/tools/wheel`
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

      // Tab 4: 5-in-1 Combat Math sub-mode switcher & quick presets
      const calcModeBtn = target.closest('[data-tl-calcmode]');
      if (calcModeBtn) {
        const nextCm = calcModeBtn.getAttribute('data-tl-calcmode') || 'armor';
        if (nextCm !== toolsState.calcSubMode) {
          toolsState.calcSubMode = nextCm;
          window.history.replaceState(null, '', `#/tools/${nextCm}`);
          renderToolsDOM();
        }
        return;
      }
      const cdrPreset = target.closest('[data-tl-cdr-preset]');
      if (cdrPreset) {
        const [cd, dur] = String(cdrPreset.getAttribute('data-tl-cdr-preset') || '13,5').split(',').map(Number);
        toolsState.cdrBase = cd || 13;
        toolsState.cdrDur = dur || 0;
        const bEl = toolsContainer.querySelector('#tl-cdr-base');
        const dEl = toolsContainer.querySelector('#tl-cdr-dur');
        if (bEl) bEl.value = String(toolsState.cdrBase);
        if (dEl) dEl.value = String(toolsState.cdrDur);
        updateCdrAsDOM();
        return;
      }
      const cdrTog = target.closest('[data-tl-cdr-tog]');
      if (cdrTog) {
        const k = cdrTog.getAttribute('data-tl-cdr-tog');
        if (k && Object.prototype.hasOwnProperty.call(toolsState, k)) {
          toolsState[k] = !toolsState[k];
          cdrTog.classList.toggle('is-on', toolsState[k]);
          cdrTog.textContent = cdrTog.textContent.replace(/^([✅⬜])/, toolsState[k] ? '✅' : '⬜');
          updateCdrAsDOM();
        }
        return;
      }
      const ehpTog = target.closest('[data-tl-ehp-tog]');
      if (ehpTog) {
        const k = ehpTog.getAttribute('data-tl-ehp-tog');
        if (k && Object.prototype.hasOwnProperty.call(toolsState, k)) {
          toolsState[k] = !toolsState[k];
          ehpTog.classList.toggle('is-on', toolsState[k]);
          ehpTog.textContent = ehpTog.textContent.replace(/^([✅⬜])/, toolsState[k] ? '✅' : '⬜');
          updateEhpDOM();
        }
        return;
      }
      const ehpDrBtn = target.closest('[data-tl-ehp-dr]');
      if (ehpDrBtn) {
        toolsState.ehpDmgRed = Number(ehpDrBtn.getAttribute('data-tl-ehp-dr') || 0);
        const drEl = toolsContainer.querySelector('#tl-ehp-dr');
        if (drEl) drEl.value = String(toolsState.ehpDmgRed);
        updateEhpDOM();
        return;
      }
      const killDiffBtn = target.closest('[data-tl-kill-diff]');
      if (killDiffBtn) {
        toolsState.killDiff = Number(killDiffBtn.getAttribute('data-tl-kill-diff') || 50);
        const dEl = toolsContainer.querySelector('#tl-kill-diff');
        if (dEl) dEl.value = String(Math.min(200, toolsState.killDiff));
        const dNum = toolsContainer.querySelector('#tl-kill-diff-num');
        if (dNum) dNum.value = String(toolsState.killDiff);
        toolsContainer.querySelectorAll('[data-tl-kill-diff]').forEach((b) => {
          b.classList.toggle('is-on', Number(b.getAttribute('data-tl-kill-diff')) === toolsState.killDiff);
        });
        updateKillDOM();
        return;
      }
      const killTypeBtn = target.closest('[data-tl-kill-type]');
      if (killTypeBtn) {
        toolsState.killDmgType = killTypeBtn.getAttribute('data-tl-kill-type') || 'phys';
        toolsContainer.querySelectorAll('[data-tl-kill-type]').forEach((b) => {
          b.classList.toggle('is-on', b.getAttribute('data-tl-kill-type') === toolsState.killDmgType);
        });
        updateKillDOM();
        return;
      }

      // Tab 4E: Melee Block preset buttons
      const blkDiffBtn = target.closest('[data-tl-blk-diff]');
      if (blkDiffBtn) {
        toolsState.blockDiff = Number(blkDiffBtn.getAttribute('data-tl-blk-diff') || 100);
        const dEl = toolsContainer.querySelector('#tl-blk-diff');
        if (dEl) dEl.value = String(Math.min(200, toolsState.blockDiff));
        const dNum = toolsContainer.querySelector('#tl-blk-diff-num');
        if (dNum) dNum.value = String(toolsState.blockDiff);
        toolsContainer.querySelectorAll('[data-tl-blk-diff]').forEach((b) => {
          b.classList.toggle('is-on', Number(b.getAttribute('data-tl-blk-diff')) === toolsState.blockDiff);
        });
        updateMeleeBlockDOM();
        return;
      }
      const blkLvBtn = target.closest('[data-tl-blk-lv]');
      if (blkLvBtn) {
        toolsState.blockHeroLv = Number(blkLvBtn.getAttribute('data-tl-blk-lv') || 15);
        const lEl = toolsContainer.querySelector('#tl-blk-lv');
        if (lEl) lEl.value = String(toolsState.blockHeroLv);
        toolsContainer.querySelectorAll('[data-tl-blk-lv]').forEach((b) => {
          b.classList.toggle('is-on', Number(b.getAttribute('data-tl-blk-lv')) === toolsState.blockHeroLv);
        });
        updateMeleeBlockDOM();
        return;
      }
      const blkExtraBtn = target.closest('[data-tl-blk-extra]');
      if (blkExtraBtn) {
        toolsState.blockExtra = Number(blkExtraBtn.getAttribute('data-tl-blk-extra') || 0);
        toolsContainer.querySelectorAll('[data-tl-blk-extra]').forEach((b) => {
          b.classList.toggle('is-on', Number(b.getAttribute('data-tl-blk-extra')) === toolsState.blockExtra);
        });
        updateMeleeBlockDOM();
        return;
      }
      const blkDrBtn = target.closest('[data-tl-blk-dr]');
      if (blkDrBtn) {
        toolsState.blockDmgRed = Number(blkDrBtn.getAttribute('data-tl-blk-dr') || 0);
        const drEl = toolsContainer.querySelector('#tl-blk-dr');
        if (drEl) drEl.value = String(toolsState.blockDmgRed);
        toolsContainer.querySelectorAll('[data-tl-blk-dr]').forEach((b) => {
          b.classList.toggle('is-on', Number(b.getAttribute('data-tl-blk-dr')) === toolsState.blockDmgRed);
        });
        updateMeleeBlockDOM();
        return;
      }
      const blkHpBtn = target.closest('[data-tl-blk-hp]');
      if (blkHpBtn) {
        toolsState.blockHeroHp = Number(blkHpBtn.getAttribute('data-tl-blk-hp') || 4000);
        const hpEl = toolsContainer.querySelector('#tl-blk-hp');
        if (hpEl) hpEl.value = String(Math.min(30000, Math.max(500, toolsState.blockHeroHp)));
        const hpNum = toolsContainer.querySelector('#tl-blk-hp-num');
        if (hpNum) hpNum.value = String(toolsState.blockHeroHp);
        toolsContainer.querySelectorAll('[data-tl-blk-hp]').forEach((b) => {
          b.classList.toggle('is-on', Number(b.getAttribute('data-tl-blk-hp')) === toolsState.blockHeroHp);
        });
        updateMeleeBlockDOM();
        return;
      }
      const blkMrBtn = target.closest('[data-tl-blk-mr]');
      if (blkMrBtn) {
        toolsState.blockMr = Number(blkMrBtn.getAttribute('data-tl-blk-mr') || 25);
        const mrEl = toolsContainer.querySelector('#tl-blk-mr');
        if (mrEl) mrEl.value = String(toolsState.blockMr);
        toolsContainer.querySelectorAll('[data-tl-blk-mr]').forEach((b) => {
          b.classList.toggle('is-on', Number(b.getAttribute('data-tl-blk-mr')) === toolsState.blockMr);
        });
        updateMeleeBlockDOM();
        return;
      }
      const blkFormBtn = target.closest('[data-tl-blk-form]');
      if (blkFormBtn) {
        toolsState.blockForm = blkFormBtn.getAttribute('data-tl-blk-form') || 'elite';
        toolsContainer.querySelectorAll('[data-tl-blk-form]').forEach((b) => {
          b.classList.toggle('is-on', b.getAttribute('data-tl-blk-form') === toolsState.blockForm);
        });
        updateMeleeBlockDOM();
        return;
      }
      const blkStrongBtn = target.closest('[data-tl-blk-strong]');
      if (blkStrongBtn) {
        toolsState.blockExtraStrong = !toolsState.blockExtraStrong;
        blkStrongBtn.classList.toggle('is-on', toolsState.blockExtraStrong);
        updateMeleeBlockDOM();
        return;
      }

      // Tab 4A: Armor preset clicks
      const armPreset = target.closest('[data-tl-arm-base]');
      if (armPreset) {
        toolsState.armorBase = Number(armPreset.getAttribute('data-tl-arm-base') || 0);
        const inp = toolsContainer.querySelector('#tl-arm-base');
        const num = toolsContainer.querySelector('#tl-arm-base-num');
        if (inp) inp.value = String(toolsState.armorBase);
        if (num) num.value = String(toolsState.armorBase);
        toolsContainer.querySelectorAll('[data-tl-arm-base]').forEach((b) => {
          b.classList.toggle('is-on', Number(b.getAttribute('data-tl-arm-base')) === toolsState.armorBase);
        });
        updateArmorChartDOM();
        return;
      }
      const armAdd = target.closest('[data-tl-arm-add]');
      if (armAdd) {
        const d = Number(armAdd.getAttribute('data-tl-arm-add') || 0);
        toolsState.armorMinus = Math.min(80, Math.max(0, toolsState.armorMinus + d));
        const inp = toolsContainer.querySelector('#tl-arm-minus');
        if (inp) inp.value = String(toolsState.armorMinus);
        updateArmorChartDOM();
        return;
      }
      if (target.closest('#tl-arm-reset-minus')) {
        toolsState.armorMinus = 0;
        const inp = toolsContainer.querySelector('#tl-arm-minus');
        if (inp) inp.value = '0';
        updateArmorChartDOM();
        return;
      }
      if (target.closest('#tl-arm-share')) {
        if (typeof DC.copyCleanShareUrl === 'function') {
          DC.copyCleanShareUrl('/tools/armor/', { base: toolsState.armorBase, minus: toolsState.armorMinus });
        }
        return;
      }
      if (target.closest('#tl-blk-share')) {
        if (typeof DC.copyCleanShareUrl === 'function') {
          DC.copyCleanShareUrl('/tools/block/', {
            diff: toolsState.blockDiff,
            lv: toolsState.blockHeroLv,
            hp: toolsState.blockHeroHp,
            mr: toolsState.blockHeroMr,
            armor: toolsState.blockArmor,
            form: toolsState.blockForm,
            stage: toolsState.blockStage,
            deadly: toolsState.blockDeadly ? 1 : 0,
          });
        }
        return;
      }
      if (target.closest('#tl-souv-flex-card')) {
        if (window.MidwayShareCards && typeof window.MidwayShareCards.openAchievementFlexCard === 'function') {
          const allRelics = ((DC.entriesByCategory && DC.entriesByCategory.relic) || []).slice();
          const allAntiques = ((DC.entriesByCategory && DC.entriesByCategory.antique) || []).slice();
          const allHeroes = ((DC.data && Array.isArray(DC.data.heroes) ? DC.data.heroes : [])).slice();
          window.MidwayShareCards.openAchievementFlexCard({
            souvSet: toolsState.souvCollected,
            antSet: toolsState.antCollected,
            heroSet: toolsState.heroPkCollected,
            allRelics,
            allAntiques,
            allHeroes,
          });
        }
        return;
      }

      // 3-in-1 Achievement checklist, screenshot scanner & hero recommender controls
      const achModeBtn = target.closest('[data-tl-achmode]');
      if (achModeBtn) {
        const nextM = achModeBtn.getAttribute('data-tl-achmode') || 'souvenirs';
        if (nextM !== toolsState.achSubMode) {
          toolsState.achSubMode = nextM;
          toolsState.souvSearch = '';
          toolsState.souvShowAllHeroes = false;
          renderToolsDOM();
        }
        return;
      }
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
      const aHero = target.closest('[data-tl-ant-hero]');
      if (aHero) {
        const slug = aHero.getAttribute('data-tl-ant-hero') || '';
        toolsState.antHeroFilter = toolsState.antHeroFilter === slug ? '' : slug;
        if (toolsState.antHeroFilter) toolsState.antFilter = 'missing';
        renderToolsDOM();
        return;
      }
      if (target.closest('#tl-ant-clear-hero')) {
        toolsState.antHeroFilter = '';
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
      const swapPairBtn = target.closest('[data-tl-souv-swap]');
      if (swapPairBtn) {
        const [idA, idB] = String(swapPairBtn.getAttribute('data-tl-souv-swap') || '').split('|');
        if (idA && idB) {
          const hasA = toolsState.souvCollected.has(idA);
          const hasB = toolsState.souvCollected.has(idB);
          if (hasB) toolsState.souvCollected.add(idA); else toolsState.souvCollected.delete(idA);
          if (hasA) toolsState.souvCollected.add(idB); else toolsState.souvCollected.delete(idB);
          saveJsonLS(STORAGE_SOUV_COL, Array.from(toolsState.souvCollected));
          if (toolsState.souvScanResult && Array.isArray(toolsState.souvScanResult.cells)) {
            for (const c of toolsState.souvScanResult.cells) {
              if (c.id === idA) c.id = idB;
              else if (c.id === idB) c.id = idA;
            }
          }
          renderToolsDOM();
          DC.toast(L('🔄 已一键互换同图标纪念品状态！', '🔄 Swapped identical-icon pair!'), 'info', 1800);
        }
        return;
      }
      if (target.closest('#tl-souv-reset-all')) {
        const m = toolsState.achSubMode || 'souvenirs';
        getAchCollectionSet(m).clear();
        saveAchCollection(m);
        toolsState.souvScanResult = null;
        renderToolsDOM();
        DC.toast(L('已清空当前成就进度', 'Cleared current achievement progress'), 'info', 2000);
        return;
      }
      const sFilter = target.closest('[data-tl-sfilter]');
      if (sFilter) {
        toolsState.souvFilter = sFilter.getAttribute('data-tl-sfilter') || 'all';
        renderToolsDOM();
        return;
      }
      const aFilter = target.closest('[data-tl-afilter]');
      if (aFilter) {
        toolsState.antFilter = aFilter.getAttribute('data-tl-afilter') || 'all';
        renderToolsDOM();
        return;
      }
      const hFilter = target.closest('[data-tl-hfilter]');
      if (hFilter) {
        toolsState.heroPkFilter = hFilter.getAttribute('data-tl-hfilter') || 'all';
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
      const tAnt = target.closest('[data-tl-toggle-ant]');
      if (tAnt) {
        const aid = tAnt.getAttribute('data-tl-toggle-ant');
        if (aid) {
          if (toolsState.antCollected.has(aid)) toolsState.antCollected.delete(aid);
          else toolsState.antCollected.add(aid);
          saveJsonLS(STORAGE_ANT_COL, Array.from(toolsState.antCollected));
          renderToolsDOM();
        }
        return;
      }
      const tHpk = target.closest('[data-tl-toggle-hpk]');
      if (tHpk) {
        const slug = tHpk.getAttribute('data-tl-toggle-hpk');
        if (slug) {
          if (toolsState.heroPkCollected.has(slug)) toolsState.heroPkCollected.delete(slug);
          else toolsState.heroPkCollected.add(slug);
          saveJsonLS(STORAGE_HERO_PK, Array.from(toolsState.heroPkCollected));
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
        const mode = toolsState.achSubMode || 'souvenirs';
        let txt = '';
        if (mode === 'antiques') {
          const allAnt = (DC.entriesByCategory && DC.entriesByCategory.antique) || [];
          const cnt = allAnt.filter((a) => toolsState.antCollected.has(a.id)).length;
          const recs = computeMissingAntiqueHeroRecs(allAnt).slice(0, 3);
          const recLine = recs.length
            ? (isZh()
              ? `\n🎯 推荐优先刷：${recs.map((h) => `${getHeroDisplayName(h.slug)}(可合${h.missingCnt}件)`).join('、')}`
              : isRu()
                ? `\n🎯 Лучшие герои: ${recs.map((h) => `${getHeroDisplayName(h.slug)} (нет ${h.missingCnt})`).join(', ')}`
                : `\n🎯 Best heroes next: ${recs.map((h) => `${getHeroDisplayName(h.slug)} (${h.missingCnt} missing)`).join(', ')}`)
            : '';
          txt = isZh()
            ? `⚔️ 我的迷乱奇境「22 古董成就」进度：已合成 ${cnt} / 22（全库 ${allAnt.length} 种）！${recLine}\n📸 3合1成就截图查 👉 dota2midway.site/#/tools/souvenirs`
            : isRu()
              ? `⚔️ Мой прогресс «22 антиквариата» в Midway of Madness: ${cnt} / 22 (всего ${allAnt.length})!${recLine}\n📸 Сканер достижений 👉 dota2midway.site/#/tools/souvenirs`
              : `⚔️ My Midway of Madness "Build 22 Antiques" progress: ${cnt} / 22 (${allAnt.length} total)!${recLine}\n📸 3-in-1 Achievement Scanner 👉 dota2midway.site/#/tools/souvenirs`;
        } else if (mode === 'heroes') {
          const allH = (DC.data && Array.isArray(DC.data.heroes) ? DC.data.heroes : []);
          const cnt = allH.filter((h) => toolsState.heroPkCollected.has(h.slug)).length;
          const rem = allH.filter((h) => !toolsState.heroPkCollected.has(h.slug)).slice(0, 6).map((h) => getHeroDisplayName(h.slug));
          const remLine = rem.length
            ? (isZh() ? `\n⬜ 还差：${rem.join('、')}${allH.length - cnt > 6 ? ' 等' : ''}` : isRu() ? `\n⬜ Остались: ${rem.join(', ')}${allH.length - cnt > 6 ? '…' : ''}` : `\n⬜ Remaining: ${rem.join(', ')}${allH.length - cnt > 6 ? '…' : ''}`)
            : '';
          txt = isZh()
            ? `👑 我的迷乱奇境「全英雄通难5木偶王」进度：${cnt} / ${allH.length}！${remLine}\n📸 3合1成就截图查 👉 dota2midway.site/#/tools/souvenirs`
            : isRu()
              ? `👑 Мой прогресс «Король марионеток за всех героев»: ${cnt} / ${allH.length}!${remLine}\n📸 Сканер достижений 👉 dota2midway.site/#/tools/souvenirs`
              : `👑 My Midway of Madness "Puppet King Every Hero" progress: ${cnt} / ${allH.length}!${remLine}\n📸 3-in-1 Achievement Scanner 👉 dota2midway.site/#/tools/souvenirs`;
        } else {
          const allRelics = (DC.entriesByCategory && DC.entriesByCategory.relic) || [];
          const cnt = allRelics.filter((r) => toolsState.souvCollected.has(r.id)).length;
          const pct = allRelics.length ? ((cnt / allRelics.length) * 100).toFixed(1) : '0.0';
          const recs = computeMissingHeroRecs(allRelics).slice(0, 3);
          const recLine = recs.length
            ? (isZh()
              ? `\n🎯 推荐优先刷：${recs.map((h) => `${getHeroDisplayName(h.slug)}(缺${h.exclMissing}专+${h.univMissing}通)`).join('、')}`
              : isRu()
                ? `\n🎯 Лучшие герои: ${recs.map((h) => `${getHeroDisplayName(h.slug)} (${h.exclMissing} экскл. + ${h.univMissing} общ.)`).join(', ')}`
                : `\n🎯 Best heroes next: ${recs.map((h) => `${getHeroDisplayName(h.slug)} (${h.exclMissing} excl + ${h.univMissing} pool)`).join(', ')}`)
            : '';
          txt = isZh()
            ? `🏺 我的迷乱奇境纪念品图鉴进度：已收集 ${cnt} / ${allRelics.length} (${pct}%)！${recLine}\n📸 3合1成就截图查 👉 dota2midway.site/#/tools/souvenirs`
            : isRu()
              ? `🏺 Мой прогресс сувениров Midway of Madness: собрано ${cnt} / ${allRelics.length} (${pct}%)!${recLine}\n📸 Сканер достижений 👉 dota2midway.site/#/tools/souvenirs`
              : `🏺 My Midway of Madness Souvenir Codex: ${cnt} / ${allRelics.length} (${pct}%) collected!${recLine}\n📸 3-in-1 Achievement Scanner 👉 dota2midway.site/#/tools/souvenirs`;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() =>
            DC.toast(L('📋 成就进度与推荐清单已复制！', '📋 Achievement progress copied!'), 'info', 2200)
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
      const res = toolsState.souvScanResult;
      const kind = res.kind || 'souvenirs';
      const colSet = getAchCollectionSet(kind);
      const findNearestCell = (ev) => {
        const rect = scanCanvas.getBoundingClientRect();
        const fx = ((ev.clientX - rect.left) / rect.width) * res.crop.w + res.crop.x;
        const fy = ((ev.clientY - rect.top) / rect.height) * res.crop.h + res.crop.y;
        let best = null;
        const maxR = Math.max(res.grid.stepX || res.grid.step, res.grid.stepY || res.grid.step) * 0.56;
        let bestD2 = maxR * maxR;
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
          hoverEl.textContent = L('把鼠标移到预览图图标上查看识别名称，点击可快速切换已完成/未完成。', 'Hover over any icon to inspect; click to toggle Owned / Missing.');
          return;
        }
        const owned = colSet.has(c.id);
        let name = c.id;
        let detail = '';
        if (kind === 'heroes') {
          name = getHeroDisplayName(c.id);
          detail = ` · ${L('难5木偶王', 'Puppet King')}`;
        } else {
          const ent = DC.entryById && DC.entryById[c.id];
          name = ent ? DC.cleanName(isZh() ? (ent.title || ent.en) : (ent.en || ent.title)) : c.id;
          if (kind === 'souvenirs') {
            detail = ent && ent.hero ? ` · ${L('专属', 'Exclusive')}: ${getHeroDisplayName(ent.hero)}` : ` · ${L('通用池', 'Pool')}`;
          } else if (ent && Number(ent.cost || 0) > 0) {
            detail = ` · ${DC.fmtNum(ent.cost)}g`;
          }
        }
        hoverEl.textContent = `${owned ? '✅' : '⬜'} ${name}${detail} (${Math.round(c.confidence * 100)}%) — ${L('点击切换状态', 'Click to toggle')}`;
      };
      scanCanvas.onclick = (ev) => {
        const c = findNearestCell(ev);
        if (!c) return;
        if (colSet.has(c.id)) colSet.delete(c.id);
        else colSet.add(c.id);
        saveAchCollection(kind);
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
    if (sub === 'shuffle' || sub === 'wheel' || sub === 'souvenirs' || sub === 'armor' || sub === 'rubick' || sub === 'shop') {
      toolsState.subtab = sub;
      if (sub === 'armor') toolsState.calcSubMode = 'armor';
    } else if (sub === 'reroll') {
      toolsState.subtab = 'shop';
    } else if (sub === 'combat' || sub === 'calc' || sub === 'block' || sub === 'cdr' || sub === 'ehp' || sub === 'kill') {
      toolsState.subtab = 'armor';
      if (sub === 'block' || sub === 'cdr' || sub === 'ehp' || sub === 'kill') toolsState.calcSubMode = sub;
    }
    // Hydrate shareable deep-link query params for calculators
    if (params) {
      if (params.diff !== undefined) toolsState.blockDiff = Math.max(1, Math.min(999, parseInt(params.diff, 10) || toolsState.blockDiff));
      if (params.lv !== undefined) toolsState.blockHeroLv = Math.max(1, Math.min(30, parseInt(params.lv, 10) || toolsState.blockHeroLv));
      if (params.hp !== undefined) toolsState.blockHeroHp = Math.max(500, Math.min(200000, parseInt(params.hp, 10) || toolsState.blockHeroHp));
      if (params.mr !== undefined) toolsState.blockHeroMr = Math.max(0, Math.min(95, parseInt(params.mr, 10) || toolsState.blockHeroMr));
      if (params.armor !== undefined) toolsState.blockArmor = Math.max(-30, Math.min(150, parseInt(params.armor, 10) || toolsState.blockArmor));
      if (params.form && ['normal', 'eldritch', 'both'].includes(String(params.form))) toolsState.blockForm = String(params.form);
      if (params.stage !== undefined) toolsState.blockStage = String(params.stage);
      if (params.deadly !== undefined) toolsState.blockDeadly = String(params.deadly) === '1';
      if (params.base !== undefined) toolsState.armorBase = Math.max(0, Math.min(150, parseInt(params.base, 10) || toolsState.armorBase));
      if (params.minus !== undefined) toolsState.armorMinus = Math.max(0, Math.min(80, parseInt(params.minus, 10) || toolsState.armorMinus));
      if (params.hero && DC.heroBySlug && DC.heroBySlug[params.hero]) toolsState.rubickHero = String(params.hero);
      if (params.item) toolsState.rubickItem = String(params.item);
      if (params.luck !== undefined) toolsState.rubickLuck = Math.max(0, Math.min(36, parseInt(params.luck, 10) || 0));
      if (params.gem !== undefined) toolsState.rubickGemGold = Math.max(0, Math.min(5000, parseInt(params.gem, 10) || 0));
    }
    renderToolsDOM();
  }

  if (window.DC && typeof window.DC.registerView === 'function') {
    window.DC.registerView('tools', renderToolsView);
  }
})();
