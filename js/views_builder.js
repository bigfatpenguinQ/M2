/* ============================================================================
   Dota 2 Midway of Madness — #/builder 剧场战备台 Pro
   dota2midway.site · js/views_builder.js
   ============================================================================ */
(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // Scoped View Styles (CSS variables from css/theater.css)
  // --------------------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById('dc-style-builder')) return;
    const style = document.createElement('style');
    style.id = 'dc-style-builder';
    style.textContent = `
      #view-builder .b-cmd-bar {
        padding: 14px 16px;
        margin-bottom: 18px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px 16px;
      }
      #view-builder .b-hero-trigger {
        display: inline-flex;
        align-items: center;
        gap: 11px;
        padding: 6px 12px 6px 6px;
        border-radius: var(--radius-md);
        border: 1px solid var(--border-strong);
        background: linear-gradient(135deg, rgba(45, 31, 68, 0.9), rgba(22, 14, 34, 0.95));
        color: var(--text);
        text-align: left;
        transition: all 0.18s var(--ease-out);
        box-shadow: 0 6px 18px rgba(4, 2, 10, 0.45);
      }
      #view-builder .b-hero-trigger:hover {
        border-color: var(--gold-bright);
        transform: translateY(-1px);
        box-shadow: var(--shadow-gold-glow);
      }
      #view-builder .b-hero-thumb {
        width: 44px;
        height: 56px;
        border-radius: 8px;
        object-fit: cover;
        object-position: center top;
        border: 1px solid rgba(229, 193, 107, 0.55);
        flex-shrink: 0;
      }
      #view-builder .b-hero-meta {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 110px;
      }
      #view-builder .b-hero-name {
        font-family: var(--font-display);
        font-size: 16px;
        font-weight: 700;
        color: var(--gold-bright);
        line-height: 1.2;
      }
      #view-builder .b-hero-sub {
        font-size: 11.5px;
        color: var(--text-dim);
        display: flex;
        align-items: center;
        gap: 5px;
      }
      #view-builder .b-ctrl-group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px 14px;
      }
      #view-builder .b-lv-box {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.65);
        border: 1px solid var(--border);
      }
      #view-builder .b-lv-box input[type="range"] {
        width: 110px;
        accent-color: var(--gold);
        cursor: pointer;
      }
      #view-builder .b-lv-num {
        font-family: var(--font-display);
        font-size: 15px;
        font-weight: 700;
        color: var(--gold-bright);
        min-width: 44px;
        text-align: right;
      }
      #view-builder .b-hero-drawer {
        margin-bottom: 18px;
        padding: 16px;
      }
      #view-builder .b-hero-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(98px, 1fr));
        gap: 8px;
        max-height: 360px;
        overflow-y: auto;
        padding-right: 4px;
      }
      #view-builder .b-deck {
        display: grid;
        grid-template-columns: minmax(0, 1.18fr) minmax(360px, 1fr);
        gap: 18px;
        align-items: start;
      }
      #view-builder .b-panel {
        padding: 18px;
      }
      #view-builder .b-batch-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 9px 12px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.58);
        border: 1px solid var(--border);
        margin-bottom: 12px;
      }
      #view-builder .b-batch-btns {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      #view-builder .b-gem-preset {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 8px;
        border-radius: 6px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.04);
        font-size: 11.5px;
        font-weight: 600;
        color: var(--text-dim);
        transition: all 0.15s ease;
      }
      #view-builder .b-gem-preset:hover {
        border-color: var(--gold);
        color: var(--text);
        background: rgba(229, 193, 107, 0.12);
      }
      #view-builder .b-gem-preset img {
        width: 14px;
        height: 14px;
        object-fit: contain;
      }
      #view-builder .b-equip-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      #view-builder .b-slot-card {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 12px;
        border-radius: var(--radius-md);
        background: rgba(11, 7, 18, 0.56);
        border: 1px dashed rgba(229, 193, 107, 0.28);
        min-height: 132px;
        min-width: 0;
        overflow: hidden;
        transition: border-color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
      }
      #view-builder .b-slot-card.is-filled {
        border-style: solid;
        border-color: rgba(229, 193, 107, 0.36);
        background: linear-gradient(165deg, rgba(35, 24, 54, 0.88), rgba(20, 13, 33, 0.94));
      }
      #view-builder .b-slot-card.is-active {
        border-color: var(--gold-bright);
        box-shadow: 0 0 0 2px rgba(247, 220, 148, 0.35), var(--shadow-gold-glow);
      }
      #view-builder .b-slot-card.is-cursed {
        border-color: rgba(225, 29, 72, 0.65);
        box-shadow: inset 0 0 24px rgba(225, 29, 72, 0.12);
      }
      #view-builder .b-slot-empty {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        background: transparent;
        border: 0;
        color: var(--text-dim);
        font-size: 12.5px;
        font-weight: 600;
        padding: 12px 6px;
        width: 100%;
      }
      #view-builder .b-slot-empty:hover {
        color: var(--gold-bright);
      }
      #view-builder .b-slot-plus {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        border: 1px dashed rgba(229, 193, 107, 0.45);
        color: var(--gold);
        font-size: 18px;
        line-height: 1;
      }
      #view-builder .b-slot-top {
        display: flex;
        align-items: center;
        gap: 9px;
        min-width: 0;
      }
      #view-builder .b-slot-ico {
        width: 48px;
        height: 36px;
        border-radius: 6px;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.42);
        background: var(--bg-void);
        flex-shrink: 0;
        cursor: pointer;
      }
      #view-builder .b-ico-fallback {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--gold);
        font-size: 16px;
        background: rgba(24, 16, 38, 0.9);
      }
      #view-builder .b-slot-info {
        flex: 1;
        min-width: 0;
      }
      #view-builder .b-slot-name {
        font-size: 13.5px;
        font-weight: 700;
        color: var(--text);
        line-height: 1.3;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        word-break: break-word;
      }
      #view-builder .b-slot-meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px 7px;
        margin-top: 3px;
        font-size: 11px;
        color: var(--text-dim);
      }
      #view-builder .socket-chip {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        white-space: nowrap;
        flex-shrink: 0;
      }
      #view-builder .b-slot-actions-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
        min-width: 0;
      }
      #view-builder .b-slot-actions {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }
      #view-builder .b-mini-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 24px;
        padding: 0 8px;
        border-radius: 5px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.045);
        color: var(--text-dim);
        font-size: 11px;
        font-weight: 600;
        white-space: nowrap;
        transition: all 0.14s ease;
      }
      #view-builder .b-mini-btn:hover {
        color: var(--gold-bright);
        border-color: var(--border-strong);
        background: rgba(229, 193, 107, 0.12);
      }
      #view-builder .b-mini-btn.is-del:hover {
        color: var(--crimson-bright);
        border-color: rgba(224, 62, 82, 0.55);
        background: var(--crimson-soft);
      }
      #view-builder .b-gem-rules {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        gap: 5px;
        min-width: 0;
        max-width: 100%;
      }
      #view-builder .b-gem-pill {
        display: inline-block;
        font-size: 10.5px;
        line-height: 1.35;
        padding: 2px 7px;
        border-radius: 5px;
        font-weight: 600;
        min-width: 0;
        max-width: 100%;
        white-space: normal;
        overflow-wrap: anywhere;
        word-break: break-word;
      }
      #view-builder .b-curse-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: 24px;
        padding: 0 7px;
        border-radius: 5px;
        border: 1px solid rgba(225, 29, 72, 0.34);
        background: rgba(225, 29, 72, 0.08);
        color: #fda4af;
        font-size: 10.5px;
        font-weight: 700;
        white-space: nowrap;
        flex-shrink: 0;
        transition: all 0.15s ease;
      }
      #view-builder .b-curse-btn:hover {
        border-color: var(--r-eldritch);
        background: rgba(225, 29, 72, 0.18);
      }
      #view-builder .b-curse-btn.is-on {
        color: #fff;
        background: linear-gradient(135deg, #e11d48, #9f1239);
        border-color: #fb7185;
        box-shadow: 0 0 12px rgba(225, 29, 72, 0.42);
      }
      #view-builder .b-sockets-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding-top: 7px;
        border-top: 1px solid rgba(255, 255, 255, 0.07);
        min-width: 0;
      }
      #view-builder .b-sockets-list {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: nowrap;
        min-width: 0;
        overflow-x: auto;
        scrollbar-width: none;
      }
      #view-builder .b-sockets-list::-webkit-scrollbar {
        display: none;
      }
      #view-builder .b-socket-btn {
        position: relative;
        width: 26px;
        height: 26px;
        flex-shrink: 0;
        padding: 2px;
        border-radius: 7px;
        border: 1.5px solid rgba(255, 255, 255, 0.15);
        background: rgba(11, 7, 18, 0.85);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.14s ease, border-color 0.15s ease, box-shadow 0.15s ease;
      }
      #view-builder .b-socket-btn:hover {
        transform: scale(1.1);
      }
      #view-builder .b-socket-btn img {
        width: 18px;
        height: 18px;
        object-fit: contain;
      }
      #view-builder .b-socket-btn.tier-0 { border-color: rgba(124, 111, 145, 0.45); opacity: 0.78; }
      #view-builder .b-socket-btn.tier-1 { border-color: var(--r-common); box-shadow: 0 0 8px rgba(74, 222, 128, 0.35); }
      #view-builder .b-socket-btn.tier-2 { border-color: var(--r-uncommon); box-shadow: 0 0 8px rgba(56, 189, 248, 0.4); }
      #view-builder .b-socket-btn.tier-3 { border-color: var(--r-rare); box-shadow: 0 0 9px rgba(192, 132, 252, 0.45); }
      #view-builder .b-socket-btn.tier-4 { border-color: var(--r-legendary); box-shadow: 0 0 10px rgba(251, 191, 36, 0.55); }
      #view-builder .b-socket-btn.tier-5 {
        border-color: var(--r-ancient);
        background: radial-gradient(circle, rgba(251, 113, 133, 0.32), rgba(18, 8, 22, 0.94));
        box-shadow: 0 0 12px rgba(251, 113, 133, 0.65);
      }
      #view-builder .b-socket-btn.tier-5 img {
        filter: hue-rotate(-32deg) saturate(1.8) brightness(1.15);
      }
      #view-builder .b-mult-pill {
        font-size: 11px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(229, 193, 107, 0.12);
        border: 1px solid rgba(229, 193, 107, 0.32);
        color: var(--gold-bright);
        white-space: nowrap;
        flex-shrink: 0;
      }
      #view-builder .b-picker-box {
        margin-top: 14px;
        padding: 14px;
        border-radius: var(--radius-md);
        background: rgba(11, 7, 18, 0.85);
        border: 1px solid var(--border-strong);
        box-shadow: var(--shadow-elev);
      }
      #view-builder .b-picker-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
        gap: 8px;
        max-height: 310px;
        overflow-y: auto;
        margin-top: 10px;
        padding-right: 4px;
      }
      #view-builder .b-pick-card {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 7px 9px;
        border-radius: var(--radius-sm);
        border: 1px solid var(--border);
        background: rgba(28, 19, 44, 0.85);
        color: var(--text);
        text-align: left;
        transition: all 0.14s ease;
      }
      #view-builder .b-pick-card:hover {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.14);
        transform: translateY(-1px);
      }
      #view-builder .b-pick-card img {
        width: 38px;
        height: 29px;
        border-radius: 5px;
        object-fit: cover;
        border: 1px solid rgba(255, 255, 255, 0.14);
        flex-shrink: 0;
      }
      #view-builder .b-pick-card.is-relic img {
        width: 34px;
        height: 34px;
      }
      #view-builder .b-souvenir-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
      }
      #view-builder .b-souv-slot {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 6px;
        padding: 10px 8px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.56);
        border: 1px dashed rgba(229, 193, 107, 0.28);
        min-height: 98px;
        justify-content: center;
        transition: all 0.15s ease;
      }
      #view-builder .b-souv-slot.is-filled {
        border-style: solid;
        border-color: rgba(192, 132, 252, 0.45);
        background: linear-gradient(170deg, rgba(42, 26, 66, 0.86), rgba(18, 12, 30, 0.94));
      }
      #view-builder .b-souv-slot.is-active {
        border-color: var(--gold-bright);
        box-shadow: 0 0 0 2px rgba(247, 220, 148, 0.35);
      }
      #view-builder .b-souv-ico {
        width: 40px;
        height: 40px;
        border-radius: 8px;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.45);
      }
      #view-builder .b-souv-del {
        position: absolute;
        top: 5px;
        right: 5px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(11, 7, 18, 0.85);
        color: var(--text-dim);
        font-size: 11px;
        display: grid;
        place-items: center;
      }
      #view-builder .b-souv-del:hover {
        color: var(--crimson-bright);
        border-color: var(--crimson);
      }
      #view-builder .b-kpi-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      #view-builder .b-kpi-tile {
        padding: 12px 14px;
        border-radius: var(--radius-md);
        background: linear-gradient(155deg, rgba(35, 24, 54, 0.88), rgba(18, 12, 30, 0.96));
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      #view-builder .b-kpi-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 2px 6px;
        font-size: 11.5px;
        font-weight: 600;
        color: var(--text-dim);
      }
      #view-builder .b-kpi-top > span:first-child {
        white-space: nowrap;
      }
      #view-builder .b-kpi-val {
        font-family: var(--font-display);
        font-size: clamp(18px, 1.9vw, 23px);
        font-weight: 700;
        color: var(--gold-bright);
        line-height: 1.2;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      #view-builder .b-kpi-delta {
        font-size: 11.5px;
        font-weight: 700;
        color: var(--emerald);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      #view-builder .b-kpi-sub {
        font-size: 11px;
        color: var(--text-muted);
      }
      #view-builder .b-attr-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 12px;
        padding: 10px 12px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.55);
        border: 1px solid var(--border-subtle);
      }
      #view-builder .b-boss-sim {
        margin-top: 16px;
        padding: 16px;
      }
      #view-builder .b-boss-head {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
      }
      #view-builder .b-boss-ava {
        width: 52px;
        height: 52px;
        border-radius: 10px;
        object-fit: cover;
        border: 1.5px solid rgba(255, 92, 112, 0.55);
        background: var(--bg-void);
        flex-shrink: 0;
      }
      #view-builder .b-boss-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        margin-top: 10px;
      }
      #view-builder .b-boss-stat {
        padding: 9px 11px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.62);
        border: 1px solid rgba(255, 255, 255, 0.08);
      }
      #view-builder .b-boss-stat.is-accent {
        border-color: rgba(229, 193, 107, 0.34);
        background: rgba(34, 21, 50, 0.72);
      }
      #view-builder .b-surv-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 700;
      }
      #view-builder .b-surv-ok { color: var(--emerald); background: var(--emerald-soft); border: 1px solid rgba(52, 211, 153, 0.42); }
      #view-builder .b-surv-warn { color: var(--amber); background: var(--amber-soft); border: 1px solid rgba(251, 191, 36, 0.45); }
      #view-builder .b-surv-danger { color: var(--crimson-bright); background: var(--crimson-soft); border: 1px solid rgba(224, 62, 82, 0.5); }
      #view-builder .b-ability-strip {
        margin-top: 16px;
        padding: 16px;
      }
      #view-builder .b-ab-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-top: 10px;
      }
      #view-builder .b-ab-card {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 10px 12px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.58);
        border: 1px solid var(--border);
      }
      #view-builder .b-ab-ico {
        width: 40px;
        height: 40px;
        border-radius: 7px;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.36);
        flex-shrink: 0;
      }
      #view-builder .b-shop-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      @media (max-width: 1080px) {
        #view-builder .b-deck { grid-template-columns: minmax(0, 1fr); }
      }
      @media (max-width: 720px) {
        #view-builder .b-equip-grid { grid-template-columns: minmax(0, 1fr); }
        #view-builder .b-souvenir-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 640px) {
        #view-builder .b-panel { padding: 14px; }
        #view-builder .b-mini-btn {
          min-height: 36px;
          height: auto;
          padding: 6px 10px;
          font-size: 12px;
        }
        #view-builder .b-curse-btn {
          min-height: 36px;
          height: auto;
          padding: 6px 10px;
          font-size: 11.5px;
        }
        #view-builder .b-socket-btn {
          width: 34px;
          height: 34px;
        }
        #view-builder .b-socket-btn img {
          width: 22px;
          height: 22px;
        }
      }
      @media (max-width: 420px) {
        #view-builder .b-sockets-row {
          flex-wrap: wrap;
          align-items: center;
          justify-content: flex-start;
          row-gap: 7px;
        }
        #view-builder .b-sockets-list {
          flex: 1 1 100%;
          flex-wrap: wrap;
          overflow-x: visible;
        }
        #view-builder .b-mult-pill {
          margin-left: auto;
        }
      }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // Gem Socket Tiers (Official Valve Icons)
  // --------------------------------------------------------------------------
  const GEM_TIERS = [
    { tier: 0, key: 'empty', cn: '空槽', short: '空', pct: 0, icon: 'art/ui/socket.png', color: '#7c6f91' },
    { tier: 1, key: 'common', cn: '普通', short: '绿', pct: 15, icon: 'art/ui/affix_common.png', color: '#4ade80' },
    { tier: 2, key: 'uncommon', cn: '罕见', short: '蓝', pct: 30, icon: 'art/ui/affix_uncommon.png', color: '#38bdf8' },
    { tier: 3, key: 'rare', cn: '稀有', short: '紫', pct: 50, icon: 'art/ui/affix_rare.png', color: '#c084fc' },
    { tier: 4, key: 'legendary', cn: '传说', short: '金', pct: 75, icon: 'art/ui/affix_legendary.png', color: '#fbbf24' },
    { tier: 5, key: 'ancient', cn: '远古', short: '红', pct: 100, icon: 'art/ui/affix_legendary.png', color: '#fb7185' },
  ];

  // Known armor shred values on common Midway items (for Boss Target Dummy realism)
  const ITEM_ARMOR_SHRED = {
    item_desolator: 6,
    item_assault: 5,
    item_solar_crest: 7,
    item_stygian_desolator: 10,
    item_dc_desolator_2: 10,
    item_orb_of_corrosion: 3,
    item_blight_stone: 2,
  };

  // --------------------------------------------------------------------------
  // Persistent Builder State
  // --------------------------------------------------------------------------
  const state = {
    initialized: false,
    hero: 'mars',
    level: 25,
    cogMode: 'max', // 'saved' | 'max' | 'none'
    slots: ['', '', '', '', '', ''],
    sockets: [[], [], [], [], [], []], // per-slot array of 0..5 tiers
    cursed: [false, false, false, false, false, false],
    souvenirs: ['', '', '', ''],
    leftTab: 'loadout', // 'loadout' | 'shopping'
    activeSlot: -1,
    activeSouvenirSlot: -1,
    heroPickerOpen: false,
    heroPickerAttr: 'any',
    heroPickerQ: '',
    pickerPool: 'hero', // 'hero' | 'all' | 'antique'
    pickerGemFilter: 'all', // 'all' | 'stat' | 'active'
    pickerQ: '',
    souvPool: 'exclusive', // 'exclusive' | 'shared' | 'all'
    souvQ: '',
    bossId: 'cogliacci_transformed',
    diffLv: 25,
    importedLabel: '',
  };

  let hostEl = null;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function locStat(k) {
    if (k === null || k === undefined) return '';
    return (window.DC && typeof DC.localizeStatKey === 'function') ? DC.localizeStatKey(k) : String(k);
  }

  function cleanVal(v) {
    return (window.DC && typeof DC.fmtCleanVal === 'function') ? DC.fmtCleanVal(v) : v;
  }

  function localizeGemList(arr) {
    if (!Array.isArray(arr)) return [];
    const seen = new Set();
    const out = [];
    arr.forEach((raw) => {
      const s = String(locStat(raw) || '').trim();
      if (s && !seen.has(s)) {
        seen.add(s);
        out.push(s);
      }
    });
    return out;
  }

  function formatDiffLabel(n) {
    const d = clamp(Number(n) || 1, 1, 100);
    return `难 ${d}`;
  }

  function maxSocketsFor(itemId) {
    if (!itemId) return 0;
    return clamp(DC.recursiveSockets(itemId) || 1, 1, 6);
  }

  function normalizeSlotSockets(idx, defaultTier = 0) {
    const iid = state.slots[idx];
    if (!iid) {
      state.sockets[idx] = [];
      state.cursed[idx] = false;
      return;
    }
    const maxS = maxSocketsFor(iid);
    const prev = Array.isArray(state.sockets[idx]) ? state.sockets[idx] : [];
    const next = [];
    for (let i = 0; i < maxS; i++) {
      const v = prev[i];
      next.push(v !== undefined && v >= 0 && v <= 5 ? Number(v) : defaultTier);
    }
    state.sockets[idx] = next;
  }

  function persistState() {
    DC.state.builderState = {
      hero: state.hero,
      level: state.level,
      cogMode: state.cogMode,
      slots: state.slots.slice(),
      sockets: state.sockets.map((arr) => arr.slice()),
      cursed: state.cursed.slice(),
      souvenirs: state.souvenirs.slice(),
      bossId: state.bossId,
      diffLv: state.diffLv,
    };
    DC.saveState();
  }

  function loadDefaultSampleBuild(slug) {
    const targetSlug = DC.heroBySlug[slug] ? slug : (DC.heroBySlug.mars ? 'mars' : Object.keys(DC.heroBySlug)[0] || 'axe');
    state.hero = targetSlug;
    state.level = 25;
    state.cogMode = 'max';
    state.importedLabel = '';

    // Try real meta first, else flagship sample for Mars, else hero shop items
    const metaItems = getHeroMetaTopItems(targetSlug);
    let picks = [];
    if (metaItems.length >= 4) {
      picks = metaItems.slice(0, 6);
    } else if (targetSlug === 'mars') {
      picks = [
        'item_dc_arcanists_armor',
        'item_crimson_guard',
        'item_shivas_guard',
        'item_ultimate_scepter',
        'item_treads_of_ermacor',
        'item_dc_spell_prism',
      ].filter((id) => DC.itemById[id]);
    } else {
      const h = DC.heroBySlug[targetSlug];
      picks = ((h && h.shop_items) || []).map((x) => x.id).filter((id) => DC.itemById[id]).slice(0, 6);
    }

    state.slots = Array.from({ length: 6 }, (_, i) => picks[i] || '');
    state.cursed = [false, false, false, false, false, false];
    for (let i = 0; i < 6; i++) {
      state.sockets[i] = [];
      normalizeSlotSockets(i, i < 2 ? 3 : 2); // Start with rare/uncommon gems to showcase live gem scaling
    }

    const excl = getHeroSouvenirs(targetSlug, 'exclusive').slice(0, 2).map((r) => r.id);
    const shared = getHeroSouvenirs(targetSlug, 'shared').slice(0, 1).map((r) => r.id);
    const rels = [...excl, ...shared];
    state.souvenirs = Array.from({ length: 4 }, (_, i) => rels[i] || '');
  }

  function applyHashParams(params) {
    if (!params || typeof params !== 'object') return false;
    let applied = false;

    if (params.slug && DC.heroBySlug[params.slug]) {
      if (state.hero !== params.slug) {
        state.hero = params.slug;
        applied = true;
      }
    }
    if (params.lv) {
      state.level = clamp(parseInt(params.lv, 10) || 25, 1, 30);
      applied = true;
    }
    if (params.cog && ['saved', 'max', 'none'].includes(params.cog)) {
      state.cogMode = params.cog;
      applied = true;
    }
    if (params.items !== undefined) {
      const arr = String(params.items).split(',').map((s) => s.trim());
      state.slots = Array.from({ length: 6 }, (_, i) => (arr[i] && DC.itemById[arr[i]] ? arr[i] : ''));
      const sockParts = String(params.sock || '').split(',');
      const curStr = String(params.cur || '');
      for (let i = 0; i < 6; i++) {
        const rawDigits = sockParts[i] || '';
        const parsed = rawDigits.split('').map((c) => clamp(parseInt(c, 10) || 0, 0, 5));
        state.sockets[i] = parsed;
        normalizeSlotSockets(i, 0);
        state.cursed[i] = Boolean(state.slots[i] && curStr[i] === '1');
      }
      applied = true;
    }
    if (params.rel !== undefined) {
      const rArr = String(params.rel).split(',').map((s) => s.trim());
      state.souvenirs = Array.from({ length: 4 }, (_, i) => (rArr[i] && DC.entryById[rArr[i]] ? rArr[i] : ''));
      applied = true;
    }
    if (params.boss && DC.bossById[params.boss]) {
      state.bossId = params.boss;
      applied = true;
    }
    if (params.n) {
      state.diffLv = clamp(parseInt(params.n, 10) || 25, 1, 100);
      applied = true;
    }
    return applied;
  }

  let _lastBuilderParamsRef = null;

  function ensureInitialized(params) {
    if (!state.initialized) {
      state.initialized = true;
      const saved = DC.state.builderState;
      if (saved && typeof saved === 'object' && saved.hero && DC.heroBySlug[saved.hero]) {
        state.hero = saved.hero;
        state.level = clamp(Number(saved.level || 25), 1, 30);
        state.cogMode = ['saved', 'max', 'none'].includes(saved.cogMode) ? saved.cogMode : 'max';
        state.slots = Array.from({ length: 6 }, (_, i) => (saved.slots && saved.slots[i] && DC.itemById[saved.slots[i]] ? saved.slots[i] : ''));
        state.sockets = Array.from({ length: 6 }, (_, i) => (saved.sockets && Array.isArray(saved.sockets[i]) ? saved.sockets[i].slice() : []));
        state.cursed = Array.from({ length: 6 }, (_, i) => Boolean(saved.cursed && saved.cursed[i] && state.slots[i]));
        for (let i = 0; i < 6; i++) normalizeSlotSockets(i, 0);
        state.souvenirs = Array.from({ length: 4 }, (_, i) => (saved.souvenirs && saved.souvenirs[i] && DC.entryById[saved.souvenirs[i]] ? saved.souvenirs[i] : ''));
        if (saved.bossId && DC.bossById[saved.bossId]) state.bossId = saved.bossId;
        if (saved.diffLv) state.diffLv = clamp(Number(saved.diffLv), 1, 100);
      } else {
        loadDefaultSampleBuild(params && params.slug ? params.slug : 'mars');
      }
    }

    if (params && params !== _lastBuilderParamsRef && (params.items !== undefined || params.rel !== undefined || params.lv || params.slug || params.boss || params.n)) {
      _lastBuilderParamsRef = params;
      const hadOnlySlug = params.slug && params.items === undefined && params.rel === undefined && !params.lv && !params.boss && !params.n;
      if (hadOnlySlug && DC.heroBySlug[params.slug] && state.hero !== params.slug) {
        state.hero = params.slug;
        state.activeSlot = -1;
        state.activeSouvenirSlot = -1;
      } else {
        applyHashParams(params);
      }
      persistState();
    }
  }

  // --------------------------------------------------------------------------
  // Data Helpers (Hero Pool, Meta Core, Souvenirs, Cog Tree Bonuses)
  // --------------------------------------------------------------------------
  function getHeroMetaTopItems(slug) {
    const out = [];
    const hm = DC.getHeroMeta(slug);
    const list1 = hm && Array.isArray(hm.top_items) ? hm.top_items : [];
    const hid = DC.SLUG_TO_HERO_ID[slug];
    const im = DC.meta && DC.meta.item_meta && hid ? DC.meta.item_meta[String(hid)] : null;
    const list2 = im && Array.isArray(im.top_items) ? im.top_items : [];
    const src = list1.length ? list1 : list2;
    src.forEach((entry) => {
      const key = typeof entry === 'string' ? entry : (entry && (entry.key || entry.id));
      if (key && DC.itemById[key] && !out.includes(key)) {
        out.push(key);
      }
    });
    return out;
  }

  function getHeroPoolSet(slug) {
    const set = new Set();
    const h = DC.heroBySlug[slug];
    if (!h) return set;
    (h.shop_items || []).forEach((x) => { if (x && x.id) set.add(x.id); });
    (h.shop_antiques || []).forEach((x) => { if (x && x.id) set.add(x.id); });
    (h.lto_upgrades || []).forEach((u) => { if (u && u.upgrade_id) set.add(u.upgrade_id); });
    Object.values(DC.itemById).forEach((it) => {
      if (it.lto_global) set.add(it.id);
      if (Array.isArray(it.direct_heroes) && it.direct_heroes.includes(slug)) set.add(it.id);
      if (it.via_heroes && it.via_heroes[slug]) set.add(it.id);
    });
    return set;
  }

  function getHeroSouvenirs(slug, pool = 'all') {
    const allRelics = DC.entriesByCategory.relic || [];
    const matched = allRelics.filter((r) => {
      const isExcl = Boolean(r.exclusive || r.hero === slug);
      const belongs = r.hero === slug || (Array.isArray(r.heroes) && r.heroes.includes(slug));
      if (!belongs) return false;
      if (pool === 'exclusive') return isExcl;
      if (pool === 'shared') return !isExcl;
      return true;
    });
    return matched.sort((a, b) => {
      const ae = a.exclusive || a.hero === slug ? 1 : 0;
      const be = b.exclusive || b.hero === slug ? 1 : 0;
      if (be !== ae) return be - ae;
      return String(a.title || '').localeCompare(String(b.title || ''), 'zh-CN');
    });
  }

  function getSavedCogNodeSet() {
    const set = new Set();
    const fromDC = Array.isArray(DC.state.cogNodes) ? DC.state.cogNodes : [];
    fromDC.forEach((id) => {
      if (!id) return;
      set.add(id);
      set.add(String(id).replace(/^blessing_/, ''));
    });
    // Also check legacy key if user synced previously
    try {
      const legacy = JSON.parse(localStorage.getItem('midway_ug_nodes') || '[]');
      if (Array.isArray(legacy)) {
        legacy.forEach((id) => {
          set.add(id);
          set.add(String(id).replace(/^blessing_/, ''));
        });
      }
    } catch { /* ignore */ }
    return set;
  }

  function computeCogBonuses(mode) {
    const out = {
      points: 0,
      nodes: 0,
      hpPerLv: 0,
      manaPerLv: 0,
      allAttr: 0,
      priAttr: 0,
      armor: 0,
      mr: 0,
      dmg: 0,
      as: 0,
      asPct: 0,
      ms: 0,
      msPct: 0,
      range: 0,
      evasion: 0,
      lifesteal: 0,
      spellAmp: 0,
      spellLifesteal: 0,
      cdr: 0,
    };
    const allNodes = (DC.data && DC.data.blessings_graph && DC.data.blessings_graph.nodes) || [];
    if (mode === 'none') return out;

    const savedSet = getSavedCogNodeSet();
    const active = mode === 'max'
      ? allNodes
      : allNodes.filter((n) => savedSet.has(n.id) || savedSet.has(`blessing_${n.id}`));

    out.nodes = active.length;
    active.forEach((n) => {
      out.points += Number(n.cost || 0);
      const val = parseFloat(String(n.value || '0').replace(/[^\d.-]/g, '')) || 0;
      const bt = String(n.blessing_type || '').toLowerCase();
      if (bt === 'max_health_per_level') out.hpPerLv += val;
      else if (bt === 'max_mana_per_level') out.manaPerLv += val;
      else if (bt === 'bonus_all_stat') out.allAttr += val;
      else if (bt === 'bonus_primary_stat') out.priAttr += val;
      else if (bt === 'bonus_armor') out.armor += val;
      else if (bt === 'bonus_magic_resistance') out.mr += val;
      else if (bt === 'bonus_attack_damage') out.dmg += val;
      else if (bt === 'bonus_attack_speed') out.as += val;
      else if (bt === 'bonus_attack_speed_pct') out.asPct += val;
      else if (bt === 'bonus_movement_speed') out.ms += val;
      else if (bt === 'bonus_movement_speed_pct') out.msPct += val;
      else if (bt === 'bonus_attack_range') out.range += val;
      else if (bt === 'bonus_evasion') out.evasion += val;
      else if (bt === 'bonus_lifesteal') out.lifesteal += val;
      else if (bt === 'bonus_spell_amp') out.spellAmp += val;
      else if (bt === 'bonus_spell_lifesteal') out.spellLifesteal += val;
      else if (bt === 'cooldown_reduction') out.cdr += val;
    });
    return out;
  }

  // --------------------------------------------------------------------------
  // Per-Item Gem Multiplier & Build Combat Math
  // --------------------------------------------------------------------------
  function getItemGemMetrics(idx) {
    const iid = state.slots[idx];
    if (!iid) return { maxSockets: 0, filled: 0, rawBonusPct: 0, effBonusPct: 0, mult: 1, statMult: 1, activeMult: 1, scalesStat: false, scalesActive: false, cursed: false };
    const it = DC.itemById[iid] || {};
    const gr = it.gem_rules || {};
    const socks = Array.isArray(state.sockets[idx]) ? state.sockets[idx] : [];
    const maxS = maxSocketsFor(iid);
    let rawPct = 0;
    let filled = 0;
    for (let i = 0; i < maxS; i++) {
      const t = socks[i] || 0;
      if (t > 0) {
        filled++;
        rawPct += GEM_TIERS[t].pct;
      }
    }
    const cursed = Boolean(state.cursed[idx]);
    const effPct = Math.round(rawPct * (cursed ? 1.5 : 1));
    const mult = 1 + effPct / 100;
    const scalesStat = Boolean(gr.scales_stat);
    const scalesActive = Boolean(gr.scales_active);
    // Items with scales_stat amplify their base numeric stats; items with numeric stats but no explicit flag still default to 1.0 unless scales_stat is true
    const statMult = scalesStat ? mult : 1;
    const activeMult = scalesActive ? mult : 1;
    return { maxSockets: maxS, filled, rawBonusPct: rawPct, effBonusPct: effPct, mult, statMult, activeMult, scalesStat, scalesActive, cursed };
  }

  function computeBuildTelemetry() {
    const h = DC.heroBySlug[state.hero] || Object.values(DC.heroBySlug)[0];
    const hs = (h && h.stats) || {
      base_health: 120, base_mana: 75, base_armor: 0, base_mr: 25,
      base_attack_min: 30, base_attack_max: 38, base_str: 20, base_agi: 20, base_int: 20,
      str_gain: 2.5, agi_gain: 2.5, int_gain: 2.5, move_speed: 300, attack_range: 150,
      attack_rate: 1.7, primary_attr: 'str', base_health_regen: 0.5, base_mana_regen: 0.5,
    };
    const lv = state.level;
    const cog = computeCogBonuses(state.cogMode);
    const savedCog = computeCogBonuses('saved');

    // Naked base hero stats at level `lv` (for crisp +delta comparison)
    const baseStr = hs.base_str + hs.str_gain * (lv - 1);
    const baseAgi = hs.base_agi + hs.agi_gain * (lv - 1);
    const baseInt = hs.base_int + hs.int_gain * (lv - 1);
    const baseHp = Math.round((hs.base_health || 120) + baseStr * 22);
    const baseArmor = (hs.base_armor || 0) + baseAgi * 0.167;
    const basePhysRed = (0.06 * baseArmor) / (1 + 0.06 * Math.abs(baseArmor));
    const basePhysEhp = Math.round(baseHp / Math.max(0.1, 1 - basePhysRed));
    const baseMrPct = Math.min(95, (1 - (1 - (hs.base_mr || 25) / 100) * (1 - Math.min(0.4, baseInt * 0.001))) * 100);
    const baseMagEhp = Math.round(baseHp / Math.max(0.05, 1 - baseMrPct / 100));
    const baseAtkRaw = ((hs.base_attack_min || 30) + (hs.base_attack_max || 38)) / 2;
    const basePri = hs.primary_attr === 'str' ? baseStr : hs.primary_attr === 'agi' ? baseAgi : hs.primary_attr === 'int' ? baseInt : 0.45 * (baseStr + baseAgi + baseInt);
    const baseAtk = Math.round(baseAtkRaw + basePri);
    const baseAs = clamp(Math.round(100 + baseAgi), 20, 700);
    const baseAps = baseAs / (100 * (hs.attack_rate || 1.7));
    const baseDps = Math.round(baseAtk * baseAps);

    // Full build with Cogs + 6 Items + Per-Item Socket Gems + Eldritch Curses
    let str = baseStr + cog.allAttr + (hs.primary_attr === 'str' ? cog.priAttr : 0);
    let agi = baseAgi + cog.allAttr + (hs.primary_attr === 'agi' ? cog.priAttr : 0);
    let intel = baseInt + cog.allAttr + (hs.primary_attr === 'int' ? cog.priAttr : 0);
    if (hs.primary_attr === 'all') {
      str += cog.priAttr * 0.45;
      agi += cog.priAttr * 0.45;
      intel += cog.priAttr * 0.45;
    }

    let bonusHp = cog.hpPerLv * lv;
    let bonusMana = cog.manaPerLv * lv;
    let bonusArmor = cog.armor;
    let bonusDmg = cog.dmg;
    let bonusAs = cog.as;
    let bonusMs = cog.ms;
    let bonusMsPct = cog.msPct;
    let hpRegen = hs.base_health_regen || 0.5;
    let manaRegen = hs.base_mana_regen || 0.5;
    let lifesteal = cog.lifesteal;
    let spellAmp = cog.spellAmp;
    let spellLifesteal = cog.spellLifesteal;
    let evasionFactor = 1 - Math.min(80, cog.evasion) / 100;
    let mrFactor = (1 - (hs.base_mr || 25) / 100) * (1 - Math.min(80, cog.mr) / 100);
    let cdrFactor = 1 - Math.min(50, cog.cdr) / 100;

    let totalGold = 0;
    let totalSockets = 0;
    let filledSockets = 0;
    let cursedCount = 0;
    let multSum = 0;
    let itemCount = 0;
    let armorShred = 0;

    state.slots.forEach((iid, idx) => {
      if (!iid) return;
      const it = DC.itemById[iid];
      if (!it) return;
      itemCount++;
      totalGold += Number(it.cost || 0);
      const gm = getItemGemMetrics(idx);
      totalSockets += gm.maxSockets;
      filledSockets += gm.filled;
      if (gm.cursed) cursedCount++;
      multSum += gm.mult;
      if (ITEM_ARMOR_SHRED[iid]) armorShred += ITEM_ARMOR_SHRED[iid];

      const st = it.numeric_stats || {};
      const sc = (val) => (Number(val) || 0) * gm.statMult;
      const allA = sc(st.all);
      str += sc(st.str) + allA;
      agi += sc(st.agi) + allA;
      intel += sc(st.int) + allA;

      if (st.primary_stat || st.primary_stat_universal) {
        const ps = sc(st.primary_stat || 0);
        const psu = sc(st.primary_stat_universal || 0);
        if (hs.primary_attr === 'str') str += ps;
        else if (hs.primary_attr === 'agi') agi += ps;
        else if (hs.primary_attr === 'int') intel += ps;
        else {
          const uVal = psu || ps * 0.45;
          str += uVal;
          agi += uVal;
          intel += uVal;
        }
      }

      bonusHp += sc(st.hp);
      bonusMana += sc(st.mana);
      bonusArmor += sc(st.armor);
      bonusDmg += sc(st.dmg);
      bonusAs += sc(st.as);
      bonusMs += Number(st.ms) || 0;
      bonusMsPct += Number(st.ms_pct) || 0;
      hpRegen += sc(st.hp_regen);
      manaRegen += sc(st.mana_regen);
      lifesteal += Number(st.lifesteal) || 0;
      spellAmp += sc(st.spell_amp);
      spellLifesteal += Number(st.spell_lifesteal) || 0;
      if (st.evasion) evasionFactor *= (1 - Math.min(75, Number(st.evasion)) / 100);
      if (st.mr) mrFactor *= (1 - Math.min(80, Number(st.mr)) / 100);
      if (st.cdr) cdrFactor *= (1 - Math.min(50, Number(st.cdr)) / 100);
    });

    const hp = Math.round((hs.base_health || 120) + str * 22 + bonusHp);
    const mana = Math.round((hs.base_mana || 75) + intel * 12 + bonusMana);
    const armor = (hs.base_armor || 0) + agi * 0.167 + bonusArmor;
    const physRed = (0.06 * armor) / (1 + 0.06 * Math.abs(armor));
    const evasionPct = Math.round((1 - evasionFactor) * 100);
    const physEhp = Math.round((hp / Math.max(0.08, 1 - physRed)) / Math.max(0.25, evasionFactor));
    const mrPct = Math.min(95, (1 - mrFactor * (1 - Math.min(0.4, intel * 0.001))) * 100);
    const magEhp = Math.round(hp / Math.max(0.05, 1 - mrPct / 100));

    const priAtk = hs.primary_attr === 'str' ? str : hs.primary_attr === 'agi' ? agi : hs.primary_attr === 'int' ? intel : 0.45 * (str + agi + intel);
    const atk = Math.round(baseAtkRaw + priAtk + bonusDmg);
    const totalAs = clamp(Math.round((100 + agi + bonusAs) * (1 + cog.asPct / 100)), 20, 700);
    const aps = totalAs / (100 * (hs.attack_rate || 1.7));
    const dps = Math.round(atk * aps);
    const ms = clamp(Math.round(((hs.move_speed || 300) + bonusMs) * (1 + bonusMsPct / 100)), 150, 550);
    const cdrPct = Math.round((1 - cdrFactor) * 100);
    const avgMult = itemCount > 0 ? multSum / itemCount : 1;

    return {
      hero: h,
      str: Math.round(str),
      agi: Math.round(agi),
      intel: Math.round(intel),
      hp,
      hpDelta: hp - baseHp,
      mana,
      armor,
      armorDelta: armor - baseArmor,
      physRedPct: physRed * 100,
      physEhp,
      physEhpDelta: physEhp - basePhysEhp,
      mrPct,
      magEhp,
      magEhpDelta: magEhp - baseMagEhp,
      atk,
      atkDelta: atk - baseAtk,
      totalAs,
      aps,
      dps,
      dpsDelta: dps - baseDps,
      ms,
      range: Math.round((hs.attack_range || 150) + cog.range),
      hpRegen: hpRegen + str * 0.1,
      manaRegen: manaRegen + intel * 0.05,
      lifesteal: Math.round(lifesteal),
      spellAmp: Math.round(spellAmp),
      spellLifesteal: Math.round(spellLifesteal),
      evasionPct,
      cdrPct,
      totalGold,
      totalSockets,
      filledSockets,
      cursedCount,
      avgMult,
      itemCount,
      armorShred,
      cog,
      savedCogPoints: savedCog.points,
    };
  }

  // --------------------------------------------------------------------------
  // Boss Target Dummy Simulator (Shared replay-verified DC.calcBossStatsAtDiff)
  // --------------------------------------------------------------------------
  function computeBossSim(stats) {
    const list = (DC.data && DC.data.bestiary) || [];
    const boss = DC.bossById[state.bossId] || list[1] || list[0] || {
      id: 'cogliacci_transformed', cn: '科里奥克奇 · 狂欢真身（二阶段）', hp: 150000, hp_gain: 22500,
      atk_min: 0, atk_max: 0, armor: 65, armor_gain: 2, mr: 35, mr_gain: 6, is_final: true,
    };

    const diff = clamp(state.diffLv, 1, 100);
    const st = DC.calcBossStatsAtDiff(boss, diff);

    const scaledHp = st.hp;
    const armor = st.armor;
    const mr = st.mr;
    const bossPhysRed = st.physRed / 100;

    const rawBaseAtk = ((Number(boss.atk_min) || 0) + (Number(boss.atk_max) || 0)) / 2;
    const isAbilityBoss = rawBaseAtk <= 0;
    const effectiveBaseAtk = isAbilityBoss ? (boss.is_final ? 1200 : 420) : rawBaseAtk;
    const scaledAtk = Math.round(effectiveBaseAtk * st.dmgMult);

    // Post-armor DPS against this Boss (factoring in item armor shred like Desolator / Assault)
    const effBossArmor = armor - (stats.armorShred || 0);
    const effMult = 1 - (0.06 * effBossArmor) / (1 + 0.06 * Math.abs(effBossArmor));
    const postArmorDps = Math.max(1, Math.round(stats.dps * effMult));
    const soloTtkSec = scaledHp / postArmorDps;
    const teamTtkSec = soloTtkSec / 3.2; // realistic 4-player team reference

    // Hits survived = Physical EHP / Boss single hit
    const hitsSurvived = scaledAtk > 0 ? (stats.physEhp / scaledAtk) : 99;
    let survLabel = '🛡️ 稳过 · 硬顶无压力';
    let survCls = 'b-surv-ok';
    if (hitsSurvived < 5) {
      survLabel = '⚠️ 脆皮警戒 · 必配薄葬/风杖';
      survCls = 'b-surv-danger';
    } else if (hitsSurvived < 12) {
      survLabel = '⚔️ 需队友护甲 / 减伤光环';
      survCls = 'b-surv-warn';
    }

    return {
      boss,
      diff,
      scaledHp,
      hpMult: st.hpMult,
      hpBonusPct: Math.round((st.hpMult - 1) * 100),
      armor,
      armorCapped: st.armorCapped,
      effBossArmor,
      bossPhysRedPct: bossPhysRed * 100,
      mr,
      mrCapped: st.mrCapped,
      scaledAtk,
      isAbilityBoss,
      postArmorDps,
      soloTtkSec,
      teamTtkSec,
      hitsSurvived,
      survLabel,
      survCls,
    };
  }

  function fmtTtk(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return '—';
    if (sec > 3600) return '> 60 分钟';
    if (sec < 60) return `${sec.toFixed(1)} 秒`;
    const m = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    return `${m}分${String(s).padStart(2, '0')}秒`;
  }

  // --------------------------------------------------------------------------
  // Recursive Shopping List & Component Breakdown
  // --------------------------------------------------------------------------
  function computeShoppingList() {
    const leafCounts = {};
    let totalScrollCost = 0;
    let totalBuildGold = 0;

    function decompose(itemId, trail) {
      const seen = trail || new Set();
      if (seen.has(itemId)) {
        leafCounts[itemId] = (leafCounts[itemId] || 0) + 1;
        return;
      }
      const nextSeen = new Set(seen);
      nextSeen.add(itemId);
      const recs = DC.getItemRecipes(itemId);
      if (!recs.length || !recs[0].comps.length) {
        leafCounts[itemId] = (leafCounts[itemId] || 0) + 1;
        return;
      }
      totalScrollCost += Number(recs[0].scroll_cost || 0);
      recs[0].comps.forEach((cid) => decompose(cid, nextSeen));
    }

    const equippedRows = [];
    state.slots.forEach((iid, idx) => {
      if (!iid || !DC.itemById[iid]) return;
      const it = DC.itemById[iid];
      totalBuildGold += Number(it.cost || 0);
      decompose(iid, new Set());
      equippedRows.push({
        idx,
        item: it,
        gem: getItemGemMetrics(idx),
      });
    });

    const components = Object.keys(leafCounts)
      .map((cid) => {
        const it = DC.itemById[cid] || { id: cid, cn: cid, cost: 0, icon: '' };
        const qty = leafCounts[cid];
        return { id: cid, item: it, qty, subtotal: qty * Number(it.cost || 0) };
      })
      .sort((a, b) => b.subtotal - a.subtotal || b.qty - a.qty);

    return { components, totalScrollCost, totalBuildGold, equippedRows };
  }

  // --------------------------------------------------------------------------
  // Share URL & 1200x630 High-Res PNG Share Card Exporter
  // --------------------------------------------------------------------------
  function buildShareHash() {
    const sp = new URLSearchParams();
    sp.set('lv', String(state.level));
    sp.set('cog', state.cogMode);
    sp.set('items', state.slots.join(','));
    sp.set('sock', state.sockets.map((arr) => (arr || []).join('')).join(','));
    sp.set('cur', state.cursed.map((c) => (c ? '1' : '0')).join(''));
    sp.set('rel', state.souvenirs.join(','));
    sp.set('boss', state.bossId);
    sp.set('n', String(state.diffLv));
    return `#/builder/${encodeURIComponent(state.hero)}?${sp.toString()}`;
  }

  async function copyShareUrl() {
    const hash = buildShareHash();
    const url = `${window.location.origin}${window.location.pathname}${hash}`;
    try {
      await navigator.clipboard.writeText(url);
      DC.toast('已复制构筑分享链接（含英雄/等级/6装/每孔宝石/纪念品/木桩设置）！', 'success');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        DC.toast('已复制构筑分享链接！', 'success');
      } catch {
        DC.toast('复制失败，请手动复制地址栏链接', 'warn');
      }
      ta.remove();
    }
    window.history.replaceState(null, '', hash);
  }

  function loadImageSafe(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawCoverImg(ctx, img, x, y, w, h, alignTop = false) {
    if (!img || !img.naturalWidth || !img.naturalHeight) return;
    const ir = img.naturalWidth / img.naturalHeight;
    const tr = w / h;
    let sx = 0; let sy = 0; let sw = img.naturalWidth; let sh = img.naturalHeight;
    if (ir > tr) {
      sw = img.naturalHeight * tr;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / tr;
      sy = alignTop ? 0 : (img.naturalHeight - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function fitFont(ctx, text, maxW, baseSize, minSize, weight = '700', family = 'Inter, "Noto Sans SC", sans-serif') {
    let sz = baseSize;
    while (sz > minSize) {
      ctx.font = `${weight} ${sz}px ${family}`;
      if (ctx.measureText(text).width <= maxW) break;
      sz -= 1;
    }
    ctx.font = `${weight} ${sz}px ${family}`;
    return sz;
  }

  async function exportShareCard() {
    const isNonZh = Boolean(DC.state && DC.state.lang && DC.state.lang !== 'zh');
    const tr = (s) => {
      if (!isNonZh || !s) return String(s || '');
      return (window.DC_I18N && typeof window.DC_I18N.translateText === 'function')
        ? window.DC_I18N.translateText(String(s))
        : String(s);
    };
    DC.toast(tr('正在生成 1200×630 高清剧场分享卡 PNG…'), 'info', 2200);
    const stats = computeBuildTelemetry();
    const bossSim = computeBossSim(stats);
    const h = stats.hero;
    const attr = DC.ATTR_META[h.primary_attr] || DC.ATTR_META.all;

    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext('2d');

    // Preload all needed visual assets concurrently
    const [heroImg, logoImg, bossImg, ...itemAndRelicImgs] = await Promise.all([
      loadImageSafe(h.vert_icon || h.icon),
      loadImageSafe('art/brand/logo_cn.webp'),
      loadImageSafe(bossSim.boss && bossSim.boss.icon),
      ...state.slots.map((id) => loadImageSafe(id && DC.itemById[id] ? DC.itemById[id].icon : '')),
      ...state.souvenirs.map((id) => loadImageSafe(id && DC.entryById[id] ? DC.entryById[id].icon : '')),
    ]);
    const itemImgs = itemAndRelicImgs.slice(0, 6);
    const souvImgs = itemAndRelicImgs.slice(6, 10);

    // 1. Dark Carnival Velvet Backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 1200, 630);
    bgGrad.addColorStop(0, '#0c0715');
    bgGrad.addColorStop(0.5, '#19102a');
    bgGrad.addColorStop(1, '#0b0712');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1200, 630);

    // Crimson spotlight halo top-left & gold halo right
    const glow1 = ctx.createRadialGradient(220, 120, 20, 220, 120, 460);
    glow1.addColorStop(0, 'rgba(180, 32, 56, 0.34)');
    glow1.addColorStop(1, 'rgba(180, 32, 56, 0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, 1200, 630);

    const glow2 = ctx.createRadialGradient(980, 480, 20, 980, 480, 440);
    glow2.addColorStop(0, 'rgba(229, 193, 107, 0.14)');
    glow2.addColorStop(1, 'rgba(229, 193, 107, 0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, 1200, 630);

    // Top circus canopy stripes (10px)
    for (let sx = 0; sx < 1200; sx += 24) {
      ctx.fillStyle = (sx / 24) % 2 === 0 ? '#a81f35' : '#e8d5ae';
      ctx.fillRect(sx, 0, 24, 10);
    }

    // Outer double gold theater ticket border
    ctx.strokeStyle = 'rgba(229, 193, 107, 0.55)';
    ctx.lineWidth = 2;
    roundRectPath(ctx, 18, 22, 1164, 586, 18);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(229, 193, 107, 0.18)';
    ctx.lineWidth = 1;
    roundRectPath(ctx, 26, 30, 1148, 570, 14);
    ctx.stroke();

    // Corner diamonds
    ctx.fillStyle = '#e5c16b';
    ctx.font = '700 13px Georgia, serif';
    ctx.fillText('◆', 34, 48);
    ctx.fillText('◆', 1152, 48);
    ctx.fillText('◆', 34, 591);
    ctx.fillText('◆', 1152, 591);

    // 2. Left Vertical Hero Poster Card (x=48, y=50, w=290, h=490)
    const hx = 48; const hy = 50; const hw = 290; const hh = 490;
    ctx.save();
    roundRectPath(ctx, hx, hy, hw, hh, 16);
    ctx.clip();
    ctx.fillStyle = '#1b112c';
    ctx.fillRect(hx, hy, hw, hh);
    if (heroImg) drawCoverImg(ctx, heroImg, hx, hy, hw, hh, true);
    const vig = ctx.createLinearGradient(hx, hy + 180, hx, hy + hh);
    vig.addColorStop(0, 'rgba(11, 7, 18, 0)');
    vig.addColorStop(0.62, 'rgba(11, 7, 18, 0.72)');
    vig.addColorStop(1, 'rgba(9, 5, 16, 0.97)');
    ctx.fillStyle = vig;
    ctx.fillRect(hx, hy, hw, hh);
    ctx.restore();

    ctx.strokeStyle = 'rgba(247, 220, 148, 0.65)';
    ctx.lineWidth = 2;
    roundRectPath(ctx, hx, hy, hw, hh, 16);
    ctx.stroke();

    // Hero attribute pill top-left inside poster
    const attrPillTxt = tr(`${attr.cn}英雄`);
    ctx.fillStyle = 'rgba(11, 7, 18, 0.85)';
    ctx.font = '700 13px "Noto Sans SC", sans-serif';
    const attrPillW = Math.min(hw - 28, Math.max(72, Math.ceil(ctx.measureText(attrPillTxt).width) + 22));
    roundRectPath(ctx, hx + 14, hy + 14, attrPillW, 26, 8);
    ctx.fill();
    ctx.strokeStyle = attr.color;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = attr.color;
    fitFont(ctx, attrPillTxt, attrPillW - 14, 13, 10, '700');
    ctx.fillText(attrPillTxt, hx + 24, hy + 32, attrPillW - 14);

    // Hero Name + Lv + Cog points at poster bottom
    const heroTitleTxt = tr(h.cn);
    ctx.fillStyle = '#f7dc94';
    fitFont(ctx, heroTitleTxt, hw - 32, 32, 20, '800', '"Noto Serif SC", Georgia, serif');
    ctx.fillText(heroTitleTxt, hx + 16, hy + hh - 74, hw - 32);

    ctx.fillStyle = '#b4a7c5';
    fitFont(ctx, h.en || '', hw - 32, 14, 11, '600', 'Inter, sans-serif');
    ctx.fillText(h.en || '', hx + 16, hy + hh - 50, hw - 32);

    const lvCogText = tr(`Lv.${state.level}  ·  ⚙ ${stats.cog.points} 齿轮点`);
    ctx.fillStyle = 'rgba(229, 193, 107, 0.16)';
    roundRectPath(ctx, hx + 16, hy + hh - 38, hw - 32, 26, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(229, 193, 107, 0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#f7dc94';
    fitFont(ctx, lvCogText, hw - 48, 13, 10, '700');
    ctx.fillText(lvCogText, hx + 26, hy + hh - 20, hw - 48);

    // 3. Right Content Area (x=364 .. 1152, w=788)
    const rx = 364; const rw = 788;

    // Header row: Logo + Title + Boss Dummy Badge
    if (logoImg && !isNonZh) {
      const lh = 46;
      const lw = (logoImg.naturalWidth / logoImg.naturalHeight) * lh;
      ctx.drawImage(logoImg, rx, 48, lw, lh);
    } else {
      const brandTitle = tr('迷乱奇境 · 剧场战备台 Pro');
      ctx.fillStyle = '#f7dc94';
      fitFont(ctx, brandTitle, rw - 410, 24, 15, '800', '"Noto Serif SC", serif');
      ctx.fillText(brandTitle, rx, 78, rw - 410);
    }

    // Boss Target Dummy TTK Badge (top right)
    const bossBadgeW = 395;
    const bossBadgeX = rx + rw - bossBadgeW;
    ctx.fillStyle = 'rgba(60, 16, 36, 0.85)';
    roundRectPath(ctx, bossBadgeX, 46, bossBadgeW, 54, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 92, 112, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (bossImg) {
      ctx.save();
      roundRectPath(ctx, bossBadgeX + 8, 52, 42, 42, 8);
      ctx.clip();
      drawCoverImg(ctx, bossImg, bossBadgeX + 8, 52, 42, 42, false);
      ctx.restore();
    }
    const bossTitle = tr(`木桩 vs ${(bossSim.boss.cn || '').split('·')[0].trim()} (${formatDiffLabel(bossSim.diff)})`);
    ctx.fillStyle = '#fda4af';
    fitFont(ctx, bossTitle, bossBadgeW - 68, 13, 10, '700');
    ctx.fillText(bossTitle, bossBadgeX + 58, 67, bossBadgeW - 68);

    const bossTtkLine = tr(`真实DPS ${DC.fmtNum(bossSim.postArmorDps)} · 单人TTK ${fmtTtk(bossSim.soloTtkSec)} · 抗${bossSim.hitsSurvived.toFixed(1)}击`);
    ctx.fillStyle = '#f7dc94';
    fitFont(ctx, bossTtkLine, bossBadgeW - 68, 13, 10, '700');
    ctx.fillText(bossTtkLine, bossBadgeX + 58, 88, bossBadgeW - 68);

    // 4. 6 Equipped Items Row (y=118, h=134)
    ctx.fillStyle = '#e5c16b';
    ctx.font = '700 13px "Noto Sans SC", sans-serif';
    ctx.fillText(tr('六格终局出装 & 镶孔宝石'), rx, 124, 340);
    ctx.fillStyle = '#b4a7c5';
    ctx.font = '600 12px "Noto Sans SC", sans-serif';
    const eqSummary = tr(`总价 ${DC.fmtNum(stats.totalGold)}g · ${stats.totalSockets} 孔 · 平均宝石倍率 ×${stats.avgMult.toFixed(2)}`);
    ctx.fillText(eqSummary, rx + rw - Math.min(430, ctx.measureText(eqSummary).width), 124, 430);

    const itemGap = 10;
    const itemW = (rw - itemGap * 5) / 6;
    const itemY = 136;
    const itemH = 114;

    for (let i = 0; i < 6; i++) {
      const ix = rx + i * (itemW + itemGap);
      const iid = state.slots[i];
      const it = iid ? DC.itemById[iid] : null;
      const gm = getItemGemMetrics(i);

      ctx.fillStyle = it ? 'rgba(32, 22, 50, 0.92)' : 'rgba(18, 12, 30, 0.55)';
      roundRectPath(ctx, ix, itemY, itemW, itemH, 11);
      ctx.fill();
      ctx.strokeStyle = gm.cursed ? '#fb7185' : (it ? 'rgba(229, 193, 107, 0.42)' : 'rgba(255, 255, 255, 0.12)');
      ctx.lineWidth = gm.cursed ? 1.8 : 1.1;
      ctx.stroke();

      if (it) {
        if (itemImgs[i]) {
          ctx.save();
          roundRectPath(ctx, ix + 10, itemY + 10, itemW - 20, 56, 7);
          ctx.clip();
          drawCoverImg(ctx, itemImgs[i], ix + 10, itemY + 10, itemW - 20, 56, false);
          ctx.restore();
        }
        // Item short name
        ctx.fillStyle = '#f3edf8';
        const nm = tr(DC.cleanName(it.cn || it.id));
        fitFont(ctx, nm, itemW - 14, 12, 9.5, '700');
        const tw = Math.min(itemW - 14, ctx.measureText(nm).width);
        ctx.fillText(nm, ix + (itemW - tw) / 2, itemY + 83, itemW - 14);

        // Tiny colored gem rarity dots
        const socks = state.sockets[i] || [];
        const dotCount = Math.min(6, socks.length || 1);
        const dotSpan = dotCount * 13;
        const startX = ix + (itemW - dotSpan) / 2 + 6;
        for (let s = 0; s < dotCount; s++) {
          const t = socks[s] || 0;
          ctx.beginPath();
          ctx.arc(startX + s * 13, itemY + 99, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = GEM_TIERS[t].color;
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.6)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        if (gm.cursed) {
          ctx.fillStyle = '#fb7185';
          ctx.font = '700 10px sans-serif';
          ctx.fillText('★', ix + itemW - 15, itemY + 20);
        }
      } else {
        ctx.fillStyle = '#7c6f91';
        ctx.font = '600 12px "Noto Sans SC", sans-serif';
        const txt = tr(`空槽 #${i + 1}`);
        ctx.fillText(txt, ix + (itemW - Math.min(itemW - 12, ctx.measureText(txt).width)) / 2, itemY + 62, itemW - 12);
      }
    }

    // 5. 4 Souvenirs Row (y=272, h=70)
    ctx.fillStyle = '#c084fc';
    ctx.font = '700 13px "Noto Sans SC", sans-serif';
    ctx.fillText(tr('四格奇境纪念品 (Souvenirs)'), rx, 276);

    const souvGap = 10;
    const souvW = (rw - souvGap * 3) / 4;
    const souvY = 286;
    const souvH = 56;
    for (let i = 0; i < 4; i++) {
      const sx = rx + i * (souvW + souvGap);
      const sid = state.souvenirs[i];
      const ent = sid ? DC.entryById[sid] : null;
      ctx.fillStyle = ent ? 'rgba(38, 24, 62, 0.88)' : 'rgba(18, 12, 30, 0.5)';
      roundRectPath(ctx, sx, souvY, souvW, souvH, 10);
      ctx.fill();
      ctx.strokeStyle = ent ? 'rgba(192, 132, 252, 0.48)' : 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      if (ent) {
        if (souvImgs[i]) {
          ctx.save();
          roundRectPath(ctx, sx + 8, souvY + 8, 40, 40, 7);
          ctx.clip();
          drawCoverImg(ctx, souvImgs[i], sx + 8, souvY + 8, 40, 40, false);
          ctx.restore();
        }
        ctx.fillStyle = '#f3edf8';
        const stitle = tr(DC.cleanName(ent.title || ent.id));
        fitFont(ctx, stitle, souvW - 60, 12.5, 9.5, '700');
        ctx.fillText(stitle, sx + 55, souvY + 28, souvW - 60);
        ctx.fillStyle = ent.exclusive ? '#fbbf24' : '#b4a7c5';
        ctx.font = '600 10.5px "Noto Sans SC", sans-serif';
        ctx.fillText(tr(ent.exclusive ? '英雄专属' : '通用纪念品'), sx + 55, souvY + 45, souvW - 60);
      } else {
        ctx.fillStyle = '#7c6f91';
        ctx.font = '600 11.5px "Noto Sans SC", sans-serif';
        const t = tr(`纪念品 #${i + 1}`);
        ctx.fillText(t, sx + (souvW - Math.min(souvW - 12, ctx.measureText(t).width)) / 2, souvY + 33, souvW - 12);
      }
    }

    // 6. 6 Crisp KPI Tiles (3x2 grid, y=364 .. 540)
    const kpiTiles = [
      { label: tr('生命值 HP'), val: DC.fmtNum(stats.hp), sub: tr(`+${DC.fmtNum(stats.hpDelta)} 加成 · 回血 ${stats.hpRegen.toFixed(1)}/s`), color: '#34d399' },
      { label: tr('护甲 / 物理减伤'), val: `${stats.armor.toFixed(1)} (${stats.physRedPct.toFixed(1)}%)`, sub: tr(`+${stats.armorDelta.toFixed(1)} 护甲 · 闪避 ${stats.evasionPct}%`), color: '#e5c16b' },
      { label: tr('物理 / 魔法 EHP'), val: DC.fmtNum(stats.physEhp), sub: tr(`魔法 EHP ${DC.fmtNum(stats.magEhp)} (魔抗 ${stats.mrPct.toFixed(0)}%)`), color: '#38d9f5' },
      { label: tr('面板攻击力'), val: DC.fmtNum(stats.atk), sub: tr(`+${DC.fmtNum(stats.atkDelta)} · 力${stats.str}/敏${stats.agi}/智${stats.intel}`), color: '#fbbf24' },
      { label: tr('攻频 / 理论秒伤 DPS'), val: `${DC.fmtNum(stats.dps)} DPS`, sub: tr(`${stats.aps.toFixed(2)}次/秒 · 攻速 ${stats.totalAs}`), color: '#fb7185' },
      { label: tr('总造价 / 宝石强化'), val: `${DC.fmtNum(stats.totalGold)}g`, sub: tr(`${stats.totalSockets}孔 · 均值×${stats.avgMult.toFixed(2)} · 邪异${stats.cursedCount}件`), color: '#c084fc' },
    ];
    const kGap = 12;
    const kW = (rw - kGap * 2) / 3;
    const kH = 82;
    const kStartY = 364;

    kpiTiles.forEach((tile, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const kx = rx + col * (kW + kGap);
      const ky = kStartY + row * (kH + kGap);

      ctx.fillStyle = 'rgba(26, 17, 42, 0.92)';
      roundRectPath(ctx, kx, ky, kW, kH, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(229, 193, 107, 0.28)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.fillStyle = '#b4a7c5';
      ctx.font = '600 11.5px "Noto Sans SC", sans-serif';
      ctx.fillText(tile.label, kx + 14, ky + 22, kW - 28);

      ctx.fillStyle = tile.color;
      fitFont(ctx, tile.val, kW - 28, 22, 13, '800', 'Cinzel, "Noto Sans SC", sans-serif');
      ctx.fillText(tile.val, kx + 14, ky + 50, kW - 28);

      ctx.fillStyle = '#9b8eb0';
      fitFont(ctx, tile.sub, kW - 28, 11, 9, '600', 'Inter, "Noto Sans SC", sans-serif');
      ctx.fillText(tile.sub, kx + 14, ky + 70, kW - 28);
    });

    // 7. Footer Watermark Bar (y=560..592)
    ctx.strokeStyle = 'rgba(229, 193, 107, 0.22)';
    ctx.beginPath();
    ctx.moveTo(48, 558);
    ctx.lineTo(1152, 558);
    ctx.stroke();

    ctx.fillStyle = '#e5c16b';
    ctx.font = '700 13px Cinzel, "Noto Sans SC", sans-serif';
    ctx.fillText(`dota2midway.site · KOOK: 43627612 · Client ${(DC.data && DC.data.version) || '7041'}`, 48, 582, 540);

    ctx.fillStyle = '#9b8eb0';
    const footRight = tr('迷乱奇境剧场战备台 Pro · 1200×630 高清构筑分享卡');
    ctx.font = '600 12px "Noto Sans SC", sans-serif';
    ctx.fillText(footRight, 1152 - Math.min(540, ctx.measureText(footRight).width), 582, 540);

    try {
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `midway-build-${state.hero}-lv${state.level}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      DC.toast(tr(`已导出 ${h.cn} Lv.${state.level} 高清分享卡 PNG！`), 'success');
    } catch (err) {
      console.error('[Builder] Share card export error:', err);
      DC.toast('导出 PNG 失败，请检查浏览器权限', 'error');
    }
  }

  // --------------------------------------------------------------------------
  // Render Parts
  // --------------------------------------------------------------------------
  function renderHeroPickerDrawer() {
    if (!state.heroPickerOpen) return '';
    const q = state.heroPickerQ.trim().toLowerCase();
    const list = Object.values(DC.heroBySlug)
      .filter((h) => state.heroPickerAttr === 'any' || h.primary_attr === state.heroPickerAttr)
      .filter((h) => !q || `${h.cn} ${h.en} ${h.slug} ${(h.aliases || []).join(' ')}`.toLowerCase().includes(q))
      .sort((a, b) => String(a.cn).localeCompare(String(b.cn), 'zh-CN'));

    return `
      <div class="theater-frame b-hero-drawer">
        <div class="flex-between" style="flex-wrap:wrap;gap:10px;margin-bottom:12px">
          <div class="flex-wrap">
            <strong class="text-gold-bright">选择构筑英雄（全 31 位奇境英雄）</strong>
            <div class="pill-tabs">
              ${[
                ['any', '全部'],
                ['str', '力量'],
                ['agi', '敏捷'],
                ['int', '智力'],
                ['all', '全才'],
              ].map(([k, lbl]) => `<button type="button" class="pill-tab${state.heroPickerAttr === k ? ' is-active' : ''}" data-b-hattr="${k}">${lbl}</button>`).join('')}
            </div>
          </div>
          <div class="flex-row">
            <input type="search" class="dc-input" id="b-hero-q" value="${DC.esc(state.heroPickerQ)}" placeholder="搜英雄名/简称（拍拍/电狗/老奶奶…）" style="width:220px;height:32px">
            <button type="button" class="btn-ghost btn-sm" data-b-action="close-hero-picker">收起</button>
          </div>
        </div>
        <div class="b-hero-grid">
          ${list.map((h) => DC.renderHeroCardV(h.slug, {
            active: h.slug === state.hero,
            hideUnlock: true,
            attrs: `data-b-pick-hero="${DC.esc(h.slug)}"`,
          })).join('')}
        </div>
      </div>
    `;
  }

  function renderItemPickerDrawer(slug) {
    if (state.activeSlot < 0) return '';
    const h = DC.heroBySlug[slug];
    const poolSet = getHeroPoolSet(slug);
    const pq = state.pickerQ.trim().toLowerCase();

    const cands = Object.values(DC.itemById)
      .filter((it) => {
        if (state.pickerPool === 'hero') return poolSet.has(it.id);
        if (state.pickerPool === 'antique') return it.kind === 'antique';
        return it.kind !== 'component' || poolSet.has(it.id);
      })
      .filter((it) => {
        const gr = it.gem_rules || {};
        if (state.pickerGemFilter === 'stat') return Boolean(gr.scales_stat);
        if (state.pickerGemFilter === 'active') return Boolean(gr.scales_active);
        return true;
      })
      .filter((it) => {
        if (!pq) return true;
        const gr = it.gem_rules || {};
        const statLoc = localizeGemList(gr.stat_bonus).join(' ');
        const actLoc = localizeGemList(gr.active_bonus).join(' ');
        const hay = `${it.cn} ${it.en} ${it.id} ${(gr.stat_bonus || []).join(' ')} ${(gr.active_bonus || []).join(' ')} ${statLoc} ${actLoc}`.toLowerCase();
        return hay.includes(pq);
      })
      .sort((a, b) => {
        const aInPool = poolSet.has(a.id) ? 1 : 0;
        const bInPool = poolSet.has(b.id) ? 1 : 0;
        if (bInPool !== aInPool) return bInPool - aInPool;
        const aAnt = a.kind === 'antique' ? 1 : 0;
        const bAnt = b.kind === 'antique' ? 1 : 0;
        if (bAnt !== aAnt) return bAnt - aAnt;
        return (b.cost || 0) - (a.cost || 0);
      });

    return `
      <div class="b-picker-box" id="b-item-picker">
        <div class="flex-between" style="flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <strong class="text-gold-bright">为装备槽 #${state.activeSlot + 1} 挑选装备 / 古董</strong>
          <div class="flex-wrap">
            <button type="button" class="pill-tab${state.pickerPool === 'hero' ? ' is-active' : ''}" data-b-pool="hero">${DC.esc(h ? h.cn : '')}商店池 (${poolSet.size})</button>
            <button type="button" class="pill-tab${state.pickerPool === 'all' ? ' is-active' : ''}" data-b-pool="all">全部装备</button>
            <button type="button" class="pill-tab${state.pickerPool === 'antique' ? ' is-active' : ''}" data-b-pool="antique">古董</button>
            <button type="button" class="btn-ghost btn-xs" data-b-action="close-item-picker">✕ 收起</button>
          </div>
        </div>
        <div class="flex-wrap" style="justify-content:space-between">
          <div class="pill-tabs">
            <button type="button" class="pill-tab${state.pickerGemFilter === 'all' ? ' is-active' : ''}" data-b-gfilter="all">全部规则</button>
            <button type="button" class="pill-tab${state.pickerGemFilter === 'stat' ? ' is-active' : ''}" data-b-gfilter="stat">吃基础宝石 ✅</button>
            <button type="button" class="pill-tab${state.pickerGemFilter === 'active' ? ' is-active' : ''}" data-b-gfilter="active">吃主动宝石 ✅</button>
          </div>
          <input type="search" id="b-pick-q" class="dc-input" value="${DC.esc(state.pickerQ)}" placeholder="搜装备/古董名（如：大炮、奥术师、撒旦、怪蛇、艾莫克…）" style="flex:1;min-width:200px;height:32px">
        </div>
        <div class="b-picker-grid">
          ${cands.length ? cands.slice(0, 72).map((it) => {
            const gr = it.gem_rules || {};
            const sock = maxSocketsFor(it.id);
            return `
              <button type="button" class="b-pick-card" data-b-equip="${DC.esc(it.id)}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', it.id)}>
                ${it.icon ? `<img src="${DC.esc(it.icon)}" alt="" loading="lazy">` : '<div class="b-ico-fallback" style="width:38px;height:29px;border-radius:5px;border:1px solid rgba(255,255,255,0.14);flex-shrink:0;font-size:13px" aria-hidden="true">⚔️</div>'}
                <div style="min-width:0;flex:1">
                  <div style="font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.nameHtml(it)}</div>
                  <div class="flex-wrap" style="gap:4px;margin-top:2px;font-size:10.5px;color:var(--text-dim)">
                    <span class="text-gold" style="white-space:nowrap">${it.cost ? `${DC.fmtNum(it.cost)}g` : '特惠'}</span>
                    <span style="white-space:nowrap;flex-shrink:0">🔩 ${sock} 孔</span>
                    ${gr.scales_stat ? '<span class="text-emerald" style="white-space:nowrap">基✅</span>' : ''}
                    ${gr.scales_active ? '<span class="text-amber" style="white-space:nowrap">主✅</span>' : ''}
                  </div>
                </div>
              </button>
            `;
          }).join('') : '<div class="empty-state" style="grid-column:1/-1;padding:20px">当前筛选下无匹配装备，试试切换到「全部装备」或清空关键词。</div>'}
        </div>
      </div>
    `;
  }

  function renderSouvenirPickerDrawer(slug) {
    if (state.activeSouvenirSlot < 0) return '';
    const exclCount = getHeroSouvenirs(slug, 'exclusive').length;
    const sharedCount = getHeroSouvenirs(slug, 'shared').length;
    const sq = state.souvQ.trim().toLowerCase();
    const list = getHeroSouvenirs(slug, state.souvPool).filter((r) => {
      if (!sq) return true;
      return `${r.title} ${r.en} ${r.desc || ''}`.toLowerCase().includes(sq);
    });

    return `
      <div class="b-picker-box" id="b-souv-picker">
        <div class="flex-between" style="flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <strong class="text-gold-bright">为纪念品槽 #${state.activeSouvenirSlot + 1} 挑选纪念品</strong>
          <div class="flex-wrap">
            <button type="button" class="pill-tab${state.souvPool === 'exclusive' ? ' is-active' : ''}" data-b-spool="exclusive">英雄专属 (${exclCount})</button>
            <button type="button" class="pill-tab${state.souvPool === 'shared' ? ' is-active' : ''}" data-b-spool="shared">通用池 (${sharedCount})</button>
            <button type="button" class="pill-tab${state.souvPool === 'all' ? ' is-active' : ''}" data-b-spool="all">全部可用</button>
            <button type="button" class="btn-ghost btn-xs" data-b-action="close-souv-picker">✕ 收起</button>
          </div>
        </div>
        <input type="search" id="b-souv-q" class="dc-input" value="${DC.esc(state.souvQ)}" placeholder="搜纪念品名称或效果（如：散射、幸运胫骨、护卫、巨龙…）" style="width:100%;height:32px">
        <div class="b-picker-grid">
          ${list.length ? list.slice(0, 60).map((r) => `
            <button type="button" class="b-pick-card is-relic" data-b-equip-souv="${DC.esc(r.id)}" ${DC.tipAttrs('entry', r.id)}>
              ${r.icon ? `<img src="${DC.esc(r.icon)}" alt="" loading="lazy">` : '<div class="b-ico-fallback" style="width:34px;height:34px;border-radius:5px;border:1px solid rgba(255,255,255,0.14);flex-shrink:0;font-size:14px" aria-hidden="true">🏺</div>'}
              <div style="min-width:0;flex:1">
                <div style="font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.nameHtml(r)}</div>
                <div style="font-size:10.5px;color:${r.exclusive ? 'var(--amber)' : 'var(--text-muted)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                  ${r.exclusive ? '★ 英雄专属' : '通用纪念品'} · ${DC.esc((r.desc || '').replace(/\s+/g, ' ').slice(0, 22))}
                </div>
              </div>
            </button>
          `).join('') : '<div class="empty-state" style="grid-column:1/-1;padding:20px">未找到匹配纪念品。</div>'}
        </div>
      </div>
    `;
  }

  function renderEquipmentSlotCard(iid, idx) {
    const isActive = state.activeSlot === idx;
    if (!iid || !DC.itemById[iid]) {
      return `
        <div class="b-slot-card${isActive ? ' is-active' : ''}">
          <button type="button" class="b-slot-empty" data-b-open-slot="${idx}">
            <span class="b-slot-plus">+</span>
            <span>装备槽 #${idx + 1} · 点击挑选装备/古董</span>
          </button>
        </div>
      `;
    }

    const it = DC.itemById[iid];
    const gr = it.gem_rules || {};
    const gm = getItemGemMetrics(idx);
    const socks = state.sockets[idx] || [];
    const statList = localizeGemList(gr.stat_bonus);
    const activeList = localizeGemList(gr.active_bonus);

    const statPill = gr.scales_stat
      ? `<span class="gem-badge-stat b-gem-pill" title="${DC.esc(statList.join(' / '))}">基础宝石✅: ${DC.esc(statList.slice(0, 3).join(' · ') || '全基础属性')}</span>`
      : '';
    const activePill = gr.scales_active
      ? `<span class="gem-badge-active b-gem-pill" title="${DC.esc(activeList.join(' / '))}">主动宝石✅: ${DC.esc(activeList.slice(0, 2).join(' · ') || '主动效果')}</span>`
      : '';
    const nonePill = !gr.scales_stat && !gr.scales_active
      ? '<span class="gem-badge-none b-gem-pill">无宝石缩放</span>'
      : '';

    const multLabel = gm.scalesStat
      ? `基础 ×${gm.statMult.toFixed(2)}`
      : gm.scalesActive
        ? `主动 ×${gm.activeMult.toFixed(2)}`
        : `槽位 +${gm.effBonusPct}%`;

    const icoHtml = it.icon
      ? `<img class="b-slot-ico" src="${DC.esc(it.icon)}" alt="${DC.esc(it.cn)}" data-open-recipe="${DC.esc(it.id)}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', it.id)}>`
      : `<div class="b-slot-ico b-ico-fallback" data-open-recipe="${DC.esc(it.id)}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', it.id)} aria-hidden="true">⚔️</div>`;

    return `
      <div class="b-slot-card is-filled${isActive ? ' is-active' : ''}${gm.cursed ? ' is-cursed' : ''}">
        <div class="b-slot-top">
          ${icoHtml}
          <div class="b-slot-info">
            <div class="b-slot-name" title="${DC.esc(it.cn)}">${DC.nameHtml(it)}</div>
            <div class="b-slot-meta">
              <span class="text-gold tabular" style="white-space:nowrap">${it.cost ? `${DC.fmtNum(it.cost)}g` : '特惠'}</span>
              <span class="socket-chip">🔩 ${gm.maxSockets} 孔</span>
              ${it.kind === 'antique' ? '<span class="tag-pill text-amber" style="white-space:nowrap;flex-shrink:0">古董</span>' : ''}
            </div>
          </div>
        </div>

        <div class="b-slot-actions-bar">
          <button type="button" class="b-curse-btn${gm.cursed ? ' is-on' : ''}" data-b-curse="${idx}" title="开启邪异诅咒：该装备所有宝石词缀强度 +50%">
            🔮 邪异${gm.cursed ? ' +50% ✓' : ''}
          </button>
          <div class="b-slot-actions">
            <button type="button" class="b-mini-btn" data-open-recipe="${DC.esc(it.id)}" title="查看合成树与宝石明细">合成树</button>
            <button type="button" class="b-mini-btn" data-b-open-slot="${idx}">更换</button>
            <button type="button" class="b-mini-btn is-del" data-b-remove-slot="${idx}" title="移除该装备" aria-label="移除该装备">✕</button>
          </div>
        </div>

        <div class="b-gem-rules">
          ${statPill}
          ${activePill}
          ${nonePill}
        </div>

        <div class="b-sockets-row">
          <div class="b-sockets-list">
            ${Array.from({ length: gm.maxSockets }, (_, sIdx) => {
              const t = socks[sIdx] || 0;
              const meta = GEM_TIERS[t];
              return `<button type="button" class="b-socket-btn tier-${t}" data-b-sock="${idx}:${sIdx}" title="槽位 ${sIdx + 1}：${meta.cn} (+${meta.pct}%) — 点击循环切换品质">
                ${meta.icon ? `<img src="${DC.esc(meta.icon)}" alt="${meta.cn}">` : `<span style="font-size:10px;color:${meta.color}">${meta.short}</span>`}
              </button>`;
            }).join('')}
          </div>
          <span class="b-mult-pill" title="${gm.cursed ? '已含邪异诅咒 ×1.5 倍率' : '点击左侧宝石槽循环切换品质'}">${multLabel}</span>
        </div>
      </div>
    `;
  }

  function renderShoppingTab(stats) {
    const shop = computeShoppingList();
    if (!shop.equippedRows.length) {
      return '<div class="empty-state">尚未装配任何装备，请先在「装备与纪念品」页签中添加装备后查看采购清单与宝石倍率拆解。</div>';
    }
    return `
      <div class="kpi-grid" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:16px">
        <div class="kpi-card" style="padding:12px">
          <span class="kpi-label">总构筑造价</span>
          <span class="kpi-value" style="font-size:20px">${DC.fmtNum(shop.totalBuildGold)}g</span>
        </div>
        <div class="kpi-card" style="padding:12px">
          <span class="kpi-label">卷轴总费用</span>
          <span class="kpi-value" style="font-size:20px">${DC.fmtNum(shop.totalScrollCost)}g</span>
        </div>
        <div class="kpi-card" style="padding:12px">
          <span class="kpi-label">基础配件总数</span>
          <span class="kpi-value" style="font-size:20px">${shop.components.reduce((a, c) => a + c.qty, 0)} 件</span>
        </div>
        <div class="kpi-card" style="padding:12px">
          <span class="kpi-label">总递归镶孔</span>
          <span class="kpi-value" style="font-size:20px">🔩 ${stats.totalSockets} 孔</span>
        </div>
      </div>

      <div style="margin-bottom:16px">
        <div class="rm-box-title">🧩 递归基础配件采购清单（点击任意配件查看完整合成树）</div>
        <div class="b-shop-grid">
          ${shop.components.map((c) => `
            <button type="button" class="item-chip" data-open-recipe="${DC.esc(c.id)}" ${DC.tipAttrs('item', c.id)}>
              ${c.item.icon ? `<img src="${DC.esc(c.item.icon)}" alt="" loading="lazy">` : ''}
              <span>${DC.nameHtml(c.item)}</span>
              <span class="tag-pill text-gold-bright">×${c.qty}</span>
              <span class="ic-cost">${DC.fmtNum(c.subtotal)}g</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div>
        <div class="rm-box-title">💎 基础属性宝石 vs 主动强化宝石 · 逐件放大明细</div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>装备</th>
                <th>孔数 / 邪异</th>
                <th>基础宝石缩放</th>
                <th>主动宝石缩放</th>
                <th>总增幅</th>
              </tr>
            </thead>
            <tbody>
              ${shop.equippedRows.map(({ item, gem }) => {
                const gr = item.gem_rules || {};
                const stLoc = localizeGemList(gr.stat_bonus);
                const acLoc = localizeGemList(gr.active_bonus);
                return `
                  <tr>
                    <td>
                      <button type="button" class="item-chip" data-open-recipe="${DC.esc(item.id)}" ${DC.tipAttrs(item.kind === 'antique' ? 'antique' : 'item', item.id)}>
                        ${item.icon ? `<img src="${DC.esc(item.icon)}" alt="">` : ''}
                        <span>${DC.esc(item.cn)}</span>
                      </button>
                    </td>
                    <td class="tabular" style="white-space:nowrap">🔩 ${gem.filled}/${gem.maxSockets}${gem.cursed ? ' <span class="text-crimson">🔮×1.5</span>' : ''}</td>
                    <td>${gem.scalesStat ? `<span class="gem-badge-stat b-gem-pill">×${gem.statMult.toFixed(2)} (${DC.esc(stLoc.slice(0, 2).join(' · ') || '基础')})</span>` : '<span class="gem-badge-none">不吃基础宝石</span>'}</td>
                    <td>${gem.scalesActive ? `<span class="gem-badge-active b-gem-pill">×${gem.activeMult.toFixed(2)} (${DC.esc(acLoc.slice(0, 2).join(' · ') || '主动')})</span>` : '<span class="gem-badge-none">不吃主动宝石</span>'}</td>
                    <td class="text-gold-bright tabular" style="font-weight:700;white-space:nowrap">+${gem.effBonusPct}%</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderBuilderView(container, params) {
    injectStyles();
    hostEl = container;
    ensureInitialized(params);

    const stats = computeBuildTelemetry();
    const bossSim = computeBossSim(stats);
    const h = stats.hero;
    const attr = DC.ATTR_META[h.primary_attr] || DC.ATTR_META.all;
    const bestiary = (DC.data && DC.data.bestiary) || [];
    const abilities = h.abilities || [];

    const fmtDelta = (n, suffix = '') => {
      if (!n || Math.abs(n) < 0.05) return '';
      const sign = n > 0 ? '+' : '';
      const val = Number.isInteger(n) ? DC.fmtNum(n) : n.toFixed(1);
      return `<span class="b-kpi-delta">(${sign}${val}${suffix})</span>`;
    };

    container.innerHTML = `
      <div class="section-head">
        <div>
          <div class="section-kicker">THEATER ARMORY PRO · 客户端 ${DC.esc((DC.data && DC.data.version) || '7030')}</div>
          <h1 class="section-title">剧场战备台 Pro · 装备构筑、宝石镶孔与 Boss 木桩模拟</h1>
          <p class="section-sub">支持全 31 英雄逐孔宝石品质调节、邪异诅咒 +50% 词缀倍率、齿轮树联动、Boss 难 1–难 100 实战 TTK 木桩与 1200×630 高清分享卡导出。</p>
        </div>
        ${state.importedLabel ? `<span class="tag-pill text-emerald">已载入：${DC.esc(state.importedLabel)}</span>` : ''}
      </div>

      <!-- Top Command Bar -->
      <div class="theater-frame b-cmd-bar">
        <div class="b-ctrl-group">
          <button type="button" class="b-hero-trigger" data-b-action="toggle-hero-picker" ${DC.tipAttrs('hero', h.slug)}>
            ${(h.vert_icon || h.icon)
              ? `<img class="b-hero-thumb" src="${DC.esc(h.vert_icon || h.icon)}" alt="${DC.esc(h.cn)}">`
              : '<div class="b-hero-thumb b-ico-fallback" aria-hidden="true">🛡️</div>'}
            <div class="b-hero-meta">
              <div class="b-hero-name">${DC.nameHtml(h)}</div>
              <div class="b-hero-sub">
                <span class="attr-badge ${attr.cls}">${attr.cn}</span>
                <span>切换英雄 ▾</span>
              </div>
            </div>
          </button>

          <div class="b-lv-box">
            <span class="text-dim" style="font-size:12px;font-weight:600">等级</span>
            <input type="range" id="b-lv-slider" min="1" max="30" value="${state.level}" aria-label="英雄等级">
            <span class="b-lv-num tabular" id="b-lv-label">Lv.${state.level}</span>
          </div>

          <div class="pill-tabs" role="group" aria-label="齿轮树模式">
            <button type="button" class="pill-tab${state.cogMode === 'saved' ? ' is-active' : ''}" data-b-cog="saved">⚙ 同步我的齿轮树(${stats.savedCogPoints}点)</button>
            <button type="button" class="pill-tab${state.cogMode === 'max' ? ' is-active' : ''}" data-b-cog="max">⚙ 满级146点</button>
            <button type="button" class="pill-tab${state.cogMode === 'none' ? ' is-active' : ''}" data-b-cog="none">0齿轮裸装</button>
          </div>
        </div>

        <div class="flex-wrap">
          <button type="button" class="btn-gold btn-sm" data-b-action="import-meta">⚡ 一键载入大数据核装</button>
          <button type="button" class="btn-ghost btn-sm" data-b-action="copy-link">🔗 复制分享链接</button>
          <button type="button" class="btn-crimson btn-sm" data-b-action="export-png">🖼️ 导出 1200×630 分享卡 PNG</button>
          <button type="button" class="btn-ghost btn-sm" data-b-action="reset">↺ 重置</button>
        </div>
      </div>

      ${renderHeroPickerDrawer()}

      <!-- 2-Column Command Deck -->
      <div class="b-deck">
        <!-- Left Column: 6 Equipment Slots + Sockets + 4 Souvenirs / Shopping List -->
        <div class="theater-frame b-panel">
          <div class="sub-tabs" style="margin-bottom:14px">
            <button type="button" class="sub-tab${state.leftTab === 'loadout' ? ' is-active' : ''}" data-b-ltab="loadout">⚔️ 6 装备栏 & 镶孔宝石 + 4 纪念品</button>
            <button type="button" class="sub-tab${state.leftTab === 'shopping' ? ' is-active' : ''}" data-b-ltab="shopping">🧾 采购清单 & 宝石放大拆解</button>
          </div>

          ${state.leftTab === 'shopping' ? renderShoppingTab(stats) : `
            <!-- Quick All-Socket Quality Bar -->
            <div class="b-batch-bar">
              <span style="font-size:12px;font-weight:700;color:var(--gold)">💎 一键全槽宝石品质（或单点任意孔循环切换）</span>
              <div class="b-batch-btns">
                ${GEM_TIERS.map((g) => `
                  <button type="button" class="b-gem-preset" data-b-all-gem="${g.tier}" style="border-color:${g.tier > 0 ? g.color + '66' : 'var(--border)'}">
                    <img src="${DC.esc(g.icon)}" alt="" style="${g.tier === 5 ? 'filter:hue-rotate(-32deg) saturate(1.8)' : ''}">
                    <span style="color:${g.color}">全${g.short}</span>
                    <span class="text-muted">+${g.pct}%</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- 6 Equipment/Antique Slots -->
            <div class="b-equip-grid">
              ${state.slots.map((iid, idx) => renderEquipmentSlotCard(iid, idx)).join('')}
            </div>

            ${renderItemPickerDrawer(h.slug)}

            <div class="divider"></div>

            <!-- 4 Souvenir Slots -->
            <div class="flex-between" style="margin-bottom:10px">
              <strong class="text-gold-bright" style="font-size:14px">🏺 4 格奇境纪念品 (Souvenirs)</strong>
              <span class="text-muted" style="font-size:12px">点击槽位挑选「${DC.esc(h.cn)}」专属或通用纪念品</span>
            </div>
            <div class="b-souvenir-grid">
              ${state.souvenirs.map((sid, sIdx) => {
                const ent = sid ? DC.entryById[sid] : null;
                const active = state.activeSouvenirSlot === sIdx;
                if (!ent) {
                  return `
                    <button type="button" class="b-souv-slot${active ? ' is-active' : ''}" data-b-open-souv="${sIdx}">
                      <span class="b-slot-plus" style="width:28px;height:28px;font-size:15px">+</span>
                      <span style="font-size:11.5px;color:var(--text-dim)">纪念品 #${sIdx + 1}</span>
                    </button>
                  `;
                }
                return `
                  <div class="b-souv-slot is-filled${active ? ' is-active' : ''}" ${DC.tipAttrs('entry', ent.id)}>
                    <button type="button" class="b-souv-del" data-b-remove-souv="${sIdx}" title="移除纪念品">✕</button>
                    <button type="button" style="background:transparent;border:0;display:flex;flex-direction:column;align-items:center;gap:5px;width:100%" data-b-open-souv="${sIdx}">
                      ${ent.icon
                        ? `<img class="b-souv-ico" src="${DC.esc(ent.icon)}" alt="${DC.esc(ent.title)}">`
                        : '<div class="b-souv-ico b-ico-fallback" aria-hidden="true">🏺</div>'}
                      <span style="font-size:12px;font-weight:700;color:var(--text);line-height:1.25">${DC.nameHtml(ent)}</span>
                      <span style="font-size:10px;color:${ent.exclusive ? 'var(--amber)' : 'var(--text-muted)'}">${ent.exclusive ? '★ 英雄专属' : '通用纪念品'}</span>
                    </button>
                  </div>
                `;
              }).join('')}
            </div>

            ${renderSouvenirPickerDrawer(h.slug)}
          `}
        </div>

        <!-- Right Column: 8 KPIs + Boss Target Dummy + Hero Abilities -->
        <div>
          <!-- Live Combat Telemetry -->
          <div class="theater-frame b-panel">
            <div class="flex-between" style="margin-bottom:12px">
              <strong class="display-title text-gold-bright" style="font-size:16px">📊 实时战力面板 (Lv.${state.level})</strong>
              <span class="tag-pill text-gold">⚙ ${stats.cog.points} 齿轮 · ${stats.itemCount}/6 装</span>
            </div>

            <div class="b-kpi-grid">
              <div class="b-kpi-tile">
                <div class="b-kpi-top"><span>生命值 HP</span>${fmtDelta(stats.hpDelta)}</div>
                <div class="b-kpi-val">${DC.fmtNum(stats.hp)}</div>
                <div class="b-kpi-sub">生命恢复 ${stats.hpRegen.toFixed(1)}/s · 蓝量 ${DC.fmtNum(stats.mana)}</div>
              </div>
              <div class="b-kpi-tile">
                <div class="b-kpi-top"><span>护甲 / 物理减伤</span>${fmtDelta(stats.armorDelta)}</div>
                <div class="b-kpi-val">${stats.armor.toFixed(1)} <span style="font-size:14px;color:var(--emerald)">${stats.physRedPct.toFixed(1)}%</span></div>
                <div class="b-kpi-sub">闪避 ${stats.evasionPct}% · 魔抗 ${stats.mrPct.toFixed(1)}%</div>
              </div>
              <div class="b-kpi-tile">
                <div class="b-kpi-top"><span>物理 EHP</span>${fmtDelta(stats.physEhpDelta)}</div>
                <div class="b-kpi-val" style="color:var(--cyan)">${DC.fmtNum(stats.physEhp)}</div>
                <div class="b-kpi-sub">含护甲与闪避综合等效物理生命</div>
              </div>
              <div class="b-kpi-tile">
                <div class="b-kpi-top"><span>魔法 EHP</span>${fmtDelta(stats.magEhpDelta)}</div>
                <div class="b-kpi-val" style="color:var(--violet)">${DC.fmtNum(stats.magEhp)}</div>
                <div class="b-kpi-sub">魔抗 ${stats.mrPct.toFixed(1)}% · 冷却缩减 ${stats.cdrPct}%</div>
              </div>
              <div class="b-kpi-tile">
                <div class="b-kpi-top"><span>面板攻击力</span>${fmtDelta(stats.atkDelta)}</div>
                <div class="b-kpi-val">${DC.fmtNum(stats.atk)}</div>
                <div class="b-kpi-sub">主属性：${attr.cn}${stats.armorShred ? ` · 装备破甲 -${stats.armorShred}` : ''}</div>
              </div>
              <div class="b-kpi-tile">
                <div class="b-kpi-top"><span style="white-space:nowrap">攻频 / 秒伤 DPS</span>${fmtDelta(stats.dpsDelta)}</div>
                <div class="b-kpi-val" style="color:var(--amber)">${DC.fmtNum(stats.dps)}</div>
                <div class="b-kpi-sub">${stats.aps.toFixed(2)} 次/秒 · 攻速 ${stats.totalAs}</div>
              </div>
              <div class="b-kpi-tile">
                <div class="b-kpi-top"><span>总金币造价</span></div>
                <div class="b-kpi-val">${DC.fmtNum(stats.totalGold)}g</div>
                <div class="b-kpi-sub">移速 ${stats.ms} · 攻击距离 ${stats.range}</div>
              </div>
              <div class="b-kpi-tile">
                <div class="b-kpi-top"><span style="white-space:nowrap">总宝石孔 / 强化倍率</span></div>
                <div class="b-kpi-val">🔩 ${stats.totalSockets} <span style="font-size:14px;color:var(--gold)">×${stats.avgMult.toFixed(2)}</span></div>
                <div class="b-kpi-sub">已嵌 ${stats.filledSockets}/${stats.totalSockets} 孔 · 邪异诅咒 ${stats.cursedCount} 件</div>
              </div>
            </div>

            <div class="b-attr-strip">
              <span class="stat-chip"><span style="color:var(--attr-str)">力</span> ${stats.str}</span>
              <span class="stat-chip"><span style="color:var(--attr-agi)">敏</span> ${stats.agi}</span>
              <span class="stat-chip"><span style="color:var(--attr-int)">智</span> ${stats.intel}</span>
              <span class="stat-chip">🩸 吸血 ${stats.lifesteal}%</span>
              <span class="stat-chip">✨ 技增 +${stats.spellAmp}%</span>
              <span class="stat-chip">🔮 法吸 ${stats.spellLifesteal}%</span>
              <span class="stat-chip">⏱ CDR ${stats.cdrPct}%</span>
              <span class="stat-chip">💧 回蓝 ${stats.manaRegen.toFixed(1)}/s</span>
            </div>
          </div>

          <!-- BOSS TARGET DUMMY SIMULATOR -->
          <div class="theater-frame theater-frame-crimson b-boss-sim">
            <div class="flex-between" style="margin-bottom:10px;flex-wrap:wrap;gap:8px">
              <strong class="display-title text-crimson" style="font-size:16px">🎯 Boss 实战木桩模拟器</strong>
              <span class="b-surv-badge ${bossSim.survCls}">${bossSim.survLabel}</span>
            </div>

            <div class="b-boss-head">
              ${bossSim.boss.icon
                ? `<img class="b-boss-ava" src="${DC.esc(bossSim.boss.icon)}" alt="" ${DC.tipAttrs('boss', bossSim.boss.id)}>`
                : '<div class="b-boss-ava b-ico-fallback" aria-hidden="true">🎯</div>'}
              <div style="flex:1;min-width:0">
                <select id="b-boss-select" class="dc-select" style="width:100%;margin-bottom:8px">
                  ${bestiary.map((b) => `<option value="${DC.esc(b.id)}"${b.id === bossSim.boss.id ? ' selected' : ''}>${DC.esc(b.cn)}${b.act ? ` (${DC.esc(b.act)})` : ''}</option>`).join('')}
                </select>
                <div class="flex-between" style="gap:8px">
                  <span style="font-size:12px;color:var(--text-dim);white-space:nowrap">难度：<strong class="text-crimson tabular" id="b-n-label">${DC.esc(formatDiffLabel(bossSim.diff))}</strong></span>
                  <input type="range" id="b-n-slider" min="1" max="100" value="${bossSim.diff}" style="flex:1;accent-color:var(--crimson)">
                </div>
              </div>
            </div>

            <div class="flex-wrap" style="margin-bottom:10px;gap:5px">
              ${[1, 5, 6, 10, 20, 35, 50, 80, 100].map((n) => `<button type="button" class="pill-tab${bossSim.diff === n ? ' is-active' : ''}" data-b-n="${n}" style="padding:3px 9px;font-size:11px;white-space:nowrap">${DC.esc(formatDiffLabel(n))}</button>`).join('')}
            </div>

            <!-- Boss Scaled Stats -->
            <div class="b-boss-grid">
              <div class="b-boss-stat">
                <div class="text-muted" style="font-size:11px">Boss 缩放生命值 (×${bossSim.hpMult.toFixed(2)})</div>
                <div class="tabular text-crimson" style="font-size:16px;font-weight:800">${DC.fmtNum(bossSim.scaledHp)}</div>
              </div>
              <div class="b-boss-stat">
                <div class="text-muted" style="font-size:11px">护甲 / 物理减伤${bossSim.armorCapped ? ' (已封顶)' : ''}</div>
                <div class="tabular" style="font-size:16px;font-weight:800;color:var(--gold-bright)">${bossSim.armor} 甲 <span style="font-size:12px;color:var(--text-dim)">(${bossSim.bossPhysRedPct.toFixed(1)}%)</span></div>
              </div>
              <div class="b-boss-stat">
                <div class="text-muted" style="font-size:11px">魔法抗性${bossSim.mrCapped ? ' (已封顶)' : ' (魔伤减免)'}</div>
                <div class="tabular" style="font-size:16px;font-weight:800;color:var(--violet)">${bossSim.mr}%</div>
              </div>
              <div class="b-boss-stat">
                <div class="text-muted" style="font-size:11px">${bossSim.isAbilityBoss ? '单次技能/滚轮参考伤' : '单次普攻伤害'}</div>
                <div class="tabular" style="font-size:16px;font-weight:800;color:var(--amber)">${DC.fmtNum(bossSim.scaledAtk)}</div>
              </div>
            </div>

            <!-- Build vs Boss Results -->
            <div class="b-boss-grid" style="margin-top:8px">
              <div class="b-boss-stat is-accent">
                <div class="text-muted" style="font-size:11px">折算真实普攻秒伤 (Post-Armor DPS)</div>
                <div class="tabular text-emerald" style="font-size:17px;font-weight:800">${DC.fmtNum(bossSim.postArmorDps)} /s</div>
                <div class="text-muted" style="font-size:10.5px">对 ${bossSim.effBossArmor} 有效护甲${stats.armorShred ? ` (含装备-${stats.armorShred}甲)` : ''}</div>
              </div>
              <div class="b-boss-stat is-accent">
                <div class="text-muted" style="font-size:11px">预估单人击杀耗时 TTK</div>
                <div class="tabular text-gold-bright" style="font-size:17px;font-weight:800">${fmtTtk(bossSim.soloTtkSec)}</div>
                <div class="text-muted" style="font-size:10.5px">4 人均配队参考 ≈ ${fmtTtk(bossSim.teamTtkSec)}</div>
              </div>
              <div class="b-boss-stat is-accent" style="grid-column:1 / -1">
                <div class="flex-between">
                  <div>
                    <div class="text-muted" style="font-size:11px">抗击生存次数（物理 EHP ÷ Boss 单次伤害）</div>
                    <div class="tabular" style="font-size:16px;font-weight:800;color:var(--cyan)">${bossSim.hitsSurvived.toFixed(1)} 次打击</div>
                  </div>
                  <a href="#/boss/${DC.esc(bossSim.boss.id)}" class="btn-ghost btn-xs">查看 Boss 机制 →</a>
                </div>
              </div>
            </div>

            ${bossSim.boss.elite_50_note ? `<div class="override-cyan" style="margin-top:10px"><strong>⚡ 机制提示：</strong>${DC.esc(bossSim.boss.elite_50_note)}</div>` : ''}
          </div>

          <!-- Hero Abilities Quick Reference Strip -->
          <div class="theater-frame b-ability-strip">
            <div class="flex-between">
              <strong class="display-title text-gold-bright" style="font-size:15px">✨ ${DC.esc(h.cn)} 技能速查与奇境魔改</strong>
              <a href="#/hero/${DC.esc(h.slug)}" class="btn-ghost btn-xs">英雄完整攻略 →</a>
            </div>
            <div class="b-ab-list">
              ${abilities.slice(0, 6).map((ab) => {
                const mc = Array.isArray(ab.midway_changes) ? ab.midway_changes : [];
                const augs = Array.isArray(ab.scales_with_affixes) && ab.scales_with_affixes.length
                  ? ab.scales_with_affixes
                  : (ab.values || []).filter((v) => v.scales_affix).map((v) => v.label || v.key);
                return `
                  <div class="b-ab-card" ${DC.tipAttrs('ability', ab.id)}>
                    ${ab.icon ? `<img class="b-ab-ico" src="${DC.esc(ab.icon)}" alt="" loading="lazy">` : ''}
                    <div style="flex:1;min-width:0">
                      <div class="flex-between" style="gap:6px">
                        <strong style="font-size:13px;color:var(--text)">${DC.nameHtml(ab)}</strong>
                        <div class="flex-wrap" style="gap:4px">
                          ${ab.cooldown && ab.cooldown !== '0' ? `<span class="stat-chip" style="font-size:10.5px;padding:1px 6px;white-space:nowrap">⏱ ${DC.esc(cleanVal(ab.cooldown))}s</span>` : ''}
                          ${ab.mana_cost && ab.mana_cost !== '0' ? `<span class="stat-chip text-cyan" style="font-size:10.5px;padding:1px 6px;white-space:nowrap">💧 ${DC.esc(cleanVal(ab.mana_cost))}</span>` : ''}
                        </div>
                      </div>
                      ${mc.length ? `<div class="override-cyan" style="margin-top:6px;padding:5px 8px;font-size:11.5px">⚡ ${DC.esc(mc.join(' · '))}</div>` : ''}
                      ${augs.length ? `<div class="flex-wrap" style="margin-top:6px;gap:4px">${augs.slice(0, 5).map((a) => `<span class="augment-gold" style="font-size:10.5px">★ ${DC.esc(locStat(a))}</span>`).join('')}</div>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    bindEvents(container);
  }

  // --------------------------------------------------------------------------
  // Event Binding
  // --------------------------------------------------------------------------
  function rerender() {
    if (hostEl) renderBuilderView(hostEl, {});
  }

  function bindEvents(container) {
    // Level slider (live update on input, full rerender on change)
    const lvSlider = container.querySelector('#b-lv-slider');
    if (lvSlider) {
      lvSlider.addEventListener('input', () => {
        state.level = clamp(parseInt(lvSlider.value, 10) || 25, 1, 30);
        const lbl = container.querySelector('#b-lv-label');
        if (lbl) lbl.textContent = `Lv.${state.level}`;
      });
      lvSlider.addEventListener('change', () => {
        persistState();
        rerender();
      });
    }

    // Boss select & Difficulty slider
    const bossSel = container.querySelector('#b-boss-select');
    if (bossSel) {
      bossSel.addEventListener('change', () => {
        state.bossId = bossSel.value;
        persistState();
        rerender();
      });
    }
    const nSlider = container.querySelector('#b-n-slider');
    if (nSlider) {
      nSlider.addEventListener('input', () => {
        state.diffLv = clamp(parseInt(nSlider.value, 10) || 25, 1, 100);
        const nLbl = container.querySelector('#b-n-label');
        if (nLbl) nLbl.textContent = formatDiffLabel(state.diffLv);
      });
      nSlider.addEventListener('change', () => {
        persistState();
        rerender();
      });
    }

    // Search inputs inside drawers (IME-safe & preserve focus cleanly)
    const bindSearch = (sel, prop) => {
      const inp = container.querySelector(sel);
      if (!inp) return;
      DC.bindImeInput(inp, () => {
        const pos = inp.selectionStart;
        state[prop] = inp.value;
        rerender();
        const nextInp = hostEl && hostEl.querySelector(sel);
        if (nextInp) {
          nextInp.focus();
          try { nextInp.setSelectionRange(pos, pos); } catch { /* ignore */ }
        }
      });
    };
    bindSearch('#b-hero-q', 'heroPickerQ');
    bindSearch('#b-pick-q', 'pickerQ');
    bindSearch('#b-souv-q', 'souvQ');

    // Delegated clicks inside builder view
    container.onclick = (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      // Action buttons
      const actBtn = target.closest('[data-b-action]');
      if (actBtn) {
        const act = actBtn.getAttribute('data-b-action');
        if (act === 'toggle-hero-picker') {
          state.heroPickerOpen = !state.heroPickerOpen;
          rerender();
        } else if (act === 'close-hero-picker') {
          state.heroPickerOpen = false;
          rerender();
        } else if (act === 'close-item-picker') {
          state.activeSlot = -1;
          rerender();
        } else if (act === 'close-souv-picker') {
          state.activeSouvenirSlot = -1;
          rerender();
        } else if (act === 'import-meta') {
          const topItems = getHeroMetaTopItems(state.hero);
          const h = DC.heroBySlug[state.hero];
          const picks = topItems.length
            ? topItems.slice(0, 6)
            : ((h && h.shop_items) || []).map((x) => x.id).filter((id) => DC.itemById[id]).slice(0, 6);
          if (!picks.length) {
            DC.toast('暂未拉取到该英雄的大数据出装，请稍后再试', 'warn');
            return;
          }
          state.slots = Array.from({ length: 6 }, (_, i) => picks[i] || '');
          state.cursed = [false, false, false, false, false, false];
          for (let i = 0; i < 6; i++) {
            state.sockets[i] = [];
            normalizeSlotSockets(i, 3);
          }
          state.importedLabel = `${h ? h.cn : state.hero} 大数据主流核心装`;
          persistState();
          rerender();
          DC.toast(`已一键填入「${h ? h.cn : state.hero}」真实大数据 Top ${picks.length} 核心出装！`, 'success');
        } else if (act === 'copy-link') {
          copyShareUrl();
        } else if (act === 'export-png') {
          exportShareCard();
        } else if (act === 'reset') {
          state.slots = ['', '', '', '', '', ''];
          state.sockets = [[], [], [], [], [], []];
          state.cursed = [false, false, false, false, false, false];
          state.souvenirs = ['', '', '', ''];
          state.activeSlot = -1;
          state.activeSouvenirSlot = -1;
          state.importedLabel = '';
          persistState();
          rerender();
          DC.toast('已清空全部装备、宝石与纪念品槽位', 'info');
        }
        return;
      }

      // Hero picker attribute filter
      const hattr = target.closest('[data-b-hattr]');
      if (hattr) {
        state.heroPickerAttr = hattr.getAttribute('data-b-hattr') || 'any';
        rerender();
        return;
      }

      // Pick hero
      const pickHero = target.closest('[data-b-pick-hero]');
      if (pickHero) {
        const slug = pickHero.getAttribute('data-b-pick-hero');
        if (slug && DC.heroBySlug[slug]) {
          state.hero = slug;
          state.heroPickerOpen = false;
          state.activeSlot = -1;
          state.activeSouvenirSlot = -1;
          state.importedLabel = '';
          // Clear souvenirs that don't belong to new hero
          state.souvenirs = state.souvenirs.map((sid) => {
            const ent = sid && DC.entryById[sid];
            if (!ent) return '';
            const ok = ent.hero === slug || (Array.isArray(ent.heroes) && ent.heroes.includes(slug));
            return ok ? sid : '';
          });
          persistState();
          rerender();
          DC.toast(`已切换构筑英雄：${DC.heroBySlug[slug].cn}`, 'info', 2000);
        }
        return;
      }

      // Cog mode
      const cogBtn = target.closest('[data-b-cog]');
      if (cogBtn) {
        state.cogMode = cogBtn.getAttribute('data-b-cog') || 'max';
        persistState();
        rerender();
        return;
      }

      // Left subtab
      const ltab = target.closest('[data-b-ltab]');
      if (ltab) {
        state.leftTab = ltab.getAttribute('data-b-ltab') || 'loadout';
        rerender();
        return;
      }

      // Batch gem quality preset
      const allGem = target.closest('[data-b-all-gem]');
      if (allGem) {
        const tier = clamp(parseInt(allGem.getAttribute('data-b-all-gem'), 10) || 0, 0, 5);
        for (let i = 0; i < 6; i++) {
          if (!state.slots[i]) continue;
          const maxS = maxSocketsFor(state.slots[i]);
          state.sockets[i] = Array.from({ length: maxS }, () => tier);
        }
        persistState();
        rerender();
        DC.toast(`已将全部已装配装备的镶孔设为「${GEM_TIERS[tier].cn} (+${GEM_TIERS[tier].pct}%)」`, 'success', 2000);
        return;
      }

      // Cycle single socket gem
      const sockBtn = target.closest('[data-b-sock]');
      if (sockBtn) {
        const [slotStr, sIdxStr] = sockBtn.getAttribute('data-b-sock').split(':');
        const slotIdx = parseInt(slotStr, 10);
        const sIdx = parseInt(sIdxStr, 10);
        if (!Number.isNaN(slotIdx) && !Number.isNaN(sIdx) && state.slots[slotIdx]) {
          normalizeSlotSockets(slotIdx, 0);
          const cur = state.sockets[slotIdx][sIdx] || 0;
          state.sockets[slotIdx][sIdx] = (cur + 1) % GEM_TIERS.length;
          persistState();
          rerender();
        }
        return;
      }

      // Toggle Eldritch Curse on item
      const curseBtn = target.closest('[data-b-curse]');
      if (curseBtn) {
        const idx = parseInt(curseBtn.getAttribute('data-b-curse'), 10);
        if (!Number.isNaN(idx) && state.slots[idx]) {
          state.cursed[idx] = !state.cursed[idx];
          persistState();
          rerender();
        }
        return;
      }

      // Open item slot picker
      const openSlot = target.closest('[data-b-open-slot]');
      if (openSlot) {
        const idx = parseInt(openSlot.getAttribute('data-b-open-slot'), 10);
        state.activeSlot = state.activeSlot === idx ? -1 : idx;
        state.activeSouvenirSlot = -1;
        rerender();
        return;
      }

      // Remove item from slot
      const remSlot = target.closest('[data-b-remove-slot]');
      if (remSlot) {
        const idx = parseInt(remSlot.getAttribute('data-b-remove-slot'), 10);
        if (!Number.isNaN(idx)) {
          state.slots[idx] = '';
          state.sockets[idx] = [];
          state.cursed[idx] = false;
          persistState();
          rerender();
        }
        return;
      }

      // Picker pool / gem filter
      const poolBtn = target.closest('[data-b-pool]');
      if (poolBtn) {
        state.pickerPool = poolBtn.getAttribute('data-b-pool') || 'hero';
        rerender();
        return;
      }
      const gfilterBtn = target.closest('[data-b-gfilter]');
      if (gfilterBtn) {
        state.pickerGemFilter = gfilterBtn.getAttribute('data-b-gfilter') || 'all';
        rerender();
        return;
      }

      // Equip picked item
      const equipBtn = target.closest('[data-b-equip]');
      if (equipBtn && state.activeSlot >= 0) {
        const iid = equipBtn.getAttribute('data-b-equip');
        if (iid && DC.itemById[iid]) {
          const idx = state.activeSlot;
          state.slots[idx] = iid;
          state.sockets[idx] = [];
          normalizeSlotSockets(idx, 2); // Default new items to Uncommon (+30%) for instant feedback
          state.cursed[idx] = false;
          // Auto-advance to next empty slot or close
          const nextEmpty = state.slots.findIndex((x, i) => !x && i > idx);
          state.activeSlot = nextEmpty >= 0 ? nextEmpty : -1;
          persistState();
          rerender();
        }
        return;
      }

      // Souvenir slot controls
      const openSouv = target.closest('[data-b-open-souv]');
      if (openSouv) {
        const idx = parseInt(openSouv.getAttribute('data-b-open-souv'), 10);
        state.activeSouvenirSlot = state.activeSouvenirSlot === idx ? -1 : idx;
        state.activeSlot = -1;
        rerender();
        return;
      }
      const remSouv = target.closest('[data-b-remove-souv]');
      if (remSouv) {
        const idx = parseInt(remSouv.getAttribute('data-b-remove-souv'), 10);
        if (!Number.isNaN(idx)) {
          state.souvenirs[idx] = '';
          persistState();
          rerender();
        }
        return;
      }
      const spoolBtn = target.closest('[data-b-spool]');
      if (spoolBtn) {
        state.souvPool = spoolBtn.getAttribute('data-b-spool') || 'exclusive';
        rerender();
        return;
      }
      const equipSouv = target.closest('[data-b-equip-souv]');
      if (equipSouv && state.activeSouvenirSlot >= 0) {
        const sid = equipSouv.getAttribute('data-b-equip-souv');
        if (sid && DC.entryById[sid]) {
          state.souvenirs[state.activeSouvenirSlot] = sid;
          state.activeSouvenirSlot = -1;
          persistState();
          rerender();
        }
        return;
      }

      // Quick Difficulty preset
      const nBtn = target.closest('[data-b-n]');
      if (nBtn) {
        state.diffLv = clamp(parseInt(nBtn.getAttribute('data-b-n'), 10) || 25, 1, 100);
        persistState();
        rerender();
      }
    };
  }

  // --------------------------------------------------------------------------
  // Public Cross-View Integration: DC.loadBuildInPlanner
  // --------------------------------------------------------------------------
  function loadBuildInPlanner(payload = {}) {
    const slug = payload.heroSlug && DC.heroBySlug[payload.heroSlug] ? payload.heroSlug : state.hero;
    state.initialized = true;
    state.hero = slug;
    if (payload.level) state.level = clamp(Number(payload.level), 1, 30);

    const rawItems = Array.isArray(payload.items) ? payload.items : [];
    const validItems = rawItems.filter((id) => id && DC.itemById[id]).slice(0, 6);
    state.slots = Array.from({ length: 6 }, (_, i) => validItems[i] || '');
    state.cursed = [false, false, false, false, false, false];
    for (let i = 0; i < 6; i++) {
      state.sockets[i] = [];
      normalizeSlotSockets(i, 3); // Pre-fill Rare gems for realistic high-tier inspection
    }

    const rawSouvs = Array.isArray(payload.souvenirs) ? payload.souvenirs : [];
    const validSouvs = rawSouvs.filter((id) => id && DC.entryById[id]).slice(0, 4);
    state.souvenirs = Array.from({ length: 4 }, (_, i) => validSouvs[i] || '');

    state.activeSlot = -1;
    state.activeSouvenirSlot = -1;
    state.heroPickerOpen = false;
    state.leftTab = 'loadout';
    state.importedLabel = payload.label || `${DC.heroBySlug[slug] ? DC.heroBySlug[slug].cn : slug} 实战构筑`;

    persistState();
    DC.navigate('#/builder');
    DC.toast(`已将「${state.importedLabel}」导入剧场战备台！`, 'success');
  }

  if (window.DC) {
    DC.loadBuildInPlanner = loadBuildInPlanner;
    DC.registerView('builder', renderBuilderView);
  }
})();
