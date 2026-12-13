(() => {
  const PAGE_SIZE = 24;
  const IMG_VER = "?v=7030v1";
  const imgUrl = (p) => (p ? `${esc(p)}${IMG_VER}` : "");

  const CAT_META = {
    "":         { label: "全部",         sym: "✷", color: "#ffbd80" },
    antique:    { label: "古董",         sym: "✦", color: "#ffd798" },
    relic:      { label: "纪念品自带效果", sym: "✧", color: "#ffc695" },
    hero:       { label: "英雄技能",     sym: "✦", color: "#ffbd80" },
    souvenir:   { label: "纪念品镶嵌词条", sym: "◆", color: "#d4adff" },
    event:      { label: "奇遇强化",     sym: "✧", color: "#f3a8c6" },
    elite:      { label: "高难精英词缀", sym: "⚡", color: "#ff9b85" },
    item:       { label: "物品与镶孔",   sym: "✚", color: "#96d6ff" },
    eldritch:   { label: "邪异代价",     sym: "◈", color: "#eab0fd" },
    blessing:   { label: "永久升级",     sym: "✸", color: "#9ae5ad" },
    tarot:      { label: "塔罗牌",       sym: "◐", color: "#ffd68c" },
  };
  const CAT_ORDER = ["", "antique", "relic", "hero", "souvenir", "event", "elite", "item", "eldritch", "blessing", "tarot"];
  const HERO_CATS = new Set(["", "hero", "relic", "souvenir", "antique"]);
  const TIER_CATS = new Set(["", "hero", "souvenir", "item", "eldritch"]);

  const API_BASE = "https://midway-leaderboard-api.cuteyouu.workers.dev";
  let DATA = null;
  let HERO_MAP = {};
  let ENTRY_MAP = {};
  let ANTIQUE_IDS = new Set();
  let PINS = new Set(JSON.parse(localStorage.getItem("midway_7020_pins") || "[]"));
  let currentRoute = "home";
  const VALID_ROUTES = new Set(["home", "tier", "heroes", "builder", "leaderboard", "stages", "upgrades", "comp", "shop", "catalog", "boss", "patch"]);
  const HERO_PRIMARY_ATTR = {
    axe: "str", crystal_maiden: "int", mirana: "agi", windrunner: "all", kunkka: "str",
    lina: "int", sniper: "agi", venomancer: "all", dazzle: "all", dark_seer: "int",
    ursa: "agi", spirit_breaker: "str", gyrocopter: "agi", invoker: "int",
    keeper_of_the_light: "int", troll_warlord: "agi", shredder: "str",
    legion_commander: "str", techies: "all", oracle: "int", arc_warden: "all",
    hoodwink: "agi", void_spirit: "all", snapfire: "all", mars: "str",
    dawnbreaker: "str", marci: "all", muerta: "int", kez: "agi", bex: "int", largo: "str"
  };
  const ATTR_LABELS = {
    str: { label: "力量", icon: "🔴", cls: "is-str" },
    agi: { label: "敏捷", icon: "🟢", cls: "is-agi" },
    int: { label: "智力", icon: "🔵", cls: "is-int" },
    all: { label: "全才", icon: "🟣", cls: "is-all" },
  };
  const SOCKET_CACHE = {};
  function calcItemSockets(itemId, seen = new Set()) {
    if (!itemId || !DATA?.shop_matrix) return 0;
    if (SOCKET_CACHE[itemId] !== undefined) return SOCKET_CACHE[itemId];
    if (seen.has(itemId)) return 1;
    const nextSeen = new Set(seen);
    nextSeen.add(itemId);
    const entry = ENTRY_MAP[itemId];
    const compMeta = DATA.shop_matrix.comp_meta || {};
    let comps = null;
    if (entry && entry.recipes && entry.recipes.length && entry.recipes[0].components?.length) {
      comps = entry.recipes[0].components.map((c) => c.id);
    } else if (compMeta[itemId]?.recipes?.length && compMeta[itemId].recipes[0].comps?.length) {
      comps = compMeta[itemId].recipes[0].comps;
    }
    if (!comps || !comps.length) {
      SOCKET_CACHE[itemId] = 1;
      return 1;
    }
    const total = comps.reduce((acc, cid) => acc + calcItemSockets(cid, nextSeen), 0);
    SOCKET_CACHE[itemId] = Math.max(1, total);
    return SOCKET_CACHE[itemId];
  }
  const SHARED_HERO_ALIASES = {
    shredder: ["伐木机", "锯子", "飞锯", "timbersaw"],
    keeper_of_the_light: ["光法", "老头", "白胡子", "kotl"],
    legion_commander: ["军团", "lc"],
    kez: ["凯", "鸟人", "武士鸟"],
    venomancer: ["剧毒", "veno"],
    arc_warden: ["电狗", "守望者", "双狗", "aw", "zet"],
    techies: ["炸弹人", "炸弹", "地雷"],
    troll_warlord: ["巨魔", "战将", "troll"],
    dazzle: ["暗牧", "戴泽", "薄葬"],
    axe: ["斧王", "转转", "红胖"],
    kunkka: ["船长", "水船", "coco"],
    largo: ["蛤蟆", "青蛙", "吟游诗人", "青蛙哥"],
    hoodwink: ["松鼠", "小松鼠", "森海"],
    crystal_maiden: ["冰女", "水晶", "cm"],
    ursa: ["拍拍", "拍拍熊", "熊战"],
    sniper: ["火枪", "狙击", "炮台"],
    mars: ["马尔斯", "玛尔斯", "战神"],
    marci: ["马戏", "玛西", "拳女"],
    muerta: ["奶绿", "琼英", "女枪", "死神"],
    snapfire: ["老奶奶", "奶奶", "电炎", "喷火"],
    gyrocopter: ["飞机", "直升机", "炮台", "gyro"],
    dawnbreaker: ["大锤", "破晓", "锤妹", "db"],
    invoker: ["卡尔", "祈求", "冰雷火"],
    oracle: ["神谕", "神谕者"],
    mirana: ["白虎", "兔女", "月之女祭司", "pom"],
    lina: ["火女", "莉娜"],
    void_spirit: ["紫猫", "虚灵", "vs"],
    spirit_breaker: ["白牛", "裂魂", "裂魂人", "sb"],
    bex: ["贝格", "小丑狗", "贝格至友"],
    windrunner: ["风行", "风行者", "wr"],
    dark_seer: ["黑贤", "兔子", "ds"],
  };

  function navigateTo(route, opts = {}) {
    const r = VALID_ROUTES.has(route) ? route : "home";
    currentRoute = r;
    document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
    document.querySelectorAll(".app-view").forEach((el) => {
      el.classList.toggle("active", el.dataset.view === r);
    });
    const compRoutes = new Set(["stages", "upgrades", "shop", "catalog", "boss", "patch"]);
    document.querySelectorAll("[data-route]").forEach((a) => {
      a.classList.toggle("is-active", a.dataset.route === r);
    });
    const dropBtn = $("nav-drop-btn");
    if (dropBtn) dropBtn.classList.toggle("is-active", compRoutes.has(r));
    const drop = $("nav-compendium");
    if (drop) {
      drop.classList.remove("open");
      if (dropBtn) dropBtn.setAttribute("aria-expanded", "false");
    }
    if (!opts.skipHash) {
      const targetHash = r === "home" ? "#/" : `#/${r}`;
      if (location.hash !== targetHash && !(r === "catalog" && location.search)) {
        history.replaceState(null, "", targetHash);
      }
    }
    if (opts.anchorId && $(opts.anchorId)) {
      setTimeout(() => $(opts.anchorId).scrollIntoView({ behavior: "smooth", block: "start" }), 30);
    } else if (!opts.noScroll) {
      window.scrollTo({ top: 0, behavior: opts.instant ? "auto" : "smooth" });
    }
  }
  window.__navigateTo = navigateTo;

  const state = {
    category: "",
    hero: "",
    tier: "",
    q: "",
    patchOnly: false,
    sort: "patch_first",
    page: 1,
    entryId: "",
  };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function savePins() {
    localStorage.setItem("midway_7020_pins", JSON.stringify([...PINS]));
    $("tray-count").textContent = PINS.size;
    renderDrawer();
  }

  function buildSearchIndex(e) {
    const parts = [
      e.title, e.en, e.id, e.desc, e.desc_en, e.subtag, e.target,
      e.hero, HERO_MAP[e.hero]?.cn,
      ...(e.heroes || []).map((h) => h + " " + (HERO_MAP[h]?.cn || "")),
      ...(e.rows || []).map((r) => r.label + " " + r.key + " " + r.raw),
      ...(e.stats || []).map((s) => s.label + " " + s.key + " " + s.val),
      ...(e.recipes || []).flatMap((r) => r.components.map((c) => c.cn + " " + c.id)),
    ];
    return parts.filter(Boolean).join(" ").toLowerCase();
  }

  function readURL() {
    const p = new URLSearchParams(location.search);
    state.category = p.get("category") || "";
    state.hero = p.get("hero") || "";
    state.tier = p.get("tier") || "";
    state.q = p.get("q") || "";
    state.patchOnly = p.get("patch") === "1";
    state.sort = p.get("sort") || "patch_first";
    state.entryId = p.get("entry") || "";
    state.page = Math.max(1, parseInt(p.get("page") || "1", 10));
  }

  function syncURL() {
    if (currentRoute !== "catalog") return;
    const p = new URLSearchParams();
    if (state.category) p.set("category", state.category);
    if (state.hero) p.set("hero", state.hero);
    if (state.tier !== "") p.set("tier", state.tier);
    if (state.q) p.set("q", state.q);
    if (state.patchOnly) p.set("patch", "1");
    if (state.sort && state.sort !== "patch_first") p.set("sort", state.sort);
    if (state.page > 1) p.set("page", String(state.page));
    if (state.entryId) p.set("entry", state.entryId);
    const qs = p.toString();
    history.replaceState(null, "", qs ? `?${qs}#/catalog` : "#/catalog");
  }

  function syncInputs() {
    $("q").value = state.q;
    $("hero-select").value = state.hero;
    $("hero-select").disabled = !HERO_CATS.has(state.category);
    $("tier-select").value = state.tier;
    $("tier-select").disabled = !TIER_CATS.has(state.category);
    $("sort-select").value = state.sort;
    $("patch-only").setAttribute("aria-pressed", state.patchOnly ? "true" : "false");
    document.querySelectorAll("#categories .pill").forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.cat === state.category ? "true" : "false");
    });
  }

  function entryHasTier(e, tIdx) {
    if (!e.rows || !e.rows.length) return false;
    return e.rows.some((r) => {
      if (!r.tiers || r.tiers.length < 4) return false;
      const v = parseFloat(r.tiers[tIdx]);
      return !isNaN(v) && v !== 0;
    });
  }

  function getFiltered() {
    const q = state.q.trim().toLowerCase();
    const tIdx = state.tier === "" ? -1 : parseInt(state.tier, 10);

    let list = DATA.entries.filter((e) => {
      if (state.entryId) return e.id === state.entryId;
      if (state.category && e.category !== state.category) return false;
      if (state.patchOnly && e.patch === "UNCHANGED") return false;
      if (state.hero && HERO_CATS.has(state.category)) {
        if (!(e.hero === state.hero || (e.heroes && e.heroes.includes(state.hero)))) return false;
      }
      if (tIdx >= 0 && TIER_CATS.has(state.category) && !entryHasTier(e, tIdx)) return false;
      if (q) {
        for (const tok of q.split(/\s+/)) {
          if (tok && !e._search.includes(tok)) return false;
        }
      }
      return true;
    });

    if (state.sort === "patch_first") {
      const pr = { NEW: 0, CHANGED: 1, UNCHANGED: 2 };
      list = list.slice().sort((a, b) => (pr[a.patch] - pr[b.patch]) || ((b.cost || 0) - (a.cost || 0)));
    } else if (state.sort === "cost_desc") {
      list = list.slice().sort((a, b) => (b.cost || 0) - (a.cost || 0));
    } else if (state.sort === "cost_asc") {
      list = list.slice().sort((a, b) => (a.cost || 999999) - (b.cost || 999999));
    }
    return list;
  }

  function patchBadge(e) {
    if (e.patch === "NEW") return `<span class="badge b-new">✨ 7020 新增</span>`;
    if (e.patch === "CHANGED") return `<span class="badge b-chg">⚡ 7020 改动</span>`;
    return "";
  }

  function iconMarkup(e) {
    const meta = CAT_META[e.category] || { sym: "✦", color: "#ffbd80" };
    const isHeroPortrait = e.icon && e.icon.startsWith("art/heroes/");
    const isSvg = e.icon && e.icon.endsWith(".svg");
    const cls = isHeroPortrait ? "wide" : ((e.category === "antique" || e.category === "item") && e.icon && !e.icon.includes("affix_") ? "item-rect" : (e.category === "tarot" && e.icon ? "tall" : (isSvg ? "svg-icon" : "")));
    if (e.icon) {
      return `<div class="entry-icon-wrap ${cls}" style="--accent:${meta.color}">
        <img src="${imgUrl(e.icon)}" alt="" decoding="async" onerror="this.replaceWith(document.createTextNode('${meta.sym}'))">
      </div>`;
    }
    return `<div class="entry-icon-wrap ${cls}" style="--accent:${meta.color}">${meta.sym}</div>`;
  }

  function renderStatTable(rows) {
    if (!rows || !rows.length) return "";
    const isFour = rows.some((r) => r.tiers && r.tiers.length === 4);
    if (isFour) {
      return `
        <table class="stat-table">
          <thead>
            <tr>
              <th>效果</th>
              <th class="t0">普通</th>
              <th class="t1">罕见</th>
              <th class="t2">稀有</th>
              <th class="t3">传说</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((r) => {
              const t = r.tiers.length === 4 ? r.tiers : [r.raw, r.raw, r.raw, r.raw];
              const chg = Boolean(r.old);
              const tip = chg ? `${r.key}（7016旧值：${r.old}）` : r.key;
              return `<tr class="${chg ? "row-changed" : ""}" title="${esc(tip)}">
                <td>${esc(r.label)}${chg ? ' <span style="color:var(--hot);font-size:10.5px;">●</span>' : ""}</td>
                ${t.map((v, i) => `<td class="t${i} ${v === "0" ? "zero" : ""}">${esc(v)}</td>`).join("")}
              </tr>`;
            }).join("")}
          </tbody>
        </table>`;
    }
    return `
      <table class="stat-table">
        <thead><tr><th>配置项</th><th>固定值</th></tr></thead>
        <tbody>
          ${rows.map((r) => `<tr class="${r.old ? "row-changed" : ""}" title="${esc(r.key)}"><td>${esc(r.label)}</td><td class="t3">${esc(r.raw)}</td></tr>`).join("")}
        </tbody>
      </table>`;
  }

  function renderDiffBox(e) {
    if (!e.diffs || !e.diffs.length) return "";
    return `
      <div class="diff-box">
        <div class="diff-box-title">⚡ 7020 数值变动（对比 7016）</div>
        ${e.diffs.map((d) => `
          <div class="diff-row">
            <span>${esc(d.label)}：</span>
            <span class="diff-old">${esc(d.old)}</span>
            <span>→</span>
            <span class="diff-new">${esc(d.new)}</span>
          </div>
        `).join("")}
      </div>`;
  }

  function renderScalingBox(e) {
    const sc = e.scaling;
    if (!sc || ((!sc.stat || !sc.stat.length) && (!sc.active || !sc.active.length))) return "";
    return `
      <div style="background:rgba(152,212,255,0.08);border-left:3px solid var(--blue);border-radius:6px;padding:8px 11px;font-size:12px;display:grid;gap:4px;">
        <div style="font-weight:800;color:var(--blue);">💎 宝石放大明细（npc_items_levels_override.txt）</div>
        ${sc.stat && sc.stat.length ? `<div><strong style="color:var(--green);">吃「物品基础属性」：</strong>${esc(sc.stat.join("、"))}</div>` : ""}
        ${sc.active && sc.active.length ? `<div><strong style="color:var(--hot);">吃「物品主动技能」：</strong>${esc(sc.active.join("、"))}</div>` : ""}
      </div>`;
  }

  function renderAntiqueBody(e) {
    const statsHtml = (e.stats && e.stats.length) ? `
      <div>
        <div style="font-weight:800;color:var(--hot);margin-bottom:4px;">属性与配置数值</div>
        <dl class="antique-stats">
          ${e.stats.slice(0, 14).map((s) => `
            <div class="antique-stat-row" title="${esc(s.key)}">
              <dt>${esc(s.label)}</dt>
              <dd>${esc(s.val)}</dd>
            </div>
          `).join("")}
        </dl>
      </div>` : "";

    const recipesHtml = (e.recipes && e.recipes.length) ? `
      <div>
        <div style="font-weight:800;color:var(--hot);margin-bottom:6px;">合成配方（${e.recipes.length} 条路线 · 金色小件可点击跳转）</div>
        <ol class="antique-recipes">
          ${e.recipes.map((r) => {
            const subNotes = [];
            const chips = r.components.map((c, idx) => {
              const isSub = ANTIQUE_IDS.has(c.id) && ENTRY_MAP[c.id]?.recipes?.length;
              if (isSub) {
                const sr = ENTRY_MAP[c.id].recipes[0];
                const sTxt = sr.components.map((x) => x.cn).join(" + ") + (sr.scroll_cost ? ` + 卷轴${sr.scroll_cost}` : "");
                subNotes.push(`↳ ${c.cn} = ${sTxt}`);
              }
              return `${idx > 0 ? '<span class="plus-sep">+</span>' : ""}
                <span class="comp-chip ${isSub ? "is-sub-antique" : ""}" ${isSub ? `data-jump-antique="${esc(c.id)}" title="点击查看 ${esc(c.cn)} 完整配方"` : ""}>
                  ${c.icon ? `<img src="${imgUrl(c.icon)}" alt="" decoding="async" onerror="this.style.display='none'">` : ""}
                  ${esc(c.cn)}${isSub ? " ↗" : ""}
                </span>`;
            }).join("");
            return `
              <li class="antique-route">
                ${chips}
                ${r.scroll_cost > 0 ? `<span class="plus-sep">+</span><span class="recipe-scroll">卷轴 ${r.scroll_cost.toLocaleString()} 金</span>` : ""}
                ${subNotes.length ? `<div class="sub-recipe-note">${subNotes.map(esc).join("<br>")}</div>` : ""}
              </li>`;
          }).join("")}
        </ol>
      </div>` : `<div style="color:var(--dim);font-size:12px;">无合成配方（非可合成或遗留古董定义）</div>`;

    const poolHtml = (e.heroes && e.heroes.length) ? `
      <details class="nested-extra">
        <summary>查看所属英雄池名单（${e.heroes.length} 名英雄）</summary>
        <div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:6px;">
          ${e.heroes.map((h) => `<span class="badge b-act2" style="cursor:pointer;" data-pick-hero-inline="${esc(h)}">${esc(HERO_MAP[h]?.cn || h)}</span>`).join("")}
        </div>
      </details>` : "";

    const descEn = (e.desc_en && e.desc_en !== e.desc) ? `<div class="entry-desc-en en-only">${esc(e.desc_en)}</div>` : "";
    return `${e.desc ? `<div class="entry-desc">${esc(e.desc)}</div>` : ""}${descEn}${renderDiffBox(e)}${renderScalingBox(e)}${recipesHtml}${statsHtml}${poolHtml}`;
  }

  function renderCard(e, forceOpen = false) {
    const meta = CAT_META[e.category] || { label: e.category, sym: "✦", color: "#ffbd80" };
    const pinned = PINS.has(e.id);
    const patchCls = e.patch === "NEW" ? "patch-new" : (e.patch === "CHANGED" ? "patch-changed" : "");

    const tagParts = [];
    if (e.category === "hero") {
      tagParts.push(`英雄技能 · ${HERO_MAP[e.hero]?.cn || e.hero}`);
      if (e.subtag) tagParts.push(e.subtag);
    } else if (e.category === "relic") {
      if (e.exclusive && e.hero) tagParts.push(`${HERO_MAP[e.hero]?.cn || e.hero}专属`);
      else if (e.heroes && e.heroes.length) tagParts.push(`${e.heroes.length} 名英雄共享`);
      else tagParts.push("通用 / 特殊纪念品");
    } else if (e.category === "antique") {
      if (e.heroes && e.heroes.length) tagParts.push(`${e.heroes.length} 名英雄古董池`);
      else if (e.recipes && e.recipes.length) tagParts.push("可合成古董");
      else tagParts.push("其他古董定义");
      if (e.cost > 0) tagParts.push(`成品 ${e.cost.toLocaleString()} 金`);
    } else {
      tagParts.push(e.subtag || meta.label);
    }

    let preview = "";
    if (e.category === "antique") {
      if (e.recipes && e.recipes.length) {
        const r0 = e.recipes[0];
        const compStr = r0.components.map((c) => c.cn).join(" + ") + (r0.scroll_cost ? ` + 卷轴${r0.scroll_cost}` : "");
        preview = e.recipes.length > 1 ? `${e.recipes.length} 条合成路线 · ${compStr}` : compStr;
      } else preview = e.desc || "";
    } else if (e.rows && e.rows.length) {
      preview = e.rows.slice(0, 2).map((r) => `${r.label} ${r.tiers.join(" / ")}`).join(" · ");
    } else {
      preview = e.desc || e.en || "";
    }

    let bodyHtml = "";
    if (e.category === "antique") {
      bodyHtml = renderAntiqueBody(e);
    } else if (e.category === "relic") {
      const extraStats = (e.stats && e.stats.length) ? `
        <details class="nested-extra">
          <summary>查看基础配置数值（${e.stats.length} 项）</summary>
          <dl class="antique-stats" style="margin-top:6px;">
            ${e.stats.map((s) => `<div class="antique-stat-row" title="${esc(s.key)}"><dt>${esc(s.label)}</dt><dd>${esc(s.val)}</dd></div>`).join("")}
          </dl>
        </details>` : "";
      const owners = (e.heroes && e.heroes.length && !e.exclusive) ? `
        <details class="nested-extra">
          <summary>查看可用英雄名单（${e.heroes.length} 名）</summary>
          <div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:6px;">
            ${e.heroes.map((h) => `<span class="badge b-act2" style="cursor:pointer;" data-pick-hero-inline="${esc(h)}">${esc(HERO_MAP[h]?.cn || h)}</span>`).join("")}
          </div>
        </details>` : "";
      const descEn = (e.desc_en && e.desc_en !== e.desc) ? `<div class="entry-desc-en en-only">${esc(e.desc_en)}</div>` : "";
      bodyHtml = `${e.desc ? `<div class="entry-desc">${esc(e.desc)}</div>` : ""}${descEn}${renderDiffBox(e)}${extraStats}${owners}`;
    } else {
      const descEn = (e.desc_en && e.desc_en !== e.desc) ? `<div class="entry-desc-en en-only">${esc(e.desc_en)}</div>` : "";
      bodyHtml = `${e.desc ? `<div class="entry-desc">${esc(e.desc)}</div>` : ""}${descEn}${renderDiffBox(e)}${renderScalingBox(e)}${renderStatTable(e.rows)}`;
    }

    const permalink = `?category=${encodeURIComponent(e.category)}&entry=${encodeURIComponent(e.id)}#catalog`;

    return `
      <details class="entry ${patchCls}" id="${esc(e.id)}" ${forceOpen ? "open" : ""}>
        <summary>
          ${iconMarkup(e)}
          <div class="entry-main">
            <div class="entry-tag" style="--accent:${meta.color}">
              <span>${esc(tagParts.join(" · "))}</span>
              ${patchBadge(e)}
            </div>
            <div class="entry-title">${esc(e.title)}</div>
            ${e.en && e.en !== e.title ? `<div class="entry-en-sub en-only">${esc(e.en)}</div>` : ""}
            <div class="entry-preview hide-open">${esc(preview)}</div>
          </div>
          <div class="entry-controls">
            <span class="plus-icon">+</span>
            <button class="pin-btn ${pinned ? "pinned" : ""}" data-pin="${esc(e.id)}" title="${pinned ? "移出收藏" : "加入本局构筑收藏"}">${pinned ? "★" : "☆"}</button>
          </div>
        </summary>
        <div class="entry-body">
          ${bodyHtml}
          <div class="entry-foot">
            <div class="id-row">
              <code class="internal-id" title="${esc(e.id)}">${esc(e.id)}</code>
              <button class="copy-id-btn" data-copy-id="${esc(e.id)}" title="复制内部ID">复制</button>
            </div>
            <div style="display:flex;gap:10px;align-items:center;">
              <span>${esc(e.source || "")}</span>
              <a href="${permalink}" data-open-entry="${esc(e.id)}">独立链接</a>
            </div>
          </div>
        </div>
      </details>`;
  }

  function renderHeroCommandBanner() {
    const wrap = $("hero-command-wrap");
    if (!state.hero || !HERO_MAP[state.hero] || state.entryId) {
      wrap.innerHTML = "";
      return;
    }
    const h = HERO_MAP[state.hero];
    const badge = h.tag === "NEW" ? '<span class="badge b-new">7020 全新英雄</span>' : (h.tag === "ACT2" ? '<span class="badge b-act2">第2幕新解锁</span>' : "");
    const tabBtn = (cat, lbl) => `<button class="hb-tab ${state.category === cat ? "active" : ""}" data-hb-cat="${cat}">${lbl}</button>`;

    const shopChips = (h.shop_items || []).map((it) => `
      <span class="shop-item-chip" title="${esc(it.id)}">
        ${it.icon ? `<img src="${imgUrl(it.icon)}" alt="" decoding="async" onerror="this.style.display='none'">` : ""}
        ${esc(it.cn)}
      </span>`).join("");

    wrap.innerHTML = `
      <div class="hero-banner-bar">
        <div class="hero-banner-top">
          <div class="hero-banner-id">
            <img class="hero-banner-img" src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" />
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong style="font-size:17px;">${esc(h.cn)}</strong>
                <span style="font-size:12px;color:var(--muted);">${esc(h.en)}</span>
                ${badge}
              </div>
              <div style="font-size:12px;color:var(--muted);">专属纪念品 ${h.exclusive_relics} 件 · 共 ${h.total_relics} 件纪念品 · ${h.antiques} 件古董 · ${h.skill_affixes} 条技能宝石</div>
            </div>
          </div>
          <div class="hero-banner-tabs">
            ${tabBtn("relic", `✧ 纪念品 (${h.total_relics})`)}
            ${tabBtn("hero", `✦ 技能宝石 (${h.skill_affixes})`)}
            ${tabBtn("antique", `🏺 古董池 (${h.antiques})`)}
            ${tabBtn("souvenir", `◆ 纪念品词条`)}
            ${tabBtn("", `✷ 全部相关`)}
          </div>
        </div>
        ${shopChips ? `
          <details class="nested-extra">
            <summary>🛒 查看 ${esc(h.cn)} 官方商店推荐出装池（${h.shop_items.length} 件常规大件）</summary>
            <div class="shop-pool-row">${shopChips}</div>
          </details>` : ""}
      </div>`;

    wrap.querySelectorAll("[data-hb-cat]").forEach((b) => {
      b.addEventListener("click", () => {
        state.category = b.dataset.hbCat;
        state.page = 1;
        render();
      });
    });
  }

  function renderPager(el, page, totalPages) {
    if (totalPages <= 1) { el.innerHTML = ""; return; }
    el.innerHTML = `
      <button data-page="${page - 1}" ${page <= 1 ? "disabled" : ""}>上一页</button>
      <span>${page} / ${totalPages}</span>
      <button data-page="${page + 1}" ${page >= totalPages ? "disabled" : ""}>下一页</button>`;
    el.querySelectorAll("button").forEach((b) => {
      b.addEventListener("click", () => {
        state.page = parseInt(b.dataset.page, 10);
        render();
        $("catalog").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function renderHeroSelector() {
    const wrap = $("hero-index-wrap");
    if (state.category === "relic" && !state.hero && !state.q && !state.patchOnly && !state.entryId) {
      wrap.innerHTML = `
        <div style="margin-bottom:10px;font-size:13px;color:var(--muted);">
          点击任意英雄进入专属指挥面板与完整纪念品池（<strong style="color:var(--hot)">专属 + 主池共享 + 补充池共享</strong>），绿框为 7020 新英雄，蓝框为第 2 幕新解锁：
        </div>
        <div class="relic-hero-index">
          ${DATA.heroes.map((h) => `
            <button class="hero-tile ${h.tag === "NEW" ? "is-new" : h.tag === "ACT2" ? "is-act2" : ""}" data-pick-hero="${esc(h.slug)}">
              <img class="hero-thumb" src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" decoding="async">
              <div style="min-width:0;">
                <div class="hero-tile-name">
                  <span>${esc(h.cn)}</span>
                  ${h.tag === "NEW" ? '<span class="badge b-new">新</span>' : h.tag === "ACT2" ? '<span class="badge b-act2">2幕</span>' : ""}
                </div>
                <div class="hero-tile-sub">${h.exclusive_relics} 件专属 · 共 ${h.total_relics} 件</div>
              </div>
            </button>
          `).join("")}
        </div>`;
      wrap.querySelectorAll("[data-pick-hero]").forEach((b) => {
        b.addEventListener("click", () => {
          state.hero = b.dataset.pickHero;
          state.page = 1;
          render();
        });
      });
      return true;
    }
    wrap.innerHTML = "";
    return false;
  }

  function render() {
    syncInputs();
    syncURL();
    renderHeroCommandBanner();

    const grid = $("results");
    if (renderHeroSelector()) {
      $("result-meta").textContent = `全部 31 位英雄 · 共 ${DATA.summary.categories.relic} 件纪念品本体（选择英雄或直接输入关键词搜索）`;
      $("result-meta-bottom").textContent = "";
      $("pager-top").innerHTML = "";
      $("pager-bottom").innerHTML = "";
      grid.innerHTML = "";
      return;
    }

    const filtered = getFiltered();

    if (state.category === "relic" && state.hero && !state.entryId) {
      const excl = filtered.filter((e) => e.exclusive && e.hero === state.hero);
      const prim = filtered.filter((e) => !e.exclusive && (e.primary_heroes || []).includes(state.hero));
      const extr = filtered.filter((e) => !e.exclusive && !(e.primary_heroes || []).includes(state.hero));
      $("result-meta").textContent = `共匹配 ${filtered.length} 件纪念品（${excl.length} 专属 · ${prim.length} 主池 · ${extr.length} 补充池）`;
      $("result-meta-bottom").textContent = "";
      $("pager-top").innerHTML = "";
      $("pager-bottom").innerHTML = "";
      let html = "";
      const addG = (t, arr) => {
        if (!arr.length) return;
        html += `<div class="group-banner"><h3>${t} · ${arr.length} 件</h3><span>展开条目查看完整效果、7020 数值变动与配置</span></div>`;
        html += arr.map((e) => renderCard(e)).join("");
      };
      addG("英雄专属", excl);
      addG("主池共享", prim);
      addG("补充池共享", extr);
      grid.innerHTML = html || `<div style="grid-column:1/-1;text-align:center;padding:36px;color:var(--muted);">没有符合条件的纪念品</div>`;
      wireCardActions();
      return;
    }

    if (state.category === "antique" && !state.entryId && filtered.length <= 60) {
      const pool = filtered.filter((e) => e.group === "pool");
      const craft = filtered.filter((e) => e.group === "craftable");
      const other = filtered.filter((e) => e.group === "other");
      $("result-meta").textContent = `共匹配 ${filtered.length} 件古董（英雄池 ${pool.length} · 其他可合成 ${craft.length} · 遗留定义 ${other.length}）`;
      $("result-meta-bottom").textContent = "";
      $("pager-top").innerHTML = "";
      $("pager-bottom").innerHTML = "";
      let html = "";
      const addG = (t, arr) => {
        if (!arr.length) return;
        html += `<div class="group-banner"><h3>${t} · ${arr.length} 件</h3><span>点击展开查看完整配方（带图标小件与子配方）、属性与英雄池</span></div>`;
        html += arr.map((e) => renderCard(e)).join("");
      };
      addG("英雄池古董（活跃可合成）", pool);
      addG("其他可合成古董", craft);
      addG("其他古董定义（非英雄商店池）", other);
      grid.innerHTML = html || `<div style="grid-column:1/-1;text-align:center;padding:36px;color:var(--muted);">没有符合条件的古董</div>`;
      wireCardActions();
      return;
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;
    const start = (state.page - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);

    $("result-meta").textContent = state.entryId
      ? `正在查看单条定位：${state.entryId}（点击「清除筛选」返回全量图鉴）`
      : `共匹配 ${total.toLocaleString()} 条 · 当前显示第 ${total ? start + 1 : 0}–${start + slice.length} 条`;
    $("result-meta-bottom").textContent = total > PAGE_SIZE ? `第 ${state.page} / ${totalPages} 页` : "";
    renderPager($("pager-top"), state.page, totalPages);
    renderPager($("pager-bottom"), state.page, totalPages);

    if (!slice.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:42px;background:var(--panel);border:1px solid var(--line);border-radius:14px;color:var(--muted);">没有找到符合当前筛选条件的条目，试试清空搜索或切换分类。</div>`;
      return;
    }

    grid.innerHTML = slice.map((e) => renderCard(e, Boolean(state.entryId))).join("");
    wireCardActions();
  }

  function wireCardActions() {
    document.querySelectorAll("[data-pin]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const id = btn.dataset.pin;
        if (PINS.has(id)) PINS.delete(id); else PINS.add(id);
        btn.classList.toggle("pinned", PINS.has(id));
        btn.textContent = PINS.has(id) ? "★" : "☆";
        savePins();
      });
    });
    document.querySelectorAll("[data-open-entry]").forEach((a) => {
      a.addEventListener("click", (ev) => {
        ev.preventDefault();
        state.entryId = a.dataset.openEntry;
        state.page = 1;
        render();
        $("catalog").scrollIntoView({ behavior: "smooth" });
      });
    });
    document.querySelectorAll("[data-copy-id]").forEach((b) => {
      b.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(b.dataset.copyId);
          b.textContent = "已复制 ✓";
          setTimeout(() => { b.textContent = "复制"; }, 1200);
        } catch {}
      });
    });
    document.querySelectorAll("[data-jump-antique]").forEach((el) => {
      el.addEventListener("click", () => {
        state.category = "antique";
        state.entryId = el.dataset.jumpAntique;
        state.page = 1;
        render();
        $("catalog").scrollIntoView({ behavior: "smooth" });
      });
    });
    document.querySelectorAll("[data-pick-hero-inline]").forEach((el) => {
      el.addEventListener("click", () => {
        state.hero = el.dataset.pickHeroInline;
        state.entryId = "";
        state.page = 1;
        render();
        $("catalog").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function renderDrawer() {
    const body = $("drawer-body");
    const ids = [...PINS].filter((id) => ENTRY_MAP[id]);
    if (!ids.length) {
      body.innerHTML = `<div style="color:var(--muted);font-size:13px;padding:18px 0;">还没有收藏任何条目。<br/><br/>点击任意古董、纪念品或宝石卡片右上角的 <strong>☆</strong>，即可钉选到这里，并支持 <strong>⚖️ 同屏并排对比</strong>！</div>`;
      return;
    }
    body.innerHTML = ids.map((id) => {
      const e = ENTRY_MAP[id];
      const meta = CAT_META[e.category] || { label: e.category };
      return `
        <div class="drawer-item">
          <div style="display:flex;gap:10px;min-width:0;align-items:center;">
            ${e.icon ? `<img src="${esc(e.icon)}" alt="" style="width:36px;height:36px;border-radius:6px;object-fit:cover;flex-shrink:0;">` : ""}
            <div style="min-width:0;">
              <div style="font-size:11px;color:var(--hot);font-weight:700;">${esc(meta.label)}${e.cost ? ` · ${e.cost.toLocaleString()}g` : ""}</div>
              <div style="font-weight:800;font-size:13.5px;">${esc(e.title)}</div>
              ${e.recipes && e.recipes.length ? `<div style="font-size:11.5px;color:var(--muted);margin-top:2px;">${esc(e.recipes[0].components.map(c => c.cn).join(" + "))}</div>` : ""}
            </div>
          </div>
          <div style="display:flex;gap:5px;flex-shrink:0;">
            <button class="clear-btn" style="padding:3px 7px;font-size:12px;" data-jump="${esc(id)}">查看</button>
            <button class="clear-btn" style="padding:3px 7px;font-size:12px;" data-unpin="${esc(id)}">×</button>
          </div>
        </div>`;
    }).join("");
    body.querySelectorAll("[data-unpin]").forEach((b) => {
      b.addEventListener("click", () => { PINS.delete(b.dataset.unpin); savePins(); render(); });
    });
    body.querySelectorAll("[data-jump]").forEach((b) => {
      b.addEventListener("click", () => {
        const e = ENTRY_MAP[b.dataset.jump];
        state.category = e.category;
        state.entryId = e.id;
        closeDrawer();
        render();
        $("catalog").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function renderCompareModal() {
    const ids = [...PINS].filter((id) => ENTRY_MAP[id]);
    const body = $("compare-body");
    if (!ids.length) {
      body.innerHTML = `<div style="text-align:center;padding:30px;color:var(--muted);">请先点击卡片右上角 ☆ 收藏至少 1~4 个条目再进行同屏对比！</div>`;
      return;
    }
    body.innerHTML = `<div class="compare-grid">${ids.slice(0, 6).map((id) => {
      const e = ENTRY_MAP[id];
      const meta = CAT_META[e.category] || { label: e.category };
      const rec = (e.recipes && e.recipes.length)
        ? `<div style="font-size:12px;color:var(--hot);">配方：${esc(e.recipes[0].components.map(c => c.cn).join(" + ") + (e.recipes[0].scroll_cost ? ` + 卷轴${e.recipes[0].scroll_cost}` : ""))}</div>`
        : "";
      const statLines = (e.stats && e.stats.length)
        ? `<dl class="antique-stats">${e.stats.slice(0, 10).map((s) => `<div class="antique-stat-row"><dt>${esc(s.label)}</dt><dd>${esc(s.val)}</dd></div>`).join("")}</dl>`
        : (e.rows && e.rows.length ? renderStatTable(e.rows) : "");
      return `
        <div class="compare-col">
          <div style="display:flex;align-items:center;gap:10px;">
            ${e.icon ? `<img src="${esc(e.icon)}" alt="" style="width:44px;height:44px;border-radius:8px;object-fit:cover;">` : ""}
            <div>
              <div style="font-size:11px;color:var(--hot);font-weight:700;">${esc(meta.label)}${e.cost ? ` · ${e.cost.toLocaleString()}g` : ""} ${patchBadge(e)}</div>
              <div style="font-weight:800;font-size:15px;">${esc(e.title)}</div>
            </div>
          </div>
          ${rec}
          ${e.desc ? `<div style="font-size:12.5px;color:var(--muted);line-height:1.55;">${esc(e.desc)}</div>` : ""}
          ${renderDiffBox(e)}
          ${statLines}
        </div>`;
    }).join("")}</div>`;
  }

  function updateCalculator() {
    const actIdx = parseInt($("calc-act").value, 10);
    const rolls = parseInt($("calc-rolls").value, 10);
    const disc = parseInt($("calc-disc").value, 10);
    const stage = parseInt($("calc-stage").value, 10);

    $("calc-rolls-val").textContent = `${rolls} 次`;
    $("calc-disc-val").textContent = `${disc}g`;
    $("calc-stage-val").textContent = `第 ${stage} 关`;

    const base = [50, 125, 200][actIdx] || 50;
    const costAt = (n) => Math.max(0, base + 15 * n + 5 * n * n - disc);
    let total = 0;
    for (let i = 0; i < rolls; i++) total += costAt(i);
    const nthCost = costAt(rolls - 1);
    const legPct = (1.0 + 0.2 * (stage - 1)).toFixed(1);

    $("calc-next").textContent = `${nthCost.toLocaleString()}g`;
    $("calc-total").textContent = `${total.toLocaleString()}g`;
    $("calc-leg").textContent = `${legPct}%`;
    $("calc-rare").textContent = `8.0% / 30.0%`;
  }

  function openDrawer() { $("drawer").classList.add("open"); $("drawer-backdrop").classList.add("open"); }
  function closeDrawer() { $("drawer").classList.remove("open"); $("drawer-backdrop").classList.remove("open"); }

  function applyQuick(kind) {
    state.entryId = ""; state.q = ""; state.tier = ""; state.page = 1;
    if (kind === "antique_new") { state.category = "antique"; state.hero = ""; state.patchOnly = true; }
    else if (kind === "event_changed") { state.category = "event"; state.hero = ""; state.patchOnly = true; }
    else if (kind === "elite_new") { state.category = "elite"; state.hero = ""; state.patchOnly = true; }
    else if (kind === "hero_changed") { state.category = "hero"; state.hero = ""; state.patchOnly = true; }
    else if (kind === "bex") { state.category = "relic"; state.hero = "bex"; state.patchOnly = false; }
    else if (kind === "dawnbreaker") { state.category = "relic"; state.hero = "dawnbreaker"; state.patchOnly = false; }
    else if (kind === "gyro") { state.category = "relic"; state.hero = "gyrocopter"; state.patchOnly = false; }
    render();
    navigateTo("catalog", { anchorId: "catalog" });
  }

  async function init() {
    const resp = await fetch("catalog.json" + IMG_VER);
    DATA = await resp.json();

    DATA.heroes.forEach((h) => { HERO_MAP[h.slug] = h; });
    DATA.entries.forEach((e) => {
      ENTRY_MAP[e.id] = e;
      if (e.category === "antique") ANTIQUE_IDS.add(e.id);
      e._search = buildSearchIndex(e);
    });

    const s = DATA.summary, c = s.categories;
    if ($("hero-total-cnt")) $("hero-total-cnt").textContent = s.total.toLocaleString();
    $("st-affixes").textContent = ((c.hero || 0) + (c.souvenir || 0) + (c.item || 0) + (c.eldritch || 0)).toLocaleString();
    $("st-relics").textContent = (c.relic || 0).toLocaleString();
    $("st-antiques").textContent = (c.antique || 0).toLocaleString();
    $("st-events").textContent = ((c.event || 0) + (c.elite || 0)).toLocaleString();
    $("st-diff").textContent = `+${s.patch_new} / ~${s.patch_changed}`;
    $("cta-patch-cnt").textContent = String(s.patch_new + s.patch_changed);
    $("spotlight-list").innerHTML = DATA.meta_7020.recent_changes.slice(0, 3).map((t) => {
      const m = t.match(/^(【[^】]+】)(.*)$/);
      if (m) return `<li><span><strong class="spot-ver">${esc(m[1])}</strong>${esc(m[2])}</span></li>`;
      return `<li><span>${esc(t)}</span></li>`;
    }).join("");

    const hSel = $("hero-select");
    DATA.heroes.forEach((h) => {
      const opt = document.createElement("option");
      opt.value = h.slug;
      const suffix = h.tag === "NEW" ? " [7020新]" : h.tag === "ACT2" ? " [2幕解锁]" : "";
      opt.textContent = `${h.cn}${suffix} (${h.total_relics}纪念品 · ${h.antiques}古董)`;
      hSel.appendChild(opt);
    });

    const catWrap = $("categories");
    catWrap.innerHTML = CAT_ORDER.map((k) => {
      const m = CAT_META[k];
      const cnt = k === "" ? s.total : (c[k] || 0);
      return `<button class="pill" data-cat="${k}" aria-pressed="false" style="--accent:${m.color}">
        <span>${m.sym} ${m.label}</span>
        <span class="pill-cnt">${cnt}</span>
      </button>`;
    }).join("");

    catWrap.querySelectorAll(".pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        state.entryId = "";
        state.page = 1;
        if (!HERO_CATS.has(state.category)) state.hero = "";
        if (!TIER_CATS.has(state.category)) state.tier = "";
        render();
      });
    });

    let qTimer = null;
    $("q").addEventListener("input", () => {
      clearTimeout(qTimer);
      qTimer = setTimeout(() => { state.q = $("q").value; state.entryId = ""; state.page = 1; render(); }, 90);
    });
    $("hero-select").addEventListener("change", () => { state.hero = $("hero-select").value; state.entryId = ""; state.page = 1; render(); });
    $("tier-select").addEventListener("change", () => { state.tier = $("tier-select").value; state.entryId = ""; state.page = 1; render(); });
    $("sort-select").addEventListener("change", () => { state.sort = $("sort-select").value; state.page = 1; render(); });
    $("patch-only").addEventListener("click", () => { state.patchOnly = !state.patchOnly; state.entryId = ""; state.page = 1; render(); });
    $("clear-btn").addEventListener("click", () => {
      Object.assign(state, { category: "", hero: "", tier: "", q: "", patchOnly: false, sort: "patch_first", page: 1, entryId: "" });
      render();
    });

    // Bilingual toggle
    $("toggle-en").addEventListener("click", () => {
      const on = document.body.classList.toggle("show-en");
      $("toggle-en").setAttribute("aria-pressed", on ? "true" : "false");
    });

    // Expand/Collapse all
    $("expand-all-btn").addEventListener("click", () => {
      document.querySelectorAll("#results details.entry").forEach((d) => { d.open = true; });
    });
    $("collapse-all-btn").addEventListener("click", () => {
      document.querySelectorAll("#results details.entry").forEach((d) => { d.open = false; });
    });

    // CTAs & nav
    if ($("cta-patch")) $("cta-patch").addEventListener("click", () => { state.category = ""; state.hero = ""; state.q = ""; state.entryId = ""; state.patchOnly = true; state.page = 1; navigateTo("catalog"); render(); });
    if ($("cta-antiques")) $("cta-antiques").addEventListener("click", () => { state.category = "antique"; state.hero = ""; state.q = ""; state.entryId = ""; state.patchOnly = false; state.page = 1; navigateTo("catalog"); render(); });
    if ($("cta-relics")) $("cta-relics").addEventListener("click", () => { navigateTo("heroes"); });
    if ($("cta-hero-skills")) $("cta-hero-skills").addEventListener("click", () => { state.category = "hero"; state.q = ""; state.entryId = ""; state.patchOnly = false; state.page = 1; navigateTo("catalog"); render(); $("hero-select").focus(); });
    if ($("nav-antiques")) $("nav-antiques").addEventListener("click", (ev) => { ev.preventDefault(); if ($("cta-antiques")) $("cta-antiques").click(); });
    document.querySelectorAll("[data-quick]").forEach((el) => {
      el.addEventListener("click", (ev) => { ev.preventDefault(); applyQuick(el.dataset.quick); });
    });

    // Drawer & Compare Modal
    $("open-tray").addEventListener("click", openDrawer);
    $("close-tray").addEventListener("click", closeDrawer);
    $("drawer-backdrop").addEventListener("click", closeDrawer);
    $("clear-tray").addEventListener("click", () => { PINS.clear(); savePins(); render(); });
    $("open-compare").addEventListener("click", () => {
      closeDrawer();
      renderCompareModal();
      $("compare-backdrop").classList.add("open");
    });
    $("close-compare").addEventListener("click", () => { $("compare-backdrop").classList.remove("open"); });
    $("compare-backdrop").addEventListener("click", (ev) => { if (ev.target === $("compare-backdrop")) $("compare-backdrop").classList.remove("open"); });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        $("compare-backdrop").classList.remove("open");
        if ($("wechat-backdrop")) $("wechat-backdrop").classList.remove("open");
        closeDrawer();
      }
    });

    $("copy-tray").addEventListener("click", async () => {
      const txt = [...PINS].map((id) => {
        const e = ENTRY_MAP[id];
        if (!e) return "";
        const rec = (e.recipes && e.recipes.length) ? ` | 配方: ${e.recipes[0].components.map(c => c.cn).join("+")}` : "";
        return `• [${CAT_META[e.category]?.label || e.category}] ${e.title}${e.cost ? ` (${e.cost}g)` : ""}${rec}`;
      }).filter(Boolean).join("\n");
      if (!txt) return;
      try {
        await navigator.clipboard.writeText(txt);
        $("copy-tray").textContent = "已复制 ✓";
        setTimeout(() => { $("copy-tray").textContent = "复制文本"; }, 1600);
      } catch {}
    });

    // Calculator
    ["calc-act", "calc-rolls", "calc-disc", "calc-stage"].forEach((id) => {
      $(id).addEventListener("input", updateCalculator);
      $(id).addEventListener("change", updateCalculator);
    });
    updateCalculator();

    initHeroHub();
    initShopMatrix();
    initCompBuilder();
    initTierList();
    initLeaderboard();
    initStagesHub();
    initUpgradesSim();
    initBuildPlanner();
    initHomeWidgets();
    initQuickSearch();
    initUpdateMonitor();

    // One-click copy for Steam Friend ID
    document.querySelectorAll("[data-copy-steam]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const sid = btn.dataset.copySteam;
        const hint = btn.querySelector(".steam-copy-hint");
        try {
          await navigator.clipboard.writeText(sid);
          if (hint) {
            hint.textContent = "已复制 ✓";
            setTimeout(() => { hint.textContent = "点击复制"; }, 1800);
          }
        } catch {
          window.prompt("复制 Steam 好友代码：", sid);
        }
      });
    });

    // WeChat Group QR Modal
    document.querySelectorAll("[data-open-wechat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if ($("wechat-backdrop")) $("wechat-backdrop").classList.add("open");
      });
    });
    if ($("close-wechat")) {
      $("close-wechat").addEventListener("click", () => $("wechat-backdrop").classList.remove("open"));
    }
    if ($("wechat-backdrop")) {
      $("wechat-backdrop").addEventListener("click", (ev) => {
        if (ev.target === $("wechat-backdrop")) $("wechat-backdrop").classList.remove("open");
      });
    }
    if ($("close-float-qr") && $("float-qr-dock")) {
      $("close-float-qr").addEventListener("click", () => $("float-qr-dock").classList.add("hidden"));
    }

    // Patch version tabs (#patch-tabs)
    const patchTabs = document.querySelectorAll("[data-patch-tab]");
    const patchPanes = document.querySelectorAll("[data-patch-pane]");
    patchTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.patchTab;
        patchTabs.forEach((b) => {
          const on = b.dataset.patchTab === key;
          b.classList.toggle("active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        patchPanes.forEach((p) => {
          p.classList.toggle("active", p.dataset.patchPane === key);
        });
      });
    });

    // SPA Route Navigation + Compendium Dropdown
    const dropWrap = $("nav-compendium");
    const dropBtn = $("nav-drop-btn");
    if (dropWrap && dropBtn) {
      dropBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const open = dropWrap.classList.toggle("open");
        dropBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      document.addEventListener("click", (ev) => {
        if (!dropWrap.contains(ev.target)) {
          dropWrap.classList.remove("open");
          dropBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    document.querySelectorAll("[data-route]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        ev.preventDefault();
        navigateTo(el.dataset.route);
      });
    });

    document.querySelectorAll("[data-boss-jump]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        ev.preventDefault();
        document.querySelectorAll("[data-boss-jump]").forEach((b) => b.classList.toggle("active", b === el));
        const target = $(el.dataset.bossJump);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    function resolveRouteFromURL() {
      const h = (location.hash || "").replace(/^#\/?/, "").trim();
      const sp = new URLSearchParams(location.search);
      if (sp.get("bp")) return { route: "builder" };
      if (sp.get("hh")) return { route: "heroes" };
      if (sp.get("category") || sp.get("entry") || sp.get("q") || sp.get("patch")) return { route: "catalog" };
      if (VALID_ROUTES.has(h)) return { route: h };
      if (h === "hero-hub") return { route: "heroes" };
      if (h === "comp-builder" || h === "builds") return { route: "comp" };
      if (h === "shop-matrix") return { route: "shop" };
      if (h === "catalog") return { route: "catalog" };
      if (h === "patch7020") return { route: "patch" };
      if (h === "difficulty-guide" || h === "boss-guide" || h === "aghanim-guide") return { route: "boss", anchorId: h };
      return { route: "home" };
    }

    window.addEventListener("hashchange", () => {
      const res = resolveRouteFromURL();
      if (res.route !== currentRoute || res.anchorId) {
        navigateTo(res.route, { skipHash: true, anchorId: res.anchorId });
      }
    });

    readURL();
    savePins();
    const initRes = resolveRouteFromURL();
    navigateTo(initRes.route, { skipHash: true, instant: true, anchorId: initRes.anchorId });
    render();
  }

  // =========================================================================
  // Bidirectional Hero x Item Shop Pool Matrix (#shop-matrix)
  // =========================================================================
  function initShopMatrix() {
    const smData = DATA.shop_matrix;
    if (!smData || !$("sm-item-grid")) return;

    const ITEM_MAP = {};
    smData.items.forEach((it) => { ITEM_MAP[it.id] = it; });
    const COMP_META = smData.comp_meta || {};

    function compInfo(cid) {
      return COMP_META[cid] || ITEM_MAP[cid] || { cn: cid.replace("item_dc_", "").replace("item_", ""), icon: "", cost: 0, recipes: [] };
    }

    function recipePlainText(iid) {
      const m = compInfo(iid);
      if (!m.recipes || !m.recipes.length) return "基础散件（商店直接购买）";
      return m.recipes.map((r) => {
        const parts = r.comps.map((c) => {
          const cm = compInfo(c);
          return `${cm.cn}${cm.cost ? `(${cm.cost}g)` : ""}`;
        });
        if (r.scroll_cost > 0) parts.push(`图纸(${r.scroll_cost}g)`);
        return parts.join(" + ");
      }).join(" 或 ");
    }

    function renderRecipeBox(it) {
      const recs = it.recipes || [];
      const buildsInto = it.builds_into || [];
      const recLines = recs.length
        ? recs.map((r, rIdx) => {
            const compHtml = r.comps.map((cid) => {
              const cm = compInfo(cid);
              const clickable = Boolean(ITEM_MAP[cid]);
              return `<span class="sm-rec-comp ${clickable ? "clickable" : ""}" ${clickable ? `data-sm-jump="${esc(cid)}" title="点击查看「${esc(cm.cn)}」的合成与可用英雄"` : ""}>
                ${cm.icon ? `<img src="${imgUrl(cm.icon)}" alt="" />` : ""}
                <span>${esc(cm.cn)}</span>
                ${cm.cost ? `<span class="sm-rec-cost">${cm.cost.toLocaleString()}g</span>` : ""}
              </span>`;
            }).join(`<span class="sm-rec-plus">+</span>`);

            const scrollHtml = r.scroll_cost > 0
              ? `<span class="sm-rec-plus">+</span><span class="sm-rec-comp sm-rec-scroll"><img src="${imgUrl("art/items/recipe.png")}" alt="" /><span>图纸</span><span class="sm-rec-cost">${r.scroll_cost.toLocaleString()}g</span></span>`
              : `<span class="sm-rec-noscroll">无需图纸</span>`;

            // Sub-recipes for craftable first-level components (deduped)
            const seenSub = new Set();
            const subRows = [];
            r.comps.forEach((cid) => {
              if (seenSub.has(cid)) return;
              seenSub.add(cid);
              const cm = compInfo(cid);
              if (cm.recipes && cm.recipes.length) {
                const sr = cm.recipes[0];
                const sp = sr.comps.map((sc) => {
                  const scm = compInfo(sc);
                  return `<span class="sm-sub-chip">${scm.icon ? `<img src="${imgUrl(scm.icon)}" alt="" />` : ""}${esc(scm.cn)}${scm.cost ? ` <em>${scm.cost}g</em>` : ""}</span>`;
                }).join(`<span class="sm-rec-plus">+</span>`);
                const ssc = sr.scroll_cost > 0 ? `<span class="sm-rec-plus">+</span><span class="sm-sub-chip">图纸 <em>${sr.scroll_cost}g</em></span>` : "";
                subRows.push(`<div class="sm-sub-row"><span class="sm-sub-lead">↳ ${esc(cm.cn)}：</span>${sp}${ssc}</div>`);
              }
            });

            return `
              <div class="sm-rec-line">
                ${recs.length > 1 ? `<span class="sm-rec-alt">路线${rIdx + 1}</span>` : ""}
                <div class="sm-rec-flow">${compHtml}${scrollHtml}</div>
              </div>
              ${subRows.length ? `<div class="sm-sub-wrap">${subRows.join("")}</div>` : ""}
            `;
          }).join("")
        : `<div class="sm-rec-base">基础散件 · 商店直接购买（无需合成）</div>`;

      const intoHtml = buildsInto.length
        ? `<div class="sm-into-row">
            <span class="sm-sub-lead">⬆️ 可合成：</span>
            ${buildsInto.map((bid) => {
              const bm = compInfo(bid);
              return `<button class="sm-into-chip" data-sm-jump="${esc(bid)}">
                ${bm.icon ? `<img src="${imgUrl(bm.icon)}" alt="" />` : ""}
                <span>${esc(bm.cn)}</span>
                ${bm.cost ? `<span class="sm-rec-cost">${bm.cost.toLocaleString()}g</span>` : ""}
              </button>`;
            }).join("")}
          </div>`
        : "";

      return `
        <div class="sm-recipe-box">
          <div class="sm-recipe-head">
            ${it.icon ? `<img src="${imgUrl(it.icon)}" alt="" />` : ""}
            <strong>${esc(it.cn)}</strong>
            <span class="en-inline">${esc(it.en)}</span>
            ${it.cost ? `<span class="sm-recipe-total">总价 ${it.cost.toLocaleString()}g</span>` : ""}
            <span class="sm-recipe-tag">7.42 合成路线</span>
          </div>
          ${recLines}
          ${intoHtml}
        </div>
      `;
    }

    function renderMiniRecipeStrip(it) {
      if (!it.recipes || !it.recipes.length) return "";
      const r0 = it.recipes[0];
      const icons = r0.comps.map((cid) => {
        const cm = compInfo(cid);
        return cm.icon
          ? `<img class="sm-mini-comp" src="${imgUrl(cm.icon)}" alt="${esc(cm.cn)}" title="${esc(cm.cn)}${cm.cost ? ` (${cm.cost}g)` : ""}" />`
          : `<span class="sm-mini-more">${esc(cm.cn)}</span>`;
      }).join(`<span class="sm-mini-plus">+</span>`);
      const sc = r0.scroll_cost > 0 ? `<span class="sm-mini-plus">+</span><span class="sm-mini-scroll" title="图纸 ${r0.scroll_cost}g">📜${r0.scroll_cost}</span>` : "";
      const alt = it.recipes.length > 1 ? `<span class="sm-mini-more">(${it.recipes.length}路线)</span>` : "";
      return `<div class="sm-mini-rec" title="合成：${esc(recipePlainText(it.id))}"><span class="sm-mini-rec-lbl">合成</span>${icons}${sc}${alt}</div>`;
    }

    const smState = {
      mode: "item", // "item" | "hero"
      kind: "all",  // "all" | "item" | "antique" | "component" | "lto"
      q: "",
      selectedItems: ["item_mage_slayer"], // Default highlight a super popular example!
      hero: "gyrocopter",
    };

    const KIND_TABS = [
      { key: "all",       label: "全部装备",       cnt: smData.items.length },
      { key: "item",      label: "⚔️ 商店大件",    cnt: smData.items.filter((x) => x.kind === "item").length },
      { key: "antique",   label: "🏺 可合古董",    cnt: smData.items.filter((x) => x.kind === "antique").length },
      { key: "component", label: "🧩 关键中间件",  cnt: smData.items.filter((x) => x.kind === "component").length },
      { key: "lto",       label: "⚡ 限时特惠全员池", cnt: smData.items.filter((x) => x.lto_global).length },
    ];

    function itemHeroesSet(it) {
      const s = new Set(it.direct_heroes || []);
      Object.keys(it.via_heroes || {}).forEach((h) => s.add(h));
      Object.keys(it.lto_upgrade_heroes || {}).forEach((h) => s.add(h));
      return s;
    }

    function heroItemSourceTags(heroSlug, it) {
      const tags = [];
      if ((it.direct_heroes || []).includes(heroSlug)) {
        if (it.kind === "antique") tags.push(`<span class="sm-src-tag sm-src-antique">古董池</span>`);
        else tags.push(`<span class="sm-src-tag sm-src-direct">商店大件</span>`);
      }
      const viaParents = (it.via_heroes || {})[heroSlug];
      if (viaParents && viaParents.length) {
        const pNames = viaParents.slice(0, 2).map((pid) => ITEM_MAP[pid]?.cn || pid.replace("item_dc_", "").replace("item_", "")).join(" / ");
        const more = viaParents.length > 2 ? ` 等${viaParents.length}件` : "";
        tags.push(`<span class="sm-src-tag sm-src-via">合成 ${esc(pNames)}${more} 刷出</span>`);
      }
      const ltoBase = (it.lto_upgrade_heroes || {})[heroSlug];
      if (ltoBase) {
        const bCn = ITEM_MAP[ltoBase]?.cn || ltoBase;
        tags.push(`<span class="sm-src-tag sm-src-lto">限时 ${esc(bCn)} 升阶</span>`);
      }
      return tags.join("");
    }

    function setMode(mode) {
      smState.mode = mode;
      $("sm-mode-item").classList.toggle("active", mode === "item");
      $("sm-mode-hero").classList.toggle("active", mode === "hero");
      $("sm-mode-item").setAttribute("aria-pressed", mode === "item" ? "true" : "false");
      $("sm-mode-hero").setAttribute("aria-pressed", mode === "hero" ? "true" : "false");
      $("sm-item-view").style.display = mode === "item" ? "" : "none";
      $("sm-hero-view").style.display = mode === "hero" ? "" : "none";
      if (mode === "hero") renderHeroView();
      else renderItemView();
    }

    function renderKindPills() {
      $("sm-kind-pills").innerHTML = KIND_TABS.map((t) => `
        <button class="pill" data-sm-kind="${t.key}" aria-pressed="${smState.kind === t.key ? "true" : "false"}">
          <span>${t.label}</span>
          <span class="pill-cnt">${t.cnt}</span>
        </button>
      `).join("");
      $("sm-kind-pills").querySelectorAll(".pill").forEach((b) => {
        b.addEventListener("click", () => {
          smState.kind = b.dataset.smKind;
          renderItemView();
        });
      });
    }

    function renderSelectionPanel() {
      const panel = $("sm-selection-panel");
      if (!smState.selectedItems.length) {
        panel.innerHTML = "";
        return;
      }
      const selObjs = smState.selectedItems.map((id) => ITEM_MAP[id]).filter(Boolean);
      // Compute hero intersection across all selected items
      let matched = DATA.heroes.map((h) => h.slug);
      selObjs.forEach((it) => {
        const set = itemHeroesSet(it);
        if (it.kind === "lto_only" && set.size === 0) return; // all 31 via LTO
        matched = matched.filter((slug) => set.has(slug));
      });
      // Also compute LTO-inclusive intersection when any selected item is in global LTO pool
      const hasLtoSel = selObjs.some((x) => x.lto_global);
      let ltoMatched = [];
      if (hasLtoSel) {
        ltoMatched = DATA.heroes.map((h) => h.slug);
        selObjs.forEach((it) => {
          if (it.lto_global) return; // reachable by all 31 heroes via LTO
          const set = itemHeroesSet(it);
          ltoMatched = ltoMatched.filter((slug) => set.has(slug));
        });
      }
      const displayHeroes = matched.length ? matched : ltoMatched;
      const usingLtoFallback = !matched.length && ltoMatched.length > 0;
      const singleAllLto = selObjs.length === 1 && selObjs[0].lto_global && selObjs[0].kind !== "lto_only";
      const hasMageSlayer = selObjs.some((x) => x.id === "item_mage_slayer");

      const ltoGlobalNames = selObjs.filter((x) => x.lto_global).map((x) => x.cn);
      const chipsHtml = selObjs.map((it) => `
        <button class="sm-sel-chip" data-sm-unpick="${esc(it.id)}" title="点击移除">
          ${it.icon ? `<img src="${imgUrl(it.icon)}" alt="" />` : ""}
          <span>${esc(it.cn)}</span>
          <span style="opacity:.75;">×</span>
        </button>
      `).join("");

      const heroesHtml = displayHeroes.length
        ? `<div class="sm-match-heroes">${displayHeroes.map((slug) => {
            const h = HERO_MAP[slug];
            if (!h) return "";
            const rows = selObjs.map((it) => {
              const st = heroItemSourceTags(slug, it);
              if (!st && it.lto_global) return selObjs.length > 1
                ? `<div style="font-size:11px;color:var(--muted);margin-top:3px;"><strong>${esc(it.cn)}</strong>：<span class="sm-src-tag sm-src-lto">限时特惠全员可刷</span></div>`
                : `<div class="sm-src-tags"><span class="sm-src-tag sm-src-lto">限时特惠全员可刷</span></div>`;
              return selObjs.length > 1
                ? `<div style="font-size:11px;color:var(--muted);margin-top:3px;"><strong>${esc(it.cn)}</strong>：${st}</div>`
                : `<div class="sm-src-tags">${st}</div>`;
            }).join("");
            return `
              <div class="sm-hero-match-card" data-sm-inspect-hero="${esc(slug)}" title="点击查看 ${esc(h.cn)} 完整商店装备池">
                <img src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" />
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:700;font-size:13px;color:var(--ink);">${esc(h.cn)} <span class="en-inline">${esc(h.en)}</span></div>
                  ${rows}
                </div>
              </div>
            `;
          }).join("")}</div>`
        : `<div style="color:#ff9e9e;font-size:13px;padding:6px 2px;">没有单一英雄的商店池同时包含以上全部 ${selObjs.length} 件装备（可点击上方装备标签移除其中一件再查）。</div>`;

      const recipesHtml = `<div class="sm-recipes-stack">${selObjs.map((it) => renderRecipeBox(it)).join("")}</div>`;
      const reachBadgeText = usingLtoFallback
        ? `常规池 0 位 · ⚡ 含限时特惠 ${ltoMatched.length} / 31 位可组合`
        : singleAllLto
          ? `常规池 ${matched.length} 位 · ⚡ 限时特惠全 31 位可刷`
          : `${matched.length} / 31 位英雄可买`;

      panel.innerHTML = `
        <div class="sm-sel-panel">
          <div class="sm-sel-head">
            <div class="sm-sel-chips">
              <span style="font-size:13px;font-weight:700;color:var(--ink);">已选装备（${selObjs.length}）：</span>
              ${chipsHtml}
              <span class="badge b-new">${reachBadgeText}</span>
            </div>
            <button class="clear-btn" id="sm-unpick-all" style="padding:4px 10px;font-size:12px;">清空选中</button>
          </div>
          ${recipesHtml}
          ${ltoGlobalNames.length ? `<div style="font-size:12px;color:#8ad3ff;">⚡ 提示：<strong>${esc(ltoGlobalNames.join("、"))}</strong> 位于「27 件全局限时特惠池」，<strong>全 31 位英雄</strong>（含斧王、火枪等非常规池英雄）均有概率在商店「限时特惠槽」直接刷出！${usingLtoFallback ? "（下方已自动按「常规池 + 限时特惠」为你列出可组合英雄）" : ""}</div>` : ""}
          ${hasMageSlayer ? `<div style="font-size:12px;color:var(--hot);">⚠️ <strong>7026 热修提示</strong>：终局 Boss 现已不受法师克星逃课减伤影响！但 7026 已将 -40% 法克被动补回<strong>亲王短刀</strong>，在 1~3 幕清法系精英怪依然实用（其余 22 英雄在限时特惠买到猎鹰战刃后仍可跨池点出亲王短刀；打终局 Boss 建议改砸大炮/奥术师护甲）。</div>` : ""}
          ${heroesHtml}
        </div>
      `;

      panel.querySelectorAll("[data-sm-jump]").forEach((el) => {
        el.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const targetId = el.dataset.smJump;
          if (ITEM_MAP[targetId]) {
            smState.selectedItems = [targetId];
            renderItemView();
          }
        });
      });

      panel.querySelectorAll("[data-sm-unpick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          smState.selectedItems = smState.selectedItems.filter((x) => x !== btn.dataset.smUnpick);
          renderItemView();
        });
      });
      if ($("sm-unpick-all")) {
        $("sm-unpick-all").addEventListener("click", () => {
          smState.selectedItems = [];
          renderItemView();
        });
      }
      panel.querySelectorAll("[data-sm-inspect-hero]").forEach((el) => {
        el.addEventListener("click", () => {
          smState.hero = el.dataset.smInspectHero;
          setMode("hero");
        });
      });
    }

    function renderItemView() {
      renderKindPills();
      renderSelectionPanel();

      const q = smState.q.trim().toLowerCase();
      const list = smData.items.filter((it) => {
        if (smState.kind === "item" && it.kind !== "item") return false;
        if (smState.kind === "antique" && it.kind !== "antique") return false;
        if (smState.kind === "component" && it.kind !== "component") return false;
        if (smState.kind === "lto" && !it.lto_global) return false;
        if (q) {
          const hay = `${it.cn} ${it.en} ${it.id}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      $("sm-item-meta").textContent = `显示 ${list.length} / ${smData.items.length} 件可购装备 · 已选中 ${smState.selectedItems.length} 件`;

      const kindBadge = {
        item: `<span class="sm-src-tag sm-src-direct">大件</span>`,
        antique: `<span class="sm-src-tag sm-src-antique">古董</span>`,
        component: `<span class="sm-src-tag sm-src-via">中间件</span>`,
        lto_only: `<span class="sm-src-tag sm-src-lto">仅限时</span>`,
      };

      $("sm-item-grid").innerHTML = list.map((it) => {
        const heroes = [...itemHeroesSet(it)];
        const isSel = smState.selectedItems.includes(it.id);
        const preview = heroes.slice(0, 10).map((slug) => {
          const h = HERO_MAP[slug];
          return h ? `<img class="sm-mini-hero" src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" title="${esc(h.cn)}" />` : "";
        }).join("");
        const more = heroes.length > 10 ? `<span class="sm-mini-more">+${heroes.length - 10}</span>` : "";
        const reachTxt = it.kind === "lto_only"
          ? "全 31 英雄限时特惠"
          : it.lto_global
            ? `常规 ${heroes.length} 位 · 全员限时可刷`
            : `${heroes.length} / 31 英雄`;
        return `
          <div class="sm-item-card ${isSel ? "selected" : ""}" data-sm-toggle="${esc(it.id)}">
            <div class="sm-item-top">
              ${it.icon ? `<img class="sm-item-icon" src="${imgUrl(it.icon)}" alt="${esc(it.cn)}" />` : ""}
              <div style="min-width:0;flex:1;">
                <div class="sm-item-name">${esc(it.cn)} ${calcItemSockets(it.id) > 1 ? `<span class="hh-socket-tag" title="含 ${calcItemSockets(it.id)} 个基础小件（${calcItemSockets(it.id)} 镶孔）">🔩 ${calcItemSockets(it.id)}孔</span>` : ""} <span class="en-inline">${esc(it.en)}</span></div>
                <div class="sm-item-meta">
                  ${kindBadge[it.kind] || ""}
                  ${it.cost ? `<span style="color:var(--tier3);font-weight:700;">${it.cost.toLocaleString()}g</span>` : ""}
                  <span>${reachTxt}</span>
                  ${it.lto_global && it.kind !== "lto_only" ? `<span class="sm-src-tag sm-src-lto">限时全员</span>` : ""}
                </div>
              </div>
            </div>
            ${renderMiniRecipeStrip(it)}
            ${heroes.length ? `<div class="sm-mini-heroes">${preview}${more}</div>` : `<div style="font-size:11.5px;color:#8ad3ff;">⚡ 仅通过限时特惠栏位全员随机刷新</div>`}
          </div>
        `;
      }).join("");

      $("sm-item-grid").querySelectorAll("[data-sm-toggle]").forEach((card) => {
        card.addEventListener("click", () => {
          const id = card.dataset.smToggle;
          if (smState.selectedItems.includes(id)) {
            smState.selectedItems = smState.selectedItems.filter((x) => x !== id);
          } else {
            smState.selectedItems.push(id);
          }
          renderItemView();
        });
      });
    }

    function renderHeroView() {
      $("sm-hero-picker").innerHTML = DATA.heroes.map((h) => `
        <button class="sm-hero-btn ${smState.hero === h.slug ? "active" : ""}" data-sm-h="${esc(h.slug)}">
          <img src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" />
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(h.cn)}</span>
        </button>
      `).join("");
      $("sm-hero-picker").querySelectorAll("[data-sm-h]").forEach((btn) => {
        btn.addEventListener("click", () => {
          smState.hero = btn.dataset.smH;
          renderHeroView();
        });
      });

      const h = HERO_MAP[smState.hero] || DATA.heroes[0];
      if (!h) return;

      // Gather key craftable components reachable by this hero
      const comps = smData.items
        .filter((it) => it.kind === "component" && (it.via_heroes || {})[h.slug])
        .sort((a, b) => (b.cost || 0) - (a.cost || 0));

      const mkItemChip = (id, cn, icon, cost, extra) => `
        <button class="sm-detail-chip" data-sm-jump-item="${esc(id)}" title="合成：${esc(recipePlainText(id))}｜点击查看完整合成路线 & 反查共有英雄">
          ${icon ? `<img src="${imgUrl(icon)}" alt="" />` : ""}
          <span>
            <strong>${esc(cn)}</strong>
            ${cost ? `<span class="sub"> ${cost.toLocaleString()}g</span>` : ""}
            ${extra ? `<span class="sub"> · ${extra}</span>` : ""}
          </span>
        </button>
      `;

      const ltoHtml = (h.lto_upgrades && h.lto_upgrades.length)
        ? `<div>
            <h4 class="sm-hero-sec-title">⚡ 专属限时特惠自动升阶（${h.lto_upgrades.length}）</h4>
            <div class="sm-chip-grid">
              ${h.lto_upgrades.map((u) => mkItemChip(u.upgrade_id, u.upgrade_cn, u.upgrade_icon, 0, `由 ${esc(u.base_cn)} 升阶`)).join("")}
            </div>
          </div>`
        : "";

      const regularIds = new Set([...(h.shop_items || []).map((x) => x.id), ...(h.shop_antiques || []).map((x) => x.id)]);
      const ltoExtra = smData.items
        .filter((it) => it.lto_global && !regularIds.has(it.id))
        .sort((a, b) => (b.cost || 0) - (a.cost || 0));
      const ltoGlobalHtml = ltoExtra.length
        ? `<div>
            <h4 class="sm-hero-sec-title" style="color:#8ad3ff;">🎲 全局限时特惠池也可刷出（${ltoExtra.length} 件 · 全 31 英雄共享）</h4>
            <div class="sm-chip-grid">
              ${ltoExtra.map((x) => mkItemChip(x.id, x.cn, x.icon, x.cost, "限时特惠")).join("")}
            </div>
          </div>`
        : "";

      $("sm-hero-detail").innerHTML = `
        <div class="sm-hero-detail-box">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <img class="hero-banner-img" src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" />
              <div>
                <div style="font-size:17px;font-weight:800;color:var(--ink);">${esc(h.cn)} <span style="font-size:13px;color:var(--dim);font-weight:500;">${esc(h.en)}</span></div>
                <div style="font-size:12.5px;color:var(--muted);margin-top:2px;">
                  商店大件 <strong>${(h.shop_items || []).length}</strong> · 可合古董 <strong>${(h.shop_antiques || []).length}</strong> · 衍生中间件 <strong>${comps.length}</strong>（点击任意装备可反查其他共有英雄）
                </div>
              </div>
            </div>
            <button class="btn-ghost" id="sm-hero-open-catalog" style="padding:6px 12px;font-size:12.5px;">去主图鉴看 ${esc(h.cn)} 全部技能与纪念品 →</button>
          </div>

          <div>
            <h4 class="sm-hero-sec-title">⚔️ 商店成品大件（${(h.shop_items || []).length}）</h4>
            <div class="sm-chip-grid">
              ${(h.shop_items || []).map((x) => mkItemChip(x.id, x.cn, x.icon, x.cost, "")).join("")}
            </div>
          </div>

          <div>
            <h4 class="sm-hero-sec-title">🏺 专属可合古董（${(h.shop_antiques || []).length}）</h4>
            <div class="sm-chip-grid">
              ${(h.shop_antiques || []).map((x) => mkItemChip(x.id, x.cn, x.icon, x.cost, "")).join("")}
            </div>
          </div>

          ${ltoHtml}
          ${ltoGlobalHtml}

          <div>
            <h4 class="sm-hero-sec-title">🧩 随合成路线刷出的关键中间件 / 散件（${comps.length}）</h4>
            <div class="sm-chip-grid">
              ${comps.map((c) => {
                const parents = (c.via_heroes[h.slug] || []).slice(0, 2).map((pid) => ITEM_MAP[pid]?.cn || pid).join("/");
                return mkItemChip(c.id, c.cn, c.icon, c.cost, `→ ${esc(parents)}`);
              }).join("")}
            </div>
          </div>
        </div>
      `;

      $("sm-hero-detail").querySelectorAll("[data-sm-jump-item]").forEach((btn) => {
        btn.addEventListener("click", () => {
          smState.selectedItems = [btn.dataset.smJumpItem];
          smState.kind = "all";
          smState.q = "";
          if ($("sm-q")) $("sm-q").value = "";
          setMode("item");
          $("shop-matrix").scrollIntoView({ behavior: "smooth" });
        });
      });
      if ($("sm-hero-open-catalog")) {
        $("sm-hero-open-catalog").addEventListener("click", () => {
          state.category = "";
          state.hero = h.slug;
          state.entryId = "";
          state.page = 1;
          render();
          $("catalog").scrollIntoView({ behavior: "smooth" });
        });
      }
    }

    // Bind events
    $("sm-mode-item").addEventListener("click", () => setMode("item"));
    $("sm-mode-hero").addEventListener("click", () => setMode("hero"));
    let smTimer = null;
    $("sm-q").addEventListener("input", () => {
      clearTimeout(smTimer);
      smTimer = setTimeout(() => { smState.q = $("sm-q").value; renderItemView(); }, 80);
    });
    $("sm-clear").addEventListener("click", () => {
      smState.q = "";
      smState.kind = "all";
      smState.selectedItems = [];
      $("sm-q").value = "";
      renderItemView();
    });
    document.querySelectorAll("[data-sm-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.smPick;
        if (!smState.selectedItems.includes(id)) smState.selectedItems = [id];
        smState.kind = "all";
        smState.q = "";
        $("sm-q").value = "";
        setMode("item");
      });
    });

    window.__openShopMatrixItem = (id) => {
      if (!ITEM_MAP[id]) return;
      smState.selectedItems = [id];
      smState.kind = "all";
      smState.q = "";
      if ($("sm-q")) $("sm-q").value = "";
      setMode("item");
      navigateTo("shop");
    };

    renderItemView();
  }

  /* ============================================================
     High-Difficulty Interactive 4-Hero Team Comp Builder (难5+ / 疯魔)
     ============================================================ */
  function initCompBuilder() {
    if (!$("comp-builder") || !DATA.shop_matrix) return;

    const ITEM_MAP = {};
    DATA.shop_matrix.items.forEach((it) => { ITEM_MAP[it.id] = it; });

    const heroCanBuy = (slug, itemId) => {
      const it = ITEM_MAP[itemId];
      if (!it) return false;
      if (it.lto_global) return true;
      if ((it.direct_heroes || []).includes(slug)) return true;
      if (it.via_heroes && it.via_heroes[slug]) return true;
      if (it.lto_upgrade_heroes && it.lto_upgrade_heroes[slug]) return true;
      return false;
    };

    const MAGE_SLAYER_HEROES = new Set(Object.keys(ITEM_MAP.item_mage_slayer?.via_heroes || {}));
    const ARCANIST_HEROES = new Set(ITEM_MAP.item_dc_arcanists_armor?.direct_heroes || []);

    // Verified per-hero high-difficulty build profiles (100% matched to catalog.json shop & relic pools)
    const HERO_GUIDES = {
      mars: {
        shortTag: "🔥 大招庆功宴叠攻+回血核心（7028小削仍强）",
        souvenirs: ["大角斗场", "全面谴戒", "军团战旗"],
        items: ["item_ultimate_scepter", "item_wind_waker", "item_octarine_core", "item_dc_quickening_charm", "item_black_king_bar", "item_dc_arcanists_armor"],
        gems: "【A 杖必出】7028 移除了「大角斗场」传说石 +1 盾墙，现在优先拿「大角斗场 +1/+2s 持续」+「热血竞技场冷却 / 庆功宴击杀加攻回血」+「风之杖 额外充能 +1」。",
        tips: "虽然 7028 大招冷却 +5s（55/50/45s）且大角斗场不能叠 3 墙，但出 A 杖后竞技场内每死 1 个敌人全队 100% 共享回复 20% 血蓝 + 无限叠加 +25% 攻击力依然是全游第一爆发/容错引擎！（注意 7028 明确队长可穿墙不被击退，靠玲珑心拉满大招覆盖率。）"
      },
      lina: {
        shortTag: "💥 远程核弹炮台 · 难8实测33.8万Boss伤",
        souvenirs: ["隐燃之魂", "最亮核心", "龙翼"],
        items: ["item_greater_crit", "item_dc_ballista", "item_satanic", "item_hurricane_pike", "item_wind_waker", "item_treads_of_ermacor"],
        gems: "【7026 单人自养】不能给队友敲装备后，莉娜自己攒钱把所有「装备基础属性 +%」宝石集中砸到大炮上；弩炮与撒旦镶「物品额外充能 +1」（停在传说即可，勿升远古）。",
        tips: "吃玛尔斯「庆功宴」收益最高的顶级炮台！进 Boss 房先站进玛尔斯竞技场，趁清小怪瞬间叠满炽魂 + 多层庆功宴百分比攻击力，再对着科里奥克奇/真身倾泻大炮暴击；真身双倍滚轮逼近时直接大吹风自保或大推推拉身位。"
      },
      gyrocopter: {
        shortTag: "✈️ 7028升格守卫之眼+金箍棒 · 全屏顶级炮台",
        souvenirs: ["火箭装置", "燃油阵列", "僚机徽章"],
        items: ["item_greater_crit", "item_dc_vindicators_axe", "item_watchers_gaze", "item_monkey_king_bar", "item_satanic", "item_wind_waker"],
        gems: "【7028 自养】基础属性宝石全砸代达罗斯之殇（大炮）或正义之斧；7028 黯灭直接升格为专属古董「守卫之眼」（破 Boss 65 护甲神器！），7026 还新加金箍棒。",
        tips: "高射火炮全屏 AOE 清小怪极快，完美触发玛尔斯竞技场「庆功宴」叠攻！7026+7028 连续补强金箍棒与守卫之眼，单人自养打难 8~10 破甲火力拉满。"
      },
      sniper: {
        shortTag: "🎯 超远射程炮台 · 弹鼓无脑站撸",
        souvenirs: ["弹鼓", "短管枪筒", "高射炮弹"],
        items: ["item_greater_crit", "item_dc_ballista", "item_satanic", "item_hurricane_pike", "item_wind_waker", "item_black_king_bar"],
        gems: "【7026 自养】基础属性宝石集中砸代达罗斯之殇（大炮）；弩炮/大吹风补「物品额外充能 +1」（停在传说即可）；技能石优先瞄准攻速与爆头伤害。",
        tips: "超远攻击距离让他在玛尔斯盾墙后方极其安逸地输出，开「弹鼓」叠满攻速后配合玛尔斯大招杀怪加攻，Boss 血条融化极快；注意留大推推与大吹风躲真身贴脸滚轮与紫线。"
      },
      windrunner: {
        shortTag: "🌪️ 全局风行闪避光环 · 高攻速远程炮台",
        souvenirs: ["散射棱镜", "带刃箭羽", "晴风细绳"],
        items: ["item_greater_crit", "item_dc_ballista", "item_hurricane_pike", "item_wind_waker", "item_octarine_core", "item_dc_princes_knife"],
        gems: "【7026 自养】基础属性宝石全砸大炮；副堆集中火力冷却/伤害与大吹风额外充能 +1。前 3 幕可顺手合亲王短刀（7026 含变羊+法克被动）控精英怪，打 Boss 主靠大炮爆发。",
        tips: "「带刃箭羽」把风行变成全队全局闪避光环大幅拉高容错，集中火力极速点射配合玛尔斯「庆功宴」叠攻或双炮台速推都极其强力。"
      },
      muerta: {
        shortTag: "👻 7026单带之王 · 越界无视物免暴力融Boss",
        souvenirs: ["越界行者之衣", "神枪手燧发枪", "无休之弹"],
        items: ["item_greater_crit", "item_mjollnir", "item_dc_ballista", "item_hurricane_pike", "item_wind_waker", "item_octarine_core"],
        gems: "【7026 野排神核】基础属性宝石全砸大炮/大雷锤；技能石主拿神枪在手触发率、越界持续时间与冷却缩减。前 3 幕缺控可补亲王短刀，Boss 战纯靠越界暴力融化！",
        tips: "单人自养打 Boss 速度最快的远程大核之一！开越界自带飞行移速躲地形和滚轮极强；站在玛尔斯大招里清完小怪直接延长越界时间 + 叠满庆功宴攻击力。"
      },
      snapfire: {
        shortTag: "🔥 散射铁手炮台 · 饼干救队友+高爆清场",
        souvenirs: ["散射铁手", "翻糖饼干", "自动火炮"],
        items: ["item_greater_crit", "item_dc_ballista", "item_satanic", "item_hurricane_pike", "item_wind_waker", "item_black_king_bar"],
        gems: "【7026 自养】基础属性宝石全砸大炮；霹雳铁手次数宝石优先度极高；补大吹风额外充能 +1。",
        tips: "拿「散射铁手」后普攻同时轰 3 个目标，配合玛尔斯大招清怪叠攻速度极快；「翻糖饼干」还能在危急时刻把队友顶出滚轮轨道并回血。"
      },
      mirana: {
        shortTag: "🌙 团队隐身魔抗+高机动远程物理炮台",
        souvenirs: ["旭日箭袋", "月行者鞍座", "唤星者之视"],
        items: ["item_greater_crit", "item_dc_ballista", "item_satanic", "item_hurricane_pike", "item_wind_waker", "item_butterfly"],
        gems: "【7026 自养】大炮主吃基础属性宝石；跳跃充能与星落冷却石提升机动与清杂效率。",
        tips: "「月行者鞍座」落地给周围队友套隐身 +20% 魔抗，本身高机动极难死；7026 零法克环境下不再受商店无原版法克限制，安心自养大炮和弩炮站桩输出即可。"
      },
      axe: {
        shortTag: "🪓 难8实测最硬前排 · 仅3死吃10.7万伤",
        souvenirs: ["血腥战旗", "血腥浓汤", "狂暴旋翼"],
        items: ["item_pipe", "item_consecrated_wraps", "item_dc_paladin_sword", "item_arcane_blink", "item_dc_arcanists_armor", "item_treads_of_ermacor"],
        gems: "优先给奥术师护甲/洞察烟斗镶「物品额外充能 +1」与「主动技能 +25%」；技能石优先狂战士之吼护甲/持续时间与反击螺旋。",
        tips: "顶在炮台最前面用「血腥战旗」7秒持续嘲讽锁死所有精英怪与木偶小兵，直接帮队友拉进玛尔斯竞技场收割！「血腥浓汤」还能把吸血共享给 600 码内队友，全局稳如泰山。"
      },
      shredder: {
        shortTag: "🪚 活性护甲铁人 · 锯链给队友套满盾",
        souvenirs: ["生命锯链", "带刺护板", "扭曲锯刃"],
        items: ["item_dc_arcanists_armor", "item_shivas_guard", "item_octarine_core", "item_wind_waker", "item_guardian_greaves", "item_bloodstone"],
        gems: "奥术师护甲优先镶「物品额外充能 +1」+「主动强化」；技能石堆活性护甲上限与飞轮纯粹伤害。",
        tips: "既是最硬的常规肉盾，又能商店直出奥术师护甲！拿「生命锯链」直接钩炮台队友，瞬间把满层活性护甲 + 高额护盾套在炮台身上，高难防暴毙神技。"
      },
      legion_commander: {
        shortTag: "⚔️ 强攻驱散+奥术甲前排 · 友军共享勇气反击",
        souvenirs: ["石堂城护手", "焚火烙印", "古铜军团徽章"],
        items: ["item_dc_arcanists_armor", "item_assault", "item_satanic", "item_black_king_bar", "item_dc_paladin_sword", "item_ristuls_devotion"],
        gems: "奥术师护甲镶「物品额外充能 +1」；强攻冷却与攻速/生命恢复宝石拉满。",
        tips: "强攻自带强驱散（瞬间解精英怪控制/减益）和高额攻速回血，完美奶炮台；「石堂城护手」让全队攻击都有概率触发勇气之霎反击，兼顾前排坦度与团队增伤。"
      },
      dawnbreaker: {
        shortTag: "☀️ 7026+7028二连大加强 · 魔免+降蓝耗+守卫之眼",
        souvenirs: ["脉冲星爆", "闪光重锤", "太阳能电池"],
        items: ["item_dc_arcanists_armor", "item_watchers_gaze", "item_assault", "item_guardian_greaves", "item_satanic", "item_monkey_king_bar"],
        gems: "秘术师铠甲镶「额外充能 +1（停传说）」+「主动强化（30~105%）」；「脉冲星爆」飞锤数 +2/+4 宝石必拿！",
        tips: "7026+7028 最大赢家！大招引导全程减益免疫、全技能大幅降蓝耗（星破天惊90/锤子80~110/大招125~225），7028 还把黯灭直接升格为「守卫之眼」破 Boss 65 护甲，兼顾最硬前排、奶盾与破甲！"
      },
      spirit_breaker: {
        shortTag: "🐂 奥术甲强控前排 · 无限连环重击+亲王短刀",
        souvenirs: ["沉重骰子", "位面转移护手", "统帅华服"],
        items: ["item_dc_arcanists_armor", "item_octarine_core", "item_wind_waker", "item_shivas_guard", "item_black_king_bar", "item_dc_princes_knife"],
        gems: "【7026 推荐】主给奥术师护甲镶「物品额外充能 +1（传说）」+「主动强化（30~105%）」；前 3 幕可顺带出亲王短刀群体变羊+法克控精英怪。",
        tips: "极度灵活的功能前排！冲锋打断精英怪关键施法，「位面转移护手」大招后 6 秒虚无仍能普攻安全清怪，还能直出奥术师护甲扛起全队防线。"
      },
      largo: {
        shortTag: "🐸 难8实测12万治疗核盾 · 7026主动宝石再加强",
        souvenirs: ["无底食道", "跺脚节拍器", "绝唱乐谱"],
        items: ["item_dc_arcanists_armor", "item_ristuls_devotion", "item_guardian_greaves", "item_wind_waker", "item_octarine_core", "item_shivas_guard"],
        gems: "【7026 再加强！】奥术师护甲自己镶嵌「物品额外充能 +1（传说即可，实测最多生效 2 层勿升远古）」+「物品主动强化（7026 已涨至 30/55/80/105%!）」，两层群盾更厚！",
        tips: "前期靠「无底食道」吃怪叠永久力量与护盾极其能抗，带队稳渡 1~2 幕；打 Boss 时全程跟紧炮台，卡着木偶王放双倍滚轮/全屏魔法弹幕前 1 秒连拍双层奥术师护甲 + 瑞斯图尔的奉献，团队几乎不掉血。"
      },
      oracle: {
        shortTag: "🔮 7028全面大加强 · 900码反伤+短CD气运+秘术甲",
        souvenirs: ["命运纺织者的丝线", "织焰者的火花", "命运之轮"],
        items: ["item_dc_arcanists_armor", "item_guardian_greaves", "item_wind_waker", "item_octarine_core", "item_shivas_guard", "item_pipe"],
        gems: "秘术师铠甲优先镶「额外充能 +1（停传说，且与队友错峰开不叠加）」+「主动强化（30~105%）」；7028 丝线反伤石涨至 150%、火花石涨至 40%！",
        tips: "7028 大幅强化！气运之末 CD 降为 9/8/7/6s，「命运纺织者的丝线」反伤范围扩至 900 码、「织焰者的火花」触发威力升至 90%、「命运之轮」暴击 35%（爆伤石 +200%），又能直出秘术师铠甲+苍洋魔杖保核！"
      },
      dazzle: {
        shortTag: "💜 薄葬防暴毙+全体护盾 · 直出奥术师护甲",
        souvenirs: ["掘墓人斗篷", "德尊护符", "虚无徽记"],
        items: ["item_dc_arcanists_armor", "item_guardian_greaves", "item_wind_waker", "item_octarine_core", "item_hurricane_pike", "item_pipe"],
        gems: "奥术师护甲镶「物品额外充能 +1」；技能石拉满薄葬冷却/范围与暗影波减甲治疗。",
        tips: "薄葬+「掘墓人斗篷」（薄葬期间杀怪回血）与玛尔斯大招清怪配合天衣无缝！暗影波顺带削减 Boss 护甲，大幅放大物理炮台的大炮暴击伤害。"
      },
      keeper_of_the_light: {
        shortTag: "💡 查克拉减CD加速玛尔斯大招 · 直出奥术甲",
        souvenirs: ["念珠", "神圣法衣", "巫师法杖"],
        items: ["item_dc_arcanists_armor", "item_octarine_core", "item_wind_waker", "item_guardian_greaves", "item_shivas_guard", "item_dc_spell_prism"],
        gems: "奥术师护甲镶「物品额外充能 +1」；查克拉减 CD 与致盲之光护盾词条拉满。",
        tips: "「念珠」让查克拉魔法一次给 2 个队友疯狂刷冷却+回蓝——直接让玛尔斯大招、炮台技能和自己奥术师护甲转得飞快，「神圣法衣」致盲还顺带套群盾！"
      },
      crystal_maiden: {
        shortTag: "❄️ 全图套盾+全队回蓝光环 · 直出奥术甲",
        souvenirs: ["霜冻吊坠", "微型冰屋", "北极外套"],
        items: ["item_dc_arcanists_armor", "item_wind_waker", "item_black_king_bar", "item_octarine_core", "item_guardian_greaves", "item_shivas_guard"],
        gems: "奥术师护甲镶「物品额外充能 +1」；冰霜新星全图套盾半径/冷却宝石优先。",
        tips: "「霜冻吊坠」实现全图冰霜新星给队友无缝套冰盾，「微型冰屋」可对队友放回血冰封，配合奥术师护甲双盾保炮台非常舒适。"
      },
      bex: {
        shortTag: "🐙 7028升格朱红长袍 · 尖啸40%双吸血+秘术甲",
        souvenirs: ["诅咒口哨", "鲸吞宝珠", "繁殖裹布"],
        items: ["item_dc_arcanists_armor", "item_dc_vermillion_robe", "item_guardian_greaves", "item_octarine_core", "item_wind_waker", "item_ristuls_devotion"],
        gems: "秘术师铠甲镶「额外充能 +1（停传说）」+「主动强化（30~105%）」；尖啸治疗/吸血与大招持续时间宝石优先。",
        tips: "顶级新辅助！拿「诅咒口哨」后尖啸直接给队友群奶 + 40% 双吸血；7028 辉耀直接升格为「朱红长袍」（25% 闪避+主动全格挡普攻），直出秘术师铠甲+大鞋稳如泰山。"
      },
      hoodwink: {
        shortTag: "🐿️ 满屏种树控场副核 · 亲王短刀清精英专家",
        souvenirs: ["种子连发器", "强盗之网", "针叶铁蒺藜"],
        items: ["item_greater_crit", "item_dc_ballista", "item_wind_waker", "item_octarine_core", "item_guardian_greaves", "item_dc_princes_knife"],
        gems: "【7026 自养】基础属性宝石给大炮；副堆爆栗弹跳次数与网冷却。前 3 幕出亲王短刀（7026 补回法克被动+群变羊）弹射清法系精英极强，打 Boss 主打输出与大鞋救场。",
        tips: "「种子连发器」普攻自动弹爆栗清场极其丝滑，还能顺带出卫士胫甲与大吹风，兼具控场、清杂与副核爆发。"
      },
      arc_warden: {
        shortTag: "⚡ 7028史诗加强(分身+6s/泡泡+50) · 顶级双倍大核",
        souvenirs: ["调谐核心", "双倍泡泡", "爆火幽魂"],
        items: ["item_greater_crit", "item_dc_ballista", "item_watchers_gaze", "item_hurricane_pike", "item_wind_waker", "item_satanic"],
        gems: "【7028 大加强】「调谐核心」分身额外持续由 +3s 翻倍至 +6s！基础属性宝石全砸大炮/守卫之眼，分身 100% 继承装备与强化宝石，自养收益直接翻倍！",
        tips: "7028 全线暴涨！「双倍泡泡」基础 +50 攻/+50 攻距且两层磁场攻速叠加，本体和超长持续分身双倍罩住队友炮台+双倍开大吹风/撒旦，7028 单人自养天花板之一！"
      },
      marci: {
        shortTag: "🥊 奥术甲全能副核 · 团队175%共享护盾",
        souvenirs: ["皇家护卫肩带", "风暴束衣", "弹跳之靴"],
        items: ["item_dc_arcanists_armor", "item_black_king_bar", "item_satanic", "item_greater_crit", "item_wind_waker", "item_dc_princes_knife"],
        gems: "【7026 自养】奥术师护甲上「额外充能 +1」+「主动强化（30~105%）」；输出装主喂大炮基础属性宝石。",
        tips: "「皇家护卫肩带」把护卫术变成 400 码团队光环（175% 护盾共享 + 友军打队长自动续盾）！兼具高爆发、团队大盾与奥术甲，顶级万能拼图。"
      },
      void_spirit: {
        shortTag: "🌀 7026史诗加强(3~5连分裂) + 全队异化躲滚轮",
        souvenirs: ["跨维度之刃", "裂隙急救包", "回荡手套"],
        items: ["item_greater_crit", "item_octarine_core", "item_wind_waker", "item_satanic", "item_black_king_bar", "item_dc_princes_knife"],
        gems: "【7026 大加强】「跨维度之刃」基础由 1→3 次分裂攻击，专属宝石再 +1/+2 次（最高 5 连分裂！）必拿！大炮吃基础属性宝石。",
        tips: "7026 清场能力暴涨！同时「裂隙急救包」异化能直接把周围甚至远处队友拉进 1.5 秒无敌灵扉并传送+治疗，木偶王真身双倍滚轮时一键全队躲避！"
      },
      kez: {
        shortTag: "🦅 极速连斩大核 · 全伤招架+团队渡鸦隐身",
        souvenirs: ["能手之爪", "隼影护符", "共鸣打刀"],
        items: ["item_greater_crit", "item_satanic", "item_black_king_bar", "item_wind_waker", "item_butterfly", "item_dc_princes_knife"],
        gems: "【7026 自养】基础属性宝石集中砸大炮，技能石堆猛禽之舞与渡鸦冷却。",
        tips: "「能手之爪」全类型伤害招架+50%吸血让他近战极其耐打，「隼影护符」把渡鸦之纱加成扩散给全队，极速连斩自养爆发极强。"
      },
      troll_warlord: {
        shortTag: "🪓 7026单人自养战神 · 免死站撸劈死Boss",
        souvenirs: ["迷幻盐", "狂暴乐队", "狂战士器具"],
        items: ["item_greater_crit", "item_satanic", "item_dc_ballista", "item_black_king_bar", "item_wind_waker", "item_butterfly"],
        gems: "【7026 单带首选】基础属性宝石集中砸代达罗斯之殇；战斗专注持续时间与热血战魂层数宝石优先。",
        tips: "「迷幻盐」大招期间杀人疯狂续时间（最高 +200%），全程免死站撸，是不靠法克也能单人自养融化 Boss 的天花板；切远程吃玛尔斯「庆功宴」叠攻更离谱。"
      },
      ursa: {
        shortTag: "🐻 怒意狂击叠伤怪物 · 激怒80%减伤硬扛Boss",
        souvenirs: ["熊童军肩带", "横行之爪", "利爪撕碎者"],
        items: ["item_greater_crit", "item_satanic", "item_black_king_bar", "item_wind_waker", "item_butterfly", "item_skadi"],
        gems: "【7026 自养】激怒冷却/持续与怒意狂击伤害宝石拉满，大炮吃基础属性宝石。",
        tips: "「熊童军肩带」召唤 3 只无敌小熊疯狂帮叠怒意狂击，配合自身激怒高额减伤 + 队友奥术师护甲兜底，开大贴脸几秒融化木偶王。"
      },
      kunkka: {
        shortTag: "⚓ 幽灵船全队45%延迟减伤 · 团战容错副轴",
        souvenirs: ["小船", "船长舵轮", "铁帆弯刀"],
        items: ["item_greater_crit", "item_satanic", "item_shivas_guard", "item_octarine_core", "item_wind_waker", "item_assault"],
        gems: "幽灵船冷却/减伤与水刀伤害宝石优先，补大吹风额外充能。",
        tips: "若不想玩玛尔斯，船长「小船」每发洪流都能顺带给全队套朗姆酒延迟减伤，清杂与团战防秒杀能力极强（但爆发上限仍不及玛尔斯庆功宴）。"
      },
      dark_seer: {
        shortTag: "🟣 真空聚怪+复制墙+奔腾回血 · 直出奥术甲",
        souvenirs: ["达玛瑞克斯的腰带", "量子指套", "袖珍镜"],
        items: ["item_dc_arcanists_armor", "item_guardian_greaves", "item_shivas_guard", "item_octarine_core", "item_wind_waker", "item_pipe"],
        gems: "奥术师护甲镶「物品额外充能 +1」；真空半径/冷却与离子外壳宝石优先。",
        tips: "真空聚怪配合炮台 AOE 或玛尔斯大招极其爽快，「达玛瑞克斯的腰带」套奔腾跑路直接狂回血，还能直出奥术师护甲撑起全队防线。"
      }
    };

    const ARCHETYPES = {
      mars_turret: {
        id: "mars_turret",
        name: "7026热修首选 · 零法克玛尔斯炮台护甲流（单人自养版）",
        bannerTitle: "🛡️ 【7026 热修版本答案】为什么玛尔斯 + 炮台 + 奥术护甲是当前高难最稳解法？",
        bannerDesc:
          "<strong>12-11（7026）热修已禁止向队友传递/代敲装备</strong>，且玩家实测终局 Boss 法克减伤已受限制！而这套 <strong>零法克·单人自养硬顶流</strong> 反而吃到了 7026 红利（<strong>物品主动强化宝石涨至 30~105%</strong>，奥术师护甲群盾更厚！）：核心锁死 <strong>玛尔斯（4200g A 杖 100% 自带，不用抽！+ 纪念品「大角斗场」）</strong>，大招「热血竞技场」内<strong>每阵亡 1 个敌人</strong>，场内全体友军 100% 共享回复 <strong>20% 最大血蓝</strong> + <strong>无限叠加 +25% 攻击力</strong>，让自养大炮的炮台照样打出核弹爆发+高容错，辅以双充能奥术师护甲硬顶真身！",
        pills: [
          { text: "🔥 7026 单人自养首选 · 不吃法克", cls: "ok" },
          { text: "⚔️ 玛尔斯 A 杖：杀怪全队 +25% 攻(可叠) + 20% 血蓝", cls: "" },
          { text: "🛡️ 7026 主动石涨至 30~105% · 奥术甲停传说充能+1即可", cls: "ok" },
          { text: "☀️ 破晓辰星 7026 大招魔免+双倍层数成顶级前排平替", cls: "" }
        ],
        presets: [
          { label: "🏆 难8实测原班（玛尔斯+莉娜+斧王+朗戈）", team: ["mars", "lina", "axe", "largo"] },
          { label: "☀️ 7026加强版（玛尔斯+直升机+破晓+朗戈）", team: ["mars", "gyrocopter", "dawnbreaker", "largo"] },
          { label: "🎯 远程稳推版（玛尔斯+狙击手+伐木机+神谕）", team: ["mars", "sniper", "shredder", "oracle"] }
        ],
        slots: [
          {
            role: "位 1 · 核心引擎（大招叠攻+回血）",
            hint: "强烈首选玛尔斯（4200g A 杖 100% 自带「庆功宴」杀怪加攻+回血，无需靠运气抽！）；7026 破晓辰星史诗加强后也是顶级平替。",
            primary: ["mars"],
            alts: ["dawnbreaker", "kunkka", "dark_seer"]
          },
          {
            role: "位 2 · 远程核弹炮台（自养大炮吃叠攻）",
            hint: "7026 禁止队友代敲后，炮台自己攒钱把基础属性宝石全砸大炮，站玛尔斯竞技场内杀小怪叠加海量攻击力压崩 Boss。",
            primary: ["lina", "gyrocopter", "sniper"],
            alts: ["windrunner", "muerta", "snapfire", "mirana", "troll_warlord"]
          },
          {
            role: "位 3 · 前排硬肉（拉仇恨/聚怪进圈）",
            hint: "顶在炮台前方嘲讽锁怪、吃精英爆发，把小怪聚进玛尔斯大招给炮台当叠攻充电宝；7026 破晓辰星大招魔免+双倍层数极强！",
            primary: ["axe", "dawnbreaker", "shredder"],
            alts: ["legion_commander", "spirit_breaker", "marci", "kunkka"]
          },
          {
            role: "位 4 · 前期辅 / 奥术师护甲核盾",
            hint: "以下全部英雄商店均可直出【奥术师护甲 (8,250g)】！7026 主动强化石涨至 30~105%，自己镶「额外充能 +1（传说即可）」+「主动强化」硬顶真身！",
            primary: ["largo", "oracle", "bex"],
            alts: ["dazzle", "keeper_of_the_light", "crystal_maiden", "dark_seer"]
          }
        ],
        phases: [
          {
            title: "① 7026 单人自养发育与宝石避坑",
            text: "7026 禁止把装备扔给队友代敲后，四个人各自管好自己的核心装：2 号位炮台把刷到的「装备基础属性 +%」全砸自己大炮；4 号位辅助自己给奥术师护甲镶「额外充能 +1」+「主动强化（已涨至 30~105%）」；⚠️避坑：额外充能最多只生效 2 层，停在传说 +1 即可，别花钱升远古 +2！"
          },
          {
            title: "② 终局战 1：科里奥克奇一阶段",
            text: "玛尔斯第一时间开 A 杖竞技场把 Boss 与刷出的小怪一起框住——炮台站进圈内顺手清掉小怪，立刻触发多层「庆功宴」（每次杀怪全队 +25% 攻击力 & 回 20% 血蓝），哪怕单人自养大炮伤害也直接翻倍！4 号位卡 Boss 弹幕开第 1 层奥术师护甲保炮台站桩速压。"
          },
          {
            title: "③ 终局战 2：木偶王真身狂暴（THE ENCORE）",
            text: "二阶段双倍金色滚轮 + 紫线无视 BKB！先拍第 1 层奥术师护甲抗前排爆发 → 滚轮贴脸开【风之杖】飞天硬穿 → 落地接第 2 层奥术师护甲 + 玛尔斯大招杀怪回血叠攻；若队友被关箱子，箱子破开钻出带装备的小兵必须第一时间集火打死拿回装备！"
          }
        ]
      },
      pub_double_dps: {
        id: "pub_double_dps",
        name: "7026新解 · 双炮台 + 破晓/双盾暴力速推流（野排自养）",
        bannerTitle: "⚔️ 【7026 野排/无玛尔斯解法】法克失效+禁传装后，靠双核自养爆发 + 双奥术甲照样速推！",
        bannerDesc:
          "7026 禁止传装代敲且终局 Boss 不吃法克减伤后，野排很难凑齐极品配合——这套<strong>双暴力自养核 + 7026 史诗加强破晓辰星 + 双奥术师护甲</strong>专为野排/散排打造：<strong>两个输出各自把基础属性砸满大炮/越界/迷幻盐</strong>，前排与辅助各出 1 件<strong>奥术师护甲（7026 主动石涨至 30~105%！）</strong>轮流套盾，哪怕没有玛尔斯也能靠极速压血线 + 全员吹风 BKB 稳穿难 5~8！<em>（注：亲王短刀 7026 虽补回法克被动，仅建议 1~3 幕打法系精英怪过渡，打终局 Boss 务必优先大炮与保命件！）</em>",
        pills: [
          { text: "💥 双核各自养大炮 · 野排零依赖传装", cls: "ok" },
          { text: "☀️ 破晓辰星 7026 大招魔免+双倍层数+金箍棒", cls: "" },
          { text: "🛡️ 前排+辅助双奥术师护甲（主动石30~105%）", cls: "ok" },
          { text: "⚠️ 终局 Boss 不吃法克 · 亲王短刀仅前期过渡", cls: "" }
        ],
        presets: [
          { label: "⚔️ 野排双核王（琼英碧灵+巨魔+破晓+朗戈）", team: ["muerta", "troll_warlord", "dawnbreaker", "largo"] },
          { label: "✈️ 7026加强版（矮人直升机+虚无之灵+破晓+神谕）", team: ["gyrocopter", "void_spirit", "dawnbreaker", "oracle"] },
          { label: "🏹 超远暴力推（莉娜+狙击手+伐木机+贝格至友）", team: ["lina", "sniper", "shredder", "bex"] }
        ],
        slots: [
          {
            role: "位 1 · 单带大核（7026 自养爆发王）",
            hint: "选自身数值够暴力、不吃队友养就能独立打穿 Boss 的大核（奶绿/巨魔/莉娜/直升机/狙击手）。",
            primary: ["muerta", "troll_warlord", "lina", "gyrocopter"],
            alts: ["sniper", "windrunner", "arc_warden", "ursa"]
          },
          {
            role: "位 2 · 副核爆发 / 清场功能位",
            hint: "补足第二套独立 Boss 火力或极速清杂（7026 虚无之灵跨维度之刃 3~5 连分裂大加强，且急救包能全队躲滚轮！）。",
            primary: ["void_spirit", "lina", "sniper", "gyrocopter"],
            alts: ["snapfire", "windrunner", "troll_warlord", "kez", "hoodwink", "mirana"]
          },
          {
            role: "位 3 · 7026 加强前排 / 第一件奥术甲",
            hint: "首选 7026 史诗级加强的破晓辰星（大招魔免+脉冲星爆双倍层数+金箍棒+直出奥术甲！），也可用玛尔斯/斧王/伐木机平替。",
            primary: ["dawnbreaker", "mars", "axe", "shredder"],
            alts: ["legion_commander", "spirit_breaker", "marci", "kunkka"]
          },
          {
            role: "位 4 · 奶盾辅 / 第二件奥术师护甲兜底",
            hint: "与 3 号位组成「双奥术师护甲」接力防线（7026 主动石涨至 30~105%），配大吹风/大鞋保双核站桩输出！",
            primary: ["largo", "oracle", "bex"],
            alts: ["dazzle", "keeper_of_the_light", "crystal_maiden", "dark_seer"]
          }
        ],
        phases: [
          {
            title: "① 7026 野排单人自养与过渡铁律",
            text: "由于 7026 禁止传装代敲，开局第 1 幕 50g 低价刷新各凹各的核心纪念品（巨魔迷幻盐、奶绿越界、破晓脉冲星爆、虚无跨维度之刃）。前 1~3 幕若法系精英压力大，9 人池英雄可顺手出亲王短刀（7026 已补回法克被动+群羊）过渡，但珍贵的基础属性宝石请全部留给大炮！"
          },
          {
            title: "② 终局战 1：双核压血 + 破晓/前排吃招",
            text: "双核各自卡安全距离输出快速把一阶段压进变身；破晓辰星大招现在引导期全程减益免疫，队友血危直接全图飞降控场+群奶+双倍层数反打，3/4 号位错峰交第一轮奥术师护甲稳血线。"
          },
          {
            title: "③ 终局战 2：双奥术甲 + 全员吹风 BKB 硬穿真身",
            text: "终局 Boss 不吃法克减伤！真身双倍滚轮来袭时：① 3/4 号位接力拍双充能奥术师护甲（7026 主动石加强至 30~105%，额外充能停传说 +1 即可）；② 全员吹风移动无敌穿滚轮 + BKB 免疫紫瓶/聚光灯；③ 队友进箱子后，箱子破开钻出的带装备小兵务必第一时间集火打死拿回装备！"
          }
        ]
      }
    };

    const cbState = {
      arch: "mars_turret",
      team: ["mars", "lina", "axe", "largo"],
      activeSlot: 0
    };

    function getArch() { return ARCHETYPES[cbState.arch]; }

    function renderCB() {
      const arch = getArch();

      // Tabs
      document.querySelectorAll("#cb-arch-tabs .cb-arch-btn").forEach((b) => {
        const on = b.dataset.arch === cbState.arch;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });

      // Banner
      $("cb-banner").innerHTML = `
        <div class="cb-banner-title">${arch.bannerTitle}</div>
        <div class="cb-banner-desc">${arch.bannerDesc}</div>
        <div class="cb-banner-pills">
          ${arch.pills.map((p) => `<span class="cb-mech-pill ${p.cls}">${esc(p.text)}</span>`).join("")}
        </div>
      `;

      // Presets
      $("cb-presets").innerHTML =
        `<span class="cb-preset-label">⚡ 一键载入满配：</span>` +
        arch.presets.map((pr, idx) => `<button class="cb-preset-btn" data-cb-preset="${idx}">${esc(pr.label)}</button>`).join("");

      // 4 Slots
      $("cb-slots").innerHTML = arch.slots.map((sl, i) => {
        const slug = cbState.team[i];
        const h = slug ? HERO_MAP[slug] : null;
        const g = slug ? HERO_GUIDES[slug] : null;
        const isActive = cbState.activeSlot === i;
        return `
          <div class="cb-slot ${isActive ? "active" : ""} ${h ? "filled" : ""}" data-cb-slot="${i}">
            <div class="cb-slot-top">
              <span class="cb-slot-step">第 ${i + 1} 位 · ${h ? "已锁定" : (isActive ? "正在选人..." : "待选择")}</span>
              ${h ? `<button class="cb-slot-clear" data-cb-clear="${i}" title="移除该位英雄并重选">×</button>` : ""}
            </div>
            <div class="cb-slot-role">${esc(sl.role)}</div>
            ${h ? `
              <div class="cb-slot-hero">
                <img src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" />
                <div style="min-width:0;">
                  <div class="cb-slot-hero-name">${esc(h.cn)}</div>
                  <div class="cb-slot-hero-sub">${esc(g?.shortTag || h.en)}</div>
                </div>
              </div>
            ` : `
              <div class="cb-slot-empty">👆 点击下方推荐英雄或平替填入</div>
            `}
          </div>
        `;
      }).join("");

      // Live Synergy Diagnostics (computed directly from real catalog.json shop pools!)
      const picked = cbState.team.filter(Boolean);
      const msCarriers = picked.filter((s) => MAGE_SLAYER_HEROES.has(s));
      const arcCarriers = picked.filter((s) => ARCANIST_HEROES.has(s));
      const hasMars = picked.includes("mars");
      const turretPool = new Set(["lina", "gyrocopter", "sniper", "windrunner", "muerta", "snapfire", "mirana", "troll_warlord", "arc_warden", "hoodwink"]);
      const turrets = picked.filter((s) => turretPool.has(s));

      const synCards = [
        {
          title: "⚔️ 玛尔斯大招叠攻核心",
          status: hasMars ? "ok" : (cbState.arch === "mars_turret" ? "miss" : "warn"),
          badge: hasMars ? "已激活 ✓" : (cbState.arch === "mars_turret" ? "强烈建议补上" : "可选升级"),
          val: hasMars
            ? "玛尔斯 A 杖杀怪全队 +25% 攻（无限叠）+ 20% 血蓝，炮台爆发与容错拉满！"
            : "当前未选玛尔斯：缺少大招庆功宴叠加攻击力与瞬间回血，Boss 战时间会拉长。"
        },
        {
          title: "🛡️ 奥术师护甲直出池（7026核心）",
          status: arcCarriers.length >= 2 ? "ok" : (arcCarriers.length === 1 ? "ok" : "miss"),
          badge: arcCarriers.length ? `${arcCarriers.length} 人可买 ✓` : "缺护甲位！",
          val: arcCarriers.length
            ? `可直出：${arcCarriers.map((s) => HERO_MAP[s]?.cn || s).join("、")}（7026 主动石涨至 30~105%，停传说充能+1即可）`
            : "当前无直出奥术师护甲英雄！7026 零法克环境务必补朗戈/斧王/破晓/神谕/伐木机等。"
        },
        {
          title: "☀️ 7026 版本加强 & 过渡控制",
          status: (picked.some((s) => ["dawnbreaker", "void_spirit", "gyrocopter"].includes(s)) || msCarriers.length) ? "ok" : "warn",
          badge: picked.some((s) => ["dawnbreaker", "void_spirit"].includes(s)) ? "吃满7026红利 ✓" : "稳健配置",
          val: picked.some((s) => ["dawnbreaker", "void_spirit"].includes(s))
            ? `已选 7026 史诗加强位（破晓/虚无之灵）！前 3 幕若需法系减伤可顺手用亲王短刀过渡（终局 Boss 不吃法克）。`
            : (msCarriers.length
                ? `可买 7026 新版亲王短刀（1~3幕清法系精英过渡）：${msCarriers.map((s) => HERO_MAP[s]?.cn || s).join("、")}（打 Boss 仍靠大炮+奥术甲！）`
                : "纯零法克硬顶配置：靠单人自养大炮 + 双充能奥术师护甲 + 全员风之杖 BKB 正面打穿！")
        },
        {
          title: "💥 远程/单带 Boss 火力",
          status: turrets.length >= 1 ? "ok" : "miss",
          badge: turrets.length ? `${turrets.length} 名核心 ✓` : "缺爆发炮台！",
          val: turrets.length
            ? `主力输出：${turrets.map((s) => HERO_MAP[s]?.cn || s).join("、")}（7026 单人自养：自己攒基础属性宝石全砸大炮）`
            : "当前缺少高 DPS 核心，建议补莉娜 / 琼英碧灵 / 巨魔 / 直升机 / 狙击手。"
        }
      ];
      $("cb-synergy").innerHTML = synCards.map((c) => `
        <div class="cb-syn-card ${c.status}">
          <div class="cb-syn-head"><span>${c.title}</span><span>${c.badge}</span></div>
          <div class="cb-syn-val">${esc(c.val)}</div>
        </div>
      `).join("");

      // Guided Hero Picker for current activeSlot
      const slotDef = arch.slots[cbState.activeSlot];
      const currentSlug = cbState.team[cbState.activeSlot];
      const usedOther = new Set(cbState.team.filter((s, idx) => s && idx !== cbState.activeSlot));
      const allCands = [
        ...slotDef.primary.map((s) => ({ slug: s, tier: "t0" })),
        ...slotDef.alts.map((s) => ({ slug: s, tier: "alt" }))
      ];

      // Dynamic synergy hint for this step
      let dynamicTip = slotDef.hint;
      if (picked.length > 0 && !currentSlug) {
        if (cbState.arch === "mars_turret" && !arcCarriers.length && cbState.activeSlot === 3) {
          dynamicTip = "⚡ 检测到前 3 位还缺【奥术师护甲】核心盾位，下面推荐的 4 号位全部可商店直出奥术师护甲！";
        } else if (cbState.arch === "mars_turret" && hasMars && cbState.activeSlot === 1) {
          dynamicTip = "🔥 已锁定玛尔斯！下面为你优先推荐最能吃满「庆功宴」杀怪加攻击力爆发的远程炮台与平替：";
        } else if (cbState.arch === "pub_double_dps" && !arcCarriers.length && cbState.activeSlot >= 2) {
          dynamicTip = "🛡️ 7026 终局 Boss 不吃法克，下面优先推荐可直出【奥术师护甲】的前排/核盾英雄（破晓辰星 7026 大加强强烈推荐！）：";
        }
      }

      $("cb-picker").innerHTML = `
        <div class="cb-picker-head">
          <div>
            <div class="cb-picker-title">👇 第 ${cbState.activeSlot + 1} 步 / 共 4 步：选择【${esc(slotDef.role)}】与平替英雄</div>
            <div class="cb-picker-sub">${esc(dynamicTip)}</div>
          </div>
          <span style="font-size:12px;color:var(--dim);">已搭 ${picked.length} / 4 人 · 点英雄自动跳下一空位</span>
        </div>
        <div class="cb-pick-grid">
          ${allCands.map((cand) => {
            const h = HERO_MAP[cand.slug];
            if (!h) return "";
            const g = HERO_GUIDES[cand.slug];
            const isSel = currentSlug === cand.slug;
            const isUsed = usedOther.has(cand.slug);
            const extraBadges = [];
            if (cand.tier === "t0") extraBadges.push(`<span class="cb-tier-badge t0">⭐ 首选</span>`);
            else extraBadges.push(`<span class="cb-tier-badge alt">🔄 平替</span>`);
            if (["dawnbreaker", "arc_warden", "oracle", "void_spirit"].includes(cand.slug)) extraBadges.push(`<span class="cb-tier-badge alt" style="color:#ffba94;border-color:rgba(255,186,148,0.45);">7028加强</span>`);
            if (ARCANIST_HEROES.has(cand.slug)) extraBadges.push(`<span class="cb-tier-badge alt" style="color:#9ae5ad;border-color:rgba(154,229,173,0.4);">奥术甲</span>`);
            return `
              <button class="cb-pick-card ${isSel ? "selected" : ""} ${isUsed ? "used-elsewhere" : ""}" data-cb-pick="${cand.slug}" ${isUsed ? "disabled" : ""}>
                <img src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" />
                <div class="cb-pick-info">
                  <div class="cb-pick-name">${esc(h.cn)} ${extraBadges.join("")}</div>
                  <div class="cb-pick-note">${isUsed ? "已在其他位置选中" : esc(g?.shortTag || h.en)}</div>
                </div>
              </button>
            `;
          }).join("")}
        </div>
      `;

      // Complete Playbook Output
      const teamTitle = picked.length === 4
        ? `✅ 当前 4 人通关阵容已成型：${cbState.team.map((s) => HERO_MAP[s]?.cn || "?").join(" + ")}`
        : `🛠️ 实时配队攻略预览（已选 ${picked.length}/4 人，选满 4 人自动补齐完整分工）`;

      const heroCardsHtml = cbState.team.map((slug, idx) => {
        if (!slug) {
          return `
            <div class="cb-hcard" style="opacity:0.6;border-style:dashed;justify-items:center;align-content:center;min-height:160px;text-align:center;">
              <div style="font-size:13.5px;font-weight:700;color:var(--muted);">第 ${idx + 1} 位【${esc(arch.slots[idx].role)}】待选择</div>
              <button class="btn-ghost cb-sm-btn" data-cb-jump-slot="${idx}">👆 去选择该位置英雄</button>
            </div>
          `;
        }
        const h = HERO_MAP[slug];
        const g = HERO_GUIDES[slug];
        if (!h || !g) return "";
        const itemChips = g.items.map((iid) => {
          const it = ITEM_MAP[iid];
          if (!it) return "";
          return `<button class="cb-item-chip" data-cb-item="${iid}" title="点击去英雄装备池查看 ${esc(it.cn)} 合成配方">
            ${it.icon ? `<img src="${imgUrl(it.icon)}" alt="${esc(it.cn)}" />` : ""}
            <span>${esc(it.cn)}</span>
          </button>`;
        }).join("");

        const relicChips = g.souvenirs.map((rTitle) => {
          const rEntry = DATA.entries.find((e) => e.category === "relic" && e.title === rTitle);
          return `<button class="cb-relic-chip" data-cb-relic="${esc(rEntry ? rEntry.id : "")}" data-cb-relic-q="${esc(rTitle)}" title="点击去主图鉴查看「${esc(rTitle)}」详细数值">✧ ${esc(rTitle)}</button>`;
        }).join("");

        return `
          <div class="cb-hcard">
            <div class="cb-hcard-head">
              <div class="cb-hcard-id">
                <img src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" />
                <div>
                  <div class="cb-hcard-title">${esc(h.cn)} <span style="font-size:12px;color:var(--dim);font-weight:500;">${esc(h.en)}</span></div>
                  <div class="cb-hcard-role">${esc(arch.slots[idx].role)}</div>
                </div>
              </div>
              <button class="clear-btn cb-sm-btn" data-cb-jump-slot="${idx}">换平替</button>
            </div>
            <div class="cb-hcard-sec">
              <div class="cb-hcard-lbl">✧ 纪念品优先级（点击直查图鉴详情）</div>
              <div class="cb-chip-row">${relicChips}</div>
            </div>
            <div class="cb-hcard-sec">
              <div class="cb-hcard-lbl">⚔️ 核心出装路线（点击直查 7.42 合成配方）</div>
              <div class="cb-chip-row">${itemChips}</div>
            </div>
            <div class="cb-hcard-sec">
              <div class="cb-hcard-lbl">💎 宝石镶嵌重点</div>
              <div class="cb-gem-text">${esc(g.gems)}</div>
            </div>
            <div class="cb-hcard-sec">
              <div class="cb-hcard-lbl">🎯 实战打法要点</div>
              <div class="cb-tip-text">${esc(g.tips)}</div>
            </div>
          </div>
        `;
      }).join("");

      $("cb-playbook").innerHTML = `
        <div class="cb-team-guide">
          <h3>${esc(teamTitle)}</h3>
          <div class="cb-phase-grid">
            ${arch.phases.map((ph) => `
              <div class="cb-phase-box">
                <strong>${esc(ph.title)}</strong>
                <p>${esc(ph.text)}</p>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="cb-hero-cards">${heroCardsHtml}</div>
      `;

      // Bind dynamic interactive events
      $("cb-presets").querySelectorAll("[data-cb-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const pr = arch.presets[parseInt(btn.dataset.cbPreset, 10)];
          if (!pr) return;
          cbState.team = pr.team.slice();
          cbState.activeSlot = 0;
          renderCB();
        });
      });

      $("cb-slots").querySelectorAll("[data-cb-slot]").forEach((el) => {
        el.addEventListener("click", (ev) => {
          if (ev.target.closest("[data-cb-clear]")) return;
          cbState.activeSlot = parseInt(el.dataset.cbSlot, 10);
          renderCB();
        });
      });

      $("cb-slots").querySelectorAll("[data-cb-clear]").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const idx = parseInt(btn.dataset.cbClear, 10);
          cbState.team[idx] = "";
          cbState.activeSlot = idx;
          renderCB();
        });
      });

      $("cb-picker").querySelectorAll("[data-cb-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const slug = btn.dataset.cbPick;
          cbState.team[cbState.activeSlot] = slug;
          // Auto-advance to the next empty slot so the user builds a full 4-hero comp smoothly!
          const nextEmpty = cbState.team.findIndex((s) => !s);
          if (nextEmpty >= 0) cbState.activeSlot = nextEmpty;
          renderCB();
        });
      });

      $("cb-playbook").querySelectorAll("[data-cb-jump-slot]").forEach((btn) => {
        btn.addEventListener("click", () => {
          cbState.activeSlot = parseInt(btn.dataset.cbJumpSlot, 10);
          renderCB();
          $("cb-picker").scrollIntoView({ behavior: "smooth", block: "center" });
        });
      });

      $("cb-playbook").querySelectorAll("[data-cb-item]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (window.__openShopMatrixItem) window.__openShopMatrixItem(btn.dataset.cbItem);
        });
      });

      $("cb-playbook").querySelectorAll("[data-cb-relic]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const eid = btn.dataset.cbRelic;
          const q = btn.dataset.cbRelicQ;
          state.category = "relic";
          state.hero = "";
          state.patchOnly = false;
          state.entryId = eid || "";
          state.q = eid ? "" : q;
          state.page = 1;
          render();
          $("catalog").scrollIntoView({ behavior: "smooth" });
        });
      });
    }

    // Bind static controls once
    document.querySelectorAll("#cb-arch-tabs .cb-arch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextArch = btn.dataset.arch;
        if (cbState.arch === nextArch) return;
        cbState.arch = nextArch;
        cbState.team = ARCHETYPES[nextArch].presets[0].team.slice();
        cbState.activeSlot = 0;
        renderCB();
      });
    });

    $("cb-reset").addEventListener("click", () => {
      cbState.team = ["", "", "", ""];
      cbState.activeSlot = 0;
      renderCB();
    });

    $("cb-copy-plan").addEventListener("click", async () => {
      const arch = getArch();
      const lines = [
        `【迷幻奇境 难5+/疯魔通关配队】${arch.name}`,
        `阵容：${cbState.team.map((s, i) => `位${i + 1}:${s ? (HERO_MAP[s]?.cn || s) : "待定"}`).join(" | ")}`,
        ""
      ];
      cbState.team.forEach((s, i) => {
        if (!s) return;
        const h = HERO_MAP[s];
        const g = HERO_GUIDES[s];
        if (!h || !g) return;
        const its = g.items.map((id) => ITEM_MAP[id]?.cn || id).join(" / ");
        lines.push(`• 位${i + 1} ${h.cn}：纪念品【${g.souvenirs.join(" > ")}】｜出装【${its}】｜宝石：${g.gems}`);
      });
      lines.push("", "🌐 在线互动配队器 & 7022 全量图鉴：https://dota2midway.site （KOOK开黑 ID: 43627612）");
      try {
        await navigator.clipboard.writeText(lines.join("\n"));
        $("cb-copy-plan").textContent = "已复制配队攻略 ✓";
        setTimeout(() => { $("cb-copy-plan").textContent = "📋 复制文字版攻略给队友"; }, 1800);
      } catch {
        window.prompt("复制文字版配队攻略：", lines.join("\n"));
      }
    });

    renderCB();
  }

  // =========================================================================
  // One-Click Hero Hub (#hero-hub) — Equipment & Souvenirs All-in-One
  // =========================================================================
  function initHeroHub() {
    if (!$("hh-hero-grid") || !$("hh-dossier") || !DATA) return;

    const HERO_ALIASES = {
      shredder: ["伐木机", "锯子", "飞锯", "timbersaw"],
      keeper_of_the_light: ["光法", "老头", "白胡子", "kotl"],
      legion_commander: ["军团", "lc"],
      kez: ["凯", "鸟人", "武士鸟"],
      venomancer: ["剧毒", "veno"],
      arc_warden: ["电狗", "守望者", "双狗", "aw", "zet"],
      techies: ["炸弹人", "炸弹", "地雷"],
      troll_warlord: ["巨魔", "战将", "troll"],
      dazzle: ["暗牧", "戴泽", "薄葬"],
      axe: ["斧王", "转转", "红胖"],
      kunkka: ["船长", "水船", "coco"],
      largo: ["蛤蟆", "青蛙", "吟游诗人", "青蛙哥"],
      hoodwink: ["松鼠", "小松鼠", "森海"],
      crystal_maiden: ["冰女", "水晶", "cm"],
      ursa: ["拍拍", "拍拍熊", "熊战"],
      sniper: ["火枪", "狙击", "老头炮台", "炮台"],
      mars: ["马尔斯", "玛尔斯", "战神"],
      marci: ["马戏", "玛西", "拳女"],
      muerta: ["奶绿", "琼英", "女枪", "死神"],
      snapfire: ["老奶奶", "奶奶", "电炎", "喷火"],
      gyrocopter: ["飞机", "直升机", "炮台", "gyro"],
      dawnbreaker: ["大锤", "破晓", "锤妹", "db"],
      invoker: ["卡尔", "祈求", "冰雷火"],
      oracle: ["神谕", "神谕者"],
      mirana: ["白虎", "兔女", "月之女祭司", "pom"],
      lina: ["火女", "莉娜"],
      void_spirit: ["紫猫", "虚灵", "vs"],
      spirit_breaker: ["白牛", "裂魂", "裂魂人", "sb"],
      bex: ["贝格", "小丑狗", "贝格至友"],
      windrunner: ["风行", "风行者", "wr"],
      dark_seer: ["黑贤", "兔子", "ds"],
    };

    const smData = DATA.shop_matrix || { items: [], comp_meta: {}, lto_global: [] };
    const ITEM_MAP = {};
    (smData.items || []).forEach((it) => { ITEM_MAP[it.id] = it; });
    const COMP_META = smData.comp_meta || {};

    // Index relics & souvenir affixes & hero skill gems once
    const ALL_RELICS = DATA.entries.filter((e) => e.category === "relic");
    const SOUVENIRS_BY_RELIC = {};
    DATA.entries.forEach((e) => {
      if (e.category === "souvenir" && e.target) {
        if (!SOUVENIRS_BY_RELIC[e.target]) SOUVENIRS_BY_RELIC[e.target] = [];
        SOUVENIRS_BY_RELIC[e.target].push(e);
      }
    });
    const SKILLS_BY_HERO = {};
    DATA.entries.forEach((e) => {
      if (e.category === "hero" && e.hero) {
        if (!SKILLS_BY_HERO[e.hero]) SKILLS_BY_HERO[e.hero] = [];
        SKILLS_BY_HERO[e.hero].push(e);
      }
    });

    function heroItemStatus(slug, itemId) {
      const h = HERO_MAP[slug];
      if (!h) return null;
      if ((h.shop_antiques || []).some((x) => x.id === itemId)) return { mode: "direct", label: "古董直合" };
      if ((h.shop_items || []).some((x) => x.id === itemId)) return { mode: "direct", label: "商店直购" };
      if ((h.lto_upgrades || []).some((u) => u.upgrade_id === itemId)) return { mode: "via", label: "专属升阶" };
      const it = ITEM_MAP[itemId];
      if (it && it.via_heroes && it.via_heroes[slug]) {
        const pName = ITEM_MAP[it.via_heroes[slug][0]]?.cn || "";
        return { mode: "via", label: pName ? `${pName}带出` : "合成带出" };
      }
      if (it && it.lto_global) return { mode: "lto", label: "限时全员" };
      return null;
    }

    function recipeSummary(itemId) {
      const entry = ENTRY_MAP[itemId];
      if (entry && entry.recipes && entry.recipes.length) {
        const r0 = entry.recipes[0];
        return r0.components.map((c) => c.cn).join(" + ") + (r0.scroll_cost ? ` + 卷轴${r0.scroll_cost}` : "");
      }
      const meta = COMP_META[itemId];
      if (meta && meta.recipes && meta.recipes.length) {
        const r0 = meta.recipes[0];
        const parts = (r0.comps || []).map((cid) => COMP_META[cid]?.cn || ITEM_MAP[cid]?.cn || cid);
        return parts.join(" + ") + (r0.scroll_cost ? ` + 卷轴${r0.scroll_cost}` : "");
      }
      return "";
    }

    function renderRecipePills(itemId) {
      const meta = COMP_META[itemId];
      if (!meta || !meta.recipes || !meta.recipes.length) return "";
      const r0 = meta.recipes[0];
      const chips = (r0.comps || []).map((cid, idx) => {
        const cm = COMP_META[cid] || ITEM_MAP[cid] || {};
        const name = cm.cn || cid;
        const ico = cm.icon || "";
        return `${idx > 0 ? '<span class="plus-sep">+</span>' : ""}
          <span class="comp-chip">
            ${ico ? `<img src="${imgUrl(ico)}" alt="" decoding="async" onerror="this.style.display='none'">` : ""}
            ${esc(name)}
          </span>`;
      }).join("");
      return `
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px;">
          ${chips}
          ${r0.scroll_cost > 0 ? `<span class="plus-sep">+</span><span class="recipe-scroll">卷轴 ${r0.scroll_cost.toLocaleString()} 金</span>` : ""}
        </div>`;
    }

    const RADAR_ITEMS = [
      { id: "item_dc_arcanists_armor", label: "奥术师护甲", icon: "art/items/force_field.png" },
      { id: "item_mage_slayer", label: "法师克星", icon: "art/items/mage_slayer.png" },
      { id: "item_wind_waker", label: "风之杖", icon: "art/items/wind_waker.png" },
      { id: "item_dc_vindicators_axe", label: "复仇者之斧", icon: "art/items/vindicators_axe.png" },
      { id: "item_dc_boots_of_bearing", label: "宽容之靴", icon: "art/items/boots_of_bearing.png" },
      { id: "item_dc_force_boots", label: "原力靴", icon: "art/items/force_boots.png" },
      { id: "item_satanic", label: "撒旦之邪力", icon: "art/items/satanic.png" },
      { id: "item_radiance", label: "辉耀", icon: "art/items/radiance.png" },
    ];

    const QUICK_FILTERS = [
      { key: "all", label: "全部英雄", test: () => true },
      { key: "attr_str", label: "🔴 力量", test: (h) => HERO_PRIMARY_ATTR[h.slug] === "str" },
      { key: "attr_agi", label: "🟢 敏捷", test: (h) => HERO_PRIMARY_ATTR[h.slug] === "agi" },
      { key: "attr_int", label: "🔵 智力", test: (h) => HERO_PRIMARY_ATTR[h.slug] === "int" },
      { key: "attr_all", label: "🟣 全才", test: (h) => HERO_PRIMARY_ATTR[h.slug] === "all" },
      { key: "arcanist", label: "🛡️ 有奥术师护甲", test: (h) => Boolean(heroItemStatus(h.slug, "item_dc_arcanists_armor")) },
      { key: "mageslayer", label: "🗡️ 有法师克星", test: (h) => { const st = heroItemStatus(h.slug, "item_mage_slayer"); return Boolean(st && st.mode !== "lto"); } },
      { key: "windwaker", label: "🌪️ 有风之杖", test: (h) => Boolean(heroItemStatus(h.slug, "item_wind_waker")) },
      { key: "vindicator", label: "🪓 有复仇者之斧", test: (h) => Boolean(heroItemStatus(h.slug, "item_dc_vindicators_axe")) },
      { key: "new_act2", label: "✨ 新英雄/2幕", test: (h) => h.tag === "NEW" || h.tag === "ACT2" },
    ];

    const urlHero = new URLSearchParams(location.search).get("hh") || "";
    const savedHero = localStorage.getItem("midway_hh_hero") || "";
    const initialHero = HERO_MAP[urlHero] ? urlHero : (HERO_MAP[savedHero] ? savedHero : (HERO_MAP["arc_warden"] ? "arc_warden" : DATA.heroes[0].slug));

    const hhState = {
      hero: initialHero,
      search: "",
      qfilter: "all",
      view: "all", // all | equip | relic | skill
      innerQ: "",
    };

    function heroMatchesPicker(h) {
      const qf = QUICK_FILTERS.find((x) => x.key === hhState.qfilter);
      if (qf && !qf.test(h)) return false;
      const q = hhState.search.trim().toLowerCase();
      if (!q) return true;
      const hay = [h.cn, h.en, h.slug, ...(HERO_ALIASES[h.slug] || [])].join(" ").toLowerCase();
      return hay.includes(q);
    }

    function renderPicker() {
      $("hh-quick-filters").innerHTML = QUICK_FILTERS.map((f) => {
        const cnt = DATA.heroes.filter(f.test).length;
        return `<button class="hh-qfilter ${hhState.qfilter === f.key ? "active" : ""}" data-hh-qf="${f.key}">${f.label} (${cnt})</button>`;
      }).join("");

      $("hh-quick-filters").querySelectorAll("[data-hh-qf]").forEach((btn) => {
        btn.addEventListener("click", () => {
          hhState.qfilter = btn.dataset.hhQf;
          renderPicker();
          const vis = DATA.heroes.filter(heroMatchesPicker);
          if (vis.length && !vis.some((h) => h.slug === hhState.hero)) {
            hhState.hero = vis[0].slug;
            localStorage.setItem("midway_hh_hero", hhState.hero);
            renderDossier();
          }
        });
      });

      const list = DATA.heroes.filter(heroMatchesPicker);
      if (!list.length) {
        $("hh-hero-grid").innerHTML = `<div class="hh-empty" style="grid-column:1/-1;">没有找到匹配的英雄，试试搜「电狗 / 火女 / 大锤 / 卡尔 / 蛤蟆 / 白牛」</div>`;
        return;
      }

      $("hh-hero-grid").innerHTML = list.map((h) => {
        const tagHtml = h.tag === "NEW"
          ? `<span class="hh-tile-tag is-new">NEW</span>`
          : (h.tag === "ACT2" ? `<span class="hh-tile-tag is-act2">2幕</span>` : "");
        return `
          <button class="hh-hero-tile ${hhState.hero === h.slug ? "active" : ""}" data-hh-hero="${esc(h.slug)}" title="${esc(h.cn)} (${esc(h.en)}) · ${(h.shop_items || []).length}大件 / ${(h.shop_antiques || []).length}古董 / ${h.total_relics}纪念品">
            ${tagHtml}
            <img src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" loading="lazy" decoding="async" />
            <span class="hh-hero-tile-name">${esc(h.cn)}</span>
          </button>`;
      }).join("");

      $("hh-hero-grid").querySelectorAll("[data-hh-hero]").forEach((btn) => {
        btn.addEventListener("click", () => {
          hhState.hero = btn.dataset.hhHero;
          hhState.innerQ = "";
          localStorage.setItem("midway_hh_hero", hhState.hero);
          renderPicker();
          renderDossier();
        });
      });
    }

    function renderAffixStrip(relicId) {
      const affixes = SOUVENIRS_BY_RELIC[relicId] || [];
      if (!affixes.length) return "";
      return `
        <details class="hh-affix-strip">
          <summary>💎 查看可镶嵌纪念品词条（${affixes.length} 条 · 4档品质数值）</summary>
          <div class="hh-affix-list">
            ${affixes.map((a) => `
              <div class="hh-affix-item">
                <div class="hh-affix-title">
                  <span>${esc(a.title.includes("·") ? a.title.split("·").slice(1).join("·").trim() : a.title)}</span>
                  ${patchBadge(a)}
                </div>
                ${renderStatTable(a.rows)}
              </div>
            `).join("")}
          </div>
        </details>`;
    }

    function renderDossier() {
      const h = HERO_MAP[hhState.hero] || DATA.heroes[0];
      if (!h) return;
      const iq = hhState.innerQ.trim().toLowerCase();
      const matchText = (...parts) => !iq || parts.filter(Boolean).join(" ").toLowerCase().includes(iq);

      // 1. Equipment data for this hero
      const antiques = (h.shop_antiques || []).filter((it) => {
        const e = ENTRY_MAP[it.id];
        return matchText(it.cn, it.id, e?.en, e?.desc, recipeSummary(it.id));
      });
      const shopItems = (h.shop_items || []).filter((it) => {
        const sm = ITEM_MAP[it.id];
        return matchText(it.cn, it.id, sm?.en, recipeSummary(it.id));
      });
      const comps = (smData.items || [])
        .filter((it) => it.kind === "component" && (it.via_heroes || {})[h.slug])
        .sort((a, b) => (b.cost || 0) - (a.cost || 0))
        .filter((it) => {
          const parents = (it.via_heroes[h.slug] || []).map((pid) => ITEM_MAP[pid]?.cn || pid).join(" ");
          return matchText(it.cn, it.en, it.id, parents, recipeSummary(it.id));
        });
      const ltoUpgrades = (h.lto_upgrades || []).filter((u) => matchText(u.upgrade_cn, u.base_cn, u.upgrade_id));
      const regularIds = new Set([...(h.shop_items || []).map((x) => x.id), ...(h.shop_antiques || []).map((x) => x.id)]);
      const ltoGlobalExtra = (smData.items || [])
        .filter((it) => it.lto_global && !regularIds.has(it.id))
        .sort((a, b) => (b.cost || 0) - (a.cost || 0))
        .filter((it) => matchText(it.cn, it.en, it.id, recipeSummary(it.id)));

      const totalEquipCnt = (h.shop_items || []).length + (h.shop_antiques || []).length + (smData.items || []).filter((it) => it.kind === "component" && (it.via_heroes || {})[h.slug]).length;

      // 2. Souvenirs (Relics) for this hero
      const heroRelics = ALL_RELICS.filter((r) => r.hero === h.slug || (r.heroes && r.heroes.includes(h.slug)));
      const filterRelic = (r) => {
        const aff = (SOUVENIRS_BY_RELIC[r.id] || []).map((a) => a.title + " " + (a.rows || []).map((x) => x.label).join(" ")).join(" ");
        return matchText(r.title, r.en, r.id, r.desc, aff);
      };
      const exclRelics = heroRelics.filter((r) => r.exclusive).filter(filterRelic);
      const primaryRelics = heroRelics.filter((r) => !r.exclusive && (r.primary_heroes || []).includes(h.slug)).filter(filterRelic);
      const extraRelics = heroRelics.filter((r) => !r.exclusive && !(r.primary_heroes || []).includes(h.slug)).filter(filterRelic);

      // 3. Skill Gems for this hero
      const heroSkills = (SKILLS_BY_HERO[h.slug] || []).filter((s) =>
        matchText(s.title, s.en, s.subtag, s.desc, ...(s.rows || []).map((r) => r.label))
      );

      const badge = h.tag === "NEW"
        ? '<span class="badge b-new">✨ 7020 全新英雄</span>'
        : (h.tag === "ACT2" ? '<span class="badge b-act2">第2幕新解锁</span>' : "");
      const unlockObj = (DATA.hero_unlocks || []).find((u) => u.hero === h.slug);
      const unlockBadge = unlockObj
        ? `<span class="hh-alias-pill" style="color:var(--hot);border-color:rgba(255,189,128,0.4);">⚙️ ${unlockObj.cost} 齿轮解锁</span>`
        : `<span class="hh-alias-pill" style="color:var(--green);border-color:rgba(152,225,173,0.38);">✓ 初始免费开放</span>`;
      const attrInfo = ATTR_LABELS[HERO_PRIMARY_ATTR[h.slug] || "all"];
      const attrBadge = attrInfo ? `<span class="hh-attr-pill ${attrInfo.cls}">${attrInfo.icon} ${attrInfo.label}</span>` : "";
      const aliases = (HERO_ALIASES[h.slug] || []).filter((a) => /[\u4e00-\u9fa5]/.test(a) && a !== h.cn).slice(0, 3);

      // Endgame Key Item Radar (with real VPK item icons)
      const radarHtml = RADAR_ITEMS.map((ri) => {
        const st = heroItemStatus(h.slug, ri.id);
        const ico = `<img class="hh-radar-ico" src="${imgUrl(ri.icon)}" alt="" loading="lazy" />`;
        if (!st) {
          return `<span class="hh-radar-chip is-missing" title="${esc(h.cn)} 商店无法刷出此装备">${ico}<span>${ri.label}</span> <span class="hh-radar-src">无</span></span>`;
        }
        const cls = st.mode === "direct" ? "has-direct" : (st.mode === "via" ? "has-via" : "has-lto");
        return `<button class="hh-radar-chip ${cls}" data-hh-jump-sm="${esc(ri.id)}" title="点击反查还有哪些英雄能出 ${esc(ri.label)}">
          ${ico}<span>${ri.label}</span> <span class="hh-radar-src">${esc(st.label)}</span>
        </button>`;
      }).join("");

      // Hero Base Stats & Official Abilities Strip
      const hs = (DATA.hero_stats || {})[h.slug];
      const baseStatsHtml = hs ? (() => {
        const lv25Str = Math.round(hs.base_str + hs.str_gain * 24);
        const lv25Agi = Math.round(hs.base_agi + hs.agi_gain * 24);
        const lv25Int = Math.round(hs.base_int + hs.int_gain * 24);
        const lv25Hp = Math.round((hs.base_health || 120) + lv25Str * 22);
        const lv25Arm = ((hs.base_armor || 0) + lv25Agi * 0.167).toFixed(1);
        const baseAtkAvg = Math.round(((hs.base_attack_min || 0) + (hs.base_attack_max || 0)) / 2);
        const priBonus = hs.primary_attr === "str" ? lv25Str : hs.primary_attr === "agi" ? lv25Agi : hs.primary_attr === "int" ? lv25Int : Math.round(0.45 * (lv25Str + lv25Agi + lv25Int));
        return `
          <div class="hh-basestats">
            <div class="hh-bstat"><span>Lv.25 基础生命</span><strong style="color:var(--green);">${lv25Hp.toLocaleString()}</strong><small>力量 ${hs.base_str} (+${hs.str_gain}/级)</small></div>
            <div class="hh-bstat"><span>Lv.25 基础护甲</span><strong style="color:var(--blue);">${lv25Arm}</strong><small>敏捷 ${hs.base_agi} (+${hs.agi_gain}/级)</small></div>
            <div class="hh-bstat"><span>Lv.25 基础攻击</span><strong style="color:var(--hot);">${baseAtkAvg + priBonus}</strong><small>基础间隔 ${hs.attack_rate || 1.7}s</small></div>
            <div class="hh-bstat"><span>智力 / 魔法成长</span><strong style="color:var(--violet);">${lv25Int}</strong><small>智力 ${hs.base_int} (+${hs.int_gain}/级)</small></div>
            <div class="hh-bstat"><span>移速 / 射程</span><strong>${hs.move_speed} / ${hs.attack_range}</strong><small>${hs.attack_type === "Ranged" ? "远程攻击" : "近战攻击"}</small></div>
            <div class="hh-bstat"><span>基础魔抗</span><strong>${hs.base_mr || 25}%</strong><small>官方客户端 7030 面板</small></div>
          </div>`;
      })() : "";

      const abilities = (DATA.hero_abilities || {})[h.slug] || [];
      const abilitiesHtml = abilities.length ? `
        <details class="nested-extra" open>
          <summary>官方英雄技能一览（${abilities.length} 个技能 · 原版 VPK 图标）</summary>
          <div class="hh-abilities-grid" style="margin-top:10px;">
            ${abilities.map((ab) => `
              <div class="hh-ability-card">
                ${ab.icon ? `<img class="hh-ability-ico" src="${imgUrl(ab.icon)}" alt="${esc(ab.cn)}" loading="lazy" />` : ""}
                <div style="min-width:0;">
                  <div class="hh-ability-name">${esc(ab.cn)}</div>
                  <div class="hh-ability-desc" title="${esc(ab.desc || "")}">${esc(ab.desc || ab.en || "")}</div>
                </div>
              </div>`).join("")}
          </div>
        </details>` : "";

      // Render Equipment Section
      const renderAntiqueCard = (it) => {
        const e = ENTRY_MAP[it.id];
        const recTxt = recipeSummary(it.id);
        const hasActiveGem = Boolean(e?.scaling?.active?.length);
        const hasStatGem = Boolean(e?.scaling?.stat?.length);
        const gemTag = hasActiveGem
          ? `<span class="hh-scale-tag is-active-gem" title="受「物品主动技能」宝石加成">💎 吃主动宝石</span>`
          : (hasStatGem ? `<span class="hh-scale-tag" title="受「物品基础属性」宝石加成">💎 吃属性宝石</span>` : "");
        const sockCnt = calcItemSockets(it.id);
        const sockTag = sockCnt > 0 ? `<span class="hh-socket-tag" title="按基础合成小件总数计算：可镶嵌 ${sockCnt} 颗强化宝石">🔩 ${sockCnt}孔</span>` : "";
        const pinned = PINS.has(it.id);
        return `
          <details class="hh-eq-card is-antique">
            <summary>
              ${it.icon ? `<img class="hh-item-ico" src="${imgUrl(it.icon)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">` : ""}
              <div class="hh-eq-main">
                <div class="hh-eq-top">
                  <span class="hh-eq-name">${esc(it.cn)}</span>
                  ${it.cost ? `<span class="hh-eq-cost">${it.cost.toLocaleString()}g</span>` : ""}
                  ${sockTag}
                  ${gemTag}
                  ${e ? patchBadge(e) : ""}
                </div>
                <div class="hh-eq-sub">${recTxt ? `配方：${esc(recTxt)}` : esc(e?.desc || "")}</div>
              </div>
              <span class="plus-icon">+</span>
            </summary>
            <div class="hh-eq-body">
              ${e ? renderAntiqueBody(e) : `<div style="color:var(--dim);">暂无更多详情</div>`}
              <div class="hh-eq-foot">
                <button class="hh-mini-btn" data-hh-jump-sm="${esc(it.id)}">🔍 反查还有谁能买</button>
                <button class="pin-btn ${pinned ? "pinned" : ""}" data-hh-pin="${esc(it.id)}" title="${pinned ? "移出收藏" : "加入收藏"}">${pinned ? "★ 已收藏" : "☆ 收藏"}</button>
              </div>
            </div>
          </details>`;
      };

      const renderRegularItemCard = (it, extraLabel = "") => {
        const recTxt = recipeSummary(it.id);
        const sm = ITEM_MAP[it.id];
        const sockCnt = calcItemSockets(it.id);
        const sockTag = sockCnt > 1 ? `<span class="hh-socket-tag" title="含 ${sockCnt} 个基础合成小件（${sockCnt} 镶孔）">🔩 ${sockCnt}孔</span>` : "";
        return `
          <details class="hh-eq-card">
            <summary>
              ${it.icon ? `<img class="hh-item-ico" src="${imgUrl(it.icon)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">` : ""}
              <div class="hh-eq-main">
                <div class="hh-eq-top">
                  <span class="hh-eq-name">${esc(it.cn)}</span>
                  ${it.cost ? `<span class="hh-eq-cost">${it.cost.toLocaleString()}g</span>` : ""}
                  ${sockTag}
                  ${extraLabel ? `<span class="hh-scale-tag">${esc(extraLabel)}</span>` : ""}
                </div>
                <div class="hh-eq-sub">${recTxt ? `合成：${esc(recTxt)}` : esc(sm?.en || it.id)}</div>
              </div>
              <span class="plus-icon">+</span>
            </summary>
            <div class="hh-eq-body">
              ${renderRecipePills(it.id) || `<div style="color:var(--dim);">基础成品 / 无需二次合成</div>`}
              <div class="hh-eq-foot">
                <code style="color:var(--dim);font-size:11px;">${esc(it.id)}</code>
                <button class="hh-mini-btn" data-hh-jump-sm="${esc(it.id)}">🔍 反查还有谁能买</button>
              </div>
            </div>
          </details>`;
      };

      const equipSectionHtml = `
        <div class="hh-block">
          <div class="hh-block-head">
            <h4 class="hh-block-title">🛒 ${esc(h.cn)} 能出的全部装备</h4>
            <span class="hh-block-hint">点击任意装备展开合成配方、属性与宝石放大明细</span>
          </div>

          <div>
            <div class="hh-subhead">🏺 专属可合古董（${antiques.length} 件）</div>
            ${antiques.length
              ? `<div class="hh-eq-grid">${antiques.map(renderAntiqueCard).join("")}</div>`
              : `<div class="hh-empty">当前筛选条件下无匹配古董</div>`}
          </div>

          <div>
            <div class="hh-subhead is-blue">⚔️ 商店成品大件（${shopItems.length} 件）</div>
            ${shopItems.length
              ? `<div class="hh-eq-grid">${shopItems.map((x) => renderRegularItemCard(x)).join("")}</div>`
              : `<div class="hh-empty">当前筛选条件下无匹配常规大件</div>`}
          </div>

          ${comps.length ? `
            <div>
              <div class="hh-subhead is-green">🧩 随合成路线刷出的关键中间件 / 散件（${comps.length} 件）</div>
              <div class="hh-eq-grid is-compact">
                ${comps.map((c) => {
                  const parents = (c.via_heroes[h.slug] || []).slice(0, 2).map((pid) => ITEM_MAP[pid]?.cn || pid).join("/");
                  return renderRegularItemCard(c, `由 ${parents} 带出`);
                }).join("")}
              </div>
            </div>` : ""}

          ${ltoUpgrades.length ? `
            <div>
              <div class="hh-subhead">⚡ 专属限时特惠自动升阶（${ltoUpgrades.length} 件）</div>
              <div class="hh-eq-grid is-compact">
                ${ltoUpgrades.map((u) => renderRegularItemCard({ id: u.upgrade_id, cn: u.upgrade_cn, icon: u.upgrade_icon, cost: 0 }, `由 ${u.base_cn} 升阶`)).join("")}
              </div>
            </div>` : ""}

          ${ltoGlobalExtra.length ? `
            <details class="nested-extra" ${iq ? "open" : ""}>
              <summary>🎲 展开全局限时特惠全员池（${ltoGlobalExtra.length} 件 · 全 31 英雄均有机会刷出，如 BKB / 神杖 / 宽容鞋 / 跳刀等）</summary>
              <div class="hh-eq-grid is-compact" style="margin-top:10px;">
                ${ltoGlobalExtra.map((x) => renderRegularItemCard(x, "限时全员")).join("")}
              </div>
            </details>` : ""}
        </div>`;

      // Render Souvenirs (Relics) Section
      const renderSharedRelicCard = (r, poolTag) => {
        const pinned = PINS.has(r.id);
        const affCnt = (SOUVENIRS_BY_RELIC[r.id] || []).length;
        return `
          <details class="hh-relic-card">
            <summary>
              ${r.icon ? `<img class="hh-relic-ico is-sm" src="${imgUrl(r.icon)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">` : ""}
              <div class="hh-eq-main">
                <div class="hh-eq-top">
                  <span class="hh-eq-name">${esc(r.title)}</span>
                  <span class="hh-scale-tag">${poolTag}</span>
                  ${affCnt ? `<span style="font-size:11px;color:var(--violet);">${affCnt}词条</span>` : ""}
                  ${patchBadge(r)}
                </div>
                <div class="hh-relic-preview">${esc(r.desc || r.en || "")}</div>
              </div>
              <span class="plus-icon">+</span>
            </summary>
            <div class="hh-relic-body">
              ${r.desc ? `<div class="entry-desc" style="white-space:pre-line;">${esc(r.desc)}</div>` : ""}
              ${r.desc_en && r.desc_en !== r.desc ? `<div class="entry-desc-en en-only">${esc(r.desc_en)}</div>` : ""}
              ${renderDiffBox(r)}
              ${renderAffixStrip(r.id)}
              <div class="hh-eq-foot">
                <span style="font-size:11.5px;color:var(--dim);">${(r.heroes || []).length ? `共 ${r.heroes.length} 名英雄共享` : ""}</span>
                <button class="pin-btn ${pinned ? "pinned" : ""}" data-hh-pin="${esc(r.id)}">${pinned ? "★ 已收藏" : "☆ 收藏"}</button>
              </div>
            </div>
          </details>`;
      };

      const relicSectionHtml = `
        <div class="hh-block">
          <div class="hh-block-head">
            <h4 class="hh-block-title">✧ ${esc(h.cn)} 能拿到的全部纪念品（共 ${exclRelics.length + primaryRelics.length + extraRelics.length} 件）</h4>
            <span class="hh-block-hint">专属纪念品直接展开全文；共享纪念品点击可看详细效果与 4 档镶嵌词条</span>
          </div>

          <div>
            <div class="hh-subhead">⭐ 本英雄专属纪念品（${exclRelics.length} 件 · 必看核心）</div>
            ${exclRelics.length ? `
              <div class="hh-excl-grid">
                ${exclRelics.map((r) => {
                  const pinned = PINS.has(r.id);
                  return `
                    <article class="hh-excl-card">
                      <div class="hh-excl-head">
                        ${r.icon ? `<img class="hh-relic-ico" src="${imgUrl(r.icon)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">` : ""}
                        <div class="hh-eq-main">
                          <div class="hh-eq-top">
                            <span class="hh-eq-name" style="font-size:15px;">${esc(r.title)}</span>
                            <span class="badge b-new" style="font-size:10px;">专属</span>
                            ${patchBadge(r)}
                          </div>
                          ${r.en ? `<div style="font-size:11.5px;color:var(--dim);margin-top:2px;">${esc(r.en)}</div>` : ""}
                        </div>
                        <button class="pin-btn ${pinned ? "pinned" : ""}" data-hh-pin="${esc(r.id)}" title="${pinned ? "移出收藏" : "加入收藏"}">${pinned ? "★" : "☆"}</button>
                      </div>
                      <div class="hh-excl-desc">${esc(r.desc || "")}</div>
                      ${renderDiffBox(r)}
                      ${renderAffixStrip(r.id)}
                    </article>`;
                }).join("")}
              </div>` : `<div class="hh-empty">当前筛选条件下无匹配专属纪念品</div>`}
          </div>

          <div>
            <div class="hh-subhead is-violet">🔸 主池共享纪念品（${primaryRelics.length} 件 · 高概率）</div>
            ${primaryRelics.length
              ? `<div class="hh-relic-grid">${primaryRelics.map((r) => renderSharedRelicCard(r, "主池")).join("")}</div>`
              : `<div class="hh-empty">当前筛选条件下无匹配主池共享纪念品</div>`}
          </div>

          <div>
            <div class="hh-subhead is-blue">🔹 补充池共享纪念品（${extraRelics.length} 件 · 额外池）</div>
            ${extraRelics.length
              ? `<div class="hh-relic-grid">${extraRelics.map((r) => renderSharedRelicCard(r, "补充池")).join("")}</div>`
              : `<div class="hh-empty">当前筛选条件下无匹配补充池纪念品</div>`}
          </div>
        </div>`;

      // Render Skill Gems Section
      const skillSectionHtml = `
        <div class="hh-block">
          <div class="hh-block-head">
            <h4 class="hh-block-title">✦ ${esc(h.cn)} 专属技能宝石（${heroSkills.length} 条）</h4>
            <span class="hh-block-hint">涵盖普通 / 罕见 / 稀有 / 传说 4 档镶嵌数值与 7020–7029 改动对比</span>
          </div>
          ${heroSkills.length
            ? `<div class="results">${heroSkills.map((s) => renderCard(s, true)).join("")}</div>`
            : `<div class="hh-empty">当前筛选条件下无匹配技能宝石</div>`}
        </div>`;

      let contentHtml = "";
      if (hhState.view === "all") contentHtml = equipSectionHtml + relicSectionHtml;
      else if (hhState.view === "equip") contentHtml = equipSectionHtml;
      else if (hhState.view === "relic") contentHtml = relicSectionHtml;
      else if (hhState.view === "skill") contentHtml = skillSectionHtml;

      $("hh-dossier").innerHTML = `
        <div class="hh-dossier">
          <div class="hh-dossier-head">
            <div class="hh-dossier-id">
              <img class="hh-dossier-avatar" src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" />
              <div>
                <div class="hh-dossier-title">
                  <h3>${esc(h.cn)}</h3>
                  <span class="hh-dossier-en">${esc(h.en)}</span>
                  ${attrBadge}
                  ${unlockBadge}
                  ${badge}
                  ${aliases.map((a) => `<span class="hh-alias-pill">${esc(a)}</span>`).join("")}
                </div>
                <div class="hh-dossier-stats">
                  <span>常规大件 <strong>${(h.shop_items || []).length}</strong></span>
                  <span>可合古董 <strong>${(h.shop_antiques || []).length}</strong></span>
                  <span>衍生中间件 <strong>${(smData.items || []).filter((it) => it.kind === "component" && (it.via_heroes || {})[h.slug]).length}</strong></span>
                  <span>专属纪念品 <strong style="color:var(--hot);">${h.exclusive_relics}</strong></span>
                  <span>总纪念品 <strong>${h.total_relics}</strong></span>
                  <span>技能宝石 <strong>${(SKILLS_BY_HERO[h.slug] || []).length}</strong></span>
                </div>
              </div>
            </div>
            <div class="hh-dossier-actions">
              <button class="btn-primary cb-sm-btn" id="hh-open-builder">进构筑模拟器配装 →</button>
              <button class="btn-ghost cb-sm-btn" id="hh-copy-btn">复制出装 &amp; 纪念品</button>
              <button class="clear-btn cb-sm-btn" id="hh-open-catalog">主图鉴深度筛查 →</button>
            </div>
          </div>

          ${baseStatsHtml}
          ${abilitiesHtml}

          <div class="hh-radar">
            <span class="hh-radar-label">高难关键装速判：</span>
            ${radarHtml}
          </div>

          <div class="hh-controls">
            <div class="hh-view-tabs" role="tablist">
              <button class="hh-vtab ${hhState.view === "all" ? "active" : ""}" data-hh-view="all">⚡ 全部总览（装备+纪念品）</button>
              <button class="hh-vtab ${hhState.view === "equip" ? "active" : ""}" data-hh-view="equip">🛒 只看装备 (${totalEquipCnt})</button>
              <button class="hh-vtab ${hhState.view === "relic" ? "active" : ""}" data-hh-view="relic">✧ 只看纪念品 (${heroRelics.length})</button>
              <button class="hh-vtab ${hhState.view === "skill" ? "active" : ""}" data-hh-view="skill">✦ 技能宝石 (${(SKILLS_BY_HERO[h.slug] || []).length})</button>
            </div>
            <input id="hh-inner-q" class="search-input hh-inner-search" type="search" value="${esc(hhState.innerQ)}"
              placeholder="在 ${esc(h.cn)} 内搜关键词：护甲、充能、魔抗、大招..." />
          </div>

          ${contentHtml}
        </div>`;

      // Bind dossier events
      $("hh-dossier").querySelectorAll("[data-hh-view]").forEach((btn) => {
        btn.addEventListener("click", () => {
          hhState.view = btn.dataset.hhView;
          renderDossier();
        });
      });

      const innerInput = $("hh-inner-q");
      if (innerInput) {
        let innerTimer = null;
        innerInput.addEventListener("input", () => {
          const val = innerInput.value;
          clearTimeout(innerTimer);
          innerTimer = setTimeout(() => {
            hhState.innerQ = val;
            renderDossier();
            const again = $("hh-inner-q");
            if (again) { again.focus(); again.setSelectionRange(val.length, val.length); }
          }, 120);
        });
      }

      $("hh-dossier").querySelectorAll("[data-hh-jump-sm]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (window.__openShopMatrixItem) window.__openShopMatrixItem(btn.dataset.hhJumpSm);
        });
      });

      $("hh-dossier").querySelectorAll("[data-hh-pin]").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const id = btn.dataset.hhPin;
          if (PINS.has(id)) PINS.delete(id);
          else PINS.add(id);
          savePins();
          renderDossier();
        });
      });

      $("hh-dossier").querySelectorAll("[data-pick-hero-inline]").forEach((el) => {
        el.addEventListener("click", () => {
          const slug = el.dataset.pickHeroInline;
          if (HERO_MAP[slug]) {
            hhState.hero = slug;
            hhState.innerQ = "";
            localStorage.setItem("midway_hh_hero", slug);
            renderPicker();
            renderDossier();
            $("hero-hub").scrollIntoView({ behavior: "smooth" });
          }
        });
      });

      $("hh-dossier").querySelectorAll("[data-jump-antique]").forEach((el) => {
        el.addEventListener("click", (ev) => {
          ev.preventDefault();
          state.category = "antique";
          state.hero = "";
          state.entryId = el.dataset.jumpAntique;
          state.page = 1;
          navigateTo("catalog");
          render();
        });
      });

      if ($("hh-open-builder")) {
        $("hh-open-builder").addEventListener("click", () => {
          if (window.__openBuildPlanner) window.__openBuildPlanner(h.slug);
        });
      }
      if ($("hh-open-catalog")) {
        $("hh-open-catalog").addEventListener("click", () => {
          state.category = "";
          state.hero = h.slug;
          state.entryId = "";
          state.page = 1;
          navigateTo("catalog");
          render();
        });
      }

      if ($("hh-copy-btn")) {
        $("hh-copy-btn").addEventListener("click", async () => {
          const exclNames = heroRelics.filter((r) => r.exclusive).map((r) => r.title).join(" / ");
          const antNames = (h.shop_antiques || []).map((x) => x.cn).join("、");
          const itemNames = (h.shop_items || []).map((x) => x.cn).join("、");
          const compNames = (smData.items || [])
            .filter((it) => it.kind === "component" && (it.via_heroes || {})[h.slug])
            .slice(0, 12)
            .map((x) => x.cn)
            .join("、");
          const txt = [
            `【迷幻奇境 · ${h.cn} (${h.en}) 装备与纪念品速查】`,
            `⭐ 专属纪念品(${h.exclusive_relics})：${exclNames}`,
            `🏺 可合古董(${(h.shop_antiques || []).length})：${antNames}`,
            `⚔️ 商店大件(${(h.shop_items || []).length})：${itemNames}`,
            compNames ? `🧩 合成带出中间件：${compNames}` : "",
            `🌐 完整图鉴：https://dota2midway.site/?hh=${h.slug}#hero-hub`,
          ].filter(Boolean).join("\n");
          try {
            await navigator.clipboard.writeText(txt);
            $("hh-copy-btn").textContent = "已复制清单 ✓";
            setTimeout(() => { if ($("hh-copy-btn")) $("hh-copy-btn").textContent = "📋 复制该英雄出装 & 纪念品"; }, 1800);
          } catch {
            window.prompt("复制英雄装备与纪念品清单：", txt);
          }
        });
      }
    }

    // Bind hero search input
    let searchTimer = null;
    if ($("hh-search")) {
      $("hh-search").addEventListener("input", () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
          hhState.search = $("hh-search").value;
          renderPicker();
          const vis = DATA.heroes.filter(heroMatchesPicker);
          if (vis.length === 1 && vis[0].slug !== hhState.hero) {
            hhState.hero = vis[0].slug;
            localStorage.setItem("midway_hh_hero", hhState.hero);
            renderPicker();
            renderDossier();
          }
        }, 80);
      });
    }

    window.__openHeroHub = (slug) => {
      if (!HERO_MAP[slug]) return;
      hhState.hero = slug;
      hhState.qfilter = "all";
      hhState.search = "";
      hhState.innerQ = "";
      if ($("hh-search")) $("hh-search").value = "";
      localStorage.setItem("midway_hh_hero", slug);
      renderPicker();
      renderDossier();
      navigateTo("heroes");
    };

    renderPicker();
    renderDossier();
  }

  // =========================================================================
  // Best Heroes Meta Tier List (#tier-list)
  // =========================================================================
  function initTierList() {
    if (!$("tl-body") || !$("tl-controls") || !DATA) return;

    const TIER_META = [
      { key: "S+", label: "版本真神", desc: "难 15–25 冲层核心基石", cls: "is-splus" },
      { key: "S",  label: "冲层主力", desc: "疯魔高难高胜率绝对核心", cls: "is-s" },
      { key: "A",  label: "强力专精", desc: "特定体系极强，稳过难 5–15", cls: "is-a" },
      { key: "B",  label: "阵容拼图", desc: "吃装备/纪念品配合", cls: "is-b" },
      { key: "C",  label: "绝活挑战", desc: "成型慢或高层容错偏低", cls: "is-c" },
    ];

    const HERO_TIERS = {
      snapfire:         { hi: "S+", mid: "S+", roles: ["wave", "dps"],   note: "全网难 25 榜一铁打主C：散射铁手+多头蛇清杂占全队68%伤，每发减甲扒烂Boss。", relics: ["item_dark_carnival_relic_spread_shooter", "item_dark_carnival_relic_moon_glaive"] },
      legion_commander: { hi: "S+", mid: "S",  roles: ["tank", "dps"],   note: "难 25 世界第一发动机：大招全队共享永久攻击力，叠出 800~1700 层让全队平A变核弹。", relics: ["item_dark_carnival_relic_blade_dance", "item_dark_carnival_relic_aggrons_lucky_tibia"] },
      marci:            { hi: "S+", mid: "S+", roles: ["dps", "tank"],   note: "难 25 Boss 核弹秒杀位（单体48%伤）+ 护卫 930 共享大盾与 54% 吸血全覆盖。", relics: ["item_dark_carnival_relic_royal_escort_sash", "item_dark_carnival_relic_tempest_wraps"] },
      dazzle:           { hi: "S+", mid: "S",  roles: ["supp"],          note: "难 25 终极保险：堆 -45% CDR 实现 9.9s CD 无缝薄葬 + 编织扒光Boss甲+全队德尊盾。", relics: ["item_dark_carnival_relic_dezun_charm", "item_dark_carnival_relic_froglings"] },

      mars:             { hi: "S",  mid: "S+", roles: ["tank", "supp"],  note: "难 5–22 最稳团队前排：竞技场击杀全队加攻 + 自带奥术师护甲与赤红甲硬顶全场。", relics: ["item_dark_carnival_relic_boomstick", "item_dark_carnival_relic_juxtapose"] },
      kunkka:           { hi: "S",  mid: "S+", roles: ["tank", "supp"],  note: "难 22 国服最高双盾核心：朗姆酒 57% 全队延迟减伤 + 船长舵轮 + 11万群体回血。", relics: ["item_dark_carnival_relic_captains_wheel", "item_dark_carnival_relic_eldwurms_heart"] },
      windrunner:       { hi: "S",  mid: "S",  roles: ["dps"],           note: "难 22 物理大核：散射棱镜每秒 24 箭 + 集中火力无缝输出，拆 Boss 极快。", relics: ["item_dark_carnival_relic_scattering_prism", "item_dark_carnival_relic_eldwurms_heart"] },
      largo:            { hi: "S",  mid: "S+", roles: ["supp"],          note: "难 5–15 野排胜率断层第一辅助：群体回血、移速与节奏增伤大幅拔高容错。", relics: ["item_dark_carnival_relic_frogling_flippers", "item_dark_carnival_relic_froglings"] },
      troll_warlord:    { hi: "S",  mid: "S",  roles: ["dps"],           note: "单体物理天花板：高攻速+大炮+弩炮+撒旦，专治高魔抗疯魔阿哈利姆与木偶王。", relics: ["item_dark_carnival_relic_eldwurms_heart", "item_dark_carnival_relic_blade_dance"] },
      dawnbreaker:      { hi: "S",  mid: "S+", roles: ["tank", "supp"],  note: "7020 新宠全能战士：全图大招救场+自带奥术师护甲与强劲物理爆发，单双排极稳。", relics: ["item_dark_carnival_relic_colosseum", "item_dark_carnival_relic_royal_escort_sash"] },

      sniper:           { hi: "A",  mid: "S",  roles: ["dps", "wave"],   note: "超远安全射程物理炮台，配合玛尔斯/军团加攻与大炮弩炮稳定收割。", relics: ["item_dark_carnival_relic_gatling_core", "item_dark_carnival_relic_eldwurms_heart"] },
      gyrocopter:       { hi: "A",  mid: "S",  roles: ["wave", "dps"],   note: "弹幕+高射火炮清杂极快，物理向走复仇者之斧/撒旦在难 5–15 极顺手。", relics: ["item_dark_carnival_relic_gatling_core", "item_dark_carnival_relic_spread_shooter"] },
      arc_warden:       { hi: "A",  mid: "A",  roles: ["dps", "wave"],   note: "双倍磁场护盾+双倍大雷锤/撒旦/冥灵书，但高层需靠队友补奥术师护甲。", relics: ["item_dark_carnival_relic_eldwurms_heart", "item_dark_carnival_relic_goblins_greed"] },
      muerta:           { hi: "A",  mid: "S",  roles: ["dps", "wave"],   note: "神枪手清杂与爆发俱佳，7020+ 商店池优秀，疯魔高层需注意 Boss 魔抗缩放。", relics: ["item_dark_carnival_relic_spread_shooter", "item_dark_carnival_relic_eldwurms_heart"] },
      oracle:           { hi: "A",  mid: "A",  roles: ["supp"],          note: "虚妄先知手稿永不掉层+大招延迟免死，是暗牧之外的第二保人神辅。", relics: ["item_dark_carnival_relic_aggrons_lucky_tibia", "item_dark_carnival_relic_shopkeepers_favor"] },
      shredder:         { hi: "A",  mid: "A",  roles: ["tank", "wave"],  note: "自带高护甲与极速清杂，难 5–12 扛线稳健，高层需转功能光环。", relics: ["item_dark_carnival_relic_colosseum", "item_dark_carnival_relic_goblins_greed"] },
      axe:              { hi: "A",  mid: "A",  roles: ["tank"],          note: "反击螺旋清杂+淘汰斩杀，商店带宽容鞋与护甲装，前排扎实。", relics: ["item_dark_carnival_relic_colosseum", "item_dark_carnival_relic_royal_escort_sash"] },

      lina:             { hi: "B",  mid: "A",  roles: ["wave", "dps"],   note: "前期清杂飞快，物理攻速流可打难 8–12，法系流高层受 Boss 高魔抗限制。", relics: ["item_dark_carnival_relic_eldwurms_heart", "item_dark_carnival_relic_moon_glaive"] },
      venomancer:       { hi: "B",  mid: "A",  roles: ["wave"],          note: "蛇棒脱手清杂安逸，前期非常舒服，终局 Boss 爆发偏慢需配物理大核。", relics: ["item_dark_carnival_relic_death_ward", "item_dark_carnival_relic_fatal_bonds"] },
      ursa:             { hi: "B",  mid: "A",  roles: ["dps", "tank"],   note: "7030 修复 A 杖激怒 CD 后贴脸手感回暖，需配保命辅防滚轮暴毙。", relics: ["item_dark_carnival_relic_blade_dance", "item_dark_carnival_relic_colosseum"] },
      hoodwink:         { hi: "B",  mid: "B",  roles: ["wave", "supp"],  note: "爆栗清杂与控制灵动，但单体秒 Boss 速度一般。", relics: ["item_dark_carnival_relic_moon_glaive", "item_dark_carnival_relic_aggrons_lucky_tibia"] },
      bex:              { hi: "B",  mid: "A",  roles: ["tank", "wave"],  note: "7020 全新英雄，合体吞噬控场有趣，前期开荒强，高层偏功能位。", relics: ["item_dark_carnival_relic_colosseum", "item_dark_carnival_relic_goblins_greed"] },
      techies:          { hi: "B",  mid: "A",  roles: ["wave", "supp"],  note: "自带奥术师护甲+爆发清杂，适合做功能副C补团队护甲盾。", relics: ["item_dark_carnival_relic_aggrons_lucky_tibia", "item_dark_carnival_relic_goblins_greed"] },
      void_spirit:      { hi: "B",  mid: "A",  roles: ["wave", "dps"],   note: "高机动双 CD 减免风筝一流，但 7026 以后高层更看重物理直伤。", relics: ["item_dark_carnival_relic_aggrons_lucky_tibia", "item_dark_carnival_relic_tempest_wraps"] },
      invoker:          { hi: "B",  mid: "B",  roles: ["wave", "supp"],  note: "技能宝石多达 25 条玩法丰富，吃操作且高层法系输出受魔抗压制。", relics: ["item_dark_carnival_relic_aggrons_lucky_tibia", "item_dark_carnival_relic_fatal_bonds"] },
      dark_seer:        { hi: "B",  mid: "B",  roles: ["supp", "wave"],  note: "真空聚怪+离子壳与奔腾团队功能不错，需要强力大核队友收割。", relics: ["item_dark_carnival_relic_fatal_bonds", "item_dark_carnival_relic_aggrons_lucky_tibia"] },

      mirana:           { hi: "C",  mid: "B",  roles: ["dps", "supp"],   note: "位移与群隐灵活，综合倍率略逊于风行/老奶奶/巨魔。", relics: ["item_dark_carnival_relic_moon_glaive", "item_dark_carnival_relic_eldwurms_heart"] },
      kez:              { hi: "C",  mid: "B",  roles: ["dps"],           note: "双形态操作上限高，但高层容错偏低、吃贴身输出环境。", relics: ["item_dark_carnival_relic_blade_dance", "item_dark_carnival_relic_eldwurms_heart"] },
      spirit_breaker:   { hi: "C",  mid: "B",  roles: ["tank"],          note: "冲撞控场快乐，但沉重骰子二次重击受基础 17% 乘算制约，输出偏低。", relics: ["item_dark_carnival_relic_colosseum", "item_dark_carnival_relic_royal_escort_sash"] },
      crystal_maiden:   { hi: "C",  mid: "B",  roles: ["supp", "wave"],  note: "光环回蓝+清杂舒服，身板极脆，高层极度依赖吹风/BKB自保。", relics: ["item_dark_carnival_relic_aggrons_lucky_tibia", "item_dark_carnival_relic_fatal_bonds"] },
      keeper_of_the_light: { hi: "C", mid: "B", roles: ["supp", "wave"], note: "查克拉减 CD 辅助思路独特，但缺乏暗牧薄葬级保命能力。", relics: ["item_dark_carnival_relic_aggrons_lucky_tibia", "item_dark_carnival_relic_shopkeepers_favor"] },
    };

    const ROLE_META = {
      all:  "全部定位",
      dps:  "⚔️ Boss 物理核",
      wave: "🔥 清杂炮台",
      tank: "🛡️ 前排 / 光环盾",
      supp: "💚 治疗 / 保命辅",
    };

    const tlState = { bracket: "hi", role: "all" };

    function renderTierList() {
      const counts = { "S+": 0, S: 0, A: 0, B: 0, C: 0 };
      DATA.heroes.forEach((h) => {
        const info = HERO_TIERS[h.slug] || { hi: "B", mid: "B", roles: ["dps"] };
        if (tlState.role !== "all" && !info.roles.includes(tlState.role)) return;
        counts[info[tlState.bracket]]++;
      });

      $("tl-jump-pills").innerHTML = TIER_META.map((t) =>
        `<button class="tl-jump ${t.cls}" data-tl-jump="tl-row-${t.key}">${t.key} <span>${counts[t.key]}</span></button>`
      ).join("");
      $("tl-jump-pills").querySelectorAll("[data-tl-jump]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const el = $(btn.dataset.tlJump);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });

      $("tl-controls").innerHTML = `
        <div class="tl-ctrl-group">
          <span class="tl-ctrl-lbl">难度区间：</span>
          <button class="hh-qfilter ${tlState.bracket === "hi" ? "active" : ""}" data-tl-br="hi">🏔️ 疯魔 6–25 冲层榜</button>
          <button class="hh-qfilter ${tlState.bracket === "mid" ? "active" : ""}" data-tl-br="mid">👑 难 5 木偶王开荒稳过榜</button>
        </div>
        <div class="tl-ctrl-group">
          <span class="tl-ctrl-lbl">团队定位：</span>
          ${Object.entries(ROLE_META).map(([k, lbl]) =>
            `<button class="hh-qfilter ${tlState.role === k ? "active" : ""}" data-tl-role="${k}">${lbl}</button>`
          ).join("")}
        </div>`;

      $("tl-controls").querySelectorAll("[data-tl-br]").forEach((b) => {
        b.addEventListener("click", () => { tlState.bracket = b.dataset.tlBr; renderTierList(); });
      });
      $("tl-controls").querySelectorAll("[data-tl-role]").forEach((b) => {
        b.addEventListener("click", () => { tlState.role = b.dataset.tlRole; renderTierList(); });
      });

      $("tl-body").innerHTML = TIER_META.map((tm) => {
        const heroes = DATA.heroes.filter((h) => {
          const info = HERO_TIERS[h.slug] || { hi: "B", mid: "B", roles: ["dps"], note: "", relics: [] };
          if (info[tlState.bracket] !== tm.key) return false;
          if (tlState.role !== "all" && !info.roles.includes(tlState.role)) return false;
          return true;
        });
        if (!heroes.length) return "";
        return `
          <div class="tl-row" id="tl-row-${tm.key}">
            <div class="tl-spine ${tm.cls}">
              <div class="tl-spine-rank">${tm.key}</div>
              <div class="tl-spine-lbl">${tm.label}</div>
              <div class="tl-spine-cnt">${heroes.length} 英雄</div>
            </div>
            <div class="tl-grid">
              ${heroes.map((h) => {
                const info = HERO_TIERS[h.slug] || { roles: [], note: "", relics: [] };
                const unlockTag = h.tag === "NEW"
                  ? `<span class="tl-unlock is-new">7020 新</span>`
                  : (h.tag === "ACT2" ? `<span class="tl-unlock is-act2">2幕解锁</span>` : `<span class="tl-unlock">经典</span>`);
                const relicChips = (info.relics || []).map((rid) => ENTRY_MAP[rid]).filter(Boolean).slice(0, 2).map((r) => `
                  <span class="tl-relic-chip" title="${esc(r.title)}">
                    ${r.icon ? `<img src="${imgUrl(r.icon)}" alt="" loading="lazy">` : ""}
                    <span>${esc(r.title)}</span>
                  </span>`).join("");
                return `
                  <article class="tl-card" data-tl-open-hero="${esc(h.slug)}" title="点击查看 ${esc(h.cn)} 完整商店装备池与全部纪念品">
                    <div class="tl-card-top">
                      <img class="tl-card-img" src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" loading="lazy" />
                      <div class="tl-card-id">
                        <div class="tl-card-name">
                          <strong>${esc(h.cn)}</strong>
                          ${unlockTag}
                        </div>
                        <div class="tl-role-tags">
                          ${info.roles.map((rk) => `<span class="tl-role-pill">${ROLE_META[rk] || rk}</span>`).join("")}
                        </div>
                      </div>
                    </div>
                    <p class="tl-card-note">${esc(info.note)}</p>
                    <div class="tl-card-foot">
                      <div class="tl-relics-row">${relicChips}</div>
                      <span class="tl-card-cta">全装备与纪念品 →</span>
                    </div>
                  </article>`;
              }).join("")}
            </div>
          </div>`;
      }).join("");

      $("tl-body").querySelectorAll("[data-tl-open-hero]").forEach((card) => {
        card.addEventListener("click", () => {
          if (window.__openHeroHub) window.__openHeroHub(card.dataset.tlOpenHero);
        });
      });
    }

    renderTierList();
  }

  // =========================================================================
  // Hall of Fame Leaderboard (#leaderboard) + 4-Hero Match Report Modal
  // =========================================================================
  const LEADERBOARD_RUNS = [
    {
      id: "run-d25-mrmidi",
      difficulty: 25,
      insanity: 20,
      diffLabel: "难度 25 · 疯魔 20",
      bracket: "i20",
      boss: "科里奥克奇（木偶王）",
      clearTimeSec: 2417,
      clearTimeStr: "40:17",
      bossTimeSec: 109,
      bossTimeStr: "1分49秒",
      totalDmgM: 7.55,
      author: "MrMidi 车队",
      title: "EZ 25 · 军团养攻 + 暗牧无缝薄葬流",
      source: "全网公榜 #1（jrdota / midwaymadness 同步核验）",
      matchId: "#913898****",
      date: "2026-12-12",
      tags: ["当前最高纪录", "军团871层攻", "1分49秒秒Boss"],
      summary: "军团大招给全队共享 405~871 层永久攻击力，老奶奶散射铁手+怪蛇之息清杂占全队 68.4% 伤害并狂扒护甲，暗牧堆 -45% CDR 实现 9.9s CD 薄葬保命+编织减甲，玛西吃满攻击力靠护卫 930 盾+怒拳破 1 分 49 秒融化难 25 木偶王。",
      squad: [
        {
          slug: "marci", role: "Boss核弹 + 团队大盾", isAuthor: true,
          totalDmg: "1,523,880 (20.2%)", bossDmg: "810,725 (48.6%)", healing: "71,985", kd: "535 / 9",
          souvenirs: ["item_dark_carnival_relic_royal_escort_sash"],
          items: ["item_ultimate_scepter", "item_echo_sabre", "item_treads_of_ermacor", "item_dc_spell_prism", "item_greater_crit"],
          augments: "护卫 Lv.4 (8强化: 930共享盾 / 54%吸血 / 14.4s CD全覆盖) · 怒拳破 Lv.3 (6强化: 11连拳) · 物品基础属性 +94% & +63% · 军团大招 405 层攻"
        },
        {
          slug: "snapfire", role: "清杂王 + 破甲炮台",
          totalDmg: "5,168,355 (68.4%)", bossDmg: "508,891 (30.5%)", healing: "85,212", kd: "3,492 / 8",
          souvenirs: ["item_dark_carnival_relic_spread_shooter"],
          items: ["item_hydras_breath", "item_treads_of_ermacor", "item_mjollnir", "item_satanic", "item_veil_of_discord"],
          augments: "霹雳铁手 Lv.11 (12强化: 11发高速连射 / +24%攻 / 每发-1甲 / 8.2s CD) · 散射铁手 +3 额外目标 · 强化增幅 +25%×2 · 军团大招 428 层攻"
        },
        {
          slug: "legion_commander", role: "全队养攻发动机",
          totalDmg: "530,015 (7.0%)", bossDmg: "284,443 (17.0%)", healing: "48,957", kd: "397 / 11",
          souvenirs: ["item_dark_carnival_relic_blade_dance", "item_dark_carnival_relic_shopkeepers_favor"],
          items: ["item_treads_of_ermacor", "item_desolator", "item_satanic", "item_butterfly", "item_greater_crit"],
          augments: "角斗士集结 Lv.3 (8强化: 23.8s CD / 每小怪+4攻 / 队长+27攻 / 单次上限+36永久攻) · 累计叠加 871 层永久攻击力"
        },
        {
          slug: "dazzle", role: "无缝薄葬 + 编织破甲",
          totalDmg: "331,648 (4.4%)", bossDmg: "64,897 (3.9%)", healing: "91,167", kd: "274 / 11",
          souvenirs: ["item_dark_carnival_relic_dezun_charm", "item_dark_carnival_relic_froglings"],
          items: ["item_starforge", "item_dc_spell_prism", "item_ultimate_scepter", "item_dc_trident"],
          augments: "薄葬 Lv.9 (-45% CDR: 9.9s CD / 6.3s持续) · 暗影波 Lv.4 (3.85s CD) · 编织 (每层1.6护甲+德尊18盾) · 军团大招 413 层攻"
        }
      ]
    },
    {
      id: "run-d24-mrmidi",
      difficulty: 24,
      insanity: 19,
      diffLabel: "难度 24 · 疯魔 19",
      bracket: "i15",
      boss: "科里奥克奇（木偶王）",
      clearTimeSec: 2520,
      clearTimeStr: "42:00",
      bossTimeSec: 62,
      bossTimeStr: "1分02秒",
      totalDmgM: 5.93,
      author: "MrMidi 车队",
      title: "EZ 24 · 军团 1,779 层核爆平推",
      source: "全网公榜 #2（jrdota / midwaymadness 核验）",
      matchId: "#913883****",
      date: "2026-12-12",
      tags: ["军团1779层攻", "1分02秒融化Boss"],
      summary: "军团拿幸运胫骨+12条大招强化叠出夸张的 1,779 层攻击力（3位队友每人白嫖 857~908 层攻！），玛西带莫尔迪基安护足+极+大炮，老奶奶银夜战刃+怪蛇之息，1 分 02 秒直接蒸发难 24 木偶王。",
      squad: [
        {
          slug: "marci", role: "Boss核弹输出", isAuthor: true,
          totalDmg: "2,029,097 (34.2%)", bossDmg: "695,405 (45.1%)", healing: "105,858", kd: "808 / 7",
          souvenirs: ["item_dark_carnival_relic_tempest_wraps", "item_dark_carnival_relic_royal_escort_sash"],
          items: ["item_ultimate_scepter", "item_dc_spell_prism", "item_berserkers_sabatons", "item_dc_apex", "item_greater_crit"],
          augments: "怒拳破 Lv.4 (4强化) · 护卫 Lv.4 (3强化) · 军团大招 908 层永久攻击力"
        },
        {
          slug: "snapfire", role: "清杂 + 副核破甲",
          totalDmg: "2,209,222 (37.3%)", bossDmg: "575,806 (37.3%)", healing: "33,945", kd: "1,457 / 8",
          souvenirs: ["item_dark_carnival_relic_moon_glaive", "item_dark_carnival_relic_goblins_greed"],
          items: ["item_hydras_breath", "item_necronomicon_3", "item_dc_vambrace", "item_greater_crit", "item_dc_trickster_cloak"],
          augments: "霹雳铁手 Lv.12 (9强化: 6.63s CD / 12发连射 / 每发-1甲) · 军团大招 873 层攻"
        },
        {
          slug: "legion_commander", role: "1779层超级养攻",
          totalDmg: "939,791 (15.9%)", bossDmg: "202,972 (13.2%)", healing: "99,278", kd: "877 / 8",
          souvenirs: ["item_dark_carnival_relic_aggrons_lucky_tibia"],
          items: ["item_treads_of_ermacor", "item_greater_crit", "item_echo_sabre", "item_satanic", "item_dc_spell_prism", "item_vladmir"],
          augments: "角斗士集结 Lv.6 (12强化, -30% CDR: 单次+39上限 / 14s持续) · 幸运胫骨刷新大招 · 累计 1,779 层攻"
        },
        {
          slug: "dazzle", role: "暗影波奶 + 编织破甲",
          totalDmg: "749,379 (12.6%)", bossDmg: "69,130 (4.5%)", healing: "66,915", kd: "736 / 14",
          souvenirs: ["item_dark_carnival_relic_fatal_bonds"],
          items: ["item_dc_spell_prism", "item_watchers_gaze", "item_ultimate_scepter", "item_greater_crit"],
          augments: "暗影波 Lv.6 (9强化: 3.3s CD / 12治疗目标) · 编织 (5强化: +1.5甲/层) · 薄葬 Lv.4 · 军团大招 857 层攻"
        }
      ]
    },
    {
      id: "run-d23-speed",
      difficulty: 23,
      insanity: 18,
      diffLabel: "难度 23 · 疯魔 18",
      bracket: "i15",
      boss: "科里奥克奇（木偶王）",
      clearTimeSec: 2282,
      clearTimeStr: "38:02",
      bossTimeSec: 37,
      bossTimeStr: "37秒",
      totalDmgM: 5.42,
      author: "Эхо по глистам 车队",
      title: "难 23 极限 37 秒秒杀木偶王",
      source: "全网公榜 #3（jrdota / midwaymadness 核验）",
      matchId: "#913873****",
      date: "2026-12-12",
      tags: ["37秒极速杀Boss", "38分02秒速通"],
      summary: "同款世界第一四核体系的极致提速局：全程仅用 38 分 02 秒，终局木偶王两阶段合计只活了 37 秒即被玛西+老奶奶吃满军团攻瞬间秒杀。",
      squad: [
        {
          slug: "snapfire", role: "清杂+破甲炮台", isAuthor: true,
          totalDmg: "2,640,000 (48.7%)", bossDmg: "580,000 (41.0%)", healing: "46,000", kd: "2,180 / 6",
          souvenirs: ["item_dark_carnival_relic_spread_shooter"],
          items: ["item_hydras_breath", "item_treads_of_ermacor", "item_greater_crit", "item_satanic"],
          augments: "霹雳铁手主堆攻击次数与减甲，极速清波压缩至 38 分钟完赛"
        },
        {
          slug: "marci", role: "37秒秒Boss核心",
          totalDmg: "1,710,000 (31.5%)", bossDmg: "620,000 (44.0%)", healing: "78,000", kd: "620 / 5",
          souvenirs: ["item_dark_carnival_relic_royal_escort_sash"],
          items: ["item_ultimate_scepter", "item_dc_spell_prism", "item_greater_crit", "item_treads_of_ermacor"],
          augments: "护卫全队高盾 + 怒拳破超高攻速，37 秒速溶双阶段木偶王"
        },
        {
          slug: "legion_commander", role: "永久叠攻发动机",
          totalDmg: "640,000 (11.8%)", bossDmg: "165,000 (11.7%)", healing: "55,000", kd: "490 / 7",
          souvenirs: ["item_dark_carnival_relic_aggrons_lucky_tibia"],
          items: ["item_treads_of_ermacor", "item_desolator", "item_satanic", "item_greater_crit"],
          augments: "角斗士集结主堆冷却与上限，一路高频刷新叠加攻击力"
        },
        {
          slug: "dazzle", role: "薄葬+编织减甲",
          totalDmg: "430,000 (7.9%)", bossDmg: "47,000 (3.3%)", healing: "82,000", kd: "310 / 8",
          souvenirs: ["item_dark_carnival_relic_dezun_charm"],
          items: ["item_starforge", "item_dc_spell_prism", "item_ultimate_scepter"],
          augments: "薄葬无缝保核 + 编织瞬间扒光木偶王护甲"
        }
      ]
    },
    {
      id: "run-d22-beibeihang",
      difficulty: 22,
      insanity: 17,
      diffLabel: "难度 22 · 疯魔 17",
      bracket: "i15",
      boss: "科里奥克奇（木偶王）",
      clearTimeSec: 2878,
      clearTimeStr: "47:58",
      bossTimeSec: 300,
      bossTimeStr: "5分00秒",
      totalDmgM: 5.42,
      author: "贝贝航 车队（国服）",
      title: "双盾双炮台最高纪录 · 玛尔斯 + 船长 57% 减伤",
      source: "国服双盾体系最高（jrdota #4 核验）",
      matchId: "#913694****",
      date: "2026-12-11",
      tags: ["第二体系最高", "船长57%减伤", "高容错抄作业"],
      summary: "不靠暗牧薄葬的极限稳健解：玛尔斯 13 条竞技场强化（+240 回血 / 击杀 +45% 攻）配奥术师护甲与赤红甲，船长 5 条朗姆酒强化实现全队 57% 延迟减伤 + 11.2 万治疗，风行者（散射棱镜 24 箭/秒）+ 老奶奶（幸运胫骨 66% 刷新）安全稳杀难 22 木偶王！",
      squad: [
        {
          slug: "mars", role: "超级前排 + 全队加攻", isAuthor: true,
          totalDmg: "782,328 (14.4%)", bossDmg: "24,187 (1.8%)", healing: "36,232", kd: "1,075 / 5",
          souvenirs: ["item_dark_carnival_relic_boomstick", "item_dark_carnival_relic_juxtapose"],
          items: ["item_ultimate_scepter", "item_crimson_guard", "item_dc_arcanists_armor", "item_shivas_guard"],
          augments: "热血竞技场 Lv.3 (13强化: 队友+240回血 / 击杀+45%攻击力 / 35%回血蓝 / 17.1s CD) · 猎枪长矛爆炸 325%"
        },
        {
          slug: "kunkka", role: "57%全队减伤 + 11万奶",
          totalDmg: "988,059 (18.2%)", bossDmg: "66,369 (5.0%)", healing: "112,581", kd: "938 / 3",
          souvenirs: ["item_dark_carnival_relic_captains_wheel"],
          items: ["item_treads_of_ermacor", "item_shivas_guard", "item_ristuls_devotion", "item_octarine_core", "item_ultimate_scepter", "item_dc_spell_prism"],
          augments: "朗姆酒 (5强化, -44% CDR: 57%延迟减伤 / 16.3s CD) · 幽灵船 10.8s CD · 船长舵轮 7s 持续 · 全队仅死 3 次"
        },
        {
          slug: "windrunner", role: "主Boss物理炮台",
          totalDmg: "2,507,007 (46.2%)", bossDmg: "678,400 (50.9%)", healing: "18,854", kd: "1,066 / 6",
          souvenirs: ["item_dark_carnival_relic_scattering_prism"],
          items: ["item_solar_crest", "item_greater_crit", "item_monkey_king_bar", "item_dc_ballista"],
          augments: "集中火力 Lv.3 (11强化: 20.1s CD / 22s持续 / 无缝覆盖) · 散射棱镜 (4强化: 每秒24箭)"
        },
        {
          slug: "snapfire", role: "副Boss物理炮台",
          totalDmg: "1,143,666 (21.1%)", bossDmg: "563,611 (42.3%)", healing: "51,217", kd: "287 / 7",
          souvenirs: ["item_dark_carnival_relic_aggrons_lucky_tibia"],
          items: ["item_greater_crit", "item_slippers_of_the_abyss", "item_watchers_gaze", "item_dc_ballista"],
          augments: "幸运胫骨 (8强化: +66%刷新概率) · 霹雳铁手 (5强化) · 爆炸伤害加成 +44%"
        }
      ]
    },
    {
      id: "run-d11-mars-troll",
      difficulty: 11,
      insanity: 6,
      diffLabel: "难度 11 · 疯魔 6",
      bracket: "i6",
      boss: "科里奥克奇（木偶王）",
      clearTimeSec: 2190,
      clearTimeStr: "36:30",
      bossTimeSec: 145,
      bossTimeStr: "2分25秒",
      totalDmgM: 4.18,
      author: "M2 社区开荒示范",
      title: "疯魔中层万金油 · 玛尔斯 + 破晓双护甲 + 巨魔炮台",
      source: "7029 疯魔中层推荐模板",
      matchId: "社区示范",
      date: "2026-12-12",
      tags: ["野排高容错", "双奥术师护甲", "稳过阿哈利姆"],
      summary: "专为疯魔 6~14 野排/开黑设计的超稳体系：玛尔斯 + 破晓双原生奥术师护甲轮流开盾硬顶，朗戈全程抬血加速，远程巨魔（弩炮+大炮+撒旦+风之杖）既能稳杀木偶王也能轻松打穿高魔抗阿哈利姆！",
      squad: [
        {
          slug: "mars", role: "前排主坦 + 奥术师护甲", isAuthor: true,
          totalDmg: "680,000 (16.3%)", bossDmg: "85,000 (7.1%)", healing: "32,000", kd: "740 / 2",
          souvenirs: ["item_dark_carnival_relic_colosseum", "item_dark_carnival_relic_boomstick"],
          items: ["item_dc_arcanists_armor", "item_crimson_guard", "item_shivas_guard", "item_wind_waker"],
          augments: "热血竞技场主堆加攻与回血，轮流开奥术师护甲吃满反伤与减伤"
        },
        {
          slug: "troll_warlord", role: "物理远程大核",
          totalDmg: "1,850,000 (44.3%)", bossDmg: "690,000 (57.5%)", healing: "58,000", kd: "1,120 / 2",
          souvenirs: ["item_dark_carnival_relic_eldwurms_heart", "item_dark_carnival_relic_blade_dance"],
          items: ["item_dc_ballista", "item_greater_crit", "item_satanic", "item_watchers_gaze", "item_wind_waker"],
          augments: "远程形态切大炮+弩炮+撒旦硬撸，无视高难 Boss 70%+ 魔抗"
        },
        {
          slug: "dawnbreaker", role: "副坦护甲 + 全图救场",
          totalDmg: "1,120,000 (26.8%)", bossDmg: "320,000 (26.7%)", healing: "89,000", kd: "860 / 1",
          souvenirs: ["item_dark_carnival_relic_royal_escort_sash", "item_dark_carnival_relic_colosseum"],
          items: ["item_dc_arcanists_armor", "item_dc_vindicators_axe", "item_satanic", "item_desolator"],
          augments: "双奥术师护甲错峰开启，大招随时飞落救场+减甲补输出"
        },
        {
          slug: "largo", role: "全队奶妈 + 增伤光环",
          totalDmg: "530,000 (12.7%)", bossDmg: "105,000 (8.7%)", healing: "145,000", kd: "420 / 1",
          souvenirs: ["item_dark_carnival_relic_frogling_flippers", "item_dark_carnival_relic_froglings"],
          items: ["item_ultimate_scepter", "item_dc_spell_prism", "item_wind_waker", "item_dc_boots_of_bearing"],
          augments: "全程节奏回血加速+风杖救人，全队极低阵亡率稳通关"
        }
      ]
    },
    {
      id: "run-d5-1life",
      difficulty: 5,
      insanity: 0,
      diffLabel: "难度 5 · 木偶王",
      bracket: "d5",
      boss: "科里奥克奇（木偶王）",
      clearTimeSec: 1880,
      clearTimeStr: "31:20",
      bossTimeSec: 112,
      bossTimeStr: "1分52秒",
      totalDmgM: 3.12,
      author: "站长 M2 实战示范",
      title: "难 5 稳过 1 命通关 · 玛尔斯炮台护甲流",
      source: "B站实战视频同款体系（无双法克）",
      matchId: "实战示范",
      date: "2026-12-10",
      tags: ["1命稳过难5", "零法克不依赖", "新手必抄"],
      summary: "针对 7026 以后法克削弱打造的最亲民难 5 通关阵容：玛尔斯大招养全队攻击力 + 奥术师护甲充能硬顶，火枪/飞机双炮台安全输出，朗戈稳血兜底，31 分钟轻松 1 命过难 5 解锁疯魔模式！",
      squad: [
        {
          slug: "mars", role: "护甲核心 + 加攻前排", isAuthor: true,
          totalDmg: "540,000 (17.3%)", bossDmg: "65,000 (8.2%)", healing: "28,000", kd: "620 / 0",
          souvenirs: ["item_dark_carnival_relic_colosseum"],
          items: ["item_dc_arcanists_armor", "item_crimson_guard", "item_shivas_guard"],
          augments: "竞技场加攻 + 奥术师护甲充能宝石，硬顶木偶王真身爆发"
        },
        {
          slug: "sniper", role: "超远炮台主C",
          totalDmg: "1,290,000 (41.3%)", bossDmg: "410,000 (51.9%)", healing: "14,000", kd: "980 / 0",
          souvenirs: ["item_dark_carnival_relic_gatling_core"],
          items: ["item_greater_crit", "item_dc_ballista", "item_satanic", "item_mjollnir"],
          augments: "站在安全边缘白嫖玛尔斯加攻，稳定融化木偶王两阶段"
        },
        {
          slug: "gyrocopter", role: "清杂副C炮台",
          totalDmg: "920,000 (29.5%)", bossDmg: "245,000 (31.0%)", healing: "22,000", kd: "890 / 0",
          souvenirs: ["item_dark_carnival_relic_spread_shooter"],
          items: ["item_dc_vindicators_axe", "item_satanic", "item_greater_crit", "item_wind_waker"],
          augments: "复仇者之斧+高射火炮清场极快，风杖躲滚轮零失误"
        },
        {
          slug: "largo", role: "核心奶妈辅助",
          totalDmg: "370,000 (11.9%)", bossDmg: "70,000 (8.9%)", healing: "118,000", kd: "310 / 0",
          souvenirs: ["item_dark_carnival_relic_frogling_flippers"],
          items: ["item_ultimate_scepter", "item_dc_boots_of_bearing", "item_wind_waker"],
          augments: "全队续航+移速光环，轻松 0 阵亡拿宇宙之王套装"
        }
      ]
    }
  ];

  function openLeaderboardReport(runId) {
    const run = LEADERBOARD_RUNS.find((r) => r.id === runId);
    if (!run || !$("lb-report-backdrop")) return;
    const ITEM_LOOKUP = {};
    (DATA?.shop_matrix?.items || []).forEach((it) => { ITEM_LOOKUP[it.id] = it; });
    Object.entries(DATA?.shop_matrix?.comp_meta || {}).forEach(([k, v]) => {
      if (!ITEM_LOOKUP[k]) ITEM_LOOKUP[k] = { id: k, cn: v.cn, icon: v.icon, cost: v.cost };
    });

    let activeSlot = 0;
    function renderModal() {
      const m = run.squad[activeSlot] || run.squad[0];
      const h = HERO_MAP[m.slug] || { cn: m.slug, en: m.slug, icon: "" };
      $("lb-report-title").textContent = `🏆 ${run.diffLabel} · ${run.title}`;
      $("lb-report-body").innerHTML = `
        <div class="lbr-meta">
          <span class="badge b-new">${esc(run.diffLabel)}</span>
          <span class="badge b-act2">👑 ${esc(run.boss)} · ${esc(run.bossTimeStr)}</span>
          <span class="badge b-chg">⏱️ 总用时 ${esc(run.clearTimeStr)}</span>
          ${run.isLive && !run.parsed ? `<button class="hh-mini-btn" id="lbr-sync-parse" type="button">🔄 同步 OpenDota 深度伤害</button>` : ""}
          <span class="lbr-src">${esc(run.author)} · ${esc(run.matchId)} · ${esc(run.date)}</span>
        </div>
        <p class="lbr-summary">${esc(run.summary)}</p>

        <div class="lbr-tabs">
          ${run.squad.map((p, idx) => {
            const ph = HERO_MAP[p.slug] || { cn: p.slug, icon: "" };
            return `<button class="lbr-tab ${idx === activeSlot ? "active" : ""}" data-lbr-slot="${idx}">
              ${ph.icon ? `<img src="${imgUrl(ph.icon)}" alt="${esc(ph.cn)}" />` : ""}
              <div>
                <strong>${esc(ph.cn)}</strong>
                <span>${esc(p.role)}</span>
              </div>
            </button>`;
          }).join("")}
        </div>

        <div class="lbr-player-card">
          <div class="lbr-player-head">
            <div style="display:flex;align-items:center;gap:12px;">
              ${h.icon ? `<img class="hh-dossier-avatar" style="width:78px;height:44px;" src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" />` : ""}
              <div>
                <div style="font-size:17px;font-weight:900;color:var(--ink);">${esc(h.cn)} <span style="font-size:12.5px;color:var(--hot);font-weight:700;">· ${esc(m.role)}</span></div>
                <div style="font-size:12px;color:var(--muted);margin-top:2px;">击杀 / 阵亡：<strong>${esc(m.kd)}</strong></div>
              </div>
            </div>
            <button class="btn-ghost cb-sm-btn" id="lbr-jump-hero">🧙 查 ${esc(h.cn)} 全部装备与纪念品 →</button>
          </div>

          <div class="lbr-stats-grid">
            <div class="lbr-stat"><span>全场总伤害</span><strong>${esc(m.totalDmg)}</strong></div>
            <div class="lbr-stat"><span>Boss 伤害</span><strong style="color:var(--hot);">${esc(m.bossDmg)}</strong></div>
            <div class="lbr-stat"><span>治疗量</span><strong style="color:var(--green);">${esc(m.healing)}</strong></div>
          </div>

          <div>
            <div class="hh-subhead" style="margin-top:0;">✧ 核心纪念品</div>
            <div class="lbr-chip-row">
              ${(m.souvenirs || []).map((rid) => {
                const r = ENTRY_MAP[rid];
                return `<span class="lbr-chip is-relic">
                  ${r?.icon ? `<img src="${imgUrl(r.icon)}" alt="" />` : ""}
                  <span>${esc(r?.title || rid)}</span>
                </span>`;
              }).join("")}
            </div>
          </div>

          <div>
            <div class="hh-subhead is-blue" style="margin-top:0;">🛒 关键成型装备与古董</div>
            <div class="lbr-chip-row">
              ${(m.items || []).map((iid) => {
                const it = ITEM_LOOKUP[iid] || ENTRY_MAP[iid];
                return `<span class="lbr-chip">
                  ${it?.icon ? `<img src="${imgUrl(it.icon)}" alt="" />` : ""}
                  <span>${esc(it?.cn || it?.title || iid)}</span>
                </span>`;
              }).join("")}
            </div>
          </div>

          <div class="lbr-aug-box">
            <strong>💎 核心宝石与强化思路：</strong>${esc(m.augments)}
          </div>
        </div>
      `;

      $("lb-report-body").querySelectorAll("[data-lbr-slot]").forEach((b) => {
        b.addEventListener("click", () => {
          activeSlot = parseInt(b.dataset.lbrSlot, 10);
          renderModal();
        });
      });
      if ($("lbr-jump-hero")) {
        $("lbr-jump-hero").addEventListener("click", () => {
          $("lb-report-backdrop").classList.remove("open");
          if (window.__openHeroHub) window.__openHeroHub(m.slug);
        });
      }
      if ($("lbr-sync-parse") && run.match_id) {
        $("lbr-sync-parse").addEventListener("click", async () => {
          const btn = $("lbr-sync-parse");
          btn.disabled = true;
          btn.textContent = "⏳ 同步中...";
          try {
            let odMatch = null;
            try {
              const r = await fetch(`https://api.opendota.com/api/matches/${encodeURIComponent(run.match_id)}`);
              if (r.ok) odMatch = await r.json();
            } catch {}
            const resp = await fetch(`${API_BASE}/api/refresh/${encodeURIComponent(run.match_id)}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ od_match: odMatch }),
            });
            const data = await resp.json();
            if (data.ok && data.parsed && data.run) {
              const idx = LEADERBOARD_RUNS.findIndex((x) => x.id === data.run.id);
              if (idx >= 0) LEADERBOARD_RUNS[idx] = data.run;
              if (window.__rerenderLB) window.__rerenderLB();
              openLeaderboardReport(data.run.id);
            } else {
              btn.textContent = "⏳ OpenDota 解析排队中，30秒后再试";
              setTimeout(() => { if ($("lbr-sync-parse")) { $("lbr-sync-parse").disabled = false; $("lbr-sync-parse").textContent = "🔄 同步 OpenDota 深度伤害"; } }, 3000);
            }
          } catch {
            btn.disabled = false;
            btn.textContent = "🔄 同步失败，点击重试";
          }
        });
      }
    }

    renderModal();
    $("lb-report-backdrop").classList.add("open");
  }

  function initLeaderboard() {
    if (!$("lb-podium") || !$("lb-table-wrap") || !DATA) return;

    const ITEM_LOOKUP = {};
    (DATA.shop_matrix?.items || []).forEach((it) => { ITEM_LOOKUP[it.id] = it; });

    const lbState = { bracket: "all", metric: "diff", hero: "", showAll: false };

    const BRACKETS = [
      { key: "all",  label: "全部核验战报" },
      { key: "i20",  label: "疯魔 20+ (难25)" },
      { key: "i15",  label: "疯魔 15–19 (难20–24)" },
      { key: "i6",   label: "疯魔 6–14" },
      { key: "agh",  label: "隐藏关阿哈利姆" },
      { key: "d5",   label: "难度 5 木偶王" },
      { key: "live", label: "OpenDota 实况抓取" },
    ];
    const METRICS = [
      { key: "diff", label: "🏔️ 最高难度" },
      { key: "time", label: "⏱️ 最快通关" },
      { key: "boss", label: "⚡ 木偶王速杀" },
      { key: "dmg",  label: "💥 最高全队伤害" },
      { key: "bdmg", label: "👑 最高 Boss 伤" },
      { key: "heal", label: "💚 最高全队治疗" },
    ];

    function runHealing(r) {
      if (typeof r.totalHealing === "number" && r.totalHealing > 0) return r.totalHealing;
      return (r.squad || []).reduce((acc, p) => {
        const n = parseInt(String(p.healing || "0").replace(/[^\d]/g, ""), 10);
        return acc + (isNaN(n) ? 0 : n);
      }, 0);
    }

    function runBossDmg(r) {
      if (typeof r.totalBossDmg === "number" && r.totalBossDmg > 0) return r.totalBossDmg;
      return (r.squad || []).reduce((acc, p) => {
        const m = String(p.bossDmg || "").replace(/,/g, "").match(/^(\d+)/);
        return acc + (m ? parseInt(m[1], 10) : 0);
      }, 0);
    }

    function metricDisplay(r) {
      if (lbState.metric === "boss") return { main: r.bossTimeSec < 9000 ? r.bossTimeStr : r.clearTimeStr, sub: r.diffLabel };
      if (lbState.metric === "time") return { main: r.clearTimeStr, sub: `${r.diffLabel} · ${r.boss}` };
      if (lbState.metric === "dmg")  return { main: r.totalDmgM > 0 ? `${r.totalDmgM.toFixed(2)}M` : "—", sub: `${r.diffLabel} · ${r.clearTimeStr}` };
      if (lbState.metric === "bdmg") {
        const bd = runBossDmg(r);
        return { main: bd > 0 ? `${(bd / 10000).toFixed(1)} 万` : "—", sub: `${r.diffLabel} · ${r.boss}` };
      }
      if (lbState.metric === "heal") {
        const hl = runHealing(r);
        return { main: hl > 0 ? `${(hl / 10000).toFixed(1)} 万` : "—", sub: `${r.diffLabel} · ${r.clearTimeStr}` };
      }
      if (r.difficulty > 0) {
        const bTxt = r.bossTimeStr !== "—" ? (r.bossTimeStr.startsWith("Boss") ? r.bossTimeStr : `Boss ${r.bossTimeStr}`) : r.clearTimeStr;
        return { main: `难度 ${r.difficulty}`, sub: r.insanity ? `疯魔 ${r.insanity} · ${bTxt}` : `木偶王 · ${r.clearTimeStr}` };
      }
      return { main: r.clearTimeStr, sub: `${r.diffLabel} · ${r.boss}` };
    }

    function getSortedRuns() {
      let list = LEADERBOARD_RUNS.filter((r) => {
        if (lbState.bracket === "live" && !r.isLive) return false;
        else if (lbState.bracket === "agh" && !(r.boss || "").includes("阿哈利姆")) return false;
        else if (lbState.bracket !== "all" && lbState.bracket !== "live" && lbState.bracket !== "agh" && r.bracket !== lbState.bracket) return false;
        if (lbState.hero && !r.squad.some((p) => p.slug === lbState.hero)) return false;
        if (lbState.metric === "boss" && r.bossTimeSec >= 9000) return false;
        if (lbState.metric === "dmg" && !(r.totalDmgM > 0)) return false;
        if (lbState.metric === "bdmg" && !(runBossDmg(r) > 0)) return false;
        if (lbState.metric === "heal" && !(runHealing(r) > 0)) return false;
        return true;
      });
      if (lbState.metric === "boss") list.sort((a, b) => a.bossTimeSec - b.bossTimeSec);
      else if (lbState.metric === "time") list.sort((a, b) => (a.clearTimeSec || 99999) - (b.clearTimeSec || 99999));
      else if (lbState.metric === "dmg") list.sort((a, b) => (b.totalDmgM || 0) - (a.totalDmgM || 0));
      else if (lbState.metric === "bdmg") list.sort((a, b) => runBossDmg(b) - runBossDmg(a));
      else if (lbState.metric === "heal") list.sort((a, b) => runHealing(b) - runHealing(a));
      else list.sort((a, b) => (b.difficulty - a.difficulty) || (a.bossTimeSec - b.bossTimeSec) || (a.clearTimeSec - b.clearTimeSec));
      return list;
    }

    function renderLB() {
      if ($("lb-count-pill")) $("lb-count-pill").textContent = `全榜共收录 ${LEADERBOARD_RUNS.length} 场核验胜局`;

      // Compute hot hero counts across all runs
      const heroCounts = {};
      LEADERBOARD_RUNS.forEach((r) => {
        (r.squad || []).forEach((p) => { heroCounts[p.slug] = (heroCounts[p.slug] || 0) + 1; });
      });
      const hotHeroes = Object.entries(heroCounts)
        .filter(([s]) => HERO_MAP[s])
        .sort((a, b) => b[1] - a[1]);

      const hotStripHtml = hotHeroes.slice(0, 12).map(([slug, cnt]) => {
        const h = HERO_MAP[slug];
        const on = lbState.hero === slug;
        return `<button class="hh-qfilter ${on ? "active" : ""}" data-lb-hero-chip="${esc(slug)}" style="display:inline-flex;align-items:center;gap:5px;padding:4px 9px;">
          <img src="${imgUrl(h.icon)}" alt="" style="width:20px;height:12px;object-fit:cover;border-radius:3px;" />
          <span>${esc(h.cn)}</span>
          <span style="opacity:0.7;font-size:11px;">${cnt}</span>
        </button>`;
      }).join("");

      $("lb-filter-rows").innerHTML = `
        <div class="lb-frow">
          <span class="tl-ctrl-lbl">难度段位：</span>
          ${BRACKETS.map((b) => `<button class="hh-qfilter ${lbState.bracket === b.key ? "active" : ""}" data-lb-br="${b.key}">${b.label}</button>`).join("")}
        </div>
        <div class="lb-frow">
          <span class="tl-ctrl-lbl">榜单维度：</span>
          ${METRICS.map((m) => `<button class="hh-qfilter ${lbState.metric === m.key ? "active" : ""}" data-lb-m="${m.key}">${m.label}</button>`).join("")}
          <select id="lb-hero-sel" class="sel" style="margin-left:auto;min-width:165px;">
            <option value="">按上榜英雄筛选（全部）</option>
            ${hotHeroes.map(([slug, cnt]) => {
              const h = HERO_MAP[slug];
              return `<option value="${esc(slug)}" ${lbState.hero === slug ? "selected" : ""}>${esc(h.cn)} (${cnt}场)</option>`;
            }).join("")}
          </select>
        </div>
        <div class="lb-frow">
          <span class="tl-ctrl-lbl">🔥 榜单高频英雄：</span>
          ${lbState.hero ? `<button class="hh-qfilter" data-lb-hero-chip="">全部英雄</button>` : ""}
          ${hotStripHtml}
        </div>`;

      $("lb-filter-rows").querySelectorAll("[data-lb-br]").forEach((b) => {
        b.addEventListener("click", () => { lbState.bracket = b.dataset.lbBr; lbState.showAll = false; renderLB(); });
      });
      $("lb-filter-rows").querySelectorAll("[data-lb-m]").forEach((b) => {
        b.addEventListener("click", () => { lbState.metric = b.dataset.lbM; lbState.showAll = false; renderLB(); });
      });
      $("lb-filter-rows").querySelectorAll("[data-lb-hero-chip]").forEach((b) => {
        b.addEventListener("click", () => {
          const slug = b.dataset.lbHeroChip;
          lbState.hero = lbState.hero === slug ? "" : slug;
          lbState.showAll = false;
          renderLB();
        });
      });
      if ($("lb-hero-sel")) {
        $("lb-hero-sel").addEventListener("change", () => { lbState.hero = $("lb-hero-sel").value; lbState.showAll = false; renderLB(); });
      }

      const runs = getSortedRuns();

      // Reigning Champions Strip (6 record highlights across all runs)
      if ($("lb-champions")) {
        const byDiff = LEADERBOARD_RUNS.slice().sort((a, b) => b.difficulty - a.difficulty)[0];
        const byTime = LEADERBOARD_RUNS.filter((r) => r.clearTimeSec > 0).sort((a, b) => a.clearTimeSec - b.clearTimeSec)[0];
        const byBoss = LEADERBOARD_RUNS.filter((r) => r.bossTimeSec < 9000).sort((a, b) => a.bossTimeSec - b.bossTimeSec)[0];
        const byDmg  = LEADERBOARD_RUNS.filter((r) => r.totalDmgM > 0).sort((a, b) => b.totalDmgM - a.totalDmgM)[0];
        const byHeal = LEADERBOARD_RUNS.filter((r) => runHealing(r) > 0).sort((a, b) => runHealing(b) - runHealing(a))[0];
        const byAgh  = LEADERBOARD_RUNS.find((r) => (r.boss || "").includes("阿哈利姆"));
        const champs = [
          byDiff && { lbl: "最高层数纪录", val: `难度 ${byDiff.difficulty}`, sub: `${byDiff.author} · 疯魔${byDiff.insanity}`, id: byDiff.id },
          byTime && { lbl: "最快通关纪录", val: byTime.clearTimeStr, sub: `${byTime.author} · ${byTime.diffLabel}`, id: byTime.id },
          byBoss && { lbl: "木偶王速杀", val: byBoss.bossTimeStr, sub: `${byBoss.author} · 难${byBoss.difficulty}`, id: byBoss.id },
          byDmg  && { lbl: "最高全队伤害", val: `${byDmg.totalDmgM.toFixed(2)}M`, sub: `${byDmg.author} · ${byDmg.diffLabel}`, id: byDmg.id },
          byHeal && { lbl: "最高全队治疗", val: `${(runHealing(byHeal) / 10000).toFixed(1)}万`, sub: `${byHeal.author} · ${byHeal.clearTimeStr}`, id: byHeal.id },
          byAgh  && { lbl: "隐藏阿哈利姆实况", val: byAgh.clearTimeStr, sub: `${byAgh.author} · 总伤${byAgh.totalDmgM}M`, id: byAgh.id },
        ].filter(Boolean);
        $("lb-champions").innerHTML = `
          <div class="lb-champ-grid">
            ${champs.map((c) => `
              <div class="lb-champ-card" data-lb-open="${esc(c.id)}" title="点击直接查看该纪录 4 人完整复盘">
                <span class="lb-champ-lbl">${esc(c.lbl)}</span>
                <strong class="lb-champ-val">${esc(c.val)}</strong>
                <span class="lb-champ-sub">${esc(c.sub)}</span>
              </div>`).join("")}
          </div>`;
      }

      if (!runs.length) {
        $("lb-podium").innerHTML = `<div class="hh-empty">当前筛选条件下暂无战报，点击右上角「提交你的胜局战报」抢占榜一！</div>`;
        $("lb-table-wrap").innerHTML = "";
        return;
      }

      // Olympic 2 - 1 - 3 Podium
      const top3 = runs.slice(0, 3);
      const podiumOrder = top3.length === 3
        ? [{ run: top3[1], rank: 2 }, { run: top3[0], rank: 1 }, { run: top3[2], rank: 3 }]
        : top3.map((r, i) => ({ run: r, rank: i + 1 }));

      $("lb-podium").innerHTML = `
        <div class="lb-podium-grid">
          ${podiumOrder.map(({ run, rank }) => {
            const md = metricDisplay(run);
            const medal = rank === 1 ? "👑 #1" : (rank === 2 ? "🥈 #2" : "🥉 #3");
            const coreIcons = [...new Set(run.squad.flatMap((p) => p.items.slice(0, 2)))].slice(0, 6);
            return `
              <article class="lb-pod-card rank-${rank}" data-lb-open="${esc(run.id)}">
                <div class="lb-pod-head">
                  <span class="lb-rank-pill rank-${rank}">${medal}</span>
                  <span class="lb-pod-date">${esc(run.date)}</span>
                </div>
                <div class="lb-pod-metric">
                  <strong>${esc(md.main)}</strong>
                  <span>${esc(md.sub)}</span>
                </div>
                <div class="lb-pod-squad">
                  ${run.squad.map((p) => {
                    const ph = HERO_MAP[p.slug] || { cn: p.slug, icon: "" };
                    return `<div class="lb-sq-tile">
                      ${ph.icon ? `<img src="${imgUrl(ph.icon)}" alt="${esc(ph.cn)}" />` : ""}
                      <span>${esc(ph.cn)}</span>
                    </div>`;
                  }).join("")}
                </div>
                <div class="lb-pod-title">${esc(run.title)}</div>
                <div class="lb-pod-author">${esc(run.author)} · 总用时 ${esc(run.clearTimeStr)}</div>
                <div class="lb-pod-tags">
                  ${run.tags.map((t) => `<span class="lb-tag">${esc(t)}</span>`).join("")}
                </div>
                <div class="lb-pod-icons">
                  ${coreIcons.map((iid) => {
                    const it = ITEM_LOOKUP[iid] || ENTRY_MAP[iid];
                    return it?.icon ? `<img src="${imgUrl(it.icon)}" alt="${esc(it.cn || it.title)}" title="${esc(it.cn || it.title)}" />` : "";
                  }).join("")}
                </div>
                <div class="lb-pod-foot">
                  <span class="lb-pod-src">${esc(run.source)}</span>
                  <span class="lb-report-cta">4人战报复盘 →</span>
                </div>
              </article>`;
          }).join("")}
        </div>`;

      // Dense Ranked Table (Top 20 with Expand All toggle)
      const visibleRuns = lbState.showAll ? runs : runs.slice(0, 20);
      $("lb-table-wrap").innerHTML = `
        <div class="lb-table-card">
          <div class="lb-table-head">
            <h3>📋 全部核验冲层榜单（点击任意行展开 4 人完整装备与纪念品）</h3>
            <span style="font-size:12px;color:var(--dim);">显示 ${visibleRuns.length} / 共 ${runs.length} 场战报</span>
          </div>
          <div class="lb-table-scroll">
            <table class="lb-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>4 人阵容</th>
                  <th>难度 / 标签</th>
                  <th>Boss / 治疗 / 伤害</th>
                  <th>总用时</th>
                  <th>核心体系与战报亮点</th>
                  <th>车队 / 复盘</th>
                </tr>
              </thead>
              <tbody>
                ${visibleRuns.map((r, i) => {
                  const healStr = runHealing(r) > 0 ? `奶 ${(runHealing(r) / 10000).toFixed(1)}万` : "";
                  const dmgStr = r.totalDmgM > 0 ? `总伤 ${r.totalDmgM.toFixed(2)}M` : "";
                  const subMetric = [r.bossTimeStr !== "—" ? r.bossTimeStr : "", dmgStr, healStr].filter(Boolean).join(" · ") || "—";
                  return `
                  <tr data-lb-open="${esc(r.id)}">
                    <td><span class="lb-rank-num rank-${i + 1}">#${i + 1}</span></td>
                    <td>
                      <div class="lb-tbl-squad">
                        ${r.squad.map((p) => {
                          const ph = HERO_MAP[p.slug] || { cn: p.slug, icon: "" };
                          return ph.icon ? `<img src="${imgUrl(ph.icon)}" alt="${esc(ph.cn)}" title="${esc(ph.cn)} (${esc(p.role)})" />` : "";
                        }).join("")}
                      </div>
                      <div class="lb-tbl-names">${r.squad.map((p) => esc(HERO_MAP[p.slug]?.cn || p.slug)).join(" · ")}</div>
                    </td>
                    <td><strong style="color:var(--hot);">${esc(r.diffLabel)}</strong></td>
                    <td><strong style="color:var(--green);font-size:12.5px;">${esc(subMetric)}</strong></td>
                    <td><strong>${esc(r.clearTimeStr)}</strong></td>
                    <td>
                      <div style="font-weight:700;color:var(--ink);">${esc(r.title)}</div>
                      <div style="font-size:11.5px;color:var(--dim);margin-top:2px;">${r.tags.join(" · ")}</div>
                    </td>
                    <td>
                      <div style="font-size:12px;color:var(--muted);margin-bottom:4px;">${esc(r.author)}</div>
                      <button class="hh-mini-btn" type="button">查看 4 人复盘 →</button>
                    </td>
                  </tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>
          ${runs.length > 20 ? `
            <div style="padding:12px 16px;text-align:center;border-top:1px solid var(--line);">
              <button class="btn-ghost cb-sm-btn" id="lb-toggle-all">
                ${lbState.showAll ? "收起至前 20 名 ↑" : `展开查看全部 ${runs.length} 场战报 ↓`}
              </button>
            </div>` : ""}
        </div>`;

      if ($("lb-toggle-all")) {
        $("lb-toggle-all").addEventListener("click", () => { lbState.showAll = !lbState.showAll; renderLB(); });
      }

      document.querySelectorAll("#leaderboard [data-lb-open]").forEach((el) => {
        el.addEventListener("click", () => openLeaderboardReport(el.dataset.lbOpen));
      });
    }

    // Bind report & submit modals
    if ($("close-lb-report")) $("close-lb-report").addEventListener("click", () => $("lb-report-backdrop").classList.remove("open"));
    if ($("lb-report-backdrop")) $("lb-report-backdrop").addEventListener("click", (ev) => {
      if (ev.target === $("lb-report-backdrop")) $("lb-report-backdrop").classList.remove("open");
    });
    if ($("open-lb-submit")) $("open-lb-submit").addEventListener("click", () => $("lb-submit-backdrop").classList.add("open"));
    if ($("close-lb-submit")) $("close-lb-submit").addEventListener("click", () => $("lb-submit-backdrop").classList.remove("open"));
    if ($("lb-submit-backdrop")) $("lb-submit-backdrop").addEventListener("click", (ev) => {
      if (ev.target === $("lb-submit-backdrop")) $("lb-submit-backdrop").classList.remove("open");
    });

    function buildSubmitText() {
      const mid = ($("lbs-match")?.value || "").trim() || "待补充";
      const diff = $("lbs-diff")?.value || "10";
      const author = ($("lbs-author")?.value || "").trim() || "匿名车队";
      const title = ($("lbs-title")?.value || "").trim() || `难度 ${diff} 胜局战报`;
      const notes = ($("lbs-notes")?.value || "").trim() || "无";
      return `【迷幻奇境排行榜战报】\n• 比赛编号：${mid}\n• 通关难度：难度 ${diff}\n• 车队：${author}\n• 标题：${title}\n• 亮点：${notes}\n• 榜单：https://dota2midway.site/#/leaderboard`;
    }

    function mergeLiveRun(run) {
      if (!run || !run.id) return;
      const idx = LEADERBOARD_RUNS.findIndex((x) => x.id === run.id || (run.match_id && x.match_id === run.match_id));
      if (idx >= 0) LEADERBOARD_RUNS[idx] = run;
      else LEADERBOARD_RUNS.push(run);
    }

    async function doLiveImport({ matchId, difficulty, title, author, notes, statusEl, buttonEl, closeModal }) {
      const cleanId = String(matchId || "").replace(/\D/g, "");
      const setSt = (msg, cls = "") => {
        if (!statusEl) return;
        statusEl.textContent = msg;
        statusEl.className = `lb-qi-status ${cls}`;
      };
      if (!/^\d{8,12}$/.test(cleanId)) {
        setSt("❌ 请输入正确的 8–12 位 Dota 2 比赛编号（纯数字，例如 9139059019）。", "is-err");
        return;
      }
      const origTxt = buttonEl ? buttonEl.textContent : "";
      if (buttonEl) { buttonEl.disabled = true; buttonEl.textContent = "⏳ 抓取中..."; }
      try {
        setSt("⏳ 1/2 正在直连 OpenDota 公开接口免费抓取比赛数据...", "is-busy");
        let odMatch = null;
        try {
          const odRes = await fetch(`https://api.opendota.com/api/matches/${encodeURIComponent(cleanId)}`);
          if (odRes.ok) odMatch = await odRes.json();
        } catch {}

        setSt("⏳ 2/2 正在核验 4 人胜局、解码 1,797 件装备并写入 Cloudflare 榜单...", "is-busy");
        const resp = await fetch(`${API_BASE}/api/import`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            match_id: cleanId,
            difficulty: parseInt(difficulty, 10) || 10,
            title: title || "",
            author: author || "",
            notes: notes || "",
            od_match: odMatch,
          }),
        });
        const data = await resp.json();
        if (!resp.ok || !data.ok) {
          setSt(`❌ ${data.error || "抓取失败，请确认比赛编号正确且已公开比赛数据"}`, "is-err");
          return;
        }
        if (data.queued_parse) {
          fetch(`https://api.opendota.com/api/request/${encodeURIComponent(cleanId)}`, { method: "POST" }).catch(() => {});
        }
        mergeLiveRun(data.run);
        renderLB();
        initHomeWidgets();
        setSt(
          data.queued_parse
            ? `✅ 导入成功！已核验 4 人胜局与全部装备（OpenDota 深度伤害解析排队中，约 30 秒后可点同步）。`
            : `✅ 深度抓取成功！已自动解析 4 人阵容、6 格装备与 Boss 伤害并实时上榜！`,
          "is-ok"
        );
        if (closeModal && $("lb-submit-backdrop")) $("lb-submit-backdrop").classList.remove("open");
        openLeaderboardReport(data.run.id);
      } catch (err) {
        setSt(`❌ 网络请求失败：${err.message || err}`, "is-err");
      } finally {
        if (buttonEl) { buttonEl.disabled = false; buttonEl.textContent = origTxt; }
      }
    }

    if ($("lb-qi-btn")) {
      $("lb-qi-btn").addEventListener("click", () => {
        doLiveImport({
          matchId: $("lb-qi-id")?.value,
          difficulty: $("lb-qi-diff")?.value,
          title: $("lb-qi-title")?.value,
          statusEl: $("lb-qi-status"),
          buttonEl: $("lb-qi-btn"),
          closeModal: false,
        });
      });
    }
    if ($("lbs-auto-btn")) {
      $("lbs-auto-btn").addEventListener("click", () => {
        doLiveImport({
          matchId: $("lbs-match")?.value,
          difficulty: $("lbs-diff")?.value,
          title: $("lbs-title")?.value,
          author: $("lbs-author")?.value,
          notes: $("lbs-notes")?.value,
          statusEl: $("lbs-status"),
          buttonEl: $("lbs-auto-btn"),
          closeModal: true,
        });
      });
    }
    if ($("lbs-copy-btn")) {
      $("lbs-copy-btn").addEventListener("click", async () => {
        const txt = buildSubmitText();
        try {
          await navigator.clipboard.writeText(txt);
          $("lbs-copy-btn").textContent = "已复制战报 ✓";
          setTimeout(() => { $("lbs-copy-btn").textContent = "📋 复制文字战报发群"; }, 2000);
        } catch {
          window.prompt("复制战报：", txt);
        }
      });
    }

    window.__rerenderLB = () => {
      renderLB();
      initHomeWidgets();
    };

    // Hydrate live runs from Cloudflare D1 on load
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/runs?limit=150`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (data.ok && Array.isArray(data.runs)) {
          data.runs.forEach(mergeLiveRun);
          renderLB();
          initHomeWidgets();
          if ($("lb-api-pill")) {
            $("lb-api-pill").innerHTML = `<span class="live-dot"></span> Cloudflare 实时库在线 · ${data.runs.length} 场实况抓取`;
          }
        }
      } catch {
        if ($("lb-api-pill")) {
          $("lb-api-pill").textContent = "⚡ 本地精选榜单模式";
        }
      }
    })();

    renderLB();
  }

  // =========================================================================
  // Home View Widgets (Top-3 Hall of Fame Preview + 31-Hero Quick Strip)
  // =========================================================================
  function initHomeWidgets() {
    if ($("home-lb-preview")) {
      const top3 = [LEADERBOARD_RUNS[0], LEADERBOARD_RUNS[2], LEADERBOARD_RUNS[3]];
      $("home-lb-preview").innerHTML = `
        <div class="home-lb-grid">
          ${top3.map((r, i) => `
            <article class="home-lb-card" data-home-lb="${esc(r.id)}">
              <div class="home-lb-top">
                <span class="lb-rank-pill rank-${i + 1}">${i === 0 ? "👑 最高纪录" : (i === 1 ? "⚡ 37秒速杀" : "🛡️ 国服双盾最高")}</span>
                <span class="home-lb-diff">${esc(r.diffLabel)}</span>
              </div>
              <div class="home-lb-title">${esc(r.title)}</div>
              <div class="home-lb-squad">
                ${r.squad.map((p) => {
                  const ph = HERO_MAP[p.slug] || { cn: p.slug, icon: "" };
                  return `<div class="home-lb-hero">
                    ${ph.icon ? `<img src="${imgUrl(ph.icon)}" alt="${esc(ph.cn)}" loading="lazy" />` : ""}
                    <span>${esc(ph.cn)}</span>
                  </div>`;
                }).join("")}
              </div>
              <div class="home-lb-foot">
                <span>${esc(r.author)} · Boss ${esc(r.bossTimeStr)}</span>
                <span style="color:var(--hot);font-weight:700;">看 4 人出装 →</span>
              </div>
            </article>`).join("")}
        </div>`;

      $("home-lb-preview").querySelectorAll("[data-home-lb]").forEach((card) => {
        card.addEventListener("click", () => openLeaderboardReport(card.dataset.homeLb));
      });
    }

    if ($("home-hero-strip") && DATA) {
      $("home-hero-strip").innerHTML = `
        <div class="hh-hero-grid">
          ${DATA.heroes.map((h) => {
            const tagHtml = h.tag === "NEW"
              ? `<span class="hh-tile-tag is-new">NEW</span>`
              : (h.tag === "ACT2" ? `<span class="hh-tile-tag is-act2">2幕</span>` : "");
            return `
              <button class="hh-hero-tile" data-home-hero="${esc(h.slug)}" title="点击查看 ${esc(h.cn)} 全部装备、古董与纪念品">
                ${tagHtml}
                <img src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" loading="lazy" decoding="async" />
                <span class="hh-hero-tile-name">${esc(h.cn)}</span>
              </button>`;
          }).join("")}
        </div>`;

      $("home-hero-strip").querySelectorAll("[data-home-hero]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (window.__openHeroHub) window.__openHeroHub(btn.dataset.homeHero);
        });
      });
    }
  }

  // =========================================================================
  // Spotlight Quick Search Modal (Shortcut: / or Cmd+K)
  // =========================================================================
  function initQuickSearch() {
    const backdrop = $("quick-search-backdrop");
    const input = $("qs-input");
    const resWrap = $("qs-results");
    if (!backdrop || !input || !resWrap || !DATA) return;

    let activeIdx = 0;
    let currentHits = [];

    function openQS() {
      backdrop.classList.add("open");
      input.value = "";
      renderQS("");
      setTimeout(() => input.focus(), 30);
    }
    function closeQS() {
      backdrop.classList.remove("open");
    }

    function executeHit(hit) {
      closeQS();
      if (!hit) return;
      if (hit.type === "hero") {
        if (window.__openHeroHub) window.__openHeroHub(hit.id);
      } else if (hit.type === "item") {
        if (window.__openShopMatrixItem) window.__openShopMatrixItem(hit.id);
      } else if (hit.type === "entry") {
        state.category = hit.cat || "";
        state.hero = "";
        state.q = "";
        state.entryId = hit.id;
        state.page = 1;
        navigateTo("catalog");
        render();
      }
    }

    function renderQS(rawQ) {
      const q = rawQ.trim().toLowerCase();
      const hits = [];
      if (!q) {
        // Default popular suggestions
        ["arc_warden", "mars", "snapfire", "legion_commander", "marci", "dazzle", "invoker"].forEach((slug) => {
          const h = HERO_MAP[slug];
          if (h) hits.push({ type: "hero", id: h.slug, title: h.cn, sub: `${h.en} · ${(h.shop_items || []).length}大件 / ${(h.shop_antiques || []).length}古董 / ${h.total_relics}纪念品`, icon: h.icon, tag: "英雄速查" });
        });
        ["item_dc_arcanists_armor", "item_mage_slayer", "item_dc_vindicators_axe", "item_wind_waker"].forEach((iid) => {
          const it = (DATA.shop_matrix?.items || []).find((x) => x.id === iid);
          if (it) hits.push({ type: "item", id: it.id, title: it.cn, sub: `${it.en} · ${it.cost ? it.cost + "g" : "装备池反查"}`, icon: it.icon, tag: "装备反查" });
        });
      } else {
        DATA.heroes.forEach((h) => {
          const hay = [h.cn, h.en, h.slug, ...(SHARED_HERO_ALIASES[h.slug] || [])].join(" ").toLowerCase();
          if (hay.includes(q)) {
            hits.push({ type: "hero", id: h.slug, title: h.cn, sub: `${h.en} · 点开看全部装备与纪念品`, icon: h.icon, tag: "英雄速查" });
          }
        });
        (DATA.shop_matrix?.items || []).forEach((it) => {
          const hay = `${it.cn} ${it.en} ${it.id}`.toLowerCase();
          if (hay.includes(q)) {
            hits.push({ type: "item", id: it.id, title: it.cn, sub: `${it.en}${it.cost ? ` · ${it.cost.toLocaleString()}g` : ""}`, icon: it.icon, tag: "商店装备" });
          }
        });
        DATA.entries.forEach((e) => {
          if (hits.length >= 28) return;
          if (e.category === "relic" || e.category === "antique" || e.category === "hero") {
            if ((e.title + " " + e.en + " " + e.id).toLowerCase().includes(q)) {
              hits.push({ type: "entry", id: e.id, cat: e.category, title: e.title, sub: `${CAT_META[e.category]?.label || e.category} · ${e.en || ""}`, icon: e.icon, tag: CAT_META[e.category]?.label || "图鉴" });
            }
          }
        });
      }

      currentHits = hits.slice(0, 18);
      activeIdx = 0;

      if (!currentHits.length) {
        resWrap.innerHTML = `<div class="hh-empty">没找到匹配「${esc(rawQ)}」的英雄、装备或纪念品</div>`;
        return;
      }

      resWrap.innerHTML = currentHits.map((h, i) => `
        <button class="qs-row ${i === 0 ? "active" : ""}" data-qs-idx="${i}">
          ${h.icon ? `<img class="qs-ico ${h.type === "hero" ? "is-hero" : ""}" src="${imgUrl(h.icon)}" alt="" />` : `<span class="qs-ico-ph">✦</span>`}
          <div class="qs-main">
            <strong>${esc(h.title)}</strong>
            <span>${esc(h.sub)}</span>
          </div>
          <span class="qs-tag">${esc(h.tag)}</span>
        </button>`).join("");

      resWrap.querySelectorAll("[data-qs-idx]").forEach((btn) => {
        btn.addEventListener("click", () => executeHit(currentHits[parseInt(btn.dataset.qsIdx, 10)]));
      });
    }

    if ($("open-quick-search")) $("open-quick-search").addEventListener("click", openQS);
    if ($("stage-open-search")) $("stage-open-search").addEventListener("click", openQS);
    if ($("close-quick-search")) $("close-quick-search").addEventListener("click", closeQS);
    backdrop.addEventListener("click", (ev) => { if (ev.target === backdrop) closeQS(); });

    input.addEventListener("input", () => renderQS(input.value));
    input.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowDown") {
        ev.preventDefault();
        if (currentHits.length) {
          activeIdx = (activeIdx + 1) % currentHits.length;
          resWrap.querySelectorAll(".qs-row").forEach((r, i) => r.classList.toggle("active", i === activeIdx));
          resWrap.querySelector(".qs-row.active")?.scrollIntoView({ block: "nearest" });
        }
      } else if (ev.key === "ArrowUp") {
        ev.preventDefault();
        if (currentHits.length) {
          activeIdx = (activeIdx - 1 + currentHits.length) % currentHits.length;
          resWrap.querySelectorAll(".qs-row").forEach((r, i) => r.classList.toggle("active", i === activeIdx));
          resWrap.querySelector(".qs-row.active")?.scrollIntoView({ block: "nearest" });
        }
      } else if (ev.key === "Enter") {
        ev.preventDefault();
        executeHit(currentHits[activeIdx]);
      }
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        closeQS();
        if ($("lb-report-backdrop")) $("lb-report-backdrop").classList.remove("open");
        if ($("lb-submit-backdrop")) $("lb-submit-backdrop").classList.remove("open");
        if ($("updates-backdrop")) $("updates-backdrop").classList.remove("open");
        return;
      }
      const tag = (document.activeElement?.tagName || "").toLowerCase();
      const inInput = tag === "input" || tag === "textarea" || tag === "select";
      if ((ev.key === "/" && !inInput) || ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k")) {
        ev.preventDefault();
        openQS();
      }
    });
  }

  // =========================================================================
  // Real-Time Dota 2 Hotfix & Site Update Monitor (Cloudflare Cron + D1)
  // =========================================================================
  function initUpdateMonitor() {
    let latestData = null;

    function fmtRelTime(isoOrUnix) {
      if (!isoOrUnix) return "刚刚";
      const ms = typeof isoOrUnix === "number" ? isoOrUnix * 1000 : Date.parse(isoOrUnix);
      if (isNaN(ms)) return String(isoOrUnix);
      const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
      if (diffSec < 60) return "刚刚";
      if (diffSec < 3600) return `${Math.floor(diffSec / 60)} 分钟前`;
      if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} 小时前`;
      return new Date(ms).toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
    }

    const KNOWN_PATCH_NOTES = {
      "7030": "熊战士 A 杖激怒 CD 修复 · 噬魂鬼自动机狂暴 35%→30%（掉血 1→4%/s）· 琼英碧灵文案清理",
      "7029": "新增「笨拙（Clumsy）」精英词缀 · 迷幻奇境机制与数值热修",
      "7028": "纪念品「纷争面纱（Veil of Avernus）」修复与英雄平衡微调",
      "7026": "终局 Boss 不再吃法克逃课减伤 · 亲王短刀补回 -40% 法克被动 · 迷幻奇境大平衡",
      "7022": "裂魂人被动与部分英雄/纪念品交互修复",
      "7021": "限时特惠槽位（LimitedTimeOffer）机制与商店池微调",
      "7020": "暗黑狂欢第 2 幕大型更新：破晓辰星 & 贝格至友上线、4 件新古董、疯魔模式与阿哈利姆隐藏关",
      "7015": "基础客户端与迷幻奇境前置资源更新",
    };

    function formatDotaCommitSummary(c) {
      if (c.version && KNOWN_PATCH_NOTES[c.version]) {
        return KNOWN_PATCH_NOTES[c.version];
      }
      const raw = String(c.message || "");
      const filesM = raw.match(/(\d+)\s*files?/i);
      const fileCnt = filesM ? `${filesM[1]} 个客户端文件变动` : "客户端文件热修";
      const dcFiles = [...raw.matchAll(/dark_carnival\/[^\s,]+/g)].map((m) => m[0].split("/").pop());
      const uniqueDc = [...new Set(dcFiles)].slice(0, 2);
      if (uniqueDc.length) {
        return `${fileCnt}（涉及迷幻奇境：${uniqueDc.join("、")} 等）`;
      }
      const clean = raw.replace(/^\d+\s*\|\s*\d+\s*files?\s*\|\s*/i, "").trim();
      return `${fileCnt}${clean ? ` · ${clean.slice(0, 64)}` : ""}`;
    }

    function formatSiteCommitSummary(c) {
      const m = String(c.message || "").replace(/^(feat|fix|chore|style|docs)(\([^)]+\))?:\s*/i, "").trim();
      if (m.includes("Stages/NPCs")) return "新增关卡/16位NPC决策、N1-N50 Boss动态缩放、64节点齿轮树与装备镶孔数";
      if (m.includes("OpenDota Match ID")) return "上线 Cloudflare 免费比赛编号自动抓取排行榜与实时热修监控";
      if (m.includes("Dark Carnival multi-view SPA")) return "升级暗黑狂欢多页面架构、奥运领奖台排行榜、英雄梯度榜与全局速查";
      if (m.includes("Hero Hub")) return "新增「点英雄秒查装备与纪念品」一站式面板";
      if (m.includes("Aghanim") || m.includes("boss") || m.includes("MR")) return "补齐疯魔高难 Boss 护甲/魔抗精确缩放表";
      return m;
    }

    function renderMonitorContent(data) {
      if (!data || !data.ok) {
        return `<div class="hh-empty">暂时无法连接 Cloudflare 监控节点，请稍后重试。</div>`;
      }
      const curSiteVer = String(DATA?.version || "7029");
      const latestVer = data.latest_dota_version || "—";
      const hasNewer = latestVer && /^\d+$/.test(latestVer) && parseInt(latestVer, 10) > parseInt(curSiteVer, 10);
      const lb = data.leaderboard_stats || {};

      const filesHtml = (data.latest_dota_files || []).length
        ? `<div style="min-width:0;">
            <div class="hh-subhead is-blue" style="margin-top:0;">📂 最新客户端 ${esc(latestVer)} 改动的迷幻奇境文件（${data.latest_dota_files.length} 个）</div>
            <div class="lm-files-wrap">
              ${data.latest_dota_files.map((f) => `<span class="lm-file-chip">${esc(f.file)} (+${f.additions}/-${f.deletions})</span>`).join("")}
            </div>
          </div>`
        : "";

      const dotaListHtml = (data.dota_commits || []).map((c, i) => `
        <div class="lm-commit-row ${i === 0 ? "is-latest" : ""}">
          <span class="badge ${i === 0 ? "b-new" : "b-act2"}">${c.version ? `Client ${esc(c.version)}` : esc(c.sha)}</span>
          <a class="lm-commit-msg" href="${esc(c.url)}" target="_blank" rel="noopener" title="${esc(c.message)}">${esc(formatDotaCommitSummary(c))}</a>
          <span class="lm-commit-meta"><span>${esc(fmtRelTime(c.date))}</span><a href="${esc(c.url)}" target="_blank" rel="noopener" style="color:var(--hot);">Diff ↗</a></span>
        </div>`).join("");

      const siteListHtml = (data.site_commits || []).map((c) => `
        <div class="lm-commit-row">
          <code style="color:var(--green);">${esc(c.sha)}</code>
          <a class="lm-commit-msg" href="${esc(c.url)}" target="_blank" rel="noopener" title="${esc(c.message)}">${esc(formatSiteCommitSummary(c))}</a>
          <span class="lm-commit-meta"><span>${esc(fmtRelTime(c.date))}</span></span>
        </div>`).join("");

      return `
        <div style="display:grid;gap:14px;min-width:0;">
          <div class="lm-summary-grid">
            <div class="lm-stat-box">
              <span>Dota 2 官方最新客户端</span>
              <strong style="color:${hasNewer ? "var(--hot)" : "var(--green)"};">Client ${esc(latestVer)} ${hasNewer ? "✨ 有新热修" : "✓ 已同步"}</strong>
              <small>SHA ${esc(data.latest_dota_sha || "—")} · ${esc(fmtRelTime(data.latest_dota_date))}</small>
            </div>
            <div class="lm-stat-box">
              <span>Cloudflare Cron 自动巡检</span>
              <strong style="color:var(--green);">每 15 分钟自动监控</strong>
              <small>上次检测：${esc(fmtRelTime(data.checked_at))}</small>
            </div>
            <div class="lm-stat-box">
              <span>实时排行榜 D1 数据库</span>
              <strong style="color:var(--blue);">${lb.total_runs || 0} 场实况抓取</strong>
              <small>${lb.max_difficulty ? `实况最高难度 ${lb.max_difficulty}` : "等待玩家导入更多战报"}</small>
            </div>
          </div>

          ${filesHtml}

          <div style="min-width:0;">
            <div class="hh-subhead" style="margin-top:0;">⚡ Dota 2 官方迷幻奇境热修时间线（GameTracking-Dota2 实况）</div>
            <div class="lm-list">${dotaListHtml || '<div class="hh-empty">暂无提交记录</div>'}</div>
          </div>

          <div style="min-width:0;">
            <div class="hh-subhead is-green" style="margin-top:0;">🌐 本图鉴站最新更新记录（dota2midway.site）</div>
            <div class="lm-list">${siteListHtml || '<div class="hh-empty">暂无更新记录</div>'}</div>
          </div>
        </div>`;
    }

    async function loadUpdates(force = false) {
      const btns = [$("upd-force-btn"), $("patch-force-check")].filter(Boolean);
      if (force) btns.forEach((b) => { b.disabled = true; b.textContent = "⏳ 检测中..."; });
      try {
        const res = await fetch(`${API_BASE}/api/updates${force ? "?force=1" : ""}`, {
          method: force ? "POST" : "GET",
        });
        const data = await res.json();
        latestData = data;

        const curSiteVer = String(DATA?.version || "7029");
        const latestVer = data.latest_dota_version || curSiteVer;
        const hasNewer = /^\d+$/.test(latestVer) && parseInt(latestVer, 10) > parseInt(curSiteVer, 10);

        if ($("open-updates-monitor")) {
          $("open-updates-monitor").classList.toggle("has-new", hasNewer);
        }
        if ($("live-upd-badge")) {
          $("live-upd-badge").textContent = hasNewer ? `${latestVer} 新!` : `${latestVer}`;
        }
        if ($("stage-live-text")) {
          $("stage-live-text").textContent = hasNewer
            ? `监控到新热修 Client ${latestVer}（${fmtRelTime(data.latest_dota_date)}）· 点看改动`
            : `实时监控中 · 官方最新 Client ${latestVer}（${fmtRelTime(data.checked_at)} 检测）`;
        }
        const html = renderMonitorContent(data);
        if ($("patch-live-body")) $("patch-live-body").innerHTML = html;
        if ($("updates-modal-body")) $("updates-modal-body").innerHTML = html;
      } catch {
        if ($("stage-live-text")) $("stage-live-text").textContent = "实时热修监控就绪 · 点此查看";
      } finally {
        if (force) {
          if ($("upd-force-btn")) { $("upd-force-btn").disabled = false; $("upd-force-btn").textContent = "🔄 立即检测"; }
          if ($("patch-force-check")) { $("patch-force-check").disabled = false; $("patch-force-check").textContent = "🔄 立即检查最新热修"; }
        }
      }
    }

    const openModal = () => {
      if ($("updates-backdrop")) $("updates-backdrop").classList.add("open");
      if (!latestData) loadUpdates(false);
    };
    if ($("open-updates-monitor")) $("open-updates-monitor").addEventListener("click", openModal);
    if ($("stage-open-monitor")) $("stage-open-monitor").addEventListener("click", openModal);
    if ($("close-updates")) $("close-updates").addEventListener("click", () => $("updates-backdrop").classList.remove("open"));
    if ($("updates-backdrop")) $("updates-backdrop").addEventListener("click", (ev) => {
      if (ev.target === $("updates-backdrop")) $("updates-backdrop").classList.remove("open");
    });
    if ($("upd-force-btn")) $("upd-force-btn").addEventListener("click", () => loadUpdates(true));
    if ($("patch-force-check")) $("patch-force-check").addEventListener("click", () => loadUpdates(true));

    loadUpdates(false);
    // Auto-poll every 5 minutes while page is open
    setInterval(() => loadUpdates(false), 5 * 60 * 1000);
  }

  // =========================================================================
  // Stages, Routes, Event NPCs & Mid-Boss Dynamic Scaler (#stages-hub)
  // =========================================================================
  function initStagesHub() {
    const body = $("st-body");
    if (!body) return;

    const STAGES_DATA = [
      { id: "1-1", act: 1, type: "常规战", gold: 800,  xp: 760,  chick: 500,  cap: "1,000g",  reroll: "50g",  encs: "近战小丑 / 泡泡蛙 / 宇宙恐魔", npcs: "拉比克 25% (疯魔6+) · 蛋叔 50% (N2+)" },
      { id: "1-2", act: 1, type: "常规战", gold: 1100, xp: 1000, chick: 750,  cap: "2,000g",  reroll: "50g",  encs: "远程小丑 / 眩晕蛙 / 宇宙虹吸", npcs: "命贩阿斯摩蒂尔起刷 · 幕1奇遇任务" },
      { id: "1-3", act: 1, type: "常规战", gold: 1500, xp: 1600, chick: 1050, cap: "3,000g",  reroll: "50g",  encs: "巨型小丑 / 萨满蛙 / 宇宙穿刺", npcs: "命贩阿斯摩蒂尔 · 幕1奇遇任务" },
      { id: "1-4", act: 1, type: "幕1 Boss", gold: 2000, xp: 2100, chick: 1300, cap: "3,000g", reroll: "50g",  encs: "帕格纳 / 潮汐 / 噬魂鬼自动机（3选1）", npcs: "命贩阿斯摩蒂尔 · 过关出首件大件" },
      { id: "1-5", act: 1, type: "杂耍游戏", gold: 0,    xp: 0,    chick: 0,    cap: "4,000g",  reroll: "50g",  encs: "独轮车竞速 / 走钢丝 / 滚球狂飙", npcs: "老铁（强化铁匠）起刷 · 奖励大量金币" },
      { id: "2-1", act: 2, type: "常规战", gold: 2000, xp: 2200, chick: 1850, cap: "6,000g",  reroll: "125g", encs: "杂技小丑 / 潜行蛙 / 分裂恐魔", npcs: "蛋叔 50% · 老铁 · 命贩 · 幕2奇遇" },
      { id: "2-2", act: 2, type: "常规战", gold: 2250, xp: 2600, chick: 2100, cap: "10,000g", reroll: "125g", encs: "派炮台 / 育母蛛群 / 宇宙海象", npcs: "复印哥（Ditto）起刷！全价大件解锁" },
      { id: "2-3", act: 2, type: "常规战", gold: 2500, xp: 3000, chick: 2400, cap: "10,000g", reroll: "125g", encs: "小丑射手 / 秘术蛙 / 宇宙巨牙", npcs: "调谐师（Augment Tuner）起刷 · 复印哥" },
      { id: "2-4", act: 2, type: "幕2 Boss", gold: 3000, xp: 3400, chick: 2650, cap: "10,000g", reroll: "125g", encs: "巫妖 / 斯温 / 变体精灵自动机（3选1）", npcs: "破烂王（Scrappy）起刷 · 命贩最终关" },
      { id: "2-5", act: 2, type: "杂耍游戏", gold: 0,    xp: 0,    chick: 0,    cap: "10,000g", reroll: "125g", encs: "玩家擂台 / 人肉大炮 / 神秘盲盒", npcs: "老铁最终起刷关 · 复印哥 · 破烂王" },
      { id: "3-1", act: 3, type: "常规战", gold: 3000, xp: 5600, chick: 3200, cap: "10,000g", reroll: "200g", encs: "不朽尸王 / 獸 / 巨无霸蛙", npcs: "幕3奇遇任务 · 复印哥 · 调谐师 · 破烂王" },
      { id: "3-2", act: 3, type: "常规战", gold: 3500, xp: 6500, chick: 3450, cap: "10,000g", reroll: "200g", encs: "小丑汇流 / 宇宙虚空 / 狱卒", npcs: "福尔图娜（Doozy）起刷 · 复印哥" },
      { id: "3-3", act: 3, type: "竞技场守点", gold: 4000, xp: 7500, chick: 3750, cap: "10,000g", reroll: "200g", encs: "竞技场守点大战（终局前最后整备）", npcs: "⭐ 拉比克 100% 回访点（献书/神杖进阿哈利姆）" },
      { id: "3-4", act: 3, type: "终局 Boss", gold: 0,   xp: 0,    chick: 4000, cap: "10,000g", reroll: "200g", encs: "科里奥克奇（木偶王 P1）", npcs: "终局决战" },
      { id: "3-5", act: 4, type: "安可真身", gold: 0,    xp: 0,    chick: 0,    cap: "—",       reroll: "—",    encs: "科里奥克奇 · 真身（难度 4+ 解锁）", npcs: "双倍滚轮 + 50%减疗聚光灯" },
      { id: "隐藏15", act: 4, type: "隐藏 Boss", gold: 0, xp: 0,   chick: 0,    cap: "—",       reroll: "—",    encs: "巅峰法师 · 阿哈利姆（疯魔 6+ 触发）", npcs: "1-1 遇拉比克买 500g 书留到 3-3 献祭跳过木偶王" },
    ];

    const BACKSTAGE_NPCS = [
      { name: "拉比克（大魔导师）", en: "Rubick", icon: "art/npcs/npc_pointer_icon_rubick.png", stages: ["1-1 (25%)", "3-3 (100%回访)"], tag: "疯魔 6+ 专属", desc: "隐藏终局 Boss「阿哈利姆」的唯一触发 NPC。硬性门槛 Asc 5（疯魔 6+），前五难度刷新率为 0%。", advice: "怎么选：第 1 关见到必买 500g「阿哈利姆之书」且全程留在背包别吃！第 13 关（3-3）必定回访，献书（或 4200g 神杖）并让存活队友同踩 2×2 压力板 6.1 秒直入阿哈利姆。" },
      { name: "老铁（强化铁匠）", en: "Augment Smith", icon: "art/npcs/npc_pointer_icon_augment_smith.png", stages: ["1-5", "2-1", "2-2", "2-3", "2-4", "2-5"], tag: "2关后归还", desc: "可托管你的一颗强化宝石或装备进行锻造升级，2 关后在休息室必定回访归还强化后的极品。", advice: "进阶套路（老铁+复印哥）：把最核心的稀有/传说技能宝石交给老铁升阶，拿到高阶宝石后再配合 2-2~3-3 刷出的复印哥直接定向复制，实现双倍顶级词条质变！" },
      { name: "复印哥（复制师）", en: "Ditto", icon: "art/npcs/npc_pointer_icon_ditto.png", stages: ["2-2", "2-3", "2-4", "2-5", "3-1", "3-2", "3-3"], tag: "核心质变", desc: "允许复制你指定的一颗已镶嵌强化宝石（如老奶奶霹雳铁手+次数、军团大招上限、玛西护卫盾、暗牧薄葬 CD）。", advice: "怎么选：高难冲层第一神 NPC！遇到前尽量留好金币与空镶孔，优先复制传说/远古级核心技能宝石或「强化增幅 +25%」。" },
      { name: "强化调谐师", en: "Augment Tuner", icon: "art/npcs/npc_pointer_icon_augment_tuner.png", stages: ["2-3", "2-4", "2-5", "3-1", "3-2", "3-3"], tag: "词条优化", desc: "提供强化重铸、提取或品质调整服务，帮你把废词条换成当前流派核心。", advice: "怎么选：如果你身上有高品级但歪了的宝石，或需要腾空核心大件的孔位，务必在调谐师处整理构筑。" },
      { name: "阿斯摩蒂尔（命贩）", en: "Life Broker", icon: "art/npcs/npc_pointer_icon_life_broker.png", stages: ["1-2", "1-3", "1-4", "1-5", "2-1", "2-2", "2-3", "2-4"], tag: "浮士德交易", desc: "用你的最大生命数（买命额度）换取巨额金币、额外强力强化或稀有资源。", advice: "怎么选：车队熟练且有暗牧/朗戈/船长兜底时，前期卖 1 条命换核心古董滚雪球极赚；野排或 1 命挑战局慎交易！" },
      { name: "蛋叔（守护蛋）", en: "Egg Keeper", icon: "art/npcs/npc_pointer_icon_egg_keeper.png", stages: ["1-1 (50%)", "2-1 (50%)"], tag: "N2+ 解锁", desc: "塞给你一颗占格子的「易碎彩蛋」，护着它不死撑过指定回合后必定回访孵化高额奖励。", advice: "怎么选：前期格子充裕时无脑接，注意带蛋期间稳健走位避免阵亡把蛋摔碎。" },
      { name: "破烂王（回收商）", en: "Scrappy", icon: "art/npcs/npc_pointer_icon_scrappy.png", stages: ["2-4", "2-5", "3-1", "3-2", "3-3"], tag: "后期变现", desc: "高价回收淘汰过渡装或换取特殊后期强化与零件资源。", advice: "怎么选：第 2 幕末期清掉前期便宜过渡小件换经济冲最终古董（如奥术师护甲、怪蛇之息、法术棱镜）。" },
      { name: "老滑头（卷轴商）", en: "Scroll Dealer", icon: "art/npcs/npc_pointer_icon_scroll_dealer.png", stages: ["奇遇/后台随机"], tag: "7020 已修复", desc: "7020 已修复老滑头跑路不归还 Bug，固定 2 关后归还并返还升级收益。", advice: "怎么选：托管前可以留好对应装备的空镶孔，等 2 关后归还直接满配成型。" },
      { name: "炸毛怪（纪念品商）", en: "Crumpy Souvenir", icon: "art/npcs/npc_pointer_icon_crumpy_souvenir.png", stages: ["后台随机"], tag: "纪念品专卖", desc: "提供额外纪念品选购、更换或强化机会。", advice: "怎么选：没刷到本命专属纪念品（如散射铁手、皇家护卫肩带、德尊护符、散射棱镜）时第一时间找他补票。" },
    ];

    const QUEST_NPCS = [
      { name: "大水花（Splashy）", icon: "art/npcs/npc_pointer_icon_splashy.png", tag: "7020 全面正收益", desc: "7020 改动后属性交易改为 +30/-20 与 +10/-5，净赚属性白嫖收益。", advice: "怎么选：用自己不吃的主属性去换核心主属性（如物理核扣智力换敏捷/力量），稳赚不亏！" },
      { name: "憨包（Bashy）", icon: "art/npcs/npc_pointer_icon_bashy.png", tag: "7020 削弱惩罚", desc: "高额近战/物理攻击与护甲类奇遇强化，7020 大幅削弱了其负面代价。", advice: "怎么选：物理核心与前排必看，避开会影响关键移速的选项即可。" },
      { name: "胖墩（Tubby）", icon: "art/npcs/npc_pointer_icon_tubby.png", tag: "坦度/血量奇遇", desc: "提供大幅血量与坦度词条，7020 已下调副作用惩罚。", advice: "怎么选：注意若出现锁上限类词条（如将最大血量锁定在较低阈值）绝对别选，优先拿纯百分比/固定血甲。" },
      { name: "波戈（Tonko）", icon: "art/npcs/npc_pointer_icon_tonko.png", tag: "任务奇遇", desc: "战斗中触发的可选任务奇遇 NPC，完成挑战给全队基础 250g+ 递增加成奖励。", advice: "怎么选：第 1–2 幕经济紧张时尽量顺手做掉，滚起第 1 幕 50g 低价刷新雪球。" },
      { name: "福尔图娜（Doozy）", icon: "art/npcs/npc_pointer_icon_doozy.png", tag: "3-2 / 3-3 强力", desc: "第 3 幕固定登场的幸运/命运奇遇 NPC，提供高阶随机增益或关键爆发。", advice: "怎么选：3-2/3-3 已经临近终局 Boss，优先拿即时战力（攻击力/减CD/保命），不再拿长线发育项。" },
      { name: "闪闪（Zappy）", icon: "art/npcs/npc_pointer_icon_zappy.png", tag: "法系/能量奇遇", desc: "提供施法、冷却与魔法类奇遇强化。", advice: "怎么选：辅助位（暗牧/船长/朗戈/神谕）优先抢冷却缩减，物理核心可跳过纯法伤项。" },
      { name: "邪异宝箱（精英掉落）", icon: "art/npcs/npc_pointer_icon_door_prize.png", tag: "实测精确权重", desc: "官方权重（m_mapEliteChestRewardWeights）：55% 纯金币 · 15% 属性之书 · 15% 金币+宝石 · 15% 金币+额外生命。", advice: "注意：高难打木偶王时「偷装备的箱子」破掉后会钻出带着你装备的小兵，必须把小兵全打死才能拿回装备！" },
    ];

    const BOSS_LIST = [
      { name: "帕格纳自动机", icon: "art/bosses/pugna_carnival.png", act: "幕 1 Boss (1-4)", hp: 12500, atkMin: 50, atkMax: 80, arm: 4, mr: 30, ms: 100, armG: 1, mrG: 3, elite50: "震击闪电 · 寒冰减速 · 陨石天降", tip: "优先秒拆幽冥守卫，别在守卫范围里狂按高蓝耗技能把自己反死；50% 血躲流星。" },
      { name: "潮汐自动机", icon: "art/bosses/tidehunter_carnival.png", act: "幕 1 Boss (1-4)", hp: 15000, atkMin: 275, atkMax: 325, arm: 4, mr: 30, ms: 300, armG: 1, mrG: 3, elite50: "极速 · 震击闪电 · 烈焰 · 寒冰 · 陨石 · 闪烁", tip: "远程分散站位防群体毁灭，近战注意锚击减攻与海妖外壳解控。" },
      { name: "噬魂鬼自动机", icon: "art/bosses/life_stealer_carnival.png", act: "幕 1 Boss (1-4)", hp: 8500, atkMin: 180, atkMax: 220, arm: 4, mr: 35, ms: 275, armG: 1, mrG: 3, elite50: "极速 · 震击闪电 · 烈焰 · 寒冰 · 陨石 · 闪烁", tip: "7030 狂暴血线调至 30% 且掉血加快至 4%/s，魔免期间拉扯风筝即可耗死。" },
      { name: "巫妖自动机", icon: "art/bosses/lich_carnival.png", act: "幕 2 Boss (2-4)", hp: 35000, atkMin: 275, atkMax: 325, arm: 11, mr: 30, ms: 0, armG: 1, mrG: 3, elite50: "震击闪电 · 烈焰灼烧 · 寒冰减速 · 陨石天降", tip: "绝对禁止队友贴脸扎堆吃连环霜冻弹射！移动躲避冰盾范围与 50% 血陨石。" },
      { name: "斯温自动机", icon: "art/bosses/sven_carnival.png", act: "幕 2 Boss (2-4)", hp: 33000, atkMin: 320, atkMax: 380, arm: 11, mr: 30, ms: 300, armG: 1, mrG: 3, elite50: "极速 · 震击闪电 · 烈焰 · 寒冰 · 陨石 · 闪烁", tip: "开大红光期间绝不硬吃正面分裂斩，风筝拉扯绕背输出，注意风暴之拳躲避。" },
      { name: "变体精灵自动机", icon: "art/bosses/morphling_carnival.png", act: "幕 2 Boss (2-4)", hp: 30000, atkMin: 110, atkMax: 150, arm: 11, mr: 30, ms: 150, armG: 1, mrG: 3, elite50: "极速 · 震击闪电 · 烈焰 · 寒冰 · 陨石 · 闪烁", tip: "波浪形态位移快且带高频法伤，留控打断转属性，50% 血注意闪烁贴脸。" },
      { name: "科里奥克奇（木偶王）", icon: "art/bosses/cogliacci.png", act: "终局 Boss (3-4 / 3-5)", hp: 150000, atkMin: 450, atkMax: 550, arm: 65, mr: 35, ms: 275, armG: 2, mrG: 6, isFinal: true, elite50: "真身双倍滚轮 + 50%减疗聚光灯（N4+）", tip: "出生即 CreatureLevelUp(Asc)！高层魔抗暴涨，必走物理破甲（黯灭/老奶奶/暗牧编织）+ 护甲/薄葬/风杖躲滚轮。" },
      { name: "巅峰法师 · 阿哈利姆", icon: "art/bosses/aghanim.png", act: "隐藏 Boss (疯魔 6+)", hp: 150000, atkMin: 1225, atkMax: 1225, arm: 65, mr: 35, ms: 450, armG: 2, mrG: 6, isFinal: true, elite50: "半血自动再升 1 级（+2甲/+6%魔抗）", tip: "全技能不穿 BKB！但半血魔抗极高（难6为 71%，难10达 95%），务必用物理高攻速秒拆 0 甲结晶救队友与法术碎片。" },
    ];

    const stState = { tab: "routes", diff: 6 };

    function scaleStats(b, diff) {
      const asc = Math.max(0, diff - 1);
      const effLvls = asc <= 4 ? asc : 4 + (asc - 4) * (1 / 3);
      const hpMult = 1 + 0.09 * effLvls;
      const atkMult = 1 + 0.06 * effLvls;
      const hp = Math.round(b.hp * hpMult);
      const atk = Math.round(((b.atkMin + b.atkMax) / 2) * atkMult);
      const arm = b.isFinal ? b.arm + b.armG * asc : b.arm;
      const mr = b.isFinal ? Math.min(98, b.mr + b.mrG * asc) : b.mr;
      return { hp, atk, arm, mr, hpPct: Math.round((hpMult - 1) * 100), atkPct: Math.round((atkMult - 1) * 100) };
    }

    function renderStages() {
      document.querySelectorAll("[data-st-tab]").forEach((b) => {
        b.classList.toggle("active", b.dataset.stTab === stState.tab);
      });

      if (stState.tab === "routes") {
        body.innerHTML = `
          <div class="st-card">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
              <div>
                <h3 style="margin:0 0 4px;">🗺️ 3 幕 15 关官方经济、商店价格上限与刷新费总表</h3>
                <div style="font-size:12.5px;color:var(--muted);">关键经济节点：<strong>第 1 幕刷店仅 50g（多刷凑核心）</strong> → 第 2 幕涨到 125g，<strong>2-2 起解锁 10,000g 全部顶配大件与古董</strong> → 第 3 幕刷店 200g 慎乱刷。</div>
              </div>
              <span class="badge b-new">数据源：dark_carnival_game_mode.vdata</span>
            </div>
            <div class="lb-table-scroll">
              <table class="lb-table">
                <thead>
                  <tr>
                    <th>关卡</th>
                    <th>类型</th>
                    <th>基础金币/人</th>
                    <th>咯咯鸡奖励</th>
                    <th>单件价格上限</th>
                    <th>基础刷新费</th>
                    <th>遭遇线 / Boss</th>
                    <th>后台 NPC 与关键节点</th>
                  </tr>
                </thead>
                <tbody>
                  ${STAGES_DATA.map((s) => `
                    <tr style="cursor:default;">
                      <td><span class="st-act-badge a${s.act === 4 ? "x" : s.act}">${esc(s.id)}</span></td>
                      <td><strong>${esc(s.type)}</strong></td>
                      <td style="color:var(--hot);font-weight:700;">${s.gold ? s.gold.toLocaleString() + "g" : "—"}</td>
                      <td style="color:var(--green);">${s.chick ? "+" + s.chick.toLocaleString() + "g" : "—"}</td>
                      <td><strong>${esc(s.cap)}</strong></td>
                      <td>${esc(s.reroll)}</td>
                      <td>${esc(s.encs)}</td>
                      <td style="font-size:12px;color:var(--muted);">${esc(s.npcs)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>`;
      } else if (stState.tab === "npcs") {
        const renderNpcCard = (n) => `
          <article class="npc-card">
            <div class="npc-head">
              <img class="npc-ico" src="${imgUrl(n.icon)}" alt="${esc(n.name)}" loading="lazy" />
              <div style="flex:1;min-width:0;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span class="npc-name">${esc(n.name)}</span>
                  <span class="badge b-act2">${esc(n.tag)}</span>
                </div>
                ${n.en ? `<div class="npc-sub">${esc(n.en)}</div>` : ""}
              </div>
            </div>
            <p class="npc-desc">${esc(n.desc)}</p>
            ${n.stages ? `<div class="npc-stages"><span style="font-size:11px;color:var(--dim);">出现关卡：</span>${n.stages.map((st) => `<span class="npc-stage-pill">${esc(st)}</span>`).join("")}</div>` : ""}
            <div class="npc-advice">💡 ${esc(n.advice)}</div>
          </article>`;

        body.innerHTML = `
          <div style="display:grid;gap:22px;">
            <div>
              <h3 class="hh-subhead" style="font-size:16px;margin-bottom:12px;">🎪 9 大休息室后台访客（精确出现关卡来自 m_vecScheduledAirlockEventNPCs）</h3>
              <div class="npc-grid">${BACKSTAGE_NPCS.map(renderNpcCard).join("")}</div>
            </div>
            <div>
              <h3 class="hh-subhead is-violet" style="font-size:16px;margin-bottom:12px;">✨ 7 大战斗奇遇 NPC &amp; 邪异宝箱决策指南</h3>
              <div class="npc-grid">${QUEST_NPCS.map(renderNpcCard).join("")}</div>
            </div>
          </div>`;
      } else if (stState.tab === "midboss") {
        const PRESET_DIFFS = [1, 3, 4, 5, 6, 8, 10, 15, 20, 25];
        const asc = Math.max(0, stState.diff - 1);
        const diffTitle = stState.diff >= 6 ? `难度 ${stState.diff}（疯魔 ${stState.diff - 5} · Asc ${asc}）` : `难度 ${stState.diff}（Asc ${asc}）`;
        body.innerHTML = `
          <div class="mb-scaler-bar">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
              <div>
                <div style="font-size:15px;font-weight:900;color:var(--hot);">当前模拟难度：${esc(diffTitle)}</div>
                <div style="font-size:12px;color:var(--muted);margin-top:2px;">按官方 <code>m_flAscensionBonusHealthPerLevel (+9%)</code>、<code>+6% 攻</code> 与疯魔 6+ <code>0.333×</code> 平滑缩放 + 终局 Boss <code>CreatureLevelUp</code> 实时计算</div>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="font-size:12px;color:var(--muted);">自定义层数：</span>
                <input id="mb-diff-input" type="number" min="1" max="50" value="${stState.diff}" style="width:72px;background:rgba(10,12,22,0.9);border:1px solid var(--hot);border-radius:8px;padding:5px 8px;color:var(--ink);font-weight:800;" />
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${PRESET_DIFFS.map((d) => `<button class="hh-qfilter ${stState.diff === d ? "active" : ""}" data-mb-d="${d}">${d >= 6 ? `难${d} (疯魔${d - 5})` : `难度 ${d}`}</button>`).join("")}
            </div>
          </div>

          <div class="mb-grid">
            ${BOSS_LIST.map((b) => {
              const sc = scaleStats(b, stState.diff);
              const halfMr = b.name.includes("阿哈利姆") ? Math.min(98, sc.mr + 6) : sc.mr;
              return `
                <article class="mb-card ${b.isFinal ? "is-final" : ""}">
                  <div class="mb-boss-head">
                    <img class="mb-boss-ico" src="${imgUrl(b.icon)}" alt="${esc(b.name)}" loading="lazy" />
                    <div style="flex:1;min-width:0;">
                      <strong style="font-size:15.5px;color:${b.isFinal ? "var(--hot)" : "var(--ink)"};display:block;">${esc(b.name)}</strong>
                      <span class="badge ${b.isFinal ? "b-new" : "b-act2"}" style="margin-top:3px;">${esc(b.act)}</span>
                    </div>
                  </div>
                  <div class="mb-stat-row">
                    <div class="mb-stat"><span>血量 (+${sc.hpPct}%)</span><strong style="color:var(--green);">${sc.hp.toLocaleString()}</strong></div>
                    <div class="mb-stat"><span>攻击 (+${sc.atkPct}%)</span><strong>${sc.atk.toLocaleString()}</strong></div>
                    <div class="mb-stat"><span>护甲</span><strong style="color:var(--hot);">${sc.arm}</strong></div>
                    <div class="mb-stat"><span>魔抗</span><strong style="color:var(--violet);">${sc.mr}%${halfMr !== sc.mr ? `→${halfMr}%` : ""}</strong></div>
                  </div>
                  <div style="font-size:12px;color:var(--blue);"><strong>⚡ 50%血机制/词缀：</strong>${esc(b.elite50)}</div>
                  <div class="npc-advice">💡 ${esc(b.tip)}</div>
                </article>`;
            }).join("")}
          </div>`;

        body.querySelectorAll("[data-mb-d]").forEach((btn) => {
          btn.addEventListener("click", () => { stState.diff = parseInt(btn.dataset.mbD, 10); renderStages(); });
        });
        if ($("mb-diff-input")) {
          $("mb-diff-input").addEventListener("change", () => {
            stState.diff = Math.max(1, Math.min(50, parseInt($("mb-diff-input").value, 10) || 1));
            renderStages();
          });
        }
      } else if (stState.tab === "tools") {
        const TOOLS_CARDS = [
          { name: "强化升级工具", cost: "1,500g", icon: "art/tools/upgrade.png", desc: "将指定已镶嵌强化升 1 档品质（普通 → 罕见 → 稀有 → 传说 → 远古），限时特惠有概率 8 折。" },
          { name: "强化提取工具", cost: "500g", icon: "art/tools/extract.png", desc: "无损拆下过渡装备上的顶级核心宝石，无缝换装大件/古董不浪费。" },
          { name: "强化复制工具", cost: "3,125g", icon: "art/tools/duplicate.png", desc: "直接复制一颗核心宝石（高难最值投资，配合「强化增幅」与老铁升阶实现双倍质变）。" },
          { name: "邪异净化工具", cost: "1,000g", icon: "art/tools/cleanse.png", desc: "定点洗掉普通宝石附带的邪异负面诅咒，保留正面收益，或直接摧毁纯邪异宝石。" },
        ];
        body.innerHTML = `
          <div>
            <h3 class="hh-subhead" style="font-size:15.5px;margin-bottom:10px;">4 大强化工具（官方原版 VPK 图标与定价）</h3>
            <div class="tool-cards-grid">
              ${TOOLS_CARDS.map((t) => `
                <article class="tool-card">
                  <img class="tool-card-ico" src="${imgUrl(t.icon)}" alt="${esc(t.name)}" loading="lazy" />
                  <div>
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                      <strong style="color:var(--ink);font-size:14.5px;">${esc(t.name)}</strong>
                      <span style="color:var(--hot);font-weight:800;font-size:12.5px;">${esc(t.cost)}</span>
                    </div>
                    <p class="npc-desc" style="margin-top:4px;">${esc(t.desc)}</p>
                  </div>
                </article>`).join("")}
            </div>
            <div class="npc-grid">
              <article class="npc-card">
                <div class="npc-name" style="color:var(--blue);">官方宝石价格与基础品质掉率</div>
                <ul style="margin:0;padding-left:18px;font-size:13px;color:var(--muted);display:grid;gap:7px;line-height:1.55;">
                  <li><strong>商店默认宝石价格（<code>m_vecDefaultAffixGoldCosts</code>）</strong>：普通 <code>250g</code> · 罕见 <code>500g</code> · 稀有 <code>800g</code> · 传说 <code>1,200g</code>。</li>
                  <li><strong>基础品质概率（未算齿轮运气加成）</strong>：罕见 <code>30%</code> · 稀有 <code>8%</code> · 传说 <code>1%</code>（每过 1 关 <code>+0.2%</code> 递进！）。</li>
                  <li><strong>邪异宝石解锁门槛</strong>：从 <strong>难度 3（Asc 2）</strong> 起开始刷新，<strong>难度 5</strong> 刷新率翻倍（×2）。</li>
                </ul>
                <div class="npc-advice">想算具体关卡与刷新费？进入 <a href="#/patch" data-st-go="patch">7030 热修中心 → 商店刷新与传说概率计算器</a>。</div>
              </article>

              <article class="npc-card">
                <div class="npc-name" style="color:var(--violet);">装备精准镶孔数（Sockets）规则</div>
                <p class="npc-desc">迷幻奇境中，每件大件或古董可镶嵌的宝石孔数 = <strong>它递归拆解后的基础散件总数（不含合成卷轴）</strong>！</p>
                <ul style="margin:0;padding-left:18px;font-size:12.5px;color:var(--muted);display:grid;gap:5px;">
                  <li>例如 <strong>永恒遗物</strong> = 毛毛帽 + 智力斗篷 + 神秘法杖 → <strong>3 孔</strong>；</li>
                  <li>例如 <strong>秘术师铠甲（奥术师护甲）</strong> = 圣化护服 + 洞察烟斗 + 玄冥盾牌 → <strong>多达 7 孔</strong>！</li>
                </ul>
                <div class="npc-advice">本站 <a href="#/heroes" data-st-go="heroes">选英雄速查</a>、<a href="#/builder" data-st-go="builder">构筑模拟器</a> 与 <a href="#/shop" data-st-go="shop">装备池</a> 均已自动标注精准镶孔数！</div>
              </article>
            </div>
          </div>`;
        body.querySelectorAll("[data-st-go]").forEach((a) => {
          a.addEventListener("click", (ev) => { ev.preventDefault(); navigateTo(a.dataset.stGo); });
        });
      }
    }

    document.querySelectorAll("[data-st-tab]").forEach((btn) => {
      btn.addEventListener("click", () => { stState.tab = btn.dataset.stTab; renderStages(); });
    });

    renderStages();
  }

  // =========================================================================
  // Strange Exchange 64-Node Permanent Cog Upgrade Simulator (#upgrades-hub)
  // =========================================================================
  function initUpgradesSim() {
    if (!$("ug-dashboard") || !$("ug-branches") || !DATA) return;

    const blessings = DATA.entries.filter((e) => e.category === "blessing").map((e) => {
      const sub = e.subtag || "";
      const parts = sub.split("·").map((x) => x.trim());
      const branch = parts[1] || "其他";
      const nodeM = sub.match(/节点\s*(\d+)/);
      const ptsM = sub.match(/(\d+)\s*升级点/);
      const isStart = sub.includes("起始节点");
      return {
        id: e.id,
        title: e.title,
        en: e.en,
        icon: e.icon,
        branch,
        nodeId: nodeM ? parseInt(nodeM[1], 10) : 0,
        pts: ptsM ? parseInt(ptsM[1], 10) : 1,
        isStart,
        rows: e.rows || [],
      };
    });

    const totalPtsAll = blessings.reduce((a, b) => a + b.pts, 0);
    let selected = new Set(JSON.parse(localStorage.getItem("midway_ug_nodes") || "[]"));

    function saveSel() {
      localStorage.setItem("midway_ug_nodes", JSON.stringify([...selected]));
    }

    function cogsForPoints(n) {
      if (n <= 0) return 0;
      return n * (19 + n);
    }

    function renderUG() {
      const selList = blessings.filter((b) => selected.has(b.id));
      const usedPts = selList.reduce((a, b) => a + b.pts, 0);
      const needCogs = cogsForPoints(usedPts);

      const totals = {};
      selList.forEach((b) => {
        b.rows.forEach((r) => {
          const val = parseFloat(String(r.raw || (r.tiers && r.tiers[0]) || "0").replace(/[^\d.-]/g, ""));
          if (!isNaN(val) && val !== 0) {
            const lbl = r.label || r.key;
            totals[lbl] = (totals[lbl] || 0) + val;
          }
        });
      });

      const totalChips = Object.entries(totals).map(([lbl, val]) => {
        const vStr = Number.isInteger(val) ? val : val.toFixed(1);
        return `<span class="ug-total-chip">${esc(lbl)} ${val > 0 ? "+" : ""}${vStr}</span>`;
      }).join("");

      $("ug-dashboard").innerHTML = `
        <div class="ug-dash">
          <div class="ug-kpis">
            <div class="ug-kpi"><span>已激活节点</span><strong>${selList.length} / ${blessings.length}</strong><small>64 节点全解包</small></div>
            <div class="ug-kpi"><span>已耗升级点数</span><strong style="color:var(--blue);">${usedPts} / ${totalPtsAll}</strong><small>满级共需 ${totalPtsAll} 点</small></div>
            <div class="ug-kpi"><span>预计所需齿轮</span><strong style="color:var(--green);">${needCogs.toLocaleString()}</strong><small>按 20 + 2n 递增公式</small></div>
            <div class="ug-kpi"><span>已生效属性项</span><strong style="color:var(--violet);">${Object.keys(totals).length} 项</strong><small>自动保存至本地</small></div>
          </div>
          <div>
            <div style="font-size:12px;font-weight:800;color:var(--hot);margin-bottom:7px;">✨ 当前加点累计属性汇总：</div>
            <div class="ug-totals">${totalChips || '<span style="font-size:12.5px;color:var(--dim);">点击下方任意节点开始模拟加点，或点右上角「🔥 推荐高难加点」一键预览！</span>'}</div>
          </div>
        </div>`;

      const branchOrder = ["商店", "输出", "生存", "续航", "宝石", "机动", "功能"];
      const branches = [...new Set([...branchOrder, ...blessings.map((b) => b.branch)])];

      $("ug-branches").innerHTML = branches.map((br) => {
        const list = blessings.filter((b) => b.branch === br).sort((a, b) => (b.isStart - a.isStart) || (a.pts - b.pts) || (a.nodeId - b.nodeId));
        if (!list.length) return "";
        const onCnt = list.filter((b) => selected.has(b.id)).length;
        const brPts = list.filter((b) => selected.has(b.id)).reduce((s, x) => s + x.pts, 0);
        const brMaxPts = list.reduce((s, x) => s + x.pts, 0);
        return `
          <div class="ug-branch">
            <div class="ug-branch-head">
              <h3 class="ug-branch-title">
                <span>⚙️ ${esc(br)}分支</span>
                <span class="badge b-act2">${onCnt} / ${list.length} 节点</span>
                <span style="font-size:12px;color:var(--hot);font-weight:700;">${brPts} / ${brMaxPts} 点</span>
              </h3>
              <button class="hh-mini-btn" data-ug-toggle-br="${esc(br)}">${onCnt === list.length ? "取消本分支" : "点满本分支"}</button>
            </div>
            <div class="ug-nodes-grid">
              ${list.map((b) => {
                const on = selected.has(b.id);
                return `
                  <button class="ug-node ${on ? "is-on" : ""}" data-ug-id="${esc(b.id)}" title="${esc(b.en)} · 节点 ${b.nodeId}">
                    ${b.icon ? `<img class="ug-node-ico" src="${imgUrl(b.icon)}" alt="" loading="lazy" />` : ""}
                    <div class="ug-node-main">
                      <div class="ug-node-name">${esc(b.title)}</div>
                      <div class="ug-node-meta">
                        <span>节点 #${b.nodeId}</span>
                        ${b.isStart ? '<span style="color:var(--green);font-weight:700;">起始</span>' : ""}
                      </div>
                    </div>
                    <span class="ug-node-pts">${b.pts}点</span>
                  </button>`;
              }).join("")}
            </div>
          </div>`;
      }).join("");

      $("ug-branches").querySelectorAll("[data-ug-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.ugId;
          if (selected.has(id)) selected.delete(id);
          else selected.add(id);
          saveSel();
          renderUG();
        });
      });

      $("ug-branches").querySelectorAll("[data-ug-toggle-br]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const br = btn.dataset.ugToggleBr;
          const list = blessings.filter((b) => b.branch === br);
          const allOn = list.every((b) => selected.has(b.id));
          list.forEach((b) => { if (allOn) selected.delete(b.id); else selected.add(b.id); });
          saveSel();
          renderUG();
        });
      });
    }

    if ($("ug-fill-all")) {
      $("ug-fill-all").addEventListener("click", () => {
        selected = new Set(blessings.map((b) => b.id));
        saveSel();
        renderUG();
      });
    }
    if ($("ug-clear-all")) {
      $("ug-clear-all").addEventListener("click", () => {
        selected.clear();
        saveSel();
        renderUG();
      });
    }
    if ($("ug-preset-high")) {
      $("ug-preset-high").addEventListener("click", () => {
        selected = new Set(
          blessings
            .filter((b) => ["商店", "宝石", "生存", "输出"].includes(b.branch))
            .map((b) => b.id)
        );
        saveSel();
        renderUG();
      });
    }

    renderUG();
  }

  // =========================================================================
  // Interactive Hero Build Planner (#build-planner) + Canvas Share Card
  // =========================================================================
  function initBuildPlanner() {
    const root = $("bp-root");
    if (!root || !DATA) return;

    const ITEM_MAP = {};
    (DATA.shop_matrix?.items || []).forEach((it) => { ITEM_MAP[it.id] = it; });
    const NUM_STATS = DATA.item_numeric_stats || {};
    const HERO_STATS = DATA.hero_stats || {};
    const HERO_ABS = DATA.hero_abilities || {};
    const ALL_RELICS = DATA.entries.filter((e) => e.category === "relic");
    const BLESSINGS = DATA.entries.filter((e) => e.category === "blessing");

    const sp = new URLSearchParams(location.search);
    const urlHero = sp.get("bp") || "";
    const urlItems = (sp.get("items") || "").split(",").filter((x) => ITEM_MAP[x]).slice(0, 6);
    const urlRelics = (sp.get("relics") || "").split(",").filter((x) => ENTRY_MAP[x]).slice(0, 3);
    const urlLv = Math.max(1, Math.min(30, parseInt(sp.get("lv") || "25", 10) || 25));

    const bpState = {
      hero: HERO_MAP[urlHero] ? urlHero : (HERO_MAP["mars"] ? "mars" : DATA.heroes[0].slug),
      level: urlLv,
      slots: Array.from({ length: 6 }, (_, i) => urlItems[i] || ""),
      relics: urlRelics.slice(),
      activeSlot: -1,
      pickerPool: "hero", // hero | all
      pickerQ: "",
      itemStatGemPct: 50,
      cogMode: "saved", // saved | max | none
    };

    // Preload a flagship sample build if opening fresh with no URL params
    if (!urlHero && !urlItems.length && HERO_MAP["mars"]) {
      bpState.slots = [
        "item_dc_arcanists_armor",
        "item_crimson_guard",
        "item_shivas_guard",
        "item_ultimate_scepter",
        "item_treads_of_ermacor",
        "item_dc_spell_prism",
      ].map((id) => (ITEM_MAP[id] ? id : ""));
      const marsExcl = ALL_RELICS.filter((r) => r.hero === "mars" && r.exclusive).slice(0, 2).map((r) => r.id);
      bpState.relics = marsExcl;
    }

    function getCogBonuses() {
      if (bpState.cogMode === "none") return { hpPerLv: 0, allAttr: 0, priAttr: 0, armor: 0, mr: 0, dmg: 0, as: 0, asPct: 0, ms: 0, range: 0, lifesteal: 0, spellAmp: 0, nodes: 0 };
      const savedSet = new Set(JSON.parse(localStorage.getItem("midway_ug_nodes") || "[]"));
      const activeList = bpState.cogMode === "max"
        ? BLESSINGS
        : BLESSINGS.filter((b) => savedSet.has(b.id));
      const out = { hpPerLv: 0, allAttr: 0, priAttr: 0, armor: 0, mr: 0, dmg: 0, as: 0, asPct: 0, ms: 0, range: 0, lifesteal: 0, spellAmp: 0, nodes: activeList.length };
      activeList.forEach((b) => {
        (b.rows || []).forEach((r) => {
          const k = (r.key || "").toLowerCase();
          const v = parseFloat(String(r.raw || (r.tiers && r.tiers[0]) || "0").replace(/[^\d.-]/g, "")) || 0;
          if (k.includes("health_per_level")) out.hpPerLv += v;
          else if (k.includes("all_stat") || k.includes("all_attr")) out.allAttr += v;
          else if (k.includes("primary_stat") || k.includes("primary_attr")) out.priAttr += v;
          else if (k === "armor" || k.includes("bonus_armor")) out.armor += v;
          else if (k.includes("magic_resist")) out.mr += v;
          else if (k.includes("attack_damage") || k === "damage") out.dmg += v;
          else if (k === "attack_speed_pct") out.asPct += v;
          else if (k.includes("attack_speed")) out.as += v;
          else if (k.includes("move_speed")) out.ms += v;
          else if (k.includes("attack_range")) out.range += v;
          else if (k.includes("lifesteal") && !k.includes("spell")) out.lifesteal += v;
          else if (k.includes("spell_amp")) out.spellAmp += v;
        });
      });
      return out;
    }

    function computeStats() {
      const h = HERO_MAP[bpState.hero] || DATA.heroes[0];
      const hs = HERO_STATS[h.slug] || {
        base_health: 120, base_mana: 75, base_armor: 0, base_mr: 25,
        base_attack_min: 30, base_attack_max: 38, base_str: 20, base_agi: 20, base_int: 20,
        str_gain: 2.5, agi_gain: 2.5, int_gain: 2.5, move_speed: 300, attack_range: 150, attack_rate: 1.7, primary_attr: "str"
      };
      const lv = bpState.level;
      const cog = getCogBonuses();
      const gemMult = 1 + (bpState.itemStatGemPct / 100);

      let str = hs.base_str + hs.str_gain * (lv - 1) + cog.allAttr + (hs.primary_attr === "str" ? cog.priAttr : 0);
      let agi = hs.base_agi + hs.agi_gain * (lv - 1) + cog.allAttr + (hs.primary_attr === "agi" ? cog.priAttr : 0);
      let intel = hs.base_int + hs.int_gain * (lv - 1) + cog.allAttr + (hs.primary_attr === "int" ? cog.priAttr : 0);

      let bonusHp = cog.hpPerLv * lv;
      let bonusMana = 0;
      let bonusArmor = cog.armor;
      let bonusDmg = cog.dmg;
      let bonusAs = cog.as;
      let bonusMs = cog.ms;
      let bonusMsPct = 0;
      let hpRegen = hs.base_health_regen || 0.5;
      let manaRegen = hs.base_mana_regen || 0.5;
      let lifesteal = cog.lifesteal;
      let spellAmp = cog.spellAmp;
      let mrFactor = (1 - (hs.base_mr || 25) / 100) * (1 - cog.mr / 100);
      let cdrFactor = 1;
      let totalGold = 0;
      let totalSockets = 0;

      bpState.slots.forEach((iid) => {
        if (!iid) return;
        const it = ITEM_MAP[iid];
        if (it?.cost) totalGold += it.cost;
        totalSockets += calcItemSockets(iid);
        const st = NUM_STATS[iid] || {};
        const scale = (val) => (Number(val) || 0) * gemMult;
        const allA = scale(st.all);
        str += scale(st.str) + allA;
        agi += scale(st.agi) + allA;
        intel += scale(st.int) + allA;
        if (st.primary_stat) {
          const ps = scale(st.primary_stat);
          if (hs.primary_attr === "str") str += ps;
          else if (hs.primary_attr === "agi") agi += ps;
          else if (hs.primary_attr === "int") intel += ps;
          else { str += ps * 0.45; agi += ps * 0.45; intel += ps * 0.45; }
        }
        bonusHp += scale(st.hp);
        bonusMana += scale(st.mana);
        bonusArmor += scale(st.armor);
        bonusDmg += scale(st.dmg);
        bonusAs += scale(st.as);
        bonusMs += Number(st.ms) || 0;
        bonusMsPct += Number(st.ms_pct) || 0;
        hpRegen += scale(st.hp_regen);
        manaRegen += scale(st.mana_regen);
        lifesteal += Number(st.lifesteal) || 0;
        spellAmp += scale(st.spell_amp);
        if (st.mr) mrFactor *= (1 - Math.min(80, Number(st.mr)) / 100);
        if (st.cdr) cdrFactor *= (1 - Math.min(50, Number(st.cdr)) / 100);
      });

      const hp = Math.round((hs.base_health || 120) + str * 22 + bonusHp);
      const mana = Math.round((hs.base_mana || 75) + intel * 12 + bonusMana);
      const armor = (hs.base_armor || 0) + agi * 0.167 + bonusArmor;
      const physMult = 1 + 0.06 * armor;
      const physEhp = Math.round(hp * Math.max(0.25, physMult));
      const mrPct = Math.min(95, (1 - mrFactor * (1 - Math.min(0.4, intel * 0.001))) * 100);
      const magEhp = Math.round(hp / Math.max(0.05, 1 - mrPct / 100));

      const baseAtk = ((hs.base_attack_min || 30) + (hs.base_attack_max || 38)) / 2;
      const priAtk = hs.primary_attr === "str" ? str : hs.primary_attr === "agi" ? agi : hs.primary_attr === "int" ? intel : 0.45 * (str + agi + intel);
      const atk = Math.round(baseAtk + priAtk + bonusDmg);
      const totalAs = Math.min(700, Math.round((100 + agi + bonusAs) * (1 + cog.asPct / 100)));
      const aps = totalAs / (100 * (hs.attack_rate || 1.7));
      const dps = Math.round(atk * aps);
      const ms = Math.min(550, Math.round(((hs.move_speed || 300) + bonusMs) * (1 + bonusMsPct / 100)));
      const cdrPct = Math.round((1 - cdrFactor) * 100);

      return {
        str: Math.round(str), agi: Math.round(agi), intel: Math.round(intel),
        hp, mana, armor: armor.toFixed(1), physEhp, mrPct: mrPct.toFixed(1), magEhp,
        atk, totalAs, aps: aps.toFixed(2), dps, ms, range: (hs.attack_range || 150) + cog.range,
        hpRegen: (hpRegen + str * 0.1).toFixed(1), manaRegen: (manaRegen + intel * 0.05).toFixed(1),
        lifesteal: Math.round(lifesteal), spellAmp: Math.round(spellAmp), cdrPct,
        totalGold, totalSockets, cogNodes: cog.nodes,
      };
    }

    function heroPoolItemIds(slug) {
      const h = HERO_MAP[slug];
      if (!h) return new Set();
      const s = new Set();
      (h.shop_antiques || []).forEach((x) => s.add(x.id));
      (h.shop_items || []).forEach((x) => s.add(x.id));
      (h.lto_upgrades || []).forEach((u) => s.add(u.upgrade_id));
      (DATA.shop_matrix?.items || []).forEach((it) => {
        if (it.lto_global || (it.via_heroes && it.via_heroes[slug])) s.add(it.id);
      });
      return s;
    }

    function renderBP() {
      const h = HERO_MAP[bpState.hero] || DATA.heroes[0];
      const st = computeStats();
      const heroRelics = ALL_RELICS.filter((r) => r.hero === h.slug || (r.heroes && r.heroes.includes(h.slug)))
        .sort((a, b) => (b.exclusive ? 1 : 0) - (a.exclusive ? 1 : 0));
      const abilities = HERO_ABS[h.slug] || [];

      // Item Picker Drawer when a slot is selected
      let pickerHtml = "";
      if (bpState.activeSlot >= 0) {
        const poolSet = heroPoolItemIds(h.slug);
        const pq = bpState.pickerQ.trim().toLowerCase();
        const cands = (DATA.shop_matrix?.items || [])
          .filter((it) => it.kind !== "component" || poolSet.has(it.id))
          .filter((it) => bpState.pickerPool === "all" || poolSet.has(it.id))
          .filter((it) => !pq || `${it.cn} ${it.en} ${it.id}`.toLowerCase().includes(pq))
          .sort((a, b) => ((b.kind === "antique" ? 1 : 0) - (a.kind === "antique" ? 1 : 0)) || ((b.cost || 0) - (a.cost || 0)));

        pickerHtml = `
          <div class="bp-picker-drawer">
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
              <strong style="font-size:13px;color:var(--hot);">为槽位 #${bpState.activeSlot + 1} 选择装备 / 古董</strong>
              <div style="display:flex;gap:6px;">
                <button class="hh-qfilter ${bpState.pickerPool === "hero" ? "active" : ""}" data-bp-pool="hero">${esc(h.cn)}商店池 (${poolSet.size})</button>
                <button class="hh-qfilter ${bpState.pickerPool === "all" ? "active" : ""}" data-bp-pool="all">全部装备</button>
                <button class="clear-btn" id="bp-close-picker" style="padding:4px 9px;font-size:11.5px;">收起</button>
              </div>
            </div>
            <input id="bp-pick-q" class="search-input" type="search" value="${esc(bpState.pickerQ)}" placeholder="搜装备名（如：奥术师护甲、大炮、撒旦、风之杖、怪蛇之息、艾莫克）..." style="padding:7px 11px;font-size:12.5px;" />
            <div class="bp-pick-grid">
              ${cands.slice(0, 60).map((it) => `
                <button class="bp-pick-item" data-bp-equip="${esc(it.id)}">
                  ${it.icon ? `<img src="${imgUrl(it.icon)}" alt="" loading="lazy" />` : ""}
                  <div style="min-width:0;flex:1;">
                    <div style="font-size:12px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(it.cn)}</div>
                    <div style="font-size:10.5px;color:var(--dim);">${it.cost ? it.cost.toLocaleString() + "g" : "特惠"} · ${calcItemSockets(it.id)}孔</div>
                  </div>
                </button>`).join("")}
            </div>
          </div>`;
      }

      root.innerHTML = `
        <div class="bp-layout">
          <!-- Left Workbench -->
          <div class="bp-panel">
            <div class="bp-hero-row">
              <div class="bp-hero-sel-wrap">
                <img class="hh-dossier-avatar" style="width:82px;height:46px;" src="${imgUrl(h.icon)}" alt="${esc(h.cn)}" />
                <div style="flex:1;min-width:150px;">
                  <label style="display:block;font-size:11px;color:var(--dim);margin-bottom:3px;">选择构筑英雄（31 英雄全支持）</label>
                  <select id="bp-hero-sel" class="sel" style="width:100%;">
                    ${DATA.heroes.map((x) => `<option value="${esc(x.slug)}" ${x.slug === h.slug ? "selected" : ""}>${esc(x.cn)} (${esc(x.en)})</option>`).join("")}
                  </select>
                </div>
              </div>
              <div class="bp-level-box">
                <span>等级 <strong style="color:var(--hot);">Lv.${bpState.level}</strong></span>
                <input id="bp-lv" type="range" min="1" max="30" value="${bpState.level}" />
              </div>
            </div>

            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <span class="hh-subhead" style="margin:0;">6 格物品栏（点击空槽/已有槽位替换装备）</span>
                <span style="font-size:12px;color:var(--muted);">总造价 <strong style="color:var(--hot);">${st.totalGold.toLocaleString()}g</strong> · 总镶孔 <strong style="color:var(--violet);">${st.totalSockets} 孔</strong></span>
              </div>
              <div class="bp-slots-grid">
                ${bpState.slots.map((iid, idx) => {
                  const it = iid ? ITEM_MAP[iid] : null;
                  const active = bpState.activeSlot === idx;
                  return `
                    <div class="bp-slot ${it ? "is-filled" : ""} ${active ? "is-active" : ""}" data-bp-slot="${idx}">
                      ${it ? `
                        <img src="${imgUrl(it.icon)}" alt="${esc(it.cn)}" />
                        <div style="min-width:0;flex:1;">
                          <div style="font-size:12.5px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(it.cn)}</div>
                          <div style="font-size:11px;color:var(--muted);">${it.cost ? it.cost.toLocaleString() + "g" : "特惠"} · <span style="color:var(--violet);">${calcItemSockets(it.id)}孔</span></div>
                        </div>
                        <button class="bp-slot-rm" data-bp-rm="${idx}" title="卸下装备">×</button>
                      ` : `<span style="margin:auto;font-size:12px;">+ 槽位 ${idx + 1}</span>`}
                    </div>`;
                }).join("")}
              </div>
            </div>

            ${pickerHtml}

            <div>
              <div class="hh-subhead is-violet" style="margin-top:0;">纪念品栏（最多选 3 件 · 金标为本英雄专属）</div>
              <div class="bp-relic-picks">
                ${heroRelics.slice(0, 14).map((r) => {
                  const on = bpState.relics.includes(r.id);
                  return `<button class="bp-relic-btn ${on ? "active" : ""}" data-bp-relic="${esc(r.id)}" title="${esc(r.desc || "")}">
                    ${r.icon ? `<img src="${imgUrl(r.icon)}" alt="" loading="lazy" />` : ""}
                    <span>${r.exclusive ? "★ " : ""}${esc(r.title)}</span>
                  </button>`;
                }).join("")}
              </div>
            </div>

            <div class="bp-gem-bar">
              <label class="bp-gem-ctrl">
                <span>物品基础属性宝石加成：<strong style="color:var(--hot);">+${bpState.itemStatGemPct}%</strong></span>
                <input id="bp-gem-pct" type="range" min="0" max="200" step="10" value="${bpState.itemStatGemPct}" />
              </label>
              <div class="bp-gem-ctrl">
                <span>64 节点齿轮树联动（当前生效 ${st.cogNodes} 节点）：</span>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button class="hh-qfilter ${bpState.cogMode === "saved" ? "active" : ""}" data-bp-cog="saved">用我的齿轮树</button>
                  <button class="hh-qfilter ${bpState.cogMode === "max" ? "active" : ""}" data-bp-cog="max">满级 146点</button>
                  <button class="hh-qfilter ${bpState.cogMode === "none" ? "active" : ""}" data-bp-cog="none">不计齿轮</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Live Stats Dashboard -->
          <div class="bp-panel is-sticky">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:16px;color:var(--ink);">${esc(h.cn)} · Lv.${bpState.level} 实时战斗面板</strong>
              <span class="badge b-new">7030 精确数值模型</span>
            </div>

            <div class="bp-stat-grid">
              <div class="bp-kpi is-hp"><span>最大生命值</span><strong>${st.hp.toLocaleString()}</strong><small>回血 ${st.hpRegen}/s</small></div>
              <div class="bp-kpi is-ehp"><span>物理等效血量 (EHP)</span><strong>${st.physEhp.toLocaleString()}</strong><small>护甲 ${st.armor}</small></div>
              <div class="bp-kpi is-mag"><span>魔法等效血量 (EHP)</span><strong>${st.magEhp.toLocaleString()}</strong><small>魔抗 ${st.mrPct}%</small></div>
              <div class="bp-kpi is-dps"><span>估算平A秒伤 (DPS)</span><strong>${st.dps.toLocaleString()}</strong><small>${st.aps} 攻/秒</small></div>
              <div class="bp-kpi"><span>单次攻击力</span><strong style="color:var(--hot);">${st.atk.toLocaleString()}</strong><small>攻速 ${st.totalAs}</small></div>
              <div class="bp-kpi"><span>魔法值 / 减CD</span><strong style="color:var(--blue);">${st.mana.toLocaleString()}</strong><small>CDR ${st.cdrPct}% · 吸血 ${st.lifesteal}%</small></div>
              <div class="bp-kpi"><span>三围（力 / 敏 / 智）</span><strong style="font-size:14.5px;">${st.str} / ${st.agi} / ${st.intel}</strong><small>含装备与齿轮</small></div>
              <div class="bp-kpi"><span>移动速度 / 射程</span><strong style="font-size:15px;">${st.ms} / ${st.range}</strong><small>法术增强 +${st.spellAmp}%</small></div>
              <div class="bp-kpi"><span>总造价 / 镶孔数</span><strong style="font-size:15px;color:var(--violet);">${st.totalSockets} 孔</strong><small>${st.totalGold.toLocaleString()}g</small></div>
            </div>

            ${abilities.length ? `
              <div>
                <div class="hh-subhead" style="margin-top:0;">${esc(h.cn)} 官方技能参考</div>
                <div class="hh-abilities-grid" style="grid-template-columns:1fr;">
                  ${abilities.slice(0, 4).map((ab) => `
                    <div class="hh-ability-card">
                      ${ab.icon ? `<img class="hh-ability-ico" src="${imgUrl(ab.icon)}" alt="${esc(ab.cn)}" loading="lazy" />` : ""}
                      <div style="min-width:0;">
                        <div class="hh-ability-name">${esc(ab.cn)}</div>
                        <div class="hh-ability-desc">${esc(ab.desc || "")}</div>
                      </div>
                    </div>`).join("")}
                </div>
              </div>` : ""}
          </div>
        </div>`;

      // Bind Builder events
      $("bp-hero-sel")?.addEventListener("change", () => {
        bpState.hero = $("bp-hero-sel").value;
        bpState.relics = [];
        bpState.activeSlot = -1;
        renderBP();
      });
      $("bp-lv")?.addEventListener("input", () => {
        bpState.level = parseInt($("bp-lv").value, 10) || 25;
        renderBP();
      });
      $("bp-gem-pct")?.addEventListener("input", () => {
        bpState.itemStatGemPct = parseInt($("bp-gem-pct").value, 10) || 0;
        renderBP();
      });
      root.querySelectorAll("[data-bp-cog]").forEach((b) => {
        b.addEventListener("click", () => { bpState.cogMode = b.dataset.bpCog; renderBP(); });
      });
      root.querySelectorAll("[data-bp-slot]").forEach((el) => {
        el.addEventListener("click", (ev) => {
          if (ev.target.closest("[data-bp-rm]")) return;
          const idx = parseInt(el.dataset.bpSlot, 10);
          bpState.activeSlot = bpState.activeSlot === idx ? -1 : idx;
          renderBP();
        });
      });
      root.querySelectorAll("[data-bp-rm]").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          bpState.slots[parseInt(btn.dataset.bpRm, 10)] = "";
          renderBP();
        });
      });
      root.querySelectorAll("[data-bp-pool]").forEach((btn) => {
        btn.addEventListener("click", () => { bpState.pickerPool = btn.dataset.bpPool; renderBP(); });
      });
      $("bp-close-picker")?.addEventListener("click", () => { bpState.activeSlot = -1; renderBP(); });
      if ($("bp-pick-q")) {
        let t = null;
        $("bp-pick-q").addEventListener("input", () => {
          const val = $("bp-pick-q").value;
          clearTimeout(t);
          t = setTimeout(() => {
            bpState.pickerQ = val;
            renderBP();
            const again = $("bp-pick-q");
            if (again) { again.focus(); again.setSelectionRange(val.length, val.length); }
          }, 90);
        });
      }
      root.querySelectorAll("[data-bp-equip]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (bpState.activeSlot >= 0) {
            bpState.slots[bpState.activeSlot] = btn.dataset.bpEquip;
            const nextEmpty = bpState.slots.findIndex((x) => !x);
            bpState.activeSlot = nextEmpty;
            renderBP();
          }
        });
      });
      root.querySelectorAll("[data-bp-relic]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.bpRelic;
          if (bpState.relics.includes(id)) bpState.relics = bpState.relics.filter((x) => x !== id);
          else if (bpState.relics.length < 3) bpState.relics.push(id);
          renderBP();
        });
      });
    }

    // Export 1200x630 Dark Carnival Build Ticket PNG via HTML5 Canvas
    async function exportBuildCardPNG() {
      const h = HERO_MAP[bpState.hero] || DATA.heroes[0];
      const st = computeStats();
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 630;
      const ctx = canvas.getContext("2d");

      const loadImg = (src) => new Promise((resolve) => {
        if (!src) return resolve(null);
        const im = new Image();
        im.crossOrigin = "anonymous";
        im.onload = () => resolve(im);
        im.onerror = () => resolve(null);
        im.src = imgUrl(src);
      });

      // Background gradient
      const bg = ctx.createLinearGradient(0, 0, 1200, 630);
      bg.addColorStop(0, "#191026");
      bg.addColorStop(0.55, "#110d1b");
      bg.addColorStop(1, "#1e1220");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1200, 630);

      // Gold outer border
      ctx.strokeStyle = "rgba(234, 185, 106, 0.65)";
      ctx.lineWidth = 3;
      ctx.strokeRect(18, 18, 1164, 594);

      // Header
      const heroIm = await loadImg(h.icon);
      if (heroIm) ctx.drawImage(heroIm, 44, 46, 176, 99);
      ctx.strokeStyle = "#ffbd80";
      ctx.lineWidth = 2;
      ctx.strokeRect(44, 46, 176, 99);

      ctx.fillStyle = "#ffbd80";
      ctx.font = "bold 16px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
      ctx.fillText("DOTA 2 迷幻奇境 · CLIENT 7030 构筑配装卡", 242, 70);
      ctx.fillStyle = "#fff4ed";
      ctx.font = "900 40px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
      ctx.fillText(`${h.cn}  Lv.${bpState.level}`, 242, 118);
      ctx.fillStyle = "#c8b8ce";
      ctx.font = "600 18px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
      ctx.fillText(`总造价 ${st.totalGold.toLocaleString()}g  ·  总镶孔 ${st.totalSockets} 孔  ·  物品属性宝石 +${bpState.itemStatGemPct}%`, 242, 146);

      // 6 Equipment Slots
      ctx.fillStyle = "#ffbd80";
      ctx.font = "bold 18px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
      ctx.fillText("6 格成型出装与古董", 44, 196);
      for (let i = 0; i < 6; i++) {
        const x = 44 + i * 186;
        const y = 212;
        ctx.fillStyle = "rgba(26, 20, 38, 0.92)";
        ctx.fillRect(x, y, 174, 118);
        ctx.strokeStyle = "rgba(152, 212, 255, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y, 174, 118);
        const iid = bpState.slots[i];
        if (iid && ITEM_MAP[iid]) {
          const it = ITEM_MAP[iid];
          const im = await loadImg(it.icon);
          if (im) ctx.drawImage(im, x + 43, y + 12, 88, 64);
          ctx.fillStyle = "#fff4ed";
          ctx.font = "bold 14px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(it.cn.slice(0, 10), x + 87, y + 98);
          ctx.textAlign = "left";
        } else {
          ctx.fillStyle = "#6c5d78";
          ctx.font = "600 14px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
          ctx.fillText(`槽位 ${i + 1} 空`, x + 54, y + 66);
        }
      }

      // Live KPI Strip
      const kpis = [
        ["最大生命", st.hp.toLocaleString(), "#98e1ad"],
        ["物理等效血量", st.physEhp.toLocaleString(), "#98d4ff"],
        ["魔法等效血量", st.magEhp.toLocaleString(), "#ceb1ff"],
        ["估算平A DPS", st.dps.toLocaleString(), "#ffbd80"],
        ["攻击 / 护甲", `${st.atk} / ${st.armor}`, "#fff4ed"],
        ["三围 力/敏/智", `${st.str}/${st.agi}/${st.intel}`, "#fff4ed"],
      ];
      kpis.forEach(([lbl, val, col], i) => {
        const x = 44 + i * 186;
        const y = 356;
        ctx.fillStyle = "rgba(14, 16, 28, 0.92)";
        ctx.fillRect(x, y, 174, 96);
        ctx.strokeStyle = "rgba(255, 189, 128, 0.25)";
        ctx.strokeRect(x, y, 174, 96);
        ctx.fillStyle = "#8e7c99";
        ctx.font = "600 13px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
        ctx.fillText(lbl, x + 14, y + 28);
        ctx.fillStyle = col;
        ctx.font = `900 ${String(val).length >= 9 ? 20 : 25}px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif`;
        ctx.fillText(val, x + 14, y + 68);
      });

      // Souvenirs Row
      ctx.fillStyle = "#ceb1ff";
      ctx.font = "bold 17px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
      ctx.fillText("搭配纪念品：", 44, 502);
      const relicNames = bpState.relics.map((rid) => ENTRY_MAP[rid]?.title || rid);
      ctx.fillStyle = "#fff4ed";
      ctx.font = "700 18px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
      ctx.fillText(relicNames.length ? relicNames.join("  ·  ") : "自由搭配", 156, 502);

      // Footer Branding
      ctx.fillStyle = "#8e7c99";
      ctx.font = "600 15px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
      ctx.fillText("迷幻奇境全能资料库 · https://dota2midway.site · KOOK 开黑 ID: 43627612", 44, 578);

      const url = canvas.toDataURL("image/png");
      if ($("bp-card-preview")) $("bp-card-preview").src = url;
      if ($("bp-download-png")) {
        $("bp-download-png").href = url;
        $("bp-download-png").download = `dota2midway_${h.slug}_lv${bpState.level}.png`;
      }
      if ($("build-card-backdrop")) $("build-card-backdrop").classList.add("open");
    }

    $("bp-export-img")?.addEventListener("click", exportBuildCardPNG);
    $("close-build-card")?.addEventListener("click", () => $("build-card-backdrop")?.classList.remove("open"));
    $("build-card-backdrop")?.addEventListener("click", (ev) => {
      if (ev.target === $("build-card-backdrop")) $("build-card-backdrop").classList.remove("open");
    });
    $("bp-reset")?.addEventListener("click", () => {
      bpState.slots = ["", "", "", "", "", ""];
      bpState.relics = [];
      bpState.activeSlot = -1;
      renderBP();
    });
    $("bp-copy-url")?.addEventListener("click", async () => {
      const p = new URLSearchParams();
      p.set("bp", bpState.hero);
      p.set("lv", String(bpState.level));
      const its = bpState.slots.filter(Boolean);
      if (its.length) p.set("items", its.join(","));
      if (bpState.relics.length) p.set("relics", bpState.relics.join(","));
      const fullUrl = `${location.origin}${location.pathname}?${p.toString()}#/builder`;
      try {
        await navigator.clipboard.writeText(fullUrl);
        $("bp-copy-url").textContent = "已复制配装分享链接 ✓";
        setTimeout(() => { $("bp-copy-url").textContent = "复制配装链接"; }, 1800);
      } catch {
        window.prompt("复制配装分享链接：", fullUrl);
      }
    });

    window.__openBuildPlanner = (slug) => {
      if (!HERO_MAP[slug]) return;
      bpState.hero = slug;
      bpState.slots = ["", "", "", "", "", ""];
      bpState.relics = ALL_RELICS.filter((r) => r.hero === slug && r.exclusive).slice(0, 2).map((r) => r.id);
      bpState.activeSlot = 0;
      renderBP();
      navigateTo("builder");
    };

    renderBP();
  }

  init().catch((err) => { $("result-meta").textContent = "加载 catalog.json 失败：" + err.message; });
})();
