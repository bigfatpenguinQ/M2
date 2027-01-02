/* ============================================================================
 * Midway of Madness — Rubick Exchange Probability Calculator & Simulator
 * 100% Binary-Verified against Valve's libserver.dylib:
 *   - 0x963d00 (CDOTA_DarkCarnival_GameMode::vtable[0x9c0]):
 *       evalCost = (itemCost + sum(socketedGemCost)) * (canSellFull10s ? 1.0 : 0.75)
 *   - 0xa100c0 (GetTradeTier): T1 <1500 | T2 1500-2999 | T3 3000-4499 | T4 4500-5999 | T5 >=6000
 *   - 0xa101d0 (RollTradeOutcome): rand(1..1000) with luckMult = 1 + luckPct/100 (max +36%)
 *       roll=3: round(10*luckMult)/1000 | roll=2: round(390*luckMult)/1000
 *       roll=0: fixed 100/1000 (10.0% Junk!) | roll=1: remainder
 *   - 0x3f81070..0x3f81850: 63-entry hardcoded static outcome table + roll-- fallback
 *   - 0xa0d72e..0xa0d816: item_ultimate_scepter -> 100% guaranteed item_dc_aghanim_scepter
 * ============================================================================ */
(function () {
  'use strict';

  const COMPONENT_ANTIQUES = new Set([
    'item_dc_keen_optic',
    'item_dc_fairy_trinket',
    'item_pelt_of_the_old_wolf',
    'item_dc_quickening_charm',
    'item_dc_vambrace',
    'item_dc_enchanted_quiver',
  ]);

  const EXCLUDED_ANTIQUES = new Set([
    'item_dc_mango_tree',
    'item_dc_repair_kit',
  ]);

  const EXCLUDED_CRAFTABLES = new Set([
    'item_dark_carnival_unwavering_condition',
    'item_dc_aghanim_scepter',
    ...COMPONENT_ANTIQUES,
    ...EXCLUDED_ANTIQUES,
  ]);

  const JUNK_ITEMS = [
    { id: 'item_branches', zh: '铁树枝干', en: 'Iron Branch', cost: 50, icon: 'art/items/branches.png' },
    { id: 'item_tango_single', zh: '树之祭祀 (单)', en: 'Tango (Shared)', cost: 30, icon: 'art/items/tango_single.png' },
    { id: 'item_bottle', zh: '魔瓶', en: 'Bottle', cost: 675, icon: 'art/items/bottle.png' },
    { id: 'item_enchanted_mango', zh: '魔法芒果', en: 'Enchanted Mango', cost: 65, icon: 'art/items/enchanted_mango.png' },
    { id: 'item_flying_courier', zh: '飞行信使', en: 'Flying Courier', cost: 100, icon: 'art/items/flying_courier.png' },
    { id: 'item_quelling_blade', zh: '压制之刃', en: 'Quelling Blade', cost: 100, icon: 'art/items/quelling_blade.png' },
    { id: 'item_dc_mango_tree', zh: '芒果树', en: 'Mango Tree', cost: 0, icon: 'art/items/mango_tree.png' },
    { id: 'item_dc_repair_kit', zh: '维修器具', en: 'Repair Kit', cost: 0, icon: 'art/items/repair_kit.png' },
  ];

  const AUGMENT_TIERS = {
    1: { zh: '普通宝石 (1档)', en: 'Common Augment (T1)', color: '#cbd5e1', bg: 'rgba(148,163,184,0.14)', border: 'rgba(148,163,184,0.40)', estVal: 250 },
    2: { zh: '罕见宝石 (2档)', en: 'Uncommon Augment (T2)', color: '#4ade80', bg: 'rgba(74,222,128,0.14)', border: 'rgba(74,222,128,0.42)', estVal: 500 },
    3: { zh: '稀有宝石 (3档)', en: 'Rare Augment (T3)', color: '#60a5fa', bg: 'rgba(96,165,250,0.16)', border: 'rgba(96,165,250,0.45)', estVal: 800 },
    4: { zh: '传说宝石 (4档)', en: 'Legendary Augment (T4)', color: '#c084fc', bg: 'rgba(192,132,252,0.16)', border: 'rgba(192,132,252,0.48)', estVal: 1200 },
    5: { zh: '远古宝石 (5档)', en: 'Ancient Augment (T5)', color: '#fbbf24', bg: 'rgba(251,191,36,0.16)', border: 'rgba(251,191,36,0.50)', estVal: 2000 },
    6: { zh: '神圣宝石 (6档·限定)', en: 'Divine Augment (T6·Exclusive)', color: '#f472b6', bg: 'rgba(244,114,182,0.18)', border: 'rgba(244,114,182,0.55)', estVal: 3500 },
  };

  const TIER_META = {
    1: { min: 0, max: 1499, next: 1500, labelZh: 'T1 (< 1,500g)', labelEn: 'Tier 1 (< 1,500g)', color: '#94a3b8' },
    2: { min: 1500, max: 2999, next: 3000, labelZh: 'T2 (1,500–2,999g)', labelEn: 'Tier 2 (1,500–2,999g)', color: '#4ade80' },
    3: { min: 3000, max: 4499, next: 4500, labelZh: 'T3 (3,000–4,499g)', labelEn: 'Tier 3 (3,000–4,499g)', color: '#60a5fa' },
    4: { min: 4500, max: 5999, next: 6000, labelZh: 'T4 (4,500–5,999g)', labelEn: 'Tier 4 (4,500–5,999g)', color: '#c084fc' },
    5: { min: 6000, max: Infinity, next: null, labelZh: 'T5 (6,000g+ 顶档)', labelEn: 'Tier 5 (6,000g+ Max)', color: '#fbbf24' },
  };

  function getTradeTier(cost) {
    const c = Math.max(0, Number(cost || 0));
    if (c < 1500) return 1;
    if (c < 3000) return 2;
    if (c < 4500) return 3;
    if (c < 6000) return 4;
    return 5;
  }

  function calcEvalCost(baseCost, gemGold, within10s) {
    const total = Math.max(0, Math.round(Number(baseCost || 0)) + Math.max(0, Math.round(Number(gemGold || 0))));
    return within10s ? total : Math.floor(total * 0.75);
  }

  function calcRollOdds(luckPct) {
    const luck = Math.max(0, Math.min(36, Number(luckPct || 0)));
    const mult = 1 + luck / 100;
    const r3 = Math.round(10 * mult);
    const r2 = Math.round(390 * mult);
    const r0 = 100; // fixed 1..100 out of 1000
    const r1 = Math.max(0, 1000 - r3 - r2 - r0);
    return {
      luck,
      mult,
      p3: r3 / 1000,
      p2: r2 / 1000,
      p1: r1 / 1000,
      p0: r0 / 1000,
      raw: { r0, r1, r2, r3 },
    };
  }

  function buildItemIndex() {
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
        isAntique: it.kind === 'antique' || COMPONENT_ANTIQUES.has(it.id),
        direct_heroes: Array.isArray(it.direct_heroes) ? it.direct_heroes : [],
        via_heroes: it.via_heroes || {},
        recipes: Array.isArray(it.recipes) ? it.recipes : [],
      };
    }
    for (const [cid, meta] of Object.entries(compMeta)) {
      if (!byId[cid]) {
        const fallbackEn = cid === 'item_boots' ? 'Boots of Speed' : (meta.en || meta.cn || cid);
        byId[cid] = {
          id: cid,
          cn: meta.cn || fallbackEn,
          en: fallbackEn,
          icon: meta.icon || '',
          cost: Number(meta.cost || 0),
          kind: 'component',
          isAntique: COMPONENT_ANTIQUES.has(cid),
          direct_heroes: [],
          via_heroes: {},
          recipes: Array.isArray(meta.recipes) ? meta.recipes : [],
        };
      } else if (!byId[cid].recipes.length && Array.isArray(meta.recipes) && meta.recipes.length) {
        byId[cid].recipes = meta.recipes;
      }
    }
    // Enrich antique icons/names from DC.entriesByCategory.antique if missing
    const antEntries = (DC.entriesByCategory && DC.entriesByCategory.antique) || [];
    for (const ae of antEntries) {
      if (byId[ae.id]) {
        if (!byId[ae.id].icon && ae.icon) byId[ae.id].icon = ae.icon;
        if (!byId[ae.id].cost && ae.cost) byId[ae.id].cost = Number(ae.cost);
        byId[ae.id].isAntique = true;
      } else {
        byId[ae.id] = {
          id: ae.id,
          cn: ae.title || ae.en || ae.id,
          en: ae.en || ae.title || ae.id,
          icon: ae.icon || '',
          cost: Number(ae.cost || 0),
          kind: 'antique',
          isAntique: true,
          direct_heroes: Array.isArray(ae.heroes) ? ae.heroes : [],
          via_heroes: {},
          recipes: [],
        };
      }
    }
    return byId;
  }

  function buildHeroRubickPools(heroSlug, ownedAntiquesSet) {
    const byId = buildItemIndex();
    const allItems = Object.values(byId);

    // 1. Direct m_Antiques & m_Items for this hero
    const rootAntiques = new Set();
    const rootShopItems = new Set();
    for (const it of allItems) {
      const inDir = it.direct_heroes.includes(heroSlug);
      const inVia = Boolean(it.via_heroes && it.via_heroes[heroSlug]);
      if (it.kind === 'antique' && inDir) {
        rootAntiques.add(it.id);
      } else if (it.kind === 'item' && (inDir || inVia)) {
        rootShopItems.add(it.id);
      }
    }

    // 2. Recursive recipe expansion (mirrors libserver.dylib 0xaace30 CollectCraftableTree)
    const expandTree = (seedSet) => {
      const visited = new Set(seedSet);
      const queue = Array.from(seedSet);
      while (queue.length) {
        const curId = queue.shift();
        const cur = byId[curId];
        if (!cur || !Array.isArray(cur.recipes)) continue;
        for (const rec of cur.recipes) {
          for (const cid of (rec.comps || [])) {
            if (!visited.has(cid)) {
              visited.add(cid);
              queue.push(cid);
            }
          }
        }
      }
      return visited;
    };

    const antiqueTree = expandTree(rootAntiques);
    const fullHeroTree = expandTree(new Set([...rootShopItems, ...rootAntiques]));
    // Also add any shop_matrix items explicitly marked direct/via for this hero
    for (const it of allItems) {
      if (it.direct_heroes.includes(heroSlug) || (it.via_heroes && it.via_heroes[heroSlug])) {
        fullHeroTree.add(it.id);
      }
    }

    // 3. Output Antique pools per tier (0xa10e70: IsAntique==1, not mango_tree/repair_kit, not owned)
    const antiquesByTier = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    const allAntiquesByTier = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    for (const id of antiqueTree) {
      const it = byId[id];
      if (!it || !it.isAntique || EXCLUDED_ANTIQUES.has(id)) continue;
      if (it.cost <= 0) continue;
      const t = getTradeTier(it.cost);
      allAntiquesByTier[t].push(it);
      if (!ownedAntiquesSet || !ownedAntiquesSet.has(id)) {
        antiquesByTier[t].push(it);
      }
    }

    // 4. Output Craftable Shop Item pools per tier (0xa114f0: has recipe, !IsAntique, !ExcludeInCraftables)
    const shopOutByTier = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    for (const id of fullHeroTree) {
      const it = byId[id];
      if (!it || it.isAntique || EXCLUDED_CRAFTABLES.has(id)) continue;
      if (!it.recipes || !it.recipes.length) continue;
      if (it.cost <= 0) continue;
      const t = getTradeTier(it.cost);
      shopOutByTier[t].push(it);
    }

    // 5. All buyable/craftable items the hero can feed to Rubick (exclude free/0g items & shard which is consumed)
    const feedable = [];
    for (const id of fullHeroTree) {
      const it = byId[id];
      if (!it || it.cost <= 0 || id === 'item_aghanims_shard') continue;
      feedable.push(it);
    }
    // Sort feedable: highest cost first, antiques & finished items prioritized nicely
    feedable.sort((a, b) => (b.cost - a.cost) || a.cn.localeCompare(b.cn, 'zh'));
    for (let t = 1; t <= 5; t++) {
      antiquesByTier[t].sort((a, b) => b.cost - a.cost);
      allAntiquesByTier[t].sort((a, b) => b.cost - a.cost);
      shopOutByTier[t].sort((a, b) => b.cost - a.cost);
    }

    return { byId, feedable, antiquesByTier, allAntiquesByTier, shopOutByTier };
  }

  /**
   * Computes exact Rubick outcome probabilities mirroring 0xa0d820..0xa0e068:
   * - For each roll r in {3, 2, 1, 0}, find valid entries at (tier, r).
   * - If 0 valid entries exist at (tier, r), fallback to r-1 (0xa0dc55: decl %r14d)!
   * - Among valid entries at the resolved roll, pick uniformly at random (0xa0dc9b).
   */
  function computeRubickDistribution(tier, pools, luckPct, itemId) {
    if (itemId === 'item_ultimate_scepter') {
      return {
        isScepterSpecial: true,
        tier,
        odds: calcRollOdds(luckPct),
        outcomes: [],
        antiqueTotalProb: 0,
        upgradeTotalProb: 1,
        junkTotalProb: 0,
      };
    }

    const odds = calcRollOdds(luckPct);
    const antPool = pools.antiquesByTier[tier] || [];
    const shopPool = pools.shopOutByTier[tier] || [];

    // Hardcoded 63-entry table from libserver.dylib @ 0x3f81070..0x3f81850
    const getEntriesFor = (t, r) => {
      if (r === 0) {
        return [{ key: 'junk', type: 0, label: 'junk', pool: JUNK_ITEMS }];
      }
      if (r === 1) {
        const res = [{ key: `aug_${t}`, type: 1, augTier: t }];
        if (shopPool.length > 0) res.push({ key: `shop_${t}`, type: 4, pool: shopPool });
        return res;
      }
      if (r === 2) {
        const res = [{ key: `aug_${t + 1}`, type: 1, augTier: t + 1 }];
        if (antPool.length > 0) res.push({ key: `ant_${t}`, type: 3, pool: antPool });
        return res;
      }
      if (r === 3) {
        if (t === 3 || t === 4) {
          return [{ key: 'souvenir', type: 2 }];
        }
        if (t === 5) {
          return antPool.length > 0 ? [{ key: `ant_5`, type: 3, pool: antPool }] : [];
        }
        return []; // Tier 1 & Tier 2 have NO roll=3 entries -> falls back to roll=2!
      }
      return [];
    };

    const agg = {}; // key -> { ...entry, prob }
    const rollProbList = [
      { r: 3, p: odds.p3 },
      { r: 2, p: odds.p2 },
      { r: 1, p: odds.p1 },
      { r: 0, p: odds.p0 },
    ];

    const resolvedRollMap = {};
    for (const { r, p } of rollProbList) {
      let curR = r;
      let entries = getEntriesFor(tier, curR);
      while (!entries.length && curR > 0) {
        curR--;
        entries = getEntriesFor(tier, curR);
      }
      resolvedRollMap[r] = curR;
      const share = p / entries.length;
      for (const e of entries) {
        if (!agg[e.key]) {
          agg[e.key] = { ...e, prob: 0, fromRolls: [] };
        }
        agg[e.key].prob += share;
        if (!agg[e.key].fromRolls.includes(r)) agg[e.key].fromRolls.push(r);
      }
    }

    const orderPriority = { 2: 0, 3: 1, 1: 2, 4: 3, 0: 4 };
    const outcomes = Object.values(agg).sort((a, b) => {
      if (a.type === 1 && b.type === 1) return b.augTier - a.augTier;
      return (orderPriority[a.type] ?? 9) - (orderPriority[b.type] ?? 9);
    });

    const antiqueTotalProb = outcomes.filter((o) => o.type === 3).reduce((s, o) => s + o.prob, 0);
    const souvenirTotalProb = outcomes.filter((o) => o.type === 2).reduce((s, o) => s + o.prob, 0);
    const highAugProb = outcomes.filter((o) => o.type === 1 && o.augTier === tier + 1).reduce((s, o) => s + o.prob, 0);
    const upgradeTotalProb = antiqueTotalProb + souvenirTotalProb + highAugProb;
    const junkTotalProb = outcomes.filter((o) => o.type === 0).reduce((s, o) => s + o.prob, 0);

    return {
      isScepterSpecial: false,
      tier,
      odds,
      resolvedRollMap,
      outcomes,
      antPool,
      allAntPool: pools.allAntiquesByTier[tier] || [],
      shopPool,
      antiqueTotalProb,
      souvenirTotalProb,
      upgradeTotalProb,
      junkTotalProb,
    };
  }

  function simulateOneTrade(dist, L) {
    if (dist.isScepterSpecial) {
      return {
        tag: '✨',
        color: '#fde68a',
        title: L('破碎的神杖 (100% 隐藏秘方)', 'Shattered Scepter (100% Secret)'),
        sub: L('开启隐藏 Boss 阿哈利姆传送门！', 'Unlocks Secret Boss Aghanim portal!'),
        icon: 'art/items/ultimate_scepter.png',
        isWin: true,
      };
    }
    const rnd = Math.random();
    let acc = 0;
    let picked = dist.outcomes[dist.outcomes.length - 1];
    for (const o of dist.outcomes) {
      acc += o.prob;
      if (rnd <= acc) { picked = o; break; }
    }
    if (picked.type === 2) {
      return {
        tag: L('🏆 纪念品大奖', '🏆 Souvenir Jackpot'),
        color: '#f472b6',
        title: L('免费随机纪念品 (Souvenir)！', 'Free Random Souvenir!'),
        sub: L(`超级大奖 (roll=3 · ${(picked.prob * 100).toFixed(1)}%)`, `Jackpot (roll=3 · ${(picked.prob * 100).toFixed(1)}%)`),
        icon: 'art/abilities/ringmaster_dark_carnival_souvenirs.png',
        isWin: true,
      };
    }
    if (picked.type === 3 && picked.pool && picked.pool.length) {
      const it = picked.pool[Math.floor(Math.random() * picked.pool.length)];
      return {
        tag: L('👑 古董血赚', '👑 Antique Hit'),
        color: '#fbbf24',
        title: `${L(it.cn, it.en)} (${DC.fmtNum(it.cost)}g)`,
        sub: L(`T${dist.tier} 同档古董 · 单件概率 ${((picked.prob / picked.pool.length) * 100).toFixed(2)}%`, `Tier ${dist.tier} Antique · ${((picked.prob / picked.pool.length) * 100).toFixed(2)}%`),
        icon: it.icon,
        isWin: true,
      };
    }
    if (picked.type === 1) {
      const am = AUGMENT_TIERS[picked.augTier] || AUGMENT_TIERS[1];
      const isUp = picked.augTier > dist.tier;
      return {
        tag: isUp ? L('💎 升档宝石', '💎 Upgrade Augment') : L('💎 平换宝石', '💎 Base Augment'),
        color: am.color,
        title: L(am.zh, am.en),
        sub: L(`概率 ${(picked.prob * 100).toFixed(1)}%`, `Chance ${(picked.prob * 100).toFixed(1)}%`),
        icon: 'art/antiques/dark_carnival_souvenir_upgrader.png',
        isWin: isUp,
      };
    }
    if (picked.type === 4 && picked.pool && picked.pool.length) {
      const it = picked.pool[Math.floor(Math.random() * picked.pool.length)];
      return {
        tag: L('🛡️ 商店平换', '🛡️ Shop Item'),
        color: '#7dd3fc',
        title: `${L(it.cn, it.en)} (${DC.fmtNum(it.cost)}g)`,
        sub: L(`T${dist.tier} 同档商店成品 · 单件概率 ${((picked.prob / picked.pool.length) * 100).toFixed(2)}%`, `Tier ${dist.tier} Shop Item · ${((picked.prob / picked.pool.length) * 100).toFixed(2)}%`),
        icon: it.icon,
        isWin: false,
      };
    }
    const jk = JUNK_ITEMS[Math.floor(Math.random() * JUNK_ITEMS.length)];
    return {
      tag: L('🤡 拉比克坑人', '🤡 Troll Junk'),
      color: '#fda4af',
      title: L(jk.zh, jk.en),
      sub: L('固定 10% 垃圾池 (8选1 · 1.25%)', 'Fixed 10% Junk Pool (1.25% each)'),
      icon: jk.icon,
      isWin: false,
    };
  }

  function render(state, L, getHeroDisplayName, getHeroPortrait) {
    const heroes = ((DC.data && Array.isArray(DC.data.heroes)) ? DC.data.heroes : []).slice()
      .sort((a, b) => getHeroDisplayName(a).localeCompare(getHeroDisplayName(b), L('zh', 'en')));
    if (!state.rubickHero || !heroes.some((h) => h.slug === state.rubickHero)) {
      state.rubickHero = (heroes.find((h) => h.slug === 'arc_warden') || heroes[0] || { slug: 'axe' }).slug;
    }

    const pools = buildHeroRubickPools(state.rubickHero, state.rubickOwnedAntiques);
    if (!state.rubickItemId || !pools.feedable.some((x) => x.id === state.rubickItemId)) {
      // Pick a nice default high-tier item (e.g. cheapest T5 or highest cost item)
      const def = pools.feedable.find((x) => x.cost >= 6000) || pools.feedable[0];
      state.rubickItemId = def ? def.id : 'item_black_king_bar';
    }

    const curItem = pools.byId[state.rubickItemId] || pools.feedable[0];
    const evalCost = calcEvalCost(curItem ? curItem.cost : 0, state.rubickGemGold, state.rubickWithin10s);
    const tier = getTradeTier(evalCost);
    const tMeta = TIER_META[tier];
    const dist = computeRubickDistribution(tier, pools, state.rubickLuck, curItem ? curItem.id : '');

    const q = String(state.rubickItemSearch || '').trim().toLowerCase();
    const filteredFeed = pools.feedable.filter((it) => {
      if (state.rubickTierFilter && state.rubickTierFilter !== 'all') {
        const ec = calcEvalCost(it.cost, state.rubickGemGold, state.rubickWithin10s);
        if (String(getTradeTier(ec)) !== String(state.rubickTierFilter)) return false;
      }
      if (q && !`${it.cn} ${it.en} ${it.id}`.toLowerCase().includes(q)) return false;
      return true;
    });

    // Compute cheapest threshold items for this hero (Cheat Sheet!)
    const findCheapestForTier = (targetTier, within10s) => {
      const minNeed = TIER_META[targetTier].min;
      const cands = pools.feedable
        .filter((it) => it.id !== 'item_ultimate_scepter' && calcEvalCost(it.cost, 0, within10s) >= minNeed)
        .sort((a, b) => a.cost - b.cost);
      return cands[0] || null;
    };

    const hotSlugs = ['arc_warden', 'kez', 'axe', 'kunkka', 'ursa', 'troll_warlord', 'venomancer', 'snapfire', 'mars', 'sniper'];
    const hotHeroes = hotSlugs.map((s) => heroes.find((h) => h.slug === s)).filter(Boolean);

    const fmtPct = (p) => `${(p * 100).toFixed(p * 100 >= 10 ? 1 : 2)}%`;

    // Build outcome cards HTML
    let outcomesHtml = '';
    if (dist.isScepterSpecial) {
      outcomesHtml = `
        <div class="tl-arm-ctrl-box" style="border:1.5px solid rgba(250,204,21,0.65);background:linear-gradient(135deg,rgba(250,204,21,0.14),rgba(168,85,247,0.10))">
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
            <img src="art/items/ultimate_scepter.png" alt="" style="width:48px;height:36px;border-radius:6px;border:1px solid rgba(250,204,21,0.6)">
            <div style="flex:1;min-width:200px">
              <div style="font-size:16px;font-weight:900;color:#fde68a">✨ ${L('隐藏唯一配方：100% 必得「破碎的神杖」', 'Secret Guaranteed Trade: 100% Shattered Scepter')}</div>
              <div class="text-dim" style="font-size:12.5px;margin-top:4px">${L(
                '经 <code>libserver.dylib @ 0xa0d764</code> 核实：将 <strong>阿哈利姆神杖 (4,200g)</strong> 交给拉比克<strong>不会进入随机抽奖表</strong>，100% 固定返还 <strong>破碎的神杖 (item_dc_aghanim_scepter)</strong> 并激活隐藏 Boss 巅峰法师·阿哈利姆传送门！',
                'Verified in <code>libserver.dylib @ 0xa0d764</code>: Giving Rubick <strong>Aghanim\'s Scepter (4,200g)</strong> bypasses random rolls and 100% returns <strong>Shattered Scepter</strong> to unlock Secret Boss Aghanim!'
              )}</div>
            </div>
          </div>
        </div>
      `;
    } else {
      outcomesHtml = dist.outcomes.map((o) => {
        if (o.type === 2) {
          return `
            <div class="tl-arm-ctrl-box" style="border-color:rgba(244,114,182,0.5);background:rgba(244,114,182,0.08);margin-bottom:10px">
              <div class="flex-between" style="flex-wrap:wrap;gap:8px">
                <div style="display:flex;align-items:center;gap:8px">
                  <strong style="font-size:14.5px;color:#f472b6">🏆 ${L('超级大奖：免费随机纪念品 (Souvenir)', 'Jackpot: Free Random Souvenir')}</strong>
                  <span class="tag-pill" style="font-size:10.5px;border-color:rgba(244,114,182,0.5);color:#fbcfe8">roll=3</span>
                </div>
                <strong class="tabular" style="font-size:18px;color:#f472b6">${fmtPct(o.prob)}</strong>
              </div>
              <div class="text-dim" style="font-size:12px;margin-top:4px">${L(
                'T3 / T4 专属大奖！直接从该英雄尚未拥有的纪念品池里白送一件纪念品（受齿轮幸运加成：0 幸运 1.0% → 满幸运 +36% 为 1.4%）。',
                'T3 / T4 exclusive jackpot! Grants a free unowned souvenir from this hero\'s pool (scales with Blessing Luck: 1.0% -> 1.4%).'
              )}</div>
            </div>
          `;
        }
        if (o.type === 3) {
          const perItem = o.pool.length ? o.prob / o.pool.length : 0;
          const allTierAnts = dist.allAntPool || o.pool;
          return `
            <div class="tl-arm-ctrl-box" style="border-color:rgba(251,191,36,0.5);background:rgba(251,191,36,0.07);margin-bottom:10px">
              <div class="flex-between" style="flex-wrap:wrap;gap:8px">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <strong style="font-size:14.5px;color:#fde68a">👑 ${L(`同档古董池 · T${tier}（${o.pool.length} 件可选）`, `Same-Tier Antique Pool · T${tier} (${o.pool.length} items)`)}</strong>
                  <span class="tag-pill" style="font-size:10.5px;border-color:rgba(251,191,36,0.45);color:#fde68a">${L(`单件 ${fmtPct(perItem)}`, `${fmtPct(perItem)} each`)}</span>
                  ${o.fromRolls.includes(3) ? `<span class="tag-pill" style="font-size:10px;background:rgba(251,191,36,0.2);color:#fef08a">${L('含 T5 大奖 roll=3', 'Incl. T5 Jackpot')}</span>` : ''}
                </div>
                <strong class="tabular" style="font-size:18px;color:#fbbf24">${fmtPct(o.prob)}</strong>
              </div>
              <div class="text-muted" style="font-size:11.5px;margin-top:4px">${L(
                '点任意古董可标记「我已有」（源码 0xa1126e 自动跳过已拥有古董，实时拉高其余古董单件出率！）：',
                'Click any antique to mark "Already Owned" (engine skips owned antiques and boosts remaining odds live!):'
              )}</div>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:7px;margin-top:8px">
                ${allTierAnts.map((it) => {
                  const owned = state.rubickOwnedAntiques.has(it.id);
                  return `
                    <button type="button" data-tl-rbk-own="${DC.esc(it.id)}" style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;text-align:left;cursor:pointer;border:1px solid ${owned ? 'rgba(148,163,184,0.25)' : 'rgba(251,191,36,0.35)'};background:${owned ? 'rgba(15,23,42,0.45)' : 'rgba(251,191,36,0.08)'};opacity:${owned ? '0.52' : '1'}">
                      ${it.icon ? `<img src="${DC.esc(it.icon)}" alt="" style="width:32px;height:24px;border-radius:4px;object-fit:cover;flex-shrink:0">` : ''}
                      <div style="min-width:0;flex:1">
                        <div style="font-size:12px;font-weight:700;color:${owned ? '#94a3b8' : '#fff8e1'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-decoration:${owned ? 'line-through' : 'none'}">${DC.esc(L(it.cn, it.en))}</div>
                        <div class="tabular" style="font-size:10.5px;color:${owned ? '#94a3b8' : '#fde68a'}">${DC.fmtNum(it.cost)}g · <strong>${owned ? L('已排除', 'Owned') : fmtPct(perItem)}</strong></div>
                      </div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }
        if (o.type === 1) {
          const am = AUGMENT_TIERS[o.augTier] || AUGMENT_TIERS[1];
          const isUp = o.augTier > tier;
          return `
            <div class="tl-arm-ctrl-box" style="border-color:${am.border};background:${am.bg};margin-bottom:10px">
              <div class="flex-between" style="flex-wrap:wrap;gap:8px">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <strong style="font-size:14.5px;color:${am.color}">💎 ${L(am.zh, am.en)}</strong>
                  <span class="tag-pill" style="font-size:10.5px;border-color:${am.border};color:${am.color}">${isUp ? L('升档奖励 (roll=2)', 'Upgrade (roll=2)') : L('平换保底 (roll=1)', 'Base (roll=1)')}</span>
                  ${isUp && dist.antPool.length === 0 ? `<span class="tag-pill" style="font-size:10px;background:rgba(52,211,153,0.18);color:#6ee7b7">${L(`该英雄 T${tier} 无古董 → 100% 转宝石`, `No T${tier} antiques -> 100% Augment`)}</span>` : ''}
                </div>
                <strong class="tabular" style="font-size:18px;color:${am.color}">${fmtPct(o.prob)}</strong>
              </div>
              <div class="text-dim" style="font-size:11.5px;margin-top:4px">${
                o.augTier === 6
                  ? L('⚡ 6 档「神圣宝石 (Divine)」仅能通过 T5 拉比克兑换等极少数途径获得，数值远超常规 4 档传说！', '⚡ Tier 6 Divine Augments cannot be bought in normal shops — exclusive high-roll reward!')
                  : L(`从当前英雄可用宝石池随机发放 1 颗 ${am.zh}。`, `Grants 1 random ${am.en} from this hero's augment pool.`)
              }</div>
            </div>
          `;
        }
        if (o.type === 4) {
          const perItem = o.pool.length ? o.prob / o.pool.length : 0;
          return `
            <div class="tl-arm-ctrl-box" style="border-color:rgba(56,189,248,0.35);background:rgba(56,189,248,0.06);margin-bottom:10px">
              <div class="flex-between" style="flex-wrap:wrap;gap:8px">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <strong style="font-size:14px;color:#7dd3fc">🛡️ ${L(`同档商店成品装备 · T${tier}（${o.pool.length} 件平换）`, `Same-Tier Craftable Shop Items · T${tier} (${o.pool.length})`)}</strong>
                  <span class="tag-pill" style="font-size:10.5px;color:#bae6fd">${L(`单件 ${fmtPct(perItem)}`, `${fmtPct(perItem)} each`)}</span>
                </div>
                <strong class="tabular" style="font-size:17px;color:#7dd3fc">${fmtPct(o.prob)}</strong>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:6px;margin-top:8px">
                ${o.pool.map((it) => `
                  <div style="display:flex;align-items:center;gap:7px;padding:5px 7px;border-radius:7px;border:1px solid rgba(56,189,248,0.22);background:rgba(15,23,42,0.5)">
                    ${it.icon ? `<img src="${DC.esc(it.icon)}" alt="" style="width:28px;height:21px;border-radius:3px;object-fit:cover;flex-shrink:0">` : ''}
                    <div style="min-width:0;flex:1">
                      <div style="font-size:11.5px;font-weight:700;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(L(it.cn, it.en))}</div>
                      <div class="tabular" style="font-size:10px;color:#7dd3fc">${DC.fmtNum(it.cost)}g · ${fmtPct(perItem)}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          `;
        }
        // type === 0: Junk
        const perJunk = o.prob / JUNK_ITEMS.length;
        return `
          <div class="tl-arm-ctrl-box" style="border-color:rgba(251,113,133,0.35);background:rgba(251,113,133,0.06);margin-bottom:10px">
            <div class="flex-between" style="flex-wrap:wrap;gap:8px">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <strong style="font-size:14px;color:#fda4af">🤡 ${L('拉比克坑人垃圾池（固定 10%，不受幸运影响）', 'Rubick Troll Junk Pool (Fixed 10%, Ignores Luck)')}</strong>
                <span class="tag-pill" style="font-size:10.5px;color:#fecdd3">${L(`8 选 1 · 各 ${fmtPct(perJunk)}`, `1 of 8 · ${fmtPct(perJunk)} each`)}</span>
              </div>
              <strong class="tabular" style="font-size:17px;color:#fda4af">${fmtPct(o.prob)}</strong>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
              ${JUNK_ITEMS.map((jk) => `
                <span class="tag-pill" style="display:inline-flex;align-items:center;gap:5px;font-size:11px;background:rgba(15,23,42,0.55);border-color:rgba(251,113,133,0.25)">
                  <img src="${DC.esc(jk.icon)}" alt="" style="width:20px;height:15px;border-radius:3px;object-fit:cover" onerror="this.style.display='none'">
                  <span>${DC.esc(L(jk.zh, jk.en))}</span>
                  <span style="opacity:.7">${fmtPct(perJunk)}</span>
                </span>
              `).join('')}
            </div>
          </div>
        `;
      }).join('');
    }

    // Check upgrade tip (can 10s buy or a cheap gem push to next tier?)
    let tipHtml = '';
    if (curItem && curItem.id !== 'item_ultimate_scepter') {
      const fullCostTier = getTradeTier(curItem.cost + Number(state.rubickGemGold || 0));
      if (!state.rubickWithin10s && fullCostTier > tier) {
        tipHtml = `<div style="margin-top:8px;padding:7px 10px;border-radius:8px;background:rgba(250,204,21,0.12);border:1px solid rgba(250,204,21,0.4);font-size:12px;color:#fef08a">⚡ ${L(
          `卡档黑科技：这件装备原价 <strong>${DC.fmtNum(curItem.cost)}g</strong>，超过 10 秒交只按 75%（${DC.fmtNum(evalCost)}g = T${tier}）；但如果在商店<strong>刚买/刚合 10 秒内</strong>直接交，按 100% 原价可直冲 <strong>T${fullCostTier}</strong>！`,
          `10s Trick: Full cost is <strong>${DC.fmtNum(curItem.cost)}g</strong> (75% sell = ${DC.fmtNum(evalCost)}g -> T${tier}), but handing it in within <strong>10s of purchase</strong> counts 100% -> jumps to <strong>T${fullCostTier}</strong>!`
        )}</div>`;
      } else if (tMeta.next !== null) {
        const diffNeed = tMeta.next - evalCost;
        const gemNeed = state.rubickWithin10s ? diffNeed : Math.ceil(diffNeed / 0.75);
        if (gemNeed <= 1200) {
          tipHtml = `<div style="margin-top:8px;padding:7px 10px;border-radius:8px;background:rgba(52,211,153,0.10);border:1px solid rgba(52,211,153,0.38);font-size:12px;color:#a7f3d0">💎 ${L(
            `垫宝石升档：距离 <strong>T${tier + 1} (${DC.fmtNum(tMeta.next)}g)</strong> 只差 <strong>${DC.fmtNum(diffNeed)}g</strong> 评估价 — 往孔里塞价值 ≥ <strong>${DC.fmtNum(gemNeed)}g</strong> 的垃圾宝石即可直接跨进 T${tier + 1}！`,
            `Gem Padding: Only <strong>${DC.fmtNum(diffNeed)}g</strong> short of <strong>T${tier + 1}</strong> — socketing ≥ <strong>${DC.fmtNum(gemNeed)}g</strong> of junk gems pushes it into T${tier + 1}!`
          )}</div>`;
        }
      }
    }

    const simHistory = Array.isArray(state.rubickSimHistory) ? state.rubickSimHistory : [];

    return `
      <div class="theater-frame card-pad">
        <div class="tl-souv-bar" style="margin-bottom:12px">
          <div>
            <h2 class="display-title text-gold-bright" style="font-size:18px;margin:0">${L('🎭 拉比克装备兑换概率计算器（全 31 英雄 · 源码精确还原）', '🎭 Rubick Exchange Probability Calculator (All 31 Heroes · Exact Odds)')}</h2>
            <p class="text-dim" style="margin:4px 0 0;font-size:12.5px">${L(
              '100% 反编译 <code>libserver.dylib</code> 拉比克 63 行静态兑换表：选英雄 + 装备，实时算出能换出哪些<strong>古董 / 高档宝石（含 6 档神圣）/ 纪念品 / 商店成品</strong>的精确单件概率，支持<strong>10 秒原价卡档</strong>与<strong>垫宝石升档</strong>测算！',
              '100% disassembled from Valve\'s <code>libserver.dylib</code> 63-row Rubick trade table: pick any hero & item to see exact per-item Antique, Augment (incl. T6 Divine), Souvenir & Shop Item odds — with 10s full-price & gem-padding rules!'
            )}</p>
          </div>
          <button type="button" class="btn-ghost btn-xs" id="tl-rbk-share" style="flex-shrink:0">🔗 ${L('复制兑换链接', 'Copy Share Link')}</button>
        </div>

        <!-- Step 1: Hero Picker -->
        <div class="tl-arm-ctrl-box" style="margin-bottom:12px">
          <div class="flex-between" style="flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <strong style="font-size:13.5px;color:#fde68a">1️⃣ ${L('选择你的英雄（决定可买装备池 & 兑换古董池）', 'Select Your Hero (Sets Shop & Antique Pools)')}</strong>
            <select id="tl-rbk-hero" class="dc-select" style="min-width:190px">
              ${heroes.map((h) => `<option value="${DC.esc(h.slug)}"${state.rubickHero === h.slug ? ' selected' : ''}>${DC.esc(getHeroDisplayName(h))}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${hotHeroes.map((h) => {
              const on = state.rubickHero === h.slug;
              return `
                <button type="button" class="tl-mini-btn${on ? ' is-on' : ''}" data-tl-rbk-hero="${DC.esc(h.slug)}" style="display:inline-flex;align-items:center;gap:5px;padding:4px 8px">
                  <img src="${DC.esc(getHeroPortrait(h.slug))}" alt="" style="width:20px;height:14px;border-radius:3px;object-fit:cover">
                  <span>${DC.esc(getHeroDisplayName(h))}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Step 2: Trade Modifiers (10s Sell Rule, Gem Padding, Blessing Luck) -->
        <div class="tl-arm-ctrl-box" style="margin-bottom:12px">
          <div class="tl-arm-ctrl-grid">
            <div class="tl-arm-ctrl">
              <label>
                <span>⏱️ ${L('装备购买时间（源码 0x963d00 关键机制！）', 'Purchase Timing (0x963d00 Sell-Value Rule!)')}</span>
                <strong style="color:${state.rubickWithin10s ? '#fde68a' : '#7dd3fc'}">${state.rubickWithin10s ? L('100% 原价', '100% Full') : L('75% 卖价', '75% Sell')}</strong>
              </label>
              <div class="tl-arm-presets" style="margin-top:6px">
                <button type="button" class="tl-mini-btn${!state.rubickWithin10s ? ' is-on' : ''}" data-tl-rbk-10s="0">${L('旧装备（>10秒 · 75% 卖价）', 'Owned >10s (75% Sell)')}</button>
                <button type="button" class="tl-mini-btn${state.rubickWithin10s ? ' is-on' : ''}" data-tl-rbk-10s="1">${L('⚡ 刚买/刚合（10秒内 · 100% 原价！）', '⚡ Fresh <10s (100% Full!)')}</button>
              </div>
              <div class="tl-arm-presets" style="margin-top:8px">
                <span style="font-size:11px;color:var(--text-muted);align-self:center">${L('镶嵌宝石垫价:', 'Socketed Gem Gold:')}</span>
                ${[0, 250, 500, 800, 1200, 2000].map((g) => `<button type="button" class="tl-mini-btn${state.rubickGemGold === g ? ' is-on' : ''}" data-tl-rbk-gem="${g}">+${g}g</button>`).join('')}
              </div>
            </div>

            <div class="tl-arm-ctrl">
              <label for="tl-rbk-luck">
                <span>🍀 ${L('永久齿轮幸运值 (Luck · 影响升档与大奖概率)', 'Blessing Luck % (Boosts Upgrade & Jackpot)')}</span>
                <strong id="tl-rbk-luck-val" style="color:#34d399">+${state.rubickLuck}%</strong>
              </label>
              <input type="range" id="tl-rbk-luck" min="0" max="36" step="4" value="${state.rubickLuck}">
              <div class="tl-arm-presets">
                ${[0, 12, 24, 36].map((lk) => `<button type="button" class="tl-mini-btn${state.rubickLuck === lk ? ' is-on' : ''}" data-tl-rbk-luck="${lk}">${lk === 36 ? L('+36% 满幸运', '+36% Max') : `+${lk}%`}</button>`).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Step 3: Item Selector -->
        <div class="tl-arm-ctrl-box" style="margin-bottom:12px">
          <div class="flex-between" style="flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <strong style="font-size:13.5px;color:#fde68a">2️⃣ ${L(`选择交给拉比克的装备（${getHeroDisplayName(state.rubickHero)} 共 ${pools.feedable.length} 件可买/可合）`, `Pick Item to Offer Rubick (${pools.feedable.length} available)`)}</strong>
            <div class="flex-row" style="gap:5px;flex-wrap:wrap">
              ${['all', '5', '4', '3', '2', '1'].map((tf) => `<button type="button" class="tl-mini-btn${(state.rubickTierFilter || 'all') === tf ? ' is-on' : ''}" data-tl-rbk-tfilter="${tf}">${tf === 'all' ? L('全部', 'All') : `T${tf}`}</button>`).join('')}
              <input type="search" id="tl-rbk-search" class="dc-input" value="${DC.esc(state.rubickItemSearch || '')}" placeholder="${L('搜装备名 (如 风之杖 / 撒旦 / 神杖)…', 'Search item…')}" style="min-width:165px;height:30px;font-size:12px">
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:6px;max-height:230px;overflow-y:auto;padding-right:4px">
            ${filteredFeed.map((it) => {
              const ec = calcEvalCost(it.cost, state.rubickGemGold, state.rubickWithin10s);
              const t = getTradeTier(ec);
              const tm = TIER_META[t];
              const isSel = curItem && curItem.id === it.id;
              const isScep = it.id === 'item_ultimate_scepter';
              return `
                <button type="button" data-tl-rbk-item="${DC.esc(it.id)}" style="display:flex;align-items:center;gap:7px;padding:5px 7px;border-radius:8px;text-align:left;cursor:pointer;border:1.5px solid ${isSel ? '#fbbf24' : 'rgba(255,255,255,0.08)'};background:${isSel ? 'rgba(251,191,36,0.16)' : 'rgba(15,23,42,0.5)'}">
                  ${it.icon ? `<img src="${DC.esc(it.icon)}" alt="" style="width:30px;height:22px;border-radius:3px;object-fit:cover;flex-shrink:0">` : ''}
                  <div style="min-width:0;flex:1">
                    <div style="font-size:11.5px;font-weight:700;color:${isSel ? '#fef08a' : '#f1f5f9'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(L(it.cn, it.en))}</div>
                    <div class="tabular" style="font-size:10px;display:flex;gap:5px;align-items:center">
                      <span style="color:var(--text-muted)">${DC.fmtNum(it.cost)}g</span>
                      <span style="color:${isScep ? '#fde68a' : tm.color};font-weight:800">${isScep ? L('✨神杖秘方', '✨Scepter') : `→ T${t}`}</span>
                    </div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
          ${tipHtml}
        </div>

        <!-- Step 4: Live KPIs for Selected Item -->
        <div class="tl-arm-kpis" style="margin-bottom:12px">
          <div class="tl-arm-kpi">
            <div class="k">${L('当前投入装备 & 评估价', 'Offered Item & Eval Value')}</div>
            <div class="v" style="color:${tMeta.color};font-size:17px;display:flex;align-items:center;gap:7px">
              ${curItem && curItem.icon ? `<img src="${DC.esc(curItem.icon)}" alt="" style="width:26px;height:19px;border-radius:4px;object-fit:cover;flex-shrink:0;border:1px solid rgba(255,255,255,0.18)">` : ''}
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${curItem ? DC.esc(L(curItem.cn, curItem.en)) : '—'}</span>
            </div>
            <div class="s">${curItem ? L(`原价 ${DC.fmtNum(curItem.cost)}g${state.rubickGemGold ? ` + 宝石 ${state.rubickGemGold}g` : ''} → 评估 ${DC.fmtNum(evalCost)}g`, `Cost ${DC.fmtNum(curItem.cost)}g -> Eval ${DC.fmtNum(evalCost)}g`) : '—'}</div>
          </div>
          <div class="tl-arm-kpi">
            <div class="k">${L('拉比克判定档位', 'Rubick Trade Tier')}</div>
            <div class="v" style="color:${tMeta.color}">${dist.isScepterSpecial ? L('✨ 隐藏', '✨ Secret') : `Tier ${tier}`}</div>
            <div class="s">${dist.isScepterSpecial ? L('100% 破碎的神杖', '100% Shattered Scepter') : L(tMeta.labelZh, tMeta.labelEn)}</div>
          </div>
          <div class="tl-arm-kpi">
            <div class="k">${L('出同档古董总概率', 'Total Antique Chance')}</div>
            <div class="v" style="color:${dist.antiqueTotalProb > 0 ? '#fbbf24' : '#94a3b8'}">${dist.isScepterSpecial ? '100%' : fmtPct(dist.antiqueTotalProb)}</div>
            <div class="s">${dist.isScepterSpecial ? L('固定秘方', 'Guaranteed') : (dist.antPool && dist.antPool.length ? L(`${dist.antPool.length} 件未拥有古董 · 单件 ${fmtPct(dist.antiqueTotalProb / dist.antPool.length)}`, `${dist.antPool.length} antiques · ${fmtPct(dist.antiqueTotalProb / dist.antPool.length)} each`) : L(`该英雄 T${tier} 无古董（全转升档宝石）`, `No T${tier} antiques (all -> Augment)`))}</div>
          </div>
          <div class="tl-arm-kpi">
            <div class="k">${L('血赚率 (古董/高档宝石/纪念品)', 'High-Roll Win Rate')}</div>
            <div class="v" style="color:#34d399">${fmtPct(dist.upgradeTotalProb)}</div>
            <div class="s">${L(`垃圾坑人固定 ${fmtPct(dist.junkTotalProb)} · 满幸运升档拉满`, `Troll junk fixed ${fmtPct(dist.junkTotalProb)}`)}</div>
          </div>
        </div>

        <!-- Step 5: Interactive Roll Simulator -->
        <div class="tl-arm-ctrl-box" style="margin-bottom:12px">
          <div class="flex-between" style="flex-wrap:wrap;gap:8px">
            <strong style="font-size:13.5px;color:#6ee7b7">🎲 ${L('实机 RNG 试手气模拟器（按服务端 1–1000 随机数还原）', 'Live RNG Simulator (Exact 1–1000 Roll)')}</strong>
            <div class="flex-row" style="gap:6px;flex-wrap:wrap">
              <button type="button" class="btn-primary btn-xs" id="tl-rbk-sim-1">🎲 ${L('喂拉比克 1 次', 'Trade 1×')}</button>
              <button type="button" class="tl-mini-btn is-on" id="tl-rbk-sim-10">🔥 ${L('十连测手气 (10×)', 'Roll 10×')}</button>
              ${simHistory.length ? `<button type="button" class="btn-ghost btn-xs" id="tl-rbk-sim-clear">${L('清空', 'Clear')}</button>` : ''}
            </div>
          </div>
          ${simHistory.length ? `
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
              ${simHistory.slice(0, 10).map((r) => `
                <div style="display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border-radius:8px;border:1px solid ${r.color}55;background:${r.isWin ? 'rgba(251,191,36,0.10)' : 'rgba(15,23,42,0.55)'}">
                  ${r.icon ? `<img src="${DC.esc(r.icon)}" alt="" style="width:22px;height:17px;border-radius:3px;object-fit:cover" onerror="this.style.display='none'">` : ''}
                  <div>
                    <div style="font-size:11.5px;font-weight:800;color:${r.color}">${DC.esc(r.tag)} · ${DC.esc(r.title)}</div>
                    <div style="font-size:10px;color:var(--text-muted)">${DC.esc(r.sub)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `<div class="text-muted" style="font-size:12px;margin-top:6px">${L('点上方按钮，立刻按当前英雄、装备与幸运值模拟拉比克的真实返还结果！', 'Click above to simulate real Rubick trade outcomes!')}</div>`}
        </div>

        <!-- Step 6: Detailed Per-Outcome & Per-Item Breakdown -->
        ${outcomesHtml}

        <!-- Step 7: Cheapest Threshold Cheat Sheet for This Hero -->
        <div class="tl-arm-ctrl-box" style="margin-top:12px">
          <strong style="font-size:13.5px;color:#fde68a">💡 ${L(`${getHeroDisplayName(state.rubickHero)} 各档「最省钱卡门槛」推荐表`, `Cheapest Threshold Feeders for ${getHeroDisplayName(state.rubickHero)}`)}</strong>
          <div style="overflow-x:auto;margin-top:8px">
            <table class="tl-arm-table">
              <thead>
                <tr>
                  <th>${L('目标档位', 'Target Tier')}</th>
                  <th>${L('该英雄可出古董数', 'Hero Antiques')}</th>
                  <th>${L('⚡ 10秒内原价最省钱装备', '⚡ Cheapest (<10s Full Cost)')}</th>
                  <th>${L('旧装备 (>10秒·75%) 最省钱装备', 'Cheapest (>10s 75% Sell)')}</th>
                  <th>${L('核心目标奖励', 'Key Rewards')}</th>
                </tr>
              </thead>
              <tbody>
                ${[5, 4, 3, 2, 1].map((t) => {
                  const c10 = findCheapestForTier(t, true);
                  const c75 = findCheapestForTier(t, false);
                  const aCnt = (pools.antiquesByTier[t] || []).length;
                  const tm = TIER_META[t];
                  const rewardSummary = t === 5
                    ? L('👑 T5 顶级大古董 + 💎 6档神圣宝石', '👑 T5 Top Antiques + 💎 T6 Divine')
                    : t === 4
                    ? L('👑 T4 古董 + 💎 5档远古宝石 + 🏆 纪念品', '👑 T4 Antiques + 💎 T5 Ancient + 🏆 Souvenir')
                    : t === 3
                    ? (aCnt ? L('👑 恶牛角 + 💎 4档传说宝石 + 🏆 纪念品', '👑 Minotaur Horn + 💎 T4 Legendary + 🏆 Souvenir') : L('💎 4档传说宝石 (高概率) + 🏆 纪念品', '💎 T4 Legendary (High %) + 🏆 Souvenir'))
                    : t === 2
                    ? L('💎 3档稀有宝石' + (aCnt ? ' + T2 组件古董' : ''), '💎 T3 Rare Augment' + (aCnt ? ' + T2 Antique' : ''))
                    : L('💎 2档罕见宝石' + (aCnt ? ' + T1 组件古董' : ''), '💎 T2 Uncommon Augment' + (aCnt ? ' + T1 Antique' : ''));
                  return `
                    <tr>
                      <td><strong style="color:${tm.color}">${L(tm.labelZh, tm.labelEn)}</strong></td>
                      <td class="tabular">${aCnt > 0 ? `<strong style="color:#fbbf24">${L(`${aCnt} 件`, `${aCnt}`)}</strong>` : `<span style="color:var(--text-muted)">${L('0 件', '0')}</span>`}</td>
                      <td>${c10 ? `<button type="button" class="tl-mini-btn" data-tl-rbk-quick="${DC.esc(c10.id)}|1">${c10.icon ? `<img class="tl-ico-btn" src="${DC.esc(c10.icon)}" alt="">` : ''}<span>${DC.esc(L(c10.cn, c10.en))} (${DC.fmtNum(c10.cost)}g)</span></button>` : '<span class="text-muted">—</span>'}</td>
                      <td>${c75 ? `<button type="button" class="tl-mini-btn" data-tl-rbk-quick="${DC.esc(c75.id)}|0">${c75.icon ? `<img class="tl-ico-btn" src="${DC.esc(c75.icon)}" alt="">` : ''}<span>${DC.esc(L(c75.cn, c75.en))} (${DC.fmtNum(c75.cost)}g)</span></button>` : `<span class="text-muted">${L('需垫宝石或买8000g+古董', 'Needs gem pad / 8k+ antique')}</span>`}</td>
                      <td style="font-size:12px">${rewardSummary}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          <ul style="margin:10px 0 0;padding-left:18px;font-size:12px;color:var(--text-dim);line-height:1.65">
            <li>${L('<strong>核心隐藏规则 #1（10 秒全价期）</strong>：源码 <code>0x963d00</code> 用 <code>CanBeSoldForFullPrice()</code> 判定——旧装备只按 <strong>75% 卖价</strong>算档（所以 6,500g 旧装备卖价仅 4,875g，会掉回 T4！），但在商店<strong>刚买/刚合 10 秒内</strong>直接喂拉比克按 <strong>100% 原价</strong>算档！', '<strong>Secret Rule #1 (10s Full-Price Grace)</strong>: Engine <code>0x963d00</code> checks <code>CanBeSoldForFullPrice()</code> — items >10s old count at 75% sell value, while items bought/crafted within 10s count at 100% full cost!')}</li>
            <li>${L('<strong>核心隐藏规则 #2（宝石垫价）</strong>：镶嵌在装备里的宝石原价（普通 250g / 罕见 500g / 稀有 800g / 传说 1,200g）会直接累加进装备价值，差几百金跨档时可以塞废宝石强行抬档！', '<strong>Secret Rule #2 (Socketed Gem Padding)</strong>: Socketed gems add their gold cost (250/500/800/1200g) to the item value before tiering!')}</li>
            <li>${L('<strong>核心隐藏规则 #3（古董去重 & 空池回退）</strong>：拉比克不会给你已拥有的古董；若当前档位古董池为空（例如多数英雄的 T3 池没有恶牛角），升档 roll 的全部概率将 <strong>100% 转化为高一档宝石</strong>。', '<strong>Secret Rule #3 (No Duplicate Antiques)</strong>: Rubick skips antiques you already own; if a tier\'s antique pool is empty, 100% of the upgrade roll shifts to the higher-tier Augment!')}</li>
          </ul>
        </div>
      </div>
    `;
  }

  function handleAction(container, state, target, onRerender, L) {
    const heroBtn = target.closest('[data-tl-rbk-hero]');
    if (heroBtn) {
      state.rubickHero = heroBtn.getAttribute('data-tl-rbk-hero') || state.rubickHero;
      state.rubickOwnedAntiques.clear();
      state.rubickSimHistory = [];
      onRerender();
      return true;
    }
    const itemBtn = target.closest('[data-tl-rbk-item]');
    if (itemBtn) {
      state.rubickItemId = itemBtn.getAttribute('data-tl-rbk-item') || state.rubickItemId;
      state.rubickSimHistory = [];
      onRerender();
      return true;
    }
    const quickBtn = target.closest('[data-tl-rbk-quick]');
    if (quickBtn) {
      const [id, flag] = String(quickBtn.getAttribute('data-tl-rbk-quick') || '').split('|');
      if (id) {
        state.rubickItemId = id;
        state.rubickWithin10s = flag === '1';
        state.rubickGemGold = 0;
        state.rubickSimHistory = [];
        onRerender();
      }
      return true;
    }
    const t10 = target.closest('[data-tl-rbk-10s]');
    if (t10) {
      state.rubickWithin10s = t10.getAttribute('data-tl-rbk-10s') === '1';
      onRerender();
      return true;
    }
    const gemBtn = target.closest('[data-tl-rbk-gem]');
    if (gemBtn) {
      state.rubickGemGold = Number(gemBtn.getAttribute('data-tl-rbk-gem') || 0);
      onRerender();
      return true;
    }
    const luckBtn = target.closest('[data-tl-rbk-luck]');
    if (luckBtn) {
      state.rubickLuck = Number(luckBtn.getAttribute('data-tl-rbk-luck') || 0);
      onRerender();
      return true;
    }
    const tfBtn = target.closest('[data-tl-rbk-tfilter]');
    if (tfBtn) {
      state.rubickTierFilter = tfBtn.getAttribute('data-tl-rbk-tfilter') || 'all';
      onRerender();
      return true;
    }
    const ownBtn = target.closest('[data-tl-rbk-own]');
    if (ownBtn) {
      const aid = ownBtn.getAttribute('data-tl-rbk-own');
      if (aid) {
        if (state.rubickOwnedAntiques.has(aid)) state.rubickOwnedAntiques.delete(aid);
        else state.rubickOwnedAntiques.add(aid);
        onRerender();
      }
      return true;
    }
    if (target.closest('#tl-rbk-sim-1') || target.closest('#tl-rbk-sim-10')) {
      const count = target.closest('#tl-rbk-sim-10') ? 10 : 1;
      const pools = buildHeroRubickPools(state.rubickHero, state.rubickOwnedAntiques);
      const curItem = pools.byId[state.rubickItemId];
      const evalCost = calcEvalCost(curItem ? curItem.cost : 0, state.rubickGemGold, state.rubickWithin10s);
      const dist = computeRubickDistribution(getTradeTier(evalCost), pools, state.rubickLuck, curItem ? curItem.id : '');
      const rolls = [];
      for (let i = 0; i < count; i++) rolls.push(simulateOneTrade(dist, L));
      state.rubickSimHistory = [...rolls, ...(state.rubickSimHistory || [])].slice(0, 10);
      onRerender();
      return true;
    }
    if (target.closest('#tl-rbk-sim-clear')) {
      state.rubickSimHistory = [];
      onRerender();
      return true;
    }
    if (target.closest('#tl-rbk-share')) {
      if (typeof DC.copyCleanShareUrl === 'function') {
        DC.copyCleanShareUrl('/tools/rubick/', {
          hero: state.rubickHero,
          item: state.rubickItem,
          luck: state.rubickLuck,
          gem: state.rubickGemGold,
        });
      }
      return true;
    }
    return false;
  }

  function bindInputs(container, state, onRerender) {
    const heroSel = container.querySelector('#tl-rbk-hero');
    if (heroSel) {
      heroSel.onchange = () => {
        state.rubickHero = heroSel.value || state.rubickHero;
        state.rubickOwnedAntiques.clear();
        state.rubickSimHistory = [];
        onRerender();
      };
    }
    const luckSlider = container.querySelector('#tl-rbk-luck');
    if (luckSlider) {
      luckSlider.oninput = () => {
        state.rubickLuck = Number(luckSlider.value || 0);
        const valEl = container.querySelector('#tl-rbk-luck-val');
        if (valEl) valEl.textContent = `+${state.rubickLuck}%`;
      };
      luckSlider.onchange = () => {
        state.rubickLuck = Number(luckSlider.value || 0);
        onRerender();
      };
    }
    const searchInp = container.querySelector('#tl-rbk-search');
    if (searchInp) {
      searchInp.oninput = () => {
        state.rubickItemSearch = searchInp.value || '';
        const pos = searchInp.selectionStart || 0;
        onRerender();
        const nextInp = container.querySelector('#tl-rbk-search');
        if (nextInp) {
          nextInp.focus();
          try { nextInp.setSelectionRange(pos, pos); } catch (_) {}
        }
      };
    }
  }

  window.MidwayRubickTool = {
    getTradeTier,
    calcEvalCost,
    calcRollOdds,
    buildHeroRubickPools,
    computeRubickDistribution,
    render,
    handleAction,
    bindInputs,
  };
})();
