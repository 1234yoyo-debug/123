/**
 * 优洁新材 · 网页同款双语可翻页产品目录 (6大系列 · 47款 JG 配方)
 */
(function () {
  "use strict";

  const DATA = window.YOUJIE_DATA;
  if (!DATA) return;

  let lang = localStorage.getItem("youjie_lang") === "en" ? "en" : "zh";
  let activeFilter = "all"; // "all" | "star" | substrate id
  let cursor = 0;
  let highlightedProductId = "";
  let pages = [];
  let seriesStartPage = {};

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

  function getFilteredProducts(filterKey) {
    if (filterKey === "star") return DATA.products.filter((p) => p.isStar);
    if (filterKey !== "all") return DATA.products.filter((p) => p.substrates.includes(filterKey));
    return DATA.products;
  }

  function buildPagesList(filterKey) {
    const list = [];
    const startMap = {};
    const source = getFilteredProducts(filterKey);

    if (filterKey === "all") {
      list.push({ type: "cover", seriesId: "cover", title: lang === "zh" ? "目录封面" : "Cover" });
      list.push({ type: "toc", seriesId: "toc", title: lang === "zh" ? "6 大系列索引" : "Index" });
    }

    DATA.series.forEach((s) => {
      const prods = source.filter((p) => p.series === s.id);
      if (!prods.length) return;
      startMap[s.id] = list.length;
      const perPage = 4;
      for (let i = 0; i < prods.length; i += perPage) {
        list.push({
          type: "series",
          seriesId: s.id,
          seriesObj: s,
          chunk: prods.slice(i, i + perPage),
          subPage: Math.floor(i / perPage) + 1,
          totalSubPages: Math.ceil(prods.length / perPage),
          title: `${s.code} ${t(s.name)}`
        });
      }
    });

    list.push({ type: "back", seriesId: "back", title: lang === "zh" ? "SGS认证与联系" : "SGS & Contact" });
    return { list, startMap };
  }

  function isDesktopSpread() {
    return window.innerWidth > 960;
  }

  function stepSize() {
    return isDesktopSpread() ? 2 : 1;
  }

  function maxCursor() {
    return isDesktopSpread()
      ? Math.max(0, pages.length - (pages.length % 2 === 0 ? 2 : 1))
      : pages.length - 1;
  }

  function renderLeaf(pageIdx, pageList, startMap, isPrint) {
    const p = pageList[pageIdx];
    const zh = lang === "zh";
    if (!p) {
      return `
        <div style="height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;color:#526a82;padding:24px;">
          <img src="assets/images/logo-mark-transparent.png" alt="优洁新材" style="height:36px;margin-bottom:14px;opacity:0.85;" />
          <strong style="font-size:17px;color:#162642;">${esc(t(DATA.company.name))}</strong>
          <p style="font-size:13.5px;max-width:300px;">${zh ? "技术/售后：范先生" : "Tech: Mr. Fan"} ${esc(DATA.contact.techContact.phone)}<br/>${zh ? "整体业务：刘小姐" : "Sales: Ms. Liu"} ${esc(DATA.contact.businessContact.phone)}</p>
        </div>
      `;
    }

    if (p.type === "cover") {
      return `
        <div class="leaf-cover">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <img src="assets/images/logo-mark-transparent.png" alt="优洁新材" style="height:40px;background:rgba(255,255,255,0.96);padding:5px 10px;border-radius:8px;" />
              <span style="font-family:ui-monospace,monospace;font-size:12px;color:#9ee0ee;">EDITION 2026</span>
            </div>
            <h1>${zh ? "优洁新材<br/>2026 产品目录手册" : "Youjie New Materials<br/>2026 Product Catalog"}</h1>
            <p>${zh
              ? "同步官网 6 大系列共 47 款成熟 JG 工业清洗、抛光钝化、环保脱漆与皮膜保护助剂，点击任意产品卡即可查看详细选型参数。"
              : "Full 47-product JG lineup across 6 core series—degreasing, polishing, passivation, paint stripping, and phosphating aids."}</p>
          </div>
          <div style="border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,0.2);">
            <img src="assets/images/company-warehouse.jpg" alt="${zh ? "仓储中心" : "Finished Goods Storage"}" style="width:100%;height:${isPrint ? "280px" : "190px"};object-fit:cover;" />
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            ${isPrint ? `<span style="font-size:13px;color:#a9dbe6;font-weight:700;">EST. 2007 · ${esc(t(DATA.company.tagline))}</span>` : `<button type="button" class="cover-start-btn" data-jump-series="degreasing-powder">${zh ? "翻开 01 除油粉系列 →" : "Open 01 Powders →"}</button>`}
            <span style="font-size:12px;color:#cfe4f0;">${zh ? "范先生" : "Mr. Fan"} ${esc(DATA.contact.techContact.phone)} · ${zh ? "刘小姐" : "Ms. Liu"} ${esc(DATA.contact.businessContact.phone)}</span>
          </div>
        </div>
      `;
    }

    if (p.type === "toc") {
      return `
        <div>
          <div class="leaf-head">
            <span class="leaf-head-title">${zh ? "全系列分类导览（点击直达）" : "6-Series Index (Click to Jump)"}</span>
            <span class="leaf-head-sub">P.02 / INDEX</span>
          </div>
          <div class="toc-grid-6">
            ${DATA.series.map((s) => {
              const cnt = DATA.products.filter((x) => x.series === s.id).length;
              return `
                <button type="button" class="toc-series-tile" data-jump-series="${s.id}">
                  <span style="font-family:ui-monospace,monospace;color:#3a688a;font-weight:900;">${esc(s.code)} · ${cnt}${zh ? " 款" : " Items"}</span>
                  <strong>${esc(t(s.name))}</strong>
                  <span>${esc(t(s.desc))}</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
        <div class="leaf-foot">
          <span>${zh ? "优洁新材 · 与官网分类规格实时同步" : "Youjie New Materials · Synced with Official Portfolio"}</span>
          <span>${zh ? "点击系列即可快速翻页" : "Select any series to jump"}</span>
        </div>
      `;
    }

    if (p.type === "back") {
      const sgs = DATA.certifications.sgsRoHS;
      const emailLine = DATA.contact.email
        ? `<br/><strong>${zh ? "企业邮箱：" : "Email: "}</strong>${esc(DATA.contact.email)}`
        : "";
      const qrBox = DATA.contact.wechatQrImage
        ? `<img src="${esc(DATA.contact.wechatQrImage)}" alt="WeChat QR" style="width:66px;height:66px;border-radius:6px;border:1px solid #dbe4ee;" />`
        : `<img src="assets/images/qr-catalog.png" alt="目录二维码" style="width:66px;height:66px;border-radius:6px;border:1px solid #dbe4ee;" />`;
      return `
        <div>
          <div class="leaf-head">
            <span class="leaf-head-title">${zh ? "SGS RoHS 2.0 检测 & 双线联络" : "SGS RoHS 2.0 & Contact Us"}</span>
            <span class="leaf-head-sub">BACK COVER</span>
          </div>
          <div style="background:#eaf6f3;border:1px solid rgba(22,101,91,0.25);border-radius:12px;padding:13px 15px;margin-bottom:12px;">
            <strong style="color:#16655b;font-size:14.5px;">✓ ${zh ? "SGS EU RoHS 2.0 十项全部符合欧标 (Compliant)" : "SGS EU RoHS 2.0 Compliant (10/10 Pass)"}</strong>
            <div style="font-size:12.5px;color:#2c435c;margin-top:4px;">${zh
              ? `报告编号：${esc(sgs.reportNo)} · 9项未检出(ND)，六价铬 25 mg/kg 远低于 1000 mg/kg 限值`
              : `Report No.: ${esc(sgs.reportNo)} · 9 items ND, Cr(VI) 25 mg/kg (limit 1000 mg/kg)`}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:9px;">
            <a href="tel:${esc(DATA.contact.techContact.phone)}" style="text-decoration:none;background:#f4f8fb;border:1px solid #dbe4ee;border-left:4px solid #24406b;border-radius:12px;padding:12px 15px;color:#0f2136;">
              <div style="font-size:12px;color:#526a82;">${zh ? "产品技术 / 售后支持（随叫随到）" : "Technical & After-Sales Support"}</div>
              <strong style="font-size:19px;color:#162642;">${zh ? "范先生" : "Mr. Fan"} · ${esc(DATA.contact.techContact.phone)}</strong>
            </a>
            <a href="tel:${esc(DATA.contact.businessContact.phone)}" style="text-decoration:none;background:#f4f8fb;border:1px solid #dbe4ee;border-left:4px solid #3a688a;border-radius:12px;padding:12px 15px;color:#0f2136;">
              <div style="font-size:12px;color:#526a82;">${zh ? "整体业务 / 商务合作（报价对接）" : "Business & Account Inquiries"}</div>
              <strong style="font-size:19px;color:#24406b;">${zh ? "刘小姐" : "Ms. Liu"} · ${esc(DATA.contact.businessContact.phone)}</strong>
            </a>
            <div style="background:#fff;border:1px solid #dbe4ee;border-radius:12px;padding:12px 14px;font-size:12.5px;color:#2c435c;display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <div>
                <strong>${zh ? "公司地址：" : "Address: "}</strong>${esc(t(DATA.company.address))}<br/>
                <strong>${zh ? "核心宗旨：" : "Tenet: "}</strong>${esc(t(DATA.company.culture[3].content))}${emailLine}
              </div>
              <div style="text-align:center;flex-shrink:0;">
                ${qrBox}
                <div style="font-size:10px;color:#526a82;margin-top:2px;">${zh ? "扫码翻阅目录" : "Scan Catalog"}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="leaf-foot">
          <a href="ecard.html" style="color:#24406b;font-weight:800;text-decoration:none;">${zh ? "打开手机电子名片 →" : "Open Digital E-Card →"}</a>
          <span>P.${String(pageIdx + 1).padStart(2, "0")} / ${String(pageList.length).padStart(2, "0")}</span>
        </div>
      `;
    }

    const s = p.seriesObj;
    const imgLoadingAttr = isPrint ? "" : ' loading="lazy"';
    return `
      <div>
        <div class="leaf-head">
          <span class="leaf-head-title">${esc(s.code)} ${esc(t(s.name))}</span>
          <span class="leaf-head-sub">SECTION ${p.subPage} / ${p.totalSubPages}</span>
        </div>
        <div class="leaf-prod-grid">
          ${p.chunk.map((prod) => `
            <article class="cat-prod-card ${prod.isStar ? "is-star" : ""} ${highlightedProductId === prod.id ? "is-highlighted" : ""}" data-open-prod="${esc(prod.id)}">
              <div>
                <div class="cpc-top">
                  <div class="cpc-img"><img src="${esc(prod.image)}" alt="${esc(prod.code)}"${imgLoadingAttr} /></div>
                  <div>
                    <div class="cpc-code-row">
                      <span class="cpc-code">${esc(prod.code)}</span>
                      ${prod.isStar ? `<span class="cpc-star">★ ${zh ? "明星" : "Star"}</span>` : ""}
                      ${prod.sgsReportNo ? `<span class="cpc-sgs">RoHS ✓</span>` : ""}
                    </div>
                    <div class="cpc-name">${esc(t(prod.name))}</div>
                  </div>
                </div>
                <p class="cpc-summary" style="margin:8px 0 0;">${esc(t(prod.summary))}</p>
              </div>
              <div class="cpc-foot">
                <span>${prod.form === "powder" ? (zh ? "粉剂" : "Powder") : (zh ? "液剂" : "Liquid")} · ${esc(prod.substrates.slice(0, 2).map(getSubstrateLabel).join("/"))}</span>
                <span>${zh ? "查看详情 →" : "Specs →"}</span>
              </div>
            </article>
          `).join("")}
        </div>
      </div>
      <div class="leaf-foot">
        <span>${esc(t(s.name))} · ${zh ? "点击卡片可查看详细工艺参数" : "Tap any card for process specs"}</span>
        <span>P.${String(pageIdx + 1).padStart(2, "0")} / ${String(pageList.length).padStart(2, "0")}</span>
      </div>
    `;
  }

  function renderPrintSheets() {
    const container = document.getElementById("catPrintAll");
    if (!container) return;
    const full = buildPagesList("all");
    container.innerHTML = full.list
      .map((_, idx) => `<article class="cat-print-sheet">${renderLeaf(idx, full.list, full.startMap, true)}</article>`)
      .join("");
  }

  function triggerFlipAnim(dir) {
    const ov = document.getElementById("flipOverlay");
    if (!ov) return;
    ov.className = "flip-overlay";
    void ov.offsetWidth;
    ov.classList.add(dir === "next" ? "flip-next" : "flip-prev");
  }

  function syncTopbarAndTabs() {
    const zh = lang === "zh";
    document.documentElement.lang = zh ? "zh-CN" : "en";
    document.title = zh
      ? "优洁新材 · 网页同款可翻页产品目录（6大系列 · 47款 JG 配方）"
      : "Youjie New Materials · Interactive Flipbook Catalog (47 JG Formulas)";
    document.getElementById("catBackLink").textContent = zh ? "← 官网首页" : "← Website";
    document.getElementById("catBrandTitle").textContent = zh ? "2026 可翻页产品目录（47款全系列）" : "2026 Flipbook Catalog (47 Models)";
    document.getElementById("catSearchInput").placeholder = zh ? "输入型号/关键词跳转 (如 JG-206 / 脱漆)" : "Search model or keyword (e.g. JG-206)";
    document.getElementById("catSearchBtn").textContent = zh ? "直达" : "Go";
    document.getElementById("catLangBtn").textContent = zh ? "English" : "中文版";
    document.getElementById("shareWechatCardBtn").textContent = zh ? "🖼 微信分享卡片图" : "🖼 Share Card";
    document.getElementById("catEcardLink").textContent = zh ? "📱 电子名片" : "📱 E-Card";
    document.getElementById("catBrochureLink").textContent = zh ? "18P 画册" : "18P Brochure";
    document.getElementById("catPrintBtn").textContent = zh ? "打印 / 导出 PDF" : "Print / PDF";
    document.getElementById("btnPrev").textContent = zh ? "‹ 上一页" : "‹ Prev";
    document.getElementById("btnNext").textContent = zh ? "下一页 ›" : "Next ›";

    const tabs = document.getElementById("catSeriesTabs");
    const tabHtml = [];
    if (activeFilter === "all") {
      tabHtml.push(`<button type="button" class="series-tab-pill" data-target="cover" data-go="0">${zh ? "封面" : "Cover"}</button>`);
      tabHtml.push(`<button type="button" class="series-tab-pill" data-target="toc" data-go="1">${zh ? "分类索引" : "Index"}</button>`);
    }
    DATA.series.forEach((s) => {
      if (seriesStartPage[s.id] !== undefined) {
        tabHtml.push(`<button type="button" class="series-tab-pill" data-target="${s.id}" data-go="${seriesStartPage[s.id]}">${esc(s.code)} ${esc(t(s.name))}</button>`);
      }
    });
    tabHtml.push(`<button type="button" class="series-tab-pill" data-target="back" data-go="${pages.length - 1}">${zh ? "认证与联络" : "SGS & Contact"}</button>`);
    tabs.innerHTML = tabHtml.join("");

    tabs.querySelectorAll(".series-tab-pill").forEach((b) => {
      b.addEventListener("click", () => {
        highlightedProductId = "";
        jumpToPage(Number(b.dataset.go));
      });
    });

    const filterBar = document.getElementById("catFilterBar");
    const totalFiltered = getFilteredProducts(activeFilter).length;
    const filters = [
      { id: "all", label: zh ? `全部 ${DATA.products.length} 款` : `All (${DATA.products.length})` },
      { id: "star", label: zh ? "★ 明星主力 (5)" : "★ Flagships (5)" },
      ...DATA.substrates.map((sb) => ({ id: sb.id, label: t(sb.name) }))
    ];
    filterBar.innerHTML =
      filters
        .map((f) => `<button type="button" class="cat-filter-chip ${activeFilter === f.id ? "is-active" : ""}" data-cat-filter="${esc(f.id)}">${esc(f.label)}</button>`)
        .join("") +
      (activeFilter !== "all"
        ? `<span style="font-size:11.5px;color:#9ee0ee;margin-left:4px;white-space:nowrap;">${zh ? `当前筛选：${totalFiltered} 款` : `Showing: ${totalFiltered}`}</span>`
        : "");

    filterBar.querySelectorAll("[data-cat-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.catFilter;
        highlightedProductId = "";
        rebuildBook(0);
      });
    });
  }

  function renderBook(direction) {
    if (direction) triggerFlipAnim(direction);
    const leftIdx = isDesktopSpread() ? (cursor - (cursor % 2)) : cursor;
    cursor = Math.max(0, Math.min(maxCursor(), leftIdx));

    document.getElementById("leafLeft").innerHTML = renderLeaf(cursor, pages, seriesStartPage, false);
    if (isDesktopSpread()) {
      document.getElementById("leafRight").innerHTML = renderLeaf(cursor + 1, pages, seriesStartPage, false);
    }

    const activeSeries = pages[cursor]?.seriesId;
    document.querySelectorAll(".series-tab-pill").forEach((pill) => {
      pill.classList.toggle("is-active", pill.dataset.target === activeSeries);
    });

    const scrubber = document.getElementById("pageScrubber");
    scrubber.max = String(Math.max(0, pages.length - 1));
    scrubber.value = String(cursor);

    const endLabel = isDesktopSpread() && cursor + 1 < pages.length ? `-${cursor + 2}` : "";
    document.getElementById("pageCounterLabel").textContent = lang === "zh"
      ? `第 ${cursor + 1}${endLabel} / ${pages.length} 页`
      : `Page ${cursor + 1}${endLabel} / ${pages.length}`;
    document.getElementById("sidePrevBtn").disabled = cursor <= 0;
    document.getElementById("btnPrev").disabled = cursor <= 0;
    document.getElementById("sideNextBtn").disabled = cursor >= maxCursor();
    document.getElementById("btnNext").disabled = cursor >= maxCursor();

    bindLeafEvents();
  }

  function rebuildBook(targetCursor) {
    const built = buildPagesList(activeFilter);
    pages = built.list;
    seriesStartPage = built.startMap;
    cursor = typeof targetCursor === "number" ? targetCursor : 0;
    syncTopbarAndTabs();
    renderBook();
  }

  function jumpToPage(idx) {
    const clamped = Math.max(0, Math.min(pages.length - 1, idx));
    const target = isDesktopSpread() ? (clamped - (clamped % 2)) : clamped;
    const dir = target > cursor ? "next" : target < cursor ? "prev" : null;
    cursor = target;
    renderBook(dir);
  }

  function openModal(prodId) {
    const p = DATA.products.find((x) => x.id === prodId);
    if (!p) return;
    const zh = lang === "zh";
    const s = DATA.series.find((x) => x.id === p.series);
    const feats = (p.features && p.features[lang]) || [];
    document.getElementById("catModalBody").innerHTML = `
      <div style="display:flex;gap:16px;align-items:center;border-bottom:1px solid #dbe4ee;padding-bottom:14px;margin-bottom:14px;">
        <img src="${esc(p.image)}" alt="${esc(p.code)}" style="width:92px;height:98px;object-fit:contain;border:1px solid #e6edf4;border-radius:10px;padding:4px;" />
        <div>
          <span style="font-family:ui-monospace,monospace;background:#24406b;color:#fff;padding:3px 9px;border-radius:6px;font-weight:900;font-size:13.5px;">${esc(p.code)}</span>
          ${p.isStar ? `<span style="background:#faedf3;color:#9e4770;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:800;margin-left:6px;">★ ${zh ? "明星主力" : "Flagship"}</span>` : ""}
          <h2 style="margin:8px 0 4px;font-size:21px;color:#0f2136;">${esc(t(p.name))}</h2>
          <div style="font-size:13px;color:#526a82;">${esc(s.code)} ${esc(t(s.name))} · ${esc(zh ? p.name.en : p.name.zh)}</div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:9px;font-size:14.5px;color:#2c435c;line-height:1.68;">
        <div><strong>${zh ? "功能说明：" : "Summary: "}</strong>${esc(t(p.summary))}</div>
        ${feats.length ? `<div><strong>${zh ? "核心优势：" : "Key Features: "}</strong><ul style="margin:4px 0 0;padding-left:18px;">${feats.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div>` : ""}
        <div><strong>${zh ? "适用范围：" : "Scope: "}</strong>${esc(t(p.scope))}（${p.substrates.map(getSubstrateLabel).join(" / ")}）</div>
        <div><strong>${zh ? "工艺参考：" : "Process Note: "}</strong>${esc(t(p.processNote))}</div>
        <div><strong>${zh ? "推荐搭配：" : "Pairing: "}</strong>${esc(t(p.pairing))}</div>
        <div><strong>${zh ? "包装规格：" : "Packaging: "}</strong>${esc(t(p.packaging))}（${p.form === "powder" ? (zh ? "固体粉剂" : "Solid Powder") : (zh ? "环保液剂" : "Eco Liquid")}）</div>
        ${p.multiScenarioNote ? `<div style="background:#eef6f9;border-radius:8px;padding:8px 10px;"><strong>${zh ? "一剂多用说明：" : "Multi-Scenario: "}</strong>${esc(t(p.multiScenarioNote))}</div>` : ""}
        ${p.sgsReportNo ? `<div><strong>${zh ? "环保检测：" : "SGS RoHS: "}</strong>${zh ? `已通过 SGS EU RoHS 2.0 检测（报告编号 ${esc(p.sgsReportNo)}）` : `SGS EU RoHS 2.0 Compliant (Report ${esc(p.sgsReportNo)})`}</div>` : ""}
      </div>
      <div style="margin-top:16px;padding-top:14px;border-top:1px solid #dbe4ee;display:flex;gap:8px;flex-wrap:wrap;">
        <a href="tel:${esc(DATA.contact.techContact.phone)}" style="flex:1;min-width:160px;text-align:center;text-decoration:none;background:#24406b;color:#fff;padding:10px 12px;border-radius:10px;font-weight:800;font-size:13px;">${zh ? "技术试样 · 范先生" : "Tech · Mr. Fan"} ${esc(DATA.contact.techContact.phone)}</a>
        <a href="tel:${esc(DATA.contact.businessContact.phone)}" style="flex:1;min-width:160px;text-align:center;text-decoration:none;background:#3a688a;color:#fff;padding:10px 12px;border-radius:10px;font-weight:800;font-size:13px;">${zh ? "商务报价 · 刘小姐" : "Sales · Ms. Liu"} ${esc(DATA.contact.businessContact.phone)}</a>
        <button type="button" id="catCopySpecBtn" style="flex:1;min-width:140px;border:1px solid #cbd6e2;background:#f4f8fb;color:#162642;padding:10px 12px;border-radius:10px;font-weight:800;font-size:13px;cursor:pointer;">${zh ? "📋 复制型号咨询" : "📋 Copy Inquiry"}</button>
      </div>
    `;
    const copyBtn = document.getElementById("catCopySpecBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const snippet = `【优洁新材选型咨询】型号：${p.code} ${p.name.zh}（${p.scope.zh} / ${p.packaging.zh}）｜技术范先生：${DATA.contact.techContact.phone}｜业务刘小姐：${DATA.contact.businessContact.phone}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(snippet).then(() => {
            copyBtn.textContent = zh ? "✓ 已复制到剪贴板" : "✓ Copied!";
          }).catch(() => {});
        }
      });
    }
    document.getElementById("catModalBackdrop").hidden = false;
  }

  function bindLeafEvents() {
    document.querySelectorAll("[data-jump-series]").forEach((el) => {
      el.addEventListener("click", () => {
        highlightedProductId = "";
        jumpToPage(seriesStartPage[el.dataset.jumpSeries] ?? 1);
      });
    });
    document.querySelectorAll("[data-open-prod]").forEach((card) => {
      card.addEventListener("click", () => openModal(card.dataset.openProd));
    });
  }

  function applyHashRoute() {
    const h = window.location.hash || "";
    if (!h) return;
    const codeMatch = h.match(/code=([^&]+)/i);
    if (codeMatch) {
      const code = decodeURIComponent(codeMatch[1]).trim().toLowerCase();
      const hit = DATA.products.find((p) => p.code.toLowerCase() === code || p.id.toLowerCase() === code);
      if (hit) {
        activeFilter = "all";
        rebuildBook(0);
        highlightedProductId = hit.id;
        const idx = pages.findIndex((pg) => pg.chunk && pg.chunk.some((x) => x.id === hit.id));
        if (idx !== -1) jumpToPage(idx);
        openModal(hit.id);
        return;
      }
    }
    const seriesMatch = h.match(/series=([^&]+)/i);
    if (seriesMatch) {
      const sId = decodeURIComponent(seriesMatch[1]).trim();
      if (seriesStartPage[sId] !== undefined) {
        jumpToPage(seriesStartPage[sId]);
      }
    }
  }

  function init() {
    rebuildBook(0);
    renderPrintSheets();

    const next = () => { if (cursor < maxCursor()) { highlightedProductId = ""; cursor += stepSize(); renderBook("next"); } };
    const prev = () => { if (cursor > 0) { highlightedProductId = ""; cursor = Math.max(0, cursor - stepSize()); renderBook("prev"); } };

    document.getElementById("sideNextBtn").addEventListener("click", next);
    document.getElementById("btnNext").addEventListener("click", next);
    document.getElementById("sidePrevBtn").addEventListener("click", prev);
    document.getElementById("btnPrev").addEventListener("click", prev);

    document.getElementById("pageScrubber").addEventListener("input", (e) => {
      highlightedProductId = "";
      jumpToPage(Number(e.target.value));
    });

    document.getElementById("catSearchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = document.getElementById("catSearchInput").value.trim().toLowerCase();
      if (!q) return;
      if (activeFilter !== "all") {
        activeFilter = "all";
        rebuildBook(0);
      }
      const hit = DATA.products.find((p) =>
        p.code.toLowerCase().includes(q) ||
        p.name.zh.toLowerCase().includes(q) ||
        p.name.en.toLowerCase().includes(q) ||
        p.summary.zh.toLowerCase().includes(q)
      );
      if (hit) {
        highlightedProductId = hit.id;
        const idx = pages.findIndex((pg) => pg.chunk && pg.chunk.some((x) => x.id === hit.id));
        if (idx !== -1) jumpToPage(idx);
      }
    });

    document.getElementById("catLangBtn").addEventListener("click", () => {
      lang = lang === "zh" ? "en" : "zh";
      localStorage.setItem("youjie_lang", lang);
      rebuildBook(cursor);
      renderPrintSheets();
    });

    document.getElementById("catModalClose").addEventListener("click", () => {
      document.getElementById("catModalBackdrop").hidden = true;
    });
    document.getElementById("catModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "catModalBackdrop") e.target.hidden = true;
    });
    document.getElementById("catPrintBtn").addEventListener("click", () => window.print());

    const shareBtn = document.getElementById("shareWechatCardBtn");
    if (shareBtn) {
      shareBtn.addEventListener("click", () => {
        const c = document.createElement("canvas");
        c.width = 800; c.height = 1120;
        const ctx = c.getContext("2d");
        const bg = ctx.createLinearGradient(0, 0, 800, 1120);
        bg.addColorStop(0, "#162642"); bg.addColorStop(0.55, "#24406b"); bg.addColorStop(1, "#3a688a");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, 800, 1120);

        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.roundRect(42, 48, 716, 1024, 24); ctx.fill();
        ctx.fillStyle = "#4c869c"; ctx.fillRect(42, 48, 716, 12);
        ctx.fillStyle = "#c97b9e"; ctx.fillRect(42, 48, 190, 12);

        const loadImg = (src) => new Promise((resolve) => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = () => resolve(null);
          im.src = src;
        });

        Promise.all([
          loadImg("assets/images/logo-mark-transparent.png"),
          loadImg("assets/images/qr-catalog.png")
        ]).then(([logoImg, qrImg]) => {
          if (logoImg) ctx.drawImage(logoImg, 84, 94, 118, 60);
          ctx.fillStyle = "#162642";
          ctx.font = "bold 36px Microsoft YaHei, PingFang SC, sans-serif";
          ctx.fillText("2026 可翻页产品目录", 224, 132);
          ctx.fillStyle = "#3a688a";
          ctx.font = "bold 20px Microsoft YaHei, sans-serif";
          ctx.fillText("优洁（东莞）新材料技术有限公司 · EST. 2007", 84, 198);

          const tags = [
            "01 除油粉系列（8款）· JG-861/865 强力脱脂",
            "02 除油剂系列（10款）· JG-206 ADC12三合一",
            "03 功能性系列（8款）· 抛光 / 脱膜 / 拉白",
            "04 保护剂系列（10款）· 皮膜 / 蓝本钝化防锈",
            "05 脱漆剂系列（8款）· JG-102/105 电泳专脱",
            "06 辅助性系列（3款）· 表调 / 促进 / 防锈"
          ];
          tags.forEach((lbl, i) => {
            const y = 246 + i * 72;
            ctx.fillStyle = "#f4f8fb";
            ctx.beginPath(); ctx.roundRect(84, y, 632, 56, 12); ctx.fill();
            ctx.fillStyle = "#24406b"; ctx.fillRect(84, y, 8, 56);
            ctx.fillStyle = "#0f2136";
            ctx.font = "bold 22px Microsoft YaHei, sans-serif";
            ctx.fillText(lbl, 114, y + 35);
          });

          ctx.fillStyle = "#eaf6f3";
          ctx.beginPath(); ctx.roundRect(84, 694, 632, 74, 12); ctx.fill();
          ctx.fillStyle = "#16655b";
          ctx.font = "bold 21px Microsoft YaHei, sans-serif";
          ctx.fillText("✓ SGS EU RoHS 2.0 十项全部符合欧标 (Compliant)", 110, 726);
          ctx.font = "17px Microsoft YaHei, sans-serif";
          ctx.fillText("9项未检出(ND)，六价铬 25 mg/kg 远低于 1000 mg/kg 限值", 110, 754);

          ctx.strokeStyle = "#dbe4ee"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(84, 796); ctx.lineTo(716, 796); ctx.stroke();

          ctx.fillStyle = "#162642";
          ctx.font = "bold 27px Microsoft YaHei, sans-serif";
          ctx.fillText("技术售后：范先生 158 9994 9515", 84, 856);
          ctx.fillText("整体业务：刘小姐 139 2921 8579", 84, 904);
          ctx.fillStyle = "#526a82";
          ctx.font = "17px Microsoft YaHei, sans-serif";
          ctx.fillText("长按识别右侧二维码，立即在线翻阅 47 款完整目录", 84, 956);
          ctx.fillText("1234yoyo-debug.github.io/123/product-catalog.html", 84, 988);

          if (qrImg) {
            ctx.fillStyle = "#f4f8fb";
            ctx.beginPath(); ctx.roundRect(546, 816, 170, 206, 12); ctx.fill();
            ctx.drawImage(qrImg, 559, 828, 144, 144);
            ctx.fillStyle = "#24406b";
            ctx.font = "bold 14px Microsoft YaHei, sans-serif";
            ctx.fillText("长按扫码 · 47款目录", 554, 1002);
          }

          const a = document.createElement("a");
          a.download = "优洁新材-2026产品目录-微信直观一览图.png";
          a.href = c.toDataURL("image/png");
          a.click();
        });
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Escape") document.getElementById("catModalBackdrop").hidden = true;
    });

    const vp = document.getElementById("bookViewport");
    let sx = 0;
    vp.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    vp.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 48) { if (dx < 0) next(); else prev(); }
    }, { passive: true });

    window.addEventListener("resize", () => renderBook());
    window.addEventListener("hashchange", applyHashRoute);
    applyHashRoute();
  }

  init();
})();
