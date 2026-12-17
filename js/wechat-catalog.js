/**
 * 优洁新材 · 微信公众号独立 3D 翻页电子产品目录 (18P Yunzhan365 Style)
 */
(function () {
  "use strict";

  const DATA = window.YOUJIE_DATA;
  if (!DATA) return;

  let lang = localStorage.getItem("youjie_lang") === "en" ? "en" : "zh";
  let forceSingle = false; // Desktop toggle: false = realistic spread (covers single), true = wide single-page
  let cursor = 0; // Active left/single page index (0..17)
  let pulseProdId = "";
  let pages = [];
  let seriesPageRange = {};
  let soundEnabled = false;
  let audioCtx = null;
  let autoTimer = null;
  let zoomPct = 100;
  let drawerPinned = false;

  const SERIES_COLORS = {
    "degreasing-powder": "#1e3b68",
    "degreasing-liquid": "#0284c7",
    "functional": "#0f766e",
    "protective": "#1d4ed8",
    "paint-stripper": "#b45309",
    "auxiliary": "#334155"
  };

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function t(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] || obj.zh || obj.en || "";
  }

  function getSubstrateLabel(id) {
    const s = DATA.substrates.find((x) => x.id === id);
    return s ? t(s.name) : id;
  }

  function getSolutionForSeries(seriesId) {
    const map = {
      "degreasing-powder": "sol-steel",
      "degreasing-liquid": "sol-aluminum",
      "functional": "sol-zinc-copper",
      "protective": "sol-steel",
      "paint-stripper": "sol-stripping",
      "auxiliary": "sol-steel"
    };
    const solId = map[seriesId] || "sol-steel";
    return (DATA.solutions || []).find((x) => x.id === solId) || (DATA.solutions && DATA.solutions[0]);
  }

  function playFlipSound() {
    if (!soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const dur = 0.14;
      const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const env = Math.sin((i / data.length) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.22;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1600;
      filter.Q.value = 0.9;
      src.connect(filter);
      filter.connect(audioCtx.destination);
      src.start();
    } catch (_) {}
  }

  function buildPages() {
    const list = [];
    const range = {};

    list.push({ type: "cover", id: "cover", titleZh: "封面", titleEn: "Cover" });
    list.push({ type: "toc-left", id: "toc", titleZh: "目录 (01–03)", titleEn: "Contents (01–03)" });
    list.push({ type: "toc-right", id: "toc", titleZh: "目录 (04–06)", titleEn: "Contents (04–06)" });

    DATA.series.forEach((s) => {
      const prods = DATA.products.filter((p) => p.series === s.id);
      const start = list.length;
      const perPage = 4;
      for (let i = 0; i < prods.length; i += perPage) {
        const chunk = prods.slice(i, i + perPage);
        list.push({
          type: "series",
          id: s.id,
          seriesObj: s,
          chunk,
          subPage: Math.floor(i / perPage) + 1,
          totalSubPages: Math.ceil(prods.length / perPage),
          titleZh: `${s.code} ${s.shortName.zh}`,
          titleEn: `${s.code} ${s.shortName.en}`
        });
      }
      const end = list.length - 1;
      range[s.id] = { start, end };
    });

    list.push({ type: "cases", id: "cases", titleZh: "实拍案例与行业", titleEn: "Cases & Industries" });
    list.push({ type: "back", id: "back", titleZh: "SGS认证与联络", titleEn: "SGS & Contact" });

    pages = list;
    seriesPageRange = range;
  }

  function isDesktopViewport() {
    return window.innerWidth > 960;
  }

  function isSpreadViewFor(idx) {
    if (!isDesktopViewport() || forceSingle) return false;
    return idx > 0 && idx < pages.length - 1;
  }

  function alignCursor(idx) {
    const clamped = Math.max(0, Math.min(pages.length - 1, idx));
    if (!isDesktopViewport() || forceSingle) return clamped;
    if (clamped === 0 || clamped === pages.length - 1) return clamped;
    return clamped % 2 === 1 ? clamped : clamped - 1;
  }

  function nextCursorFrom(cur) {
    if (!isDesktopViewport() || forceSingle) return Math.min(pages.length - 1, cur + 1);
    if (cur === 0) return 1;
    if (cur + 2 < pages.length - 1) return cur + 2;
    return pages.length - 1;
  }

  function prevCursorFrom(cur) {
    if (!isDesktopViewport() || forceSingle) return Math.max(0, cur - 1);
    if (cur === pages.length - 1) return pages.length - 3; // 15 -> [P16, P17]
    if (cur <= 1) return 0;
    return cur - 2;
  }

  function findPageOfProduct(prodId) {
    return pages.findIndex((pg) => pg.chunk && pg.chunk.some((p) => p.id === prodId));
  }

  function renderTocSection(s) {
    const zh = lang === "zh";
    const prods = DATA.products.filter((p) => p.series === s.id);
    const stars = prods.filter((p) => p.isStar);
    const others = prods.filter((p) => !p.isStar);
    const ordered = [...stars, ...others];
    const r = seriesPageRange[s.id];
    const pSpan = r.start === r.end ? `P${String(r.start + 1).padStart(2, "0")}` : `P${String(r.start + 1).padStart(2, "0")}–P${String(r.end + 1).padStart(2, "0")}`;
    const barColor = SERIES_COLORS[s.id] || "#1e3b68";

    return `
      <div class="wx-toc-sec">
        <button type="button" class="wx-toc-sec-bar" style="background:${barColor};" data-wx-jump="${r.start}">
          <span>${esc(s.code)} ${esc(t(s.name))}（${prods.length}${zh ? "款" : ""}）</span>
          <span class="pg">${pSpan} →</span>
        </button>
        ${stars.length ? `<div class="wx-toc-subhead">★ ${zh ? "明星主推与全系列型号（点击直跳）" : "Flagships & All Models (Click to Jump)"}</div>` : ""}
        <div class="wx-toc-list">
          ${ordered.map((m) => {
            const pIdx = findPageOfProduct(m.id);
            const pStr = "P" + String(pIdx + 1).padStart(2, "0");
            return `
              <button type="button" class="wx-toc-row ${m.isStar ? "is-star" : ""}" data-wx-prod-jump="${esc(m.id)}">
                <span class="nm">${m.isStar ? "★ " : ""}${esc(m.code)} ${esc(t(m.name))}</span>
                <span class="pno">${pStr}</span>
              </button>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  function renderProductCard(prod, isPrint) {
    const zh = lang === "zh";
    const imgLoading = isPrint ? "" : ' loading="lazy"';
    const formLbl = prod.form === "powder" ? (zh ? "固体粉剂" : "Powder") : (zh ? "环保液剂" : "Liquid");
    return `
      <article class="wx-prod-card ${prod.isStar ? "is-star" : ""} ${pulseProdId === prod.id ? "is-pulse" : ""}" data-wx-open="${esc(prod.id)}" data-wx-pid="${esc(prod.id)}">
        <div class="wx-pc-media">
          <img src="${esc(prod.image)}" alt="${esc(prod.code)}"${imgLoading} />
          <span class="wx-pc-code">${esc(prod.code)}</span>
        </div>
        <div class="wx-pc-body">
          <div class="wx-pc-head">
            <strong>${esc(t(prod.name))}</strong>
            ${prod.isStar ? `<span class="wx-pc-tag is-star">★ ${zh ? "明星主力" : "Star"}</span>` : ""}
            ${prod.sgsReportNo ? `<span class="wx-pc-tag is-sgs">SGS RoHS</span>` : ""}
            <span class="wx-pc-tag">${formLbl}</span>
          </div>
          <p class="wx-pc-sum">${esc(t(prod.summary))}</p>
        </div>
        <div class="wx-pc-specs">
          <div><span>${zh ? "基材" : "Scope"}</span>${esc(t(prod.scope))}</div>
          <div><span>${zh ? "包装" : "Pack"}</span>${esc(t(prod.packaging))}</div>
          <div><span>${zh ? "工艺" : "Process"}</span>${esc(t(prod.processNote))}</div>
          <div><span>${zh ? "搭配" : "Pair"}</span>${esc(t(prod.pairing))}</div>
        </div>
      </article>
    `;
  }

  function renderGuideBox(seriesObj) {
    const zh = lang === "zh";
    const sol = getSolutionForSeries(seriesObj.id);
    if (!sol) return "";
    return `
      <div class="wx-guide-box">
        <h4>${esc(t(sol.title))}</h4>
        <p>${esc(t(sol.desc))}</p>
        <div class="wx-guide-steps">
          ${sol.steps.map((st) => `
            <div class="wx-guide-step">
              <strong>STEP ${esc(st.step)} · ${esc(t(st.title))}</strong>
              <span>${esc(st.codes.join(" / "))}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  function renderPageHtml(idx, isPrint) {
    const p = pages[idx];
    const zh = lang === "zh";
    if (!p) return "";
    const pNum = "P" + String(idx + 1).padStart(2, "0");

    if (p.type === "cover") {
      const stars = ["YJ-861", "YJ-865", "YJ-204", "YJ-102", "YJ-105"];
      return `
        <div class="wx-cover">
          <div>
            <div class="wx-cover-top">
              <div class="wx-cover-logo"><img src="assets/images/logo-mark-transparent.png" alt="优洁新材" /></div>
              <span style="font-family:ui-monospace,monospace;font-size:11px;color:#b2e7f2;font-weight:800;">EST. 2007 · EDITION 2026</span>
            </div>
            <h1>${zh ? "优洁新材<br/>2026 全系列产品电子目录" : "Youjie New Materials<br/>2026 Digital Product Catalog"}</h1>
            <p>${zh
              ? "源于2007年东莞洁高金属科技，2026焕新升级。收录除油粉、除油剂、功能性抛光脱膜、钝化保护剂、脱漆剂及皮膜助剂共6大系列47款成熟 YJ 工业配方。"
              : "Founded in 2007 and upgraded in 2026. Complete 47 YJ surface treatment formulations across 6 core series with process parameters and free trial support."}</p>
            <div class="wx-kpi-grid">
              <div class="wx-kpi"><strong>2007</strong><span>${zh ? "年始创" : "Est."}</span></div>
              <div class="wx-kpi"><strong>6</strong><span>${zh ? "大系列" : "Series"}</span></div>
              <div class="wx-kpi"><strong>47</strong><span>${zh ? "款配方" : "Models"}</span></div>
              <div class="wx-kpi"><strong>RoHS</strong><span>${zh ? "SGS合规" : "Compliant"}</span></div>
            </div>
          </div>

          <div class="wx-cover-photo">
            <img src="assets/images/company-warehouse.jpg" alt="${zh ? "常平现货仓储中心" : "Finished Goods Storage"}" />
            <div class="wx-cover-photo-cap">
              <span>${zh ? "常平标准化现货仓储 · 稳定交付" : "Changping Storage · Steady Dispatch"}</span>
              <strong>6 SERIES · 47 YJ</strong>
            </div>
          </div>

          <div class="wx-cover-stars">
            <span style="font-size:11px;color:#aee2ee;font-weight:700;">${zh ? "明星主推：" : "Flagships:"}</span>
            ${stars.map((code) => {
              const prod = DATA.products.find((x) => x.code === code);
              return isPrint
                ? `<span class="wx-cover-star-btn">★ ${esc(code)}</span>`
                : `<button type="button" class="wx-cover-star-btn" data-wx-prod-jump="${esc(prod ? prod.id : "")}">★ ${esc(code)}</button>`;
            }).join("")}
          </div>

          <div class="wx-cover-cta-row">
            ${isPrint
              ? `<span style="font-size:11.5px;color:#bfe4f2;font-weight:700;">${esc(t(DATA.company.tagline))}</span>`
              : `<button type="button" class="wx-cover-open-btn" data-wx-jump="1">${zh ? "点击翻开目录 →" : "Open Contents →"}</button>`}
            <span style="font-size:11px;color:#d6ebf6;">${zh ? "范先生" : "Mr. Fan"} 15899949515 · ${zh ? "刘小姐" : "Ms. Liu"} 13929218579</span>
          </div>
        </div>
      `;
    }

    if (p.type === "toc-left") {
      return `
        <div>
          <div class="wx-toc-banner">
            <h2>${zh ? "目录" : "CONTENTS"}</h2>
            <span>CONTENTS · ${zh ? "01–03 系列精准索引（点击型号直跳）" : "SERIES 01–03 (CLICK ANY MODEL)"}</span>
          </div>
          <div class="wx-toc-columns">
            ${DATA.series.slice(0, 3).map(renderTocSection).join("")}
          </div>
        </div>
        <div class="wx-leaf-foot">
          <span>${zh ? "点击任意型号直接翻至对应参数页" : "Tap any model to flip directly to its page"}</span>
          <span>${pNum} / 18</span>
        </div>
      `;
    }

    if (p.type === "toc-right") {
      return `
        <div>
          <div class="wx-toc-banner">
            <h2>${zh ? "目录 · 续" : "INDEX CONT."}</h2>
            <span>CONTENTS · ${zh ? "04–06 系列 & 金属基材速查" : "SERIES 04–06 & SUBSTRATES"}</span>
          </div>
          <div class="wx-toc-columns">
            ${DATA.series.slice(3, 6).map(renderTocSection).join("")}
            <div class="wx-toc-substrate-box">
              <strong>${zh ? "按工件金属基材快速检索（点选即搜）：" : "Quick Search by Metal Substrate:"}</strong>
              <div class="wx-toc-sub-chips">
                ${DATA.substrates.map((sb) => `
                  <button type="button" class="wx-toc-sub-chip" data-wx-sub-search="${esc(t(sb.name))}">${esc(t(sb.name))}</button>
                `).join("")}
              </div>
            </div>
          </div>
        </div>
        <div class="wx-leaf-foot">
          <span>SGS EU RoHS 2.0 (CANEC26007921701)</span>
          <span>${pNum} / 18</span>
        </div>
      `;
    }

    if (p.type === "cases") {
      return `
        <div>
          <div class="wx-leaf-head">
            <div>
              <h2>${zh ? "产线实拍清洗对比案例" : "Real Production Cleaning Comparisons"}</h2>
              <div class="wx-leaf-sub">${zh ? "真实工件前处理对比 · 欢迎寄件免费试样实测" : "Before & after production comparison results"}</div>
            </div>
            <span class="wx-leaf-badge">CASES</span>
          </div>
          <div class="wx-cases-grid">
            ${DATA.effectCases.map((c) => `
              <div class="wx-case-card">
                <img src="${esc(c.image)}" alt="${esc(t(c.title))}" />
                <div>
                  <strong>${esc(t(c.badge))} · ${esc(t(c.title))}</strong>
                  <p>${esc(t(c.desc))}</p>
                </div>
              </div>
            `).join("")}
          </div>
          <div class="wx-ind-strip">
            <strong>${zh ? "广泛服务行业与核心应用" : "Key Served Industries"}</strong>
            <div class="wx-ind-tags">
              ${DATA.industries.map((ind) => `<span>${esc(t(ind.name))}</span>`).join("")}
            </div>
          </div>
        </div>
        <div class="wx-leaf-foot">
          <span>${zh ? "2007 洁高金属科技 → 2026 优洁新材稳健升级" : "Est. 2007 → Upgraded 2026"}</span>
          <span>${pNum} / 18</span>
        </div>
      `;
    }

    if (p.type === "back") {
      const sgs = DATA.certifications.sgsRoHS;
      return `
        <div class="wx-back-wrap">
          <div class="wx-leaf-head">
            <div>
              <h2>${zh ? "SGS 环保合规 · 售后保障与联络" : "SGS Compliance · Service & Contact"}</h2>
              <div class="wx-leaf-sub">${esc(t(DATA.company.name))}</div>
            </div>
            <span class="wx-leaf-badge">BACK COVER</span>
          </div>

          <div class="wx-sgs-box">
            <strong>✓ ${zh ? "SGS EU RoHS 2.0 十项全部符合欧标 (Compliant)" : "SGS EU RoHS 2.0 Compliant (10/10 Pass)"}</strong>
            <span>${zh
              ? `报告编号：${esc(sgs.reportNo)} · 核验码：${esc(sgs.verifyCode)} · 9项未检出(ND)，六价铬 25 mg/kg 远低于 1000 mg/kg 限值`
              : `Report: ${esc(sgs.reportNo)} · Verify: ${esc(sgs.verifyCode)} · 9 ND, Cr(VI) 25 mg/kg (< 1000 mg/kg limit)`}</span>
          </div>

          <div class="wx-pillars">
            ${DATA.afterSales.pillars.map((pl) => `
              <div class="wx-pillar">
                <strong>${esc(pl.num)} · ${esc(t(pl.title))}</strong>
                <p>${esc(t(pl.desc))}</p>
              </div>
            `).join("")}
          </div>

          <div class="wx-contact-cards">
            <a href="tel:15899949515" class="wx-contact-card">
              <small>${zh ? "技术选型 / 售后支持（随叫随到）" : "Tech & After-Sales (On Call)"}</small>
              <strong>${zh ? "范先生" : "Mr. Fan"} · 15899949515</strong>
            </a>
            <a href="tel:13929218579" class="wx-contact-card" style="border-left-color:#1b7285;">
              <small>${zh ? "整体业务 / 商务报价对接" : "Business & Quotes"}</small>
              <strong>${zh ? "刘小姐" : "Ms. Liu"} · 13929218579</strong>
            </a>
          </div>

          <div class="wx-back-footer-box">
            <div>
              <strong>${zh ? "公司地址：" : "Address: "}</strong>${esc(t(DATA.company.address))}<br/>
              <strong>${zh ? "企业宗旨：" : "Tenet: "}</strong>${esc(t(DATA.company.tagline))}<br/>
              ${!isPrint ? `<a href="index.html" style="display:inline-block;margin-top:5px;color:#1e3b68;font-weight:800;">${zh ? "访问优洁官方网站首页 →" : "Visit Official Website →"}</a>` : ""}
            </div>
            <div class="wx-back-qrs">
              <figure>
                <img src="assets/images/qr-wechat-catalog.png" alt="公众号目录二维码" />
                <figcaption>${zh ? "公众号3D目录" : "3D Catalog"}</figcaption>
              </figure>
              <figure>
                <img src="assets/images/qr-brochure.png" alt="18P画册二维码" />
                <figcaption>${zh ? "18P电子画册" : "18P Brochure"}</figcaption>
              </figure>
            </div>
          </div>

          <div class="wx-leaf-foot">
            <a href="ecard.html" style="color:#1e3b68;font-weight:800;text-decoration:none;">${zh ? "打开手机电子名片 →" : "Open E-Card →"}</a>
            <span>${pNum} / 18</span>
          </div>
        </div>
      `;
    }

    // Series Product Page (1 product per row)
    const s = p.seriesObj;
    const needsGuide = p.chunk.length < 4;
    const modelsList = p.chunk.map((x) => x.code).join(" · ");
    return `
      <div style="display:flex;flex-direction:column;flex:1;min-height:0;">
        <div class="wx-leaf-head">
          <div>
            <h2>${esc(s.code)} ${esc(t(s.name))}</h2>
            <div class="wx-leaf-sub">${esc(t(s.desc))} · <strong>${esc(modelsList)}</strong></div>
          </div>
          <span class="wx-leaf-badge">${p.subPage}/${p.totalSubPages}</span>
        </div>
        <div class="wx-prod-list">
          ${p.chunk.map((prod) => renderProductCard(prod, isPrint)).join("")}
        </div>
        ${needsGuide ? renderGuideBox(s) : ""}
      </div>
      <div class="wx-leaf-foot">
        <span>${zh ? "点击任意产品卡可查完整参数 · 技术范先生 15899949515" : "Tap card for full specs · Tech 15899949515"}</span>
        <span>${pNum} / 18</span>
      </div>
    `;
  }

  function triggerFlipAnim(dir) {
    const ov = document.getElementById("wxFlipOverlay");
    if (!ov || !dir) return;
    ov.className = "wx-flip-overlay";
    void ov.offsetWidth;
    ov.classList.add(dir === "next" ? "flip-next" : "flip-prev");
    playFlipSound();
  }

  function syncUiTexts() {
    const zh = lang === "zh";
    document.documentElement.lang = zh ? "zh-CN" : "en";
    document.title = zh
      ? "优洁新材 · 2026全系列产品电子目录（6大系列 · 47款）"
      : "Youjie New Materials · 2026 Digital Product Catalog (47 Models)";
    document.getElementById("wxTopTitle").textContent = zh ? "2026 产品电子目录" : "2026 Digital Catalog";
    document.getElementById("wxGoTocBtn").textContent = zh ? "📑 目录" : "📑 Contents";
    document.getElementById("wxLangBtn").textContent = zh ? "EN" : "中文";
    document.getElementById("wxHomeLink").textContent = zh ? "优洁官网 ↗" : "Website ↗";
    document.getElementById("wxTopSearchInput").placeholder = zh ? "搜索型号/基材/工艺（如 YJ-206 / 钝化）" : "Search model or substrate...";
    document.getElementById("wxSdTitle").textContent = zh ? "搜索" : "Search";
    document.getElementById("wxDrawerSearchInput").placeholder = zh ? "输入型号、油污或金属基材…" : "Keyword, model, substrate...";
    document.getElementById("wxDrawerSearchBtn").textContent = zh ? "搜索" : "Go";
    document.getElementById("wxSdShowThumbsLbl").textContent = zh ? "显示型号配图提示" : "Show product thumbnails";
    document.getElementById("wxLblZoom").textContent = zh ? "放大" : "Zoom";
    document.getElementById("wxLblThumb").textContent = zh ? "缩略图" : "Pages";
    document.getElementById("wxLblAuto").textContent = autoTimer ? (zh ? "停止翻页" : "Stop") : (zh ? "自动翻页" : "Auto");
    document.getElementById("wxLblMode").textContent = forceSingle ? (zh ? "双页对开" : "Spread") : (zh ? "单页阅读" : "Single");
    document.getElementById("wxLblSound").textContent = soundEnabled ? (zh ? "关闭声音" : "Mute") : (zh ? "打开声音" : "Sound");
    document.getElementById("wxLblShare").textContent = zh ? "公众号分享" : "Share";
    document.getElementById("wxLblFull").textContent = document.fullscreenElement ? (zh ? "退出全屏" : "Exit") : (zh ? "全屏" : "Full");
    document.getElementById("wxTbHeadLabel").textContent = zh ? "全册页面缩略导航（点击直达）" : "All Spreads (Click to Jump)";
  }

  function renderThumbStrip() {
    const strip = document.getElementById("wxThumbStrip");
    if (!strip) return;
    const zh = lang === "zh";
    const items = [];

    // Spread pairs on desktop or individual thumbnails
    const spreadGroups = [[0]];
    for (let i = 1; i < pages.length - 1; i += 2) {
      spreadGroups.push([i, i + 1]);
    }
    spreadGroups.push([pages.length - 1]);

    spreadGroups.forEach((grp) => {
      const pLabel = grp.length === 1 ? `P${String(grp[0] + 1).padStart(2, "0")}` : `P${String(grp[0] + 1).padStart(2, "0")}–P${String(grp[1] + 1).padStart(2, "0")}`;
      const pgA = pages[grp[0]];
      const pgB = grp[1] !== undefined ? pages[grp[1]] : null;
      const title = grp.length === 1
        ? (zh ? pgA.titleZh : pgA.titleEn)
        : (pgA.id === pgB?.id ? (zh ? pgA.titleZh : pgA.titleEn) : `${zh ? pgA.titleZh : pgA.titleEn} / ${zh ? pgB.titleZh : pgB.titleEn}`);
      const sub = pgA.chunk ? pgA.chunk.map((x) => x.code).join("·") : "";
      const isAct = grp.includes(cursor);
      items.push(`
        <button type="button" class="wx-tb-item ${isAct ? "is-active" : ""}" data-wx-thumb-go="${grp[0]}">
          <span class="p">${pLabel}</span>
          <strong>${esc(title)}</strong>
          <small>${esc(sub || (zh ? "优洁新材 2026" : "Youjie 2026"))}</small>
        </button>
      `);
    });

    strip.innerHTML = items.join("");
    strip.querySelectorAll("[data-wx-thumb-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        jumpToPage(Number(btn.dataset.wxThumbGo));
        document.getElementById("wxThumbBar").hidden = true;
      });
    });
  }

  function renderBook(direction) {
    if (direction) triggerFlipAnim(direction);
    cursor = alignCursor(cursor);

    const spreadMode = isSpreadViewFor(cursor);
    const singleWide = isDesktopViewport() && forceSingle && cursor > 0 && cursor < pages.length - 1;
    const isCoverSingle = !spreadMode && !singleWide;

    const vp = document.getElementById("wxBookViewport");
    const spreadEl = document.getElementById("wxBookSpread");
    vp.classList.toggle("is-single-book", isCoverSingle && isDesktopViewport());
    vp.classList.toggle("is-single-wide", singleWide);
    spreadEl.classList.toggle("is-cover-single", isCoverSingle);
    spreadEl.classList.toggle("is-single-wide", singleWide);

    document.getElementById("wxLeafLeft").innerHTML = renderPageHtml(cursor, false);
    if (spreadMode && cursor + 1 < pages.length) {
      document.getElementById("wxLeafRight").innerHTML = renderPageHtml(cursor + 1, false);
    } else {
      document.getElementById("wxLeafRight").innerHTML = "";
    }

    const pageInput = document.getElementById("wxPageInput");
    pageInput.value = spreadMode ? `${cursor + 1}-${cursor + 2}` : `${cursor + 1}`;
    document.getElementById("wxPageTotalSpan").textContent = `/ ${pages.length}`;

    const mobSel = document.getElementById("wxMobPageSelect");
    if (mobSel) {
      mobSel.innerHTML = pages.map((pg, idx) => {
        const lbl = `P${String(idx + 1).padStart(2, "0")} ${lang === "zh" ? pg.titleZh : pg.titleEn}`;
        return `<option value="${idx}" ${idx === cursor ? "selected" : ""}>${esc(lbl)}</option>`;
      }).join("");
    }

    const atStart = cursor <= 0;
    const atEnd = spreadMode ? cursor + 1 >= pages.length - 1 : cursor >= pages.length - 1;
    ["wxSidePrev", "wxBotPrevBtn", "wxBotFirstBtn", "wxCornerFirst", "wxMobPrev"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.disabled = atStart;
    });
    ["wxSideNext", "wxBotNextBtn", "wxBotLastBtn", "wxCornerLast", "wxMobNext"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.disabled = atEnd;
    });

    renderThumbStrip();
    bindLeafInteractions();
  }

  function jumpToPage(idx) {
    const nextIdx = alignCursor(idx);
    const dir = nextIdx > cursor ? "next" : nextIdx < cursor ? "prev" : null;
    cursor = nextIdx;
    renderBook(dir);
  }

  function jumpToProduct(prodId, openModalToo) {
    const idx = findPageOfProduct(prodId);
    if (idx === -1) return;
    pulseProdId = prodId;
    jumpToPage(idx);
    requestAnimationFrame(() => {
      const el = document.querySelector(`[data-wx-pid="${prodId}"]`);
      if (el) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    if (openModalToo) openProductModal(prodId);
  }

  function openProductModal(prodId) {
    const p = DATA.products.find((x) => x.id === prodId);
    if (!p) return;
    const zh = lang === "zh";
    const s = DATA.series.find((x) => x.id === p.series);
    const feats = (p.features && p.features[lang]) || [];
    document.getElementById("wxProdModalBody").innerHTML = `
      <div style="display:flex;gap:14px;align-items:center;border-bottom:1px solid #dbe4ee;padding-bottom:12px;margin-bottom:12px;">
        <img src="${esc(p.image)}" alt="${esc(p.code)}" style="width:82px;height:88px;object-fit:contain;border:1px solid #e4ecf4;border-radius:10px;padding:4px;" />
        <div>
          <span style="font-family:ui-monospace,monospace;background:#1e3b68;color:#fff;padding:2px 8px;border-radius:5px;font-weight:900;font-size:13px;">${esc(p.code)}</span>
          ${p.isStar ? `<span style="background:#faedf3;color:#9e4770;padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:800;margin-left:5px;">★ ${zh ? "明星主力" : "Flagship"}</span>` : ""}
          <h2 style="margin:6px 0 3px;font-size:19px;color:#0f2136;">${esc(t(p.name))}</h2>
          <div style="font-size:12.5px;color:#556b82;">${esc(s.code)} ${esc(t(s.name))} · ${esc(zh ? p.name.en : p.name.zh)}</div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;font-size:13.8px;color:#2b415a;line-height:1.6;">
        <div><strong>${zh ? "功能说明：" : "Summary: "}</strong>${esc(t(p.summary))}</div>
        ${feats.length ? `<div><strong>${zh ? "核心优势：" : "Features: "}</strong><ul style="margin:4px 0 0;padding-left:18px;">${feats.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div>` : ""}
        <div><strong>${zh ? "适用基材：" : "Scope: "}</strong>${esc(t(p.scope))}（${p.substrates.map(getSubstrateLabel).join(" / ")}）</div>
        <div><strong>${zh ? "工艺参考：" : "Process: "}</strong>${esc(t(p.processNote))}</div>
        <div><strong>${zh ? "协同搭配：" : "Pairing: "}</strong>${esc(t(p.pairing))}</div>
        <div><strong>${zh ? "包装规格：" : "Pack: "}</strong>${esc(t(p.packaging))}</div>
        ${p.sgsReportNo ? `<div><strong>${zh ? "环保检测：" : "SGS RoHS: "}</strong>${zh ? `SGS EU RoHS 2.0 合规（${esc(p.sgsReportNo)}）` : `SGS EU RoHS 2.0 Compliant (${esc(p.sgsReportNo)})`}</div>` : ""}
      </div>
      <div style="margin-top:14px;padding-top:12px;border-top:1px solid #dbe4ee;display:flex;gap:8px;flex-wrap:wrap;">
        <a href="tel:15899949515" style="flex:1;min-width:150px;text-align:center;text-decoration:none;background:#1e3b68;color:#fff;padding:9px 10px;border-radius:9px;font-weight:800;font-size:12.5px;">${zh ? "技术试样 · 范先生" : "Tech · Mr. Fan"} 15899949515</a>
        <a href="tel:13929218579" style="flex:1;min-width:150px;text-align:center;text-decoration:none;background:#1b7285;color:#fff;padding:9px 10px;border-radius:9px;font-weight:800;font-size:12.5px;">${zh ? "商务报价 · 刘小姐" : "Sales · Ms. Liu"} 13929218579</a>
        <button type="button" id="wxCopyInquiryBtn" style="flex:1;min-width:130px;border:1px solid #cbd6e2;background:#f4f8fb;color:#0f2136;padding:9px 10px;border-radius:9px;font-weight:800;font-size:12.5px;cursor:pointer;">${zh ? "📋 复制型号咨询" : "📋 Copy Inquiry"}</button>
      </div>
    `;
    const cbtn = document.getElementById("wxCopyInquiryBtn");
    if (cbtn) {
      cbtn.addEventListener("click", () => {
        const txt = `【优洁新材公众号目录咨询】型号：${p.code} ${p.name.zh}（${p.scope.zh} / ${p.packaging.zh}）｜技术范先生：15899949515｜业务刘小姐：13929218579`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() => { cbtn.textContent = zh ? "✓ 已复制" : "✓ Copied"; }).catch(() => {});
        }
      });
    }
    document.getElementById("wxProdModalBackdrop").hidden = false;
  }

  function openShareModal() {
    const zh = lang === "zh";
    const liveUrl = "https://1234yoyo-debug.github.io/123/wechat-catalog.html";
    document.getElementById("wxShareModalBody").innerHTML = `
      <h2 style="margin:0 0 6px;font-size:18px;color:#0f2136;">${zh ? "微信公众号发布与微信分享" : "WeChat Official Account Publishing"}</h2>
      <p style="margin:0 0 12px;font-size:12.5px;color:#556b82;line-height:1.5;">${zh
        ? "本页为独立全屏 3D 翻页版本，无任何第三方广告水印。微信内打开直达封面翻页，也可一键返回优洁官网。"
        : "Standalone ad-free 3D flipbook edition built for WeChat Official Account menus, articles, and direct WeChat sharing."}</p>
      <div style="display:flex;gap:14px;align-items:center;background:#f4f8fb;border:1px solid #dbe4ee;border-radius:12px;padding:12px;margin-bottom:12px;flex-wrap:wrap;">
        <img src="assets/images/qr-wechat-catalog.png" alt="公众号目录二维码" style="width:108px;height:108px;border-radius:8px;border:1px solid #cbd6e2;background:#fff;padding:3px;" />
        <div style="flex:1;min-width:200px;">
          <strong style="font-size:13px;color:#1e3b68;display:block;margin-bottom:4px;">${zh ? "公众号直达链接（复制贴入菜单 / 阅读原文）：" : "Direct URL for WeChat OA Menu / Article:"}</strong>
          <div style="display:flex;gap:6px;margin-bottom:8px;">
            <input type="text" readonly value="${liveUrl}" style="flex:1;min-width:0;border:1px solid #cbd6e2;border-radius:6px;padding:5px 8px;font-size:11.5px;font-family:ui-monospace,monospace;" />
            <button type="button" id="wxCopyUrlBtn" style="border:0;background:#1e3b68;color:#fff;padding:5px 11px;border-radius:6px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;">${zh ? "复制链接" : "Copy"}</button>
          </div>
          <button type="button" id="wxDownloadPosterBtn" style="border:0;background:#1b7285;color:#fff;padding:6px 12px;border-radius:7px;font-size:12px;font-weight:700;cursor:pointer;">🖼 ${zh ? "下载公众号文章引导海报 (PNG)" : "Download Guide Poster"}</button>
        </div>
      </div>
      <div style="background:#f8fbfe;border:1px solid #e1ebf3;border-radius:10px;padding:10px 12px;font-size:12px;color:#2b415a;line-height:1.58;">
        <strong style="color:#0f2136;display:block;margin-bottom:4px;">${zh ? "放到微信公众号的 3 种常用方式：" : "3 Ways to Publish in WeChat OA:"}</strong>
        <div>1. <strong>${zh ? "公众号底部菜单" : "Menu Button"}：</strong>${zh ? "在公众号后台「自定义菜单 → 跳转网页」粘贴上方直达链接，客户一点菜单直接翻页。" : "Set menu action to Open Webpage with the URL above."}</div>
        <div>2. <strong>${zh ? "公众号推文「阅读原文」" : "Article Read More"}：</strong>${zh ? "发布新产品推送时勾选「阅读原文」填入此链接，并在文末放上方二维码图片。" : "Attach this URL to Read Original & place the QR image in the article."}</div>
        <div>3. <strong>${zh ? "私聊发大卡片（去广告）" : "Rich Chat Card"}：</strong>${zh ? "在公众号推送后再转发到微信群/客户，或配置外链卡片指向此链接，即可显示《优洁新材 2026产品电子目录》卡片。" : "Share via your OA post or custom card pointing to this URL."}</div>
      </div>
    `;
    document.getElementById("wxCopyUrlBtn").addEventListener("click", (e) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(liveUrl).then(() => { e.target.textContent = zh ? "✓ 已复制" : "✓ Copied"; }).catch(() => {});
      }
    });
    document.getElementById("wxDownloadPosterBtn").addEventListener("click", downloadWechatGuidePoster);
    document.getElementById("wxShareModalBackdrop").hidden = false;
  }

  function downloadWechatGuidePoster() {
    const c = document.createElement("canvas");
    c.width = 800; c.height = 1120;
    const ctx = c.getContext("2d");
    const bg = ctx.createLinearGradient(0, 0, 800, 1120);
    bg.addColorStop(0, "#10203a"); bg.addColorStop(0.55, "#1e3b68"); bg.addColorStop(1, "#1b7285");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 800, 1120);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.roundRect(42, 48, 716, 1024, 24); ctx.fill();
    ctx.fillStyle = "#38a3b8"; ctx.fillRect(42, 48, 716, 12);

    const loadImg = (src) => new Promise((res) => {
      const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src;
    });
    Promise.all([loadImg("assets/images/logo-mark-transparent.png"), loadImg("assets/images/qr-wechat-catalog.png")]).then(([logoImg, qrImg]) => {
      if (logoImg) ctx.drawImage(logoImg, 84, 92, 118, 60);
      ctx.fillStyle = "#10203a"; ctx.font = "bold 34px Microsoft YaHei, PingFang SC, sans-serif";
      ctx.fillText("2026 产品电子目录 (3D翻页版)", 224, 130);
      ctx.fillStyle = "#1b7285"; ctx.font = "bold 20px Microsoft YaHei, sans-serif";
      ctx.fillText("优洁（东莞）新材料技术有限公司 · 始创于2007", 84, 198);

      const rows = [
        "01 除油粉系列（8款）· YJ-861 / YJ-865 强力脱脂",
        "02 除油剂系列（10款）· YJ-206 ADC12三合一",
        "03 功能性系列（8款）· 抛光 / 脱膜 / 拉白",
        "04 保护剂系列（10款）· 皮膜 / 蓝本钝化防锈",
        "05 脱漆剂系列（8款）· YJ-102 / YJ-105 电泳专脱",
        "06 辅助性系列（3款）· 表调 / 促进 / 防锈"
      ];
      rows.forEach((r, i) => {
        const y = 246 + i * 72;
        ctx.fillStyle = "#f4f8fb"; ctx.beginPath(); ctx.roundRect(84, y, 632, 56, 12); ctx.fill();
        ctx.fillStyle = "#1e3b68"; ctx.fillRect(84, y, 8, 56);
        ctx.fillStyle = "#0f2136"; ctx.font = "bold 22px Microsoft YaHei, sans-serif";
        ctx.fillText(r, 114, y + 35);
      });

      ctx.fillStyle = "#eaf6f3"; ctx.beginPath(); ctx.roundRect(84, 694, 632, 74, 12); ctx.fill();
      ctx.fillStyle = "#16655b"; ctx.font = "bold 21px Microsoft YaHei, sans-serif";
      ctx.fillText("✓ SGS EU RoHS 2.0 十项全部符合欧标 (Compliant)", 110, 726);
      ctx.font = "17px Microsoft YaHei, sans-serif";
      ctx.fillText("9项未检出(ND)，六价铬 25 mg/kg 远低于 1000 mg/kg 限值", 110, 754);

      ctx.fillStyle = "#10203a"; ctx.font = "bold 27px Microsoft YaHei, sans-serif";
      ctx.fillText("技术售后：范先生 158 9994 9515", 84, 856);
      ctx.fillText("整体业务：刘小姐 139 2921 8579", 84, 904);
      ctx.fillStyle = "#556b82"; ctx.font = "17px Microsoft YaHei, sans-serif";
      ctx.fillText("长按识别二维码，直达 3D 翻页全系列产品目录", 84, 956);

      if (qrImg) {
        ctx.fillStyle = "#f4f8fb"; ctx.beginPath(); ctx.roundRect(546, 816, 170, 206, 12); ctx.fill();
        ctx.drawImage(qrImg, 559, 828, 144, 144);
        ctx.fillStyle = "#1e3b68"; ctx.font = "bold 14px Microsoft YaHei, sans-serif";
        ctx.fillText("扫码翻阅3D目录", 574, 1002);
      }
      const a = document.createElement("a");
      a.download = "优洁新材-2026公众号3D目录引导海报.png";
      a.href = c.toDataURL("image/png");
      a.click();
    });
  }

  function highlightMatch(text, query) {
    const safe = esc(text);
    if (!query) return safe;
    const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
    return safe.replace(re, "<mark>$1</mark>");
  }

  function runFullTextSearch(rawQuery) {
    const drawer = document.getElementById("wxSearchDrawer");
    drawer.hidden = false;
    const q = (rawQuery || "").trim();
    document.getElementById("wxDrawerSearchInput").value = q;
    const statusEl = document.getElementById("wxSdStatus");
    const resEl = document.getElementById("wxSdResults");
    const showThumbs = document.getElementById("wxSdShowThumbs").checked;
    const zh = lang === "zh";

    if (!q) {
      statusEl.textContent = zh ? "请输入型号（如 YJ-206）、金属基材或工艺关键词" : "Enter model code, substrate, or process keyword";
      resEl.innerHTML = "";
      return;
    }

    const ql = q.toLowerCase();
    const hits = [];
    DATA.products.forEach((p) => {
      const subNames = p.substrates.map(getSubstrateLabel).join(" ");
      const hay = [
        p.code,
        p.name.zh,
        p.name.en,
        p.scope.zh,
        p.scope.en,
        p.summary.zh,
        p.summary.en,
        p.processNote.zh,
        p.pairing.zh,
        subNames,
        ...(p.features?.zh || [])
      ].join(" | ");
      if (hay.toLowerCase().includes(ql)) {
        const pIdx = findPageOfProduct(p.id);
        hits.push({ p, pIdx, subNames });
      }
    });

    statusEl.textContent = zh ? `共找到 ${hits.length} 处匹配` : `${hits.length} results found`;
    if (!hits.length) {
      resEl.innerHTML = `<div style="padding:14px;text-align:center;color:#9eb6ca;font-size:12px;">${zh ? "未找到匹配型号，试试搜索 YJ-861 / 压铸铝 / 脱漆" : "No matches found"}</div>`;
      return;
    }

    resEl.innerHTML = hits.map(({ p, pIdx }) => {
      const pTag = `${zh ? "页" : "P"}: P${String(pIdx + 1).padStart(2, "0")}`;
      const snippet = `${t(p.name)} · ${t(p.scope)} · ${t(p.processNote)}`;
      return `
        <button type="button" class="wx-sd-hit" data-wx-hit-prod="${esc(p.id)}">
          ${showThumbs ? `<img src="${esc(p.image)}" alt="${esc(p.code)}" class="wx-sd-hit-img" />` : ""}
          <div class="wx-sd-hit-meta">
            <div class="wx-sd-hit-top">
              <strong>${highlightMatch(p.code, q)}</strong>
              <span>${pTag}</span>
            </div>
            <p>${highlightMatch(snippet, q)}</p>
          </div>
        </button>
      `;
    }).join("");

    resEl.querySelectorAll("[data-wx-hit-prod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        jumpToProduct(btn.dataset.wxHitProd, false);
        if (!drawerPinned && window.innerWidth <= 960) drawer.hidden = true;
      });
    });
  }

  function bindLeafInteractions() {
    document.querySelectorAll("[data-wx-jump]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        pulseProdId = "";
        jumpToPage(Number(el.dataset.wxJump));
      });
    });
    document.querySelectorAll("[data-wx-prod-jump]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        jumpToProduct(el.dataset.wxProdJump, false);
      });
    });
    document.querySelectorAll("[data-wx-sub-search]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        runFullTextSearch(el.dataset.wxSubSearch);
      });
    });
    document.querySelectorAll("[data-wx-open]").forEach((card) => {
      card.addEventListener("click", () => openProductModal(card.dataset.wxOpen));
    });
  }

  function renderPrintSheets() {
    const container = document.getElementById("wxPrintAll");
    if (!container) return;
    container.innerHTML = pages.map((_, idx) => `<article class="wx-print-sheet">${renderPageHtml(idx, true)}</article>`).join("");
  }

  function setZoom(nextPct) {
    zoomPct = Math.max(100, Math.min(200, nextPct));
    document.getElementById("wxZoomCanvas").style.transform = `scale(${(zoomPct / 100).toFixed(2)})`;
    document.getElementById("wxZoomSlider").value = String(zoomPct);
    document.getElementById("wxZoomBadge").textContent = `${(zoomPct / 100).toFixed(1)}x`;
  }

  function initDragDrawer() {
    const drawer = document.getElementById("wxSearchDrawer");
    const handle = document.getElementById("wxSearchDragHandle");
    if (!drawer || !handle) return;
    let dragging = false, sx = 0, sy = 0, ox = 16, oy = 56;
    handle.addEventListener("mousedown", (e) => {
      if (e.target.closest("button")) return;
      dragging = true;
      sx = e.clientX - ox;
      sy = e.clientY - oy;
    });
    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      ox = Math.max(8, Math.min(window.innerWidth - 280, e.clientX - sx));
      oy = Math.max(50, Math.min(window.innerHeight - 160, e.clientY - sy));
      drawer.style.left = `${ox}px`;
      drawer.style.top = `${oy}px`;
    });
    window.addEventListener("mouseup", () => { dragging = false; });
  }

  function applyHash() {
    const h = window.location.hash || "";
    if (!h) return;
    const cm = h.match(/code=([^&]+)/i);
    if (cm) {
      const code = decodeURIComponent(cm[1]).trim().toLowerCase();
      const hit = DATA.products.find((p) => p.code.toLowerCase() === code || p.id.toLowerCase() === code);
      if (hit) { jumpToProduct(hit.id, true); return; }
    }
    const pm = h.match(/page=(\d+)/i);
    if (pm) {
      jumpToPage(Math.max(0, Number(pm[1]) - 1));
    }
  }

  function init() {
    buildPages();
    syncUiTexts();
    renderBook();
    renderPrintSheets();
    initDragDrawer();

    const goNext = () => {
      const target = nextCursorFrom(cursor);
      if (target !== cursor) { pulseProdId = ""; cursor = target; renderBook("next"); }
    };
    const goPrev = () => {
      const target = prevCursorFrom(cursor);
      if (target !== cursor) { pulseProdId = ""; cursor = target; renderBook("prev"); }
    };

    ["wxSideNext", "wxBotNextBtn", "wxMobNext"].forEach((id) => document.getElementById(id).addEventListener("click", goNext));
    ["wxSidePrev", "wxBotPrevBtn", "wxMobPrev"].forEach((id) => document.getElementById(id).addEventListener("click", goPrev));
    ["wxBotFirstBtn", "wxCornerFirst"].forEach((id) => document.getElementById(id).addEventListener("click", () => jumpToPage(0)));
    ["wxBotLastBtn", "wxCornerLast"].forEach((id) => document.getElementById(id).addEventListener("click", () => jumpToPage(pages.length - 1)));

    document.getElementById("wxGoTocBtn").addEventListener("click", () => jumpToPage(1));
    document.getElementById("wxLangBtn").addEventListener("click", () => {
      lang = lang === "zh" ? "en" : "zh";
      localStorage.setItem("youjie_lang", lang);
      syncUiTexts();
      renderBook();
      renderPrintSheets();
    });

    document.getElementById("wxPageJumpForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const raw = document.getElementById("wxPageInput").value.trim();
      const num = parseInt(raw, 10);
      if (!Number.isNaN(num)) jumpToPage(num - 1);
    });
    document.getElementById("wxMobPageSelect").addEventListener("change", (e) => jumpToPage(Number(e.target.value)));

    document.getElementById("wxTopSearchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      runFullTextSearch(document.getElementById("wxTopSearchInput").value);
    });
    document.getElementById("wxDrawerSearchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      runFullTextSearch(document.getElementById("wxDrawerSearchInput").value);
    });
    document.getElementById("wxSdShowThumbs").addEventListener("change", () => {
      const q = document.getElementById("wxDrawerSearchInput").value;
      if (q.trim()) runFullTextSearch(q);
    });
    document.getElementById("wxSdCloseBtn").addEventListener("click", () => {
      document.getElementById("wxSearchDrawer").hidden = true;
    });
    document.getElementById("wxSdPinBtn").addEventListener("click", (e) => {
      drawerPinned = !drawerPinned;
      e.currentTarget.classList.toggle("is-pinned", drawerPinned);
      e.currentTarget.setAttribute("aria-pressed", String(drawerPinned));
    });

    document.getElementById("wxBotZoomBtn").addEventListener("click", () => {
      const pill = document.getElementById("wxZoomPill");
      pill.hidden = !pill.hidden;
    });
    document.getElementById("wxZoomCloseBtn").addEventListener("click", () => {
      document.getElementById("wxZoomPill").hidden = true;
    });
    document.getElementById("wxZoomInBtn").addEventListener("click", () => setZoom(zoomPct + 20));
    document.getElementById("wxZoomOutBtn").addEventListener("click", () => setZoom(zoomPct - 20));
    document.getElementById("wxZoomResetBtn").addEventListener("click", () => setZoom(100));
    document.getElementById("wxZoomSlider").addEventListener("input", (e) => setZoom(Number(e.target.value)));

    document.getElementById("wxBotThumbBtn").addEventListener("click", () => {
      const tb = document.getElementById("wxThumbBar");
      tb.hidden = !tb.hidden;
    });
    document.getElementById("wxTbCloseBtn").addEventListener("click", () => {
      document.getElementById("wxThumbBar").hidden = true;
    });

    document.getElementById("wxBotAutoBtn").addEventListener("click", (e) => {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
        e.currentTarget.classList.remove("is-active");
      } else {
        e.currentTarget.classList.add("is-active");
        autoTimer = setInterval(() => {
          const nxt = nextCursorFrom(cursor);
          if (nxt === cursor) jumpToPage(0);
          else goNext();
        }, 4200);
      }
      syncUiTexts();
    });

    document.getElementById("wxBotModeBtn").addEventListener("click", () => {
      forceSingle = !forceSingle;
      syncUiTexts();
      renderBook();
    });

    document.getElementById("wxBotSoundBtn").addEventListener("click", (e) => {
      soundEnabled = !soundEnabled;
      e.currentTarget.classList.toggle("is-active", soundEnabled);
      e.currentTarget.innerHTML = `${soundEnabled ? "🔊" : "🔇"} <span id="wxLblSound"></span>`;
      syncUiTexts();
      if (soundEnabled) playFlipSound();
    });

    document.getElementById("wxBotShareBtn").addEventListener("click", openShareModal);
    document.getElementById("wxMobShareBtn").addEventListener("click", openShareModal);
    document.getElementById("wxBotPrintBtn").addEventListener("click", () => window.print());
    document.getElementById("wxBotFullBtn").addEventListener("click", () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    });
    document.addEventListener("fullscreenchange", syncUiTexts);

    document.getElementById("wxProdModalClose").addEventListener("click", () => {
      document.getElementById("wxProdModalBackdrop").hidden = true;
    });
    document.getElementById("wxProdModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "wxProdModalBackdrop") e.target.hidden = true;
    });
    document.getElementById("wxShareModalClose").addEventListener("click", () => {
      document.getElementById("wxShareModalBackdrop").hidden = true;
    });
    document.getElementById("wxShareModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "wxShareModalBackdrop") e.target.hidden = true;
    });

    document.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "Escape") {
        document.getElementById("wxProdModalBackdrop").hidden = true;
        document.getElementById("wxShareModalBackdrop").hidden = true;
      }
    });

    // Mobile swipe
    const vp = document.getElementById("wxBookViewport");
    let tx = 0;
    vp.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
    vp.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 46) { if (dx < 0) goNext(); else goPrev(); }
    }, { passive: true });

    window.addEventListener("resize", () => renderBook());
    window.addEventListener("hashchange", applyHash);
    applyHash();

    // Fade out initial loader smoothly
    setTimeout(() => {
      const ldr = document.getElementById("wxLoader");
      if (ldr) ldr.classList.add("is-done");
    }, 340);
  }

  init();
})();
