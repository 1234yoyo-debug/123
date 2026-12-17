/**
 * 优洁（东莞）新材料技术有限公司 · 官网核心交互逻辑
 */
(function () {
  "use strict";

  const DATA = window.YOUJIE_DATA;
  if (!DATA) return;

  const state = {
    lang: localStorage.getItem("youjie_lang") === "en" ? "en" : "zh",
    sgsLang: localStorage.getItem("youjie_lang") === "en" ? "en" : "zh",
    theme: "default",
    route: "home",
    slideIndex: 0,
    slideTimer: null,
    wipeIndex: 0,
    wipeRaf: null,
    wipePaused: false,
    wipePos: 52,
    shaderRaf: null,
    filter: {
      series: "all",
      subSeries: "all",
      substrate: "all",
      starOnly: false,
      query: ""
    },
    showMoreFilters: false,
    preselectedProductText: "",
    solutionFilter: "all",
    liquidPrevRects: {},
    prefersReducedMotion: !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  };

  let dockController = null;
  let mainNavController = null;
  let dockAnimSync = null;
  const modalState = {
    originEl: null,
    originRect: null,
    isClosing: false,
    closeTimer: null,
    openTimer: null
  };

  const HERO_WIPE_CASES = [
    {
      id: "adc12-housing",
      label: { zh: "实拍 01｜ADC12 压铸铝壳体 (YJ-206)", en: "Scene 01 | ADC12 Housing (YJ-206)" },
      before: "assets/images/hero-wipe/adc12-before.jpg",
      after: "assets/images/hero-wipe/adc12-after.jpg",
      beforeTag: { zh: "清洗前｜压铸脱模油污与氧化发黑", en: "BEFORE | Die-Cast Oil & Oxide" },
      afterTag: { zh: "清洗后｜YJ-206 三合一清洗后银亮", en: "AFTER | YJ-206 Spotless Silver" }
    },
    {
      id: "steel-flange",
      label: { zh: "实拍 02｜精密不锈钢法兰齿轮 (YJ-861/105)", en: "Scene 02 | Steel Flange & Gear (YJ-861/105)" },
      before: "assets/images/hero-wipe/steel-before.jpg",
      after: "assets/images/hero-wipe/steel-after.jpg",
      beforeTag: { zh: "清洗前｜切削重油与热处理发黄", en: "BEFORE | Cutting Oil & Smut" },
      afterTag: { zh: "清洗后｜YJ-861 / YJ-105 洁净如初", en: "AFTER | YJ-861/105 Mirror Clean" }
    }
  ];

  const SHADER_THEMES = {
    default: { deep: "#001d44", c1: "#00306e", c2: "#00a39b", c3: "#7ef2eb", dither: false }
  };

  function applyTheme() {
    state.theme = "default";
    try {
      localStorage.removeItem("youjie_theme_v3");
    } catch (_) {
      // Ignore storage errors
    }
    document.documentElement.removeAttribute("data-theme");
  }

  const SERIES_ACCENT = {
    "degreasing-powder": { main: "#00306E", accent: "#00A39B" },
    "degreasing-liquid": { main: "#0c448f", accent: "#0ea5e9" },
    "functional": { main: "#006978", accent: "#14b8a6" },
    "protective": { main: "#1e3a8a", accent: "#38bdf8" },
    "paint-stripper": { main: "#0f3d5e", accent: "#f59e0b" },
    "auxiliary": { main: "#1f2937", accent: "#10b981" }
  };

  function t(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return obj[state.lang] !== undefined ? obj[state.lang] : (obj.zh || "");
  }

  function ui(key) {
    return (DATA.i18n[state.lang] && DATA.i18n[state.lang][key]) || key;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    const toast = document.getElementById("toastBanner");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  async function copyText(text) {
    const label = text.length > 40 ? ui("copiedTip") : (ui("copiedTip") + (state.lang === "zh" ? "：" : ": ") + text);
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      if (!fallbackCopy(text)) return false;
    }
    showToast(label);
    return true;
  }

  function fallbackCopy(text) {
    const focused = document.activeElement;
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      return document.execCommand("copy");
    } catch (_) {
      return false;
    } finally {
      ta.remove();
      focused?.focus({ preventScroll: true });
    }
  }

  function renderCopyIconBtn(text, label, isLight) {
    return `<button type="button" class="inline-copy-btn${isLight ? " is-light" : ""}" data-copy-text="${escapeHtml(text)}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg></button>`;
  }

  function getSeriesById(id) {
    return DATA.series.find((s) => s.id === id);
  }

  function getSubSeriesName(seriesId, subId) {
    const s = getSeriesById(seriesId);
    if (!s) return "";
    const sub = s.subSeries.find((x) => x.id === subId);
    return sub ? t(sub.name) : "";
  }

  function getSubstrateName(subId) {
    const item = DATA.substrates.find((x) => x.id === subId);
    return item ? t(item.name) : subId;
  }

  function renderProductVisual(product, extraClass) {
    if (product.image) {
      return `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.code + ' ' + t(product.name))}" loading="lazy" />`;
    }
    const colors = SERIES_ACCENT[product.series] || { main: "#00306E", accent: "#00A39B" };
    const cls = extraClass || "product-card-svg";
    if (product.form === "powder") {
      // Moisture-proof industrial chemical bag SVG stamped with JG model code
      return `
        <svg class="${cls}" viewBox="0 0 140 150" aria-hidden="true">
          <defs>
            <linearGradient id="bagGrad-${product.id}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="100%" stop-color="#e2e8f0"/>
            </linearGradient>
          </defs>
          <path d="M28 24 L112 24 L118 36 L122 128 C122 134 117 138 111 138 L29 138 C23 138 18 134 18 128 L22 36 Z" fill="url(#bagGrad-${product.id})" stroke="${colors.main}" stroke-width="2.5"/>
          <rect x="26" y="20" width="88" height="10" rx="3" fill="${colors.main}"/>
          <path d="M20 56 L120 56 L121 96 L19 96 Z" fill="${colors.main}"/>
          <path d="M20 92 L121 92 L121 99 L19 99 Z" fill="${colors.accent}"/>
          <text x="70" y="47" text-anchor="middle" font-size="8.5" font-weight="700" fill="${colors.main}">YOUJIE TECH</text>
          <text x="70" y="79" text-anchor="middle" font-size="18" font-weight="800" fill="#ffffff">${escapeHtml(product.code)}</text>
          <text x="70" y="118" text-anchor="middle" font-size="8.5" font-weight="700" fill="${colors.main}">POWDER</text>
        </svg>
      `;
    }
    // Industrial blue chemical drum SVG stamped with JG model code
    return `
      <svg class="${cls}" viewBox="0 0 140 150" aria-hidden="true">
        <defs>
          <linearGradient id="drumGrad-${product.id}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${colors.main}"/>
            <stop offset="45%" stop-color="#0d53a8"/>
            <stop offset="100%" stop-color="#002352"/>
          </linearGradient>
        </defs>
        <rect x="44" y="12" width="18" height="10" rx="2" fill="#1e293b"/>
        <rect x="82" y="14" width="14" height="8" rx="2" fill="${colors.accent}"/>
        <rect x="28" y="22" width="84" height="114" rx="14" fill="url(#drumGrad-${product.id})"/>
        <rect x="26" y="42" width="88" height="7" rx="3" fill="rgba(255,255,255,0.18)"/>
        <rect x="26" y="106" width="88" height="7" rx="3" fill="rgba(255,255,255,0.18)"/>
        <rect x="35" y="54" width="70" height="46" rx="6" fill="#ffffff"/>
        <rect x="35" y="54" width="70" height="9" rx="2" fill="${colors.accent}"/>
        <text x="70" y="81" text-anchor="middle" font-size="15.5" font-weight="800" fill="${colors.main}">${escapeHtml(product.code)}</text>
        <text x="70" y="94" text-anchor="middle" font-size="7.5" font-weight="700" fill="#475569">YOUJIE SERIES</text>
      </svg>
    `;
  }

  function renderIconSvg(name) {
    const icons = {
      droplet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
      car: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>`,
      chip: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>`,
      battery: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="18" height="10" rx="2"/><line x1="22" y1="11" x2="22" y2="13"/><path d="M11 9l-2 3h4l-2 3"/></svg>`,
      layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
      home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
      cog: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
      building: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="9" y1="6" x2="9" y2="6.01"/><line x1="15" y1="6" x2="15" y2="6.01"/><line x1="9" y1="10" x2="9" y2="10.01"/><line x1="15" y1="10" x2="15" y2="10.01"/><line x1="9" y1="14" x2="9" y2="14.01"/><line x1="15" y1="14" x2="15" y2="14.01"/><path d="M9 22v-4h6v4"/></svg>`
    };
    return icons[name] || icons.layers;
  }

  /* ========================================================================
     Header, Chrome & Footer Sync
     ======================================================================== */
  function syncSearchPlaceholder(isFocused) {
    const searchInputEl = document.getElementById("utilitySearchInput");
    if (!searchInputEl) return;
    const isDuoUnfolded = window.innerWidth >= 740 && window.innerWidth <= 980 && window.innerHeight <= 740;
    const isCompact = (window.innerWidth <= 640 || isDuoUnfolded) && !isFocused && document.activeElement !== searchInputEl;
    searchInputEl.placeholder = isCompact
      ? (state.lang === "zh" ? "搜型号/工艺" : "Model...")
      : ui("searchPlaceholder");
  }

  function updateChrome() {
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.title = state.lang === "zh"
      ? `${DATA.company.name.zh} | 金属表面处理与环保工业清洗方案`
      : `${DATA.company.name.en} | Metal Surface Treatment & Cleaning Solutions`;

    const taglineEl = document.getElementById("utilityTagline");
    if (taglineEl) taglineEl.textContent = t(DATA.company.tagline);
    const searchLblEl = document.getElementById("utilitySearchLabel");
    if (searchLblEl) searchLblEl.textContent = ui("searchBtn");
    syncSearchPlaceholder(false);
    const searchSubmitEl = document.getElementById("utilitySearchSubmit");
    if (searchSubmitEl) searchSubmitEl.textContent = ui("searchBtn");
    const hotlineLblEl = document.getElementById("utilityHotlineLabel");
    if (hotlineLblEl) hotlineLblEl.textContent = state.lang === "zh" ? "技术售后(范先生)：" : "Tech (Mr. Fan): ";
    const bizLabelEl = document.getElementById("utilityBizLabel");
    if (bizLabelEl) bizLabelEl.textContent = state.lang === "zh" ? "业务(刘小姐)：" : "Biz (Ms. Liu): ";
    document.getElementById("langSwitchLabel").textContent = ui("langSwitch");

    const emailEl = document.getElementById("utilityEmailLink");
    if (DATA.contact.email) {
      emailEl.href = "mailto:" + DATA.contact.email;
      emailEl.textContent = DATA.contact.email;
      emailEl.classList.remove("is-hidden");
    } else {
      emailEl.classList.add("is-hidden");
    }

    const brandTitleEl = document.getElementById("headerBrandTitle");
    if (brandTitleEl) brandTitleEl.textContent = t(DATA.company.name);
    const brandSubEl = document.getElementById("headerBrandSub");
    if (brandSubEl) {
      brandSubEl.textContent = state.lang === "zh"
        ? "始创于2007，原洁高金属科技升级"
        : "YOUJIE NEW MATERIALS | EST. 2007";
    }

    const navHome = document.getElementById("navHome");
    const navProductsSpan = document.querySelector("#navProducts span");
    const navSolutions = document.getElementById("navSolutions");
    const navAbout = document.getElementById("navAbout");
    const navContact = document.getElementById("navContact");
    if (navHome) navHome.textContent = ui("navHome");
    if (navProductsSpan) navProductsSpan.textContent = ui("navProducts");
    if (navSolutions) navSolutions.textContent = ui("navSolutions");
    if (navAbout) navAbout.textContent = ui("navAbout");
    if (navContact) navContact.textContent = ui("navContact");

    const headerBrochureBtn = document.getElementById("headerBrochureBtn");
    if (headerBrochureBtn) {
      headerBrochureBtn.textContent = state.lang === "zh" ? "电子宣传画册" : "E-Brochure";
    }

    const headerCta = document.getElementById("headerCtaBtn");
    if (headerCta) {
      headerCta.textContent = state.lang === "zh" ? "申请试样 / 咨询" : "Sample & Inquiry";
    }

    document.querySelectorAll(".main-nav .nav-item").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.nav === state.route);
    });
    if (mainNavController) {
      mainNavController.moveToActive(true);
    }

    // Active dock highlight & bilingual tooltip labels
    const dockLabelMap = {
      home: ui("navHome"),
      products: ui("navProducts"),
      solutions: ui("navSolutions"),
      about: ui("navAbout"),
      contact: ui("navContact")
    };
    document.querySelectorAll("#glassDock .dock-item").forEach((el) => {
      const navKey = el.dataset.nav;
      el.classList.toggle("is-active", navKey === state.route);
      const label = dockLabelMap[navKey] || "";
      if (label) el.setAttribute("aria-label", label);
      const tip = el.querySelector(".dock-tooltip");
      if (tip && label) tip.textContent = label;
    });
    if (dockController) {
      dockController.moveToActive(true);
    }

    // Products dropdown menu
    const dropdown = document.getElementById("navProductsDropdown");
    dropdown.innerHTML =
      DATA.series.map((s) => {
        const count = DATA.products.filter((p) => p.series === s.id).length;
        return `
          <a href="#products?series=${s.id}" class="dropdown-item">
            <span>${escapeHtml(s.code)} ${escapeHtml(t(s.name))}</span>
            <span class="dropdown-count">${count}</span>
          </a>`;
      }).join("") +
      `<div class="dropdown-divider"></div>
       <a href="#products?star=1" class="dropdown-item">
         <span>★ ${escapeHtml(ui("starTitle"))}</span>
         <span class="dropdown-count">5</span>
       </a>
       <a href="#products" class="dropdown-item">
         <span>${escapeHtml(ui("allProducts"))}</span>
         <span class="dropdown-count">47</span>
       </a>
       <div class="dropdown-divider"></div>
       <a href="catalog-brochure.html" class="dropdown-item">
         <span>📖 ${state.lang === "zh" ? "电子宣传画册 (18P)" : "18P E-Brochure"}</span>
         <span class="dropdown-count">18P</span>
       </a>
       <a href="product-catalog.html" class="dropdown-item">
         <span>📑 ${state.lang === "zh" ? "官网版产品目录 (47款)" : "Web Catalog (47)"}</span>
         <span class="dropdown-count">47</span>
       </a>
       <a href="wechat-catalog.html" class="dropdown-item">
         <span>📱 ${state.lang === "zh" ? "公众号3D翻页目录" : "WeChat 3D Flipbook"}</span>
         <span class="dropdown-count">3D</span>
       </a>`;

    // Mobile drawer (Core website links + brochure & catalogs)
    const drawer = document.getElementById("mobileDrawerInner");
    drawer.innerHTML = `
      <a href="#home" class="mobile-nav-link ${state.route === "home" ? "is-active" : ""}">${escapeHtml(ui("navHome"))}</a>
      <a href="#products" class="mobile-nav-link ${state.route === "products" ? "is-active" : ""}">${escapeHtml(ui("navProducts"))} (47)</a>
      <a href="#products?star=1" class="mobile-nav-link">★ ${escapeHtml(ui("starTitle"))}</a>
      <a href="#solutions" class="mobile-nav-link ${state.route === "solutions" ? "is-active" : ""}">${escapeHtml(ui("navSolutions"))}</a>
      <a href="#about" class="mobile-nav-link ${state.route === "about" ? "is-active" : ""}">${escapeHtml(ui("navAbout"))}</a>
      <a href="#contact" class="mobile-nav-link ${state.route === "contact" ? "is-active" : ""}">${escapeHtml(ui("navContact"))}</a>
      <div class="dropdown-divider"></div>
      <a href="catalog-brochure.html" class="mobile-nav-link">📖 ${state.lang === "zh" ? "电子宣传画册 (18P)" : "18P E-Brochure"}</a>
      <a href="product-catalog.html" class="mobile-nav-link">📑 ${state.lang === "zh" ? "官网版产品目录 (47款)" : "Web Catalog (47)"}</a>
      <a href="wechat-catalog.html" class="mobile-nav-link">📱 ${state.lang === "zh" ? "公众号3D翻页目录" : "WeChat 3D Flipbook"}</a>
    `;

    renderFooter();
  }

  function renderFooter() {
    const isChinese = state.lang === "zh";
    const companyName = t(DATA.company.name);
    const contacts = [
      { ...DATA.contact.techContact, label: isChinese ? "技术" : "Tech" },
      { ...DATA.contact.businessContact, label: isChinese ? "商务" : "Sales" }
    ];
    document.getElementById("siteFooter").innerHTML = `
      <div class="container footer-row">
        <a href="#home" class="footer-brand" aria-label="${escapeHtml(companyName)}">
          <span class="footer-brand-full">© ${escapeHtml(companyName)}</span>
          <span class="footer-brand-short">© ${isChinese ? "优洁新材" : "Youjie"}</span>
        </a>
        <nav class="footer-nav" aria-label="${isChinese ? "页脚导航" : "Footer navigation"}">
          <a href="#products">${escapeHtml(ui("navProducts"))}</a>
          <a href="catalog-brochure.html">${isChinese ? "电子画册" : "Brochure"}</a>
          <a href="product-catalog.html">${isChinese ? "产品目录" : "Catalog"}</a>
          <a href="#contact">${escapeHtml(ui("navContact"))}</a>
        </nav>
        <div class="footer-phones">
          ${contacts.map(({ label, name, phone, phoneDisplay }) => `
            <a href="tel:${escapeHtml(phone)}" aria-label="${escapeHtml(`${label} · ${t(name)} · ${phoneDisplay}`)}">
              ${escapeHtml(label)}<span class="footer-phone-number"> ${escapeHtml(phoneDisplay)}</span>
            </a>
          `).join("")}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     Home View
     ======================================================================== */
  function renderHome() {
    const starProducts = DATA.products.filter((p) => p.isStar);
    const orderedStarCodes = ["YJ-861", "YJ-102", "YJ-204", "YJ-105", "YJ-865"];
    const orderedStars = orderedStarCodes
      .map((code) => starProducts.find((p) => p.code === code))
      .filter(Boolean);

    return `
      <!-- Hero Real Before/After Wipe Stage + Scrolltide Ambient Shader -->
      <section class="hero-section">
        <canvas id="heroShaderCanvas" class="hero-shader-canvas" width="960" height="510" aria-hidden="true"></canvas>
        <div class="container hero-stage-grid">
          <div class="hero-text-box" id="heroCopyBox">
            <h1 class="hero-title">${escapeHtml(t(DATA.company.name))}</h1>
            <p class="hero-subtitle">${escapeHtml(t({
              zh: "覆盖除油、精密清洗、钝化保护和涂装返工。按工件材质选型，提供一对一技术支持与免费试样。",
              en: "Degreasing, precision cleaning, passivation and coating rework. Find a product for your substrate and get one-on-one technical support and a free trial."
            }))}</p>
            <div class="hero-actions">
              <a href="#products?substrate=all&q=" class="btn btn-primary">${state.lang === "zh" ? "按材质选产品" : "Find Products by Material"}</a>
              <a href="catalog-brochure.html" class="btn btn-outline-light">${state.lang === "zh" ? "电子宣传画册 (18P)" : "18P E-Brochure"}</a>
              <a href="#contact" class="btn btn-outline-light">${state.lang === "zh" ? "咨询试样" : "Ask About a Free Trial"}</a>
            </div>
          </div>

          <div class="hero-wipe-card">
            ${(() => {
              const wc = HERO_WIPE_CASES[state.wipeIndex] || HERO_WIPE_CASES[0];
              return `
                <div class="hero-wipe-head">
                  <span>${state.lang === "zh" ? "产线实拍前后对比" : "Real Line Before & After Comparison"}</span>
                  <span style="opacity:0.75;font-size:11px;">${state.prefersReducedMotion
                    ? (state.lang === "zh" ? "⇄ 可拖动" : "⇄ Drag to compare")
                    : (state.lang === "zh" ? "⇄ 自动演示 / 可拖动" : "⇄ Auto / Drag")}</span>
                </div>
                <div class="wipe-viewport" id="heroWipeViewport" style="--wipe:${state.wipePos}%">
                  <img src="${escapeHtml(wc.before)}" alt="${escapeHtml(t(wc.beforeTag))}" class="wipe-layer" id="wipeBeforeImg" />
                  <img src="${escapeHtml(wc.after)}" alt="${escapeHtml(t(wc.afterTag))}" class="wipe-layer wipe-layer-after" id="wipeAfterImg" />
                  <div class="wipe-beam" id="wipeBeam"><div class="wipe-handle">⇄</div></div>
                  <span class="wipe-corner-tag is-after">${state.lang === "zh" ? "清洗后" : "After"}</span>
                  <span class="wipe-corner-tag is-before">${state.lang === "zh" ? "清洗前" : "Before"}</span>
                </div>
                <div class="wipe-switcher">
                  <div class="wipe-tab-group liquid-menu" id="heroWipeTabs" data-liquid-menu="hero-wipe">
                    <div class="liquid-goo-layer" aria-hidden="true">
                      <span class="liquid-blob liquid-blob-head"></span>
                      <span class="liquid-blob liquid-blob-tail"></span>
                    </div>
                    <div class="liquid-glass-shell" aria-hidden="true"></div>
                    ${HERO_WIPE_CASES.map((item, idx) => `
                      <button type="button" class="wipe-tab ${idx === state.wipeIndex ? "is-active" : ""}" data-wipe-case="${idx}">${escapeHtml(t(item.label))}</button>
                    `).join("")}
                  </div>
                  <a href="#products?q=YJ-206" style="font-size:11.5px;font-weight:700;text-decoration:underline;opacity:0.85;">${state.lang === "zh" ? "查看 YJ-206 参数 →" : "YJ-206 Specs →"}</a>
                </div>
              `;
            })()}
          </div>
        </div>
      </section>

      <!-- Real Company Showcase Row -->
      <section class="section section-white">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("brandShowcaseTitle"))}</h2>
              <p class="section-desc">${escapeHtml(ui("brandShowcaseSub"))}</p>
            </div>
            <a href="#about" class="btn btn-outline-navy">${escapeHtml(ui("navAbout"))} →</a>
          </div>
          <div class="showcase-grid">
            ${DATA.company.gallery.map((g) => `
              <a href="${escapeHtml(g.href || "#about")}" class="showcase-card">
                <img src="${escapeHtml(g.image)}" alt="${escapeHtml(t(g.title))}" loading="lazy"${g.imagePosition ? ` style="object-position:${escapeHtml(g.imagePosition)};"` : ""} />
                <div class="showcase-overlay">
                  <h3>${escapeHtml(t(g.title))}</h3>
                  <p>${escapeHtml(t(g.caption))}</p>
                </div>
              </a>
            `).join("")}
          </div>
        </div>
      </section>

      <!-- Star Products Showcase (5 Flagship Products) -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("starTitle"))}</h2>
              <p class="section-desc">${escapeHtml(ui("starSub"))}</p>
            </div>
            <a href="#products?star=1" class="btn btn-navy">${escapeHtml(ui("viewAllStar"))} →</a>
          </div>

          <div class="star-grid">
            ${orderedStars.map((p, idx) => `
              <article class="star-card ${idx === 0 ? "is-hero-star" : ""}" data-open-product="${escapeHtml(p.id)}">
                <div>
                  <div class="star-top">
                    <span class="star-code">${escapeHtml(p.code)}</span>
                    <span class="star-pill status-label">${escapeHtml(ui("starBadge"))}</span>
                  </div>
                  <div class="${idx > 0 ? "star-card-main-row" : ""}">
                    <div>
                      <h3 class="star-card-title">${escapeHtml(t(p.name))}</h3>
                      <p class="star-card-desc">${escapeHtml(t(p.summary))}</p>
                    </div>
                    <div class="star-visual-box ${idx === 0 ? "" : "is-mini"}">${renderProductVisual(p, "product-card-svg")}</div>
                  </div>
                </div>
                <div class="star-bottom">
                  <span class="star-scope">${escapeHtml(t(p.scope))}</span>
                  <span class="star-link-text">${escapeHtml(ui("viewDetails"))} →</span>
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      </section>

      <!-- 6 Product Series + Substrate Quick Selector -->
      <section class="section section-white">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("seriesSectionTitle"))}</h2>
              <p class="section-desc">${escapeHtml(ui("seriesSectionSub"))}</p>
            </div>
            <a href="#products" class="btn btn-outline-navy">${escapeHtml(ui("allProducts"))} →</a>
          </div>

          <div class="series-grid">
            ${DATA.series.map((s) => {
              const count = DATA.products.filter((p) => p.series === s.id).length;
              return `
                <div class="series-card" data-goto-series="${s.id}">
                  <div>
                    <div class="series-head">
                      <span class="series-num">${escapeHtml(s.code)}</span>
                      <span class="series-count">${count} ${escapeHtml(ui("productCountUnit"))}</span>
                    </div>
                    <h3 class="series-title" style="margin-top:12px;">${escapeHtml(t(s.name))}</h3>
                    <p class="series-desc" style="margin-top:8px;">${escapeHtml(t(s.desc))}</p>
                  </div>
                  <div>
                    <div class="series-sub-tags">
                      ${s.subSeries.map((sub) => `<span class="series-sub-tag">${escapeHtml(t(sub.name))}</span>`).join("")}
                    </div>
                    <div style="margin-top:14px;font-size:13px;font-weight:700;color:var(--navy-800);">
                      ${escapeHtml(ui("exploreSeries"))} →
                    </div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          <div class="substrate-bar-card">
            <div class="substrate-bar-top">
              <div>
                <h3>${escapeHtml(ui("substrateQuickTitle"))}</h3>
                <p>${escapeHtml(ui("substrateQuickSub"))}</p>
              </div>
            </div>
            <div class="substrate-pills">
              ${DATA.substrates.map((sub) => `
                <button type="button" class="substrate-pill-btn" data-goto-substrate="${sub.id}">
                  <span>${escapeHtml(t(sub.name))}</span>
                  <span>→</span>
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      </section>

      <!-- Metrics Strip -->
      <section class="metrics-band">
        <div class="container">
          <div class="metrics-grid">
            ${DATA.company.stats.map((st) => `
              <div class="metric-item">
                <div class="metric-value">
                  <span class="metric-num">${escapeHtml(st.value)}</span>
                  <span class="metric-unit">${escapeHtml(t(st.unit))}</span>
                </div>
                <div class="metric-label">${escapeHtml(t(st.label))}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </section>

      <!-- SGS Bilingual RoHS Section -->
      ${renderSgsSection(true)}

      <!-- Real Effect Comparison Cases -->
      ${renderEffectCasesSection(false)}

      <!-- After-Sales On-Call Service -->
      ${renderAfterSalesSection(true)}

      <!-- Industries Grid -->
      <section class="section">
        <div class="container">
          <div class="section-header-center">
            <h2 class="section-title">${escapeHtml(ui("industriesTitle"))}</h2>
            <p class="section-desc">${escapeHtml(ui("industriesSub"))}</p>
          </div>
          <div class="industries-grid">
            ${DATA.industries.map((ind, idx) => `
              <div class="industry-card" data-accent="${idx + 1}">
                <img class="industry-card-bg" src="assets/images/industries/ind-${idx + 1}.jpg" alt="" aria-hidden="true" loading="lazy" />
                <div class="industry-card-tint" aria-hidden="true"></div>
                <div class="industry-card-inner">
                  <div class="industry-card-head">
                    <div class="industry-icon">${renderIconSvg(ind.icon)}</div>
                  </div>
                  <h3>${escapeHtml(t(ind.name))}</h3>
                  <p>${escapeHtml(t(ind.desc))}</p>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </section>
    `;
  }

  function renderEffectCasesSection(whiteBg) {
    const cases = DATA.effectCases || [];
    if (!cases.length) return "";
    return `
      <section class="section ${whiteBg ? "section-white" : ""}">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("effectCasesTitle"))}</h2>
              <p class="section-desc">${escapeHtml(ui("effectCasesSub"))}</p>
            </div>
            <a href="#products?series=degreasing-liquid" class="btn btn-outline-navy">${state.lang === "zh" ? "查看 YJ-206 等液体清洗剂" : "View YJ-206 & Cleaners"} →</a>
          </div>
          <div class="cases-grid">
            ${cases.map((cs) => `
              <article class="case-card">
                <div class="case-img-wrap">
                  <img src="${escapeHtml(cs.image)}" alt="${escapeHtml(t(cs.title))}" loading="lazy" />
                </div>
                <div class="case-body">
                  <span class="case-label">${escapeHtml(t(cs.badge))}</span>
                  <h3>${escapeHtml(t(cs.title))}</h3>
                  <p>${escapeHtml(t(cs.desc))}</p>
                  <button type="button" class="mini-btn" data-open-product="${escapeHtml(cs.productId)}">${escapeHtml(cs.code)} ${escapeHtml(ui("viewDetails"))} →</button>
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      </section>
    `;
  }

  function renderAfterSalesSection(whiteBg) {
    const as = DATA.afterSales;
    if (!as) return "";
    return `
      <section class="section ${whiteBg ? "section-white" : ""}">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title section-title-accent">${escapeHtml(t(as.title))}</h2>
              <p class="section-desc">${escapeHtml(t(as.subtitle))}</p>
            </div>
            <a href="#contact" class="btn btn-outline-navy">${state.lang === "zh" ? "立即连线技术售后" : "Contact Support"} →</a>
          </div>
          <div class="aftersales-pillars">
            ${as.pillars.map((pl) => `
              <div class="aftersales-col">
                <h3>${escapeHtml(t(pl.title))}</h3>
                <p>${escapeHtml(t(pl.desc))}</p>
              </div>
            `).join("")}
          </div>
          <div class="aftersales-dispatch-bar">
            <div>
              <strong style="font-size:15px;">${state.lang === "zh" ? "双线直通服务，有问必答、随叫随到" : "Direct Dual-Line Support | Always Responsive"}</strong>
            </div>
            <div class="aftersales-dispatch-contacts">
              <div class="utility-phone-group">
                <a href="tel:${escapeHtml(DATA.contact.techContact.phone)}" class="dispatch-pill" title="点击复制号码">
                  <span>${state.lang === "zh" ? "技术/售后" : "Tech"}：${escapeHtml(t(DATA.contact.techContact.name))}</span>
                  <strong>${escapeHtml(DATA.contact.techContact.phone)}</strong>
                </a>
                ${renderCopyIconBtn(DATA.contact.techContact.phone, "复制 " + DATA.contact.techContact.phone, false)}
              </div>
              <div class="utility-phone-group">
                <a href="tel:${escapeHtml(DATA.contact.businessContact.phone)}" class="dispatch-pill" title="点击复制号码">
                  <span>${state.lang === "zh" ? "整体业务" : "Business"}：${escapeHtml(t(DATA.contact.businessContact.name))}</span>
                  <strong>${escapeHtml(DATA.contact.businessContact.phone)}</strong>
                </a>
                ${renderCopyIconBtn(DATA.contact.businessContact.phone, "复制 " + DATA.contact.businessContact.phone, false)}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderSgsSection(whiteBg) {
    const r = DATA.certifications && DATA.certifications.sgsRoHS;
    if (!r) return "";
    const sl = state.sgsLang === "en" ? "en" : "zh";
    const isEn = sl === "en";
    return `
      <section class="section ${whiteBg ? "section-white" : ""}">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("sgsSectionTitle"))}</h2>
              <p class="section-desc">${escapeHtml(ui("sgsSectionSub"))}</p>
            </div>
            <div class="sgs-lang-tabs" role="tablist">
              <button type="button" class="sgs-lang-btn ${sl === "zh" ? "is-active" : ""}" data-sgs-lang="zh">${escapeHtml(ui("sgsSwitchCn"))}</button>
              <button type="button" class="sgs-lang-btn ${sl === "en" ? "is-active" : ""}" data-sgs-lang="en">${escapeHtml(ui("sgsSwitchEn"))}</button>
            </div>
          </div>

          <div class="sgs-meta-strip">
            <div class="sgs-meta-cell">
              <span>${isEn ? "Report No." : "检测报告编号"}</span>
              <strong>${escapeHtml(r.reportNo)}</strong>
            </div>
            <div class="sgs-meta-cell">
              <span>${isEn ? "Report Date" : "报告日期"}</span>
              <strong>${escapeHtml(r.date[sl])}</strong>
            </div>
            <div class="sgs-meta-cell">
              <span>${isEn ? "Issuing Lab" : "检测机构"}</span>
              <strong>${escapeHtml(r.lab[sl])}</strong>
            </div>
            <div class="sgs-meta-cell is-verdict">
              <span>${isEn ? "Conclusion" : "综合判定"}</span>
              <strong>✓ ${escapeHtml(r.conclusion[sl])}</strong>
            </div>
          </div>

          <div class="sgs-summary-lead">
            <div><strong>${isEn ? "Sample Tested: " : "受检样品："}</strong>${escapeHtml(r.sampleName[sl])} <button type="button" class="solution-code-pill" style="margin-left:8px;" data-open-code="YJ-502">YJ-502 ${isEn ? "Details →" : "详情 →"}</button></div>
            <div><strong>${isEn ? "Test Directive: " : "检测标准："}</strong>${escapeHtml(r.directive[sl])}</div>
            <div><strong>${isEn ? "Test Method: " : "检测方法："}</strong>${escapeHtml(r.methods[sl])}</div>
          </div>

          <div class="sgs-table-wrap">
            <table class="sgs-table">
              <thead>
                <tr>
                  <th>${isEn ? "Test Item (EU RoHS 10 Substances)" : "检测项目（欧盟 RoHS 十项限用物质）"}</th>
                  <th>${isEn ? "EU Limit" : "欧盟限值"}</th>
                  <th>${isEn ? "MDL" : "检出限 MDL"}</th>
                  <th>${isEn ? "Test Result (A1)" : "实测结果 (A1)"}</th>
                  <th>${isEn ? "Status" : "符合性"}</th>
                </tr>
              </thead>
              <tbody>
                ${r.items.map((it) => `
                  <tr>
                    <td><strong>${escapeHtml(it.name[sl])}</strong></td>
                    <td>${escapeHtml(it.limit)}</td>
                    <td>${escapeHtml(it.mdl)} mg/kg</td>
                    <td class="sgs-res-cell">${escapeHtml(it.result[sl])}</td>
                    <td class="sgs-pass-cell"><span class="status-label is-verified">${escapeHtml(r.conclusion[sl])}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <div class="sgs-footnote">
            <span>${escapeHtml(r.entityNote[sl])}</span>
            <span>${isEn ? "Work Order" : "SGS工作编号"}: ${escapeHtml(r.workOrderNo)} | ${isEn ? "Verification Code" : "报告防伪码"}: <strong>${escapeHtml(r.verifyCode)}</strong></span>
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     Products View (Multi-axis Filtering + 4-Col Grid)
     ======================================================================== */
  function getFilteredProducts() {
    const f = state.filter;
    const q = f.query.trim().toLowerCase();
    return DATA.products.filter((p) => {
      if (f.series !== "all" && p.series !== f.series) return false;
      if (f.subSeries !== "all" && p.subSeries !== f.subSeries) return false;
      if (f.substrate !== "all" && !p.substrates.includes(f.substrate)) return false;
      if (f.starOnly && !p.isStar) return false;
      if (q) {
        const haystack = [
          p.code,
          p.name.zh,
          p.name.en,
          p.scope.zh,
          p.scope.en,
          p.summary.zh,
          p.summary.en
        ].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  function getProductFilterSummary() {
    const { series, subSeries, substrate, query, starOnly } = state.filter;
    const labels = [
      t(getSeriesById(series)?.name),
      subSeries !== "all" ? getSubSeriesName(series, subSeries) : "",
      substrate !== "all" ? getSubstrateName(substrate) : "",
      query.trim() ? (state.lang === "zh" ? "搜索：" : "Search: ") + query.trim() : "",
      starOnly ? ui("filterStarOnly") : ""
    ].filter(Boolean);
    return labels.join(" · ") || (state.lang === "zh" ? "全部产品" : "All Products");
  }

  function renderProductsPage() {
    const activeSeriesObj = state.filter.series !== "all" ? getSeriesById(state.filter.series) : null;
    const filtered = getFilteredProducts();

    return `
      <section class="page-banner">
        <div class="container">
          <div class="breadcrumb">
            <a href="#home">${escapeHtml(ui("breadcrumbHome"))}</a>
            <span>/</span>
            <span>${escapeHtml(ui("productsPageTitle"))}</span>
            ${activeSeriesObj ? `<span>/</span><span>${escapeHtml(t(activeSeriesObj.name))}</span>` : ""}
          </div>
          <h1>${escapeHtml(activeSeriesObj ? t(activeSeriesObj.name) : ui("productsPageTitle"))}</h1>
          <p>${escapeHtml(activeSeriesObj ? t(activeSeriesObj.desc) : ui("productsPageDesc"))}</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="catalog-controls">
            <div class="catalog-primary-filters">
              <div class="catalog-field">
                <label for="catalogSubstrateFilter">${state.lang === "zh" ? "按材质选型" : "Filter by Material"}</label>
                <select id="catalogSubstrateFilter">
                  <option value="all">${escapeHtml(ui("filterAllSubstrates"))}</option>
                  ${DATA.substrates.map((sub) => `
                    <option value="${escapeHtml(sub.id)}" ${state.filter.substrate === sub.id ? "selected" : ""}>${escapeHtml(t(sub.name))}</option>
                  `).join("")}
                </select>
              </div>
              <div class="catalog-field">
                <label for="catalogSearchInput">${state.lang === "zh" ? "搜索型号或名称" : "Search by Code or Name"}</label>
                <input type="search" id="catalogSearchInput" value="${escapeHtml(state.filter.query)}" placeholder="${escapeHtml(ui("searchPlaceholder"))}" />
              </div>
            </div>

            <button type="button" class="catalog-more-filters reset-filter-btn" id="catalogMoreFilters" aria-controls="catalogAdvancedFilters" aria-expanded="${state.showMoreFilters}">
              ${state.lang === "zh" ? "更多筛选" : "More Filters"}
            </button>

            <div class="catalog-advanced-filters" id="catalogAdvancedFilters">
              <!-- Series Filter -->
              <div class="filter-row liquid-menu" id="seriesFilterRow" data-liquid-menu="products-series">
                <div class="liquid-goo-layer" aria-hidden="true">
                  <span class="liquid-blob liquid-blob-head"></span>
                  <span class="liquid-blob liquid-blob-tail"></span>
                </div>
                <div class="liquid-glass-shell" aria-hidden="true"></div>
                <span class="filter-row-label">${escapeHtml(ui("filterSeriesLabel"))}</span>
                <button type="button" class="filter-chip ${state.filter.series === "all" ? "is-active" : ""}" data-filter-series="all">
                  ${escapeHtml(ui("filterAllSeries"))} (${DATA.products.length})
                </button>
                ${DATA.series.map((s) => {
                  const count = DATA.products.filter((p) => p.series === s.id).length;
                  return `
                    <button type="button" class="filter-chip ${state.filter.series === s.id ? "is-active" : ""}" data-filter-series="${s.id}">
                      ${escapeHtml(t(s.name))} (${count})
                    </button>
                  `;
                }).join("")}
              </div>

              <!-- Sub-Series Filter (Contextual when a series is selected) -->
              ${activeSeriesObj ? `
                <div class="filter-row">
                  <span class="filter-row-label">${escapeHtml(ui("filterSubSeriesLabel"))}</span>
                  <button type="button" class="filter-chip is-sub ${state.filter.subSeries === "all" ? "is-active" : ""}" data-filter-sub="all">
                    ${escapeHtml(ui("filterAllSubSeries"))}
                  </button>
                  ${activeSeriesObj.subSeries.map((sub) => `
                    <button type="button" class="filter-chip is-sub ${state.filter.subSeries === sub.id ? "is-active" : ""}" data-filter-sub="${sub.id}">
                      ${escapeHtml(t(sub.name))}
                    </button>
                  `).join("")}
                </div>
              ` : ""}

              <label class="star-toggle">
                <input type="checkbox" id="starOnlyCheckbox" ${state.filter.starOnly ? "checked" : ""} />
                <span>${escapeHtml(ui("filterStarOnly"))}</span>
              </label>
            </div>
          </div>

          <div class="catalog-result-bar">
            <div class="catalog-result-filters">
              <div class="catalog-result-status" role="status">
                ${escapeHtml(ui("showingPrefix"))} <strong id="catalogResultCount">${filtered.length}</strong> ${escapeHtml(ui("showingSuffix"))}
                <span id="catalogActiveFilters">${escapeHtml(getProductFilterSummary())}</span>
              </div>
              <button type="button" class="reset-filter-btn" id="resetFiltersBtn">${escapeHtml(ui("filterReset"))}</button>
            </div>
            <div style="font-size:13px;color:var(--slate-500);display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
              <span>${state.lang === "zh" ? "技术：" : "Tech: "}<a href="tel:${escapeHtml(DATA.contact.techContact.phone)}" style="color:var(--navy-800);font-weight:700;" title="点击复制号码">${escapeHtml(DATA.contact.techContact.phone)} (${escapeHtml(t(DATA.contact.techContact.name))})</a></span>
              ${renderCopyIconBtn(DATA.contact.techContact.phone, "复制 " + DATA.contact.techContact.phone, true)}
              <span style="margin:0 4px;opacity:0.45;">|</span>
              <span>${state.lang === "zh" ? "业务：" : "Biz: "}<a href="tel:${escapeHtml(DATA.contact.businessContact.phone)}" style="color:var(--navy-800);font-weight:700;" title="点击复制号码">${escapeHtml(DATA.contact.businessContact.phone)} (${escapeHtml(t(DATA.contact.businessContact.name))})</a></span>
              ${renderCopyIconBtn(DATA.contact.businessContact.phone, "复制 " + DATA.contact.businessContact.phone, true)}
            </div>
          </div>

          ${filtered.length === 0 ? `
            <div class="empty-state">
              <h3>${escapeHtml(ui("emptyTitle"))}</h3>
              <p>${escapeHtml(ui("emptyDesc"))}</p>
              <button type="button" class="btn btn-navy" id="emptyResetBtn">${escapeHtml(ui("filterReset"))}</button>
            </div>
          ` : `
            <div class="product-grid" id="productGrid">
              ${filtered.map((p) => renderProductCard(p)).join("")}
            </div>
          `}
        </div>
      </section>
    `;
  }

  function renderProductCard(p) {
    const sObj = getSeriesById(p.series);
    const formLabel = p.form === "powder" ? ui("formPowder") : ui("formLiquid");
    return `
      <article class="product-card" data-open-product="${escapeHtml(p.id)}">
        <div class="product-card-visual">
          ${renderProductVisual(p, "product-card-svg")}
        </div>
        <div class="product-card-body">
          <div class="product-card-meta">
            <span class="product-code">${escapeHtml(p.code)}</span>
            <span class="product-series-mini">${escapeHtml(sObj ? t(sObj.shortName) : "")}</span>
          </div>
          <h3 class="product-name">${escapeHtml(t(p.name))}</h3>
          <div class="product-facts">
            <span>${escapeHtml(formLabel)}</span>
            ${p.isStar ? `<span class="status-label">${escapeHtml(ui("starBadge"))}</span>` : ""}
            ${p.sgsReportNo ? '<span class="status-label is-verified">SGS RoHS</span>' : ""}
          </div>
          <div class="product-scope-line">${escapeHtml(ui("scopeLabel"))}${escapeHtml(t(p.scope))}</div>
          <p class="product-summary">${escapeHtml(t(p.summary))}</p>
          <div class="product-card-foot">
            <span>#${p.seq}</span>
            <span>${escapeHtml(ui("viewDetails"))} →</span>
          </div>
        </div>
      </article>
    `;
  }

  /* ========================================================================
     Solutions View
     ======================================================================== */
  function renderSolutionsPage() {
    return `
      <section class="page-banner">
        <div class="container">
          <div class="breadcrumb">
            <a href="#home">${escapeHtml(ui("breadcrumbHome"))}</a>
            <span>/</span>
            <span>${escapeHtml(ui("solutionsPageTitle"))}</span>
          </div>
          <h1>${escapeHtml(ui("solutionsPageTitle"))}</h1>
          <p>${escapeHtml(ui("solutionsPageDesc"))}</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("solutionChainHeading"))}</h2>
            </div>
          </div>

          <div class="catalog-controls" style="margin-bottom:24px;">
            <div class="filter-row liquid-menu" id="solutionsFilterBar" data-liquid-menu="solutions-filter">
              <div class="liquid-goo-layer" aria-hidden="true">
                <span class="liquid-blob liquid-blob-head"></span>
                <span class="liquid-blob liquid-blob-tail"></span>
              </div>
              <div class="liquid-glass-shell" aria-hidden="true"></div>
              <span class="filter-row-label">${state.lang === "zh" ? "工艺方向导航" : "Workflow Filter"}</span>
              <button type="button" class="filter-chip ${state.solutionFilter === "all" ? "is-active" : ""}" data-sol-filter="all">
                ${state.lang === "zh" ? "全部工艺链 (4)" : "All Workflows (4)"}
              </button>
              ${DATA.solutions.map((sol, idx) => {
                const shortMap = {
                  "sol-steel": { zh: "钢铁 / 冷轧板", en: "Steel / Cold-Rolled" },
                  "sol-aluminum": { zh: "压铸铝 / 纯铝", en: "Die-Cast / Pure Al" },
                  "sol-zinc-copper": { zh: "锌 / 铜 / 不锈钢", en: "Zinc / Cu / Stainless" },
                  "sol-stripping": { zh: "涂装返工 / 脱漆", en: "Stripping & Racks" }
                };
                const lbl = shortMap[sol.id] ? t(shortMap[sol.id]) : t(sol.badge);
                return `
                  <button type="button" class="filter-chip ${state.solutionFilter === sol.id ? "is-active" : ""}" data-sol-filter="${escapeHtml(sol.id)}">
                    <span class="sol-chip-num">0${idx + 1}</span><span>${escapeHtml(lbl)}</span>
                  </button>
                `;
              }).join("")}
            </div>
          </div>

          <div class="solutions-list">
            ${DATA.solutions.filter((sol) => state.solutionFilter === "all" || sol.id === state.solutionFilter).map((sol) => `
              <article class="solution-card">
                <span class="solution-badge">${escapeHtml(t(sol.badge))}</span>
                <h2>${escapeHtml(t(sol.title))}</h2>
                <p>${escapeHtml(t(sol.desc))}</p>
                <div class="solution-steps">
                  ${sol.steps.map((st) => `
                    <div class="solution-step">
                      <div class="solution-step-num">STEP ${escapeHtml(st.step)}</div>
                      <h4>${escapeHtml(t(st.title))}</h4>
                      <div class="solution-code-pills">
                        ${st.codes.map((code) => `
                          <button type="button" class="solution-code-pill" data-open-code="${escapeHtml(code)}">
                            ${escapeHtml(code)}
                          </button>
                        `).join("")}
                      </div>
                    </div>
                  `).join("")}
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      </section>

      <!-- Real Effect Comparison Cases -->
      ${renderEffectCasesSection(true)}

      <!-- After-Sales On-Call Service -->
      ${renderAfterSalesSection(false)}

      <section class="section section-white">
        <div class="container">
          <div class="section-header-center">
            <h2 class="section-title">${escapeHtml(ui("industriesTitle"))}</h2>
            <p class="section-desc">${escapeHtml(ui("industriesSub"))}</p>
          </div>
          <div class="industries-grid">
            ${DATA.industries.map((ind, idx) => `
              <div class="industry-card" data-accent="${idx + 1}">
                <img class="industry-card-bg" src="assets/images/industries/ind-${idx + 1}.jpg" alt="" aria-hidden="true" loading="lazy" />
                <div class="industry-card-tint" aria-hidden="true"></div>
                <div class="industry-card-inner">
                  <div class="industry-card-head">
                    <div class="industry-icon">${renderIconSvg(ind.icon)}</div>
                  </div>
                  <h3>${escapeHtml(t(ind.name))}</h3>
                  <p>${escapeHtml(t(ind.desc))}</p>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     About View (Heritage, Culture, Real Presence)
     ======================================================================== */
  function formatAboutProse(text, lang) {
    let html = escapeHtml(text);
    const highlights = lang === "en"
      ? [
          "2007",
          "Dongguan Jiegao Metal Technology Co., Ltd.",
          "2026",
          "Youjie (Dongguan) New Materials Technology Co., LTD",
          "47 proven formulations across 6 core series",
          "one-on-one process selection and sample testing support"
        ]
      : [
          "2007年",
          "东莞市洁高金属科技有限公司",
          "近二十年来",
          "金属表面处理化学品与环保型工业清洗新材料",
          "2026年",
          "优洁（东莞）新材料技术有限公司",
          "东莞市常平镇司马环保工业路",
          "环保材料、表面处理、工业助剂、洁净解决方案",
          "YJ系列",
          "六大系列共47款成熟产品",
          "优在专业、洁在细节，以客为尊、务实守信",
          "一对一的工艺选型与试样技术支持"
        ];
    highlights.forEach((phrase) => {
      const safePhrase = escapeHtml(phrase);
      html = html.split(safePhrase).join(`<strong>${safePhrase}</strong>`);
    });
    return html;
  }

  function renderAboutPage() {
    return `
      <section class="page-banner">
        <div class="container">
          <div class="breadcrumb">
            <a href="#home">${escapeHtml(ui("breadcrumbHome"))}</a>
            <span>/</span>
            <span>${escapeHtml(ui("aboutPageTitle"))}</span>
          </div>
          <h1>${escapeHtml(ui("aboutPageTitle"))}</h1>
          <p class="about-banner-desc">${escapeHtml(ui("aboutPageDesc"))}</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("aboutStoryTitle"))}</h2>
            </div>
          </div>

          <div class="about-story-grid">
            <div class="about-prose">
              ${(DATA.company.introParagraphs[state.lang] || []).map((para) => `<p>${formatAboutProse(para, state.lang)}</p>`).join("")}
            </div>

            <div class="timeline-card">
              <h3>${escapeHtml(ui("aboutTimelineTitle"))}</h3>
              ${DATA.company.timeline.map((item) => `
                <div class="timeline-item">
                  <span class="timeline-year">${escapeHtml(t(item.year))}</span>
                  <h4>${escapeHtml(t(item.title))}</h4>
                  <p>${escapeHtml(t(item.desc))}</p>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </section>

      <section class="section section-white">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("aboutCultureTitle"))}</h2>
            </div>
          </div>
          <div class="culture-grid">
            ${DATA.company.culture.map((c, idx) => `
              <div class="culture-card" data-culture-idx="${idx + 1}">
                <h4>${escapeHtml(t(c.title))}</h4>
                <p>${escapeHtml(t(c.content))}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </section>

      <!-- After-Sales On-Call Service -->
      ${renderAfterSalesSection(false)}

      <!-- SGS Bilingual RoHS Section -->
      ${renderSgsSection(true)}

      <section class="section section-white">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("aboutGalleryTitle"))}</h2>
            </div>
          </div>
          <div class="showcase-grid">
            ${DATA.company.gallery.map((g) => `
              <div class="showcase-card">
                <img src="${escapeHtml(g.image)}" alt="${escapeHtml(t(g.title))}" loading="lazy"${g.imagePosition ? ` style="object-position:${escapeHtml(g.imagePosition)};"` : ""} />
                <div class="showcase-overlay">
                  <h3>${escapeHtml(t(g.title))}</h3>
                  <p>${escapeHtml(t(g.caption))}</p>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     Contact View
     ======================================================================== */
  function renderContactPage() {
    const productOptions = DATA.products.map((p) => `${p.code} ${t(p.name)}`);
    const defaultVal = state.preselectedProductText || "";

    return `
      <section class="page-banner">
        <div class="container">
          <div class="breadcrumb">
            <a href="#home">${escapeHtml(ui("breadcrumbHome"))}</a>
            <span>/</span>
            <span>${escapeHtml(ui("contactPageTitle"))}</span>
          </div>
          <h1>${escapeHtml(ui("contactPageTitle"))}</h1>
          <p>${escapeHtml(ui("contactPageDesc"))}</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="contact-grid">
            <div class="contact-cards-col">
              <div class="contact-info-box">
                <h2>${escapeHtml(ui("contactInfoTitle"))}</h2>

                <div class="contact-row">
                  <div>
                    <div class="contact-label">${escapeHtml(ui("techContactTitle"))}</div>
                    <div class="contact-value">${escapeHtml(t(DATA.contact.techContact.name))} ${escapeHtml(DATA.contact.techContact.phone)}</div>
                  </div>
                  <div class="contact-mini-actions">
                    <button type="button" class="mini-btn" data-copy-text="${escapeHtml(DATA.contact.techContact.phone)}">${escapeHtml(ui("copyBtn"))}</button>
                    <a href="tel:${escapeHtml(DATA.contact.techContact.phone)}" class="mini-btn is-primary">${escapeHtml(ui("callNowBtn"))}</a>
                  </div>
                </div>

                <div class="contact-row">
                  <div>
                    <div class="contact-label">${escapeHtml(ui("bizContactTitle"))}</div>
                    <div class="contact-value">${escapeHtml(t(DATA.contact.businessContact.name))} ${escapeHtml(DATA.contact.businessContact.phone)}</div>
                  </div>
                  <div class="contact-mini-actions">
                    <button type="button" class="mini-btn" data-copy-text="${escapeHtml(DATA.contact.businessContact.phone)}">${escapeHtml(ui("copyBtn"))}</button>
                    <a href="tel:${escapeHtml(DATA.contact.businessContact.phone)}" class="mini-btn is-primary">${escapeHtml(ui("callNowBtn"))}</a>
                  </div>
                </div>

                <div class="contact-row">
                  <div>
                    <div class="contact-label">${escapeHtml(ui("contactAddressTitle"))}</div>
                    <div class="contact-value" style="font-size:14.5px;line-height:1.5;">${escapeHtml(t(DATA.company.address))}</div>
                  </div>
                  <div class="contact-mini-actions">
                    <button type="button" class="mini-btn" data-copy-text="${escapeHtml(t(DATA.company.address))}">${escapeHtml(ui("copyBtn"))}</button>
                    <a href="${escapeHtml(DATA.contact.mapLinks.amap)}" target="_blank" rel="noopener noreferrer" class="mini-btn is-primary">${escapeHtml(ui("mapAmapBtn"))}</a>
                  </div>
                </div>

                ${DATA.contact.email ? `
                  <div class="contact-row">
                    <div>
                      <div class="contact-label">${escapeHtml(ui("contactEmailTitle"))}</div>
                      <div class="contact-value">${escapeHtml(DATA.contact.email)}</div>
                    </div>
                  </div>
                ` : ""}

                ${DATA.contact.wechatQrImage ? `
                  <div class="wechat-qr-box">
                    <img src="${escapeHtml(DATA.contact.wechatQrImage)}" alt="WeChat QR Code" />
                    <div style="font-size:13px;font-weight:700;color:var(--navy-900);">${escapeHtml(ui("contactWechatTitle"))}</div>
                  </div>
                ` : ""}

                ${(!DATA.contact.email || !DATA.contact.wechatQrImage) ? `
                  <div class="contact-note-box">${escapeHtml(ui("contactPlaceholderNote"))}</div>
                ` : ""}
              </div>

              <div class="contact-map-card">
                <div class="contact-map-head">
                  <h3>📍 ${escapeHtml(ui("mapLocatorTitle"))}</h3>
                  <span class="contact-map-status status-label is-verified">${state.lang === "zh" ? "东莞常平镇｜持续运营中" : "Changping, Dongguan | Open"}</span>
                </div>
                <div class="contact-map-stage">
                  <svg class="contact-map-svg" viewBox="0 0 600 200" aria-label="Youjie Factory Location Map">
                    <rect width="600" height="200" fill="#eef4fa"/>
                    <path d="M0 44 H600 M0 105 H600 M0 162 H600 M95 0 V200 M230 0 V200 M385 0 V200 M505 0 V200" stroke="#dbe7f3" stroke-width="2"/>
                    <path d="M25 140 Q180 120 315 104 T585 68" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round"/>
                    <path d="M25 140 Q180 120 315 104 T585 68" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="6 4"/>
                    <path d="M235 0 L285 200" fill="none" stroke="#ffffff" stroke-width="10"/>
                    <rect x="275" y="72" width="118" height="44" rx="6" fill="rgba(0,163,155,0.12)" stroke="#00A39B" stroke-width="1.5"/>
                    <text x="150" y="96" font-size="11" fill="#64748b" font-weight="700">司马环保工业路</text>
                    <text x="415" y="136" font-size="11" fill="#64748b" font-weight="700">常平镇司马村片区</text>
                    <circle cx="316" cy="94" r="24" fill="rgba(0,163,155,0.22)"/>
                    <path d="M316 56 C304 56 294 66 294 78 C294 94 316 112 316 112 C316 112 338 94 338 78 C338 66 328 56 316 56 Z" fill="#00306E" stroke="#ffffff" stroke-width="2.5"/>
                    <circle cx="316" cy="77" r="7" fill="#00A39B"/>
                    <rect x="348" y="54" width="212" height="42" rx="6" fill="rgba(255,255,255,0.96)" stroke="#cbd5e1"/>
                    <text x="358" y="71" font-size="11.5" font-weight="800" fill="#00306E">优洁（东莞）新材料技术有限公司</text>
                    <text x="358" y="88" font-size="10" fill="#475569">常平镇司马环保工业路5号10栋403</text>
                  </svg>
                </div>
                <div class="contact-map-actions">
                  <span style="font-size:12.5px;color:var(--slate-600);">${escapeHtml(t(DATA.company.address))}</span>
                  <div class="contact-map-btns">
                    <a href="${escapeHtml(DATA.contact.mapLinks.amap)}" target="_blank" rel="noopener noreferrer" class="mini-btn is-primary">${escapeHtml(ui("mapAmapBtn"))} →</a>
                    <a href="${escapeHtml(DATA.contact.mapLinks.baidu)}" target="_blank" rel="noopener noreferrer" class="mini-btn">${escapeHtml(ui("mapBaiduBtn"))} →</a>
                  </div>
                </div>
              </div>
            </div>

            <div class="inquiry-form-card">
              <h2>${escapeHtml(ui("formTitle"))}</h2>
              <p>${escapeHtml(ui("formSubtitle"))}</p>
              ${DATA.contact.inquiryReceiver?.provider === "none" ? `<p class="inquiry-mode-note">${state.lang === "zh" ? "咨询单在本机生成，请复制后自行发送给联系人。" : "Your inquiry is prepared on this device. Copy it and share it with your contact."}</p>` : ""}

              <form id="inquiryForm">
                <div class="form-grid">
                  <div class="form-group">
                    <label for="inqName">${escapeHtml(ui("fieldName"))}</label>
                    <input type="text" id="inqName" required placeholder="${state.lang === "zh" ? "例如：张先生 / 某某五金制品" : "e.g. Mr. Zhang / ABC Hardware"}" />
                  </div>
                  <div class="form-group">
                    <label for="inqPhone">${escapeHtml(ui("fieldPhone"))}</label>
                    <input type="text" id="inqPhone" required placeholder="${state.lang === "zh" ? "手机号码或微信号" : "Phone or WeChat ID"}" />
                  </div>
                  <div class="form-group">
                    <label for="inqProduct">${escapeHtml(ui("fieldProduct"))}</label>
                    <select id="inqProduct">
                      <option value="">${state.lang === "zh" ? "请推荐合适型号 / 暂不确定" : "Need recommendation / Not sure"}</option>
                      ${productOptions.map((opt) => `
                        <option value="${escapeHtml(opt)}" ${defaultVal === opt ? "selected" : ""}>${escapeHtml(opt)}</option>
                      `).join("")}
                    </select>
                  </div>
                  <div class="form-group">
                    <label for="inqSubstrate">${escapeHtml(ui("fieldSubstrate"))}</label>
                    <select id="inqSubstrate">
                      ${DATA.substrates.map((sub) => `
                        <option value="${escapeHtml(t(sub.name))}">${escapeHtml(t(sub.name))}</option>
                      `).join("")}
                    </select>
                  </div>
                  <div class="form-group is-full">
                    <label for="inqMessage">${escapeHtml(ui("fieldMessage"))}</label>
                    <textarea id="inqMessage" rows="3" placeholder="${state.lang === "zh" ? "简述工件油污/漆膜情况、处理方式（浸泡/超声/喷淋）或预计试样需求..." : "Briefly describe soil/coating type, line method (immersion/ultrasonic/spray), or sample request..."}"></textarea>
                  </div>
                </div>
                <button type="submit" class="btn btn-primary inquiry-submit">${escapeHtml(ui("submitFormBtn"))}</button>
              </form>

              <div class="inquiry-result-box is-hidden" id="inquiryResultBox">
                <h4 id="inquiryResultTitle" tabindex="-1">${escapeHtml(ui("formSuccessTitle"))}</h4>
                <p class="inquiry-copy-status" id="inquiryCopyStatus" role="status"></p>
                <div class="inquiry-result-actions">
                  <a class="btn btn-navy" href="tel:${escapeHtml(DATA.contact.techContact.phone)}">${state.lang === "zh" ? "拨打技术电话" : "Call Technical Support"}</a>
                  <a class="btn btn-navy" href="tel:${escapeHtml(DATA.contact.businessContact.phone)}">${state.lang === "zh" ? "拨打商务电话" : "Call Business Inquiries"}</a>
                  <button class="reset-filter-btn" type="button" id="inquiryCopyAgain">${state.lang === "zh" ? "复制咨询单" : "Copy Inquiry"}</button>
                </div>
                <pre id="inquirySummaryPre"></pre>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     Product Detail Modal
     ======================================================================== */
  function openProductModal(productId, originEl) {
    const product = DATA.products.find((p) => p.id === productId);
    if (!product) return;

    const sObj = getSeriesById(product.series);
    const subName = getSubSeriesName(product.series, product.subSeries);
    const formLabel = product.form === "powder" ? ui("formPowder") : ui("formLiquid");

    document.getElementById("productModalBody").innerHTML = `
      <div class="modal-header-band">
        <div class="modal-visual-card">
          ${renderProductVisual(product, "product-card-svg")}
        </div>
        <div>
          <div class="modal-header-tags">
            <span class="modal-tag">${escapeHtml(product.code)}</span>
            <span class="modal-tag">${escapeHtml(sObj ? t(sObj.name) : "")}</span>
            ${product.isStar ? `<span class="modal-tag is-star status-label">${escapeHtml(ui("starBadge"))}</span>` : ""}
          </div>
          <h2 class="modal-title" id="modalProductTitle">${escapeHtml(product.code)} ${escapeHtml(t(product.name))}</h2>
          <p class="modal-subtitle">${escapeHtml(t(product.summary))}</p>
        </div>
      </div>

      <div class="modal-content-pad">
        ${product.multiScenarioNote ? `
          <div class="modal-multi-note">${escapeHtml(t(product.multiScenarioNote))}</div>
        ` : ""}

        <h3 class="modal-section-heading">${escapeHtml(ui("modalFeatures"))}</h3>
        <ul class="modal-features-list">
          ${(product.features[state.lang] || []).map((feat) => `
            <li>
              <span class="feature-check">✓</span>
              <span>${escapeHtml(feat)}</span>
            </li>
          `).join("")}
        </ul>

        <h3 class="modal-section-heading">${escapeHtml(ui("modalSpecs"))}</h3>
        <table class="spec-table">
          <tbody>
            <tr>
              <th>${escapeHtml(ui("modalSeries"))}</th>
              <td>${escapeHtml(sObj ? t(sObj.name) : "")} / ${escapeHtml(subName)}</td>
            </tr>
            <tr>
              <th>${escapeHtml(ui("modalScope"))}</th>
              <td><strong>${escapeHtml(t(product.scope))}</strong></td>
            </tr>
            <tr>
              <th>${escapeHtml(ui("modalForm"))}</th>
              <td>${escapeHtml(formLabel)}</td>
            </tr>
            <tr>
              <th>${escapeHtml(ui("modalProcess"))}</th>
              <td>${escapeHtml(t(product.processNote))}</td>
            </tr>
            <tr>
              <th>${escapeHtml(ui("modalPairing"))}</th>
              <td>${escapeHtml(t(product.pairing))}</td>
            </tr>
            <tr>
              <th>${escapeHtml(ui("modalPackaging"))}</th>
              <td>${escapeHtml(t(product.packaging))}</td>
            </tr>
            ${product.sgsReportNo ? `
              <tr>
                <th>${escapeHtml(ui("modalCertification"))}</th>
                <td><strong style="color:var(--teal-600);">✓ SGS EU RoHS 2.0 (${escapeHtml(product.sgsReportNo)})</strong> — ${state.lang === "zh" ? "欧盟 (EU) 2015/863 十项限用物质符合性检测通过（2026-04-09）" : "Compliant with EU RoHS Directive (EU) 2015/863 by SGS Guangzhou (09 Apr 2026)"}</td>
              </tr>
            ` : ""}
          </tbody>
        </table>

        ${(product.effectImages && product.effectImages.length) ? `
          <h3 class="modal-section-heading">${escapeHtml(ui("modalEffectGallery"))}</h3>
          <div class="modal-effect-grid">
            ${product.effectImages.map((ef) => `
              <div class="modal-effect-item">
                <img src="${escapeHtml(ef.image)}" alt="${escapeHtml(t(ef.caption))}" />
                <div class="modal-effect-cap">${escapeHtml(t(ef.caption))}</div>
              </div>
            `).join("")}
          </div>
        ` : ""}

        <div class="modal-cta-bar">
          <a href="tel:${escapeHtml(DATA.contact.techContact.phone)}" class="btn btn-primary" title="点击复制号码">
            ${escapeHtml(ui("modalCallBtn"))}（${escapeHtml(DATA.contact.techContact.phone)}）
          </a>
          <button type="button" class="btn btn-outline-navy" data-copy-text="${escapeHtml(DATA.contact.techContact.phone)}">
            ${escapeHtml(ui("copyBtn"))} ${escapeHtml(DATA.contact.techContact.phone)}
          </button>
          <button type="button" class="btn btn-outline-navy" id="modalGoInquiryBtn" data-model="${escapeHtml(product.code + " " + t(product.name))}">
            ${escapeHtml(ui("modalInquiryBtn"))} →
          </button>
        </div>
        <div style="margin-top:10px;font-size:12.5px;color:var(--slate-500);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span>${escapeHtml(ui("modalBizTip"))}</span>
          ${renderCopyIconBtn(DATA.contact.businessContact.phone, "复制 " + DATA.contact.businessContact.phone, true)}
        </div>
      </div>
    `;

    const backdrop = document.getElementById("productModalBackdrop");
    const dialog = backdrop ? backdrop.querySelector(".modal-dialog") : null;
    if (!backdrop || !dialog) return;

    clearTimeout(modalState.closeTimer);
    clearTimeout(modalState.openTimer);
    if (modalState.originEl && modalState.originEl !== originEl) {
      modalState.originEl.style.opacity = "";
    }

    modalState.isClosing = false;
    modalState.originEl = originEl || null;
    modalState.originRect = originEl ? originEl.getBoundingClientRect() : null;

    backdrop.classList.remove("is-closing", "is-open");
    dialog.classList.remove("is-morphing-in", "is-morphing-out");
    dialog.style.transition = "none";
    dialog.style.transform = "";
    dialog.style.opacity = "";
    dialog.style.borderRadius = "";

    backdrop.hidden = false;
    document.body.style.overflow = "hidden";

    document.getElementById("modalGoInquiryBtn").addEventListener("click", (e) => {
      state.preselectedProductText = e.currentTarget.dataset.model;
      closeProductModal(true);
      window.location.hash = "#contact";
    });

    const oRect = modalState.originRect;
    if (oRect && oRect.width > 0 && oRect.height > 0 && !state.prefersReducedMotion) {
      const targetRect = dialog.getBoundingClientRect();
      const dx = (oRect.left + oRect.width / 2) - (targetRect.left + targetRect.width / 2);
      const dy = (oRect.top + oRect.height / 2) - (targetRect.top + targetRect.height / 2);
      const sx = Math.max(0.12, Math.min(1, oRect.width / Math.max(1, targetRect.width)));
      const sy = Math.max(0.12, Math.min(1, oRect.height / Math.max(1, targetRect.height)));

      dialog.classList.add("is-morphing-in");
      dialog.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
      dialog.style.opacity = "0.28";
      dialog.style.borderRadius = "26px";
      if (modalState.originEl) {
        modalState.originEl.style.opacity = "0.18";
      }

      void dialog.offsetWidth;

      requestAnimationFrame(() => {
        backdrop.classList.add("is-open");
        dialog.style.transition = "transform 0.46s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease, border-radius 0.42s ease";
        dialog.style.transform = "translate3d(0, 0, 0) scale(1, 1)";
        dialog.style.opacity = "1";
        dialog.style.borderRadius = "var(--radius-lg)";
        modalState.openTimer = setTimeout(() => {
          dialog.classList.remove("is-morphing-in");
        }, 120);
      });
    } else {
      requestAnimationFrame(() => {
        backdrop.classList.add("is-open");
      });
    }
  }

  function closeProductModal(instant) {
    const backdrop = document.getElementById("productModalBackdrop");
    const dialog = backdrop ? backdrop.querySelector(".modal-dialog") : null;
    if (!backdrop || backdrop.hidden || modalState.isClosing) return;

    clearTimeout(modalState.openTimer);
    clearTimeout(modalState.closeTimer);

    const finalizeClose = () => {
      backdrop.hidden = true;
      backdrop.classList.remove("is-open", "is-closing");
      if (dialog) {
        dialog.classList.remove("is-morphing-in", "is-morphing-out");
        dialog.style.transition = "";
        dialog.style.transform = "";
        dialog.style.opacity = "";
        dialog.style.borderRadius = "";
      }
      if (modalState.originEl) {
        modalState.originEl.style.opacity = "";
      }
      modalState.originEl = null;
      modalState.originRect = null;
      modalState.isClosing = false;
      document.body.style.overflow = "";
    };

    if (instant || !dialog || state.prefersReducedMotion) {
      finalizeClose();
      return;
    }

    let oRect = modalState.originRect;
    if (modalState.originEl && document.body.contains(modalState.originEl)) {
      const liveRect = modalState.originEl.getBoundingClientRect();
      if (liveRect.width > 0 && liveRect.height > 0) oRect = liveRect;
    }
    if (!oRect || oRect.width <= 0 || oRect.height <= 0) {
      finalizeClose();
      return;
    }

    modalState.isClosing = true;
    dialog.style.transition = "none";
    dialog.style.transform = "translate3d(0, 0, 0) scale(1, 1)";
    const targetRect = dialog.getBoundingClientRect();
    const dx = (oRect.left + oRect.width / 2) - (targetRect.left + targetRect.width / 2);
    const dy = (oRect.top + oRect.height / 2) - (targetRect.top + targetRect.height / 2);
    const sx = Math.max(0.12, Math.min(1, oRect.width / Math.max(1, targetRect.width)));
    const sy = Math.max(0.12, Math.min(1, oRect.height / Math.max(1, targetRect.height)));

    void dialog.offsetWidth;

    dialog.classList.add("is-morphing-out");
    backdrop.classList.remove("is-open");
    backdrop.classList.add("is-closing");
    dialog.style.transition = "transform 0.36s cubic-bezier(0.32, 0.08, 0.24, 1), opacity 0.28s ease 0.06s, border-radius 0.34s ease";
    dialog.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    dialog.style.opacity = "0";
    dialog.style.borderRadius = "26px";

    const onEnd = (ev) => {
      if (ev.target !== dialog || ev.propertyName !== "transform") return;
      dialog.removeEventListener("transitionend", onEnd);
      clearTimeout(modalState.closeTimer);
      finalizeClose();
    };
    dialog.addEventListener("transitionend", onEnd);
    modalState.closeTimer = setTimeout(() => {
      dialog.removeEventListener("transitionend", onEnd);
      finalizeClose();
    }, 430);
  }

  /* ========================================================================
     Hero Carousel Controls
     ======================================================================== */
  function startSlideTimer() {
    clearInterval(state.slideTimer);
    if (state.route !== "home") return;
    state.slideTimer = setInterval(() => {
      goToSlide((state.slideIndex + 1) % DATA.heroSlides.length);
    }, 5500);
  }

  function goToSlide(idx) {
    state.slideIndex = (idx + DATA.heroSlides.length) % DATA.heroSlides.length;
    document.querySelectorAll(".hero-slide").forEach((el, i) => {
      el.classList.toggle("is-active", i === state.slideIndex);
    });
    document.querySelectorAll(".hero-dot").forEach((el, i) => {
      el.classList.toggle("is-active", i === state.slideIndex);
    });
  }

  /* ========================================================================
     Routing & View Rendering
     ======================================================================== */
  function parseHash() {
    const raw = window.location.hash.replace(/^#/, "");
    if (!raw) return { route: "home", params: new URLSearchParams() };
    const [path, queryStr] = raw.split("?");
    const validRoutes = ["home", "products", "solutions", "about", "contact"];
    return {
      route: validRoutes.includes(path) ? path : "home",
      params: new URLSearchParams(queryStr || "")
    };
  }

  function syncFromHash() {
    const { route, params } = parseHash();
    state.route = route;
    if (route === "products") {
      if (params.has("series")) state.filter.series = params.get("series") || "all";
      else if (params.has("substrate") || params.has("star") || params.has("q")) {
        if (!params.has("series")) state.filter.series = "all";
      }
      state.filter.subSeries = params.get("sub") || "all";
      if (params.has("substrate")) state.filter.substrate = params.get("substrate") || "all";
      else if (params.has("series") || params.has("star")) state.filter.substrate = "all";
      state.filter.starOnly = params.get("star") === "1";
      if (params.has("q")) {
        state.filter.query = params.get("q") || "";
        const uSearchEl = document.getElementById("utilitySearchInput");
        if (uSearchEl && document.activeElement !== uSearchEl) {
          uSearchEl.value = state.filter.query;
        }
      }
    }
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function updateProductHash() {
    const p = new URLSearchParams();
    if (state.filter.series !== "all") p.set("series", state.filter.series);
    if (state.filter.subSeries !== "all") p.set("sub", state.filter.subSeries);
    if (state.filter.substrate !== "all") p.set("substrate", state.filter.substrate);
    if (state.filter.starOnly) p.set("star", "1");
    if (state.filter.query.trim()) p.set("q", state.filter.query.trim());
    const qs = p.toString();
    const nextHash = "#products" + (qs ? "?" + qs : "");
    history.replaceState(null, "", nextHash);
  }

  function stopHeroShader() {
    if (state.shaderRaf) {
      cancelAnimationFrame(state.shaderRaf);
      state.shaderRaf = null;
    }
  }

  function startHeroShader() {
    stopHeroShader();
    const cv = document.getElementById("heroShaderCanvas");
    if (!cv || state.prefersReducedMotion) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let t = 0;
    function tick() {
      if (!document.body.contains(cv) || state.route !== "home") {
        state.shaderRaf = null;
        return;
      }
      t += 0.004;
      const th = SHADER_THEMES.default;
      const w = cv.width, h = cv.height;

      ctx.fillStyle = th.deep;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const cx = w * (0.28 + 0.28 * i + 0.12 * Math.sin(t + i * 1.9));
        const cy = h * (0.35 + 0.22 * Math.cos(t * 0.85 + i * 2.3));
        const r = w * (0.36 + 0.07 * Math.sin(t * 0.7 + i));
        const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
        g.addColorStop(0, i === 2 ? th.c3 : th.c2);
        g.addColorStop(0.42, th.c1);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalCompositeOperation = "source-over";
      state.shaderRaf = requestAnimationFrame(tick);
    }
    state.shaderRaf = requestAnimationFrame(tick);
  }

  function stopHeroWipe() {
    if (state.wipeRaf) {
      cancelAnimationFrame(state.wipeRaf);
      state.wipeRaf = null;
    }
  }

  function startHeroWipe() {
    stopHeroWipe();
    const vp = document.getElementById("heroWipeViewport");
    if (!vp || state.prefersReducedMotion) return;
    let elapsed = 0;
    let lastTs = performance.now();
    function loop(now) {
      if (!document.body.contains(vp) || state.route !== "home") {
        state.wipeRaf = null;
        return;
      }
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!state.wipePaused) {
        elapsed += dt;
        const wave = 0.5 - 0.5 * Math.cos(elapsed * 1.35);
        const eased = wave * wave * (3 - 2 * wave);
        state.wipePos = 12 + eased * 76;
        vp.style.setProperty("--wipe", state.wipePos.toFixed(2) + "%");
      }
      state.wipeRaf = requestAnimationFrame(loop);
    }
    state.wipeRaf = requestAnimationFrame(loop);
  }

  function render() {
    updateChrome();
    const main = document.getElementById("appMain");
    if (state.route === "home") {
      main.innerHTML = renderHome();
      startHeroShader();
      startHeroWipe();
    } else if (state.route === "products") {
      clearInterval(state.slideTimer);
      stopHeroShader();
      stopHeroWipe();
      main.innerHTML = renderProductsPage();
    } else if (state.route === "solutions") {
      clearInterval(state.slideTimer);
      stopHeroShader();
      stopHeroWipe();
      main.innerHTML = renderSolutionsPage();
    } else if (state.route === "about") {
      clearInterval(state.slideTimer);
      stopHeroShader();
      stopHeroWipe();
      main.innerHTML = renderAboutPage();
    } else if (state.route === "contact") {
      clearInterval(state.slideTimer);
      stopHeroShader();
      stopHeroWipe();
      main.innerHTML = renderContactPage();
    }
    bindViewEvents();
    initMotionEffects();
  }

  function initMotionEffects() {
    const targets = document.querySelectorAll(".section-header, .product-card, .series-card, .industry-card, .case-card, .process-step, .star-card, .metric-item, .solution-card, .culture-card, .timeline-item, .showcase-card, .aftersales-card, .sgs-meta-strip");
    targets.forEach((el, idx) => {
      el.classList.add("reveal-up");
      el.style.setProperty("--stagger", ((idx % 4) * 55) + "ms");
    });

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            if (entry.target.classList.contains("metric-item") && !entry.target.dataset.counted) {
              entry.target.dataset.counted = "1";
              const numEl = entry.target.querySelector(".metric-num");
              const raw = numEl ? numEl.textContent.trim() : "";
              const targetNum = parseInt(raw, 10);
              if (numEl && !isNaN(targetNum) && /^\d+$/.test(raw) && targetNum > 0) {
                const startVal = targetNum > 1000 ? targetNum - 40 : 0;
                const duration = 680;
                const t0 = performance.now();
                function step(now) {
                  const p = Math.min(1, (now - t0) / duration);
                  const eased = 1 - Math.pow(1 - p, 3);
                  numEl.textContent = String(Math.round(startVal + (targetNum - startVal) * eased));
                  if (p < 1) requestAnimationFrame(step);
                }
                requestAnimationFrame(step);
              }
            }
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

      targets.forEach((el) => obs.observe(el));
    } else {
      targets.forEach((el) => el.classList.add("is-revealed"));
    }

    initSpotlightCards(document);
    initLiquidMenus();
  }

  /* ========================================================================
     Effect 1: Liquid Glass Active Capsule Engine (Gooey Bridge + Glass Shell)
     ======================================================================== */
  function createLiquidCapsuleController(container, itemSelector, menuId) {
    if (!container) return null;
    const head = container.querySelector(".liquid-blob-head");
    const tail = container.querySelector(".liquid-blob-tail");
    const shell = container.querySelector(".liquid-glass-shell");
    if (!head || !tail || !shell) return null;

    let lastRect = menuId && state.liquidPrevRects[menuId] ? state.liquidPrevRects[menuId] : null;
    let phaseTimer = null;
    let settleTimer = null;
    let isTransitioning = false;

    function measureItem(el) {
      let left = 0;
      let top = 0;
      let cur = el;
      while (cur && cur !== container) {
        left += cur.offsetLeft;
        top += cur.offsetTop;
        cur = cur.offsetParent;
      }
      return {
        left,
        top,
        width: el.offsetWidth,
        height: el.offsetHeight
      };
    }

    function applyBox(el, left, top, width, height, transitionStr, extraTransform) {
      el.style.transition = transitionStr || "none";
      el.style.width = Math.max(0, width).toFixed(1) + "px";
      el.style.height = Math.max(0, height).toFixed(1) + "px";
      el.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)${extraTransform ? " " + extraTransform : ""}`;
    }

    function moveToActive(animate) {
      const active = container.querySelector(`${itemSelector}.is-active`);
      if (!active) {
        head.style.opacity = "0";
        tail.style.opacity = "0";
        shell.style.opacity = "0";
        return;
      }
      head.style.opacity = "1";
      tail.style.opacity = "1";
      shell.style.opacity = "1";

      const next = measureItem(active);
      if (next.width <= 0 || next.height <= 0) return;

      const prev = lastRect;
      const changed = prev && (Math.abs(prev.left - next.left) > 1 || Math.abs(prev.top - next.top) > 1 || Math.abs(prev.width - next.width) > 1);

      if (!animate || !prev || !changed || state.prefersReducedMotion) {
        clearTimeout(phaseTimer);
        clearTimeout(settleTimer);
        isTransitioning = false;
        applyBox(head, next.left, next.top, next.width, next.height, "none");
        applyBox(tail, next.left, next.top, next.width, next.height, "none");
        applyBox(shell, next.left, next.top, next.width, next.height, "none");
        lastRect = next;
        if (menuId) state.liquidPrevRects[menuId] = next;
        return;
      }

      clearTimeout(phaseTimer);
      clearTimeout(settleTimer);
      isTransitioning = true;

      // Snap start coordinates synchronously so transition runs from prev -> next
      applyBox(head, prev.left, prev.top, prev.width, prev.height, "none");
      applyBox(tail, prev.left, prev.top, prev.width, prev.height, "none");
      applyBox(shell, prev.left, prev.top, prev.width, prev.height, "none");
      void container.offsetWidth;

      const sameRow = Math.abs(prev.top - next.top) < 12;
      const dx = next.left - prev.left;
      const dir = dx >= 0 ? 1 : -1;
      const dist = Math.abs(dx);

      // Phase 1: Head shoots forward, tail stretches behind inside #liquidGoo, glass shell elongates
      applyBox(
        head,
        next.left,
        next.top,
        next.width,
        next.height,
        "transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), width 0.34s cubic-bezier(0.22, 1, 0.36, 1)"
      );

      if (sameRow && dist > 6) {
        const tailLeft = dir > 0
          ? prev.left + dist * 0.14
          : next.left + dist * 0.22;
        const tailWidth = Math.min(dist + next.width * 0.85, Math.max(prev.width, next.width) + dist * 0.52);
        applyBox(
          tail,
          tailLeft,
          prev.top,
          tailWidth,
          prev.height,
          "transform 0.26s cubic-bezier(0.32, 0.08, 0.24, 1), width 0.26s cubic-bezier(0.32, 0.08, 0.24, 1)"
        );

        const shellMidLeft = dir > 0
          ? prev.left + dist * 0.24
          : next.left + dist * 0.14;
        const shellStretchW = Math.max(next.width, dist * 0.56 + next.width * 0.72);
        applyBox(
          shell,
          shellMidLeft,
          (prev.top + next.top) * 0.5,
          shellStretchW,
          next.height,
          "transform 0.19s cubic-bezier(0.22, 1, 0.36, 1), width 0.19s cubic-bezier(0.22, 1, 0.36, 1)",
          "scaleY(0.90)"
        );
      } else {
        applyBox(
          tail,
          next.left,
          next.top,
          next.width,
          next.height,
          "transform 0.42s cubic-bezier(0.22, 1, 0.36, 1) 0.06s, width 0.42s cubic-bezier(0.22, 1, 0.36, 1) 0.06s"
        );
        applyBox(
          shell,
          next.left,
          next.top,
          next.width,
          next.height,
          "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), width 0.24s cubic-bezier(0.22, 1, 0.36, 1)",
          "scaleY(0.92)"
        );
      }

      // Phase 2: Liquid bridge retracts and settles cleanly around destination item
      phaseTimer = setTimeout(() => {
        applyBox(
          tail,
          next.left,
          next.top,
          next.width,
          next.height,
          "transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), width 0.32s cubic-bezier(0.22, 1, 0.36, 1)"
        );
        applyBox(
          shell,
          next.left,
          next.top,
          next.width,
          next.height,
          "transform 0.34s cubic-bezier(0.22, 1.14, 0.36, 1), width 0.34s cubic-bezier(0.22, 1.14, 0.36, 1)",
          "scaleY(1)"
        );
      }, 135);

      settleTimer = setTimeout(() => {
        isTransitioning = false;
        lastRect = next;
        if (menuId) state.liquidPrevRects[menuId] = next;
      }, 480);

      lastRect = next;
      if (menuId) state.liquidPrevRects[menuId] = next;
    }

    function syncActiveTransform(dx, dy, scale) {
      if (isTransitioning) return;
      const active = container.querySelector(`${itemSelector}.is-active`);
      if (!active) return;
      const base = measureItem(active);
      const s = scale || 1;
      const extraT = `scale(${s.toFixed(3)})`;
      applyBox(head, base.left + dx, base.top + dy, base.width, base.height, "none", extraT);
      applyBox(tail, base.left + dx, base.top + dy, base.width, base.height, "none", extraT);
      applyBox(shell, base.left + dx, base.top + dy, base.width, base.height, "none", extraT);
    }

    return {
      moveToActive,
      syncActiveTransform,
      capturePrev: () => {
        const active = container.querySelector(`${itemSelector}.is-active`);
        if (active && menuId) {
          state.liquidPrevRects[menuId] = measureItem(active);
        }
      }
    };
  }

  function initLiquidMenus() {
    document.querySelectorAll("[data-liquid-menu]").forEach((menuEl) => {
      const menuId = menuEl.dataset.liquidMenu;
      const itemSel = menuId === "hero-wipe" ? ".wipe-tab" : ".filter-chip";
      const ctrl = createLiquidCapsuleController(menuEl, itemSel, menuId);
      if (ctrl) {
        menuEl._liquidCtrl = ctrl;
        ctrl.moveToActive(true);
      }
    });
  }

  /* ========================================================================
     Effect 2: Light Restrained Glass Spotlight on Clickable Cards Only (No Tilt)
     ======================================================================== */
  function initSpotlightCards(scopeEl) {
    const root = scopeEl || document;
    const selector = [
      ".product-card",
      ".series-card",
      ".star-card",
      "a.showcase-card"
    ].join(", ");

    root.querySelectorAll(selector).forEach((card) => {
      card.classList.add("glass-spotlight-card");
      if (card.dataset.spotlightBound) return;
      card.dataset.spotlightBound = "1";

      let rafId = 0;
      let lastEvent = null;
      let releaseTimer = 0;

      const updateFromPointer = () => {
        rafId = 0;
        if (!lastEvent) return;
        const e = lastEvent;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--spot-x", x.toFixed(1) + "px");
        card.style.setProperty("--spot-y", y.toFixed(1) + "px");
        card.style.setProperty("--spot-opacity", "1");
      };

      const resetSpotlight = (immediate) => {
        lastEvent = null;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (releaseTimer) {
          clearTimeout(releaseTimer);
          releaseTimer = 0;
        }
        const applyReset = () => {
          card.style.setProperty("--spot-opacity", "0");
        };
        if (immediate) {
          applyReset();
        } else {
          releaseTimer = setTimeout(applyReset, 300);
        }
      };

      card.addEventListener("pointerdown", (e) => {
        if (releaseTimer) {
          clearTimeout(releaseTimer);
          releaseTimer = 0;
        }
        lastEvent = e;
        updateFromPointer();
      });

      card.addEventListener("pointermove", (e) => {
        if (releaseTimer) {
          clearTimeout(releaseTimer);
          releaseTimer = 0;
        }
        lastEvent = e;
        if (!rafId) {
          rafId = requestAnimationFrame(updateFromPointer);
        }
      });

      card.addEventListener("pointerup", () => resetSpotlight(false));
      card.addEventListener("pointercancel", () => resetSpotlight(false));
      card.addEventListener("pointerleave", () => resetSpotlight(true));
    });
  }

  /* ========================================================================
     Effect 5: WebGL2 + Canvas 2D Liquid Glass Floating Dock (Dinggao Spec)
     ======================================================================== */
  function initGlassDock() {
    const dock = document.getElementById("glassDock");
    const track = document.getElementById("glassDockTrack");
    const glCanvas = document.getElementById("dockWebGLCanvas");
    const ovCanvas = document.getElementById("dockOverlayCanvas");
    if (!dock || !track || !glCanvas || !ovCanvas) return;

    const items = Array.from(track.querySelectorAll(".dock-item"));
    if (!items.length) return;

    const n = items.length;
    const curScale = new Float64Array(n).fill(1);
    const curX = new Float64Array(n).fill(0);
    const curY = new Float64Array(n).fill(0);
    const tgtScale = new Float64Array(n).fill(1);
    const tgtX = new Float64Array(n).fill(0);
    const tgtY = new Float64Array(n).fill(0);

    let activeIdx = Math.max(0, items.findIndex((el) => el.classList.contains("is-active")));
    let dockW = dock.clientWidth || 310;
    let dockH = dock.clientHeight || 76;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Measure each dock item center relative to dock left edge
    let itemCenters = new Array(n).fill(0);
    let itemSize = 48;
    let itemGap = 10;

    function measureLayout() {
      const dockRect = dock.getBoundingClientRect();
      dockW = dockRect.width || dock.clientWidth || 310;
      dockH = dockRect.height || dock.clientHeight || 76;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      const pw = Math.max(1, Math.round(dockW * dpr));
      const ph = Math.max(1, Math.round(dockH * dpr));
      if (glCanvas.width !== pw || glCanvas.height !== ph) {
        glCanvas.width = pw;
        glCanvas.height = ph;
      }
      if (ovCanvas.width !== pw || ovCanvas.height !== ph) {
        ovCanvas.width = pw;
        ovCanvas.height = ph;
      }

      itemSize = items[0].offsetWidth || 48;
      itemGap = n > 1 ? Math.max(4, items[1].offsetLeft - (items[0].offsetLeft + itemSize)) : 10;
      const trackOffsetLeft = track.offsetLeft;
      for (let i = 0; i < n; i++) {
        itemCenters[i] = trackOffsetLeft + items[i].offsetLeft + items[i].offsetWidth / 2;
      }
    }

    measureLayout();

    // Spring state for leading lens & trailing liquid bridge
    let headX = itemCenters[activeIdx] || dockW * 0.5;
    let tailX = headX;
    let headV = 0;
    let tailV = 0;
    let targetActiveX = headX;

    // Exponentially damped pointer tracking & 5s seamless idle loop
    let hoverActive = false;
    let hoverTargetX = headX;
    let hoverX = headX;
    let hoverAmp = 0;
    let lastInteractionTime = performance.now();
    let idleClock = 0;
    let idleBlend = 1;
    let lastTickTime = performance.now();
    let rafId = 0;

    const MAX_SCALE = 1.32;
    const MAX_LIFT = 6.5;
    const SIGMA = 104;

    // --- WebGL2 Optical Refraction & Dispersion Shader ---
    const gl = glCanvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance"
    });
    const ovCtx = ovCanvas.getContext("2d");

    let glProgram = null;
    let glUniforms = null;
    let glVao = null;

    if (gl) {
      const vsSource = `#version 300 es
        layout(location = 0) in vec2 aPos;
        out vec2 vUv;
        void main() {
          vUv = aPos * 0.5 + 0.5;
          gl_Position = vec4(aPos, 0.0, 1.0);
        }
      `;

      const fsSource = `#version 300 es
        precision highp float;
        in vec2 vUv;
        out vec4 fragColor;

        uniform vec2 uRes;
        uniform float uTime;
        uniform float uIdlePhase;
        uniform float uIdleAmp;
        uniform float uHeadX;
        uniform float uTailX;
        uniform float uHoverX;
        uniform float uHoverAmp;
        uniform float uStretch;
        uniform float uFocusY;

        float sdRoundBox(vec2 p, vec2 b, float r) {
          vec2 q = abs(p) - b + vec2(r);
          return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
        }

        float smin(float a, float b, float k) {
          float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
          return mix(b, a, h) - k * h * (1.0 - h);
        }

        // Cool-white / pure-white studio backdrop field (zero purple/rainbow)
        vec3 sampleBackdrop(vec2 uv) {
          float horizon = smoothstep(0.05, 0.92, uv.y);
          vec3 col = mix(vec3(0.955, 0.968, 0.985), vec3(1.0, 1.0, 1.0), horizon);
          float causticX = 0.5 + 0.32 * sin(uIdlePhase) * uIdleAmp;
          float caustic = exp(-pow((uv.x - causticX) * 2.8, 2.0)) * smoothstep(0.1, 0.9, uv.y);
          col = mix(col, vec3(0.915, 0.965, 1.0), caustic * 0.22);
          // Crisp dark structural floor cue near dock lower bezel
          float floorCue = smoothstep(0.24, 0.0, uv.y);
          col = mix(col, vec3(0.86, 0.89, 0.93), floorCue * 0.35);
          return col;
        }

        float lensHeight(vec2 px, float dDock) {
          float cy = uRes.y * (uRes.y <= 65.0 ? 0.39 : 0.45) + uFocusY * 0.35;
          float baseR = min(22.0, uRes.y * 0.28);

          // Main active liquid capsule & trailing droplet
          float dHead = length(px - vec2(uHeadX, cy)) - (baseR + 1.0);
          float tailR = mix(baseR * 0.65, baseR * 0.95, 1.0 - clamp(uStretch / 40.0, 0.0, 1.0));
          float dTail = length(px - vec2(uTailX, cy)) - tailR;
          float dLiquid = smin(dHead, dTail, 15.0 + clamp(uStretch * 0.25, 0.0, 10.0));

          // Magnetic hover lens smoothly coalesces when pointer glides nearby
          if (uHoverAmp > 0.01) {
            float dHover = length(px - vec2(uHoverX, cy)) - (baseR * 0.88);
            dLiquid = smin(dLiquid, dHover, 12.0 * uHoverAmp);
          }

          float dockBevel = smoothstep(-14.0, 0.0, dDock);
          float hDock = (1.0 - dockBevel * dockBevel) * 1.0;
          float hLens = smoothstep(7.0, -5.0, dLiquid) * 1.15;
          return hDock + hLens;
        }

        void main() {
          vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
          vec2 halfDock = uRes * 0.5 - vec2(1.0, 1.0);
          float dockRadius = halfDock.y;
          float dDock = sdRoundBox(px - uRes * 0.5, halfDock, dockRadius);

          float pillMask = smoothstep(1.2, -0.6, dDock);
          if (pillMask <= 0.001) {
            fragColor = vec4(0.0);
            return;
          }

          // Surface gradient / optical normal via finite differences
          vec2 e = vec2(1.25, 0.0);
          float hC = lensHeight(px, dDock);
          float dHdx = (lensHeight(px + e.xy, dDock) - lensHeight(px - e.xy, dDock)) / (2.0 * e.x);
          float dHdy = (lensHeight(px + e.yx, dDock) - lensHeight(px - e.yx, dDock)) / (2.0 * e.x);
          vec3 N = normalize(vec3(-dHdx * 1.9, dHdy * 1.9, 1.0));

          // Real refraction + subtle RGB chromatic dispersion along glass bevels
          vec2 uvR = clamp(vUv + N.xy * 0.011, 0.0, 1.0);
          vec2 uvG = clamp(vUv + N.xy * 0.014, 0.0, 1.0);
          vec2 uvB = clamp(vUv + N.xy * 0.018, 0.0, 1.0);
          vec3 refracted = vec3(
            sampleBackdrop(uvR).r,
            sampleBackdrop(uvG).g,
            sampleBackdrop(uvB).b
          );

          // Pure neutral white / cool-white optical tint
          vec3 glassCol = mix(refracted, vec3(0.985, 0.992, 1.0), 0.32);

          // Fresnel specular & top edge architectural hairline
          float fresnel = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.1);
          float topRim = smoothstep(-2.4, 0.0, dDock) * smoothstep(0.0, 0.55, 1.0 - px.y / uRes.y);
          glassCol += vec3(0.95, 0.98, 1.0) * (fresnel * 0.18 + topRim * 0.22);

          // Subtle internal bevel dispersion shimmer near outer edge
          float outerEdge = smoothstep(-3.2, -0.4, dDock);
          glassCol = mix(glassCol, vec3(0.02, 0.024, 0.031), outerEdge * 0.06);

          // Single Focal Accent: illuminate active lens bevel with Ice Blue -> Cobalt Blue
          float cy = uRes.y * (uRes.y <= 65.0 ? 0.39 : 0.45) + uFocusY * 0.35;
          float baseR = min(22.0, uRes.y * 0.28);
          float dHead = length(px - vec2(uHeadX, cy)) - (baseR + 1.0);
          float dTail = length(px - vec2(uTailX, cy)) - (baseR * 0.8);
          float dActive = smin(dHead, dTail, 14.0);

          float lensFill = smoothstep(1.5, -2.5, dActive);
          float lensRim = exp(-pow(dActive / 2.2, 2.0));
          float accentGrad = clamp((px.x - uHeadX + baseR) / max(1.0, baseR * 2.0), 0.0, 1.0);
          vec3 iceBlue = vec3(0.490, 0.827, 0.988);   // #7DD3FC
          vec3 cobaltBlue = vec3(0.114, 0.306, 0.847); // #1D4ED8
          vec3 focalAccent = mix(iceBlue, cobaltBlue, accentGrad);

          glassCol = mix(glassCol, vec3(0.935, 0.972, 1.0), lensFill * 0.42);
          glassCol = mix(glassCol, focalAccent, lensRim * 0.56);

          // Crisp outer hairline stroke
          float hairline = smoothstep(1.3, 0.0, abs(dDock + 0.5));
          glassCol = mix(glassCol, vec3(1.0), hairline * 0.72);

          fragColor = vec4(glassCol * pillMask, 0.94 * pillMask);
        }
      `;

      function compileShader(type, src) {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          console.error("Dock WebGL2 shader compile error:", gl.getShaderInfoLog(sh));
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      }

      const vs = compileShader(gl.VERTEX_SHADER, vsSource);
      const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
      if (vs && fs) {
        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          glProgram = prog;
          glVao = gl.createVertexArray();
          gl.bindVertexArray(glVao);
          const vbo = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
          );
          gl.enableVertexAttribArray(0);
          gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
          gl.bindVertexArray(null);

          glUniforms = {
            uRes: gl.getUniformLocation(prog, "uRes"),
            uTime: gl.getUniformLocation(prog, "uTime"),
            uIdlePhase: gl.getUniformLocation(prog, "uIdlePhase"),
            uIdleAmp: gl.getUniformLocation(prog, "uIdleAmp"),
            uHeadX: gl.getUniformLocation(prog, "uHeadX"),
            uTailX: gl.getUniformLocation(prog, "uTailX"),
            uHoverX: gl.getUniformLocation(prog, "uHoverX"),
            uHoverAmp: gl.getUniformLocation(prog, "uHoverAmp"),
            uStretch: gl.getUniformLocation(prog, "uStretch"),
            uFocusY: gl.getUniformLocation(prog, "uFocusY")
          };
        } else {
          console.error("Dock WebGL2 program link error:", gl.getProgramInfoLog(prog));
        }
      }
    }

    // Fallback 2D glass renderer if WebGL2 context is unavailable
    const glFallbackCtx = !glProgram ? glCanvas.getContext("2d") : null;

    function drawFallbackGlass(w, h, hX, tX) {
      if (!glFallbackCtx) return;
      const ctx = glFallbackCtx;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const r = h * 0.5 - 1;
      ctx.beginPath();
      ctx.roundRect(1, 1, w - 2, h - 2, r);
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "rgba(255, 255, 255, 0.96)");
      bg.addColorStop(1, "rgba(248, 249, 251, 0.93)");
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(203, 213, 225, 0.85)";
      ctx.stroke();

      // Liquid active lens pill
      const cy = h * 0.45;
      const minX = Math.min(hX, tX);
      const maxX = Math.max(hX, tX);
      const pillW = Math.max(44, maxX - minX + 44);
      ctx.beginPath();
      ctx.roundRect(minX - 22, cy - 21, pillW, 42, 21);
      const lensGrad = ctx.createLinearGradient(minX - 22, cy - 21, minX - 22 + pillW, cy + 21);
      lensGrad.addColorStop(0, "rgba(125, 211, 252, 0.24)");
      lensGrad.addColorStop(1, "rgba(29, 78, 216, 0.14)");
      ctx.fillStyle = lensGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(29, 78, 216, 0.55)";
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    }

    // --- Canvas 2D Crisp Vector Icons, Graduated Ticks & Mono Readouts ---
    const ICON_TYPES = ["home", "products", "solutions", "about", "contact"];

    function strokeDockIcon(ctx, type, cx, cy, scale, isActive) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale * 0.88, scale * 0.88);
      ctx.translate(-12, -12);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Subtle optical halo scrim behind strokes so text/icons remain sharp over moving caustics
      const strokeColor = isActive ? "#1D4ED8" : "#050608";

      function drawPaths() {
        ctx.beginPath();
        if (type === "home") {
          ctx.moveTo(3, 10.5);
          ctx.lineTo(12, 3);
          ctx.lineTo(21, 10.5);
          ctx.moveTo(5, 9.5);
          ctx.lineTo(5, 19.5);
          ctx.quadraticCurveTo(5, 21, 6.5, 21);
          ctx.lineTo(10, 21);
          ctx.lineTo(10, 15);
          ctx.lineTo(14, 15);
          ctx.lineTo(14, 21);
          ctx.lineTo(17.5, 21);
          ctx.quadraticCurveTo(19, 21, 19, 19.5);
          ctx.lineTo(19, 9.5);
        } else if (type === "products") {
          ctx.roundRect(3.2, 3.2, 7.2, 7.2, 2);
          ctx.roundRect(13.6, 3.2, 7.2, 7.2, 2);
          ctx.roundRect(3.2, 13.6, 7.2, 7.2, 2);
          ctx.roundRect(13.6, 13.6, 7.2, 7.2, 2);
        } else if (type === "solutions") {
          ctx.moveTo(12, 2.5);
          ctx.lineTo(2.5, 7.3);
          ctx.lineTo(12, 12.1);
          ctx.lineTo(21.5, 7.3);
          ctx.closePath();
          ctx.moveTo(2.5, 12.1);
          ctx.lineTo(12, 16.9);
          ctx.lineTo(21.5, 12.1);
          ctx.moveTo(2.5, 16.9);
          ctx.lineTo(12, 21.7);
          ctx.lineTo(21.5, 16.9);
        } else if (type === "about") {
          ctx.moveTo(12, 2.4);
          ctx.lineTo(19.5, 6.2);
          ctx.lineTo(19.5, 11.8);
          ctx.bezierCurveTo(19.5, 16.8, 16.2, 20.1, 12, 21.8);
          ctx.bezierCurveTo(7.8, 20.1, 4.5, 16.8, 4.5, 11.8);
          ctx.lineTo(4.5, 6.2);
          ctx.closePath();
          ctx.moveTo(9.2, 12.1);
          ctx.lineTo(11.3, 14.2);
          ctx.lineTo(15.2, 10.1);
        } else {
          ctx.moveTo(21, 16.6);
          ctx.lineTo(21, 19.4);
          ctx.quadraticCurveTo(21, 21.2, 19.1, 21.1);
          ctx.bezierCurveTo(10.8, 20.2, 3.8, 13.2, 2.9, 4.9);
          ctx.quadraticCurveTo(2.8, 3.0, 4.6, 3.0);
          ctx.lineTo(7.4, 3.0);
          ctx.quadraticCurveTo(8.9, 3.0, 9.2, 4.5);
          ctx.lineTo(9.8, 7.3);
          ctx.quadraticCurveTo(10.0, 8.5, 9.0, 9.3);
          ctx.lineTo(7.7, 10.4);
          ctx.quadraticCurveTo(10.1, 14.1, 13.6, 16.3);
          ctx.lineTo(14.7, 15.0);
          ctx.quadraticCurveTo(15.5, 14.0, 16.7, 14.2);
          ctx.lineTo(19.5, 14.8);
          ctx.quadraticCurveTo(21, 15.1, 21, 16.6);
        }
      }

      // Soft dark/light contrast scrim pass so strokes stay legible
      ctx.lineWidth = isActive ? 3.2 : 2.8;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
      drawPaths();
      ctx.stroke();

      ctx.lineWidth = isActive ? 2.05 : 1.75;
      ctx.strokeStyle = strokeColor;
      drawPaths();
      ctx.stroke();

      ctx.restore();
    }

    function drawOverlay2D(w, h, activeIndex, hX, idlePhase, idleAmp) {
      if (!ovCtx) return;
      const ctx = ovCtx;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Graduated precision ticks along bottom dock rim (every 5th taller & brighter, fading at ends)
      const tickCount = 41;
      const spanW = w * 0.68;
      const startX = (w - spanW) * 0.5;
      const yBase = h - 7;

      for (let i = 0; i < tickCount; i++) {
        const u = i / (tickCount - 1);
        const tx = Math.round(startX + u * spanW) + 0.5;
        const edgeFade = Math.pow(Math.sin(Math.PI * u), 1.35);
        if (edgeFade < 0.04) continue;

        const isMajor = i % 5 === 0;
        const tickLen = isMajor ? 7.0 : 3.5;
        const distFocal = Math.abs(tx - hX);
        const isFocalTick = distFocal < 6.0;

        ctx.beginPath();
        ctx.moveTo(tx, yBase);
        ctx.lineTo(tx, yBase - tickLen);
        ctx.lineWidth = isMajor ? 1.25 : 0.9;
        if (isFocalTick) {
          ctx.strokeStyle = `rgba(29, 78, 216, ${Math.min(0.95, 0.65 + edgeFade * 0.3).toFixed(3)})`;
        } else if (isMajor) {
          ctx.strokeStyle = `rgba(5, 6, 8, ${(0.34 * edgeFade).toFixed(3)})`;
        } else {
          ctx.strokeStyle = `rgba(5, 6, 8, ${(0.17 * edgeFade).toFixed(3)})`;
        }
        ctx.stroke();
      }

      // 2. Single focal progress arc + single bright endpoint on active liquid lens
      const isCompactDock = h <= 64;
      const iconBaseY = h * (isCompactDock ? 0.39 : 0.44);
      const arcCenterX = hX;
      const arcCenterY = iconBaseY + (curY[activeIndex] || 0) * 0.45;
      const arcR = isCompactDock ? Math.min(17.5, h * 0.255) : Math.min(20.5, h * 0.275);
      const sweepOffset = Math.sin(idlePhase) * 0.24 * idleAmp;
      const startAng = -Math.PI * 0.78 + sweepOffset;
      const endAng = startAng + Math.PI * 0.92;

      const arcGrad = ctx.createLinearGradient(
        arcCenterX - arcR,
        arcCenterY - arcR,
        arcCenterX + arcR,
        arcCenterY + arcR
      );
      arcGrad.addColorStop(0, "rgba(125, 211, 252, 0.42)");
      arcGrad.addColorStop(1, "#1D4ED8");

      ctx.beginPath();
      ctx.arc(arcCenterX, arcCenterY, arcR, startAng, endAng);
      ctx.strokeStyle = arcGrad;
      ctx.lineWidth = 1.75;
      ctx.lineCap = "round";
      ctx.stroke();

      // Single illuminated focal tip at arc end
      const tipX = arcCenterX + Math.cos(endAng) * arcR;
      const tipY = arcCenterY + Math.sin(endAng) * arcR;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 2.7, 0, Math.PI * 2);
      ctx.fillStyle = "#1D4ED8";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tipX, tipY, 1.15, 0, Math.PI * 2);
      ctx.fillStyle = "#7DD3FC";
      ctx.fill();

      // 3. Crisp vector icons with subtle halo scrim
      for (let i = 0; i < n; i++) {
        const cx = itemCenters[i] + curX[i];
        const cy = iconBaseY + curY[i];
        const iconType = ICON_TYPES[i] || "home";
        strokeDockIcon(ctx, iconType, cx, cy, curScale[i] * (isCompactDock ? 0.92 : 1), i === activeIndex);
      }

      // 4. Tabular index readout ("01".."05") anchored at integer pixel coordinates
      const badgeStr = String(activeIndex + 1).padStart(2, "0");
      const rx = Math.round(hX);
      const ry = Math.round(h - (isCompactDock ? 14 : Math.max(14, h * 0.225)));
      ctx.font = '700 10px "Space Grotesk", "Inter", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Faint dark halo scrim so readout never washes out over moving light highlights
      ctx.fillStyle = "rgba(5, 6, 8, 0.72)";
      ctx.beginPath();
      ctx.roundRect(rx - 11, ry - 6.5, 22, 13, 6.5);
      ctx.fill();

      ctx.fillStyle = "#7DD3FC";
      ctx.fillText(badgeStr, rx, ry + 0.4);

      ctx.restore();
    }

    function syncToActive(animate) {
      activeIdx = Math.max(0, items.findIndex((el) => el.classList.contains("is-active")));
      measureLayout();
      targetActiveX = itemCenters[activeIdx] || dockW * 0.5;
      if (!animate || state.prefersReducedMotion) {
        headX = targetActiveX;
        tailX = targetActiveX;
        headV = 0;
        tailV = 0;
      }
      if (!hoverActive) {
        hoverTargetX = targetActiveX;
      }
    }

    dockController = {
      moveToActive: (animate) => syncToActive(animate),
      syncActiveTransform: () => {},
      capturePrev: () => {}
    };

    dockAnimSync = (anim) => {
      syncToActive(anim !== false);
      ensureLoopRunning();
    };

    function stepPhysics(now) {
      rafId = 0;
      const rawDt = (now - lastTickTime) / 1000;
      lastTickTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      // Frame-rate-independent exponential damping
      const kMouse = 1 - Math.exp(-15 * dt);
      hoverX += (hoverTargetX - hoverX) * kMouse;
      hoverAmp += ((hoverActive ? 1 : 0) - hoverAmp) * (1 - Math.exp(-10 * dt));

      for (let i = 0; i < n; i++) {
        curScale[i] += (tgtScale[i] - curScale[i]) * kMouse;
        curX[i] += (tgtX[i] - curX[i]) * kMouse;
        curY[i] += (tgtY[i] - curY[i]) * kMouse;
        // Keep transparent semantic anchor links aligned with rendered icons
        items[i].style.transform = `translate3d(${curX[i].toFixed(2)}px, ${curY[i].toFixed(2)}px, 0)`;
      }

      // Slightly underdamped spring for liquid lens & trailing bridge (subtle bounce, no linear slide)
      const headAcc = (targetActiveX - headX) * 260 - headV * 22;
      headV += headAcc * dt;
      headX += headV * dt;

      const tailAcc = (headX - tailX) * 135 - tailV * 18;
      tailV += tailAcc * dt;
      tailX += tailV * dt;

      // Seamless ~5s idle breathing loop after ~1.8s without pointer interaction
      const isIdle = !hoverActive && now - lastInteractionTime > 1800;
      const tgtIdle = isIdle ? 1 : 0;
      idleBlend += (tgtIdle - idleBlend) * (1 - Math.exp(-2.8 * dt));
      idleClock = (idleClock + dt) % 5.0;
      const idlePhase = (idleClock / 5.0) * Math.PI * 2;
      const stretch = Math.abs(headX - tailX);

      // Render WebGL2 optical glass stage
      if (gl && glProgram && glVao) {
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(glProgram);
        gl.uniform2f(glUniforms.uRes, dockW, dockH);
        gl.uniform1f(glUniforms.uTime, now * 0.001);
        gl.uniform1f(glUniforms.uIdlePhase, idlePhase);
        gl.uniform1f(glUniforms.uIdleAmp, state.prefersReducedMotion ? 0 : idleBlend);
        gl.uniform1f(glUniforms.uHeadX, headX);
        gl.uniform1f(glUniforms.uTailX, tailX);
        gl.uniform1f(glUniforms.uHoverX, hoverX);
        gl.uniform1f(glUniforms.uHoverAmp, hoverAmp);
        gl.uniform1f(glUniforms.uStretch, stretch);
        gl.uniform1f(glUniforms.uFocusY, curY[activeIdx] || 0);
        gl.bindVertexArray(glVao);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        gl.bindVertexArray(null);
      } else {
        drawFallbackGlass(dockW, dockH, headX, tailX);
      }

      // Render crisp 2D vector icons, graduated ticks & focal arc
      drawOverlay2D(dockW, dockH, activeIdx, headX, idlePhase, state.prefersReducedMotion ? 0 : idleBlend);

      if (!document.hidden && !state.prefersReducedMotion) {
        rafId = requestAnimationFrame(stepPhysics);
      }
    }

    function ensureLoopRunning() {
      if (!rafId && !document.hidden) {
        lastTickTime = performance.now();
        rafId = requestAnimationFrame(stepPhysics);
      }
    }

    function applyDockPointer(clientX) {
      if (state.prefersReducedMotion) return;
      lastInteractionTime = performance.now();
      hoverActive = true;
      const dockRect = dock.getBoundingClientRect();
      hoverTargetX = clientX - dockRect.left;

      let totalExtra = 0;
      const extras = new Array(n);
      for (let i = 0; i < n; i++) {
        const dist = Math.abs(hoverTargetX - itemCenters[i]);
        const infl = dist < SIGMA ? 0.5 * (1 + Math.cos((Math.PI * dist) / SIGMA)) : 0;
        tgtScale[i] = 1 + (MAX_SCALE - 1) * infl;
        tgtY[i] = -MAX_LIFT * infl;
        extras[i] = itemSize * (tgtScale[i] - 1) * 0.56;
        totalExtra += extras[i];
      }

      let cursor = itemCenters[0] - itemSize / 2 - totalExtra / 2;
      for (let i = 0; i < n; i++) {
        const span = itemSize + extras[i];
        const newCenter = cursor + span / 2;
        tgtX[i] = newCenter - itemCenters[i];
        cursor += span + itemGap;
      }
      ensureLoopRunning();
    }

    function resetDockPointer() {
      lastInteractionTime = performance.now();
      hoverActive = false;
      hoverTargetX = targetActiveX;
      for (let i = 0; i < n; i++) {
        tgtScale[i] = 1;
        tgtX[i] = 0;
        tgtY[i] = 0;
      }
      ensureLoopRunning();
    }

    dock.addEventListener("pointerdown", (e) => applyDockPointer(e.clientX));
    dock.addEventListener("pointermove", (e) => applyDockPointer(e.clientX));
    dock.addEventListener("pointerup", resetDockPointer);
    dock.addEventListener("pointercancel", resetDockPointer);
    dock.addEventListener("pointerleave", resetDockPointer);

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        ensureLoopRunning();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    });

    window.addEventListener("resize", () => {
      syncToActive(false);
      ensureLoopRunning();
    });

    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(() => {
        syncToActive(false);
      });
      ro.observe(dock);
    }

    syncToActive(false);
    stepPhysics(performance.now());
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        ensureLoopRunning();
      });
    }
  }

  function bindViewEvents() {
    // Hero Copy Switcher & Before/After Wipe Interactive Drag
    document.querySelectorAll("[data-hero-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.slideIndex = Number(btn.dataset.heroCopy);
        render();
      });
    });

    document.querySelectorAll("[data-wipe-case]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.wipeIndex = Number(btn.dataset.wipeCase);
        const wc = HERO_WIPE_CASES[state.wipeIndex] || HERO_WIPE_CASES[0];
        const bImg = document.getElementById("wipeBeforeImg");
        const aImg = document.getElementById("wipeAfterImg");
        bImg.src = wc.before;
        bImg.alt = t(wc.beforeTag);
        aImg.src = wc.after;
        aImg.alt = t(wc.afterTag);
        document.querySelectorAll("[data-wipe-case]").forEach((b) => b.classList.toggle("is-active", b === btn));
        const wipeMenu = document.getElementById("heroWipeTabs");
        if (wipeMenu && wipeMenu._liquidCtrl) {
          wipeMenu._liquidCtrl.moveToActive(true);
        }
      });
    });

    const vp = document.getElementById("heroWipeViewport");
    if (vp) {
      let dragging = false;
      const setFromClientX = (clientX) => {
        const rect = vp.getBoundingClientRect();
        if (!rect.width) return;
        const pct = Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100));
        state.wipePos = pct;
        vp.style.setProperty("--wipe", pct.toFixed(2) + "%");
      };
      vp.addEventListener("mouseenter", () => { state.wipePaused = true; });
      vp.addEventListener("mouseleave", () => { dragging = false; state.wipePaused = false; });
      vp.addEventListener("pointerdown", (e) => {
        dragging = true;
        state.wipePaused = true;
        setFromClientX(e.clientX);
      });
      window.addEventListener("pointermove", (e) => {
        if (dragging) setFromClientX(e.clientX);
      });
      window.addEventListener("pointerup", () => {
        dragging = false;
      });
    }
    // Solutions workflow filter bar
    document.querySelectorAll("[data-sol-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bar = document.getElementById("solutionsFilterBar");
        if (bar && bar._liquidCtrl) bar._liquidCtrl.capturePrev();
        state.solutionFilter = btn.dataset.solFilter;
        render();
      });
    });

    // SGS report inline CN/EN switcher
    document.querySelectorAll("[data-sgs-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sgsLang = btn.dataset.sgsLang;
        render();
      });
    });

    // Home carousel buttons
    const prevBtn = document.getElementById("heroPrevBtn");
    const nextBtn = document.getElementById("heroNextBtn");
    if (prevBtn) prevBtn.addEventListener("click", () => { goToSlide(state.slideIndex - 1); startSlideTimer(); });
    if (nextBtn) nextBtn.addEventListener("click", () => { goToSlide(state.slideIndex + 1); startSlideTimer(); });
    document.querySelectorAll("[data-slide-dot]").forEach((dot) => {
      dot.addEventListener("click", () => { goToSlide(Number(dot.dataset.slideDot)); startSlideTimer(); });
    });

    // Series quick jump from Home
    document.querySelectorAll("[data-goto-series]").forEach((card) => {
      card.addEventListener("click", () => {
        window.location.hash = `#products?series=${card.dataset.gotoSeries}`;
      });
    });

    // Substrate quick jump from Home
    document.querySelectorAll("[data-goto-substrate]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.location.hash = `#products?substrate=${btn.dataset.gotoSubstrate}`;
      });
    });

    // Product detail modal triggers (FLIP expand-in-place from clicked element)
    document.querySelectorAll("[data-open-product]").forEach((el) => {
      el.addEventListener("click", () => openProductModal(el.dataset.openProduct, el));
    });

    document.querySelectorAll("[data-open-code]").forEach((el) => {
      el.addEventListener("click", () => {
        const match = DATA.products.find((p) => p.code === el.dataset.openCode);
        if (match) openProductModal(match.id, el);
      });
    });

    // Products filter controls
    document.querySelectorAll("[data-filter-series]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bar = document.getElementById("seriesFilterRow");
        if (bar && bar._liquidCtrl) bar._liquidCtrl.capturePrev();
        state.filter.series = btn.dataset.filterSeries;
        state.filter.subSeries = "all";
        updateProductHash();
        render();
      });
    });

    document.querySelectorAll("[data-filter-sub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter.subSeries = btn.dataset.filterSub;
        updateProductHash();
        render();
      });
    });

    document.getElementById("catalogSubstrateFilter")?.addEventListener("change", (e) => {
      state.filter.substrate = e.target.value;
      updateProductHash();
      render();
      document.getElementById("catalogSubstrateFilter").focus({ preventScroll: true });
    });

    document.getElementById("catalogMoreFilters")?.addEventListener("click", (e) => {
      state.showMoreFilters = !state.showMoreFilters;
      e.currentTarget.setAttribute("aria-expanded", String(state.showMoreFilters));
    });

    const catSearch = document.getElementById("catalogSearchInput");
    if (catSearch) {
      catSearch.addEventListener("input", (e) => {
        state.filter.query = e.target.value;
        const uSearchEl = document.getElementById("utilitySearchInput");
        if (uSearchEl && document.activeElement !== uSearchEl) {
          uSearchEl.value = e.target.value;
        }
        updateProductHash();
        // Re-render only grid & count to preserve input focus
        const filtered = getFilteredProducts();
        document.getElementById("catalogResultCount").textContent = String(filtered.length);
        document.getElementById("catalogActiveFilters").textContent = getProductFilterSummary();
        const gridEl = document.getElementById("productGrid");
        const emptyEl = document.querySelector(".empty-state");
        const container = document.querySelector("#appMain .section .container");
        if (filtered.length === 0) {
          if (gridEl) gridEl.remove();
          if (!emptyEl && container) {
            const div = document.createElement("div");
            div.className = "empty-state";
            div.innerHTML = `<h3>${escapeHtml(ui("emptyTitle"))}</h3><p>${escapeHtml(ui("emptyDesc"))}</p><button type="button" class="btn btn-navy" id="emptyResetBtn">${escapeHtml(ui("filterReset"))}</button>`;
            container.appendChild(div);
            div.querySelector("#emptyResetBtn").addEventListener("click", resetFilters);
          }
        } else {
          if (emptyEl) emptyEl.remove();
          if (gridEl) {
            gridEl.innerHTML = filtered.map((p) => renderProductCard(p)).join("");
          } else if (container) {
            const grid = document.createElement("div");
            grid.className = "product-grid";
            grid.id = "productGrid";
            grid.innerHTML = filtered.map((p) => renderProductCard(p)).join("");
            container.appendChild(grid);
          }
          document.querySelectorAll("#productGrid [data-open-product]").forEach((el) => {
            el.addEventListener("click", () => openProductModal(el.dataset.openProduct, el));
          });
          initSpotlightCards(document.getElementById("productGrid"));
        }
      });
    }

    const starCheck = document.getElementById("starOnlyCheckbox");
    if (starCheck) {
      starCheck.addEventListener("change", (e) => {
        state.filter.starOnly = e.target.checked;
        updateProductHash();
        render();
      });
    }

    const resetBtn = document.getElementById("resetFiltersBtn");
    if (resetBtn) resetBtn.addEventListener("click", resetFilters);
    const emptyResetBtn = document.getElementById("emptyResetBtn");
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetFilters);

    // Contact inquiry form (Form Backend + local clipboard backup)
    const copyInquiry = async (summary) => {
      const copied = await copyText(summary);
      document.getElementById("inquiryCopyStatus")?.replaceChildren(copied
        ? (state.lang === "zh" ? "已复制咨询单，可粘贴发送给联系人。" : "Inquiry copied. Paste it into a message to your contact.")
        : (state.lang === "zh" ? "浏览器未允许复制。可选中下方咨询单手动复制，或直接拨打电话。" : "Clipboard access failed. Select and copy the text below or call directly."));
    };
    document.getElementById("inquiryCopyAgain")?.addEventListener("click", () => {
      copyInquiry(document.getElementById("inquirySummaryPre").textContent);
    });
    const inquiryForm = document.getElementById("inquiryForm");
    if (inquiryForm) {
      inquiryForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("inqName").value.trim();
        const phone = document.getElementById("inqPhone").value.trim();
        const prod = document.getElementById("inqProduct").value || (state.lang === "zh" ? "待推荐选型" : "Need recommendation");
        const sub = document.getElementById("inqSubstrate").value;
        const msg = document.getElementById("inqMessage").value.trim() || "-";

        const summary = state.lang === "zh"
          ? `【优洁新材 技术选型与试样咨询】\n客户称呼/公司：${name}\n联系方式：${phone}\n意向产品：${prod}\n工件基材：${sub}\n工艺说明：${msg}\n技术/售后对接：范先生 (${DATA.contact.techContact.phone})\n业务/报价对接：刘小姐 (${DATA.contact.businessContact.phone})`
          : `[Youjie New Materials - Technical Inquiry]\nName / Company: ${name}\nContact: ${phone}\nInterested Product: ${prod}\nSubstrate: ${sub}\nProcess Notes: ${msg}\nTech/After-Sales: Mr. Fan (${DATA.contact.techContact.phone})\nBusiness/Quotes: Ms. Liu (${DATA.contact.businessContact.phone})`;

        try {
          const hist = JSON.parse(localStorage.getItem("youjie_recent_inquiries") || "[]");
          hist.unshift({ time: new Date().toISOString(), name, phone, prod, sub, msg });
          localStorage.setItem("youjie_recent_inquiries", JSON.stringify(hist.slice(0, 10)));
        } catch (_) {
          // Ignore storage quota issues
        }

        const resultBox = document.getElementById("inquiryResultBox");
        const titleEl = resultBox ? resultBox.querySelector("h4") : null;
        const descEl = document.getElementById("inquiryCopyStatus");
        const submitBtn = inquiryForm.querySelector('button[type="submit"]');
        const origBtnText = submitBtn ? submitBtn.textContent : "";

        document.getElementById("inquirySummaryPre").textContent = summary;
        resultBox.classList.remove("is-hidden");
        titleEl.focus();
        await copyInquiry(summary);

        const cfg = DATA.contact.inquiryReceiver;
        const hasActiveReceiver = cfg && cfg.provider && cfg.provider !== "none" && (cfg.accessKey || cfg.endpoint);
        if (hasActiveReceiver) {
          if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = state.lang === "zh" ? "正在同步推送至优洁团队..." : "Sending to Youjie Team...";
          }
          const res = await sendInquiryToReceiver(cfg, { name, phone, prod, sub, msg }, summary);
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origBtnText;
          }
          if (res.ok) {
            if (titleEl) titleEl.textContent = state.lang === "zh" ? "已发送至优洁团队" : "Delivered to the Youjie Team";
          } else if (descEl) {
            descEl.append(state.lang === "zh" ? " 在线发送失败，请直接联系。" : " Online delivery failed. Please contact us directly.");
          }
        }
      });
    }
  }

  async function sendInquiryToReceiver(cfg, payload, summary) {
    try {
      const title = `优洁新材试样咨询：${payload.name}（${payload.prod}）`;
      if (cfg.provider === "serverchan" && cfg.accessKey) {
        const resp = await fetch(`https://sctapi.ftqq.com/${encodeURIComponent(cfg.accessKey)}.send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, desp: summary.replace(/\n/g, "\n\n") })
        });
        return { ok: resp.ok };
      }
      if (cfg.provider === "pushplus" && cfg.accessKey) {
        const resp = await fetch("https://www.pushplus.plus/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: cfg.accessKey, title, content: summary, template: "txt" })
        });
        return { ok: resp.ok };
      }
      if (cfg.provider === "web3forms" && cfg.accessKey) {
        const resp = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: cfg.accessKey,
            subject: title,
            name: payload.name,
            contact: payload.phone,
            product: payload.prod,
            substrate: payload.sub,
            message: summary
          })
        });
        return { ok: resp.ok };
      }
      if (cfg.provider === "formspree" && cfg.endpoint) {
        const resp = await fetch(cfg.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name: payload.name,
            contact: payload.phone,
            product: payload.prod,
            substrate: payload.sub,
            notes: payload.msg,
            summary
          })
        });
        return { ok: resp.ok };
      }
      if (cfg.provider === "webhook" && cfg.endpoint) {
        const resp = await fetch(cfg.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            msg_type: "text",
            msgtype: "text",
            content: { text: summary },
            text: { content: summary },
            data: payload
          })
        });
        return { ok: resp.ok };
      }
      return { ok: false };
    } catch (_) {
      return { ok: false };
    }
  }

  function resetFilters() {
    state.filter = {
      series: "all",
      subSeries: "all",
      substrate: "all",
      starOnly: false,
      query: ""
    };
    state.showMoreFilters = false;
    const utilitySearch = document.getElementById("utilitySearchInput");
    if (utilitySearch) utilitySearch.value = "";
    history.replaceState(null, "", "#products");
    render();
  }

  /* ========================================================================
     Global Listeners Initialization
     ======================================================================== */
  function initGlobalEvents() {
    applyTheme(state.theme);

    // Global delegated one-click phone copy & copy-button support across entire site
    document.addEventListener("click", (e) => {
      const copyBtn = e.target.closest("[data-copy-text]");
      if (copyBtn) {
        e.preventDefault();
        e.stopPropagation();
        copyText(copyBtn.dataset.copyText);
        copyBtn.classList.add("is-copied-flash");
        setTimeout(() => copyBtn.classList.remove("is-copied-flash"), 900);
        return;
      }
      const telLink = e.target.closest('a[href^="tel:"]');
      if (telLink) {
        const isSmallTouchPhone = window.innerWidth <= 640 && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
        if (!isSmallTouchPhone) {
          e.preventDefault();
          const phoneNum = (telLink.getAttribute("href") || "").replace(/^tel:/i, "").trim();
          const sel = window.getSelection ? window.getSelection().toString().trim() : "";
          if (phoneNum && !sel) {
            copyText(phoneNum);
            telLink.classList.add("is-copied-flash");
            setTimeout(() => telLink.classList.remove("is-copied-flash"), 900);
          }
        }
      }
    });

    // Language toggle
    document.getElementById("langSwitchBtn").addEventListener("click", () => {
      state.lang = state.lang === "zh" ? "en" : "zh";
      state.sgsLang = state.lang;
      localStorage.setItem("youjie_lang", state.lang);
      render();
    });

    // Top left elongated search bar + persistent search history
    const utilityBar = document.getElementById("utilityBar");
    const searchInput = document.getElementById("utilitySearchInput");
    const searchForm = document.getElementById("utilitySearchForm");
    const searchHistoryEl = document.getElementById("utilitySearchHistory");
    const SEARCH_HISTORY_KEY = "youjie_search_history";

    function getSearchHistory() {
      try {
        const raw = JSON.parse(localStorage.getItem(SEARCH_HISTORY_KEY) || "[]");
        return Array.isArray(raw) ? raw.filter((x) => typeof x === "string" && x.trim()).slice(0, 8) : [];
      } catch (_) {
        return [];
      }
    }

    function saveSearchHistory(list) {
      try {
        localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(list.slice(0, 8)));
      } catch (_) {
        // Ignore storage quota errors
      }
    }

    function addSearchHistory(query) {
      const q = (query || "").trim();
      if (!q) return;
      const prev = getSearchHistory().filter((item) => item.toLowerCase() !== q.toLowerCase());
      saveSearchHistory([q, ...prev]);
    }

    function renderSearchHistoryPopover(forceShow) {
      if (!searchHistoryEl) return;
      const list = getSearchHistory();
      if (!list.length) {
        searchHistoryEl.innerHTML = "";
        searchHistoryEl.hidden = true;
        return;
      }
      const headLabel = state.lang === "zh" ? "最近搜索" : "Recent Searches";
      const clearLabel = state.lang === "zh" ? "清空" : "Clear";
      searchHistoryEl.innerHTML = `
        <div class="sh-head">
          <span>${escapeHtml(headLabel)}</span>
          <button type="button" class="sh-clear-btn" data-sh-clear="1">${escapeHtml(clearLabel)}</button>
        </div>
        <div class="sh-chips">
          ${list.map((term) => `
            <span class="sh-chip">
              <button type="button" class="sh-chip-term" data-sh-query="${escapeHtml(term)}">${escapeHtml(term)}</button>
              <button type="button" class="sh-chip-del" data-sh-del="${escapeHtml(term)}" aria-label="${state.lang === "zh" ? "删除" : "Remove"}">×</button>
            </span>
          `).join("")}
        </div>
      `;
      if (forceShow) {
        searchHistoryEl.hidden = false;
      }
    }

    function hideSearchHistory() {
      if (searchHistoryEl) searchHistoryEl.hidden = true;
    }

    function setUtilitySearchOpen(open) {
      if (!utilityBar) return;
      utilityBar.classList.toggle("is-search-active", open);
      syncSearchPlaceholder(open);
      if (open) {
        renderSearchHistoryPopover(true);
      } else {
        hideSearchHistory();
      }
    }

    function executeUtilitySearch(rawQuery) {
      const q = (rawQuery || "").trim();
      state.filter.series = "all";
      state.filter.subSeries = "all";
      state.filter.substrate = "all";
      state.filter.starOnly = false;
      state.filter.query = q;
      if (searchInput) {
        searchInput.value = q;
      }
      if (q) {
        addSearchHistory(q);
      }
      setUtilitySearchOpen(false);
      if (searchInput) searchInput.blur();
      window.location.hash = q ? `#products?q=${encodeURIComponent(q)}` : "#products";
    }

    if (searchInput) {
      searchInput.addEventListener("focus", () => setUtilitySearchOpen(true));
      searchInput.addEventListener("click", () => setUtilitySearchOpen(true));
      searchInput.addEventListener("blur", () => {
        setTimeout(() => {
          if (utilityBar && document.activeElement && utilityBar.contains(document.activeElement)) {
            return;
          }
          if (document.activeElement !== searchInput) {
            setUtilitySearchOpen(false);
          }
        }, 140);
      });
    }

    if (searchHistoryEl) {
      searchHistoryEl.addEventListener("mousedown", (e) => {
        // Keep search input focus until click runs
        e.preventDefault();
      });
      searchHistoryEl.addEventListener("click", (e) => {
        const termBtn = e.target.closest("[data-sh-query]");
        if (termBtn) {
          executeUtilitySearch(termBtn.dataset.shQuery || "");
          return;
        }
        const delBtn = e.target.closest("[data-sh-del]");
        if (delBtn) {
          const targetTerm = (delBtn.dataset.shDel || "").toLowerCase();
          const next = getSearchHistory().filter((item) => item.toLowerCase() !== targetTerm);
          saveSearchHistory(next);
          renderSearchHistoryPopover(true);
          return;
        }
        const clearBtn = e.target.closest("[data-sh-clear]");
        if (clearBtn) {
          saveSearchHistory([]);
          renderSearchHistoryPopover(false);
        }
      });
    }

    if (searchForm) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        executeUtilitySearch(searchInput ? searchInput.value : "");
      });
    }

    document.addEventListener("click", (e) => {
      if (searchForm && !searchForm.contains(e.target)) {
        setUtilitySearchOpen(false);
      }
    });

    // Mobile drawer toggle
    const mobileBtn = document.getElementById("mobileMenuBtn");
    const mobileDrawer = document.getElementById("mobileDrawer");
    mobileBtn.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("is-open");
      mobileBtn.setAttribute("aria-expanded", String(open));
    });
    mobileDrawer.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        mobileDrawer.classList.remove("is-open");
        mobileBtn.setAttribute("aria-expanded", "false");
      }
    });

    // Initialize Top Capsule Nav Liquid Controller & Bottom Floating Glass Dock
    mainNavController = createLiquidCapsuleController(document.getElementById("mainNav"), ".nav-item", "top-main-nav");
    if (mainNavController) {
      mainNavController.moveToActive(false);
    }
    initGlassDock();

    // Modal close handlers (retract back to originating card)
    document.getElementById("modalCloseBtn").addEventListener("click", () => closeProductModal(false));
    document.getElementById("productModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "productModalBackdrop") closeProductModal(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        setUtilitySearchOpen(false);
        closeProductModal(false);
      }
    });

    // iPhone Duo / Foldable Viewport State & Coalesced Resize Sync
    function detectDuoViewportState() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const hasMultiSeg = Boolean(window.viewport && window.viewport.segments && window.viewport.segments.length > 1);
      let nextState = "standard";
      if ((w >= 740 && w <= 980 && h <= 740) || hasMultiSeg) {
        nextState = "unfolded";
      } else if (w <= 540 && h <= 720) {
        nextState = "folded";
      }
      document.documentElement.dataset.duoState = nextState;
      return nextState;
    }

    let responsiveRaf = 0;
    function scheduleResponsiveSync() {
      if (responsiveRaf) return;
      responsiveRaf = requestAnimationFrame(() => {
        responsiveRaf = 0;
        detectDuoViewportState();
        syncSearchPlaceholder(document.activeElement === searchInput);
        if (mainNavController) mainNavController.moveToActive(false);
        if (dockAnimSync) dockAnimSync(false);
        document.querySelectorAll("[data-liquid-menu]").forEach((menuEl) => {
          if (menuEl._liquidCtrl) menuEl._liquidCtrl.moveToActive(false);
        });
      });
    }

    detectDuoViewportState();
    window.addEventListener("resize", scheduleResponsiveSync);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", scheduleResponsiveSync);
    }
    if (window.screen && window.screen.orientation && window.screen.orientation.addEventListener) {
      window.screen.orientation.addEventListener("change", scheduleResponsiveSync);
    }
    if (navigator.devicePosture && navigator.devicePosture.addEventListener) {
      navigator.devicePosture.addEventListener("change", scheduleResponsiveSync);
    }

    // Hash routing
    window.addEventListener("hashchange", syncFromHash);

    // Inspora scroll progress hairline
    const progressEl = document.getElementById("scrollProgressBar");
    if (progressEl) {
      let scrollTicking = false;
      window.addEventListener("scroll", () => {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(() => {
          const docH = document.documentElement.scrollHeight - window.innerHeight;
          const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
          progressEl.style.width = pct.toFixed(1) + "%";
          scrollTicking = false;
        });
      }, { passive: true });
    }
  }

  initGlobalEvents();
  syncFromHash();
})();
