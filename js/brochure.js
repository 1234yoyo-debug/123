/**
 * 优洁（东莞）新材料技术有限公司 · 2026 双语电子产品画册 (18P)
 */
(function () {
  "use strict";

  const DATA = window.YOUJIE_DATA;
  if (!DATA) return;

  let lang = localStorage.getItem("youjie_lang") === "en" ? "en" : "zh";
  let currentPage = 0;

  const PAGE_TITLES = {
    zh: [
      "P01 · 品牌封面",
      "P02 · 走进优洁新材与企业实景",
      "P03 · 企业文化 · 历程与目录导航",
      "P04 · 全材质快速选型地图",
      "P05 · 明星产品 YJ-861 高温除油粉",
      "P06 · 明星产品 YJ-865 黑碱除油粉",
      "P07 · 明星产品 YJ-204 多功能清洗剂",
      "P08 · 明星产品 YJ-102 强力脱漆剂",
      "P09 · 明星产品 YJ-105 电泳脱漆剂",
      "P10 · 01 除油粉系列（8款）",
      "P11 · 02 除油剂系列（10款）",
      "P12 · 03 功能性系列（8款）",
      "P13 · 04 保护剂系列（10款）",
      "P14 · 05 脱漆剂系列（8款）",
      "P15 · 06 辅助性产品（3款）与工艺链",
      "P16 · SGS EU RoHS 2.0 环保检测报告",
      "P17 · 实拍清洗对比与售后服务",
      "P18 · 联系我们（一键拨号 · 扫码封底）"
    ],
    en: [
      "P01 · Cover",
      "P02 · About Youjie & Facilities",
      "P03 · Culture, Heritage & Directory",
      "P04 · Substrate Quick-Selection Map",
      "P05 · Flagship YJ-861 Degreasing Powder",
      "P06 · Flagship YJ-865 Black-Alkali Powder",
      "P07 · Flagship YJ-204 Multi-Cleaner",
      "P08 · Flagship YJ-102 Heavy Paint Stripper",
      "P09 · Flagship YJ-105 E-Coat Stripper",
      "P10 · 01 Degreasing Powders (8)",
      "P11 · 02 Liquid Degreasers (10)",
      "P12 · 03 Functional Agents (8)",
      "P13 · 04 Protective Agents (10)",
      "P14 · 05 Paint Strippers (8)",
      "P15 · 06 Auxiliaries (3) & Workflows",
      "P16 · SGS EU RoHS 2.0 Compliance",
      "P17 · Real Cases & On-Call Service",
      "P18 · Contact Us (Back Cover)"
    ]
  };

  const TOTAL_PAGES = 18;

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

  function byCode(code) {
    return DATA.products.find((p) => p.code === code);
  }

  function byId(id) {
    return DATA.products.find((p) => p.id === id);
  }

  function getSubstrateLabel(id) {
    const s = DATA.substrates.find((x) => x.id === id);
    return s ? t(s.name) : id;
  }

  function syncToolbarText() {
    const zh = lang === "zh";
    document.documentElement.lang = zh ? "zh-CN" : "en";
    document.title = zh
      ? "优洁（东莞）新材料技术有限公司 · 2026 手机大字版电子画册 (18P)"
      : "Youjie New Materials · 2026 Digital Product Brochure (18P)";

    document.getElementById("tbBackLink").textContent = zh ? "← 返回官网" : "← Website";
    document.getElementById("tbTitle").textContent = zh ? "2026 电子产品画册（18P）" : "2026 Digital Brochure (18P)";
    document.getElementById("modeFlipBtn").textContent = zh ? "单页翻阅" : "Single Page";
    document.getElementById("modeScrollBtn").textContent = zh ? "全册连读" : "Scroll All";
    document.getElementById("prevPageBtn").textContent = zh ? "‹ 上一页" : "‹ Prev";
    document.getElementById("nextPageBtn").textContent = zh ? "下一页 ›" : "Next ›";
    document.getElementById("brochureLangBtn").textContent = zh ? "English" : "中文版";
    document.getElementById("brochureShareCardBtn").textContent = zh ? "🖼 微信画册卡片" : "🖼 Share Card";
    document.getElementById("tbCatalogLink").textContent = zh ? "翻页产品目录" : "Flip Catalog";
    const tbWx = document.getElementById("tbWechatCatalogLink");
    if (tbWx) tbWx.textContent = zh ? "公众号3D目录" : "WeChat 3D Catalog";
    document.getElementById("tbEcardLink").textContent = zh ? "手机电子名片" : "E-Card";
    document.getElementById("exportPdfBtn").textContent = zh ? "打印 / 导出 PDF" : "Print / Export PDF";
    document.getElementById("toolbarTip").textContent = zh
      ? "专为微信、手机大字阅读与 A4 高清印刷设计：支持左右滑动翻页、「全册连读」、中英切换与点击任意型号查看完整工艺参数。"
      : "Optimized for mobile reading, WeChat sharing, and zero-overflow A4 PDF printing: swipe pages, toggle scroll-all, switch CN/EN, or tap any model for specs.";

    const sel = document.getElementById("pageJumpSelect");
    const titles = PAGE_TITLES[lang];
    sel.innerHTML = titles.map((lbl, i) => `<option value="${i}">${esc(lbl)}</option>`).join("");
    sel.value = String(currentPage);
  }

  function wrapInnerPage(pageNum, sectionEn, contentHtml) {
    const pStr = "P" + String(pageNum).padStart(2, "0");
    const footContact = lang === "zh"
      ? `技术：${esc(DATA.contact.techContact.phone)}（范先生） · 业务：${esc(DATA.contact.businessContact.phone)}（刘小姐）`
      : `Tech: ${esc(DATA.contact.techContact.phone)} (Mr. Fan) · Sales: ${esc(DATA.contact.businessContact.phone)} (Ms. Liu)`;
    return `
      <section class="a4-page" data-page-index="${pageNum - 1}">
        <div class="page-running-head">
          <div class="running-head-left">
            <img src="assets/images/logo-mark-transparent.png" alt="优洁新材" />
            <span class="running-head-title">${esc(t(DATA.company.name))}</span>
          </div>
          <span class="running-head-en">${esc(sectionEn)}</span>
        </div>
        <div class="page-body">${contentHtml}</div>
        <div class="page-running-foot">
          <span>${footContact}</span>
          <span class="foot-page-num">${pStr} / ${TOTAL_PAGES}</span>
        </div>
      </section>
    `;
  }

  function buildChapterHead(eyebrow, badge, title, sub) {
    return `
      <div class="ch-head">
        <div class="ch-top-meta">
          <span class="ch-eyebrow">${esc(eyebrow)}</span>
          <span class="ch-badge">${esc(badge)}</span>
        </div>
        <h2 class="ch-title">${esc(title)}</h2>
        ${sub ? `<p class="ch-sub">${esc(sub)}</p>` : ""}
      </div>
    `;
  }

  function buildP01() {
    const zh = lang === "zh";
    return `
      <section class="a4-page cover-page" data-page-index="0">
        <div class="cover-top">
          <div class="cover-logo-mark">
            <img src="assets/images/logo-mark-transparent.png" alt="优洁新材" />
            <div>
              <strong>${esc(t(DATA.company.name))}</strong>
              <span>YOUJIE NEW MATERIALS · CLEAN TECH</span>
            </div>
          </div>
          <span class="cover-year">2026 EDITION · EST. 2007</span>
        </div>

        <div>
          <h1 class="cover-h1">${zh ? "2026 金属表面处理<br/>全流程产品电子画册" : "2026 Metal Surface Treatment<br/>Digital Product Brochure"}</h1>
          <p class="cover-tagline">${esc(t(DATA.company.tagline))} · ${zh ? "6 大系列 47 款成熟 YJ 配方，随叫随到试样服务。" : "47 Proven YJ Formulas Across 6 Core Series · On-Call Sample Support."}</p>
        </div>

        <div class="cover-visual">
          <img src="assets/images/company-warehouse.jpg" alt="${zh ? "优洁新材现货仓储与供应中心" : "Youjie Finished-Goods Storage"}" />
          <div class="cover-visual-cap">
            <span>${zh ? "覆盖除油 · 抛光 · 钝化 · 脱漆全流程化学品" : "Full-Process Chemistry: Degreasing · Polishing · Passivation · Stripping"}</span>
            <strong>YJ-SERIES (47)</strong>
          </div>
        </div>

        <div class="cover-footer">
          <div><strong>${zh ? "技术 / 售后（范先生）：" : "Tech / After-Sales (Mr. Fan): "}</strong>${esc(DATA.contact.techContact.phone)}</div>
          <div><strong>${zh ? "整体业务（刘小姐）：" : "Business / Sales (Ms. Liu): "}</strong>${esc(DATA.contact.businessContact.phone)}</div>
          <div><strong>${zh ? "公司地址：" : "Address: "}</strong>${esc(t(DATA.company.address))}</div>
        </div>
      </section>
    `;
  }

  function buildP02() {
    const zh = lang === "zh";
    const content = `
      ${buildChapterHead(
        "01 · ABOUT YOUJIE NEW MATERIALS",
        zh ? "P02 · 品牌档案" : "P02 · PROFILE",
        zh ? "走进优洁新材 · 专注金属表面处理近 20 年" : "About Youjie New Materials · Est. 2007",
        zh ? "始创于 2007 年东莞洁高金属科技，2026 年全面战略升级" : "Founded in 2007 in Dongguan, Upgraded in 2026 for Green Surface Engineering"
      )}
      <div class="kpi-grid-2x2">
        ${DATA.company.stats.map((s) => `
          <div class="kpi-box">
            <strong>${esc(s.value)}<small>${esc(t(s.unit))}</small></strong>
            <span>${esc(t(s.label))}</span>
          </div>
        `).join("")}
      </div>
      <div class="prose-block">
        ${(DATA.company.introParagraphs[lang] || []).slice(0, 2).map((p) => `<p>${esc(p)}</p>`).join("")}
      </div>
      <div class="photo-stack-3">
        ${DATA.company.gallery.map((g, i) => `
          <div class="photo-tile">
            <img src="${esc(g.image)}" alt="${esc(t(g.title))}" />
            <span>0${i + 1} · ${esc(t(g.title))}</span>
          </div>
        `).join("")}
      </div>
    `;
    return wrapInnerPage(2, "COMPANY PROFILE", content);
  }

  function buildP03CultureToc() {
    const zh = lang === "zh";
    const content = `
      ${buildChapterHead(
        "02 · CULTURE & DIRECTORY",
        zh ? "P03 · 文化与导航" : "P03 · CULTURE",
        zh ? "企业文化理念与画册章节直达" : "Corporate Culture, Heritage & Quick Index",
        zh ? "专业、高效、洁净、共赢 · 点击下方章节可快速跳转" : "Professionalism · Efficiency · Cleanliness · Win-Win"
      )}
      <div class="culture-list">
        ${DATA.company.culture.map((c, i) => `
          <div class="culture-row">
            <span class="culture-idx">0${i + 1}</span>
            <div>
              <strong>${esc(t(c.title))}</strong>
              <p>${esc(t(c.content))}</p>
            </div>
          </div>
        `).join("")}
      </div>
      <div class="milestone-list">
        ${DATA.company.timeline.map((m) => `
          <div class="ms-item">
            <strong>${esc(t(m.year))} · ${esc(t(m.title))}</strong>
            <p>${esc(t(m.desc))}</p>
          </div>
        `).join("")}
      </div>
      <div class="toc-pills">
        <button type="button" class="toc-jump-btn" data-jump-page="3">${zh ? "P04 全材质地图" : "P04 Substrate Map"}</button>
        <button type="button" class="toc-jump-btn" data-jump-page="4">${zh ? "P05–09 明星主力" : "P05–09 Flagships"}</button>
        <button type="button" class="toc-jump-btn" data-jump-page="9">${zh ? "P10 除油粉" : "P10 Powders"}</button>
        <button type="button" class="toc-jump-btn" data-jump-page="10">${zh ? "P11 除油剂" : "P11 Liquids"}</button>
        <button type="button" class="toc-jump-btn" data-jump-page="11">${zh ? "P12 功能性" : "P12 Functional"}</button>
        <button type="button" class="toc-jump-btn" data-jump-page="12">${zh ? "P13 保护剂" : "P13 Protective"}</button>
        <button type="button" class="toc-jump-page toc-jump-btn" data-jump-page="13">${zh ? "P14 脱漆剂" : "P14 Strippers"}</button>
        <button type="button" class="toc-jump-btn" data-jump-page="15">${zh ? "P16 SGS环保" : "P16 SGS RoHS"}</button>
      </div>
    `;
    return wrapInnerPage(3, "CULTURE & NAVIGATION", content);
  }

  function buildP04Matrix() {
    const zh = lang === "zh";
    const cards = [
      {
        title: { zh: "钢铁 / 冷轧板 / 镀锌件", en: "Steel / Cold-Rolled / Galvanized" },
        items: [
          { id: "jg-861", label: { zh: "★ YJ-861 高温除油粉", en: "★ YJ-861 High-Temp Degreasing Powder" }, star: 1 },
          { id: "jg-865", label: { zh: "★ YJ-865 黑碱除油粉", en: "★ YJ-865 Black-Alkali Degreasing Powder" }, star: 1 },
          { id: "jg-860", label: { zh: "YJ-860 化学脱脂粉", en: "YJ-860 Chemical Degreasing Powder" }, star: 0 },
          { id: "jg-209", label: { zh: "YJ-209 除锈剂", en: "YJ-209 Rust Remover" }, star: 0 },
          { id: "jg-600a", label: { zh: "YJ-600A/B/C 锌系皮膜组合", en: "YJ-600A/B/C Zinc Phosphating Trio" }, star: 0 },
          { id: "jg-610", label: { zh: "YJ-610 铁系磷化剂", en: "YJ-610 Iron Phosphating Agent" }, star: 0 },
          { id: "jg-704", label: { zh: "YJ-704 金属防锈剂", en: "YJ-704 Metal Rust Preventive" }, star: 0 }
        ]
      },
      {
        title: { zh: "压铸铝 ADC12 / 纯铝", en: "Die-Cast Aluminum ADC12 / Pure Aluminum" },
        items: [
          { id: "jg-206", label: { zh: "YJ-206 三合一清洗剂", en: "YJ-206 3-in-1 Cleaner" }, star: 0 },
          { id: "jg-205", label: { zh: "YJ-205 铝材清洗剂", en: "YJ-205 Aluminum Cleaner" }, star: 0 },
          { id: "jg-705-adc12", label: { zh: "YJ-705 压铸铝拉白剂", en: "YJ-705 ADC12 Brightener" }, star: 0 },
          { id: "jg-501", label: { zh: "YJ-501 铝材钝化剂", en: "YJ-501 Aluminum Passivator" }, star: 0 },
          { id: "jg-502", label: { zh: "YJ-502 蓝色钝化剂 (SGS)", en: "YJ-502 Blue Passivator (SGS)" }, star: 0 },
          { id: "jg-503", label: { zh: "YJ-503 本色钝化剂", en: "YJ-503 Clear Passivator" }, star: 0 }
        ]
      },
      {
        title: { zh: "锌合金压铸 / 卫浴五金", en: "Zinc Alloy Die-Casting / Sanitary Hardware" },
        items: [
          { id: "jg-862", label: { zh: "YJ-862 合金化学除油粉", en: "YJ-862 Alloy Degreasing Powder" }, star: 0 },
          { id: "jg-866a", label: { zh: "YJ-866A 合金电解除油粉", en: "YJ-866A Alloy Electrolytic Powder" }, star: 0 },
          { id: "jg-811", label: { zh: "YJ-811 除油除蜡粉", en: "YJ-811 Degreasing & Dewaxing Powder" }, star: 0 },
          { id: "jg-301", label: { zh: "YJ-301 合金脱膜剂", en: "YJ-301 Alloy Desmutting Agent" }, star: 0 },
          { id: "jg-302", label: { zh: "YJ-302 合金脱膜粉", en: "YJ-302 Alloy Desmutting Powder" }, star: 0 },
          { id: "jg-102", label: { zh: "★ YJ-102 强力脱漆剂", en: "★ YJ-102 Heavy-Duty Stripper" }, star: 1 }
        ]
      },
      {
        title: { zh: "黄铜 / 紫铜 / 端子", en: "Brass / Red Copper / Terminals" },
        items: [
          { id: "jg-701", label: { zh: "YJ-701 铜抛光剂", en: "YJ-701 Copper Polishing Agent" }, star: 0 },
          { id: "jg-701a", label: { zh: "YJ-701A 铜环保抛光剂", en: "YJ-701A Eco Copper Polisher" }, star: 0 },
          { id: "jg-702", label: { zh: "YJ-702 铜钝化剂", en: "YJ-702 Copper Passivating Agent" }, star: 0 },
          { id: "jg-703", label: { zh: "YJ-703 铜抗氧剂", en: "YJ-703 Copper Anti-Tarnish Agent" }, star: 0 },
          { id: "jg-863", label: { zh: "YJ-863 强力除油粉", en: "YJ-863 Heavy-Duty Degreasing Powder" }, star: 0 }
        ]
      },
      {
        title: { zh: "不锈钢精密构件", en: "Precision Stainless Steel Parts" },
        items: [
          { id: "jg-865", label: { zh: "★ YJ-865 黑碱除油粉", en: "★ YJ-865 Black-Alkali Powder" }, star: 1 },
          { id: "jg-204", label: { zh: "★ YJ-204 多功能清洗剂", en: "★ YJ-204 Multi-Function Cleaner" }, star: 1 },
          { id: "jg-601", label: { zh: "YJ-601 不锈钢电解抛光剂", en: "YJ-601 Stainless Electropolish" }, star: 0 },
          { id: "jg-602", label: { zh: "YJ-602 不锈钢钝化剂", en: "YJ-602 Stainless Passivator" }, star: 0 },
          { id: "jg-303", label: { zh: "YJ-303 金属切水剂", en: "YJ-303 Metal Dewatering Agent" }, star: 0 }
        ]
      },
      {
        title: { zh: "涂装/电泳挂具 & 镀金银", en: "Varnish/E-Coat Racks & Gold/Silver Plating" },
        items: [
          { id: "jg-105", label: { zh: "★ YJ-105 电泳脱漆剂", en: "★ YJ-105 E-Coat Paint Stripper" }, star: 1 },
          { id: "jg-103", label: { zh: "YJ-103 挂具脱漆剂", en: "YJ-103 Rack Paint Stripper" }, star: 0 },
          { id: "jg-109a", label: { zh: "YJ-109A 黑泳高温脱漆剂", en: "YJ-109A Black E-Coat Stripper" }, star: 0 },
          { id: "jg-705-silver", label: { zh: "YJ-705 银保护剂", en: "YJ-705 Silver Anti-Tarnish Agent" }, star: 0 },
          { id: "jg-706", label: { zh: "YJ-706 金银电解保护粉", en: "YJ-706 Gold/Silver Electrolytic Powder" }, star: 0 }
        ]
      }
    ];
    const content = `
      ${buildChapterHead(
        "03 · SUBSTRATE SELECTION MAP",
        zh ? "P04 · 材质快查" : "P04 · MATRIX",
        zh ? "按金属基材快速找对药剂" : "Quick Formula Selection by Metal Substrate",
        zh ? "点击任意型号胶囊可直接查看工艺参数 · 标 ★ 为主力明星产品" : "Tap any pill for full specifications · ★ denotes Flagship Formula"
      )}
      <div class="sub-card-list">
        ${cards.map((c) => `
          <div class="sub-card">
            <h3>${esc(t(c.title))}</h3>
            <div class="pill-wrap">
              ${c.items.map((it) => `
                <button type="button" class="code-pill ${it.star ? "is-star" : ""}" data-open-prod="${esc(it.id)}">${esc(t(it.label))}</button>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `;
    return wrapInnerPage(4, "SUBSTRATE MAP", content);
  }

  function buildFlagshipPage(pageNum, code, industriesObj) {
    const p = byCode(code);
    const zh = lang === "zh";
    const featuresList = (p.features && p.features[lang]) || [];
    const content = `
      ${buildChapterHead(
        "FLAGSHIP PRODUCT · " + (zh ? "明星主打推荐" : "STAR FORMULA"),
        "P" + String(pageNum).padStart(2, "0") + (zh ? " · 明星单品" : " · FLAGSHIP"),
        `${p.code} ${t(p.name)}`,
        zh ? p.name.en : p.name.zh
      )}
      <div class="star-focus-hero">
        <div class="star-focus-img">
          <img src="${esc(p.image)}" alt="${esc(p.code)}" />
        </div>
        <div class="star-focus-meta">
          <span class="star-code-tag">★ ${zh ? "明星主力" : "FLAGSHIP"} · ${esc(p.code)}</span>
          <h3>${esc(t(p.name))}</h3>
          <p>${zh ? "包装形态：" : "Packaging: "}${esc(t(p.packaging))}</p>
        </div>
      </div>
      <div class="big-spec-box">
        <strong>${zh ? "产品定位与核心优势：" : "Overview & Key Advantages:"}</strong><br/>
        ${esc(t(p.summary))}
        ${featuresList.length ? `<ul class="star-bullets">${featuresList.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
      </div>
      <div class="big-spec-box">
        <strong>${zh ? "适用范围：" : "Substrates: "}</strong>${esc(t(p.scope))}<br/>
        <strong>${zh ? "工艺参考：" : "Process Note: "}</strong>${esc(t(p.processNote))}<br/>
        <strong>${zh ? "推荐搭配：" : "Pairing: "}</strong>${esc(t(p.pairing))}<br/>
        <strong>${zh ? "典型行业：" : "Industries: "}</strong>${esc(t(industriesObj))}
      </div>
      <div class="callout-tip">
        <strong>${zh ? "免费试样提示：" : "Complimentary Trial: "}</strong>${zh
          ? `支持寄样或来件免费试洗测试。技术专线范先生 ${esc(DATA.contact.techContact.phone)} 随叫随到协助确定工艺槽浓度与温度参数。`
          : `Send workpieces for complimentary lab-free line trials. Contact Mr. Fan (${esc(DATA.contact.techContact.phone)}) for bath concentration & temperature setup.`}
      </div>
    `;
    return wrapInnerPage(pageNum, `FLAGSHIP ${p.code}`, content);
  }

  function renderProductCardHtml(p) {
    const zh = lang === "zh";
    return `
      <article class="prod-mobile-card ${p.isStar ? "is-star" : ""}" data-open-prod="${esc(p.id)}">
        <div>
          <div class="pmc-header-row">
            <div class="pmc-thumb"><img src="${esc(p.image)}" alt="${esc(p.code)}" /></div>
            <div style="flex:1;min-width:0;">
              <div class="pmc-top">
                <span class="pmc-code">${esc(p.code)}${p.isStar ? " ★" : ""}</span>
                <div class="pmc-badges">
                  ${p.isStar ? `<span class="pmc-badge-star">★ ${zh ? "明星" : "Star"}</span>` : ""}
                  ${p.sgsReportNo ? `<span class="pmc-badge-form">SGS RoHS ✓</span>` : ""}
                  <span class="pmc-badge-form">${p.form === "powder" ? (zh ? "粉剂" : "Powder") : (zh ? "液剂" : "Liquid")}</span>
                </div>
              </div>
              <div class="pmc-name">${esc(t(p.name))}</div>
            </div>
          </div>
          <div class="pmc-summary" style="margin-top:5px;">${esc(t(p.summary))}</div>
        </div>
        <div class="pmc-foot-row">
          <span class="pmc-scope">${zh ? "适用：" : "Scope: "}${esc(t(p.scope))}</span>
          <span class="pmc-pack">${esc(t(p.packaging).split("（")[0].split("(")[0])}</span>
        </div>
      </article>
    `;
  }

  function buildSeriesPage(pageNum, seriesId, calloutObj) {
    const zh = lang === "zh";
    const sObj = DATA.series.find((s) => s.id === seriesId);
    const items = DATA.products.filter((p) => p.series === seriesId);

    const groupsHtml = sObj.subSeries.map((sub) => {
      const subItems = items.filter((p) => p.subSeries === sub.id);
      return `
        <div class="prod-stack-group">
          <div class="group-divider">${esc(t(sub.name))}（${subItems.length}${zh ? "款" : ""}）</div>
          <div class="prod-grid-cards">
            ${subItems.map((p) => renderProductCardHtml(p)).join("")}
          </div>
        </div>
      `;
    }).join("");

    const content = `
      ${buildChapterHead(
        `SERIES ${sObj.code} · ${sObj.name.en}`,
        `P${pageNum} · ${zh ? "共" + items.length + "款" : items.length + " Models"}`,
        `${sObj.code} ${t(sObj.name)}`,
        t(sObj.desc)
      )}
      ${groupsHtml}
      ${calloutObj ? `<div class="callout-tip">${t(calloutObj)}</div>` : ""}
    `;
    return wrapInnerPage(pageNum, `${sObj.code} SERIES`, content);
  }

  function buildP15Aux() {
    const zh = lang === "zh";
    const auxItems = DATA.products.filter((p) => p.series === "auxiliary");
    const chains = DATA.solutions || [];
    const content = `
      ${buildChapterHead(
        "SERIES 06 · AUXILIARIES",
        zh ? "P15 · 助剂与工艺" : "P15 · AUXILIARIES",
        zh ? "06 辅助性产品（3款）与四大工艺链" : "06 Auxiliary Products (3) & Process Workflows",
        zh ? "配套 YJ-600A 皮膜剂及金属全流程工艺协同方案" : "Paired with YJ-600A conversion coating and full-line treatment chains"
      )}
      <div class="prod-stack-group">
        <div class="prod-grid-cards">
          ${auxItems.map((p) => renderProductCardHtml(p)).join("")}
        </div>
      </div>
      <div class="group-divider">${zh ? "四大标准表面处理工艺工序链" : "Four Standard Surface Treatment Workflows"}</div>
      <div class="sub-card-list">
        ${chains.map((ch) => `
          <div class="sub-card">
            <h3>${esc(t(ch.title))}</h3>
            <div class="pill-wrap">
              ${ch.steps.map((st, idx) => `<span class="code-pill" style="cursor:default;">${idx + 1}. ${esc(t(st.title))}（${esc(st.codes.join("/"))}）</span>`).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `;
    return wrapInnerPage(15, "06 AUXILIARIES", content);
  }

  function buildP16Sgs() {
    const zh = lang === "zh";
    const sgs = DATA.certifications.sgsRoHS;
    const content = `
      ${buildChapterHead(
        "SGS-CSTC · EU ROHS 2.0",
        zh ? "P16 · 环保资质" : "P16 · SGS ROHS",
        zh ? "SGS 权威环保合规检测报告" : "SGS EU RoHS 2.0 Compliance Report",
        `${esc(t(sgs.sampleName))} · ${zh ? "报告编号" : "Report No."} ${esc(sgs.reportNo)}`
      )}
      <div class="sgs-verdict-box">
        <strong>${zh ? "检测结论：全部符合 EU RoHS 2.0 标准" : "Conclusion: Compliant with EU RoHS 2.0 (10/10 Pass)"}</strong>
        <span>${zh
          ? `核验码：${esc(sgs.verifyCode)} · 9项未检出(ND)，六价铬 25 mg/kg（远低于 1000 mg/kg 限值） · ${esc(t(sgs.lab))}（${esc(t(sgs.date))}）`
          : `Verify Code: ${esc(sgs.verifyCode)} · 9 items ND, Cr(VI) 25 mg/kg (limit 1000 mg/kg) · ${esc(t(sgs.lab))} (${esc(t(sgs.date))})`}</span>
      </div>
      <div class="sgs-table-wrap">
        <table class="sgs-table">
          <thead>
            <tr>
              <th>${zh ? "检测项目（中/英）" : "Test Item"}</th>
              <th>${zh ? "限值" : "Limit"}</th>
              <th>${zh ? "实测结果" : "Result"}</th>
              <th>${zh ? "判定" : "Status"}</th>
            </tr>
          </thead>
          <tbody>
            ${sgs.items.map((it) => `
              <tr>
                <td><strong>${esc(t(it.name))}</strong>${zh ? ` <small style="color:#526a82;">${esc(it.name.en)}</small>` : ""}</td>
                <td>${esc(it.limit)}</td>
                <td><strong>${esc(t(it.result))}</strong></td>
                <td style="color:#16655b;font-weight:800;">✓ ${zh ? "合格" : "Pass"}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      <div class="callout-tip">
        ${esc(t(sgs.directive))} · ${zh ? "工单号：" : "Work Order: "}${esc(sgs.workOrderNo)} · ${esc(t(sgs.entityNote))}
      </div>
    `;
    return wrapInnerPage(16, "SGS ROHS 2.0", content);
  }

  function buildP17Service() {
    const zh = lang === "zh";
    const cases = DATA.effectCases || [];
    const content = `
      ${buildChapterHead(
        "REAL RESULTS & SERVICE",
        zh ? "P17 · 实拍与服务" : "P17 · CASES & SERVICE",
        zh ? "YJ-206 产线清洗实拍 & 随叫随到售后" : "Real Line Results & On-Call Technical Service",
        zh ? "三组典型压铸铝实拍对照 · 遇到问题随叫随到、全程协助打通工艺" : "Three real production-line case studies & dedicated after-sales engineering"
      )}
      <div class="case-pair-list">
        ${cases.slice(0, 3).map((cs) => `
          <div class="case-box">
            <img src="${esc(cs.image)}" alt="${esc(t(cs.title))}" />
            <div class="case-box-cap">
              <strong>${esc(t(cs.title))}</strong>
              ${esc(t(cs.desc))}
            </div>
          </div>
        `).join("")}
      </div>
      <div class="kpi-grid-2x2">
        ${DATA.afterSales.pillars.map((pl) => `
          <div class="kpi-box">
            <span style="font-size:12px;font-weight:800;color:var(--teal-600);">${esc(pl.num)}</span>
            <div style="font-size:15px;font-weight:900;color:var(--ink-900);margin:2px 0;">${esc(t(pl.title))}</div>
            <span>${esc(t(pl.desc))}</span>
          </div>
        `).join("")}
      </div>
    `;
    return wrapInnerPage(17, "CASES & SERVICE", content);
  }

  function buildP18BackCover() {
    const zh = lang === "zh";
    const emailRow = DATA.contact.email
      ? `<br/><strong>${zh ? "企业邮箱：" : "Email: "}</strong>${esc(DATA.contact.email)}`
      : "";
    const wechatBox = DATA.contact.wechatQrImage
      ? `<div class="qr-mini-box"><img src="${esc(DATA.contact.wechatQrImage)}" alt="WeChat QR" /><div><strong>${zh ? "扫码添加微信" : "Add on WeChat"}</strong><span>${zh ? "获取一对一选型报价与试样安排" : "Direct sample & pricing support"}</span></div></div>`
      : `<div class="qr-mini-box"><img src="assets/images/qr-brochure.png" alt="18P电子画册二维码" /><div><strong>${zh ? "扫码看手机电子画册" : "Scan Mobile Brochure"}</strong><span>${zh ? "微信长按或扫一扫，手机清晰查阅本 18P 画册" : "Open this 18P mobile brochure anytime"}</span></div></div>`;

    const content = `
      ${buildChapterHead(
        "CONTACT YOUJIE NEW MATERIALS",
        zh ? "P18 · 联系我们" : "P18 · CONTACT US",
        zh ? "欢迎来件免费试样 · 诚邀合作洽谈" : "Complimentary Trial Cleaning · Contact Us",
        t(DATA.company.address)
      )}
      <a href="tel:${esc(DATA.contact.techContact.phone)}" class="call-card">
        <div>
          <span>${zh ? "产品技术 / 售后支持 · 范先生（点击直接拨号）" : "Technical & After-Sales · Mr. Fan"}</span>
          <strong>${esc(DATA.contact.techContact.phone)}</strong>
        </div>
        <span style="background:var(--navy-800);color:#fff;padding:7px 14px;border-radius:999px;">${zh ? "立即拨打" : "Call"}</span>
      </a>
      <a href="tel:${esc(DATA.contact.businessContact.phone)}" class="call-card" style="border-left-color:var(--teal-500);">
        <div>
          <span>${zh ? "整体业务 / 商务合作 · 刘小姐（点击直接拨号）" : "Business & Sales · Ms. Liu"}</span>
          <strong>${esc(DATA.contact.businessContact.phone)}</strong>
        </div>
        <span style="background:var(--teal-600);color:#fff;padding:7px 14px;border-radius:999px;">${zh ? "立即拨打" : "Call"}</span>
      </a>
      <div class="big-spec-box">
        <strong>${zh ? "公司全称：" : "Company: "}</strong>${esc(DATA.company.name.zh)}<br/>
        <strong>${zh ? "英文名称：" : "English: "}</strong>${esc(DATA.company.name.en)}<br/>
        <strong>${zh ? "详细地址：" : "Address: "}</strong>${esc(t(DATA.company.address))}<br/>
        <strong>${zh ? "经营宗旨：" : "Tenet: "}</strong>${esc(t(DATA.company.culture[3].content))}${emailRow}
      </div>
      <div class="qr-dual-strip">
        <div class="qr-mini-box">
          <img src="assets/images/qr-catalog.png" alt="47款翻页目录二维码" />
          <div>
            <strong>${zh ? "扫码翻阅 47 款产品目录" : "Scan 47-Product Catalog"}</strong>
            <span>${zh ? "支持按金属基材与型号搜索直达" : "Filter by substrate & search codes"}</span>
          </div>
        </div>
        ${wechatBox}
      </div>
      <div class="action-cta-row">
        <a href="ecard.html">${zh ? "保存 范先生/刘小姐 电子名片" : "Save Digital Business Card"}</a>
        <a href="product-catalog.html" style="background:var(--teal-600);">${zh ? "打开网页可翻页产品目录" : "Open Flipbook Catalog"}</a>
      </div>
    `;
    return wrapInnerPage(18, "CONTACT US", content);
  }

  function openModal(prodId) {
    const p = byId(prodId);
    if (!p) return;
    const zh = lang === "zh";
    const s = DATA.series.find((x) => x.id === p.series);
    const feats = (p.features && p.features[lang]) || [];
    document.getElementById("brochureModalBody").innerHTML = `
      <div style="display:flex;gap:16px;align-items:center;border-bottom:1px solid #dbe4ee;padding-bottom:14px;margin-bottom:14px;">
        <img src="${esc(p.image)}" alt="${esc(p.code)}" style="width:88px;height:96px;object-fit:contain;border:1px solid #e6edf4;border-radius:10px;padding:4px;" />
        <div>
          <span style="font-family:ui-monospace,monospace;background:#24406b;color:#fff;padding:3px 9px;border-radius:6px;font-weight:900;font-size:13.5px;">${esc(p.code)}</span>
          ${p.isStar ? `<span style="background:#faedf3;color:#9e4770;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:800;margin-left:6px;">★ ${zh ? "明星主力" : "Flagship"}</span>` : ""}
          <h2 style="margin:7px 0 4px;font-size:20px;color:#0f2136;">${esc(t(p.name))}</h2>
          <div style="font-size:13px;color:#526a82;">${esc(s.code)} ${esc(t(s.name))}</div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:9px;font-size:14.5px;color:#2c435c;line-height:1.68;">
        <div><strong>${zh ? "功能概述：" : "Summary: "}</strong>${esc(t(p.summary))}</div>
        ${feats.length ? `<div><strong>${zh ? "核心优势：" : "Key Features: "}</strong><ul style="margin:4px 0 0;padding-left:18px;">${feats.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div>` : ""}
        <div><strong>${zh ? "适用范围：" : "Scope: "}</strong>${esc(t(p.scope))}（${p.substrates.map(getSubstrateLabel).join(" / ")}）</div>
        <div><strong>${zh ? "工艺建议：" : "Process Note: "}</strong>${esc(t(p.processNote))}</div>
        <div><strong>${zh ? "推荐搭配：" : "Pairing: "}</strong>${esc(t(p.pairing))}</div>
        <div><strong>${zh ? "包装规格：" : "Packaging: "}</strong>${esc(t(p.packaging))}</div>
        ${p.multiScenarioNote ? `<div style="background:#eef6f9;border-radius:8px;padding:8px 10px;"><strong>${zh ? "一剂多用说明：" : "Multi-Scenario: "}</strong>${esc(t(p.multiScenarioNote))}</div>` : ""}
        ${p.sgsReportNo ? `<div><strong>${zh ? "环保认证：" : "Compliance: "}</strong>${zh ? `SGS EU RoHS 2.0 合规（报告号 ${esc(p.sgsReportNo)}）` : `SGS EU RoHS 2.0 Compliant (${esc(p.sgsReportNo)})`}</div>` : ""}
      </div>
      <div style="margin-top:16px;padding-top:14px;border-top:1px solid #dbe4ee;display:flex;gap:10px;flex-wrap:wrap;">
        <a href="tel:${esc(DATA.contact.techContact.phone)}" style="flex:1;text-align:center;text-decoration:none;background:#24406b;color:#fff;padding:10px 14px;border-radius:10px;font-weight:800;font-size:13.5px;">${zh ? "技术试样 · 范先生" : "Tech · Mr. Fan"} ${esc(DATA.contact.techContact.phone)}</a>
        <a href="tel:${esc(DATA.contact.businessContact.phone)}" style="flex:1;text-align:center;text-decoration:none;background:#3a688a;color:#fff;padding:10px 14px;border-radius:10px;font-weight:800;font-size:13.5px;">${zh ? "商务报价 · 刘小姐" : "Sales · Ms. Liu"} ${esc(DATA.contact.businessContact.phone)}</a>
      </div>
    `;
    document.getElementById("brochureModalBackdrop").hidden = false;
  }

  function renderAllPages() {
    syncToolbarText();
    const html = [
      buildP01(),
      buildP02(),
      buildP03CultureToc(),
      buildP04Matrix(),
      buildFlagshipPage(5, "YJ-861", { zh: "五金制造、汽车钢铁结构件、紧固件、冷轧板喷涂/电镀前处理", en: "Hardware manufacturing, auto steel parts, fasteners & plating prep" }),
      buildFlagshipPage(6, "YJ-865", { zh: "重油污五金件、机械加工轴齿、铜配件及不锈钢电镀前处理", en: "Heavy-oil hardware, machined shafts, copper & stainless steel plating prep" }),
      buildFlagshipPage(7, "YJ-204", { zh: "精密五金、轴承齿轮、钢铁/铜/不锈钢多材质通用清洗工序", en: "Precision hardware, bearings/gears & multi-metal degreasing" }),
      buildFlagshipPage(8, "YJ-102", { zh: "五金烤漆、环氧漆、聚氨酯及多层复合涂层不良品返工脱漆", en: "Baking varnish, epoxy, polyurethane & multi-layer coating stripping" }),
      buildFlagshipPage(9, "YJ-105", { zh: "电泳涂装流水线挂具定期清理、电泳不良品整体剥离返工", en: "E-coat line rack stripping & reject part coating recovery" }),
      buildSeriesPage(10, "degreasing-powder", {
        zh: "<strong>选型提示：</strong>除油粉系列均为高水溶性配方；重油污钢铁首选 <strong>YJ-861 / YJ-865</strong>，锌合金电镀建议搭配 <strong>YJ-862 + YJ-866A + YJ-301</strong>。",
        en: "<strong>Selection Tip:</strong> All powders offer rapid water solubility. Choose <strong>YJ-861 / YJ-865</strong> for heavy steel soils; pair <strong>YJ-862 + YJ-866A + YJ-301</strong> for zinc-alloy plating."
      }),
      buildSeriesPage(11, "degreasing-liquid", {
        zh: "<strong>选型提示：</strong>纯铝及3C铝壳推荐使用 <strong>YJ-205</strong>；压铸铝 ADC12 推荐使用三合一清洗剂 <strong>YJ-206</strong>；钢铁除锈推荐 <strong>YJ-209</strong>。",
        en: "<strong>Selection Tip:</strong> Choose <strong>YJ-205</strong> for pure aluminum, <strong>YJ-206</strong> for ADC12 die-casting 3-in-1 cleaning, and <strong>YJ-209</strong> for steel derusting."
      }),
      buildSeriesPage(12, "functional", {
        zh: "<strong>协同说明：</strong><strong>YJ-705</strong> 同时满足「压铸铝 ADC12 拉白」与「镀银防变色保护」，一剂多用精简产线备料。",
        en: "<strong>Multi-Scenario Note:</strong> <strong>YJ-705</strong> covers both ADC12 die-cast brightening and silver-plating anti-tarnish protection."
      }),
      buildSeriesPage(13, "protective", {
        zh: "<strong>协同说明：</strong>钢铁皮膜剂 <strong>YJ-600A</strong> 建议配合 <strong>YJ-600C 表调</strong> 与 <strong>YJ-600B 促进剂</strong>，附着力与防锈表现最佳。",
        en: "<strong>Synergy Note:</strong> Pair <strong>YJ-600A</strong> phosphating agent with <strong>YJ-600C conditioner</strong> and <strong>YJ-600B accelerator</strong> for fine uniform conversion films."
      }),
      buildSeriesPage(14, "paint-stripper", {
        zh: "<strong>挂具专项：</strong>光油挂具专脱选 <strong>YJ-103</strong>；电泳挂具选明星款 <strong>YJ-105</strong>；厚层黑泳选高温款 <strong>YJ-109A</strong>。",
        en: "<strong>Rack Specialists:</strong> Use <strong>YJ-103</strong> for varnish racks, flagship <strong>YJ-105</strong> for E-coat racks, and <strong>YJ-109A</strong> for heavy black E-coat."
      }),
      buildP15Aux(),
      buildP16Sgs(),
      buildP17Service(),
      buildP18BackCover()
    ].join("");

    const stage = document.getElementById("brochureStage");
    stage.innerHTML = html;

    stage.querySelectorAll("[data-jump-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentPage = Number(btn.dataset.jumpPage);
        syncFlipState();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    stage.querySelectorAll("[data-open-prod]").forEach((el) => {
      el.addEventListener("click", () => openModal(el.dataset.openProd));
    });

    syncFlipState();
  }

  function syncFlipState() {
    document.querySelectorAll(".a4-page").forEach((el, idx) => {
      el.classList.toggle("is-current", idx === currentPage);
    });
    const sel = document.getElementById("pageJumpSelect");
    if (sel) sel.value = String(currentPage);
    document.getElementById("prevPageBtn").disabled = currentPage === 0;
    document.getElementById("nextPageBtn").disabled = currentPage === TOTAL_PAGES - 1;
  }

  function exportWechatShareCard() {
    const c = document.createElement("canvas");
    c.width = 800;
    c.height = 1100;
    const ctx = c.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 800, 1100);
    bg.addColorStop(0, "#162642");
    bg.addColorStop(0.55, "#24406b");
    bg.addColorStop(1, "#3a688a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 800, 1100);

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(40, 44, 720, 1012, 24);
    ctx.fill();

    ctx.fillStyle = "#4c869c";
    ctx.fillRect(40, 44, 720, 12);
    ctx.fillStyle = "#c97b9e";
    ctx.fillRect(40, 44, 200, 12);

    const loadImg = (src) =>
      new Promise((resolve) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => resolve(null);
        im.src = src;
      });

    Promise.all([
      loadImg("assets/images/logo-mark-transparent.png"),
      loadImg("assets/images/qr-brochure.png")
    ]).then(([logoImg, qrImg]) => {
      if (logoImg) ctx.drawImage(logoImg, 80, 92, 116, 59);
      ctx.fillStyle = "#162642";
      ctx.font = "bold 34px Microsoft YaHei, PingFang SC, sans-serif";
      ctx.fillText("2026 电子产品画册 (18P)", 216, 130);

      ctx.fillStyle = "#3a688a";
      ctx.font = "bold 20px Microsoft YaHei, sans-serif";
      ctx.fillText("优洁（东莞）新材料技术有限公司 · 始创于 2007 年", 80, 196);

      const chapters = [
        "P01–04  企业档案 · 文化理念 · 全金属基材快查矩阵",
        "P05–09  五大明星主打：YJ-861 / 865 / 204 / 102 / 105",
        "P10–15  6 大系列 47 款产品明细 & 四大工业工艺链",
        "P16     SGS EU RoHS 2.0 检测报告 (十项全部符合欧标)",
        "P17–18  产线清洗前后实拍对比 & 随叫随到售后服务"
      ];
      chapters.forEach((lbl, i) => {
        const y = 244 + i * 78;
        ctx.fillStyle = "#f4f8fb";
        ctx.beginPath();
        ctx.roundRect(80, y, 640, 62, 12);
        ctx.fill();
        ctx.fillStyle = i === 1 ? "#c97b9e" : "#24406b";
        ctx.fillRect(80, y, 8, 62);
        ctx.fillStyle = "#0f2136";
        ctx.font = "bold 21px Microsoft YaHei, sans-serif";
        ctx.fillText(lbl, 108, y + 39);
      });

      ctx.fillStyle = "#eaf6f3";
      ctx.beginPath();
      ctx.roundRect(80, 654, 640, 74, 12);
      ctx.fill();
      ctx.fillStyle = "#16655b";
      ctx.font = "bold 21px Microsoft YaHei, sans-serif";
      ctx.fillText("✓ SGS EU RoHS 2.0 十项全部符合欧标 (Compliant)", 106, 686);
      ctx.font = "17px Microsoft YaHei, sans-serif";
      ctx.fillText("9项未检出(ND)，六价铬 25 mg/kg 远低于 1000 mg/kg 限值", 106, 714);

      ctx.strokeStyle = "#dbe4ee";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(80, 760);
      ctx.lineTo(720, 760);
      ctx.stroke();

      ctx.fillStyle = "#162642";
      ctx.font = "bold 27px Microsoft YaHei, sans-serif";
      ctx.fillText("技术售后：范先生 158 9994 9515", 80, 822);
      ctx.fillText("整体业务：刘小姐 139 2921 8579", 80, 870);

      ctx.fillStyle = "#526a82";
      ctx.font = "17px Microsoft YaHei, sans-serif";
      ctx.fillText("东莞市常平镇司马环保工业路5号厂房10栋403", 80, 922);
      ctx.fillText("扫码右侧二维码，手机大字版直览全本 18P 画册", 80, 956);

      if (qrImg) {
        ctx.fillStyle = "#f4f8fb";
        ctx.beginPath();
        ctx.roundRect(548, 784, 172, 206, 12);
        ctx.fill();
        ctx.drawImage(qrImg, 562, 796, 144, 144);
        ctx.fillStyle = "#24406b";
        ctx.font = "bold 14px Microsoft YaHei, sans-serif";
        ctx.fillText("长按识别 · 看18P画册", 558, 970);
      }

      const a = document.createElement("a");
      a.download = "优洁新材-2026电子画册18P-微信分享卡.png";
      a.href = c.toDataURL("image/png");
      a.click();
    });
  }

  function initControls() {
    const sel = document.getElementById("pageJumpSelect");
    sel.addEventListener("change", (e) => {
      currentPage = Number(e.target.value);
      syncFlipState();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.getElementById("prevPageBtn").addEventListener("click", () => {
      if (currentPage > 0) {
        currentPage--;
        syncFlipState();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
    document.getElementById("nextPageBtn").addEventListener("click", () => {
      if (currentPage < TOTAL_PAGES - 1) {
        currentPage++;
        syncFlipState();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    const stage = document.getElementById("brochureStage");
    const pager = document.getElementById("tbPager");
    const flipBtn = document.getElementById("modeFlipBtn");
    const scrollBtn = document.getElementById("modeScrollBtn");

    flipBtn.addEventListener("click", () => {
      stage.classList.add("is-flipbook");
      flipBtn.classList.add("is-active");
      scrollBtn.classList.remove("is-active");
      pager.style.display = "flex";
    });
    scrollBtn.addEventListener("click", () => {
      stage.classList.remove("is-flipbook");
      scrollBtn.classList.add("is-active");
      flipBtn.classList.remove("is-active");
      pager.style.display = "none";
    });

    document.getElementById("brochureLangBtn").addEventListener("click", () => {
      lang = lang === "zh" ? "en" : "zh";
      localStorage.setItem("youjie_lang", lang);
      renderAllPages();
    });

    document.getElementById("brochureShareCardBtn").addEventListener("click", exportWechatShareCard);
    document.getElementById("exportPdfBtn").addEventListener("click", () => window.print());

    document.getElementById("brochureModalClose").addEventListener("click", () => {
      document.getElementById("brochureModalBackdrop").hidden = true;
    });
    document.getElementById("brochureModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "brochureModalBackdrop") e.target.hidden = true;
    });

    // Touch swipe for mobile flipbook navigation
    let sx = 0;
    stage.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      if (!stage.classList.contains("is-flipbook")) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 48) {
        if (dx < 0 && currentPage < TOTAL_PAGES - 1) { currentPage++; syncFlipState(); window.scrollTo({ top: 0, behavior: "smooth" }); }
        if (dx > 0 && currentPage > 0) { currentPage--; syncFlipState(); window.scrollTo({ top: 0, behavior: "smooth" }); }
      }
    }, { passive: true });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.getElementById("brochureModalBackdrop").hidden = true;
        return;
      }
      if (!stage.classList.contains("is-flipbook")) return;
      if (e.key === "ArrowLeft" && currentPage > 0) { currentPage--; syncFlipState(); }
      else if (e.key === "ArrowRight" && currentPage < TOTAL_PAGES - 1) { currentPage++; syncFlipState(); }
    });
  }

  initControls();
  renderAllPages();
})();
