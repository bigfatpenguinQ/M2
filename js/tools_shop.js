/* ============================================================================
 * Midway of Madness — Realistic In-Game Shop Reroll Simulator (#/tools/shop)
 * 100% Data-Driven from Valve's master__dark_carnival_game_mode.vdata & libserver:
 *   - Cumulative Reroll Cost (NEVER resets across rounds/acts):
 *       cost = floor((Base(Act) + 15*n + 5*n^2) * (1 - rerollDiscount))
 *       Act 1 = 50g | Act 2 = 125g | Act 3 = 200g; maxed blessings: -5% & 2 free
 *   - Stage Max Item Cost Cap (1-1: 1000g, 1-2: 2000g, 1-3/1-4: 3000g,
 *       1-5: 4000g, 2-1: 6000g, 2-2..3-4: 10000g; 1-1 gems capped at T1)
 *   - Shop Anti-RNG Weights:
 *       upgrade_weight_mult = 12.0 (builds from held components!)
 *       not_affordable_mult = 0.04 (open) / 0.20 (reroll)
 *       skipped_affordable_mult = 0.05 | already_seen_mult = 0.50
 *       antique_weight_mult = 0.10 | 0g Column Cycling on purchase + 10s 100% sell
 *   - Augment Slots (3 base + 1 blessing):
 *       10% Universal Item Affix sub-pool (stat 75, active 75, adj 30 [T2+],
 *       all 5 [T2+], extra_charge 75 [T4]), 90% Hero Skills + Owned Souvenirs
 *   - LTO Slots (1 base + 1 blessing, -20%/-25%):
 *       Item 63 / Shard 15 / Souvenir 13 / Upgrader 5 / Cleanser 5
 * ============================================================================ */
(function () {
  'use strict';

  const STAGES = [
    { idx: 0, stage: 1, act: 1, code: '1-1', zh: '第1幕 1-1 常规战', en: 'Act 1 · 1-1 Combat', maxCost: 1000, rerollBase: 50, roundGold: 800, maxTier: 1 },
    { idx: 1, stage: 2, act: 1, code: '1-2', zh: '第1幕 1-2 常规战', en: 'Act 1 · 1-2 Combat', maxCost: 2000, rerollBase: 50, roundGold: 1100, maxTier: 4 },
    { idx: 2, stage: 3, act: 1, code: '1-3', zh: '第1幕 1-3 常规战', en: 'Act 1 · 1-3 Combat', maxCost: 3000, rerollBase: 50, roundGold: 1500, maxTier: 4 },
    { idx: 3, stage: 4, act: 1, code: '1-4', zh: '第1幕 1-4 幕间Boss', en: 'Act 1 · 1-4 Mid-Boss', maxCost: 3000, rerollBase: 50, roundGold: 2000, maxTier: 4 },
    { idx: 4, stage: 5, act: 1, code: '1-5', zh: '第1幕 1-5 奖励关后', en: 'Act 1 · 1-5 Post-Bonus', maxCost: 4000, rerollBase: 125, roundGold: 900, maxTier: 4 },
    { idx: 5, stage: 6, act: 2, code: '2-1', zh: '第2幕 2-1 常规战', en: 'Act 2 · 2-1 Combat', maxCost: 6000, rerollBase: 125, roundGold: 2000, maxTier: 4 },
    { idx: 6, stage: 7, act: 2, code: '2-2', zh: '第2幕 2-2 常规战', en: 'Act 2 · 2-2 Combat', maxCost: 10000, rerollBase: 125, roundGold: 2250, maxTier: 4 },
    { idx: 7, stage: 8, act: 2, code: '2-3', zh: '第2幕 2-3 常规战', en: 'Act 2 · 2-3 Combat', maxCost: 10000, rerollBase: 125, roundGold: 2500, maxTier: 4 },
    { idx: 8, stage: 9, act: 2, code: '2-4', zh: '第2幕 2-4 幕间Boss', en: 'Act 2 · 2-4 Mid-Boss', maxCost: 10000, rerollBase: 125, roundGold: 3000, maxTier: 4 },
    { idx: 9, stage: 10, act: 2, code: '2-5', zh: '第2幕 2-5 开箱关后', en: 'Act 2 · 2-5 Post-Shuffle', maxCost: 10000, rerollBase: 200, roundGold: 1500, maxTier: 4 },
    { idx: 10, stage: 11, act: 3, code: '3-1', zh: '第3幕 3-1 常规战', en: 'Act 3 · 3-1 Combat', maxCost: 10000, rerollBase: 200, roundGold: 3000, maxTier: 4 },
    { idx: 11, stage: 12, act: 3, code: '3-2', zh: '第3幕 3-2 常规战', en: 'Act 3 · 3-2 Combat', maxCost: 10000, rerollBase: 200, roundGold: 3500, maxTier: 4 },
    { idx: 12, stage: 13, act: 3, code: '3-3', zh: '第3幕 3-3 竞技场坚守', en: 'Act 3 · 3-3 Arena Holdout', maxCost: 10000, rerollBase: 200, roundGold: 4000, maxTier: 4 },
    { idx: 13, stage: 14, act: 3, code: '3-4', zh: '第3幕 3-4 终局前商店', en: 'Act 3 · 3-4 Pre-Boss Shop', maxCost: 10000, rerollBase: 200, roundGold: 0, maxTier: 4 },
  ];

  const TIER_META = {
    1: { zh: '普通', en: 'Common', color: '#cbd5e1', bg: 'rgba(148,163,184,0.13)', border: 'rgba(148,163,184,0.38)', baseCost: 250 },
    2: { zh: '罕见', en: 'Uncommon', color: '#4ade80', bg: 'rgba(74,222,128,0.13)', border: 'rgba(74,222,128,0.42)', baseCost: 500 },
    3: { zh: '稀有', en: 'Rare', color: '#60a5fa', bg: 'rgba(96,165,250,0.15)', border: 'rgba(96,165,250,0.46)', baseCost: 800 },
    4: { zh: '传说', en: 'Legendary', color: '#c084fc', bg: 'rgba(192,132,252,0.16)', border: 'rgba(192,132,252,0.52)', baseCost: 1200 },
  };

  // Exact m_vecComponentItemAffixWeights from master__dark_carnival_game_mode.vdata (L220-245)
  // Note: binary audit verified m_bRequiresActiveItem does NOT gate or boost item_active_bonus in shop!
  const UNIVERSAL_ITEM_AFFIXES = [
    {
      id: 'item_dark_carnival_affix_item_stat_bonus',
      zh: '物品基础属性强化',
      en: 'Item Base Stats',
      icon: 'art/antiques/dark_carnival_affix_item_stat_bonus.png',
      weight: 75,
      minTier: 1,
      vals: ['+25%', '+50%', '+75%', '+100%'],
    },
    {
      id: 'item_dark_carnival_affix_item_active_bonus',
      zh: '物品主动技能强化',
      en: 'Item Active Ability',
      icon: 'art/antiques/dark_carnival_affix_item_active_bonus.png',
      weight: 75,
      minTier: 1,
      vals: ['+30%', '+55%', '+80%', '+105%'],
    },
    {
      id: 'item_dark_carnival_affix_support_adjacent',
      zh: '相邻宝石增幅 (仅T2+)',
      en: 'Adjacent Augment Boost (T2+)',
      icon: 'art/antiques/dark_carnival_affix_support_all.png',
      weight: 30,
      minTier: 2,
      vals: ['—', '+20%', '+35%', '+50%'],
    },
    {
      id: 'item_dark_carnival_affix_support_all',
      zh: '全栏位强化增幅 (仅T2+)',
      en: 'Augment Amplifier (T2+)',
      icon: 'art/antiques/dark_carnival_affix_support_all.png',
      weight: 5,
      minTier: 2,
      vals: ['—', '+15%', '+25%', '+35%'],
    },
    {
      id: 'item_dark_carnival_affix_item_extra_charge',
      zh: '物品额外充能 (仅T4传说)',
      en: 'Item Extra Charge (T4 Only)',
      icon: 'art/antiques/dark_carnival_affix_item_active_bonus.png',
      weight: 75,
      minTier: 4,
      vals: ['—', '—', '—', '+1'],
    },
  ];

  const BLESSING_PRESETS = {
    maxed: {
      shopSlots: 4,       // 3 base + 1 shop_slot_1
      augSlots: 4,        // 3 base + 1 augment_frequency_1
      ltoSlots: 2,        // 1 base + 1 lto_slot
      freeRerolls: 2,     // free_reroll_2 + free_reroll_3
      rerollDiscount: 5,  // shop_reroll_cost_1 (+5%)
      discountPct: 25,    // 20% base + 5% (discount_amount_1..3)
      extraDiscountChance: 0.5, // discount_item_1 (50%)
      augmentDiscount: 5, // augment_cost_1..3 (+5%)
      luckPct: 36,        // luck_1..6 (+36%)
      legendaryDouble: true, // legendary_augment_chance_1
    },
    none: {
      shopSlots: 3,
      augSlots: 3,
      ltoSlots: 1,
      freeRerolls: 0,
      rerollDiscount: 0,
      discountPct: 20,
      extraDiscountChance: 0,
      augmentDiscount: 0,
      luckPct: 0,
      legendaryDouble: false,
    },
  };

  let cachedIndex = null;

  function isZh() {
    const lang = String((window.DC && window.DC.state && window.DC.state.lang) || 'zh').toLowerCase();
    return lang.startsWith('zh');
  }

  function esc(s) {
    return window.DC && DC.escapeHtml ? DC.escapeHtml(String(s == null ? '' : s)) : String(s == null ? '' : s);
  }

  function fmtNum(n) {
    return window.DC && DC.fmtNum ? DC.fmtNum(n) : String(Math.round(Number(n || 0)));
  }

  function getItemIndex() {
    if (cachedIndex && cachedIndex.itemsCount === (((DC.data && DC.data.shop_matrix && DC.data.shop_matrix.items) || []).length)) {
      return cachedIndex;
    }
    const sm = (DC.data && DC.data.shop_matrix) || {};
    const items = Array.isArray(sm.items) ? sm.items : [];
    const compMeta = sm.comp_meta || {};
    const byId = {};

    for (const it of items) {
      byId[it.id] = {
        id: it.id,
        cn: it.cn || it.en || it.id,
        en: it.en || it.cn || it.id,
        icon: it.icon || '',
        cost: Number(it.cost || 0),
        kind: it.kind || 'item',
        isAntique: it.kind === 'antique',
        direct_heroes: Array.isArray(it.direct_heroes) ? it.direct_heroes : [],
        via_heroes: it.via_heroes || {},
        recipes: Array.isArray(it.recipes) ? it.recipes : [],
      };
    }
    for (const [cid, meta] of Object.entries(compMeta)) {
      if (!byId[cid]) {
        const fbEn = cid === 'item_boots' ? 'Boots of Speed' : (meta.en || meta.cn || cid);
        byId[cid] = {
          id: cid,
          cn: meta.cn || fbEn,
          en: fbEn,
          icon: meta.icon || '',
          cost: Number(meta.cost || 0),
          kind: 'component',
          isAntique: false,
          direct_heroes: [],
          via_heroes: {},
          recipes: Array.isArray(meta.recipes) ? meta.recipes : [],
        };
      } else if ((!byId[cid].recipes || !byId[cid].recipes.length) && Array.isArray(meta.recipes) && meta.recipes.length) {
        byId[cid].recipes = meta.recipes;
      }
    }

    // Build reverse map: compId -> parent itemIds
    const buildsInto = {};
    for (const it of Object.values(byId)) {
      for (const rec of (it.recipes || [])) {
        for (const cid of (rec.comps || [])) {
          if (!buildsInto[cid]) buildsInto[cid] = new Set();
          buildsInto[cid].add(it.id);
        }
      }
    }

    cachedIndex = { byId, buildsInto, itemsCount: items.length };
    return cachedIndex;
  }

  function getHeroPool(heroSlug) {
    const { byId } = getItemIndex();
    const directSet = new Set();
    const allSet = new Set();

    for (const it of Object.values(byId)) {
      if (it.id === 'item_aghanims_shard') continue;
      if (it.direct_heroes.includes(heroSlug)) {
        directSet.add(it.id);
        allSet.add(it.id);
      }
    }

    // Recursively pull every recipe component into this hero's shop pool
    const queue = Array.from(allSet);
    while (queue.length) {
      const curId = queue.shift();
      const it = byId[curId];
      if (!it || !it.recipes) continue;
      for (const rec of it.recipes) {
        for (const cid of (rec.comps || [])) {
          if (cid === 'item_aghanims_shard') continue;
          if (!allSet.has(cid) && byId[cid] && byId[cid].cost > 0) {
            allSet.add(cid);
            queue.push(cid);
          }
        }
      }
    }

    const shopItems = Array.from(allSet)
      .map((id) => byId[id])
      .filter((it) => it && it.cost > 0)
      .sort((a, b) => a.cost - b.cost || a.cn.localeCompare(b.cn, 'zh-Hans-CN'));

    // Hero skill affixes
    const allHeroAffixes = (DC.entriesByCategory && DC.entriesByCategory.hero) || [];
    const heroAffixes = allHeroAffixes.filter((e) => e.hero === heroSlug);

    // Hero available souvenirs (relics)
    const allRelics = (DC.entriesByCategory && DC.entriesByCategory.relic) || [];
    const relics = allRelics.filter((r) => r.hero === heroSlug || (Array.isArray(r.heroes) && r.heroes.includes(heroSlug)));

    // Souvenir affixes indexed by relic ID
    const allSouvAffixes = (DC.entriesByCategory && DC.entriesByCategory.souvenir) || [];
    const souvAffixByRelic = {};
    for (const sa of allSouvAffixes) {
      if (!sa.target) continue;
      if (!souvAffixByRelic[sa.target]) souvAffixByRelic[sa.target] = [];
      souvAffixByRelic[sa.target].push(sa);
    }

    return { shopItems, directSet, heroAffixes, relics, souvAffixByRelic };
  }

  function getBlessing(state) {
    return state.shopBlessing === 'none' ? BLESSING_PRESETS.none : BLESSING_PRESETS.maxed;
  }

  function getStageObj(state) {
    const idx = Math.max(0, Math.min(STAGES.length - 1, Number(state.shopStageIdx || 0)));
    return STAGES[idx];
  }

  function calcNextRerollCost(state) {
    if (Number(state.shopFreeRerolls || 0) > 0) return 0;
    const st = getStageObj(state);
    const bl = getBlessing(state);
    const n = Math.max(0, Number(state.shopRerollCount || 0));
    const raw = st.rerollBase + 15 * n + 5 * n * n;
    return Math.floor(raw * (1 - bl.rerollDiscount / 100));
  }

  function calcRerollCostAt(stageObj, bl, n) {
    const raw = stageObj.rerollBase + 15 * n + 5 * n * n;
    return Math.floor(raw * (1 - bl.rerollDiscount / 100));
  }

  // Evaluate how much of item's recipe is already owned in inventory
  function evaluateRecipeMatch(itemId, inventory) {
    const { byId } = getItemIndex();
    const item = byId[itemId];
    if (!item) return { fullCost: 0, payCost: 0, matchedSlots: [], isUpgrade: false };
    const fullCost = item.cost;
    if (!item.recipes || !item.recipes.length || !inventory.length) {
      return { fullCost, payCost: fullCost, matchedSlots: [], isUpgrade: false };
    }

    let bestMatch = null;
    for (const rec of item.recipes) {
      const comps = rec.comps || [];
      if (!comps.length) continue;
      const usedIdx = new Set();
      let saved = 0;
      const matchedSlots = [];
      for (const cid of comps) {
        const idx = inventory.findIndex((inv, i) => inv.id === cid && !usedIdx.has(i));
        if (idx >= 0) {
          usedIdx.add(idx);
          matchedSlots.push(idx);
          saved += (byId[cid] ? byId[cid].cost : 0);
        }
      }
      if (matchedSlots.length > 0) {
        const payCost = Math.max(0, fullCost - saved);
        if (!bestMatch || saved > bestMatch.saved) {
          bestMatch = { fullCost, payCost, saved, matchedSlots, isUpgrade: true };
        }
      }
    }
    return bestMatch || { fullCost, payCost: fullCost, matchedSlots: [], isUpgrade: false };
  }

  function computeItemPoolWeights(state, pool, isReroll, excludeIds) {
    const st = getStageObj(state);
    const inv = state.shopInventory || [];
    const seen = state.shopSeenThisRound || new Set();
    const skipped = state.shopSkippedAff || new Set();
    const gold = state.shopInfiniteGold ? 999999 : Math.max(0, Number(state.shopGold || 0));
    const ownedIds = new Set(inv.map((x) => x.id));

    const candidates = [];
    let totalW = 0;

    for (const it of pool.shopItems) {
      if (excludeIds && excludeIds.has(it.id)) continue;
      // Don't offer duplicate unique antiques already held
      if (it.isAntique && ownedIds.has(it.id)) continue;

      const match = evaluateRecipeMatch(it.id, inv);
      // Stage shop cap checks effective remaining cost (or item cost if no components held)
      if (match.payCost > st.maxCost) continue;

      let w = it.isAntique ? 0.10 : 1.0;
      // Verified vdata L11 & L28: m_flShopUpgradeItemWeightMultiplier = 12.0,
      // m_flAntiqueUpgradeItemWeightEffectiveness = 0.75 for antique upgrades!
      if (match.isUpgrade) {
        w *= it.isAntique ? (12.0 * 0.75) : 12.0;
      }

      const affordable = match.payCost <= gold;
      if (!affordable) {
        w *= isReroll ? 0.20 : 0.04;
      }
      if (skipped.has(it.id)) {
        w *= 0.05;
      } else if (seen.has(it.id)) {
        w *= 0.50;
      }

      if (w > 0) {
        candidates.push({ item: it, weight: w, match, affordable });
        totalW += w;
      }
    }
    return { candidates, totalW };
  }

  // Recompute unsold equipment shelf prices & 12x badges whenever inventory changes
  function refreshCurrentOfferPrices(state) {
    const offer = state.shopOffer;
    if (!offer) return;
    const inv = state.shopInventory || [];
    for (const slot of (offer.items || [])) {
      if (!slot || slot.sold) continue;
      const m = evaluateRecipeMatch(slot.id, inv);
      slot.isUpgrade = m.isUpgrade;
      slot.baseCost = m.payCost;
      slot.cost = Math.floor(m.payCost * (1 - (slot.discountPct || 0) / 100));
    }
    for (const lto of (offer.ltos || [])) {
      if (!lto || lto.sold || lto.type !== 'item') continue;
      const m = evaluateRecipeMatch(lto.id, inv);
      lto.isUpgrade = m.isUpgrade;
      lto.baseCost = m.payCost;
      lto.cost = Math.floor(m.payCost * (1 - (lto.discountPct || 0) / 100));
    }
  }

  function pickWeighted(list, totalW) {
    if (!list.length || totalW <= 0) return null;
    let r = Math.random() * totalW;
    for (const c of list) {
      r -= c.weight;
      if (r <= 0) return c;
    }
    return list[list.length - 1];
  }

  function calcTierOdds(state) {
    const st = getStageObj(state);
    if (st.maxTier <= 1) {
      return { p1: 1, p2: 0, p3: 0, p4: 0 };
    }
    const bl = getBlessing(state);
    const luckMult = 1 + bl.luckPct / 100;
    const rolls = Math.max(0, Number(state.shopAugRolls || 0));
    const legBase = 0.01 + 0.002 * rolls;
    const p4 = Math.min(0.40, legBase * (bl.legendaryDouble ? 2 : 1) * luckMult);
    const p3 = Math.min(0.45, 0.08 * luckMult);
    const p2 = Math.min(0.75, 0.30 * luckMult);
    const sumHigh = p4 + p3 + p2;
    if (sumHigh >= 1) {
      return { p1: 0, p2: p2 / sumHigh, p3: p3 / sumHigh, p4: p4 / sumHigh };
    }
    return { p1: 1 - sumHigh, p2, p3, p4 };
  }

  function rollAugmentTier(state) {
    const o = calcTierOdds(state);
    const r = Math.random();
    if (r < o.p4) return 4;
    if (r < o.p4 + o.p3) return 3;
    if (r < o.p4 + o.p3 + o.p2) return 2;
    return 1;
  }

  function getAugmentCost(tier, bl) {
    const base = (TIER_META[tier] || TIER_META[1]).baseCost;
    return Math.floor(base * (1 - bl.augmentDiscount / 100));
  }

  function buildAugmentCandidatePool(state, pool, tier) {
    const ownedSouv = state.shopSouvenirs || [];
    const ownedGems = state.shopGems || [];

    // Count owned gems per target ability/souvenir for +0.25 stacking bias
    const targetCounts = {};
    for (const g of ownedGems) {
      const k = g.target || g.id;
      targetCounts[k] = (targetCounts[k] || 0) + 1;
    }

    // 10% Universal Item Affix sub-pool (filtered by tier)
    const univCands = UNIVERSAL_ITEM_AFFIXES.filter((a) => tier >= a.minTier).map((a) => ({
      kind: 'universal',
      id: a.id,
      zh: a.zh,
      en: a.en,
      icon: a.icon,
      valText: a.vals[tier - 1] || '',
      weight: a.weight,
      target: a.id,
    }));
    const univTotal = univCands.reduce((s, x) => s + x.weight, 0);

    // 90% Hero Skill + Owned Souvenir Affix sub-pool
    // Verified vdata L208-211: Ability=1.0, Shard/Scepter=1.25, Innate=0.5, Souvenir=1.0
    const heroAbList = (DC.data && DC.data.hero_abilities && DC.data.hero_abilities[state.shopHero]) || [];
    const abMetaById = {};
    for (const a of heroAbList) {
      abMetaById[a.id] = a;
    }
    const heroCands = [];
    for (const e of pool.heroAffixes) {
      const key = e.target || e.id;
      const ab = abMetaById[key];
      const abStr = ab ? `${ab.cn || ''} ${ab.en || ''} ${(ab.midway_changes || []).join(' ')}` : '';
      let baseW = 1.0;
      if (/先天|innate/i.test(abStr) || /_innate_/i.test(key)) {
        baseW = 0.5;
      } else if (state.shopHasShard && /魔晶|shard/i.test(abStr)) {
        baseW = 1.25;
      }
      const bias = baseW + 0.25 * (targetCounts[key] || 0);
      const valText = formatEntryTierVal(e, tier);
      heroCands.push({
        kind: 'hero',
        id: e.id,
        zh: e.title || e.en || e.id,
        en: e.en || e.title || e.id,
        icon: e.icon || '',
        valText,
        weight: bias,
        target: key,
      });
    }
    for (const rid of ownedSouv) {
      const list = pool.souvAffixByRelic[rid] || [];
      for (const sa of list) {
        const key = sa.target || sa.id;
        const bias = 1.0 + 0.25 * (targetCounts[key] || 0);
        const valText = formatEntryTierVal(sa, tier);
        heroCands.push({
          kind: 'souvenir',
          id: sa.id,
          zh: sa.title || sa.en || sa.id,
          en: sa.en || sa.title || sa.id,
          icon: sa.icon || '',
          valText,
          weight: bias,
          target: key,
        });
      }
    }
    const heroTotal = heroCands.reduce((s, x) => s + x.weight, 0);

    return { univCands, univTotal, heroCands, heroTotal };
  }

  function formatEntryTierVal(entry, tier) {
    if (!entry || !Array.isArray(entry.rows) || !entry.rows.length) return '';
    const r = entry.rows[0];
    if (Array.isArray(r.tiers) && r.tiers.length >= tier) {
      const v = r.tiers[tier - 1];
      return v != null ? String(v) : '';
    }
    if (typeof r.raw === 'string') {
      const parts = r.raw.trim().split(/\s+/);
      if (parts.length >= tier) return parts[tier - 1];
      return parts[0] || '';
    }
    return '';
  }

  function rollOneAugment(state, pool, usedIds) {
    const bl = getBlessing(state);
    const tier = rollAugmentTier(state);
    const { univCands, univTotal, heroCands, heroTotal } = buildAugmentCandidatePool(state, pool, tier);

    const pickUniv = Math.random() < 0.10;
    let chosen = null;
    if (pickUniv && univCands.length) {
      const avail = univCands.filter((c) => !usedIds.has(c.id));
      const list = avail.length ? avail : univCands;
      chosen = pickWeighted(list, list.reduce((s, x) => s + x.weight, 0));
    } else if (heroCands.length) {
      const avail = heroCands.filter((c) => !usedIds.has(c.id));
      const list = avail.length ? avail : heroCands;
      chosen = pickWeighted(list, list.reduce((s, x) => s + x.weight, 0));
    } else if (univCands.length) {
      chosen = pickWeighted(univCands, univTotal);
    }

    if (!chosen) return null;
    usedIds.add(chosen.id);
    return {
      ...chosen,
      tier,
      cost: getAugmentCost(tier, bl),
      sold: false,
    };
  }

  function rollOneLto(state, pool, usedLtoKeys) {
    const bl = getBlessing(state);
    const discMult = 1 - bl.discountPct / 100;
    const ownedSouv = new Set(state.shopSouvenirs || []);
    const availRelics = pool.relics.filter((r) => !ownedSouv.has(r.id) && !usedLtoKeys.has(r.id));

    const weights = [
      { type: 'item', w: 63 },
      { type: 'shard', w: (!state.shopHasShard && !usedLtoKeys.has('shard')) ? 15 : 0 },
      { type: 'souvenir', w: (ownedSouv.size < 4 && availRelics.length > 0) ? 13 : 0 },
      { type: 'upgrader', w: 5 },
      { type: 'cleanser', w: 5 },
    ].filter((x) => x.w > 0);
    const sumW = weights.reduce((s, x) => s + x.w, 0);
    const picked = pickWeighted(weights, sumW);
    if (!picked) return null;

    if (picked.type === 'shard') {
      usedLtoKeys.add('shard');
      const base = 1400;
      return {
        type: 'shard',
        id: 'item_aghanims_shard',
        zh: '阿哈利姆魔晶',
        en: "Aghanim's Shard",
        icon: 'art/items/aghanims_shard.png',
        baseCost: base,
        cost: Math.floor(base * discMult),
        discountPct: bl.discountPct,
        sold: false,
      };
    }
    if (picked.type === 'souvenir' && availRelics.length) {
      const r = availRelics[Math.floor(Math.random() * availRelics.length)];
      usedLtoKeys.add(r.id);
      const base = 1000;
      return {
        type: 'souvenir',
        id: r.id,
        zh: r.title || r.en || r.id,
        en: r.en || r.title || r.id,
        icon: r.icon || '',
        baseCost: base,
        cost: Math.floor(base * discMult),
        discountPct: bl.discountPct,
        sold: false,
      };
    }
    if (picked.type === 'upgrader') {
      const base = 625;
      return {
        type: 'upgrader',
        id: 'item_dark_carnival_augment_upgrader',
        zh: '宝石升阶卷轴',
        en: 'Augment Upgrader',
        icon: 'art/antiques/dark_carnival_affix_support_all.png',
        baseCost: base,
        cost: Math.floor(base * discMult),
        discountPct: bl.discountPct,
        sold: false,
      };
    }
    if (picked.type === 'cleanser') {
      const base = 625;
      return {
        type: 'cleanser',
        id: 'item_dark_carnival_augment_cleanser',
        zh: '宝石净化卷轴',
        en: 'Augment Cleanser',
        icon: 'art/antiques/dark_carnival_affix_item_stat_bonus.png',
        baseCost: base,
        cost: Math.floor(base * discMult),
        discountPct: bl.discountPct,
        sold: false,
      };
    }
    // Item LTO: apply verified vdata L35-37 constraints:
    // - m_nLimitedTimeOfferLateRoundStart = 4 -> min item cost >= 1200g from stage 4+
    // - m_flLimitedTimeOfferMaxCostPercentOfGold = 150 -> discounted cost <= 150% of current gold (unless infinite gold)
    const st = getStageObj(state);
    const { candidates } = computeItemPoolWeights(state, pool, true, usedLtoKeys);
    const maxGoldCap = state.shopInfiniteGold ? Infinity : Math.max(1000, Number(state.shopGold || 0) * 1.5);
    const minLtoCost = st.stage >= 4 ? 1200 : 0;
    let ltoCands = candidates.filter((c) => {
      const discCost = Math.floor(c.match.payCost * discMult);
      return c.item.cost >= minLtoCost && discCost <= maxGoldCap;
    });
    if (!ltoCands.length) ltoCands = candidates;
    const ltoTotalW = ltoCands.reduce((s, c) => s + c.weight, 0);
    const pick = pickWeighted(ltoCands, ltoTotalW);
    if (!pick) return null;
    usedLtoKeys.add(pick.item.id);
    const baseCost = pick.match.payCost;
    return {
      type: 'item',
      id: pick.item.id,
      zh: pick.item.cn,
      en: pick.item.en,
      icon: pick.item.icon,
      isAntique: pick.item.isAntique,
      isUpgrade: pick.match.isUpgrade,
      baseCost,
      fullCost: pick.item.cost,
      cost: Math.floor(baseCost * discMult),
      discountPct: bl.discountPct,
      sold: false,
    };
  }

  function rollShopOffer(state, isReroll) {
    const pool = getHeroPool(state.shopHero);
    const bl = getBlessing(state);

    // Track skipped affordable items from previous offer
    if (isReroll && state.shopOffer && Array.isArray(state.shopOffer.items)) {
      const prevGold = state.shopInfiniteGold ? 999999 : Number(state.shopGold || 0);
      for (const slot of state.shopOffer.items) {
        if (slot && !slot.sold) {
          state.shopSeenThisRound.add(slot.id);
          if (slot.cost <= prevGold) {
            state.shopSkippedAff.add(slot.id);
          }
        }
      }
    }

    // 1. Roll Equipment slots
    const numItems = bl.shopSlots;
    const numDisc = 1 + (Math.random() < bl.extraDiscountChance ? 1 : 0);
    const discIndices = new Set();
    while (discIndices.size < Math.min(numDisc, numItems)) {
      discIndices.add(Math.floor(Math.random() * numItems));
    }

    const usedItemIds = new Set();
    const itemSlots = [];
    for (let i = 0; i < numItems; i++) {
      const { candidates, totalW } = computeItemPoolWeights(state, pool, isReroll, usedItemIds);
      const pick = pickWeighted(candidates, totalW);
      if (!pick) {
        itemSlots.push(null);
        continue;
      }
      usedItemIds.add(pick.item.id);
      const isDisc = discIndices.has(i);
      const discPct = isDisc ? bl.discountPct : 0;
      const cost = Math.floor(pick.match.payCost * (1 - discPct / 100));
      itemSlots.push({
        id: pick.item.id,
        zh: pick.item.cn,
        en: pick.item.en,
        icon: pick.item.icon,
        isAntique: pick.item.isAntique,
        isUpgrade: pick.match.isUpgrade,
        fullCost: pick.item.cost,
        baseCost: pick.match.payCost,
        cost,
        discountPct: discPct,
        sold: false,
      });
    }

    // 2. Roll Augment slots
    const usedAugIds = new Set();
    const augSlots = [];
    for (let i = 0; i < bl.augSlots; i++) {
      augSlots.push(rollOneAugment(state, pool, usedAugIds));
    }
    state.shopAugRolls = Number(state.shopAugRolls || 0) + 1;

    // 3. Roll LTO slots
    const usedLtoKeys = new Set();
    const ltoSlots = [];
    for (let i = 0; i < bl.ltoSlots; i++) {
      ltoSlots.push(rollOneLto(state, pool, usedLtoKeys));
    }

    // Mark inventory items from previous rolls as past 10s full-refund window
    for (const inv of (state.shopInventory || [])) {
      inv.fresh = false;
    }

    state.shopOffer = { items: itemSlots, augments: augSlots, ltos: ltoSlots };
  }

  // Exact analytical single-roll hit probability for current target (item OR augment)
  function calcExactTargetProb(state) {
    const targetId = state.shopTargetId;
    if (!targetId) return null;
    const pool = getHeroPool(state.shopHero);
    const bl = getBlessing(state);
    const st = getStageObj(state);

    if (targetId.startsWith('aug:')) {
      const augId = targetId.slice(4);
      const tierOdds = calcTierOdds(state);
      let pSlot = 0;
      for (const tier of [1, 2, 3, 4]) {
        const pt = tierOdds['p' + tier];
        if (pt <= 0) continue;
        const { univCands, univTotal, heroCands, heroTotal } = buildAugmentCandidatePool(state, pool, tier);
        const u = univCands.find((x) => x.id === augId);
        if (u && univTotal > 0) {
          pSlot += pt * 0.10 * (u.weight / univTotal);
        } else {
          const h = heroCands.find((x) => x.id === augId);
          if (h && heroTotal > 0) {
            pSlot += pt * 0.90 * (h.weight / heroTotal);
          }
        }
      }
      // Approximate probability across bl.augSlots (with near-replacement for small pSlot)
      const pRoll = 1 - Math.pow(Math.max(0, 1 - pSlot), bl.augSlots);
      return { kind: 'aug', pSlot, pRoll, slots: bl.augSlots, stageBlocked: false };
    }

    // Equipment / Antique target
    const { byId } = getItemIndex();
    const item = byId[targetId];
    if (!item) return null;
    const match = evaluateRecipeMatch(targetId, state.shopInventory || []);
    if (match.payCost > st.maxCost) {
      return { kind: 'item', pSlot: 0, pRoll: 0, slots: bl.shopSlots, stageBlocked: true, payCost: match.payCost, maxCost: st.maxCost, isUpgrade: match.isUpgrade };
    }
    const { candidates, totalW } = computeItemPoolWeights(state, pool, true, null);
    const entry = candidates.find((c) => c.item.id === targetId);
    if (!entry || totalW <= 0) {
      return { kind: 'item', pSlot: 0, pRoll: 0, slots: bl.shopSlots, stageBlocked: false, payCost: match.payCost, maxCost: st.maxCost, isUpgrade: match.isUpgrade };
    }
    const pSlot = entry.weight / totalW;
    // Exact without-replacement approximation across bl.shopSlots + LTO item slot contribution
    const pNorm = 1 - Math.pow(Math.max(0, 1 - pSlot), bl.shopSlots);
    const pLtoSlot = 0.63 * pSlot;
    const pRoll = 1 - (1 - pNorm) * Math.pow(Math.max(0, 1 - pLtoSlot), bl.ltoSlots);
    return {
      kind: 'item',
      pSlot,
      pRoll,
      slots: bl.shopSlots,
      stageBlocked: false,
      payCost: match.payCost,
      maxCost: st.maxCost,
      isUpgrade: match.isUpgrade,
      affordable: entry.affordable,
      weight: entry.weight,
      totalW,
    };
  }

  function runMonteCarloTarget(state, trials = 1000) {
    const prob = calcExactTargetProb(state);
    if (!prob || prob.pRoll <= 0) return null;
    const st = getStageObj(state);
    const bl = getBlessing(state);
    const startN = Math.max(0, Number(state.shopRerollCount || 0));
    const startFree = Math.max(0, Number(state.shopFreeRerolls || 0));
    const p = Math.min(0.9999, Math.max(1e-6, prob.pRoll));

    const rollsArr = [];
    const goldArr = [];
    let within5 = 0;
    let within10 = 0;
    const MAX_ROLLS = 80;

    for (let t = 0; t < trials; t++) {
      let r = 0;
      let paid = 0;
      let free = startFree;
      let goldSpent = 0;
      while (r < MAX_ROLLS) {
        r++;
        if (free > 0) {
          free--;
        } else {
          goldSpent += calcRerollCostAt(st, bl, startN + paid);
          paid++;
        }
        if (Math.random() < p) break;
      }
      rollsArr.push(r);
      goldArr.push(goldSpent);
      if (r <= 5) within5++;
      if (r <= 10) within10++;
    }
    rollsArr.sort((a, b) => a - b);
    goldArr.sort((a, b) => a - b);
    const avgRolls = rollsArr.reduce((s, x) => s + x, 0) / trials;
    const avgGold = goldArr.reduce((s, x) => s + x, 0) / trials;
    const p50Rolls = rollsArr[Math.floor(trials * 0.50)];
    const p90Rolls = rollsArr[Math.floor(trials * 0.90)];
    const p50Gold = goldArr[Math.floor(trials * 0.50)];
    const p90Gold = goldArr[Math.floor(trials * 0.90)];

    return {
      trials,
      pRoll: p,
      avgRolls,
      p50Rolls,
      p90Rolls,
      avgGold,
      p50Gold,
      p90Gold,
      hitIn5Pct: (within5 / trials) * 100,
      hitIn10Pct: (within10 / trials) * 100,
    };
  }

  function ensureShopState(state) {
    if (!state.shopHero) state.shopHero = 'arc_warden';
    if (state.shopStageIdx == null) state.shopStageIdx = 1; // default 1-2 (2000g cap, all 4 tiers)
    if (state.shopGold == null) state.shopGold = 1500;
    if (state.shopInfiniteGold == null) state.shopInfiniteGold = false;
    if (!state.shopBlessing) state.shopBlessing = 'maxed';
    if (state.shopRerollCount == null) state.shopRerollCount = 0;
    if (state.shopFreeRerolls == null) state.shopFreeRerolls = getBlessing(state).freeRerolls;
    if (state.shopAugRolls == null) state.shopAugRolls = 0;
    if (!Array.isArray(state.shopInventory)) state.shopInventory = [];
    if (!Array.isArray(state.shopSouvenirs)) state.shopSouvenirs = [];
    if (!Array.isArray(state.shopGems)) state.shopGems = [];
    if (state.shopHasShard == null) state.shopHasShard = false;
    if (!(state.shopSeenThisRound instanceof Set)) state.shopSeenThisRound = new Set();
    if (!(state.shopSkippedAff instanceof Set)) state.shopSkippedAff = new Set();
    if (state.shopTotalRerollGold == null) state.shopTotalRerollGold = 0;
    if (state.shopTotalBuyGold == null) state.shopTotalBuyGold = 0;
    if (!Array.isArray(state.shopLog)) state.shopLog = [];
    if (state.shopTargetId == null) state.shopTargetId = 'aug:item_dark_carnival_affix_item_active_bonus';
    if (state.shopMcResult === undefined) state.shopMcResult = null;
    if (state.shopAutoNotice === undefined) state.shopAutoNotice = '';
    if (!state.shopOffer) {
      rollShopOffer(state, false);
    }
  }

  function resetRun(state, heroSlug, preset) {
    state.shopHero = heroSlug || state.shopHero || 'arc_warden';
    const bl = getBlessing(state);
    state.shopStageIdx = 0;
    state.shopGold = 800;
    state.shopRerollCount = 0;
    state.shopFreeRerolls = bl.freeRerolls;
    state.shopAugRolls = 0;
    state.shopInventory = [];
    state.shopSouvenirs = [];
    state.shopGems = [];
    state.shopHasShard = false;
    state.shopSeenThisRound = new Set();
    state.shopSkippedAff = new Set();
    state.shopTotalRerollGold = 0;
    state.shopTotalBuyGold = 0;
    state.shopLog = [];
    state.shopMcResult = null;
    state.shopAutoNotice = '';

    if (preset === 'aw_necro_1_2') {
      state.shopHero = 'arc_warden';
      state.shopStageIdx = 1; // 1-2 (2000g cap)
      state.shopGold = 1800;
      state.shopInventory = [
        { id: 'item_staff_of_wizardry', fresh: false },
        { id: 'item_belt_of_strength', fresh: false },
      ];
      state.shopTargetId = 'item_necronomicon';
    } else if (preset === 'aw_active_2_1') {
      state.shopHero = 'arc_warden';
      state.shopStageIdx = 5; // 2-1 (6000g cap)
      state.shopGold = 3500;
      state.shopRerollCount = 4;
      state.shopFreeRerolls = 0;
      state.shopInventory = [{ id: 'item_necronomicon', fresh: false }];
      state.shopTargetId = 'aug:item_dark_carnival_affix_item_active_bonus';
    } else if (preset === 'kez_crit_1_3') {
      state.shopHero = 'kez';
      state.shopStageIdx = 2; // 1-3 (3000g cap)
      state.shopGold = 2600;
      state.shopInventory = [{ id: 'item_lesser_crit', fresh: false }];
      state.shopTargetId = 'item_greater_crit';
    }

    rollShopOffer(state, false);
  }

  function pushLog(state, text) {
    const st = getStageObj(state);
    state.shopLog.unshift({
      stage: st.code,
      n: state.shopRerollCount,
      text,
    });
    if (state.shopLog.length > 40) state.shopLog.length = 40;
  }

  function buyItemSlot(state, slotIdx, isLto, L) {
    const offer = state.shopOffer;
    if (!offer) return;
    const slot = isLto ? offer.ltos[slotIdx] : offer.items[slotIdx];
    if (!slot || slot.sold) return;

    if (!state.shopInfiniteGold && state.shopGold < slot.cost) {
      if (window.DC && DC.toast) DC.toast(L('💰 金币不足，无法购买（可右上角加钱或开无限金币）', '💰 Not enough gold! Add gold or enable Infinite Gold.'), 'warn', 2200);
      return;
    }

    const name = isZh() ? slot.zh : slot.en;

    if (isLto && slot.type === 'shard') {
      if (!state.shopInfiniteGold) state.shopGold -= slot.cost;
      state.shopTotalBuyGold += slot.cost;
      state.shopHasShard = true;
      slot.sold = true;
      pushLog(state, L(`购买 LTO 魔晶 (-${slot.cost}g)`, `Bought LTO Shard (-${slot.cost}g)`));
      return;
    }
    if (isLto && slot.type === 'souvenir') {
      if (state.shopSouvenirs.length >= 4) {
        if (window.DC && DC.toast) DC.toast(L('纪念品槽位已满 (4/4)', 'Souvenir slots full (4/4)'), 'warn', 2000);
        return;
      }
      if (!state.shopInfiniteGold) state.shopGold -= slot.cost;
      state.shopTotalBuyGold += slot.cost;
      state.shopSouvenirs.push(slot.id);
      slot.sold = true;
      pushLog(state, L(`购买纪念品【${name}】(-${slot.cost}g)，已解锁其专属宝石池`, `Bought Souvenir [${name}] (-${slot.cost}g)`));
      return;
    }
    if (isLto && (slot.type === 'upgrader' || slot.type === 'cleanser')) {
      if (!state.shopInfiniteGold) state.shopGold -= slot.cost;
      state.shopTotalBuyGold += slot.cost;
      slot.sold = true;
      pushLog(state, L(`购买卷轴【${name}】(-${slot.cost}g)`, `Bought [${name}] (-${slot.cost}g)`));
      return;
    }

    // Regular item or LTO item
    const match = evaluateRecipeMatch(slot.id, state.shopInventory);
    if (match.matchedSlots.length === 0 && state.shopInventory.length >= 6) {
      if (window.DC && DC.toast) DC.toast(L('🎒 6格装备栏已满，点击身上装备可出售腾格', '🎒 Inventory full (6/6). Click an owned item to sell it.'), 'warn', 2200);
      return;
    }

    if (!state.shopInfiniteGold) state.shopGold -= slot.cost;
    state.shopTotalBuyGold += slot.cost;

    // Auto-combine: remove matched components (descending index) and preserve full combined gold value for 10s refund!
    const { byId } = getItemIndex();
    const sortedDel = [...match.matchedSlots].sort((a, b) => b - a);
    let consumedVal = 0;
    for (const di of sortedDel) {
      const rem = state.shopInventory[di];
      if (rem) {
        consumedVal += (rem.paid != null ? rem.paid : (byId[rem.id] ? byId[rem.id].cost : 0));
      }
      state.shopInventory.splice(di, 1);
    }
    state.shopInventory.push({ id: slot.id, fresh: true, paid: slot.cost + consumedVal });
    refreshCurrentOfferPrices(state);

    if (isLto) {
      slot.sold = true;
      pushLog(state, L(`购买 LTO【${name}】(-${slot.cost}g)${match.isUpgrade ? ' ⬆️自动合成' : ''}`, `Bought LTO [${name}] (-${slot.cost}g)${match.isUpgrade ? ' ⬆️Combined' : ''}`));
    } else {
      // 0g Column Cycling: normal shop slot immediately refills with a new item!
      state.shopSeenThisRound.add(slot.id);
      const pool = getHeroPool(state.shopHero);
      const bl = getBlessing(state);
      const otherIds = new Set(offer.items.filter((x, i) => x && i !== slotIdx).map((x) => x.id));
      otherIds.add(slot.id);
      const { candidates, totalW } = computeItemPoolWeights(state, pool, true, otherIds);
      const nextPick = pickWeighted(candidates, totalW);
      if (nextPick) {
        const keepDisc = slot.discountPct > 0;
        const discPct = keepDisc ? bl.discountPct : 0;
        offer.items[slotIdx] = {
          id: nextPick.item.id,
          zh: nextPick.item.cn,
          en: nextPick.item.en,
          icon: nextPick.item.icon,
          isAntique: nextPick.item.isAntique,
          isUpgrade: nextPick.match.isUpgrade,
          fullCost: nextPick.item.cost,
          baseCost: nextPick.match.payCost,
          cost: Math.floor(nextPick.match.payCost * (1 - discPct / 100)),
          discountPct: discPct,
          sold: false,
        };
      } else {
        slot.sold = true;
      }
      pushLog(
        state,
        L(
          `购买【${name}】(-${slot.cost}g)${match.isUpgrade ? ' ⬆️自动合成' : ''} · 0g免费补货新装备`,
          `Bought [${name}] (-${slot.cost}g)${match.isUpgrade ? ' ⬆️Combined' : ''} · 0g column refill`
        )
      );
    }
  }

  function buyAugmentSlot(state, slotIdx, L) {
    const offer = state.shopOffer;
    if (!offer) return;
    const slot = offer.augments[slotIdx];
    if (!slot || slot.sold) return;
    if (!state.shopInfiniteGold && state.shopGold < slot.cost) {
      if (window.DC && DC.toast) DC.toast(L('💰 金币不足，无法购买宝石', '💰 Not enough gold for augment'), 'warn', 2000);
      return;
    }
    if (!state.shopInfiniteGold) state.shopGold -= slot.cost;
    state.shopTotalBuyGold += slot.cost;
    slot.sold = true;
    state.shopGems.push({ id: slot.id, target: slot.target, tier: slot.tier, zh: slot.zh, en: slot.en, icon: slot.icon, valText: slot.valText });
    const tm = TIER_META[slot.tier] || TIER_META[1];
    const name = isZh() ? slot.zh : slot.en;
    pushLog(state, L(`购买 ${tm.zh}宝石【${name}】(-${slot.cost}g)`, `Bought ${tm.en} [${name}] (-${slot.cost}g)`));
  }

  function doReroll(state, L) {
    const cost = calcNextRerollCost(state);
    if (!state.shopInfiniteGold && state.shopGold < cost) {
      if (window.DC && DC.toast) DC.toast(L(`💰 金币不足！本次刷新需要 ${cost}g`, `💰 Need ${cost}g to reroll!`), 'warn', 2200);
      return false;
    }
    const wasFree = state.shopFreeRerolls > 0;
    if (wasFree) {
      state.shopFreeRerolls = Math.max(0, state.shopFreeRerolls - 1);
    } else {
      if (!state.shopInfiniteGold) state.shopGold -= cost;
      state.shopTotalRerollGold += cost;
      state.shopRerollCount = Number(state.shopRerollCount || 0) + 1;
    }
    rollShopOffer(state, true);
    pushLog(
      state,
      wasFree
        ? L(`免费刷新商店 (剩余免费 ${state.shopFreeRerolls} 次，累计付费仍为 n=${state.shopRerollCount})`, `Free Reroll (${state.shopFreeRerolls} left, paid n=${state.shopRerollCount})`)
        : L(`付费第 ${state.shopRerollCount} 次刷新 (-${cost}g)`, `Paid Reroll #${state.shopRerollCount} (-${cost}g)`)
    );
    return true;
  }

  function checkOfferHasTarget(state) {
    const tid = state.shopTargetId;
    const offer = state.shopOffer;
    if (!tid || !offer) return false;
    if (tid.startsWith('aug:')) {
      const aid = tid.slice(4);
      return offer.augments.some((a) => a && !a.sold && a.id === aid);
    }
    return offer.items.some((x) => x && !x.sold && x.id === tid) || offer.ltos.some((x) => x && !x.sold && x.type === 'item' && x.id === tid);
  }

  function autoRollUntilTarget(state, L) {
    const prob = calcExactTargetProb(state);
    if (!prob || prob.pRoll <= 0) {
      state.shopAutoNotice = prob && prob.stageBlocked
        ? L(`⛔ 当前关卡商店上限 ${fmtNum(prob.maxCost)}g < 目标差价 ${fmtNum(prob.payCost)}g，此关绝不会出！请切到更高幕或先买小件。`, `⛔ Stage cap ${fmtNum(prob.maxCost)}g < item cost ${fmtNum(prob.payCost)}g! Advance stage or buy components first.`)
        : L('⛔ 当前池子无法刷出该目标。', '⛔ Target unavailable in current pool.');
      return;
    }
    if (checkOfferHasTarget(state)) {
      state.shopAutoNotice = L('✨ 目标已经在当前货架上了！', '✨ Target is already on the current shelf!');
      return;
    }
    const MAX_AUTO = 60;
    let rolled = 0;
    let spent = 0;
    let hit = false;
    for (let i = 0; i < MAX_AUTO; i++) {
      const cost = calcNextRerollCost(state);
      if (!state.shopInfiniteGold && state.shopGold < cost) break;
      spent += cost;
      if (!doReroll(state, L)) break;
      rolled++;
      if (checkOfferHasTarget(state)) {
        hit = true;
        break;
      }
    }
    if (hit) {
      state.shopAutoNotice = L(
        `🎉 连刷 ${rolled} 次终于出货！本轮消耗 ${fmtNum(spent)}g（当前全局限购刷新计数 n=${state.shopRerollCount}）`,
        `🎉 Hit target in ${rolled} rerolls! Spent ${fmtNum(spent)}g (cumulative n=${state.shopRerollCount})`
      );
    } else if (rolled === 0) {
      state.shopAutoNotice = L('💰 金币不足以继续刷新（可开启“♾️ 无限金币”测试真实期望）。', '💰 Out of gold to roll (enable Infinite Gold to test odds).');
    } else {
      state.shopAutoNotice = L(
        `😅 连刷 ${rolled} 次（消耗 ${fmtNum(spent)}g）还没出（已达上限或金币用尽）。`,
        `😅 Missed after ${rolled} rerolls (${fmtNum(spent)}g spent — hit cap or out of gold).`
      );
    }
  }

  function render(state, L, getHeroDisplayName, getHeroPortrait) {
    ensureShopState(state);
    const heroes = (DC.data && Array.isArray(DC.data.heroes) ? DC.data.heroes : []);
    const { byId } = getItemIndex();
    const pool = getHeroPool(state.shopHero);
    const st = getStageObj(state);
    const bl = getBlessing(state);
    const nextCost = calcNextRerollCost(state);
    const tierOdds = calcTierOdds(state);
    const prob = calcExactTargetProb(state);
    const offer = state.shopOffer || { items: [], augments: [], ltos: [] };
    const hotHeroes = ['arc_warden', 'kez', 'kunkka', 'legion_commander', 'windrunner', 'snapfire', 'ursa', 'hoodwink'];
    const goldNum = state.shopInfiniteGold ? 999999 : Number(state.shopGold || 0);

    // Quick addable components/items for current hero (affordable / key components first)
    const addableItems = pool.shopItems;

    // Build target selector groups
    const targetItemOpts = pool.shopItems.map((it) => {
      const m = evaluateRecipeMatch(it.id, state.shopInventory);
      const locked = m.payCost > st.maxCost;
      const tag = it.isAntique ? L(' [古董]', ' [Antique]') : (m.isUpgrade ? L(' [⬆️12×升级]', ' [⬆️12× Upgrade]') : '');
      const lockTag = locked ? L(` [超限>${st.maxCost}g]`, ` [Cap>${st.maxCost}g]`) : '';
      return `<option value="${esc(it.id)}"${state.shopTargetId === it.id ? ' selected' : ''}>${esc(isZh() ? it.cn : it.en)} (${fmtNum(m.payCost)}g)${tag}${lockTag}</option>`;
    }).join('');

    const targetUnivOpts = UNIVERSAL_ITEM_AFFIXES.map((a) => {
      const val = 'aug:' + a.id;
      return `<option value="${esc(val)}"${state.shopTargetId === val ? ' selected' : ''}>💎 ${esc(L(a.zh, a.en))}</option>`;
    }).join('');

    const targetHeroAugOpts = pool.heroAffixes.map((e) => {
      const val = 'aug:' + e.id;
      return `<option value="${esc(val)}"${state.shopTargetId === val ? ' selected' : ''}>⚡ ${esc(isZh() ? (e.title || e.en) : (e.title && !/[\u4e00-\u9fff]/.test(e.title) ? e.title : (e.en || e.title)))}</option>`;
    }).join('');

    // Upcoming reroll cost ladder preview (next 5 paid rolls)
    const ladderHtml = [0, 1, 2, 3, 4].map((d) => {
      const nn = Number(state.shopRerollCount || 0) + d;
      const c = calcRerollCostAt(st, bl, nn);
      return `<span style="padding:2px 7px;border-radius:6px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.09);font-size:11px;color:${d === 0 ? '#fde68a' : '#94a3b8'}">n=${nn}→<b>${fmtNum(c)}g</b></span>`;
    }).join('');

    const targetHitNow = checkOfferHasTarget(state);

    return `
      <div class="tl-card" style="padding:18px;border:1px solid rgba(229,193,107,0.28);background:linear-gradient(180deg,rgba(26,15,44,0.92),rgba(14,9,26,0.96))">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px">
          <div>
            <h2 style="margin:0 0 6px;font-size:20px;color:#fde68a;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span>🛒 ${L('奇境真实商店刷新模拟器', 'Midway Authentic Shop Reroll Simulator')}</span>
              <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(74,222,128,0.14);border:1px solid rgba(74,222,128,0.4);color:#86efac">${L('vdata + 二进制实证权重', '100% Binary-Verified Odds')}</span>
            </h2>
            <p style="margin:0;font-size:12.5px;color:#cbd5e1;line-height:1.55">
              ${L(
                '还原局内全流程：<strong>幕数物价上限</strong>（1-1 仅1000g+普通宝石）· <strong>全局累计刷新涨价</strong>（跨幕不重置！）· <strong>小件升级 12× 权重</strong> · <strong>买装 0g 免费补货 + 10秒原价退款</strong> · <strong>实时精确概率 & 1000次期望模拟</strong>。',
                'Full in-run fidelity: <strong>Stage item price caps</strong> (1-1 max 1000g + T1 gems) · <strong>Cumulative reroll cost</strong> (never resets!) · <strong>12× component upgrade weight</strong> · <strong>0g column refill + 10s full refund</strong> · <strong>Live exact odds & 1,000-run Monte Carlo</strong>.'
              )}
            </p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <button type="button" class="btn-ghost btn-sm" data-sh-preset="aw_necro_1_2" style="border-color:rgba(192,132,252,0.45);color:#e9d5ff">⚡ ${L('示例：电狗1-2带法杖腰带冲死灵书', 'Preset: AW 1-2 Necro')}</button>
            <button type="button" class="btn-ghost btn-sm" data-sh-preset="aw_active_2_1" style="border-color:rgba(96,165,250,0.45);color:#bfdbfe">💎 ${L('示例：电狗2-1刷主动宝石', 'Preset: AW 2-1 Active Gem')}</button>
            <button type="button" class="btn-ghost btn-sm" data-sh-preset="kez_crit_1_3" style="border-color:rgba(251,191,36,0.45);color:#fde68a">⚔️ ${L('示例：凯1-3水晶剑冲大炮', 'Preset: Kez 1-3 Daedalus')}</button>
            <button type="button" class="btn-ghost btn-sm" data-sh-reset="1" style="border-color:rgba(248,113,113,0.45);color:#fca5a5">🔄 ${L('重置本局', 'Reset Run')}</button>
          </div>
        </div>

        <!-- Step 1: Hero & Act/Stage & Economy Controls -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:12px;margin-bottom:14px">
          <!-- Hero Card -->
          <div style="padding:12px 14px;border-radius:12px;background:rgba(12,7,22,0.72);border:1px solid rgba(255,255,255,0.09)">
            <div style="font-size:12px;font-weight:700;color:#e5c16b;margin-bottom:8px">${L('① 选择英雄（加载真实专属商店池+技能池）', '① Pick Hero (Real Shop & Augment Pool)')}</div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
              <img src="${esc(getHeroPortrait(state.shopHero))}" alt="" style="width:42px;height:28px;object-fit:cover;border-radius:6px;border:1px solid rgba(229,193,107,0.45)">
              <select id="sh-hero-sel" style="flex:1;padding:6px 10px;border-radius:8px;background:#160d26;color:#f8fafc;border:1px solid rgba(229,193,107,0.32);font-size:13px;font-weight:700">
                ${heroes.map((h) => `<option value="${esc(h.slug)}"${h.slug === state.shopHero ? ' selected' : ''}>${esc(getHeroDisplayName(h.slug))}</option>`).join('')}
              </select>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:4px">
              ${hotHeroes.map((slug) => `
                <button type="button" data-sh-hero="${esc(slug)}" style="display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:6px;border:1px solid ${state.shopHero === slug ? '#e5c16b' : 'rgba(255,255,255,0.12)'};background:${state.shopHero === slug ? 'rgba(229,193,107,0.22)' : 'rgba(255,255,255,0.04)'};color:#f1f5f9;font-size:11px;cursor:pointer">
                  <img src="${esc(getHeroPortrait(slug))}" alt="" style="width:16px;height:12px;object-fit:cover;border-radius:2px">
                  <span>${esc(getHeroDisplayName(slug))}</span>
                </button>
              `).join('')}
            </div>
            <div style="margin-top:8px;font-size:11px;color:#94a3b8">
              ${L(`商店池 ${pool.shopItems.length} 件（含配件） · 英雄技能词条 ${pool.heroAffixes.length} 条 · 可刷纪念品 ${pool.relics.length} 个`, `Shop Pool: ${pool.shopItems.length} items · Hero Augments: ${pool.heroAffixes.length} · Souvenirs: ${pool.relics.length}`)}
            </div>
          </div>

          <!-- Stage & Act Progression -->
          <div style="padding:12px 14px;border-radius:12px;background:rgba(12,7,22,0.72);border:1px solid rgba(255,255,255,0.09)">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <span style="font-size:12px;font-weight:700;color:#e5c16b">${L('② 当前幕数与关卡（决定物价上限 & 刷新底价）', '② Act & Stage (Price Cap & Base Cost)')}</span>
              <button type="button" data-sh-nextstage="1" ${st.idx >= STAGES.length - 1 ? 'disabled' : ''} style="padding:3px 9px;border-radius:7px;border:1px solid rgba(74,222,128,0.5);background:rgba(74,222,128,0.16);color:#86efac;font-size:11.5px;font-weight:700;cursor:pointer">
                ${L('打完进下一关 →', 'Next Stage →')}
              </button>
            </div>
            <select id="sh-stage-sel" style="width:100%;padding:6px 10px;border-radius:8px;background:#160d26;color:#f8fafc;border:1px solid rgba(229,193,107,0.32);font-size:13px;font-weight:700;margin-bottom:8px">
              ${STAGES.map((s) => `<option value="${s.idx}"${s.idx === st.idx ? ' selected' : ''}>${esc(L(s.zh, s.en))} · ${L('上限', 'Cap')} ${fmtNum(s.maxCost)}g · ${L('底价', 'Base')} ${s.rerollBase}g</option>`).join('')}
            </select>
            <div style="display:flex;flex-wrap:wrap;gap:6px;font-size:11.5px">
              <span style="padding:3px 8px;border-radius:6px;background:rgba(250,204,21,0.12);color:#fde68a">🏷️ ${L('装备上限', 'Max Item')}: <b>${fmtNum(st.maxCost)}g</b></span>
              <span style="padding:3px 8px;border-radius:6px;background:rgba(96,165,250,0.12);color:#93c5fd">🔄 ${L('刷新底价', 'Base')}: <b>${st.rerollBase}g</b></span>
              <span style="padding:3px 8px;border-radius:6px;background:${st.maxTier === 1 ? 'rgba(248,113,113,0.16)' : 'rgba(192,132,252,0.14)'};color:${st.maxTier === 1 ? '#fca5a5' : '#e9d5ff'}">
                💎 ${st.maxTier === 1 ? L('1-1 仅出普通T1宝石', '1-1 Common T1 Only') : L(`T4传说率 ${(tierOdds.p4 * 100).toFixed(1)}%`, `T4 Leg ${(tierOdds.p4 * 100).toFixed(1)}%`)}
              </span>
            </div>
          </div>

          <!-- Gold, Rerolls, Blessings -->
          <div style="padding:12px 14px;border-radius:12px;background:rgba(12,7,22,0.72);border:1px solid rgba(255,255,255,0.09)">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:6px">
              <span style="font-size:12px;font-weight:700;color:#e5c16b">${L('③ 金币 · 累计刷新轮数 · 祝福', '③ Gold · Cumulative Rerolls · Blessings')}</span>
              <div style="display:flex;gap:4px">
                <button type="button" data-sh-bless="maxed" style="padding:2px 7px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;border:1px solid ${state.shopBlessing === 'maxed' ? '#4ade80' : 'rgba(255,255,255,0.15)'};background:${state.shopBlessing === 'maxed' ? 'rgba(74,222,128,0.2)' : 'transparent'};color:${state.shopBlessing === 'maxed' ? '#86efac' : '#94a3b8'}">${L('满祝福', 'Max Bless')}</button>
                <button type="button" data-sh-bless="none" style="padding:2px 7px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;border:1px solid ${state.shopBlessing === 'none' ? '#fb923c' : 'rgba(255,255,255,0.15)'};background:${state.shopBlessing === 'none' ? 'rgba(251,146,60,0.2)' : 'transparent'};color:${state.shopBlessing === 'none' ? '#fdba74' : '#94a3b8'}">${L('0祝福', '0 Bless')}</button>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:7px">
              <label style="font-size:11px;color:#94a3b8;display:flex;flex-direction:column;gap:3px">
                <span>💰 ${L('当前金币', 'Gold')}</span>
                <input id="sh-gold-in" type="number" min="0" max="999999" step="100" value="${Math.round(Number(state.shopGold || 0))}" ${state.shopInfiniteGold ? 'disabled' : ''} style="width:100%;padding:5px 7px;border-radius:7px;background:#160d26;color:#fde68a;border:1px solid rgba(250,204,21,0.35);font-weight:700;font-size:13px">
              </label>
              <label style="font-size:11px;color:#94a3b8;display:flex;flex-direction:column;gap:3px">
                <span>🔢 ${L('累计付费刷 n', 'Paid Rerolls n')}</span>
                <input id="sh-n-in" type="number" min="0" max="99" step="1" value="${Number(state.shopRerollCount || 0)}" style="width:100%;padding:5px 7px;border-radius:7px;background:#160d26;color:#93c5fd;border:1px solid rgba(96,165,250,0.35);font-weight:700;font-size:13px">
              </label>
              <label style="font-size:11px;color:#94a3b8;display:flex;flex-direction:column;gap:3px">
                <span>🎟️ ${L('剩余免费刷', 'Free Rolls')}</span>
                <input id="sh-free-in" type="number" min="0" max="5" step="1" value="${Number(state.shopFreeRerolls || 0)}" style="width:100%;padding:5px 7px;border-radius:7px;background:#160d26;color:#86efac;border:1px solid rgba(74,222,128,0.35);font-weight:700;font-size:13px">
              </label>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center">
              <button type="button" data-sh-addgold="1000" class="btn-ghost btn-sm" style="padding:2px 7px;font-size:11px">+1000g</button>
              <button type="button" data-sh-addgold="3000" class="btn-ghost btn-sm" style="padding:2px 7px;font-size:11px">+3000g</button>
              <button type="button" data-sh-infgold="1" style="padding:3px 8px;border-radius:7px;font-size:11px;font-weight:700;cursor:pointer;border:1px solid ${state.shopInfiniteGold ? '#facc15' : 'rgba(255,255,255,0.16)'};background:${state.shopInfiniteGold ? 'rgba(250,204,21,0.2)' : 'rgba(255,255,255,0.04)'};color:${state.shopInfiniteGold ? '#fde68a' : '#cbd5e1'}">
                ♾️ ${state.shopInfiniteGold ? L('无限金币：开', 'Inf Gold: ON') : L('无限金币：关', 'Inf Gold: OFF')}
              </button>
            </div>
          </div>
        </div>

        <!-- Step 2: Real Held State (6-Slot Inventory + 4 Souvenirs + Gems) -->
        <div style="padding:12px 14px;border-radius:12px;background:rgba(12,7,22,0.78);border:1px solid rgba(229,193,107,0.20);margin-bottom:14px">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">
            <div style="font-size:12.5px;font-weight:700;color:#fde68a">
              🎒 ${L('当前身上真实状态（直接影响 12× 合成升级权重 & 纪念品宝石池）', 'Your Real Held Build (Drives 12× Upgrade Weight & Souvenir Gem Pool)')}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">
              <select id="sh-add-item-sel" style="max-width:210px;padding:4px 8px;border-radius:7px;background:#160d26;color:#f8fafc;border:1px solid rgba(255,255,255,0.18);font-size:12px">
                <option value="">${L('+ 手动塞一件装备/小件到身上…', '+ Add item/component to bag…')}</option>
                ${addableItems.map((it) => `<option value="${esc(it.id)}">${esc(isZh() ? it.cn : it.en)} (${fmtNum(it.cost)}g)</option>`).join('')}
              </select>
              <select id="sh-add-souv-sel" style="max-width:190px;padding:4px 8px;border-radius:7px;background:#160d26;color:#f8fafc;border:1px solid rgba(192,132,252,0.3);font-size:12px">
                <option value="">${L('+ 添加已有纪念品 (解锁宝石)…', '+ Add owned souvenir…')}</option>
                ${pool.relics.filter((r) => !state.shopSouvenirs.includes(r.id)).map((r) => `<option value="${esc(r.id)}">${esc(isZh() ? (r.title || r.en) : (r.en || r.title))}</option>`).join('')}
              </select>
              <button type="button" data-sh-toggle-shard="1" style="padding:4px 9px;border-radius:7px;font-size:11.5px;font-weight:700;cursor:pointer;border:1px solid ${state.shopHasShard ? '#38bdf8' : 'rgba(255,255,255,0.16)'};background:${state.shopHasShard ? 'rgba(56,189,248,0.18)' : 'rgba(255,255,255,0.04)'};color:${state.shopHasShard ? '#7dd3fc' : '#94a3b8'}">
                💠 ${state.shopHasShard ? L('已有魔晶 (LTO剔除)', 'Shard Owned') : L('未买魔晶', 'No Shard')}
              </button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px">
            <!-- 6-Slot Bag -->
            <div>
              <div style="font-size:11px;color:#94a3b8;margin-bottom:5px">${L('身上装备栏（点击出售：本轮刚买 100% 退全款，否则 75%）', 'Inventory 6 Slots (Click to sell: 100% if bought this roll, else 75%)')}</div>
              <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px">
                ${[0, 1, 2, 3, 4, 5].map((idx) => {
                  const inv = state.shopInventory[idx];
                  if (!inv) {
                    return `<div style="height:54px;border-radius:8px;border:1px dashed rgba(255,255,255,0.14);background:rgba(255,255,255,0.02);display:flex;align-items:center;justify-content:center;font-size:11px;color:#475569">${idx + 1}</div>`;
                  }
                  const it = byId[inv.id] || { cn: inv.id, en: inv.id, cost: 0, icon: '' };
                  const refund = inv.fresh ? (inv.paid != null ? inv.paid : it.cost) : Math.floor(it.cost * 0.75);
                  return `
                    <button type="button" data-sh-sell-inv="${idx}" title="${esc((isZh() ? it.cn : it.en) + ' · ' + L(`点击出售退 ${refund}g`, `Click to sell for ${refund}g`))}" style="position:relative;height:54px;padding:3px;border-radius:8px;border:1px solid ${inv.fresh ? 'rgba(74,222,128,0.65)' : 'rgba(229,193,107,0.38)'};background:rgba(24,15,42,0.9);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;overflow:hidden">
                      ${it.icon ? `<img src="${esc(it.icon)}" alt="" style="width:34px;height:25px;object-fit:cover;border-radius:4px">` : ''}
                      <span style="font-size:9.5px;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%">${esc(isZh() ? it.cn : it.en)}</span>
                      <span style="position:absolute;top:1px;right:2px;font-size:8.5px;padding:0 3px;border-radius:3px;background:${inv.fresh ? 'rgba(34,197,94,0.85)' : 'rgba(15,23,42,0.85)'};color:#fff">${inv.fresh ? '100%' : '75%'}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- 4 Souvenirs + Bought Gems Summary -->
            <div>
              <div style="font-size:11px;color:#94a3b8;margin-bottom:5px">${L(`已有纪念品 (${state.shopSouvenirs.length}/4) & 已买宝石 (${state.shopGems.length}颗)`, `Owned Souvenirs (${state.shopSouvenirs.length}/4) & Bought Gems (${state.shopGems.length})`)}</div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;min-height:54px;align-content:flex-start">
                ${state.shopSouvenirs.map((rid, i) => {
                  const r = pool.relics.find((x) => x.id === rid) || (DC.entryById && DC.entryById[rid]);
                  const nm = r ? (isZh() ? (r.title || r.en) : (r.en || r.title)) : rid;
                  return `<button type="button" data-sh-rm-souv="${i}" style="display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:7px;border:1px solid rgba(192,132,252,0.45);background:rgba(192,132,252,0.14);color:#e9d5ff;font-size:11px;cursor:pointer">${r && r.icon ? `<img src="${esc(r.icon)}" alt="" style="width:16px;height:16px;border-radius:50%">` : '🏺'}<span>${esc(nm)}</span><span style="opacity:.7">×</span></button>`;
                }).join('')}
                ${state.shopGems.slice(-8).map((g) => {
                  const tm = TIER_META[g.tier] || TIER_META[1];
                  return `<span style="display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:7px;border:1px solid ${tm.border};background:${tm.bg};color:${tm.color};font-size:11px">💎 ${esc(isZh() ? g.zh : g.en)}</span>`;
                }).join('')}
                ${(!state.shopSouvenirs.length && !state.shopGems.length) ? `<span style="font-size:11.5px;color:#64748b;padding-top:6px">${L('空（可在上方塞入小件/纪念品，或直接在下方商店购买）', 'Empty — add items/souvenirs above or buy directly below.')}</span>` : ''}
              </div>
            </div>
          </div>
        </div>

        <!-- Step 3: Live Interactive Shop Shelf + Reroll Bar -->
        <div style="padding:14px;border-radius:14px;background:rgba(10,6,20,0.88);border:1.5px solid rgba(229,193,107,0.36);margin-bottom:14px">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,0.08)">
            <div>
              <div style="font-size:15px;font-weight:800;color:#fde68a;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <span>🏪 ${esc(L(st.zh, st.en))} · ${L('当前货架', 'Live Shop')}</span>
                <span style="font-size:12px;padding:2px 9px;border-radius:999px;background:rgba(250,204,21,0.16);color:#facc15;font-variant-numeric:tabular-nums">
                  💰 ${state.shopInfiniteGold ? '∞' : fmtNum(state.shopGold) + 'g'}
                </span>
                ${targetHitNow ? `<span style="font-size:12px;padding:2px 9px;border-radius:999px;background:rgba(74,222,128,0.22);border:1px solid #4ade80;color:#86efac;font-weight:800">🎯 ${L('目标已出货！', 'TARGET HIT!')}</span>` : ''}
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;align-items:center">
                <span style="font-size:11px;color:#94a3b8">${L('接下来涨价阶梯：', 'Next reroll ladder:')}</span>
                ${ladderHtml}
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
              <button type="button" data-sh-reroll="1" style="padding:10px 18px;border-radius:10px;border:1.5px solid #e5c16b;background:linear-gradient(135deg,#ca8a04,#a16207);color:#fff;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 4px 14px rgba(202,138,4,0.35)">
                🔄 ${L('刷新商店', 'Reroll')} (${nextCost === 0 ? L('免费!', 'FREE!') : fmtNum(nextCost) + 'g'})
              </button>
              <button type="button" data-sh-reroll5="1" style="padding:10px 13px;border-radius:10px;border:1px solid rgba(250,204,21,0.45);background:rgba(250,204,21,0.12);color:#fde68a;font-size:13px;font-weight:700;cursor:pointer" title="${L('连续刷新5次（命中目标自动停）', 'Roll up to 5 times (stops early if target hits)')}">
                ⚡ ${L('5连刷', 'Roll 5×')}
              </button>
              <button type="button" data-sh-autoroll="1" style="padding:10px 13px;border-radius:10px;border:1px solid rgba(192,132,252,0.55);background:rgba(147,51,234,0.22);color:#e9d5ff;font-size:13px;font-weight:700;cursor:pointer">
                ⏭️ ${L('连刷到出目标', 'Auto-Roll')}
              </button>
            </div>
          </div>

          ${state.shopAutoNotice ? `<div style="margin-bottom:10px;padding:8px 12px;border-radius:9px;background:rgba(192,132,252,0.12);border:1px solid rgba(192,132,252,0.35);color:#f3e8ff;font-size:12.5px;font-weight:600">${esc(state.shopAutoNotice)}</div>` : ''}

          <!-- 3A. Equipment Shelf -->
          <div style="margin-bottom:14px">
            <div style="font-size:12px;font-weight:700;color:#cbd5e1;margin-bottom:7px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px">
              <span>⚔️ ${L(`常规装备区 (${offer.items.length} 格 · 买完立刻 0g 免费补货)`, `Equipment Slots (${offer.items.length} · instant 0g refill on buy)`)}</span>
              <span style="font-size:11px;color:#94a3b8">${L('绿色高亮 = 身上有配件触发 12× 升级权重', 'Green badge = 12× upgrade weight from held components')}</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:9px">
              ${offer.items.map((slot, i) => {
                if (!slot) {
                  return `<div style="padding:14px;border-radius:10px;border:1px dashed rgba(255,255,255,0.12);color:#64748b;font-size:12px;text-align:center">${L('无可售装备', 'Empty')}</div>`;
                }
                const isTarget = state.shopTargetId === slot.id;
                const canBuy = slot.cost <= goldNum;
                const nm = isZh() ? slot.zh : slot.en;
                return `
                  <div style="position:relative;padding:10px 11px;border-radius:11px;background:${isTarget ? 'rgba(74,222,128,0.14)' : 'rgba(22,13,38,0.92)'};border:1.5px solid ${isTarget ? '#4ade80' : slot.isAntique ? 'rgba(251,191,36,0.52)' : slot.isUpgrade ? 'rgba(74,222,128,0.48)' : 'rgba(255,255,255,0.12)'};display:flex;flex-direction:column;justify-content:space-between;gap:8px;opacity:${slot.sold ? 0.45 : 1}">
                    <div style="display:flex;align-items:center;gap:9px">
                      ${slot.icon ? `<img src="${esc(slot.icon)}" alt="" style="width:46px;height:34px;object-fit:cover;border-radius:6px;border:1px solid rgba(255,255,255,0.18);flex-shrink:0">` : ''}
                      <div style="min-width:0;flex:1">
                        <div style="font-size:13px;font-weight:800;color:${slot.isAntique ? '#fde68a' : '#f8fafc'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(nm)}</div>
                        <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:3px">
                          ${slot.isAntique ? `<span style="font-size:10px;padding:1px 5px;border-radius:4px;background:rgba(251,191,36,0.2);color:#fde68a">${L('古董 0.1×', 'Antique 0.1×')}</span>` : ''}
                          ${slot.isUpgrade ? `<span style="font-size:10px;padding:1px 5px;border-radius:4px;background:rgba(74,222,128,0.2);color:#86efac">⬆️ ${L('合成12×', '12× Upgrade')}</span>` : ''}
                          ${slot.discountPct > 0 ? `<span style="font-size:10px;padding:1px 5px;border-radius:4px;background:rgba(239,68,68,0.25);color:#fca5a5">-${slot.discountPct}%</span>` : ''}
                          ${isTarget ? `<span style="font-size:10px;padding:1px 5px;border-radius:4px;background:#16a34a;color:#fff">🎯 TARGET</span>` : ''}
                        </div>
                      </div>
                    </div>
                    <div style="display:flex;gap:5px">
                      <button type="button" data-sh-buy-item="${i}" ${slot.sold ? 'disabled' : ''} style="flex:1;padding:6px 8px;border-radius:8px;border:1px solid ${canBuy ? 'rgba(229,193,107,0.55)' : 'rgba(255,255,255,0.12)'};background:${canBuy ? 'rgba(229,193,107,0.18)' : 'rgba(255,255,255,0.04)'};color:${canBuy ? '#fde68a' : '#94a3b8'};font-size:12px;font-weight:800;cursor:pointer">
                        ${slot.sold ? L('已售', 'Sold') : `${L('购买', 'Buy')} · ${fmtNum(slot.cost)}g${slot.baseCost < slot.fullCost ? ` (${L('差价', 'upg')})` : ''}`}
                      </button>
                      <button type="button" data-sh-pintarget="${esc(slot.id)}" title="${L('设为追踪目标并测概率', 'Track as target & show odds')}" style="padding:5px 8px;border-radius:8px;border:1px solid ${isTarget ? '#4ade80' : 'rgba(255,255,255,0.14)'};background:${isTarget ? 'rgba(74,222,128,0.22)' : 'rgba(255,255,255,0.04)'};color:${isTarget ? '#86efac' : '#94a3b8'};font-size:12px;cursor:pointer">🎯</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- 3B. Augment (Gem) Shelf -->
          <div style="margin-bottom:14px">
            <div style="font-size:12px;font-weight:700;color:#cbd5e1;margin-bottom:7px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px">
              <span>💎 ${L(`强化宝石区 (${offer.augments.length} 格 · 每格 10% 进通用物品池 / 90% 进英雄+纪念品池)`, `Augment Slots (${offer.augments.length} · 10% Universal Item / 90% Hero+Souvenir)`)}</span>
              <span style="font-size:11px;color:#94a3b8">${L(`品质分布：普通${(tierOdds.p1*100).toFixed(0)}% · 罕见${(tierOdds.p2*100).toFixed(0)}% · 稀有${(tierOdds.p3*100).toFixed(0)}% · 传说${(tierOdds.p4*100).toFixed(1)}%`, `Tiers: C ${(tierOdds.p1*100).toFixed(0)}% · U ${(tierOdds.p2*100).toFixed(0)}% · R ${(tierOdds.p3*100).toFixed(0)}% · L ${(tierOdds.p4*100).toFixed(1)}%`)}</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:9px">
              ${offer.augments.map((aug, i) => {
                if (!aug) return '';
                const tm = TIER_META[aug.tier] || TIER_META[1];
                const isTarget = state.shopTargetId === ('aug:' + aug.id);
                const canBuy = aug.cost <= goldNum;
                const nm = aug.kind === 'universal' ? L(aug.zh, aug.en) : (isZh() ? aug.zh : (aug.zh && !/[\u4e00-\u9fff]/.test(aug.zh) ? aug.zh : aug.en));
                return `
                  <div style="padding:10px 11px;border-radius:11px;background:${isTarget ? 'rgba(74,222,128,0.16)' : tm.bg};border:1.5px solid ${isTarget ? '#4ade80' : tm.border};display:flex;flex-direction:column;justify-content:space-between;gap:8px;opacity:${aug.sold ? 0.42 : 1}">
                    <div style="display:flex;align-items:center;gap:8px">
                      ${aug.icon ? `<img src="${esc(aug.icon)}" alt="" style="width:34px;height:34px;object-fit:cover;border-radius:7px;border:1px solid ${tm.border};flex-shrink:0">` : ''}
                      <div style="min-width:0;flex:1">
                        <div style="font-size:12.5px;font-weight:800;color:${tm.color};line-height:1.3">${esc(nm)}</div>
                        <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:3px;font-size:10.5px">
                          <span style="padding:1px 5px;border-radius:4px;background:rgba(0,0,0,0.35);color:${tm.color}">${esc(L(tm.zh, tm.en))} T${aug.tier}</span>
                          ${aug.valText ? `<span style="padding:1px 5px;border-radius:4px;background:rgba(0,0,0,0.3);color:#f8fafc">${esc(aug.valText)}</span>` : ''}
                          ${aug.kind === 'universal' ? `<span style="padding:1px 5px;border-radius:4px;background:rgba(250,204,21,0.22);color:#fde68a">${L('通用10%', 'Univ 10%')}</span>` : ''}
                          ${aug.kind === 'souvenir' ? `<span style="padding:1px 5px;border-radius:4px;background:rgba(192,132,252,0.25);color:#e9d5ff">${L('纪念品', 'Souv')}</span>` : ''}
                          ${isTarget ? `<span style="padding:1px 5px;border-radius:4px;background:#16a34a;color:#fff">🎯 TARGET</span>` : ''}
                        </div>
                      </div>
                    </div>
                    <div style="display:flex;gap:5px">
                      <button type="button" data-sh-buy-aug="${i}" ${aug.sold ? 'disabled' : ''} style="flex:1;padding:5px 8px;border-radius:8px;border:1px solid ${canBuy ? tm.border : 'rgba(255,255,255,0.12)'};background:${canBuy ? 'rgba(0,0,0,0.36)' : 'rgba(255,255,255,0.03)'};color:${canBuy ? '#f8fafc' : '#94a3b8'};font-size:12px;font-weight:700;cursor:pointer">
                        ${aug.sold ? L('已购', 'Bought') : `${L('购买宝石', 'Buy Gem')} · ${fmtNum(aug.cost)}g`}
                      </button>
                      <button type="button" data-sh-pintarget="aug:${esc(aug.id)}" title="${L('设为追踪目标并测概率', 'Track as target & show odds')}" style="padding:5px 8px;border-radius:8px;border:1px solid ${isTarget ? '#4ade80' : 'rgba(255,255,255,0.14)'};background:${isTarget ? 'rgba(74,222,128,0.22)' : 'rgba(0,0,0,0.28)'};color:${isTarget ? '#86efac' : '#94a3b8'};font-size:12px;cursor:pointer">🎯</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- 3C. Limited-Time Offer (LTO) Shelf -->
          <div>
            <div style="font-size:12px;font-weight:700;color:#cbd5e1;margin-bottom:7px">
              🏷️ ${L(`限时特惠区 LTO (${offer.ltos.length} 格 · -${bl.discountPct}% 折扣 · 装备63 / 魔晶15 / 纪念品13 / 升阶5 / 净化5)`, `Limited-Time Offers (${offer.ltos.length} · -${bl.discountPct}% · Item 63 / Shard 15 / Souv 13 / Upgr 5 / Clns 5)`)}
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:9px">
              ${offer.ltos.map((lto, i) => {
                if (!lto) return '';
                const isTarget = lto.type === 'item' && state.shopTargetId === lto.id;
                const canBuy = lto.cost <= goldNum;
                const nm = lto.type === 'item' || lto.type === 'souvenir' ? (isZh() ? lto.zh : lto.en) : L(lto.zh, lto.en);
                const typeBadge = lto.type === 'shard' ? L('魔晶', 'Shard')
                  : lto.type === 'souvenir' ? L('纪念品', 'Souvenir')
                  : lto.type === 'upgrader' ? L('升阶卷', 'Upgrader')
                  : lto.type === 'cleanser' ? L('净化卷', 'Cleanser')
                  : L('特惠装备', 'LTO Item');
                return `
                  <div style="padding:10px 12px;border-radius:11px;background:${isTarget ? 'rgba(74,222,128,0.16)' : 'rgba(42,20,48,0.55)'};border:1.5px solid ${isTarget ? '#4ade80' : 'rgba(244,114,182,0.42)'};display:flex;align-items:center;justify-content:space-between;gap:10px;opacity:${lto.sold ? 0.42 : 1}">
                    <div style="display:flex;align-items:center;gap:9px;min-width:0">
                      ${lto.icon ? `<img src="${esc(lto.icon)}" alt="" style="width:40px;height:30px;object-fit:cover;border-radius:6px;border:1px solid rgba(244,114,182,0.45);flex-shrink:0">` : ''}
                      <div style="min-width:0">
                        <div style="font-size:13px;font-weight:800;color:#fbcfe8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(nm)}</div>
                        <div style="font-size:10.5px;color:#f9a8d4;margin-top:2px">${typeBadge} · <span style="text-decoration:line-through;opacity:.6">${fmtNum(lto.baseCost)}g</span> <b>-${lto.discountPct}%</b></div>
                      </div>
                    </div>
                    <button type="button" data-sh-buy-lto="${i}" ${lto.sold ? 'disabled' : ''} style="flex-shrink:0;padding:6px 12px;border-radius:8px;border:1px solid ${canBuy ? 'rgba(244,114,182,0.65)' : 'rgba(255,255,255,0.12)'};background:${canBuy ? 'rgba(244,114,182,0.22)' : 'rgba(255,255,255,0.04)'};color:${canBuy ? '#fdf2f8' : '#94a3b8'};font-size:12px;font-weight:800;cursor:pointer">
                      ${lto.sold ? L('已购', 'Sold') : fmtNum(lto.cost) + 'g'}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- Step 4: Live Exact Probability Inspector + 1,000-Trial Monte Carlo + Run Stats & Log -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:12px">
          <!-- Target Odds & Monte Carlo -->
          <div style="padding:13px 14px;border-radius:12px;background:rgba(12,7,22,0.78);border:1px solid rgba(96,165,250,0.30)">
            <div style="font-size:13px;font-weight:800;color:#93c5fd;margin-bottom:8px">
              🎯 ${L('目标实时精确概率 & 1000次期望模拟', 'Live Target Exact Odds & 1,000-Run Monte Carlo')}
            </div>
            <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap">
              <select id="sh-target-sel" style="flex:1;min-width:180px;padding:6px 9px;border-radius:8px;background:#160d26;color:#f8fafc;border:1px solid rgba(96,165,250,0.4);font-size:12.5px;font-weight:700">
                <optgroup label="${L('💎 通用物品宝石 (10%分池)', '💎 Universal Item Augments (10%)')}">${targetUnivOpts}</optgroup>
                <optgroup label="${L('⚔️ 英雄装备 & 古董池', '⚔️ Hero Equipment & Antiques')}">${targetItemOpts}</optgroup>
                <optgroup label="${L('⚡ 英雄技能宝石 (90%分池)', '⚡ Hero Skill Augments (90%)')}">${targetHeroAugOpts}</optgroup>
              </select>
              <button type="button" data-sh-mc="1" style="padding:6px 12px;border-radius:8px;border:1px solid rgba(96,165,250,0.55);background:rgba(59,130,246,0.22);color:#dbeafe;font-size:12px;font-weight:700;cursor:pointer">
                📊 ${L('模拟1000次', 'Sim 1,000×')}
              </button>
            </div>

            ${prob ? (prob.stageBlocked ? `
              <div style="padding:10px;border-radius:9px;background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.42);color:#fecaca;font-size:12px;line-height:1.5">
                ⛔ ${L(`该装备当前需补差价 <b>${fmtNum(prob.payCost)}g</b>，超过本关商店上限 <b>${fmtNum(prob.maxCost)}g</b>，因此本关出率为 <b>0%</b>！<br>💡 技巧：切到更高幕，或先往身上塞入它的合成小件降低差价（同时触发 12× 权重）！`, `Needs <b>${fmtNum(prob.payCost)}g</b> which exceeds stage cap <b>${fmtNum(prob.maxCost)}g</b> (0% chance). Advance stage or add components to drop cost & trigger 12× upgrade weight!`)}
              </div>
            ` : `
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:8px">
                <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,0.04);text-align:center">
                  <div style="font-size:10.5px;color:#94a3b8">${L('单次刷新出货率', 'Per-Reroll Hit %')}</div>
                  <div style="font-size:18px;font-weight:900;color:#4ade80;font-variant-numeric:tabular-nums">${(prob.pRoll * 100).toFixed(2)}%</div>
                </div>
                <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,0.04);text-align:center">
                  <div style="font-size:10.5px;color:#94a3b8">${L('数学期望次数', 'Expected Rolls')}</div>
                  <div style="font-size:18px;font-weight:900;color:#fde68a;font-variant-numeric:tabular-nums">${prob.pRoll > 0 ? (1 / prob.pRoll).toFixed(1) : '∞'}</div>
                </div>
                <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,0.04);text-align:center">
                  <div style="font-size:10.5px;color:#94a3b8">${L('5连刷命中率', 'Hit in 5 Rolls')}</div>
                  <div style="font-size:18px;font-weight:900;color:#93c5fd;font-variant-numeric:tabular-nums">${((1 - Math.pow(1 - prob.pRoll, 5)) * 100).toFixed(1)}%</div>
                </div>
              </div>
              ${prob.kind === 'item' ? `
                <div style="font-size:11.5px;color:#cbd5e1;line-height:1.5">
                  ${prob.isUpgrade ? `<span style="color:#86efac">✅ ${L('已触发小件合成 12× 权重加成！', '12× Upgrade Weight ACTIVE!')}</span> ` : ''}
                  ${!prob.affordable ? `<span style="color:#fca5a5">⚠️ ${L('当前金币买不起此装，权重被惩罚为 0.20×！', 'Unaffordable: 0.20× weight penalty!')}</span> ` : ''}
                  <span>${L(`单格权重 ${prob.weight.toFixed(2)} / 总池 ${prob.totalW.toFixed(1)} (${(prob.pSlot * 100).toFixed(2)}%/格)`, `Slot weight ${prob.weight.toFixed(2)} / ${prob.totalW.toFixed(1)} (${(prob.pSlot * 100).toFixed(2)}%/slot)`)}</span>
                </div>
              ` : `
                <div style="font-size:11.5px;color:#cbd5e1;line-height:1.5">
                  ${L(`单格出率 ${(prob.pSlot * 100).toFixed(2)}% × ${prob.slots} 格。注：主动道具是否购买<strong>不影响</strong>主动宝石出率（1-1 仅T1普通档时主动宝石单格 5.00% 最高）。`, `Per-slot ${(prob.pSlot * 100).toFixed(2)}% × ${prob.slots} slots. Note: owning an active item does NOT boost active-gem odds (T1-only 1-1 has peak 5.00%/slot).`)}
                </div>
              `}
            `) : ''}

            ${state.shopMcResult ? `
              <div style="margin-top:9px;padding:9px 10px;border-radius:9px;background:rgba(59,130,246,0.12);border:1px solid rgba(96,165,250,0.35);font-size:12px;color:#e0f2fe;line-height:1.6">
                <div><b>📊 ${L(`1,000 次蒙特卡洛实测（从当前 n=${state.shopRerollCount} 起刷）：`, `1,000-Run Monte Carlo (starting at n=${state.shopRerollCount}):`)}</b></div>
                <div>• ${L('平均刷出', 'Avg')}: <b>${state.shopMcResult.avgRolls.toFixed(1)} ${L('次', 'rolls')}</b> (${fmtNum(state.shopMcResult.avgGold)}g) · ${L('中位数', 'Median')}: <b>${state.shopMcResult.p50Rolls} ${L('次', 'rolls')}</b> (${fmtNum(state.shopMcResult.p50Gold)}g)</div>
                <div>• ${L('90%非酋保底', 'P90 Unlucky')}: <b>${state.shopMcResult.p90Rolls} ${L('次', 'rolls')}</b> (${fmtNum(state.shopMcResult.p90Gold)}g) · ${L('10刷内出货', '≤10 rolls')}: <b>${state.shopMcResult.hitIn10Pct.toFixed(1)}%</b></div>
              </div>
            ` : ''}
          </div>

          <!-- Run Economy Summary & Action Log -->
          <div style="padding:13px 14px;border-radius:12px;background:rgba(12,7,22,0.78);border:1px solid rgba(255,255,255,0.10);display:flex;flex-direction:column;gap:8px">
            <div style="font-size:13px;font-weight:800;color:#fde68a">📜 ${L('本局账单 & 刷新流水', 'Run Economy Ledger & Log')}</div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
              <div style="padding:7px;border-radius:8px;background:rgba(255,255,255,0.04);text-align:center">
                <div style="font-size:10.5px;color:#94a3b8">${L('累计付费刷新', 'Paid Rerolls')}</div>
                <div style="font-size:16px;font-weight:800;color:#93c5fd">${state.shopRerollCount} ${L('次', '×')}</div>
              </div>
              <div style="padding:7px;border-radius:8px;background:rgba(255,255,255,0.04);text-align:center">
                <div style="font-size:10.5px;color:#94a3b8">${L('刷新总花费', 'Reroll Spent')}</div>
                <div style="font-size:16px;font-weight:800;color:#fca5a5">${fmtNum(state.shopTotalRerollGold)}g</div>
              </div>
              <div style="padding:7px;border-radius:8px;background:rgba(255,255,255,0.04);text-align:center">
                <div style="font-size:10.5px;color:#94a3b8">${L('购装/宝石花费', 'Items/Gems')}</div>
                <div style="font-size:16px;font-weight:800;color:#86efac">${fmtNum(state.shopTotalBuyGold)}g</div>
              </div>
            </div>
            <div style="max-height:155px;overflow-y:auto;padding:6px 8px;border-radius:8px;background:rgba(0,0,0,0.32);border:1px solid rgba(255,255,255,0.07);font-size:11.5px;line-height:1.6;color:#cbd5e1">
              ${state.shopLog.length ? state.shopLog.map((entry) => `<div><span style="color:#fbbf24;font-weight:700">[${esc(entry.stage)} · n=${entry.n}]</span> ${esc(entry.text)}</div>`).join('') : `<div style="color:#64748b">${L('点击上方「刷新商店」或购买装备开始模拟…', 'Click Reroll or buy items above to start logging…')}</div>`}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bindInputs(container, state, rerender) {
    ensureShopState(state);
    const heroSel = container.querySelector('#sh-hero-sel');
    if (heroSel) {
      heroSel.onchange = () => {
        resetRun(state, heroSel.value);
        rerender();
      };
    }
    const stageSel = container.querySelector('#sh-stage-sel');
    if (stageSel) {
      stageSel.onchange = () => {
        state.shopStageIdx = Math.max(0, Math.min(STAGES.length - 1, Number(stageSel.value || 0)));
        state.shopSeenThisRound = new Set();
        state.shopSkippedAff = new Set();
        state.shopMcResult = null;
        state.shopAutoNotice = '';
        rollShopOffer(state, false);
        rerender();
      };
    }
    const goldIn = container.querySelector('#sh-gold-in');
    if (goldIn) {
      goldIn.onchange = () => {
        state.shopGold = Math.max(0, Math.min(999999, Math.round(Number(goldIn.value || 0))));
        state.shopMcResult = null;
        rerender();
      };
    }
    const nIn = container.querySelector('#sh-n-in');
    if (nIn) {
      nIn.onchange = () => {
        state.shopRerollCount = Math.max(0, Math.min(99, Math.round(Number(nIn.value || 0))));
        state.shopMcResult = null;
        rerender();
      };
    }
    const freeIn = container.querySelector('#sh-free-in');
    if (freeIn) {
      freeIn.onchange = () => {
        state.shopFreeRerolls = Math.max(0, Math.min(5, Math.round(Number(freeIn.value || 0))));
        state.shopMcResult = null;
        rerender();
      };
    }
    const addItemSel = container.querySelector('#sh-add-item-sel');
    if (addItemSel) {
      addItemSel.onchange = () => {
        const id = addItemSel.value;
        if (!id) return;
        if (state.shopInventory.length >= 6) {
          const msg = isZh() ? '🎒 装备栏已满 (6/6)' : (window.MidwayToolsRu && String((window.DC && DC.state && DC.state.lang) || '').startsWith('ru') ? window.MidwayToolsRu.tr('🎒 Inventory full (6/6)') : '🎒 Inventory full (6/6)');
          if (window.DC && DC.toast) DC.toast(msg, 'warn', 1800);
          return;
        }
        state.shopInventory.push({ id, fresh: false });
        refreshCurrentOfferPrices(state);
        state.shopMcResult = null;
        rerender();
      };
    }
    const addSouvSel = container.querySelector('#sh-add-souv-sel');
    if (addSouvSel) {
      addSouvSel.onchange = () => {
        const rid = addSouvSel.value;
        if (!rid) return;
        if (state.shopSouvenirs.length >= 4) {
          const msg = isZh() ? '🏺 纪念品已满 (4/4)' : (window.MidwayToolsRu && String((window.DC && DC.state && DC.state.lang) || '').startsWith('ru') ? window.MidwayToolsRu.tr('🏺 Souvenirs full (4/4)') : '🏺 Souvenirs full (4/4)');
          if (window.DC && DC.toast) DC.toast(msg, 'warn', 1800);
          return;
        }
        if (!state.shopSouvenirs.includes(rid)) state.shopSouvenirs.push(rid);
        state.shopMcResult = null;
        rerender();
      };
    }
    const targetSel = container.querySelector('#sh-target-sel');
    if (targetSel) {
      targetSel.onchange = () => {
        state.shopTargetId = targetSel.value;
        state.shopMcResult = null;
        state.shopAutoNotice = '';
        rerender();
      };
    }
  }

  function handleAction(container, state, target, rerender, L) {
    ensureShopState(state);

    const presetBtn = target.closest('[data-sh-preset]');
    if (presetBtn) {
      resetRun(state, null, presetBtn.getAttribute('data-sh-preset'));
      rerender();
      return true;
    }
    if (target.closest('[data-sh-reset]')) {
      resetRun(state, state.shopHero);
      rerender();
      return true;
    }
    const heroBtn = target.closest('[data-sh-hero]');
    if (heroBtn) {
      const slug = heroBtn.getAttribute('data-sh-hero');
      if (slug && slug !== state.shopHero) {
        resetRun(state, slug);
        rerender();
      }
      return true;
    }
    if (target.closest('[data-sh-nextstage]')) {
      if (state.shopStageIdx < STAGES.length - 1) {
        state.shopStageIdx += 1;
        const nextSt = getStageObj(state);
        if (!state.shopInfiniteGold && nextSt.roundGold > 0) {
          state.shopGold = Number(state.shopGold || 0) + nextSt.roundGold;
        }
        state.shopSeenThisRound = new Set();
        state.shopSkippedAff = new Set();
        state.shopMcResult = null;
        state.shopAutoNotice = '';
        rollShopOffer(state, false);
        pushLog(
          state,
          L(
            `进入 ${nextSt.code}（发放过关金币 +${fmtNum(nextSt.roundGold)}g，累计刷新 n=${state.shopRerollCount} 不重置！）`,
            `Advanced to ${nextSt.code} (+${fmtNum(nextSt.roundGold)}g clear gold; cumulative n=${state.shopRerollCount} kept!)`
          )
        );
        rerender();
      }
      return true;
    }
    const blessBtn = target.closest('[data-sh-bless]');
    if (blessBtn) {
      const mode = blessBtn.getAttribute('data-sh-bless');
      if (mode && mode !== state.shopBlessing) {
        state.shopBlessing = mode;
        state.shopFreeRerolls = Math.min(state.shopFreeRerolls, getBlessing(state).freeRerolls);
        if (mode === 'maxed' && state.shopRerollCount === 0) state.shopFreeRerolls = 2;
        state.shopMcResult = null;
        rollShopOffer(state, false);
        rerender();
      }
      return true;
    }
    const addGoldBtn = target.closest('[data-sh-addgold]');
    if (addGoldBtn) {
      const delta = Number(addGoldBtn.getAttribute('data-sh-addgold') || 0);
      state.shopGold = Math.max(0, Number(state.shopGold || 0) + delta);
      state.shopMcResult = null;
      rerender();
      return true;
    }
    if (target.closest('[data-sh-infgold]')) {
      state.shopInfiniteGold = !state.shopInfiniteGold;
      state.shopMcResult = null;
      rerender();
      return true;
    }
    if (target.closest('[data-sh-toggle-shard]')) {
      state.shopHasShard = !state.shopHasShard;
      state.shopMcResult = null;
      rerender();
      return true;
    }
    const sellInvBtn = target.closest('[data-sh-sell-inv]');
    if (sellInvBtn) {
      const idx = Number(sellInvBtn.getAttribute('data-sh-sell-inv'));
      const inv = state.shopInventory[idx];
      if (inv) {
        const { byId } = getItemIndex();
        const it = byId[inv.id] || { cn: inv.id, en: inv.id, cost: 0 };
        const refund = inv.fresh ? (inv.paid != null ? inv.paid : it.cost) : Math.floor(it.cost * 0.75);
        if (!state.shopInfiniteGold) state.shopGold += refund;
        state.shopInventory.splice(idx, 1);
        refreshCurrentOfferPrices(state);
        state.shopMcResult = null;
        pushLog(
          state,
          L(
            `出售【${it.cn}】回收 +${fmtNum(refund)}g (${inv.fresh ? '10秒内100%原价退' : '75%折价'})`,
            `Sold [${it.en}] +${fmtNum(refund)}g (${inv.fresh ? '100% 10s refund' : '75%'})`
          )
        );
        rerender();
      }
      return true;
    }
    const rmSouvBtn = target.closest('[data-sh-rm-souv]');
    if (rmSouvBtn) {
      const idx = Number(rmSouvBtn.getAttribute('data-sh-rm-souv'));
      state.shopSouvenirs.splice(idx, 1);
      state.shopMcResult = null;
      rerender();
      return true;
    }
    const pinBtn = target.closest('[data-sh-pintarget]');
    if (pinBtn) {
      const tid = pinBtn.getAttribute('data-sh-pintarget');
      if (tid) {
        state.shopTargetId = tid;
        state.shopMcResult = null;
        state.shopAutoNotice = '';
        rerender();
      }
      return true;
    }
    if (target.closest('[data-sh-reroll]')) {
      state.shopAutoNotice = '';
      if (doReroll(state, L)) {
        state.shopMcResult = null;
        rerender();
      }
      return true;
    }
    if (target.closest('[data-sh-reroll5]')) {
      state.shopAutoNotice = '';
      let rolled = 0;
      let hit = false;
      for (let k = 0; k < 5; k++) {
        if (!doReroll(state, L)) break;
        rolled++;
        if (checkOfferHasTarget(state)) { hit = true; break; }
      }
      if (hit) {
        state.shopAutoNotice = L(`🎯 5连刷第 ${rolled} 次提前出货停手！`, `🎯 5× Roll hit target early on roll #${rolled}!`);
      }
      state.shopMcResult = null;
      rerender();
      return true;
    }
    if (target.closest('[data-sh-autoroll]')) {
      autoRollUntilTarget(state, L);
      state.shopMcResult = null;
      rerender();
      return true;
    }
    if (target.closest('[data-sh-mc]')) {
      state.shopMcResult = runMonteCarloTarget(state, 1000);
      rerender();
      return true;
    }
    const buyItemBtn = target.closest('[data-sh-buy-item]');
    if (buyItemBtn) {
      buyItemSlot(state, Number(buyItemBtn.getAttribute('data-sh-buy-item')), false, L);
      state.shopMcResult = null;
      rerender();
      return true;
    }
    const buyAugBtn = target.closest('[data-sh-buy-aug]');
    if (buyAugBtn) {
      buyAugmentSlot(state, Number(buyAugBtn.getAttribute('data-sh-buy-aug')), L);
      state.shopMcResult = null;
      rerender();
      return true;
    }
    const buyLtoBtn = target.closest('[data-sh-buy-lto]');
    if (buyLtoBtn) {
      buyItemSlot(state, Number(buyLtoBtn.getAttribute('data-sh-buy-lto')), true, L);
      state.shopMcResult = null;
      rerender();
      return true;
    }

    return false;
  }

  window.MidwayShopTool = {
    STAGES,
    UNIVERSAL_ITEM_AFFIXES,
    calcNextRerollCost,
    calcTierOdds,
    evaluateRecipeMatch,
    calcExactTargetProb,
    runMonteCarloTarget,
    resetRun,
    rollShopOffer,
    render,
    bindInputs,
    handleAction,
  };
})();
