/**
 * 优洁新材 · 网页同款可翻页产品目录 (6大系列 · 47款 JG 配方)
 */
(function () {
  "use strict";

  const DATA = window.YOUJIE_DATA;
  if (!DATA) return;

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getSubstrateLabel(id) {
    const s = DATA.substrates.find((x) => x.id === id);
    return s ? s.name.zh : id;
  }

  // Build ordered logical pages grouped cleanly by Series (4 cards per leaf)
  const pages = [];
  const seriesStartPage = {};

  // Page 0: Cover
  pages.push({ type: "cover", seriesId: "cover", title: "目录封面" });

  // Page 1: Interactive 6-Series Table of Contents
  pages.push({ type: "toc", seriesId: "toc", title: "6 大系列索引" });

  // Series Pages
  DATA.series.forEach((s) => {
    const prods = DATA.products.filter((p) => p.series === s.id);
    seriesStartPage[s.id] = pages.length;
    const perPage = 4;
    for (let i = 0; i < prods.length; i += perPage) {
      pages.push({
        type: "series",
        seriesId: s.id,
        seriesObj: s,
        chunk: prods.slice(i, i + perPage),
        subPage: Math.floor(i / perPage) + 1,
        totalSubPages: Math.ceil(prods.length / perPage),
        title: `${s.code} ${s.name.zh}`
      });
    }
  });

  // Pad if needed so Back Cover sits cleanly as a pair on Desktop spreads
  pages.push({ type: "back", seriesId: "back", title: "SGS认证与联系" });

  let cursor = 0; // Left leaf index in desktop spread, or active page in mobile single mode
  let highlightedProductId = "";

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

  function renderLeaf(pageIdx) {
    const p = pages[pageIdx];
    if (!p) {
      return `
        <div style="height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;color:#526a82;padding:24px;">
          <img src="assets/images/logo-mark-transparent.png" alt="优洁新材" style="height:36px;margin-bottom:14px;opacity:0.7;" />
          <strong style="font-size:17px;color:#162642;">优洁（东莞）新材料技术有限公司</strong>
          <p style="font-size:13.5px;max-width:300px;">技术/售后：范先生 ${esc(DATA.contact.techContact.phone)}<br/>整体业务：刘小姐 ${esc(DATA.contact.businessContact.phone)}</p>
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
            <h1>优洁新材<br/>2026 产品目录手册</h1>
            <p>同步官网 6 大系列共 47 款成熟 JG 工业清洗、抛光钝化、环保脱漆与皮膜保护助剂，点击任意产品卡即可查看详细选型参数。</p>
          </div>
          <div style="border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,0.2);">
            <img src="assets/images/company-warehouse.jpg" alt="仓储中心" style="width:100%;height:190px;object-fit:cover;" />
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <button type="button" class="cover-start-btn" data-jump-series="degreasing-powder">翻开 01 除油粉系列 →</button>
            <span style="font-size:12px;color:#cfe4f0;">范先生 15899949515 · 刘小姐 13929218579</span>
          </div>
        </div>
      `;
    }

    if (p.type === "toc") {
      return `
        <div>
          <div class="leaf-head">
            <span class="leaf-head-title">全系列分类导览（点击直达）</span>
            <span class="leaf-head-sub">P.02 / INDEX</span>
          </div>
          <div class="toc-grid-6">
            ${DATA.series.map((s) => {
              const cnt = DATA.products.filter((x) => x.series === s.id).length;
              return `
                <button type="button" class="toc-series-tile" data-jump-series="${s.id}">
                  <span style="font-family:ui-monospace,monospace;color:#3a688a;font-weight:900;">${esc(s.code)} · ${cnt} 款</span>
                  <strong>${esc(s.name.zh)}</strong>
                  <span>${esc(s.desc.zh)}</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
        <div class="leaf-foot">
          <span>优洁新材 · 与官网分类规格实时同步</span>
          <span>点击左侧系列即可快速翻页</span>
        </div>
      `;
    }

    if (p.type === "back") {
      return `
        <div>
          <div class="leaf-head">
            <span class="leaf-head-title">SGS RoHS 2.0 检测 &amp; 双线联络</span>
            <span class="leaf-head-sub">BACK COVER</span>
          </div>
          <div style="background:#eaf6f3;border:1px solid rgba(22,101,91,0.25);border-radius:12px;padding:14px 16px;margin-bottom:14px;">
            <strong style="color:#16655b;font-size:15px;">✓ SGS EU RoHS 2.0 十项有害物质全部未检出 (ND)</strong>
            <div style="font-size:13px;color:#2c435c;margin-top:4px;">报告编号：${esc(DATA.certifications.sgsRoHS.reportNo)} · 符合出口欧盟环保指令要求</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <a href="tel:${esc(DATA.contact.techContact.phone)}" style="text-decoration:none;background:#f4f8fb;border:1px solid #dbe4ee;border-left:4px solid #24406b;border-radius:12px;padding:14px 16px;color:#0f2136;">
              <div style="font-size:12.5px;color:#526a82;">产品技术 / 售后支持（随叫随到）</div>
              <strong style="font-size:20px;color:#162642;">范先生 · ${esc(DATA.contact.techContact.phone)}</strong>
            </a>
            <a href="tel:${esc(DATA.contact.businessContact.phone)}" style="text-decoration:none;background:#f4f8fb;border:1px solid #dbe4ee;border-left:4px solid #3a688a;border-radius:12px;padding:14px 16px;color:#0f2136;">
              <div style="font-size:12.5px;color:#526a82;">整体业务 / 商务合作（报价对接）</div>
              <strong style="font-size:20px;color:#24406b;">刘小姐 · ${esc(DATA.contact.businessContact.phone)}</strong>
            </a>
            <div style="background:#fff;border:1px solid #dbe4ee;border-radius:12px;padding:14px 16px;font-size:13px;color:#2c435c;">
              <strong>公司地址：</strong>${esc(DATA.company.address.zh)}<br/>
              <strong>核心宗旨：</strong>优在专业、洁在细节，以客为尊、务实守信
            </div>
          </div>
        </div>
        <div class="leaf-foot">
          <a href="ecard.html" style="color:#24406b;font-weight:800;text-decoration:none;">打开手机电子名片 →</a>
          <span>P.${String(pageIdx + 1).padStart(2, "0")}</span>
        </div>
      `;
    }

    // Series Page (Website-matching Product Cards)
    const s = p.seriesObj;
    return `
      <div>
        <div class="leaf-head">
          <span class="leaf-head-title">${esc(s.code)} ${esc(s.name.zh)}</span>
          <span class="leaf-head-sub">SECTION ${p.subPage} / ${p.totalSubPages}</span>
        </div>
        <div class="leaf-prod-grid">
          ${p.chunk.map((prod) => `
            <article class="cat-prod-card ${prod.isStar ? "is-star" : ""} ${highlightedProductId === prod.id ? "is-highlighted" : ""}" data-open-prod="${esc(prod.id)}">
              <div>
                <div class="cpc-top">
                  <div class="cpc-img"><img src="${esc(prod.image)}" alt="${esc(prod.code)}" loading="lazy" /></div>
                  <div>
                    <div class="cpc-code-row">
                      <span class="cpc-code">${esc(prod.code)}</span>
                      ${prod.isStar ? `<span class="cpc-star">★ 明星</span>` : ""}
                      ${prod.sgsReportNo ? `<span class="cpc-sgs">RoHS ✓</span>` : ""}
                    </div>
                    <div class="cpc-name">${esc(prod.name.zh)}</div>
                  </div>
                </div>
                <p class="cpc-summary" style="margin:8px 0 0;">${esc(prod.summary.zh)}</p>
              </div>
              <div class="cpc-foot">
                <span>${prod.form === "powder" ? "粉剂" : "液剂"} · ${esc(prod.substrates.slice(0, 2).map(getSubstrateLabel).join("/"))}</span>
                <span>查看详情 →</span>
              </div>
            </article>
          `).join("")}
        </div>
      </div>
      <div class="leaf-foot">
        <span>${esc(s.name.zh)} · 点击卡片可查看详细工艺参数</span>
        <span>P.${String(pageIdx + 1).padStart(2, "0")} / ${String(pages.length).padStart(2, "0")}</span>
      </div>
    `;
  }

  function triggerFlipAnim(dir) {
    const ov = document.getElementById("flipOverlay");
    if (!ov) return;
    ov.className = "flip-overlay";
    void ov.offsetWidth;
    ov.classList.add(dir === "next" ? "flip-next" : "flip-prev");
  }

  function renderBook(direction) {
    if (direction) triggerFlipAnim(direction);
    const leftIdx = isDesktopSpread() ? (cursor - (cursor % 2)) : cursor;
    cursor = Math.max(0, Math.min(maxCursor(), leftIdx));

    document.getElementById("leafLeft").innerHTML = renderLeaf(cursor);
    if (isDesktopSpread()) {
      document.getElementById("leafRight").innerHTML = renderLeaf(cursor + 1);
    }

    const activeSeries = pages[cursor]?.seriesId;
    document.querySelectorAll(".series-tab-pill").forEach((pill) => {
      pill.classList.toggle("is-active", pill.dataset.target === activeSeries);
    });

    const scrubber = document.getElementById("pageScrubber");
    scrubber.max = String(pages.length - 1);
    scrubber.value = String(cursor);

    const endLabel = isDesktopSpread() && cursor + 1 < pages.length ? `-${cursor + 2}` : "";
    document.getElementById("pageCounterLabel").textContent = `第 ${cursor + 1}${endLabel} / ${pages.length} 页`;
    document.getElementById("sidePrevBtn").disabled = cursor <= 0;
    document.getElementById("btnPrev").disabled = cursor <= 0;
    document.getElementById("sideNextBtn").disabled = cursor >= maxCursor();
    document.getElementById("btnNext").disabled = cursor >= maxCursor();

    bindLeafEvents();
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
    const s = DATA.series.find((x) => x.id === p.series);
    document.getElementById("catModalBody").innerHTML = `
      <div style="display:flex;gap:16px;align-items:center;border-bottom:1px solid #dbe4ee;padding-bottom:16px;margin-bottom:16px;">
        <img src="${esc(p.image)}" alt="${esc(p.code)}" style="width:94px;height:100px;object-fit:contain;border:1px solid #e6edf4;border-radius:10px;padding:4px;" />
        <div>
          <span style="font-family:ui-monospace,monospace;background:#24406b;color:#fff;padding:3px 9px;border-radius:6px;font-weight:900;font-size:13.5px;">${esc(p.code)}</span>
          ${p.isStar ? `<span style="background:#faedf3;color:#9e4770;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:800;margin-left:6px;">★ 明星主力</span>` : ""}
          <h2 style="margin:8px 0 4px;font-size:21px;color:#0f2136;">${esc(p.name.zh)}</h2>
          <div style="font-size:13px;color:#526a82;">${esc(s.code)} ${esc(s.name.zh)} · ${esc(p.name.en)}</div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;font-size:14.5px;color:#2c435c;line-height:1.7;">
        <div><strong>功能说明：</strong>${esc(p.summary.zh)}</div>
        <div><strong>适用范围：</strong>${esc(p.scope.zh)}</div>
        <div><strong>包装规格：</strong>${esc(p.packaging.zh)}（${p.form === "powder" ? "固体粉剂" : "环保液剂"}）</div>
        <div><strong>适用基材：</strong>${p.substrates.map(getSubstrateLabel).join(" / ")}</div>
        ${p.sgsReportNo ? `<div><strong>环保检测：</strong>已通过 SGS EU RoHS 2.0 检测（编号 ${esc(p.sgsReportNo)}）</div>` : ""}
      </div>
      <div style="margin-top:18px;padding-top:14px;border-top:1px solid #dbe4ee;display:flex;gap:10px;flex-wrap:wrap;">
        <a href="tel:${esc(DATA.contact.techContact.phone)}" style="flex:1;text-align:center;text-decoration:none;background:#24406b;color:#fff;padding:10px 14px;border-radius:10px;font-weight:800;font-size:13.5px;">技术试样 · 范先生 ${esc(DATA.contact.techContact.phone)}</a>
        <a href="tel:${esc(DATA.contact.businessContact.phone)}" style="flex:1;text-align:center;text-decoration:none;background:#3a688a;color:#fff;padding:10px 14px;border-radius:10px;font-weight:800;font-size:13.5px;">商务报价 · 刘小姐 ${esc(DATA.contact.businessContact.phone)}</a>
      </div>
    `;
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

  function init() {
    const tabs = document.getElementById("catSeriesTabs");
    tabs.innerHTML =
      `<button type="button" class="series-tab-pill is-active" data-target="cover" data-go="0">封面</button>
       <button type="button" class="series-tab-pill" data-target="toc" data-go="1">分类索引</button>` +
      DATA.series.map((s) => `<button type="button" class="series-tab-pill" data-target="${s.id}" data-go="${seriesStartPage[s.id]}">${esc(s.code)} ${esc(s.name.zh)}</button>`).join("") +
      `<button type="button" class="series-tab-pill" data-target="back" data-go="${pages.length - 1}">认证与联络</button>`;

    tabs.querySelectorAll(".series-tab-pill").forEach((b) => {
      b.addEventListener("click", () => {
        highlightedProductId = "";
        jumpToPage(Number(b.dataset.go));
      });
    });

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
      const hit = DATA.products.find((p) =>
        p.code.toLowerCase().includes(q) ||
        p.name.zh.toLowerCase().includes(q) ||
        p.summary.zh.toLowerCase().includes(q)
      );
      if (hit) {
        highlightedProductId = hit.id;
        const idx = pages.findIndex((pg) => pg.chunk && pg.chunk.some((x) => x.id === hit.id));
        if (idx !== -1) jumpToPage(idx);
      }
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
        c.width = 800; c.height = 1060;
        const ctx = c.getContext("2d");
        const bg = ctx.createLinearGradient(0, 0, 800, 1060);
        bg.addColorStop(0, "#162642"); bg.addColorStop(0.55, "#24406b"); bg.addColorStop(1, "#3a688a");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, 800, 1060);

        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.roundRect(42, 48, 716, 964, 24); ctx.fill();
        ctx.fillStyle = "#4c869c"; ctx.fillRect(42, 48, 716, 12);
        ctx.fillStyle = "#c97b9e"; ctx.fillRect(42, 48, 190, 12);

        const drawPoster = (logoImg) => {
          if (logoImg) ctx.drawImage(logoImg, 84, 96, 118, 60);
          ctx.fillStyle = "#162642";
          ctx.font = "bold 36px Microsoft YaHei, PingFang SC, sans-serif";
          ctx.fillText("2026 可翻页产品目录", 224, 134);
          ctx.fillStyle = "#3a688a";
          ctx.font = "bold 20px Microsoft YaHei, sans-serif";
          ctx.fillText("优洁（东莞）新材料技术有限公司 · EST. 2007", 84, 200);

          const tags = [
            "01 除油粉系列（8款）· JG-861/865 强力脱脂",
            "02 除油剂系列（10款）· JG-206 ADC12三合一",
            "03 功能性系列（8款）· 抛光 / 脱膜 / 拉白",
            "04 保护剂系列（10款）· 皮膜 / 蓝本钝化防锈",
            "05 脱漆剂系列（8款）· JG-102/105 电泳专脱",
            "06 辅助性系列（3款）· 表调 / 促进 / 防锈"
          ];
          tags.forEach((lbl, i) => {
            const y = 248 + i * 74;
            ctx.fillStyle = "#f4f8fb";
            ctx.beginPath(); ctx.roundRect(84, y, 632, 58, 12); ctx.fill();
            ctx.fillStyle = "#24406b"; ctx.fillRect(84, y, 8, 58);
            ctx.fillStyle = "#0f2136";
            ctx.font = "bold 22px Microsoft YaHei, sans-serif";
            ctx.fillText(lbl, 114, y + 36);
          });

          ctx.fillStyle = "#eaf6f3";
          ctx.beginPath(); ctx.roundRect(84, 712, 632, 62, 12); ctx.fill();
          ctx.fillStyle = "#16655b";
          ctx.font = "bold 21px Microsoft YaHei, sans-serif";
          ctx.fillText("✓ SGS EU RoHS 2.0 十项有害物质全部未检出 (ND)", 114, 750);

          ctx.strokeStyle = "#dbe4ee"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(84, 804); ctx.lineTo(716, 804); ctx.stroke();

          ctx.fillStyle = "#162642";
          ctx.font = "bold 28px Microsoft YaHei, sans-serif";
          ctx.fillText("技术售后：范先生 158 9994 9515", 84, 856);
          ctx.fillText("整体业务：刘小姐 139 2921 8579", 84, 902);
          ctx.fillStyle = "#526a82";
          ctx.font = "18px Microsoft YaHei, sans-serif";
          ctx.fillText("线上完整交互目录：1234yoyo-debug.github.io/123/product-catalog.html", 84, 956);

          const a = document.createElement("a");
          a.download = "优洁新材-2026产品目录-微信直观一览图.png";
          a.href = c.toDataURL("image/png");
          a.click();
        };

        const img = new Image();
        img.onload = () => drawPoster(img);
        img.onerror = () => drawPoster(null);
        img.src = "assets/images/logo-mark-transparent.png";
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Escape") document.getElementById("catModalBackdrop").hidden = true;
    });

    // Touch swipe for mobile flipbook
    const vp = document.getElementById("bookViewport");
    let sx = 0;
    vp.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    vp.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 48) { if (dx < 0) next(); else prev(); }
    }, { passive: true });

    window.addEventListener("resize", () => renderBook());
    renderBook();
  }

  init();
})();
