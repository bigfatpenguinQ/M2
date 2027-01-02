/* ============================================================================
   Dota 2 Midway of Madness — World & Encyclopedia Views
   Registers: 'boss' (#/boss, #/stages), 'upgrades' (#/upgrades), 'catalog' (#/catalog, #/shop, #/patch)
   dota2midway.site · js/views_world_encyclopedia.js
   ============================================================================ */
(function () {
  'use strict';

  const DC = window.DC;
  if (!DC) return;

  // ==========================================================================
  // 0. Scoped View Styles (injected once, strictly using theater.css variables)
  // ==========================================================================
  function injectWorldStyles() {
    if (document.getElementById('dc-style-world')) return;
    const style = document.createElement('style');
    style.id = 'dc-style-world';
    style.textContent = `
      /* --- Shared World / Encyclopedia Layouts --- */
      .we-head-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 14px;
        margin-bottom: 16px;
      }
      .we-pagination {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-top: 18px;
        padding: 12px 16px;
        border-radius: var(--radius-md);
        background: rgba(26, 18, 40, 0.78);
        border: 1px solid var(--border);
      }
      .we-page-info {
        font-size: 12.5px;
        color: var(--text-dim);
        font-variant-numeric: tabular-nums;
      }
      .we-page-btns {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      /* --- BOSS VIEW: Selector Strip & 2K Arena Hero Stage --- */
      .boss-strip {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
        gap: 10px;
        margin-bottom: 18px;
      }
      .boss-pick {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        border-radius: var(--radius-sm);
        background: rgba(26, 18, 40, 0.86);
        border: 1px solid var(--border);
        text-align: left;
        transition: transform 0.18s var(--ease-out), border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
        min-width: 0;
      }
      .boss-pick:hover {
        transform: translateY(-2px);
        border-color: var(--border-strong);
        background: rgba(35, 24, 54, 0.94);
      }
      .boss-pick.is-active {
        border-color: var(--gold-bright);
        background: linear-gradient(135deg, rgba(64, 42, 22, 0.72), rgba(28, 19, 44, 0.96));
        box-shadow: 0 0 0 1px rgba(247, 220, 148, 0.55), var(--shadow-gold-glow);
      }
      .boss-pick img {
        width: 42px;
        height: 42px;
        border-radius: 8px;
        object-fit: cover;
        flex-shrink: 0;
        border: 1px solid rgba(229, 193, 107, 0.35);
        background: var(--bg-elev);
      }
      .boss-pick-meta {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .boss-pick-name {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .boss-role-tag {
        display: inline-flex;
        align-items: center;
        width: fit-content;
        padding: 1px 6px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 700;
        border: 1px solid transparent;
      }
      .boss-role-final  { color: var(--gold-bright); background: var(--gold-soft); border-color: rgba(229, 193, 107, 0.45); }
      .boss-role-secret { color: var(--violet); background: var(--violet-soft); border-color: rgba(192, 132, 252, 0.48); }
      .boss-role-mid    { color: var(--cyan); background: var(--cyan-soft); border-color: rgba(56, 217, 245, 0.38); }
      .boss-role-hazard { color: var(--crimson-bright); background: var(--crimson-soft); border-color: rgba(224, 62, 82, 0.45); }

      .boss-stage {
        position: relative;
        min-height: 360px;
        margin-bottom: 20px;
        padding: 24px 26px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 18px;
      }
      .boss-stage-bg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 25%;
        opacity: 0.46;
        filter: saturate(1.1) contrast(1.06);
        pointer-events: none;
      }
      .boss-stage-scrim {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(90deg, rgba(11, 7, 18, 0.96) 0%, rgba(15, 10, 26, 0.84) 55%, rgba(15, 10, 26, 0.42) 100%),
          linear-gradient(180deg, rgba(11, 7, 18, 0.35) 0%, rgba(11, 7, 18, 0.92) 100%);
        pointer-events: none;
      }
      .boss-stage-vn {
        position: absolute;
        right: 14px;
        bottom: 0;
        height: 94%;
        max-height: 370px;
        width: auto;
        max-width: 36%;
        object-fit: contain;
        object-position: bottom right;
        filter: drop-shadow(-10px 8px 26px rgba(0, 0, 0, 0.75));
        pointer-events: none;
        z-index: 1;
      }
      .boss-stage-content {
        position: relative;
        z-index: 2;
        max-width: 72%;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .boss-stage-title-row {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .boss-stage-avatar {
        width: 64px;
        height: 64px;
        border-radius: 14px;
        object-fit: cover;
        border: 2px solid var(--gold);
        box-shadow: var(--shadow-gold-glow);
        background: var(--bg-elev);
        flex-shrink: 0;
      }
      .boss-stage-name {
        font-family: var(--font-display);
        font-size: clamp(22px, 2.8vw, 32px);
        font-weight: 800;
        color: var(--gold-bright);
        line-height: 1.18;
        text-shadow: 0 3px 16px rgba(0, 0, 0, 0.85);
      }

      /* Difficulty Stepper */
      .diff-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        padding: 10px 12px;
        border-radius: var(--radius-md);
        background: rgba(11, 7, 18, 0.78);
        border: 1px solid rgba(229, 193, 107, 0.32);
        backdrop-filter: blur(8px);
      }
      .diff-stepper {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .diff-btn {
        width: 32px;
        height: 32px;
        border-radius: var(--radius-xs);
        border: 1px solid var(--border-strong);
        background: rgba(229, 193, 107, 0.14);
        color: var(--gold-bright);
        font-size: 16px;
        font-weight: 800;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: all 0.15s ease;
      }
      .diff-btn:hover {
        background: var(--gold);
        color: #160d20;
      }
      .diff-readout {
        padding: 4px 12px;
        border-radius: var(--radius-xs);
        background: rgba(224, 62, 82, 0.16);
        border: 1px solid rgba(224, 62, 82, 0.42);
        color: var(--text);
        font-size: 13px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .diff-readout.is-normal {
        background: rgba(229, 193, 107, 0.12);
        border-color: rgba(229, 193, 107, 0.35);
      }
      .diff-jumps {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .diff-jump {
        padding: 4px 9px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.04);
        color: var(--text-dim);
        font-size: 11.5px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        transition: all 0.15s ease;
      }
      .diff-jump:hover {
        color: var(--text);
        border-color: var(--border-strong);
      }
      .diff-jump.is-active {
        color: #160d20;
        background: linear-gradient(135deg, var(--gold-bright), var(--gold));
        border-color: var(--gold-bright);
      }

      /* Boss Live Stat Cards */
      .boss-stat-grid {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 10px;
      }
      .boss-stat-card {
        padding: 11px 12px;
        border-radius: var(--radius-sm);
        background: rgba(16, 10, 28, 0.84);
        border: 1px solid rgba(229, 193, 107, 0.24);
        backdrop-filter: blur(8px);
      }
      .boss-stat-card.is-warn {
        border-color: rgba(224, 62, 82, 0.58);
        background: rgba(58, 16, 28, 0.72);
      }
      .boss-stat-k {
        font-size: 11px;
        color: var(--text-dim);
        font-weight: 600;
      }
      .boss-stat-v {
        font-family: var(--font-display);
        font-size: clamp(16px, 1.8vw, 21px);
        font-weight: 800;
        color: var(--gold-bright);
        font-variant-numeric: tabular-nums;
        margin-top: 2px;
        line-height: 1.2;
      }
      .boss-stat-sub {
        font-size: 11px;
        color: var(--text-muted);
        margin-top: 3px;
        font-variant-numeric: tabular-nums;
      }

      /* Cogliacci Difficulty Progression & In-Fight Escalation Panel */
      .boss-esc-panel {
        margin-top: 16px;
        margin-bottom: 18px;
      }
      .boss-esc-kpi-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 14px;
      }
      .boss-esc-kpi {
        padding: 11px 12px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 19, 0.72);
        border: 1px solid var(--border-subtle);
      }
      .boss-esc-kpi.is-danger {
        border-color: rgba(244, 63, 94, 0.42);
        background: rgba(244, 63, 94, 0.08);
      }
      .boss-esc-kpi.is-gold {
        border-color: rgba(229, 193, 107, 0.42);
        background: rgba(229, 193, 107, 0.07);
      }
      .boss-esc-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 14px;
      }
      .boss-esc-card {
        padding: 11px 13px;
        border-radius: var(--radius-sm);
        background: rgba(15, 10, 26, 0.78);
        border: 1px solid rgba(244, 63, 94, 0.28);
      }
      .boss-esc-card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 5px;
      }
      .boss-esc-badge {
        display: inline-flex;
        align-items: center;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        background: rgba(244, 63, 94, 0.16);
        border: 1px solid rgba(244, 63, 94, 0.44);
        color: #fda4af;
        font-variant-numeric: tabular-nums;
      }
      .boss-esc-tbl-wrap {
        overflow-x: auto;
        border-radius: var(--radius-sm);
        border: 1px solid var(--border-subtle);
        background: rgba(10, 7, 18, 0.72);
      }
      .boss-esc-tbl {
        width: 100%;
        border-collapse: collapse;
        font-size: 12px;
        font-variant-numeric: tabular-nums;
      }
      .boss-esc-tbl th, .boss-esc-tbl td {
        padding: 8px 9px;
        text-align: center;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        white-space: nowrap;
      }
      .boss-esc-tbl th:first-child, .boss-esc-tbl td:first-child {
        text-align: left;
        font-weight: 700;
        color: var(--text);
        position: sticky;
        left: 0;
        background: rgba(14, 9, 24, 0.96);
      }
      .boss-esc-tbl th {
        color: var(--text-muted);
        font-weight: 700;
        background: rgba(22, 15, 36, 0.9);
      }
      .boss-esc-tbl .is-cur-tier {
        background: rgba(229, 193, 107, 0.14);
        color: var(--gold-bright);
        font-weight: 800;
      }
      @media (max-width: 900px) {
        .boss-esc-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .boss-esc-grid { grid-template-columns: 1fr; }
      }

      /* Boss Skills Grid */
      .boss-ai-panel {
        margin-top: 18px;
        margin-bottom: 18px;
      }
      .boss-ai-opener {
        padding: 11px 14px;
        border-radius: var(--radius-sm);
        background: rgba(56, 189, 248, 0.08);
        border: 1px solid rgba(56, 189, 248, 0.3);
        font-size: 13px;
        color: var(--text-dim);
        line-height: 1.65;
        margin-bottom: 14px;
      }
      .boss-ai-phases {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 10px;
        margin-bottom: 16px;
      }
      .boss-ai-phase-card {
        padding: 12px 14px;
        border-radius: var(--radius-sm);
        background: rgba(14, 9, 25, 0.78);
        border: 1px solid rgba(229, 193, 107, 0.25);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .boss-ai-phase-trigger {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 800;
        color: var(--gold-bright);
      }
      .boss-ai-phase-step {
        width: 20px;
        height: 20px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 900;
        background: linear-gradient(135deg, var(--gold-bright), var(--gold));
        color: #160d20;
        flex-shrink: 0;
      }
      .boss-ai-cond-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 14px;
      }
      .boss-ai-cond-card {
        padding: 12px 14px;
        border-radius: var(--radius-sm);
        background: rgba(16, 10, 28, 0.82);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .boss-ai-cond-title {
        font-size: 13.5px;
        font-weight: 800;
        color: var(--text);
      }
      .boss-ai-cond-row {
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--text-dim);
      }
      .boss-ai-tag-cast {
        display: inline-block;
        padding: 1px 6px;
        border-radius: 4px;
        font-size: 11px;
        font-weight: 700;
        background: rgba(52, 211, 153, 0.14);
        border: 1px solid rgba(52, 211, 153, 0.35);
        color: #6ee7b7;
        margin-right: 6px;
      }
      .boss-ai-tag-not {
        display: inline-block;
        padding: 1px 6px;
        border-radius: 4px;
        font-size: 11px;
        font-weight: 700;
        background: rgba(244, 63, 94, 0.14);
        border: 1px solid rgba(244, 63, 94, 0.35);
        color: #fda4af;
        margin-right: 6px;
      }
      .boss-ai-burst {
        padding: 11px 14px;
        border-radius: var(--radius-sm);
        background: rgba(245, 158, 11, 0.1);
        border: 1px solid rgba(245, 158, 11, 0.35);
        font-size: 12.5px;
        color: var(--text-dim);
        line-height: 1.65;
      }
      @media (max-width: 760px) {
        .boss-ai-cond-grid {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      .boss-skill-card {
        display: flex;
        gap: 13px;
        padding: 14px 16px;
        border-radius: var(--radius-md);
        background: var(--bg-card);
        border: 1px solid var(--border);
        box-shadow: var(--shadow-card);
        transition: border-color 0.18s ease, transform 0.18s var(--ease-out);
      }
      .boss-skill-card:hover {
        border-color: var(--border-strong);
        transform: translateY(-2px);
      }
      .boss-skill-ico {
        width: 52px;
        height: 52px;
        border-radius: 10px;
        object-fit: cover;
        flex-shrink: 0;
        border: 1px solid rgba(229, 193, 107, 0.35);
        background: var(--bg-elev);
      }
      .boss-skill-body {
        min-width: 0;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .boss-skill-head {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        justify-content: space-between;
        gap: 6px;
      }
      .boss-skill-name {
        font-size: 14.5px;
        font-weight: 700;
        color: var(--text);
      }
      .boss-skill-desc {
        font-size: 12.5px;
        color: var(--text-dim);
        line-height: 1.55;
      }
      .dmg-phys { color: var(--amber); background: var(--amber-soft); border-color: rgba(251, 191, 36, 0.38); }
      .dmg-mag  { color: var(--cyan); background: var(--cyan-soft); border-color: rgba(56, 217, 245, 0.38); }
      .dmg-pure { color: var(--crimson-bright); background: var(--crimson-soft); border-color: rgba(224, 62, 82, 0.45); }
      .dmg-mech { color: var(--violet); background: var(--violet-soft); border-color: rgba(192, 132, 252, 0.42); }

      /* Boss Tactics + Arena Map */
      .boss-bottom-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.35fr) minmax(260px, 0.9fr);
        gap: 16px;
        margin-top: 18px;
      }
      .arena-map-box {
        border-radius: var(--radius-md);
        overflow: hidden;
        border: 1px solid var(--border-strong);
        background: #0d0816;
        aspect-ratio: 16 / 10;
        position: relative;
      }
      .arena-map-box img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .elite-chip {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 5px 10px 5px 6px;
        border-radius: 999px;
        background: rgba(224, 62, 82, 0.12);
        border: 1px solid rgba(224, 62, 82, 0.38);
        color: #ffe4e8;
        font-size: 12px;
        font-weight: 600;
        cursor: default;
        transition: all 0.16s ease;
      }
      .elite-chip:hover {
        border-color: var(--crimson-bright);
        background: rgba(224, 62, 82, 0.22);
        transform: translateY(-1px);
      }
      .elite-chip img {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        object-fit: cover;
      }

      /* --- STAGES & ECONOMY --- */
      .econ-sim-grid {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 14px;
      }
      .econ-field {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .econ-field label {
        font-size: 11.5px;
        font-weight: 600;
        color: var(--text-dim);
      }
      .econ-kpi-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }
      .stage-npc-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 2px 8px 2px 4px;
        border-radius: 999px;
        background: rgba(229, 193, 107, 0.1);
        border: 1px solid rgba(229, 193, 107, 0.28);
        font-size: 11.5px;
        color: var(--text);
        white-space: nowrap;
      }
      .stage-npc-pill img {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        object-fit: cover;
      }
      .stage-obj-ico {
        width: 26px;
        height: 26px;
        object-fit: contain;
        flex-shrink: 0;
      }
      .mech-list {
        list-style: none;
        padding: 0;
        margin: 10px 0 0;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .mech-list li {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        padding: 7px 10px;
        border-radius: var(--radius-xs);
        background: rgba(11, 7, 18, 0.48);
        border: 1px solid rgba(255, 255, 255, 0.06);
        font-size: 12.5px;
      }
      .mech-list .mk { color: var(--text-dim); }
      .mech-list .mv { color: var(--gold-bright); font-weight: 700; font-variant-numeric: tabular-nums; text-align: right; }

      /* --- TOOLS & NPCS --- */
      .tool-card {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 18px;
        border-radius: var(--radius-md);
        background: linear-gradient(160deg, rgba(38, 25, 58, 0.94), rgba(20, 13, 32, 0.96));
        border: 1px solid rgba(229, 193, 107, 0.34);
        box-shadow: var(--shadow-card);
        transition: transform 0.2s var(--ease-out), border-color 0.2s ease;
      }
      .tool-card:hover {
        transform: translateY(-3px);
        border-color: var(--gold-bright);
        box-shadow: var(--shadow-elev), var(--shadow-gold-glow);
      }
      .tool-card-head {
        display: flex;
        align-items: center;
        gap: 13px;
      }
      .tool-ico-box {
        width: 58px;
        height: 58px;
        border-radius: 12px;
        padding: 6px;
        display: grid;
        place-items: center;
        background: radial-gradient(circle, rgba(229, 193, 107, 0.24), rgba(14, 9, 24, 0.92));
        border: 1px solid rgba(229, 193, 107, 0.46);
        flex-shrink: 0;
      }
      .tool-ico-box img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
      .npc-card {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 15px 16px;
        border-radius: var(--radius-md);
        background: var(--bg-card);
        border: 1px solid var(--border);
        box-shadow: var(--shadow-card);
        transition: transform 0.18s var(--ease-out), border-color 0.18s ease;
      }
      .npc-card:hover {
        transform: translateY(-2px);
        border-color: var(--border-strong);
      }
      .npc-head {
        display: flex;
        align-items: center;
        gap: 11px;
      }
      .npc-avatar {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        object-fit: contain;
        padding: 4px;
        background: radial-gradient(circle, rgba(229, 193, 107, 0.18), rgba(15, 10, 26, 0.9));
        border: 1px solid rgba(229, 193, 107, 0.36);
        flex-shrink: 0;
      }
      .npc-advice {
        padding: 8px 10px;
        border-radius: var(--radius-xs);
        background: rgba(52, 211, 153, 0.08);
        border: 1px solid rgba(52, 211, 153, 0.24);
        border-left: 3px solid var(--emerald);
        font-size: 12px;
        color: #d1fae5;
        line-height: 1.5;
        margin-top: auto;
      }

      /* --- AGHANIM SECRET GUIDE --- */
      .agha-banner {
        position: relative;
        min-height: 290px;
        padding: 26px 28px;
        margin-bottom: 20px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 12px;
      }
      .agha-banner-bg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0.42;
        pointer-events: none;
      }
      .agha-banner-scrim {
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, rgba(16, 8, 30, 0.96) 0%, rgba(28, 12, 48, 0.84) 55%, rgba(15, 8, 28, 0.45) 100%);
        pointer-events: none;
      }
      .agha-banner-vn {
        position: absolute;
        right: 18px;
        bottom: 0;
        height: 96%;
        max-height: 290px;
        width: auto;
        object-fit: contain;
        pointer-events: none;
        filter: drop-shadow(-8px 6px 24px rgba(192, 132, 252, 0.35));
        z-index: 1;
      }
      .agha-banner-content {
        position: relative;
        z-index: 2;
        max-width: 68%;
      }
      .agha-step-list {
        margin: 10px 0 0;
        padding-left: 18px;
        display: flex;
        flex-direction: column;
        gap: 7px;
        color: var(--text-dim);
        font-size: 13px;
      }
      .agha-step-list strong { color: var(--text); }

      /* --- UPGRADES VIEW: 64-Node SVG Constellation Cog Tree --- */
      .cog-telemetry {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding: 16px 20px;
        margin-bottom: 14px;
      }
      .cog-metrics {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 16px;
      }
      .cog-metric-box {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .cog-metric-box img {
        width: 38px;
        height: 38px;
        object-fit: contain;
        filter: drop-shadow(0 0 10px rgba(229, 193, 107, 0.45));
      }
      .cog-metric-val {
        font-family: var(--font-display);
        font-size: 20px;
        font-weight: 800;
        color: var(--gold-bright);
        font-variant-numeric: tabular-nums;
        line-height: 1.15;
      }
      .cog-metric-lbl {
        font-size: 11px;
        color: var(--text-muted);
      }
      .cog-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 14px;
      }
      .cog-branch-dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        display: inline-block;
        flex-shrink: 0;
      }
      .cog-svg-stage {
        width: 100%;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
      }
      .cog-svg-stage svg {
        min-width: 860px;
        width: 100%;
        height: auto;
        display: block;
      }
      .cog-node-group {
        cursor: pointer;
        transition: opacity 0.2s ease;
      }
      .cog-node-group.is-dimmed {
        opacity: 0.22;
      }
      .cog-node-group:hover .cog-ring-outer {
        filter: drop-shadow(0 0 8px rgba(247, 220, 148, 0.85));
      }
      .cog-edge-line {
        transition: stroke 0.22s ease, opacity 0.22s ease, stroke-width 0.22s ease;
      }
      .cog-edge-line.is-dimmed {
        opacity: 0.14;
      }
      .cog-list-branch {
        padding: 16px;
        border-radius: var(--radius-md);
        background: var(--bg-card);
        border: 1px solid var(--border);
        margin-bottom: 14px;
      }
      .cog-list-nodes {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin-top: 12px;
      }
      .cog-list-btn {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px;
        border-radius: var(--radius-sm);
        border: 1px solid var(--border);
        background: rgba(16, 10, 28, 0.78);
        text-align: left;
        transition: all 0.16s ease;
      }
      .cog-list-btn:hover {
        border-color: var(--border-strong);
        background: rgba(35, 24, 54, 0.9);
      }
      .cog-list-btn.is-active {
        border-color: var(--gold-bright);
        background: linear-gradient(135deg, rgba(64, 42, 20, 0.78), rgba(32, 20, 48, 0.95));
        box-shadow: 0 0 14px rgba(229, 193, 107, 0.24);
      }
      .cog-list-ico {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        padding: 7px;
        display: grid;
        place-items: center;
        flex-shrink: 0;
        border: 1.5px solid rgba(255, 255, 255, 0.28);
      }
      .cog-list-ico img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        filter: brightness(1.4) drop-shadow(0 0 3px rgba(255, 255, 255, 0.35));
      }
      .cog-bonus-strip {
        margin-top: 16px;
        padding: 16px 18px;
      }

      /* --- CATALOG VIEW: Items, Tarots, Relics, Hazards, Accolades, Patch --- */
      .cat-item-card {
        display: flex;
        flex-direction: column;
        gap: 9px;
        padding: 14px;
        border-radius: var(--radius-md);
        background: var(--bg-card);
        border: 1px solid var(--border);
        box-shadow: var(--shadow-card);
        transition: transform 0.18s var(--ease-out), border-color 0.18s ease;
      }
      .cat-item-card:hover {
        transform: translateY(-2px);
        border-color: var(--border-strong);
      }
      .cat-item-card.has-override {
        border-color: rgba(56, 217, 245, 0.34);
      }
      .cat-item-head {
        display: flex;
        align-items: center;
        gap: 11px;
      }
      .hero-pool-toggle {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
        color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.10);
        border: 1px solid rgba(229, 193, 107, 0.34);
        cursor: pointer;
        transition: background 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
        line-height: 1.4;
      }
      .hero-pool-toggle:hover,
      .hero-pool-toggle.is-open {
        background: rgba(229, 193, 107, 0.22);
        border-color: var(--gold-bright);
      }
      .hero-pool-toggle .hpt-caret {
        display: inline-block;
        font-size: 10px;
        transition: transform 0.18s ease;
      }
      .hero-pool-toggle.is-open .hpt-caret {
        transform: rotate(180deg);
      }
      .hero-pool-drawer {
        display: none;
        flex-direction: column;
        gap: 7px;
        margin-top: 4px;
        padding: 9px 10px;
        border-radius: var(--radius-sm);
        background: rgba(12, 8, 22, 0.86);
        border: 1px solid rgba(229, 193, 107, 0.24);
      }
      .hero-pool-drawer.is-open {
        display: flex;
      }
      .hero-pool-drawer-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 11px;
        color: var(--text-muted);
      }
      .hero-pool-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .hero-pool-chip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 2px 7px 2px 3px;
        border-radius: 999px;
        font-size: 11.5px;
        color: var(--text);
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.10);
        text-decoration: none;
        transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;
      }
      .hero-pool-chip:hover {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.16);
        color: var(--gold-bright);
      }
      .hero-pool-chip img {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.32);
        flex-shrink: 0;
      }

      /* --- RICH PARSED PATCH NOTES CARDS --- */
      .patch-diff-list {
        display: flex;
        flex-direction: column;
        gap: 9px;
        margin: 10px 0 12px;
      }
      .patch-diff-card {
        display: flex;
        align-items: flex-start;
        gap: 11px;
        padding: 11px 13px;
        border-radius: var(--radius-sm);
        background: rgba(14, 9, 25, 0.78);
        border: 1px solid rgba(229, 193, 107, 0.18);
      }
      .patch-diff-card.is-buff { border-left: 3px solid var(--emerald); }
      .patch-diff-card.is-nerf { border-left: 3px solid var(--crimson); }
      .patch-diff-card.is-new  { border-left: 3px solid var(--gold-bright); }
      .patch-diff-card.is-rework { border-left: 3px solid #38bdf8; }
      .patch-diff-ico {
        width: 38px;
        height: 38px;
        border-radius: 8px;
        object-fit: cover;
        flex-shrink: 0;
        border: 1px solid rgba(229, 193, 107, 0.35);
        background: rgba(25, 16, 42, 0.9);
      }
      .patch-diff-ico-badge {
        width: 38px;
        height: 38px;
        border-radius: 8px;
        flex-shrink: 0;
        display: grid;
        place-items: center;
        font-size: 18px;
        background: rgba(34, 22, 56, 0.92);
        border: 1px solid rgba(229, 193, 107, 0.3);
      }
      .patch-diff-body {
        min-width: 0;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .patch-diff-head {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
      }
      .patch-diff-name {
        font-size: 13.5px;
        font-weight: 800;
        color: var(--text);
      }
      .patch-tag-cat {
        font-size: 10.5px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: var(--text-dim);
      }
      .patch-tag-dir {
        font-size: 10.5px;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 999px;
      }
      .patch-tag-dir.is-buff   { background: rgba(16, 185, 129, 0.16); color: #6ee7b7; border: 1px solid rgba(52, 211, 153, 0.38); }
      .patch-tag-dir.is-nerf   { background: rgba(244, 63, 94, 0.16);  color: #fda4af; border: 1px solid rgba(251, 113, 133, 0.4); }
      .patch-tag-dir.is-new    { background: rgba(245, 158, 11, 0.18); color: #fde68a; border: 1px solid rgba(251, 191, 36, 0.44); }
      .patch-tag-dir.is-rework { background: rgba(56, 189, 248, 0.16); color: #7dd3fc; border: 1px solid rgba(56, 189, 248, 0.4); }
      .patch-kv-rows {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .patch-kv-row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        font-size: 12.5px;
        line-height: 1.45;
      }
      .patch-kv-key {
        color: var(--text-dim);
        font-weight: 600;
      }
      .patch-val-old {
        padding: 1px 6px;
        border-radius: 5px;
        background: rgba(244, 63, 94, 0.12);
        color: #fda4af;
        text-decoration: line-through;
        font-family: var(--font-mono);
        font-size: 12px;
      }
      .patch-val-arrow {
        color: var(--gold);
        font-weight: 800;
      }
      .patch-val-new {
        padding: 1px 7px;
        border-radius: 5px;
        background: rgba(16, 185, 129, 0.16);
        color: #6ee7b7;
        font-weight: 700;
        font-family: var(--font-mono);
        font-size: 12px;
      }
      .patch-val-new.is-nerf {
        background: rgba(245, 158, 11, 0.16);
        color: #fde68a;
      }
      .patch-tooltip-diff {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 12px;
        line-height: 1.5;
        color: var(--text-dim);
      }
      .patch-tooltip-line {
        padding: 5px 8px;
        border-radius: 6px;
        word-break: break-word;
      }
      .patch-tooltip-line.is-old {
        background: rgba(244, 63, 94, 0.08);
        border-left: 2px solid rgba(251, 113, 133, 0.55);
        color: #d8c7d4;
      }
      .patch-tooltip-line.is-new {
        background: rgba(16, 185, 129, 0.09);
        border-left: 2px solid rgba(52, 211, 153, 0.65);
        color: #e6fff5;
      }
      .patch-raw-details {
        margin-top: 8px;
        border-radius: var(--radius-sm);
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(10, 6, 18, 0.55);
      }
      .patch-raw-details > summary {
        cursor: pointer;
        padding: 7px 11px;
        font-size: 11.5px;
        font-weight: 600;
        color: var(--text-muted);
        user-select: none;
        list-style: none;
      }
      .patch-raw-details > summary::-webkit-details-marker { display: none; }
      .patch-raw-details[open] > summary {
        color: var(--gold);
        border-bottom: 1px solid rgba(255, 255, 255, 0.07);
      }
      .patch-raw-body {
        padding: 10px 11px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .patch-code-pre {
        margin: 4px 0 0;
        padding: 8px 10px;
        border-radius: 6px;
        background: #090512;
        border: 1px solid rgba(255, 255, 255, 0.08);
        font-family: var(--font-mono);
        font-size: 11px;
        line-height: 1.45;
        color: #cbd5e1;
        overflow-x: auto;
        white-space: pre-wrap;
        word-break: break-all;
      }
      .cat-item-ico {
        width: 52px;
        height: 38px;
        border-radius: 7px;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.34);
        background: var(--bg-elev);
        flex-shrink: 0;
      }
      .cat-item-ico.is-sq {
        width: 46px;
        height: 46px;
        object-fit: contain;
        padding: 3px;
      }
      .cat-stat-mini {
        display: inline-flex;
        padding: 1px 6px;
        border-radius: 5px;
        font-size: 10.5px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.08);
        color: var(--text-dim);
      }

      /* Eldritch & Elite Hazards */
      .eldritch-card {
        padding: 14px 16px;
        border-radius: var(--radius-md);
        background: linear-gradient(160deg, rgba(48, 14, 28, 0.9), rgba(20, 10, 26, 0.96));
        border: 1px solid rgba(225, 29, 72, 0.44);
        box-shadow: var(--shadow-card);
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .eldritch-orb {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        padding: 8px;
        display: grid;
        place-items: center;
        background: radial-gradient(circle, rgba(225, 29, 72, 0.45), rgba(40, 10, 22, 0.95));
        border: 1.5px solid rgba(255, 92, 112, 0.65);
        flex-shrink: 0;
      }
      .eldritch-orb img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        filter: brightness(1.4) drop-shadow(0 0 4px rgba(255, 92, 112, 0.6));
      }
      .hazard-rows {
        display: flex;
        flex-direction: column;
        gap: 5px;
        margin-top: 2px;
      }
      .hazard-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 4px 8px;
        border-radius: 6px;
        background: rgba(11, 7, 18, 0.56);
        font-size: 12px;
      }
      .hazard-row .hk { color: var(--text-dim); }
      .hazard-row .hv { color: var(--crimson-bright); font-weight: 700; font-variant-numeric: tabular-nums; }
      .hazard-row.is-elite .hv { color: var(--gold-bright); }

      /* Accolades & Achievements */
      .accolade-card {
        display: flex;
        align-items: center;
        gap: 13px;
        padding: 14px;
        border-radius: var(--radius-md);
        background: linear-gradient(155deg, rgba(35, 24, 54, 0.9), rgba(18, 12, 30, 0.96));
        border: 1px solid rgba(229, 193, 107, 0.28);
        box-shadow: var(--shadow-card);
      }
      .accolade-emblem {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        padding: 10px;
        display: grid;
        place-items: center;
        background: radial-gradient(circle, rgba(229, 193, 107, 0.34) 0%, rgba(44, 28, 66, 0.92) 72%);
        border: 1.5px solid var(--gold);
        box-shadow: 0 0 16px rgba(229, 193, 107, 0.24);
        flex-shrink: 0;
      }
      .accolade-emblem img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        filter: brightness(1.3) drop-shadow(0 0 4px rgba(247, 220, 148, 0.5));
      }
      .ach-card {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 14px;
        border-radius: var(--radius-sm);
        background: var(--bg-card);
        border: 1px solid var(--border);
      }
      .ach-card.is-secret {
        background: linear-gradient(135deg, rgba(66, 24, 88, 0.56), rgba(26, 14, 42, 0.95));
        border-color: rgba(192, 132, 252, 0.55);
        box-shadow: 0 0 18px rgba(192, 132, 252, 0.16);
      }
      .ach-ico {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        object-fit: contain;
        padding: 3px;
        background: rgba(11, 7, 18, 0.65);
        border: 1px solid rgba(229, 193, 107, 0.28);
        flex-shrink: 0;
      }

      /* Patch Monitor Timeline (Zero Overflow) */
      .patch-timeline {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .patch-entry {
        padding: 15px 18px;
        border-radius: var(--radius-md);
        background: var(--bg-card);
        border: 1px solid var(--border);
        border-left: 3px solid var(--gold);
        overflow-wrap: anywhere;
        word-break: break-word;
      }
      .patch-entry.is-latest {
        border-left-color: var(--emerald);
        background: linear-gradient(135deg, rgba(20, 42, 38, 0.45), rgba(24, 16, 38, 0.95));
        border-color: rgba(52, 211, 153, 0.36);
      }
      .patch-file-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 10px;
        border-radius: var(--radius-xs);
        background: rgba(11, 7, 18, 0.55);
        border: 1px solid rgba(255, 255, 255, 0.06);
        font-family: var(--font-mono);
        font-size: 12px;
        word-break: break-all;
      }
      .live-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--emerald);
        box-shadow: 0 0 8px var(--emerald);
        display: inline-block;
        animation: livePulse 1.8s infinite;
      }
      @keyframes livePulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.45; transform: scale(0.85); }
      }

      /* Responsive Adjustments */
      @media (max-width: 1024px) {
        .boss-stat-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .econ-sim-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .boss-bottom-grid { grid-template-columns: minmax(0, 1fr); }
        .cog-list-nodes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .boss-stage-content, .agha-banner-content { max-width: 78%; }
      }
      .econ-star-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 14px;
      }
      .econ-bd-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
        margin-bottom: 14px;
      }
      .econ-bd-card {
        padding: 14px 16px;
        border-radius: var(--radius-md);
        background: rgba(13, 8, 24, 0.84);
        border: 1px solid rgba(229, 193, 107, 0.24);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .econ-stack-bar {
        width: 100%;
        height: 12px;
        border-radius: 999px;
        overflow: hidden;
        display: flex;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.08);
      }
      .econ-stack-seg {
        height: 100%;
        transition: width 0.25s ease;
      }
      .econ-bd-rows {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .econ-bd-row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        padding: 6px 8px;
        border-radius: 7px;
        background: rgba(255, 255, 255, 0.03);
        font-size: 12.5px;
      }
      .econ-bd-left {
        display: flex;
        align-items: flex-start;
        gap: 7px;
        min-width: 0;
        flex: 1;
      }
      .econ-bd-dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        flex-shrink: 0;
        margin-top: 5px;
      }
      .econ-bd-title {
        font-weight: 700;
        color: var(--text);
        line-height: 1.3;
      }
      .econ-bd-desc {
        font-size: 11.5px;
        color: var(--text-muted);
        line-height: 1.35;
        margin-top: 1px;
      }
      .econ-bd-val {
        text-align: right;
        flex-shrink: 0;
        font-family: var(--font-mono);
        font-weight: 800;
        color: var(--gold-bright);
        white-space: nowrap;
      }
      .econ-bd-pct {
        display: block;
        font-size: 10.5px;
        font-weight: 600;
        color: var(--text-muted);
      }
      @media (max-width: 960px) {
        .econ-bd-grid { grid-template-columns: minmax(0, 1fr); }
      }
      @media (max-width: 768px) {
        .econ-star-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .boss-stage-vn, .agha-banner-vn { display: none; }
        .boss-stage-content, .agha-banner-content { max-width: 100%; }
        .boss-stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .econ-sim-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .econ-kpi-grid { grid-template-columns: minmax(0, 1fr); }
        .boss-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 640px) {
        .cog-toolbar [data-cog-preset],
        [data-cog-branch],
        [data-cog-mode] {
          min-height: 36px;
          padding-top: 6px;
          padding-bottom: 6px;
        }
      }
      /* --- CREEPS & ELITES WIKI --- */
      .creep-filter-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 14px;
        padding: 12px 14px;
        border-radius: var(--radius-md);
        background: rgba(24, 16, 38, 0.86);
        border: 1px solid var(--border);
      }
      .creep-filter-group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }
      .creep-pill {
        padding: 5px 11px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 700;
        color: var(--text-dim);
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid var(--border);
        transition: all 0.16s ease;
      }
      .creep-pill:hover {
        color: var(--text);
        border-color: var(--border-strong);
      }
      .creep-pill.is-active {
        color: #160d1f;
        background: linear-gradient(135deg, var(--gold-bright), #e5b34f);
        border-color: var(--gold-bright);
      }
      .creep-pill.is-elite-on {
        color: #fff;
        background: linear-gradient(135deg, #be123c, #e11d48);
        border-color: #fb7185;
        box-shadow: 0 0 14px rgba(225, 29, 72, 0.35);
      }
      .creep-search {
        min-width: 190px;
        padding: 6px 12px;
        border-radius: 999px;
        background: rgba(12, 8, 22, 0.85);
        border: 1px solid var(--border);
        color: var(--text);
        font-size: 12.5px;
        outline: none;
      }
      .creep-search:focus { border-color: var(--gold); }
      .creep-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(215px, 1fr));
        gap: 9px;
        margin-bottom: 18px;
      }
      .creep-pick {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 10px;
        border-radius: var(--radius-sm);
        background: rgba(24, 16, 38, 0.88);
        border: 1px solid var(--border);
        text-align: left;
        transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
        min-width: 0;
      }
      .creep-pick:hover {
        transform: translateY(-2px);
        border-color: var(--border-strong);
        background: rgba(36, 24, 56, 0.95);
      }
      .creep-pick.is-active {
        border-color: var(--gold-bright);
        background: linear-gradient(135deg, rgba(64, 42, 22, 0.72), rgba(28, 19, 44, 0.96));
        box-shadow: 0 0 0 1px rgba(247, 220, 148, 0.5), var(--shadow-gold-glow);
      }
      .creep-pick img {
        width: 40px;
        height: 40px;
        border-radius: 8px;
        object-fit: cover;
        flex-shrink: 0;
        border: 1px solid rgba(229, 193, 107, 0.32);
        background: var(--bg-elev);
      }
      .creep-pick-body { min-width: 0; flex: 1; }
      .creep-pick-name {
        font-size: 13px;
        font-weight: 800;
        color: var(--text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .creep-pick-sub {
        font-size: 11px;
        color: var(--text-dim);
        margin-top: 2px;
        display: flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
        overflow: hidden;
        font-variant-numeric: tabular-nums;
      }
      .creep-fac-clown { color: #fbbf24; }
      .creep-fac-frog { color: #34d399; }
      .creep-fac-cosmic { color: #c084fc; }
      .creep-stage-card {
        padding: 20px 22px;
        margin-bottom: 16px;
        position: relative;
        overflow: hidden;
      }
      .creep-stage-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        margin-bottom: 14px;
      }
      .creep-stage-id {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .creep-stage-ico {
        width: 64px;
        height: 64px;
        border-radius: 12px;
        object-fit: cover;
        border: 2px solid rgba(247, 220, 148, 0.45);
        background: var(--bg-elev);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
      }
      .creep-stat-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 10px;
        margin: 14px 0 12px;
      }
      .creep-skill-card {
        padding: 14px 16px;
        border-radius: var(--radius-md);
        background: rgba(20, 14, 33, 0.9);
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .creep-skill-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .creep-skill-title {
        font-size: 14.5px;
        font-weight: 800;
        color: var(--gold-bright);
      }
      .creep-skill-dmg {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 8px;
        background: rgba(245, 158, 11, 0.14);
        border: 1px solid rgba(245, 158, 11, 0.35);
        color: #fde68a;
        font-size: 12.5px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }
      .creep-skill-guide {
        font-size: 13px;
        color: var(--text-dim);
        line-height: 1.65;
      }
      .creep-stagger-pill {
        display: inline-flex;
        align-items: center;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        background: rgba(56, 189, 248, 0.16);
        border: 1px solid rgba(56, 189, 248, 0.45);
        color: #7dd3fc;
      }
      .creep-cc-immune {
        display: inline-flex;
        align-items: center;
        padding: 2px 9px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        background: rgba(225, 29, 72, 0.16);
        border: 1px solid rgba(251, 113, 133, 0.45);
        color: #fda4af;
      }
      @media (max-width: 520px) {
        .cog-list-nodes { grid-template-columns: minmax(0, 1fr); }
        .boss-stage { padding: 16px; }
        .creep-grid { grid-template-columns: repeat(auto-fill, minmax(156px, 1fr)); }
      }
    `;
    document.head.appendChild(style);
  }

  injectWorldStyles();

  // ==========================================================================
  // 1. Clean Localization & Normalization Dictionaries
  // ==========================================================================
  const ENCOUNTER_CN = {
    starting_room: '准备大厅',
    combat_1_melee_clowns: '近战小丑群',
    combat_1_bubble_frogs: '泡泡青蛙群',
    combat_1_cosmic_horrors: '寰宇异魔',
    combat_2_ranged_clowns: '远程杂耍小丑',
    combat_2_stun_frogs: '眩晕巨蛙',
    combat_2_cosmic_siphon: '寰宇汲魂魔',
    combat_3_giant_clowns: '巨型小丑阵',
    combat_3_frog_shaman: '青蛙萨满祭司',
    combat_3_cosmic_impale: '寰宇地刺魔',
    combat_3_cosmic_tentacle_valley: '触手峡谷',
    combat_4_pugna_automaton: '帕格纳自动机',
    combat_4_tidehunter_automaton: '潮汐自动机',
    combat_4_life_stealer_automaton: '噬魂鬼自动机',
    bonus_unicycle_race: '独轮车竞速',
    bonus_tight_rope: '高空走钢丝',
    bonus_rolling_globe: '死亡滚动彩球',
    combat_6_acrobat: '高空杂技团',
    combat_6_submerge: '潜伏深海怪',
    combat_6_splitting_horrors: '分裂异魔',
    combat_7_pie_catapults: '派饼投石车',
    combat_7_broodmother: '育母蜘蛛群',
    combat_7_cosmic_ogre_seals: '寰宇食人魔海豹',
    combat_8_jester_archers: '小丑弓箭阵',
    combat_8_frog_mystics: '蛙族秘术师',
    combat_8_cosmic_tusks: '寰宇巨牙海民',
    combat_9_lich_automaton: '巫妖自动机',
    combat_9_sven_automaton: '斯温自动机',
    combat_9_morphling_automaton: '变体精灵自动机',
    bonus_player_battle: '大帐篷大混战',
    bonus_hero_cannonball: '人体加农炮',
    bonus_mystery_box: '神秘盲盒派对',
    combat_11_undying: '不朽尸王军团',
    combat_11_primal_beast: '兽王冲撞阵',
    combat_11_giga_frog: '泰坦巨蛙',
    combat_12_clown_confluence: '小丑狂欢汇流',
    combat_12_cosmic_voids: '寰宇虚空行者',
    combat_12_gaolers: '奇境狱卒阵',
    combat_13_holdout_stadium: '竞技场坚守战（拉比克回访）',
    combat_15_cogliacci: '科里奥克奇 · 木偶王',
    combat_16_cogliacci_transformed: '科里奥克奇 · 狂欢真身',
    combat_15_aghanim: '巅峰法师 · 阿哈利姆',
  };

  const STAGE_KIND_META = {
    start: { cn: '准备室', cls: 'tag-pill' },
    combat: { cn: '常规战', cls: 'tag-pill text-cyan' },
    mid_boss: { cn: '幕间Boss', cls: 'tag-pill text-amber' },
    bonus: { cn: '杂耍奖励', cls: 'tag-pill text-emerald' },
    final_boss: { cn: '终局Boss', cls: 'tag-pill text-crimson' },
  };

  // Crisp short display labels for #/boss picker strip (desktop + mobile zero truncation)
  const BOSS_SHORT_NAMES = {
    cogliacci: '木偶王 · 一阶段',
    cogliacci_transformed: '木偶王 · 真身',
    aghanim: '阿哈利姆',
    cosmic_roshan: '寰宇肉山',
    pugna_automaton: '帕格纳',
    tidehunter_automaton: '潮汐猎人',
    life_stealer_automaton: '噬魂鬼',
    lich_automaton: '巫妖',
    sven_automaton: '斯温',
    morphling_automaton: '水人',
  };

  const ELDRITCH_TITLE_FIX = {
    'Attack Damage': '攻击力',
  };

  const ROMAN_NUMERALS = [
    '0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
    'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI',
  ];

  const INTERNAL_STAT_SKIP = new Set([
    'model_scale', 'health_bar_offset', 'flying_movement', 'scepter_bonus_levels',
    'tooltip_placeholder', 'AbilityCastRange', 'AbilityDuration',
  ]);

  const KNOWN_PATCH_NOTES = {
    '7041': {
      title: '紧急热修：剧毒术士「巢居之瓮」大蛇棒合体继承 110% 回调回 85%',
      bullets: [
        '【专属纪念品 · 剧毒术士 巢居之瓮（紧急回调）】大蛇棒合体继承的血量（health_pct）与伤害（damage_pct）从 7038 的 110% 紧急回调回 85%（避免超过 100% 后反复合体指数级滚雪球）；官方更新日志同步移除这 2 条，其余 7038 全部改动保持不变',
      ],
    },
    '7038': {
      title: '开服最大平衡更新（273 条改动 + 隐藏源码）：6 大机械 Boss 血量腰斩 · 奥术师修好 · 船长/神谕挨刀 · 拍拍/巨魔/白牛/冰女/剧毒起飞',
      bullets: [
        '【未公告源码暗改】难 6 起（Ascension 5）每局 25% 生成隐藏关，刷出后第 1 关拉比克 100% 必出（不再二重赌脸）；玛尔斯护身甲盾新增 1/2/3/4 基础护甲；凤凰余烬新增无视禁用物品（IGNORE_MUTED）且蛋血量 8→10 格',
        '【Boss 与系统史诗减负】6 位机械人关底 Boss 每层血量成长由 10% 降至 5–6%（砍约 40%）；全 Boss 新增 3500 码真视光环；狱卒攻击 -125、重击距离 450→310；词条净化券降至 625g（8折 500g）且波戈一次送 2 张；古神精英刷怪箱改为紫色',
        '【四大痛点 BUG 修复 & 装备暗改】修复秘术师铠甲（奥术师护甲）护盾异常、翻糖饼干治疗不吃法强、木偶王钩子偶发隐身、右键反补无法点水晶与运货 NPC；散慧对剑蓝耗降低现受装备属性强化宝石加成',
        '【仅有的 5 处削弱与调整】昆卡朗姆酒减伤词条腰斩（6/9/12/15% → 3/5/7/9%）；神谕「虚妄先知的手稿」增伤 20%→15%；火女「龙翼」光击阵词条 25/50%→10/20%；朗戈移除巫毒法杖；凯回音斩 +1/2 斩击迁至「共鸣打刀」词条（补偿 -10/20% 斩击间隔）',
        '【物理 & 法坦全面起飞】拍拍熊怒意狂击 6→6/7/8/9 层、层数与重置时间词条二合一、「脏脏利爪」2层+50%吸血；巨魔 A 杖减 CD 5s→50%、「狂战士器具」新增 50% 瞬攻、「飞斧戏法」2 把飞斧；白牛三纪念品齐飞（重骰子 65% 吸血+75% 复击、护手 +95 攻移速+35% 触发）；冰女「微型冰屋」100% 治疗且穿人奶沿途友军；剧毒蛇棒基础伤近翻倍、「巢居之瓮」大蛇棒继承 85%→110%；外加 200+ 冷门技能词条普涨 25%–35%',
      ],
    },
    '7031': {
      title: '琼英碧灵专属纪念品「神枪手燧发枪」弹跳威力翻倍（25% → 50%）',
      bullets: [
        '【专属纪念品 · 琼英碧灵 神枪手燧发枪（大幅加强）】bounce_strength_pct（弹跳威力）由 25% 直接翻倍至 50%：神枪在手触发时，主/副射击从各自目标继续弹跳出的弹无虚发伤害大幅提高（叠加纪念品宝石还可再 +10%/+15%）',
      ],
    },
    '7030': {
      title: '熊战士 A 杖冷却改动 · 噬魂鬼 Boss 狂暴调整 · 死眼燧发枪重写',
      bullets: [
        '【英雄技能 · 熊战士 激怒】A 杖冷却减免由固定「=30 秒」改为百分比缩减「-33.3% / -25% / -14.3%」，与全冷却缩减叠加更合理',
        '【1 幕中 Boss · 噬魂鬼 发条狂暴】触发掉血阈值 35% → 30%，起步衰减速率 1%/秒 → 4%/秒（节奏变化更明显）',
        '【专属纪念品 · 琼英碧灵 死眼燧发枪】重写技能机制描述：神枪在手触发时，被击中目标会直接发射带弹跳伤害的致命一击',
      ],
    },
    '7029': {
      title: '剧毒瘟疫守卫大加强 · 蓝胖幸运胫骨削弱 · 邪异词缀「腐朽」大削',
      bullets: [
        '【剧毒术士 · 瘟疫守卫（大加强）】守卫基础攻击 15/20/25/30 → 20/30/40/50，并新增额外最大生命值 50/100/150/200',
        '【专属纪念品 · 蓝胖幸运胫骨（削弱）】3/4 级技能刷新概率由 10% / 15% 下调至 7% / 12%',
        '【邪异词缀 · 腐朽（大幅削弱）】每秒力量吸取 10.0 → 3.0，最低保留力量由 40% 提升至 60%，大幅降低高层暴毙风险',
      ],
    },
    '7028': {
      title: '破晓全技能降蓝耗 · 神谕减CD · 玛尔斯大招加CD · 事件NPC减负',
      bullets: [
        '【破晓辰星（全线降蓝耗）】星破天惊 110 → 90，上界重锤 100/110/120/130 → 80/90/100/110，天光现世 150/200/250 → 125/175/225',
        '【神谕者 · 气运之末（加强）】冷却时间 12/10/8/6 秒 → 9/8/7/6 秒；【玛尔斯 · 热血竞技场（削弱）】冷却 50/45/40 → 55/50/45 秒',
        '【事件 NPC · 胖胖 & 东哥（全面减负）】变大移速惩罚 -25 → -15、变小扣血 -15% → -10%；减CD 扣攻 -45 → -30、加范围 60→65 且冷却惩罚 -11% → -8%',
      ],
    },
    '7026': {
      title: '伐木机救生锯链重做 · 虚无次元之刃加强 · 阿托斯/缚灵索奇境上线',
      bullets: [
        '【伐木机 · 救生锯链（重做加强）】现在释放伐木锯链直接给自己套护盾，不再强制拉队友才触发护盾（拉队友仍会同时给队友套盾）',
        '【虚无之灵 · 次元之刃（加强）】太虚之径后顺劈由「下 1 次攻击」加强为「接下来多次攻击」均可顺劈并附加标记',
        '【装备魔改】新增阿托斯之棍与缚灵索奇境主动效果（10 秒冷却，范围 150 造成 100 / 200 伤害），同步更新亲王短刀与破晓天光现世',
      ],
    },
    '7022': {
      title: '电炎绝手霹雳铁手移除逐击减甲 · 9 类奇境怪物寻路优化',
      bullets: [
        '【电炎绝手 · 霹雳铁手】移除每击 0.4 / 0.6 / 0.8 / 1.0 护甲削减词条，避免高频攻速流派护甲收益溢出',
        '【关卡性能与 AI】移除 9 种奇境怪物（馅饼投石车、蜗牛投石机、小丑弓手、喷火小丑、晕眩青蛙等）的寻路深度限制，减少卡墙卡位',
      ],
    },
    '7021': {
      title: '剧毒瘟疫新增 20 目标传染上限 · 全纪念品成就说明同步',
      bullets: [
        '【剧毒术士 · 剧毒瘟疫】新增最大传染目标上限（max_spread_targets = 20），优化密集怪潮性能与帧数表现',
        '【官方成就】同步更新「收集全部纪念品获胜」成就文本与客户端状态字段',
      ],
    },
    '7020': {
      title: '迷乱奇境重磅版本更新：邪异诅咒与净化工具上线',
      bullets: [
        '新增「邪异净化工具（1,000g）」与 11 种升格 2+ 伴生邪异诅咒体系',
        '大规模调整全 31 英雄专属纪念品数值（如斯莱瑞克之心溅射 50%→35%、长大移速惩罚 25→15）',
        '更新商店防脸黑算法、装备宝石缩放规则与 20 种精英词缀',
      ],
    },
    '7015': {
      title: '基础单位属性与服务端补丁',
      bullets: [
        '修复部分生物基础属性继承与联机结算状态',
      ],
    },
  };

  const PATCH_ENTITY_DICT = {
    ursa_enrage: { cn: '熊战士 · 激怒', cat: '英雄技能', hero: 'ursa' },
    venomancer_plague_ward: { cn: '剧毒术士 · 瘟疫守卫', cat: '英雄技能', hero: 'venomancer' },
    venomancer_noxious_plague: { cn: '剧毒术士 · 剧毒瘟疫', cat: '英雄技能', hero: 'venomancer' },
    oracle_fortunes_end_dc: { cn: '神谕者 · 气运之末', cat: '英雄技能', hero: 'oracle' },
    mars_arena_of_blood_dc: { cn: '玛尔斯 · 热血竞技场', cat: '英雄技能', hero: 'mars' },
    dawnbreaker_fire_wreath: { cn: '破晓辰星 · 星破天惊', cat: '英雄技能', hero: 'dawnbreaker' },
    dawnbreaker_celestial_hammer: { cn: '破晓辰星 · 上界重锤', cat: '英雄技能', hero: 'dawnbreaker' },
    dawnbreaker_solar_guardian: { cn: '破晓辰星 · 天光现世', cat: '英雄技能', hero: 'dawnbreaker' },
    snapfire_lil_shredder: { cn: '电炎绝手 · 霹雳铁手', cat: '英雄技能', hero: 'snapfire' },
    dark_carnival_life_stealer_automaton_rage: { cn: '噬魂鬼 Boss · 发条狂暴', cat: 'Boss 机制', emoji: '👹' },
    elite_decay: { cn: '邪异词缀 · 腐朽', cat: '邪异词缀', emoji: '☠️' },
    elite_clumsy: { cn: '邪异词缀 · 笨手笨脚', cat: '邪异词缀', emoji: '🕸️' },
    item_rod_of_atos: { cn: '阿托斯之棍', cat: '装备魔改' },
    item_gungir: { cn: '缚灵索', cat: '装备魔改' },
    item_dc_princes_knife: { cn: '亲王短刀', cat: '古董' },
    item_dark_carnival_relic_deadeye_flintlocks: { cn: '死眼燧发枪（琼英碧灵）', cat: '专属纪念品', hero: 'muerta' },
    item_dark_carnival_relic_aggrons_lucky_tibia: { cn: '蓝胖幸运胫骨', cat: '通用纪念品' },
    item_dark_carnival_relic_lifeline_chain: { cn: '救生锯链（伐木机）', cat: '专属纪念品', hero: 'shredder' },
    item_dark_carnival_relic_dimensional_blade: { cn: '次元之刃（虚无之灵）', cat: '专属纪念品', hero: 'void_spirit' },
    item_dark_carnival_relic_dimensional_blade_buff: { cn: '次元之刃顺劈状态（虚无之灵）', cat: '专属纪念品', hero: 'void_spirit' },
    item_dark_carnival_relic_gleaming_hammer: { cn: '闪耀重锤（破晓辰星）', cat: '专属纪念品', hero: 'dawnbreaker' },
    item_dark_carnival_relic_pulsar_explosion: { cn: '脉冲星爆（破晓辰星）', cat: '专属纪念品', hero: 'dawnbreaker' },
    npc_dota_dark_carnival_funhouse_event_npc_tubby_grow_Description: { cn: '事件 NPC 胖胖 · 变大祝福', cat: '事件 NPC', emoji: '🎪' },
    npc_dota_dark_carnival_funhouse_event_npc_tubby_shrink_Description: { cn: '事件 NPC 胖胖 · 变小祝福', cat: '事件 NPC', emoji: '🎪' },
    npc_dota_dark_carnival_funhouse_event_npc_tonko_cooldown_reduction_Description: { cn: '事件 NPC 东哥 · 减冷却交易', cat: '事件 NPC', emoji: '🎪' },
    npc_dota_dark_carnival_funhouse_event_npc_tonko_aoe_bonus_Description: { cn: '事件 NPC 东哥 · 加范围交易', cat: '事件 NPC', emoji: '🎪' },
    spread_count: { cn: '剧毒术士 · 剧毒瘟疫传染', cat: '英雄技能', hero: 'venomancer' },
    DOTA_DarkCarnivalAchievement_win_with_all_souvenirs: { cn: '全纪念品通关成就', cat: '官方成就', emoji: '🏅' },
  };

  const PATCH_STAT_CN = {
    AbilityCooldown: '冷却时间（秒）',
    AbilityManaCost: '魔法消耗',
    special_bonus_scepter: '阿哈利姆神杖效果',
    damage_threshold_pct_of_max: '伤害触发阈值（%最大血量）',
    drain_start_pct_per_sec: '起步衰减速度（%/秒）',
    ward_base_damage: '瘟疫守卫基础攻击',
    ward_max_health: '瘟疫守卫最大生命值',
    refresh_pct: '技能刷新概率（%）',
    strength_drain_per_second: '每秒吸取力量',
    min_strength_pct: '最低保留力量比例（%）',
    min_model_scale_pct: '最小模型缩放比例（%）',
    armor_reduction_per_attack: '每击削减护甲',
    max_spread_targets: '最大传染目标上限',
    madness_warning_threshold: '狂乱预警阈值',
    PathfindingSearchDepthScale: '怪物寻路搜索深度缩放',
    override_block: '奇境魔改配置',
    description: '机制 / 技能说明',
  };

  function resolvePatchEntity(rawId) {
    const id = String(rawId || '').trim();
    const cleanId = id.replace(/_dc$/, '');
    const dict = PATCH_ENTITY_DICT[id] || PATCH_ENTITY_DICT[cleanId];
    let cn = dict ? dict.cn : '';
    let cat = dict ? dict.cat : '';
    let icon = '';
    let emoji = (dict && dict.emoji) || '⚙️';

    const item = (DC.itemById && (DC.itemById[id] || DC.itemById[cleanId])) || null;
    const entry = (DC.entryById && (DC.entryById[id] || DC.entryById[cleanId])) || null;
    const ability = (DC.abilityById && (DC.abilityById[id] || DC.abilityById[cleanId])) || null;

    if (ability) {
      if (!cn) cn = `${ability.heroCn ? `${ability.heroCn} · ` : ''}${ability.cn || ability.en || id}`;
      if (!cat) cat = '英雄技能';
      if (ability.icon) icon = ability.icon;
    }
    if (entry) {
      if (!cn) cn = entry.title || entry.cn || id;
      if (!cat) {
        cat = entry.category === 'relic' ? (entry.exclusive ? '专属纪念品' : '通用纪念品')
          : entry.category === 'antique' ? '古董'
          : entry.category === 'hazard' ? '精英词缀'
          : '奇境图鉴';
      }
      if (!icon && entry.icon) icon = entry.icon;
    }
    if (item) {
      if (!cn) cn = item.cn || item.en || id;
      if (!cat) cat = '装备魔改';
      if (!icon && item.icon) icon = item.icon;
    }
    if (!icon && dict && dict.hero && DC.heroBySlug && DC.heroBySlug[dict.hero]) {
      icon = DC.heroBySlug[dict.hero].icon || DC.heroBySlug[dict.hero].vert_icon || '';
    }
    if (!icon && DC.heroBySlug) {
      // Auto-detect hero prefix like dawnbreaker_*, mars_*, oracle_*, shredder_*, etc.
      const heroSlug = Object.keys(DC.heroBySlug).find((s) => id.startsWith(s + '_'));
      if (heroSlug) {
        const h = DC.heroBySlug[heroSlug];
        if (!cn) cn = `${h.cn} · ${id.slice(heroSlug.length + 1).replace(/_dc$/, '').replace(/_/g, ' ')}`;
        if (!cat) cat = '英雄技能';
        icon = h.icon || h.vert_icon || '';
      }
    }
    if (!cn) {
      if (id.includes('morphling_boss')) { cn = '变体精灵 Boss 机制'; cat = 'Boss 机制'; emoji = '👹'; }
      else if (id.startsWith('npc_dota_')) { cn = id.replace(/^npc_dota_(?:dark_carnival_)?/, ''); cat = '关卡单位'; emoji = '👾'; }
      else if (id.startsWith('item_dark_carnival_relic_')) { cn = id.replace(/^item_dark_carnival_relic_/, '').replace(/_/g, ' '); cat = '纪念品'; emoji = '🏺'; }
      else { cn = id; cat = cat || '底层参数'; }
    }
    return { cn, cat: cat || '机制调整', icon, emoji };
  }

  function localizePatchStatKey(key) {
    if (PATCH_STAT_CN[key]) return PATCH_STAT_CN[key];
    if (/Note\d*$/i.test(key)) return '技能机制补充说明';
    const localized = DC.localizeStatKey ? DC.localizeStatKey(key) : key;
    return localized || key;
  }

  function stripHtmlBrief(s) {
    return String(s || '')
      .replace(/<br\s*\/?>/gi, ' · ')
      .replace(/<\/?h1>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/%%%/g, '%')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function renderParsedChangesCards(changes) {
    if (!Array.isArray(changes) || !changes.length) return '';

    // Collapse noisy identical monster pathfinding tweaks into 1 clean card
    const monsterPathItems = [];
    const regularChanges = [];
    changes.forEach((ch) => {
      if (ch.stat_key === 'PathfindingSearchDepthScale' && String(ch.entity_id || '').startsWith('npc_dota_')) {
        monsterPathItems.push(ch);
      } else {
        regularChanges.push(ch);
      }
    });

    // Group remaining changes by entity_id so each hero/item/relic renders as 1 crisp card
    const grouped = [];
    const byEnt = new Map();
    regularChanges.forEach((ch) => {
      const key = String(ch.entity_id || ch.file || 'other');
      if (!byEnt.has(key)) {
        const g = { entity_id: key, items: [] };
        byEnt.set(key, g);
        grouped.push(g);
      }
      byEnt.get(key).items.push(ch);
    });

    if (monsterPathItems.length) {
      grouped.push({
        entity_id: '__monsters_pathfinding__',
        custom: {
          cn: `${monsterPathItems.length} 种奇境怪物单位 · 寻路优化`,
          cat: '怪物 AI 优化',
          emoji: '👾',
          dirClass: 'is-rework',
          dirLabel: '⚙ AI / 寻路优化',
          items: [{
            kind: 'removed_stat',
            stat_key: 'PathfindingSearchDepthScale',
            old_val: '0.1–0.2（受限寻路）',
            new_val: '移除限制（更少卡墙）',
            direction: 'change',
          }],
        },
      });
    }

    return `
      <div class="patch-diff-list">
        ${grouped.slice(0, 10).map((g) => {
          const meta = g.custom || resolvePatchEntity(g.entity_id);
          const items = g.custom ? g.custom.items : g.items;

          // Determine overall buff/nerf/new/rework accent for the card
          let dirClass = (g.custom && g.custom.dirClass) || 'is-rework';
          let dirLabel = (g.custom && g.custom.dirLabel) || '↻ 机制 / 文案改动';
          if (!g.custom) {
            const firstNum = items.find((x) => x.kind === 'numeric' || x.kind === 'added_stat' || x.kind === 'added_entity' || x.kind === 'removed_stat');
            if (firstNum) {
              const lowerBetter = /cooldown|mana|cost|drain|penalty|delay|threshold/i.test(firstNum.stat_key || '');
              if (firstNum.kind === 'added_entity' || firstNum.kind === 'added_stat') {
                dirClass = 'is-new';
                dirLabel = '✦ 新增词条 / 效果';
              } else if (firstNum.kind === 'removed_stat') {
                dirClass = 'is-nerf';
                dirLabel = '− 移除属性';
              } else if (firstNum.direction === 'up') {
                dirClass = lowerBetter ? 'is-nerf' : 'is-buff';
                dirLabel = lowerBetter ? '▲ 消耗/冷却上调' : '▲ 数值加强';
              } else if (firstNum.direction === 'down') {
                dirClass = lowerBetter ? 'is-buff' : 'is-nerf';
                dirLabel = lowerBetter ? '▼ 消耗/冷却降低' : '▼ 数值下调';
              }
            }
          }

          return `
            <div class="patch-diff-card ${dirClass}">
              ${meta.icon
                ? `<img class="patch-diff-ico" src="${DC.esc(meta.icon)}" alt="${DC.esc(meta.cn)}" loading="lazy">`
                : `<div class="patch-diff-ico-badge" aria-hidden="true">${meta.emoji || '⚙️'}</div>`}
              <div class="patch-diff-body">
                <div class="patch-diff-head">
                  <span class="patch-diff-name">${DC.esc(meta.cn)}</span>
                  <span class="patch-tag-cat">${DC.esc(meta.cat)}</span>
                  <span class="patch-tag-dir ${dirClass}">${DC.esc(dirLabel)}</span>
                </div>
                <div class="patch-kv-rows">
                  ${items.slice(0, 4).map((it) => {
                    const label = localizePatchStatKey(it.stat_key);
                    if (it.kind === 'tooltip') {
                      const oldClean = stripHtmlBrief(it.old_val);
                      const newClean = stripHtmlBrief(it.new_val);
                      return `
                        <div class="patch-tooltip-diff">
                          ${oldClean ? `<div class="patch-tooltip-line is-old"><strong>改动前：</strong>${DC.esc(oldClean.slice(0, 180))}${oldClean.length > 180 ? '…' : ''}</div>` : ''}
                          ${newClean ? `<div class="patch-tooltip-line is-new"><strong>改动后：</strong>${DC.esc(newClean.slice(0, 200))}${newClean.length > 200 ? '…' : ''}</div>` : ''}
                        </div>
                      `;
                    }
                    if (it.kind === 'added_entity' || it.kind === 'added_stat') {
                      const nvMeta = /^item_/.test(String(it.new_val || '')) ? resolvePatchEntity(it.new_val) : null;
                      const nvText = nvMeta && nvMeta.cn && nvMeta.cn !== it.new_val ? `${nvMeta.cn}（${it.new_val.replace(/^item_dark_carnival_relic_/, '')}）` : it.new_val;
                      return `
                        <div class="patch-kv-row">
                          <span class="patch-kv-key">${DC.esc(label)}：</span>
                          <span class="patch-val-new">新增 ${DC.esc(nvText)}</span>
                        </div>
                      `;
                    }
                    if (it.kind === 'removed_stat') {
                      const ovMeta = /^item_/.test(String(it.old_val || '')) ? resolvePatchEntity(it.old_val) : null;
                      const ovText = ovMeta && ovMeta.cn && ovMeta.cn !== it.old_val ? `${ovMeta.cn}（${it.old_val.replace(/^item_dark_carnival_relic_/, '')}）` : it.old_val;
                      return `
                        <div class="patch-kv-row">
                          <span class="patch-kv-key">${DC.esc(label)}：</span>
                          <span class="patch-val-old">${DC.esc(ovText)}</span>
                          ${it.new_val ? `<span class="patch-val-arrow">→</span><span class="patch-val-new">${DC.esc(it.new_val)}</span>` : '<span class="text-crimson" style="font-size:11.5px;font-weight:700">仅该英雄池移除</span>'}
                        </div>
                      `;
                    }
                    return `
                      <div class="patch-kv-row">
                        <span class="patch-kv-key">${DC.esc(label)}：</span>
                        <span class="patch-val-old">${DC.esc(it.old_val)}</span>
                        <span class="patch-val-arrow">→</span>
                        <span class="patch-val-new${dirClass === 'is-nerf' ? ' is-nerf' : ''}">${DC.esc(it.new_val)}</span>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function normPctVal(v, cap = 100) {
    const n = Number(v || 0);
    if (!Number.isFinite(n)) return 0;
    return n > cap ? n / 100 : n;
  }

  function cleanText(str) {
    if (!str) return '';
    return String(str)
      .replace(/（\s*EDarkCarnival[^）]*）/g, '')
      .replace(/\(\s*EDarkCarnival[^)]*\)/g, '')
      .replace(/EDarkCarnival[A-Za-z0-9_]+/g, '')
      .replace(/m_nAscensionReducedScalingStartLevel/g, '升格 5 拐点')
      .replace(/CreatureLevelUp\(Asc\)/g, '随升格等级自动升级')
      .replace(/Attack Damage/g, '攻击力')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function getDifficultyName(n) {
    return `难 ${n}`;
  }

  function calcBossStatsAtDiff(boss, diffN) {
    return DC.calcBossStatsAtDiff(boss, diffN);
  }

  const ELITE_CN_TO_ID = {
    '致命': 'elite_extra_strong',
    '迅捷': 'elite_extra_fast',
    '电击': 'elite_shock',
    '燃烧的': 'elite_burning',
    '冻人': 'elite_freezing',
    '大步流星': 'elite_meteoric',
    '闪亮': 'elite_flicker',
    '护身甲盾': 'elite_bulwark',
    '外壳': 'elite_shell',
    '虫群': 'elite_swarm',
    '控制拉满': 'elite_disable',
    '丧心病狂': 'elite_frenzy',
    '生命力顽强': 'elite_revival',
    '腐朽': 'elite_decay',
    '一丝微光': 'elite_glimmer',
    '笨手笨脚': 'elite_clumsy',
    '爆炸性': 'elite_explosive',
    '醉酒': 'elite_drunk',
    '石化': 'elite_stone',
    '不稳定': 'elite_unstable',
  };

  const COMMON_ELITE_IDS = new Set([
    'elite_extra_strong', 'elite_extra_fast', 'elite_shock', 'elite_burning',
    'elite_freezing', 'elite_meteoric', 'elite_flicker', 'elite_bulwark',
    'elite_shell', 'elite_swarm',
  ]);

  const BOSS_POOL_ELITE_IDS = new Set([
    'elite_extra_fast', 'elite_shock', 'elite_burning',
    'elite_freezing', 'elite_meteoric', 'elite_flicker',
  ]);

  function findEliteByCn(cnName) {
    if (!cnName) return null;
    if (DC.entryById && DC.entryById[cnName]) return DC.entryById[cnName];
    const mappedId = ELITE_CN_TO_ID[String(cnName).trim()];
    if (mappedId && DC.entryById && DC.entryById[mappedId]) return DC.entryById[mappedId];
    const list = (DC.entriesByCategory && DC.entriesByCategory.elite) || [];
    return list.find((e) => e.title === cnName)
      || list.find((e) => e.title && e.title.startsWith(cnName))
      || list.find((e) => e.title && e.title.includes(cnName))
      || null;
  }

  // ==========================================================================
  // 2. VIEW 1: #/boss (and alias #/stages) — Boss Bestiary, 16-Stage Economy, NPCs & Aghanim
  // ==========================================================================
  const bossState = {
    subtab: 'bestiary',
    bossId: 'cogliacci',
    diff: 6,
    simMode: 'stage', // 'stage' | 'fullrun'
    simDiff: 10,
    simStage: 9,
    simStars: 1.5,
    simNoDeath: true,
    simVipEvent: 'none', // 'none' | 'vip_gold' | 'fortuna_safe' | 'fortuna_mid' | 'fortuna_jackpot'
    simElites: -1, // -1 = auto from VPK difficulty & stage eligibility
    simChicken: false,
    simOverflowPct: 10, // extra monster overflow % (0, 10, 20)
    simCogStartGold: true, // +100g starting gold from cog tree
    // Full-run specific controls
    frNoDeathStages: 8,
    frElites: -1, // -1 = auto from VPK Ascension formula (3 + 1.5 * asc)
    frChickens: 0,
    frSideObjs: 3,
    frPvpGold: 2500,
    frEggReward: 0, // 0 | 1000 | 2000 (Eggmund quest)
    simRerolls: 2,
    simLives: 1,
    simTomes: 1,
    npcFilter: 'all',
    npcQuery: '',
    creepId: 'npc_dota_giga_melee_clown',
    creepFaction: 'all',
    creepAct: 0,
    creepRole: 'all',
    creepQuery: '',
    creepStage: 0,
    creepElite: false,
  };

  let _creepsWikiCache = null;
  let _creepsWikiLoading = false;

  function ensureCreepsWikiData(container) {
    if (_creepsWikiCache) return _creepsWikiCache;
    if (!_creepsWikiLoading) {
      _creepsWikiLoading = true;
      fetch('data/creeps_wiki.json?v=405')
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          _creepsWikiCache = json || { creeps: [], scaling: {}, stages: {} };
          _creepsWikiLoading = false;
          if (container && bossState.subtab === 'creeps') {
            renderBossView(container, {});
          }
        })
        .catch(() => {
          _creepsWikiLoading = false;
        });
    }
    return null;
  }

  function getCreepLangKey() {
    const raw = String(
      (window.DC && window.DC.state && window.DC.state.lang)
      || (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang)
      || 'zh'
    ).toLowerCase();
    if (raw.startsWith('zh')) return 'zh';
    if (raw.startsWith('ru')) return 'ru';
    if (raw.startsWith('es')) return 'es';
    if (raw.startsWith('th')) return 'th';
    return 'en';
  }

  function calcCreepStats(creep, stageNum, diffN, isElite, scaling) {
    const sc = scaling || {};
    const d = Math.max(1, Number(diffN || 1));
    const asc = d - 1;
    const redStart = Number(sc.reduced_start_asc != null ? sc.reduced_start_asc : 4);
    const redFac = Number(sc.reduced_factor || (1 / 3));
    const hpPct = Number(sc.asc_hp_pct || 9);
    const dmgPct = Number(sc.asc_dmg_pct || 6);

    const effAsc = asc <= redStart ? asc : redStart + (asc - redStart) * redFac;
    const hpMult = 1 + (hpPct / 100) * effAsc;
    const dmgMult = 1 + (dmgPct / 100) * effAsc;

    const stg = Math.max(1, Number(stageNum || creep.default_stage || 1));
    const baseLv = Math.max(1, Number(creep.base_level || 1));
    const stageDelta = Math.max(0, stg - baseLv);
    const isTrash = Number(creep.trash_ratio || 0) > 0;

    const eliteBonusLv = isElite
      ? (isTrash ? (Number(sc.elite_bonus_lv || 4) + Number(sc.elite_trash_bonus_lv || 10)) : Number(sc.elite_bonus_lv || 4))
      : 0;
    const extraLv = stageDelta + eliteBonusLv;
    const curLv = baseLv + extraLv;

    let rawHp = Number(creep.hp || 0) + Number(creep.hp_gain || 0) * extraLv;
    if (isElite) {
      if (isTrash) {
        const floors = sc.elite_trash_health_floor || {};
        const fl = Number(floors[String(stg)] || floors['12'] || 2450);
        rawHp = Math.max(rawHp, fl);
      } else {
        rawHp += Number(sc.elite_bonus_hp || 500) + Number(sc.elite_bonus_hp_per_round || 400) * stg;
      }
    }

    const hp = Math.round(rawHp * hpMult);
    const atkMin = Math.round((Number(creep.atk_min || 0) + Number(creep.dmg_gain || 0) * extraLv) * dmgMult);
    const atkMax = Math.round((Number(creep.atk_max || 0) + Number(creep.dmg_gain || 0) * extraLv) * dmgMult);
    const armor = Number(creep.armor || 0) + Number(creep.armor_gain || 0) * extraLv;
    const physRed = ((0.06 * armor) / (1 + 0.06 * Math.abs(armor))) * 100;
    const mr = Math.min(95, Number(creep.mr || 0) + Number(creep.mr_gain || 0) * extraLv);
    const ms = Number(creep.ms || 0) + Number(creep.ms_gain || 0) * extraLv;
    const bat = Number(creep.attack_rate || 1.7);
    const dps = bat > 0 ? Math.round(((atkMin + atkMax) / 2) / bat) : 0;

    return { d, asc, effAsc, hpMult, dmgMult, stg, curLv, extraLv, hp, atkMin, atkMax, armor, physRed, mr, ms, bat, dps, isTrash };
  }

  function renderCreepsWikiTab(container) {
    const lk = getCreepLangKey();
    const isZh = lk === 'zh';
    const isRu = lk === 'ru';
    const T = {
      loading: isZh ? '正在从官方 VPK 加载 36 种小怪与技能机制数据…' : (isRu ? 'Загрузка данных 36 мобов и механик из VPK…' : 'Loading 36 Midway creeps & VPK mechanics…'),
      all: { zh: '全部', en: 'All', ru: 'Все', es: 'Todos', th: 'ทั้งหมด' }[lk],
      clown: { zh: '🤡 小丑阵营', en: '🤡 Clown', ru: '🤡 Клоуны', es: '🤡 Payasos', th: '🤡 ตัวตลก' }[lk],
      frog: { zh: '🐸 沼泽蛙族', en: '🐸 Frog', ru: '🐸 Лягушки', es: '🐸 Sapos', th: '🐸 กบ' }[lk],
      cosmic: { zh: '🌌 虚空深渊', en: '🌌 Cosmic', ru: '🌌 Космос', es: '🌌 Cósmico', th: '🌌 คอสมิก' }[lk],
      act1: { zh: '第1幕', en: 'Act 1', ru: 'Акт 1', es: 'Acto 1', th: 'องก์ 1' }[lk],
      act2: { zh: '第2幕', en: 'Act 2', ru: 'Акт 2', es: 'Acto 2', th: 'องก์ 2' }[lk],
      act3: { zh: '第3幕', en: 'Act 3', ru: 'Акт 3', es: 'Acto 3', th: 'องก์ 3' }[lk],
      heavy: { zh: '🔥 高危精英', en: '🔥 Heavy', ru: '🔥 Элита', es: '🔥 Pesados', th: '🔥 ตัวโหด' }[lk],
      caster: { zh: '⚡ 技能怪', en: '⚡ Casters', ru: '⚡ Маги', es: '⚡ Habilidad', th: '⚡ ใช้สกิล' }[lk],
      trash: { zh: '🗡️ 常规杂兵', en: '🗡️ Trash', ru: '🗡️ Крипы', es: '🗡️ Básicos', th: '🗡️ ลูกน้อง' }[lk],
      searchPh: { zh: '搜索小怪中英文名或关卡 (如 投挞 / 狱卒 / 3-2)…', en: 'Search creep name or stage (e.g. Gaoler, Tartillery, 3-2)…', ru: 'Поиск моба или стадии (Надзиратель, 3-2)…', es: 'Buscar enemigo o fase (3-2)…', th: 'ค้นหาชื่อมอนสเตอร์หรือด่าน (3-2)…' }[lk],
      eliteOff: { zh: '普通形态', en: 'Normal Form', ru: 'Обычный', es: 'Normal', th: 'ร่างปกติ' }[lk],
      eliteOn: { zh: '🔥 精英形态 (+4/+14级)', en: '🔥 Elite Form (+4/+14 Lv)', ru: '🔥 Элита (+4/+14 ур.)', es: '🔥 Élite (+4/+14 Nv)', th: '🔥 ร่างอีลิท (+4/+14 Lv)' }[lk],
      ccImm: { zh: '🛡️ 绝对霸体 · 免疫控制', en: '🛡️ CC Immune', ru: '🛡️ Иммунитет к контролю', es: '🛡️ Inmune a CC', th: '🛡️ กันสถานะควบคุม' }[lk],
      ccOk: { zh: '✅ 可被眩晕/控制', en: '✅ Stunnable', ru: '✅ Уязвим к контролю', es: '✅ Aturdible', th: '✅ สตั๊นได้' }[lk],
      hpLbl: { zh: '生命值 (HP)', en: 'Health (HP)', ru: 'Здоровье (HP)', es: 'Vida (HP)', th: 'พลังชีวิต (HP)' }[lk],
      atkLbl: { zh: '攻击力 (ATK)', en: 'Attack Damage', ru: 'Урон атаки', es: 'Daño de Ataque', th: 'พลังโจมตี (ATK)' }[lk],
      armLbl: { zh: '护甲 / 物理减伤', en: 'Armor / Phys Red.', ru: 'Броня / Физ. рез.', es: 'Armadura / Red. Fís.', th: 'เกราะ / ลดกายภาพ' }[lk],
      mrLbl: { zh: '魔法抗性', en: 'Magic Resist', ru: 'Сопр. магии', es: 'Res. Mágica', th: 'ต้านทานเวท' }[lk],
      msLbl: { zh: '移动速度 / 射程', en: 'Move Speed / Range', ru: 'Скорость / Дальн.', es: 'Vel. Mov / Rango', th: 'ความเร็ว / ระยะตี' }[lk],
      lvLbl: { zh: '出生等级 / 攻速', en: 'Spawn Lv / BAT', ru: 'Уровень / BAT', es: 'Nivel / BAT', th: 'เลเวล / BAT' }[lk],
      stageLbl: { zh: '出没关卡', en: 'Spawns In', ru: 'Стадии', es: 'Aparece en', th: 'ด่านที่พบ' }[lk],
      skillsTitle: { zh: '技能机制与释放方式（实时按当前难度换算伤害）', en: 'Abilities & Cast Mechanics (Live Scaled Damage)', ru: 'Способности и механики каста (урон на текущ. сложн.)', es: 'Habilidades y Mecánicas (Daño escalado en vivo)', th: 'สกิลและวิธีร่าย (คำนวณดาเมจตามความยากสด)' }[lk],
      noSkills: { zh: '该单位为纯普攻近战兵（无主动技能），主要依靠数量堆叠或随机获得精英词缀制造威胁。', en: 'Pure melee auto-attacker with no active spells; threatens via pack density or rolled Elite affixes.', ru: 'Боец ближнего боя без активных скиллов; опасен числом или элитными аффиксами.', es: 'Unidad cuerpo a cuerpo sin habilidades activas; amenaza por cantidad o afijos Élite.', th: 'มอนสเตอร์ตีธรรมดาไม่มีสกิลกดใช้ อันตรายจากจำนวนหรือออปชันอีลิท' }[lk],
      bkbYes: { zh: '🔴 穿 BKB（无视减益免疫）', en: '🔴 Pierces BKB', ru: '🔴 Пробивает BKB', es: '🔴 Atraviesa BKB', th: '🔴 ทะลุ BKB' }[lk],
      bkbNo: { zh: '🟢 可被 BKB 阻挡', en: '🟢 Blocked by BKB', ru: '🟢 Блокируется BKB', es: '🟢 Bloqueado por BKB', th: '🟢 กันด้วย BKB ได้' }[lk],
      phys: { zh: '物理伤害', en: 'Physical', ru: 'Физический', es: 'Físico', th: 'กายภาพ' }[lk],
      mag: { zh: '魔法伤害', en: 'Magical', ru: 'Магический', es: 'Mágico', th: 'เวทมนตร์' }[lk],
      pure: { zh: '纯粹伤害', en: 'Pure', ru: 'Чистый', es: 'Puro', th: 'แท้จริง' }[lk],
      mech: { zh: '机制/控制', en: 'Mechanic', ru: 'Механика', es: 'Mecánica', th: 'กลไก' }[lk],
    };

    const data = ensureCreepsWikiData(container);
    if (!data || !Array.isArray(data.creeps) || !data.creeps.length) {
      return `<div class="theater-frame card-pad" style="text-align:center;padding:38px;color:var(--text-dim)">${DC.esc(T.loading)}</div>`;
    }

    const allCreeps = data.creeps;
    const q = String(bossState.creepQuery || '').trim().toLowerCase();
    const filtered = allCreeps.filter((c) => {
      if (bossState.creepFaction !== 'all' && c.faction !== bossState.creepFaction) return false;
      if (bossState.creepAct > 0 && !(c.acts || []).includes(bossState.creepAct)) return false;
      if (bossState.creepRole !== 'all') {
        if (bossState.creepRole === 'trash') {
          if (c.role !== 'trash' && c.role !== 'summon') return false;
        } else if (c.role !== bossState.creepRole) {
          return false;
        }
      }
      if (q) {
        const hay = [
          c.id,
          c.names.zh,
          c.names.en,
          c.names.ru,
          c.names.es,
          c.names.th,
          ...(c.stage_codes || []),
          ...(c.abilities || []).map((a) => `${a.names.zh} ${a.names.en}`),
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    let active = filtered.find((c) => c.id === bossState.creepId) || filtered[0] || allCreeps[0];
    if (active) bossState.creepId = active.id;

    // Resolve stage for active creep
    const validStages = (active && active.stages && active.stages.length) ? active.stages : [active ? active.default_stage : 1];
    let curStage = validStages.includes(bossState.creepStage) ? bossState.creepStage : validStages[0];
    bossState.creepStage = curStage;

    const st = calcCreepStats(active, curStage, bossState.diff, bossState.creepElite, data.scaling);
    const diffJumps = [1, 5, 6, 10, 20, 30, 50, 60];
    const diffName = isZh ? `难 ${bossState.diff}` : (isRu ? `Сложн. ${bossState.diff}` : `Diff ${bossState.diff}`);
    const cName = active.names[lk] || active.names.en || active.names.zh;
    const cSubName = isZh ? active.names.en : (lk === 'en' ? '' : active.names.en);
    const fmtCompact = (n) => (n >= 100000 ? `${(n / 1000).toFixed(0)}k` : (n >= 10000 ? `${(n / 1000).toFixed(1)}k` : DC.fmtNum(n)));

    const filterHtml = `
      <div class="creep-filter-bar">
        <div class="creep-filter-group">
          ${[
            { k: 'all', l: `${T.all} (${allCreeps.length})` },
            { k: 'clown', l: T.clown },
            { k: 'frog', l: T.frog },
            { k: 'cosmic', l: T.cosmic },
          ].map((f) => `<button type="button" class="creep-pill${bossState.creepFaction === f.k ? ' is-active' : ''}" data-creep-faction="${f.k}">${f.l}</button>`).join('')}
        </div>
        <div class="creep-filter-group">
          ${[
            { a: 0, l: T.all },
            { a: 1, l: T.act1 },
            { a: 2, l: T.act2 },
            { a: 3, l: T.act3 },
          ].map((x) => `<button type="button" class="creep-pill${bossState.creepAct === x.a ? ' is-active' : ''}" data-creep-act="${x.a}">${x.l}</button>`).join('')}
        </div>
        <div class="creep-filter-group">
          ${[
            { r: 'all', l: T.all },
            { r: 'heavy', l: T.heavy },
            { r: 'caster', l: T.caster },
            { r: 'trash', l: T.trash },
          ].map((x) => `<button type="button" class="creep-pill${bossState.creepRole === x.r ? ' is-active' : ''}" data-creep-role="${x.r}">${x.l}</button>`).join('')}
          <input type="search" id="creep-search-input" class="creep-search" value="${DC.esc(bossState.creepQuery || '')}" placeholder="${DC.esc(T.searchPh)}" autocomplete="off" spellcheck="false">
        </div>
      </div>
    `;

    const gridHtml = `
      <div class="creep-grid" role="listbox" aria-label="Select Creep">
        ${filtered.length ? filtered.map((c) => {
          const isAct = c.id === active.id;
          const previewStage = (c.stages && c.stages[0]) || c.default_stage || 1;
          const ps = calcCreepStats(c, previewStage, bossState.diff, bossState.creepElite, data.scaling);
          const nm = c.names[lk] || c.names.en;
          const facCls = `creep-fac-${c.faction}`;
          const stgBadge = (c.stage_codes && c.stage_codes.length) ? (c.stage_codes.length > 2 ? `${c.stage_codes[0]}~${c.stage_codes[c.stage_codes.length - 1]}` : c.stage_codes.join('/')) : '';
          return `
            <button type="button" class="creep-pick${isAct ? ' is-active' : ''}" data-pick-creep="${DC.esc(c.id)}">
              <img src="${DC.esc(c.icon)}" alt="${DC.esc(nm)}" loading="lazy">
              <div class="creep-pick-body">
                <div class="creep-pick-name">${DC.esc(nm)}</div>
                <div class="creep-pick-sub">
                  <span class="${facCls}">${DC.esc(stgBadge)}</span>
                  <span>❤️ ${DC.esc(fmtCompact(ps.hp))}</span>
                  <span>⚔️ ${DC.esc(fmtCompact(ps.atkMax))}</span>
                </div>
              </div>
            </button>
          `;
        }).join('') : `<div class="text-dim" style="grid-column:1/-1;padding:18px;text-align:center">${isZh ? '没有匹配的小怪，试试清空搜索词' : (isRu ? 'Подходящие мобы не найдены.' : 'No matching creeps found.')}</div>`}
      </div>
    `;

    const stagePillsHtml = validStages.map((sNum) => {
      const meta = (data.stages && data.stages[String(sNum)]) || { code: `S${sNum}` };
      return `<button type="button" class="creep-pill${curStage === sNum ? ' is-active' : ''}" data-creep-stage="${sNum}">${DC.esc(meta.code)}</button>`;
    }).join('');

    const dtBadge = (dt) => {
      if (dt === 'physical') return `<span class="boss-role-tag dmg-phys">${T.phys}</span>`;
      if (dt === 'magical') return `<span class="boss-role-tag dmg-mag">${T.mag}</span>`;
      if (dt === 'pure') return `<span class="boss-role-tag dmg-pure">${T.pure}</span>`;
      return `<span class="boss-role-tag dmg-mech">${T.mech}</span>`;
    };

    const skillsListHtml = (active.abilities && active.abilities.length)
      ? `<div class="card-grid-2">
          ${active.abilities.map((ab) => {
            const abName = (ab.names && (ab.names[lk] || ab.names.en || ab.names.zh)) || ab.id;
            const guide = isZh ? (ab.guide_zh || ab.guide_en) : (ab.guide_en || ab.guide_zh);
            let scaledDmgStr = '';
            if (ab.dmg_pct > 0) {
              const d1 = Math.round((st.atkMin * ab.dmg_pct) / 100);
              const d2 = Math.round((st.atkMax * ab.dmg_pct) / 100);
              scaledDmgStr = d1 === d2
                ? `${DC.fmtNum(d1)} (${ab.dmg_pct}% ATK)`
                : `${DC.fmtNum(d1)}–${DC.fmtNum(d2)} (${ab.dmg_pct}% ATK)`;
            } else if (ab.dps_pct > 0) {
              const d1 = Math.round((st.atkMin * ab.dps_pct) / 100);
              const d2 = Math.round((st.atkMax * ab.dps_pct) / 100);
              scaledDmgStr = d1 === d2
                ? `${DC.fmtNum(d1)}/s (${ab.dps_pct}% ATK/s)`
                : `${DC.fmtNum(d1)}–${DC.fmtNum(d2)}/s (${ab.dps_pct}% ATK/s)`;
            } else if (ab.dmg_flat > 0) {
              scaledDmgStr = `${DC.fmtNum(Math.round(ab.dmg_flat * st.dmgMult))}`;
            }

            return `
              <div class="creep-skill-card">
                <div class="creep-skill-head">
                  <div class="creep-skill-title">${DC.esc(abName)}</div>
                  ${scaledDmgStr ? `<span class="creep-skill-dmg">⚔️ ${DC.esc(scaledDmgStr)}</span>` : ''}
                </div>
                <div class="flex-wrap" style="gap:5px">
                  ${ab.cd > 0 ? `<span class="stat-chip">⏱ CD ${ab.cd}s</span>` : ''}
                  ${ab.cast_point > 0 ? `<span class="stat-chip">⏳ ${isZh ? '前摇' : (isRu ? 'Замах' : 'Windup')} ${ab.cast_point}s</span>` : ''}
                  ${ab.range > 0 ? `<span class="stat-chip">🎯 ${isZh ? '距离' : (isRu ? 'Дальн.' : 'Range')} ${ab.range}</span>` : ''}
                  ${ab.radius > 0 ? `<span class="stat-chip">⭕ ${isZh ? '半径' : (isRu ? 'Радиус' : 'Radius')} ${ab.radius}</span>` : ''}
                  ${ab.stun > 0 ? `<span class="stat-chip text-crimson">💫 ${isZh ? '控' : (isRu ? 'Контроль' : 'CC')} ${ab.stun}s</span>` : ''}
                  ${dtBadge(ab.damage_type)}
                  ${ab.pierces_bkb === 'yes' ? `<span class="boss-role-tag dmg-pure">${T.bkbYes}</span>` : (ab.pierces_bkb === 'no' ? `<span class="tag-pill">${T.bkbNo}</span>` : '')}
                  ${ab.stagger_pct > 0 ? `<span class="creep-stagger-pill">⚡ ${isZh ? `打掉 ${ab.stagger_pct}% 血可打断` : (isRu ? `Сбивается при -${ab.stagger_pct}% HP` : `Stagger at ${ab.stagger_pct}% HP`)}</span>` : ''}
                </div>
                <div class="creep-skill-guide">${DC.esc(guide)}</div>
              </div>
            `;
          }).join('')}
        </div>`
      : `<div class="velvet-card card-pad text-dim" style="font-size:13.5px">${DC.esc(T.noSkills)}</div>`;

    const detailHtml = `
      <div class="theater-frame creep-stage-card">
        <div class="creep-stage-top">
          <div class="creep-stage-id">
            <img class="creep-stage-ico" src="${DC.esc(active.icon)}" alt="${DC.esc(cName)}">
            <div>
              <div class="flex-wrap" style="gap:6px;margin-bottom:4px">
                <span class="tag-pill">${active.faction === 'clown' ? T.clown : (active.faction === 'frog' ? T.frog : T.cosmic)}</span>
                ${active.cc_immune ? `<span class="creep-cc-immune">${T.ccImm}</span>` : `<span class="tag-pill">${T.ccOk}</span>`}
                ${active.is_ranged ? `<span class="tag-pill">${isZh ? '🏹 远程单位' : (isRu ? '🏹 Дальний бой' : '🏹 Ranged')}</span>` : `<span class="tag-pill">${isZh ? '🗡️ 近战单位' : (isRu ? '🗡️ Ближний бой' : '🗡️ Melee')}</span>`}
              </div>
              <h2 class="display-title" style="margin:0;font-size:22px;color:var(--gold-bright)">
                ${DC.esc(cName)}${cSubName && cSubName !== cName ? ` <span style="font-size:13px;font-weight:500;color:var(--text-dim)">${DC.esc(cSubName)}</span>` : ''}
              </h2>
              <div class="text-muted" style="font-size:12px;margin-top:3px">
                ${isZh
                  ? `基础血量 ${DC.fmtNum(active.hp)}（每级 +${DC.fmtNum(active.hp_gain)}）· 基础攻击 ${DC.fmtNum(active.atk_min)}–${DC.fmtNum(active.atk_max)}（每级 +${DC.fmtNum(active.dmg_gain)}）· 基准等级 Lv.${active.base_level}`
                  : isRu
                    ? `Баз. HP ${DC.fmtNum(active.hp)} (+${DC.fmtNum(active.hp_gain)}/ур.) · Баз. ATK ${DC.fmtNum(active.atk_min)}–${DC.fmtNum(active.atk_max)} (+${DC.fmtNum(active.dmg_gain)}/ур.) · Баз. ур. ${active.base_level}`
                    : `Base HP ${DC.fmtNum(active.hp)} (+${DC.fmtNum(active.hp_gain)}/lv) · Base ATK ${DC.fmtNum(active.atk_min)}–${DC.fmtNum(active.atk_max)} (+${DC.fmtNum(active.dmg_gain)}/lv) · Base Lv.${active.base_level}`}
              </div>
            </div>
          </div>

          <div class="flex-wrap" style="gap:8px;align-items:center">
            <span class="text-muted" style="font-size:12px;font-weight:700">${T.stageLbl}:</span>
            ${stagePillsHtml}
            <button type="button" class="creep-pill${bossState.creepElite ? ' is-elite-on' : ''}" data-creep-elite="1">
              ${bossState.creepElite ? T.eliteOn : T.eliteOff}
            </button>
          </div>
        </div>

        <div class="diff-bar">
          <div class="diff-stepper">
            <button type="button" class="diff-btn" data-boss-diff-step="-1" aria-label="Decrease Difficulty">−</button>
            <span class="diff-readout${bossState.diff <= 5 ? ' is-normal' : ''}">${DC.esc(diffName)} · ${isZh ? `升格 ${st.asc}` : (isRu ? `Возн. ${st.asc}` : `Asc ${st.asc}`)}</span>
            <button type="button" class="diff-btn" data-boss-diff-step="1" aria-label="Increase Difficulty">+</button>
          </div>
          <div class="diff-jumps">
            ${diffJumps.map((n) => `
              <button type="button" class="diff-jump${bossState.diff === n ? ' is-active' : ''}" data-boss-diff="${n}">${isZh ? `难 ${n}` : (isRu ? `Сл.${n}` : `D${n}`)}</button>
            `).join('')}
          </div>
        </div>

        <div class="creep-stat-grid">
          <div class="boss-stat-card">
            <div class="boss-stat-k">${T.hpLbl}</div>
            <div class="boss-stat-v">${DC.fmtNum(st.hp)}</div>
            <div class="boss-stat-sub">${isZh ? `难度倍率 ×${st.hpMult.toFixed(2)}` : (isRu ? `Множ. сложн. ×${st.hpMult.toFixed(2)}` : `Diff mult ×${st.hpMult.toFixed(2)}`)}</div>
          </div>
          <div class="boss-stat-card">
            <div class="boss-stat-k">${T.atkLbl}</div>
            <div class="boss-stat-v" style="font-size:18px">${st.atkMin === st.atkMax ? DC.fmtNum(st.atkMin) : `${DC.fmtNum(st.atkMin)}–${DC.fmtNum(st.atkMax)}`}</div>
            <div class="boss-stat-sub">${isZh ? `伤害倍率 ×${st.dmgMult.toFixed(2)} · 普攻DPS ${DC.fmtNum(st.dps)}` : (isRu ? `Урон ×${st.dmgMult.toFixed(2)} · ДПС ${DC.fmtNum(st.dps)}` : `DMG ×${st.dmgMult.toFixed(2)} · DPS ${DC.fmtNum(st.dps)}`)}</div>
          </div>
          <div class="boss-stat-card">
            <div class="boss-stat-k">${T.armLbl}</div>
            <div class="boss-stat-v">${st.armor} <span style="font-size:13px;color:var(--amber)">(${st.physRed.toFixed(1)}%)</span></div>
            <div class="boss-stat-sub">${isZh ? '物理减伤比' : (isRu ? 'Физ. снижение урона' : 'Phys reduction')}</div>
          </div>
          <div class="boss-stat-card${st.mr >= 40 ? ' is-warn' : ''}">
            <div class="boss-stat-k">${T.mrLbl}</div>
            <div class="boss-stat-v" style="color:${st.mr >= 40 ? 'var(--crimson-bright)' : 'var(--cyan)'}">${st.mr}%</div>
            <div class="boss-stat-sub">${st.mr >= 40 ? (isZh ? '⚠ 较高魔抗' : (isRu ? '⚠ Высокий MR' : '⚠ High MR')) : (isZh ? '常规魔抗' : (isRu ? 'Базовый MR' : 'Base MR'))}</div>
          </div>
          <div class="boss-stat-card">
            <div class="boss-stat-k">${T.msLbl}</div>
            <div class="boss-stat-v">${st.ms} <span style="font-size:12px;color:var(--text-dim)">/ ${active.attack_range}</span></div>
            <div class="boss-stat-sub">${st.ms === 0 ? (isZh ? '固定站桩' : (isRu ? 'Неподвижен' : 'Immobile')) : (isZh ? '移速 / 攻击距离' : (isRu ? 'Скорость / Дальность' : 'MS / Attack Range'))}</div>
          </div>
          <div class="boss-stat-card">
            <div class="boss-stat-k">${T.lvLbl}</div>
            <div class="boss-stat-v">Lv.${st.curLv} <span style="font-size:12px;color:var(--text-dim)">/ ${st.bat}s</span></div>
            <div class="boss-stat-sub">${bossState.creepElite ? (st.isTrash ? (isZh ? '杂兵精英 +14级 + 保底血' : (isRu ? 'Элитный крип +14 ур. + мин. HP' : 'Trash Elite +14 Lv + Floor')) : (isZh ? '队长精英 +4级 + 额外血' : (isRu ? 'Элита +4 ур. + бонус HP' : 'Elite +4 Lv + Bonus HP'))) : (isZh ? `关卡成长 +${st.extraLv} 级` : (isRu ? `Рост стадии +${st.extraLv} ур.` : `Stage scale +${st.extraLv} Lv`))}</div>
          </div>
        </div>

        <div class="text-muted" style="font-size:11.5px;line-height:1.55">
          ${isZh
            ? `📐 录像实测公式（已用难 1 / 难 50 官方 .dem 校验 ±1 血精度）：难 2–5 每级 +9% 血 / +6% 攻，难 6+ 进入 1/3 衰减（每级 +3% 血 / +2% 攻）；当前 <strong>难 ${st.d}</strong> 倍率 <strong>×${st.hpMult.toFixed(2)} 血 / ×${st.dmgMult.toFixed(2)} 攻</strong>。跨关卡刷出按关卡数自动升级（CreatureLevelUp），精英形态额外 +4 级（杂兵精英 +14 级且触发关卡保底血量）。`
            : isRu
              ? `📐 Формула проверена по официальным .dem реплеям сложн. 1 и 50 (точность ±1 HP): сложн. 2–5 даёт +9% HP / +6% урона за ур., сложн. 6+ снижается в 3 раза (+3% HP / +2% урона); на текущей <strong>сложн. ${st.d}</strong> множитель <strong>×${st.hpMult.toFixed(2)} HP / ×${st.dmgMult.toFixed(2)} урона</strong>. Элита получает +4 ур. (мелкие крипы +14 ур. и минимальный порог HP стадии).`
              : `📐 Verified against official Diff 1 & Diff 50 .dem replays (±1 HP): Diff 2–5 adds +9% HP / +6% DMG per level, Diff 6+ scales at 1/3 (+3% HP / +2% DMG); current <strong>Diff ${st.d}</strong> = <strong>×${st.hpMult.toFixed(2)} HP / ×${st.dmgMult.toFixed(2)} DMG</strong>. Multi-stage creeps level up by stage; Elites gain +4 Lv (+14 Lv + stage HP floor for trash elites).`}
        </div>
      </div>

      <div class="section-head" style="margin-top:8px">
        <div>
          <div class="section-kicker">${isRu ? 'СПОСОБНОСТИ МОБОВ И ПОВЕДЕНИЕ КАСТА' : 'CREEP ABILITIES &amp; CAST BEHAVIOR'}</div>
          <h3 class="section-title">${T.skillsTitle}（${(active.abilities || []).length}）</h3>
        </div>
      </div>
      ${skillsListHtml}
    `;

    return filterHtml + detailHtml + gridHtml;
  }

  function getBossRoleMeta(boss) {
    if (boss.tier === 'final') return { label: '终极Boss', cls: 'boss-role-final' };
    if (boss.tier === 'secret') return { label: '隐藏Boss', cls: 'boss-role-secret' };
    if (boss.tier === 'hazard') return { label: '追击者', cls: 'boss-role-hazard' };
    if (boss.tier === 'act1') return { label: '1幕中Boss', cls: 'boss-role-mid' };
    if (boss.tier === 'act2') return { label: '2幕中Boss', cls: 'boss-role-mid' };
    return { label: '中Boss自动机', cls: 'boss-role-mid' };
  }

  function getDamageTypeBadge(dt) {
    if (!dt) return '';
    const s = String(dt);
    if (s.includes('物理')) return '<span class="boss-role-tag dmg-phys">物理伤害</span>';
    if (s.includes('魔法')) return '<span class="boss-role-tag dmg-mag">魔法伤害</span>';
    if (s.includes('纯粹')) return '<span class="boss-role-tag dmg-pure">纯粹伤害</span>';
    return `<span class="boss-role-tag dmg-mech">${DC.esc(s)}</span>`;
  }

  function renderCogliacciProgressionPanel(boss, diff) {
    if (!boss || (boss.id !== 'cogliacci' && boss.id !== 'cogliacci_transformed')) return '';
    const d = Math.max(1, Number(diff || 1));
    const asc = d - 1;
    const tierIdx = Math.min(5, Math.max(0, d - 1)); // 0..5 => 难1..难6+ (MaxLevel=6)
    const isP2 = boss.id === 'cogliacci_transformed';

    const statusResistArr = [20, 30, 40, 50, 60, 70];
    const p1WaitArr = [1.20, 1.15, 1.10, 1.05, 1.00, 0.95];
    const p2WaitArr = [1.20, 0.86, 0.52, 0.18, -0.16, -0.50];
    const whipChArr = [1.55, 1.50, 1.45, 1.40, 1.35, 1.30];
    const whipDmgArr = [2100, 2300, 2500, 2700, 2900, 3100];
    const uniSpdArr = [1300, 1400, 1500, 1600, 1700, 1800];
    const uniDmgArr = [1820, 2080, 2340, 2600, 2860, 3120];
    const uniBleedArr = ['4.0%', '4.5%', '5.0%', '5.5%', '6.0%', '6.5%'];
    const spotRadArr = [305, 290, 275, 260, 245, 230];
    const spotSpdArr = [220, 240, 255, 270, 285, 300];
    const spotDarkArr = ['31%', '33%', '35%', '37%', '39%', '41%'];
    const hookSpdArr = [800, 850, 900, 950, 1000, 1050];
    const boxIntArr = ['1.45s', '1.40s', '1.35s', '1.30s', '1.25s', '1.20s'];
    const clownCntArr = [1, 1, 1, 2, 2, 2];
    const daggerDmgArr = [1800, 2000, 2200, 2400, 2600, 2800];
    const daggerBleedArr = ['3.5%', '4.0%', '4.5%', '5.0%', '5.5%', '6.0%'];
    const wheelDmgArr = [1500, 1600, 1700, 1800, 1900, 2000];
    const wheelSpdArr = [650, 680, 710, 740, 770, 800];

    const curSr = statusResistArr[tierIdx];
    const curWait = isP2 ? p2WaitArr[tierIdx] : p1WaitArr[tierIdx];
    const curWaitStr = curWait < 0
      ? `${curWait.toFixed(2)}s（提前抢招连发！）`
      : (curWait <= 0.2 ? `${curWait.toFixed(2)}s（几乎无缝衔接）` : `${curWait.toFixed(2)}s`);
    const respawnBoxHp = 30000 + 2000 * asc;
    const hasPhase2 = d >= 4;
    const wheelUnlockHp = hasPhase2 ? '一阶段 15% 血量' : '一阶段 40% 血量';

    const curUniSpd = uniSpdArr[tierIdx];
    const curSpotRad = spotRadArr[tierIdx];
    const curSpotSpd = spotSpdArr[tierIdx];

    const escalations = [
      {
        name: '驯兽长鞭（每放 1 次永久变粗）',
        badge: '每次 +2 / +3 / +4 半径 · 上限 4.0×',
        detail: `每释放 1 次长鞭，小 / 中 / 大裂地半径永久 +2 / +3 / +4（最高可叠至 4.0 倍上限）。拖到后期一鞭覆盖大半个场地，叠加难 ${d} 引导仅 ${whipChArr[tierIdx].toFixed(2)}s，容错急剧下降。`,
      },
      {
        name: '独轮飞车（每放 1 次永久加速 + 增伤）',
        badge: '每次移速 +4% · 伤害 +4%',
        detail: `当前难 ${d} 初始冲撞移速 ${curUniSpd}；每放 1 次永久 +4% 移速与 +4% 伤害（放 5 次提速至 ${Math.round(curUniSpd * 1.2)}，放 10 次飙至 ${Math.round(curUniSpd * 1.4)} 且伤害 +40%），还会沿途甩出流血飞刀（${uniBleedArr[tierIdx]}/s）。`,
      },
      {
        name: '聚光灯（每放 1 次光圈更小 + 跑更快）',
        badge: '每次移速 +5 · 半径 -2.5%',
        detail: `难 ${d} 初始安全光圈半径仅 ${curSpotRad}、移速 ${curSpotSpd}；每放 1 次安全圈永久缩小 2.5% 且移速 +5（放 8 次半径缩至 ~${Math.round(curSpotRad * 0.8)}、移速 ${curSpotSpd + 40}）。一脚踏出黑圈吃 ${spotDarkArr[tierIdx]} 最大生命/秒 灼烧${hasPhase2 ? '，真身二阶段圈内还带 -50% 治疗削弱' : ''}！`,
      },
      {
        name: '弹跳魔球（每放 1 次砸落更快）',
        badge: '每次下落速度 +8%',
        detail: '初始下落预警 1.35s，每次施法永久提升 8% 下落速度（放 5 次提速 +40%，放 10 次提速 +80%），落地留 3.5 秒灼烧区域，后期走位窗口被越压越短。',
      },
      {
        name: '奇观滚轮（每放 1 次滚轮更多 · 穿 BKB 纯伤）',
        badge: hasPhase2 ? '每次数量 +8% · 真身双倍数量 & 双倍频率' : '每次滚轮数量 +8%',
        detail: `每放 1 次滚轮总数永久 +8%（穿 BKB 纯粹伤害 ${wheelDmgArr[tierIdx]} / 滚速 ${wheelSpdArr[tierIdx]}）。${hasPhase2 ? '进入真身二阶段后滚轮总数直接 +100%（翻倍）且生成速率 +100%（翻倍）！拖久了满屏纯伤滚轮封死站位，必须抓爆发窗口速杀！' : '难 4+ 解锁真身后滚轮数量与频率会直接翻倍。'}`,
      },
    ];

    const tierRows = [
      { label: '状态抗性 (控制减免)', vals: statusResistArr.map((v) => `${v}%`) },
      { label: '一阶段 · 施法后停顿', vals: p1WaitArr.map((v) => `${v.toFixed(2)}s`) },
      { label: '真身二阶段 · 施法后停顿', vals: p2WaitArr.map((v, i) => i < 3 ? '未解锁' : (v < 0 ? `${v.toFixed(2)}s⚡` : `${v.toFixed(2)}s`)) },
      { label: '驯兽长鞭 · 引导 / 伤害', vals: whipChArr.map((v, i) => `${v.toFixed(2)}s / ${whipDmgArr[i]}`) },
      { label: '独轮飞车 · 移速 / 撞伤 / 流血', vals: uniSpdArr.map((v, i) => `${v} / ${uniDmgArr[i]} / ${uniBleedArr[i]}`) },
      { label: '聚光灯 · 光圈半径 / 黑暗秒伤', vals: spotRadArr.map((v, i) => `R${v} / ${spotDarkArr[i]}`) },
      { label: '聚光灯 · 暗影钩速度', vals: hookSpdArr.map((v) => `${v}`) },
      { label: '逃生箱 · 间隔 / 每箱小丑数', vals: boxIntArr.map((v, i) => `${v} / ${clownCntArr[i]}只`) },
      { label: '穿刺飞刀 (真身) · 单刀伤 / 流血', vals: daggerDmgArr.map((v, i) => i < 3 ? '未解锁' : `${v} / ${daggerBleedArr[i]}`) },
      { label: '奇观滚轮 (穿BKB纯伤) · 伤 / 速', vals: wheelDmgArr.map((v, i) => `${v} / ${wheelSpdArr[i]}`) },
    ];

    return `
      <div class="theater-frame card-pad boss-esc-panel">
        <div class="section-head" style="margin-bottom:12px">
          <div>
            <div class="section-kicker">DIFFICULTY SCALING &amp; IN-FIGHT ESCALATION · 源码实锤</div>
            <h3 class="section-title">📈 木偶王随难度变化（难 1 → 难 ${d}）&amp; 进场「越打越难」软狂暴机制</h3>
          </div>
          <span class="tag-pill text-gold">当前模拟：难 ${d}（技能第 ${tierIdx + 1}/6 档 · 升格 ${asc}）</span>
        </div>

        <div class="boss-esc-kpi-grid">
          <div class="boss-esc-kpi is-gold">
            <div class="text-muted" style="font-size:11px">当前状态抗性</div>
            <div class="tabular text-gold-bright" style="font-size:18px;font-weight:800;margin-top:2px">${curSr}%</div>
            <div class="text-muted" style="font-size:11px;margin-top:2px">难 1 (20%) → 难 6+ 封顶 70%</div>
          </div>
          <div class="boss-esc-kpi${curWait <= 0.2 ? ' is-danger' : ''}">
            <div class="text-muted" style="font-size:11px">${isP2 ? '真身二阶段' : '一阶段'}施法停顿</div>
            <div class="tabular" style="font-size:15px;font-weight:800;margin-top:3px;color:${curWait <= 0.2 ? '#fda4af' : 'var(--text)'}">${curWaitStr}</div>
            <div class="text-muted" style="font-size:11px;margin-top:2px">${isP2 ? '难 5 起负值提前抢招连发' : `真身二阶段同难度仅 ${p2WaitArr[tierIdx] < 0 ? p2WaitArr[tierIdx].toFixed(2) + 's 抢招' : p2WaitArr[tierIdx].toFixed(2) + 's'}`}</div>
          </div>
          <div class="boss-esc-kpi${hasPhase2 ? ' is-danger' : ''}">
            <div class="text-muted" style="font-size:11px">阶段结构 &amp; 滚轮阈值</div>
            <div style="font-size:14px;font-weight:800;margin-top:3px;color:${hasPhase2 ? '#fda4af' : 'var(--emerald)'}">${hasPhase2 ? '双阶段（含狂欢真身）' : '仅一阶段（无真身）'}</div>
            <div class="text-muted" style="font-size:11px;margin-top:2px">${wheelUnlockHp}解锁滚轮${hasPhase2 ? ' · 聚光灯 -50% 治疗' : ''}</div>
          </div>
          <div class="boss-esc-kpi">
            <div class="text-muted" style="font-size:11px">队友复活箱血量 / 小丑数</div>
            <div class="tabular text-gold" style="font-size:17px;font-weight:800;margin-top:2px">${DC.fmtNum(respawnBoxHp)} HP</div>
            <div class="text-muted" style="font-size:11px;margin-top:2px">公式 30,000 + 2,000×升格 · 每箱 ${clownCntArr[tierIdx]} 只小丑</div>
          </div>
        </div>

        <div style="font-size:12.5px;font-weight:800;color:#fda4af;margin-bottom:8px;letter-spacing:0.03em">🔥 进场后为什么「越打越难」？—— 5 大技能逐次施法永久叠层（软狂暴）</div>
        <div class="boss-esc-grid">
          ${escalations.map((es) => `
            <div class="boss-esc-card">
              <div class="boss-esc-card-head">
                <strong style="font-size:13px;color:var(--gold-bright)">${DC.esc(es.name)}</strong>
                <span class="boss-esc-badge">${DC.esc(es.badge)}</span>
              </div>
              <div style="font-size:12px;color:var(--text-dim);line-height:1.6">${DC.esc(es.detail)}</div>
            </div>
          `).join('')}
        </div>

        <div style="font-size:12.5px;font-weight:800;color:var(--gold);margin-bottom:8px">📊 难 1 → 难 6+ 全技能 6 档数值变化对照（金色列为当前所选难度档位）</div>
        <div class="boss-esc-tbl-wrap">
          <table class="boss-esc-tbl">
            <thead>
              <tr>
                <th>机制 / 技能指标</th>
                ${['难 1', '难 2', '难 3', '难 4 (真身)', '难 5 (抢招)', '难 6+ (满档)'].map((lbl, i) => `<th class="${i === tierIdx ? 'is-cur-tier' : ''}">${lbl}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${tierRows.map((row) => `
                <tr>
                  <td>${DC.esc(row.label)}</td>
                  ${row.vals.map((v, i) => `<td class="${i === tierIdx ? 'is-cur-tier' : ''}">${DC.esc(v)}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="text-muted" style="font-size:11.5px;margin-top:8px;line-height:1.55">
          💡 说明：技能基础档位在 <strong>难 6</strong> 封顶（第 6 档），但从 <strong>难 6 到难 30+ 无限冲层</strong>期间，木偶王的 <strong>总血量、护甲（+2/级）、魔抗（+6%/级）、全技能伤害倍率、以及队友复活箱血量（+2,000/级）</strong> 仍会每级持续叠加；再叠加进场后的 <strong>逐次施法永久强化</strong>，这就是高难木偶王越拖越致命的核心原因。
        </div>
      </div>
    `;
  }

  function renderBossBestiaryTab() {
    const bosses = (DC.data && DC.data.bestiary) || [];
    if (!bosses.length) return '<div class="empty-state">暂无 Boss 数据</div>';
    let boss = bosses.find((b) => b.id === bossState.bossId) || bosses[0];
    bossState.bossId = boss.id;

    const st = calcBossStatsAtDiff(boss, bossState.diff);
    const role = getBossRoleMeta(boss);
    const jumps = [
      { n: 1, label: '难 1' },
      { n: 5, label: '难 5' },
      { n: 6, label: '难 6' },
      { n: 8, label: '难 8' },
      { n: 10, label: '难 10' },
      { n: 15, label: '难 15' },
      { n: 25, label: '难 25' },
      { n: 50, label: '难 50' },
      { n: 60, label: '难 60' },
    ];

    const selectorHtml = `
      <div class="boss-strip" role="tablist" aria-label="选择 Boss">
        ${bosses.map((b) => {
          const rm = getBossRoleMeta(b);
          const active = b.id === boss.id;
          const shortLabel = BOSS_SHORT_NAMES[b.id] || b.cn;
          return `
            <button type="button" class="boss-pick${active ? ' is-active' : ''}" data-pick-boss="${DC.esc(b.id)}" title="${DC.esc(b.cn)}" ${DC.tipAttrs('boss', b.id)}>
              ${b.icon ? `<img src="${DC.esc(b.icon)}" alt="${DC.esc(shortLabel)}" loading="lazy">` : ''}
              <div class="boss-pick-meta">
                <div class="boss-pick-name">${DC.esc(shortLabel)}</div>
                <span class="boss-role-tag ${rm.cls}">${rm.label}</span>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    const stageHtml = `
      <div class="theater-frame boss-stage">
        ${boss.loading_art ? `<img class="boss-stage-bg" src="${DC.esc(boss.loading_art)}" alt="">` : ''}
        <div class="boss-stage-scrim"></div>
        ${boss.vn_art ? `<img class="boss-stage-vn" src="${DC.esc(boss.vn_art)}" alt="${DC.esc(boss.cn)}">` : ''}
        <div class="boss-stage-content">
          <div class="flex-wrap">
            <span class="boss-role-tag ${role.cls}">${role.label}</span>
            <span class="tag-pill text-gold">${DC.esc(boss.act || '')}</span>
            ${boss.id === 'aghanim' ? '<span class="tag-pill text-crimson">仅 难 6 及以上触发</span>' : ''}
          </div>

          <div class="boss-stage-title-row">
            <img class="boss-stage-avatar" src="${DC.esc(boss.icon)}" alt="${DC.esc(boss.cn)}">
            <div>
              <h2 class="boss-stage-name">${DC.nameHtml(boss)}</h2>
              <div class="text-dim" style="font-size:12.5px;margin-top:3px">
                ${st.isHazard
                  ? '超时惩罚单位：无视常规击杀逻辑，每秒持续加速并在 60 秒后获得高空飞行'
                  : `基础血量 ${DC.fmtNum(boss.hp)}（每升格 +${DC.fmtNum(boss.hp_gain)}）· 护甲 ${boss.armor} (+${boss.armor_gain}/级) · 魔抗 ${boss.mr}% (+${boss.mr_gain}%/级)`}
              </div>
            </div>
          </div>

          <div class="diff-bar">
            <div class="diff-stepper">
              <button type="button" class="diff-btn" data-boss-diff-step="-1" aria-label="降低难度">−</button>
              <span class="diff-readout${bossState.diff <= 5 ? ' is-normal' : ''}">${DC.esc(getDifficultyName(bossState.diff))} · 升格 ${st.asc}</span>
              <button type="button" class="diff-btn" data-boss-diff-step="1" aria-label="提高难度">+</button>
            </div>
            <div class="diff-jumps">
              ${jumps.map((j) => `
                <button type="button" class="diff-jump${bossState.diff === j.n ? ' is-active' : ''}" data-boss-diff="${j.n}">${j.label}</button>
              `).join('')}
            </div>
          </div>

          <div class="boss-stat-grid">
            <div class="boss-stat-card">
              <div class="boss-stat-k">生命值 (HP)</div>
              <div class="boss-stat-v">${st.isHazard ? '999,999+' : DC.fmtNum(st.hp)}</div>
              <div class="boss-stat-sub">${st.isHazard ? '不可常规击杀' : `难度倍率 ×${st.hpMult.toFixed(2)}`}</div>
            </div>
            <div class="boss-stat-card">
              <div class="boss-stat-k">护甲 / 物理减伤</div>
              <div class="boss-stat-v">${st.armor} <span style="font-size:13px;color:var(--amber)">(${st.physRed.toFixed(1)}%)</span></div>
              <div class="boss-stat-sub">基础 ${boss.armor} + ${boss.armor_gain || 0}×${st.lvSteps}${st.armorCapped ? '（已封顶 150）' : ''}</div>
            </div>
            <div class="boss-stat-card${st.mr >= 65 ? ' is-warn' : ''}">
              <div class="boss-stat-k">魔法抗性</div>
              <div class="boss-stat-v" style="${st.mr >= 65 ? 'color:var(--crimson-bright)' : 'color:var(--cyan)'}">${st.mr}%</div>
              <div class="boss-stat-sub">${st.mrCapped ? `基础 ${boss.mr}% + ${boss.mr_gain || 0}%×${st.lvSteps}（已封顶 90%）` : (st.mr >= 70 ? '⚠ 极高魔抗，必配物理/纯粹' : `基础 ${boss.mr}% + ${boss.mr_gain || 0}%×${st.lvSteps}`)}</div>
            </div>
            <div class="boss-stat-card">
              <div class="boss-stat-k">攻击力 (DMG)</div>
              <div class="boss-stat-v" style="font-size:${st.hasAtk ? '18px' : '14px'}">${st.hasAtk ? `${DC.fmtNum(st.atkMin)}–${DC.fmtNum(st.atkMax)}` : '技能主导'}</div>
              <div class="boss-stat-sub">${st.hasAtk ? (st.isHazard ? '触碰秒杀级伤害' : `伤害倍率 ×${st.dmgMult.toFixed(2)}`) : '无普攻，全凭机制技能'}</div>
            </div>
            <div class="boss-stat-card">
              <div class="boss-stat-k">移动速度 (MS)</div>
              <div class="boss-stat-v">${st.ms > 0 ? st.ms : '0'}</div>
              <div class="boss-stat-sub">${st.ms === 0 ? '固定站桩炮台' : (st.isHazard ? '每秒加速 +2' : '基础移速')}</div>
            </div>
          </div>

          <div class="text-muted" style="font-size:11.5px">
            📐 录像实测官方公式（已用难 5 / 19 / 41 / 44 / 50 官方 .dem 校验 ±2 血精度）：Boss 随难度自动升级，<strong>魔抗上限 90%</strong>（木偶王难 11 封顶、幕间 Boss 难 20–21 封顶）、<strong>护甲上限 150</strong>（木偶王难 44 封顶，90.0% 物理减伤）；难 6 起每级额外叠加 +3% 血量倍率。
          </div>
        </div>
      </div>
    `;

    const abilities = Array.isArray(boss.abilities) ? boss.abilities : [];
    const skillsHtml = `
      <div class="section-head" style="margin-top:6px">
        <div>
          <div class="section-kicker">BOSS ABILITIES</div>
          <h3 class="section-title">技能机制详解（${abilities.length} 项）</h3>
        </div>
        <span class="tag-pill">悬停任意技能可查看完整悬浮提示</span>
      </div>
      <div class="card-grid-2">
        ${abilities.map((ab) => `
          <div class="boss-skill-card" ${DC.tipAttrs('ability', ab.id)}>
            <img class="boss-skill-ico" src="${DC.esc(ab.icon)}" alt="${DC.esc(ab.cn)}" loading="lazy">
            <div class="boss-skill-body">
              <div class="boss-skill-head">
                <div class="boss-skill-name">${DC.nameHtml(ab)}</div>
              </div>
              <div class="flex-wrap" style="gap:5px">
                ${ab.cooldown && ab.cooldown !== '0' ? `<span class="stat-chip">⏱ ${DC.esc(ab.cooldown)}s</span>` : ''}
                ${ab.damage ? `<span class="stat-chip text-gold">⚔️ ${DC.esc(ab.damage)}</span>` : ''}
                ${getDamageTypeBadge(ab.damage_type)}
                ${ab.pierces_bkb === '是'
                  ? '<span class="boss-role-tag dmg-pure">穿 BKB · 无视减益免疫</span>'
                  : (ab.pierces_bkb === '否' ? '<span class="tag-pill">可被 BKB 阻挡</span>' : '')}
              </div>
              <div class="boss-skill-desc">${DC.esc(cleanText(ab.desc || '机制技能'))}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    const elitePool = Array.isArray(boss.elite_50_pool) ? boss.elite_50_pool : [];
    const elitePoolHtml = elitePool.length
      ? `
        <div style="margin-top:14px">
          <div style="font-size:12.5px;font-weight:700;color:var(--crimson-bright);margin-bottom:8px">🔥 难 4+ 半血（50%）狂暴随机精英词缀池（${elitePool.length} 种，悬停查看数值）</div>
          <div class="flex-wrap">
            ${elitePool.map((name) => {
              const el = findEliteByCn(name);
              const ico = el ? el.icon : 'art/elites/hazard_enrage_2.png';
              const tip = el ? DC.tipAttrs('elite', el.id) : '';
              const label = (el && el.title) ? el.title : name;
              return `<span class="elite-chip" ${tip}><img src="${DC.esc(ico)}" alt="${DC.esc(label)}"><span>${DC.esc(label)}</span></span>`;
            }).join('')}
          </div>
        </div>
      `
      : (boss.elite_50_note
        ? `<div class="override-cyan" style="margin-top:14px"><div class="ov-title">⚡ 阶段转化 / 特殊机制</div><div>${DC.esc(cleanText(boss.elite_50_note))}</div></div>`
        : '');

    const bottomHtml = `
      <div class="boss-bottom-grid">
        <div class="velvet-card card-pad">
          <div class="section-kicker">TACTICS & SURVIVAL</div>
          <h3 class="display-title" style="font-size:18px;color:var(--gold-bright);margin-bottom:10px">实战攻略与应对要点</h3>
          <p style="margin:0;color:var(--text-dim);line-height:1.7;font-size:13.5px">${DC.esc(cleanText(boss.tactics || '注意观察 Boss 技能前摇并保持团队分散站位。'))}</p>
          ${elitePoolHtml}
        </div>
        <div class="velvet-card card-pad">
          <div class="flex-between" style="margin-bottom:10px">
            <div>
              <div class="section-kicker">ARENA MINIMAP</div>
              <h3 class="display-title" style="font-size:16px;color:var(--gold-bright)">竞技场实景小地图</h3>
            </div>
            <span class="tag-pill">${DC.esc(boss.act || '竞技场')}</span>
          </div>
          <div class="arena-map-box">
            <img src="${DC.esc(boss.arena_map || 'art/maps/arena.webp')}" alt="${DC.esc(boss.cn)} 竞技场地图" loading="lazy">
          </div>
        </div>
      </div>
    `;

    const ai = boss.ai_rotation || null;
    const aiRotationHtml = ai
      ? `
        <div class="theater-frame card-pad boss-ai-panel">
          <div class="section-head" style="margin-bottom:12px">
            <div>
              <div class="section-kicker">C++ ENGINE AI ROTATION &amp; CAST TRIGGERS</div>
              <h3 class="section-title">🧠 AI 释放顺序、血量阶段与「何时放 / 何时不放」</h3>
            </div>
            <span class="tag-pill text-gold">Client 7030 源码反编译实锤</span>
          </div>

          <p style="margin:0 0 10px;font-size:13.5px;color:var(--text);font-weight:600;line-height:1.65">${DC.esc(ai.summary || '')}</p>

          <div class="boss-ai-opener">
            <strong style="color:#7dd3fc">⏱ 开局固定动作 / 初始冷却：</strong>${DC.esc(ai.opener || '')}
          </div>

          ${Array.isArray(ai.phases) && ai.phases.length ? `
            <div style="font-size:12px;font-weight:700;color:var(--gold);letter-spacing:0.05em;margin-bottom:8px">📍 阶段转换与循环顺序</div>
            <div class="boss-ai-phases">
              ${ai.phases.map((ph, idx) => `
                <div class="boss-ai-phase-card">
                  <div class="boss-ai-phase-trigger"><span class="boss-ai-phase-step">${idx + 1}</span><span>${DC.esc(ph.trigger)}</span></div>
                  <div style="font-size:12.5px;color:var(--text-dim);line-height:1.65">${DC.esc(ph.behavior)}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${Array.isArray(ai.cast_conditions) && ai.cast_conditions.length ? `
            <div style="font-size:12px;font-weight:700;color:var(--gold);letter-spacing:0.05em;margin-bottom:8px">🎯 核心技能「什么时候放 vs 什么时候绝不放 / 规避打断」</div>
            <div class="boss-ai-cond-grid">
              ${ai.cast_conditions.map((c) => `
                <div class="boss-ai-cond-card">
                  <div class="boss-ai-cond-title">${DC.esc(c.skill)}</div>
                  <div class="boss-ai-cond-row"><span class="boss-ai-tag-cast">何时释放</span>${DC.esc(c.when_cast)}</div>
                  <div class="boss-ai-cond-row"><span class="boss-ai-tag-not">何时不放 / 应对</span>${DC.esc(c.when_not)}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${ai.burst_window ? `
            <div class="boss-ai-burst">
              <strong style="color:var(--gold-bright)">⚡ 全队最佳集火爆发窗口：</strong>${DC.esc(ai.burst_window)}
            </div>
          ` : ''}
        </div>
      `
      : '';

    const cogliacciProgHtml = renderCogliacciProgressionPanel(boss, bossState.diff);
    return selectorHtml + stageHtml + cogliacciProgHtml + skillsHtml + aiRotationHtml + bottomHtml;
  }

  function renderStagesEconomyTab() {
    const er = (DC.data && DC.data.economy_rules) || {};
    const stages = er.stages || [];
    const shop = er.shop_anti_rng || {};
    const lto = er.lto_odds || {};
    const chest = er.elite_chest || {};
    const lt = er.lives_and_tomes || {};
    const rosh = er.roshan_chase || {};
    const zap = er.airlock_zap || {};
    const ascCfg = er.ascension_scaling || {};

    // Interactive Economy, XP & Star Reward Simulator (100% VPK-exact Per-Player formulas)
    const simAsc = Math.max(0, bossState.simDiff - 1);
    const curStageObj = stages.find((s) => s.stage === bossState.simStage) || stages[1] || {};
    let cumGold = 0;
    let cumChicken = 0;
    let cumXp = 0;
    stages.forEach((s) => {
      if (s.stage >= 1 && s.stage <= bossState.simStage) {
        cumGold += Number(s.gold_pool || 0);
        cumChicken += Number(s.chicken_gold || 0);
        cumXp += Number(s.xp_pool || 0);
      }
    });

    const stageGoldPool = Number(curStageObj.gold_pool || 0);
    const stageXpPool = Number(curStageObj.xp_pool || 0);
    const stageChickenGold = Number(curStageObj.chicken_gold || 0);
    const starsVal = Math.max(0, Math.min(3, Number(bossState.simStars)));
    const rolloverPct = Math.max(75, 100 - 5 * simAsc); // m_nRollOverPctReductionPerAscension=5, Min=75
    const isBossStage = bossState.simStage === 4 || bossState.simStage === 9;

    function calcStageStarGold(stStars) {
      if (!stageGoldPool) return { clearG: 0, killG: 0, starG: 0, noDeathG: 0, baseTotal: 0, missedG: 0, rolloverG: 0, netLoss: 0 };
      const clearG = stageGoldPool * 0.5;
      const killG = stageGoldPool * 0.25;
      const starG = stageGoldPool * 0.25 * (stStars / 3);
      const rawBeforeNoDeath = clearG + killG + starG;
      const noDeathG = bossState.simNoDeath ? rawBeforeNoDeath * 0.1 : 0;
      const baseTotal = Math.round(rawBeforeNoDeath + noDeathG);
      const fullStarG = stageGoldPool * 0.25;
      const missedRaw = Math.max(0, fullStarG - starG);
      const rolloverG = Math.round(missedRaw * (rolloverPct / 100));
      const netLoss = Math.max(0, Math.round(missedRaw - rolloverG));
      return {
        clearG: Math.round(clearG),
        killG: Math.round(killG),
        starG: Math.round(starG),
        noDeathG: Math.round(noDeathG),
        baseTotal,
        missedG: Math.round(missedRaw),
        rolloverG,
        netLoss,
      };
    }

    const curCalc = calcStageStarGold(starsVal);
    // Exact VPK + libserver.dylib formula (CDOTA_Modifier_DarkCarnival_EliteChestOpened):
    // 55% Pure Gold = 175 + 10*round; 45% Combo (15% Gold+Affix / 15% Gold+Life / 15% Gold+Tome) = 80 + 10*round
    // Expected gold per chest = 0.55*175 + 0.45*80 + 10*round = 132.25 + 10*round
    const elitePureGoldEach = 175 + 10 * bossState.simStage;
    const eliteVariantGoldEach = 80 + 10 * bossState.simStage;
    const eliteChestGoldEach = Math.round(132.25 + 10 * bossState.simStage);
    // Expected elites per act from VPK: m_ElitesPerAct [0,1,2] + m_ElitesPerActPerAscensionLevel [0.4,0.5,0.6] * asc
    // C++ libserver.dylib verified: S1 ("No elite in the first combat") and Boss stages ("Skipping the elite roll in boss encounter") spawn 0 elites!
    // Eligible stages: Act 1 = S2, S3 (2); Act 2 = S6, S7, S8 (3); Act 3 = S11, S12, S13 (3) -> 8 total stages.
    const expAct1Elites = 0.0 + 0.4 * simAsc;
    const expAct2Elites = 1.0 + 0.5 * simAsc;
    const expAct3Elites = 2.0 + 0.6 * simAsc;
    const expTotalElitesFloat = expAct1Elites + expAct2Elites + expAct3Elites;
    const expTotalElites = Math.round(expTotalElitesFloat);
    const stageEliteEligible = [2, 3, 6, 7, 8, 11, 12, 13].includes(bossState.simStage);
    const expStageElitesFloat = !stageEliteEligible
      ? 0
      : bossState.simStage <= 3
        ? expAct1Elites / 2
        : bossState.simStage <= 8
          ? expAct2Elites / 3
          : expAct3Elites / 3;
    const activeStageElites = bossState.simElites < 0 ? expStageElitesFloat : Math.max(0, Number(bossState.simElites || 0));
    const eliteTotalGold = Math.round(activeStageElites * eliteChestGoldEach);
    const expActEliteGold = Math.round(
      expAct1Elites * (132.25 + 10 * 2.5) +
      expAct2Elites * (132.25 + 10 * 7) +
      expAct3Elites * (132.25 + 10 * 12)
    );
    const fmtActRollHint = (v) => {
      const fl = Math.floor(v + 1e-6);
      const frac = Math.round((v - fl) * 100);
      return frac > 0 ? `稳 ${fl} 只，${frac}% 变 ${fl + 1} 只` : `稳定 ${fl} 只`;
    };
    const chickenEarned = bossState.simChicken ? stageChickenGold : 0;
    const actIdx = bossState.simStage <= 4 ? 1 : bossState.simStage <= 9 ? 2 : 3;
    const vipGoldMap = {
      none: 0,
      vip_gold: 250 * actIdx,
      fortuna_safe: 300,
      fortuna_mid: 550,
      fortuna_jackpot: 1000,
    };
    const stageSideObjGold = vipGoldMap[bossState.simVipEvent] || 0;
    const overflowFactor = Math.max(0, Number(bossState.simOverflowPct || 0)) / 100;
    // Overflow pool: extra monsters after pool exhausted drop 50% gold & 30% XP
    const stageOverflowGold = stageGoldPool ? Math.round(stageGoldPool * 0.25 * overflowFactor * 0.5) : 0;
    const stageOverflowXp = stageXpPool ? Math.round(stageXpPool * overflowFactor * 0.3) : 0;
    const stageNoDeathXp = stageXpPool && bossState.simNoDeath ? Math.round(stageXpPool * 0.1) : 0;
    const stageGrandGold = curCalc.baseTotal + eliteTotalGold + chickenEarned + stageSideObjGold + stageOverflowGold;
    const stageEarnedXp = stageXpPool + stageNoDeathXp + stageOverflowXp;
    const starTiersCompare = [3, 2, 1.5, 1].map((st) => ({ st, ...calcStageStarGold(st) }));

    // Full-Run (1-16 Stages) Total Gold & XP Budget Simulation (100% live VPK sources only)
    const allCombatStages = stages.filter((s) => Number(s.gold_pool || 0) > 0);
    const fullRunBaseGold = allCombatStages.reduce((acc, s) => acc + Number(s.gold_pool || 0), 0); // 25,650g
    const fullRunBaseXp = allCombatStages.reduce((acc, s) => acc + Number(s.xp_pool || 0), 0); // 36,260 XP
    const frClearG = Math.round(fullRunBaseGold * 0.5);
    const frKillG = Math.round(fullRunBaseGold * 0.25);
    const frStarEarnedG = Math.round(fullRunBaseGold * 0.25 * (starsVal / 3));
    // S13 is the final combat gold pool; S14-16 have gold_pool=0 so S13's missed star gold cannot roll forward
    const rolloverStages = allCombatStages.slice(0, -1);
    const rolloverBaseGold = rolloverStages.reduce((acc, s) => acc + Number(s.gold_pool || 0), 0);
    const frStarMissedRolloverable = Math.max(0, Math.round(rolloverBaseGold * 0.25 * (1 - starsVal / 3)));
    const frStarRolloverG = Math.round(frStarMissedRolloverable * (rolloverPct / 100));
    const frNoDeathRatio = Math.min(1, Math.max(0, Number(bossState.frNoDeathStages || 0)) / Math.max(1, allCombatStages.length));
    const frNoDeathG = Math.round((frClearG + frKillG + frStarEarnedG) * 0.1 * frNoDeathRatio);
    const frNoDeathXp = Math.round(fullRunBaseXp * 0.1 * frNoDeathRatio);
    const activeFrElites = bossState.frElites < 0 ? expTotalElites : Math.max(0, Number(bossState.frElites || 0));
    // Weighted avg chest gold across Acts 1-3: avg round ~8.5 -> 132.25 + 85 ≈ 217g/chest (exact per-act calc when auto)
    const frEliteG = bossState.frElites < 0 ? expActEliteGold : Math.round(activeFrElites * 217);
    const frSideObjG = [0, 250, 750, 1500][Math.min(3, Math.max(0, Number(bossState.frSideObjs || 0)))];
    const frChickenG = Math.max(0, Number(bossState.frChickens || 0)) * 1850;
    const frMinigameG = 200 + Math.max(0, Number(bossState.frPvpGold || 0)); // S5 + S10 battle
    const frOverflowG = Math.round(frKillG * overflowFactor * 0.5);
    const frOverflowXp = Math.round(fullRunBaseXp * overflowFactor * 0.3);
    const frCogAndEggG = (bossState.simCogStartGold ? 100 : 0) + Math.max(0, Number(bossState.frEggReward || 0));
    const frTotalGold = frClearG + frKillG + frStarEarnedG + frStarRolloverG + frNoDeathG + frEliteG + frSideObjG + frChickenG + frMinigameG + frOverflowG + frCogAndEggG;
    const frTotalXp = fullRunBaseXp + frNoDeathXp + frOverflowXp;

    function renderBreakdownPanel(title, kicker, totalLabel, totalNum, unit, rows) {
      const posRows = rows.filter((r) => r.val > 0);
      const sumPos = posRows.reduce((a, b) => a + b.val, 0) || 1;
      return `
        <div class="econ-bd-card">
          <div class="flex-between" style="gap:8px;flex-wrap:wrap">
            <div>
              <div style="font-size:10.5px;font-weight:700;letter-spacing:0.08em;color:var(--gold)">${DC.esc(kicker)}</div>
              <div style="font-size:15px;font-weight:800;color:var(--text)">${DC.esc(title)}</div>
            </div>
            <div style="font-size:19px;font-weight:900;color:${unit === 'XP' ? 'var(--cyan)' : 'var(--gold-bright)'};font-family:var(--font-mono)">${DC.esc(totalLabel)}</div>
          </div>
          <div class="econ-stack-bar" aria-label="${DC.esc(title)}比例条">
            ${posRows.map((r) => `<div class="econ-stack-seg" style="width:${((r.val / sumPos) * 100).toFixed(2)}%;background:${r.color}" title="${DC.esc(r.name)}: ${DC.fmtNum(r.val)} ${unit}"></div>`).join('')}
          </div>
          <div class="econ-bd-rows">
            ${rows.map((r) => {
              const pct = totalNum > 0 ? ((r.val / totalNum) * 100).toFixed(1) : '0.0';
              const sign = r.val > 0 ? '+' : '';
              return `
                <div class="econ-bd-row">
                  <div class="econ-bd-left">
                    <span class="econ-bd-dot" style="background:${r.color}"></span>
                    <div style="min-width:0">
                      <div class="econ-bd-title">${DC.esc(r.name)}</div>
                      <div class="econ-bd-desc">${DC.esc(r.desc)}</div>
                    </div>
                  </div>
                  <div class="econ-bd-val" style="color:${r.val < 0 ? 'var(--crimson-bright)' : (r.val === 0 ? 'var(--text-muted)' : (unit === 'XP' ? 'var(--cyan)' : 'var(--gold-bright)'))}">
                    ${r.val === 0 ? `0 ${unit}` : `${sign}${DC.fmtNum(r.val)} ${unit}`}
                    <span class="econ-bd-pct">${r.val === 0 ? '未触发' : `${pct}%`}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    const rawBaseEarned = curCalc.clearG + curCalc.killG + curCalc.starG;
    const fullStarPool = stageGoldPool ? Math.round(stageGoldPool * 0.25) : 0;
    const stageGoldRows = [
      {
        name: '过关保底（基础池 50%）',
        desc: stageGoldPool
          ? `本关基础池 ${DC.fmtNum(stageGoldPool)}g × 50% = ${DC.fmtNum(curCalc.clearG)}g；只要过关就 100% 白给，不受星级和死亡影响`
          : '本关无常规基础金币池（详见下方小游戏 / 终局说明）',
        val: curCalc.clearG,
        color: '#38bdf8',
      },
      {
        name: isBossStage ? 'Boss 血线钱袋（基础池 25%）' : '小怪击杀钱袋（基础池 25%）',
        desc: stageGoldPool
          ? (isBossStage
            ? `基础池 ${DC.fmtNum(stageGoldPool)}g × 25% = ${DC.fmtNum(curCalc.killG)}g；Boss 按血线爆钱袋（同时含钱+经验），全队共享拾取，漏捡按 ${rolloverPct}% 存到下关`
            : `基础池 ${DC.fmtNum(stageGoldPool)}g × 25% = ${DC.fmtNum(curCalc.killG)}g；清怪掉钱全队平分（发光精英怪占 10 倍权重），漏捡按 ${rolloverPct}% 存到下关`)
          : '本关无常规击杀金币池',
        val: curCalc.killG,
        color: '#34d399',
      },
      {
        name: `星级评分奖（${starsVal}★ / 3★，占基础池 25%）`,
        desc: stageGoldPool
          ? (curCalc.missedG > 0
            ? `满 3★ 为 ${DC.fmtNum(fullStarPool)}g，当前 ${starsVal}★ 当关拿 ${DC.fmtNum(curCalc.starG)}g；少拿的 ${DC.fmtNum(curCalc.missedG)}g 会按 ${rolloverPct}%（+${DC.fmtNum(curCalc.rolloverG)}g）自动补到下关，实际永久只亏 ${DC.fmtNum(curCalc.netLoss)}g`
            : `满 3★ 拿满全部 ${DC.fmtNum(fullStarPool)}g，无任何星级结转损失`)
          : '本关无星级评分奖',
        val: curCalc.starG,
        color: '#f59e0b',
      },
      {
        name: '全队 0 死亡无伤奖（+10%）',
        desc: stageGoldPool
          ? (bossState.simNoDeath
            ? `本关 4 人均未阵亡触发：基础池实得 ${DC.fmtNum(rawBaseEarned)}g × 10% = +${DC.fmtNum(curCalc.noDeathG)}g`
            : `勾选上方「0 死亡」后，可额外拿到基础池实得（${DC.fmtNum(rawBaseEarned)}g）的 +10%`)
          : '仅常规战斗与中 Boss 关触发',
        val: curCalc.noDeathG,
        color: '#a855f7',
      },
      {
        name: `精英宝箱掉落（${bossState.simElites < 0 ? (stageEliteEligible ? `难 ${bossState.simDiff} 期望 ${expStageElitesFloat.toFixed(1)} 箱` : '本关 0 箱') : `${bossState.simElites} 箱`}）`,
        desc: !stageEliteEligible && bossState.simElites < 0
          ? '底层规则：第 1 关（S1）与所有 Boss/小游戏关不刷精英宝箱怪（仅 S2/3、S6–8、S11–13 共 8 战刷精英）'
          : `打死精英后未开宝箱会自动传送回购物房安全开启！单箱不看难度只看关数：55%纯金箱 ${elitePureGoldEach}g、45%组合箱 ${eliteVariantGoldEach}g（均价 ${eliteChestGoldEach}g/箱）；当前难 ${bossState.simDiff} 整局期望 ${expTotalElitesFloat.toFixed(1)} 箱`,
        val: eliteTotalGold,
        color: '#fb7185',
      },
      {
        name: '支线营救 VIP 选金币（个人选项）',
        desc: '胖墩/憨包/巴希等奇遇选钱给 250/500/750g；福图娜可选稳拿 300g 或开箱赌 100–1,000g（个人独立选择，不平分）',
        val: stageSideObjGold,
        color: '#ec4899',
      },
      {
        name: '场景木箱「金鸡彩蛋」',
        desc: `打碎地图木箱极低概率刷出限时金鸡，击杀全队每人满额 +${DC.fmtNum(stageChickenGold)}g（漏捡不结转）`,
        val: chickenEarned,
        color: '#22c55e',
      },
      {
        name: `多刷怪额外掉钱（+${bossState.simOverflowPct}% 溢出池）`,
        desc: stageGoldPool
          ? `击杀池 ${DC.fmtNum(curCalc.killG)}g 打空后，多出的精英/召唤/增援怪按 50% 折算继续掉钱：${DC.fmtNum(curCalc.killG)} × ${bossState.simOverflowPct}% × 50% = +${DC.fmtNum(stageOverflowGold)}g`
          : '本关无常规溢出怪池',
        val: stageOverflowGold,
        color: '#14b8a6',
      },
    ];

    const stageXpRows = [
      {
        name: isBossStage ? 'Boss 血线钱袋 / 击杀经验池（100%）' : '击杀基础经验池（100%）',
        desc: isBossStage
          ? `重点：星级对经验 0% 影响！打 1★ 和 3★ 经验完全一样；Boss 爆出的钱袋同时含金币+经验，全队共享，漏捡按 ${rolloverPct}% 存到下关`
          : `重点：星级对经验 0% 影响！打 1★ 和 3★ 经验完全一样，全队平分，漏捡按 ${rolloverPct}% 存到下关`,
        val: stageXpPool,
        color: '#38bdf8',
      },
      {
        name: '全队 0 死亡无伤奖（+10%）',
        desc: bossState.simNoDeath
          ? `4 人零阵亡触发：基础经验池 ${DC.fmtNum(stageXpPool)} × 10% = +${DC.fmtNum(stageNoDeathXp)} XP`
          : '勾选「0 死亡」可额外获得 +10% 经验加成',
        val: stageNoDeathXp,
        color: '#a855f7',
      },
      {
        name: `多刷怪额外经验（+${bossState.simOverflowPct}% 溢出池）`,
        desc: `经验池打空后，多出的精英/召唤/增援怪继续按 30% 给经验：${DC.fmtNum(stageXpPool)} × ${bossState.simOverflowPct}% × 30% = +${DC.fmtNum(stageOverflowXp)} XP`,
        val: stageOverflowXp,
        color: '#34d399',
      },
    ];

    const fullRunGoldRows = [
      { name: '全 11 场战斗过关保底（50%）', desc: '1-1 到 3-3 共 25,650g 基础池的 50% 保底，打过就 100% 必拿', val: frClearG, color: '#38bdf8' },
      { name: '全 11 场战斗击杀 / Boss 钱袋（25%）', desc: '清怪 + 1/2 幕中 Boss 血线钱袋（全队共享，精英怪占 10 倍权重）', val: frKillG, color: '#34d399' },
      { name: `星级评分实得 + 下关自动补发（均 ${starsVal}★）`, desc: `当关星级 ${DC.fmtNum(frStarEarnedG)}g + 没拿满部分按 ${rolloverPct}% 自动补发 ${DC.fmtNum(frStarRolloverG)}g`, val: frStarEarnedG + frStarRolloverG, color: '#f59e0b' },
      { name: `全队 0 死亡无伤奖（${bossState.frNoDeathStages}/11 关）`, desc: '零阵亡关卡额外 +10% 结算奖励', val: frNoDeathG, color: '#a855f7' },
      { name: `精英宝箱累计（${activeFrElites} 箱${bossState.frElites < 0 ? ` · 难 ${bossState.simDiff} 期望` : ''}）`, desc: `官方精英数量随难度线性暴涨：3 + 1.5×升格（1/2/3幕分别 ${expAct1Elites.toFixed(1)} / ${expAct2Elites.toFixed(1)} / ${expAct3Elites.toFixed(1)} 只）；单箱纯金 175+10×关、组合箱 80+10×关（均价约 217g/箱 + 免费宝石/命/属性书）`, val: frEliteG, color: '#fb7185' },
      { name: `支线营救 VIP 选金币（${bossState.frSideObjs}/3 幕）`, desc: '个人选项：常规支线 250/500/750g（福图娜稳拿 300g 或开箱 100–1,000g）', val: frSideObjG, color: '#ec4899' },
      { name: '第 5 关 & 第 10 关幕间小游戏（全队共享总分）', desc: '重要：小游戏 Team Total 全队每人拿满！（如第 10 关大混战全队打够 17,500 伤即 4 人全拿 3,500g；仅第一名 +200g/+400g 独享）', val: frMinigameG, color: '#6366f1' },
      { name: `宝箱金鸡累计（${bossState.frChickens} 次）`, desc: '破箱触发追击金鸡（500g–3,750g/次，均值约 1,850g，全队同享）', val: frChickenG, color: '#22c55e' },
      { name: '多刷怪溢出池 + 齿轮树 / 蛋叔护蛋任务', desc: `溢出池 ${DC.fmtNum(frOverflowG)}g + 齿轮树起始 ${bossState.simCogStartGold ? '+100g' : '0g'}${bossState.frEggReward ? ` + 蛋叔全队发钱 +${DC.fmtNum(bossState.frEggReward)}g` : ''}（未计阿斯莫代卖命换钱）`, val: frOverflowG + frCogAndEggG, color: '#14b8a6' },
    ];

    const fullRunXpRows = [
      { name: '全 11 场战斗击杀基础经验池', desc: '1-1 (760) 一路涨到 3-3 (7,500)，总基础池 36,260 XP（星级 0% 影响！）', val: fullRunBaseXp, color: '#38bdf8' },
      { name: `全队 0 死亡无伤经验（${bossState.frNoDeathStages}/11 关）`, desc: '无伤过关额外 +10% 经验，加速升满核心天赋', val: frNoDeathXp, color: '#a855f7' },
      { name: `溢出池超刷额外经验（+${bossState.simOverflowPct}%）`, desc: '池子打空后，精英/召唤/气闸增援怪按 30% 持续给额外经验', val: frOverflowXp, color: '#34d399' },
    ];

    const rerollBase = Number(curStageObj.reroll_base || (bossState.simStage <= 4 ? 50 : bossState.simStage <= 9 ? 125 : 200));
    const k = bossState.simRerolls;
    const rerollCost = rerollBase + Number(shop.reroll_escalating || 15) * k + Number(shop.reroll_quadratic || 5) * k * k;
    const lifePrice = Math.min(
      Number(lt.life_max_price || 800),
      Number(lt.life_base_price || 500) + Number(lt.life_increase_per_asc || 100) * simAsc + Number(lt.life_escalating_price || 0) * bossState.simLives
    );
    const tomePrice = Number(lt.tome_starting_cost || 500) + Number(lt.tome_escalating_cost || 500) * bossState.simTomes;
    const shopCap = Number(curStageObj.shop_max_cost ?? 0);

    const isFullRun = bossState.simMode === 'fullrun';

    const simHtml = `
      <div class="theater-frame card-pad" style="margin-bottom:20px">
        <div class="section-head" style="margin-bottom:14px">
          <div>
            <div class="section-kicker">LIVE VPK ECONOMY, XP & ALL-SOURCE BREAKDOWN SIMULATOR</div>
            <h3 class="section-title">交互式经济、经验全途径拆解与星级模拟器（官方解包公式）</h3>
          </div>
          <div class="pill-tabs">
            <button type="button" class="pill-tab${!isFullRun ? ' is-active' : ''}" data-sim-mode="stage">🎯 单关精准拆解</button>
            <button type="button" class="pill-tab${isFullRun ? ' is-active' : ''}" data-sim-mode="fullrun">🗺️ 整局 1–16 关全程预算</button>
          </div>
        </div>

        ${!isFullRun ? `
          <div class="econ-sim-grid" style="margin-bottom:12px">
            <div class="econ-field">
              <label for="sim-diff">目标难度（影响结转%与复活价）</label>
              <select id="sim-diff" class="dc-select" data-econ-ctrl="simDiff">
                ${Array.from({ length: 50 }, (_, i) => i + 1).map((n) => `<option value="${n}"${bossState.simDiff === n ? ' selected' : ''}>${getDifficultyName(n)} (升格 ${n - 1})</option>`).join('')}
              </select>
            </div>
            <div class="econ-field">
              <label for="sim-stage">选择关卡（含 1/2 幕中 Boss）</label>
              <select id="sim-stage" class="dc-select" data-econ-ctrl="simStage">
                ${stages.filter((s) => s.stage >= 1).map((s) => `<option value="${s.stage}"${bossState.simStage === s.stage ? ' selected' : ''}>S${s.stage} · ${DC.esc(s.label)}</option>`).join('')}
              </select>
            </div>
            <div class="econ-field">
              <label for="sim-vip">本关支线营救 VIP 选金币</label>
              <select id="sim-vip" class="dc-select" data-econ-str="simVipEvent">
                <option value="none"${bossState.simVipEvent === 'none' ? ' selected' : ''}>无支线金币 / 选了宝石</option>
                <option value="vip_gold"${bossState.simVipEvent === 'vip_gold' ? ' selected' : ''}>常规支线选金币 (+${250 * actIdx}g)</option>
                <option value="fortuna_safe"${bossState.simVipEvent === 'fortuna_safe' ? ' selected' : ''}>福图娜 · 稳妥选项 (+300g)</option>
                <option value="fortuna_mid"${bossState.simVipEvent === 'fortuna_mid' ? ' selected' : ''}>福图娜 · 开箱均值 (~550g)</option>
                <option value="fortuna_jackpot"${bossState.simVipEvent === 'fortuna_jackpot' ? ' selected' : ''}>福图娜 · 开箱大奖 (+1,000g)</option>
              </select>
            </div>
            <div class="econ-field">
              <label for="sim-elites">本关开精英宝箱数（自动随难度与关卡更新）</label>
              <select id="sim-elites" class="dc-select" data-econ-ctrl="simElites">
                <option value="-1"${bossState.simElites < 0 ? ' selected' : ''}>${stageEliteEligible ? `自动按难 ${bossState.simDiff} 期望：约 ${expStageElitesFloat.toFixed(1)} 箱（+${DC.fmtNum(Math.round(expStageElitesFloat * eliteChestGoldEach))}g）` : `自动按规则：0 箱（S${bossState.simStage} 不刷精英宝箱怪）`}</option>
                ${[0, 1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}"${bossState.simElites === n ? ' selected' : ''}>手动指定 ${n} 箱（期望约 +${DC.fmtNum(n * eliteChestGoldEach)}g）</option>`).join('')}
              </select>
            </div>
            <div class="econ-field">
              <label for="sim-overflow">溢出池超刷预估（额外怪）</label>
              <select id="sim-overflow" class="dc-select" data-econ-ctrl="simOverflowPct">
                <option value="0"${bossState.simOverflowPct === 0 ? ' selected' : ''}>0%（刚好打空基础池）</option>
                <option value="10"${bossState.simOverflowPct === 10 ? ' selected' : ''}>+10%（常规精英/召唤怪）</option>
                <option value="20"${bossState.simOverflowPct === 20 ? ' selected' : ''}>+20%（气闸增援/多精英超刷）</option>
              </select>
            </div>
          </div>

          <div class="flex-between" style="flex-wrap:wrap;gap:10px;margin-bottom:14px;padding:10px 12px;border-radius:var(--radius-sm);background:rgba(12,8,22,0.68);border:1px solid rgba(229,193,107,0.2)">
            <div class="flex-wrap" style="align-items:center;gap:6px">
              <span style="font-size:12px;font-weight:700;color:var(--gold-bright)">⭐ 本关通关星级：</span>
              ${[3, 2.5, 2, 1.5, 1, 0].map((st) => `
                <button type="button" class="pill-tab${starsVal === st ? ' is-active' : ''}" data-sim-star="${st}">${st}★${st === 3 ? ' 满分' : st === 1.5 ? ' 常见' : ''}</button>
              `).join('')}
            </div>
            <div class="flex-wrap" style="align-items:center;gap:8px">
              <button type="button" class="pill-tab${bossState.simNoDeath ? ' is-active' : ''}" data-sim-toggle="simNoDeath">${bossState.simNoDeath ? '✅' : '⬜'} 0 死亡 (+10%)</button>
              <button type="button" class="pill-tab${bossState.simChicken ? ' is-active' : ''}" data-sim-toggle="simChicken">${bossState.simChicken ? '✅' : '⬜'} 宝箱金鸡 (+${DC.fmtNum(stageChickenGold)}g)</button>
            </div>
          </div>
        ` : `
          <div class="econ-sim-grid" style="margin-bottom:12px">
            <div class="econ-field">
              <label for="sim-diff">目标难度（结转率 ${rolloverPct}%）</label>
              <select id="sim-diff" class="dc-select" data-econ-ctrl="simDiff">
                ${Array.from({ length: 50 }, (_, i) => i + 1).map((n) => `<option value="${n}"${bossState.simDiff === n ? ' selected' : ''}>${getDifficultyName(n)} (升格 ${n - 1})</option>`).join('')}
              </select>
            </div>
            <div class="econ-field">
              <label for="fr-nodeath">全队 0 死亡关卡数（共 11 战）</label>
              <select id="fr-nodeath" class="dc-select" data-econ-ctrl="frNoDeathStages">
                ${[0, 3, 5, 8, 10, 11].map((n) => `<option value="${n}"${bossState.frNoDeathStages === n ? ' selected' : ''}>${n} / 11 关零阵亡</option>`).join('')}
              </select>
            </div>
            <div class="econ-field">
              <label for="fr-elites">整局精英宝箱数（自动随难度递增）</label>
              <select id="fr-elites" class="dc-select" data-econ-ctrl="frElites">
                <option value="-1"${bossState.frElites < 0 ? ' selected' : ''}>自动按难 ${bossState.simDiff} 官方期望：${expTotalElites} 箱（约 +${DC.fmtNum(expActEliteGold)}g）</option>
                ${[0, 5, 10, 15, 25, 35, 50].map((n) => `<option value="${n}"${bossState.frElites === n ? ' selected' : ''}>手动指定 ${n} 箱（约 +${DC.fmtNum(n * 217)}g）</option>`).join('')}
              </select>
            </div>
            <div class="econ-field">
              <label for="fr-pvp">第 10 关小游戏全队总分（每人平分）</label>
              <select id="fr-pvp" class="dc-select" data-econ-ctrl="frPvpGold">
                ${[0, 1500, 2500, 3500].map((n) => `<option value="${n}"${bossState.frPvpGold === n ? ' selected' : ''}>${n === 3500 ? '3,500g/人（大混战打满上限）' : n === 0 ? '0g（跳过/极低分）' : DC.fmtNum(n) + 'g/人（常规团队总分）'}</option>`).join('')}
              </select>
            </div>
            <div class="econ-field">
              <label for="fr-egg">蛋叔护蛋任务（1/6 关 50% 刷）</label>
              <select id="fr-egg" class="dc-select" data-econ-ctrl="frEggReward">
                <option value="0"${bossState.frEggReward === 0 ? ' selected' : ''}>未遇 / 未接蛋</option>
                <option value="1000"${bossState.frEggReward === 1000 ? ' selected' : ''}>归还彩蛋（估算 +1,000g/人）</option>
                <option value="2000"${bossState.frEggReward === 2000 ? ' selected' : ''}>Double or Nothing 翻倍（估算 +2,000g/人）</option>
              </select>
            </div>
            <div class="econ-field">
              <label for="fr-chickens">整局宝箱金鸡触发次数</label>
              <select id="fr-chickens" class="dc-select" data-econ-ctrl="frChickens">
                ${[0, 1, 2, 3].map((n) => `<option value="${n}"${bossState.frChickens === n ? ' selected' : ''}>${n === 0 ? '0 次（常态 · 极低概率）' : `${n} 次（约 +${DC.fmtNum(n * 1850)}g）`}</option>`).join('')}
              </select>
            </div>
            <div class="econ-field">
              <label for="fr-sideobjs">支线营救 VIP 选金币幕数</label>
              <select id="fr-sideobjs" class="dc-select" data-econ-ctrl="frSideObjs">
                ${[0, 1, 2, 3].map((n) => {
                  const g = [0, 250, 750, 1500][n];
                  return `<option value="${n}"${bossState.frSideObjs === n ? ' selected' : ''}>${n} / 3 幕选金币（+${DC.fmtNum(g)}g）</option>`;
                }).join('')}
              </select>
            </div>
            <div class="econ-field">
              <label for="fr-overflow">溢出池超刷预估（额外怪）</label>
              <select id="fr-overflow" class="dc-select" data-econ-ctrl="simOverflowPct">
                <option value="0"${bossState.simOverflowPct === 0 ? ' selected' : ''}>0%（刚好打空基础池）</option>
                <option value="10"${bossState.simOverflowPct === 10 ? ' selected' : ''}>+10%（常规精英/召唤怪）</option>
                <option value="20"${bossState.simOverflowPct === 20 ? ' selected' : ''}>+20%（气闸增援/多精英超刷）</option>
              </select>
            </div>
          </div>

          <div class="flex-between" style="flex-wrap:wrap;gap:10px;margin-bottom:14px;padding:10px 12px;border-radius:var(--radius-sm);background:rgba(12,8,22,0.68);border:1px solid rgba(229,193,107,0.2)">
            <div class="flex-wrap" style="align-items:center;gap:6px">
              <span style="font-size:12px;font-weight:700;color:var(--gold-bright)">⭐ 整局平均星级：</span>
              ${[3, 2.5, 2, 1.5, 1, 0].map((st) => `
                <button type="button" class="pill-tab${starsVal === st ? ' is-active' : ''}" data-sim-star="${st}">均 ${st}★</button>
              `).join('')}
            </div>
            <div class="flex-wrap" style="align-items:center;gap:8px">
              <button type="button" class="pill-tab${bossState.simCogStartGold ? ' is-active' : ''}" data-sim-toggle="simCogStartGold">${bossState.simCogStartGold ? '✅' : '⬜'} 齿轮树起始 +100g</button>
            </div>
          </div>
        `}

        <div class="econ-bd-grid">
          ${!isFullRun
            ? renderBreakdownPanel(
                `本关单人金币拆解（S${bossState.simStage} · 基础池 ${DC.fmtNum(stageGoldPool)}g · ${starsVal}★）`,
                'GOLD EARNING BREAKDOWN · 先分基础蛋糕，再加额外外快',
                (stageGoldPool || stageGrandGold > 0) ? `🪙 ${DC.fmtNum(stageGrandGold)}g` : (bossState.simStage === 10 ? '全队最高 3,500g/人' : '小游戏/终局关'),
                stageGrandGold,
                'g',
                stageGoldRows
              )
            : renderBreakdownPanel(
                `整局 1–16 关单人金币全途径拆解（均 ${starsVal}★）`,
                'FULL-RUN GOLD BREAKDOWN · 全程总经济预算',
                `🪙 ${DC.fmtNum(frTotalGold)}g`,
                frTotalGold,
                'g',
                fullRunGoldRows
              )}
          ${!isFullRun
            ? renderBreakdownPanel(
                `本关单人经验全途径拆解 · 星级 0% 影响`,
                'XP EARNING BREAKDOWN · 全部经验渠道',
                `✨ ${DC.fmtNum(stageEarnedXp)} XP`,
                stageEarnedXp,
                'XP',
                stageXpRows
              )
            : renderBreakdownPanel(
                `整局 1–16 关单人经验全途径拆解`,
                'FULL-RUN XP BREAKDOWN · 全程总经验预算',
                `✨ ${DC.fmtNum(frTotalXp)} XP`,
                frTotalXp,
                'XP',
                fullRunXpRows
              )}
        </div>

        ${!isFullRun && stageGoldPool ? `
          <div class="econ-star-grid">
            ${starTiersCompare.map((row) => `
              <button type="button" data-sim-star="${row.st}" style="text-align:left;padding:10px 12px;border-radius:var(--radius-sm);cursor:pointer;border:1px solid ${starsVal === row.st ? 'var(--gold-bright)' : 'rgba(255,255,255,0.1)'};background:${starsVal === row.st ? 'rgba(229,193,107,0.14)' : 'rgba(14,9,25,0.72)'}">
                <div class="flex-between" style="margin-bottom:4px">
                  <strong style="color:var(--gold-bright);font-size:13.5px">${row.st}★ 评分</strong>
                  <span style="font-size:11px;color:${row.missedG === 0 ? 'var(--emerald)' : 'var(--text-muted)'}">${row.missedG === 0 ? '满额' : `少 ${row.missedG}g`}</span>
                </div>
                <div style="font-size:16px;font-weight:800;color:var(--text)">${DC.fmtNum(row.baseTotal)}g</div>
                <div style="font-size:11px;color:var(--text-dim);margin-top:2px">${row.missedG ? `结转 +${row.rolloverG}g · 净差 ${row.netLoss}g` : '经验同为 ' + DC.fmtNum(stageEarnedXp) + ' XP'}</div>
              </button>
            `).join('')}
          </div>
        ` : ''}

        <div style="padding:11px 14px;border-radius:var(--radius-sm);background:rgba(16,185,129,0.08);border:1px solid rgba(52,211,153,0.3);font-size:12.5px;color:var(--text-dim);line-height:1.65">
          <strong style="color:#6ee7b7">💡 VPK 实证补充：全部额外变现 & 省钱渠道（已剔除未实装内容）</strong><br>
          1. <strong>气闸 & 支线金币 NPC</strong>：<strong>阿斯摩蒂尔（生命经纪人）</strong>可卖 1 格最大生命上限换金币或 <code>-10%</code> 商店折扣宝石；<strong>蛋叔</strong>护蛋归还全队分钱（可选「翻倍或零蛋」搏双倍）；支线营救 <strong>福尔图娜</strong>可选稳拿 <code>300g</code> 或开箱随机 <code>100–1,000g</code>（注：破烂王仅拆装提取全部宝石、不给钱）。<br>
          2. <strong>点金古董「拉泽尔的迈达斯补剂」实测机制</strong>：仅持有者（或其召唤物/分身）击杀敌方单位才额外掉 <code>2–5g</code> 金袋，且<strong>谁捡归谁、不平分</strong>（不减少全队原本基础池，属于凭空多印的外快；售价 3,600g，白板需亲手补约 1,030 刀回本）。<br>
          3. <strong>当前参考单价（S${bossState.simStage}）</strong>：🔄 商店刷新 <strong>${DC.fmtNum(rerollCost)}g</strong>（<code>${rerollBase}+15n+5n²</code>） · ❤️ 复活币 <strong>${DC.fmtNum(lifePrice)}g</strong>（上限 ${DC.fmtNum(lt.life_max_price || 800)}g） · 📘 属性经验书 <strong>${DC.fmtNum(tomePrice)}g</strong>（起始 500g，每本 +500g） · 商店单件上限 <strong>${shopCap ? DC.fmtNum(shopCap) + 'g' : '终局关'}</strong>。
        </div>
        <div style="margin-top:12px;padding:12px 14px;border-radius:var(--radius-sm);background:rgba(251,113,133,0.08);border:1px solid rgba(251,113,133,0.32);font-size:12.5px;color:var(--text-dim);line-height:1.7">
          <div class="flex-between" style="flex-wrap:wrap;gap:6px;margin-bottom:8px">
            <strong style="color:#fda4af;font-size:13.5px">👑 精英怪期望分布（当前 ${DC.esc(getDifficultyName(bossState.simDiff))} · 升格 ${simAsc}，随上方难度实时联动）</strong>
            <span class="tag-pill" style="border-color:rgba(251,113,133,0.4);color:#fda4af">整局期望 ${expTotalElitesFloat.toFixed(1)} 只 · 约 +${DC.fmtNum(expActEliteGold)}g</span>
          </div>
          <div class="econ-star-grid" style="margin-top:0;margin-bottom:10px">
            <div style="padding:8px 10px;border-radius:var(--radius-sm);background:rgba(14,9,25,0.72);border:1px solid rgba(251,113,133,0.22)">
              <div style="font-size:11px;color:var(--text-muted)">第 1 幕（S2–S3 · 2 战）</div>
              <div style="font-size:15px;font-weight:800;color:#fda4af;margin:2px 0">${expAct1Elites.toFixed(1)} 只 <span style="font-size:11px;font-weight:600;color:var(--text-dim)">(均 ${(expAct1Elites / 2).toFixed(1)}/关)</span></div>
              <div style="font-size:11px;color:var(--text-dim)">0 + 0.4×${simAsc} · ${fmtActRollHint(expAct1Elites)}</div>
            </div>
            <div style="padding:8px 10px;border-radius:var(--radius-sm);background:rgba(14,9,25,0.72);border:1px solid rgba(251,113,133,0.22)">
              <div style="font-size:11px;color:var(--text-muted)">第 2 幕（S6–S8 · 3 战）</div>
              <div style="font-size:15px;font-weight:800;color:#fda4af;margin:2px 0">${expAct2Elites.toFixed(1)} 只 <span style="font-size:11px;font-weight:600;color:var(--text-dim)">(均 ${(expAct2Elites / 3).toFixed(1)}/关)</span></div>
              <div style="font-size:11px;color:var(--text-dim)">1 + 0.5×${simAsc} · ${fmtActRollHint(expAct2Elites)}</div>
            </div>
            <div style="padding:8px 10px;border-radius:var(--radius-sm);background:rgba(14,9,25,0.72);border:1px solid rgba(251,113,133,0.22)">
              <div style="font-size:11px;color:var(--text-muted)">第 3 幕（S11–S13 · 3 战）</div>
              <div style="font-size:15px;font-weight:800;color:#fda4af;margin:2px 0">${expAct3Elites.toFixed(1)} 只 <span style="font-size:11px;font-weight:600;color:var(--text-dim)">(均 ${(expAct3Elites / 3).toFixed(1)}/关)</span></div>
              <div style="font-size:11px;color:var(--text-dim)">2 + 0.6×${simAsc} · ${fmtActRollHint(expAct3Elites)}</div>
            </div>
            <div style="padding:8px 10px;border-radius:var(--radius-sm);background:rgba(14,9,25,0.72);border:1px solid rgba(251,113,133,0.35)">
              <div style="font-size:11px;color:var(--text-muted)">整局总期望（8 场可刷战）</div>
              <div style="font-size:15px;font-weight:800;color:var(--gold-bright);margin:2px 0">${expTotalElitesFloat.toFixed(1)} 只 <span style="font-size:11px;font-weight:600;color:var(--text-dim)">(+${DC.fmtNum(expActEliteGold)}g)</span></div>
              <div style="font-size:11px;color:var(--text-dim)">3 + 1.5×升格 · 无上限递增</div>
            </div>
          </div>
          <strong>⚙️ 精英怪底层刷新与开箱机制（反编译 C++ 实锤）：</strong><br>
          1. <strong>只在 8 场常规战刷新</strong>：第 1 关（S1）与所有 Boss/小游戏关固定 <strong>0 只</strong>；第 1 幕配额全分在 S2–S3（2 战），第 2/3 幕分在 S6–S8 与 S11–S13（各 3 战）。<br>
          2. <strong>每幕先摇总配额，再抽签分关</strong>：每幕开局按 <code>基础 + 升格×增量</code> 算出小数期望（整数部分保底，小数部分按概率 +1 只），再把本幕剩余配额抽签分给各关；本幕最后一场常规战会把<strong>剩余未刷出的精英一次性全部刷完</strong>。<br>
          3. <strong>「就地晋升」且最后 20% 不刷</strong>：系统把本关总时长的<strong>前 80%</strong> 切成对应数量的时间窗，到点时将刷出的普通非 Boss 怪<strong>原地晋升为精英</strong>（体型 +20%、补足最低血量下限、附加精英词缀与 10 倍击杀池权重），最后 20% 倒计时不会新刷精英防打不死。<br>
          4. <strong>打死后宝箱自动传回购物房</strong>：战斗里只要把精英打死，未开的宝箱会在进入休息/购物房时<strong>自动传送到购物房内并亮箭头指引</strong>（<code>m_flEliteChestTeleportDelay = 0</code>），不用冒险在怪堆里开；但购物房内没开/没捡就点准备会直接作废！
        </div>
      </div>

      <div class="theater-frame card-pad" style="margin-bottom:20px">
        <div class="section-head" style="margin-bottom:12px">
          <div>
            <div class="section-kicker">SIDESHOW MINIGAMES ECONOMY &amp; TEAM COORDINATION</div>
            <h3 class="section-title">🎪 第 5 关 &amp; 第 10 关 · 6 大马戏团小游戏经济分配与刷满钱攻略</h3>
          </div>
          <span class="tag-pill text-gold">小游戏死亡不扣复活命</span>
        </div>

        <div style="padding:11px 14px;border-radius:var(--radius-sm);background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.35);font-size:12.5px;color:var(--text-dim);line-height:1.7;margin-bottom:14px">
          <strong style="color:var(--gold-bright)">⚠️ 最容易看错的核心规则：全队总分每人拿满，只有第一名赏金独享！</strong><br>
          • 官方规则明确全队共享收集到的总金币：计分板上每个人的分数（比如大混战里 1,546 / 1,227 / 440 / 287）只是<strong>「各自贡献了多少」</strong>，结算时<strong>所有 4 名玩家每人都会拿到完整的全队总分（3,500g）</strong>！<br>
          • 唯一拉开差距的是<strong>第一名独享奖（并列则平分）</strong>：<strong>第 5 关 +200g</strong>、<strong>第 10 关 +400g</strong>。所以小游戏最多只能把合计 <strong>600g</strong> 的第一名赏金让给主 C，<strong>核心永远是 4 个人齐心先把全队总分刷满！</strong>
        </div>

        <div class="card-grid-3">
          <div class="velvet-card card-pad" style="padding:14px">
            <div class="flex-between" style="margin-bottom:6px">
              <strong style="color:var(--gold-bright);font-size:14px">🥊 大帐篷大混战</strong>
              <span class="tag-pill text-crimson">第 10 关 · +400g</span>
            </div>
            <div style="font-size:12.5px;color:var(--text-dim);line-height:1.65">
              • <strong>计分公式</strong>：每对队友造成 <code>100 伤害 = 20g</code>，<strong>全队总上限 3,500g</strong>（全队累计打够 <strong>17,500 伤害</strong>即 4 人全满 3,500g）。<br>
              • <strong>最优刷满 &amp; 养主 C 打法</strong>：千万别绕柱躲着不打！开局直接站中间互殴，肉盾/辅助站桩吃伤害，让<strong>主 C 全力输出打第一</strong> → 4 人稳拿 3,500g，主 C 独享 +400g 拿到 <strong>3,900g</strong>！
            </div>
          </div>

          <div class="velvet-card card-pad" style="padding:14px">
            <div class="flex-between" style="margin-bottom:6px">
              <strong style="color:var(--gold-bright);font-size:14px">🎯 人体加农炮</strong>
              <span class="tag-pill text-crimson">第 10 关 · +400g</span>
            </div>
            <div style="font-size:12.5px;color:var(--text-dim);line-height:1.65">
              • <strong>计分公式</strong>：撞普通靶得分、撞<strong>金色靶</strong>拿高分，撞<strong>红色靶会扣分</strong>；全部总分归入全队总分人人有份。<br>
              • <strong>最优分配打法</strong>：4 人错开角度清大片普通靶，绝对别碰红靶拖全队后腿；想让主 C 拿 +400g 第一名，就把最稳的<strong>金色靶</strong>优先让给主 C 轰。
            </div>
          </div>

          <div class="velvet-card card-pad" style="padding:14px">
            <div class="flex-between" style="margin-bottom:6px">
              <strong style="color:var(--gold-bright);font-size:14px">🎁 神秘盲盒派对 (Mystery Shuffle)</strong>
              <span class="tag-pill text-crimson">第 10 关 · +400g</span>
            </div>
            <div style="font-size:12.5px;color:var(--text-dim);line-height:1.65">
              • <strong>计分公式</strong>：4 行 × 6 列共 24 个箱子，记住 7 轮洗牌后的位置，每人开 3 次找<strong>大金币 (500g) / 额外生命 (+1命) / 属性书 / 小金币 (150g)</strong>；开出的金币全部进入全队总分共享。<br>
              • <strong>开黑无敌技巧</strong>：<strong>4 个人分工每人死盯 1–2 个大金币箱子和生命</strong>（也可直接用本站 <a href="#/tools/shuffle">🎁 洗牌开箱助手</a> 录屏 0.25× 慢放插旗），洗完牌语音报点轮流开（绝不抢同一个箱子），轻松吃满全部 12 个最高价值奖励！
            </div>
          </div>

          <div class="velvet-card card-pad" style="padding:14px">
            <div class="flex-between" style="margin-bottom:6px">
              <strong style="color:var(--gold-bright);font-size:14px">🎪 高空走钢丝 (Balance Act)</strong>
              <span class="tag-pill text-gold">第 5 关 · +200g</span>
            </div>
            <div style="font-size:12.5px;color:var(--text-dim);line-height:1.65">
              • <strong>计分公式</strong>：吃沿途金币 + 过关剩余机会奖（总共 3 次机会，<strong>每剩 1 次机会额外 +200g</strong>，3 条命全保就是每人贡献 600g！）。<br>
              • <strong>最优刷满打法</strong>：<strong>稳比贪币重要十倍！</strong>为贪 1 个边缘小币掉下去直接血亏 200g；全队稳过保满 3 次机会，主 C 顺路多吃几个安全币拿 +200g 第一名。
            </div>
          </div>

          <div class="velvet-card card-pad" style="padding:14px">
            <div class="flex-between" style="margin-bottom:6px">
              <strong style="color:var(--gold-bright);font-size:14px">🚲 独轮车竞速</strong>
              <span class="tag-pill text-gold">第 5 关 · +200g</span>
            </div>
            <div style="font-size:12.5px;color:var(--text-dim);line-height:1.65">
              • <strong>计分公式</strong>：每跑完 1 圈 + 沿途吃金币都会计入全队总分，踩香蕉皮会打滑浪费时间。<br>
              • <strong>最优分配打法</strong>：4 人错开内外道分别扫掉所有金币（不要挤同一条线漏币），全程绕圈拉满总分；让操作稳的主 C 跑第一顺手拿 +200g。
            </div>
          </div>

          <div class="velvet-card card-pad" style="padding:14px">
            <div class="flex-between" style="margin-bottom:6px">
              <strong style="color:var(--gold-bright);font-size:14px">⚽ 死亡滚动彩球</strong>
              <span class="tag-pill text-gold">第 5 关 · +200g</span>
            </div>
            <div style="font-size:12.5px;color:var(--text-dim);line-height:1.65">
              • <strong>计分公式</strong>：接场地刷新金币、躲落雷炸弹、对抗风向推力防止掉出边缘；总金币全部全队共享。<br>
              • <strong>最优分配打法</strong>：4 人分占场地四个象限各自吃片区金币、尽量不掉崖保持在场率；把最密集的金币刷新点让给主 C 吃即可稳拿 +200g 第一名。
            </div>
          </div>
        </div>
      </div>
    `;

    const tableHtml = `
      <div class="section-head">
        <div>
          <div class="section-kicker">OFFICIAL 17-STAGE PROGRESSION (PER PLAYER)</div>
          <h3 class="section-title">全 17 阶段单人金币池、经验池、商店上限与气闸 NPC 总表</h3>
        </div>
        <span class="tag-pill">数值为单人基础池（m_nPerPlayerGoldPool / XPPool）</span>
      </div>
      <div class="table-wrap" style="margin-bottom:22px">
        <table class="data-table">
          <thead>
            <tr>
              <th>关卡</th>
              <th>类型</th>
              <th>单人金币池</th>
              <th>单人经验池</th>
              <th>宝箱金鸡</th>
              <th>商店单件上限</th>
              <th>刷新起价</th>
              <th>可能遭遇战</th>
              <th>气闸固定 NPC</th>
            </tr>
          </thead>
          <tbody>
            ${stages.map((s) => {
              const km = STAGE_KIND_META[s.kind] || { cn: s.kind, cls: 'tag-pill' };
              const encs = (s.encounters || []).map((id) => ENCOUNTER_CN[id] || id).join(' / ');
              const npcs = (s.airlock_npcs || []).map((n) => {
                const info = DC.npcById[n.id];
                const nm = info ? info.cn : n.id;
                return `<span class="stage-npc-pill" ${DC.tipAttrs('npc', n.id)}><img src="${DC.esc(n.icon)}" alt="${DC.esc(nm)}" loading="lazy"><span>${DC.esc(nm)}</span></span>`;
              }).join(' ');
              return `
                <tr>
                  <td>
                    <div class="flex-row" style="gap:8px;white-space:nowrap">
                      <img class="stage-obj-ico" src="${DC.esc(s.obj_icon || 'art/ui/obj_clown.png')}" alt="" loading="lazy">
                      <div>
                        <div style="font-weight:700;color:var(--text)">${DC.esc(s.label)}</div>
                        ${s.bosses_become_elite ? '<span style="font-size:10.5px;color:var(--crimson-bright)">🔥 难4+ 半血触发随机精英词缀</span>' : ''}
                      </div>
                    </div>
                  </td>
                  <td><span class="${km.cls}">${km.cn}</span></td>
                  <td class="text-gold">${s.gold_pool ? DC.fmtNum(s.gold_pool) : '—'}</td>
                  <td class="text-cyan">${s.xp_pool ? DC.fmtNum(s.xp_pool) : '—'}</td>
                  <td class="text-emerald">${s.chicken_gold ? DC.fmtNum(s.chicken_gold) : '—'}</td>
                  <td>${s.shop_max_cost ? DC.fmtNum(s.shop_max_cost) + 'g' : '—'}</td>
                  <td>${s.reroll_base ? s.reroll_base + 'g' : '—'}</td>
                  <td style="min-width:190px;max-width:260px;color:var(--text-dim);font-size:12px">${DC.esc(encs || '—')}</td>
                  <td><div class="flex-wrap" style="gap:4px">${npcs || '<span class="text-muted">—</span>'}</div></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;

    // Normalized percentages for player-friendly cards (zero raw vdata identifiers!)
    const shopDiscountPct = normPctVal(shop.discount_pct, 100) || 20;
    const ltoDiscountPct = normPctVal(lto.discount_pct, 100) || 20;
    const ltoWeights = lto.slot_weights || {};
    const ltoItemW = ltoWeights.EDarkCarnivalLimitedTimeSlotType_Item || 63;
    const ltoShardW = ltoWeights.EDarkCarnivalLimitedTimeSlotType_Shard || 15;
    const ltoSouvW = ltoWeights.EDarkCarnivalLimitedTimeSlotType_Souvenir || 13;
    const ltoUpgW = ltoWeights.EDarkCarnivalLimitedTimeSlotType_AugmentUpgrader || 5;
    const ltoClnW = ltoWeights.EDarkCarnivalLimitedTimeSlotType_AugmentCleanser || 5;
    const ltoSum = ltoItemW + ltoShardW + ltoSouvW + ltoUpgW + ltoClnW || 100;

    const rw = chest.reward_weights || {};
    const rwGold = rw.EDarkCarnivalEliteChestReward_Gold || 55;
    const rwTome = rw.EDarkCarnivalEliteChestReward_Tome || 15;
    const rwGoldAffix = rw.EDarkCarnivalEliteChestReward_GoldAndAffix || 15;
    const rwGoldLife = rw.EDarkCarnivalEliteChestReward_GoldAndLife || 15;

    const mechHtml = `
      <div class="section-head">
        <div>
          <div class="section-kicker">UNDER-THE-HOOD MECHANICS</div>
          <h3 class="section-title">核心底层机制解析（官方游戏文件实测）</h3>
        </div>
      </div>
      <div class="card-grid-3">
        <div class="velvet-card card-pad">
          <div class="section-kicker">ANTI-RNG SHOP ENGINE</div>
          <h4 class="display-title" style="font-size:17px;color:var(--gold-bright)">商店防脸黑权重算法</h4>
          <p class="text-dim" style="font-size:12.5px;margin:6px 0 0">商店并非纯随机出货：系统会动态扫描你的背包配件与金币余额，大幅提高可合成大件的概率，同时抑制刷过不买的废件。</p>
          <ul class="mech-list">
            <li><span class="mk">已有配件的合成升级装权重</span><span class="mv">×${shop.upgrade_weight_mult || 12} 倍</span></li>
            <li><span class="mk">超出当前金币（买不起）降权</span><span class="mv">×${shop.not_affordable_mult || 0.04}（刷新后 ×${shop.not_affordable_reroll_mult || 0.2}）</span></li>
            <li><span class="mk">上一轮见过未买防重权重</span><span class="mv">×${shop.already_seen_mult || 0.5}</span></li>
            <li><span class="mk">买得起但主动跳过降权</span><span class="mv">×${shop.skipped_affordable_mult || 0.05}</span></li>
            <li><span class="mk">稀有古董出现权重</span><span class="mv">×${shop.antique_weight_mult || 0.1}</span></li>
            <li><span class="mk">常规折扣 / 限时特惠折扣</span><span class="mv">${shopDiscountPct}% OFF / ${ltoDiscountPct}% OFF</span></li>
            <li><span class="mk">限时特惠槽位分布</span><span class="mv">装 ${Math.round(ltoItemW / ltoSum * 100)}% · 晶 ${Math.round(ltoShardW / ltoSum * 100)}% · 纪念 ${Math.round(ltoSouvW / ltoSum * 100)}% · 工具 ${Math.round((ltoUpgW + ltoClnW) / ltoSum * 100)}%</span></li>
          </ul>
        </div>

        <div class="velvet-card card-pad">
          <div class="section-kicker">ELITE CHESTS & ELDRITCH</div>
          <h4 class="display-title" style="font-size:17px;color:var(--crimson-bright)">精英宝箱与邪异词缀规则</h4>
          <p class="text-dim" style="font-size:12.5px;margin:6px 0 0">击败携带词缀的精英怪与幕间半血狂暴 Boss 后掉落团队宝箱；从难 3（升格 2）起强力宝石与纪念品将伴生邪异代价。</p>
          <ul class="mech-list">
            <li><span class="mk">幕间 Boss 精英化血线</span><span class="mv">${chest.boss_elite_hp_pct || 50}% 血量触发（难 4+ 起生效）</span></li>
            <li><span class="mk">精英宝箱掉落权重</span><span class="mv">金币 ${rwGold}% · 书 ${rwTome}% · 币+石 ${rwGoldAffix}% · 币+命 ${rwGoldLife}%</span></li>
            <li><span class="mk">精英宝箱金币公式</span><span class="mv">纯金 ${chest.base_gold || 175}+${chest.gold_per_round || 10}×关 · 组合箱 ${chest.variant_gold || 80}+${chest.gold_per_round || 10}×关</span></li>
            <li><span class="mk">精英数量随难度递增</span><span class="mv">每局期望 3 + 1.5×升格（1/2/3幕 +0.4/+0.5/+0.6）</span></li>
            <li><span class="mk">经验书属性成长</span><span class="mv">主属性 +${chest.tome_primary_stat || 5} / 全才全属性 +${chest.tome_universal_stat || 2}</span></li>
            <li><span class="mk">宝石伴生邪异起始难度</span><span class="mv">升格 ${ascCfg.augment_eldritch_start || 2}（难 ${(ascCfg.augment_eldritch_start || 2) + 1} 起）</span></li>
            <li><span class="mk">纪念品伴生邪异起始难度</span><span class="mv">升格 ${ascCfg.souvenir_eldritch_start || 2}（难 ${(ascCfg.souvenir_eldritch_start || 2) + 1} 起）</span></li>
            <li><span class="mk">宝石品质基础概率</span><span class="mv">罕见 ${Math.round((shop.affix_odds && shop.affix_odds.uncommon || 0.3) * 100)}% · 稀有 ${Math.round((shop.affix_odds && shop.affix_odds.rare || 0.08) * 100)}% · 传说 ${((shop.affix_odds && shop.affix_odds.legendary || 0.01) * 100).toFixed(1)}%</span></li>
          </ul>
        </div>

        <div class="velvet-card card-pad">
          <div class="section-kicker">LIVES, ROSHAN & AIRLOCK</div>
          <h4 class="display-title" style="font-size:17px;color:var(--cyan)">复活、肉山追击与气闸电击</h4>
          <p class="text-dim" style="font-size:12.5px;margin:6px 0 0">高难通关除了 DPS 达标，还必须严控时间轴防止肉山进场清屏，并在进入下一关气闸时全员迅速集合。</p>
          <ul class="mech-list">
            <li><span class="mk">初始复活次数 / 复活时间</span><span class="mv">${lt.starting_respawns || 2} 条命 · ${lt.respawn_time || 6} 秒复活（${lt.respawn_invuln || 4} 秒无敌）</span></li>
            <li><span class="mk">无复活币强行倒地惩罚</span><span class="mv">扣除 ${lt.no_respawn_hp_loss_pct || 30}% 最大生命上限</span></li>
            <li><span class="mk">复活币定价规则</span><span class="mv">${lt.life_base_price || 500}g 起，每升格 +${lt.life_increase_per_asc || 100}g（封顶 ${lt.life_max_price || 800}g）</span></li>
            <li><span class="mk">肉山起始移速与成长</span><span class="mv">${rosh.asc0_base_ms || 200} 移速，每秒 +${rosh.ms_growth_per_sec || 2}</span></li>
            <li><span class="mk">肉山三段狂暴提速</span><span class="mv">${rosh.late_delay || 15}s ×${rosh.late_mult || 2} · ${rosh.final_delay || 30}s ×${rosh.final_mult || 4} · ${rosh.flying_delay || 60}s ×${rosh.flying_mult || 8}（飞行）</span></li>
            <li><span class="mk">气闸滞留电击机制</span><span class="mv">${zap.grace_period_sec || 12} 秒宽限后，每 ${zap.interval_sec || 1.5} 秒扣 ${zap.max_hp_pct_per_tick || 20}% 最大生命</span></li>
          </ul>
        </div>
      </div>
    `;

    return simHtml + tableHtml + mechHtml;
  }

  function renderNpcsToolsTab() {
    const tools = (DC.data && DC.data.tool_directory) || [];
    const npcs = (DC.data && DC.data.npc_directory) || [];

    const classifyNpc = (n) => {
      const txt = `${n.id} ${n.tag || ''} ${n.desc || ''}`.toLowerCase();
      if (txt.includes('商店') || txt.includes('宝石') || txt.includes('卷轴') || txt.includes('复印') || txt.includes('工匠') || txt.includes('调谐') || txt.includes('回收')) return 'shop';
      if (txt.includes('属性') || txt.includes('强化') || txt.includes('胖墩') || txt.includes('血') || txt.includes('攻') || txt.includes('晕') || txt.includes('电')) return 'buff';
      return 'special';
    };

    const q = bossState.npcQuery.trim().toLowerCase();
    const filteredNpcs = npcs.filter((n) => {
      if (bossState.npcFilter !== 'all' && classifyNpc(n) !== bossState.npcFilter) return false;
      if (q) {
        const hay = `${n.cn} ${n.en} ${n.tag || ''} ${n.desc || ''} ${n.advice || ''} ${(n.stages || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return `
      <div class="section-head">
        <div>
          <div class="section-kicker">2 AUGMENT SOCKET TOOLS</div>
          <h3 class="section-title">两大实装强化宝石工具（官方原画图标）</h3>
        </div>
        <span class="tag-pill text-gold">高难冲层必备工具链</span>
      </div>

      <div class="card-grid-4" style="margin-bottom:28px">
        ${tools.map((t) => `
          <div class="tool-card rarity-${DC.esc(t.rarity || 'rare')}" ${DC.tipAttrs('tool', t.id)}>
            <div class="tool-card-head">
              <div class="tool-ico-box">
                <img src="${DC.esc(t.icon)}" alt="${DC.esc(t.cn)}" loading="lazy">
              </div>
              <div style="min-width:0">
                <div style="font-weight:700;font-size:15px;color:var(--gold-bright)">${DC.nameHtml(t)}</div>
                <span class="stat-chip text-gold" style="margin-top:4px">🪙 ${DC.esc(t.cost_str || DC.fmtNum(t.cost) + 'g')}</span>
              </div>
            </div>
            <p class="text-dim" style="margin:0;font-size:12.5px;line-height:1.58">${DC.esc(t.desc || '')}</p>
            ${t.tip ? `<div class="npc-advice">💡 ${DC.esc(t.tip)}</div>` : ''}
          </div>
        `).join('')}
      </div>

      <div class="section-head">
        <div>
          <div class="section-kicker">18 EVENT & AIRLOCK NPCS</div>
          <h3 class="section-title">全 18 位奇境 NPC 图鉴与选择策略</h3>
        </div>
        <span class="tag-pill">显示 ${filteredNpcs.length} / ${npcs.length} 位</span>
      </div>

      <div class="filter-bar">
        <div class="pill-tabs">
          <button type="button" class="pill-tab${bossState.npcFilter === 'all' ? ' is-active' : ''}" data-npc-filter="all">全部 (${npcs.length})</button>
          <button type="button" class="pill-tab${bossState.npcFilter === 'shop' ? ' is-active' : ''}" data-npc-filter="shop">商店与强化工具</button>
          <button type="button" class="pill-tab${bossState.npcFilter === 'buff' ? ' is-active' : ''}" data-npc-filter="buff">属性增益流派</button>
          <button type="button" class="pill-tab${bossState.npcFilter === 'special' ? ' is-active' : ''}" data-npc-filter="special">特殊奇遇与隐藏</button>
        </div>
        <input type="search" class="dc-input" id="npc-search-input" value="${DC.esc(bossState.npcQuery)}" placeholder="搜 NPC 名称 / 关卡 / 效果…" style="margin-left:auto;min-width:190px">
      </div>

      ${filteredNpcs.length ? `
        <div class="card-grid-3">
          ${filteredNpcs.map((n) => `
            <div class="npc-card" ${DC.tipAttrs('npc', n.id)}>
              <div class="npc-head">
                <img class="npc-avatar" src="${DC.esc(n.icon)}" alt="${DC.esc(n.cn)}" loading="lazy">
                <div style="min-width:0;flex:1">
                  <div style="font-weight:700;font-size:14.5px;color:var(--text)">${DC.nameHtml(n)}</div>
                  <div class="flex-wrap" style="gap:4px;margin-top:4px">
                    ${n.tag ? `<span class="tag-pill text-gold">${DC.esc(n.tag)}</span>` : ''}
                    ${(n.stages || []).slice(0, 2).map((st) => `<span class="tag-pill">${DC.esc(st)}</span>`).join('')}
                  </div>
                </div>
              </div>
              <p class="text-dim" style="margin:0;font-size:12.5px;line-height:1.58">${DC.esc(n.desc || '')}</p>
              ${n.advice ? `<div class="npc-advice"><strong>什么时候选：</strong>${DC.esc(n.advice)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      ` : '<div class="empty-state">没有匹配的 NPC，请尝试清空筛选条件。</div>'}
    `;
  }

  function renderAghanimGuideTab() {
    const agha = DC.bossById.aghanim || {};
    const recHeroes = ['snapfire', 'dazzle', 'ursa', 'sniper', 'kez', 'mars', 'windrunner', 'troll_warlord'];
    const recItems = ['item_desolator', 'item_bloodthorn', 'item_wind_waker', 'item_dc_arcanists_armor'];

    return `
      <div class="theater-frame agha-banner" style="border-color:rgba(192,132,252,0.48)">
        <img class="agha-banner-bg" src="art/maps/aghanim_arena.webp" alt="">
        <div class="agha-banner-scrim"></div>
        <img class="agha-banner-vn" src="art/vn/aghanim.webp" alt="巅峰法师 阿哈利姆">
        <div class="agha-banner-content">
          <div class="flex-wrap" style="margin-bottom:8px">
            <span class="boss-role-tag boss-role-secret">隐藏终局 Boss · 第 16 关</span>
            <span class="tag-pill text-crimson">硬门槛：难 6 及以上</span>
            <span class="tag-pill text-gold">解锁 2 项隐藏成就</span>
          </div>
          <h2 class="boss-stage-name" style="color:#e9d5ff">巅峰法师 · 阿哈利姆 隐藏关完整攻略</h2>
          <p class="text-dim" style="margin:8px 0 12px;font-size:13.5px;line-height:1.65">
            在 难 1–难 5 常规难度下拉比克刷新率为 0%。仅在 <strong>难 6 及以上难度</strong>，全队可通过「拉比克窃法之书」或「破碎神杖」开启 3-3 隐藏传送门，直面拥有 70%+ 高额魔抗与全屏时空裂隙的巅峰法师！
          </p>
          <div class="flex-wrap">
            <button type="button" class="btn-gold btn-sm" data-jump-boss="aghanim">查看阿哈利姆全技能与 难 6–难 50 数值 →</button>
            <button type="button" class="btn-ghost btn-sm" data-open-recipe="item_ultimate_scepter">查看阿哈利姆神杖合成树</button>
          </div>
        </div>
      </div>

      <div class="card-grid-2" style="margin-bottom:20px">
        <div class="velvet-card card-pad" style="border-color:rgba(52,211,153,0.4)">
          <div class="flex-between">
            <span class="tag-pill text-emerald">推荐 · 仅需 500g</span>
            <span class="text-muted" style="font-size:12px">1-1 触发率 25%</span>
          </div>
          <h3 class="display-title" style="font-size:19px;color:var(--emerald);margin-top:8px">方案 A：拉比克「阿哈利姆之书」路线</h3>
          <ol class="agha-step-list">
            <li>确认房间难度为 <strong>难 6 或更高</strong>（难 1–难 5 拉比克不会登场）。</li>
            <li>打完 <strong>1-1 常规战</strong> 进入气闸后，若有 25% 概率刷出大魔导师拉比克，队伍任意 1 人立即花费 <strong>500 金币</strong>购买《阿哈利姆之书》。</li>
            <li><strong class="text-crimson">核心铁律：全程把书留在物品栏/背包中，绝对不要吃掉或卖掉！</strong></li>
            <li>一路打到 <strong>3-3 竞技场坚守战</strong> 后的气闸，拉比克会 <strong>100% 必定回访</strong>；携带书的队友与他对话献书，激活角落的 2×2 传送压力板。</li>
            <li><strong>4 名队友同时站上 2×2 压力板保持 6.1 秒</strong>，直接跳过木偶王进入第 16 关阿哈利姆竞技场！</li>
          </ol>
        </div>

        <div class="velvet-card card-pad" style="border-color:rgba(229,193,107,0.44)">
          <div class="flex-between">
            <span class="tag-pill text-gold">1-1 遇拉比克兜底 · 4,200g</span>
            <span class="text-muted" style="font-size:12px">忘买/误食书补救</span>
          </div>
          <h3 class="display-title" style="font-size:19px;color:var(--gold-bright);margin-top:8px">方案 B：阿哈利姆神杖兜底路线（需 1-1 遇过拉比克）</h3>
          <ol class="agha-step-list">
            <li>如果 <strong>1-1 已遇到拉比克</strong>（故 3-3 必定回访），但当时没买或队友不慎误食/卖掉了 500g《阿哈利姆之书》，无需重开！（注意：若 1-1 本身未刷出拉比克，3-3 不会出现拉比克，该局无法开启隐藏房。）</li>
            <li>在进入 <strong>3-3 气闸前</strong>，全队任意 1 人在商店购买/合成完整 <strong>阿哈利姆神杖（4,200g）</strong>，且 <strong>不要吃成祝福</strong>，保持实体神杖在身上。</li>
            <li>3-3 战斗结束后在气闸找到回访的拉比克，将实体神杖交予拉比克——他会返还你一件「碎裂神杖」并同样开启隐藏传送门！</li>
            <li>全员买好复活币与魔晶后，<strong>存活队友同时踩住 2×2 压力板 6.1 秒</strong>即可传送进入阿哈利姆终局战。</li>
          </ol>
        </div>
      </div>

      <div class="theater-frame theater-frame-crimson card-pad" style="margin-bottom:20px">
        <div class="flex-between" style="flex-wrap:wrap;gap:10px;margin-bottom:10px">
          <div>
            <div class="section-kicker" style="color:var(--crimson-bright)">CRITICAL RESISTANCE WARNING</div>
            <h3 class="display-title" style="font-size:19px;color:#ffe4e8">⚠ 70%+ 高额魔抗警告与破局阵容推荐</h3>
          </div>
          <span class="stat-chip text-crimson">难 6 魔抗 65% · 难 8 魔抗 77% · 难 10 魔抗 89%</span>
        </div>
        <p class="text-dim" style="margin:0 0 14px;font-size:13px;line-height:1.65">
          阿哈利姆与木偶王一样出生即随升格等级获得 <strong>每级 +2 护甲 / +6% 魔抗</strong>！在 难 7 以上纯法核输出会严重刮痧，强烈建议队伍配置至少 1 名<strong>物理核心 / 破甲减甲位 / 纯粹伤害核心</strong>，搭配团队减伤与保命道具硬渡高频点名！
        </p>

        <div class="card-grid-2">
          <div class="rm-box">
            <div class="rm-box-title">⚔️ 推荐物理 / 破甲 / 团队核心英雄（点击查看出装攻略）</div>
            <div class="rm-chip-list">
              ${recHeroes.map((slug) => {
                const h = DC.heroBySlug[slug];
                if (!h) return '';
                return `<a href="#/hero/${DC.esc(slug)}" class="item-chip" ${DC.tipAttrs('hero', slug)}><img src="${DC.esc(h.icon)}" alt="" style="width:24px;height:24px;border-radius:50%"><span>${DC.esc(h.cn)}</span></a>`;
              }).join('')}
            </div>
          </div>
          <div class="rm-box">
            <div class="rm-box-title">🛡️ 关键破甲与保命神装（点击查看合成树）</div>
            <div class="rm-chip-list">
              ${recItems.filter((id) => DC.itemById[id]).map((id) => DC.renderItemChip(id, { showCost: true })).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="card-grid-4">
        <div class="velvet-card card-pad">
          <div class="tag-pill text-crimson" style="margin-bottom:6px">检查点 1</div>
          <div style="font-weight:700;color:var(--gold-bright);margin-bottom:5px">魔晶夺取与碎晶救援</div>
          <p class="text-dim" style="margin:0;font-size:12.5px">阿哈利姆会偷走英雄技能封入魔晶！被偷技能后立即集火打爆场上悬浮魔晶，切勿贪输出拖太久。</p>
        </div>
        <div class="velvet-card card-pad">
          <div class="tag-pill text-amber" style="margin-bottom:6px">检查点 2</div>
          <div style="font-weight:700;color:var(--gold-bright);margin-bottom:5px">全屏旋转激光扫射</div>
          <p class="text-dim" style="margin:0;font-size:12.5px">光束为高额魔法伤害（不穿 BKB，官方实装 SPELL_IMMUNITY_ENEMIES_NO）；可开 BKB 硬顶或顺着旋转方向绕圈走位，辅助留风之杖 / 吹风 / 薄葬救被封路队友。</p>
        </div>
        <div class="velvet-card card-pad">
          <div class="tag-pill text-cyan" style="margin-bottom:6px">检查点 3</div>
          <div style="font-weight:700;color:var(--gold-bright);margin-bottom:5px">异界传送门魔像 & 奥术结晶囚牢</div>
          <p class="text-dim" style="margin:0;font-size:12.5px">阿哈利姆会开启异界传送门涌出魔像大军，并用奥术结晶囚牢禁锢队友；队友被关后立即集火普攻打爆 0 护甲结晶救人，并交 AOE 迅速清门。</p>
        </div>
        <div class="velvet-card card-pad">
          <div class="tag-pill text-emerald" style="margin-bottom:6px">检查点 4</div>
          <div style="font-weight:700;color:var(--gold-bright);margin-bottom:5px">团队减伤与复活币储备</div>
          <p class="text-dim" style="margin:0;font-size:12.5px">进传送门前在 3-3 气闸补满复活币；配备奥术师护甲 + 充能强化石可大幅提高全队容错率。</p>
        </div>
      </div>
    `;
  }

  let _lastBossParamsRef = null;

  function renderBossView(container, params = {}) {
    if (params && Object.keys(params).length > 0 && params !== _lastBossParamsRef) {
      _lastBossParamsRef = params;
      if (params.subtab && ['bestiary', 'creeps', 'stages', 'npcs', 'aghanim'].includes(params.subtab)) {
        bossState.subtab = params.subtab;
      }
      if (params.id && DC.bossById[params.id]) {
        bossState.bossId = DC.bossById[params.id].id;
        bossState.subtab = 'bestiary';
      }
    }

    const bossesCount = ((DC.data && DC.data.bestiary) || []).length;
    const creepsCount = (_creepsWikiCache && Array.isArray(_creepsWikiCache.creeps) && _creepsWikiCache.creeps.length) || 36;
    const npcsCount = ((DC.data && DC.data.npc_directory) || []).length;
    const toolsCount = ((DC.data && DC.data.tool_directory) || []).length;

    const tabs = [
      { id: 'bestiary', label: `👹 Boss 图鉴与技能 (${bossesCount})` },
      { id: 'creeps', label: `👾 小怪图鉴与机制 (${creepsCount})` },
      { id: 'stages', label: '💰 16关经济与底层机制' },
      { id: 'npcs', label: `🎪 ${npcsCount}位事件NPC & ${toolsCount}大工具` },
      { id: 'aghanim', label: '✨ 阿哈利姆隐藏关攻略' },
    ];

    let bodyHtml = '';
    if (bossState.subtab === 'creeps') bodyHtml = renderCreepsWikiTab(container);
    else if (bossState.subtab === 'stages') bodyHtml = renderStagesEconomyTab();
    else if (bossState.subtab === 'npcs') bodyHtml = renderNpcsToolsTab();
    else if (bossState.subtab === 'aghanim') bodyHtml = renderAghanimGuideTab();
    else bodyHtml = renderBossBestiaryTab();

    container.innerHTML = `
      <div class="we-head-bar">
        <div>
          <div class="section-kicker">DARK CARNIVAL BESTIARY, CREEPS &amp; STAGE MECHANICS</div>
          <h1 class="section-title">Boss 与小怪图鉴、16关经济与隐藏阿哈利姆</h1>
        </div>
        <a href="#/builder" class="btn-ghost btn-sm">去构筑台模拟配装 →</a>
      </div>

      <div class="sub-tabs" role="tablist">
        ${tabs.map((t) => `
          <button type="button" class="sub-tab${bossState.subtab === t.id ? ' is-active' : ''}" data-boss-tab="${t.id}" role="tab" aria-selected="${bossState.subtab === t.id}">${t.label}</button>
        `).join('')}
      </div>

      <div id="boss-view-body">${bodyHtml}</div>
    `;

    // Bind events cleanly via container delegation (bind once per container)
    if (!container.dataset.weBound) {
      container.dataset.weBound = '1';
      container.addEventListener('click', (e) => {
        const tabBtn = e.target.closest('[data-boss-tab]');
        if (tabBtn) {
          bossState.subtab = tabBtn.getAttribute('data-boss-tab');
          renderBossView(container, {});
          return;
        }
        const pickBoss = e.target.closest('[data-pick-boss]');
        if (pickBoss) {
          bossState.bossId = pickBoss.getAttribute('data-pick-boss');
          renderBossView(container, {});
          return;
        }
        const jumpBoss = e.target.closest('[data-jump-boss]');
        if (jumpBoss) {
          bossState.bossId = jumpBoss.getAttribute('data-jump-boss');
          bossState.subtab = 'bestiary';
          if (bossState.diff < 6) bossState.diff = 6;
          renderBossView(container, {});
          return;
        }
        const stepBtn = e.target.closest('[data-boss-diff-step]');
        if (stepBtn) {
          const delta = Number(stepBtn.getAttribute('data-boss-diff-step'));
          bossState.diff = Math.max(1, Math.min(60, bossState.diff + delta));
          renderBossView(container, {});
          return;
        }
        const jumpDiff = e.target.closest('[data-boss-diff]');
        if (jumpDiff) {
          bossState.diff = Math.max(1, Math.min(60, Number(jumpDiff.getAttribute('data-boss-diff'))));
          renderBossView(container, {});
          return;
        }
        const pickCreep = e.target.closest('[data-pick-creep]');
        if (pickCreep) {
          bossState.creepId = pickCreep.getAttribute('data-pick-creep');
          bossState.creepStage = 0;
          renderBossView(container, {});
          return;
        }
        const facBtn = e.target.closest('[data-creep-faction]');
        if (facBtn) {
          bossState.creepFaction = facBtn.getAttribute('data-creep-faction') || 'all';
          renderBossView(container, {});
          return;
        }
        const actBtn = e.target.closest('[data-creep-act]');
        if (actBtn) {
          bossState.creepAct = Number(actBtn.getAttribute('data-creep-act') || 0);
          renderBossView(container, {});
          return;
        }
        const roleBtn = e.target.closest('[data-creep-role]');
        if (roleBtn) {
          bossState.creepRole = roleBtn.getAttribute('data-creep-role') || 'all';
          renderBossView(container, {});
          return;
        }
        const stgBtn = e.target.closest('[data-creep-stage]');
        if (stgBtn) {
          bossState.creepStage = Number(stgBtn.getAttribute('data-creep-stage') || 1);
          renderBossView(container, {});
          return;
        }
        const eliteBtn = e.target.closest('[data-creep-elite]');
        if (eliteBtn) {
          bossState.creepElite = !bossState.creepElite;
          renderBossView(container, {});
          return;
        }
        const npcFilter = e.target.closest('[data-npc-filter]');
        if (npcFilter) {
          bossState.npcFilter = npcFilter.getAttribute('data-npc-filter');
          renderBossView(container, {});
          return;
        }
        const modeBtn = e.target.closest('[data-sim-mode]');
        if (modeBtn) {
          bossState.simMode = modeBtn.getAttribute('data-sim-mode') || 'stage';
          renderBossView(container, {});
          return;
        }
        const starBtn = e.target.closest('[data-sim-star]');
        if (starBtn) {
          bossState.simStars = Number(starBtn.getAttribute('data-sim-star'));
          renderBossView(container, {});
          return;
        }
        const togBtn = e.target.closest('[data-sim-toggle]');
        if (togBtn) {
          const k = togBtn.getAttribute('data-sim-toggle');
          bossState[k] = !bossState[k];
          renderBossView(container, {});
        }
      });

      container.addEventListener('change', (e) => {
        const ctrl = e.target.closest('[data-econ-ctrl]');
        if (ctrl) {
          const key = ctrl.getAttribute('data-econ-ctrl');
          bossState[key] = Number(ctrl.value);
          renderBossView(container, {});
          return;
        }
        const strCtrl = e.target.closest('[data-econ-str]');
        if (strCtrl) {
          const key = strCtrl.getAttribute('data-econ-str');
          bossState[key] = String(strCtrl.value || 'none');
          renderBossView(container, {});
        }
      });

      let bossComposing = false;
      const handleBossSearch = (target) => {
        if (!target) return;
        if (target.id === 'npc-search-input') {
          bossState.npcQuery = target.value;
          const caret = target.selectionStart;
          renderBossView(container, {});
          const inp = container.querySelector('#npc-search-input');
          if (inp) {
            inp.focus();
            try { inp.setSelectionRange(caret, caret); } catch {}
          }
        } else if (target.id === 'creep-search-input') {
          bossState.creepQuery = target.value;
          const caret = target.selectionStart;
          renderBossView(container, {});
          const inp = container.querySelector('#creep-search-input');
          if (inp) {
            inp.focus();
            try { inp.setSelectionRange(caret, caret); } catch {}
          }
        }
      };
      container.addEventListener('compositionstart', () => { bossComposing = true; });
      container.addEventListener('compositionend', (e) => {
        bossComposing = false;
        handleBossSearch(e.target);
      });
      container.addEventListener('input', (e) => {
        if (bossComposing || (e && e.isComposing)) return;
        handleBossSearch(e.target);
      });
    }
  }

  // ==========================================================================
  // 3. VIEW 2: #/upgrades — REAL Interactive 64-Node SVG Constellation Cog Tree
  // ==========================================================================
  const cogState = {
    viewMode: (typeof window !== 'undefined' && window.innerWidth < 640) ? 'list' : 'svg', // 'svg' | 'list'
    userToggledMode: false,
    branchFilter: 'all', // 'all' | branch_id
  };

  function calcTotalCogCost(pointsSpent) {
    // Official formula: n-th point costs (20 + 2*(n-1)) cogs -> sum_{k=0}^{P-1} (20 + 2k) = P * (19 + P)
    const p = Math.max(0, Number(pointsSpent || 0));
    return p * (19 + p);
  }

  function buildCogHelpers(graph) {
    const nodes = (graph && graph.nodes) || [];
    const edges = (graph && graph.edges) || [];
    const byId = {};
    const childrenOf = {};
    nodes.forEach((n) => {
      byId[n.id] = n;
      childrenOf[n.id] = [];
    });
    edges.forEach((e) => {
      if (childrenOf[e.from]) childrenOf[e.from].push(e.to);
    });

    const getAncestors = (id, acc = new Set()) => {
      const n = byId[id];
      if (!n) return acc;
      (n.parent_ids || []).forEach((pid) => {
        if (!acc.has(pid)) {
          acc.add(pid);
          getAncestors(pid, acc);
        }
      });
      return acc;
    };

    const getDescendants = (id, acc = new Set()) => {
      (childrenOf[id] || []).forEach((cid) => {
        if (!acc.has(cid)) {
          acc.add(cid);
          getDescendants(cid, acc);
        }
      });
      return acc;
    };

    const branchPrefix = (branchId, maxTier) =>
      nodes.filter((n) => n.branch_id === branchId && n.tier <= maxTier).map((n) => n.id);

    return { byId, childrenOf, getAncestors, getDescendants, branchPrefix };
  }

  function getCogPresets(graph) {
    const { branchPrefix } = buildCogHelpers(graph);
    const allIds = ((graph && graph.nodes) || []).map((n) => n.id);
    return [
      {
        id: 'starter15',
        label: '新手 15 点',
        ids: [
          ...branchPrefix(1, 3), // Shop LTO (6)
          ...branchPrefix(2, 2), // Resource (3)
          ...branchPrefix(3, 2), // Reinforce (3)
          ...branchPrefix(7, 2), // Offense (3) -> Total 15 pts
        ],
      },
      {
        id: 'phys40',
        label: '物理主C 40点',
        ids: [
          ...branchPrefix(7, 7), // Full Offense (18)
          ...branchPrefix(1, 4), // Shop + Free Reroll (8)
          ...branchPrefix(3, 3), // Reinforce Scroll (6)
          ...branchPrefix(6, 3), // Survival Evasion (6)
          ...branchPrefix(4, 1), // Discount (2) -> Total 40 pts
        ],
      },
      {
        id: 'magic40',
        label: '法系爆发 40点',
        ids: [
          ...branchPrefix(8, 7), // Full Skill (20)
          ...branchPrefix(1, 4), // Shop + Free Reroll (8)
          ...branchPrefix(3, 3), // Reinforce Scroll (6)
          ...branchPrefix(2, 3), // Resource +1 Life (6) -> Total 40 pts
        ],
      },
      {
        id: 'high_diff',
        label: '高难冲层 80点',
        ids: [
          ...branchPrefix(5, 7), // Full Luck (18)
          ...branchPrefix(1, 7), // Full Shop (18)
          ...branchPrefix(4, 7), // Full Discount (18)
          ...branchPrefix(6, 7), // Full Survival (18)
          ...branchPrefix(8, 3), // Skill 5% CDR (6)
          ...branchPrefix(7, 1), // Offense T0-T1 (2) -> EXACT 80 pts!
        ],
      },
      {
        id: 'magic80',
        label: '法核满配 80点',
        ids: [
          ...branchPrefix(8, 7), // Full Skill (20)
          ...branchPrefix(5, 7), // Full Luck (18)
          ...branchPrefix(1, 7), // Full Shop (18)
          ...branchPrefix(4, 7), // Full Discount (18)
          ...branchPrefix(6, 3), // Survival Evasion (6) -> EXACT 80 pts!
        ],
      },
      {
        id: 'clear',
        label: '清空重置',
        ids: [],
      },
    ];
  }

  function formatCogShortValue(node) {
    const cn = node.cn || '';
    const v = node.value;
    const hasPct = cn.includes('%');
    const lang = (DC.state && DC.state.lang) || 'zh';
    if (lang !== 'zh') {
      const enShortMap = {
        bonus_starting_gold: `Gold+${v}`,
        shop_reroll_cost: `Roll-${v}`,
        limited_time_offer_slot: `Deal+${v}`,
        shop_free_reroll: `Free+${v}`,
        shop_item_slot: `Slot+${v}`,
        max_health_per_level: `HP/Lv+${v}`,
        max_mana_per_level: `MP/Lv+${v}`,
        potion_effectiveness: `Pot+${v}%`,
        starting_life: `Life+${v}`,
        max_life_starting_life: `MaxL+${v}`,
        bonus_primary_stat: `Pri+${v}`,
        bonus_all_stat: `All+${v}`,
        starting_enchantment_scroll: `Scr+${v}`,
        starting_enchantment_scroll_upgrade: `Tier+${v}`,
        shop_discount_amount: `Disc+${v}%`,
        augment_cost: `Gem-${v}%`,
        life_cost: `Life-${v}%`,
        shop_discount_item: `Deal+${v}%`,
        luck_increase: `Luck+${v}`,
        legendary_augment_chance: `Leg+${v}%`,
        augment_frequency: `Drop+${v}%`,
        bonus_magic_resistance: `MR+${v}%`,
        bonus_movement_speed: `MS+${v}`,
        bonus_armor: `Arm+${v}`,
        bonus_evasion: `Eva+${v}%`,
        bonus_movement_speed_pct: `MS+${v}%`,
        bonus_attack_damage: `DMG+${v}`,
        bonus_attack_speed: `AS+${v}`,
        bonus_attack_range: `Rng+${v}`,
        bonus_attack_speed_pct: `AS+${v}%`,
        bonus_lifesteal: `LS+${v}%`,
        bonus_cast_range: `Cast+${v}`,
        bonus_spell_amp: `Amp+${v}%`,
        cooldown_reduction: `CDR+${v}%`,
        bonus_aoe: `AoE+${v}`,
        bonus_spell_lifesteal: `SLS+${v}%`,
      };
      if (enShortMap[node.blessing_type]) return enShortMap[node.blessing_type];
    }
    const shortMap = {
      bonus_starting_gold: `金币+${v}`,
      shop_reroll_cost: `刷价-${v}`,
      limited_time_offer_slot: `特惠+${v}`,
      shop_free_reroll: `免刷+${v}`,
      shop_item_slot: `槽位+${v}`,
      max_health_per_level: `血/级+${v}`,
      max_mana_per_level: `蓝/级+${v}`,
      potion_effectiveness: `药效+${v}%`,
      starting_life: `命+${v}`,
      max_life_starting_life: `上限命+${v}`,
      bonus_primary_stat: `主属+${v}`,
      bonus_all_stat: `全属+${v}`,
      starting_enchantment_scroll: `开局卷+${v}`,
      starting_enchantment_scroll_upgrade: `卷品质+${v}`,
      shop_discount_amount: `折扣+${v}%`,
      augment_cost: `石价-${v}%`,
      life_cost: `命价-${v}%`,
      shop_discount_item: `折槽+${v}%`,
      luck_increase: `幸运+${v}`,
      legendary_augment_chance: `传说+${v}%`,
      augment_frequency: `掉石+${v}%`,
      bonus_magic_resistance: `魔抗+${v}%`,
      bonus_movement_speed: `移速+${v}`,
      bonus_armor: `护甲+${v}`,
      bonus_evasion: `闪避+${v}%`,
      bonus_movement_speed_pct: `移速+${v}%`,
      bonus_attack_damage: `攻击+${v}`,
      bonus_attack_speed: `攻速+${v}`,
      bonus_attack_range: `射程+${v}`,
      bonus_attack_speed_pct: `攻速+${v}%`,
      bonus_lifesteal: `吸血+${v}%`,
      bonus_cast_range: `施法+${v}`,
      bonus_spell_amp: `技增+${v}%`,
      cooldown_reduction: `减CD+${v}%`,
      bonus_aoe: `范围+${v}`,
      bonus_spell_lifesteal: `技吸+${v}%`,
    };
    return shortMap[node.blessing_type] || `${cn.slice(0, 4)}+${v}${hasPct ? '%' : ''}`;
  }

  function aggregateCogBonuses(nodes, activeSet) {
    const totals = {};
    nodes.forEach((n) => {
      if (!activeSet.has(n.id)) return;
      const key = n.blessing_type || n.cn;
      if (!totals[key]) {
        totals[key] = {
          cn: n.cn || key,
          val: 0,
          color: n.color || '#e5c16b',
          isPct: String(n.cn || '').includes('%') || key.includes('discount') || key.includes('cost') && key !== 'shop_reroll_cost',
          isNeg: key === 'shop_reroll_cost' || key === 'augment_cost' || key === 'life_cost',
        };
      }
      totals[key].val += Number(n.value || 0);
    });
    return Object.values(totals).map((t) => {
      const sign = t.isNeg ? '-' : '+';
      const cleanLabel = t.cn.replace(/%/g, '');
      const unit = t.isPct ? '%' : '';
      return {
        text: `${cleanLabel} ${sign}${t.val}${unit}`,
        color: t.color,
      };
    });
  }

  function renderCogSvgTree(graph, activeSet) {
    const nodes = graph.nodes || [];
    const edges = graph.edges || [];
    const branches = graph.branches || [];
    const { byId } = buildCogHelpers(graph);

    // Dynamically compute exact bounding coordinates from nodes
    const xs = nodes.map((n) => Number(n.x));
    const ys = nodes.map((n) => Number(n.y));
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const padLeft = 186;
    const padRight = 92;
    const padTop = 76;
    const padBottom = 64;
    const scaleX = 11.4;
    const scaleY = 9.0;

    const svgW = Math.round(padLeft + (maxX - minX) * scaleX + padRight);
    const svgH = Math.round(padTop + (maxY - minY) * scaleY + padBottom);
    const mapX = (x) => padLeft + (Number(x) - minX) * scaleX;
    const mapY = (y) => padTop + (Number(y) - minY) * scaleY;

    const filterId = cogState.branchFilter === 'all' ? null : Number(cogState.branchFilter);

    // Precompute branch Y rows
    const branchRowY = {};
    const branchSpent = {};
    branches.forEach((b) => { branchSpent[b.id] = 0; });
    nodes.forEach((n) => {
      if (branchRowY[n.branch_id] === undefined) branchRowY[n.branch_id] = mapY(n.y);
      if (activeSet.has(n.id)) branchSpent[n.branch_id] = (branchSpent[n.branch_id] || 0) + Number(n.cost || 0);
    });

    // Unique tier columns for subtle Roman headers
    const tierXs = Array.from(new Set(xs)).sort((a, b) => a - b);
    const tierLabels = ['I', 'II', 'III', 'IV ★', 'V', 'VI', 'VII', 'VIII ★'];

    // Defs: luminous radial gradients per branch + active gold glow
    const defsHtml = `
      <defs>
        <radialGradient id="cogGradActive" cx="50%" cy="42%" r="60%">
          <stop offset="0%" stop-color="#f7dc94" stop-opacity="0.52"/>
          <stop offset="55%" stop-color="#6b4418" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="#2b1a0c" stop-opacity="0.98"/>
        </radialGradient>
        ${branches.map((b) => `
          <radialGradient id="cogGradB${b.id}" cx="50%" cy="40%" r="62%">
            <stop offset="0%" stop-color="${DC.esc(b.color)}" stop-opacity="0.46"/>
            <stop offset="65%" stop-color="#281c42" stop-opacity="0.94"/>
            <stop offset="100%" stop-color="#171026" stop-opacity="0.98"/>
          </radialGradient>
        `).join('')}
        <filter id="cogGoldGlow" x="-35%" y="-35%" width="170%" height="170%">
          <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#f7dc94" flood-opacity="0.72"/>
        </filter>
      </defs>
    `;

    // Constellation guide rails + left branch labels
    const railsHtml = branches.map((b) => {
      const y = branchRowY[b.id];
      if (y === undefined) return '';
      const dimmed = filterId !== null && filterId !== b.id;
      const spent = branchSpent[b.id] || 0;
      return `
        <g opacity="${dimmed ? '0.2' : '1'}">
          <line x1="${padLeft - 24}" y1="${y}" x2="${svgW - 46}" y2="${y}" stroke="${DC.esc(b.color)}" stroke-opacity="0.14" stroke-width="1" stroke-dasharray="4 6"/>
          <rect x="16" y="${y - 18}" width="136" height="36" rx="10" fill="rgba(20,13,34,0.9)" stroke="${DC.esc(b.color)}" stroke-opacity="0.55" stroke-width="1.2"/>
          <circle cx="32" cy="${y}" r="5.5" fill="${DC.esc(b.color)}"/>
          <text x="45" y="${y - 1}" fill="#f3edf8" font-size="13" font-weight="700" font-family="var(--font-sans)">${DC.esc(b.name)}</text>
          <text x="45" y="${y + 13}" fill="#b4a7c5" font-size="10.5" font-family="var(--font-mono)">${spent} / ${b.total_cost} 点</text>
        </g>
      `;
    }).join('');

    const headersHtml = tierXs.map((tx, idx) => {
      const x = mapX(tx);
      const isKeyCol = idx === 3 || idx === 7;
      return `<text x="${x}" y="28" text-anchor="middle" fill="${isKeyCol ? '#f7dc94' : '#8d7fa6'}" font-size="${isKeyCol ? '12.5' : '11'}" font-weight="700" font-family="var(--font-display)">${tierLabels[idx] || `T${idx + 1}`}</text>`;
    }).join('');

    // Edges
    const edgesHtml = edges.map((e) => {
      const a = byId[e.from];
      const b = byId[e.to];
      if (!a || !b) return '';
      const x1 = mapX(a.x);
      const y1 = mapY(a.y);
      const x2 = mapX(b.x);
      const y2 = mapY(b.y);
      const bothActive = activeSet.has(a.id) && activeSet.has(b.id);
      const parentActive = activeSet.has(a.id) && !activeSet.has(b.id);
      const dimmed = filterId !== null && a.branch_id !== filterId;
      const mx = (x1 + x2) / 2;
      const d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
      const stroke = bothActive ? '#f7dc94' : (parentActive ? a.color : 'rgba(180,167,197,0.28)');
      const sw = bothActive ? 3.2 : (parentActive ? 2.2 : 1.5);
      const dash = parentActive ? 'stroke-dasharray="5 4"' : '';
      return `<path class="cog-edge-line${dimmed ? ' is-dimmed' : ''}" d="${d}" fill="none" stroke="${DC.esc(stroke)}" stroke-width="${sw}" ${dash} ${bothActive ? 'filter="url(#cogGoldGlow)"' : ''}/>`;
    }).join('');

    // 64 Circular Constellation Nodes
    const nodesHtml = nodes.map((n) => {
      const cx = mapX(n.x);
      const cy = mapY(n.y);
      const isActive = activeSet.has(n.id);
      const parents = n.parent_ids || [];
      const isAvailable = !isActive && (parents.length === 0 || parents.every((p) => activeSet.has(p)));
      const dimmed = filterId !== null && n.branch_id !== filterId;
      const r = n.is_keystone ? 24 : 20;
      const icoSize = n.is_keystone ? 24 : 20;
      const fillUrl = isActive ? 'url(#cogGradActive)' : `url(#cogGradB${n.branch_id})`;
      const strokeColor = isActive ? '#f7dc94' : (isAvailable ? n.color : 'rgba(200,190,220,0.45)');
      const strokeW = isActive ? 2.8 : (n.is_keystone ? 2.4 : 1.8);
      const diamondR = r + 7;
      const shortLbl = formatCogShortValue(n);

      return `
        <g class="cog-node-group${dimmed ? ' is-dimmed' : ''}" data-cog-id="${DC.esc(n.id)}" ${DC.tipAttrs('blessing', n.id)}>
          ${n.is_keystone ? `
            <polygon points="${cx},${cy - diamondR} ${cx + diamondR},${cy} ${cx},${cy + diamondR} ${cx - diamondR},${cy}"
              fill="none" stroke="${isActive ? '#f7dc94' : DC.esc(n.color)}" stroke-opacity="${isActive ? '0.92' : '0.48'}" stroke-width="${isActive ? '2' : '1.4'}"
              ${isActive ? 'filter="url(#cogGoldGlow)"' : ''}/>
          ` : ''}
          <circle class="cog-ring-outer" cx="${cx}" cy="${cy}" r="${r}" fill="${fillUrl}" stroke="${DC.esc(strokeColor)}" stroke-width="${strokeW}" ${isActive ? 'filter="url(#cogGoldGlow)"' : ''}/>
          <image href="${DC.esc(n.icon)}" x="${cx - icoSize / 2}" y="${cy - icoSize / 2}" width="${icoSize}" height="${icoSize}"
            class="cog-node-icon" style="opacity:${isActive ? '1' : (isAvailable ? '0.95' : '0.82')}"/>
          <circle cx="${cx + r - 3}" cy="${cy + r - 4}" r="8.5" fill="${isActive ? '#f7dc94' : '#160e24'}" stroke="${isActive ? '#2b1a0c' : DC.esc(n.color)}" stroke-width="1.3"/>
          <text x="${cx + r - 3}" y="${cy + r - 0.5}" text-anchor="middle" fill="${isActive ? '#160d20' : '#f3edf8'}" font-size="9.5" font-weight="800" font-family="var(--font-mono)">${n.cost}</text>
          <text x="${cx}" y="${cy + r + 15}" text-anchor="middle" fill="${isActive ? '#f7dc94' : '#c6bad8'}" font-size="10.5" font-weight="${isActive ? '700' : '500'}" font-family="var(--font-sans)">${DC.esc(shortLbl)}</text>
        </g>
      `;
    }).join('');

    return `
      <div class="cog-svg-wrap">
        <div class="cog-svg-stage">
          <svg viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="64节点迷乱奇境齿轮星座连线树">
            ${defsHtml}
            ${headersHtml}
            ${railsHtml}
            ${edgesHtml}
            ${nodesHtml}
          </svg>
        </div>
      </div>
    `;
  }

  function renderCogListView(graph, activeSet) {
    const branches = graph.branches || [];
    const nodes = graph.nodes || [];
    const filterId = cogState.branchFilter === 'all' ? null : Number(cogState.branchFilter);

    return branches
      .filter((b) => filterId === null || b.id === filterId)
      .map((b) => {
        const bNodes = nodes.filter((n) => n.branch_id === b.id).sort((a, c) => a.tier - c.tier);
        const spent = bNodes.reduce((sum, n) => sum + (activeSet.has(n.id) ? Number(n.cost || 0) : 0), 0);
        return `
          <div class="cog-list-branch" style="border-left:3px solid ${DC.esc(b.color)}">
            <div class="flex-between">
              <div class="flex-row" style="gap:8px">
                <span class="cog-branch-dot" style="background:${DC.esc(b.color)}"></span>
                <strong style="font-size:15px;color:var(--text)">${DC.esc(b.name)}分支</strong>
                <span class="tag-pill">${spent} / ${b.total_cost} 点</span>
              </div>
              <button type="button" class="btn-ghost btn-xs" data-cog-branch-fill="${b.id}">一键点满该分支</button>
            </div>
            <div class="cog-list-nodes">
              ${bNodes.map((n) => {
                const isActive = activeSet.has(n.id);
                return `
                  <button type="button" class="cog-list-btn${isActive ? ' is-active' : ''}" data-cog-id="${DC.esc(n.id)}" ${DC.tipAttrs('blessing', n.id)}>
                    <div class="cog-list-ico" style="background:radial-gradient(circle, ${DC.esc(b.color)}66, #181028);border-color:${isActive ? 'var(--gold-bright)' : DC.esc(b.color)}">
                      <img src="${DC.esc(n.icon)}" alt="" loading="lazy">
                    </div>
                    <div style="min-width:0;flex:1">
                      <div style="font-size:12.5px;font-weight:700;color:${isActive ? 'var(--gold-bright)' : 'var(--text)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                        ${n.is_keystone ? '★ ' : ''}${DC.esc(n.title || n.cn)}
                      </div>
                      <div style="font-size:11px;color:var(--text-muted);margin-top:2px">第 ${n.tier + 1} 阶 · 消耗 ${n.cost} 点</div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('');
  }

  function encodeCogBuild(nodes, activeSet) {
    let hi = 0;
    let lo = 0;
    nodes.slice(0, 64).forEach((n, idx) => {
      if (!activeSet.has(n.id)) return;
      if (idx < 32) lo |= (1 << idx);
      else hi |= (1 << (idx - 32));
    });
    return ((hi >>> 0).toString(16).padStart(8, '0') + (lo >>> 0).toString(16).padStart(8, '0'));
  }

  function decodeCogBuild(nodes, hex) {
    const clean = String(hex || '').replace(/[^0-9a-f]/gi, '');
    if (clean.length !== 16) return null;
    const hi = parseInt(clean.slice(0, 8), 16) >>> 0;
    const lo = parseInt(clean.slice(8, 16), 16) >>> 0;
    const out = [];
    nodes.slice(0, 64).forEach((n, idx) => {
      const bit = idx < 32 ? ((lo >>> idx) & 1) : ((hi >>> (idx - 32)) & 1);
      if (bit) out.push(n.id);
    });
    return out;
  }

  function renderUpgradesView(container, params) {
    const graph = DC.data && DC.data.blessings_graph;
    if (!graph || !Array.isArray(graph.nodes)) {
      container.innerHTML = '<div class="empty-state">齿轮树数据未就绪</div>';
      return;
    }

    if (params && params.b && !cogState._loadedShareCode) {
      const decoded = decodeCogBuild(graph.nodes, params.b);
      if (decoded && decoded.length) {
        cogState._loadedShareCode = params.b;
        DC.state.cogNodes = decoded;
        DC.saveState();
      }
    }

    if (!cogState.userToggledMode && typeof window !== 'undefined') {
      cogState.viewMode = window.innerWidth < 640 ? 'list' : 'svg';
    }

    const nodes = graph.nodes;
    const branches = graph.branches || [];
    const validIds = new Set(nodes.map((n) => n.id));
    const activeIds = (Array.isArray(DC.state.cogNodes) ? DC.state.cogNodes : []).filter((id) => validIds.has(id));
    const activeSet = new Set(activeIds);

    const pointsSpent = nodes.reduce((sum, n) => sum + (activeSet.has(n.id) ? Number(n.cost || 0) : 0), 0);
    const totalPoints = Number(graph.total_cost || 146);
    const estCogs = calcTotalCogCost(pointsSpent);
    const presets = getCogPresets(graph);
    const bonuses = aggregateCogBonuses(nodes, activeSet);

    container.innerHTML = `
      <div class="we-head-bar">
        <div>
          <div class="section-kicker">PERMANENT CONSTELLATION COG TREE</div>
          <h1 class="section-title">永久齿轮星座树（64 节点 · 8 大分支）</h1>
          <p class="section-sub">点击任意节点自动补全前置并同步保存至「构筑台」；再次点击自动取消其后续子节点。</p>
        </div>
        <div class="flex-wrap" style="gap:8px">
          <button type="button" class="btn-gold btn-sm" id="cog-export-card-btn">📸 导出 80 点海报</button>
          <button type="button" class="btn-ghost btn-sm" id="cog-copy-link-btn">🔗 复制加点链接</button>
          <a href="#/builder" class="btn-ghost btn-sm">进构筑台 →</a>
        </div>
      </div>

      <div class="theater-frame cog-telemetry">
        <div class="cog-metrics">
          <div class="cog-metric-box">
            <img src="art/ui/cogs.png" alt="齿轮">
            <div>
              <div class="cog-metric-val">${activeSet.size} <span style="font-size:13px;color:var(--text-muted)">/ ${nodes.length}</span></div>
              <div class="cog-metric-lbl">已激活节点</div>
            </div>
          </div>
          <div class="cog-metric-box">
            <div>
              <div class="cog-metric-val" style="color:${pointsSpent > 80 ? 'var(--crimson-bright)' : 'var(--gold-bright)'}">${pointsSpent} <span style="font-size:13px;color:var(--text-muted)">/ 80 上限</span></div>
              <div class="cog-metric-lbl">${pointsSpent > 80 ? '⚠️ 超出游戏内 80 点上限！' : `已投入点数（全树共 ${totalPoints} 点）`}</div>
            </div>
          </div>
          <div class="cog-metric-box">
            <div>
              <div class="cog-metric-val" style="color:var(--cyan)">⚙ ${DC.fmtNum(estCogs)}</div>
              <div class="cog-metric-lbl">预估齿轮总耗（20 + 2n 公式）</div>
            </div>
          </div>
        </div>

        <div class="pill-tabs">
          <button type="button" class="pill-tab${cogState.viewMode === 'svg' ? ' is-active' : ''}" data-cog-mode="svg">✨ 星座连线树 (SVG)</button>
          <button type="button" class="pill-tab${cogState.viewMode === 'list' ? ' is-active' : ''}" data-cog-mode="list">📋 8分支清单视图</button>
        </div>
      </div>

      <div class="cog-toolbar">
        <div class="pill-tabs" aria-label="预设方案">
          <span class="text-muted" style="font-size:12px;margin-right:4px">快捷方案：</span>
          ${presets.map((p) => `
            <button type="button" class="btn-ghost btn-xs" data-cog-preset="${p.id}">${p.label}</button>
          `).join('')}
        </div>
      </div>

      <div class="filter-bar" style="padding:10px 12px">
        <div class="pill-tabs" aria-label="分支筛选">
          <button type="button" class="pill-tab${cogState.branchFilter === 'all' ? ' is-active' : ''}" data-cog-branch="all">全部分支 (8)</button>
          ${branches.map((b) => `
            <button type="button" class="pill-tab${String(cogState.branchFilter) === String(b.id) ? ' is-active' : ''}" data-cog-branch="${b.id}">
              <span class="cog-branch-dot" style="background:${DC.esc(b.color)}"></span>
              <span>${DC.esc(b.name)}</span>
            </button>
          `).join('')}
        </div>
      </div>

      ${cogState.viewMode === 'svg' ? renderCogSvgTree(graph, activeSet) : renderCogListView(graph, activeSet)}

      <div class="velvet-card cog-bonus-strip">
        <div class="flex-between" style="flex-wrap:wrap;gap:10px;margin-bottom:10px">
          <div>
            <div class="section-kicker">LIVE AGGREGATED BLESSING STATS</div>
            <h3 class="display-title" style="font-size:17px;color:var(--gold-bright)">当前已生效永久属性汇总（${bonuses.length} 项加成）</h3>
          </div>
          <a href="#/builder" class="btn-gold btn-sm">带着这套齿轮树进构筑台 →</a>
        </div>
        ${bonuses.length ? `
          <div class="flex-wrap" style="gap:7px">
            ${bonuses.map((b) => `
              <span class="stat-chip" style="border-color:${DC.esc(b.color)}88;background:${DC.esc(b.color)}18">
                <span class="cog-branch-dot" style="background:${DC.esc(b.color)}"></span>
                <span>${DC.esc(b.text)}</span>
              </span>
            `).join('')}
          </div>
        ` : '<div class="text-muted" style="font-size:13px">尚未点亮任何齿轮节点——点击上方星座节点或选择一个快捷方案开始规划！</div>'}
      </div>
    `;

    if (!container.dataset.weBound) {
      container.dataset.weBound = '1';
      container.addEventListener('click', (e) => {
        const g = DC.data && DC.data.blessings_graph;
        if (!g) return;

        const modeBtn = e.target.closest('[data-cog-mode]');
        if (modeBtn) {
          cogState.viewMode = modeBtn.getAttribute('data-cog-mode');
          cogState.userToggledMode = true;
          renderUpgradesView(container);
          return;
        }

        if (e.target.closest('#cog-copy-link-btn')) {
          const valid = new Set(g.nodes.map((n) => n.id));
          const act = new Set((DC.state.cogNodes || []).filter((id) => valid.has(id)));
          const code = encodeCogBuild(g.nodes, act);
          if (typeof DC.copyCleanShareUrl === 'function') {
            DC.copyCleanShareUrl('/upgrades/', { b: code });
          }
          return;
        }

        if (e.target.closest('#cog-export-card-btn')) {
          const valid = new Set(g.nodes.map((n) => n.id));
          const act = new Set((DC.state.cogNodes || []).filter((id) => valid.has(id)));
          const spent = g.nodes.reduce((sum, n) => sum + (act.has(n.id) ? Number(n.cost || 0) : 0), 0);
          const bns = aggregateCogBonuses(g.nodes, act);
          const code = encodeCogBuild(g.nodes, act);
          const url = typeof DC.buildCleanShareUrl === 'function' ? DC.buildCleanShareUrl('/upgrades/', { b: code }) : '';
          if (window.MidwayShareCards && typeof window.MidwayShareCards.openCogwheelFlexCard === 'function') {
            window.MidwayShareCards.openCogwheelFlexCard({ graph: g, activeSet: act, pointsSpent: spent, bonuses: bns, shareUrl: url });
          }
          return;
        }

        const brBtn = e.target.closest('[data-cog-branch]');
        if (brBtn) {
          cogState.branchFilter = brBtn.getAttribute('data-cog-branch');
          renderUpgradesView(container);
          return;
        }

        const presetBtn = e.target.closest('[data-cog-preset]');
        if (presetBtn) {
          const pid = presetBtn.getAttribute('data-cog-preset');
          const pick = getCogPresets(g).find((p) => p.id === pid);
          if (pick) {
            DC.state.cogNodes = Array.from(new Set(pick.ids));
            DC.saveState();
            DC.toast(`已应用齿轮方案：${pick.label}`, 'success');
            renderUpgradesView(container);
          }
          return;
        }

        const fillBtn = e.target.closest('[data-cog-branch-fill]');
        if (fillBtn) {
          const bid = Number(fillBtn.getAttribute('data-cog-branch-fill'));
          const cur = new Set(DC.state.cogNodes || []);
          g.nodes.filter((n) => n.branch_id === bid).forEach((n) => cur.add(n.id));
          DC.state.cogNodes = Array.from(cur);
          DC.saveState();
          renderUpgradesView(container);
          return;
        }

        const nodeEl = e.target.closest('[data-cog-id]');
        if (nodeEl) {
          const id = nodeEl.getAttribute('data-cog-id');
          const { getAncestors, getDescendants } = buildCogHelpers(g);
          const cur = new Set(DC.state.cogNodes || []);
          if (cur.has(id)) {
            cur.delete(id);
            getDescendants(id).forEach((d) => cur.delete(d));
          } else {
            cur.add(id);
            getAncestors(id).forEach((a) => cur.add(a));
          }
          DC.state.cogNodes = Array.from(cur);
          DC.saveState();
          renderUpgradesView(container);
        }
      });
    }
  }

  // ==========================================================================
  // 4. VIEW 3: #/catalog (and aliases #/shop, #/patch) — 6-Tab Encyclopedia Hub
  // ==========================================================================
  const catState = {
    subtab: 'shop',
    // Shop matrix filters
    shopFilter: 'all', // 'all' | 'antique' | 'stat' | 'active' | 'override'
    shopHero: 'all',
    shopSort: 'cost_desc',
    shopQuery: '',
    shopPage: 1,
    // Tarot state
    tarotFilter: 'all', // 'all' | 'perm' | 'next'
    tarotFlipAll: false,
    tarotFlipped: new Set(),
    // Relics & Antiques state
    relicFilter: 'antique', // 'antique' | 'excl' | 'gen' | 'souvenir'
    relicHero: 'all',
    relicQuery: '',
    relicPage: 1,
    // Expanded hero-pool drawers (by key: e.g. 'relic:<id>' or 'shop:<id>')
    expandedHeroes: new Set(),
    // Hazards state
    eliteFilter: 'all', // 'all' | 'common' | 'high' | 'boss_pool'
    // Accolades state
    achGroup: 'all',
    // Patch refresh state
    patchLoading: false,
  };

  function normalizeCatalogSubtab(raw) {
    const s = String(raw || '').toLowerCase();
    if (s === 'shop') return 'shop';
    if (s === 'tarot' || s === 'tarots') return 'shop';
    if (s === 'relic' || s === 'relics' || s === 'antique' || s === 'souvenir') return 'relics';
    if (s === 'hazard' || s === 'hazards' || s === 'elite' || s === 'eldritch') return 'hazards';
    if (s === 'accolade' || s === 'accolades' || s === 'achievements') return 'accolades';
    if (s === 'patch' || s === 'updates') return 'patch';
    return null;
  }

  function getShopCatalogItems() {
    const shopItems = ((DC.data && DC.data.shop_matrix && DC.data.shop_matrix.items) || []);
    const antiques = (DC.entriesByCategory && DC.entriesByCategory.antique) || [];
    const seen = new Set();
    const out = [];
    shopItems.forEach((it) => {
      if (!it || !it.id || seen.has(it.id)) return;
      seen.add(it.id);
      out.push(DC.itemById[it.id] || it);
    });
    antiques.forEach((ant) => {
      if (!ant || !ant.id || seen.has(ant.id)) return;
      seen.add(ant.id);
      out.push(DC.itemById[ant.id] || ant);
    });
    return out;
  }

  function renderPagination(page, totalPages, totalCount, pageSize, attrName) {
    if (totalPages <= 1) return '';
    const start = (page - 1) * pageSize + 1;
    const end = Math.min(totalCount, page * pageSize);
    return `
      <div class="we-pagination">
        <div class="we-page-info">第 <strong>${page}</strong> / ${totalPages} 页 · 显示 ${start}–${end} / 共 ${totalCount} 条</div>
        <div class="we-page-btns">
          <button type="button" class="btn-ghost btn-xs" ${page <= 1 ? 'disabled style="opacity:0.4;pointer-events:none"' : ''} ${attrName}="${page - 1}">← 上一页</button>
          <button type="button" class="btn-ghost btn-xs" ${page >= totalPages ? 'disabled style="opacity:0.4;pointer-events:none"' : ''} ${attrName}="${page + 1}">下一页 →</button>
        </div>
      </div>
    `;
  }

  function renderHeroSelectOptions(selectedSlug) {
    const heroes = Object.values(DC.heroBySlug || {}).sort((a, b) => a.cn.localeCompare(b.cn, 'zh-CN'));
    return `<option value="all"${selectedSlug === 'all' ? ' selected' : ''}>全部 31 英雄池</option>` +
      heroes.map((h) => `<option value="${DC.esc(h.slug)}"${selectedSlug === h.slug ? ' selected' : ''}>${DC.esc(h.cn)}${DC.state.showEN ? ` (${DC.esc(h.en)})` : ''}</option>`).join('');
  }

  function renderCatalogShopTab() {
    const allItems = getShopCatalogItems();
    const q = catState.shopQuery.trim().toLowerCase();

    const filtered = allItems.filter((it) => {
      const gr = it.gem_rules || {};
      const hasOv = Array.isArray(it.midway_override) && it.midway_override.length > 0;
      if (catState.shopFilter === 'antique' && it.kind !== 'antique') return false;
      if (catState.shopFilter === 'stat' && !gr.scales_stat) return false;
      if (catState.shopFilter === 'active' && !gr.scales_active) return false;
      if (catState.shopFilter === 'override' && !hasOv) return false;

      if (catState.shopHero !== 'all') {
        const direct = Array.isArray(it.direct_heroes) ? it.direct_heroes : [];
        const via = it.via_heroes && typeof it.via_heroes === 'object' ? Object.keys(it.via_heroes) : [];
        if (!direct.includes(catState.shopHero) && !via.includes(catState.shopHero) && !it.lto_global) return false;
      }

      if (q) {
        const statText = [...(gr.stat_bonus || []), ...(gr.active_bonus || [])]
          .map((k) => `${k} ${DC.localizeStatKey(k)}`)
          .join(' ');
        const hay = `${it.cn || ''} ${it.en || ''} ${it.id || ''} ${it.desc || ''} ${statText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (catState.shopSort === 'cost_asc') return Number(a.cost || 0) - Number(b.cost || 0);
      if (catState.shopSort === 'sockets_desc') return DC.recursiveSockets(b.id) - DC.recursiveSockets(a.id) || Number(b.cost || 0) - Number(a.cost || 0);
      if (catState.shopSort === 'name') return String(a.cn || '').localeCompare(String(b.cn || ''), 'zh-CN');
      return Number(b.cost || 0) - Number(a.cost || 0);
    });

    const pageSize = 24;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (catState.shopPage > totalPages) catState.shopPage = 1;
    const slice = filtered.slice((catState.shopPage - 1) * pageSize, catState.shopPage * pageSize);

    const antCount = allItems.filter((i) => i.kind === 'antique').length;
    const statCount = allItems.filter((i) => i.gem_rules && i.gem_rules.scales_stat).length;
    const activeCount = allItems.filter((i) => i.gem_rules && i.gem_rules.scales_active).length;
    const ovCount = allItems.filter((i) => Array.isArray(i.midway_override) && i.midway_override.length > 0).length;

    return `
      <div class="filter-bar">
        <div class="pill-tabs">
          <button type="button" class="pill-tab${catState.shopFilter === 'all' ? ' is-active' : ''}" data-shop-filter="all">全部装备 (${allItems.length})</button>
          <button type="button" class="pill-tab${catState.shopFilter === 'antique' ? ' is-active' : ''}" data-shop-filter="antique">古董 (${antCount})</button>
          <button type="button" class="pill-tab${catState.shopFilter === 'stat' ? ' is-active' : ''}" data-shop-filter="stat">吃基础属性宝石 ✅ (${statCount})</button>
          <button type="button" class="pill-tab${catState.shopFilter === 'active' ? ' is-active' : ''}" data-shop-filter="active">吃主动强化宝石 ✅ (${activeCount})</button>
          <button type="button" class="pill-tab${catState.shopFilter === 'override' ? ' is-active' : ''}" data-shop-filter="override">迷乱魔改 (${ovCount})</button>
        </div>
        <div class="flex-wrap" style="margin-left:auto">
          <select class="dc-select" data-shop-ctrl="shopHero" aria-label="英雄池筛选">${renderHeroSelectOptions(catState.shopHero)}</select>
          <select class="dc-select" data-shop-ctrl="shopSort" aria-label="排序方式">
            <option value="cost_desc"${catState.shopSort === 'cost_desc' ? ' selected' : ''}>金币：高 → 低</option>
            <option value="cost_asc"${catState.shopSort === 'cost_asc' ? ' selected' : ''}>金币：低 → 高</option>
            <option value="sockets_desc"${catState.shopSort === 'sockets_desc' ? ' selected' : ''}>宝石孔数：多 → 少</option>
            <option value="name"${catState.shopSort === 'name' ? ' selected' : ''}>名称排序</option>
          </select>
          <input type="search" class="dc-input" id="shop-search-input" value="${DC.esc(catState.shopQuery)}" placeholder="搜装备 / 古董 / 宝石属性…" style="min-width:170px">
        </div>
      </div>

      ${slice.length ? `
        <div class="card-grid-3">
          ${slice.map((it) => {
            const sockets = DC.recursiveSockets(it.id);
            const gr = it.gem_rules || {};
            const ov = Array.isArray(it.midway_override) ? it.midway_override : [];
            const heroCount = Array.isArray(it.direct_heroes) ? it.direct_heroes.length : 0;
            const affected = [
              ...(gr.stat_bonus || []).slice(0, 3),
              ...(gr.active_bonus || []).slice(0, 2),
            ];
            return `
              <div class="cat-item-card${ov.length ? ' has-override' : ''}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', it.id)}>
                <div class="cat-item-head">
                  ${it.icon ? `<img class="cat-item-ico" src="${DC.esc(it.icon)}" alt="${DC.esc(it.cn)}" loading="lazy">` : ''}
                  <div style="min-width:0;flex:1">
                    <div style="font-weight:700;font-size:14.5px;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.nameHtml(it)}</div>
                    <div class="flex-wrap" style="gap:5px;margin-top:4px">
                      ${it.cost ? `<span class="stat-chip text-gold">🪙 ${DC.fmtNum(it.cost)}g</span>` : ''}
                      <span class="socket-chip">🔩 ${sockets}孔</span>
                      ${it.kind === 'antique' ? '<span class="tag-pill text-amber">古董</span>' : ''}
                    </div>
                  </div>
                </div>

                <div class="flex-wrap" style="gap:5px">
                  ${gr.scales_stat ? '<span class="gem-badge-stat">基础宝石 ✅</span>' : ''}
                  ${gr.scales_active ? '<span class="gem-badge-active">主动宝石 ✅</span>' : ''}
                  ${!gr.scales_stat && !gr.scales_active ? '<span class="gem-badge-none">不吃强化宝石</span>' : ''}
                  ${ov.length ? '<span class="tag-pill text-cyan" style="border-color:rgba(56,217,245,0.45)">⚡ 迷乱魔改</span>' : ''}
                </div>

                ${affected.length ? `
                  <div class="flex-wrap" style="gap:4px">
                    ${affected.map((s) => `<span class="cat-stat-mini">${DC.esc(DC.localizeStatKey(s))}</span>`).join('')}
                  </div>
                ` : ''}

                ${ov.length ? `<div class="override-cyan" style="padding:6px 9px;font-size:11.5px">${DC.esc(DC.fmtCleanVal(ov[0]))}</div>` : ''}

                <div class="flex-between" style="margin-top:auto;padding-top:6px;border-top:1px solid rgba(255,255,255,0.06)">
                  ${heroCount > 0 ? (() => {
                    const sKey = `shop:${it.id}`;
                    const sOpen = catState.expandedHeroes.has(sKey);
                    return `<button type="button" class="hero-pool-toggle${sOpen ? ' is-open' : ''}" data-toggle-heroes="${DC.esc(sKey)}" aria-expanded="${sOpen ? 'true' : 'false'}">🛡️ ${heroCount >= 31 ? '全 31 英雄池' : `${heroCount} 位英雄商店池`} <span class="hpt-caret">▾</span></button>`;
                  })() : `<span class="text-muted" style="font-size:11.5px">${it.lto_global ? '限时特惠全局池' : '合成专属'}</span>`}
                  <button type="button" class="btn-ghost btn-xs" data-open-recipe="${DC.esc(it.id)}">🌳 合成树</button>
                </div>
                ${heroCount > 0 ? renderHeroPoolDrawer(`shop:${it.id}`, it.direct_heroes) : ''}
              </div>
            `;
          }).join('')}
        </div>
        ${renderPagination(catState.shopPage, totalPages, filtered.length, pageSize, 'data-shop-page')}
      ` : '<div class="empty-state">未找到符合条件的装备或古董，请放宽筛选条件。</div>'}
    `;
  }

  function renderHeroPoolDrawer(poolKey, heroSlugs) {
    if (!Array.isArray(heroSlugs) || !heroSlugs.length) return '';
    const isOpen = catState.expandedHeroes.has(poolKey);
    const chips = heroSlugs
      .map((slug) => DC.heroBySlug[slug])
      .filter(Boolean)
      .map((h) => {
        const ico = String(h.icon || '').trim();
        return `<a href="#/hero/${DC.esc(h.slug)}" class="hero-pool-chip" ${DC.tipAttrs('hero', h.slug)}>${ico ? `<img src="${DC.esc(ico)}" alt="" loading="lazy">` : ''}<span>${DC.esc(h.cn)}</span></a>`;
      })
      .join('');
    if (!chips) return '';
    return `
      <div class="hero-pool-drawer${isOpen ? ' is-open' : ''}" data-hero-drawer="${DC.esc(poolKey)}">
        <div class="hero-pool-drawer-head">
          <span>可用英雄（点击直达攻略）</span>
          <span class="text-gold">${heroSlugs.length} / 31</span>
        </div>
        <div class="hero-pool-grid">${chips}</div>
      </div>
    `;
  }

  function renderCatalogTarotsTab() {
    return '<div class="empty-state">提示：迷乱奇境正式客户端未实装独立消耗品塔罗牌（仅神谕者先天技能「占卜师牌组」自带塔罗增益，可在英雄图鉴查看）。</div>';
  }

  function renderCatalogRelicsTab() {
    const antiques = (DC.entriesByCategory && DC.entriesByCategory.antique) || [];
    const relics = (DC.entriesByCategory && DC.entriesByCategory.relic) || [];
    const souvenirs = (DC.entriesByCategory && DC.entriesByCategory.souvenir) || [];
    const exclRelics = relics.filter((r) => r.exclusive);
    const genRelics = relics.filter((r) => !r.exclusive);

    let pool = antiques;
    if (catState.relicFilter === 'excl') pool = exclRelics;
    else if (catState.relicFilter === 'gen') pool = genRelics;
    else if (catState.relicFilter === 'souvenir') pool = souvenirs;

    const q = catState.relicQuery.trim().toLowerCase();
    const filtered = pool.filter((e) => {
      if (catState.relicHero !== 'all') {
        const hs = Array.isArray(e.heroes) ? e.heroes : [];
        if (e.hero !== catState.relicHero && !hs.includes(catState.relicHero)) return false;
      }
      if (q) {
        const hay = `${e.title || ''} ${e.en || ''} ${e.desc || ''} ${e.id || ''} ${(e.rows || []).map((r) => r.label).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const pageSize = 24;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (catState.relicPage > totalPages) catState.relicPage = 1;
    const slice = filtered.slice((catState.relicPage - 1) * pageSize, catState.relicPage * pageSize);

    return `
      <div class="filter-bar">
        <div class="pill-tabs">
          <button type="button" class="pill-tab${catState.relicFilter === 'antique' ? ' is-active' : ''}" data-relic-filter="antique">古董 (${antiques.length})</button>
          <button type="button" class="pill-tab${catState.relicFilter === 'excl' ? ' is-active' : ''}" data-relic-filter="excl">英雄专属纪念品 (${exclRelics.length})</button>
          <button type="button" class="pill-tab${catState.relicFilter === 'gen' ? ' is-active' : ''}" data-relic-filter="gen">通用纪念品 (${genRelics.length})</button>
          <button type="button" class="pill-tab${catState.relicFilter === 'souvenir' ? ' is-active' : ''}" data-relic-filter="souvenir">纪念品词缀 (${souvenirs.length})</button>
        </div>
        <div class="flex-wrap" style="margin-left:auto">
          <select class="dc-select" data-relic-hero aria-label="按英雄筛选">${renderHeroSelectOptions(catState.relicHero)}</select>
          <input type="search" class="dc-input" id="relic-search-input" value="${DC.esc(catState.relicQuery)}" placeholder="搜古董 / 纪念品 / 词缀…" style="min-width:170px">
        </div>
      </div>

      ${slice.length ? `
        <div class="card-grid-3">
          ${slice.map((e) => {
            const isAntique = e.category === 'antique';
            const rows = Array.isArray(e.rows) ? e.rows : [];
            const stats = (Array.isArray(e.stats) ? e.stats : []).filter((s) => !INTERNAL_STAT_SKIP.has(s.key)).slice(0, 4);
            const hObj = e.hero ? DC.heroBySlug[e.hero] : null;
            const availHeroes = !hObj && Array.isArray(e.heroes) ? e.heroes.filter((slug) => DC.heroBySlug[slug]) : [];
            const rPoolKey = `relic:${e.id}`;
            const rPoolOpen = catState.expandedHeroes.has(rPoolKey);
            return `
              <div class="cat-item-card" ${DC.tipAttrs(isAntique ? 'antique' : e.category, e.id)}>
                <div class="cat-item-head">
                  ${e.icon ? `<img class="cat-item-ico${isAntique ? '' : ' is-sq'}" src="${DC.esc(e.icon)}" alt="${DC.esc(e.title)}" loading="lazy">` : ''}
                  <div style="min-width:0;flex:1">
                    <div style="font-weight:700;font-size:14px;color:var(--text)">${DC.nameHtml(e)}</div>
                    <div class="flex-wrap" style="gap:4px;margin-top:4px">
                      ${isAntique && e.cost ? `<span class="stat-chip text-gold">🪙 ${DC.fmtNum(e.cost)}g</span>` : ''}
                      ${isAntique ? `<span class="socket-chip">🔩 ${DC.recursiveSockets(e.id)}孔</span>` : ''}
                      ${hObj ? `<a href="#/hero/${DC.esc(hObj.slug)}" class="tag-pill text-gold">${DC.esc(hObj.cn)}专属</a>` : ''}
                      ${availHeroes.length ? `<button type="button" class="hero-pool-toggle${rPoolOpen ? ' is-open' : ''}" data-toggle-heroes="${DC.esc(rPoolKey)}" aria-expanded="${rPoolOpen ? 'true' : 'false'}">🛡️ ${availHeroes.length >= 31 ? '全 31 英雄可用' : `${availHeroes.length} 英雄可用`} <span class="hpt-caret">▾</span></button>` : ''}
                      ${e.patch === 'NEW' ? '<span class="patch-badge-new">NEW</span>' : ''}
                      ${e.patch === 'CHANGED' ? '<span class="patch-badge-changed">改动</span>' : ''}
                    </div>
                  </div>
                </div>

                ${availHeroes.length ? renderHeroPoolDrawer(rPoolKey, availHeroes) : ''}

                ${e.desc ? `<div style="font-size:12.5px;color:var(--text-dim);line-height:1.55;white-space:pre-line">${DC.esc(e.desc.length > 180 ? e.desc.slice(0, 180) + '…' : e.desc)}</div>` : ''}

                ${rows.length ? `
                  <div class="hazard-rows">
                    ${rows.slice(0, 3).map((r) => `
                      <div class="hazard-row is-elite">
                        <span class="hk">${DC.esc(DC.localizeStatKey(r.label || r.key))}</span>
                        <span class="hv">${DC.esc(Array.isArray(r.tiers) ? r.tiers.map((t) => DC.fmtCleanVal(t)).join(' / ') : DC.fmtCleanVal(r.raw || ''))}</span>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}

                ${!rows.length && stats.length ? `
                  <div class="flex-wrap" style="gap:4px">
                    ${stats.map((s) => `<span class="cat-stat-mini">${DC.esc(DC.localizeStatKey(s.label || s.key))}: <strong class="text-gold">${DC.esc(DC.fmtCleanVal(s.val))}</strong></span>`).join('')}
                  </div>
                ` : ''}

                ${isAntique ? `
                  <div class="flex-between" style="margin-top:auto;padding-top:6px;border-top:1px solid rgba(255,255,255,0.06)">
                    <span class="text-muted" style="font-size:11.5px">点击查看古董合成路线与宝石缩放</span>
                    <button type="button" class="btn-ghost btn-xs" data-open-recipe="${DC.esc(e.id)}">🌳 合成树</button>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
        ${renderPagination(catState.relicPage, totalPages, filtered.length, pageSize, 'data-relic-page')}
      ` : '<div class="empty-state">没有匹配的古董或纪念品，请修改筛选条件。</div>'}
    `;
  }

  function renderCatalogHazardsTab() {
    const eldritches = (DC.entriesByCategory && DC.entriesByCategory.eldritch) || [];
    const elites = (DC.entriesByCategory && DC.entriesByCategory.elite) || [];
    const bossEliteIds = new Set(BOSS_POOL_ELITE_IDS);
    const rawPools = (DC.data && DC.data.economy_rules && DC.data.economy_rules.boss_elite_pools) || {};
    Object.values(rawPools).forEach((arr) => {
      if (!Array.isArray(arr)) return;
      arr.forEach((cn) => {
        const mapped = ELITE_CN_TO_ID[String(cn || '').trim()];
        if (mapped) bossEliteIds.add(mapped);
      });
    });

    const filteredElites = elites.filter((el) => {
      if (catState.eliteFilter === 'common') return COMMON_ELITE_IDS.has(el.id);
      if (catState.eliteFilter === 'high') return !COMMON_ELITE_IDS.has(el.id);
      if (catState.eliteFilter === 'boss_pool') return bossEliteIds.has(el.id);
      return true;
    });

    return `
      <div class="theater-frame theater-frame-crimson card-pad" style="margin-bottom:24px">
        <div class="section-head" style="margin-bottom:14px">
          <div>
            <div class="section-kicker" style="color:var(--crimson-bright)">11 ELDRITCH CURSES (ASCENSION 2+)</div>
            <h3 class="section-title">邪异诅咒惩罚体系（${eldritches.length} 种）</h3>
            <p class="section-sub">自 难 3（升格 2）起，强力宝石与纪念品可能伴生邪异负面代价；可在商店购买 <strong>1,000g「邪异净化工具」</strong>定向洗除副作用。</p>
          </div>
          <span class="tag-pill text-crimson">宝石伴生 vs 纪念品伴生双轨数值</span>
        </div>

        <div class="card-grid-3">
          ${eldritches.map((e) => {
            const title = cleanText(e.title || '');
            const rows = Array.isArray(e.rows) ? e.rows : [];
            return `
              <div class="eldritch-card" ${DC.tipAttrs('eldritch', e.id)}>
                <div class="flex-row" style="gap:11px">
                  <div class="eldritch-orb">
                    <img src="${DC.esc(e.icon)}" alt="${DC.esc(title)}" loading="lazy">
                  </div>
                  <div style="min-width:0">
                    <div style="font-weight:700;font-size:14px;color:#ffe4e8">${DC.esc(title)}</div>
                    ${e.en ? `<div class="en-sub" style="margin-left:0">${DC.esc(e.en)}</div>` : ''}
                  </div>
                </div>
                <div class="hazard-rows">
                  ${rows.map((r) => `
                    <div class="hazard-row">
                      <span class="hk">${DC.esc(DC.localizeStatKey(r.label || r.key))}</span>
                      <span class="hv">${DC.esc((r.tiers || []).map((v) => DC.fmtCleanVal(v)).join(' / ') || DC.fmtCleanVal(r.raw || '') || '—')}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="section-head">
        <div>
          <div class="section-kicker">20 ELITE MODIFIERS · 官方汉化名</div>
          <h3 class="section-title">全 20 种邪异敌人词缀图鉴（原精英词缀）</h3>
        </div>
        <div class="pill-tabs">
          <button type="button" class="pill-tab${catState.eliteFilter === 'all' ? ' is-active' : ''}" data-elite-filter="all">全部 (${elites.length})</button>
          <button type="button" class="pill-tab${catState.eliteFilter === 'common' ? ' is-active' : ''}" data-elite-filter="common">通用词缀</button>
          <button type="button" class="pill-tab${catState.eliteFilter === 'high' ? ' is-active' : ''}" data-elite-filter="high">高难解锁</button>
          <button type="button" class="pill-tab${catState.eliteFilter === 'boss_pool' ? ' is-active' : ''}" data-elite-filter="boss_pool">中Boss 50%池</button>
        </div>
      </div>

      <div class="card-grid-3">
        ${filteredElites.map((el) => {
          const rows = Array.isArray(el.rows) ? el.rows : [];
          const cn = String(el.title || '').split(' · ')[0];
          const inBossPool = bossEliteIds.has(el.id);
          return `
            <div class="cat-item-card" ${DC.tipAttrs('elite', el.id)}>
              <div class="cat-item-head">
                <img class="cat-item-ico is-sq" src="${DC.esc(el.icon)}" alt="${DC.esc(el.title)}" loading="lazy" style="border-radius:10px;padding:0;object-fit:cover">
                <div style="min-width:0;flex:1">
                  <div style="font-weight:700;font-size:14.5px;color:var(--text)">${DC.esc(cn)}${el.en ? `<span class="en-sub">${DC.esc(el.en)}</span>` : ''}</div>
                  <div class="flex-wrap" style="gap:4px;margin-top:4px">
                    <span class="tag-pill text-gold">${DC.esc(el.subtag || '精英词缀')}</span>
                    ${inBossPool ? '<span class="tag-pill text-crimson">中Boss 50%池</span>' : ''}
                  </div>
                </div>
              </div>
              <p class="text-dim" style="margin:0;font-size:12.5px;line-height:1.55">${DC.esc(el.desc || '')}</p>
              ${rows.length ? `
                <div class="hazard-rows">
                  ${rows.slice(0, 5).map((r) => `
                    <div class="hazard-row is-elite">
                      <span class="hk">${DC.esc(DC.localizeStatKey(r.label || r.key))}</span>
                      <span class="hv">${DC.esc((r.tiers || []).map((v) => DC.fmtCleanVal(v)).join(' / ') || DC.fmtCleanVal(r.raw || '') || '—')}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderCatalogAccoladesTab() {
    const acc = (DC.data && DC.data.accolades) || {};
    const postgame = acc.postgame || [];
    const achievements = acc.achievements || [];

    const groups = Array.from(new Set(achievements.map((a) => a.group).filter(Boolean)));
    const filteredAch = achievements.filter((a) => {
      if (catState.achGroup === 'all') return true;
      if (catState.achGroup === 'secret') return Boolean(a.is_secret);
      return a.group === catState.achGroup;
    });

    return `
      <div class="section-head">
        <div>
          <div class="section-kicker">17 POST-GAME ACCOLADES</div>
          <h3 class="section-title">赛后荣誉徽章（${postgame.length} 枚官方矢量徽章）</h3>
        </div>
        <span class="tag-pill text-gold">通关结算展示</span>
      </div>

      <div class="card-grid-3" style="margin-bottom:28px">
        ${postgame.map((a) => `
          <div class="accolade-card">
            <div class="accolade-emblem">
              <img src="${DC.esc(a.icon)}" alt="${DC.esc(a.cn)}" loading="lazy">
            </div>
            <div style="min-width:0">
              <div style="font-weight:700;font-size:14.5px;color:var(--gold-bright)">${DC.esc(a.cn)}</div>
              <div class="text-dim" style="font-size:12px;margin-top:3px;line-height:1.5">${DC.esc(a.desc || '')}</div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="section-head">
        <div>
          <div class="section-kicker">28 OFFICIAL ACHIEVEMENTS</div>
          <h3 class="section-title">官方成就全目录（含阿哈利姆隐藏成就）</h3>
        </div>
      </div>

      <div class="filter-bar">
        <div class="pill-tabs">
          <button type="button" class="pill-tab${catState.achGroup === 'all' ? ' is-active' : ''}" data-ach-group="all">全部 (${achievements.length})</button>
          <button type="button" class="pill-tab${catState.achGroup === 'secret' ? ' is-active' : ''}" data-ach-group="secret">✨ 隐藏成就 (${achievements.filter((a) => a.is_secret).length})</button>
          ${groups.map((g) => `
            <button type="button" class="pill-tab${catState.achGroup === g ? ' is-active' : ''}" data-ach-group="${DC.esc(g)}">${DC.esc(g)}</button>
          `).join('')}
        </div>
      </div>

      <div class="card-grid-3">
        ${filteredAch.map((a) => `
          <div class="ach-card${a.is_secret ? ' is-secret' : ''}">
            <img class="ach-ico" src="${DC.esc(a.icon)}" alt="" loading="lazy">
            <div style="min-width:0;flex:1">
              <div class="flex-wrap" style="gap:5px;margin-bottom:4px">
                <span class="tag-pill ${a.is_secret ? 'text-crimson' : 'text-gold'}">${a.is_secret ? '✨ 隐藏成就' : DC.esc(a.group || '成就')}</span>
              </div>
              <div style="font-size:13px;font-weight:600;color:var(--text);white-space:pre-line">${DC.esc(a.desc || '')}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function summarizeCommitCleanly(c) {
    const ver = String(c.version || '');
    if (KNOWN_PATCH_NOTES[ver]) {
      return KNOWN_PATCH_NOTES[ver];
    }
    const raw = String(c.message || '');
    const fileCountMatch = raw.match(/\|\s*(\d+)\s*files/i);
    const totalFiles = fileCountMatch ? Number(fileCountMatch[1]) : 0;
    const dcMatches = raw.match(/dark_carnival\/[^\s,]+/gi) || [];
    const schemaMatches = raw.match(/CDOTA_[A-Za-z0-9_]*DarkCarnival[A-Za-z0-9_]*/gi) || [];

    const bullets = [];
    if (dcMatches.length) {
      bullets.push(`涉及 ${dcMatches.length} 个迷乱奇境脚本/资源文件更新（${dcMatches.slice(0, 3).map((s) => s.split('/').pop()).join('、')}）`);
    }
    if (schemaMatches.length) {
      bullets.push(`更新 ${schemaMatches.length} 项暗黑狂欢服务端/客户端机制结构`);
    }
    if (!bullets.length) {
      bullets.push(totalFiles ? `Dota 2 客户端常规热修，共变更 ${totalFiles} 个追踪文件` : 'Valve 客户端追踪同步更新');
    }
    return {
      title: ver ? `Client ${ver} 官方客户端热修同步` : 'Valve 客户端热修',
      bullets,
    };
  }

  function renderCatalogPatchTab() {
    const up = DC.updates;
    const upErr = !up && DC.updatesStatus === 'error';
    const catVer = (DC.data && DC.data.version) || '7030';
    const liveVer = (up && up.latest_dota_version) || catVer;
    const liveDate = up && up.latest_dota_date ? DC.timeAgo(up.latest_dota_date) : (upErr ? '点击右侧刷新重试' : '正在同步…');
    const checkedAt = up && up.checked_at ? DC.timeAgo(up.checked_at) : (upErr ? '当前网络较慢，可点重试' : '实时连接中');
    const d1Runs = up && up.leaderboard_stats ? up.leaderboard_stats.total_runs : null;
    const dotaCommits = (up && Array.isArray(up.dota_commits)) ? up.dota_commits : [];
    const latestFiles = (up && Array.isArray(up.latest_dota_files)) ? up.latest_dota_files : [];
    const siteCommits = (up && Array.isArray(up.site_commits)) ? up.site_commits : [];

    return `
      <div class="kpi-grid" style="margin-bottom:18px">
        <div class="kpi-card">
          <div class="kpi-label">游戏官方热修同步状态</div>
          <div class="kpi-value" style="font-size:19px">${liveVer === catVer ? '<span style="color:var(--emerald)">● 已同步最新</span>' : `<span style="color:var(--amber)">发现新热修</span>`}</div>
          <div class="kpi-sub">最近游戏热修：${DC.esc(liveDate)}（内部版本 ${DC.esc(liveVer)}）</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Cloudflare 15 分钟 Cron 心跳</div>
          <div class="kpi-value" style="font-size:18px;color:var(--emerald)"><span class="live-dot" style="margin-right:6px"></span>在线监控中</div>
          <div class="kpi-sub">最近巡检：${DC.esc(checkedAt)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">D1 排行榜累计收录</div>
          <div class="kpi-value">${d1Runs !== null ? DC.fmtNum(d1Runs) : '—'}</div>
          <div class="kpi-sub">${up && up.leaderboard_stats ? `当前最高通关：难 ${up.leaderboard_stats.max_difficulty}` : '实时连接 Cloudflare D1'}</div>
        </div>
        <div class="kpi-card" style="justify-content:center;align-items:flex-start;gap:8px">
          <div class="kpi-label">手动拉取最新热修</div>
          <button type="button" class="btn-gold btn-sm" data-patch-refresh ${catState.patchLoading ? 'disabled' : ''}>
            ${catState.patchLoading ? '⏳ 正在检测更新…' : '🔄 立即检测更新'}
          </button>
        </div>
      </div>

      ${dotaCommits.length && dotaCommits[0] && Array.isArray(dotaCommits[0].changes) && dotaCommits[0].changes.length ? `
        <div class="velvet-card card-pad" style="margin-bottom:20px;border-color:rgba(229,193,107,0.4)">
          <div class="flex-between" style="margin-bottom:8px;flex-wrap:wrap;gap:8px">
            <div>
              <div class="section-kicker">AUTO-PARSED PATCH BREAKDOWN · 最新游戏热修数值解析</div>
              <h3 class="display-title" style="font-size:18px;color:var(--gold-bright)">最新一次游戏热修改动一览</h3>
            </div>
            <span class="patch-badge-new">实时自动解包 Diff · 非生肉文件</span>
          </div>
          ${renderParsedChangesCards(dotaCommits[0].changes)}
        </div>
      ` : ''}

      <div class="split-layout">
        <div>
          <div class="section-head">
            <div>
              <div class="section-kicker">LIVE VALVE HOTFIX TIMELINE</div>
              <h3 class="section-title">Valve 实时热修中文解析时间线</h3>
            </div>
          </div>

          ${!up ? (upErr ? `
            <div class="velvet-card card-pad" style="text-align:center;padding:24px 18px">
              <div style="font-size:15px;font-weight:700;color:var(--gold-bright);margin-bottom:6px">实时热修节点暂时连接超时</div>
              <div class="text-dim" style="font-size:12.5px;margin-bottom:14px">已切至国内直连加速通道，请点击下方按钮重新拉取最新 Valve 热修时间线与 D1 统计。</div>
              <button type="button" class="btn-gold btn-sm" data-patch-refresh ${catState.patchLoading ? 'disabled' : ''}>
                ${catState.patchLoading ? '⏳ 正在重新拉取…' : '🔄 立即重试拉取'}
              </button>
            </div>
          ` : `
            <div class="velvet-card card-pad">
              <div class="skeleton-pulse" style="height:20px;width:45%;margin-bottom:12px"></div>
              <div class="skeleton-pulse" style="height:64px;margin-bottom:10px"></div>
              <div class="skeleton-pulse" style="height:64px"></div>
            </div>
          `) : (dotaCommits.length ? `
            <div class="patch-timeline">
              ${dotaCommits.map((c, idx) => {
                const summary = summarizeCommitCleanly(c);
                const cChanges = Array.isArray(c.changes) ? c.changes : [];
                const cFiles = Array.isArray(c.files) ? c.files : (idx === 0 ? latestFiles : []);
                return `
                  <div class="patch-entry${idx === 0 ? ' is-latest' : ''}">
                    <div class="flex-between" style="flex-wrap:wrap;gap:8px;margin-bottom:6px">
                      <div class="flex-wrap" style="gap:7px">
                        <span class="ver-pill">Client ${DC.esc(c.version || '—')}</span>
                        <strong style="font-size:14.5px;color:var(--text)">${DC.esc(summary.title)}</strong>
                      </div>
                      <span class="text-muted" style="font-size:12px">${DC.esc(DC.timeAgo(c.date))}</span>
                    </div>
                    <ul style="margin:6px 0 8px;padding-left:18px;color:var(--text-dim);font-size:12.5px;display:flex;flex-direction:column;gap:4px">
                      ${summary.bullets.map((b) => `<li>${DC.esc(b)}</li>`).join('')}
                    </ul>
                    ${idx > 0 && cChanges.length ? renderParsedChangesCards(cChanges) : ''}
                    ${cFiles.length ? `
                      <details class="patch-raw-details">
                        <summary>🔍 展开底层改动文件与原始代码 Diff（${cFiles.length} 个迷乱奇境文件）</summary>
                        <div class="patch-raw-body">
                          ${cFiles.map((f) => `
                            <div>
                              <div class="patch-file-row">
                                <span style="color:var(--text)">${DC.esc(f.file)}</span>
                                <span class="flex-row" style="gap:6px">
                                  <span class="tag-pill text-emerald">+${Number(f.additions || 0)}</span>
                                  <span class="tag-pill text-crimson">-${Number(f.deletions || 0)}</span>
                                </span>
                              </div>
                              ${f.patch ? `<pre class="patch-code-pre">${DC.esc(f.patch)}</pre>` : ''}
                            </div>
                          `).join('')}
                        </div>
                      </details>
                    ` : ''}
                    <div class="flex-between" style="font-size:11.5px;margin-top:8px">
                      <span class="text-muted">SHA: <code>${DC.esc(c.sha || '')}</code></span>
                      ${c.url ? `<a href="${DC.esc(c.url)}" target="_blank" rel="noopener noreferrer">查看 GameTracking 原始提交 ↗</a>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : '<div class="empty-state">暂未拉取到热修记录，请点击「立即检测更新」。</div>')}
        </div>

        <div>
          <div class="section-head">
            <div>
              <div class="section-kicker">DATA HUB CHANGELOG</div>
              <h3 class="section-title">本站数据更新日志</h3>
            </div>
          </div>
          <div class="patch-timeline">
            ${siteCommits.length ? siteCommits.slice(0, 6).map((sc) => `
              <div class="velvet-card card-pad" style="padding:12px 14px">
                <div class="flex-between" style="gap:8px;margin-bottom:4px">
                  <span class="tag-pill text-gold">${DC.esc(sc.sha || '')}</span>
                  <span class="text-muted" style="font-size:11.5px">${DC.esc(DC.timeAgo(sc.date))}</span>
                </div>
                <div style="font-size:12.5px;color:var(--text-dim);line-height:1.5;word-break:break-word">${DC.esc(sc.message || '')}</div>
              </div>
            `).join('') : '<div class="velvet-card card-pad text-muted" style="font-size:12.5px">等待同步数据站提交记录…</div>'}
          </div>
        </div>
      </div>
    `;
  }

  let _lastCatParamsRef = null;

  function renderCatalogView(container, params = {}) {
    if (params && Object.keys(params).length > 0 && params !== _lastCatParamsRef) {
      _lastCatParamsRef = params;
      if (params.subtab) {
        const norm = normalizeCatalogSubtab(params.subtab);
        if (norm) catState.subtab = norm;
      }
      if (params.q !== undefined && params.q !== '') {
        if (catState.subtab === 'relics') {
          catState.relicQuery = String(params.q);
          catState.relicFilter = 'excl';
          // If query matches general relic or antique, auto-pick best subfilter
          const ql = catState.relicQuery.toLowerCase();
          const relics = (DC.entriesByCategory && DC.entriesByCategory.relic) || [];
          const matchExcl = relics.some((r) => r.exclusive && `${r.title} ${r.en}`.toLowerCase().includes(ql));
          const matchGen = relics.some((r) => !r.exclusive && `${r.title} ${r.en}`.toLowerCase().includes(ql));
          if (!matchExcl && matchGen) catState.relicFilter = 'gen';
          else if (!matchExcl && !matchGen) catState.relicFilter = 'antique';
          catState.relicPage = 1;
        } else {
          catState.shopQuery = String(params.q);
          catState.shopPage = 1;
        }
      }
    }

    const tabs = [
      { id: 'shop', label: '🛒 装备与宝石矩阵' },
      { id: 'relics', label: '🏺 古董与纪念品' },
      { id: 'hazards', label: '☠️ 精英词缀与邪异诅咒' },
      { id: 'accolades', label: '🏅 荣誉徽章与成就' },
      { id: 'patch', label: '📡 实时热修监控' },
    ];

    let bodyHtml = '';
    if (catState.subtab === 'relics') bodyHtml = renderCatalogRelicsTab();
    else if (catState.subtab === 'hazards') bodyHtml = renderCatalogHazardsTab();
    else if (catState.subtab === 'accolades') bodyHtml = renderCatalogAccoladesTab();
    else if (catState.subtab === 'patch') bodyHtml = renderCatalogPatchTab();
    else bodyHtml = renderCatalogShopTab();

    container.innerHTML = `
      <div class="we-head-bar">
        <div>
          <div class="section-kicker">MIDWAY OF MADNESS ENCYCLOPEDIA HUB</div>
          <h1 class="section-title">奇境全图鉴：装备宝石矩阵、古董纪念品、精英邪异与热修监控</h1>
        </div>
        <div class="flex-wrap">
          <a href="#/upgrades" class="btn-ghost btn-sm">⚙️ 齿轮星座树</a>
          <a href="#/boss" class="btn-ghost btn-sm">👹 Boss 机制</a>
        </div>
      </div>

      <div class="sub-tabs" role="tablist">
        ${tabs.map((t) => `
          <button type="button" class="sub-tab${catState.subtab === t.id ? ' is-active' : ''}" data-cat-tab="${t.id}" role="tab" aria-selected="${catState.subtab === t.id}">${t.label}</button>
        `).join('')}
      </div>

      <div id="catalog-view-body">${bodyHtml}</div>
    `;

    if (!container.dataset.weBound) {
      container.dataset.weBound = '1';

      container.addEventListener('click', (e) => {
        const heroToggle = e.target.closest('[data-toggle-heroes]');
        if (heroToggle) {
          e.preventDefault();
          e.stopPropagation();
          const key = heroToggle.getAttribute('data-toggle-heroes');
          const willOpen = !catState.expandedHeroes.has(key);
          if (willOpen) catState.expandedHeroes.add(key);
          else catState.expandedHeroes.delete(key);
          heroToggle.classList.toggle('is-open', willOpen);
          heroToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
          const card = heroToggle.closest('.cat-item-card');
          const drawer = card && card.querySelector('[data-hero-drawer]');
          if (drawer) drawer.classList.toggle('is-open', willOpen);
          DC.hideTooltip();
          return;
        }
        const tabBtn = e.target.closest('[data-cat-tab]');
        if (tabBtn) {
          catState.subtab = tabBtn.getAttribute('data-cat-tab');
          renderCatalogView(container, {});
          return;
        }
        const sf = e.target.closest('[data-shop-filter]');
        if (sf) {
          catState.shopFilter = sf.getAttribute('data-shop-filter');
          catState.shopPage = 1;
          renderCatalogView(container, {});
          return;
        }
        const sp = e.target.closest('[data-shop-page]');
        if (sp) {
          catState.shopPage = Number(sp.getAttribute('data-shop-page'));
          renderCatalogView(container, {});
          window.scrollTo({ top: 120, behavior: 'smooth' });
          return;
        }
        const tf = e.target.closest('[data-tarot-filter]');
        if (tf) {
          catState.tarotFilter = tf.getAttribute('data-tarot-filter');
          renderCatalogView(container, {});
          return;
        }
        const tFlipAll = e.target.closest('[data-tarot-flip-all]');
        if (tFlipAll) {
          catState.tarotFlipAll = !catState.tarotFlipAll;
          if (!catState.tarotFlipAll) catState.tarotFlipped.clear();
          renderCatalogView(container, {});
          return;
        }
        const tarotCard = e.target.closest('[data-tarot-id]');
        if (tarotCard) {
          const tid = tarotCard.getAttribute('data-tarot-id');
          if (catState.tarotFlipAll) {
            // Turning off global flip: keep others flipped except this one
            const allTarots = (DC.entriesByCategory && DC.entriesByCategory.tarot) || [];
            catState.tarotFlipAll = false;
            catState.tarotFlipped = new Set(allTarots.map((x) => x.id));
            catState.tarotFlipped.delete(tid);
          } else if (catState.tarotFlipped.has(tid)) {
            catState.tarotFlipped.delete(tid);
          } else {
            catState.tarotFlipped.add(tid);
          }
          tarotCard.classList.toggle('is-flipped', catState.tarotFlipped.has(tid));
          tarotCard.setAttribute('aria-pressed', String(catState.tarotFlipped.has(tid)));
          return;
        }
        const rf = e.target.closest('[data-relic-filter]');
        if (rf) {
          catState.relicFilter = rf.getAttribute('data-relic-filter');
          catState.relicPage = 1;
          renderCatalogView(container, {});
          return;
        }
        const rp = e.target.closest('[data-relic-page]');
        if (rp) {
          catState.relicPage = Number(rp.getAttribute('data-relic-page'));
          renderCatalogView(container, {});
          window.scrollTo({ top: 120, behavior: 'smooth' });
          return;
        }
        const ef = e.target.closest('[data-elite-filter]');
        if (ef) {
          catState.eliteFilter = ef.getAttribute('data-elite-filter');
          renderCatalogView(container, {});
          return;
        }
        const ag = e.target.closest('[data-ach-group]');
        if (ag) {
          catState.achGroup = ag.getAttribute('data-ach-group');
          renderCatalogView(container, {});
          return;
        }
        const refreshBtn = e.target.closest('[data-patch-refresh]');
        if (refreshBtn) {
          catState.patchLoading = true;
          renderCatalogView(container, {});
          DC.apiGet('/api/updates', 12000)
            .then((res) => {
              if (res) {
                DC.updates = res;
                DC.toast(`已同步最新热修监控：Client ${res.latest_dota_version || '7030'}`, 'success');
              }
            })
            .catch((err) => {
              DC.toast(`检测更新失败：${err && err.message ? err.message : '网络异常'}`, 'error');
            })
            .finally(() => {
              catState.patchLoading = false;
              if (DC.state.route === 'catalog') {
                renderCatalogView(container, {});
              }
            });
        }
      });

      container.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          const tarotCard = e.target.closest('[data-tarot-id]');
          if (tarotCard) {
            e.preventDefault();
            tarotCard.click();
          }
        }
      });

      container.addEventListener('change', (e) => {
        const sc = e.target.closest('[data-shop-ctrl]');
        if (sc) {
          catState[sc.getAttribute('data-shop-ctrl')] = sc.value;
          catState.shopPage = 1;
          renderCatalogView(container, {});
          return;
        }
        const rh = e.target.closest('[data-relic-hero]');
        if (rh) {
          catState.relicHero = rh.value;
          catState.relicPage = 1;
          renderCatalogView(container, {});
        }
      });

      let catComposing = false;
      const handleCatSearch = (target) => {
        if (!target) return;
        if (target.id === 'shop-search-input') {
          catState.shopQuery = target.value;
          catState.shopPage = 1;
          const caret = target.selectionStart;
          renderCatalogView(container, {});
          const inp = container.querySelector('#shop-search-input');
          if (inp) {
            inp.focus();
            try { inp.setSelectionRange(caret, caret); } catch {}
          }
          return;
        }
        if (target.id === 'relic-search-input') {
          catState.relicQuery = target.value;
          catState.relicPage = 1;
          const caret = target.selectionStart;
          renderCatalogView(container, {});
          const inp = container.querySelector('#relic-search-input');
          if (inp) {
            inp.focus();
            try { inp.setSelectionRange(caret, caret); } catch {}
          }
        }
      };
      container.addEventListener('compositionstart', () => { catComposing = true; });
      container.addEventListener('compositionend', (e) => {
        catComposing = false;
        handleCatSearch(e.target);
      });
      container.addEventListener('input', (e) => {
        if (catComposing || (e && e.isComposing)) return;
        handleCatSearch(e.target);
      });
    }
  }

  function renderUpdatesStandaloneView(container) {
    injectWorldStyles();
    if (!container) return;
    container.innerHTML = `
      <div class="section-head">
        <div>
          <div class="section-kicker">LIVE GAME HOTFIXES &amp; SITE CHANGELOG</div>
          <h1 class="section-title">实时更新：游戏热修解析 &amp; 网站更新记录</h1>
          <p class="section-sub">自动监控 Dota 2 迷乱奇境官方每一次平衡性热修与 Bug 修复，翻译成中文数值改动；右侧同步展示本站最新功能升级记录。</p>
        </div>
      </div>
      ${renderCatalogPatchTab()}
    `;

    if (!container._updatesBound) {
      container._updatesBound = true;
      container.addEventListener('click', (e) => {
        const refBtn = e.target.closest('[data-patch-refresh]');
        if (refBtn && !catState.patchLoading) {
          catState.patchLoading = true;
          renderUpdatesStandaloneView(container);
          DC.apiGet('/api/updates', 12000)
            .then((res) => {
              if (res) {
                DC.updates = res;
                DC.updatesStatus = 'ready';
                DC.toast('已拉取最新游戏热修与更新记录！', 'success');
              }
            })
            .catch(() => DC.toast('热修接口暂时无法连接，请稍后重试', 'warn'))
            .finally(() => {
              catState.patchLoading = false;
              renderUpdatesStandaloneView(container);
            });
        }
      });
    }
  }

  // ==========================================================================
  // 5. Register Views & Hydrate Live Updates Listener
  // ==========================================================================
  DC.registerView('boss', renderBossView);
  DC.registerView('upgrades', renderUpgradesView);
  DC.registerView('catalog', renderCatalogView);
  DC.registerView('updates', renderUpdatesStandaloneView);

  window.addEventListener('dc:updates-ready', () => {
    if (DC.state.route === 'updates') {
      const el = DC.getViewContainer('updates');
      if (el) renderUpdatesStandaloneView(el);
    } else if (DC.state.route === 'catalog' && catState.subtab === 'patch') {
      const el = DC.getViewContainer('catalog');
      if (el) renderCatalogView(el, {});
    }
  });
})();
