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
    theme: localStorage.getItem("youjie_theme_v3") || "halftone-cyan",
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
    preselectedProductText: "",
    solutionFilter: "all"
  };

  const HERO_WIPE_CASES = [
    {
      id: "adc12-housing",
      label: { zh: "实拍 01 · ADC12 压铸铝壳体 (JG-206)", en: "Scene 01 · ADC12 Housing (JG-206)" },
      before: "assets/images/hero-wipe/adc12-before.jpg",
      after: "assets/images/hero-wipe/adc12-after.jpg",
      beforeTag: { zh: "BEFORE · 压铸脱模油污与氧化发黑", en: "BEFORE · Die-Cast Oil & Oxide" },
      afterTag: { zh: "AFTER · JG-206 三合一清洗后银亮", en: "AFTER · JG-206 Spotless Silver" }
    },
    {
      id: "steel-flange",
      label: { zh: "实拍 02 · 精密不锈钢法兰齿轮 (JG-861/105)", en: "Scene 02 · Steel Flange & Gear (JG-861/105)" },
      before: "assets/images/hero-wipe/steel-before.jpg",
      after: "assets/images/hero-wipe/steel-after.jpg",
      beforeTag: { zh: "BEFORE · 切削重油与热处理发黄", en: "BEFORE · Cutting Oil & Smut" },
      afterTag: { zh: "AFTER · JG-861 / JG-105 洁净如初", en: "AFTER · JG-861/105 Mirror Clean" }
    }
  ];

  const SHADER_THEMES = {
    "halftone-cyan": { light: true, deep: "#EEF6FF", c1: "#0B3D91", c2: "#00A3D9", c3: "#FF5CAE" },
    default: { deep: "#001d44", c1: "#00306e", c2: "#00a39b", c3: "#7ef2eb", dither: false },
    "cobalt-flow": { deep: "#040d21", c1: "#00306e", c2: "#2563eb", c3: "#dbeafe", dither: true },
    "lagoon-mesh": { deep: "#03191e", c1: "#005963", c2: "#00a39b", c3: "#99f6e4", dither: false },
    "cobalt-chrome": { deep: "#061430", c1: "#0b46b5", c2: "#38bdf8", c3: "#ffffff", dither: false },
    "brushed-steel": { deep: "#0b0f17", c1: "#1e293b", c2: "#64748b", c3: "#e2e8f0", dither: false }
  };

  function applyTheme(themeKey) {
    const key = SHADER_THEMES[themeKey] ? themeKey : "halftone-cyan";
    state.theme = key;
    localStorage.setItem("youjie_theme_v3", key);
    if (key === "default") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", key);
    }
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.setTheme === key);
    });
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

  function copyText(text) {
    const label = text.length > 40 ? ui("copiedTip") : (ui("copiedTip") + (state.lang === "zh" ? "：" : ": ") + text);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(label),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(ui("copiedTip"));
    } catch (_) {
      // Ignore if clipboard blocked
    }
    document.body.removeChild(ta);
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
  function updateChrome() {
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.title = state.lang === "zh"
      ? `${DATA.company.name.zh} | 金属表面处理与环保工业清洗方案`
      : `${DATA.company.name.en} | Metal Surface Treatment & Cleaning Solutions`;

    document.getElementById("utilityTagline").textContent = t(DATA.company.tagline);
    document.getElementById("utilitySearchLabel").textContent = ui("searchBtn");
    document.getElementById("utilitySearchInput").placeholder = ui("searchPlaceholder");
    document.getElementById("utilitySearchSubmit").textContent = ui("searchBtn");
    document.getElementById("utilityHotlineLabel").textContent = state.lang === "zh" ? "技术/售后(范先生)：" : "Tech (Mr. Fan): ";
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

    document.getElementById("headerBrandTitle").textContent = t(DATA.company.name);
    document.getElementById("headerBrandSub").textContent = state.lang === "zh"
      ? "始创于2007 · 原洁高金属科技升级"
      : "YOUJIE NEW MATERIALS · EST. 2007";

    document.getElementById("navHome").textContent = ui("navHome");
    document.querySelector("#navProducts span").textContent = ui("navProducts");
    document.getElementById("navSolutions").textContent = ui("navSolutions");
    document.getElementById("navAbout").textContent = ui("navAbout");
    document.getElementById("navContact").textContent = ui("navContact");
    document.getElementById("headerCtaBtn").textContent = state.lang === "zh" ? "申请试样 / 咨询" : "Sample & Inquiry";

    // Active nav highlight
    document.querySelectorAll(".main-nav .nav-item").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.nav === state.route);
    });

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
        <a href="product-catalog.html" class="dropdown-item">
          <span>${state.lang === "zh" ? "网页同款可翻页产品目录 (47款)" : "Interactive Flipbook Catalog"}</span>
          <span class="dropdown-count">BOOK</span>
        </a>
        <a href="catalog-brochure.html" class="dropdown-item">
          <span>${state.lang === "zh" ? "2026 电子翻页画册 (18P)" : "2026 E-Brochure (18P)"}</span>
          <span class="dropdown-count">PDF</span>
        </a>
        <a href="wechat-poster.html" class="dropdown-item">
          <span>${state.lang === "zh" ? "公众号推文精华长图" : "WeChat Long Poster"}</span>
          <span class="dropdown-count">750px</span>
        </a>
        <a href="business-cards.html" class="dropdown-item">
          <span>${state.lang === "zh" ? "企业名片印刷工坊 (正反面)" : "Business Card Studio"}</span>
          <span class="dropdown-count">90×54</span>
        </a>
        <a href="ecard.html" class="dropdown-item">
          <span>${state.lang === "zh" ? "手机电子名片 (一键存号/分享)" : "Mobile E-Card"}</span>
          <span class="dropdown-count">H5</span>
        </a>`;

    // Mobile drawer
    const drawer = document.getElementById("mobileDrawerInner");
    drawer.innerHTML = `
      <a href="#home" class="mobile-nav-link ${state.route === "home" ? "is-active" : ""}">${escapeHtml(ui("navHome"))}</a>
      <a href="#products" class="mobile-nav-link ${state.route === "products" ? "is-active" : ""}">${escapeHtml(ui("navProducts"))} (47)</a>
      <a href="#solutions" class="mobile-nav-link ${state.route === "solutions" ? "is-active" : ""}">${escapeHtml(ui("navSolutions"))}</a>
      <a href="#about" class="mobile-nav-link ${state.route === "about" ? "is-active" : ""}">${escapeHtml(ui("navAbout"))}</a>
      <a href="#contact" class="mobile-nav-link ${state.route === "contact" ? "is-active" : ""}">${escapeHtml(ui("navContact"))}</a>
      <a href="product-catalog.html" class="mobile-nav-link">${state.lang === "zh" ? "网页同款可翻页产品目录" : "Interactive Product Catalog"}</a>
      <a href="catalog-brochure.html" class="mobile-nav-link">${state.lang === "zh" ? "2026 电子画册 (18P)" : "2026 E-Brochure (18P)"}</a>
      <a href="wechat-poster.html" class="mobile-nav-link">${state.lang === "zh" ? "公众号推文精华长图" : "WeChat Long Poster"}</a>
      <a href="business-cards.html" class="mobile-nav-link">${state.lang === "zh" ? "企业名片印刷工坊 (90×54mm)" : "Business Card Studio"}</a>
      <a href="ecard.html" class="mobile-nav-link">${state.lang === "zh" ? "手机电子名片 (H5)" : "Mobile E-Card"}</a>
    `;

    renderFooter();
  }

  function renderFooter() {
    const colon = state.lang === "zh" ? "：" : ": ";
    const footer = document.getElementById("siteFooter");
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="footer-brand-head">
              <img src="assets/images/logo.jpg" alt="Logo" />
              <div>
                <h3>${escapeHtml(t(DATA.company.name))}</h3>
                <span>${escapeHtml(t(DATA.company.tagline))}</span>
              </div>
            </div>
            <p class="footer-desc">${escapeHtml(t(DATA.company.introShort))}</p>
          </div>

          <div class="footer-col">
            <h4>${escapeHtml(ui("footerSeriesTitle"))}</h4>
            <ul class="footer-links">
              ${DATA.series.map((s) => `
                <li><a href="#products?series=${s.id}">${escapeHtml(s.code)} ${escapeHtml(t(s.name))}</a></li>
              `).join("")}
            </ul>
          </div>

          <div class="footer-col">
            <h4>${escapeHtml(ui("footerNavTitle"))}</h4>
            <ul class="footer-links">
              <li><a href="#home">${escapeHtml(ui("navHome"))}</a></li>
              <li><a href="#products">${escapeHtml(ui("allProducts"))}</a></li>
              <li><a href="#products?star=1">★ ${escapeHtml(ui("starTitle"))}</a></li>
              <li><a href="#solutions">${escapeHtml(ui("navSolutions"))}</a></li>
              <li><a href="#about">${escapeHtml(ui("navAbout"))}</a></li>
              <li><a href="#contact">${escapeHtml(ui("navContact"))}</a></li>
              <li><a href="product-catalog.html">${state.lang === "zh" ? "可翻页产品目录 (47款)" : "Flipbook Catalog"}</a></li>
              <li><a href="catalog-brochure.html">${state.lang === "zh" ? "2026 电子画册 (18P)" : "2026 E-Brochure (18P)"}</a></li>
              <li><a href="wechat-poster.html">${state.lang === "zh" ? "公众号精华长图" : "WeChat Poster"}</a></li>
              <li><a href="business-cards.html">${state.lang === "zh" ? "企业名片印刷工坊" : "Business Cards"}</a></li>
              <li><a href="ecard.html">${state.lang === "zh" ? "手机电子名片 (H5)" : "Mobile E-Card"}</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4>${escapeHtml(ui("footerContactTitle"))}</h4>
            <div class="footer-contact-list">
              <div class="footer-contact-item">
                <strong>${escapeHtml(ui("techContactTitle"))}${colon}</strong>
                <span>${escapeHtml(t(DATA.contact.techContact.name))} · <a href="tel:${escapeHtml(DATA.contact.techContact.phone)}" style="color:#7ef2eb;font-weight:700;">${escapeHtml(DATA.contact.techContact.phone)}</a></span>
              </div>
              <div class="footer-contact-item">
                <strong>${escapeHtml(ui("bizContactTitle"))}${colon}</strong>
                <span>${escapeHtml(t(DATA.contact.businessContact.name))} · <a href="tel:${escapeHtml(DATA.contact.businessContact.phone)}" style="color:#7ef2eb;font-weight:700;">${escapeHtml(DATA.contact.businessContact.phone)}</a></span>
              </div>
              ${DATA.contact.email ? `
                <div class="footer-contact-item">
                  <strong>${escapeHtml(ui("contactEmailTitle"))}${colon}</strong>
                  <a href="mailto:${escapeHtml(DATA.contact.email)}">${escapeHtml(DATA.contact.email)}</a>
                </div>
              ` : ""}
              <div class="footer-contact-item">
                <strong>${escapeHtml(ui("contactAddressTitle"))}${colon}</strong>
                <span>${escapeHtml(t(DATA.company.address))}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <span>${escapeHtml(ui("footerCopyright"))}</span>
          <span>${escapeHtml(ui("footerNote"))}</span>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     Home View
     ======================================================================== */
  function renderHome() {
    const starProducts = DATA.products.filter((p) => p.isStar);
    const orderedStarCodes = ["JG-861", "JG-102", "JG-204", "JG-105", "JG-865"];
    const orderedStars = orderedStarCodes
      .map((code) => starProducts.find((p) => p.code === code))
      .filter(Boolean);

    return `
      <!-- Hero Real Before/After Wipe Stage + Scrolltide Ambient Shader + Telemetry -->
      <section class="hero-section">
        <div class="hero-telemetry-bar">
          <div class="container hero-telemetry-inner">
            <span>YOUJIE // SURFACE CHEMISTRY</span>
            <span>DONGGUAN CHANGPING · 22.98°N 114.00°E · 47 JG FORMULAS</span>
            <span>${state.lang === "zh" ? "2007 — 至今 · 持续稳健运营" : "EST. 2007 — IN CONTINUOUS OPERATION"}</span>
          </div>
        </div>
        <canvas id="heroShaderCanvas" class="hero-shader-canvas" width="960" height="510" aria-hidden="true"></canvas>
        <div class="container hero-stage-grid">
          <div class="hero-text-box" id="heroCopyBox">
            ${(() => {
              const s = DATA.heroSlides[0];
              return `
                <div class="hero-badge">${escapeHtml(t(s.badge))}</div>
                <h1 class="hero-title">${escapeHtml(t(s.title))}</h1>
                <p class="hero-subtitle">${escapeHtml(t(s.subtitle))}</p>
                <div class="hero-actions">
                  <a href="${escapeHtml(s.ctaPrimary.hash)}" class="btn btn-primary">${escapeHtml(t(s.ctaPrimary))}</a>
                  <a href="${escapeHtml(s.ctaSecondary.hash)}" class="btn btn-outline-light">${escapeHtml(t(s.ctaSecondary))}</a>
                </div>
              `;
            })()}
          </div>

          <div class="hero-wipe-card">
            ${(() => {
              const wc = HERO_WIPE_CASES[state.wipeIndex] || HERO_WIPE_CASES[0];
              return `
                <div class="hero-wipe-head">
                  <span>${state.lang === "zh" ? "产线实拍前后对比动效 · 光束扫描实时检验" : "Live Before & After Cleaning Comparison"}</span>
                  <span style="opacity:0.75;font-size:11px;">${state.lang === "zh" ? "⇄ 自动演示 / 可拖动" : "⇄ Auto / Drag"}</span>
                </div>
                <div class="wipe-viewport" id="heroWipeViewport" style="--wipe:${state.wipePos}%">
                  <img src="${escapeHtml(wc.before)}" alt="${escapeHtml(t(wc.beforeTag))}" class="wipe-layer" id="wipeBeforeImg" />
                  <img src="${escapeHtml(wc.after)}" alt="${escapeHtml(t(wc.afterTag))}" class="wipe-layer wipe-layer-after" id="wipeAfterImg" />
                  <div class="wipe-beam" id="wipeBeam"><div class="wipe-handle">⇄</div></div>
                  <span class="wipe-corner-tag is-after" id="wipeAfterLbl">${escapeHtml(t(wc.afterTag))}</span>
                  <span class="wipe-corner-tag is-before" id="wipeBeforeLbl">${escapeHtml(t(wc.beforeTag))}</span>
                </div>
                <div class="wipe-switcher">
                  <div class="wipe-tab-group">
                    ${HERO_WIPE_CASES.map((item, idx) => `
                      <button type="button" class="wipe-tab ${idx === state.wipeIndex ? "is-active" : ""}" data-wipe-case="${idx}">${escapeHtml(t(item.label))}</button>
                    `).join("")}
                  </div>
                  <a href="#products?q=JG-206" style="font-size:11.5px;font-weight:700;text-decoration:underline;opacity:0.85;">${state.lang === "zh" ? "查看 JG-206 参数 →" : "JG-206 Specs →"}</a>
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
              <span class="section-eyebrow">YOUJIE NEW MATERIALS</span>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("brandShowcaseTitle"))}</h2>
              <p class="section-desc">${escapeHtml(ui("brandShowcaseSub"))}</p>
            </div>
            <a href="#about" class="btn btn-outline-navy">${escapeHtml(ui("navAbout"))} →</a>
          </div>
          <div class="showcase-grid">
            ${DATA.company.gallery.map((g) => `
              <a href="#about" class="showcase-card">
                <img src="${escapeHtml(g.image)}" alt="${escapeHtml(t(g.title))}" loading="lazy" />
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
              <span class="section-eyebrow">FLAGSHIP FORMULAS</span>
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
                    <span class="star-pill">★ ${escapeHtml(ui("starBadge"))}</span>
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
              <span class="section-eyebrow">47 JG-SERIES FORMULAS</span>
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
                <div>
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
            <span class="section-eyebrow">APPLICATION INDUSTRIES</span>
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
                    <span class="industry-num">0${idx + 1}</span>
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
              <span class="section-eyebrow">REAL WORKPIECE RESULTS · 实拍前后对比</span>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("effectCasesTitle"))}</h2>
              <p class="section-desc">${escapeHtml(ui("effectCasesSub"))}</p>
            </div>
            <a href="#products?series=degreasing-liquid" class="btn btn-outline-navy">${state.lang === "zh" ? "查看 JG-206 等液体清洗剂" : "View JG-206 & Cleaners"} →</a>
          </div>
          <div class="cases-grid">
            ${cases.map((cs) => `
              <article class="case-card">
                <div class="case-img-wrap">
                  <span class="case-badge">${escapeHtml(t(cs.badge))}</span>
                  <img src="${escapeHtml(cs.image)}" alt="${escapeHtml(t(cs.title))}" loading="lazy" />
                </div>
                <div class="case-body">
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
              <span class="section-eyebrow">${escapeHtml(as.eyebrow)}</span>
              <h2 class="section-title section-title-accent">${escapeHtml(t(as.title))}</h2>
              <p class="section-desc">${escapeHtml(t(as.subtitle))}</p>
            </div>
            <a href="#contact" class="btn btn-primary">${state.lang === "zh" ? "立即连线技术售后" : "Contact Support"} →</a>
          </div>
          <div class="aftersales-pillars">
            ${as.pillars.map((pl) => `
              <div class="aftersales-col">
                <div class="aftersales-num">${escapeHtml(pl.num)}</div>
                <h3>${escapeHtml(t(pl.title))}</h3>
                <p>${escapeHtml(t(pl.desc))}</p>
              </div>
            `).join("")}
          </div>
          <div class="aftersales-dispatch-bar">
            <div>
              <strong style="font-size:15px;">${state.lang === "zh" ? "双线直通服务 · 有问必答、随叫随到" : "Direct Dual-Line Support · Always Responsive"}</strong>
              <div style="font-size:12.5px;color:#cbd5e1;margin-top:2px;">${escapeHtml(t(DATA.contact.serviceHours))}</div>
            </div>
            <div class="aftersales-dispatch-contacts">
              <a href="tel:${escapeHtml(DATA.contact.techContact.phone)}" class="dispatch-pill">
                <span>${state.lang === "zh" ? "技术/售后" : "Tech"}：${escapeHtml(t(DATA.contact.techContact.name))}</span>
                <strong>${escapeHtml(DATA.contact.techContact.phone)}</strong>
              </a>
              <a href="tel:${escapeHtml(DATA.contact.businessContact.phone)}" class="dispatch-pill">
                <span>${state.lang === "zh" ? "整体业务" : "Business"}：${escapeHtml(t(DATA.contact.businessContact.name))}</span>
                <strong>${escapeHtml(DATA.contact.businessContact.phone)}</strong>
              </a>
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
              <span class="section-eyebrow">SGS-CSTC · EU ROHS 2.0 COMPLIANT</span>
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
            <div><strong>${isEn ? "Sample Tested: " : "受检样品："}</strong>${escapeHtml(r.sampleName[sl])} <button type="button" class="solution-code-pill" style="margin-left:8px;" data-open-code="JG-502">JG-502 ${isEn ? "Details →" : "详情 →"}</button></div>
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
                    <td class="sgs-pass-cell">✓ ${escapeHtml(r.conclusion[sl])}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <div class="sgs-footnote">
            <span>${escapeHtml(r.entityNote[sl])}</span>
            <span>${isEn ? "Work Order" : "SGS工作编号"}: ${escapeHtml(r.workOrderNo)} · ${isEn ? "Verification Code" : "报告防伪码"}: <strong>${escapeHtml(r.verifyCode)}</strong></span>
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
            <!-- Series Filter -->
            <div class="filter-row">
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

            <!-- Substrate Filter -->
            <div class="filter-row">
              <span class="filter-row-label">${escapeHtml(ui("filterSubstrateLabel"))}</span>
              <button type="button" class="filter-chip ${state.filter.substrate === "all" ? "is-active" : ""}" data-filter-substrate="all">
                ${escapeHtml(ui("filterAllSubstrates"))}
              </button>
              ${DATA.substrates.map((sub) => `
                <button type="button" class="filter-chip ${state.filter.substrate === sub.id ? "is-active" : ""}" data-filter-substrate="${sub.id}">
                  ${escapeHtml(t(sub.name))}
                </button>
              `).join("")}
            </div>

            <!-- Search + Star Toggle + Reset -->
            <div class="filter-toolbar">
              <div class="catalog-search-box">
                <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input type="text" id="catalogSearchInput" value="${escapeHtml(state.filter.query)}" placeholder="${escapeHtml(ui("searchPlaceholder"))}" />
              </div>
              <div class="toolbar-actions">
                <label class="star-toggle">
                  <input type="checkbox" id="starOnlyCheckbox" ${state.filter.starOnly ? "checked" : ""} />
                  <span>${escapeHtml(ui("filterStarOnly"))}</span>
                </label>
                <button type="button" class="reset-filter-btn" id="resetFiltersBtn">${escapeHtml(ui("filterReset"))}</button>
              </div>
            </div>
          </div>

          <div class="catalog-result-bar">
            <div>
              ${escapeHtml(ui("showingPrefix"))} <strong>${filtered.length}</strong> ${escapeHtml(ui("showingSuffix"))}
            </div>
            <div style="font-size:13px;color:var(--slate-500);">
              ${state.lang === "zh" ? "技术：" : "Tech: "}<a href="tel:${escapeHtml(DATA.contact.techContact.phone)}" style="color:var(--navy-800);font-weight:700;">${escapeHtml(DATA.contact.techContact.phone)} (${escapeHtml(t(DATA.contact.techContact.name))})</a>
              <span style="margin:0 6px;">·</span>
              ${state.lang === "zh" ? "业务：" : "Biz: "}<a href="tel:${escapeHtml(DATA.contact.businessContact.phone)}" style="color:var(--navy-800);font-weight:700;">${escapeHtml(DATA.contact.businessContact.phone)} (${escapeHtml(t(DATA.contact.businessContact.name))})</a>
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
          ${p.isStar ? `<span class="product-badge-star">★ ${escapeHtml(ui("starBadge"))}</span>` : ""}
          ${p.sgsReportNo ? `<span class="product-badge-sgs">SGS RoHS ✓</span>` : ""}
          <span class="product-badge-form">${escapeHtml(formLabel)}</span>
          ${renderProductVisual(p, "product-card-svg")}
        </div>
        <div class="product-card-body">
          <div class="product-card-meta">
            <span class="product-code">${escapeHtml(p.code)}</span>
            <span class="product-series-mini">${escapeHtml(sObj ? t(sObj.shortName) : "")}</span>
          </div>
          <h3 class="product-name">${escapeHtml(t(p.name))}</h3>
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
              <span class="section-eyebrow">PROCESS WORKFLOWS</span>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("solutionChainHeading"))}</h2>
            </div>
          </div>

          <div class="catalog-controls" style="margin-bottom:24px;">
            <div class="filter-row">
              <span class="filter-row-label">${state.lang === "zh" ? "工艺方向导航" : "Workflow Filter"}</span>
              <button type="button" class="filter-chip ${state.solutionFilter === "all" ? "is-active" : ""}" data-sol-filter="all">
                ${state.lang === "zh" ? "全部工艺链 (4)" : "All Workflows (4)"}
              </button>
              ${DATA.solutions.map((sol, idx) => `
                <button type="button" class="filter-chip ${state.solutionFilter === sol.id ? "is-active" : ""}" data-sol-filter="${escapeHtml(sol.id)}">
                  0${idx + 1} · ${escapeHtml(t(sol.badge))}
                </button>
              `).join("")}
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
            <span class="section-eyebrow">INDUSTRY COVERAGE</span>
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
                    <span class="industry-num">0${idx + 1}</span>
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
          <p>${escapeHtml(ui("aboutPageDesc"))}</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="section-eyebrow">${state.lang === "zh" ? "2007 — 至今 · 持续稳健运营" : "2007 — PRESENT · IN CONTINUOUS OPERATION"}</span>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("aboutStoryTitle"))}</h2>
            </div>
          </div>

          <div class="about-story-grid">
            <div class="about-prose">
              ${(DATA.company.introParagraphs[state.lang] || []).map((para) => `<p>${escapeHtml(para)}</p>`).join("")}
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
              <span class="section-eyebrow">CORPORATE CULTURE</span>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("aboutCultureTitle"))}</h2>
            </div>
          </div>
          <div class="culture-grid">
            ${DATA.company.culture.map((c, idx) => `
              <div class="culture-card" data-culture-idx="${idx + 1}">
                <span class="culture-num">0${idx + 1}</span>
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
              <span class="section-eyebrow">DONGGUAN CHANGPING</span>
              <h2 class="section-title section-title-accent">${escapeHtml(ui("aboutGalleryTitle"))}</h2>
            </div>
          </div>
          <div class="showcase-grid">
            ${DATA.company.gallery.map((g) => `
              <div class="showcase-card">
                <img src="${escapeHtml(g.image)}" alt="${escapeHtml(t(g.title))}" loading="lazy" />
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
                    <div class="contact-value">${escapeHtml(t(DATA.contact.techContact.name))} · ${escapeHtml(DATA.contact.techContact.phone)}</div>
                  </div>
                  <div class="contact-mini-actions">
                    <button type="button" class="mini-btn" data-copy-text="${escapeHtml(DATA.contact.techContact.phone)}">${escapeHtml(ui("copyBtn"))}</button>
                    <a href="tel:${escapeHtml(DATA.contact.techContact.phone)}" class="mini-btn is-primary">${escapeHtml(ui("callNowBtn"))}</a>
                  </div>
                </div>

                <div class="contact-row">
                  <div>
                    <div class="contact-label">${escapeHtml(ui("bizContactTitle"))}</div>
                    <div class="contact-value">${escapeHtml(t(DATA.contact.businessContact.name))} · ${escapeHtml(DATA.contact.businessContact.phone)}</div>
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

                <div class="contact-row">
                  <div>
                    <div class="contact-label">${escapeHtml(ui("contactHoursTitle"))}</div>
                    <div class="contact-value" style="font-size:14px;font-weight:600;color:var(--teal-600);">${escapeHtml(t(DATA.contact.serviceHours))}</div>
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
                  <span style="font-size:12px;color:var(--teal-600);font-weight:700;">${state.lang === "zh" ? "东莞常平镇 · 持续运营中" : "Changping, Dongguan · Open"}</span>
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
                <button type="submit" class="btn btn-navy" style="width:100%;justify-content:center;">${escapeHtml(ui("submitFormBtn"))}</button>
              </form>

              <div class="inquiry-result-box is-hidden" id="inquiryResultBox">
                <h4>${escapeHtml(ui("formSuccessTitle"))}</h4>
                <p style="margin:0;font-size:13px;color:#047857;">${escapeHtml(ui("formSuccessDesc"))}</p>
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
  function openProductModal(productId) {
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
            ${product.isStar ? `<span class="modal-tag is-star">★ ${escapeHtml(ui("starBadge"))}</span>` : ""}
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
          <a href="tel:${escapeHtml(DATA.contact.techContact.phone)}" class="btn btn-primary">
            ${escapeHtml(ui("modalCallBtn"))}（${escapeHtml(DATA.contact.techContact.phone)}）
          </a>
          <button type="button" class="btn btn-outline-navy" id="modalGoInquiryBtn" data-model="${escapeHtml(product.code + " " + t(product.name))}">
            ${escapeHtml(ui("modalInquiryBtn"))} →
          </button>
        </div>
        <div style="margin-top:10px;font-size:12.5px;color:var(--slate-500);">${escapeHtml(ui("modalBizTip"))}</div>
      </div>
    `;

    const backdrop = document.getElementById("productModalBackdrop");
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";

    document.getElementById("modalGoInquiryBtn").addEventListener("click", (e) => {
      state.preselectedProductText = e.currentTarget.dataset.model;
      closeProductModal();
      window.location.hash = "#contact";
    });
  }

  function closeProductModal() {
    const backdrop = document.getElementById("productModalBackdrop");
    backdrop.hidden = true;
    document.body.style.overflow = "";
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
      if (params.has("q")) state.filter.query = params.get("q") || "";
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
    if (!cv) return;
    const ctx = cv.getContext("2d");
    let t = 0;
    function tick() {
      if (!document.body.contains(cv) || state.route !== "home") {
        state.shaderRaf = null;
        return;
      }
      t += 0.016;
      const th = SHADER_THEMES[state.theme] || SHADER_THEMES.default;
      const w = cv.width, h = cv.height;

      if (state.theme === "halftone-cyan") {
        // Halftone Cyan Shader — Desaturated Calm Editorial Edition
        const baseGrad = ctx.createLinearGradient(0, 0, w, h);
        baseGrad.addColorStop(0, "#FFFFFF");
        baseGrad.addColorStop(0.55, "#F2F7FB");
        baseGrad.addColorStop(1, "#E6F0F8");
        ctx.fillStyle = baseGrad;
        ctx.fillRect(0, 0, w, h);

        // Muted dusty-rose blush in top-right quadrant
        const pinkGlow = ctx.createRadialGradient(w * 0.88, h * 0.14, 12, w * 0.88, h * 0.14, w * 0.34);
        pinkGlow.addColorStop(0, "rgba(201, 123, 158, 0.18)");
        pinkGlow.addColorStop(1, "rgba(201, 123, 158, 0)");
        ctx.fillStyle = pinkGlow;
        ctx.fillRect(0, 0, w, h);

        // Desaturated halftone wave field
        const step = 11;
        for (let y = 5; y < h; y += step) {
          for (let x = 5; x < w; x += step) {
            const nx = x / w;
            const ny = y / h;
            const wave = Math.sin(nx * 4.8 + ny * 3.6 - t * 1.1) * 0.5 +
                         Math.cos(nx * 2.5 - ny * 4.0 + t * 0.7) * 0.5;
            const streak = Math.exp(-Math.pow((ny - (0.36 + nx * 0.32)) * 4.5, 2));
            const density = Math.max(0, (wave * 0.45 + 0.55) * (0.28 + nx * 0.72) - streak * 0.75);
            if (density > 0.14) {
              const rad = Math.min(3.5, density * 3.6);
              ctx.fillStyle = density > 0.68 ? "rgba(36, 64, 107, 0.36)" : "rgba(76, 134, 156, 0.34)";
              ctx.beginPath();
              ctx.arc(x, y, rad, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        state.shaderRaf = requestAnimationFrame(tick);
        return;
      }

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
    if (!vp) return;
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

    // Subtle pointer-follow specular spotlight
    let rafPending = false;
    document.querySelectorAll(".product-card, .series-card, .industry-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
          card.style.setProperty("--my", (e.clientY - rect.top) + "px");
          rafPending = false;
        });
      });
    });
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
        const bLbl = document.getElementById("wipeBeforeLbl");
        const aLbl = document.getElementById("wipeAfterLbl");
        if (bImg) bImg.src = wc.before;
        if (aImg) aImg.src = wc.after;
        if (bLbl) bLbl.textContent = t(wc.beforeTag);
        if (aLbl) aLbl.textContent = t(wc.afterTag);
        document.querySelectorAll("[data-wipe-case]").forEach((b) => b.classList.toggle("is-active", b === btn));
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

    // Product detail modal triggers
    document.querySelectorAll("[data-open-product]").forEach((el) => {
      el.addEventListener("click", () => openProductModal(el.dataset.openProduct));
    });

    document.querySelectorAll("[data-open-code]").forEach((el) => {
      el.addEventListener("click", () => {
        const match = DATA.products.find((p) => p.code === el.dataset.openCode);
        if (match) openProductModal(match.id);
      });
    });

    // Products filter controls
    document.querySelectorAll("[data-filter-series]").forEach((btn) => {
      btn.addEventListener("click", () => {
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

    document.querySelectorAll("[data-filter-substrate]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter.substrate = btn.dataset.filterSubstrate;
        updateProductHash();
        render();
      });
    });

    const catSearch = document.getElementById("catalogSearchInput");
    if (catSearch) {
      catSearch.addEventListener("input", (e) => {
        state.filter.query = e.target.value;
        updateProductHash();
        // Re-render only grid & count to preserve input focus
        const filtered = getFilteredProducts();
        const countBar = document.querySelector(".catalog-result-bar strong");
        if (countBar) countBar.textContent = String(filtered.length);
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
            el.addEventListener("click", () => openProductModal(el.dataset.openProduct));
          });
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

    // Copy buttons
    document.querySelectorAll("[data-copy-text]").forEach((btn) => {
      btn.addEventListener("click", () => copyText(btn.dataset.copyText));
    });

    // Contact inquiry form
    const inquiryForm = document.getElementById("inquiryForm");
    if (inquiryForm) {
      inquiryForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("inqName").value.trim();
        const phone = document.getElementById("inqPhone").value.trim();
        const prod = document.getElementById("inqProduct").value || (state.lang === "zh" ? "待推荐选型" : "Need recommendation");
        const sub = document.getElementById("inqSubstrate").value;
        const msg = document.getElementById("inqMessage").value.trim() || "-";

        const summary = state.lang === "zh"
          ? `【优洁新材 · 技术选型与试样咨询】\n客户称呼/公司：${name}\n联系方式：${phone}\n意向产品：${prod}\n工件基材：${sub}\n工艺说明：${msg}\n技术/售后对接：范先生 (${DATA.contact.techContact.phone})\n业务/报价对接：刘小姐 (${DATA.contact.businessContact.phone})`
          : `[Youjie New Materials - Technical Inquiry]\nName / Company: ${name}\nContact: ${phone}\nInterested Product: ${prod}\nSubstrate: ${sub}\nProcess Notes: ${msg}\nTech/After-Sales: Mr. Fan (${DATA.contact.techContact.phone})\nBusiness/Quotes: Ms. Liu (${DATA.contact.businessContact.phone})`;

        document.getElementById("inquirySummaryPre").textContent = summary;
        document.getElementById("inquiryResultBox").classList.remove("is-hidden");
        copyText(summary);
      });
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
    history.replaceState(null, "", "#products");
    render();
  }

  /* ========================================================================
     Global Listeners Initialization
     ======================================================================== */
  function initGlobalEvents() {
    applyTheme(state.theme);

    // Scrolltide Theme Switcher
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(btn.dataset.setTheme);
      });
    });

    // Language toggle
    document.getElementById("langSwitchBtn").addEventListener("click", () => {
      state.lang = state.lang === "zh" ? "en" : "zh";
      state.sgsLang = state.lang;
      localStorage.setItem("youjie_lang", state.lang);
      render();
    });

    // Top bar inline search
    const searchWrap = document.getElementById("utilitySearchWrap");
    document.getElementById("searchToggleBtn").addEventListener("click", () => {
      searchWrap.classList.toggle("is-open");
      if (searchWrap.classList.contains("is-open")) {
        document.getElementById("utilitySearchInput").focus();
      }
    });

    document.getElementById("utilitySearchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = document.getElementById("utilitySearchInput").value.trim();
      state.filter.series = "all";
      state.filter.subSeries = "all";
      state.filter.substrate = "all";
      state.filter.starOnly = false;
      state.filter.query = q;
      window.location.hash = q ? `#products?q=${encodeURIComponent(q)}` : "#products";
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

    // Modal close handlers
    document.getElementById("modalCloseBtn").addEventListener("click", closeProductModal);
    document.getElementById("productModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "productModalBackdrop") closeProductModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeProductModal();
    });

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
