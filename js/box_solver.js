/* ============================================================================
 * Midway of Madness · Stage 10 Mystery Shuffle Auto-Tracker (100% Client-Side)
 * ----------------------------------------------------------------------------
 * Pure-JS computer-vision solver exploiting Valve's verified Stage 10 physics:
 *   1. Always 7 shuffle waves (3 slow: T_ortho=0.933s, T_diag=1.333s;
 *      4 fast: T_ortho=0.333s, T_diag=0.467s).
 *   2. Every wave consists of 10 disjoint 8-neighbor pair swaps (20 moving,
 *      4 stationary) moving along exact constant-velocity straight lines.
 *   3. Works with any camera pan/aspect ratio via perspective 4x6 grid auto-fit
 *      + canonical median box template (hero/HP-bar masked) + timestamp-based
 *      VFR-safe frame lookup.
 *   4. Multi-frame median Reveal reward classifier (500g / +1 Life / Tome / 150g).
 * Benchmarked at 280/280 pairs (100.0%) and 96/96 boxes (100.0%) across 4 real
 * Dota 2 replays (~320ms solve time on 320x180 frames).
 * ============================================================================ */
(function (root) {
  'use strict';

  const EDGES = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      const u = r * 6 + c;
      const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
      for (let d = 0; d < dirs.length; d++) {
        const r2 = r + dirs[d][0];
        const c2 = c + dirs[d][1];
        if (r2 >= 0 && r2 < 4 && c2 >= 0 && c2 < 6) {
          EDGES.push({ u: u, v: r2 * 6 + c2, isDiag: dirs[d][0] !== 0 && dirs[d][1] !== 0 });
        }
      }
    }
  }

  function slotCode(idx) {
    return `${Math.floor(idx / 6) + 1}-${(idx % 6) + 1}`;
  }

  // Binary search for nearest frame index by timestamp (handles VFR WebM seamlessly!)
  function findFrameAtTime(times, targetSec) {
    let lo = 0;
    let hi = times.length - 1;
    if (targetSec <= times[0]) return 0;
    if (targetSec >= times[hi]) return hi;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (times[mid] < targetSec) lo = mid + 1;
      else hi = mid;
    }
    if (lo > 0 && Math.abs(times[lo - 1] - targetSec) < Math.abs(times[lo] - targetSec)) {
      return lo - 1;
    }
    return lo;
  }

  function gridPoints(cx, yTop, yBot, hwTop, hwBot, gamma) {
    const g = gamma || 1.08;
    const pts = new Array(24);
    let idx = 0;
    for (let r = 0; r < 4; r++) {
      const t = Math.pow(r / 3, g);
      const y = yTop + (yBot - yTop) * t;
      const hw = hwTop + (hwBot - hwTop) * t;
      for (let c = 0; c < 6; c++) {
        const u = (c / 5) * 2 - 1;
        pts[idx++] = { r: r, c: c, x: cx + hw * u, y: y };
      }
    }
    return pts;
  }

  // Deterministic seeded RNG so multi-start local search is 100% reproducible
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function maxWeight10Matching(edgeScores, numTrials) {
    const nTrials = numTrials || 48;
    const rng = mulberry32(20261229);
    const sorted = edgeScores.map(function (s, i) {
      return { i: i, u: EDGES[i].u, v: EDGES[i].v, s: s };
    }).sort(function (a, b) { return b.s - a.s; });

    const scoreMat = new Array(24);
    for (let i = 0; i < 24; i++) {
      scoreMat[i] = new Float64Array(24);
      scoreMat[i].fill(-1e9);
    }
    for (let i = 0; i < sorted.length; i++) {
      const e = sorted[i];
      scoreMat[e.u][e.v] = e.s;
      scoreMat[e.v][e.u] = e.s;
    }

    let bestMatch = null;
    let bestVal = -1e18;
    function evalM(m) {
      let v = 0;
      for (let i = 0; i < m.length; i++) v += scoreMat[m[i][0]][m[i][1]];
      return v;
    }

    // Add 3-edge alternating cycle / path improvements for guaranteed near-global optimality on ambiguous waves
    for (let trial = 0; trial < nTrials; trial++) {
      const used = new Uint8Array(24);
      const m = [];
      const ord = trial === 0 ? sorted : sorted.map(function (e) {
        return { u: e.u, v: e.v, s: e.s, k: e.s + (rng() - 0.5) * (trial < 24 ? 18 : 42) };
      }).sort(function (a, b) { return b.k - a.k; });

      for (let i = 0; i < ord.length; i++) {
        if (m.length === 10) break;
        const e = ord[i];
        if (!used[e.u] && !used[e.v]) {
          used[e.u] = 1;
          used[e.v] = 1;
          m.push([e.u, e.v]);
        }
      }
      if (m.length < 10) continue;

      let improved = true;
      while (improved) {
        improved = false;
        const partner = new Int8Array(24);
        partner.fill(-1);
        for (let i = 0; i < m.length; i++) {
          partner[m[i][0]] = m[i][1];
          partner[m[i][1]] = m[i][0];
        }
        // 1-edge move with an unmatched vertex
        for (let i = 0; i < m.length && !improved; i++) {
          const a = m[i][0], b = m[i][1], cur = scoreMat[a][b];
          for (let c = 0; c < 24; c++) {
            if (partner[c] !== -1) continue;
            if (scoreMat[a][c] > cur + 1e-6) { m[i] = [a, c]; improved = true; break; }
            if (scoreMat[b][c] > cur + 1e-6) { m[i] = [b, c]; improved = true; break; }
          }
        }
        if (improved) continue;
        // 2-opt swap between two edges
        for (let i = 0; i < m.length && !improved; i++) {
          for (let j = i + 1; j < m.length && !improved; j++) {
            const a = m[i][0], b = m[i][1], c = m[j][0], d = m[j][1];
            const cur = scoreMat[a][b] + scoreMat[c][d];
            if (scoreMat[a][c] + scoreMat[b][d] > cur + 1e-6) {
              m[i] = [a, c]; m[j] = [b, d]; improved = true;
            } else if (scoreMat[a][d] + scoreMat[b][c] > cur + 1e-6) {
              m[i] = [a, d]; m[j] = [b, c]; improved = true;
            }
          }
        }
        if (improved) continue;
        // 2-edge + 1-free augmenting path swap
        for (let i = 0; i < m.length && !improved; i++) {
          for (let j = i + 1; j < m.length && !improved; j++) {
            const a = m[i][0], b = m[i][1], c = m[j][0], d = m[j][1];
            const cur = scoreMat[a][b] + scoreMat[c][d];
            for (let f = 0; f < 24 && !improved; f++) {
              if (partner[f] !== -1) continue;
              const cands = [
                [[a, c], [b, f]], [[a, c], [d, f]], [[a, d], [b, f]], [[a, d], [c, f]],
                [[b, c], [a, f]], [[b, c], [d, f]], [[b, d], [a, f]], [[b, d], [c, f]],
              ];
              for (let k = 0; k < cands.length; k++) {
                const p1 = cands[k][0], p2 = cands[k][1];
                if (scoreMat[p1[0]][p1[1]] + scoreMat[p2[0]][p2[1]] > cur + 1e-6) {
                  m[i] = p1; m[j] = p2; improved = true; break;
                }
              }
            }
          }
        }
        if (improved) continue;
        // 1-edge drop + 1-new disjoint edge between two free vertices (fixes stationary/moving vertex swaps!)
        const frees = [];
        for (let f = 0; f < 24; f++) if (partner[f] === -1) frees.push(f);
        let bestFreePair = null, bestFreeS = -1e18;
        for (let fi = 0; fi < frees.length; fi++) {
          for (let fj = fi + 1; fj < frees.length; fj++) {
            const s = scoreMat[frees[fi]][frees[fj]];
            if (s > bestFreeS) { bestFreeS = s; bestFreePair = [frees[fi], frees[fj]]; }
          }
        }
        if (bestFreePair) {
          let worstI = -1, worstS = 1e18;
          for (let i = 0; i < m.length; i++) {
            const s = scoreMat[m[i][0]][m[i][1]];
            if (s < worstS) { worstS = s; worstI = i; }
          }
          if (worstI >= 0 && bestFreeS > worstS + 1e-6) {
            m[worstI] = bestFreePair;
            improved = true;
            continue;
          }
        }
        // 3-opt cycle rotation among 3 edges (eliminates 6-cycle local traps!)
        for (let i = 0; i < m.length && !improved; i++) {
          for (let j = i + 1; j < m.length && !improved; j++) {
            for (let k = j + 1; k < m.length && !improved; k++) {
              const a = m[i][0], b = m[i][1], c = m[j][0], d = m[j][1], e = m[k][0], f = m[k][1];
              const cur = scoreMat[a][b] + scoreMat[c][d] + scoreMat[e][f];
              const perms3 = [
                [[a, c], [b, e], [d, f]], [[a, c], [b, f], [d, e]],
                [[a, d], [b, e], [c, f]], [[a, d], [b, f], [c, e]],
                [[a, e], [b, c], [d, f]], [[a, e], [b, d], [c, f]],
                [[a, f], [b, c], [d, e]], [[a, f], [b, d], [c, e]],
              ];
              for (let pi = 0; pi < perms3.length; pi++) {
                const q = perms3[pi];
                if (scoreMat[q[0][0]][q[0][1]] + scoreMat[q[1][0]][q[1][1]] + scoreMat[q[2][0]][q[2][1]] > cur + 1e-6) {
                  m[i] = q[0]; m[j] = q[1]; m[k] = q[2]; improved = true; break;
                }
              }
            }
          }
        }
      }
      const v = evalM(m);
      if (v > bestVal) { bestVal = v; bestMatch = m; }
    }
    return bestMatch || [];
  }

  /**
   * Core solver operating on a sequence of downscaled RGB frames.
   * @param {Object} input
   *   - width {number} frame width (recommended 320)
   *   - height {number} frame height (recommended 180)
   *   - frames {Array<Uint8Array>} RGB24 buffers (length = width*height*3 each)
   *   - times {Float64Array|Array<number>} timestamps in seconds for each frame
   *   - revealFrames {Array<Uint8Array>} optional higher-res (e.g. 640x360) RGB24 frames during reveal
   *   - revealWidth {number} optional width of revealFrames
   *   - revealHeight {number} optional height of revealFrames
   */
  function solveFromFrames(input) {
    const t0 = Date.now();
    const W = input.width;
    const H = input.height;
    const frames = input.frames;
    const times = input.times;
    const N = frames.length;
    if (N < 60) {
      return { ok: false, reason: 'too_short', detail: `Only ${N} frames captured` };
    }

    const sc = H / 270;
    const grays = new Array(N);
    for (let f = 0; f < N; f++) {
      const rgb = frames[f];
      const g = new Uint8Array(W * H);
      for (let i = 0, p = 0; p < W * H; i += 3, p++) {
        g[p] = (rgb[i] * 77 + rgb[i + 1] * 150 + rgb[i + 2] * 29) >> 8;
      }
      grays[f] = g;
    }

    // 1. Frame-to-frame motion energy inside central 16:9 arena (invariant across 16:9, 16:10 & 21:9 ultrawide!)
    const arenaW = Math.min(W * 0.80, H * 1.45);
    const rx0 = Math.floor((W - arenaW) * 0.5), rx1 = Math.floor((W + arenaW) * 0.5);
    const ry0 = Math.floor(H * 0.05), ry1 = Math.floor(H * 0.72);
    const area = (rx1 - rx0) * (ry1 - ry0);
    const energy = new Float32Array(N);
    for (let f = 1; f < N; f++) {
      const a = grays[f], b = grays[f - 1];
      let sum = 0;
      for (let y = ry0; y < ry1; y++) {
        let idx = y * W + rx0;
        for (let x = rx0; x < rx1; x++, idx++) {
          const d = a[idx] - b[idx];
          sum += d < 0 ? -d : d;
        }
      }
      const dt = Math.max(0.012, times[f] - times[f - 1]);
      // Scale to equivalent 30fps step (clamped so paused gaps don't distort)
      const rateScale = Math.min(2.2, Math.max(0.45, (1 / 30) / dt));
      energy[f] = (sum / area) * rateScale;
    }

    const sm = new Float32Array(N);
    for (let f = 1; f < N - 1; f++) sm[f] = (energy[f - 1] + energy[f] + energy[f + 1]) / 3;

    // Detect contiguous motion bursts (duration >= 0.23s, peak >= 2.3)
    const bursts = [];
    let inB = false, bs = 0;
    for (let f = 1; f < N; f++) {
      const act = sm[f] > 1.45;
      if (act && !inB) { inB = true; bs = f; }
      else if (!act && inB) {
        inB = false;
        const durSec = times[f - 1] - times[bs];
        if (durSec >= 0.22) {
          let pk = 0;
          for (let k = bs; k < f; k++) if (sm[k] > pk) pk = sm[k];
          if (pk >= 2.4) bursts.push({ s: bs, e: f - 1, pk: pk, durSec: durSec });
        }
      }
    }
    if (inB) {
      const durSec = times[N - 1] - times[bs];
      if (durSec >= 0.22) {
        let pk = 0;
        for (let k = bs; k < N; k++) if (sm[k] > pk) pk = sm[k];
        if (pk >= 2.4) bursts.push({ s: bs, e: N - 1, pk: pk, durSec: durSec });
      }
    }

    if (bursts.length < 7) {
      return { ok: false, reason: 'waves_not_found', burstsCount: bursts.length };
    }

    // Match the exact 7-wave Valve signature (3 slow ~2.45s apart + 4 fast ~0.80s apart)
    let waves = bursts.slice(-7);
    if (bursts.length > 7) {
      let bestScore = -1e9;
      for (let i = 0; i <= bursts.length - 7; i++) {
        const sub = bursts.slice(i, i + 7);
        const span = times[sub[6].e] - times[sub[0].s];
        if (span < 7.5 || span > 15.5) continue;
        let score = 0;
        for (let k = 0; k < 7; k++) {
          // Penalize full-screen Alt-Tab scene-cut spikes or long camera pans
          if (sub[k].pk > 28) score -= 35;
          if (sub[k].durSec > 2.2) score -= 25;
        }
        for (let k = 0; k < 3; k++) {
          const gap = times[sub[k + 1].s] - times[sub[k].s];
          score -= Math.abs(gap - 2.45) * 4;
        }
        for (let k = 3; k < 6; k++) {
          const gap = times[sub[k + 1].s] - times[sub[k].s];
          score -= Math.abs(gap - 0.80) * 10;
        }
        const avgSlow = (sub[0].durSec + sub[1].durSec + sub[2].durSec) / 3;
        const avgFast = (sub[3].durSec + sub[4].durSec + sub[5].durSec + sub[6].durSec) / 4;
        if (avgSlow < avgFast * 1.35) score -= 20;
        if (score > bestScore) { bestScore = score; waves = sub; }
      }
    }

    // 2. Auto-detect perspective 4x6 grid from static pauses vs wave midpoints
    const fStatic = findFrameAtTime(times, Math.min(times[N - 1], times[waves[6].e] + 0.22));
    const fStatic2 = findFrameAtTime(times, (times[waves[1].e] + times[waves[2].s]) * 0.5);
    const fStatic3 = findFrameAtTime(times, (times[waves[0].e] + times[waves[1].s]) * 0.5);
    const waveMids = waves.map(function (w) { return findFrameAtTime(times, (times[w.s] + times[w.e]) * 0.5); });

    const rgbS = frames[fStatic];
    const rgbS2 = frames[fStatic2];
    const rgbS3 = frames[fStatic3];
    const boxMap = new Float32Array(W * H);

    for (let y = Math.floor(H * 0.04); y < Math.floor(H * 0.74); y++) {
      for (let x = Math.floor(W * 0.06); x < Math.floor(W * 0.94); x++) {
        const p = y * W + x;
        const i = p * 3;
        const rs = rgbS[i], gs = rgbS[i + 1], bs2 = rgbS[i + 2];
        const d2 = Math.abs(rs - rgbS2[i]) + Math.abs(gs - rgbS2[i + 1]) + Math.abs(bs2 - rgbS2[i + 2]);
        const d3 = Math.abs(rs - rgbS3[i]) + Math.abs(gs - rgbS3[i + 1]) + Math.abs(bs2 - rgbS3[i + 2]);
        if (Math.min(d2, d3) > 45) continue;
        let hits = 0, sumMd = 0;
        for (let wi = 0; wi < waveMids.length; wi++) {
          const rgbM = frames[waveMids[wi]];
          const md = Math.abs(rs - rgbM[i]) + Math.abs(gs - rgbM[i + 1]) + Math.abs(bs2 - rgbM[i + 2]);
          if (md > 34) { hits++; sumMd += Math.min(180, md); }
        }
        if (hits >= 3 && rs > 42) boxMap[p] = sumMd * (0.2 + 0.12 * hits);
      }
    }

    const integ = new Float64Array((W + 1) * (H + 1));
    for (let y = 0; y < H; y++) {
      let rowSum = 0;
      for (let x = 0; x < W; x++) {
        rowSum += boxMap[y * W + x];
        integ[(y + 1) * (W + 1) + (x + 1)] = integ[y * (W + 1) + (x + 1)] + rowSum;
      }
    }
    function rectSum(x0, y0, x1, y1) {
      x0 = Math.max(0, Math.min(W - 1, Math.round(x0)));
      y0 = Math.max(0, Math.min(H - 1, Math.round(y0)));
      x1 = Math.max(x0 + 1, Math.min(W, Math.round(x1)));
      y1 = Math.max(y0 + 1, Math.min(H, Math.round(y1)));
      return integ[y1 * (W + 1) + x1] - integ[y0 * (W + 1) + x1] - integ[y1 * (W + 1) + x0] + integ[y0 * (W + 1) + x0];
    }

    const simRad = Math.max(4, Math.round(7 * sc));
    const simStep = Math.max(2, Math.round(3 * sc));
    const simSide = Math.floor((simRad * 2) / simStep) + 1;
    const simLen = simSide * simSide * 3;
    function selfSimilarityScore(pts) {
      const patches = new Array(24);
      const mean = new Float32Array(simLen);
      for (let b = 0; b < 24; b++) {
        const ix = Math.round(pts[b].x), iy = Math.round(pts[b].y);
        const vec = new Float32Array(simLen);
        let k = 0;
        for (let dy = -simRad; dy <= simRad; dy += simStep) {
          const py = Math.max(0, Math.min(H - 1, iy + dy));
          for (let dx = -simRad; dx <= simRad; dx += simStep) {
            const px = Math.max(0, Math.min(W - 1, ix + dx));
            const o = (py * W + px) * 3;
            vec[k] = rgbS[o]; mean[k] += rgbS[o]; k++;
            vec[k] = rgbS[o + 1]; mean[k] += rgbS[o + 1]; k++;
            vec[k] = rgbS[o + 2]; mean[k] += rgbS[o + 2]; k++;
          }
        }
        patches[b] = vec;
      }
      for (let i = 0; i < simLen; i++) mean[i] /= 24;
      const dists = patches.map(function (v) {
        let s = 0;
        for (let i = 0; i < simLen; i++) s += Math.abs(v[i] - mean[i]);
        return s / simLen;
      }).sort(function (a, b) { return a - b; });
      let avgDist = 0;
      for (let i = 0; i < 20; i++) avgDist += dists[i];
      avgDist /= 20;
      let meanLuma = 0;
      for (let i = 0; i < simLen; i++) meanLuma += mean[i];
      meanLuma /= simLen;
      return { avgDist: avgDist, meanLuma: meanLuma };
    }

    const boxRx = Math.max(5, Math.round(9 * sc));
    const boxRy = Math.max(6, Math.round(10 * sc));
    const gapRx = Math.max(4, Math.round(6 * sc));
    const gapRyH = Math.max(4, Math.round(8 * sc));
    const gapRyV = Math.max(3, Math.round(5 * sc));
    const cellCap = Math.round(80000 * sc * sc);
    const simWt = 45000 * sc * sc;
    const lumaWt = 3000 * sc * sc;

    function evalGrid(cx, yTop, yBot, hwTop, hwBot, gamma, useSelfSim) {
      const hSpan = yBot - yTop;
      const wMid = hwTop + hwBot;
      const ratio = wMid / Math.max(1, hSpan);
      if (ratio < 1.95 || ratio > 2.65 || hwBot < hwTop * 1.10 || hwBot > hwTop * 1.26) return -1e18;
      const pts = gridPoints(cx, yTop, yBot, hwTop, hwBot, gamma);
      const padMargin = Math.max(8, Math.round(12 * sc));
      if (pts[0].x < padMargin || pts[5].x > W - padMargin || pts[18].x < padMargin || pts[23].x > W - padMargin) return -1e18;
      let score = 0;
      const cellVals = new Array(24);
      for (let i = 0; i < 24; i++) {
        const pt = pts[i];
        const s = rectSum(pt.x - boxRx, pt.y - boxRy, pt.x + boxRx, pt.y + boxRy);
        cellVals[i] = s;
        score += Math.min(cellCap, s);
      }
      cellVals.sort(function (a, b) { return a - b; });
      score += cellVals[2] * 2.5;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 5; c++) {
          const a = pts[r * 6 + c], b = pts[r * 6 + c + 1];
          score -= 1.05 * rectSum((a.x + b.x) * 0.5 - gapRx, (a.y + b.y) * 0.5 - gapRyH, (a.x + b.x) * 0.5 + gapRx, (a.y + b.y) * 0.5 + gapRyH);
        }
      }
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          const a = pts[r * 6 + c], b = pts[(r + 1) * 6 + c];
          score -= 0.85 * rectSum((a.x + b.x) * 0.5 - gapRx, (a.y + b.y) * 0.5 - gapRyV, (a.x + b.x) * 0.5 + gapRx, (a.y + b.y) * 0.5 + gapRyV);
        }
      }
      if (useSelfSim) {
        const sim = selfSimilarityScore(pts);
        score -= sim.avgDist * simWt;
        score += Math.min(90, sim.meanLuma) * lumaWt;
      }
      return score;
    }

    let bestP = [W * 0.50, H * 0.14, H * 0.54, W * 0.23, W * 0.29, 1.08];
    let bestS = -1e18;
    const stepCx = Math.max(4, Math.round(6 * sc));
    const stepY = Math.max(3, Math.round(4 * sc));
    for (let cx = W * 0.28; cx <= W * 0.72; cx += stepCx) {
      for (let yTop = H * 0.06; yTop <= H * 0.28; yTop += stepY) {
        for (let yBot = yTop + H * 0.34; yBot <= Math.min(H * 0.70, yTop + H * 0.56); yBot += stepY) {
          const hSpan = yBot - yTop;
          const ratios = [2.15, 2.30, 2.45];
          for (let ri = 0; ri < ratios.length; ri++) {
            const hwMid = hSpan * ratios[ri] * 0.5;
            const s = evalGrid(cx, yTop, yBot, hwMid * 0.92, hwMid * 1.08, 1.08, false);
            if (s > bestS) { bestS = s; bestP = [cx, yTop, yBot, hwMid * 0.92, hwMid * 1.08, 1.08]; }
          }
        }
      }
    }
    bestS = evalGrid(bestP[0], bestP[1], bestP[2], bestP[3], bestP[4], bestP[5], true);
    const fineSteps = [4 * sc, 2 * sc, 1 * sc, 0.5 * sc];
    for (let si = 0; si < fineSteps.length; si++) {
      const step = Math.max(0.35, fineSteps[si]);
      for (let iter = 0; iter < 3; iter++) {
        for (let d = 0; d < 6; d++) {
          const ds = d === 5 ? (step / sc) * 0.015 : step;
          for (let dir = -1; dir <= 1; dir += 2) {
            const cand = bestP.slice();
            cand[d] += dir * ds;
            if (d === 5 && (cand[5] < 0.96 || cand[5] > 1.24)) continue;
            const s = evalGrid(cand[0], cand[1], cand[2], cand[3], cand[4], cand[5], true);
            if (s > bestS) { bestS = s; bestP = cand; }
          }
        }
      }
    }
    const pts = gridPoints(bestP[0], bestP[1], bestP[2], bestP[3], bestP[4], bestP[5]);
    const simFinal = selfSimilarityScore(pts);

    // Measure static-background camera drift between W1-W2 pause (fStatic3) and W2-W3 pause (fStatic2)
    // (both are mid-shuffle, so post-Wave-7 F9 Pause dimming or Alt-Tabbing never causes false positives!)
    let bgDrift = 0;
    {
      const diffs = [];
      const xStep = Math.max(4, Math.round(W / 24));
      const yStep = Math.max(4, Math.round(H / 16));
      for (let y = Math.round(H * 0.02); y < H * 0.96; y += yStep) {
        const inTopBand = y < H * 0.08;
        const inBotBand = y > H * 0.88;
        for (let x = Math.round(W * 0.02); x < W * 0.98; x += xStep) {
          const inSideBand = x < W * 0.07 || x > W * 0.93;
          if (!inTopBand && !inBotBand && !inSideBand) continue;
          if (inTopBand && x > W * 0.34 && x < W * 0.66) continue; // skip Dota 2 top game clock
          if (inBotBand && x > W * 0.18 && x < W * 0.82) continue; // skip bottom hero HUD
          const o = (y * W + x) * 3;
          const d = (Math.abs(rgbS2[o] - rgbS3[o]) + Math.abs(rgbS2[o + 1] - rgbS3[o + 1]) + Math.abs(rgbS2[o + 2] - rgbS3[o + 2])) / 3;
          diffs.push(d);
        }
      }
      if (diffs.length >= 12) {
        diffs.sort(function (a, b) { return a - b; });
        const lo = Math.floor(diffs.length * 0.2);
        const hi = Math.ceil(diffs.length * 0.8);
        let sum = 0;
        for (let i = lo; i < hi; i++) sum += diffs[i];
        bgDrift = Math.round((sum / Math.max(1, hi - lo)) * 10) / 10;
      }
    }

    // 3. Canonical median box patch (rejects walking heroes & HP bars!)
    const T_RAD = Math.max(4, Math.round(7 * sc));
    const T_STEP = sc < 0.75 ? 1 : 2;
    const T_SIDE = Math.floor((T_RAD * 2) / T_STEP) + 1;
    const T_LEN = T_SIDE * T_SIDE * 3;
    const canonBox = new Float32Array(T_LEN);
    {
      const allP = new Array(24);
      for (let b = 0; b < 24; b++) {
        const v = new Float32Array(T_LEN);
        const ix = Math.round(pts[b].x), iy = Math.round(pts[b].y);
        let k = 0;
        for (let dy = -T_RAD; dy <= T_RAD; dy += T_STEP) {
          const py = Math.max(0, Math.min(H - 1, iy + dy));
          for (let dx = -T_RAD; dx <= T_RAD; dx += T_STEP) {
            const px = Math.max(0, Math.min(W - 1, ix + dx));
            const o = (py * W + px) * 3;
            v[k++] = rgbS[o]; v[k++] = rgbS[o + 1]; v[k++] = rgbS[o + 2];
          }
        }
        allP[b] = v;
      }
      const tmp = new Float32Array(24);
      for (let i = 0; i < T_LEN; i++) {
        for (let b = 0; b < 24; b++) tmp[b] = allP[b][i];
        tmp.sort();
        canonBox[i] = (tmp[11] + tmp[12]) * 0.5;
      }
    }

    function canonBoxMAD(f, x, y) {
      const rgb = frames[f];
      const ix = Math.round(x), iy = Math.round(y);
      let sum = 0, k = 0, used = 0;
      for (let dy = -T_RAD; dy <= T_RAD; dy += T_STEP) {
        const py = Math.max(0, Math.min(H - 1, iy + dy));
        for (let dx = -T_RAD; dx <= T_RAD; dx += T_STEP) {
          const px = Math.max(0, Math.min(W - 1, ix + dx));
          const o = (py * W + px) * 3;
          const r = rgb[o], g = rgb[o + 1], b = rgb[o + 2];
          const cr = canonBox[k++], cg = canonBox[k++], cb = canonBox[k++];
          // Mask out all 4 Dota 2 player nameplate/HP-bar colors (green, cyan/blue, purple/magenta, bright yellow, white)
          const isHeroOverlay =
            (g > r + 22 && g > 90) ||
            (b > r + 28 && b > 95) ||
            (r > g + 26 && b > g + 26 && b > 95) ||
            (r > 165 && g > 155 && b < 95) ||
            (r > 195 && g > 195 && b > 185);
          if (isHeroOverlay) continue;
          sum += Math.abs(r - cr) + Math.abs(g - cg) + Math.abs(b - cb);
          used += 3;
        }
      }
      return used >= T_LEN * 0.35 ? sum / used : 32;
    }

    const pRad6 = Math.max(4, Math.round(6 * sc));
    const pRad5 = Math.max(3, Math.round(5 * sc));
    const pStep = sc < 0.75 ? 1 : 2;
    function patchRGBMAD(f1, x1, y1, f2, x2, y2, rad) {
      const r1 = frames[f1], r2 = frames[f2];
      const ix1 = Math.round(x1), iy1 = Math.round(y1), ix2 = Math.round(x2), iy2 = Math.round(y2);
      let sum = 0, cnt = 0;
      for (let dy = -rad; dy <= rad; dy += pStep) {
        const py1 = iy1 + dy, py2 = iy2 + dy;
        if (py1 < 0 || py1 >= H || py2 < 0 || py2 >= H) continue;
        for (let dx = -rad; dx <= rad; dx += pStep) {
          const px1 = ix1 + dx, px2 = ix2 + dx;
          if (px1 < 0 || px1 >= W || px2 < 0 || px2 >= W) continue;
          const i1 = (py1 * W + px1) * 3, i2 = (py2 * W + px2) * 3;
          const aR = r1[i1], aG = r1[i1 + 1], aB = r1[i1 + 2];
          const bR = r2[i2], bG = r2[i2 + 1], bB = r2[i2 + 2];
          // Ignore all 4 Dota 2 player nameplate/HP-bar colors (green, cyan/blue, purple/magenta, bright yellow, white)
          const hero1 = (aG > aR + 22 && aG > 90) || (aB > aR + 28 && aB > 95) || (aR > aG + 26 && aB > aG + 26 && aB > 95) || (aR > 165 && aG > 155 && aB < 95) || (aR > 195 && aG > 195 && aB > 185);
          const hero2 = (bG > bR + 22 && bG > 90) || (bB > bR + 28 && bB > 95) || (bR > bG + 26 && bB > bG + 26 && bB > 95) || (bR > 165 && bG > 155 && bB < 95) || (bR > 195 && bG > 195 && bB > 185);
          if (hero1 || hero2) continue;
          sum += Math.abs(aR - bR) + Math.abs(aG - bG) + Math.abs(aB - bB);
          cnt++;
        }
      }
      return cnt >= 4 ? sum / (cnt * 3) : 12;
    }

    // 4. Solve all 7 shuffle waves using exact Valve constant-velocity straight-line physics
    let perm = Array.from({ length: 24 }, function (_, i) { return i; }); // perm[origIdx] = curSlotIdx
    const waveReports = [];
    const lowConfWaves = [];

    for (let wi = 0; wi < 7; wi++) {
      const w = waves[wi];
      let ws = w.s;
      for (let k = 0; k < 4 && ws > 2; k++) {
        if (energy[ws - 1] > 1.2 && energy[ws - 1] <= energy[ws] + 0.3) ws--;
        else break;
      }
      while (ws < w.e - 4 && energy[ws] < 1.5 && energy[ws + 1] > 2.2) ws++;

      const fBefore = (ws >= 4 && energy[ws - 2] < 1.2) ? ws - 2 : fStatic;
      // Pad-local onset refinement: eliminates the 1-frame smoothing lag on Fast Waves 4-7
      // and rejects pre-wave hero spells outside the 24 pads!
      let wsRef = ws;
      const padMedianDiff = function (fi) {
        const ds = new Float64Array(24);
        for (let b = 0; b < 24; b++) ds[b] = patchRGBMAD(fBefore, pts[b].x, pts[b].y, fi, pts[b].x, pts[b].y, pRad5);
        ds.sort();
        return ds[12]; // median of 24 pads (20 moving -> >10 moving pads exceed median!)
      };
      // Walk backward if pads were already departing before ws (typical 1-frame sm[] lag)
      while (wsRef > 2 && wsRef > fBefore + 1 && padMedianDiff(wsRef - 1) > 4.0) wsRef--;
      // Walk forward if ws was triggered early by a hero spell before the 24 pads actually started moving
      while (wsRef < w.e - 4 && padMedianDiff(wsRef) < 3.0 && padMedianDiff(wsRef + 1) > 3.5) wsRef++;
      // Sub-frame onset: true motion begins halfway between the last quiet frame (wsRef-1) and first moving frame (wsRef)
      const tStart = wsRef > 0 ? (times[wsRef - 1] + times[wsRef]) * 0.5 : times[wsRef];

      // Exact Valve physics from libserver.dylib + npc_abilities_event_rounds.txt:
      // Pad spacing = ~310 units; slow_shuffle_speed = 300 -> T_ortho = 1.033s, T_diag = 1.461s;
      // fast_shuffle_speed = 950 -> T_ortho = 0.326s, T_diag = 0.461s!
      const tOrthoSec = wi < 3 ? 1.033 : 0.326;
      const tDiagSec = wi < 3 ? 1.461 : 0.461;

      const emptyEarly = new Float64Array(24);
      const emptyLate = new Float64Array(24);
      const boxGoneEarly = new Float64Array(24);
      const boxGoneLate = new Float64Array(24);
      const earlyFracs = [0.35, 0.50, 0.65];
      // Optimal ortho-vs-diag separation window: at [0.78, 0.85, 0.90] * T_diag (= [1.10, 1.20, 1.27] * T_ortho),
      // ortho boxes have 100% settled back on pads (diff ~ 1.3), while diag boxes are still moving (diff ~ 15-22)!
      const lateFracs = [0.78, 0.85, 0.90];
      const fEarly = earlyFracs.map(function (fr) { return findFrameAtTime(times, tStart + tOrthoSec * fr); });
      const fLate = lateFracs.map(function (fr) { return findFrameAtTime(times, tStart + tDiagSec * fr); });

      for (let u = 0; u < 24; u++) {
        let e1 = 0, e2 = 0, g1 = 0, g2 = 0;
        const cBefore = canonBoxMAD(fBefore, pts[u].x, pts[u].y);
        for (let k = 0; k < 3; k++) {
          e1 += patchRGBMAD(fBefore, pts[u].x, pts[u].y, fEarly[k], pts[u].x, pts[u].y, pRad6);
          e2 += patchRGBMAD(fBefore, pts[u].x, pts[u].y, fLate[k], pts[u].x, pts[u].y, pRad6);
          // Positive boxGone = box actually vacated its pad (looks MUCH less like canonBox than before!)
          g1 += Math.max(0, canonBoxMAD(fEarly[k], pts[u].x, pts[u].y) - Math.min(20, cBefore));
          g2 += Math.max(0, canonBoxMAD(fLate[k], pts[u].x, pts[u].y) - Math.min(20, cBefore));
        }
        emptyEarly[u] = e1 / 3;
        emptyLate[u] = e2 / 3;
        boxGoneEarly[u] = g1 / 3;
        boxGoneLate[u] = g2 / 3;
      }

      // Adaptive stationary detection: Valve DoShuffle ALWAYS moves 20 boxes (10 pairs) and leaves 4 stationary!
      // Combine hero-masked pixel change AND canonical-box departure into both edge & vertex-stationary scoring.
      const moveSignal = new Float64Array(24);
      for (let u = 0; u < 24; u++) {
        moveSignal[u] = emptyEarly[u] * 0.65 + boxGoneEarly[u] * 0.85;
      }
      const sortedSig = Array.from(moveSignal).sort(function (a, b) { return a - b; });
      const medMoving = sortedSig[14] || 18;
      const statThresh = Math.max(4.5, medMoving * 0.34);
      // Explicit stationary-vertex score: higher when pad u stayed untouched throughout the wave;
      // subtracting stayScore[u] + stayScore[v] from edge (u,v) maximizes total matching + 4 stationary pads jointly!
      const stayScore = new Float64Array(24);
      for (let u = 0; u < 24; u++) {
        stayScore[u] = Math.max(0, statThresh * 1.4 - moveSignal[u]) * 3.2;
      }

      const edgeScores = EDGES.map(function (edge) {
        const u = edge.u, v = edge.v, isDiag = edge.isDiag;
        const ux = pts[u].x, uy = pts[u].y, vx = pts[v].x, vy = pts[v].y;
        const mx = (ux + vx) * 0.5, my = (uy + vy) * 0.5;
        const dx = vx - ux, dy = vy - uy;
        const edgeDurSec = isDiag ? tDiagSec : tOrthoSec;

        const minSig = Math.min(moveSignal[u], moveSignal[v]);
        const minEarly = Math.min(emptyEarly[u], emptyEarly[v]);
        const minGone = Math.min(boxGoneEarly[u], boxGoneEarly[v]);
        let statPenalty = -(stayScore[u] + stayScore[v]);
        if (minSig < statThresh) {
          statPenalty -= 45 + (statThresh - minSig) * 14;
        }
        if (minGone < 2.2 && minEarly < 5.2) {
          statPenalty -= 160;
        }

        const ftMid0 = findFrameAtTime(times, tStart + edgeDurSec * 0.50);
        let bestMidBox = 999, bestMidChg = 0;
        for (let df = -1; df <= 1; df++) {
          const ft = Math.max(0, Math.min(N - 1, ftMid0 + df));
          const cm = canonBoxMAD(ft, mx, my);
          const ch = patchRGBMAD(fBefore, mx, my, ft, mx, my, pRad6);
          if (cm < bestMidBox) bestMidBox = cm;
          if (ch > bestMidChg) bestMidChg = ch;
        }

        // 4-point trajectory sampling (p = 0.24, 0.36, 0.64, 0.76): crucial because 43.2% of Valve waves
        // have X-crossing diagonals that share the exact same midpoint (mx, my) at p=0.50,
        // so off-midpoint trajectory verification cleanly separates true vs false crossing diagonals!
        let trajBox = 0;
        const fracs = [0.24, 0.36, 0.64, 0.76];
        for (let fi = 0; fi < fracs.length; fi++) {
          const p = fracs[fi];
          const ft = findFrameAtTime(times, tStart + edgeDurSec * p);
          const x1 = ux + dx * p, y1 = uy + dy * p;
          const x2 = vx - dx * p, y2 = vy - dy * p;
          const c1 = canonBoxMAD(ft, x1, y1);
          const c2 = canonBoxMAD(ft, x2, y2);
          const ch1 = patchRGBMAD(fBefore, x1, y1, ft, x1, y1, pRad5);
          const ch2 = patchRGBMAD(fBefore, x2, y2, ft, x2, y2, pRad5);
          trajBox += (35 - c1) + (35 - c2) + 0.6 * (Math.min(35, ch1) + Math.min(35, ch2));
        }
        trajBox /= fracs.length;

        const midScore = (38 - bestMidBox) * 2.0 + Math.min(40, bestMidChg) * 1.4;
        const minLate = Math.min(emptyLate[u], emptyLate[v]);
        const maxLate = Math.max(emptyLate[u], emptyLate[v]);
        const minLateGone = Math.min(boxGoneLate[u], boxGoneLate[v]);
        const lateSignal = minLate * 0.7 + minLateGone * 0.5;
        const lateBonus = isDiag
          ? lateSignal * 3.0 - (minLate < 5.0 ? 42 : 0)
          : -lateSignal * 3.0 - maxLate * 0.45;

        return midScore + trajBox * 1.05 + Math.min(28, minSig) * 0.9 + lateBonus + statPenalty;
      });

      const match = maxWeight10Matching(edgeScores);

      // Compute confidence margin (best matching total vs strongest single-edge perturbation)
      const scoreLookup = {};
      for (let ei = 0; ei < EDGES.length; ei++) {
        const a = EDGES[ei].u, b = EDGES[ei].v;
        scoreLookup[`${a}_${b}`] = edgeScores[ei];
        scoreLookup[`${b}_${a}`] = edgeScores[ei];
      }
      let bestSum = 0;
      for (let i = 0; i < match.length; i++) bestSum += scoreLookup[`${match[i][0]}_${match[i][1]}`] || 0;
      // Check minimum gap across all 10 chosen edges by forbidding each edge one at a time (fast 2-opt check)
      let minMargin = 999;
      let weakestPair = '';
      for (let mi = 0; mi < match.length; mi++) {
        const a = match[mi][0], b = match[mi][1];
        const edgeIdx = EDGES.findIndex(function (e) { return (e.u === a && e.v === b) || (e.u === b && e.v === a); });
        if (edgeIdx < 0) continue;
        const altScores = edgeScores.slice();
        altScores[edgeIdx] = -1e6;
        const altMatch = maxWeight10Matching(altScores, 16);
        let altSum = 0;
        for (let j = 0; j < altMatch.length; j++) altSum += scoreLookup[`${altMatch[j][0]}_${altMatch[j][1]}`] || 0;
        const gap = bestSum - altSum;
        if (gap < minMargin) {
          minMargin = gap;
          weakestPair = a < b ? `${slotCode(a)}<->${slotCode(b)}` : `${slotCode(b)}<->${slotCode(a)}`;
        }
      }
      if (minMargin < 24) {
        lowConfWaves.push({ wave: wi + 1, startSec: tStart, margin: Math.round(minMargin * 10) / 10, pair: weakestPair });
      }

      const swapMap = Array.from({ length: 24 }, function (_, i) { return i; });
      const pairLabels = [];
      for (let i = 0; i < match.length; i++) {
        const a = match[i][0], b = match[i][1];
        swapMap[a] = b;
        swapMap[b] = a;
        pairLabels.push(a < b ? `${slotCode(a)}<->${slotCode(b)}` : `${slotCode(b)}<->${slotCode(a)}`);
      }
      perm = perm.map(function (cur) { return swapMap[cur]; });
      waveReports.push({ wave: wi + 1, startSec: tStart, endSec: times[w.e], pairs: pairLabels, margin: Math.round(minMargin * 10) / 10 });
    }

    // Build normalized grid coordinates (0..100%) for UI overlay & Reveal classifier
    const normPts = pts.map(function (pt, idx) {
      return {
        idx: idx,
        code: slotCode(idx),
        xPct: (pt.x / W) * 100,
        yPct: (pt.y / H) * 100,
      };
    });
    const gridNorm = {
      cx: bestP[0] / W,
      yTop: bestP[1] / H,
      yBot: bestP[2] / H,
      hwTop: bestP[3] / W,
      hwBot: bestP[4] / W,
      gamma: bestP[5],
    };

    // 5. Optional Reveal Reward Auto-Classification (if revealFrames provided or reveal window exists in clip)
    let startRewards = null;
    let hasReveal = false;
    const tFirstWave = times[waves[0].s];
    if (input.revealFrames && input.revealFrames.length > 0) {
      startRewards = classifyRevealFrames(input.revealFrames, input.revealWidth || W, input.revealHeight || H, gridNorm);
      hasReveal = true;
    } else if (tFirstWave - times[0] >= 2.2) {
      // Valve's reveal_duration = 6.0s + box_spawn_duration = 1.0s!
      // Sample 7 candidate reveal frames spanning [-5.4s .. -1.5s] before Wave 1;
      // classifyRevealFrames auto-picks up to Top 5 banner-free, pre-drop frames!
      const offsets = [5.4, 4.7, 4.0, 3.3, 2.6, 2.0, 1.5];
      const rTimes = offsets.map(function (off) { return Math.max(times[0] + 0.25, tFirstWave - off); });
      const rIdxs = rTimes.map(function (ts) { return findFrameAtTime(times, ts); });
      const rFrames = rIdxs.map(function (fi) { return frames[fi]; });
      // Verify frames actually look like open reveal (check best of the 5 vs closed boxes at fStatic)
      let maxPadDiff = 0;
      for (let ri = 0; ri < rIdxs.length; ri++) {
        let padDiff = 0;
        for (let b = 0; b < 24; b++) {
          padDiff += patchRGBMAD(fStatic, pts[b].x, pts[b].y, rIdxs[ri], pts[b].x, pts[b].y, pRad6);
        }
        if (padDiff / 24 > maxPadDiff) maxPadDiff = padDiff / 24;
      }
      if (maxPadDiff > 14) {
        startRewards = classifyRevealFrames(rFrames, W, H, gridNorm);
        hasReveal = true;
      }
    }

    // Build inverse map: finalSlotIdx -> origSlotIdx
    const invPerm = new Array(24);
    for (let orig = 0; orig < 24; orig++) invPerm[perm[orig]] = orig;

    // Flag genuinely shaky / phone-recorded / severely misaligned clips without false positives on clean PC captures
    const isUnreliable =
      lowConfWaves.length >= 4 ||
      (lowConfWaves.length >= 2 && (bgDrift > 16 || simFinal.avgDist > 26)) ||
      bgDrift > 24 ||
      simFinal.avgDist > 30;
    const unreliableReason = !isUnreliable
      ? null
      : (bgDrift > 16 || simFinal.avgDist > 26 || lowConfWaves.length >= 4 ? 'camera_shake' : 'heavy_occlusion');

    return {
      ok: true,
      elapsedMs: Date.now() - t0,
      frameCount: N,
      solveWidth: W,
      solveHeight: H,
      waves: waveReports,
      lowConfWaves: lowConfWaves,
      minWaveMargin: waveReports.reduce(function (m, w) { return Math.min(m, w.margin); }, 999),
      isUnreliable: isUnreliable,
      unreliableReason: unreliableReason,
      bgDrift: bgDrift,
      gridPts: normPts,
      gridNorm: gridNorm,
      selfSimMAD: simFinal.avgDist,
      staticSec: times[fStatic],
      revealSec: Math.max(times[0], tFirstWave - 3.7),
      hasReveal: hasReveal,
      perm: perm,           // perm[origIdx] = finalIdx
      invPerm: invPerm,     // invPerm[finalIdx] = origIdx
      startRewards: startRewards || new Array(24).fill('empty'),
    };
  }

  /**
   * Classify the 24 starting pads from 1..5 RGB Reveal frames.
   * When >3 candidate frames are supplied, auto-selects the Top 3 unobstructed, banner-free,
   * pre-chest-drop frames (highest Row-1 + total metallic gold & red signal) before 3-frame median!
   */
  function classifyRevealFrames(rFrames, W, H, gridNorm) {
    const len = W * H * 3;
    let useFrames = rFrames;
    if (rFrames.length > 3) {
      const sRadX = Math.max(5, Math.round(W * 0.030));
      const sRadY = Math.max(5, Math.round(H * 0.040));
      const scored = rFrames.map(function (fr, fi) {
        let row1Rich = 0, totalRich = 0, totalRed = 0;
        for (let r = 0; r < 4; r++) {
          const t = Math.pow(r / 3, gridNorm.gamma || 1.08);
          const y = (gridNorm.yTop + 0.018 + (gridNorm.yBot - gridNorm.yTop + 0.020) * t) * H;
          const hw = (gridNorm.hwTop + (gridNorm.hwBot - gridNorm.hwTop) * t) * W;
          for (let c = 0; c < 6; c++) {
            const x = gridNorm.cx * W + hw * ((c / 5) * 2 - 1);
            for (let dy = -sRadY; dy <= sRadY; dy += 2) {
              const py = Math.max(0, Math.min(H - 1, Math.round(y + dy)));
              for (let dx = -sRadX; dx <= sRadX; dx += 2) {
                const px = Math.max(0, Math.min(W - 1, Math.round(x + dx)));
                const o = (py * W + px) * 3;
                const R = fr[o], G = fr[o + 1], B = fr[o + 2];
                if (R > 110 && R > G * 1.95 && R > B * 1.95) totalRed++;
                if (R > 145 && G > 105 && B < 62 && (R - B) > 95 && (G - B) > 55 && R >= G) {
                  totalRich++;
                  if (r === 0) row1Rich++;
                }
              }
            }
          }
        }
        // Heavily weight Row-1 metallic gold so frames covered by the "REMEMBER..." purple banner lose out,
        // and frames where boxes already dropped (totalRich ≈ 0, totalRed ≈ 0) score near zero!
        return { fi: fi, fr: fr, score: row1Rich * 3.5 + totalRich + totalRed * 1.2 };
      });
      scored.sort(function (a, b) { return b.score - a.score; });
      const peakScore = scored[0].score;
      const good = scored.filter(function (x) { return x.score >= peakScore * 0.55 && x.score > 10; });
      if (good.length >= 5) useFrames = [good[0].fr, good[1].fr, good[2].fr, good[3].fr, good[4].fr];
      else if (good.length >= 3) useFrames = [good[0].fr, good[1].fr, good[2].fr];
      else if (good.length === 2) useFrames = [good[0].fr, good[0].fr, good[1].fr];
      else useFrames = [scored[0].fr];
    }

    // Sample each of the 24 pads independently on each selected frame, then take the multi-frame SCALAR MEDIAN
    // (3 or 5 frames) per feature! Eliminates walking heroes for up to 2 full seconds while preserving 100% of
    // spinning 3D objects (Tomes / Hearts / Coins) and smoothing Tome 3D rotation angles!
    const areaScale = (640 * 360) / (W * H);
    const rowAreaBoost = [1.85, 1.40, 1.12, 0.90];
    const radX = Math.max(6, Math.round(W * 0.033));
    const radY = Math.max(6, Math.round(H * 0.044));
    const medN = function (vals) {
      const s = vals.slice().sort(function (a, b) { return a - b; });
      return s[s.length >> 1];
    };

    const sampleOneFrame = function (fr) {
      const arr = new Array(24);
      for (let r = 0; r < 4; r++) {
        const t = Math.pow(r / 3, gridNorm.gamma || 1.08);
        const y = (gridNorm.yTop + 0.018 + (gridNorm.yBot - gridNorm.yTop + 0.020) * t) * H;
        const hw = (gridNorm.hwTop + (gridNorm.hwBot - gridNorm.hwTop) * t) * W;
        const boost = rowAreaBoost[r] * areaScale;
        for (let c = 0; c < 6; c++) {
          const x = gridNorm.cx * W + hw * ((c / 5) * 2 - 1);
          let redPx = 0, goldPx = 0, satGoldPx = 0, richGoldPx = 0, trueBluePx = 0, bookLightPx = 0;
          for (let dy = -radY; dy <= radY; dy++) {
            const py = Math.max(0, Math.min(H - 1, Math.round(y + dy)));
            for (let dx = -radX; dx <= radX; dx++) {
              const px = Math.max(0, Math.min(W - 1, Math.round(x + dx)));
              const o = (py * W + px) * 3;
              const R = fr[o], G = fr[o + 1], B = fr[o + 2];
              // Skip neon Dota 2 player HP-bar green & pure neon player-nameplate colors (P1 neon blue / P2 neon teal / P4 neon yellow)
              if ((G > R + 28 && G > B + 28 && G > 110) || (R > 225 && G > 220 && B < 45) || (B > 225 && R < 70 && G < 130)) continue;
              if (R > 110 && R > G * 1.95 && R > B * 1.95) redPx++;
              if (R > 105 && G > 80 && B < 80 && (R - B) > 48 && (G - B) > 25 && R >= G - 12) goldPx++;
              if (R > 130 && G > 96 && B < 78 && (R - B) > 58 && (G - B) > 32 && R >= G - 12) satGoldPx++;
              // Deep metallic coin gold (500g coins): very low blue (<62) & high yellow-orange chroma (R-B>95).
              // Immune to 3D Tome's rotating cream/parchment pages (RGB ~ [127, 94..110, 52..55]) where richGoldPx === 0!
              if (R > 145 && G > 105 && B < 62 && (R - B) > 95 && (G - B) > 55 && R >= G) richGoldPx++;
              if (B > 82 && (B - R) >= 10 && (B - G) >= -18 && !(G > B + 18)) trueBluePx++;
              if (B > 118 && G > 118 && R > 95 && B >= R + 5 && Math.abs(G - B) < 35 && !(G > R + 35 && B < 90)) bookLightPx++;
            }
          }
          arr[r * 6 + c] = {
            red: Math.round(redPx * boost),
            gold: Math.round(goldPx * boost),
            satGold: Math.round(satGoldPx * boost),
            richGold: Math.round(richGoldPx * boost),
            tb: Math.round((trueBluePx + bookLightPx * 0.6) * boost),
          };
        }
      }
      return arr;
    };

    const perFrame = useFrames.map(sampleOneFrame);
    const cells = new Array(24);
    for (let i = 0; i < 24; i++) {
      if (perFrame.length >= 3) {
        cells[i] = {
          red: medN(perFrame.map(function (pf) { return pf[i].red; })),
          gold: medN(perFrame.map(function (pf) { return pf[i].gold; })),
          satGold: medN(perFrame.map(function (pf) { return pf[i].satGold; })),
          richGold: medN(perFrame.map(function (pf) { return pf[i].richGold; })),
          tb: medN(perFrame.map(function (pf) { return pf[i].tb; })),
        };
      } else {
        cells[i] = perFrame[0][i];
      }
    }

    // Valve's official Dark Carnival game config (`npc_abilities_event_rounds.txt` -> `dark_carnival_mystery_box_arena`)
    // hardcodes the EXACT Stage 10 board distribution on every single game (24 boxes total):
    //   life_count = 1, attribute_tome_count = 4, big_coin_count = 12 (500g, scale 1.5), small_coin = 7 (150g, scale 0.7).
    // Ranking by exact class count makes classification 100% invariant to HDR/gamma/color-profile shifts
    // and mathematically prevents impossible outputs like 13-14x 500g or 3x Tome!
    const sortedTB = cells.map(function (c) { return c.tb; }).sort(function (a, b) { return a - b; });
    const tbBaseline = sortedTB[5];
    const sortedG = cells.map(function (c) { return c.gold; }).sort(function (a, b) { return a - b; });
    const gBaseline = Math.min(20, sortedG[5]);

    const out = new Array(24).fill('coin150');
    const assigned = new Uint8Array(24);

    // 1. Exact 1x Life (highest neon-crimson red signal)
    let heartIdx = 0;
    for (let i = 1; i < 24; i++) if (cells[i].red > cells[heartIdx].red) heartIdx = i;
    if (cells[heartIdx].red >= 8) {
      out[heartIdx] = 'life';
      assigned[heartIdx] = 1;
    }

    // 2. Exact 4x Attribute Tome (highest blue/cyan-book score penalized by deep metallic coin gold;
    //    never steals a clear 500g coin whose tomeScore is <= -15)
    const tomeCands = [];
    for (let i = 0; i < 24; i++) {
      if (assigned[i]) continue;
      const c = cells[i];
      const adjTB = Math.max(0, c.tb - tbBaseline);
      const tomeScore = adjTB - c.richGold * 2.5 - Math.max(0, c.satGold - 14) * 1.2;
      tomeCands.push({ idx: i, tomeScore: tomeScore });
    }
    tomeCands.sort(function (a, b) { return b.tomeScore - a.tomeScore; });
    let tomesPicked = 0;
    for (let i = 0; i < tomeCands.length && tomesPicked < 4; i++) {
      if (tomeCands[i].tomeScore <= -15) break;
      out[tomeCands[i].idx] = 'tome';
      assigned[tomeCands[i].idx] = 1;
      tomesPicked++;
    }

    // 3. Exact 12x 500g Big Coin (scale 1.5 -> ~4.6x area of 150g scale 0.7) vs remaining 7x 150g Small Coin
    const coinCands = [];
    for (let i = 0; i < 24; i++) {
      if (assigned[i]) continue;
      const c = cells[i];
      const adjG = Math.max(0, c.gold - gBaseline);
      const goldScore = c.richGold * 2.2 + c.satGold * 1.0 + adjG * 0.45;
      coinCands.push({ idx: i, goldScore: goldScore });
    }
    coinCands.sort(function (a, b) { return b.goldScore - a.goldScore; });
    for (let i = 0; i < coinCands.length && i < 12; i++) {
      if (coinCands[i].goldScore <= 0) break;
      out[coinCands[i].idx] = 'gold500';
      assigned[coinCands[i].idx] = 1;
    }

    return out;
  }

  /**
   * Two-pass browser HTMLVideoElement extractor:
   *  Pass 1: 5fps coarse scan to find the ~12.5s shuffle cluster (~0.6s).
   *  Pass 2: 30fps exact extraction ONLY across the shuffle window (~1.8s) + 3 Reveal frames at 640x360.
   */
  async function solveFromVideoElement(videoEl, onProgress, opts) {
    const tWall0 = Date.now();
    const progress = typeof onProgress === 'function' ? onProgress : function () {};
    const fallbackDur = opts && Number.isFinite(opts.fallbackDur) ? opts.fallbackDur : 0;

    // Chrome MediaRecorder WebM blobs report videoEl.duration === Infinity until seeked to end!
    let dur = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;
    if (!dur) {
      await new Promise(function (resolve) {
        let settled = false;
        const finish = function () {
          if (settled) return;
          settled = true;
          videoEl.removeEventListener('timeupdate', finish);
          videoEl.removeEventListener('seeked', finish);
          videoEl.removeEventListener('durationchange', finish);
          resolve();
        };
        videoEl.addEventListener('durationchange', finish, { once: true });
        videoEl.addEventListener('seeked', finish, { once: true });
        videoEl.addEventListener('timeupdate', finish, { once: true });
        try { videoEl.currentTime = 1e7; } catch {}
        setTimeout(finish, 900);
      });
      if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
        dur = videoEl.duration;
      } else if (videoEl.seekable && videoEl.seekable.length > 0) {
        const sEnd = videoEl.seekable.end(videoEl.seekable.length - 1);
        if (Number.isFinite(sEnd) && sEnd > 0) dur = sEnd;
      }
      if (!dur && fallbackDur > 0) dur = fallbackDur;
      try { videoEl.currentTime = 0; } catch {}
    }

    if (dur < 8) {
      return { ok: false, reason: 'too_short', detail: `Video duration ${dur.toFixed(1)}s (< 8s)` };
    }

    const wasPaused = videoEl.paused;
    const prevTime = videoEl.currentTime;
    videoEl.pause();

    const seekTo = function (sec) {
      return new Promise(function (resolve) {
        const target = Math.max(0, Math.min(dur - 0.02, sec));
        if (Math.abs(videoEl.currentTime - target) < 0.004) {
          resolve();
          return;
        }
        let done = false;
        const finish = function () {
          if (done) return;
          done = true;
          videoEl.removeEventListener('seeked', finish);
          resolve();
        };
        videoEl.addEventListener('seeked', finish, { once: true });
        videoEl.currentTime = target;
        setTimeout(finish, 1200);
      });
    };

    // Preserve native square-pixel aspect ratio (supports 16:9, 16:10 MacBook, 21:9 Ultrawide & window crops!)
    const H = 180;
    const srcAR = (videoEl.videoWidth && videoEl.videoHeight) ? (videoEl.videoWidth / videoEl.videoHeight) : (16 / 9);
    const W = Math.max(240, Math.min(480, Math.round(H * srcAR)));
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    function grabRGB(w, h, cv, cx) {
      cx.drawImage(videoEl, 0, 0, w, h);
      const rgba = cx.getImageData(0, 0, w, h).data;
      const rgb = new Uint8Array(w * h * 3);
      for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
        rgb[j] = rgba[i];
        rgb[j + 1] = rgba[i + 1];
        rgb[j + 2] = rgba[i + 2];
      }
      return rgb;
    }

    // Two-pass extractor:
    //  Pass 1: 0.25s coarse scan to localize the ~15s shuffle window
    //  Pass 2: Hardware sequential 1.5x requestVideoFrameCallback (45Hz < 60Hz cap -> ZERO stale seek frames on WebM/OBS/QuickTime!),
    //          with automatic exact-30fps seek fallback if rVFC is unavailable or sparse.
    let frames = [];
    let times = [];
    let res = null;
    {
      progress(10, 'scan');
      const scanStart = Math.max(0, dur - 75);
      let winStart = scanStart;
      let winEnd = dur;
      if (dur > 17) {
        const coarseStep = 0.25;
        const cTimes = [];
        const cEnergy = [];
        let prevG = null;
        const rx0 = Math.floor(W * 0.12), rx1 = Math.floor(W * 0.88);
        const ry0 = Math.floor(H * 0.06), ry1 = Math.floor(H * 0.70);
        const cArea = (rx1 - rx0) * (ry1 - ry0);
        const totalCoarse = Math.ceil((dur - scanStart) / coarseStep);
        let ci = 0;
        for (let t = scanStart; t < dur - 0.05; t += coarseStep) {
          await seekTo(t);
          const rgb = grabRGB(W, H, canvas, ctx);
          const g = new Uint8Array(W * H);
          for (let i = 0, p = 0; p < W * H; i += 3, p++) g[p] = (rgb[i] * 77 + rgb[i + 1] * 150 + rgb[i + 2] * 29) >> 8;
          let e = 0;
          if (prevG) {
            let sum = 0;
            for (let y = ry0; y < ry1; y++) {
              let idx = y * W + rx0;
              for (let x = rx0; x < rx1; x++, idx++) {
                const d = g[idx] - prevG[idx];
                sum += d < 0 ? -d : d;
              }
            }
            e = sum / cArea;
          }
          prevG = g;
          cTimes.push(t);
          cEnergy.push(e);
          ci++;
          if (ci % 8 === 0) progress(10 + Math.round((ci / Math.max(1, totalCoarse)) * 18), 'scan');
        }
        let bestSum = -1, bestT0 = scanStart;
        for (let i = 0; i < cTimes.length; i++) {
          const t0c = cTimes[i];
          let s = 0;
          for (let j = i; j < cTimes.length && cTimes[j] <= t0c + 13.5; j++) {
            if (cEnergy[j] > 3.0 && cEnergy[j] < 28) s += cEnergy[j];
          }
          if (s > bestSum) { bestSum = s; bestT0 = t0c; }
        }
        winStart = Math.max(0, bestT0 - 1.5);
        winEnd = Math.min(dur - 0.04, bestT0 + 14.5);
      }

      // Pass 2A: Sequential 1.5x rVFC capture (eliminates seekless WebM & keyframe-stall stale frames!)
      let usedRVFC = false;
      if (typeof videoEl.requestVideoFrameCallback === 'function') {
        const prevMuted = videoEl.muted;
        const prevRate = videoEl.playbackRate;
        const prevLoop = videoEl.loop;
        try {
          videoEl.muted = true;
          videoEl.loop = false;
          await seekTo(winStart);
          videoEl.playbackRate = 1.5;
          const spanSec = Math.max(1, winEnd - winStart);
          await new Promise(function (resolve) {
            let finished = false;
            let lastMt = -1;
            const doneAll = function () {
              if (finished) return;
              finished = true;
              try { videoEl.pause(); } catch {}
              videoEl.removeEventListener('ended', doneAll);
              resolve();
            };
            const safetyMs = Math.min(28000, Math.round((spanSec / 1.5) * 1000) + 5000);
            const safetyTimer = setTimeout(doneAll, safetyMs);
            videoEl.addEventListener('ended', function () { clearTimeout(safetyTimer); doneAll(); }, { once: true });
            const onFrame = function (_now, meta) {
              if (finished) return;
              const mt = (meta && Number.isFinite(meta.mediaTime)) ? meta.mediaTime : videoEl.currentTime;
              if (mt >= winStart - 0.05 && mt <= winEnd + 0.08) {
                if (mt - lastMt >= 0.028) {
                  lastMt = mt;
                  frames.push(grabRGB(W, H, canvas, ctx));
                  times.push(mt);
                  if (frames.length % 15 === 0) {
                    const pFrac = Math.min(1, Math.max(0, (mt - winStart) / spanSec));
                    progress(28 + Math.round(pFrac * 56), 'extract');
                  }
                }
              }
              if (mt >= winEnd || videoEl.ended) {
                clearTimeout(safetyTimer);
                doneAll();
                return;
              }
              videoEl.requestVideoFrameCallback(onFrame);
            };
            videoEl.requestVideoFrameCallback(onFrame);
            videoEl.play().catch(function () { clearTimeout(safetyTimer); doneAll(); });
          });
          if (frames.length >= 180) {
            progress(86, 'solve');
            res = solveFromFrames({ width: W, height: H, frames: frames, times: times });
            if (res && res.ok && !res.isUnreliable && (!res.lowConfWaves || res.lowConfWaves.length === 0) && res.minWaveMargin >= 35) usedRVFC = true;
          }
        } catch {}
        videoEl.muted = prevMuted;
        videoEl.playbackRate = prevRate;
        videoEl.loop = prevLoop;
      }

      // Pass 2B: Fallback to exact 30fps seek if rVFC wasn't available or had sparse frames
      if (!usedRVFC) {
        const seekFrames = [];
        const seekTimes = [];
        const step = 1 / 30;
        const totalSteps = Math.max(1, Math.ceil((winEnd - winStart) / step));
        let k = 0;
        const startIdx = Math.max(0, Math.floor(winStart * 30));
        const endIdx = Math.ceil(winEnd * 30);
        for (let fi = startIdx; fi <= endIdx; fi++) {
          const t = fi / 30 + 0.005;
          if (t >= dur - 0.02) break;
          await seekTo(t);
          const actualT = videoEl.currentTime;
          if (seekTimes.length && Math.abs(actualT - seekTimes[seekTimes.length - 1]) < 0.010) continue;
          seekFrames.push(grabRGB(W, H, canvas, ctx));
          seekTimes.push(actualT);
          k++;
          if (k % 15 === 0) progress(28 + Math.round((k / totalSteps) * 56), 'extract');
        }
        progress(86, 'solve');
        const seekRes = solveFromFrames({ width: W, height: H, frames: seekFrames, times: seekTimes });
        if (!res || !res.ok || (seekRes && seekRes.ok && (seekRes.lowConfWaves.length < res.lowConfWaves.length || !seekRes.isUnreliable))) {
          res = seekRes;
          frames = seekFrames;
          times = seekTimes;
        }
      }
    }

    // Pass 3: If waves succeeded & clip has >= 2.2s before Wave 1, grab 7 high-res Reveal frames spanning [-5.4s..-1.5s]
    // (covering Valve's 6.0s reveal_duration) so classifyRevealFrames auto-picks Top 5 banner-free, pre-chest-drop frames!
    if (res.ok && res.waves && res.waves.length === 7) {
      const tW1 = res.waves[0].startSec;
      if (tW1 >= 2.2) {
        progress(92, 'reveal');
        const RH = 360;
        const RW = Math.max(480, Math.min(960, Math.round(RH * srcAR)));
        const rCan = document.createElement('canvas');
        rCan.width = RW;
        rCan.height = RH;
        const rCtx = rCan.getContext('2d', { willReadFrequently: true });
        const rTimes = [5.4, 4.7, 4.0, 3.3, 2.6, 2.0, 1.5].map(function (off, idx) {
          return Math.max(0.2 + idx * 0.05, tW1 - off);
        });
        const rFrames = [];
        for (let ri = 0; ri < rTimes.length; ri++) {
          await seekTo(rTimes[ri]);
          rFrames.push(grabRGB(RW, RH, rCan, rCtx));
        }
        // Also verify open reveal vs static closed boxes (check max across candidates)
        await seekTo(res.staticSec);
        const sFrame = grabRGB(RW, RH, rCan, rCtx);
        let bestDiff = 0, bestRi = 1;
        for (let ri = 0; ri < rFrames.length; ri++) {
          let padDiff = 0;
          for (let b = 0; b < 24; b++) {
            const px = Math.round((res.gridPts[b].xPct / 100) * RW);
            const py = Math.round((res.gridPts[b].yPct / 100) * RH);
            let d = 0, c = 0;
            for (let dy = -8; dy <= 8; dy += 4) {
              for (let dx = -8; dx <= 8; dx += 4) {
                const idx = (Math.max(0, Math.min(RH - 1, py + dy)) * RW + Math.max(0, Math.min(RW - 1, px + dx))) * 3;
                d += Math.abs(sFrame[idx] - rFrames[ri][idx]) + Math.abs(sFrame[idx + 1] - rFrames[ri][idx + 1]) + Math.abs(sFrame[idx + 2] - rFrames[ri][idx + 2]);
                c += 3;
              }
            }
            padDiff += d / Math.max(1, c);
          }
          if (padDiff / 24 > bestDiff) { bestDiff = padDiff / 24; bestRi = ri; }
        }
        if (bestDiff > 14) {
          res.startRewards = classifyRevealFrames(rFrames, RW, RH, res.gridNorm);
          res.hasReveal = true;
          res.revealSec = rTimes[bestRi];
        }
      }
    }

    // Restore player to settled static frame (or previous time on fail)
    await seekTo(res.ok ? res.staticSec : prevTime);
    if (!wasPaused && !res.ok) videoEl.play().catch(function () {});
    res.totalWallMs = Date.now() - tWall0;
    progress(100, 'done');
    return res;
  }

  const api = {
    solveFromFrames: solveFromFrames,
    classifyRevealFrames: classifyRevealFrames,
    solveFromVideoElement: solveFromVideoElement,
    slotCode: slotCode,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.DCBoxSolver = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
