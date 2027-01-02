/* ============================================================================
 * Midway of Madness — Shareable 1200x630 Viral Flex Card Engine (v488)
 * Generates 3 crisp dark-velvet & gold PNG posters with 1-click Copy Image,
 * Download PNG, and Clean Share Link:
 *   1. Squad Clear Victory Poster (4-Player / Solo / Duo / Trio + Global Top %)
 *   2. 3-in-1 Achievement Progress Card (184 Souvenirs · 22 Antiques · 31 Heroes)
 *   3. 80-Point Cogwheel Tree Build Card (8 Branches · 64 Nodes · Keystones)
 * ============================================================================ */
(function () {
  'use strict';

  function getLang() {
    const l = String((window.DC && DC.state && DC.state.lang) || 'zh').toLowerCase();
    if (l.startsWith('ru')) return 'ru';
    if (l.startsWith('zh')) return 'zh';
    return 'en';
  }

  function T(zh, en, ru) {
    const l = getLang();
    if (l === 'ru') return ru || en;
    if (l === 'zh') return zh;
    return en;
  }

  function loadImg(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });
  }

  function rrect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawCoverImg(ctx, img, x, y, w, h, r) {
    ctx.save();
    rrect(ctx, x, y, w, h, r);
    ctx.clip();
    if (img && img.width && img.height) {
      const scale = Math.max(w / img.width, h / img.height);
      const nw = img.width * scale;
      const nh = img.height * scale;
      ctx.drawImage(img, x + (w - nw) / 2, y + (h - nh) / 2, nw, nh);
    } else {
      ctx.fillStyle = '#1b1530';
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  }

  function fitText(ctx, text, maxW) {
    const str = String(text || '');
    if (ctx.measureText(str).width <= maxW) return str;
    let out = str;
    while (out.length > 1 && ctx.measureText(out + '…').width > maxW) {
      out = out.slice(0, -1);
    }
    return out + '…';
  }

  async function initBaseCanvas(subtitleRight) {
    const W = 1200;
    const H = 630;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Deep dark-velvet gradient background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#130d24');
    bg.addColorStop(0.5, '#0b0816');
    bg.addColorStop(1, '#180d22');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Ambient radial gold + crimson glows
    const g1 = ctx.createRadialGradient(200, 90, 10, 200, 90, 420);
    g1.addColorStop(0, 'rgba(229, 193, 107, 0.16)');
    g1.addColorStop(1, 'rgba(229, 193, 107, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(1020, 520, 10, 1020, 520, 440);
    g2.addColorStop(0, 'rgba(168, 85, 247, 0.14)');
    g2.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // Double gold theater frame
    rrect(ctx, 18, 18, W - 36, H - 36, 18);
    ctx.strokeStyle = 'rgba(229, 193, 107, 0.58)';
    ctx.lineWidth = 2;
    ctx.stroke();

    rrect(ctx, 26, 26, W - 52, H - 52, 13);
    ctx.strokeStyle = 'rgba(229, 193, 107, 0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Top brand header
    const emblem = await loadImg('art/brand/emblem_act2.webp');
    if (emblem) drawCoverImg(ctx, emblem, 44, 42, 42, 42, 10);

    ctx.fillStyle = '#fde68a';
    ctx.font = '800 18px "Cinzel", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('DOTA2MIDWAY.SITE', 98, 61);
    ctx.fillStyle = '#9ca3af';
    ctx.font = '600 12.5px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(T('迷乱奇境 · 官方 .dem 实证数据与工具站', 'Dota 2 Midway of Madness · Verified Hub & 10 Tools', 'Dota 2 Ярмарка безумия · База .dem и 10 инструментов'), 98, 80);

    if (subtitleRight) {
      ctx.save();
      ctx.textAlign = 'right';
      ctx.fillStyle = '#c4b5fd';
      ctx.font = '700 13px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(subtitleRight, W - 46, 68);
      ctx.restore();
    }

    // Bottom footer watermark
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(44, H - 64, W - 88, 1);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 13px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('https://dota2midway.site  ·  bigfatpenguinQ', 46, H - 38);
    ctx.save();
    ctx.textAlign = 'right';
    ctx.fillStyle = '#e5c16b';
    ctx.font = '700 13px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(T('免费 5 语全百科 · 10 大计算器 · 全球难 1–109+ 榜', 'Free 5-Lang Wiki · 10 Calculators · Diff 1–109+ Ranks', 'Бесплатная база · 10 калькуляторов · Топ Сложн. 1–109+'), W - 46, H - 38);
    ctx.restore();

    return { canvas, ctx, W, H };
  }

  function showCardModal(canvas, filename, modalTitle, shareUrl) {
    let modal = document.getElementById('dc-flex-card-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'dc-flex-card-modal';
      modal.className = 'modal-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.innerHTML = `
        <div class="modal-panel modal-lg" style="max-width:860px">
          <div class="modal-header">
            <h2 class="modal-title display-title" id="dc-flex-title">📸 海报预览</h2>
            <button type="button" class="modal-close" id="dc-flex-close" aria-label="关闭">✕</button>
          </div>
          <div class="modal-body" style="text-align:center">
            <div style="border-radius:12px;overflow:hidden;border:1px solid rgba(229,193,107,0.35);background:#090612;margin-bottom:14px">
              <img id="dc-flex-img" alt="Share Card Preview" style="width:100%;height:auto;display:block">
            </div>
            <div class="flex-row" style="justify-content:center;gap:10px;flex-wrap:wrap">
              <button type="button" class="btn-gold" id="dc-flex-copy-img">📋 复制图片到剪贴板（微信/Discord直接粘贴）</button>
              <button type="button" class="btn-ghost" id="dc-flex-dl">📥 下载高清 PNG (1200×630)</button>
              <button type="button" class="btn-ghost" id="dc-flex-copy-url" style="display:none">🔗 复制专属分享链接</button>
            </div>
            <p class="text-muted" id="dc-flex-hint" style="font-size:12px;margin:10px 0 0"></p>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
      });
      modal.querySelector('#dc-flex-close').addEventListener('click', () => modal.classList.remove('open'));
    }

    const dataUrl = canvas.toDataURL('image/png');
    modal.querySelector('#dc-flex-title').textContent = modalTitle;
    modal.querySelector('#dc-flex-img').src = dataUrl;
    modal.querySelector('#dc-flex-copy-img').textContent = T('📋 复制图片（微信 / Discord 直接 Ctrl+V）', '📋 Copy Image (Paste directly in Discord / Reddit)', '📋 Копировать картинку (вставить в Discord / TG)');
    modal.querySelector('#dc-flex-dl').textContent = T('📥 下载高清 PNG (1200×630)', '📥 Download HD PNG (1200×630)', '📥 Скачать HD PNG (1200×630)');
    modal.querySelector('#dc-flex-hint').textContent = T('手机端可长按上方图片直接保存相册分享到群里！', 'Tip: On mobile, long-press the image above to save & share.', 'На телефоне: зажмите картинку выше, чтобы сохранить.');

    const urlBtn = modal.querySelector('#dc-flex-copy-url');
    if (shareUrl) {
      urlBtn.style.display = 'inline-flex';
      urlBtn.textContent = T('🔗 复制专属分享链接', '🔗 Copy Share Link', '🔗 Копировать ссылку');
      urlBtn.onclick = async () => {
        const ok = await DC.copyText(shareUrl);
        DC.toast(ok ? T('✅ 专属分享链接已复制！', '✅ Share link copied!', '✅ Ссылка скопирована!') : shareUrl, ok ? 'success' : 'warn');
      };
    } else {
      urlBtn.style.display = 'none';
    }

    modal.querySelector('#dc-flex-dl').onclick = () => {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = filename || 'dota2midway_card.png';
      a.click();
      DC.toast(T('✅ 高清海报 PNG 已开始下载！', '✅ HD PNG downloaded!', '✅ PNG скачан!'), 'success');
    };

    modal.querySelector('#dc-flex-copy-img').onclick = async () => {
      try {
        if (!navigator.clipboard || typeof window.ClipboardItem === 'undefined') throw new Error('no-clip');
        const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        DC.toast(T('✅ 海报图片已复制！去微信群 / Discord 直接粘贴即可', '✅ Image copied! Paste directly into Discord or chat.', '✅ Картинка скопирована! Вставьте в Discord или чат.'), 'success');
      } catch {
        DC.toast(T('当前浏览器不支持直接复制图片，请点「下载高清 PNG」', 'Direct image copy not supported here — use Download PNG instead.', 'Копирование недоступно — нажмите «Скачать HD PNG».'), 'warn');
      }
    };

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  // --------------------------------------------------------------------------
  // 1. 4-Player (or Solo/Duo/Trio) Squad Clear Victory Flex Card
  // --------------------------------------------------------------------------
  async function openSquadClearCard(run, demBuildState) {
    if (!run) return;
    const midClean = String(run.match_id || run.matchId || '').replace(/\D/g, '');
    const diffNum = Number(run.diffNum || run.difficulty || 0);
    const pct = diffNum > 0 && typeof DC.evalDifficultyPercentile === 'function'
      ? DC.evalDifficultyPercentile(diffNum)
      : null;

    const sq = Array.isArray(run.squad) ? run.squad.slice(0, 4) : [];
    const squadSize = sq.length;
    const isLoss = run.radiantWin === false;
    const isAgh = String(run.boss || '').toLowerCase().includes('aghanim') || String(run.boss || '').includes('阿哈利姆');

    const { canvas, ctx, W } = await initBaseCanvas(midClean ? `MATCH #${midClean}` : 'CURATED WORLD BENCHMARK');

    // Hero Banner Title
    const diffLabel = diffNum > 0 ? T(`难 ${diffNum}`, `DIFF ${diffNum}`, `СЛОЖН. ${diffNum}`) : (run.diffLabel || 'MIDWAY');
    const clearTime = run.clearTimeStr || DC.fmtTime(run.clearTimeSec);
    const statusWord = isLoss ? T('败局复盘', 'RUN REPORT', 'РАЗБОР') : T('实证通关 ✓', 'CLEARED ✓', 'ПРОЙДЕНО ✓');

    ctx.fillStyle = isLoss ? '#fda4af' : '#fde68a';
    ctx.font = '900 40px "Cinzel", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(`${diffLabel}  ·  ${statusWord}`, 46, 142);

    // Right-aligned clear time + boss + challenge badge
    ctx.save();
    ctx.textAlign = 'right';
    ctx.fillStyle = '#34d399';
    ctx.font = '900 34px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(`⏱ ${clearTime}`, W - 46, 138);
    ctx.restore();

    // Sub-pills row: Percentile + Boss + Solo/Duo/Trio
    let px = 46;
    const pills = [];
    if (pct && !isLoss) {
      pills.push({ text: T(`🏅 全服前 ${pct.fmtTop}% · 超越 ${pct.fmtBeat}% 玩家`, `🏅 TOP ${pct.fmtTop}% WORLDWIDE · BEATS ${pct.fmtBeat}%`, `🏅 ТОП ${pct.fmtTop}% В МИРЕ`), color: pct.color || '#fbbf24' });
    }
    if (isAgh) {
      pills.push({ text: T('🔮 隐藏关 · 阿哈利姆', '🔮 SECRET BOSS AGHANIM', '🔮 СКРЫТЫЙ БОСС АГАНИМ'), color: '#c084fc' });
    } else if (run.boss) {
      pills.push({ text: `🎭 ${run.boss}`, color: '#e5c16b' });
    }
    if (squadSize >= 1 && squadSize < 4 && !isLoss) {
      const mLbl = squadSize === 1 ? '🔥 1P SOLO CLEAR' : (squadSize === 2 ? '🔥 2P DUO CLEAR' : '🔥 3P TRIO CLEAR');
      pills.push({ text: mLbl, color: '#fb7185' });
    }

    ctx.font = '700 13px "Plus Jakarta Sans", -apple-system, sans-serif';
    for (const pl of pills) {
      const tw = ctx.measureText(pl.text).width + 22;
      rrect(ctx, px, 158, tw, 28, 14);
      ctx.fillStyle = `${pl.color}22`;
      ctx.fill();
      ctx.strokeStyle = `${pl.color}99`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = pl.color;
      ctx.fillText(pl.text, px + 11, 177);
      px += tw + 10;
    }

    // Load hero portraits + top items for each squad member
    const demPlayers = (demBuildState && demBuildState.has_build && demBuildState.build && Array.isArray(demBuildState.build.p))
      ? demBuildState.build.p
      : [];
    const totalTeamDmg = demPlayers.reduce((s, dp) => s + Number(dp.d || 0), 0) || (Number(run.totalDmgM || 0) * 1e6);

    const cardCols = Math.max(1, sq.length);
    const gap = 14;
    const totalW = W - 92;
    const colW = (totalW - gap * (cardCols - 1)) / cardCols;
    const cardY = 204;
    const cardH = 342;

    for (let i = 0; i < sq.length; i++) {
      const mate = sq[i];
      const x = 46 + i * (colW + gap);
      const h = (DC.heroBySlug && DC.heroBySlug[mate.slug]) || (DC.heroById && DC.heroById[mate.hero_id]) || null;
      const pname = DC.cleanName(mate.name || mate.role || (h ? h.cn : `P${i + 1}`)) || `P${i + 1}`;
      const dp = demPlayers.find((d) => (mate.account_id && Number(d.a) === Number(mate.account_id)) || (h && d.h && d.h === h.slug)) || demPlayers[i] || null;
      const dmg = (dp && Number(dp.d) > 0) ? Number(dp.d) : Number(mate.rawDmg || 0);
      const bossDmg = (dp && Number(dp.bd) > 0) ? Number(dp.bd) : Number(mate.rawBossDmg || 0);
      const heal = (dp && Number(dp.hl) > 0) ? Number(dp.hl) : Number(mate.rawHealing || 0);

      // Player card container
      rrect(ctx, x, cardY, colW, cardH, 14);
      const cg = ctx.createLinearGradient(x, cardY, x, cardY + cardH);
      cg.addColorStop(0, 'rgba(36, 24, 58, 0.9)');
      cg.addColorStop(1, 'rgba(15, 10, 26, 0.95)');
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(229, 193, 107, 0.34)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Hero portrait banner
      const hImg = await loadImg(h && h.icon ? h.icon : '');
      drawCoverImg(ctx, hImg, x + 12, cardY + 12, colW - 24, 112, 10);

      // Subtle gradient over portrait bottom
      const pg = ctx.createLinearGradient(x + 12, cardY + 70, x + 12, cardY + 124);
      pg.addColorStop(0, 'rgba(11,7,18,0)');
      pg.addColorStop(1, 'rgba(11,7,18,0.88)');
      ctx.fillStyle = pg;
      ctx.fillRect(x + 12, cardY + 70, colW - 24, 54);

      ctx.fillStyle = '#fde68a';
      ctx.font = '800 15px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(fitText(ctx, h ? (getLang() === 'zh' ? h.cn : h.en) : (mate.slug || ''), colW - 36), x + 20, cardY + 115);

      // Player nickname
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 16px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(fitText(ctx, pname, colW - 28), x + 14, cardY + 150);

      // Damage / Boss / Heal stats
      ctx.font = '700 12.5px "Plus Jakarta Sans", -apple-system, sans-serif';
      const share = (totalTeamDmg > 0 && dmg > 0) ? ` (${(dmg / totalTeamDmg * 100).toFixed(0)}%)` : '';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`${T('伤害', 'DMG', 'Урон')}: ${dmg > 0 ? DC.fmtCompact(dmg) + share : '—'}`, x + 14, cardY + 178);
      ctx.fillStyle = '#fda4af';
      ctx.fillText(`${T('Boss伤', 'Boss', 'Босс')}: ${bossDmg > 0 ? DC.fmtCompact(bossDmg) : '—'}`, x + 14, cardY + 199);
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText(`${T('治疗', 'Heal', 'Хил')}: ${heal > 0 ? DC.fmtCompact(heal) : '—'}`, x + 14, cardY + 220);

      // 6-slot items grid (3x2)
      const rawItems = (dp && Array.isArray(dp.i) && dp.i.length)
        ? dp.i.map((it) => (typeof it === 'object' ? it.k : it))
        : (Array.isArray(mate.items) ? mate.items : []);
      const resolvedItems = rawItems.slice(0, 6).map((k) => {
        const key = String(k || '');
        return (DC.itemById && (DC.itemById[key] || DC.itemById[`item_${key}`])) || null;
      }).filter(Boolean);

      const iw = Math.min(68, Math.floor((colW - 40) / 3));
      const ih = Math.round(iw * 0.72);
      for (let j = 0; j < 6; j++) {
        const ix = x + 14 + (j % 3) * (iw + 6);
        const iy = cardY + 236 + Math.floor(j / 3) * (ih + 6);
        const itObj = resolvedItems[j];
        if (itObj && itObj.icon) {
          const im = await loadImg(itObj.icon);
          drawCoverImg(ctx, im, ix, iy, iw, ih, 5);
          rrect(ctx, ix, iy, iw, ih, 5);
          ctx.strokeStyle = 'rgba(229, 193, 107, 0.42)';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          rrect(ctx, ix, iy, iw, ih, 5);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
          ctx.fill();
        }
      }
    }

    const shareUrl = midClean && typeof DC.buildCleanShareUrl === 'function'
      ? DC.buildCleanShareUrl('/leaderboard/', { match: midClean })
      : 'https://dota2midway.site/leaderboard/';
    showCardModal(
      canvas,
      `dota2midway_diff${diffNum || 'run'}_${midClean || 'clear'}.png`,
      T(`📸 ${diffLabel} 4人通关海报图`, `📸 ${diffLabel} Squad Clear Poster`, `📸 Постер прохождения ${diffLabel}`),
      shareUrl
    );
  }

  // --------------------------------------------------------------------------
  // 2. 3-in-1 Achievement Progress Flex Card (184 Souvenirs · 22 Antiques · 31 Heroes)
  // --------------------------------------------------------------------------
  async function openAchievementFlexCard({ souvSet, antSet, heroSet, allRelics, allAntiques, allHeroes }) {
    const sCnt = allRelics.filter((r) => souvSet.has(r.id)).length;
    const sTot = allRelics.length || 184;
    const aCnt = allAntiques.filter((a) => antSet.has(a.id)).length;
    const aTot = 22;
    const hCnt = allHeroes.filter((h) => heroSet.has(h.slug)).length;
    const hTot = allHeroes.length || 31;

    const overallPct = (((sCnt / sTot) + (Math.min(aCnt, aTot) / aTot) + (hCnt / hTot)) / 3 * 100).toFixed(1);

    const { canvas, ctx, W } = await initBaseCanvas(T('3合1 全成就进度战绩卡', '3-IN-1 COLLECTION CARD', 'ПРОГРЕСС ДОСТИЖЕНИЙ 3-В-1'));

    ctx.fillStyle = '#fde68a';
    ctx.font = '900 36px "Cinzel", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(T(`我的迷乱奇境全成就进度 · ${overallPct}%`, `MIDWAY COLLECTION · ${overallPct}%`, `КОЛЛЕКЦИЯ ЯРМАРКИ · ${overallPct}%`), 46, 140);

    // 3 Progress Bars
    const rows = [
      { label: T('🏺 纪念品全收集 (Souvenirs)', '🏺 Souvenirs Collected', '🏺 Сувениры'), cur: sCnt, tot: sTot, color: '#fbbf24' },
      { label: T('⚔️ 古董合成成就 (22 Antiques)', '⚔️ Antiques Built (Goal 22)', '⚔️ Антики (Цель 22)'), cur: aCnt, tot: aTot, color: '#38bdf8' },
      { label: T('👑 全英雄通难5木偶王 (31 Heroes)', '👑 Puppet King Heroes Cleared', '👑 Герои на Сложн. 5'), cur: hCnt, tot: hTot, color: '#34d399' },
    ];

    let ry = 175;
    for (const r of rows) {
      const pct = Math.min(100, (r.cur / Math.max(1, r.tot)) * 100);
      rrect(ctx, 46, ry, W - 92, 66, 12);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.fill();
      ctx.strokeStyle = `${r.color}55`;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 17px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(r.label, 64, ry + 28);

      ctx.save();
      ctx.textAlign = 'right';
      ctx.fillStyle = r.color;
      ctx.font = '900 20px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(`${r.cur} / ${r.tot}  (${pct.toFixed(1)}%)`, W - 64, ry + 29);
      ctx.restore();

      // Bar
      rrect(ctx, 64, ry + 42, W - 128, 12, 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fill();
      if (pct > 0) {
        rrect(ctx, 64, ry + 42, Math.max(12, (W - 128) * (pct / 100)), 12, 6);
        ctx.fillStyle = r.color;
        ctx.fill();
      }
      ry += 78;
    }

    // Bottom section: Top 4 Recommended Next Heroes to Grind
    const heroMissing = allHeroes.map((h) => {
      const missRelics = allRelics.filter((r) => r.hero === h.slug && !souvSet.has(r.id)).length;
      const missPk = !heroSet.has(h.slug) ? 1 : 0;
      return { h, missRelics, missPk, score: missRelics * 3 + missPk * 2 };
    }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 4);

    ctx.fillStyle = '#c4b5fd';
    ctx.font = '800 15px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(
      heroMissing.length
        ? T('🎯 下一把最高效率补成就英雄推荐：', '🎯 Best Next Heroes to Finish 100%:', '🎯 Лучшие герои для закрытия 100%:')
        : T('🏆 恭喜！3合1 全成就已 100% 满收集达成！', '🏆 CONGRATULATIONS! 100% FULL COLLECTION COMPLETE!', '🏆 ПОЗДРАВЛЯЕМ! 100% КОЛЛЕКЦИЯ СОБРАНА!'),
      46,
      436
    );

    if (heroMissing.length) {
      const cw = (W - 92 - 36) / 4;
      for (let i = 0; i < heroMissing.length; i++) {
        const { h, missRelics, missPk } = heroMissing[i];
        const cx = 46 + i * (cw + 12);
        const cy = 450;
        rrect(ctx, cx, cy, cw, 92, 12);
        ctx.fillStyle = 'rgba(30, 22, 48, 0.85)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(229, 193, 107, 0.35)';
        ctx.stroke();

        const im = await loadImg(h.icon);
        drawCoverImg(ctx, im, cx + 10, cy + 12, 74, 68, 8);
        ctx.fillStyle = '#fde68a';
        ctx.font = '800 15px "Plus Jakarta Sans", -apple-system, sans-serif';
        ctx.fillText(fitText(ctx, getLang() === 'zh' ? h.cn : h.en, cw - 102), cx + 94, cy + 36);
        ctx.fillStyle = '#fda4af';
        ctx.font = '700 12.5px "Plus Jakarta Sans", -apple-system, sans-serif';
        const note = [];
        if (missRelics > 0) note.push(T(`缺 ${missRelics} 专属纪念品`, `-${missRelics} Souvenirs`, `-${missRelics} сув.`));
        if (missPk) note.push(T('未通难5', 'Needs Diff 5', 'Нужна Сл.5'));
        ctx.fillText(fitText(ctx, note.join(' · '), cw - 102), cx + 94, cy + 62);
      }
    }

    const shareUrl = typeof DC.buildCleanShareUrl === 'function'
      ? DC.buildCleanShareUrl('/tools/souvenirs/')
      : 'https://dota2midway.site/tools/souvenirs/';
    showCardModal(
      canvas,
      `dota2midway_achievements_${sCnt}of${sTot}.png`,
      T('📸 3合1 全成就进度海报图', '📸 3-in-1 Collection Progress Card', '📸 Карточка прогресса достижений'),
      shareUrl
    );
  }

  // --------------------------------------------------------------------------
  // 3. 80-Point Cogwheel Build Card (8 Branches · 64 Nodes)
  // --------------------------------------------------------------------------
  async function openCogwheelFlexCard({ graph, activeSet, pointsSpent, bonuses, shareUrl }) {
    if (!graph) return;
    const branches = graph.branches || [];
    const nodes = graph.nodes || [];
    const { canvas, ctx, W } = await initBaseCanvas(T('80点永久齿轮树加点方案', '80-POINT COGWHEEL BUILD', 'БИЛД 80 ОЧКОВ ШЕСТЕРЁН'));

    ctx.fillStyle = pointsSpent > 80 ? '#fda4af' : '#fde68a';
    ctx.font = '900 36px "Cinzel", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(
      T(`永久齿轮树配置 · ${pointsSpent} / 80 点（${activeSet.size} 节点）`, `COGWHEEL BUILD · ${pointsSpent} / 80 PTS (${activeSet.size} NODES)`, `ДЕРЕВО ШЕСТЕРЁН · ${pointsSpent} / 80 ОЧКОВ`),
      46,
      140
    );

    // 2x4 Branch Matrix
    const cols = 2;
    const gapX = 16;
    const gapY = 12;
    const boxW = (W - 92 - gapX) / cols;
    const boxH = 74;

    branches.slice(0, 8).forEach((b, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 46 + col * (boxW + gapX);
      const y = 164 + row * (boxH + gapY);
      const bNodes = nodes.filter((n) => n.branch_id === b.id).sort((a, c) => (a.tier || 0) - (c.tier || 0));
      const bSpent = bNodes.reduce((s, n) => s + (activeSet.has(n.id) ? Number(n.cost || 0) : 0), 0);
      const bMax = bNodes.reduce((s, n) => s + Number(n.cost || 0), 0);

      rrect(ctx, x, y, boxW, boxH, 11);
      ctx.fillStyle = bSpent > 0 ? 'rgba(32, 24, 52, 0.9)' : 'rgba(18, 14, 30, 0.65)';
      ctx.fill();
      ctx.strokeStyle = bSpent > 0 ? `${b.color || '#e5c16b'}88` : 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Branch title & pts
      ctx.fillStyle = b.color || '#fde68a';
      ctx.font = '800 15px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(fitText(ctx, b.name || `Branch ${b.id}`, boxW - 110), x + 14, y + 26);

      ctx.save();
      ctx.textAlign = 'right';
      ctx.fillStyle = bSpent > 0 ? '#fde68a' : '#64748b';
      ctx.font = '800 15px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(`${bSpent} / ${bMax}`, x + boxW - 14, y + 26);
      ctx.restore();

      // 8 tier dots
      const startX = x + 22;
      const stepX = (boxW - 44) / Math.max(1, bNodes.length - 1);
      const cy = y + 50;
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX, cy);
      ctx.lineTo(startX + stepX * (bNodes.length - 1), cy);
      ctx.stroke();

      bNodes.forEach((n, ni) => {
        const nx = startX + ni * stepX;
        const on = activeSet.has(n.id);
        const isKey = Number(n.cost || 0) >= 3;
        const rad = isKey ? 11 : 8;
        ctx.beginPath();
        ctx.arc(nx, cy, rad, 0, Math.PI * 2);
        ctx.fillStyle = on ? (b.color || '#fbbf24') : '#161124';
        ctx.fill();
        ctx.strokeStyle = on ? '#fff8dc' : 'rgba(255,255,255,0.28)';
        ctx.lineWidth = on ? 2 : 1.2;
        ctx.stroke();

        ctx.fillStyle = on ? '#0b0712' : '#94a3b8';
        ctx.font = '800 10px "Plus Jakarta Sans", -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(n.cost || 1), nx, cy + 3.5);
        ctx.textAlign = 'left';
      });
    });

    // Top aggregated stat pills
    const topBonuses = (bonuses || []).slice(0, 6);
    if (topBonuses.length) {
      let bx = 46;
      const by = 516;
      ctx.font = '700 12.5px "Plus Jakarta Sans", -apple-system, sans-serif';
      for (const bn of topBonuses) {
        const txt = fitText(ctx, bn.text || '', 210);
        const bw = ctx.measureText(txt).width + 18;
        if (bx + bw > W - 46) break;
        rrect(ctx, bx, by, bw, 28, 14);
        ctx.fillStyle = 'rgba(229, 193, 107, 0.14)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(229, 193, 107, 0.42)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#fef3c7';
        ctx.fillText(txt, bx + 9, by + 18);
        bx += bw + 8;
      }
    }

    showCardModal(
      canvas,
      `dota2midway_cogwheel_${pointsSpent}pts.png`,
      T('📸 80点齿轮加点方案海报图', '📸 80-Point Cogwheel Build Card', '📸 Карточка билда 80 шестерён'),
      shareUrl
    );
  }

  window.MidwayShareCards = {
    openSquadClearCard,
    openAchievementFlexCard,
    openCogwheelFlexCard,
  };
})();
