/* ============================================================================
   Dota 2 Midway of Madness — Views: Home (#/) & Per-Difficulty Meta (#/meta)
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
      /* ===== HOME: AAA Cinematic Obsidian Dark Carnival Hero Stage ===== */
      .hm-hero-stage {
        position: relative;
        padding: 30px 28px 0;
        overflow: hidden;
        background:
          url('art/brand/hero_banner_bg.webp') center 28%/cover no-repeat,
          #07060b;
        border: 1px solid rgba(234, 185, 92, 0.28);
        border-radius: var(--radius-lg);
        box-shadow: 0 24px 64px rgba(2, 1, 6, 0.85), inset 0 1px 0 rgba(252, 227, 157, 0.14);
        margin-bottom: 18px;
      }
      .hm-hero-stage .hm-stage-scrim {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(102deg, rgba(7, 6, 11, 0.93) 0%, rgba(10, 8, 16, 0.78) 48%, rgba(12, 8, 18, 0.42) 100%),
          linear-gradient(180deg, rgba(7, 6, 11, 0.22) 0%, rgba(7, 6, 11, 0.12) 48%, rgba(7, 6, 11, 0.94) 100%),
          radial-gradient(ellipse 64% 62% at 72% 28%, rgba(234, 185, 92, 0.16), transparent 68%);
        pointer-events: none;
      }
      .hm-stage-inner {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        gap: 22px;
      }
      .hm-hero-grid-2 {
        display: grid;
        grid-template-columns: minmax(0, 1.45fr) minmax(290px, 0.85fr);
        gap: 24px;
        align-items: center;
      }
      .hm-headline-col {
        display: flex;
        flex-direction: column;
        gap: 12px;
        min-width: 0;
      }
      .hm-kicker {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        align-self: flex-start;
        padding: 4px 11px;
        border-radius: 999px;
        background: rgba(13, 11, 20, 0.72);
        border: 1px solid rgba(234, 185, 92, 0.34);
        backdrop-filter: blur(8px);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--gold-bright);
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
        font-size: clamp(26px, 3.3vw, 42px);
        font-weight: 800;
        line-height: 1.16;
        letter-spacing: 0.02em;
        text-wrap: balance;
        background: linear-gradient(180deg, #fffdf5 0%, #fce39d 54%, #d99f3c 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter: drop-shadow(0 6px 24px rgba(0, 0, 0, 0.75));
      }
      .hm-value-prop {
        margin: 0;
        font-size: 13.8px;
        color: #d6cee4;
        line-height: 1.55;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.7);
      }
      .hm-value-prop .vp-sep {
        color: rgba(234, 185, 92, 0.55);
      }
      .hm-hero-ctas {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
      .hm-cta-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 15px;
        border-radius: 999px;
        font-size: 12.5px;
        font-weight: 700;
        text-decoration: none;
        transition: all 0.18s var(--ease-out);
      }
      .hm-cta-pill.is-emerald {
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.24), rgba(5, 150, 105, 0.14));
        border: 1px solid rgba(52, 211, 153, 0.55);
        color: #a7f3d0;
      }
      .hm-cta-pill.is-emerald:hover {
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.38), rgba(5, 150, 105, 0.24));
        color: #ecfdf5;
        transform: translateY(-2px);
        box-shadow: 0 8px 22px rgba(16, 185, 129, 0.25);
      }
      .hm-cta-pill.is-gold {
        background: linear-gradient(135deg, rgba(250, 204, 21, 0.22), rgba(217, 119, 6, 0.14));
        border: 1px solid rgba(250, 204, 21, 0.52);
        color: #fef08a;
      }
      .hm-cta-pill.is-gold:hover {
        background: linear-gradient(135deg, rgba(250, 204, 21, 0.36), rgba(217, 119, 6, 0.24));
        color: #fffbeb;
        transform: translateY(-2px);
        box-shadow: 0 8px 22px rgba(250, 204, 21, 0.25);
      }
      .hm-cta-pill.is-crimson {
        background: linear-gradient(135deg, rgba(230, 57, 86, 0.24), rgba(234, 185, 92, 0.14));
        border: 1px solid rgba(252, 227, 157, 0.44);
        color: #fce39d;
      }
      .hm-cta-pill.is-crimson:hover {
        background: linear-gradient(135deg, rgba(230, 57, 86, 0.38), rgba(234, 185, 92, 0.26));
        color: #fffbeb;
        transform: translateY(-2px);
        box-shadow: 0 8px 22px rgba(230, 57, 86, 0.25);
      }

      /* Right Hero Prestige Spotlight Card */
      .hm-hero-prestige {
        position: relative;
        border-radius: 16px;
        overflow: hidden;
        background: rgba(11, 9, 18, 0.82);
        border: 1px solid rgba(234, 185, 92, 0.36);
        box-shadow: 0 20px 44px rgba(2, 1, 6, 0.72);
        backdrop-filter: blur(14px);
        display: flex;
        flex-direction: column;
        text-decoration: none;
        color: var(--text);
        transition: transform 0.22s var(--ease-out), border-color 0.22s ease, box-shadow 0.22s ease;
      }
      .hm-hero-prestige:hover {
        transform: translateY(-3px);
        border-color: var(--gold-bright);
        box-shadow: 0 24px 52px rgba(2, 1, 6, 0.85), 0 0 28px rgba(234, 185, 92, 0.22);
      }
      .hm-prestige-art {
        position: relative;
        height: 118px;
        overflow: hidden;
      }
      .hm-prestige-art img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 22%;
        transition: transform 0.45s var(--ease-out);
      }
      .hm-hero-prestige:hover .hm-prestige-art img {
        transform: scale(1.06);
      }
      .hm-prestige-art::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(7, 6, 11, 0.1) 0%, rgba(11, 9, 18, 0.96) 100%);
      }
      .hm-prestige-badge {
        position: absolute;
        top: 10px;
        left: 12px;
        z-index: 2;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        background: rgba(7, 6, 11, 0.76);
        border: 1px solid rgba(252, 227, 157, 0.48);
        color: #fce39d;
        backdrop-filter: blur(6px);
      }
      .hm-prestige-body {
        padding: 4px 15px 14px;
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .hm-prestige-row {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
      }
      .hm-prestige-diff {
        font-family: var(--font-display);
        font-size: 26px;
        font-weight: 800;
        color: var(--gold-bright);
        line-height: 1.05;
      }

      /* Slim Single-Row Live Telemetry Ribbon */
      .hm-telemetry-strip {
        position: relative;
        margin: 0 -28px;
        padding: 11px 28px 13px;
        background: rgba(7, 6, 11, 0.78);
        border-top: 1px solid rgba(234, 185, 92, 0.16);
        backdrop-filter: blur(12px);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        flex-wrap: wrap;
      }
      .hm-tel-item {
        display: inline-flex;
        align-items: baseline;
        gap: 7px;
        text-decoration: none;
        color: var(--text);
        font-size: 12.5px;
      }
      .hm-tel-item:hover .hm-tel-val {
        color: var(--gold-bright);
      }
      .hm-tel-lbl {
        color: var(--text-muted);
        font-size: 11.5px;
      }
      .hm-tel-val {
        font-family: var(--font-display);
        font-weight: 800;
        font-size: 14.5px;
        font-variant-numeric: tabular-nums;
        color: var(--text);
        transition: color 0.15s ease;
      }
      .hm-tel-prog {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 2px;
        background: rgba(255, 255, 255, 0.05);
      }
      .hm-tel-prog-fill {
        height: 100%;
        background: linear-gradient(90deg, #10b981, #eab95c, #fce39d);
        box-shadow: 0 0 10px rgba(234, 185, 92, 0.5);
      }

      /* ===== HOME: Above-the-Fold Full-Art Bento Feature Showcase ===== */
      .hm-bento-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 20px;
      }
      .hm-bento-card {
        position: relative;
        min-height: 158px;
        border-radius: 16px;
        overflow: hidden;
        background: #0d0b14;
        border: 1px solid rgba(234, 185, 92, 0.18);
        box-shadow: 0 14px 34px rgba(2, 1, 6, 0.62);
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        padding: 15px 16px;
        text-decoration: none;
        color: var(--text);
        transition: transform 0.22s var(--ease-out), border-color 0.22s ease, box-shadow 0.22s ease;
      }
      .hm-bento-card.is-wide {
        grid-column: span 2;
        min-height: 194px;
        padding: 18px 20px;
      }
      .hm-bento-card:hover {
        transform: translateY(-4px);
        border-color: rgba(252, 227, 157, 0.62);
        box-shadow: 0 22px 48px rgba(2, 1, 6, 0.82), 0 0 26px rgba(234, 185, 92, 0.18);
      }
      .hm-bento-bg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 22%;
        transition: transform 0.5s var(--ease-out), filter 0.35s ease;
        filter: saturate(1.12) brightness(0.92) contrast(1.06);
      }
      .hm-bento-card:hover .hm-bento-bg {
        transform: scale(1.07);
        filter: saturate(1.22) brightness(1.04) contrast(1.08);
      }
      .hm-bento-scrim {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(180deg, rgba(7, 6, 11, 0.04) 0%, rgba(7, 6, 11, 0.30) 46%, rgba(7, 6, 11, 0.90) 100%);
        pointer-events: none;
      }
      .hm-bento-top {
        position: absolute;
        top: 12px;
        left: 14px;
        right: 14px;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .hm-bento-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        background: rgba(7, 6, 11, 0.74);
        border: 1px solid rgba(234, 185, 92, 0.42);
        color: #fce39d;
        backdrop-filter: blur(8px);
      }
      .hm-bento-pill.is-emerald {
        border-color: rgba(52, 211, 153, 0.55);
        color: #a7f3d0;
      }
      .hm-bento-loot-row {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .hm-bento-loot-row img {
        width: 24px;
        height: 24px;
        border-radius: 6px;
        padding: 2px;
        background: rgba(7, 6, 11, 0.76);
        border: 1px solid rgba(252, 227, 157, 0.36);
        object-fit: contain;
      }
      .hm-bento-content {
        position: relative;
        z-index: 2;
      }
      .hm-bento-title {
        font-family: var(--font-display);
        font-size: 16px;
        font-weight: 800;
        color: #fffdf5;
        line-height: 1.25;
        text-shadow: 0 2px 12px rgba(0, 0, 0, 0.85);
      }
      .hm-bento-card.is-wide .hm-bento-title {
        font-size: 20px;
      }
      .hm-bento-desc {
        margin-top: 4px;
        font-size: 12px;
        color: #cfc7de;
        line-height: 1.45;
        text-shadow: 0 1px 8px rgba(0, 0, 0, 0.85);
      }

      @media (max-width: 1024px) {
        .hm-hero-grid-2 { grid-template-columns: minmax(0, 1fr); }
        .hm-hero-prestige { display: none; }
        .hm-bento-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .hm-bento-card.is-wide { grid-column: span 2; }
      }
      @media (max-width: 640px) {
        .hm-hero-stage { padding: 20px 16px 0; }
        .hm-telemetry-strip { margin: 0 -16px; padding: 10px 16px 12px; gap: 10px; }
        .hm-bento-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
        .hm-bento-card.is-wide { grid-column: span 2; min-height: 162px; padding: 14px 15px; }
        .hm-bento-card { min-height: 138px; padding: 12px; }
        .hm-bento-title { font-size: 14px; }
        .hm-bento-card.is-wide .hm-bento-title { font-size: 16.5px; }
      }

      /* Quick Dual Action Bar */
      .hm-action-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        padding: 7px 8px;
        border-radius: 13px;
        background: rgba(7, 6, 11, 0.78);
        border: 1px solid rgba(234, 185, 92, 0.34);
        backdrop-filter: blur(14px);
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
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
        font-size: 11.5px;
        color: var(--text-dim);
        margin-top: 2px;
      }

      /* 100k Replay-Verified Database Auto-Growth Progress Bar */
      .hm-100k-card {
        padding: 12px 15px;
        border-radius: var(--radius-md);
        background: linear-gradient(135deg, rgba(36, 24, 52, 0.9), rgba(14, 9, 24, 0.95));
        border: 1px solid rgba(229, 193, 107, 0.34);
        box-shadow: inset 0 1px 0 rgba(247, 220, 148, 0.14), 0 6px 20px rgba(4, 2, 10, 0.35);
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .hm-100k-card.is-meta {
        margin-bottom: 16px;
      }
      .hm-100k-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .hm-100k-title {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-family: var(--font-display);
        font-size: 13.5px;
        font-weight: 700;
        color: var(--gold-bright);
      }
      .hm-100k-counter {
        font-size: 12.5px;
        color: var(--text-dim);
        font-variant-numeric: tabular-nums;
      }
      .hm-100k-track {
        position: relative;
        height: 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(229, 193, 107, 0.18);
        overflow: hidden;
      }
      .hm-100k-fill {
        position: relative;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #b8861e 0%, #e5c16b 55%, #fff0b8 100%);
        box-shadow: 0 0 14px rgba(247, 220, 148, 0.65), 0 0 4px rgba(255, 240, 184, 0.9);
        transition: width 0.5s ease;
      }
      .hm-100k-pills {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
      }
      .hm-100k-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        background: rgba(255, 255, 255, 0.045);
        border: 1px solid rgba(229, 193, 107, 0.2);
        color: var(--text-dim);
        transition: border-color 0.14s ease, background 0.14s ease, color 0.14s ease;
      }
      a.hm-100k-pill:hover {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.14);
        color: var(--text);
      }
      .hm-100k-pill.is-gold {
        border-color: rgba(229, 193, 107, 0.42);
        background: rgba(229, 193, 107, 0.1);
        color: var(--gold-bright);
      }
      .hm-100k-pill.is-emerald {
        border-color: rgba(52, 211, 153, 0.38);
        background: rgba(16, 185, 129, 0.1);
        color: var(--emerald);
      }
      .hm-100k-pill.is-crimson {
        border-color: rgba(255, 92, 112, 0.4);
        background: rgba(255, 92, 112, 0.1);
        color: #ff94a2;
      }
      .mt-wr-pill {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .mt-wr-pill.hm-wr-high {
        background: rgba(16, 185, 129, 0.16);
        border: 1px solid rgba(52, 211, 153, 0.46);
        color: var(--emerald);
      }
      .mt-wr-pill.hm-wr-mid {
        background: rgba(229, 193, 107, 0.16);
        border: 1px solid rgba(247, 220, 148, 0.48);
        color: var(--gold-bright);
      }
      .mt-wr-pill.hm-wr-low {
        background: rgba(255, 92, 112, 0.15);
        border: 1px solid rgba(255, 92, 112, 0.48);
        color: #ff8a9a;
      }

      /* Home Community & LFG Quick Banner */
      .hm-comm-banner {
        margin-top: 18px;
        padding: 14px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
        background: linear-gradient(135deg, rgba(24, 34, 42, 0.92) 0%, rgba(34, 21, 54, 0.94) 55%, rgba(22, 14, 36, 0.96) 100%);
        border: 1px solid rgba(229, 193, 107, 0.36);
        box-shadow: var(--shadow-card), inset 0 1px 0 rgba(52, 211, 153, 0.14);
      }
      .hm-comm-left {
        display: flex;
        align-items: center;
        gap: 14px;
        flex: 1 1 320px;
        min-width: 0;
      }
      .hm-comm-qr-pair {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .hm-comm-qr-btn {
        position: relative;
        flex-shrink: 0;
        padding: 4px;
        border-radius: 11px;
        background: #ffffff;
        border: 2px solid rgba(52, 211, 153, 0.72);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
        display: flex;
        flex-direction: column;
        align-items: center;
        transition: transform 0.18s var(--ease-out), box-shadow 0.18s ease;
      }
      .hm-comm-qr-btn.is-highdiff {
        border-color: rgba(251, 191, 36, 0.9);
        box-shadow: 0 6px 18px rgba(245, 158, 11, 0.28);
      }
      .hm-comm-qr-btn:hover {
        transform: translateY(-2px) scale(1.03);
        box-shadow: 0 10px 24px rgba(52, 211, 153, 0.28);
      }
      .hm-comm-qr-btn img {
        width: 54px;
        height: 54px;
        border-radius: 6px;
        object-fit: contain;
      }
      .hm-comm-qr-cap {
        margin-top: 2px;
        font-size: 9.5px;
        font-weight: 800;
        color: #160d20;
        line-height: 1.1;
        white-space: nowrap;
      }
      .hm-comm-qr-btn.is-highdiff .hm-comm-qr-cap {
        color: #9a3412;
      }
      .hm-comm-text {
        min-width: 0;
        flex: 1;
      }
      .hm-comm-title {
        font-family: var(--font-display);
        font-size: 16px;
        font-weight: 700;
        color: var(--gold-bright);
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        line-height: 1.3;
      }
      .hm-comm-sub {
        margin: 4px 0 0;
        font-size: 12.5px;
        color: var(--text-dim);
        line-height: 1.45;
      }
      .hm-comm-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        flex-shrink: 0;
      }
      .hm-comm-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 36px;
        padding: 0 12px;
        border-radius: var(--radius-sm);
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.05);
        color: var(--text);
        font-size: 12.5px;
        font-weight: 600;
        white-space: nowrap;
        transition: all 0.16s ease;
      }
      .hm-comm-pill:hover {
        border-color: var(--border-strong);
        color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.12);
      }
      .hm-comm-pill.is-emerald {
        border-color: rgba(52, 211, 153, 0.42);
        background: rgba(16, 185, 129, 0.12);
        color: #a7f3d0;
      }
      .hm-comm-pill.is-emerald:hover {
        border-color: var(--emerald);
        color: #ffffff;
        background: rgba(16, 185, 129, 0.24);
      }

      /* Home 31 Hero Portrait Showcase Grid */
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
        font-size: 15px;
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

      /* Home Quick Difficulty Jump Pills */
      .hm-diff-jumps {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 12px;
      }
      .hm-diff-jump-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 5px 10px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 700;
        border: 1px solid rgba(229, 193, 107, 0.28);
        background: rgba(255, 255, 255, 0.04);
        color: var(--text);
        transition: all 0.15s ease;
      }
      .hm-diff-jump-pill:hover {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.14);
        transform: translateY(-1px);
      }
      .hm-diff-jump-pill.is-gold {
        border-color: rgba(229, 193, 107, 0.56);
        background: rgba(229, 193, 107, 0.14);
        color: var(--gold-bright);
      }
      .hm-diff-jump-pill.is-crimson {
        border-color: rgba(255, 92, 112, 0.5);
        background: rgba(255, 92, 112, 0.12);
        color: #ff94a2;
      }
      .hm-diff-jump-pill.is-amber {
        border-color: rgba(251, 191, 36, 0.44);
        background: rgba(251, 191, 36, 0.09);
        color: #fcd34d;
      }

      /* Mobile-First Quick-Action Dock (hidden on desktop, prioritized on phones) */
      .hm-mobile-dock {
        display: none;
      }
      @media (max-width: 768px) {
        .hm-mobile-dock {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 6px;
          margin-bottom: 14px;
        }
        .hm-mob-tile {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          padding: 9px 4px;
          border-radius: 11px;
          background: linear-gradient(165deg, rgba(31, 21, 50, 0.94), rgba(16, 10, 28, 0.96));
          border: 1px solid rgba(229, 193, 107, 0.3);
          color: var(--text);
          text-align: center;
          font-size: 11px;
          font-weight: 700;
          line-height: 1.2;
          text-decoration: none;
        }
        .hm-mob-tile img {
          width: 26px;
          height: 26px;
          object-fit: contain;
          border-radius: 6px;
        }
        .hm-mob-tile.is-gold {
          border-color: rgba(250, 204, 21, 0.55);
          background: linear-gradient(165deg, rgba(64, 42, 16, 0.65), rgba(22, 14, 38, 0.96));
          color: var(--gold-bright);
        }
      }

      /* Home Tools + Speedrun Spotlight */
      .hm-tool-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
        margin-bottom: 12px;
      }
      .hm-tool-link {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 9px 10px;
        border-radius: var(--radius-sm);
        background: linear-gradient(165deg, rgba(30, 20, 48, 0.88), rgba(16, 10, 28, 0.94));
        border: 1px solid var(--border);
        color: var(--text);
        transition: all 0.16s ease;
        text-decoration: none;
      }
      .hm-tool-link:hover {
        border-color: var(--gold);
        background: rgba(229, 193, 107, 0.13);
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(4, 2, 10, 0.55);
      }
      .hm-tool-thumb {
        width: 38px;
        height: 38px;
        border-radius: 9px;
        flex-shrink: 0;
        display: grid;
        place-items: center;
        background: radial-gradient(circle at 50% 35%, rgba(250, 204, 21, 0.2), rgba(12, 8, 22, 0.92));
        border: 1px solid rgba(229, 193, 107, 0.34);
        overflow: hidden;
        padding: 4px;
      }
      .hm-tool-thumb img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.55));
      }
      .hm-tool-body {
        min-width: 0;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .hm-tool-name {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--gold-bright);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hm-tool-desc {
        font-size: 10.8px;
        color: var(--text-muted);
        line-height: 1.3;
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
        font-size: 21px;
        font-weight: 800;
        color: var(--gold-bright);
        font-variant-numeric: tabular-nums;
      }

      /* ===== META VIEW (#/meta) — DIFFICULTY CLASSIFICATION ARCHITECTURE ===== */
      .mt-compare-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 16px;
      }
      .mt-compare-card {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 14px 15px;
        border-radius: var(--radius-md);
        background: linear-gradient(165deg, rgba(31, 21, 50, 0.92), rgba(16, 10, 28, 0.96));
        border: 1px solid var(--border);
        text-align: left;
        cursor: pointer;
        transition: all 0.18s ease;
        color: var(--text);
      }
      .mt-compare-card:hover {
        border-color: var(--gold);
        transform: translateY(-2px);
        box-shadow: 0 10px 26px rgba(4, 2, 10, 0.6);
      }
      .mt-compare-card.is-active {
        border-color: var(--gold-bright);
        background: linear-gradient(165deg, rgba(56, 38, 22, 0.72), rgba(22, 14, 38, 0.96));
        box-shadow: 0 0 0 2px rgba(247, 220, 148, 0.38), var(--shadow-elev);
      }
      .mt-compare-card.is-extreme.is-active {
        border-color: #ff6b7d;
        background: linear-gradient(165deg, rgba(72, 18, 34, 0.78), rgba(22, 12, 34, 0.96));
        box-shadow: 0 0 0 2px rgba(255, 107, 125, 0.35), var(--shadow-elev);
      }
      .mt-compare-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .mt-compare-title {
        font-family: var(--font-display);
        font-size: 17px;
        font-weight: 800;
        color: var(--gold-bright);
      }
      .mt-compare-card.is-extreme .mt-compare-title {
        color: #ff8a9a;
      }
      .mt-compare-count {
        font-size: 11.5px;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(229, 193, 107, 0.28);
        color: var(--text);
        font-variant-numeric: tabular-nums;
      }
      .mt-compare-wl-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        font-size: 11.5px;
        color: var(--text-dim);
        font-variant-numeric: tabular-nums;
      }
      .mt-compare-stats {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 12px;
        color: var(--text-dim);
        font-variant-numeric: tabular-nums;
      }
      .mt-compare-stats strong {
        color: var(--text);
      }
      .mt-compare-heroes {
        display: flex;
        align-items: center;
        gap: 7px;
        padding-top: 8px;
        border-top: 1px solid var(--border-subtle);
      }
      .mt-compare-hero-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 6px 2px 2px;
        border-radius: 999px;
        background: rgba(11, 7, 18, 0.65);
        border: 1px solid rgba(229, 193, 107, 0.24);
        font-size: 10.5px;
        color: var(--text-dim);
        font-variant-numeric: tabular-nums;
      }
      .mt-compare-hero-chip img {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        object-fit: cover;
      }

      /* 2-Row Difficulty Classification Selector Bar */
      .mt-selector-panel {
        padding: 14px 16px;
        border-radius: var(--radius-md);
        background: linear-gradient(180deg, rgba(24, 16, 39, 0.94), rgba(15, 9, 26, 0.96));
        border: 1px solid rgba(229, 193, 107, 0.3);
        margin-bottom: 18px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .mt-sel-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 7px;
      }
      .mt-sel-label {
        font-size: 11.5px;
        font-weight: 700;
        color: var(--gold);
        min-width: 78px;
        flex-shrink: 0;
      }
      .mt-bucket-btn {
        height: 32px;
        padding: 0 12px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.035);
        color: var(--text-dim);
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.15s ease;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .mt-bucket-btn:hover {
        border-color: var(--gold);
        color: var(--text);
        background: rgba(229, 193, 107, 0.1);
      }
      .mt-bucket-btn.is-active {
        color: #160e22;
        background: linear-gradient(135deg, var(--gold-bright), var(--gold));
        border-color: var(--gold-bright);
        box-shadow: 0 4px 14px rgba(229, 193, 107, 0.25);
      }
      .mt-bucket-btn.is-mixed {
        border-color: rgba(251, 191, 36, 0.36);
        color: #fcd34d;
      }
      .mt-bucket-btn.is-mixed.is-active {
        color: #1c1204;
        background: linear-gradient(135deg, #fde68a, #f59e0b);
        border-color: #fde68a;
      }
      .mt-exact-btn {
        height: 26px;
        padding: 0 9px;
        border-radius: 6px;
        border: 1px solid rgba(229, 193, 107, 0.2);
        background: rgba(11, 7, 18, 0.56);
        color: var(--text-dim);
        font-size: 11.5px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        cursor: pointer;
        transition: all 0.14s ease;
      }
      .mt-exact-btn:hover {
        border-color: var(--gold);
        color: var(--text);
        background: rgba(229, 193, 107, 0.1);
      }
      .mt-exact-btn.is-active {
        color: #160e22;
        background: linear-gradient(135deg, #6ee7b7, #10b981);
        border-color: #6ee7b7;
        font-weight: 800;
      }

      /* Scope Banner (Emerald/Gold for Replay-Verified, Amber for Mixed Global) */
      .mt-scope-banner {
        padding: 18px 20px;
        border-radius: var(--radius-md);
        margin-bottom: 20px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .mt-scope-banner.is-verified {
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.13), rgba(229, 193, 107, 0.11) 52%, rgba(20, 13, 33, 0.94));
        border: 1px solid rgba(52, 211, 153, 0.45);
        box-shadow: 0 8px 28px rgba(4, 18, 16, 0.35);
      }
      .mt-scope-banner.is-mixed {
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.16), rgba(180, 83, 9, 0.1) 55%, rgba(22, 14, 34, 0.96));
        border: 1px solid rgba(251, 191, 36, 0.5);
        box-shadow: 0 8px 28px rgba(28, 16, 4, 0.35);
      }
      .mt-scope-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 14px;
        flex-wrap: wrap;
      }
      .mt-scope-title {
        font-family: var(--font-display);
        font-size: 19px;
        font-weight: 800;
        color: var(--gold-bright);
        line-height: 1.3;
      }
      .mt-scope-banner.is-mixed .mt-scope-title {
        color: #fde68a;
      }
      .mt-scope-note {
        margin: 5px 0 0;
        font-size: 12.5px;
        line-height: 1.58;
        color: var(--text-dim);
      }
      .mt-scope-kpis {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 10px;
      }
      .mt-scope-kpi {
        padding: 10px 12px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.62);
        border: 1px solid rgba(229, 193, 107, 0.22);
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .mt-scope-kpi-l {
        font-size: 11px;
        color: var(--text-muted);
      }
      .mt-scope-kpi-v {
        font-family: var(--font-display);
        font-size: 17px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        color: var(--text);
      }
      .mt-scope-kpi-sub {
        font-size: 10.5px;
        color: var(--text-muted);
      }

      /* Top Core Items Strip for Selected Difficulty */
      .mt-core-items-grid {
        display: grid;
        grid-template-columns: repeat(8, minmax(0, 1fr));
        gap: 9px;
      }
      .mt-core-item-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 9px 6px;
        border-radius: var(--radius-sm);
        background: linear-gradient(180deg, rgba(28, 19, 44, 0.9), rgba(16, 10, 28, 0.95));
        border: 1px solid var(--border);
        text-align: center;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .mt-core-item-card:hover {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.12);
        transform: translateY(-2px);
      }
      .mt-core-item-card img {
        width: 44px;
        height: 33px;
        border-radius: 5px;
        object-fit: cover;
        border: 1px solid rgba(255, 255, 255, 0.16);
      }
      .mt-core-item-name {
        font-size: 11px;
        font-weight: 700;
        color: var(--text);
        max-width: 100%;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .mt-core-item-rate {
        font-size: 11.5px;
        font-weight: 800;
        color: var(--gold-bright);
        font-variant-numeric: tabular-nums;
      }
      .mt-core-item-sub {
        font-size: 10px;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }

      /* Era Split Cards (Pre-12/10 vs Post-12/10) */
      .mt-era-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
        margin-bottom: 18px;
      }
      .mt-era-card {
        padding: 16px 18px;
        border-radius: var(--radius-md);
        background: linear-gradient(160deg, rgba(30, 21, 48, 0.92), rgba(16, 10, 28, 0.96));
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .mt-era-card.is-pre {
        border-left: 4px solid #f7dc94;
      }
      .mt-era-card.is-post {
        border-left: 4px solid #ff5c70;
      }
      .mt-era-nums {
        display: flex;
        align-items: baseline;
        gap: 16px;
        flex-wrap: wrap;
        font-variant-numeric: tabular-nums;
      }
      .mt-era-big {
        font-family: var(--font-display);
        font-size: 24px;
        font-weight: 800;
      }

      /* Trend Chart Card */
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
        grid-template-columns: 44px 182px 132px 118px 86px minmax(210px, 1fr) 128px;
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
        line-height: 1.05;
      }
      .mt-item-wr.hm-wr-high { color: var(--emerald); }
      .mt-item-wr.hm-wr-mid  { color: var(--gold-bright); }
      .mt-item-wr.hm-wr-low  { color: var(--crimson-bright); }
      .mt-item-pr {
        font-size: 9.5px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--text-muted);
        margin-top: 1px;
        line-height: 1.05;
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
        .mt-compare-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .mt-scope-kpis {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .mt-core-items-grid {
          grid-template-columns: repeat(4, minmax(0, 1fr));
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
        .mt-era-grid {
          grid-template-columns: minmax(0, 1fr);
        }
        .mt-scope-kpis {
          grid-template-columns: repeat(2, minmax(0, 1fr));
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
        .hm-comm-banner { padding: 14px; gap: 12px; }
        .hm-comm-actions { width: 100%; }
        .hm-comm-actions > * { flex: 1 1 auto; justify-content: center; }
        .hm-comm-actions .btn-gold { flex: 1 1 100%; }
        .mt-compare-grid {
          grid-template-columns: minmax(0, 1fr);
        }
        .mt-core-items-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .mt-sr-card { flex-direction: column; align-items: flex-start; }
        .mt-sr-right { width: 100%; justify-content: space-between; }
      }

      /* ===== Public Replay ID Browser (Match ID Showcase) ===== */
      .mt-replays-panel {
        padding: 16px 18px;
        margin-bottom: 20px;
        border-radius: var(--radius-md);
        background:
          radial-gradient(ellipse 70% 100% at 8% 0%, rgba(229, 193, 107, 0.11) 0%, transparent 60%),
          linear-gradient(180deg, rgba(24, 17, 40, 0.94), rgba(14, 9, 25, 0.96));
        border: 1px solid rgba(229, 193, 107, 0.3);
      }
      .mt-replays-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        margin-bottom: 12px;
      }
      .mt-replays-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
      }
      @media (max-width: 1120px) {
        .mt-replays-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 640px) {
        .mt-replays-grid { grid-template-columns: minmax(0, 1fr); }
      }
      .mt-replay-card {
        padding: 11px 12px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 20, 0.78);
        border: 1px solid rgba(229, 193, 107, 0.2);
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-width: 0;
        transition: border-color var(--t-fast);
      }
      .mt-replay-card:hover { border-color: rgba(229, 193, 107, 0.52); }
      .mt-replay-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
      }
      .mt-replay-id {
        font-family: var(--font-mono, ui-monospace, SFMono-Regular, monospace);
        font-size: 13.5px;
        font-weight: 800;
        color: var(--gold-bright);
        letter-spacing: 0.02em;
      }
      .mt-replay-mid {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .mt-replay-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      /* Beginner One-Click Build Cheat-Sheet Quick Bar on Home */
      .hm-guide-strip {
        padding: 14px 18px;
        border-radius: var(--radius-md);
        background: linear-gradient(135deg, rgba(40, 22, 54, 0.94), rgba(16, 10, 28, 0.96));
        border: 1px solid rgba(229, 193, 107, 0.44);
        box-shadow: 0 8px 26px rgba(4, 2, 12, 0.42), inset 0 1px 0 rgba(247, 220, 148, 0.14);
        display: flex;
        flex-direction: column;
        gap: 11px;
      }
      .hm-guide-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .hm-guide-heroes {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .hm-guide-chip {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 5px 11px 5px 6px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(229, 193, 107, 0.25);
        color: var(--text);
        font-size: 12.5px;
        font-weight: 700;
        text-decoration: none;
        transition: all 0.14s ease;
      }
      .hm-guide-chip:hover {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.14);
        color: var(--gold-bright);
        transform: translateY(-1px);
      }
      .hm-guide-chip img {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.5);
      }
      .mt-deep-card {
        margin-top: 22px;
        padding: 18px 20px;
      }
      .mt-deep-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 14px;
      }
      .mt-deep-tabs {
        display: inline-flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .mt-deep-tab {
        padding: 5px 11px;
        border-radius: 999px;
        border: 1px solid rgba(229, 193, 107, 0.25);
        background: rgba(255, 255, 255, 0.03);
        color: var(--text-dim);
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.14s ease;
      }
      .mt-deep-tab.is-active {
        background: rgba(229, 193, 107, 0.18);
        border-color: var(--gold-bright);
        color: var(--gold-bright);
      }
      .mt-deep-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }
      .mt-deep-col {
        background: rgba(11, 7, 20, 0.65);
        border: 1px solid rgba(229, 193, 107, 0.16);
        border-radius: 12px;
        padding: 14px;
      }
      .mt-deep-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 7px 0;
        border-bottom: 1px dashed rgba(255, 255, 255, 0.06);
        font-size: 12.5px;
      }
      .mt-deep-row:last-child { border-bottom: none; }
      .mt-deep-bar-wrap {
        width: 100%;
        height: 4px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.07);
        overflow: hidden;
        margin-top: 4px;
      }
      .mt-deep-bar {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #f43f5e, #fb923c);
      }
      .mt-deep-bar.is-ev {
        background: linear-gradient(90deg, #10b981, #38bdf8);
      }
      @media (max-width: 860px) {
        .mt-deep-grid { grid-template-columns: 1fr; }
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
    mode: 'bucket',     // 'bucket' | 'exact'
    bucket: '6-9',      // '6-9' | '10+' | '4-5' | '1-3' | 'verified_all' | 'global_mixed'
    exactDiff: null,    // e.g. '8'
    role: 'all',        // all | carry | aoe | tank | support
    unlock: 'all',      // all | free | cog
    sort: 'tier',       // tier | wr | pr | dur | picks | deaths
    tierFilter: 'all',  // all | S+ | S | A | B | C
    query: '',
    compSort: 'wr',     // wr | matches | dur
    replayResult: 'all', // all | win | loss
    replaysCache: {},    // key -> { loading, total, matches, error }
    insightTier: 'd10',  // all | d10 | d20
    _lastRouteParams: '',
  };

  const ARENA_CN_MAP = {
    cogliacci_arena: '木偶王竞技场',
    aghanim_arena: '阿哈利姆密室',
    holdout_bridges: '守桥阵地',
    lilypads: '睡莲池',
    spider_river: '蜘蛛河',
    ball_park: '狂欢球场',
    lich_arena: '巫妖机甲 · 小Boss',
    sven_arena: '斯温机甲 · 小Boss',
    tidehunter_arena: '潮汐机甲 · 小Boss',
    morphling_arena: '水人机甲 · 小Boss',
    pugna_arena: '帕格纳机甲 · 小Boss',
    axe_arena: '斧王机甲 · 小Boss',
    lifestealer_arena: '噬魂鬼机甲 · 小Boss',
    well_station: '古井驿站',
    outworld_grove: '异界丛林',
    mire: '泥沼湿地',
    seal_river: '海豹河道',
    swamp: '毒雾沼泽',
    bog: '深陷泥潭',
    tentacle_valley: '触手峡谷',
    hollow: '幽暗空谷',
    love_tunnel: '爱之隧道',
    cosmic_arena: '星界竞技场',
    badlands: '荒芜恶土',
    oasis: '沙漠绿洲',
    long2: '长廊战道',
    rolling_globe_arena: '滚球奇境',
    player_battle_arena: '内战竞技场',
  };

  const EVENT_AFFIX_META = {
    event_npc_tiny_shrink: { cn: '肥仔 · 缩小强化', eff: '+移动速度 / -最大生命值' },
    event_npc_tiny_grow: { cn: '肥仔 · 长大强化', eff: '+最大生命值 / -移动速度' },
    event_npc_tonko_cooldown_reduction: { cn: '憨包 · 冷却缩减', eff: '+冷却时间减少 / -作用范围' },
    event_npc_tonko_aoe_bonus: { cn: '憨包 · 作用范围', eff: '+作用范围 / -冷却缩减' },
    event_npc_glass_cannon: { cn: '巴希 · 玻璃大炮', eff: '+伤害输出 / +承受伤害' },
    event_npc_life_broker_shop_discount: { cn: '阿斯摩蒂尔 · 诅咒特价', eff: '-商店花费 / -最大魔法值' },
    event_npc_zappy_spell_amp: { cn: '闪闪 · 技能增强', eff: '+技能增强' },
    event_npc_zappy_magic_resistance: { cn: '闪闪 · 魔法抗性', eff: '+魔法抗性' },
    event_npc_splashy_plunge: { cn: '斯小拉 · 深潜 (大额属性互换)', eff: '+主属性 / -副属性' },
    event_npc_splashy_splash: { cn: '斯小拉 · 浅溅 (轻度属性互换)', eff: '+主属性 / -副属性' },
  };

  function renderDeepReplayInsights() {
    const giRoot = DC.heroGuides && DC.heroGuides.global_insights ? DC.heroGuides.global_insights : null;
    if (!giRoot) return '';
    const tierKey = giRoot[metaState.insightTier] ? metaState.insightTier : 'all';
    const gi = giRoot[tierKey] || giRoot.all;
    if (!gi) return '';
    const rooms = Array.isArray(gi.room_list) ? gi.room_list : [];
    const bosses = Array.isArray(gi.boss_list) ? gi.boss_list : [];
    const events = Array.isArray(gi.events) ? gi.events : [];
    if (!rooms.length && !events.length) return '';

    const maxRoomN = rooms.length ? Math.max(...rooms.map((x) => Number(x.n || 0)), 1) : 1;
    const fmtArena = (a) => ARENA_CN_MAP[a] || String(a || '').replace(/_/g, ' ');
    const wrColor = (w) => (w >= 75 ? '#34d399' : w >= 55 ? '#fbbf24' : '#fb7185');

    return `
      <section class="velvet-card mt-deep-card" id="mt-deep-insights">
        <div class="mt-deep-head">
          <div>
            <h2 class="display-title" style="font-size:18px;color:var(--gold-bright)">🔬 深度录像情报 · 翻车鬼门关 & 随机事件 NPC 胜率榜</h2>
            <p class="text-dim" style="margin:4px 0 0;font-size:12px">
              直接从 <strong class="text-gold-bright">${DC.fmtNum(gi.matches || 0)}</strong> 场官方 .dem 完整录像提取（含 <strong style="color:#fb7185">${DC.fmtNum(gi.losses || 0)}</strong> 场真实团灭局）· 官方中文词条 1:1 校验
            </p>
          </div>
          <div class="mt-deep-tabs" id="mt-deep-tabs">
            <button type="button" class="mt-deep-tab${tierKey === 'all' ? ' is-active' : ''}" data-itier="all">全部实证 (${DC.fmtNum((giRoot.all && giRoot.all.matches) || 0)})</button>
            <button type="button" class="mt-deep-tab${tierKey === 'd10' ? ' is-active' : ''}" data-itier="d10">🔥 难10+ 高难 (${DC.fmtNum((giRoot.d10 && giRoot.d10.matches) || 0)})</button>
            <button type="button" class="mt-deep-tab${tierKey === 'd20' ? ' is-active' : ''}" data-itier="d20">👑 难20+ 冲层 (${DC.fmtNum((giRoot.d20 && giRoot.d20.matches) || 0)})</button>
          </div>
        </div>

        <div class="mt-deep-grid">
          <div class="mt-deep-col">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">
              <div style="font-size:14px;font-weight:800;color:#fda4af">💀 高难翻车鬼门关排行</div>
              <span class="text-muted" style="font-size:11px">终极Boss翻车 ${DC.fmtNum(gi.boss_wipes || 0)} 场 · 路上翻车 ${DC.fmtNum(gi.room_wipes || 0)} 场</span>
            </div>
            ${bosses.length ? `
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">
                ${bosses.slice(0, 3).map((b) => `
                  <span class="tag-pill" style="font-size:11px;border-color:rgba(244,63,94,0.35);background:rgba(244,63,94,0.10);color:#fecdd3">
                    R${b.r} ${DC.esc(fmtArena(b.a))} · <strong>${b.pct}%</strong> (${b.n}场)
                  </span>
                `).join('')}
              </div>
            ` : ''}
            <div style="font-size:11.5px;font-weight:700;color:var(--text-dim);margin-bottom:4px">非终极 Boss 最致命关卡（按团灭次数）</div>
            ${rooms.length ? rooms.slice(0, 8).map((rm, idx) => {
              const wPct = Math.max(6, Math.round((Number(rm.n || 0) / maxRoomN) * 100));
              return `
                <div class="mt-deep-row">
                  <div style="min-width:0;flex:1">
                    <div style="display:flex;align-items:center;gap:6px">
                      <span class="text-muted tabular" style="font-size:11px;width:18px">#${idx + 1}</span>
                      <span class="tag-pill" style="font-size:10px;padding:0 5px">R${rm.r}</span>
                      <strong style="color:var(--text)">${DC.esc(fmtArena(rm.a))}</strong>
                    </div>
                    <div class="mt-deep-bar-wrap"><div class="mt-deep-bar" style="width:${wPct}%"></div></div>
                  </div>
                  <div style="text-align:right;flex-shrink:0" class="tabular">
                    <div style="color:#fda4af;font-weight:800">${rm.n} 场团灭</div>
                    <div class="text-muted" style="font-size:10.5px">占路上翻车 ${rm.rpct}%</div>
                  </div>
                </div>
              `;
            }).join('') : '<div class="text-muted" style="font-size:12px;padding:12px 0">当前档位败局样本较少</div>'}
          </div>

          <div class="mt-deep-col">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">
              <div style="font-size:14px;font-weight:800;color:#6ee7b7">🎪 随机事件 NPC 奇遇奖励胜率榜</div>
              <span class="text-muted" style="font-size:11px">按真实通关胜率排序</span>
            </div>
            ${events.length ? events.slice(0, 10).map((ev, idx) => {
              const info = EVENT_AFFIX_META[ev.id] || { cn: ev.id.replace(/^event_npc_/, '').replace(/_/g, ' '), eff: '' };
              const wr = Number(ev.w || 0);
              return `
                <div class="mt-deep-row">
                  <div style="min-width:0;flex:1">
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                      <span class="text-muted tabular" style="font-size:11px;width:18px">#${idx + 1}</span>
                      <strong style="color:var(--text)">${DC.esc(info.cn)}</strong>
                      ${info.eff ? `<span class="text-dim" style="font-size:11px">${DC.esc(info.eff)}</span>` : ''}
                    </div>
                    <div class="mt-deep-bar-wrap"><div class="mt-deep-bar is-ev" style="width:${Math.min(100, Math.max(8, Math.round(wr)))}%"></div></div>
                  </div>
                  <div style="text-align:right;flex-shrink:0" class="tabular">
                    <div style="color:${wrColor(wr)};font-weight:800">${wr.toFixed(1)}% 胜率</div>
                    <div class="text-muted" style="font-size:10.5px">${ev.n} 人次选用</div>
                  </div>
                </div>
              `;
            }).join('') : '<div class="text-muted" style="font-size:12px;padding:12px 0">暂无足够奇遇事件样本</div>'}
          </div>
        </div>
      </section>
    `;
  }

  function getReplayScopeKey() {
    if (metaState.mode === 'exact' && metaState.exactDiff) {
      return `diff:${metaState.exactDiff}:${metaState.replayResult}`;
    }
    const bk = metaState.bucket === 'verified_all' ? 'all' : (metaState.bucket || 'all');
    return `bucket:${bk}:${metaState.replayResult}`;
  }

  function ensureMetaReplaysLoaded(container, params) {
    if (metaState.mode === 'bucket' && metaState.bucket === 'global_mixed') return;
    const key = getReplayScopeKey();
    const cached = metaState.replaysCache[key];
    if (cached && (cached.loading || cached.loaded)) return;

    metaState.replaysCache[key] = { loading: true, loaded: false, total: 0, matches: [], error: '' };
    const qs = new URLSearchParams();
    if (metaState.mode === 'exact' && metaState.exactDiff) {
      qs.set('diff', String(metaState.exactDiff));
    } else if (metaState.bucket && metaState.bucket !== 'verified_all') {
      qs.set('bucket', String(metaState.bucket));
    }
    if (metaState.replayResult !== 'all') {
      qs.set('result', metaState.replayResult);
    }
    qs.set('limit', '18');

    DC.apiGet(`/api/replays?${qs.toString()}`, 10000)
      .then((res) => {
        if (!res || res.ok === false) throw new Error((res && res.error) || '加载录像列表失败');
        metaState.replaysCache[key] = {
          loading: false,
          loaded: true,
          total: Number(res.total || 0),
          matches: Array.isArray(res.matches) ? res.matches : [],
          error: '',
        };
      })
      .catch((err) => {
        metaState.replaysCache[key] = {
          loading: false,
          loaded: true,
          total: 0,
          matches: [],
          error: (err && err.message) || '录像列表暂不可用',
        };
      })
      .finally(() => {
        if (DC.state.route === 'meta' && getReplayScopeKey() === key) {
          renderMeta(container, params);
        }
      });
  }

  function renderMetaReplaysSection(scopeLabel) {
    const key = getReplayScopeKey();
    const rec = metaState.replaysCache[key] || { loading: true, loaded: false, total: 0, matches: [], error: '' };
    const matches = rec.matches || [];

    return `
      <section class="mt-replays-panel" aria-label="本难度录像编号一览">
        <div class="mt-replays-head">
          <div>
            <div class="section-kicker" style="margin-bottom:2px">REPLAY-VERIFIED MATCH IDS · 进 DOTA 2 观战直接粘贴编号下载录像</div>
            <h3 class="display-title text-gold-bright" style="font-size:16px">🎬 ${DC.esc(scopeLabel)} · 公开录像 ID 一览 <span class="tag-pill text-gold">${DC.fmtNum(rec.total || matches.length)} 局</span></h3>
          </div>
          <div class="pill-tabs" id="mt-replay-result-tabs">
            <button type="button" class="pill-tab${metaState.replayResult === 'all' ? ' is-active' : ''}" data-replay-res="all">全部 (${DC.fmtNum(rec.total || matches.length)})</button>
            <button type="button" class="pill-tab${metaState.replayResult === 'win' ? ' is-active' : ''}" data-replay-res="win">✓ 仅通关胜局</button>
            <button type="button" class="pill-tab${metaState.replayResult === 'loss' ? ' is-active' : ''}" data-replay-res="loss">🔥 仅冲层败局</button>
          </div>
        </div>

        ${rec.loading && !rec.loaded ? `
          <div class="mt-replays-grid">
            <div class="skeleton-pulse" style="height:104px"></div>
            <div class="skeleton-pulse" style="height:104px"></div>
            <div class="skeleton-pulse" style="height:104px"></div>
          </div>
        ` : rec.error ? `
          <div class="text-dim" style="font-size:12.5px">⚠️ ${DC.esc(rec.error)}</div>
        ` : !matches.length ? `
          <div class="text-dim" style="font-size:12.5px;padding:10px 0">当前筛选下暂无该结果类型的录像编号，可切回「全部」查看。</div>
        ` : `
          <div class="mt-replays-grid">
            ${matches.map((m) => {
              const slugs = (m.slugs || []).filter((s) => DC.heroBySlug[s]);
              return `
                <div class="mt-replay-card">
                  <div class="mt-replay-top">
                    <span class="mt-replay-id tabular" title="完整 Dota 2 比赛/录像编号">${DC.esc(m.match_id)}</span>
                    <div class="flex-wrap" style="gap:5px">
                      <span class="tag-pill text-gold" style="font-size:11px;padding:1px 7px">难 ${m.difficulty}</span>
                      <span class="tag-pill ${m.win ? 'text-emerald' : 'text-crimson'}" style="font-size:11px;padding:1px 7px">${m.win ? '✓ 通关' : '冲层实证'}</span>
                    </div>
                  </div>
                  <div class="mt-replay-mid">
                    <div class="hm-comp-avatars">
                      ${slugs.map((s) => {
                        const h = DC.heroBySlug[s];
                        return `<a href="#/hero/${DC.esc(s)}" ${DC.tipAttrs('hero', s)}><img class="hm-comp-av" style="width:26px;height:26px" src="${DC.esc(h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy"></a>`;
                      }).join('')}
                    </div>
                    <span class="text-dim tabular" style="font-size:11.5px">⏱ ${DC.esc(m.duration_str || DC.fmtTime(m.duration_sec))}${m.start_time ? ` · ${DC.timeAgo(m.start_time)}` : ''}</span>
                  </div>
                  <div class="mt-replay-actions">
                    <button type="button" class="btn-gold btn-xs" data-copy-match="${DC.esc(m.match_id)}">📋 复制录像ID</button>
                    <button type="button" class="${m.has_build ? 'btn-gold' : 'btn-ghost'} btn-xs" style="${m.has_build ? 'background:linear-gradient(135deg,#7c3aed,#4f46e5);border-color:rgba(192,132,252,0.65);color:#fff' : ''}" data-open-build="${DC.esc(m.match_id)}" data-build-diff="${m.difficulty}" data-build-win="${m.win ? '1' : '0'}" data-build-dur="${DC.esc(m.duration_str || DC.fmtTime(m.duration_sec))}">${m.has_build ? '💎 纪念品 & 宝石' : '💎 构筑'}</button>
                    <a href="#/leaderboard?import=${DC.esc(m.match_id)}" class="btn-ghost btn-xs">📊 战报</a>
                    <a href="https://www.opendota.com/matches/${DC.esc(m.match_id)}" target="_blank" rel="noopener" class="btn-ghost btn-xs">OpenDota ↗</a>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </section>
    `;
  }

  const BUCKET_META = {
    '1-3': { key: '1-3', label: '难1–难3', short: '难1–难3', desc: '新手/常规难度' },
    '4-5': { key: '4-5', label: '难4–难5', short: '难4–难5', desc: '进阶/木偶王难度' },
    '6-9': { key: '6-9', label: '难6–难9', short: '难6–难9', desc: '高难主流区间' },
    '10+': { key: '10+', label: '难10+', short: '难10+', desc: '极限冲层区间' },
    verified_all: { key: 'verified_all', label: '全部录像定级', short: '全部录像定级', desc: '难1–难21 录像实证总览' },
    global_mixed: { key: 'global_mixed', label: '全服全难度混合', short: '全服全难度混合', desc: 'OpenDota 859.5万局大盘' },
  };

  const ROLE_BUCKETS = [
    { key: 'all', label: '全部职业' },
    { key: 'carry', label: 'Boss主C' },
    { key: 'aoe', label: '清波炮台' },
    { key: 'tank', label: '前排坦克' },
    { key: 'support', label: '辅助功能' },
  ];

  // --------------------------------------------------------------------------
  // Shared Analytics Helpers
  // --------------------------------------------------------------------------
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
    if (val === null || val === undefined || val === '' || !Number.isFinite(Number(val))) return null;
    return Number(val);
  }

  function wrColorClass(wr) {
    if (wr === null || wr === undefined) return 'text-dim';
    // Post-Dec-10 mixed clear rates sit around ~23%–39% (mean ~32%)
    const g = DC.meta && DC.meta.global_stats ? normPct(DC.meta.global_stats.clear_rate) : 32;
    const pivot = g && g > 48 ? 54 : 32;
    if (wr >= pivot + 2.2) return 'hm-wr-high';
    if (wr >= pivot - 1.8) return 'hm-wr-mid';
    return 'hm-wr-low';
  }

  function diffWrColorClass(wr) {
    if (wr === null || wr === undefined || Number.isNaN(Number(wr))) return 'text-dim';
    const n = Number(wr);
    if (n >= 75) return 'hm-wr-high';
    if (n >= 55) return 'hm-wr-mid';
    return 'hm-wr-low';
  }

  function render100kProgressBar(meta, isMetaPage) {
    const vp = (meta && meta.verified_progress) || null;
    const bd = (meta && meta.by_difficulty) || null;
    const d1 = (meta && meta.d1_counts) || null;
    const hasLive = Boolean((vp && vp.total_matches !== undefined) || (bd && bd.total_matches !== undefined) || (d1 && d1.verified_matches !== undefined));
    const totalMatches = Number((vp && vp.total_matches) ?? (bd && bd.total_matches) ?? (d1 && d1.verified_matches) ?? 0);
    const totalWins = Number((vp && vp.total_wins) ?? (bd && bd.total_wins) ?? (d1 && d1.verified_wins) ?? 0);
    const totalLosses = Number((vp && vp.total_losses) ?? (bd && bd.total_losses) ?? (d1 && d1.verified_losses) ?? 0);
    const target = Number((vp && vp.target) || 200000);
    const progressPct = vp && vp.progress_pct !== undefined ? Number(vp.progress_pct) : (target > 0 ? Number(((totalMatches / target) * 100).toFixed(2)) : 0);
    const fillWidth = hasLive ? Math.max(1.6, Math.min(100, progressPct)) : 0;
    const high6 = Number((vp && vp.high_diff_6plus) ?? 0);
    const high8 = Number((vp && vp.high_diff_8plus) ?? 0);
    const high10 = Number((vp && vp.high_diff_10plus) ?? 0);
    const lastHarvestAt = (vp && vp.last_harvest_at) || (meta && meta.updated_at) || null;
    const clearRate = vp && vp.overall_clear_rate_pct !== undefined
      ? Number(vp.overall_clear_rate_pct)
      : (totalMatches > 0 ? Number(((totalWins / totalMatches) * 100).toFixed(1)) : 0);

    return `
      <div class="hm-100k-card${isMetaPage ? ' is-meta' : ''}">
        <div class="hm-100k-head">
          <div class="hm-100k-title">
            <span class="hm-live-dot" aria-hidden="true"></span>
            <span>录像实证数据库 · 24h 自动扩库进度条</span>
          </div>
          <div class="hm-100k-counter">
            已实证定级 <strong class="text-gold-bright">${hasLive ? DC.fmtNum(totalMatches) : '—'}</strong> / ${DC.fmtNum(target)} 局 (${hasLive ? `<strong class="text-emerald">${progressPct.toFixed(2)}%</strong>` : '同步中…'})
          </div>
        </div>
        <div class="hm-100k-track" role="progressbar" aria-valuenow="${progressPct.toFixed(2)}" aria-valuemin="0" aria-valuemax="100" aria-label="录像实证数据库扩库进度">
          <div class="hm-100k-fill" style="width:${fillWidth.toFixed(2)}%"></div>
        </div>
        <div class="hm-100k-pills">
          <a href="#/meta?bucket=6-9" class="hm-100k-pill is-gold">难6+ ${hasLive ? `${DC.fmtNum(high6)}局` : '—'}</a>
          <a href="#/meta?diff=8" class="hm-100k-pill is-gold">难8+ ${hasLive ? `${DC.fmtNum(high8)}局` : '—'}</a>
          <a href="#/meta?bucket=10%2B" class="hm-100k-pill is-crimson">难10+ ${hasLive ? `${DC.fmtNum(high10)}局` : '—'}</a>
          <span class="hm-100k-pill is-emerald">${hasLive ? `${DC.fmtNum(totalWins)}胜 / ${DC.fmtNum(totalLosses)}负 · 总胜率 ${clearRate.toFixed(1)}%` : '正在同步实时实证统计…'}</span>
          <span class="hm-100k-pill">最近入库 ${lastHarvestAt ? DC.timeAgo(lastHarvestAt) : '同步中…'}</span>
          <span class="hm-100k-pill">每 30 分钟雷达 + 每小时扩库</span>
        </div>
      </div>
    `;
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

  function normalizeBucketParam(raw) {
    if (!raw) return null;
    const s = String(raw).trim();
    if (s === '10' || s === '10+' || s === '10 ') return '10+';
    if (Object.prototype.hasOwnProperty.call(BUCKET_META, s)) return s;
    return null;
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

  function computeDiffRankedHeroes(dataset) {
    const heroes = (DC.data && DC.data.heroes ? DC.data.heroes : [])
      .map((h) => DC.heroBySlug[h.slug])
      .filter(Boolean);

    const bySlug = {};
    ((dataset && dataset.heroes) || []).forEach((dh) => {
      const slug = dh.slug || DC.HERO_ID_TO_SLUG[Number(dh.hero_id)];
      if (slug) bySlug[slug] = dh;
    });

    const dsWrPrior = dataset && dataset.win_rate_pct !== undefined && dataset.win_rate_pct !== null
      ? Number(dataset.win_rate_pct) / 100
      : 0.7;

    const items = heroes.map((h, idx) => {
      const dh = bySlug[h.slug] || null;
      const games = dh ? Number(dh.games ?? dh.picks ?? 0) : 0;
      const wins = dh ? Number(dh.wins ?? 0) : 0;
      const losses = dh ? Number(dh.losses ?? Math.max(0, games - wins)) : 0;
      const picks = dh ? Number(dh.picks ?? games) : 0;
      const pickRate = dh && dh.pick_rate_pct !== undefined ? Number(dh.pick_rate_pct) : 0;
      const winRate = dh && dh.win_rate_pct !== undefined && dh.win_rate_pct !== null
        ? Number(dh.win_rate_pct)
        : (games > 0 ? Number(((wins / games) * 100).toFixed(1)) : null);
      const avgClear = dh ? Number(dh.avg_clear_sec || 0) : 0;
      const avgDeaths = dh && dh.avg_deaths !== undefined && dh.avg_deaths !== null ? Number(dh.avg_deaths) : null;
      const topItems = (dh && Array.isArray(dh.top_items)) ? dh.top_items : [];
      const smoothedWr = games > 0 ? (wins + 5 * dsWrPrior) / (games + 5) : 0;
      return {
        hero: h,
        slug: h.slug,
        idx,
        games,
        wins,
        losses,
        picks,
        pickRate,
        winRate,
        smoothedWr,
        avgClear,
        avgDeaths,
        topItems,
        roles: classifyHeroRoles(h),
        score: 0,
        tier: 'C',
        tierCls: 'tier-badge-c',
        rank: idx + 1,
      };
    });

    const activeItems = items.filter((x) => x.games > 0);
    if (activeItems.length) {
      const wrs = activeItems.map((x) => x.smoothedWr);
      const minWr = Math.min(...wrs);
      const maxWr = Math.max(...wrs);
      const prs = activeItems.map((x) => Math.log10((x.pickRate || 0) + 1));
      const minPr = Math.min(...prs);
      const maxPr = Math.max(...prs);

      items.forEach((x) => {
        if (x.games <= 0) {
          x.score = -1;
          return;
        }
        const wrNorm = maxWr > minWr ? (x.smoothedWr - minWr) / (maxWr - minWr) : 0.5;
        const prNorm = maxPr > minPr ? (Math.log10((x.pickRate || 0) + 1) - minPr) / (maxPr - minPr) : 0.5;
        x.score = wrNorm * 0.55 + prNorm * 0.45;
      });
    }

    const sorted = items.slice().sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.games !== a.games) return b.games - a.games;
      return (a.avgClear || 99999) - (b.avgClear || 99999);
    });

    sorted.forEach((item, rank) => {
      item.rank = rank + 1;
      if (item.games <= 0) {
        item.tier = '—';
        item.tierCls = 'tier-badge-c';
      } else if (rank < 4) {
        item.tier = 'S+';
        item.tierCls = 'tier-badge-sp';
      } else if (rank < 10) {
        item.tier = 'S';
        item.tierCls = 'tier-badge-s';
      } else if (rank < 18) {
        item.tier = 'A';
        item.tierCls = 'tier-badge-a';
      } else if (rank < 25) {
        item.tier = 'B';
        item.tierCls = 'tier-badge-b';
      } else {
        item.tier = 'C';
        item.tierCls = 'tier-badge-c';
      }
    });

    return sorted;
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

  function syncMetaHashSilently() {
    if (DC.state.route !== 'meta') return;
    const nextHash = metaState.mode === 'exact' && metaState.exactDiff
      ? `#/meta?diff=${encodeURIComponent(metaState.exactDiff)}`
      : `#/meta?bucket=${encodeURIComponent(metaState.bucket)}`;
    try {
      if (window.location.hash !== nextHash) {
        history.replaceState(null, '', nextHash);
      }
    } catch {
      // Ignore history API restrictions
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
    const vp = (meta && meta.verified_progress) || null;
    const bd = (meta && meta.by_difficulty) || null;
    const buckets = (bd && bd.buckets) || {};
    const countsByBucket = (vp && vp.counts_by_bucket) || (bd && bd.counts_by_bucket) || {};
    const countsByDiff = (vp && vp.counts_by_diff) || (bd && bd.counts_by_diff) || {};
    const ver = (DC.data && DC.data.version) || '7030';
    const entryCount = (DC.data && DC.data.summary && DC.data.summary.total) || (DC.data && DC.data.entries ? DC.data.entries.length : 1187);

    const vpTotal = Number((vp && vp.total_matches) ?? (bd && bd.total_matches) ?? (d1 && d1.verified_matches) ?? 1140);
    const vpWins = Number((vp && vp.total_wins) ?? (bd && bd.total_wins) ?? (d1 && d1.verified_wins) ?? 888);
    const vpLosses = Number((vp && vp.total_losses) ?? (bd && bd.total_losses) ?? (d1 && d1.verified_losses) ?? 252);
    const vpDiffCount = Object.keys(countsByDiff).length || 18;
    const vpMaxDiff = Number((vp && vp.max_difficulty) ?? (bd && bd.max_difficulty) ?? (d1 && d1.max_difficulty) ?? 21);

    const kpiMatches = gs ? DC.fmtCompact(gs.total_matches) : '859.5万';
    const kpiMatchesSub = gs ? `全难度无上限混合 · 通关率 ${Number(gs.clear_rate).toFixed(1)}%` : '全难度无上限混合';
    const kpiVerified = `${DC.fmtNum(vpTotal)} 局`;
    const kpiVerifiedSub = `${DC.fmtNum(vpWins)}胜/${DC.fmtNum(vpLosses)}负 · 覆盖${vpDiffCount}个难度 · 最高难${vpMaxDiff}`;
    const kpiItems = d1 ? `${DC.fmtNum(d1.item_rows)} 条` : '12,911 条';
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

    // Highlight 1: 难6–难9 高难热门英雄 Top 6 (from by_difficulty.buckets['6-9'])
    const b69 = buckets['6-9'] || null;
    const top6HighDiff = b69 && Array.isArray(b69.heroes) && b69.heroes.length
      ? b69.heroes
          .slice()
          .sort((a, b) => Number(b.games ?? b.picks ?? 0) - Number(a.games ?? a.picks ?? 0))
          .slice(0, 6)
          .map((dh) => {
            const slug = dh.slug || DC.HERO_ID_TO_SLUG[Number(dh.hero_id)];
            const games = Number(dh.games ?? dh.picks ?? 0);
            const wins = Number(dh.wins ?? 0);
            const losses = Number(dh.losses ?? Math.max(0, games - wins));
            const winRate = dh.win_rate_pct !== undefined && dh.win_rate_pct !== null ? Number(dh.win_rate_pct) : null;
            return {
              slug,
              hero: DC.heroBySlug[slug],
              games,
              wins,
              losses,
              winRate,
              pickRate: Number(dh.pick_rate_pct || 0),
              avgClear: Number(dh.avg_clear_sec || 0),
            };
          })
          .filter((x) => x.hero)
      : ranked.slice(0, 6).map((r) => ({
          slug: r.slug,
          hero: r.hero,
          games: 0,
          wins: 0,
          losses: 0,
          winRate: null,
          pickRate: r.pr || 0,
          avgClear: r.avgDur || 0,
        }));

    // Highlight 2: 难6–难9 实战通关阵容 Top 4 (from by_difficulty.buckets['6-9'].top_comps)
    const highDiffComps = b69 && Array.isArray(b69.top_comps) && b69.top_comps.length
      ? b69.top_comps.slice(0, 4)
      : [
          { slugs: ['ursa', 'snapfire', 'mars', 'dawnbreaker'], games: 1, wins: 1, losses: 0, win_rate_pct: 100, run_count: 1, avg_clear_sec: 1925, fastest_sec: 1925 },
          { slugs: ['sniper', 'ursa', 'shredder', 'techies'], games: 1, wins: 1, losses: 0, win_rate_pct: 100, run_count: 1, avg_clear_sec: 2116, fastest_sec: 2116 },
          { slugs: ['legion_commander', 'snapfire', 'mars', 'marci'], games: 2, wins: 2, losses: 0, win_rate_pct: 100, run_count: 2, avg_clear_sec: 2740, fastest_sec: 2671 },
          { slugs: ['mars', 'sniper', 'lina', 'oracle'], games: 1, wins: 1, losses: 0, win_rate_pct: 100, run_count: 1, avg_clear_sec: 2420, fastest_sec: 2420 },
        ];

    // Highlight 3: Fastest Speedrun
    const fastestRun = meta && Array.isArray(meta.speedruns) && meta.speedruns.length ? meta.speedruns[0] : null;

    const vpTarget = vpTotal >= 100000 ? Math.ceil(vpTotal / 100000) * 100000 : 100000;
    const vpPct = Math.min(100, (vpTotal / Math.max(1, vpTarget)) * 100).toFixed(1);

    container.innerHTML = `
      <!-- 1. AAA Cinematic Obsidian Dark Carnival Hero Stage -->
      <section class="hm-hero-stage">
        <div class="hm-stage-scrim" aria-hidden="true"></div>
        <div class="hm-stage-inner">
          <div class="hm-hero-grid-2">
            <div class="hm-headline-col">
              <div class="hm-kicker">
                <span class="hm-live-dot" aria-hidden="true"></span>
                <span>DOTA 2 MIDWAY OF MADNESS · CLIENT ${DC.esc(ver)} · LIVE .DEM</span>
              </div>
              <h1 class="hm-title">迷乱奇境 · 暗黑狂欢数据殿堂</h1>
              <p class="hm-value-prop">
                <span>官方 .dem 底层解包</span>
                <span class="vp-sep">◆</span>
                <span>难1–难${vpMaxDiff} 全球实证榜</span>
                <span class="vp-sep">◆</span>
                <span>0.2秒洗牌开箱神器</span>
                <span class="vp-sep">◆</span>
                <span>全 31 英雄构筑攻略</span>
              </p>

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

              <div class="hm-hero-ctas">
                <a href="#/tools/shuffle" class="hm-cta-pill is-emerald">🎁 0.2秒洗牌开箱神器 →</a>
                <a href="#/tools/souvenirs" class="hm-cta-pill is-gold">📸 3合1成就截图查（纪念品/古董/全英雄） →</a>
                <a href="#/leaderboard" class="hm-cta-pill is-crimson">🏆 难${vpMaxDiff} 全球实证榜 & 职业榜 →</a>
              </div>
            </div>

            <!-- Right Prestige Spotlight Card -->
            <a href="#/leaderboard" class="hm-hero-prestige">
              <div class="hm-prestige-art">
                <img src="art/loading/legioncommander.webp" alt="暗黑狂欢全球榜单" width="440" height="220">
                <span class="hm-prestige-badge">👑 实时 .dem 实证巅峰</span>
              </div>
              <div class="hm-prestige-body">
                <div class="hm-prestige-row">
                  <div>
                    <div class="text-muted" style="font-size:11px">全球最高已定级通关</div>
                    <div class="hm-prestige-diff tabular">难 ${vpMaxDiff} ✓</div>
                  </div>
                  ${fastestRun ? `
                    <div style="text-align:right">
                      <div class="text-muted" style="font-size:11px">全服最快速通</div>
                      <div class="tabular" style="font-size:18px;font-weight:800;color:var(--emerald)">${DC.esc(fastestRun.duration_str || DC.fmtTime(fastestRun.duration_sec))}</div>
                    </div>
                  ` : ''}
                </div>
                ${fastestRun ? `
                  <div class="flex-between" style="padding-top:6px;border-top:1px solid rgba(255,255,255,0.07)">
                    <div class="hm-comp-avatars">
                      ${(fastestRun.slugs || []).filter((s) => DC.heroBySlug[s]).map((s) => {
                        const h = DC.heroBySlug[s];
                        return `<img class="hm-comp-av" style="width:28px;height:28px" src="${DC.esc(h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy">`;
                      }).join('')}
                    </div>
                    <span class="text-gold" style="font-size:11.5px;font-weight:700">查看完整榜单 →</span>
                  </div>
                ` : ''}
              </div>
            </a>
          </div>

          <!-- Slim Single-Row Live Telemetry Strip -->
          <div class="hm-telemetry-strip">
            <a href="#/meta?bucket=global_mixed" class="hm-tel-item">
              <span class="hm-live-dot" style="width:6px;height:6px"></span>
              <span class="hm-tel-lbl">7日全服</span>
              <span class="hm-tel-val">${DC.esc(kpiMatches)}</span>
            </a>
            <a href="#/meta?bucket=verified_all" class="hm-tel-item">
              <span class="hm-tel-lbl">实证定级</span>
              <span class="hm-tel-val text-cyan">${DC.esc(kpiVerified)}</span>
              <span class="hm-tel-lbl">(${vpDiffCount}难度)</span>
            </a>
            <a href="#/meta?bucket=6-9" class="hm-tel-item">
              <span class="hm-tel-lbl">出装样本</span>
              <span class="hm-tel-val text-gold-bright">${DC.esc(kpiItems)}</span>
            </a>
            <a href="#/catalog" class="hm-tel-item">
              <span class="hm-tel-lbl">底层图鉴</span>
              <span class="hm-tel-val text-emerald">${DC.fmtNum(entryCount)} 零缺图</span>
            </a>
            <div class="hm-tel-prog" aria-hidden="true"><div class="hm-tel-prog-fill" style="width:${vpPct}%"></div></div>
          </div>
        </div>
      </section>

      <!-- 1.1. Mobile-First Quick-Action Dock (5 top mobile tools above the fold) -->
      <nav class="hm-mobile-dock" aria-label="手机端高频快捷入口">
        <a href="#/player" class="hm-mob-tile is-gold">
          <img src="art/brand/emblem_act2.webp" alt="" loading="lazy">
          <span>查战绩</span>
        </a>
        <a href="#/leaderboard" class="hm-mob-tile">
          <img src="art/antiques/dark_carnival_aghanims_tome.png" alt="" loading="lazy">
          <span>全球榜</span>
        </a>
        <a href="#/heroes" class="hm-mob-tile">
          <img src="art/antiques/dark_carnival_kazurai_katana.png" alt="" loading="lazy">
          <span>英雄攻略</span>
        </a>
        <a href="#/tools/shuffle" class="hm-mob-tile">
          <img src="art/antiques/dark_carnival_gold_bag_pickup.png" alt="" loading="lazy">
          <span>4×6箱子</span>
        </a>
        <a href="#/tools/wheel" class="hm-mob-tile">
          <img src="art/antiques/dark_carnival_souvenir_upgrader.png" alt="" loading="lazy">
          <span>选人转盘</span>
        </a>
      </nav>

      <!-- 1.15. Above-the-Fold Full-Art Bento Feature Showcase -->
      <section class="hm-bento-grid" aria-label="核心王牌功能橱窗">
        <a href="#/tools/shuffle" class="hm-bento-card is-wide">
          <img class="hm-bento-bg" src="art/loading/oracle.webp" alt="第10关洗牌开箱神器">
          <div class="hm-bento-scrim" aria-hidden="true"></div>
          <div class="hm-bento-top">
            <span class="hm-bento-pill is-emerald">🎯 9/9 实测 100% · 0.2秒解算</span>
            <span class="hm-bento-loot-row">
              <img src="art/antiques/dark_carnival_gold_bag_pickup.png" alt="500金">
              <img src="art/antiques/dark_carnival_life_pickup.png" alt="生命">
              <img src="art/antiques/dark_carnival_attribute_tome_pickup.png" alt="属性书">
            </span>
          </div>
          <div class="hm-bento-content">
            <div class="hm-bento-title">🎁 洗牌开箱神器 · 自动追踪 24 箱</div>
            <div class="hm-bento-desc">零安装浏览器本地捕获 Dota 2 窗口，0.2 秒自动锁定 7 轮洗牌终点并生成 4 人 500 金报点</div>
          </div>
        </a>

        <a href="#/leaderboard" class="hm-bento-card is-wide">
          <img class="hm-bento-bg" src="art/loading/legioncommander.webp" alt="全球难100+实证排行榜">
          <div class="hm-bento-scrim" aria-hidden="true"></div>
          <div class="hm-bento-top">
            <span class="hm-bento-pill">🏆 官方 .dem 实证 · 难1–难${vpMaxDiff}</span>
          </div>
          <div class="hm-bento-content">
            <div class="hm-bento-title">🏆 全球难度榜 & 职业选手榜</div>
            <div class="hm-bento-desc">粘贴 10 位录像编号 20 秒解包 4 人全伤害与宝石构筑，支持全球冲层榜与 580+ 职业主播同台追踪</div>
          </div>
        </a>

        <a href="#/tools/wheel" class="hm-bento-card">
          <img class="hm-bento-bg" src="art/loading/morphling.webp" alt="今天玩谁命运转盘">
          <div class="hm-bento-scrim" aria-hidden="true"></div>
          <div class="hm-bento-top"><span class="hm-bento-pill">🎡 31 英雄</span></div>
          <div class="hm-bento-content">
            <div class="hm-bento-title">今天玩谁转盘</div>
            <div class="hm-bento-desc">一键随机摇 4 人车队 + 阵容体检</div>
          </div>
        </a>

        <a href="#/heroes" class="hm-bento-card">
          <img class="hm-bento-bg" src="art/loading/axe.webp" alt="31英雄高难抄作业" style="object-position:center 15%">
          <div class="hm-bento-scrim" aria-hidden="true"></div>
          <div class="hm-bento-top"><span class="hm-bento-pill">⚔️ 高难实证</span></div>
          <div class="hm-bento-content">
            <div class="hm-bento-title">31 英雄抄作业</div>
            <div class="hm-bento-desc">必拿纪念品 · 宝石强化 · 毕业出装</div>
          </div>
        </a>

        <a href="#/builder" class="hm-bento-card">
          <img class="hm-bento-bg" src="art/loading/sven.webp" alt="6格装备宝石构筑台" style="object-position:center 18%">
          <div class="hm-bento-scrim" aria-hidden="true"></div>
          <div class="hm-bento-top"><span class="hm-bento-pill">🛠️ 实时演算</span></div>
          <div class="hm-bento-content">
            <div class="hm-bento-title">装备宝石构筑台</div>
            <div class="hm-bento-desc">6 格孔位联动 + 4 人商店池配阵</div>
          </div>
        </a>

        <a href="#/tools/souvenirs" class="hm-bento-card">
          <img class="hm-bento-bg" src="art/loading/pugna.webp" alt="3合1成就截图一键查" style="object-position:center 18%">
          <div class="hm-bento-scrim" aria-hidden="true"></div>
          <div class="hm-bento-top"><span class="hm-bento-pill is-emerald">📸 3合1 截图识别</span></div>
          <div class="hm-bento-content">
            <div class="hm-bento-title">全成就截图一键查</div>
            <div class="hm-bento-desc">纪念品184 · 古董22 · 全英雄难5，粘贴即查缺漏</div>
          </div>
        </a>
      </section>

      <!-- 1.18. Direct 1-Click Calculators & Simulators Bar -->
      <section class="velvet-card" aria-label="实用计算器直达" style="margin:0 0 18px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;border-color:rgba(229,193,107,0.26)">
        <div style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;color:var(--gold-bright);white-space:nowrap">
          <span>🧮 核心计算器 &amp; 模拟器直达</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;flex:1;justify-content:flex-end">
          <a href="#/tools/block" class="hm-cta-pill is-emerald" style="padding:6px 12px;font-size:12.5px">🧱 近战格挡计算器 →</a>
          <a href="#/tools/shop" class="hm-cta-pill is-gold" style="padding:6px 12px;font-size:12.5px">🛒 商店刷新模拟器 →</a>
          <a href="#/tools/rubick" class="hm-cta-pill" style="padding:6px 12px;font-size:12.5px;border-color:rgba(192,132,252,0.45);color:#e9d5ff">🎭 拉比克兑换概率 →</a>
          <a href="#/tools/armor" class="hm-cta-pill" style="padding:6px 12px;font-size:12.5px">🛡️ 减甲 / CDR / 斩杀 →</a>
        </div>
      </section>

      <!-- 1.2. Beginner & High-Diff One-Click Build Guide Entry -->
      <section class="hm-guide-strip" aria-label="新手一键抄作业：推荐纪念品、天赋强化与毕业出装">
        <div class="hm-guide-head">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <strong class="display-title text-gold-bright" style="font-size:15.5px">🌱 新手 / 进阶一键抄作业 · 选英雄直看推荐构筑</strong>
              <span class="patch-badge-new">官方 .dem 实证</span>
            </div>
            <div class="text-dim" style="font-size:12px;margin-top:3px">点击下方任意英雄，直达「必拿纪念品 + 天赋技能强化 + 毕业出装 + 难50高难实证范例」，新手稳过与冲层一键切换。</div>
          </div>
          <a href="#/heroes" class="btn-gold btn-sm" style="height:34px;white-space:nowrap">查看全 31 位英雄抄作业指南 →</a>
        </div>
        <div class="hm-guide-heroes">
          ${['kez', 'snapfire', 'legion_commander', 'kunkka', 'sniper', 'lina', 'gyrocopter', 'crystal_maiden', 'mars', 'bex']
            .map((slug) => DC.heroBySlug[slug])
            .filter(Boolean)
            .map((h) => `
              <a href="#/hero/${DC.esc(h.slug)}" class="hm-guide-chip">
                <img src="${DC.esc(h.vert_icon || h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy">
                <span>${DC.esc(h.cn)}</span>
              </a>
            `).join('')}
        </div>
      </section>

      <!-- 1.5. Community & Same-Floor LFG Velvet-Gold Banner -->
      <section class="theater-frame hm-comm-banner" aria-label="大肥鹅Q 迷乱微信开黑群与冲层名片大厅">
        <div class="hm-comm-left">
          <div class="hm-comm-qr-pair">
            <button type="button" class="hm-comm-qr-btn" data-open-wechat aria-label="点击放大扫码加站长个人微信好友邀请进群">
              <img src="art/wechat_group_qr.jpg?v=444" alt="加站长个人微信好友邀请进群二维码" width="60" height="60" loading="lazy">
              <span class="hm-comm-qr-cap">💬 加站长拉群</span>
            </button>
          </div>
          <div class="hm-comm-text">
            <div class="hm-comm-title">
              <span>大肥鹅Q 迷乱微信开黑群 & 开黑大厅</span>
              <span class="patch-badge-new">群已满200人·仅支持加站长邀请进群</span>
            </div>
            <p class="hm-comm-sub">目前微信综合群与高难冲层群均已满 200 人，无法直接扫码入群，只能由好友邀请进群！请<strong>扫码加站长个人微信好友</strong>（备注进综合群或高难群），由站长拉你入群；也可去开黑大厅挂名片，搭配 KOOK 25 个 4 人语音房秒组稳车。</p>
          </div>
        </div>
        <div class="hm-comm-actions">
          <button type="button" class="hm-comm-pill is-emerald" data-open-wechat>💬 放大站长好友二维码</button>
          <a href="https://discord.gg/HhKQ9VsnXX" target="_blank" rel="noopener" class="hm-comm-pill" style="background:rgba(88,101,242,.24);border-color:rgba(129,140,248,.6);color:#eef2ff">🌐 全球 Discord 语音群</a>
          <a href="https://kook.vip/0sAFQF" target="_blank" rel="noopener" class="hm-comm-pill is-emerald">🎧 KOOK 语音: 43627612</a>
          <button type="button" class="hm-comm-pill" data-copy-steam="359749304">🎮 站长好友码: 359749304</button>
          <a href="#/lfg" class="btn-gold btn-sm" style="height:36px">♾️ 永久开黑名片大厅（自动追层 ±3）→</a>
        </div>
      </section>

      <!-- 1.6. Live Valve Hotfix Monitor & Site Changelog Strip -->
      ${(() => {
        const up = DC.updates || null;
        const dotaDate = up && up.latest_dota_date ? String(up.latest_dota_date).slice(5, 10) : '12-14';
        const latestSiteLog = (up && Array.isArray(up.site_commits) && up.site_commits[0]) || null;
        const siteDate = latestSiteLog && latestSiteLog.date ? String(latestSiteLog.date).slice(5, 10) : '今日';
        return `
          <section class="velvet-card" style="padding:12px 16px;margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;border-color:rgba(16,185,129,0.34);background:linear-gradient(135deg,rgba(16,185,129,0.08),rgba(20,14,34,0.92))" aria-label="实时游戏热修与网站更新日志">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0;flex:1">
              <span class="tag-pill text-emerald" style="font-weight:800;white-space:nowrap">● 游戏更新实时监控 · ${DC.esc(dotaDate)} 热修已同步</span>
              <span style="font-size:12.5px;color:var(--text-dim);line-height:1.5">
                <strong style="color:var(--gold-bright)">最新游戏改动：</strong>琼英碧灵「神枪手燧发枪」弹射伤害 25% → 50% ·
                <strong style="color:#7dd3fc">网站更新 (${DC.esc(siteDate)})：</strong>.dem 全 4 人真实伤害 + 逐件宝石解包、40 秒 Steam ID 实时同步、木偶王软狂暴解析
              </span>
            </div>
            <a href="#/updates" class="btn-gold btn-sm" style="white-space:nowrap">查看全部更新 →</a>
          </section>
        `;
      })()}

      <!-- 2. 31 Vertical Hero Portraits Showcase -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <div class="section-kicker">HERO ROSTER · 31 PLAYABLE CHAMPIONS</div>
            <h2 class="section-title">全 31 英雄竖版图鉴殿堂</h2>
            <p class="section-sub">悬停即看基础属性与全难度混合胜率，点击直达「选前必看」攻略、分难度出装与奇境技能魔改</p>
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
              <button type="button" class="pill-tab${homeState.sort === 'wr' ? ' is-active' : ''}" data-sort="wr">按全难度胜率</button>
              <button type="button" class="pill-tab${homeState.sort === 'pr' ? ' is-active' : ''}" data-sort="pr">按出场率</button>
            </div>
          </div>
        </div>

        <div class="hm-hero-grid" id="hm-hero-grid">
          ${shownHeroes.map((r) => DC.renderHeroCardV(r.slug, { asLink: true })).join('')}
        </div>
      </section>

      <!-- 3. Live Meta Highlights (3-Column Grid — Explicit Difficulty Scopes) -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <div class="section-kicker">REPLAY-VERIFIED HIGH-DIFFICULTY META · LIVE TELEMETRY</div>
            <h2 class="section-title">实时环境风向标 · 按难度实证拆解</h2>
            <p class="section-sub">直接展示「难6–难9」录像实证热门英雄与通关阵容，拒绝低难度数据干扰；支持一键直达任意难度段</p>
          </div>
        </div>

        <div class="card-grid-3">
          <!-- Card 1: 难6–难9 高难热门英雄 Top 6 -->
          <div class="hm-hl-card">
            <div class="hm-hl-head">
              <h3 class="hm-hl-title">🔥 难6–难9 高难热门英雄 Top 6</h3>
              <a href="#/meta?bucket=6-9" class="text-gold" style="font-size:12px;font-weight:600">完整榜单 →</a>
            </div>
            <div class="hm-top-hero-list">
              ${top6HighDiff.map((r, i) => `
                <a href="#/hero/${DC.esc(r.slug)}" class="hm-top-hero-row" ${DC.tipAttrs('hero', r.slug)}>
                  <span class="hm-rank-num${i < 3 ? ` r${i + 1}` : ''}">${i + 1}</span>
                  <img class="hm-mini-vert" src="${DC.esc(r.hero.vert_icon || r.hero.icon)}" alt="${DC.esc(r.hero.cn)}" loading="lazy">
                  <div class="hm-top-hero-info">
                    <div class="hm-top-hero-name">${DC.nameHtml(r.hero)}</div>
                    <div class="hm-top-hero-sub">${r.games ? `${r.games} 局 (${r.wins}胜/${r.losses}负) · 出场 ${r.pickRate.toFixed(1)}%` : '录像实证同步中…'}</div>
                  </div>
                  <span class="hm-wr-val ${r.games >= 3 && r.winRate !== null ? diffWrColorClass(r.winRate) : 'text-gold-bright'}">${r.games >= 3 && r.winRate !== null ? `${r.winRate.toFixed(1)}%胜` : (r.pickRate ? `${r.pickRate.toFixed(1)}%` : '—')}</span>
                </a>
              `).join('')}
            </div>
          </div>

          <!-- Card 2: 难6–难9 实战通关阵容 Top 4 -->
          <div class="hm-hl-card">
            <div class="hm-hl-head">
              <h3 class="hm-hl-title">🤝 难6–难9 实战阵容 Top 4</h3>
              <a href="#/comp" class="text-gold" style="font-size:12px;font-weight:600">配阵分析 →</a>
            </div>
            <div class="hm-comp-list">
              ${highDiffComps.map((c, i) => {
                const slugs = (c.slugs || (c.hero_ids || []).map((id) => DC.HERO_ID_TO_SLUG[id])).filter((s) => DC.heroBySlug[s]);
                const games = Number(c.games ?? c.run_count ?? 1);
                const wins = Number(c.wins ?? c.run_count ?? 0);
                const losses = Number(c.losses ?? Math.max(0, games - wins));
                const cwr = c.win_rate_pct !== undefined && c.win_rate_pct !== null ? Number(c.win_rate_pct) : null;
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
                      <span class="hm-wr-val ${cwr !== null ? diffWrColorClass(cwr) : 'text-emerald'}">${cwr !== null ? `${cwr.toFixed(0)}%胜` : DC.fmtTime(c.fastest_sec || c.avg_clear_sec)}</span>
                    </div>
                    <div class="flex-between" style="font-size:11.5px">
                      <span class="text-muted tabular">难6–难9 · ${games}局 (${wins}胜/${losses}负)${c.avg_clear_sec ? ` · ${DC.fmtTime(c.avg_clear_sec)}` : ''}</span>
                      <button type="button" class="btn-ghost btn-xs" data-load-comp="${DC.esc(slugs.join(','))}">载入配阵 →</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Card 3: 各难度实测直达 + 核心工具 & 最速纪录 -->
          <div class="hm-hl-card">
            <div class="hm-hl-head">
              <h3 class="hm-hl-title">⚡ 各难度实测直达 & 核心工具</h3>
              <a href="#/leaderboard" class="text-gold" style="font-size:12px;font-weight:600">排行榜 →</a>
            </div>

            <div class="hm-diff-jumps">
              <a href="#/meta?bucket=1-3" class="hm-diff-jump-pill">难1–难3 <span class="text-muted">${countsByBucket['1-3'] || 208}局</span></a>
              <a href="#/meta?bucket=4-5" class="hm-diff-jump-pill">难4–难5 <span class="text-muted">${countsByBucket['4-5'] || 393}局</span></a>
              <a href="#/meta?bucket=6-9" class="hm-diff-jump-pill is-gold">难6–难9 <span>${countsByBucket['6-9'] || 497}局</span></a>
              <a href="#/meta?bucket=10%2B" class="hm-diff-jump-pill is-crimson">难10+ <span>${countsByBucket['10+'] || 42}局</span></a>
              <a href="#/meta?bucket=global_mixed" class="hm-diff-jump-pill is-amber">全服859万大盘 →</a>
            </div>

            <div class="hm-tool-grid">
              <a href="#/tools/shuffle" class="hm-tool-link" style="border-color:rgba(250,204,21,0.48);background:linear-gradient(135deg,rgba(250,204,21,0.14),rgba(24,16,42,0.92))">
                <span class="hm-tool-thumb" style="border-color:rgba(250,204,21,0.55)"><img src="art/antiques/dark_carnival_gold_bag_pickup.png" alt="洗牌开箱助手" loading="lazy"></span>
                <span class="hm-tool-body">
                  <span class="hm-tool-name" style="color:var(--gold-bright)">洗牌开箱助手</span>
                  <span class="hm-tool-desc">0.2秒自动追踪 · 稳拿500金</span>
                </span>
              </a>
              <a href="#/tools/wheel" class="hm-tool-link" style="border-color:rgba(244,114,182,0.44);background:linear-gradient(135deg,rgba(244,114,182,0.12),rgba(24,16,42,0.92))">
                <span class="hm-tool-thumb" style="border-color:rgba(244,114,182,0.5)"><img src="art/brand/emblem_act2.webp" alt="今天玩谁转盘" loading="lazy"></span>
                <span class="hm-tool-body">
                  <span class="hm-tool-name" style="color:#f9a8d4">今天玩谁转盘</span>
                  <span class="hm-tool-desc">31英雄转盘 · 4人一键摇车</span>
                </span>
              </a>
              <a href="#/tools/souvenirs" class="hm-tool-link" style="border-color:rgba(52,211,153,0.44);background:linear-gradient(135deg,rgba(16,185,129,0.12),rgba(24,16,42,0.92))">
                <span class="hm-tool-thumb" style="border-color:rgba(52,211,153,0.5)"><img src="art/antiques/dark_carnival_souvenir_upgrader.png" alt="3合1成就截图查" loading="lazy"></span>
                <span class="hm-tool-body">
                  <span class="hm-tool-name" style="color:#6ee7b7">3合1成就截图查</span>
                  <span class="hm-tool-desc">纪念品 · 古董 · 全英雄难5</span>
                </span>
              </a>
              <a href="#/builder" class="hm-tool-link">
                <span class="hm-tool-thumb"><img src="art/antiques/dark_carnival_socket_tool_upgrade.png" alt="构筑台 Pro" loading="lazy"></span>
                <span class="hm-tool-body">
                  <span class="hm-tool-name">构筑台 Pro</span>
                  <span class="hm-tool-desc">6格装备 · 宝石孔位实算</span>
                </span>
              </a>
              <a href="#/upgrades" class="hm-tool-link">
                <span class="hm-tool-thumb"><img src="art/antiques/dark_carnival_curiosity_pickup.png" alt="64节点齿轮树" loading="lazy"></span>
                <span class="hm-tool-body">
                  <span class="hm-tool-name">64节点齿轮树</span>
                  <span class="hm-tool-desc">星座星盘永久加点模拟</span>
                </span>
              </a>
              <a href="#/stages" class="hm-tool-link">
                <span class="hm-tool-thumb"><img src="art/antiques/bag_of_gold.png" alt="经济星级模拟器" loading="lazy"></span>
                <span class="hm-tool-body">
                  <span class="hm-tool-name">经济星级模拟器</span>
                  <span class="hm-tool-desc">16关金币/经验全拆解</span>
                </span>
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

    container.querySelectorAll('[data-open-build]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mid = btn.getAttribute('data-open-build');
        if (!mid) return;
        const metaInfo = {
          difficulty: Number(btn.getAttribute('data-build-diff') || 0),
          win: btn.getAttribute('data-build-win') === '1',
          duration_str: btn.getAttribute('data-build-dur') || '',
        };
        if (typeof DC.openReplayBuildModal === 'function') {
          DC.openReplayBuildModal(mid, metaInfo);
        } else {
          DC.navigate(`#/leaderboard?import=${encodeURIComponent(mid)}`);
        }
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
    const H = 324;
    const padL = 58;
    const padR = 54;
    const padT = 68;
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

    // Identify Dec 10 patch cliff point (难6–难25 opened)
    let cliffIdx = points.findIndex((p) => p.day.endsWith('12-10'));
    if (cliffIdx < 0 && points.length >= 2) {
      let maxDrop = 0;
      for (let i = 1; i < points.length; i++) {
        const drop = points[i - 1].wr - points[i].wr;
        if (drop > maxDrop) { maxDrop = drop; cliffIdx = i; }
      }
    }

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
      const pillW = 394;
      const pillH = 24;
      const pillY = 8;
      const pillX = Math.min(W - padR - pillW, Math.max(padL, cp.cx - pillW / 2));
      cliffHtml = `
        <line x1="${cp.cx.toFixed(1)}" y1="${pillY + pillH}" x2="${cp.cx.toFixed(1)}" y2="${padT + plotH}" stroke="rgba(255,92,112,0.72)" stroke-width="1.5" stroke-dasharray="4 3"/>
        <rect x="${pillX.toFixed(1)}" y="${pillY}" width="${pillW}" height="${pillH}" rx="12" fill="rgba(46,14,28,0.96)" stroke="rgba(255,92,112,0.8)" stroke-width="1.2"/>
        <text x="${(pillX + pillW / 2).toFixed(1)}" y="${pillY + 16}" text-anchor="middle" fill="#ff94a2" font-size="11" font-weight="700">⚡ 12/10 开放难6+ 无上限高难 · 全难度混合通关率 ${prev.wr.toFixed(1)}% → ${cp.wr.toFixed(1)}%</text>
      `;
    }

    return `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="近7日全服对局量与全难度混合通关率趋势图">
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

        <!-- Axis titles placed cleanly below callout pill -->
        <text x="${padL}" y="53" fill="#a998c2" font-size="11" font-weight="600">日对局量（柱）</text>
        <text x="${W - padR}" y="53" text-anchor="end" fill="#e5c16b" font-size="11" font-weight="600">全难度混合通关率（折线）</text>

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
          const labelY = isCliffPoint ? (p.lineY - 9) : Math.max(padT + 14, p.lineY - 12);
          return `
            <g>
              <circle cx="${p.cx.toFixed(1)}" cy="${p.lineY.toFixed(1)}" r="5" fill="#130d1e" stroke="${dotColor}" stroke-width="2.5">
                <title>${p.day}：全难度混合通关率 ${p.wr.toFixed(2)}%（${DC.fmtNum(p.wins)} / ${DC.fmtNum(p.matches)}）</title>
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
  // Meta Sub-Renderer A: Replay-Verified Bucket or Single Difficulty Body
  // --------------------------------------------------------------------------
  function renderVerifiedDifficultyBody(ds, scopeLabel, lbLink) {
    if (!ds) {
      return `<div class="empty-state" style="padding:36px">正在同步各难度录像实证数据…</div>`;
    }

    const totalMatches = Number(ds.total_matches ?? ds.run_count ?? 0);
    const totalWins = Number(ds.wins ?? ds.run_count ?? 0);
    const totalLosses = Number(ds.losses ?? Math.max(0, totalMatches - totalWins));
    const winRatePct = ds.win_rate_pct !== undefined && ds.win_rate_pct !== null
      ? Number(ds.win_rate_pct)
      : (totalMatches > 0 ? Number(((totalWins / totalMatches) * 100).toFixed(1)) : 0);

    const allDiffHeroes = computeDiffRankedHeroes(ds);
    const tierCounts = { 'S+': 0, 'S': 0, 'A': 0, 'B': 0, 'C': 0 };
    allDiffHeroes.forEach((r) => {
      if (tierCounts[r.tier] !== undefined) tierCounts[r.tier] += 1;
    });

    const ql = metaState.query.trim().toLowerCase();
    let list = allDiffHeroes.filter((r) => {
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

    const sortKey = ['tier', 'wr', 'pr', 'dur'].includes(metaState.sort) ? metaState.sort : 'tier';
    if (sortKey === 'wr') {
      list.sort((a, b) => {
        const aOk = a.games >= 3 ? 1 : 0;
        const bOk = b.games >= 3 ? 1 : 0;
        if (bOk !== aOk) return bOk - aOk;
        if (aOk && bOk && (b.winRate || 0) !== (a.winRate || 0)) return (b.winRate || 0) - (a.winRate || 0);
        if (b.games !== a.games) return b.games - a.games;
        return (b.winRate || 0) - (a.winRate || 0);
      });
    } else if (sortKey === 'pr') {
      list.sort((a, b) => b.pickRate - a.pickRate || b.games - a.games);
    } else if (sortKey === 'dur') {
      list.sort((a, b) => (a.avgClear || 99999) - (b.avgClear || 99999));
    } else {
      list.sort((a, b) => a.rank - b.rank);
    }

    const maxPr = Math.max(15, ...allDiffHeroes.map((x) => x.pickRate || 0));
    const coreItems = (ds.top_items_overall || []).filter((it) => DC.itemById[it.key]).slice(0, 16);
    const comps = Array.isArray(ds.top_comps) ? ds.top_comps : [];

    return `
      <!-- Crystal-Clear Replay-Verified Scope Banner -->
      <section class="mt-scope-banner is-verified">
        <div class="mt-scope-head">
          <div>
            <div class="mt-scope-title">当前统计范围：${DC.esc(scopeLabel)} 录像实证胜负数据（共 ${DC.fmtNum(totalMatches)} 局 · ${DC.fmtNum(totalWins)}胜 / ${DC.fmtNum(totalLosses)}负）</div>
            <p class="mt-scope-note">数据口径：逐局解包 Dota 2 官方录像 <code>m_nCustomGameDifficulty</code> 实证定级，完整收录本难度通关胜局与团灭败局以计算真实通关胜率，绝不混入其他难度</p>
          </div>
          <a href="${DC.esc(lbLink)}" class="btn-gold btn-sm">去榜单看本难度通关战报 →</a>
        </div>

        <div class="mt-scope-kpis">
          <div class="mt-scope-kpi">
            <span class="mt-scope-kpi-l">总实证局数</span>
            <span class="mt-scope-kpi-v text-gold-bright">${DC.fmtNum(totalMatches)} 局</span>
            <span class="mt-scope-kpi-sub">${DC.fmtNum(totalWins)}胜 / ${DC.fmtNum(totalLosses)}负</span>
          </div>
          <div class="mt-scope-kpi">
            <span class="mt-scope-kpi-l">真实通关胜率</span>
            <span class="mt-scope-kpi-v ${diffWrColorClass(winRatePct)}">${winRatePct.toFixed(1)}%</span>
            <span class="mt-scope-kpi-sub">录像胜负实证计算</span>
          </div>
          <div class="mt-scope-kpi">
            <span class="mt-scope-kpi-l">平均通关耗时</span>
            <span class="mt-scope-kpi-v">${ds.avg_clear_sec ? DC.fmtTime(ds.avg_clear_sec) : '—'}</span>
            <span class="mt-scope-kpi-sub">${!ds.avg_clear_sec && ds.avg_duration_sec ? `场均时长 ${DC.fmtTime(ds.avg_duration_sec)}` : '胜局通关均值'}</span>
          </div>
          <div class="mt-scope-kpi">
            <span class="mt-scope-kpi-l">最快通关纪录</span>
            <span class="mt-scope-kpi-v text-gold-bright">
              ${ds.fastest_match_id && ds.fastest_sec
                ? `<a href="#/leaderboard?import=${DC.esc(ds.fastest_match_id)}" style="color:var(--gold-bright);text-decoration:underline">${DC.fmtTime(ds.fastest_sec)}</a>`
                : (ds.fastest_sec ? DC.fmtTime(ds.fastest_sec) : '暂无胜局')}
            </span>
            <span class="mt-scope-kpi-sub">
              ${ds.fastest_match_id
                ? `<button type="button" class="btn-ghost btn-xs" style="padding:2px 6px;font-size:11px;margin-top:2px" data-copy-match="${DC.esc(ds.fastest_match_id)}" title="点击复制完整录像ID">📋 ${DC.esc(ds.fastest_match_id)}</button>`
                : '本难度最速'}
            </span>
          </div>
          <div class="mt-scope-kpi">
            <span class="mt-scope-kpi-l">场均死亡</span>
            <span class="mt-scope-kpi-v text-crimson">${ds.avg_deaths !== undefined && ds.avg_deaths !== null ? Number(ds.avg_deaths).toFixed(1) : '—'}</span>
            <span class="mt-scope-kpi-sub">4人合计死亡</span>
          </div>
          <div class="mt-scope-kpi">
            <span class="mt-scope-kpi-l">平均真Boss伤</span>
            <span class="mt-scope-kpi-v text-cyan">${ds.avg_boss_dmg ? DC.fmtCompact(ds.avg_boss_dmg) : '—'}</span>
            <span class="mt-scope-kpi-sub">${ds.aghanim_count ? `含阿哈利姆 ${DC.fmtNum(ds.aghanim_count)} 次` : '仅计中/终局Boss'}</span>
          </div>
        </div>
      </section>

      <!-- Public Verified Replay IDs (Full 10-digit Match IDs with 1-click Copy) -->
      ${renderMetaReplaysSection(scopeLabel)}

      <!-- This Difficulty's Top Core Items Strip -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <div class="section-kicker">DIFFICULTY-SPECIFIC ITEM META · TOP ${coreItems.length}</div>
            <h2 class="section-title">${DC.esc(scopeLabel)} · 高频核心出装与真实胜率</h2>
            <p class="section-sub">统计该难度每局 4 人阵容的真实成品装备出场率（>100% 表示单局常有多人出装）与真实胜率 · 点击任意装备查看合成树与宝石规则</p>
          </div>
        </div>
        ${coreItems.length ? `
          <div class="mt-core-items-grid">
            ${coreItems.map((ci) => {
              const it = DC.itemById[ci.key];
              if (!it) return '';
              const cPicks = Number(ci.picks || 0);
              const cWins = Number(ci.wins ?? 0);
              const cLosses = Math.max(0, cPicks - cWins);
              const cWr = ci.win_rate_pct !== undefined && ci.win_rate_pct !== null ? Number(ci.win_rate_pct) : null;
              return `
                <button type="button" class="mt-core-item-card" data-open-recipe="${DC.esc(ci.key)}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', ci.key)}>
                  ${it.icon ? `<img src="${DC.esc(it.icon)}" alt="${DC.esc(it.cn)}" loading="lazy">` : ''}
                  <span class="mt-core-item-name">${DC.esc(DC.cleanName(it.cn))}</span>
                  <span class="mt-core-item-rate ${cPicks >= 3 && cWr !== null ? diffWrColorClass(cWr) : ''}">${cPicks >= 3 && cWr !== null ? `胜率 ${cWr.toFixed(1)}%` : `${cWins}胜/${cLosses}负`}</span>
                  <span class="mt-core-item-sub">${Number(ci.per_run_pct || 0).toFixed(0)}%/局 · ${cWins}胜/${cLosses}负</span>
                </button>
              `;
            }).join('')}
          </div>
        ` : `<div class="empty-state">该难度暂无足够出装记录。</div>`}
      </section>

      <!-- This Difficulty's 31-Hero Tier, True Winrate & Popularity Table -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <div class="section-kicker">REPLAY-VERIFIED 31-HERO MATRIX · ${DC.esc(scopeLabel)}</div>
            <h2 class="section-title">${DC.esc(scopeLabel)} · 全 31 英雄真实胜率、出场率与核心出装</h2>
            <p class="section-sub">结合本难度贝叶斯平滑真实胜率与出场率综合分层（样本 &lt; 3 局不强算胜率）· 右侧装备展示本难度 Top 5 核心出装与胜率，点击展开递归合成树</p>
          </div>
          <div class="mt-tier-summary" id="mt-tier-pills" style="margin:0">
            <button type="button" class="pill-tab${metaState.tierFilter === 'all' ? ' is-active' : ''}" data-tier="all">全部 ${allDiffHeroes.length}</button>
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
            <option value="tier"${sortKey === 'tier' ? ' selected' : ''}>排序：综合梯度</option>
            <option value="wr"${sortKey === 'wr' ? ' selected' : ''}>排序：真实胜率</option>
            <option value="pr"${sortKey === 'pr' ? ' selected' : ''}>排序：出场率</option>
            <option value="dur"${sortKey === 'dur' ? ' selected' : ''}>排序：最快均时</option>
          </select>
          <input type="search" id="mt-search-input" class="dc-input" style="flex:1 1 160px;min-width:140px"
            placeholder="搜英雄或简称（军团 / 火星 / 火枪）…" value="${DC.esc(metaState.query)}">
        </div>

        <div class="mt-hero-rows">
          ${list.length ? list.map((r) => {
            const h = r.hero;
            const attr = DC.ATTR_META[h.primary_attr] || DC.ATTR_META.all;
            const hasReliableWr = r.games >= 3 && r.winRate !== null;
            const wrBarFill = hasReliableWr ? Math.max(6, Math.min(100, r.winRate)) : 0;
            const wrCls = hasReliableWr ? diffWrColorClass(r.winRate) : 'text-muted';
            const wrBarGrad = wrCls === 'hm-wr-high'
              ? 'linear-gradient(90deg,#10b981,#34d399)'
              : wrCls === 'hm-wr-mid'
                ? 'linear-gradient(90deg,#d99b26,#f7dc94)'
                : 'linear-gradient(90deg,#b91c1c,#ff5c70)';
            const prBarFill = r.pickRate > 0 ? Math.max(6, Math.min(100, (r.pickRate / maxPr) * 100)) : 0;
            const top5 = (r.topItems || []).filter((ti) => DC.itemById[ti.key]).slice(0, 5);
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
                  ${hasReliableWr ? `
                    <div class="mt-metric-val ${wrCls}">${r.winRate.toFixed(1)}%</div>
                    <div class="progress-bar"><div class="progress-fill" style="width:${wrBarFill.toFixed(0)}%;background:${wrBarGrad}"></div></div>
                    <div class="mt-metric-sub">真实胜率 · ${r.wins}胜/${r.losses}负</div>
                  ` : `
                    <div class="mt-metric-val"><span class="text-muted" style="font-size:13px">样本${r.games}局</span></div>
                    <div class="mt-metric-sub">${r.games > 0 ? `${r.wins}胜/${r.losses}负` : '本难度暂无记录'}</div>
                  `}
                </div>
                <div class="mt-metric-box">
                  <div class="mt-metric-val text-gold-bright">${r.pickRate.toFixed(1)}%</div>
                  <div class="progress-bar"><div class="progress-fill" style="width:${prBarFill.toFixed(0)}%;background:linear-gradient(90deg,#b8861e,#f7dc94)"></div></div>
                  <div class="mt-metric-sub">${r.games} 场 (${r.wins}胜/${r.losses}负)</div>
                </div>
                <div class="mt-metric-box">
                  <div class="mt-metric-val" style="font-size:13.5px">${r.avgClear ? DC.fmtTime(r.avgClear) : '—'}</div>
                  <div class="mt-metric-sub">死 ${r.avgDeaths !== null ? r.avgDeaths.toFixed(1) : '—'}</div>
                </div>
                <div class="mt-items-strip">
                  ${top5.length ? top5.map((ti) => {
                    const it = DC.itemById[ti.key];
                    if (!it) return '';
                    const tPicks = Number(ti.picks || 0);
                    const tWr = ti.win_rate_pct !== undefined && ti.win_rate_pct !== null ? Number(ti.win_rate_pct) : null;
                    const ipr = normPct(ti.pickrate);
                    return `
                      <button type="button" class="mt-item-pill" data-open-recipe="${DC.esc(ti.key)}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', ti.key)}>
                        ${it.icon ? `<img src="${DC.esc(it.icon)}" alt="${DC.esc(it.cn)}" loading="lazy">` : ''}
                        ${tPicks >= 3 && tWr !== null
                          ? `<span class="mt-item-wr ${diffWrColorClass(tWr)}">${tWr.toFixed(0)}%胜</span><span class="mt-item-pr">${ipr !== null ? `${ipr.toFixed(0)}%选` : `${tPicks}次`}</span>`
                          : `<span class="mt-item-pr" style="color:var(--gold-bright)">${ipr !== null ? `${ipr.toFixed(0)}%选` : `${tPicks}次`}</span>`}
                      </button>
                    `;
                  }).join('') : `<span class="text-muted" style="font-size:12px">${r.games ? '暂无出装明细' : '本难度暂无实证记录'}</span>`}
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

      <!-- This Difficulty's Top 4-Hero Comps -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <div class="section-kicker">VERIFIED 4-HERO SQUADS · ${DC.esc(scopeLabel)}</div>
            <h2 class="section-title">${DC.esc(scopeLabel)} · 实证 4 人阵容与真实胜率</h2>
            <p class="section-sub">全部来自「${DC.esc(scopeLabel)}」真实录像胜负统计 · 一键载入「4人配阵」自动检查 10 件高难保命/光环装商店池覆盖</p>
          </div>
          <a href="${DC.esc(lbLink)}" class="btn-ghost btn-sm">查看本难度完整战报 →</a>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:54px">排名</th>
                <th>4 人实战阵容（悬停看英雄 / 点击直达）</th>
                <th>实证场次 (胜/负)</th>
                <th>真实胜率</th>
                <th>平均通关时长</th>
                <th>最快纪录</th>
                <th style="text-align:right">配阵协同分析</th>
              </tr>
            </thead>
            <tbody>
              ${comps.length ? comps.map((c, idx) => {
                const slugs = (c.slugs || (c.hero_ids || []).map((id) => DC.HERO_ID_TO_SLUG[id])).filter((s) => DC.heroBySlug[s]);
                const cGames = Number(c.games ?? c.run_count ?? 0);
                const cWins = Number(c.wins ?? c.run_count ?? 0);
                const cLosses = Number(c.losses ?? Math.max(0, cGames - cWins));
                const cWr = c.win_rate_pct !== undefined && c.win_rate_pct !== null
                  ? Number(c.win_rate_pct)
                  : (cGames > 0 ? Number(((cWins / cGames) * 100).toFixed(1)) : null);
                const cWrCls = cWr !== null ? diffWrColorClass(cWr) : 'text-dim';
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
                      <div style="font-weight:700">${DC.fmtNum(cGames)} 局</div>
                      <div class="text-muted" style="font-size:11px">${DC.fmtNum(cWins)}胜 / ${DC.fmtNum(cLosses)}负 · 占 ${Number(c.share_pct || 0).toFixed(1)}%</div>
                    </td>
                    <td style="min-width:110px">
                      <span class="mt-wr-pill ${cWrCls}">${cWr !== null ? `${cWr.toFixed(1)}%` : '—'}</span>
                    </td>
                    <td><strong>${c.avg_clear_sec ? DC.fmtTime(c.avg_clear_sec) : '—'}</strong></td>
                    <td>
                      ${c.fastest_match_id && c.fastest_sec
                        ? `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><a href="#/leaderboard?import=${DC.esc(c.fastest_match_id)}" class="text-gold-bright" style="font-weight:700;text-decoration:underline">${DC.fmtTime(c.fastest_sec)}</a><button type="button" class="btn-ghost btn-xs" style="padding:2px 6px;font-size:11px" data-copy-match="${DC.esc(c.fastest_match_id)}" title="复制录像ID ${DC.esc(c.fastest_match_id)}">📋 ${DC.esc(c.fastest_match_id)}</button></div>`
                        : `<strong>${c.fastest_sec ? DC.fmtTime(c.fastest_sec) : '—'}</strong>`}
                    </td>
                    <td style="text-align:right">
                      <button type="button" class="btn-gold btn-xs" data-load-comp="${DC.esc(slugs.join(','))}">载入 4 人配阵 →</button>
                    </td>
                  </tr>
                `;
              }).join('') : `<tr><td colspan="7" style="text-align:center;padding:28px" class="text-dim">该难度暂无多局重复阵容样本。</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  // --------------------------------------------------------------------------
  // Meta Sub-Renderer B: Global Mixed (8.595M OpenDota Public Pool) Body
  // --------------------------------------------------------------------------
  function renderGlobalMixedBody(meta) {
    const gs = (meta && meta.global_stats) || null;
    const trend = (meta && meta.daily_trend) || [];
    const split = (meta && meta.daily_trend_split) || (meta && meta.global_all_diff && meta.global_all_diff.daily_trend_split) || null;
    const preEra = split && split.pre_patch ? split.pre_patch : null;
    const postEra = split && split.post_patch ? split.post_patch : null;
    const comps = (meta && meta.comp_meta) || [];
    const speedruns = (meta && meta.speedruns) || [];

    const allRanked = computeRankedHeroes();
    const tierCounts = { 'S+': 0, 'S': 0, 'A': 0, 'B': 0, 'C': 0 };
    allRanked.forEach((r) => { tierCounts[r.tier] = (tierCounts[r.tier] || 0) + 1; });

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

    const sortKey = ['tier', 'wr', 'pr', 'dur'].includes(metaState.sort) ? metaState.sort : 'tier';
    if (sortKey === 'tier') {
      list.sort((a, b) => a.compositeRank - b.compositeRank);
    } else if (sortKey === 'wr') {
      list.sort((a, b) => (b.wr || 0) - (a.wr || 0));
    } else if (sortKey === 'pr') {
      list.sort((a, b) => (b.pr || 0) - (a.pr || 0));
    } else if (sortKey === 'dur') {
      list.sort((a, b) => (a.avgDur || 99999) - (b.avgDur || 99999));
    }

    const sortedComps = comps.slice().sort((a, b) => {
      if (metaState.compSort === 'matches') return Number(b.matches || 0) - Number(a.matches || 0);
      if (metaState.compSort === 'dur') return Number(a.avg_win_duration || 99999) - Number(b.avg_win_duration || 99999);
      return Number(b.winrate || 0) - Number(a.winrate || 0);
    });

    const minWrBar = 20;
    const maxWrBar = Math.max(42, ...allRanked.map((x) => x.wr || 35));

    return `
      <!-- Crystal-Clear Amber Transparency Banner -->
      <section class="mt-scope-banner is-mixed">
        <div class="mt-scope-head">
          <div>
            <div class="mt-scope-title">⚠️ 全服全难度混合大盘（近 7 日共 ${gs ? DC.fmtCompact(gs.total_matches) : '859.5万'} 局 · 含胜负双方）</div>
            <p class="mt-scope-note">
              <strong>数据口径说明：</strong>本视图为 OpenDota 全服公开大盘（无上限全难度混合，含胜负双方）。因 OpenDota 公开列表不含单局难度字段，无法按单难度拆分胜率；如需查看具体「难几」的通关英雄与出装，请点上方切换「难1–难3」「难4–难5」「难6–难9」「难10+」或单个难度。
            </p>
          </div>
          <button type="button" class="btn-gold btn-sm" data-pick-bucket="6-9">切回 难6–难9 精确分层 →</button>
        </div>
      </section>

      <!-- Era / Rolling 7-Day Summary Cards -->
      ${(() => {
        const hasPre = preEra && Number(preEra.total_matches || 0) > 0;
        const latestDay = trend.length ? trend[trend.length - 1] : null;
        const prevFullDay = trend.length >= 2 ? trend[trend.length - 2] : null;
        if (hasPre && postEra) {
          return `
            <div class="mt-era-grid">
              <div class="mt-era-card is-pre">
                <div class="flex-between">
                  <span class="tag-pill text-gold">${DC.esc(preEra.label || '12/06–12/09 · 仅开放难1–难5')}</span>
                  <span class="text-muted" style="font-size:11.5px">${(preEra.days || []).length} 天汇总</span>
                </div>
                <div class="mt-era-nums">
                  <span class="mt-era-big text-gold-bright">${DC.fmtCompact(preEra.total_matches)} 局</span>
                  <span class="hm-wr-val hm-wr-high" style="font-size:18px">通关率 ${Number(preEra.clear_rate || 0).toFixed(1)}%</span>
                  <span class="text-muted" style="font-size:12px">累计通关 ${DC.fmtCompact(preEra.total_wins)}</span>
                </div>
              </div>
              <div class="mt-era-card is-post">
                <div class="flex-between">
                  <span class="tag-pill text-crimson">${DC.esc(postEra.label || '12/10+ · 开放难6+ 无上限全难度混合')}</span>
                  <span class="text-muted" style="font-size:11.5px">${(postEra.days || []).length} 天汇总</span>
                </div>
                <div class="mt-era-nums">
                  <span class="mt-era-big" style="color:#ff8a9a">${DC.fmtCompact(postEra.total_matches)} 局</span>
                  <span class="hm-wr-val hm-wr-low" style="font-size:18px">通关率 ${Number(postEra.clear_rate || 0).toFixed(1)}%</span>
                  <span class="text-muted" style="font-size:12px">累计通关 ${DC.fmtCompact(postEra.total_wins)}</span>
                </div>
              </div>
            </div>
          `;
        }
        if (postEra && Number(postEra.total_matches || 0) > 0) {
          return `
            <div class="mt-era-grid">
              <div class="mt-era-card is-post">
                <div class="flex-between">
                  <span class="tag-pill text-crimson">近 7 日全服大盘 · 开放难6+ 全难度混合</span>
                  <span class="text-muted" style="font-size:11.5px">${(postEra.days || []).length} 天汇总</span>
                </div>
                <div class="mt-era-nums">
                  <span class="mt-era-big" style="color:#ff8a9a">${DC.fmtCompact(postEra.total_matches)} 局</span>
                  <span class="hm-wr-val hm-wr-mid" style="font-size:18px">通关率 ${Number(postEra.clear_rate || 0).toFixed(1)}%</span>
                  <span class="text-muted" style="font-size:12px">累计通关 ${DC.fmtCompact(postEra.total_wins)}</span>
                </div>
              </div>
              ${prevFullDay ? `
                <div class="mt-era-card is-pre">
                  <div class="flex-between">
                    <span class="tag-pill text-gold">最近完整日（${DC.esc(String(prevFullDay.day || '').slice(5))}）</span>
                    ${latestDay ? `<span class="text-muted" style="font-size:11.5px">今日实时 ${DC.fmtCompact(latestDay.matches)} 局</span>` : ''}
                  </div>
                  <div class="mt-era-nums">
                    <span class="mt-era-big text-gold-bright">${DC.fmtCompact(prevFullDay.matches)} 局</span>
                    <span class="hm-wr-val hm-wr-high" style="font-size:18px">通关率 ${Number(prevFullDay.winrate || 0).toFixed(1)}%</span>
                    <span class="text-muted" style="font-size:12px">单日通关 ${DC.fmtCompact(prevFullDay.wins)}</span>
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }
        return '';
      })()}

      <!-- 7-Day Global Clear Rate Trend Chart -->
      <section class="theater-frame mt-trend-card">
        <div class="flex-between" style="flex-wrap:wrap;gap:10px">
          <div>
            <h2 class="display-title" style="font-size:18px;color:var(--gold-bright)">近 7 日全服对局热度与全难度混合通关率走势</h2>
            <p class="text-dim" style="margin:3px 0 0;font-size:12.5px">每日持续追踪 OpenDota 全服公开对局量与全难度混合通关率变化（含胜负双方，每小时自动刷新）</p>
          </div>
          <div class="mt-legend" style="margin:0">
            <span><i class="mt-legend-dot" style="background:#c084fc"></i>日对局量</span>
            ${preEra && Number(preEra.total_matches || 0) > 0 ? '<span><i class="mt-legend-dot" style="background:#f7dc94"></i>12/10前（仅难1–难5）</span>' : ''}
            <span><i class="mt-legend-dot" style="background:#ff5c70"></i>12/10后（全难度无上限混合）</span>
          </div>
        </div>
        <div class="mt-svg-wrap">
          ${renderTrendSvg(trend)}
        </div>
      </section>

      <!-- 300k Mixed Hero WR/PR Table -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <div class="section-kicker">300,000+ MIXED WIN/LOSS HERO MATRIX · ALL DIFFICULTIES</div>
            <h2 class="section-title">全服全难度混合 · 31 英雄胜率梯度与核心出装</h2>
            <p class="section-sub">样本口径：全难度混合胜负（不设难度上限），综合梯度结合「混合胜率 72% + 对数出场率 28%」· 点击装备图标展开递归合成树</p>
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
            <option value="tier"${sortKey === 'tier' ? ' selected' : ''}>排序：综合梯度</option>
            <option value="wr"${sortKey === 'wr' ? ' selected' : ''}>排序：混合胜率</option>
            <option value="pr"${sortKey === 'pr' ? ' selected' : ''}>排序：出场率</option>
            <option value="dur"${sortKey === 'dur' ? ' selected' : ''}>排序：最快均时</option>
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
                  <div class="mt-metric-sub">全难度混合胜率</div>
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

      <!-- Top 20 4-Hero Mixed Comps Table -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <div class="section-kicker">400,000+ SQUAD TELEMETRY · ALL DIFFICULTIES MIXED</div>
            <h2 class="section-title">全服全难度混合 · 热门 4 人开黑阵容 Top 20</h2>
            <p class="section-sub">全难度混合 4 人阵容胜率排行 · 一键载入「4人配阵」自动检查 10 件高难保命/光环装商店池覆盖</p>
          </div>
          <div class="pill-tabs" id="mt-comp-sort">
            <button type="button" class="pill-tab${metaState.compSort === 'wr' ? ' is-active' : ''}" data-csort="wr">按混合胜率</button>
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
                <th>混合胜率</th>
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
                      <button type="button" class="btn-gold btn-xs" data-load-comp="${DC.esc(slugs.join(','))}">载入 4 人配阵 →</button>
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
            <p class="section-sub">经 Valve 对局校验的最速 4 人通关记录 · 支持一键复制 Match ID 或直达排行榜导入详细战报</p>
          </div>
          <a href="#/leaderboard" class="btn-ghost btn-sm">前往完整排行榜 →</a>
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
                  <button type="button" class="btn-ghost btn-xs tabular" data-copy-match="${DC.esc(sr.match_id)}" title="复制完整录像ID ${DC.esc(sr.match_id)}">📋 ${DC.esc(sr.match_id)}</button>
                  <a href="#/leaderboard?import=${DC.esc(sr.match_id)}" class="btn-gold btn-xs">战报 →</a>
                </div>
              </div>
            `;
          }).join('') : `<div class="empty-state" style="grid-column:1/-1">正在拉取全服最速通关纪录…</div>`}
        </div>
      </section>
    `;
  }

  // --------------------------------------------------------------------------
  // VIEW 2: Per-Difficulty Meta & Global Telemetry (#/meta)
  // --------------------------------------------------------------------------
  function renderMeta(container, params = {}) {
    injectStyles();

    // Honor incoming URL params (#/meta?bucket=6-9 or #/meta?diff=8) when route params change
    const paramSig = `${params.bucket || ''}|${params.diff || ''}`;
    if (paramSig !== metaState._lastRouteParams) {
      metaState._lastRouteParams = paramSig;
      if (params.diff && /^\d+$/.test(String(params.diff).trim())) {
        metaState.mode = 'exact';
        metaState.exactDiff = String(params.diff).trim();
      } else if (params.bucket) {
        const nb = normalizeBucketParam(params.bucket);
        if (nb) {
          metaState.mode = 'bucket';
          metaState.bucket = nb;
          metaState.exactDiff = null;
        }
      }
    }

    const meta = DC.meta;
    const gs = (meta && meta.global_stats) || null;
    const vp = (meta && meta.verified_progress) || null;
    const bd = (meta && meta.by_difficulty) || null;
    const buckets = (bd && bd.buckets) || {};
    const byExact = (bd && bd.by_exact) || {};
    const countsByBucket = (vp && vp.counts_by_bucket) || (bd && bd.counts_by_bucket) || {};
    const countsByDiff = (vp && vp.counts_by_diff) || (bd && bd.counts_by_diff) || {};
    const verifiedTotal = Number((vp && vp.total_matches) ?? (bd && bd.total_matches) ?? (bd && bd.verified_total) ?? (meta && meta.d1_counts && meta.d1_counts.verified_matches) ?? 1140);
    const verifiedWins = Number((vp && vp.total_wins) ?? (bd && bd.total_wins) ?? (meta && meta.d1_counts && meta.d1_counts.verified_wins) ?? 888);
    const verifiedLosses = Number((vp && vp.total_losses) ?? (bd && bd.total_losses) ?? (meta && meta.d1_counts && meta.d1_counts.verified_losses) ?? 252);
    const maxDiff = Number((vp && vp.max_difficulty) ?? (bd && bd.max_difficulty) ?? (meta && meta.d1_counts && meta.d1_counts.max_difficulty) ?? 21);

    const exactKeys = Array.from(new Set([...Object.keys(byExact), ...Object.keys(countsByDiff)]))
      .filter((k) => Number(k) > 0)
      .sort((a, b) => Number(a) - Number(b));

    // If an exact difficulty was requested and isn't in DC.meta.by_difficulty.by_exact yet, lazy-load it (~15KB)!
    const isMixed = metaState.mode === 'bucket' && metaState.bucket === 'global_mixed';
    if (!isMixed && metaState.mode === 'exact' && metaState.exactDiff && bd && !byExact[metaState.exactDiff]) {
      const reqDiff = String(metaState.exactDiff);
      if (!metaState._exactLoading) metaState._exactLoading = {};
      if (!metaState._exactLoading[reqDiff]) {
        metaState._exactLoading[reqDiff] = true;
        DC.apiGet(`/api/meta/exact?diff=${encodeURIComponent(reqDiff)}`, 12000)
          .then((res) => {
            if (DC.meta && DC.meta.by_difficulty) {
              if (!DC.meta.by_difficulty.by_exact) DC.meta.by_difficulty.by_exact = {};
              DC.meta.by_difficulty.by_exact[reqDiff] = (res && res.data) || { total_matches: 0, heroes: [], items: [] };
              if (DC.state.route === 'meta') DC.rerenderCurrentView();
            }
          })
          .catch(() => {})
          .finally(() => {
            if (metaState._exactLoading) delete metaState._exactLoading[reqDiff];
          });
      }
    }
    const activeDataset = isMixed
      ? null
      : metaState.mode === 'exact' && metaState.exactDiff
        ? (byExact[metaState.exactDiff] || null)
        : (buckets[metaState.bucket] || null);

    const activeScopeLabel = metaState.mode === 'exact' && metaState.exactDiff
      ? `难${metaState.exactDiff}`
      : (BUCKET_META[metaState.bucket] ? BUCKET_META[metaState.bucket].label : '难6–难9');

    const activeLbLink = metaState.mode === 'exact' && metaState.exactDiff
      ? `#/leaderboard?diff=${encodeURIComponent(metaState.exactDiff)}`
      : (metaState.bucket && metaState.bucket !== 'verified_all' && metaState.bucket !== 'global_mixed')
        ? `#/leaderboard?diff_bucket=${encodeURIComponent(metaState.bucket)}`
        : '#/leaderboard';

    // 4-Column Quick Comparison Cards
    const compareDefs = [
      { key: '1-3', title: '难1–难3', extra: '' },
      { key: '4-5', title: '难4–难5', extra: '' },
      { key: '6-9', title: '难6–难9', extra: '' },
      { key: '10+', title: '难10+', extra: ` · 最高难${maxDiff}`, extreme: true },
    ];

    container.innerHTML = `
      <!-- Page Header -->
      <div class="section-head">
        <div>
          <div class="section-kicker">DIFFICULTY-CLASSIFIED META ENGINE · REPLAY-VERIFIED & GLOBAL TELEMETRY</div>
          <h1 class="section-title">分难度大数据与 31 英雄实战图谱</h1>
          <p class="section-sub">严格按 Dota 2 官方录像精确难度（不设上限 · 实时已收录至 难${maxDiff}）分层统计真实胜率、出场率、核心出装与 4 人阵容，绝不混入其他难度；同时保留 859.5 万局全服大盘走势</p>
        </div>
        <div class="flex-wrap">
          <span class="stat-chip text-emerald">🎬 录像实证 ${DC.fmtNum(verifiedTotal)} 局（${DC.fmtNum(verifiedWins)}胜/${DC.fmtNum(verifiedLosses)}负 · 最高难${maxDiff}）</span>
          ${gs ? `<span class="stat-chip text-gold">📊 7日全服 ${DC.fmtCompact(gs.total_matches)}</span>` : ''}
          ${meta && meta.updated_at ? `<span class="tag-pill">更新：${DC.timeAgo(meta.updated_at)}</span>` : '<span class="tag-pill text-amber">实时数据同步中…</span>'}
        </div>
      </div>

      <!-- 100k Replay-Verified Database Auto-Growth Progress Bar -->
      ${render100kProgressBar(meta, true)}

      <!-- 1. 4-Column "各难度实战速览对比卡" -->
      <div class="mt-compare-grid" id="mt-compare-grid">
        ${compareDefs.map((cd) => {
          const b = buckets[cd.key] || null;
          const isActive = metaState.mode === 'bucket' && metaState.bucket === cd.key;
          const bTotal = b ? Number(b.total_matches ?? b.run_count ?? 0) : 0;
          const bWins = b ? Number(b.wins ?? b.run_count ?? 0) : 0;
          const bLosses = b ? Number(b.losses ?? Math.max(0, bTotal - bWins)) : 0;
          const bWr = b && b.win_rate_pct !== undefined && b.win_rate_pct !== null
            ? Number(b.win_rate_pct)
            : (bTotal > 0 ? Number(((bWins / bTotal) * 100).toFixed(1)) : null);
          const top3 = b && Array.isArray(b.heroes)
            ? b.heroes.slice().sort((x, y) => Number(y.games ?? y.picks ?? 0) - Number(x.games ?? x.picks ?? 0)).slice(0, 3)
            : [];
          return `
            <button type="button" class="mt-compare-card${isActive ? ' is-active' : ''}${cd.extreme ? ' is-extreme' : ''}" data-pick-bucket="${DC.esc(cd.key)}">
              <div class="mt-compare-head">
                <span class="mt-compare-title">${DC.esc(cd.title)}</span>
                ${bWr !== null
                  ? `<span class="mt-wr-pill ${diffWrColorClass(bWr)}">真实胜率 ${bWr.toFixed(1)}%</span>`
                  : `<span class="mt-compare-count">同步中…</span>`}
              </div>
              <div class="mt-compare-wl-row">
                <span><strong style="color:var(--text)">${b ? `${DC.fmtNum(bTotal)} 局` : '—'}</strong> (${DC.fmtNum(bWins)}胜 / ${DC.fmtNum(bLosses)}负)${DC.esc(cd.extra)}</span>
              </div>
              <div class="mt-compare-stats">
                <span>均时 <strong>${b && b.avg_clear_sec ? DC.fmtTime(b.avg_clear_sec) : '—'}</strong></span>
                <span>场均死亡 <strong>${b && b.avg_deaths !== undefined ? Number(b.avg_deaths).toFixed(1) : '—'}</strong></span>
              </div>
              <div class="mt-compare-heroes">
                ${top3.length ? top3.map((dh) => {
                  const slug = dh.slug || DC.HERO_ID_TO_SLUG[Number(dh.hero_id)];
                  const h = DC.heroBySlug[slug];
                  if (!h) return '';
                  return `
                    <span class="mt-compare-hero-chip" ${DC.tipAttrs('hero', slug)}>
                      <img src="${DC.esc(h.vert_icon || h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy">
                      <span>${Number(dh.pick_rate_pct || 0).toFixed(0)}%</span>
                    </span>
                  `;
                }).join('') : '<span class="text-muted" style="font-size:11px">载入热门英雄…</span>'}
              </div>
            </button>
          `;
        }).join('')}
      </div>

      <!-- 2. Prominent 2-Row Difficulty Classification Selector Bar -->
      <div class="mt-selector-panel">
        <div class="mt-sel-row" id="mt-bucket-bar">
          <span class="mt-sel-label">🎯 难度分区</span>
          <button type="button" class="mt-bucket-btn${metaState.mode === 'bucket' && metaState.bucket === '6-9' ? ' is-active' : ''}" data-pick-bucket="6-9">
            难6–难9 (${DC.fmtNum(countsByBucket['6-9'] ?? (buckets['6-9'] && buckets['6-9'].total_matches) ?? 0)}局)
          </button>
          <button type="button" class="mt-bucket-btn${metaState.mode === 'bucket' && metaState.bucket === '10+' ? ' is-active' : ''}" data-pick-bucket="10+">
            难10+ (${DC.fmtNum(countsByBucket['10+'] ?? (buckets['10+'] && buckets['10+'].total_matches) ?? 0)}局)
          </button>
          <button type="button" class="mt-bucket-btn${metaState.mode === 'bucket' && metaState.bucket === '4-5' ? ' is-active' : ''}" data-pick-bucket="4-5">
            难4–难5 (${DC.fmtNum(countsByBucket['4-5'] ?? (buckets['4-5'] && buckets['4-5'].total_matches) ?? 0)}局)
          </button>
          <button type="button" class="mt-bucket-btn${metaState.mode === 'bucket' && metaState.bucket === '1-3' ? ' is-active' : ''}" data-pick-bucket="1-3">
            难1–难3 (${DC.fmtNum(countsByBucket['1-3'] ?? (buckets['1-3'] && buckets['1-3'].total_matches) ?? 0)}局)
          </button>
          <button type="button" class="mt-bucket-btn${metaState.mode === 'bucket' && metaState.bucket === 'verified_all' ? ' is-active' : ''}" data-pick-bucket="verified_all">
            全部录像定级 (${DC.fmtNum(countsByBucket.verified_all ?? verifiedTotal)}局)
          </button>
          <button type="button" class="mt-bucket-btn is-mixed${isMixed ? ' is-active' : ''}" data-pick-bucket="global_mixed">
            全服全难度混合 (${gs ? DC.fmtCompact(gs.total_matches) : '859.5万'}局 · 含胜负)
          </button>
        </div>

        <div class="mt-sel-row" id="mt-exact-bar">
          <span class="mt-sel-label">🔬 单难度精筛</span>
          ${exactKeys.length ? exactKeys.map((dk) => {
            const ex = byExact[dk] || null;
            const cnt = Number(countsByDiff[dk] ?? (ex && (ex.total_matches ?? ex.run_count)) ?? 0);
            const exWins = ex ? Number(ex.wins ?? ex.run_count ?? 0) : 0;
            const exLosses = ex ? Number(ex.losses ?? Math.max(0, cnt - exWins)) : 0;
            const exWr = ex && ex.win_rate_pct !== undefined && ex.win_rate_pct !== null ? Number(ex.win_rate_pct) : null;
            const isActive = metaState.mode === 'exact' && String(metaState.exactDiff) === String(dk);
            const tip = ex ? `难${dk}：共 ${cnt} 局 (${exWins}胜/${exLosses}负${exWr !== null ? ` · 真实胜率 ${exWr.toFixed(1)}%` : ''})` : `难${dk} (${cnt}局)`;
            return `
              <button type="button" class="mt-exact-btn${isActive ? ' is-active' : ''}" data-pick-diff="${DC.esc(dk)}" title="${DC.esc(tip)}">
                难${DC.esc(dk)} (${cnt})
              </button>
            `;
          }).join('') : '<span class="text-muted" style="font-size:12px">正在加载单难度实证列表…</span>'}
        </div>
      </div>

      <!-- 3. Active Dataset View -->
      ${isMixed
        ? renderGlobalMixedBody(meta)
        : renderVerifiedDifficultyBody(activeDataset, activeScopeLabel, activeLbLink)}

      <!-- 4. Deep Replay Insights: Wipe Stages & Event NPC Affix Win Rates -->
      ${renderDeepReplayInsights()}
    `;

    // Bind Deep Insights Tier Switcher
    const deepTabs = container.querySelector('#mt-deep-tabs');
    if (deepTabs) {
      deepTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-itier]');
        if (!btn) return;
        metaState.insightTier = btn.getAttribute('data-itier') || 'd10';
        renderMeta(container, params);
      });
    }

    // Trigger lazy-loaded per-difficulty Replay IDs list (cached per scope key)
    if (!isMixed) {
      ensureMetaReplaysLoaded(container, params);
    }

    // Bind Replay Result Filter Tabs
    const repTabs = container.querySelector('#mt-replay-result-tabs');
    if (repTabs) {
      repTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-replay-res]');
        if (!btn) return;
        metaState.replayResult = btn.getAttribute('data-replay-res') || 'all';
        renderMeta(container, params);
      });
    }

    // Bind Difficulty Selector Events (4-Card Strip + Bucket Bar + Exact Bar + Banner switchers)
    container.querySelectorAll('[data-pick-bucket]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bk = normalizeBucketParam(btn.getAttribute('data-pick-bucket'));
        if (!bk) return;
        metaState.mode = 'bucket';
        metaState.bucket = bk;
        metaState.exactDiff = null;
        metaState.tierFilter = 'all';
        syncMetaHashSilently();
        renderMeta(container, { bucket: bk });
      });
    });

    container.querySelectorAll('[data-pick-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dk = btn.getAttribute('data-pick-diff');
        if (!dk) return;
        metaState.mode = 'exact';
        metaState.exactDiff = String(dk);
        metaState.tierFilter = 'all';
        syncMetaHashSilently();
        renderMeta(container, { diff: dk });
      });
    });

    // Bind Filter & Sort Events
    const roleTabs = container.querySelector('#mt-role-tabs');
    if (roleTabs) {
      roleTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-role]');
        if (!btn) return;
        metaState.role = btn.getAttribute('data-role') || 'all';
        renderMeta(container, params);
      });
    }
    const unlockTabs = container.querySelector('#mt-unlock-tabs');
    if (unlockTabs) {
      unlockTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-unlock]');
        if (!btn) return;
        metaState.unlock = btn.getAttribute('data-unlock') || 'all';
        renderMeta(container, params);
      });
    }
    const tierPills = container.querySelector('#mt-tier-pills');
    if (tierPills) {
      tierPills.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tier]');
        if (!btn) return;
        metaState.tierFilter = btn.getAttribute('data-tier') || 'all';
        renderMeta(container, params);
      });
    }
    const sortSel = container.querySelector('#mt-sort-select');
    if (sortSel) {
      sortSel.addEventListener('change', () => {
        metaState.sort = sortSel.value;
        renderMeta(container, params);
      });
    }
    const searchInput = container.querySelector('#mt-search-input');
    if (searchInput) {
      DC.bindImeInput(searchInput, () => {
        metaState.query = searchInput.value;
        const pos = searchInput.selectionStart;
        renderMeta(container, params);
        const nextInput = container.querySelector('#mt-search-input');
        if (nextInput) {
          nextInput.focus();
          if (pos !== null) {
            try { nextInput.setSelectionRange(pos, pos); } catch { /* ignore */ }
          }
        }
      });
    }
    const compSort = container.querySelector('#mt-comp-sort');
    if (compSort) {
      compSort.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-csort]');
        if (!btn) return;
        metaState.compSort = btn.getAttribute('data-csort') || 'wr';
        renderMeta(container, params);
      });
    }

    container.querySelectorAll('[data-load-comp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slugs = (btn.getAttribute('data-load-comp') || '').split(',').filter(Boolean);
        loadCompAndNavigate(slugs);
      });
    });

    container.querySelectorAll('[data-open-build]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mid = btn.getAttribute('data-open-build');
        if (!mid) return;
        const metaInfo = {
          difficulty: Number(btn.getAttribute('data-build-diff') || 0),
          win: btn.getAttribute('data-build-win') === '1',
          duration_str: btn.getAttribute('data-build-dur') || '',
        };
        if (typeof DC.openReplayBuildModal === 'function') {
          DC.openReplayBuildModal(mid, metaInfo);
        } else {
          DC.navigate(`#/leaderboard?import=${encodeURIComponent(mid)}`);
        }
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
    window.addEventListener('dc:hero-guides-ready', () => {
      if (DC.state.route === 'meta') {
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
