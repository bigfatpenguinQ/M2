/* ============================================================================
 * Midway of Madness — Client-Side Souvenir Screenshot Scanner (100% Local CV)
 * Detects Dota 2's "Collect every souvenir" achievement tooltip grid across
 * any resolution/crop, identifies all 184 souvenirs via 12x12 circular NCC,
 * and classifies Collected (.Earned) vs Missing using Valve's exact medallion
 * ring & brightness/saturation cues.
 * ============================================================================ */
(function () {
  'use strict';

  const FP_URL = 'data/souvenir_fingerprints.json?v=451';
  let _fpPromise = null;
  let _fpData = null;

  function loadFingerprints() {
    if (_fpData) return Promise.resolve(_fpData);
    if (!_fpPromise) {
      _fpPromise = fetch(FP_URL)
        .then((r) => {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then((raw) => {
          const items = (raw.items || []).map((it) => {
            const arr = new Float32Array(it.fp.length);
            let sumSq = 0;
            for (let i = 0; i < it.fp.length; i++) {
              arr[i] = it.fp[i];
              sumSq += arr[i] * arr[i];
            }
            const inv = 1 / (Math.sqrt(sumSq) || 1);
            for (let i = 0; i < arr.length; i++) arr[i] *= inv;
            return { id: it.id, ord: it.ord, l: it.l, s: it.s, vec: arr };
          });
          _fpData = { n: raw.n || 12, mask: raw.mask || [], items };
          return _fpData;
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
    // Valve #181d20 = rgb(24, 29, 32) with tolerance for compression/gamma
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    return r >= 10 && r <= 54 && g >= 12 && g <= 60 && b >= 14 && b <= 68 && (mx - mn) <= 22;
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

  // Extract 12x12 circularly-masked normalized luma vector + color stats for one cell center (cx, cy) & pitch `step`
  function sampleCellFeatures(data, W, H, cx, cy, step, fpData) {
    const N = fpData.n;
    const mask = fpData.mask;
    const M = mask.length;
    // Valve CSS: icon is 36px inside 52px pitch => diameter = 36/52 = 0.6923 * step
    // Mask already has r <= 0.42 of N, so mapping full N onto 0.72 * step stays cleanly inside the 2px black border!
    const iconBox = step * 0.72;
    const xStart = cx - iconBox * 0.5;
    const yStart = cy - iconBox * 0.5;

    const rawL = new Float32Array(M);
    let sumL = 0;
    let sumSat = 0;
    let sumChroma = 0;

    for (let i = 0; i < M; i++) {
      const mx = mask[i][0];
      const my = mask[i][1];
      const px = xStart + ((mx + 0.5) / N) * iconBox;
      const py = yStart + ((my + 0.5) / N) * iconBox;
      const [r, g, b] = sampleBilinearRGB(data, W, H, px, py);
      const lum = rgbLuma(r, g, b);
      rawL[i] = lum;
      sumL += lum;
      const hi = Math.max(r, g, b);
      const lo = Math.min(r, g, b);
      sumChroma += (hi - lo);
      sumSat += hi > 8 ? (hi - lo) / hi : 0;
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

    // Sample outer medallion ring (Valve .SouvenirIconBackground: radius 0.375..0.465 * step)
    // Uncollected: saturation=0, brightness=0.4 (neutral dark gray)
    // Collected (.Earned): warm golden ring (R > B, bright & saturated)
    const RING_PTS = 24;
    let ringSat = 0;
    let ringWarm = 0;
    let ringLuma = 0;
    let ringCnt = 0;
    for (let k = 0; k < RING_PTS; k++) {
      const ang = (k / RING_PTS) * Math.PI * 2;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      for (const rf of [0.39, 0.44]) {
        const px = cx + cos * step * rf;
        const py = cy + sin * step * rf;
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

    return {
      vec,
      meanL,
      stdL,
      innerSat: sumSat / M,
      innerChroma: sumChroma / M,
      ringSat,
      ringWarm,
      ringLuma,
    };
  }

  function bestTemplateMatch(vec, fpData) {
    const items = fpData.items;
    const M = vec.length;
    let bestScore = -2;
    let bestIdx = -1;
    let secondScore = -2;
    for (let j = 0; j < items.length; j++) {
      const t = items[j].vec;
      let dot = 0;
      for (let i = 0; i < M; i++) dot += vec[i] * t[i];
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

  // Locate candidate dark tooltip rectangles inside a full-screen or windowed screenshot
  function findTooltipROIs(data, W, H) {
    const rois = [];
    // Downsample by 4x for instant ROI scan
    const ds = Math.max(2, Math.round(Math.max(W, H) / 480));
    const dw = Math.floor(W / ds);
    const dh = Math.floor(H / ds);

    // Integral image of tooltip-background-like pixels
    const colSum = new Float32Array(dw);
    const rowSum = new Float32Array(dh);
    const bgMask = new Uint8Array(dw * dh);

    for (let y = 0; y < dh; y++) {
      const sy = y * ds;
      for (let x = 0; x < dw; x++) {
        const sx = x * ds;
        const idx = (sy * W + sx) * 4;
        if (isTooltipBg(data[idx], data[idx + 1], data[idx + 2])) {
          bgMask[y * dw + x] = 1;
          colSum[x]++;
          rowSum[y]++;
        }
      }
    }

    // Find contiguous horizontal bands with tooltip-bg border lines (every tooltip has solid #181d20 top/left/right margins)
    // Look for runs of columns where >= 18% of pixels are tooltip-bg, or search sliding windows of expected tooltip widths!
    const expectedTipW = Math.round((700 / 1080) * H);
    const tryWidths = [];
    if (expectedTipW >= 180 && expectedTipW <= W * 0.96) tryWidths.push(expectedTipW);
    if (W >= 420 && Math.abs(W - expectedTipW) > 80) tryWidths.push(Math.round(W * 0.55), Math.round(W * 0.36));

    // Connected-box heuristic: find horizontal span with high density of #181d20 dark pixels
    const activeCols = [];
    let runStart = -1;
    for (let x = 0; x <= dw; x++) {
      const isAct = x < dw && colSum[x] >= Math.max(12, dh * 0.14);
      if (isAct && runStart === -1) runStart = x;
      if (!isAct && runStart !== -1) {
        const len = x - runStart;
        if (len * ds >= 220) activeCols.push([runStart * ds, x * ds]);
        runStart = -1;
      }
    }

    for (const [rx1, rx2] of activeCols) {
      // Within [rx1, rx2], find vertical span where >= 25% of row pixels are tooltip-bg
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
        const ok = y < dh && cnt >= rw * 0.22;
        if (ok && yStart === -1) yStart = y;
        if (!ok && yStart !== -1) {
          const hPx = (y - yStart) * ds;
          if (hPx >= 120 && (!bestY || hPx > bestY[1] - bestY[0])) {
            bestY = [yStart * ds, y * ds];
          }
          yStart = -1;
        }
      }
      if (bestY) {
        rois.push({ x: rx1, y: bestY[0], w: rx2 - rx1, h: bestY[1] - bestY[0], label: 'tooltip' });
      }
    }

    // Always include full-image ROI (for tight crops of the tooltip!)
    rois.push({ x: 0, y: 0, w: W, h: H, label: 'full' });
    return rois;
  }

  // Estimate candidate tile pitch `step` & phase `(x0, y0)` inside an ROI
  function buildGridCandidates(data, W, H, roi) {
    const { x: rx, y: ry, w: rw, h: rh } = roi;
    // Compute 1D vertical & horizontal luma-variation projections
    const colProf = new Float32Array(rw);
    const rowProf = new Float32Array(rh);

    // Sample every 2nd pixel for speed
    const sStep = rw * rh > 450000 ? 2 : 1;
    for (let y = 0; y < rh; y += sStep) {
      const sy = ry + y;
      let rAcc = 0;
      for (let x = 0; x < rw; x += sStep) {
        const idx = (sy * W + (rx + x)) * 4;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2];
        const lum = rgbLuma(r, g, b);
        // Contrast above tooltip bg (#181d20 ~ luma 28)
        const dev = Math.abs(lum - 28) + (Math.max(r, g, b) - Math.min(r, g, b)) * 0.5;
        colProf[x] += dev;
        rAcc += dev;
      }
      rowProf[y] = rAcc / (rw / sStep);
    }
    const rDenom = rh / sStep;
    for (let x = 0; x < rw; x += sStep) colProf[x] /= rDenom;

    // Autocorrelation on colProf to find periodic tile pitch
    const minP = Math.max(18, Math.floor(Math.min(rw, rh) / 28));
    const maxP = Math.min(130, Math.floor(rw / 3.5));
    const acScores = [];
    for (let lag = minP; lag <= maxP; lag++) {
      let s = 0;
      let n = 0;
      for (let x = 0; x + lag < rw; x += sStep) {
        s += colProf[x] * colProf[x + lag];
        n++;
      }
      if (n > 10) acScores.push({ lag, val: s / n });
    }

    // Collect local maxima from autocorrelation + analytic Valve CSS priors!
    const pitchSet = new Set();
    const addPitch = (p) => {
      if (p >= 18 && p <= 135 && p <= rw / 2.5) {
        pitchSet.add(Math.round(p * 2) / 2);
      }
    };
    // Analytic Valve priors:
    // 1) Full screen height H => step = H * 52 / 1080
    addPitch((H * 52) / 1080);
    // 2) Full tooltip ROI width rw => 700px wide, 52px pitch => rw * 52 / 700
    addPitch((rw * 52) / 700);
    // 3) Tightly cropped 13-column grid => rw / 13
    addPitch(rw / 13);
    // 4) 1080p / 1440p / 720p exact pitches
    if (Math.abs(H - 1080) <= 60) addPitch(52);
    if (Math.abs(H - 1440) <= 80) addPitch(69.33);
    if (Math.abs(H - 720) <= 50) addPitch(34.67);

    // Top local peaks of autocorrelation
    for (let i = 2; i < acScores.length - 2; i++) {
      const c = acScores[i].val;
      if (c > acScores[i - 1].val && c > acScores[i + 1].val && c >= acScores[i - 2].val && c >= acScores[i + 2].val) {
        // Keep only strong peaks
        acScores[i].peak = true;
      }
    }
    const peaks = acScores.filter((a) => a.peak).sort((a, b) => b.val - a.val).slice(0, 5);
    for (const pk of peaks) addPitch(pk.lag);

    // Deduplicate pitches within 1.5px
    const sortedP = Array.from(pitchSet).sort((a, b) => a - b);
    const pitches = [];
    for (const p of sortedP) {
      if (!pitches.length || p - pitches[pitches.length - 1] >= 1.5) pitches.push(p);
    }

    const candidates = [];
    for (const step of pitches) {
      // Find phase xPhase in [0, step) where periodic cell borders sit in dark valleys of colProf!
      let bestXPhase = 0;
      let bestXVal = Infinity;
      const phaseStep = step > 40 ? 2 : 1;
      for (let ph = 0; ph < step; ph += phaseStep) {
        let sum = 0, cnt = 0;
        for (let x = ph; x < rw; x += step) {
          const xi = Math.min(rw - 1, Math.round(x));
          sum += colProf[xi];
          cnt++;
        }
        if (cnt >= 3 && sum / cnt < bestXVal) {
          bestXVal = sum / cnt;
          bestXPhase = ph;
        }
      }

      let bestYPhase = 0;
      let bestYVal = Infinity;
      for (let ph = 0; ph < step; ph += phaseStep) {
        let sum = 0, cnt = 0;
        for (let y = ph; y < rh; y += step) {
          const yi = Math.min(rh - 1, Math.round(y));
          sum += rowProf[yi];
          cnt++;
        }
        if (cnt >= 2 && sum / cnt < bestYVal) {
          bestYVal = sum / cnt;
          bestYPhase = ph;
        }
      }

      // Compute active columns & rows that actually contain bright/textured tiles
      const cols = [];
      for (let x = bestXPhase; x + step * 0.85 <= rw; x += step) {
        let energy = 0, n = 0;
        for (let dx = Math.floor(step * 0.2); dx < Math.ceil(step * 0.8); dx += sStep) {
          if (x + dx < rw) { energy += colProf[Math.round(x + dx)]; n++; }
        }
        if (n > 0 && energy / n > 6.5) cols.push(rx + x + step * 0.5);
      }

      const rows = [];
      for (let y = bestYPhase; y + step * 0.85 <= rh; y += step) {
        let energy = 0, n = 0;
        for (let dy = Math.floor(step * 0.2); dy < Math.ceil(step * 0.8); dy += sStep) {
          if (y + dy < rh) { energy += rowProf[Math.round(y + dy)]; n++; }
        }
        if (n > 0 && energy / n > 6.5) rows.push(ry + y + step * 0.5);
      }

      if (cols.length >= 2 && rows.length >= 1) {
        // When ROI is wider than 14 columns (e.g. fullscreen 1920x1080), keep full grid span
        // so scoreGridCandidate / tight-cluster extraction finds the actual 13-col tooltip anywhere on screen!
        const maxC = Math.min(40, Math.round((cols[cols.length - 1] - cols[0]) / step) + 1);
        const maxR = Math.min(26, Math.round((rows[rows.length - 1] - rows[0]) / step) + 1);
        candidates.push({
          step,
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

  // Evaluate how strongly a candidate grid aligns with real souvenir icons (sample up to 24 cells)
  function scoreGridCandidate(data, W, H, cand, fpData) {
    const { x0, y0, step, nCols, nRows } = cand;
    const sampleCells = [];
    const rStep = Math.max(1, Math.floor(nRows / 5));
    const cStep = Math.max(1, Math.floor(nCols / 6));
    for (let r = 0; r < nRows && sampleCells.length < 28; r += rStep) {
      for (let c = 0; c < nCols && sampleCells.length < 28; c += cStep) {
        const cx = x0 + c * step;
        const cy = y0 + r * step;
        if (cx - step * 0.45 < 0 || cy - step * 0.45 < 0 || cx + step * 0.45 >= W || cy + step * 0.45 >= H) continue;
        sampleCells.push([cx, cy]);
      }
    }
    if (sampleCells.length < 2) return { score: 0, hits: 0, meanNcc: 0 };

    let goodHits = 0;
    let sumNcc = 0;
    for (const [cx, cy] of sampleCells) {
      const feat = sampleCellFeatures(data, W, H, cx, cy, step, fpData);
      if (feat.stdL < 4.5) continue;
      const m = bestTemplateMatch(feat.vec, fpData);
      if (m.score >= 0.56) {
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

  // Tighten a wide candidate grid down to the exact bounding box of true souvenir tiles (<= 13 cols)
  function tightenGridToTooltip(data, W, H, cand, fpData) {
    const { x0, y0, step, nCols, nRows } = cand;
    const hitRows = new Int32Array(nRows);
    const hitCols = new Int32Array(nCols);
    let totalHits = 0;
    for (let r = 0; r < nRows; r++) {
      const cy = y0 + r * step;
      if (cy - step * 0.45 < 0 || cy + step * 0.45 >= H) continue;
      for (let c = 0; c < nCols; c++) {
        const cx = x0 + c * step;
        if (cx - step * 0.45 < 0 || cx + step * 0.45 >= W) continue;
        const feat = sampleCellFeatures(data, W, H, cx, cy, step, fpData);
        if (feat.stdL < 4.5) continue;
        if (bestTemplateMatch(feat.vec, fpData).score >= 0.60) {
          hitRows[r]++;
          hitCols[c]++;
          totalHits++;
        }
      }
    }
    if (totalHits < 2) return cand;

    // Pick best contiguous window of up to 13 columns with maximum hits
    let bestC0 = 0, bestC1 = nCols - 1, bestCSum = -1;
    const winW = Math.min(13, nCols);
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
      x0: x0 + bestC0 * step,
      y0: y0 + r0 * step,
      nCols: bestC1 - bestC0 + 1,
      nRows: r1 - r0 + 1,
    };
  }

  // Fine-tune (x0, y0, step) sub-pixel alignment on the winning candidate
  function refineGrid(data, W, H, cand, fpData) {
    let best = tightenGridToTooltip(data, W, H, cand, fpData);
    let bestScore = scoreGridCandidate(data, W, H, best, fpData).score;

    // Coarse-to-fine offset search (±3px then ±1px) + pitch tweak (±0.6px)
    for (const delta of [3, 1]) {
      let improved = true;
      for (let iter = 0; iter < 4 && improved; iter++) {
        improved = false;
        for (const [dx, dy] of [[-delta, 0], [delta, 0], [0, -delta], [0, delta]]) {
          const t = { ...best, x0: best.x0 + dx, y0: best.y0 + dy };
          const sc = scoreGridCandidate(data, W, H, t, fpData).score;
          if (sc > bestScore + 0.01) {
            best = t;
            bestScore = sc;
            improved = true;
          }
        }
      }
    }

    for (const ds of [-0.6, -0.3, 0.3, 0.6]) {
      const t = { ...best, step: best.step + ds };
      const sc = scoreGridCandidate(data, W, H, t, fpData).score;
      if (sc > bestScore + 0.02) {
        best = t;
        bestScore = sc;
      }
    }

    // Expand grid bounds outward to make sure we don't miss edge rows/cols (capped at 13 cols!)
    const expandDir = (dRow, dCol) => {
      for (let k = 0; k < 4; k++) {
        const testRow = dRow < 0 ? -1 : dRow > 0 ? best.nRows : null;
        const testCol = dCol < 0 ? -1 : dCol > 0 ? best.nCols : null;
        let hits = 0;
        if (testRow !== null) {
          if (best.nRows >= 16) break;
          const cy = best.y0 + testRow * best.step;
          if (cy - best.step * 0.45 < 0 || cy + best.step * 0.45 >= H) break;
          for (let c = 0; c < best.nCols; c++) {
            const cx = best.x0 + c * best.step;
            if (cx - best.step * 0.45 < 0 || cx + best.step * 0.45 >= W) continue;
            const feat = sampleCellFeatures(data, W, H, cx, cy, best.step, fpData);
            if (feat.stdL >= 4.5 && bestTemplateMatch(feat.vec, fpData).score >= 0.65) hits++;
          }
          const minNeeded = dRow > 0 ? 1 : 2;
          if (hits >= minNeeded) {
            if (dRow < 0) { best.y0 -= best.step; best.nRows++; }
            else { best.nRows++; }
          } else break;
        } else if (testCol !== null) {
          if (best.nCols >= 13) break;
          const cx = best.x0 + testCol * best.step;
          if (cx - best.step * 0.45 < 0 || cx + best.step * 0.45 >= W) break;
          for (let r = 0; r < best.nRows; r++) {
            const cy = best.y0 + r * best.step;
            if (cy - best.step * 0.45 < 0 || cy + best.step * 0.45 >= H) continue;
            const feat = sampleCellFeatures(data, W, H, cx, cy, best.step, fpData);
            if (feat.stdL >= 4.5 && bestTemplateMatch(feat.vec, fpData).score >= 0.65) hits++;
          }
          if (hits >= 2) {
            if (dCol < 0) { best.x0 -= best.step; best.nCols++; }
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

  // Otsu optimal split on 1D earnedScore array (when both collected & uncollected exist)
  function computeAdaptiveThreshold(scores) {
    const DEFAULT_TH = 0.85;
    if (scores.length < 6) return DEFAULT_TH;
    const sorted = scores.slice().sort((a, b) => a - b);
    const lo = sorted[Math.floor(sorted.length * 0.1)];
    const hi = sorted[Math.floor(sorted.length * 0.9)];
    // If all scores are clearly on one side (e.g., 0% or 100% collected), keep fixed absolute threshold!
    if (hi - lo < 0.55) return DEFAULT_TH;

    let bestVar = -1;
    let bestTh = DEFAULT_TH;
    const minTh = Math.max(0.55, lo + 0.15);
    const maxTh = Math.min(1.05, hi - 0.15);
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

  async function scanSouvenirImage(imgOrCanvas) {
    const t0 = performance.now();
    const fpData = await loadFingerprints();

    const srcW = imgOrCanvas.naturalWidth || imgOrCanvas.width;
    const srcH = imgOrCanvas.naturalHeight || imgOrCanvas.height;
    if (!srcW || !srcH) throw new Error('Invalid image dimensions');

    // Cap working canvas at 1920px wide (preserves 100% native 1080p detail while keeping 4K fast!)
    const scale = srcW > 1920 ? 1920 / srcW : 1;
    const W = Math.round(srcW * scale);
    const H = Math.round(srcH * scale);

    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(imgOrCanvas, 0, 0, W, H);
    const imgData = ctx.getImageData(0, 0, W, H).data;

    // 1. Find candidate ROIs & grid geometries
    const rois = findTooltipROIs(imgData, W, H);
    let bestCand = null;
    let bestEval = { score: 0, hits: 0, meanNcc: 0 };

    for (const roi of rois) {
      const cands = buildGridCandidates(imgData, W, H, roi);
      for (const c of cands) {
        const ev = scoreGridCandidate(imgData, W, H, c, fpData);
        if (ev.score > bestEval.score) {
          bestEval = ev;
          bestCand = c;
        }
      }
    }

    if (!bestCand || bestEval.hits < 2) {
      return {
        ok: false,
        reason: 'no_grid_detected',
        elapsedMs: Math.round(performance.now() - t0),
        width: W,
        height: H,
        cells: [],
      };
    }

    // 2. Refine sub-pixel grid alignment & expand edge bounds
    const grid = refineGrid(imgData, W, H, bestCand, fpData);

    // 3. Extract features for EVERY cell in the refined grid & compute all pairwise scores
    const cellFeats = [];
    const pairs = [];
    const items = fpData.items;

    for (let r = 0; r < grid.nRows; r++) {
      for (let c = 0; c < grid.nCols; c++) {
        const cx = grid.x0 + c * grid.step;
        const cy = grid.y0 + r * grid.step;
        if (cx - grid.step * 0.45 < 0 || cy - grid.step * 0.45 < 0 || cx + grid.step * 0.45 >= W || cy + grid.step * 0.45 >= H) {
          continue;
        }
        const feat = sampleCellFeatures(imgData, W, H, cx, cy, grid.step, fpData);
        if (feat.stdL < 4.5) continue; // empty tooltip padding cell

        const cellIdx = cellFeats.length;
        cellFeats.push({ r, c, cx, cy, feat });

        // Top-4 candidate relic matches for this cell (used for global 1-to-1 disambiguation)
        const top = [];
        const M = feat.vec.length;
        for (let j = 0; j < items.length; j++) {
          const t = items[j].vec;
          let dot = 0;
          for (let i = 0; i < M; i++) dot += feat.vec[i] * t[i];
          if (dot >= 0.48) {
            top.push({ j, score: dot });
          }
        }
        top.sort((a, b) => b.score - a.score);
        for (let k = 0; k < Math.min(4, top.length); k++) {
          pairs.push({ cellIdx, itemIdx: top[k].j, score: top[k].score });
        }
      }
    }

    // 4. Global greedy 1-to-1 assignment (highest confidence first; tie-break by order proximity)
    pairs.sort((a, b) => {
      if (Math.abs(b.score - a.score) > 0.002) return b.score - a.score;
      const ca = cellFeats[a.cellIdx];
      const cb = cellFeats[b.cellIdx];
      const estA = ca.r * grid.nCols + ca.c;
      const estB = cb.r * grid.nCols + cb.c;
      return Math.abs(items[a.itemIdx].ord - estA) - Math.abs(items[b.itemIdx].ord - estB);
    });

    const usedCells = new Set();
    const usedItems = new Set();
    const matched = [];

    for (const p of pairs) {
      if (usedCells.has(p.cellIdx) || usedItems.has(p.itemIdx)) continue;
      if (p.score < 0.50) continue;
      usedCells.add(p.cellIdx);
      usedItems.add(p.itemIdx);

      const cf = cellFeats[p.cellIdx];
      const tmpl = items[p.itemIdx];
      const f = cf.feat;

      // Dual-cue Valve CSS earned score (outer gold medallion ring + inner brightness/saturation)
      const lumaRatio = f.meanL / Math.max(25, tmpl.l);
      const earnedScore =
        f.ringSat * 2.2 +
        Math.min(1.0, f.ringWarm / 35) * 1.4 +
        f.innerSat * 0.9 +
        Math.min(1.2, Math.max(0, (lumaRatio - 0.52) * 1.5));

      matched.push({
        id: tmpl.id,
        r: cf.r,
        c: cf.c,
        cx: cf.cx,
        cy: cf.cy,
        step: grid.step,
        confidence: Number(p.score.toFixed(3)),
        earnedScore: Number(earnedScore.toFixed(3)),
        ringSat: Number(f.ringSat.toFixed(3)),
        ringWarm: Number(f.ringWarm.toFixed(1)),
        lumaRatio: Number(lumaRatio.toFixed(2)),
        collected: false, // set below with adaptive threshold
      });
    }

    if (matched.length < 2) {
      return {
        ok: false,
        reason: 'too_few_matches',
        elapsedMs: Math.round(performance.now() - t0),
        width: W,
        height: H,
        cells: [],
      };
    }

    // 5. Classify Collected (.Earned) vs Missing via adaptive Otsu + fixed fallback threshold
    const th = computeAdaptiveThreshold(matched.map((m) => m.earnedScore));
    let collectedCount = 0;
    let missingCount = 0;
    for (const m of matched) {
      m.collected = m.earnedScore >= th;
      if (m.collected) collectedCount++;
      else missingCount++;
    }

    // Sort in reading order (top-to-bottom, left-to-right)
    matched.sort((a, b) => (a.r !== b.r ? a.r - b.r : a.c - b.c));

    // Crop annotated preview canvas tightly around the detected grid
    const pad = Math.round(grid.step * 0.75);
    let minX = W, minY = H, maxX = 0, maxY = 0;
    for (const m of matched) {
      if (m.cx - pad < minX) minX = Math.max(0, Math.floor(m.cx - pad));
      if (m.cy - pad < minY) minY = Math.max(0, Math.floor(m.cy - pad));
      if (m.cx + pad > maxX) maxX = Math.min(W, Math.ceil(m.cx + pad));
      if (m.cy + pad > maxY) maxY = Math.min(H, Math.ceil(m.cy + pad));
    }

    return {
      ok: true,
      elapsedMs: Math.round(performance.now() - t0),
      width: W,
      height: H,
      crop: { x: minX, y: minY, w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY) },
      grid,
      threshold: Number(th.toFixed(3)),
      totalDetected: matched.length,
      collectedCount,
      missingCount,
      cells: matched,
      sourceCanvas: cv,
    };
  }

  window.MidwaySouvenirScanner = {
    loadFingerprints,
    scanSouvenirImage,
  };
})();
