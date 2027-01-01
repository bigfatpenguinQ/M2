/* ============================================================================
 * Midway of Madness — 3-in-1 Achievement Screenshot Scanner (100% Local CV)
 * Auto-detects & scans ALL 3 Dota 2 Dark Carnival achievement tooltips:
 *   1. Souvenirs (184 items, 12/13 cols, ~52x52 pitch, ~34px circle, color vs grayscale)
 *   2. Antiques  (33 items,  14 cols, 48x36 pitch, 44x32 rectangular icons)
 *   3. Heroes    (31 heroes, 15 cols, 44x44 pitch, 40x40 square minimap icons)
 * Works across 720p/1080p/1440p/4K, fullscreen or cropped, zero server upload.
 * ============================================================================ */
(function () {
  'use strict';

  const FP_URL = 'data/souvenir_fingerprints.json?v=473';
  let _fpPromise = null;
  let _fpAtlas = null;

  // Exact-identical icon pairs in Dota 2 VPK (cosine = 1.0000); resolved via monotonic sort order when sorted
  const IDENTICAL_PAIRS = [
    ['item_dark_carnival_relic_proximity_mine', 'item_dark_carnival_relic_bombastic_ordnance'],
    ['item_dark_carnival_relic_shadow_wave', 'item_dark_carnival_relic_dezun_charm'],
  ];

  const SPECS = {
    souvenirs: {
      kind: 'souvenirs',
      baseCols: 12,
      altCols: [12, 13],
      baseStepX: 52,
      baseStepY: 52,
      aspectY: 1.0,
      boxFracX: 0.65,
      boxFracY: 0.65,
      boxFracCands: [0.61, 0.65, 0.72],
      hasRing: true,
      maxCols: 14,
      maxRows: 17,
      minNcc: 0.48,
    },
    antiques: {
      kind: 'antiques',
      baseCols: 14,
      altCols: [14],
      baseStepX: 48,
      baseStepY: 36,
      aspectY: 36 / 48,
      boxFracX: 0.90,
      boxFracY: 0.88,
      boxFracCands: null,
      hasRing: false,
      maxCols: 14,
      maxRows: 5,
      minNcc: 0.54,
    },
    heroes: {
      kind: 'heroes',
      baseCols: 15,
      altCols: [15],
      baseStepX: 44,
      baseStepY: 44,
      aspectY: 1.0,
      boxFracX: 0.88,
      boxFracY: 0.88,
      boxFracCands: null,
      hasRing: false,
      maxCols: 15,
      maxRows: 4,
      minNcc: 0.54,
    },
  };

  function normalizeVec(src) {
    if (!src || !src.length) return null;
    const arr = new Float32Array(src.length);
    let sumSq = 0;
    for (let i = 0; i < src.length; i++) {
      arr[i] = src[i];
      sumSq += arr[i] * arr[i];
    }
    const inv = 1 / (Math.sqrt(sumSq) || 1);
    for (let i = 0; i < arr.length; i++) arr[i] *= inv;
    return arr;
  }

  function normalizeItems(rawItems) {
    return (rawItems || []).map((it) => ({
      id: it.id,
      ord: it.ord,
      enOrd: typeof it.enOrd === 'number' ? it.enOrd : it.ord,
      l: it.l,
      s: it.s,
      vec: normalizeVec(it.fp),
      rgbVec: it.rgb ? normalizeVec(it.rgb) : null,
    }));
  }

  function loadFingerprints() {
    if (_fpAtlas) return Promise.resolve(_fpAtlas);
    if (!_fpPromise) {
      _fpPromise = fetch(FP_URL)
        .then((r) => {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then((raw) => {
          _fpAtlas = {
            souvenirs: {
              nx: raw.n || 12,
              ny: raw.n || 12,
              mask: raw.mask || [],
              items: normalizeItems(raw.items),
            },
            antiques: raw.antiques
              ? {
                  nx: raw.antiques.nx || 12,
                  ny: raw.antiques.ny || 9,
                  mask: raw.antiques.mask || [],
                  items: normalizeItems(raw.antiques.items),
                }
              : null,
            heroes: raw.heroes
              ? {
                  nx: raw.heroes.nx || 12,
                  ny: raw.heroes.ny || 12,
                  mask: raw.heroes.mask || [],
                  items: normalizeItems(raw.heroes.items),
                }
              : null,
          };
          return _fpAtlas;
        })
        .catch((err) => {
          _fpPromise = null;
          throw err;
        });
    }
    return _fpPromise;
  }

  function rgbLuma(r, g, b) {
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }

  function isTooltipBg(r, g, b) {
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    return r >= 12 && r <= 42 && g >= 16 && g <= 48 && b >= 18 && b <= 54 && (mx - mn) <= 16;
  }

  function isExactTooltipSlate(r, g, b) {
    return Math.abs(r - 24) <= 10 && Math.abs(g - 29) <= 10 && Math.abs(b - 32) <= 11 && b >= r - 2;
  }

  function sampleBilinearRGB(data, W, H, fx, fy) {
    const x0 = Math.max(0, Math.min(W - 2, Math.floor(fx)));
    const y0 = Math.max(0, Math.min(H - 2, Math.floor(fy)));
    const dx = Math.max(0, Math.min(1, fx - x0));
    const dy = Math.max(0, Math.min(1, fy - y0));
    const i00 = (y0 * W + x0) * 4;
    const i10 = i00 + 4;
    const i01 = i00 + W * 4;
    const i11 = i01 + 4;
    const w00 = (1 - dx) * (1 - dy);
    const w10 = dx * (1 - dy);
    const w01 = (1 - dx) * dy;
    const w11 = dx * dy;
    return [
      data[i00] * w00 + data[i10] * w10 + data[i01] * w01 + data[i11] * w11,
      data[i00 + 1] * w00 + data[i10 + 1] * w10 + data[i01 + 1] * w01 + data[i11 + 1] * w11,
      data[i00 + 2] * w00 + data[i10 + 2] * w10 + data[i01 + 2] * w01 + data[i11 + 2] * w11,
    ];
  }

  function sampleCellFeatures(data, W, H, cx, cy, stepX, stepY, fpGroup, spec, boxFracOverride) {
    const { nx, ny, mask } = fpGroup;
    const M = mask.length;
    const bfx = boxFracOverride || spec.boxFracX;
    const bfy = boxFracOverride ? boxFracOverride * (spec.boxFracY / spec.boxFracX) : spec.boxFracY;
    const boxW = stepX * bfx;
    const boxH = stepY * bfy;
    const xStart = cx - boxW * 0.5;
    const yStart = cy - boxH * 0.5;
    const cellW = boxW / nx;
    const cellH = boxH / ny;

    const rawL = new Float32Array(M);
    const rawRGB = new Float32Array(M * 3);
    const chromas = new Float32Array(M);
    let sumL = 0;
    let sumRGB = 0;
    let sumSat = 0;
    let sumChroma = 0;

    // 2x2 area supersampling inside each mask cell to match LANCZOS-downscaled templates cleanly
    for (let i = 0; i < M; i++) {
      const mx = mask[i][0];
      const my = mask[i][1];
      const bx = xStart + mx * cellW;
      const by = yStart + my * cellH;
      const [r0, g0, b0] = sampleBilinearRGB(data, W, H, bx + cellW * 0.25, by + cellH * 0.25);
      const [r1, g1, b1] = sampleBilinearRGB(data, W, H, bx + cellW * 0.75, by + cellH * 0.25);
      const [r2, g2, b2] = sampleBilinearRGB(data, W, H, bx + cellW * 0.25, by + cellH * 0.75);
      const [r3, g3, b3] = sampleBilinearRGB(data, W, H, bx + cellW * 0.75, by + cellH * 0.75);
      const r = (r0 + r1 + r2 + r3) * 0.25;
      const g = (g0 + g1 + g2 + g3) * 0.25;
      const b = (b0 + b1 + b2 + b3) * 0.25;

      const lum = rgbLuma(r, g, b);
      rawL[i] = lum;
      sumL += lum;
      rawRGB[i] = r;
      rawRGB[M + i] = g;
      rawRGB[2 * M + i] = b;
      sumRGB += r + g + b;

      const hi = Math.max(r, g, b);
      const lo = Math.min(r, g, b);
      const ch = hi - lo;
      chromas[i] = ch;
      sumChroma += ch;
      sumSat += hi > 10 ? ch / hi : 0;
    }

    const meanL = sumL / M;
    let sumSq = 0;
    const vec = new Float32Array(M);
    for (let i = 0; i < M; i++) {
      const d = rawL[i] - meanL;
      vec[i] = d;
      sumSq += d * d;
    }
    const stdL = Math.sqrt(sumSq / M);
    const invNorm = 1 / (Math.sqrt(sumSq) || 1);
    for (let i = 0; i < M; i++) vec[i] *= invNorm;

    const M3 = M * 3;
    const meanRGB = sumRGB / M3;
    let sumSqRGB = 0;
    const rgbVec = new Float32Array(M3);
    for (let i = 0; i < M3; i++) {
      const d = rawRGB[i] - meanRGB;
      rgbVec[i] = d;
      sumSqRGB += d * d;
    }
    const invNormRGB = 1 / (Math.sqrt(sumSqRGB) || 1);
    for (let i = 0; i < M3; i++) rgbVec[i] *= invNormRGB;

    const sortedCh = Array.from(chromas).sort((a, b) => a - b);
    const innerChromaP90 = sortedCh[Math.min(M - 1, Math.floor(M * 0.9))];
    const innerSat = sumSat / M;
    const isColorful = innerChromaP90 >= 12 || innerSat >= 0.08;

    let ringSat = 0;
    let ringWarm = 0;
    let ringLuma = 0;
    if (spec.hasRing) {
      const RING_PTS = 20;
      let ringCnt = 0;
      for (let k = 0; k < RING_PTS; k++) {
        const ang = (k / RING_PTS) * Math.PI * 2;
        const cos = Math.cos(ang);
        const sin = Math.sin(ang);
        for (const rf of [0.39, 0.44]) {
          const px = cx + cos * stepX * rf;
          const py = cy + sin * stepY * rf;
          if (px < 1 || py < 1 || px >= W - 2 || py >= H - 2) continue;
          const [r, g, b] = sampleBilinearRGB(data, W, H, px, py);
          const hi = Math.max(r, g, b);
          const lo = Math.min(r, g, b);
          ringSat += hi > 8 ? (hi - lo) / hi : 0;
          ringWarm += Math.max(0, r - b);
          ringLuma += rgbLuma(r, g, b);
          ringCnt++;
        }
      }
      if (ringCnt > 0) {
        ringSat /= ringCnt;
        ringWarm /= ringCnt;
        ringLuma /= ringCnt;
      }
    }

    return {
      vec,
      rgbVec,
      meanL,
      stdL,
      innerSat,
      innerChroma: sumChroma / M,
      innerChromaP90,
      isColorful,
      ringSat,
      ringWarm,
      ringLuma,
    };
  }

  function scoreFeatAgainstItem(feat, item) {
    const vec = feat.vec;
    const t = item.vec;
    const M = vec.length;
    let dotL = 0;
    for (let i = 0; i < M; i++) dotL += vec[i] * t[i];
    if (feat.isColorful && item.rgbVec && feat.rgbVec) {
      const rv = feat.rgbVec;
      const tr = item.rgbVec;
      const M3 = rv.length;
      let dotRGB = 0;
      for (let i = 0; i < M3; i++) dotRGB += rv[i] * tr[i];
      return 0.40 * dotL + 0.60 * dotRGB;
    }
    return dotL;
  }

  function bestTemplateMatch(feat, fpGroup) {
    const items = fpGroup.items;
    let bestScore = -2;
    let bestIdx = -1;
    let secondScore = -2;
    for (let j = 0; j < items.length; j++) {
      const dot = scoreFeatAgainstItem(feat, items[j]);
      if (dot > bestScore) {
        secondScore = bestScore;
        bestScore = dot;
        bestIdx = j;
      } else if (dot > secondScore) {
        secondScore = dot;
      }
    }
    return { idx: bestIdx, score: bestScore, second: secondScore };
  }

  function findTooltipROIs(data, W, H) {
    const rois = [];
    const seenKeys = new Set();
    const pushRoi = (x, y, w, h, label) => {
      if (w < 180 || h < 64) return;
      const key = `${Math.round(x / 32)}_${Math.round(y / 32)}_${Math.round(w / 32)}_${Math.round(h / 32)}`;
      if (seenKeys.has(key)) return;
      seenKeys.add(key);
      rois.push({ x, y, w, h, label });
    };

    const ds = Math.max(2, Math.round(Math.max(W, H) / 480));
    const dw = Math.floor(W / ds);
    const dh = Math.floor(H / ds);

    // Pass 1: Exact Valve #181d20 slate tooltip box finder
    const slateMask = new Uint8Array(dw * dh);
    const slateRowCnt = new Int32Array(dh);
    for (let y = 0; y < dh; y++) {
      const sy = y * ds;
      let rc = 0;
      for (let x = 0; x < dw; x++) {
        const sx = x * ds;
        const idx = (sy * W + sx) * 4;
        if (isExactTooltipSlate(data[idx], data[idx + 1], data[idx + 2])) {
          slateMask[y * dw + x] = 1;
          rc++;
        }
      }
      slateRowCnt[y] = rc;
    }

    const minSlateW = Math.max(12, Math.floor(160 / ds));
    let bandStart = -1;
    for (let y = 0; y <= dh; y++) {
      const ok = y < dh && slateRowCnt[y] >= minSlateW;
      if (ok && bandStart === -1) bandStart = y;
      if (!ok && bandStart !== -1) {
        const bhPx = (y - bandStart) * ds;
        if (bhPx >= 64) {
          const bandH = y - bandStart;
          let xStart = -1;
          for (let x = 0; x <= dw; x++) {
            let colHits = 0;
            if (x < dw) {
              for (let yy = bandStart; yy < y; yy++) colHits += slateMask[yy * dw + x];
            }
            const xOk = x < dw && colHits >= Math.max(3, bandH * 0.14);
            if (xOk && xStart === -1) xStart = x;
            if (!xOk && xStart !== -1) {
              const bwPx = (x - xStart) * ds;
              if (bwPx >= 180) {
                const pad = ds * 2;
                const rx = Math.max(0, xStart * ds - pad);
                const ry = Math.max(0, bandStart * ds - pad);
                const rw = Math.min(W - rx, bwPx + pad * 2);
                const rh = Math.min(H - ry, bhPx + pad * 2);
                pushRoi(rx, ry, rw, rh, 'slate');
              }
              xStart = -1;
            }
          }
        }
        bandStart = -1;
      }
    }

    // Pass 2: Broad dark-tooltip background detector
    const colSum = new Float32Array(dw);
    const bgMask = new Uint8Array(dw * dh);
    for (let y = 0; y < dh; y++) {
      const sy = y * ds;
      for (let x = 0; x < dw; x++) {
        const sx = x * ds;
        const idx = (sy * W + sx) * 4;
        if (isTooltipBg(data[idx], data[idx + 1], data[idx + 2])) {
          bgMask[y * dw + x] = 1;
          colSum[x]++;
        }
      }
    }

    const activeCols = [];
    let runStart = -1;
    for (let x = 0; x <= dw; x++) {
      const isAct = x < dw && colSum[x] >= Math.max(6, dh * 0.06);
      if (isAct && runStart === -1) runStart = x;
      if (!isAct && runStart !== -1) {
        const len = x - runStart;
        if (len * ds >= 200) activeCols.push([runStart * ds, x * ds]);
        runStart = -1;
      }
    }

    for (const [rx1, rx2] of activeCols) {
      const rw = Math.max(1, Math.floor((rx2 - rx1) / ds));
      let yStart = -1;
      let bestY = null;
      const dx1 = Math.floor(rx1 / ds);
      const dx2 = Math.min(dw, Math.ceil(rx2 / ds));
      for (let y = 0; y <= dh; y++) {
        let cnt = 0;
        if (y < dh) {
          for (let x = dx1; x < dx2; x++) cnt += bgMask[y * dw + x];
        }
        const ok = y < dh && cnt >= rw * 0.20;
        if (ok && yStart === -1) yStart = y;
        if (!ok && yStart !== -1) {
          const hPx = (y - yStart) * ds;
          if (hPx >= 64 && (!bestY || hPx > bestY[1] - bestY[0])) {
            bestY = [yStart * ds, y * ds];
          }
          yStart = -1;
        }
      }
      if (bestY) {
        pushRoi(rx1, bestY[0], rx2 - rx1, bestY[1] - bestY[0], 'tooltip');
      }
    }

    pushRoi(0, 0, W, H, 'full');
    return rois;
  }

  function buildGridCandidates(data, W, H, roi, spec) {
    const { x: rx, y: ry, w: rw, h: rh } = roi;
    const colProf = new Float32Array(rw);
    const rowProf = new Float32Array(rh);

    const sStep = rw * rh > 450000 ? 2 : 1;
    for (let y = 0; y < rh; y += sStep) {
      const sy = ry + y;
      let rAcc = 0;
      for (let x = 0; x < rw; x += sStep) {
        const idx = (sy * W + (rx + x)) * 4;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2];
        const lum = rgbLuma(r, g, b);
        const dev = Math.abs(lum - 28) + (Math.max(r, g, b) - Math.min(r, g, b)) * 0.5;
        colProf[x] += dev;
        rAcc += dev;
      }
      rowProf[y] = rAcc / (rw / sStep);
    }
    const rDenom = rh / sStep;
    for (let x = 0; x < rw; x += sStep) colProf[x] /= rDenom;

    const minP = Math.max(16, Math.floor(Math.min(rw, rh) / 30));
    const maxP = Math.min(130, Math.floor(rw / 3));
    const acScores = [];
    for (let lag = minP; lag <= maxP; lag++) {
      let s = 0, n = 0;
      for (let x = 0; x + lag < rw; x += sStep) {
        s += colProf[x] * colProf[x + lag];
        n++;
      }
      if (n > 10) acScores.push({ lag, val: s / n });
    }

    const pitchSet = new Set();
    const addPitch = (p) => {
      if (p >= 16 && p <= 135 && p <= rw / 2.2) {
        pitchSet.add(Math.round(p * 2) / 2);
      }
    };

    // Analytic Valve CSS priors (both 12-col real client and 13-col layouts!)
    addPitch((H * spec.baseStepX) / 1080);
    addPitch((rw * spec.baseStepX) / 700);
    for (const c of (spec.altCols || [spec.baseCols])) {
      addPitch(rw / c);
      addPitch((rw - 48) / c);
    }
    if (Math.abs(H - 1080) <= 60) addPitch(spec.baseStepX);
    if (Math.abs(H - 1440) <= 80) addPitch((spec.baseStepX * 1440) / 1080);
    if (Math.abs(H - 720) <= 50) addPitch((spec.baseStepX * 720) / 1080);
    if (spec.kind === 'souvenirs') addPitch(52);

    for (let i = 2; i < acScores.length - 2; i++) {
      const c = acScores[i].val;
      if (c > acScores[i - 1].val && c > acScores[i + 1].val && c >= acScores[i - 2].val && c >= acScores[i + 2].val) {
        acScores[i].peak = true;
      }
    }
    const peaks = acScores.filter((a) => a.peak).sort((a, b) => b.val - a.val).slice(0, 4);
    for (const pk of peaks) addPitch(pk.lag);

    const sortedP = Array.from(pitchSet).sort((a, b) => a - b);
    const pitches = [];
    for (const p of sortedP) {
      if (!pitches.length || p - pitches[pitches.length - 1] >= 1.5) pitches.push(p);
    }

    const candidates = [];
    for (const stepX of pitches) {
      const stepY = stepX * spec.aspectY;
      if (stepY < 14 || stepY > rh) continue;

      let bestXPhase = 0, bestXVal = Infinity;
      const pStepX = stepX > 40 ? 2 : 1;
      for (let ph = 0; ph < stepX; ph += pStepX) {
        let sum = 0, cnt = 0;
        for (let x = ph; x < rw; x += stepX) {
          sum += colProf[Math.min(rw - 1, Math.round(x))];
          cnt++;
        }
        if (cnt >= 3 && sum / cnt < bestXVal) { bestXVal = sum / cnt; bestXPhase = ph; }
      }

      let bestYPhase = 0, bestYVal = Infinity;
      const pStepY = stepY > 40 ? 2 : 1;
      for (let ph = 0; ph < stepY; ph += pStepY) {
        let sum = 0, cnt = 0;
        for (let y = ph; y < rh; y += stepY) {
          sum += rowProf[Math.min(rh - 1, Math.round(y))];
          cnt++;
        }
        if (cnt >= 2 && sum / cnt < bestYVal) { bestYVal = sum / cnt; bestYPhase = ph; }
      }

      const cols = [];
      for (let x = bestXPhase; x + stepX * 0.85 <= rw; x += stepX) {
        let energy = 0, n = 0;
        for (let dx = Math.floor(stepX * 0.2); dx < Math.ceil(stepX * 0.8); dx += sStep) {
          if (x + dx < rw) { energy += colProf[Math.round(x + dx)]; n++; }
        }
        if (n > 0 && energy / n > 6.0) cols.push(rx + x + stepX * 0.5);
      }

      const rows = [];
      for (let y = bestYPhase; y + stepY * 0.85 <= rh; y += stepY) {
        let energy = 0, n = 0;
        for (let dy = Math.floor(stepY * 0.2); dy < Math.ceil(stepY * 0.8); dy += sStep) {
          if (y + dy < rh) { energy += rowProf[Math.round(y + dy)]; n++; }
        }
        if (n > 0 && energy / n > 6.0) rows.push(ry + y + stepY * 0.5);
      }

      if (cols.length >= 2 && rows.length >= 1) {
        const maxC = Math.min(42, Math.round((cols[cols.length - 1] - cols[0]) / stepX) + 1);
        const maxR = Math.min(26, Math.round((rows[rows.length - 1] - rows[0]) / stepY) + 1);
        candidates.push({
          step: stepX,
          stepX,
          stepY,
          boxFrac: spec.boxFracX,
          x0: cols[0],
          y0: rows[0],
          nCols: maxC,
          nRows: maxR,
          roiLabel: roi.label,
        });
      }
    }
    return candidates;
  }

  function scoreGridCandidate(data, W, H, cand, fpGroup, spec) {
    const { x0, y0, stepX, stepY, nCols, nRows, boxFrac } = cand;
    const sampleCells = [];
    const rStep = Math.max(1, Math.floor(nRows / 10));
    const cStep = Math.max(1, Math.floor(nCols / 8));
    for (let r = 0; r < nRows && sampleCells.length < 72; r += rStep) {
      for (let c = 0; c < nCols && sampleCells.length < 72; c += cStep) {
        const cx = x0 + c * stepX;
        const cy = y0 + r * stepY;
        if (cx - stepX * 0.45 < 0 || cy - stepY * 0.45 < 0 || cx + stepX * 0.45 >= W || cy + stepY * 0.45 >= H) continue;
        sampleCells.push([cx, cy]);
      }
    }
    if (sampleCells.length < 2) return { score: 0, hits: 0, meanNcc: 0 };

    let goodHits = 0;
    let sumNcc = 0;
    for (const [cx, cy] of sampleCells) {
      const feat = sampleCellFeatures(data, W, H, cx, cy, stepX, stepY, fpGroup, spec, boxFrac);
      if (feat.stdL < 4.0) continue;
      const m = bestTemplateMatch(feat, fpGroup);
      if (m.score >= spec.minNcc + 0.06) {
        goodHits++;
        sumNcc += m.score;
      }
    }
    const meanNcc = goodHits > 0 ? sumNcc / goodHits : 0;
    return {
      score: goodHits * meanNcc * meanNcc,
      hits: goodHits,
      meanNcc,
    };
  }

  function tightenGridToTooltip(data, W, H, cand, fpGroup, spec) {
    const { x0, y0, stepX, stepY, nCols, nRows, boxFrac } = cand;
    const hitRows = new Int32Array(nRows);
    const hitCols = new Int32Array(nCols);
    let totalHits = 0;
    for (let r = 0; r < nRows; r++) {
      const cy = y0 + r * stepY;
      if (cy - stepY * 0.45 < 0 || cy + stepY * 0.45 >= H) continue;
      for (let c = 0; c < nCols; c++) {
        const cx = x0 + c * stepX;
        if (cx - stepX * 0.45 < 0 || cx + stepX * 0.45 >= W) continue;
        const feat = sampleCellFeatures(data, W, H, cx, cy, stepX, stepY, fpGroup, spec, boxFrac);
        if (feat.stdL < 4.0) continue;
        if (bestTemplateMatch(feat, fpGroup).score >= spec.minNcc + 0.08) {
          hitRows[r]++;
          hitCols[c]++;
          totalHits++;
        }
      }
    }
    if (totalHits < 2) return cand;

    let bestC0 = 0, bestC1 = nCols - 1, bestCSum = -1;
    const winW = Math.min(spec.maxCols, nCols);
    for (let c0 = 0; c0 <= nCols - winW; c0++) {
      let s = 0;
      for (let k = 0; k < winW; k++) s += hitCols[c0 + k];
      if (s > bestCSum) { bestCSum = s; bestC0 = c0; bestC1 = c0 + winW - 1; }
    }
    while (bestC0 < bestC1 && hitCols[bestC0] === 0) bestC0++;
    while (bestC1 > bestC0 && hitCols[bestC1] === 0) bestC1--;

    let r0 = 0, r1 = nRows - 1;
    while (r0 < r1 && hitRows[r0] === 0) r0++;
    while (r1 > r0 && hitRows[r1] === 0) r1--;

    return {
      ...cand,
      x0: x0 + bestC0 * stepX,
      y0: y0 + r0 * stepY,
      nCols: bestC1 - bestC0 + 1,
      nRows: r1 - r0 + 1,
    };
  }

  function refineGrid(data, W, H, cand, fpGroup, spec) {
    let best = tightenGridToTooltip(data, W, H, cand, fpGroup, spec);
    let bestScore = scoreGridCandidate(data, W, H, best, fpGroup, spec).score;

    // 1. Sub-pixel (x0, y0) coordinate descent down to 0.5px
    for (const delta of [3, 1, 0.5]) {
      let improved = true;
      for (let iter = 0; iter < 5 && improved; iter++) {
        improved = false;
        for (const [dx, dy] of [[-delta, 0], [delta, 0], [0, -delta], [0, delta]]) {
          const t = { ...best, x0: best.x0 + dx, y0: best.y0 + dy };
          const sc = scoreGridCandidate(data, W, H, t, fpGroup, spec).score;
          if (sc > bestScore + 0.008) {
            best = t;
            bestScore = sc;
            improved = true;
          }
        }
      }
    }

    // 2. Auto-tune boxFrac (0.61 / 0.65 / 0.72) so both real 34px circles and 37px captures lock cleanly
    const tuneBoxFrac = () => {
      if (!Array.isArray(spec.boxFracCands) || spec.boxFracCands.length <= 1) return;
      for (const bf of spec.boxFracCands) {
        if (Math.abs(bf - (best.boxFrac || spec.boxFracX)) < 0.01) continue;
        const t = { ...best, boxFrac: bf };
        const sc = scoreGridCandidate(data, W, H, t, fpGroup, spec).score;
        if (sc > bestScore + 0.02) {
          best = t;
          bestScore = sc;
        }
      }
    };
    tuneBoxFrac();

    // 3. Center-anchored joint + independent sub-pixel stepX & stepY tuning (prevents 15-row drift at 720p/1080p/1440p/4K!)
    const coarseSteps = best.stepX >= 58 ? [-1.0, -0.5, 0.5, 1.0] : [-0.5, 0.5];
    for (const ds of [...coarseSteps, -0.25, 0.25, -0.1, 0.1]) {
      const cxShift = -ds * (best.nCols - 1) * 0.5;
      const cyShift = -ds * spec.aspectY * (best.nRows - 1) * 0.5;
      const tb = { ...best, x0: best.x0 + cxShift, y0: best.y0 + cyShift, step: best.stepX + ds, stepX: best.stepX + ds, stepY: best.stepY + ds * spec.aspectY };
      const scb = scoreGridCandidate(data, W, H, tb, fpGroup, spec).score;
      if (scb > bestScore + 0.015) { best = tb; bestScore = scb; }
      const tx = { ...best, x0: best.x0 - ds * (best.nCols - 1) * 0.5, step: best.stepX + ds, stepX: best.stepX + ds };
      const scx = scoreGridCandidate(data, W, H, tx, fpGroup, spec).score;
      if (scx > bestScore + 0.015) { best = tx; bestScore = scx; }
      const ty = { ...best, y0: best.y0 - ds * (best.nRows - 1) * 0.5, stepY: best.stepY + ds };
      const scy = scoreGridCandidate(data, W, H, ty, fpGroup, spec).score;
      if (scy > bestScore + 0.015) { best = ty; bestScore = scy; }
    }
    tuneBoxFrac();

    // 4. Final fine (x0, y0) re-centering after step/boxFrac tuning
    for (const [dx, dy] of [[-0.5, 0], [0.5, 0], [0, -0.5], [0, 0.5]]) {
      const t = { ...best, x0: best.x0 + dx, y0: best.y0 + dy };
      const sc = scoreGridCandidate(data, W, H, t, fpGroup, spec).score;
      if (sc > bestScore + 0.008) { best = t; bestScore = sc; }
    }

    const expandDir = (dRow, dCol) => {
      for (let k = 0; k < 4; k++) {
        const testRow = dRow < 0 ? -1 : dRow > 0 ? best.nRows : null;
        const testCol = dCol < 0 ? -1 : dCol > 0 ? best.nCols : null;
        let hits = 0;
        if (testRow !== null) {
          if (best.nRows >= spec.maxRows) break;
          const cy = best.y0 + testRow * best.stepY;
          if (cy - best.stepY * 0.45 < 0 || cy + best.stepY * 0.45 >= H) break;
          for (let c = 0; c < best.nCols; c++) {
            const cx = best.x0 + c * best.stepX;
            if (cx - best.stepX * 0.45 < 0 || cx + best.stepX * 0.45 >= W) continue;
            const feat = sampleCellFeatures(data, W, H, cx, cy, best.stepX, best.stepY, fpGroup, spec, best.boxFrac);
            if (feat.stdL >= 4.0 && bestTemplateMatch(feat, fpGroup).score >= spec.minNcc + 0.10) hits++;
          }
          const minNeeded = dRow > 0 ? 1 : 2;
          if (hits >= minNeeded) {
            if (dRow < 0) { best.y0 -= best.stepY; best.nRows++; }
            else { best.nRows++; }
          } else break;
        } else if (testCol !== null) {
          if (best.nCols >= spec.maxCols) break;
          const cx = best.x0 + testCol * best.stepX;
          if (cx - best.stepX * 0.45 < 0 || cx + best.stepX * 0.45 >= W) break;
          for (let r = 0; r < best.nRows; r++) {
            const cy = best.y0 + r * best.stepY;
            if (cy - best.stepY * 0.45 < 0 || cy + best.stepY * 0.45 >= H) continue;
            const feat = sampleCellFeatures(data, W, H, cx, cy, best.stepX, best.stepY, fpGroup, spec, best.boxFrac);
            if (feat.stdL >= 4.0 && bestTemplateMatch(feat, fpGroup).score >= spec.minNcc + 0.10) hits++;
          }
          if (hits >= 2) {
            if (dCol < 0) { best.x0 -= best.stepX; best.nCols++; }
            else { best.nCols++; }
          } else break;
        }
      }
    };
    expandDir(-1, 0);
    expandDir(1, 0);
    expandDir(0, -1);
    expandDir(0, 1);

    return best;
  }

  function computeAdaptiveThreshold(scores, hasRing) {
    // For souvenirs: colorScore = innerChromaP90/20 + innerSat*3.5
    // Grayscale missing icons: <= 0.25; full-color collected icons: >= 1.50 (massive 6x gap!)
    const DEFAULT_TH = hasRing ? 0.65 : 0.72;
    if (scores.length < 5) return DEFAULT_TH;
    const sorted = scores.slice().sort((a, b) => a - b);
    const lo = sorted[Math.floor(sorted.length * 0.05)];
    const hi = sorted[Math.floor(sorted.length * 0.95)];
    if (hi - lo < 0.50) return DEFAULT_TH;

    let bestVar = -1;
    let bestTh = DEFAULT_TH;
    const minTh = Math.max(hasRing ? 0.35 : 0.45, lo + 0.12);
    const maxTh = Math.min(hasRing ? 1.25 : 1.00, hi - 0.12);
    if (minTh >= maxTh) return DEFAULT_TH;
    for (let th = minTh; th <= maxTh; th += 0.025) {
      let w0 = 0, s0 = 0, w1 = 0, s1 = 0;
      for (const v of sorted) {
        if (v < th) { w0++; s0 += v; }
        else { w1++; s1 += v; }
      }
      if (w0 < 1 || w1 < 1) continue;
      const m0 = s0 / w0;
      const m1 = s1 / w1;
      const between = (w0 / sorted.length) * (w1 / sorted.length) * (m1 - m0) * (m1 - m0);
      if (between > bestVar) {
        bestVar = between;
        bestTh = th;
      }
    }
    return bestTh;
  }

  function buildClientOrderMaps(itemsById) {
    const allIds = Object.keys(itemsById);
    const entries = (typeof window !== 'undefined' && window.DC && window.DC.entryById) || {};

    const makeRankMap = (sortedIds) => {
      const m = {};
      for (let i = 0; i < sortedIds.length; i++) m[sortedIds[i]] = i;
      return m;
    };

    const maps = [
      {
        name: 'enOrd',
        rank: Object.fromEntries(allIds.map((id) => [id, itemsById[id].enOrd])),
      },
      {
        name: 'idOrd',
        rank: makeRankMap(allIds.slice().sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))),
      },
    ];

    // If catalog Chinese titles are loaded, also test Chinese UTF-16/UTF-8 codepoint & Pinyin orders!
    const hasZh = allIds.some((id) => entries[id] && entries[id].title);
    if (hasZh) {
      const zhOf = (id) => String((entries[id] && (entries[id].title || entries[id].en)) || id).trim();
      maps.push({
        name: 'zhUtf16',
        rank: makeRankMap(allIds.slice().sort((a, b) => {
          const za = zhOf(a), zb = zhOf(b);
          return za < zb ? -1 : za > zb ? 1 : (a < b ? -1 : 1);
        })),
      });
      maps.push({
        name: 'zhPinyin',
        rank: makeRankMap(allIds.slice().sort((a, b) => zhOf(a).localeCompare(zhOf(b), 'zh-CN'))),
      });
    }
    return maps;
  }

  function resolveIdenticalPairsByOrder(matched, itemsById) {
    const ambiguousPairs = [];
    if (matched.length < 10) return ambiguousPairs;

    const colBlock = matched.filter((m) => m.collected);
    const misBlock = matched.filter((m) => !m.collected);
    const entries = (typeof window !== 'undefined' && window.DC && window.DC.entryById) || {};

    const orderMaps = buildClientOrderMaps(itemsById);
    const monoRatio = (block, rankMap) => {
      if (block.length < 4) return 0;
      let mono = 0;
      for (let i = 0; i < block.length - 1; i++) {
        const ra = rankMap[block[i].id];
        const rb = rankMap[block[i + 1].id];
        if (ra !== undefined && rb !== undefined && ra < rb) mono++;
      }
      return mono / (block.length - 1);
    };

    // Auto-detect which client sort order best matches the screenshot (English / Chinese / Internal ID)
    let bestMap = orderMaps[0];
    let bestScore = -1;
    for (const om of orderMaps) {
      const wCol = colBlock.length >= 6 ? colBlock.length : 0;
      const wMis = misBlock.length >= 6 ? misBlock.length : 0;
      const totW = wCol + wMis;
      if (totW <= 0) continue;
      const sc = (monoRatio(colBlock, om.rank) * wCol + monoRatio(misBlock, om.rank) * wMis) / totW;
      if (sc > bestScore) {
        bestScore = sc;
        bestMap = om;
      }
    }

    const rank = bestMap.rank;
    const colSorted = colBlock.length >= 6 && monoRatio(colBlock, rank) >= 0.85;
    const misSorted = misBlock.length >= 4 && monoRatio(misBlock, rank) >= 0.85;

    // Case 1: Both icons in the same block (both collected OR both missing)
    const fixSameBlock = (block, isBlkSorted) => {
      if (!isBlkSorted) return;
      const posById = {};
      for (let i = 0; i < block.length; i++) posById[block[i].id] = i;
      for (const [idA, idB] of IDENTICAL_PAIRS) {
        const iA = posById[idA];
        const iB = posById[idB];
        if (iA !== undefined && iB !== undefined) {
          const rA = rank[idA];
          const rB = rank[idB];
          if (rA !== undefined && rB !== undefined && (iA < iB) !== (rA < rB)) {
            block[iA].id = idB;
            block[iB].id = idA;
            posById[idA] = iB;
            posById[idB] = iA;
          }
        }
      }
    };
    fixSameBlock(colBlock, colSorted);
    fixSameBlock(misBlock, misSorted);

    // Case 2: One is collected, the other is missing — works even when misBlock has only 1..5 items!
    const neighborFit = (block, idx, candidateId) => {
      const rCand = rank[candidateId];
      if (rCand === undefined) return 0;
      let score = 0;
      if (idx > 0) {
        const rPrev = rank[block[idx - 1].id];
        if (rPrev !== undefined && rPrev < rCand) score++;
      }
      if (idx < block.length - 1) {
        const rNext = rank[block[idx + 1].id];
        if (rNext !== undefined && rCand < rNext) score++;
      }
      return score;
    };

    const colFrac = colBlock.length / Math.max(1, matched.length);
    for (const [idA, idB] of IDENTICAL_PAIRS) {
      let cCell = colBlock.find((m) => m.id === idA || m.id === idB);
      let mCell = misBlock.find((m) => m.id === idA || m.id === idB);
      if (!cCell || !mCell || cCell.id === mCell.id) continue;

      const cIdx = colBlock.indexOf(cCell);
      const mIdx = misBlock.indexOf(mCell);
      const curColId = cCell.id;
      const curMisId = mCell.id;

      let curFit = 0;
      let swapFit = 0;
      if (colSorted) {
        curFit += neighborFit(colBlock, cIdx, curColId);
        swapFit += neighborFit(colBlock, cIdx, curMisId);
      }
      if (misSorted) {
        curFit += neighborFit(misBlock, mIdx, curMisId);
        swapFit += neighborFit(misBlock, mIdx, curColId);
      }

      if (swapFit > curFit) {
        cCell.id = curMisId;
        mCell.id = curColId;
      } else if (swapFit === curFit) {
        // Truly tied (e.g. byte-identical icons that are ALSO adjacent in Chinese sort order: 爆炸性军械 #95 & 爆炸靴 #96!).
        // Smart prior: universal souvenir (hero==='') is much more common than single-hero exclusive (e.g. Techies-only),
        // so when player has >=40% collected, default the universal one to Collected & exclusive to Missing, AND flag 1-click swap!
        const eCol = entries[cCell.id];
        const eMis = entries[mCell.id];
        const colIsExcl = Boolean(eCol && eCol.hero);
        const misIsExcl = Boolean(eMis && eMis.hero);
        if (colFrac >= 0.40 && colIsExcl && !misIsExcl) {
          cCell.id = curMisId;
          mCell.id = curColId;
        }
        ambiguousPairs.push({
          idA,
          idB,
          ownedId: cCell.id,
          missingId: mCell.id,
          orderUsed: bestMap.name,
        });
      }
    }
    return ambiguousPairs;
  }

  function runScanForKind(imgData, W, H, rois, fpGroup, spec) {
    if (!fpGroup || !fpGroup.items || !fpGroup.items.length) return null;
    let bestCand = null;
    let bestEval = { score: 0, hits: 0, meanNcc: 0 };

    for (const roi of rois) {
      const cands = buildGridCandidates(imgData, W, H, roi, spec);
      for (const c of cands) {
        const ev = scoreGridCandidate(imgData, W, H, c, fpGroup, spec);
        if (ev.score > bestEval.score) {
          bestEval = ev;
          bestCand = c;
        }
      }
    }
    if (!bestCand || bestEval.hits < 2) return null;

    const grid = refineGrid(imgData, W, H, bestCand, fpGroup, spec);
    const cellFeats = [];
    const pairs = [];
    const items = fpGroup.items;
    const itemsById = {};
    for (const it of items) itemsById[it.id] = it;

    const scoreMatrix = [];
    for (let r = 0; r < grid.nRows; r++) {
      for (let c = 0; c < grid.nCols; c++) {
        const cx = grid.x0 + c * grid.stepX;
        const cy = grid.y0 + r * grid.stepY;
        if (cx - grid.stepX * 0.45 < 0 || cy - grid.stepY * 0.45 < 0 || cx + grid.stepX * 0.45 >= W || cy + grid.stepY * 0.45 >= H) {
          continue;
        }
        const feat = sampleCellFeatures(imgData, W, H, cx, cy, grid.stepX, grid.stepY, fpGroup, spec, grid.boxFrac);
        if (feat.stdL < 4.0) continue;

        const cellIdx = cellFeats.length;
        cellFeats.push({ r, c, cx, cy, feat });

        const rowScores = new Float32Array(items.length);
        const top = [];
        for (let j = 0; j < items.length; j++) {
          const dot = scoreFeatAgainstItem(feat, items[j]);
          rowScores[j] = dot;
          if (dot >= spec.minNcc - 0.04) top.push({ j, score: dot });
        }
        scoreMatrix.push(rowScores);
        top.sort((a, b) => b.score - a.score);
        for (let k = 0; k < Math.min(8, top.length); k++) {
          pairs.push({ cellIdx, itemIdx: top[k].j, score: top[k].score });
        }
      }
    }

    pairs.sort((a, b) => b.score - a.score);

    const usedCells = new Set();
    const usedItems = new Set();
    const matched = [];
    let confSum = 0;

    const pushMatch = (cellIdx, itemIdx, score) => {
      usedCells.add(cellIdx);
      usedItems.add(itemIdx);
      const cf = cellFeats[cellIdx];
      const tmpl = items[itemIdx];
      const f = cf.feat;
      const lumaRatio = f.meanL / Math.max(22, tmpl.l);

      // For souvenirs: pure color presence (chroma p90 + saturation) separates full-color collected
      // from CSS-grayscale uncollected by ~8x with ZERO overlap and ZERO lumaRatio false positives!
      const earnedScore = spec.hasRing
        ? (f.innerChromaP90 / 20) + f.innerSat * 3.5 + Math.max(0, f.ringWarm / 45) * 0.4
        : f.innerSat * 2.2 + Math.min(1.5, Math.max(0, (lumaRatio - 0.52) * 2.2));

      confSum += score;
      matched.push({
        id: tmpl.id,
        r: cf.r,
        c: cf.c,
        cx: cf.cx,
        cy: cf.cy,
        step: grid.stepX,
        stepX: grid.stepX,
        stepY: grid.stepY,
        confidence: Number(score.toFixed(3)),
        earnedScore: Number(earnedScore.toFixed(3)),
        chromaP90: Number(f.innerChromaP90.toFixed(1)),
        innerSat: Number(f.innerSat.toFixed(3)),
        lumaRatio: Number(lumaRatio.toFixed(2)),
        collected: false,
      });
    };

    // Pass 1: High-confidence greedy 1-to-1 assignment
    for (const p of pairs) {
      if (usedCells.has(p.cellIdx) || usedItems.has(p.itemIdx)) continue;
      if (p.score < spec.minNcc) continue;
      pushMatch(p.cellIdx, p.itemIdx, p.score);
    }

    // Pass 2: Rescue remaining valid icon cells inside a full/near-full grid (e.g. Curse Whistle / dim icons)
    // Only consider cells that lie inside an already-populated row (not empty padding past the last icon!)
    if (spec.kind === 'souvenirs' && matched.length >= 120 && usedItems.size < items.length) {
      const rowMaxCol = {};
      for (const m of matched) {
        if (rowMaxCol[m.r] === undefined || m.c > rowMaxCol[m.r]) rowMaxCol[m.r] = m.c;
      }
      const rescuePairs = [];
      for (let ci = 0; ci < cellFeats.length; ci++) {
        if (usedCells.has(ci)) continue;
        const cf = cellFeats[ci];
        const rMax = rowMaxCol[cf.r];
        if (rMax === undefined) continue;
        // Must be inside the row span or the very next cell if row isn't full yet
        if (cf.r === grid.nRows - 1 && cf.c > rMax + 1) continue;
        const rowSc = scoreMatrix[ci];
        for (let j = 0; j < items.length; j++) {
          if (usedItems.has(j)) continue;
          if (rowSc[j] >= 0.22) {
            rescuePairs.push({ cellIdx: ci, itemIdx: j, score: rowSc[j] });
          }
        }
      }
      rescuePairs.sort((a, b) => b.score - a.score);
      for (const p of rescuePairs) {
        if (usedCells.has(p.cellIdx) || usedItems.has(p.itemIdx)) continue;
        pushMatch(p.cellIdx, p.itemIdx, p.score);
      }
    }

    if (matched.length < 2) return null;

    const th = computeAdaptiveThreshold(matched.map((m) => m.earnedScore), spec.hasRing);
    let collectedCount = 0;
    let missingCount = 0;
    for (const m of matched) {
      if (spec.hasRing) {
        // Hard guard against grayscale false positives & pale-color false negatives
        if (m.chromaP90 < 8 && m.innerSat < 0.045) m.collected = false;
        else if (m.chromaP90 >= 16 && m.innerSat >= 0.09) m.collected = true;
        else m.collected = m.earnedScore >= th;
      } else {
        m.collected = m.earnedScore >= th;
      }
      if (m.collected) collectedCount++;
      else missingCount++;
    }
    matched.sort((a, b) => (a.r !== b.r ? a.r - b.r : a.c - b.c));

    let ambiguousPairs = [];
    if (spec.kind === 'souvenirs') {
      ambiguousPairs = resolveIdenticalPairsByOrder(matched, itemsById);
    }

    const padX = Math.round(grid.stepX * 0.75);
    const padY = Math.round(grid.stepY * 0.75);
    let minX = W, minY = H, maxX = 0, maxY = 0;
    for (const m of matched) {
      if (m.cx - padX < minX) minX = Math.max(0, Math.floor(m.cx - padX));
      if (m.cy - padY < minY) minY = Math.max(0, Math.floor(m.cy - padY));
      if (m.cx + padX > maxX) maxX = Math.min(W, Math.ceil(m.cx + padX));
      if (m.cy + padY > maxY) maxY = Math.min(H, Math.ceil(m.cy + padY));
    }

    const meanConf = confSum / matched.length;
    const coverage = matched.length / items.length;
    const qualityScore = meanConf * meanConf * (0.4 + Math.min(1.0, coverage) * 1.2) * Math.log2(matched.length + 1);

    return {
      ok: true,
      kind: spec.kind,
      qualityScore,
      meanConf: Number(meanConf.toFixed(3)),
      width: W,
      height: H,
      crop: { x: minX, y: minY, w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY) },
      grid,
      threshold: Number(th.toFixed(3)),
      totalDetected: matched.length,
      totalPool: items.length,
      collectedCount,
      missingCount,
      ambiguousPairs,
      cells: matched,
    };
  }

  async function scanAchievementImage(imgOrCanvas, requestedKind = 'auto') {
    const t0 = performance.now();
    const atlas = await loadFingerprints();

    const srcW = imgOrCanvas.naturalWidth || imgOrCanvas.width;
    const srcH = imgOrCanvas.naturalHeight || imgOrCanvas.height;
    if (!srcW || !srcH) throw new Error('Invalid image dimensions');

    const scale = srcW > 1920 ? 1920 / srcW : 1;
    const W = Math.round(srcW * scale);
    const H = Math.round(srcH * scale);

    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(imgOrCanvas, 0, 0, W, H);
    const imgData = ctx.getImageData(0, 0, W, H).data;
    const rois = findTooltipROIs(imgData, W, H);

    const kindsToTry = requestedKind && requestedKind !== 'auto' && SPECS[requestedKind]
      ? [requestedKind]
      : ['souvenirs', 'antiques', 'heroes'];

    let best = null;
    for (const k of kindsToTry) {
      const res = runScanForKind(imgData, W, H, rois, atlas[k], SPECS[k]);
      if (res && (!best || res.qualityScore > best.qualityScore)) {
        best = res;
      }
    }

    if (!best) {
      return {
        ok: false,
        reason: 'no_grid_detected',
        elapsedMs: Math.round(performance.now() - t0),
        width: W,
        height: H,
        cells: [],
      };
    }

    best.elapsedMs = Math.round(performance.now() - t0);
    best.sourceCanvas = cv;
    return best;
  }

  window.MidwaySouvenirScanner = {
    loadFingerprints,
    scanAchievementImage,
    scanSouvenirImage: (img) => scanAchievementImage(img, 'auto'),
  };
})();
