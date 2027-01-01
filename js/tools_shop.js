/* ============================================================================
 * Midway of Madness — 1:1 Authentic In-Game Backstage Shop Simulator (#/tools/shop)
 * 100% Verified from Valve's libserver.dylib & master__dark_carnival_game_mode.vdata:
 *
 *  1. Vertical Recipe Columns (3 base / 4 maxed blessings):
 *     - Top-level columns are ALWAYS craftable finished items or antiques from the
 *       hero's real pool (never loose raw components).
 *     - Inside each column: stacked components + recipe scroll, with OWNED ✓ tracking
 *       and pre-socketed Augments (m_flAffixRollsFactor = 2.5 + blessing_augment_frequency_1).
 *     - Buy individual components OR click Complete Column; completing a column assembles
 *       the item and triggers 0g instant column refill (swapping only that column).
 *  2. Exact C++ libserver.dylib Shop Generation Rules:
 *     - filter_cost(item, inv) = min cost of unowned components/recipe <= m_nShopMaxItemCost
 *       (1-1: 1000g, 1-2: 2000g, 1-3: 3000g, SS1: 4000g, 2-1: 6000g, 2-2..3-4: 10000g).
 *     - Crafted prerequisite gate (e.g., Necro 2 requires owning Necro 1; Daedalus requires Crystalys).
 *     - Boots & Blink mutual exclusion (only show upgrades building from owned Boots/Blink).
 *     - Upgrade weight 12.0x (Antiques: (12-1)*0.75 + 1 = 9.25x, Antique base 0.10*(1+Luck)).
 *     - Completable recipe: 0.0x normal / 8.0x ExcludeInCraftables (Necronomicon/Dagon).
 *     - Unaffordable penalty: 0.04x on open / 0.20x on reroll.
 *     - Low-cost filter: max upgrade cost <= 20% gold -> 0.02x weight.
 *     - No shared needed components across columns + hard round exclusion (rolled_this_round).
 *  3. Right Sidebar (Exact In-Game Layout):
 *     - AUGMENTS: 1 standalone Enchantment Scroll at 2.0x price (475/950/1520/2280g maxed).
 *     - LIMITED TIME OFFER: 1 base / 2 maxed (-20%/-25% OFF) from exact 27-item LTO table
 *       + hero LTO upgrades (Force Staff->Force Boots, Aether Lens->Telescope, Blink upgrades)
 *       + Shard (15) / Souvenir (13) / Upgrader (5) / Cleanser (5) + 1200g/150%-gold caps.
 *     - LIVES (+1): 500g base (425g w/ -15% blessing).
 *  4. Cumulative Reroll Cost (NEVER resets across rounds/acts!):
 *     - cost = floor((Base(Act) + 15*n + 5*n^2) * (1 - rerollDiscount))
 *       Act 1 = 50g | Act 2 / SS1 = 125g | Act 3 / SS2 = 200g
 * ============================================================================ */
(function () {
  'use strict';

  // Real 12 shop rounds from master__dark_carnival_game_mode.vdata (R4 1-F & R9 2-F have NO shop!)
  const STAGES = [
    { idx: 0, round: 1, act: 1, code: '1-1', nextCode: '1-2', zh: '第1幕 1-1 战后商店', en: 'Act 1 · 1-1 Shop', maxCost: 1000, rerollBase: 50, roundGold: 1045, maxTier: 1, affixFactor: 2.5 },
    { idx: 1, round: 2, act: 1, code: '1-2', nextCode: '1-3', zh: '第1幕 1-2 战后商店', en: 'Act 1 · 1-2 Shop', maxCost: 2000, rerollBase: 50, roundGold: 987, maxTier: 4, affixFactor: 2.5 },
    { idx: 2, round: 3, act: 1, code: '1-3', nextCode: '1-4 Boss', zh: '第1幕 1-3 战后商店', en: 'Act 1 · 1-3 Shop', maxCost: 3000, rerollBase: 50, roundGold: 1278, maxTier: 4, affixFactor: 2.5 },
    { idx: 3, round: 5, act: 2, code: '1-5 (SS1)', nextCode: '2-1', zh: '第1幕 奖励关后 (SS1)', en: 'Act 1 · Post-Bonus (SS1)', maxCost: 4000, rerollBase: 125, roundGold: 4669, maxTier: 4, affixFactor: 2.5 },
    { idx: 4, round: 6, act: 2, code: '2-1', nextCode: '2-2', zh: '第2幕 2-1 战后商店', en: 'Act 2 · 2-1 Shop', maxCost: 6000, rerollBase: 125, roundGold: 2110, maxTier: 4, affixFactor: 2.5 },
    { idx: 5, round: 7, act: 2, code: '2-2', nextCode: '2-3', zh: '第2幕 2-2 战后商店', en: 'Act 2 · 2-2 Shop', maxCost: 10000, rerollBase: 125, roundGold: 3019, maxTier: 4, affixFactor: 2.5 },
    { idx: 6, round: 8, act: 2, code: '2-3', nextCode: '2-4 Boss', zh: '第2幕 2-3 战后商店', en: 'Act 2 · 2-3 Shop', maxCost: 10000, rerollBase: 125, roundGold: 3299, maxTier: 4, affixFactor: 2.5 },
    { idx: 7, round: 10, act: 3, code: '2-5 (SS2)', nextCode: '3-1', zh: '第2幕 开箱关后 (SS2)', en: 'Act 2 · Post-Shuffle (SS2)', maxCost: 10000, rerollBase: 200, roundGold: 5756, maxTier: 4, affixFactor: 2.5 },
    { idx: 8, round: 11, act: 3, code: '3-1', nextCode: '3-2', zh: '第3幕 3-1 战后商店', en: 'Act 3 · 3-1 Shop', maxCost: 10000, rerollBase: 200, roundGold: 5815, maxTier: 4, affixFactor: 2.5 },
    { idx: 9, round: 12, act: 3, code: '3-2', nextCode: '3-3', zh: '第3幕 3-2 战后商店', en: 'Act 3 · 3-2 Shop', maxCost: 10000, rerollBase: 200, roundGold: 9431, maxTier: 4, affixFactor: 2.5 },
    { idx: 10, round: 13, act: 3, code: '3-3', nextCode: '3-4 Boss', zh: '第3幕 3-3 竞技场后', en: 'Act 3 · 3-3 Holdout Shop', maxCost: 10000, rerollBase: 200, roundGold: 5597, maxTier: 4, affixFactor: 2.5 },
    { idx: 11, round: 14, act: 3, code: '3-4', nextCode: 'Cogliacci', zh: '第3幕 3-4 终局前商店', en: 'Act 3 · 3-4 Pre-Boss Shop', maxCost: 10000, rerollBase: 200, roundGold: 0, maxTier: 4, affixFactor: 2.5 },
  ];

  // Exact m_LimitedTimeOfferItems (27 curated items from master__dark_carnival_game_mode.vdata L117-149)
  const LTO_ITEM_IDS = [
    'item_blink', 'item_force_staff', 'item_black_king_bar', 'item_cyclone',
    'item_bracer', 'item_null_talisman', 'item_wraith_band', 'item_wind_waker',
    'item_swift_blink', 'item_falcon_blade', 'item_octarine_core', 'item_solar_crest',
    'item_dagon_5', 'item_arcane_blink', 'item_consecrated_wraps', 'item_overwhelming_blink',
    'item_assault', 'item_crimson_guard', 'item_vladmir', 'item_moon_shard',
    'item_radiance', 'item_dc_boots_of_bearing', 'item_guardian_greaves',
    'item_aether_lens', 'item_soul_ring', 'item_pipe', 'item_ultimate_scepter',
  ];

  // Exact m_mapLimitedTimeOfferUpgrades (vdata L161-205)
  const LTO_HERO_UPGRADES = {
    item_blink: {
      largo: 'item_overwhelming_blink',
      snapfire: 'item_arcane_blink',
      venomancer: 'item_arcane_blink',
    },
    item_force_staff: {
      axe: 'item_dc_force_boots', dawnbreaker: 'item_dc_force_boots', kez: 'item_dc_force_boots',
      kunkka: 'item_dc_force_boots', legion_commander: 'item_dc_force_boots', marci: 'item_dc_force_boots',
      mars: 'item_dc_force_boots', spirit_breaker: 'item_dc_force_boots', troll_warlord: 'item_dc_force_boots',
      ursa: 'item_dc_force_boots', void_spirit: 'item_dc_force_boots',
    },
    item_aether_lens: {
      axe: 'item_dc_telescope', dawnbreaker: 'item_dc_telescope', gyrocopter: 'item_dc_telescope',
      kez: 'item_dc_telescope', kunkka: 'item_dc_telescope', legion_commander: 'item_dc_telescope',
      marci: 'item_dc_telescope', mars: 'item_dc_telescope', spirit_breaker: 'item_dc_telescope',
      troll_warlord: 'item_dc_telescope', ursa: 'item_dc_telescope', void_spirit: 'item_dc_telescope',
      windrunner: 'item_dc_telescope',
    },
  };

  // ExcludeInCraftables items that receive 8.0x completable-recipe weight instead of 0.0x
  const EXCLUDE_IN_CRAFTABLES = new Set([
    'item_necronomicon', 'item_necronomicon_2', 'item_necronomicon_3', 'item_necronomicon_4',
    'item_dagon', 'item_dagon_2', 'item_dagon_3', 'item_dagon_4', 'item_dagon_5',
  ]);

  const TIER_META = {
    1: { zh: '普通', en: 'COMMON', color: '#4ade80', bg: 'rgba(34,197,94,0.16)', border: 'rgba(74,222,128,0.48)', baseCost: 250 },
    2: { zh: '罕见', en: 'UNCOMMON', color: '#38bdf8', bg: 'rgba(56,189,248,0.16)', border: 'rgba(56,189,248,0.50)', baseCost: 500 },
    3: { zh: '稀有', en: 'RARE', color: '#c084fc', bg: 'rgba(192,132,252,0.18)', border: 'rgba(192,132,252,0.55)', baseCost: 800 },
    4: { zh: '传说', en: 'LEGENDARY', color: '#fbbf24', bg: 'rgba(251,191,36,0.18)', border: 'rgba(251,191,36,0.62)', baseCost: 1200 },
  };

  // Exact m_vecComponentItemAffixWeights from master__dark_carnival_game_mode.vdata (L220-245)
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
      shopCols: 4,              // 3 base + 1 blessing_shop_slot_1
      scrollSlots: 1,           // m_nNumEnchantmentScrolls = 1 (ALWAYS 1 standalone scroll!)
      extraComponentAugs: 1,    // blessing_augment_frequency_1 (+1 pre-socketed augment per shop!)
      ltoSlots: 2,              // 1 base + 1 blessing_lto_slot_1
      freeRerolls: 2,           // blessing_free_reroll_2 + 3
      rerollDiscount: 5,        // blessing_shop_reroll_cost_1 (+5%)
      discountPct: 25,          // 20% base + 5% (discount_amount 1+1+3)
      extraDiscountChance: 0.5, // blessing_discount_item_1 (50%)
      augmentDiscount: 5,       // blessing_augment_cost_1..3 (1+2+2 = 5%)
      lifeDiscount: 15,         // blessing_life_cost_1 (15% -> 425g!)
      luckPct: 36,              // blessing_luck_1..6 (4+4+4+8+8+8 = 36%)
      legendaryDouble: true,    // blessing_legendary_augment_chance_1
    },
    none: {
      shopCols: 3,
      scrollSlots: 1,
      extraComponentAugs: 0,
      ltoSlots: 1,
      freeRerolls: 0,
      rerollDiscount: 0,
      discountPct: 20,
      extraDiscountChance: 0,
      augmentDiscount: 0,
      lifeDiscount: 0,
      luckPct: 0,
      legendaryDouble: false,
    },
  };

  let cachedIndex = null;
  let stylesAdded = false;

  function injectShopStyles() {
    if (stylesAdded) return;
    stylesAdded = true;
    const el = document.createElement('style');
    el.id = 'dc-shop-v2-styles';
    el.textContent = `
      .sh-board {
        position: relative;
        border-radius: 16px;
        border: 2px solid rgba(212, 175, 95, 0.42);
        background:
          radial-gradient(circle at 50% 0%, rgba(120, 62, 170, 0.18), transparent 60%),
          linear-gradient(180deg, #1b1227 0%, #120b1b 100%);
        box-shadow: 0 18px 46px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 226, 150, 0.18);
        overflow: hidden;
      }
      .sh-marquee-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
        padding: 10px 16px;
        background: linear-gradient(90deg, rgba(38, 22, 58, 0.95), rgba(62, 34, 78, 0.85), rgba(38, 22, 58, 0.95));
        border-bottom: 1.5px solid rgba(212, 175, 95, 0.34);
      }
      .sh-stage-pill {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 4px 12px;
        border-radius: 999px;
        background: rgba(12, 8, 22, 0.78);
        border: 1px solid rgba(229, 193, 107, 0.45);
        font-size: 12px;
        font-weight: 800;
        color: #fef08a;
        letter-spacing: 0.03em;
      }
      .sh-main-layout {
        display: grid;
        grid-template-columns: 38px minmax(0, 1fr) 268px;
        gap: 12px;
        padding: 14px 14px 12px 0;
        align-items: stretch;
      }
      @media (max-width: 1120px) {
        .sh-main-layout { grid-template-columns: minmax(0, 1fr) 250px; padding-left: 14px; }
        .sh-side-sign { display: none !important; }
      }
      @media (max-width: 820px) {
        .sh-main-layout { grid-template-columns: 1fr; padding: 12px; }
      }
      .sh-side-sign {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        background: linear-gradient(180deg, rgba(46, 26, 62, 0.9), rgba(22, 12, 34, 0.95));
        border-right: 1.5px solid rgba(212, 175, 95, 0.38);
        border-top-right-radius: 10px;
        border-bottom-right-radius: 10px;
        padding: 14px 0;
        color: #f6d58e;
        font-family: var(--font-display);
        font-size: 18px;
        font-weight: 800;
        text-shadow: 0 0 12px rgba(250, 204, 21, 0.45);
        user-select: none;
      }
      .sh-cols-grid {
        display: grid;
        gap: 10px;
        align-items: start;
      }
      .sh-cols-grid.cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .sh-cols-grid.cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      @media (max-width: 1240px) {
        .sh-cols-grid.cols-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 640px) {
        .sh-cols-grid.cols-4, .sh-cols-grid.cols-3 { grid-template-columns: 1fr; }
      }
      .sh-col {
        display: flex;
        flex-direction: column;
        border-radius: 12px;
        background: linear-gradient(180deg, rgba(28, 19, 44, 0.92), rgba(16, 11, 26, 0.96));
        border: 1.5px solid rgba(212, 175, 95, 0.24);
        overflow: hidden;
        transition: border-color 0.16s ease, box-shadow 0.16s ease;
      }
      .sh-col.is-target {
        border-color: rgba(74, 222, 128, 0.85);
        box-shadow: 0 0 20px rgba(74, 222, 128, 0.24);
      }
      .sh-col.is-upgrade {
        border-color: rgba(250, 204, 21, 0.55);
      }
      .sh-col-head {
        position: relative;
        padding: 10px 10px 9px;
        text-align: center;
        background: linear-gradient(180deg, rgba(48, 30, 74, 0.68), rgba(22, 14, 36, 0.45));
        border-bottom: 1px solid rgba(212, 175, 95, 0.20);
      }
      .sh-col-title {
        font-family: var(--font-display);
        font-size: 12.5px;
        font-weight: 800;
        letter-spacing: 0.04em;
        color: #fff4d2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        padding: 0 22px;
      }
      .sh-col-pin {
        position: absolute;
        top: 7px;
        right: 7px;
        width: 22px;
        height: 22px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(12, 8, 22, 0.72);
        color: #cbd5e1;
        font-size: 11px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .sh-col-pin:hover, .sh-col-pin.is-on {
        border-color: #4ade80;
        background: rgba(34, 197, 94, 0.22);
        color: #86efac;
      }
      .sh-col-icon-wrap {
        margin: 7px auto 5px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        position: relative;
      }
      .sh-col-icon {
        width: 56px;
        height: 41px;
        border-radius: 6px;
        object-fit: cover;
        border: 1.5px solid rgba(229, 193, 107, 0.52);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55);
      }
      .sh-col-total {
        font-size: 12px;
        font-weight: 800;
        color: #fde68a;
        font-variant-numeric: tabular-nums;
      }
      .sh-col-badges {
        display: flex;
        justify-content: center;
        gap: 4px;
        flex-wrap: wrap;
        margin-top: 4px;
      }
      .sh-col-body {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 8px;
      }
      .sh-comp-card {
        position: relative;
        width: 100%;
        text-align: left;
        padding: 7px 8px;
        border-radius: 8px;
        border: 1px solid rgba(229, 193, 107, 0.24);
        background: linear-gradient(180deg, rgba(24, 17, 38, 0.94), rgba(14, 10, 24, 0.96));
        cursor: pointer;
        transition: transform 0.12s ease, border-color 0.14s ease, background 0.14s ease;
      }
      .sh-comp-card:hover:not(:disabled) {
        transform: translateY(-1px);
        border-color: rgba(250, 204, 21, 0.72);
        background: linear-gradient(180deg, rgba(38, 26, 60, 0.96), rgba(20, 14, 34, 0.98));
      }
      .sh-comp-card.is-owned {
        opacity: 0.46;
        cursor: default;
        border-color: rgba(74, 222, 128, 0.30);
        background: rgba(12, 18, 22, 0.65);
      }
      .sh-comp-card.is-unaff:not(.is-owned) {
        border-color: rgba(255, 255, 255, 0.09);
      }
      .sh-comp-card.is-aug-target {
        border-color: #4ade80 !important;
        box-shadow: 0 0 12px rgba(74, 222, 128, 0.32);
      }
      .sh-disc-ribbon {
        position: absolute;
        top: -1px;
        right: 6px;
        padding: 1px 6px;
        border-radius: 0 0 5px 5px;
        background: #16a34a;
        color: #f0fdf4;
        font-size: 9.5px;
        font-weight: 900;
        letter-spacing: 0.02em;
      }
      .sh-comp-row {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .sh-comp-ico {
        width: 34px;
        height: 25px;
        border-radius: 4px;
        object-fit: cover;
        flex-shrink: 0;
        border: 1px solid rgba(255, 255, 255, 0.16);
      }
      .sh-comp-name {
        font-size: 11.5px;
        font-weight: 800;
        color: #f8fafc;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .sh-comp-price {
        font-size: 11px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .sh-comp-aug {
        margin-top: 6px;
        padding: 5px 7px;
        border-radius: 6px;
        border: 1px solid rgba(74, 222, 128, 0.42);
        background: rgba(16, 185, 129, 0.10);
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .sh-comp-aug-ico {
        width: 24px;
        height: 24px;
        border-radius: 5px;
        object-fit: cover;
        flex-shrink: 0;
      }
      .sh-col-foot {
        padding: 0 8px 8px;
        margin-top: auto;
      }
      .sh-buy-all-btn {
        width: 100%;
        padding: 6px 8px;
        border-radius: 7px;
        border: 1px solid rgba(250, 204, 21, 0.48);
        background: linear-gradient(180deg, rgba(234, 185, 92, 0.24), rgba(180, 122, 34, 0.20));
        color: #fef08a;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        font-variant-numeric: tabular-nums;
        transition: all 0.14s ease;
      }
      .sh-buy-all-btn:hover:not(:disabled) {
        background: linear-gradient(180deg, rgba(250, 204, 21, 0.36), rgba(202, 138, 4, 0.32));
        border-color: #fde68a;
      }
      .sh-buy-all-btn:disabled {
        opacity: 0.42;
        cursor: not-allowed;
      }

      /* Right Sidebar: AUGMENTS + LTO + LIVES (exact shop.png stack!) */
      .sh-sidebar {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .sh-side-box {
        border-radius: 12px;
        padding: 10px 11px;
        background: linear-gradient(180deg, rgba(28, 18, 42, 0.94), rgba(15, 10, 25, 0.96));
        border: 1.5px solid rgba(212, 175, 95, 0.26);
      }
      .sh-side-title {
        font-family: var(--font-display);
        font-size: 11.5px;
        font-weight: 800;
        letter-spacing: 0.06em;
        color: #e5c16b;
        text-align: center;
        margin-bottom: 8px;
      }
      .sh-scroll-card {
        width: 100%;
        text-align: left;
        padding: 9px 10px;
        border-radius: 9px;
        cursor: pointer;
        transition: transform 0.12s ease, filter 0.14s ease;
      }
      .sh-scroll-card:hover:not(:disabled) {
        transform: translateY(-1px);
        filter: brightness(1.1);
      }
      .sh-scroll-card:disabled {
        opacity: 0.42;
        cursor: default;
      }
      .sh-lto-card {
        position: relative;
        width: 100%;
        text-align: left;
        padding: 8px 9px;
        border-radius: 9px;
        border: 1px solid rgba(250, 204, 21, 0.34);
        background: rgba(16, 11, 28, 0.88);
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 9px;
        transition: border-color 0.14s ease, transform 0.12s ease;
      }
      .sh-lto-card:hover:not(:disabled) {
        transform: translateY(-1px);
        border-color: #fde68a;
      }
      .sh-lto-card:disabled {
        opacity: 0.42;
        cursor: default;
      }
      .sh-life-btn {
        width: 100%;
        padding: 10px;
        border-radius: 9px;
        border: 1px solid rgba(251, 113, 133, 0.38);
        background: linear-gradient(180deg, rgba(64, 18, 36, 0.55), rgba(24, 10, 22, 0.92));
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        transition: border-color 0.14s ease, transform 0.12s ease;
      }
      .sh-life-btn:hover:not(:disabled) {
        transform: translateY(-1px);
        border-color: #fb7185;
      }

      /* Bottom Dock (Gold + Iconic Re-roll Shop Button!) */
      .sh-dock {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 11px 16px;
        background: linear-gradient(180deg, rgba(20, 13, 32, 0.96), rgba(11, 7, 19, 0.99));
        border-top: 1.5px solid rgba(212, 175, 95, 0.32);
      }
      .sh-gold-badge {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 7px 14px;
        border-radius: 10px;
        background: rgba(250, 204, 21, 0.10);
        border: 1.5px solid rgba(250, 204, 21, 0.42);
        font-size: 16px;
        font-weight: 900;
        color: #fde68a;
        font-variant-numeric: tabular-nums;
      }
      .sh-reroll-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 9px 20px;
        border-radius: 10px;
        border: 1.5px solid #fde68a;
        background: linear-gradient(135deg, #f5cf6e, #d99b26);
        color: #160c02;
        font-size: 14px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 4px 18px rgba(245, 197, 66, 0.30);
        transition: transform 0.12s ease, filter 0.14s ease;
      }
      .sh-reroll-btn:hover { transform: translateY(-1px); filter: brightness(1.07); }
      .sh-reroll-btn:active { transform: translateY(0); }

      /* Bottom Inventory & Souvenirs HUD (just like Dota 2 HUD!) */
      .sh-hud {
        display: grid;
        grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
        gap: 12px;
        margin-top: 12px;
      }
      @media (max-width: 860px) {
        .sh-hud { grid-template-columns: 1fr; }
      }
      .sh-inv-grid {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 6px;
      }
      .sh-inv-slot {
        position: relative;
        height: 58px;
        padding: 4px;
        border-radius: 8px;
        border: 1px solid rgba(229, 193, 107, 0.34);
        background: rgba(16, 11, 28, 0.92);
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        overflow: hidden;
      }
      .sh-inv-slot.is-fresh {
        border-color: rgba(74, 222, 128, 0.72);
        box-shadow: inset 0 0 10px rgba(74, 222, 128, 0.15);
      }
      .sh-inv-slot.is-empty {
        border-style: dashed;
        border-color: rgba(255, 255, 255, 0.12);
        background: rgba(10, 7, 18, 0.45);
        cursor: default;
        color: #475569;
        font-size: 11px;
      }
    `;
    document.head.appendChild(el);
  }

  function isZh() {
    const lang = String((window.DC && window.DC.state && window.DC.state.lang) || 'zh').toLowerCase();
    return lang.startsWith('zh');
  }

  function isRu() {
    const lang = String((window.DC && window.DC.state && window.DC.state.lang) || 'zh').toLowerCase();
    return lang.startsWith('ru');
  }

  function esc(s) {
    return window.DC && DC.escapeHtml ? DC.escapeHtml(String(s == null ? '' : s)) : String(s == null ? '' : s);
  }

  function fmtNum(n) {
    return window.DC && DC.fmtNum ? DC.fmtNum(n) : String(Math.round(Number(n || 0)));
  }

  // ---- Build Full Item / Recipe / Boots-Blink Lineage Index from catalog.json ----
  function getItemIndex() {
    const sm = (DC.data && DC.data.shop_matrix) || {};
    const items = Array.isArray(sm.items) ? sm.items : [];
    if (cachedIndex && cachedIndex.itemsCount === items.length) return cachedIndex;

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
      const fbEn = cid === 'item_boots' ? 'Boots of Speed' : (meta.en || meta.cn || cid);
      if (!byId[cid]) {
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
      } else {
        if ((!byId[cid].recipes || !byId[cid].recipes.length) && Array.isArray(meta.recipes) && meta.recipes.length) {
          byId[cid].recipes = meta.recipes;
        }
        if (!byId[cid].icon && meta.icon) byId[cid].icon = meta.icon;
      }
    }

    // Mark which items are craftable (have at least 1 recipe with comps or scroll_cost)
    const isCrafted = (id) => {
      const it = byId[id];
      return Boolean(it && Array.isArray(it.recipes) && it.recipes.length > 0 && it.recipes[0].comps && it.recipes[0].comps.length > 0);
    };

    // Check if targetId appears anywhere inside itemId's recursive recipe tree
    const treeMemo = {};
    const hasInTree = (itemId, targetId, seen) => {
      if (itemId === targetId) return true;
      const k = `${itemId}|${targetId}`;
      if (treeMemo[k] !== undefined) return treeMemo[k];
      const it = byId[itemId];
      if (!it || !it.recipes || !it.recipes.length) {
        treeMemo[k] = false;
        return false;
      }
      const vis = seen || new Set();
      if (vis.has(itemId)) return false;
      vis.add(itemId);
      for (const rec of it.recipes) {
        for (const c of (rec.comps || [])) {
          if (hasInTree(c, targetId, vis)) {
            treeMemo[k] = true;
            return true;
          }
        }
      }
      treeMemo[k] = false;
      return false;
    };

    // Reverse map: compId -> parent itemIds
    const buildsInto = {};
    for (const it of Object.values(byId)) {
      for (const rec of (it.recipes || [])) {
        for (const cid of (rec.comps || [])) {
          if (!buildsInto[cid]) buildsInto[cid] = new Set();
          buildsInto[cid].add(it.id);
        }
      }
    }

    // Max final upgrade cost reachable from each item
    const maxUpMemo = {};
    const getMaxUpgradeCost = (id, vis) => {
      if (maxUpMemo[id] !== undefined) return maxUpMemo[id];
      const it = byId[id];
      let best = it ? it.cost : 0;
      const seen = vis || new Set();
      if (seen.has(id)) return best;
      seen.add(id);
      const parents = buildsInto[id];
      if (parents) {
        for (const pid of parents) {
          best = Math.max(best, getMaxUpgradeCost(pid, seen));
        }
      }
      maxUpMemo[id] = best;
      return best;
    };

    cachedIndex = { byId, buildsInto, isCrafted, hasInTree, getMaxUpgradeCost, itemsCount: items.length };
    return cachedIndex;
  }

  // Build hero's real shop pool: craftable finished items & antiques reachable in hero's tree
  function getHeroPool(heroSlug) {
    const { byId, isCrafted } = getItemIndex();
    const rootSet = new Set();
    const allReachable = new Set();

    for (const it of Object.values(byId)) {
      if (it.id === 'item_aghanims_shard') continue;
      const inDir = it.direct_heroes.includes(heroSlug);
      const inVia = Boolean(it.via_heroes && it.via_heroes[heroSlug]);
      if (inDir || inVia) {
        rootSet.add(it.id);
        allReachable.add(it.id);
      }
    }

    // Recursively walk recipes to find intermediate craftables (e.g. Crystalys, Necro 1/2/3, Power Treads) AND base components
    const queue = Array.from(allReachable);
    while (queue.length) {
      const curId = queue.shift();
      const it = byId[curId];
      if (!it || !it.recipes) continue;
      for (const rec of it.recipes) {
        for (const cid of (rec.comps || [])) {
          if (cid === 'item_aghanims_shard') continue;
          if (!allReachable.has(cid) && byId[cid] && byId[cid].cost > 0) {
            allReachable.add(cid);
            queue.push(cid);
          }
        }
      }
    }

    // Column candidates: craftable items OR standalone antiques/finished items directly in hero pool
    const columnItems = Array.from(allReachable)
      .map((id) => byId[id])
      .filter((it) => it && it.cost > 0 && !it.id.startsWith('item_recipe_') && (isCrafted(it.id) || it.isAntique || rootSet.has(it.id)))
      .filter((it) => isCrafted(it.id) || it.isAntique || it.kind === 'item')
      .sort((a, b) => a.cost - b.cost || a.cn.localeCompare(b.cn, 'zh-Hans-CN'));

    // All addable items/components for manual bag editing
    const allBagItems = Array.from(allReachable)
      .map((id) => byId[id])
      .filter((it) => it && it.cost > 0 && !it.id.startsWith('item_recipe_'))
      .sort((a, b) => a.cost - b.cost || a.cn.localeCompare(b.cn, 'zh-Hans-CN'));

    const allHeroAffixes = (DC.entriesByCategory && DC.entriesByCategory.hero) || [];
    const heroAffixes = allHeroAffixes.filter((e) => e.hero === heroSlug);

    const allRelics = (DC.entriesByCategory && DC.entriesByCategory.relic) || [];
    const relics = allRelics.filter((r) => r.hero === heroSlug || (Array.isArray(r.heroes) && r.heroes.includes(heroSlug)));

    const allSouvAffixes = (DC.entriesByCategory && DC.entriesByCategory.souvenir) || [];
    const souvAffixByRelic = {};
    for (const sa of allSouvAffixes) {
      if (!sa.target) continue;
      if (!souvAffixByRelic[sa.target]) souvAffixByRelic[sa.target] = [];
      souvAffixByRelic[sa.target].push(sa);
    }

    return { columnItems, allBagItems, rootSet, allReachable, heroAffixes, relics, souvAffixByRelic };
  }

  function getBlessing(state) {
    return state.shopBlessing === 'none' ? BLESSING_PRESETS.none : BLESSING_PRESETS.maxed;
  }

  function getStageObj(state) {
    const idx = Math.max(0, Math.min(STAGES.length - 1, Number(state.shopStageIdx || 0)));
    return STAGES[idx];
  }

  function calcRerollCostAt(stageObj, bl, n) {
    const raw = stageObj.rerollBase + 15 * n + 5 * n * n;
    return Math.floor(raw * (1 - bl.rerollDiscount / 100));
  }

  function calcNextRerollCost(state) {
    if (Number(state.shopFreeRerolls || 0) > 0) return 0;
    return calcRerollCostAt(getStageObj(state), getBlessing(state), Math.max(0, Number(state.shopRerollCount || 0)));
  }

  function getLifeCost(state) {
    const bl = getBlessing(state);
    return Math.floor(500 * (1 - bl.lifeDiscount / 100));
  }

  // Pick the best recipe variant for an item given current inventory (e.g., Power Treads Belt/Robe/Band)
  function evaluateRecipeMatch(itemId, inventory) {
    const { byId } = getItemIndex();
    const item = byId[itemId];
    if (!item) {
      return { fullCost: 0, payCost: 0, minPieceCost: 0, recipe: null, neededComps: [], ownedComps: [], matchedSlots: [], scrollCost: 0, isUpgrade: false, allCompsOwned: false };
    }
    const inv = Array.isArray(inventory) ? inventory : [];
    const recipes = Array.isArray(item.recipes) && item.recipes.length ? item.recipes : null;
    if (!recipes) {
      return {
        fullCost: item.cost,
        payCost: item.cost,
        minPieceCost: item.cost,
        recipe: null,
        neededComps: [item.id],
        ownedComps: [],
        matchedSlots: [],
        scrollCost: 0,
        isUpgrade: false,
        allCompsOwned: false,
      };
    }

    let best = null;
    for (const rec of recipes) {
      const comps = rec.comps || [];
      const scrollCost = Number(rec.scroll_cost || 0);
      const usedIdx = new Set();
      const matchedSlots = [];
      const ownedComps = [];
      const neededComps = [];
      let saved = 0;

      for (const cid of comps) {
        const idx = inv.findIndex((x, i) => x.id === cid && !usedIdx.has(i));
        if (idx >= 0) {
          usedIdx.add(idx);
          matchedSlots.push(idx);
          ownedComps.push(cid);
          saved += byId[cid] ? byId[cid].cost : 0;
        } else {
          neededComps.push(cid);
        }
      }

      const neededCosts = neededComps.map((cid) => (byId[cid] ? byId[cid].cost : 0)).filter((c) => c > 0);
      if (scrollCost > 0) neededCosts.push(scrollCost);
      const payCost = neededCosts.reduce((s, c) => s + c, 0);
      const minPieceCost = neededCosts.length ? Math.min(...neededCosts) : 0;
      const cand = {
        fullCost: item.cost,
        payCost,
        minPieceCost,
        recipe: rec,
        comps,
        neededComps,
        ownedComps,
        matchedSlots,
        scrollCost,
        isUpgrade: matchedSlots.length > 0,
        allCompsOwned: neededComps.length === 0,
        saved,
      };
      if (!best || cand.saved > best.saved || (cand.saved === best.saved && cand.payCost < best.payCost)) {
        best = cand;
      }
    }
    return best;
  }

  // Exact C++ libserver.dylib weight & eligibility computation for vertical shop columns
  function computeColumnWeights(state, pool, isReroll, excludeItemIds, usedComponentIds, exRoundSet) {
    const { byId, isCrafted, hasInTree, getMaxUpgradeCost } = getItemIndex();
    const st = getStageObj(state);
    const bl = getBlessing(state);
    const inv = state.shopInventory || [];
    const gold = state.shopInfiniteGold ? 999999 : Math.max(0, Number(state.shopGold || 0));
    const ownedIds = new Set(inv.map((x) => x.id));

    // Boots & Blink mutual exclusion (exact C++ _HAS_BOOTS / _HAS_BLINK rules!)
    const ownedBoots = inv.find((x) => hasInTree(x.id, 'item_boots'))?.id || null;
    const ownedBlink = inv.find((x) => hasInTree(x.id, 'item_blink'))?.id || null;

    const antLuckMult = 0.10 * (1 + bl.luckPct / 100);
    const naMult = isReroll ? 0.20 : 0.04;
    const g20 = gold * 0.20;

    const candidates = [];
    let totalW = 0;

    for (const it of pool.columnItems) {
      if (excludeItemIds && excludeItemIds.has(it.id)) continue;
      if (exRoundSet && exRoundSet.has(it.id)) continue;
      // Never offer already-owned finished item or antique
      if (ownedIds.has(it.id)) continue;

      // Boots mutual exclusion: if player already owns a boots item, skip any boots item that does NOT upgrade from it
      if (ownedBoots && hasInTree(it.id, 'item_boots') && !hasInTree(it.id, ownedBoots)) continue;
      // Blink mutual exclusion
      if (ownedBlink && hasInTree(it.id, 'item_blink') && !hasInTree(it.id, ownedBlink)) continue;

      const match = evaluateRecipeMatch(it.id, inv);
      if (!match) continue;

      // Crafted prerequisite gate (exact C++ _REQS_CRAFTED!):
      // Every crafted sub-component of the chosen recipe (e.g., Necro 1 for Necro 2, Crystalys for Daedalus)
      // must already be owned in inventory before the upgrade column appears!
      let prereqOk = true;
      if (match.comps && match.comps.length) {
        const invCopy = inv.map((x) => x.id);
        for (const cid of match.comps) {
          if (isCrafted(cid)) {
            const pos = invCopy.indexOf(cid);
            if (pos >= 0) invCopy.splice(pos, 1);
            else { prereqOk = false; break; }
          }
        }
      }
      if (!prereqOk) continue;

      // No shared needed components across active shop columns!
      if (usedComponentIds && match.neededComps.some((cid) => usedComponentIds.has(cid))) continue;

      // Exact C++ filter_cost(item, inv): cheapest remaining piece must be <= stage m_nShopMaxItemCost!
      const filterCost = match.minPieceCost;
      if (filterCost > st.maxCost) continue;

      // Completable recipe rule (m_flCompletableRecipeWeightMultiplier = 0.0 vs 8.0 for ExcludeInCraftables)
      if (match.allCompsOwned && match.scrollCost === 0) continue;
      let cMult = 1.0;
      if (match.allCompsOwned && match.scrollCost > 0) {
        cMult = EXCLUDE_IN_CRAFTABLES.has(it.id) ? 8.0 : 0.0;
        if (cMult <= 0) continue;
      }

      // Upgrade weight multiplier (12.0x; Antiques use (u-1)*0.75 + 1 = 9.25x!)
      let uMult = match.isUpgrade ? 12.0 : 1.0;
      if (it.isAntique) {
        uMult = (uMult - 1.0) * 0.75 + 1.0;
      }

      let w = uMult * cMult;
      if (it.isAntique) w *= antLuckMult;

      // Affordable check against filterCost (cheapest buyable piece in column!)
      const affordable = gold >= filterCost;
      if (!affordable) w *= naMult;

      // Low-cost filter (m_flLowCostThresholdPercentage = 20%, mult = 0.02)
      const maxUpCost = getMaxUpgradeCost(it.id);
      if (!state.shopInfiniteGold && maxUpCost <= g20) {
        w *= 0.02;
      }

      if (w > 0) {
        candidates.push({ item: it, weight: w, match, filterCost, affordable });
        totalW += w;
      }
    }
    return { candidates, totalW };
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

  // Exact Tier Odds from master__dark_carnival_game_mode.vdata + blessings.vdata
  function calcTierOdds(state) {
    const st = getStageObj(state);
    if (st.maxTier <= 1) return { p1: 1, p2: 0, p3: 0, p4: 0 };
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

  function getComponentAugmentCost(tier, bl) {
    const base = (TIER_META[tier] || TIER_META[1]).baseCost;
    return Math.floor(base * (1 - bl.augmentDiscount / 100));
  }

  // Official vdata: m_flAffixEnchantmentScrollPriceMultiplier = 2.0 (Rare 800 * 2 * 0.95 = 1,520g!)
  function getStandaloneScrollCost(tier, bl) {
    const base = (TIER_META[tier] || TIER_META[1]).baseCost;
    return Math.round(base * 2.0 * (1 - bl.augmentDiscount / 100));
  }

  function formatEntryTierVal(entry, tier) {
    if (!entry || !Array.isArray(entry.rows) || !entry.rows.length) return '';
    for (const r of entry.rows) {
      let v = '';
      if (Array.isArray(r.tiers) && r.tiers.length >= tier) {
        v = r.tiers[tier - 1] != null ? String(r.tiers[tier - 1]).trim() : '';
      } else if (typeof r.raw === 'string') {
        const parts = r.raw.trim().split(/\s+/);
        v = (parts.length >= tier ? parts[tier - 1] : parts[0]) || '';
      }
      if (v && v !== '0' && v !== '0%' && v !== '—') return v;
    }
    return '';
  }

  function buildAugmentCandidatePool(state, pool, tier) {
    const ownedSouv = state.shopSouvenirs || [];
    const ownedGems = state.shopGems || [];

    const targetCounts = {};
    for (const g of ownedGems) {
      const k = g.target || g.id;
      targetCounts[k] = (targetCounts[k] || 0) + 1;
    }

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

    const heroAbList = (DC.data && DC.data.hero_abilities && DC.data.hero_abilities[state.shopHero]) || [];
    const abMetaById = {};
    for (const a of heroAbList) abMetaById[a.id] = a;

    const heroCands = [];
    for (const e of pool.heroAffixes) {
      const key = e.target || e.id;
      const ab = abMetaById[key];
      const abStr = ab ? `${ab.cn || ''} ${ab.en || ''} ${(ab.midway_changes || []).join(' ')}` : '';
      let baseW = 1.0;
      if (/先天|innate/i.test(abStr) || /_innate_/i.test(key)) baseW = 0.5;
      else if (state.shopHasShard && /魔晶|shard/i.test(abStr)) baseW = 1.25;
      const bias = baseW + Math.min(2.0, 0.25 * (targetCounts[key] || 0));
      heroCands.push({
        kind: 'hero',
        id: e.id,
        zh: e.title || e.en || e.id,
        en: e.en || e.title || e.id,
        icon: e.icon || '',
        valText: formatEntryTierVal(e, tier),
        weight: bias,
        target: key,
      });
    }
    for (const rid of ownedSouv) {
      for (const sa of (pool.souvAffixByRelic[rid] || [])) {
        const key = sa.target || sa.id;
        const bias = 1.0 + Math.min(2.0, 0.25 * (targetCounts[key] || 0));
        heroCands.push({
          kind: 'souvenir',
          id: sa.id,
          zh: sa.title || sa.en || sa.id,
          en: sa.en || sa.title || sa.id,
          icon: sa.icon || '',
          valText: formatEntryTierVal(sa, tier),
          weight: bias,
          target: key,
        });
      }
    }
    const heroTotal = heroCands.reduce((s, x) => s + x.weight, 0);
    return { univCands, univTotal, heroCands, heroTotal };
  }

  function rollOneAugment(state, pool, usedIds, isStandaloneScroll) {
    const bl = getBlessing(state);
    const tier = rollAugmentTier(state);
    const { univCands, univTotal, heroCands, heroTotal } = buildAugmentCandidatePool(state, pool, tier);

    // Exact vdata L219 & L246:
    // - m_flNonAbilityAffixChanceForComponents = 0  -> Pre-socketed component augments NEVER roll universal item affixes!
    // - m_flItemAffixChanceInAugmentSlot = 10       -> ONLY the 1 standalone AUGMENTS scroll slot has 10% universal chance!
    const pickUniv = Boolean(isStandaloneScroll) && Math.random() < 0.10;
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
      cost: isStandaloneScroll ? getStandaloneScrollCost(tier, bl) : getComponentAugmentCost(tier, bl),
      sold: false,
    };
  }

  // Construct one authentic vertical recipe column (components + optional recipe scroll)
  function buildColumnObject(pick, state) {
    const { byId } = getItemIndex();
    const it = pick.item;
    const match = pick.match;
    const inv = state.shopInventory || [];

    const usedInv = new Set();
    const pieces = [];
    const compList = (match.comps && match.comps.length) ? match.comps : [it.id];

    for (let i = 0; i < compList.length; i++) {
      const cid = compList[i];
      const cObj = byId[cid] || { id: cid, cn: cid, en: cid, icon: '', cost: 0 };
      const invIdx = (match.comps && match.comps.length)
        ? inv.findIndex((x, idx) => x.id === cid && !usedInv.has(idx))
        : -1;
      const owned = invIdx >= 0;
      if (owned) usedInv.add(invIdx);
      pieces.push({
        kind: 'comp',
        id: cid,
        zh: cObj.cn || cObj.en || cid,
        en: cObj.en || cObj.cn || cid,
        icon: cObj.icon || '',
        baseCost: Number(cObj.cost || 0),
        owned,
        augment: null,
        discountPct: 0,
      });
    }

    if (match.scrollCost > 0) {
      pieces.push({
        kind: 'recipe',
        id: `recipe_${it.id}`,
        zh: `${it.cn} 卷轴`,
        en: `${it.en} Recipe`,
        icon: 'art/items/recipe.png',
        baseCost: match.scrollCost,
        owned: false,
        augment: null,
        discountPct: 0,
      });
    }

    return {
      id: it.id,
      zh: it.cn,
      en: it.en,
      icon: it.icon,
      isAntique: it.isAntique,
      isUpgrade: match.isUpgrade,
      fullCost: it.cost,
      pieces,
    };
  }

  function calcPieceFinalCost(piece) {
    if (!piece || piece.owned) return 0;
    const raw = piece.baseCost + (piece.augment ? piece.augment.cost : 0);
    return Math.round(raw * (1 - (piece.discountPct || 0) / 100));
  }

  function calcColumnRemainingCost(col) {
    if (!col || !col.pieces) return 0;
    return col.pieces.reduce((s, p) => s + (p.owned ? 0 : calcPieceFinalCost(p)), 0);
  }

  // Attach pre-socketed augments & discounts onto unowned basic component cards (exact shop.png feel!)
  function decorateColumnsWithAugmentsAndDiscounts(columns, state, pool, usedAugIds) {
    const st = getStageObj(state);
    const bl = getBlessing(state);
    const eligiblePieces = [];
    for (const col of columns) {
      if (!col || !col.pieces) continue;
      for (const p of col.pieces) {
        if (!p.owned && p.kind === 'comp') eligiblePieces.push(p);
      }
    }
    if (!eligiblePieces.length) return;

    // Roll pre-socketed component augments: m_flAffixRollsFactor (2.5) + blessing_augment_frequency_1 (+1)
    const targetAugs = Math.floor(st.affixFactor) + (Math.random() < (st.affixFactor % 1) ? 1 : 0) + bl.extraComponentAugs;
    const shuffled = eligiblePieces.slice().sort(() => Math.random() - 0.5);
    const augCount = Math.min(targetAugs, shuffled.length);
    for (let i = 0; i < augCount; i++) {
      shuffled[i].augment = rollOneAugment(state, pool, usedAugIds, false);
    }

    // Apply -20% / -25% OFF discount to 1 component (or 2 with 50% blessing_discount_item_1)
    const numDisc = 1 + (Math.random() < bl.extraDiscountChance ? 1 : 0);
    const discPool = eligiblePieces.slice().sort(() => Math.random() - 0.5);
    for (let i = 0; i < Math.min(numDisc, discPool.length); i++) {
      discPool[i].discountPct = bl.discountPct;
    }
  }

  // Roll one Limited-Time Offer using the EXACT 27-item LTO table + hero upgrades
  function rollOneLto(state, pool, usedLtoKeys) {
    const { byId } = getItemIndex();
    const bl = getBlessing(state);
    const st = getStageObj(state);
    const discMult = 1 - bl.discountPct / 100;
    const ownedSouv = new Set(state.shopSouvenirs || []);
    const availRelics = pool.relics.filter((r) => !ownedSouv.has(r.id) && !usedLtoKeys.has(r.id));

    const weights = [
      { type: 'item', w: 63 },
      { type: 'shard', w: (!state.shopHasShard && !usedLtoKeys.has('shard')) ? 15 : 0 },
      { type: 'souvenir', w: (ownedSouv.size < 4 && availRelics.length > 0) ? 13 : 0 },
      { type: 'upgrader', w: !usedLtoKeys.has('upgrader') ? 5 : 0 },
      { type: 'cleanser', w: !usedLtoKeys.has('cleanser') ? 5 : 0 },
    ].filter((x) => x.w > 0);
    const picked = pickWeighted(weights, weights.reduce((s, x) => s + x.w, 0));
    if (!picked) return null;

    if (picked.type === 'shard') {
      usedLtoKeys.add('shard');
      const base = 1400;
      return {
        type: 'shard', id: 'item_aghanims_shard',
        zh: '阿哈利姆魔晶', en: "Aghanim's Shard", icon: 'art/items/aghanims_shard.png',
        baseCost: base, cost: Math.floor(base * discMult), discountPct: bl.discountPct, sold: false,
      };
    }
    if (picked.type === 'souvenir' && availRelics.length) {
      const r = availRelics[Math.floor(Math.random() * availRelics.length)];
      usedLtoKeys.add(r.id);
      const base = 1000;
      return {
        type: 'souvenir', id: r.id,
        zh: r.title || r.en || r.id, en: r.en || r.title || r.id, icon: r.icon || '',
        baseCost: base, cost: Math.floor(base * discMult), discountPct: bl.discountPct, sold: false,
      };
    }
    if (picked.type === 'upgrader') {
      usedLtoKeys.add('upgrader');
      const base = 625;
      return {
        type: 'upgrader', id: 'item_dark_carnival_socket_tool_upgrade',
        zh: '宝石升阶工具', en: 'Augment Upgrader', icon: 'art/antiques/dark_carnival_socket_tool_upgrade.png',
        baseCost: base, cost: Math.floor(base * discMult), discountPct: bl.discountPct, sold: false,
      };
    }
    if (picked.type === 'cleanser') {
      usedLtoKeys.add('cleanser');
      const base = 625;
      return {
        type: 'cleanser', id: 'item_dark_carnival_socket_tool_cleanse',
        zh: '宝石净化工具', en: 'Augment Cleanser', icon: 'art/antiques/dark_carnival_socket_tool_cleanse.png',
        baseCost: base, cost: Math.floor(base * discMult), discountPct: bl.discountPct, sold: false,
      };
    }

    // Curated 27-item LTO pool with hero-specific upgrades (Force Boots, Telescope, Blinks)
    const ownedIds = new Set((state.shopInventory || []).map((x) => x.id));
    const maxGoldCap = state.shopInfiniteGold ? Infinity : Math.max(900, Number(state.shopGold || 0) * 1.5);
    const minLtoCost = st.round >= 4 ? 1200 : 0;

    let cands = [];
    for (const rawId of LTO_ITEM_IDS) {
      const upgMap = LTO_HERO_UPGRADES[rawId];
      const realId = (upgMap && upgMap[state.shopHero]) ? upgMap[state.shopHero] : rawId;
      if (usedLtoKeys.has(realId) || ownedIds.has(realId)) continue;
      const it = byId[realId];
      if (!it || !it.cost) continue;
      const match = evaluateRecipeMatch(realId, state.shopInventory || []);
      const discCost = Math.floor(match.payCost * discMult);
      if (it.cost >= minLtoCost && discCost <= maxGoldCap && match.payCost <= st.maxCost * 1.5) {
        cands.push({ item: it, match, discCost });
      }
    }
    if (!cands.length) {
      // Fallback: relax gold cap if player has very low gold
      for (const rawId of LTO_ITEM_IDS) {
        const upgMap = LTO_HERO_UPGRADES[rawId];
        const realId = (upgMap && upgMap[state.shopHero]) ? upgMap[state.shopHero] : rawId;
        if (usedLtoKeys.has(realId) || ownedIds.has(realId)) continue;
        const it = byId[realId];
        if (!it || !it.cost) continue;
        const match = evaluateRecipeMatch(realId, state.shopInventory || []);
        cands.push({ item: it, match, discCost: Math.floor(match.payCost * discMult) });
      }
    }
    if (!cands.length) return null;
    const pick = cands[Math.floor(Math.random() * cands.length)];
    usedLtoKeys.add(pick.item.id);
    return {
      type: 'item',
      id: pick.item.id,
      zh: pick.item.cn,
      en: pick.item.en,
      icon: pick.item.icon,
      isAntique: pick.item.isAntique,
      isUpgrade: pick.match.isUpgrade,
      baseCost: pick.match.payCost,
      fullCost: pick.item.cost,
      cost: pick.discCost,
      discountPct: bl.discountPct,
      sold: false,
    };
  }

  // Roll a full Backstage Shop state (3–4 recipe columns + 1 standalone Augment scroll + 1–2 LTOs + +1 Life)
  function rollShopOffer(state, isReroll) {
    const pool = getHeroPool(state.shopHero);
    const bl = getBlessing(state);
    if (!(state.shopRolledThisRound instanceof Set)) state.shopRolledThisRound = new Set();

    const exRound = isReroll ? new Set(state.shopRolledThisRound) : new Set();
    const usedItemIds = new Set();
    const usedCompIds = new Set();
    const columns = [];

    for (let i = 0; i < bl.shopCols; i++) {
      let { candidates, totalW } = computeColumnWeights(state, pool, isReroll, usedItemIds, usedCompIds, exRound);
      if (!candidates.length && exRound.size > 0) {
        exRound.clear();
        state.shopRolledThisRound.clear();
        ({ candidates, totalW } = computeColumnWeights(state, pool, isReroll, usedItemIds, usedCompIds, exRound));
      }
      if (!candidates.length) {
        // Fallback: relax component-collision if pool is tiny
        ({ candidates, totalW } = computeColumnWeights(state, pool, isReroll, usedItemIds, null, null));
      }
      const pick = pickWeighted(candidates, totalW);
      if (!pick) break;
      usedItemIds.add(pick.item.id);
      state.shopRolledThisRound.add(pick.item.id);
      exRound.add(pick.item.id);
      for (const cid of pick.match.neededComps) usedCompIds.add(cid);
      columns.push(buildColumnObject(pick, state));
    }

    const usedAugIds = new Set();
    decorateColumnsWithAugmentsAndDiscounts(columns, state, pool, usedAugIds);

    // 1 Standalone Augment Scroll (2.0x price, exact shop.png top-right!)
    const scrollAug = rollOneAugment(state, pool, usedAugIds, true);
    state.shopAugRolls = Number(state.shopAugRolls || 0) + 1;

    // 1–2 Limited-Time Offers (middle-right!)
    const usedLtoKeys = new Set();
    const ltos = [];
    for (let i = 0; i < bl.ltoSlots; i++) {
      const l = rollOneLto(state, pool, usedLtoKeys);
      if (l) ltos.push(l);
    }

    // Mark inventory items from prior rolls past 10s refund window
    for (const inv of (state.shopInventory || [])) inv.fresh = false;

    state.shopOffer = {
      columns,
      scroll: scrollAug,
      ltos,
      lifeBought: false,
    };
  }

  // Re-sync OWNED ✓ flags across all columns whenever inventory changes (without rerolling columns)
  function syncColumnOwnership(state) {
    const offer = state.shopOffer;
    if (!offer || !Array.isArray(offer.columns)) return;
    const inv = state.shopInventory || [];
    for (const col of offer.columns) {
      if (!col || !col.pieces) continue;
      const usedInv = new Set();
      for (const p of col.pieces) {
        if (p.kind !== 'comp') continue;
        const idx = inv.findIndex((x, i) => x.id === p.id && !usedInv.has(i));
        if (idx >= 0) {
          usedInv.add(idx);
          p.owned = true;
        } else {
          p.owned = false;
        }
      }
      col.isUpgrade = col.pieces.some((p) => p.kind === 'comp' && p.owned);
    }
  }

  // Refill ONE completed column for 0g (exact C++ 0g column cycling!)
  function refillSingleColumn(state, colIdx) {
    const offer = state.shopOffer;
    if (!offer || !Array.isArray(offer.columns)) return;
    const pool = getHeroPool(state.shopHero);
    const bl = getBlessing(state);
    if (!(state.shopRolledThisRound instanceof Set)) state.shopRolledThisRound = new Set();

    const lockedIds = new Set();
    const lockedComps = new Set();
    offer.columns.forEach((c, i) => {
      if (i === colIdx || !c) return;
      lockedIds.add(c.id);
      for (const p of (c.pieces || [])) {
        if (!p.owned && p.kind === 'comp') lockedComps.add(p.id);
      }
    });

    const exRound = new Set(state.shopRolledThisRound);
    let { candidates, totalW } = computeColumnWeights(state, pool, true, lockedIds, lockedComps, exRound);
    if (!candidates.length && exRound.size > 0) {
      state.shopRolledThisRound.clear();
      ({ candidates, totalW } = computeColumnWeights(state, pool, true, lockedIds, lockedComps, null));
    }
    if (!candidates.length) {
      ({ candidates, totalW } = computeColumnWeights(state, pool, true, lockedIds, null, null));
    }
    const pick = pickWeighted(candidates, totalW);
    if (!pick) {
      offer.columns.splice(colIdx, 1);
      return;
    }

    state.shopRolledThisRound.add(pick.item.id);
    const newCol = buildColumnObject(pick, state);
    // Attach ~1 pre-socketed augment with ~65% chance on refilled column
    const compPieces = newCol.pieces.filter((p) => !p.owned && p.kind === 'comp');
    if (compPieces.length && Math.random() < 0.65) {
      const targetP = compPieces[Math.floor(Math.random() * compPieces.length)];
      targetP.augment = rollOneAugment(state, pool, new Set(), false);
    }
    offer.columns[colIdx] = newCol;
  }

  // ---- Exact Analytical Probability & 1,000-Run Monte Carlo ----
  function calcExactTargetProb(state) {
    const targetId = state.shopTargetId;
    if (!targetId) return null;
    const pool = getHeroPool(state.shopHero);
    const bl = getBlessing(state);
    const st = getStageObj(state);

    if (targetId.startsWith('aug:')) {
      const augId = targetId.slice(4);
      const isUnivTarget = UNIVERSAL_ITEM_AFFIXES.some((a) => a.id === augId);
      const tierOdds = calcTierOdds(state);
      let pScroll = 0;
      let pComp = 0;
      for (const tier of [1, 2, 3, 4]) {
        const pt = tierOdds['p' + tier];
        if (pt <= 0) continue;
        const { univCands, univTotal, heroCands, heroTotal } = buildAugmentCandidatePool(state, pool, tier);
        if (isUnivTarget) {
          const u = univCands.find((x) => x.id === augId);
          // Only standalone scroll slot rolls universal item affixes (m_flNonAbilityAffixChanceForComponents = 0!)
          if (u && univTotal > 0) pScroll += pt * 0.10 * (u.weight / univTotal);
        } else {
          const h = heroCands.find((x) => x.id === augId);
          if (h && heroTotal > 0) {
            pScroll += pt * 0.90 * (h.weight / heroTotal);
            pComp += pt * 1.00 * (h.weight / heroTotal);
          }
        }
      }
      const compAugs = st.affixFactor + bl.extraComponentAugs;
      if (isUnivTarget) {
        return { kind: 'aug', isUniv: true, pSlot: pScroll, pRoll: pScroll, slots: bl.scrollSlots, stageBlocked: false };
      }
      const pRoll = 1 - (1 - pScroll) * Math.pow(Math.max(0, 1 - pComp), compAugs);
      return { kind: 'aug', isUniv: false, pSlot: pComp, pScroll, pRoll, slots: bl.scrollSlots + compAugs, stageBlocked: false };
    }

    // Target = Finished item/antique column
    const { byId, isCrafted } = getItemIndex();
    const item = byId[targetId];
    if (!item) return null;
    const match = evaluateRecipeMatch(targetId, state.shopInventory || []);
    if (match.minPieceCost > st.maxCost) {
      return {
        kind: 'item', pSlot: 0, pRoll: 0, slots: bl.shopCols,
        stageBlocked: true, payCost: match.minPieceCost, maxCost: st.maxCost, isUpgrade: match.isUpgrade,
      };
    }

    // Check crafted prerequisite
    if (match.comps && match.comps.length) {
      const invCopy = (state.shopInventory || []).map((x) => x.id);
      for (const cid of match.comps) {
        if (isCrafted(cid)) {
          const pos = invCopy.indexOf(cid);
          if (pos >= 0) invCopy.splice(pos, 1);
          else {
            return {
              kind: 'item', pSlot: 0, pRoll: 0, slots: bl.shopCols,
              prereqMissing: byId[cid] || { id: cid, cn: cid, en: cid },
              payCost: match.payCost, maxCost: st.maxCost, isUpgrade: match.isUpgrade,
            };
          }
        }
      }
    }

    const { candidates, totalW } = computeColumnWeights(state, pool, true, null, null, null);
    const entry = candidates.find((c) => c.item.id === targetId);
    if (!entry || totalW <= 0) {
      return { kind: 'item', pSlot: 0, pRoll: 0, slots: bl.shopCols, stageBlocked: false, payCost: match.payCost, maxCost: st.maxCost, isUpgrade: match.isUpgrade };
    }
    const pSlot = entry.weight / totalW;
    // Without-replacement approximation across bl.shopCols columns
    const pRoll = 1 - Math.pow(Math.max(0, 1 - pSlot), bl.shopCols);
    return {
      kind: 'item',
      pSlot,
      pRoll,
      slots: bl.shopCols,
      stageBlocked: false,
      payCost: match.payCost,
      filterCost: entry.filterCost,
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
      let r = 0, paid = 0, free = startFree, goldSpent = 0;
      while (r < MAX_ROLLS) {
        r++;
        if (free > 0) free--;
        else {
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
    return {
      trials,
      pRoll: p,
      avgRolls: rollsArr.reduce((s, x) => s + x, 0) / trials,
      p50Rolls: rollsArr[Math.floor(trials * 0.50)],
      p90Rolls: rollsArr[Math.floor(trials * 0.90)],
      avgGold: goldArr.reduce((s, x) => s + x, 0) / trials,
      p50Gold: goldArr[Math.floor(trials * 0.50)],
      p90Gold: goldArr[Math.floor(trials * 0.90)],
      hitIn5Pct: (within5 / trials) * 100,
      hitIn10Pct: (within10 / trials) * 100,
    };
  }

  // ---- State Initialization & Actions ----
  function ensureShopState(state) {
    if (!state.shopHero) state.shopHero = 'arc_warden';
    if (state.shopStageIdx == null) state.shopStageIdx = 1; // 1-2 default
    if (state.shopGold == null) state.shopGold = 1800;
    if (state.shopLives == null) state.shopLives = 3;
    if (state.shopInfiniteGold == null) state.shopInfiniteGold = false;
    if (!state.shopBlessing) state.shopBlessing = 'maxed';
    if (state.shopRerollCount == null) state.shopRerollCount = 0;
    if (state.shopFreeRerolls == null) state.shopFreeRerolls = getBlessing(state).freeRerolls;
    if (state.shopAugRolls == null) state.shopAugRolls = 0;
    if (!Array.isArray(state.shopInventory)) {
      state.shopInventory = [{ id: 'item_boots', fresh: false, paid: 500 }];
    }
    if (!Array.isArray(state.shopSouvenirs)) state.shopSouvenirs = [];
    if (!Array.isArray(state.shopGems)) state.shopGems = [];
    if (state.shopHasShard == null) state.shopHasShard = false;
    if (!(state.shopRolledThisRound instanceof Set)) state.shopRolledThisRound = new Set();
    if (state.shopTotalRerollGold == null) state.shopTotalRerollGold = 0;
    if (state.shopTotalBuyGold == null) state.shopTotalBuyGold = 0;
    if (!Array.isArray(state.shopLog)) state.shopLog = [];
    if (state.shopTargetId == null) state.shopTargetId = 'aug:item_dark_carnival_affix_item_active_bonus';
    if (state.shopMcResult === undefined) state.shopMcResult = null;
    if (state.shopAutoNotice === undefined) state.shopAutoNotice = '';
    if (!state.shopOffer || !Array.isArray(state.shopOffer.columns)) {
      rollShopOffer(state, false);
    }
  }

  function resetRun(state, heroSlug, preset) {
    state.shopHero = heroSlug || state.shopHero || 'arc_warden';
    const bl = getBlessing(state);
    state.shopStageIdx = 0;
    state.shopGold = 1145; // Real R1 shop entry median (100g start + 1045g R1 income)
    state.shopLives = 3;
    state.shopRerollCount = 0;
    state.shopFreeRerolls = bl.freeRerolls;
    state.shopAugRolls = 0;
    state.shopInventory = [{ id: 'item_boots', fresh: false, paid: 500 }];
    state.shopSouvenirs = [];
    state.shopGems = [];
    state.shopHasShard = false;
    state.shopRolledThisRound = new Set();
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
        { id: 'item_staff_of_wizardry', fresh: false, paid: 1000 },
        { id: 'item_belt_of_strength', fresh: false, paid: 450 },
      ];
      state.shopTargetId = 'item_necronomicon';
    } else if (preset === 'aw_active_2_1') {
      state.shopHero = 'arc_warden';
      state.shopStageIdx = 3; // SS1 (right before 2-1, 4000g cap)
      state.shopGold = 5000;
      state.shopRerollCount = 2;
      state.shopFreeRerolls = 0;
      state.shopInventory = [{ id: 'item_necronomicon', fresh: false, paid: 2700 }];
      state.shopTargetId = 'aug:item_dark_carnival_affix_item_active_bonus';
    } else if (preset === 'kez_crit_1_3') {
      state.shopHero = 'kez';
      state.shopStageIdx = 2; // 1-3 (3000g cap)
      state.shopGold = 2800;
      state.shopInventory = [
        { id: 'item_boots', fresh: false, paid: 500 },
        { id: 'item_lesser_crit', fresh: false, paid: 2000 },
      ];
      state.shopTargetId = 'item_greater_crit';
    }

    rollShopOffer(state, false);
  }

  function pushLog(state, text) {
    const st = getStageObj(state);
    state.shopLog.unshift({ stage: st.code, n: state.shopRerollCount, text });
    if (state.shopLog.length > 40) state.shopLog.length = 40;
  }

  function completeColumnAssembly(state, colIdx, L, extraLogPrefix) {
    const offer = state.shopOffer;
    const col = offer && offer.columns && offer.columns[colIdx];
    if (!col) return;
    const { byId } = getItemIndex();
    const inv = state.shopInventory;
    const compPieces = col.pieces.filter((p) => p.kind === 'comp');

    // Remove matched components from inventory & preserve combined gold value for 10s full refund!
    let consumedVal = 0;
    for (const p of compPieces) {
      const idx = inv.findIndex((x) => x.id === p.id);
      if (idx >= 0) {
        const rem = inv[idx];
        consumedVal += (rem.paid != null ? rem.paid : (byId[rem.id] ? byId[rem.id].cost : 0));
        inv.splice(idx, 1);
      }
    }
    const recipePiece = col.pieces.find((p) => p.kind === 'recipe');
    const recipePaid = recipePiece ? calcPieceFinalCost(recipePiece) : 0;
    inv.push({ id: col.id, fresh: true, paid: consumedVal + recipePaid });

    const colName = isZh() ? col.zh : col.en;
    refillSingleColumn(state, colIdx);
    syncColumnOwnership(state);
    pushLog(
      state,
      L(
        `${extraLogPrefix || ''}⬆️ 合成【${colName}】· 该列 0g 免费刷新新配方！`,
        `${extraLogPrefix || ''}⬆️ Combined [${colName}] · 0g instant column refill!`
      )
    );
  }

  // Buy a single component or recipe piece inside a column
  function buyColumnPiece(state, colIdx, pieceIdx, L) {
    const offer = state.shopOffer;
    const col = offer && offer.columns && offer.columns[colIdx];
    const piece = col && col.pieces && col.pieces[pieceIdx];
    if (!col || !piece || piece.owned) return;

    const cost = calcPieceFinalCost(piece);
    if (!state.shopInfiniteGold && state.shopGold < cost) {
      if (window.DC && DC.toast) DC.toast(L('💰 金币不足，无法购买（可右上角加钱或开无限金币）', '💰 Not enough gold! Add gold or enable Infinite Gold.'), 'warn', 2200);
      return;
    }

    // Buying a recipe scroll completes the column only if all basic components are already owned
    const unownedComps = col.pieces.filter((p) => p.kind === 'comp' && !p.owned);
    if (piece.kind === 'recipe' && unownedComps.length > 0) {
      // Allow buying the whole column instead or warn!
      if (window.DC && DC.toast) DC.toast(L('请先买齐上方小件，或直接点底部「一键合成」', 'Buy the remaining components above first, or click Complete Column below.'), 'info', 2200);
      return;
    }

    // Check 6-slot inventory space (if this purchase won't immediately assemble the column)
    const willComplete = (piece.kind === 'recipe') || (unownedComps.length === 1 && !col.pieces.some((p) => p.kind === 'recipe' && !p.owned));
    if (!willComplete && state.shopInventory.length >= 6) {
      if (window.DC && DC.toast) DC.toast(L('🎒 6格装备栏已满，点击身上装备可出售腾格', '🎒 Inventory full (6/6). Click an owned item to sell it.'), 'warn', 2200);
      return;
    }

    if (!state.shopInfiniteGold) state.shopGold -= cost;
    state.shopTotalBuyGold += cost;

    const pName = isZh() ? piece.zh : piece.en;
    if (piece.kind === 'comp') {
      state.shopInventory.push({ id: piece.id, fresh: true, paid: cost });
      if (piece.augment) {
        const a = piece.augment;
        state.shopGems.push({ id: a.id, target: a.target, tier: a.tier, zh: a.zh, en: a.en, icon: a.icon, valText: a.valText });
      }
      piece.owned = true;
    }

    const augNote = piece.augment ? ` + 💎${isZh() ? piece.augment.zh : (piece.augment.kind === 'universal' ? L(piece.augment.zh, piece.augment.en) : piece.augment.en)}` : '';
    if (willComplete) {
      completeColumnAssembly(state, colIdx, L, `${L(`买【${pName}】(-${cost}g)${augNote} → `, `Bought [${pName}] (-${cost}g)${augNote} -> `)}`);
    } else {
      syncColumnOwnership(state);
      pushLog(state, L(`购买小件【${pName}】(-${cost}g)${augNote}`, `Bought [${pName}] (-${cost}g)${augNote}`));
    }
  }

  // Buy all remaining pieces in a column at once & trigger 0g refill!
  function buyEntireColumn(state, colIdx, L) {
    const offer = state.shopOffer;
    const col = offer && offer.columns && offer.columns[colIdx];
    if (!col) return;
    const totalCost = calcColumnRemainingCost(col);
    if (!state.shopInfiniteGold && state.shopGold < totalCost) {
      if (window.DC && DC.toast) DC.toast(L('💰 金币不足，无法购买（可右上角加钱或开无限金币）', '💰 Not enough gold! Add gold or enable Infinite Gold.'), 'warn', 2200);
      return;
    }

    // Check bag space: completing consumes owned components and puts 1 finished item in bag
    const ownedInCol = col.pieces.filter((p) => p.kind === 'comp' && p.owned).length;
    if (ownedInCol === 0 && state.shopInventory.length >= 6) {
      if (window.DC && DC.toast) DC.toast(L('🎒 6格装备栏已满，点击身上装备可出售腾格', '🎒 Inventory full (6/6). Click an owned item to sell it.'), 'warn', 2200);
      return;
    }

    if (!state.shopInfiniteGold) state.shopGold -= totalCost;
    state.shopTotalBuyGold += totalCost;

    let augGainCnt = 0;
    for (const p of col.pieces) {
      if (!p.owned && p.kind === 'comp') {
        state.shopInventory.push({ id: p.id, fresh: true, paid: calcPieceFinalCost(p) });
        if (p.augment) {
          const a = p.augment;
          state.shopGems.push({ id: a.id, target: a.target, tier: a.tier, zh: a.zh, en: a.en, icon: a.icon, valText: a.valText });
          augGainCnt++;
        }
        p.owned = true;
      }
    }
    const augTag = augGainCnt ? L(`（附赠 ${augGainCnt} 颗预镶嵌宝石）`, ` (+${augGainCnt} socketed gem${augGainCnt > 1 ? 's' : ''})`) : '';
    completeColumnAssembly(state, colIdx, L, L(`整列花费 -${fmtNum(totalCost)}g${augTag} · `, `Column -${fmtNum(totalCost)}g${augTag} · `));
  }

  function buyStandaloneScroll(state, L) {
    const sc = state.shopOffer && state.shopOffer.scroll;
    if (!sc || sc.sold) return;
    if (!state.shopInfiniteGold && state.shopGold < sc.cost) {
      if (window.DC && DC.toast) DC.toast(L('💰 金币不足，无法购买宝石', '💰 Not enough gold for augment'), 'warn', 2000);
      return;
    }
    if (!state.shopInfiniteGold) state.shopGold -= sc.cost;
    state.shopTotalBuyGold += sc.cost;
    sc.sold = true;
    state.shopGems.push({ id: sc.id, target: sc.target, tier: sc.tier, zh: sc.zh, en: sc.en, icon: sc.icon, valText: sc.valText });
    const tm = TIER_META[sc.tier] || TIER_META[1];
    const name = sc.kind === 'universal' ? L(sc.zh, sc.en) : (isZh() ? sc.zh : sc.en);
    pushLog(state, L(`购买 2× 强化卷轴 ${tm.zh}【${name}】(-${sc.cost}g)`, `Bought 2× Scroll (${tm.en}) [${name}] (-${sc.cost}g)`));
  }

  function buyLtoSlot(state, ltoIdx, L) {
    const lto = state.shopOffer && state.shopOffer.ltos && state.shopOffer.ltos[ltoIdx];
    if (!lto || lto.sold) return;
    if (!state.shopInfiniteGold && state.shopGold < lto.cost) {
      if (window.DC && DC.toast) DC.toast(L('💰 金币不足，无法购买（可右上角加钱或开无限金币）', '💰 Not enough gold! Add gold or enable Infinite Gold.'), 'warn', 2200);
      return;
    }
    const name = (lto.type === 'item' || lto.type === 'souvenir') ? (isZh() ? lto.zh : lto.en) : L(lto.zh, lto.en);

    if (lto.type === 'shard') {
      if (!state.shopInfiniteGold) state.shopGold -= lto.cost;
      state.shopTotalBuyGold += lto.cost;
      state.shopHasShard = true;
      lto.sold = true;
      pushLog(state, L(`购买 LTO 魔晶 (-${lto.cost}g)`, `Bought LTO Shard (-${lto.cost}g)`));
      return;
    }
    if (lto.type === 'souvenir') {
      if (state.shopSouvenirs.length >= 4) {
        if (window.DC && DC.toast) DC.toast(L('纪念品槽位已满 (4/4)', 'Souvenir slots full (4/4)'), 'warn', 2000);
        return;
      }
      if (!state.shopInfiniteGold) state.shopGold -= lto.cost;
      state.shopTotalBuyGold += lto.cost;
      state.shopSouvenirs.push(lto.id);
      lto.sold = true;
      pushLog(state, L(`购买纪念品【${name}】(-${lto.cost}g)`, `Bought Souvenir [${name}] (-${lto.cost}g)`));
      return;
    }
    if (lto.type === 'upgrader' || lto.type === 'cleanser') {
      if (!state.shopInfiniteGold) state.shopGold -= lto.cost;
      state.shopTotalBuyGold += lto.cost;
      lto.sold = true;
      pushLog(state, L(`购买【${name}】(-${lto.cost}g)`, `Bought [${name}] (-${lto.cost}g)`));
      return;
    }

    // LTO Item
    const match = evaluateRecipeMatch(lto.id, state.shopInventory);
    if (match.matchedSlots.length === 0 && state.shopInventory.length >= 6) {
      if (window.DC && DC.toast) DC.toast(L('🎒 6格装备栏已满，点击身上装备可出售腾格', '🎒 Inventory full (6/6). Click an owned item to sell it.'), 'warn', 2200);
      return;
    }
    if (!state.shopInfiniteGold) state.shopGold -= lto.cost;
    state.shopTotalBuyGold += lto.cost;
    const { byId } = getItemIndex();
    const sortedDel = [...match.matchedSlots].sort((a, b) => b - a);
    let consumedVal = 0;
    for (const di of sortedDel) {
      const rem = state.shopInventory[di];
      if (rem) consumedVal += (rem.paid != null ? rem.paid : (byId[rem.id] ? byId[rem.id].cost : 0));
      state.shopInventory.splice(di, 1);
    }
    state.shopInventory.push({ id: lto.id, fresh: true, paid: lto.cost + consumedVal });
    lto.sold = true;
    syncColumnOwnership(state);
    pushLog(state, L(`购买限时特惠【${name}】(-${lto.cost}g)${match.isUpgrade ? ' ⬆️自动合成' : ''}`, `Bought LTO [${name}] (-${lto.cost}g)${match.isUpgrade ? ' ⬆️Combined' : ''}`));
  }

  function buyLife(state, L) {
    const offer = state.shopOffer;
    if (!offer || offer.lifeBought) return;
    const cost = getLifeCost(state);
    if (!state.shopInfiniteGold && state.shopGold < cost) {
      if (window.DC && DC.toast) DC.toast(L('💰 金币不足，无法购买（可右上角加钱或开无限金币）', '💰 Not enough gold! Add gold or enable Infinite Gold.'), 'warn', 2200);
      return;
    }
    if (!state.shopInfiniteGold) state.shopGold -= cost;
    state.shopTotalBuyGold += cost;
    state.shopLives = Number(state.shopLives || 3) + 1;
    offer.lifeBought = true;
    pushLog(state, L(`购买 +1 复活生命 (-${cost}g · 当前 ${state.shopLives} 命)`, `Bought +1 Life (-${cost}g · Now ${state.shopLives})`));
  }

  function doReroll(state, L) {
    const cost = calcNextRerollCost(state);
    if (!state.shopInfiniteGold && state.shopGold < cost) {
      if (window.DC && DC.toast) DC.toast(L(`💰 金币不足！本次刷新需要 ${cost}g`, `💰 Need ${cost}g to reroll!`), 'warn', 2200);
      return false;
    }
    const wasFree = state.shopFreeRerolls > 0;
    if (wasFree) state.shopFreeRerolls = Math.max(0, state.shopFreeRerolls - 1);
    else {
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
      if (offer.scroll && !offer.scroll.sold && offer.scroll.id === aid) return true;
      for (const col of (offer.columns || [])) {
        if ((col.pieces || []).some((p) => !p.owned && p.augment && p.augment.id === aid)) return true;
      }
      return false;
    }
    return (offer.columns || []).some((c) => c && c.id === tid) || (offer.ltos || []).some((x) => x && !x.sold && x.type === 'item' && x.id === tid);
  }

  function autoRollUntilTarget(state, L) {
    const prob = calcExactTargetProb(state);
    if (!prob || prob.pRoll <= 0) {
      if (prob && prob.prereqMissing) {
        const pn = isZh() ? prob.prereqMissing.cn : prob.prereqMissing.en;
        state.shopAutoNotice = L(`⛔ 需要先拥有前置合成件【${pn}】才会刷出该升级！`, `⛔ Requires crafted prerequisite [${pn}] in inventory first!`);
      } else if (prob && prob.stageBlocked) {
        state.shopAutoNotice = L(`⛔ 当前关卡商店上限 ${fmtNum(prob.maxCost)}g < 最便宜散件/卷轴 ${fmtNum(prob.payCost)}g，此关绝不会出！请切到更高幕。`, `⛔ Stage cap ${fmtNum(prob.maxCost)}g < cheapest needed piece ${fmtNum(prob.payCost)}g! Advance stage first.`);
      } else {
        state.shopAutoNotice = L('⛔ 当前池子无法刷出该目标。', '⛔ Target unavailable in current pool.');
      }
      return;
    }
    if (checkOfferHasTarget(state)) {
      state.shopAutoNotice = L('✨ 目标已经在当前货架上了！', '✨ Target is already on the current shelf!');
      return;
    }
    let rolled = 0, spent = 0, hit = false;
    for (let i = 0; i < 60; i++) {
      const cost = calcNextRerollCost(state);
      if (!state.shopInfiniteGold && state.shopGold < cost) break;
      spent += cost;
      if (!doReroll(state, L)) break;
      rolled++;
      if (checkOfferHasTarget(state)) { hit = true; break; }
    }
    if (hit) {
      state.shopAutoNotice = L(
        `🎉 连刷 ${rolled} 次终于出货！本轮消耗 ${fmtNum(spent)}g（当前全局累计刷新计数 n=${state.shopRerollCount}）`,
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

  function displayAugName(aug, L) {
    if (!aug) return '';
    if (aug.kind === 'universal') return L(aug.zh, aug.en);
    const live = window.DC && DC.entryById && DC.entryById[aug.id];
    if (live) {
      if (isZh()) return live.title || live.en || aug.zh;
      if (live.title && !/[\u4e00-\u9fff]/.test(live.title)) return live.title;
      return live.en || aug.en || aug.zh;
    }
    if (isZh()) return aug.zh;
    return (aug.zh && !/[\u4e00-\u9fff]/.test(aug.zh)) ? aug.zh : aug.en;
  }

  // ---- Render Authentic Backstage Shop UI ----
  function render(state, L, getHeroDisplayName, getHeroPortrait) {
    injectShopStyles();
    ensureShopState(state);

    const heroes = (DC.data && Array.isArray(DC.data.heroes) ? DC.data.heroes : []);
    const { byId } = getItemIndex();
    const pool = getHeroPool(state.shopHero);
    const st = getStageObj(state);
    const bl = getBlessing(state);
    const nextCost = calcNextRerollCost(state);
    const tierOdds = calcTierOdds(state);
    const prob = calcExactTargetProb(state);
    const offer = state.shopOffer || { columns: [], scroll: null, ltos: [], lifeBought: false };
    const hotHeroes = ['arc_warden', 'kez', 'kunkka', 'legion_commander', 'windrunner', 'snapfire', 'ursa', 'hoodwink'];
    const goldNum = state.shopInfiniteGold ? 999999 : Number(state.shopGold || 0);
    const targetHitNow = checkOfferHasTarget(state);
    const targetAugId = state.shopTargetId && state.shopTargetId.startsWith('aug:') ? state.shopTargetId.slice(4) : '';
    const lifeCost = getLifeCost(state);

    const targetItemOpts = pool.columnItems.map((it) => {
      const m = evaluateRecipeMatch(it.id, state.shopInventory);
      const locked = m.minPieceCost > st.maxCost;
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
      const nm = isZh() ? (e.title || e.en) : (e.title && !/[\u4e00-\u9fff]/.test(e.title) ? e.title : (e.en || e.title));
      return `<option value="${esc(val)}"${state.shopTargetId === val ? ' selected' : ''}>⚡ ${esc(nm)}</option>`;
    }).join('');

    const ladderHtml = [0, 1, 2, 3, 4].map((d) => {
      const nn = Number(state.shopRerollCount || 0) + d;
      const c = calcRerollCostAt(st, bl, nn);
      return `<span style="padding:2px 7px;border-radius:6px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.09);font-size:11px;color:${d === 0 ? '#fde68a' : '#94a3b8'}">n=${nn}→<b>${fmtNum(c)}g</b></span>`;
    }).join('');

    return `
      <div class="theater-frame card-pad">
        <!-- Header & Presets -->
        <div class="tl-souv-bar" style="margin-bottom:14px">
          <div>
            <h2 class="display-title text-gold-bright" style="margin:0 0 5px;font-size:18px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span>🛒 ${L('奇境 1:1 真实后台商店模拟器', 'Midway 1:1 Authentic Backstage Shop Simulator')}</span>
              <span style="font-family:var(--font-sans);font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(74,222,128,0.14);border:1px solid rgba(74,222,128,0.4);color:#86efac">${L('1:1 还原局内配方列 · 预镶嵌宝石 · 2×卷轴', '1:1 Recipe Columns · Pre-Socketed Gems · 2× Scroll')}</span>
            </h2>
            <p class="text-dim" style="margin:0;font-size:12.5px;line-height:1.55">
              ${L(
                '完全对齐 <code>libserver.dylib</code> 实机逻辑：<strong>3–4 竖列成品配方</strong>（可单买小件带预镶嵌宝石，买齐整列 0g 免费补货）· <strong>右侧 1 张 2× 强化卷轴 + 27 件真实限时特惠池 + 买命</strong> · <strong>最便宜散件卡幕数上限</strong> · <strong>靴子/跳刀互斥 &amp; 前置合成门控</strong>。',
                'Exact <code>libserver.dylib</code> parity: <strong>3–4 vertical recipe columns</strong> (buy individual pre-socketed components or complete a column for 0g instant refill) · <strong>Right dock: 1× 2×-price Augment Scroll + authentic 27-item LTO pool + +1 Life</strong> · <strong>Cheapest-piece stage cap</strong> · <strong>Boots/Blink exclusion &amp; crafted prereqs</strong>.'
              )}
            </p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <button type="button" class="btn-ghost btn-sm" data-sh-preset="aw_necro_1_2" style="border-color:rgba(192,132,252,0.45);color:#e9d5ff">⚡ ${L('示例：电狗1-2带法杖腰带冲死灵书', 'Preset: AW 1-2 Necro')}</button>
            <button type="button" class="btn-ghost btn-sm" data-sh-preset="aw_active_2_1" style="border-color:rgba(96,165,250,0.45);color:#bfdbfe">💎 ${L('示例：电狗SS1循环刷死灵4/主动', 'Preset: AW SS1 Necro4/Active')}</button>
            <button type="button" class="btn-ghost btn-sm" data-sh-preset="kez_crit_1_3" style="border-color:rgba(251,191,36,0.45);color:#fde68a">⚔️ ${L('示例：凯1-3水晶剑冲大炮', 'Preset: Kez 1-3 Daedalus')}</button>
            <button type="button" class="btn-ghost btn-sm" data-sh-reset="1" style="border-color:rgba(248,113,113,0.45);color:#fca5a5">🔄 ${L('重置本局', 'Reset Run')}</button>
          </div>
        </div>

        <!-- Step 1: Compact Setup Controls (Hero / Stage / Gold & Blessings) -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:10px;margin-bottom:14px">
          <!-- Hero -->
          <div class="tl-arm-ctrl" style="gap:8px">
            <div style="font-size:12px;font-weight:700;color:#e5c16b">${L('① 选择英雄（加载真实成品列池 & 技能词缀）', '① Pick Hero (Real Column & Augment Pool)')}</div>
            <div style="display:flex;align-items:center;gap:8px">
              <img src="${esc(getHeroPortrait(state.shopHero))}" alt="" style="width:42px;height:28px;object-fit:cover;border-radius:6px;border:1px solid rgba(229,193,107,0.45)">
              <select id="sh-hero-sel" class="dc-select" style="flex:1;height:32px;font-size:12.5px;font-weight:700">
                ${heroes.map((h) => `<option value="${esc(h.slug)}"${h.slug === state.shopHero ? ' selected' : ''}>${esc(getHeroDisplayName(h.slug))}</option>`).join('')}
              </select>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:4px">
              ${hotHeroes.map((slug) => `
                <button type="button" class="tl-mini-btn${state.shopHero === slug ? ' is-on' : ''}" data-sh-hero="${esc(slug)}" style="padding:3px 7px;font-size:11px">
                  <img class="tl-ico-btn" src="${esc(getHeroPortrait(slug))}" alt="" style="width:16px;height:12px">
                  <span>${esc(getHeroDisplayName(slug))}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Stage -->
          <div class="tl-arm-ctrl" style="gap:8px">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="font-size:12px;font-weight:700;color:#e5c16b">${L('② 当前关卡商店（12个真实商店节点）', '② Shop Round (12 Authentic Shops)')}</span>
              <button type="button" class="tl-mini-btn" data-sh-nextstage="1" ${st.idx >= STAGES.length - 1 ? 'disabled' : ''} style="border-color:rgba(74,222,128,0.55);color:#86efac">${L('打完进下一关 →', 'Next Stage →')}</button>
            </div>
            <select id="sh-stage-sel" class="dc-select" style="width:100%;height:32px;font-size:12.5px;font-weight:700">
              ${STAGES.map((s) => `<option value="${s.idx}"${s.idx === st.idx ? ' selected' : ''}>${esc(L(s.zh, s.en))} · ${L('散件上限', 'Cap')} ${fmtNum(s.maxCost)}g · ${L('底价', 'Base')} ${s.rerollBase}g</option>`).join('')}
            </select>
            <div style="display:flex;flex-wrap:wrap;gap:5px;font-size:11px">
              <span class="tag-pill" style="color:#fde68a;border-color:rgba(251,191,36,0.38)">📦 ${L('散件上限', 'Piece Cap')}: ${fmtNum(st.maxCost)}g</span>
              <span class="tag-pill" style="color:#93c5fd;border-color:rgba(96,165,250,0.38)">🔄 ${L('底价', 'Base')}: ${st.rerollBase}g</span>
              ${st.maxTier === 1
                ? `<span class="tag-pill" style="color:#86efac;border-color:rgba(74,222,128,0.4)">💎 ${L('1-1 仅普通T1 (主动5.0%)', '1-1 T1 Only (Active 5.0%)')}</span>`
                : `<span class="tag-pill" style="color:#d8b4fe;border-color:rgba(192,132,252,0.4)">💎 ${L(`T4传说 ${(tierOdds.p4 * 100).toFixed(1)}%`, `T4 Leg ${(tierOdds.p4 * 100).toFixed(1)}%`)}</span>`}
            </div>
          </div>

          <!-- Economy & Blessings -->
          <div class="tl-arm-ctrl" style="gap:7px">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="font-size:12px;font-weight:700;color:#e5c16b">${L('③ 金币 · 累计刷新 · 永久齿轮', '③ Gold · Rerolls · Blessings')}</span>
              <div style="display:flex;gap:4px">
                <button type="button" class="tl-mini-btn${state.shopBlessing !== 'none' ? ' is-on' : ''}" data-sh-blessing="maxed">${L('满齿轮', 'Max Bless')}</button>
                <button type="button" class="tl-mini-btn${state.shopBlessing === 'none' ? ' is-on' : ''}" data-sh-blessing="none">${L('0齿轮', '0 Bless')}</button>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1.1fr 0.9fr 0.8fr;gap:6px">
              <div>
                <div style="font-size:10.5px;color:var(--text-muted);margin-bottom:2px">💰 ${L('金币', 'Gold')}</div>
                <input id="sh-gold-in" type="number" class="dc-input tabular" min="0" max="999999" step="100" value="${Math.round(Number(state.shopGold || 0))}" ${state.shopInfiniteGold ? 'disabled' : ''} style="width:100%;height:28px;font-size:12.5px;font-weight:800;color:#fde68a">
              </div>
              <div>
                <div style="font-size:10.5px;color:var(--text-muted);margin-bottom:2px">🔢 ${L('已付费 n', 'Paid n')}</div>
                <input id="sh-n-in" type="number" class="dc-input tabular" min="0" max="99" step="1" value="${Number(state.shopRerollCount || 0)}" style="width:100%;height:28px;font-size:12.5px;font-weight:800;color:#93c5fd">
              </div>
              <div>
                <div style="font-size:10.5px;color:var(--text-muted);margin-bottom:2px">🆓 ${L('免费', 'Free')}</div>
                <input id="sh-free-in" type="number" class="dc-input tabular" min="0" max="5" step="1" value="${Number(state.shopFreeRerolls || 0)}" style="width:100%;height:28px;font-size:12.5px;font-weight:800;color:#86efac">
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:5px">
              <button type="button" class="tl-mini-btn" data-sh-addgold="1000">+1000g</button>
              <button type="button" class="tl-mini-btn" data-sh-addgold="3000">+3000g</button>
              <button type="button" class="tl-mini-btn${state.shopInfiniteGold ? ' is-on' : ''}" data-sh-infgold="1">♾️ ${state.shopInfiniteGold ? L('无限金币:开', 'Inf Gold: ON') : L('无限金币:关', 'Inf Gold: OFF')}</button>
            </div>
          </div>
        </div>

        <!-- ============================================================
             REAL IN-GAME BACKSTAGE SHOP BOARD (1:1 shop.png Layout!)
             ============================================================ -->
        <div class="sh-board">
          <div class="sh-marquee-top">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span class="sh-stage-pill">🎭 ${L('后台商店 · BACKSTAGE', 'BACKSTAGE SHOP')}</span>
              <span style="font-size:12px;color:#cbd5e1;font-weight:700">${L(`当前：${st.zh} · 下关：${st.nextCode}`, `Now: ${st.en} · Up Next: ${st.nextCode}`)}</span>
              ${targetHitNow ? `<span style="padding:3px 10px;border-radius:999px;background:rgba(34,197,94,0.25);border:1px solid #4ade80;color:#bbf7d0;font-size:11.5px;font-weight:900">🎯 ${L('目标已出货！', 'TARGET HIT!')}</span>` : ''}
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11px;color:#94a3b8">
              <span>${L('后续涨价阶梯：', 'Reroll ladder:')}</span>
              ${ladderHtml}
            </div>
          </div>

          <div class="sh-main-layout">
            <!-- Left Vertical Marquee Sign -->
            <div class="sh-side-sign" aria-hidden="true">
              <span>S</span><span>H</span><span>O</span><span>P</span>
            </div>

            <!-- Center: 3 or 4 Vertical Recipe Columns -->
            <div class="sh-cols-grid cols-${bl.shopCols}">
              ${offer.columns.map((col, colIdx) => {
                const isTargetCol = state.shopTargetId === col.id;
                const remTotal = calcColumnRemainingCost(col);
                const canAffAll = goldNum >= remTotal;
                return `
                  <div class="sh-col${isTargetCol ? ' is-target' : (col.isUpgrade ? ' is-upgrade' : '')}">
                    <div class="sh-col-head">
                      <div class="sh-col-title" title="${esc(isZh() ? col.zh : col.en)}">${esc((isZh() ? col.zh : col.en).toUpperCase())}</div>
                      <button type="button" class="sh-col-pin${isTargetCol ? ' is-on' : ''}" data-sh-pintarget="${esc(col.id)}" title="${esc(L('设为追踪目标并计算精确概率', 'Pin as target & show exact odds'))}">📌</button>
                      <div class="sh-col-icon-wrap">
                        ${col.icon ? `<img class="sh-col-icon" src="${esc(col.icon)}" alt="">` : ''}
                      </div>
                      <div class="sh-col-total">${L('总差价', 'TOTAL')}: ${fmtNum(remTotal)}g</div>
                      <div class="sh-col-badges">
                        ${col.isAntique ? `<span style="font-size:9.5px;padding:1px 6px;border-radius:4px;background:rgba(245,158,11,0.22);border:1px solid rgba(251,191,36,0.45);color:#fde68a;font-weight:800">👑 ${L('古董', 'Antique')}</span>` : ''}
                        ${col.isUpgrade ? `<span style="font-size:9.5px;padding:1px 6px;border-radius:4px;background:rgba(74,222,128,0.20);border:1px solid rgba(74,222,128,0.45);color:#86efac;font-weight:800">⬆️ ${L('12× 升级', '12× Upgrade')}</span>` : ''}
                      </div>
                    </div>

                    <div class="sh-col-body">
                      ${col.pieces.map((p, pIdx) => {
                        const pCost = calcPieceFinalCost(p);
                        const pCanAff = goldNum >= pCost;
                        const pAug = p.augment;
                        const augTm = pAug ? (TIER_META[pAug.tier] || TIER_META[1]) : null;
                        const isAugHit = pAug && targetAugId && pAug.id === targetAugId;
                        const rawBeforeDisc = p.baseCost + (pAug ? pAug.cost : 0);
                        return `
                          <button type="button" class="sh-comp-card${p.owned ? ' is-owned' : ''}${!pCanAff ? ' is-unaff' : ''}${isAugHit ? ' is-aug-target' : ''}" data-sh-buypiece="${colIdx}:${pIdx}" ${p.owned ? 'disabled' : ''}>
                            ${p.discountPct > 0 && !p.owned ? `<span class="sh-disc-ribbon">-${p.discountPct}% OFF</span>` : ''}
                            <div class="sh-comp-row">
                              ${p.icon ? `<img class="sh-comp-ico" src="${esc(p.icon)}" alt="">` : ''}
                              <div style="min-width:0;flex:1">
                                <div class="sh-comp-name">${esc(isZh() ? p.zh : p.en)}</div>
                                <div class="sh-comp-price">
                                  ${p.owned
                                    ? `<span style="color:#4ade80">✓ ${L('已拥有', 'OWNED')}</span>`
                                    : p.discountPct > 0
                                      ? `<span style="text-decoration:line-through;color:#64748b;font-size:10px">${fmtNum(rawBeforeDisc)}</span><span style="color:#4ade80">▼ ${fmtNum(pCost)}g</span>`
                                      : pAug
                                        ? `<span style="color:#94a3b8;font-size:10px">${fmtNum(p.baseCost)}</span><span style="color:#f87171">▲</span><span style="color:${pCanAff ? '#fde68a' : '#f87171'}">${fmtNum(pCost)}g</span>`
                                        : `<span style="color:${pCanAff ? '#fde68a' : '#f87171'}">${fmtNum(pCost)}g</span>`}
                                </div>
                              </div>
                            </div>
                            ${pAug && !p.owned ? `
                              <div class="sh-comp-aug" style="border-color:${augTm.border};background:${augTm.bg}">
                                ${pAug.icon ? `<img class="sh-comp-aug-ico" src="${esc(pAug.icon)}" alt="">` : ''}
                                <div style="min-width:0;flex:1">
                                  <div style="font-size:10.5px;font-weight:800;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(displayAugName(pAug, L))}</div>
                                  <div style="font-size:9.5px;font-weight:800;color:${augTm.color};display:flex;justify-content:space-between;gap:4px">
                                    <span>${esc(L(augTm.zh, augTm.en))}${pAug.kind === 'universal' ? ` · ${L('通用', 'Univ')}` : ''}</span>
                                    ${pAug.valText ? `<span style="color:#fef08a">${esc(pAug.valText)}</span>` : ''}
                                  </div>
                                </div>
                              </div>
                            ` : ''}
                          </button>
                        `;
                      }).join('')}
                    </div>

                    <div class="sh-col-foot">
                      <button type="button" class="sh-buy-all-btn" data-sh-buycol="${colIdx}" ${canAffAll ? '' : 'disabled'}>
                        ${L(`整列合成 · ${fmtNum(remTotal)}g`, `Complete · ${fmtNum(remTotal)}g`)}
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <!-- Right Sidebar: AUGMENTS (1 Scroll at 2x) + LIMITED TIME OFFER + LIVES (+1) -->
            <div class="sh-sidebar">
              <!-- 1. AUGMENTS (1 Standalone Scroll at 2.0x Price) -->
              <div class="sh-side-box">
                <div class="sh-side-title">💎 ${L('强化卷轴 (1槽 · 2×售价)', 'AUGMENTS (1 SLOT · 2×)')}</div>
                ${(() => {
                  const sc = offer.scroll;
                  if (!sc) return `<div class="text-muted" style="text-align:center;font-size:11.5px">—</div>`;
                  const tm = TIER_META[sc.tier] || TIER_META[1];
                  const isHit = targetAugId && sc.id === targetAugId;
                  const canAff = goldNum >= sc.cost;
                  return `
                    <button type="button" class="sh-scroll-card" data-sh-buyscroll="1" ${sc.sold ? 'disabled' : ''} style="border:1.5px solid ${isHit ? '#4ade80' : tm.border};background:${tm.bg};${isHit ? 'box-shadow:0 0 14px rgba(74,222,128,0.35)' : ''}">
                      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
                        ${sc.icon ? `<img src="${esc(sc.icon)}" alt="" style="width:30px;height:30px;border-radius:6px;object-fit:cover;border:1px solid ${tm.border};flex-shrink:0">` : ''}
                        <div style="min-width:0;flex:1">
                          <div style="font-size:12px;font-weight:800;color:#fff8e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(displayAugName(sc, L))}</div>
                          <div style="font-size:10.5px;color:${tm.color};font-weight:800">${esc(L(tm.zh, tm.en))}${sc.valText ? ` · ${esc(sc.valText)}` : ''}${sc.kind === 'universal' ? ` · ${L('通用10%', 'Univ 10%')}` : ''}</div>
                        </div>
                      </div>
                      <div style="text-align:center;padding:4px 0 0;border-top:1px solid rgba(255,255,255,0.08);font-size:13px;font-weight:900;color:${sc.sold ? '#64748b' : (canAff ? '#fde68a' : '#f87171')};font-variant-numeric:tabular-nums">
                        ${sc.sold ? L('✓ 已购买', '✓ BOUGHT') : `🪙 ${fmtNum(sc.cost)}g`}
                      </div>
                    </button>
                  `;
                })()}
              </div>

              <!-- 2. LIMITED TIME OFFER (1 base / 2 maxed, 27-item real LTO pool) -->
              <div class="sh-side-box">
                <div class="sh-side-title">⚡ ${L(`限时特惠 (-${bl.discountPct}% OFF)`, `LIMITED TIME OFFER (-${bl.discountPct}%)`)}</div>
                <div style="display:flex;flex-direction:column;gap:7px">
                  ${offer.ltos.map((lto, idx) => {
                    const nm = (lto.type === 'item' || lto.type === 'souvenir') ? (isZh() ? lto.zh : lto.en) : L(lto.zh, lto.en);
                    const canAff = goldNum >= lto.cost;
                    const isHit = lto.type === 'item' && state.shopTargetId === lto.id;
                    return `
                      <button type="button" class="sh-lto-card" data-sh-buylto="${idx}" ${lto.sold ? 'disabled' : ''} style="${isHit ? 'border-color:#4ade80;box-shadow:0 0 12px rgba(74,222,128,0.28)' : ''}">
                        <span class="sh-disc-ribbon">-${lto.discountPct}% OFF</span>
                        ${lto.icon ? `<img src="${esc(lto.icon)}" alt="" style="width:36px;height:27px;border-radius:4px;object-fit:cover;flex-shrink:0;border:1px solid rgba(255,255,255,0.18)">` : ''}
                        <div style="min-width:0;flex:1">
                          <div style="font-size:11.5px;font-weight:800;color:#fff8e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:42px">${esc(nm)}</div>
                          <div class="tabular" style="font-size:11.5px;font-weight:800;margin-top:2px">
                            ${lto.sold
                              ? `<span style="color:#64748b">${L('✓ 已购', '✓ SOLD')}</span>`
                              : `<span style="text-decoration:line-through;color:#64748b;font-size:10px;margin-right:4px">${fmtNum(lto.baseCost)}</span><span style="color:${canAff ? '#4ade80' : '#f87171'}">▼ ${fmtNum(lto.cost)}g</span>`}
                          </div>
                        </div>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>

              <!-- 3. LIVES (+1) -->
              <div class="sh-side-box">
                <div class="sh-side-title">❤️ ${L(`复活生命 (当前 ${state.shopLives} 命)`, `LIVES (${state.shopLives} LEFT)`)}</div>
                <button type="button" class="sh-life-btn" data-sh-buylife="1" ${offer.lifeBought ? 'disabled' : ''}>
                  <div style="display:flex;align-items:center;gap:6px">
                    <img src="art/antiques/dark_carnival_life_pickup.png" alt="" style="width:24px;height:24px;object-fit:contain">
                    <span style="font-size:15px;font-weight:900;color:#fda4af">+1 ${L('生命', 'LIFE')}</span>
                  </div>
                  <div class="tabular" style="font-size:12.5px;font-weight:800;color:${offer.lifeBought ? '#64748b' : (goldNum >= lifeCost ? '#fde68a' : '#f87171')}">
                    ${offer.lifeBought ? L('✓ 本轮已购', '✓ BOUGHT') : `🪙 ${fmtNum(lifeCost)}g`}
                  </div>
                </button>
              </div>
            </div>
          </div>

          <!-- Bottom Center Action Dock (exact shop.png gold + Re-roll Shop button!) -->
          <div class="sh-dock">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <div class="sh-gold-badge">
                <img src="art/antiques/dark_carnival_gold_bag_pickup.png" alt="" style="width:20px;height:20px;object-fit:contain">
                <span>${state.shopInfiniteGold ? '∞' : fmtNum(state.shopGold)}g</span>
              </div>
              <button type="button" class="sh-reroll-btn" data-sh-reroll="1" title="${esc(L('快捷键 R 刷新商店', 'Press R to reroll shop'))}">
                <span>🔄 ${L('刷新商店', 'Re-roll Shop')}</span>
                <span class="tabular" style="padding:2px 8px;border-radius:6px;background:rgba(0,0,0,0.22)">${nextCost === 0 ? L('免费!', 'FREE!') : `${fmtNum(nextCost)}g`}</span>
              </button>
              <button type="button" class="btn-ghost btn-sm" data-sh-roll5="1" style="border-color:rgba(250,204,21,0.45);color:#fde68a">⚡ ${L('连刷 5 次', 'Roll 5×')}</button>
              <button type="button" class="btn-ghost btn-sm" data-sh-autoroll="1" style="border-color:rgba(192,132,252,0.5);color:#e9d5ff">⏩ ${L('自动刷到目标', 'Auto-Roll')}</button>
            </div>
            <div style="font-size:11.5px;color:var(--text-muted)">
              ${L('⌨️ 按 R 刷新 · 点击任意小件单买 · 买齐整列 0g 免费补货', '⌨️ Hotkey R to reroll · Click any component to buy · Complete a column for 0g refill')}
            </div>
          </div>
        </div>

        <!-- Real In-Game Bottom HUD: 6-Slot Inventory + 4-Slot Souvenirs & Gems -->
        <div class="sh-hud">
          <div class="tl-arm-ctrl">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
              <strong style="font-size:12px;color:#e5c16b">🎒 ${L('当前 6 格装备栏（点装备出售：本轮10秒内 100% 原价退，否则 75%）', 'Inventory 6 Slots (Click to sell: 100% this roll, else 75%)')}</strong>
              <select id="sh-add-item-sel" class="dc-select" style="height:26px;font-size:11.5px;max-width:210px">
                <option value="">${L('+ 手动添加装备/小件…', '+ Add item/component…')}</option>
                ${pool.allBagItems.map((it) => `<option value="${esc(it.id)}">${esc(isZh() ? it.cn : it.en)} (${fmtNum(it.cost)}g)</option>`).join('')}
              </select>
            </div>
            <div class="sh-inv-grid">
              ${Array.from({ length: 6 }, (_, idx) => {
                const inv = state.shopInventory[idx];
                if (!inv) return `<div class="sh-inv-slot is-empty">${idx + 1}</div>`;
                const it = byId[inv.id] || { cn: inv.id, en: inv.id, icon: '', cost: 0 };
                const basePaid = inv.paid != null ? inv.paid : it.cost;
                const refund = inv.fresh ? basePaid : Math.floor(basePaid * 0.75);
                return `
                  <button type="button" class="sh-inv-slot${inv.fresh ? ' is-fresh' : ''}" data-sh-sell-inv="${idx}" title="${esc((isZh() ? it.cn : it.en) + ' · ' + L(`点击出售退 ${refund}g`, `Click to sell for ${refund}g`))}">
                    ${it.icon ? `<img src="${esc(it.icon)}" alt="" style="width:36px;height:26px;object-fit:cover;border-radius:4px">` : ''}
                    <span style="font-size:9.5px;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%">${esc(isZh() ? it.cn : it.en)}</span>
                    ${inv.fresh ? `<span style="position:absolute;top:2px;right:3px;font-size:8.5px;color:#4ade80;font-weight:900">100%</span>` : ''}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="tl-arm-ctrl">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
              <strong style="font-size:12px;color:#e5c16b">🏺 ${L(`纪念品 (${state.shopSouvenirs.length}/4) & 已购宝石 (${state.shopGems.length})`, `Souvenirs (${state.shopSouvenirs.length}/4) & Gems (${state.shopGems.length})`)}</strong>
              <div style="display:flex;gap:5px;align-items:center">
                <select id="sh-add-souv-sel" class="dc-select" style="height:26px;font-size:11.5px;max-width:165px">
                  <option value="">${L('+ 添加纪念品…', '+ Add souvenir…')}</option>
                  ${pool.relics.filter((r) => !state.shopSouvenirs.includes(r.id)).map((r) => `<option value="${esc(r.id)}">${esc(isZh() ? (r.title || r.en) : (r.en || r.title))}</option>`).join('')}
                </select>
                <button type="button" class="tl-mini-btn${state.shopHasShard ? ' is-on' : ''}" data-sh-shard="1" style="padding:3px 7px;font-size:11px">🔮 ${state.shopHasShard ? L('已有魔晶', 'Shard') : L('无魔晶', 'No Shard')}</button>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;min-height:42px;align-content:flex-start">
              ${state.shopSouvenirs.map((rid, idx) => {
                const r = pool.relics.find((x) => x.id === rid) || (DC.entryById && DC.entryById[rid]);
                const nm = r ? (isZh() ? (r.title || r.en) : (r.en || r.title)) : rid;
                return `<button type="button" class="tl-mini-btn" data-sh-del-souv="${idx}" style="border-color:rgba(192,132,252,0.48);color:#e9d5ff;font-size:11px">${r && r.icon ? `<img class="tl-ico-btn" src="${esc(r.icon)}" alt="">` : ''}<span>${esc(nm)} ×</span></button>`;
              }).join('')}
              ${state.shopGems.map((g) => {
                const tm = TIER_META[g.tier] || TIER_META[1];
                return `<span style="display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:6px;border:1px solid ${tm.border};background:${tm.bg};color:${tm.color};font-size:10.5px;font-weight:700">💎 ${esc(displayAugName(g, L))}</span>`;
              }).join('')}
              ${!state.shopSouvenirs.length && !state.shopGems.length ? `<span class="text-muted" style="font-size:11.5px;align-self:center">${L('暂无纪念品或宝石 — 买带预镶嵌宝石的小件或强化卷轴会自动收集到此。', 'None yet — buying pre-socketed components or the Augment Scroll collects gems here.')}</span>` : ''}
            </div>
          </div>
        </div>

        <!-- Target Odds & 1,000-Run Monte Carlo + Run Ledger -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;margin-top:12px">
          <div class="tl-arm-ctrl-box">
            <div class="flex-between" style="flex-wrap:wrap;gap:6px">
              <strong style="font-size:13px;color:#fde68a">🎯 ${L('当前目标精确出货率 & 1,000次蒙特卡洛期望', 'Live Target Exact Odds & 1,000-Run Monte Carlo')}</strong>
              <button type="button" class="tl-mini-btn" data-sh-mc="1" style="border-color:rgba(96,165,250,0.5);color:#bfdbfe">📊 ${L('跑 1,000 次模拟', 'Sim 1,000×')}</button>
            </div>
            <select id="sh-target-sel" class="dc-select" style="width:100%;height:34px;font-size:12.5px;font-weight:700">
              <optgroup label="${L('💎 通用物品宝石 (占强化池 10%)', '💎 Universal Item Augments (10%)')}">${targetUnivOpts}</optgroup>
              <optgroup label="${L('⚔️ 当前英雄成品列 & 古董', '⚔️ Hero Recipe Columns & Antiques')}">${targetItemOpts}</optgroup>
              <optgroup label="${L('⚡ 当前英雄技能强化 (占强化池 90%)', '⚡ Hero Skill Augments (90%)')}">${targetHeroAugOpts}</optgroup>
            </select>

            ${prob && prob.prereqMissing ? `
              <div style="padding:10px 12px;border-radius:9px;background:rgba(248,113,113,0.12);border:1px solid rgba(248,113,113,0.4);color:#fecaca;font-size:12px">
                ⛔ ${L(`前置合成门控：必须先在背包拥有 <b>${esc(prob.prereqMissing.cn)}</b>，商店才会刷出此升级列！`, `Crafted Prereq Gate: You must own <b>${esc(prob.prereqMissing.en)}</b> in inventory before this upgrade column can appear!`)}
              </div>
            ` : prob && prob.stageBlocked ? `
              <div style="padding:10px 12px;border-radius:9px;background:rgba(248,113,113,0.12);border:1px solid rgba(248,113,113,0.4);color:#fecaca;font-size:12px">
                ⛔ ${L(`当前关卡散件上限为 <b>${fmtNum(prob.maxCost)}g</b>，低于该目标最便宜未购件 <b>${fmtNum(prob.payCost)}g</b>（出率 0%）。请推进到更高幕！`, `Stage cap <b>${fmtNum(prob.maxCost)}g</b> is below cheapest needed piece <b>${fmtNum(prob.payCost)}g</b> (0% chance). Advance to a later stage!`)}
              </div>
            ` : prob ? `
              <div class="tl-arm-kpis" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:0">
                <div class="tl-arm-kpi">
                  <div class="k">${L('单次刷新命中率', 'Per-Reroll Hit %')}</div>
                  <div class="v" style="color:#4ade80;font-size:20px">${(prob.pRoll * 100).toFixed(2)}%</div>
                </div>
                <div class="tl-arm-kpi">
                  <div class="k">${L('期望刷新次数', 'Expected Rolls')}</div>
                  <div class="v" style="color:#fde68a;font-size:20px">${prob.pRoll > 0 ? (1 / prob.pRoll).toFixed(1) : '∞'}</div>
                </div>
                <div class="tl-arm-kpi">
                  <div class="k">${L('5次内出货率', 'Hit in 5 Rolls')}</div>
                  <div class="v" style="color:#93c5fd;font-size:20px">${((1 - Math.pow(1 - prob.pRoll, 5)) * 100).toFixed(1)}%</div>
                </div>
              </div>
              <div style="font-size:11.5px;color:#94a3b8;line-height:1.55">
                ${prob.kind === 'item'
                  ? `${L(`单列权重 ${prob.weight.toFixed(2)} / ${prob.totalW.toFixed(1)} (${(prob.pSlot * 100).toFixed(2)}%/列 · ${prob.slots}列)`, `Column weight ${prob.weight.toFixed(2)} / ${prob.totalW.toFixed(1)} (${(prob.pSlot * 100).toFixed(2)}%/col · ${prob.slots} cols)`)}${prob.isUpgrade ? ` · <span style="color:#4ade80;font-weight:700">${L('12× 升级权重已激活！', '12× Upgrade Weight ACTIVE!')}</span>` : ''}${!prob.affordable ? ` · <span style="color:#fbbf24;font-weight:700">${L('金币不足最便宜件：权重受 0.20× 惩罚！', 'Unaffordable: 0.20× weight penalty!')}</span>` : ''}`
                  : prob.isUniv
                    ? L(`仅右侧「1张独立强化卷轴」可出通用物品强化（小件预镶嵌 0% 出通用！），单次刷新命中率 ${(prob.pRoll * 100).toFixed(2)}%。注：1-1 封顶 T1 时主动强化 5.00% 为全游戏峰值，买主动装备与运气 T7 均不提升此概率。`, `ONLY the 1 standalone Augment Scroll can roll Universal Item Affixes (pre-socketed components = 0%!). Exact per-reroll hit: ${(prob.pRoll * 100).toFixed(2)}%. Note: 1-1 T1-only peaks at 5.00%; neither owning an active item nor Extra Augments T7 boosts this.`)
                    : L(`英雄/纪念品强化：右侧 1 张卷轴 (${(prob.pScroll * 100).toFixed(2)}%) + 约 ${(prob.slots - 1).toFixed(1)} 颗小件预镶嵌 (${(prob.pSlot * 100).toFixed(2)}%/颗，吃运气 T7 +1 颗加成！)。`, `Hero/Souvenir Augment: 1 scroll (${(prob.pScroll * 100).toFixed(2)}%) + ~${(prob.slots - 1).toFixed(1)} pre-socketed components (${(prob.pSlot * 100).toFixed(2)}%/ea — boosted by Fortune T7 Extra Augments!).`)}
              </div>
            ` : ''}

            ${state.shopAutoNotice ? `<div style="padding:8px 10px;border-radius:8px;background:rgba(192,132,252,0.14);border:1px solid rgba(192,132,252,0.42);color:#f3e8ff;font-size:12px">${esc(state.shopAutoNotice)}</div>` : ''}

            ${state.shopMcResult ? `
              <div style="padding:9px 11px;border-radius:9px;background:rgba(59,130,246,0.10);border:1px solid rgba(96,165,250,0.34);font-size:11.5px;color:#dbeafe;line-height:1.6">
                <b>📊 ${L(`1,000 次蒙特卡洛（从累计 n=${state.shopRerollCount} 起刷）：`, `1,000-Run Monte Carlo (starting at n=${state.shopRerollCount}):`)}</b><br>
                ${L('平均', 'Avg')} <b>${state.shopMcResult.avgRolls.toFixed(1)}</b> ${L('次', 'rolls')} (<b>${fmtNum(state.shopMcResult.avgGold)}g</b>) ·
                ${L('中位数', 'Median')} <b>${state.shopMcResult.p50Rolls}</b> (${fmtNum(state.shopMcResult.p50Gold)}g) ·
                ${L('90%非酋线', 'P90 Unlucky')} <b>${state.shopMcResult.p90Rolls}</b> (${fmtNum(state.shopMcResult.p90Gold)}g) ·
                ${L('10次内出货', '≤10 rolls')} <b>${state.shopMcResult.hitIn10Pct.toFixed(1)}%</b>
              </div>
            ` : ''}
          </div>

          <div class="tl-arm-ctrl-box">
            <strong style="font-size:13px;color:#fde68a">📜 ${L('本局账单 & 操作日志', 'Run Economy Ledger & Log')}</strong>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center">
              <div class="tl-arm-kpi" style="padding:8px">
                <div class="k">${L('累计付费刷新', 'Paid Rerolls')}</div>
                <div class="v" style="font-size:17px;color:#93c5fd">${state.shopRerollCount}${L('次', '×')}</div>
              </div>
              <div class="tl-arm-kpi" style="padding:8px">
                <div class="k">${L('刷新总花销', 'Reroll Spent')}</div>
                <div class="v" style="font-size:17px;color:#fca5a5">${fmtNum(state.shopTotalRerollGold)}g</div>
              </div>
              <div class="tl-arm-kpi" style="padding:8px">
                <div class="k">${L('买装/宝石', 'Items/Gems')}</div>
                <div class="v" style="font-size:17px;color:#fde68a">${fmtNum(state.shopTotalBuyGold)}g</div>
              </div>
            </div>
            <div style="max-height:165px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;font-size:11.5px">
              ${state.shopLog.length ? state.shopLog.map((e) => `
                <div style="padding:4px 8px;border-radius:6px;background:rgba(255,255,255,0.03);color:#cbd5e1;display:flex;gap:6px">
                  <span style="color:#94a3b8;font-family:var(--font-mono);flex-shrink:0">[${esc(e.stage)} n=${e.n}]</span>
                  <span>${esc(e.text)}</span>
                </div>
              `).join('') : `<div class="text-muted" style="padding:10px;text-align:center">${L('点击上方任意小件购买或按 R 刷新商店即可记录本局账单…', 'Click any component to buy or press R to reroll and start logging…')}</div>`}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bindInputs(container, state, rerender) {
    const heroSel = container.querySelector('#sh-hero-sel');
    if (heroSel) {
      heroSel.onchange = () => {
        state.shopHero = heroSel.value;
        state.shopRolledThisRound = new Set();
        state.shopMcResult = null;
        state.shopAutoNotice = '';
        rollShopOffer(state, false);
        rerender();
      };
    }
    const stgSel = container.querySelector('#sh-stage-sel');
    if (stgSel) {
      stgSel.onchange = () => {
        state.shopStageIdx = Math.max(0, Math.min(STAGES.length - 1, Number(stgSel.value || 0)));
        state.shopRolledThisRound = new Set();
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
          const msg = isZh() ? '🎒 装备栏已满 (6/6)' : (isRu() ? '🎒 Инвентарь полон (6/6)' : '🎒 Inventory full (6/6)');
          if (window.DC && DC.toast) DC.toast(msg, 'warn', 1800);
          return;
        }
        const { byId } = getItemIndex();
        state.shopInventory.push({ id, fresh: false, paid: byId[id] ? byId[id].cost : 0 });
        syncColumnOwnership(state);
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
          const msg = isZh() ? '🏺 纪念品已满 (4/4)' : (isRu() ? '🏺 Сувениры заполнены (4/4)' : '🏺 Souvenirs full (4/4)');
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
    const heroBtn = target.closest('[data-sh-hero]');
    if (heroBtn) {
      state.shopHero = heroBtn.getAttribute('data-sh-hero');
      state.shopRolledThisRound = new Set();
      state.shopMcResult = null;
      state.shopAutoNotice = '';
      rollShopOffer(state, false);
      rerender();
      return true;
    }
    const presetBtn = target.closest('[data-sh-preset]');
    if (presetBtn) {
      resetRun(state, state.shopHero, presetBtn.getAttribute('data-sh-preset'));
      rerender();
      return true;
    }
    if (target.closest('[data-sh-reset]')) {
      resetRun(state, state.shopHero, null);
      rerender();
      return true;
    }
    const blessBtn = target.closest('[data-sh-blessing]');
    if (blessBtn) {
      state.shopBlessing = blessBtn.getAttribute('data-sh-blessing') === 'none' ? 'none' : 'maxed';
      state.shopFreeRerolls = getBlessing(state).freeRerolls;
      state.shopMcResult = null;
      rollShopOffer(state, false);
      rerender();
      return true;
    }
    const addGoldBtn = target.closest('[data-sh-addgold]');
    if (addGoldBtn) {
      state.shopGold = Number(state.shopGold || 0) + Number(addGoldBtn.getAttribute('data-sh-addgold') || 0);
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
    if (target.closest('[data-sh-nextstage]')) {
      if (state.shopStageIdx < STAGES.length - 1) {
        state.shopStageIdx++;
        const nextSt = getStageObj(state);
        if (!state.shopInfiniteGold) state.shopGold = Number(state.shopGold || 0) + nextSt.roundGold;
        state.shopRolledThisRound = new Set();
        state.shopMcResult = null;
        state.shopAutoNotice = '';
        rollShopOffer(state, false);
        pushLog(
          state,
          L(
            `推进至 ${nextSt.code}（+${fmtNum(nextSt.roundGold)}g 过关收入；累计付费刷新 n=${state.shopRerollCount} 跨幕保留！）`,
            `Advanced to ${nextSt.code} (+${fmtNum(nextSt.roundGold)}g clear gold; cumulative n=${state.shopRerollCount} kept!)`
          )
        );
        rerender();
      }
      return true;
    }
    if (target.closest('[data-sh-shard]')) {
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
        const basePaid = inv.paid != null ? inv.paid : it.cost;
        const refund = inv.fresh ? basePaid : Math.floor(basePaid * 0.75);
        state.shopInventory.splice(idx, 1);
        if (!state.shopInfiniteGold) state.shopGold = Number(state.shopGold || 0) + refund;
        syncColumnOwnership(state);
        state.shopMcResult = null;
        pushLog(state, L(`出售【${it.cn}】退回 +${fmtNum(refund)}g (${inv.fresh ? '10秒原价100%' : '75%'})`, `Sold [${it.en}] +${fmtNum(refund)}g (${inv.fresh ? '100% 10s refund' : '75%'})`));
        rerender();
      }
      return true;
    }
    const delSouvBtn = target.closest('[data-sh-del-souv]');
    if (delSouvBtn) {
      const idx = Number(delSouvBtn.getAttribute('data-sh-del-souv'));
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
    const pieceBtn = target.closest('[data-sh-buypiece]');
    if (pieceBtn) {
      const [ci, pi] = (pieceBtn.getAttribute('data-sh-buypiece') || '').split(':').map(Number);
      buyColumnPiece(state, ci, pi, L);
      state.shopMcResult = null;
      rerender();
      return true;
    }
    const colBtn = target.closest('[data-sh-buycol]');
    if (colBtn) {
      buyEntireColumn(state, Number(colBtn.getAttribute('data-sh-buycol')), L);
      state.shopMcResult = null;
      rerender();
      return true;
    }
    if (target.closest('[data-sh-buyscroll]')) {
      buyStandaloneScroll(state, L);
      state.shopMcResult = null;
      rerender();
      return true;
    }
    const ltoBtn = target.closest('[data-sh-buylto]');
    if (ltoBtn) {
      buyLtoSlot(state, Number(ltoBtn.getAttribute('data-sh-buylto')), L);
      state.shopMcResult = null;
      rerender();
      return true;
    }
    if (target.closest('[data-sh-buylife]')) {
      buyLife(state, L);
      rerender();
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
    if (target.closest('[data-sh-roll5]')) {
      state.shopAutoNotice = '';
      let rolled = 0;
      for (let i = 0; i < 5; i++) {
        if (!doReroll(state, L)) break;
        rolled++;
        if (checkOfferHasTarget(state)) {
          state.shopAutoNotice = L(`🎯 5连刷在第 ${rolled} 次提前命中目标！`, `🎯 5× Roll hit target early on roll #${rolled}!`);
          break;
        }
      }
      if (rolled > 0) {
        state.shopMcResult = null;
        rerender();
      }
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
    return false;
  }

  window.MidwayShopTool = {
    render,
    bindInputs,
    handleAction,
    ensureShopState,
    doReroll,
  };
})();
