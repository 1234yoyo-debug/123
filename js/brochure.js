/**
 * 优洁（东莞）新材料技术有限公司 · 2026 手机端大字版电子画册 (18P)
 */
(function () {
  "use strict";

  const DATA = window.YOUJIE_DATA;
  if (!DATA) return;

  const PAGE_TITLES = [
    "P01 · 品牌封面",
    "P02 · 走进优洁新材与企业实景",
    "P03 · 企业文化 · 历程与目录导航",
    "P04 · 全材质快速选型地图",
    "P05 · 明星产品 JG-861 高温除油粉",
    "P06 · 明星产品 JG-865 黑碱除油粉",
    "P07 · 明星产品 JG-204 多功能清洗剂",
    "P08 · 明星产品 JG-102 强力脱漆剂",
    "P09 · 明星产品 JG-105 电泳脱漆剂",
    "P10 · 01 除油粉系列（8款）",
    "P11 · 02 除油剂系列（10款）",
    "P12 · 03 功能性系列（8款）",
    "P13 · 04 保护剂系列（10款）",
    "P14 · 05 脱漆剂系列（8款）",
    "P15 · 06 辅助性产品（3款）与工艺链",
    "P16 · SGS EU RoHS 2.0 环保检测报告",
    "P17 · 实拍清洗对比与售后服务",
    "P18 · 联系我们（一键拨号封底）"
  ];

  const TOTAL_PAGES = PAGE_TITLES.length;
  let currentPage = 0;

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function byCode(code) {
    return DATA.products.find((p) => p.code === code);
  }

  function wrapInnerPage(pageNum, sectionEn, contentHtml) {
    const pStr = "P" + String(pageNum).padStart(2, "0");
    return `
      <section class="a4-page" data-page-index="${pageNum - 1}">
        <div class="page-running-head">
          <div class="running-head-left">
            <img src="assets/images/logo-mark-transparent.png" alt="优洁新材" />
            <span class="running-head-title">${esc(DATA.company.name.zh)}</span>
          </div>
          <span class="running-head-en">${esc(sectionEn)}</span>
        </div>
        <div class="page-body">${contentHtml}</div>
        <div class="page-running-foot">
          <span>技术：${esc(DATA.contact.techContact.phone)}（范先生） · 业务：${esc(DATA.contact.businessContact.phone)}（刘小姐）</span>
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
    return `
      <section class="a4-page cover-page" data-page-index="0">
        <div class="cover-top">
          <div class="cover-logo-mark">
            <img src="assets/images/logo-mark-transparent.png" alt="优洁新材" />
            <div>
              <strong>优洁（东莞）新材料技术有限公司</strong>
              <span>YOUJIE NEW MATERIALS · CLEAN TECH</span>
            </div>
          </div>
          <span class="cover-year">2026 EDITION · EST. 2007</span>
        </div>

        <div>
          <h1 class="cover-h1">2026 金属表面处理<br/>全流程产品电子画册</h1>
          <p class="cover-tagline">${esc(DATA.company.tagline.zh)} · 6 大系列 47 款成熟 JG 配方，随叫随到试样服务。</p>
        </div>

        <div class="cover-visual">
          <img src="assets/images/company-warehouse.jpg" alt="优洁新材现货仓储与供应中心" />
          <div class="cover-visual-cap">
            <span>覆盖除油 · 抛光 · 钝化 · 脱漆全流程化学品</span>
            <strong>JG-SERIES (47)</strong>
          </div>
        </div>

        <div class="cover-footer">
          <div><strong>技术 / 售后（范先生）：</strong>${esc(DATA.contact.techContact.phone)}</div>
          <div><strong>整体业务（刘小姐）：</strong>${esc(DATA.contact.businessContact.phone)}</div>
          <div><strong>公司地址：</strong>${esc(DATA.company.address.zh)}</div>
        </div>
      </section>
    `;
  }

  function buildP02() {
    const content = `
      ${buildChapterHead("01 · ABOUT YOUJIE NEW MATERIALS", "P02 · 品牌档案", "走进优洁新材 · 专注金属表面处理近 20 年", "始创于 2007 年东莞洁高金属科技，2026 年全面战略升级")}
      <div class="kpi-grid-2x2">
        ${DATA.company.stats.map((s) => `
          <div class="kpi-box">
            <strong>${esc(s.value)}<small>${esc(s.unit.zh)}</small></strong>
            <span>${esc(s.label.zh)}</span>
          </div>
        `).join("")}
      </div>
      <div class="prose-block">
        ${DATA.company.introParagraphs.zh.slice(0, 2).map((p) => `<p>${esc(p)}</p>`).join("")}
      </div>
      <div class="photo-stack-3">
        ${DATA.company.gallery.map((g, i) => `
          <div class="photo-tile">
            <img src="${esc(g.image)}" alt="${esc(g.title.zh)}" />
            <span>0${i + 1} · ${esc(g.title.zh)}</span>
          </div>
        `).join("")}
      </div>
    `;
    return wrapInnerPage(2, "COMPANY PROFILE", content);
  }

  function buildP03CultureToc() {
    const content = `
      ${buildChapterHead("02 · CULTURE & DIRECTORY", "P03 · 文化与导航", "企业文化理念与画册章节直达", "专业、高效、洁净、共赢 · 点击下方章节可快速跳转")}
      <div class="culture-list">
        ${DATA.company.culture.map((c, i) => `
          <div class="culture-row">
            <span class="culture-idx">0${i + 1}</span>
            <div>
              <strong>${esc(c.title.zh)}</strong>
              <p>${esc(c.content.zh)}</p>
            </div>
          </div>
        `).join("")}
      </div>
      <div class="milestone-list">
        ${DATA.company.timeline.map((m) => `
          <div class="ms-item">
            <strong>${esc(typeof m.year === "string" ? m.year : m.year.zh)} · ${esc(m.title.zh)}</strong>
            <p>${esc(m.desc.zh)}</p>
          </div>
        `).join("")}
      </div>
      <div class="toc-pills">
        <button type="button" class="toc-jump-btn" data-jump-page="3">P04 全材质地图</button>
        <button type="button" class="toc-jump-btn" data-jump-page="4">P05–09 明星主力</button>
        <button type="button" class="toc-jump-btn" data-jump-page="9">P10 除油粉</button>
        <button type="button" class="toc-jump-btn" data-jump-page="10">P11 除油剂</button>
        <button type="button" class="toc-jump-btn" data-jump-page="11">P12 功能性</button>
        <button type="button" class="toc-jump-btn" data-jump-page="12">P13 保护剂</button>
        <button type="button" class="toc-jump-btn" data-jump-page="13">P14 脱漆剂</button>
        <button type="button" class="toc-jump-btn" data-jump-page="15">P16 SGS环保</button>
      </div>
    `;
    return wrapInnerPage(3, "CULTURE & NAVIGATION", content);
  }

  function buildP04Matrix() {
    const cards = [
      { title: "钢铁 / 冷轧板 / 镀锌件", codes: [["★ JG-861 高温除油", 1], ["★ JG-865 黑碱重油", 1], ["JG-209 循环除锈", 0], ["JG-600A/B/C 皮膜磷化", 0], ["JG-704 水性防锈", 0]] },
      { title: "压铸铝 ADC12 / 纯铝", codes: [["JG-206 三合一清洗", 0], ["JG-205 环保纯铝除油", 0], ["JG-705 压铸铝拉白", 0], ["JG-501 蓝膜钝化", 0], ["JG-503 无铬钝化", 0]] },
      { title: "锌合金压铸 / 卫浴件", codes: [["JG-862 锌合金除油", 0], ["JG-866A 微波除蜡", 0], ["JG-811 低温清洗", 0], ["JG-301/302 脱膜除垢", 0], ["★ JG-102 烤漆脱漆", 1]] },
      { title: "黄铜 / 紫铜 / 端子", codes: [["JG-701 环保酸洗", 0], ["JG-701A 精密抛光", 0], ["JG-702 光亮防变色", 0], ["JG-703 无铬钝化", 0], ["JG-863 铜专用除油粉", 0]] },
      { title: "不锈钢精密构件", codes: [["★ JG-865 前处理脱脂", 1], ["★ JG-204 多功能清洗", 1], ["JG-601 电解抛光", 0], ["JG-602 本色钝化防锈", 0], ["JG-708 水性切水剂", 0]] },
      { title: "电泳挂具 / 涂装 & 镀金银", codes: [["★ JG-105 电泳专脱", 1], ["JG-103 光油挂具剥离", 0], ["JG-109A 黑泳厚膜", 0], ["JG-705 镀银抗硫", 0], ["JG-706 镀金封闭", 0]] }
    ];
    const content = `
      ${buildChapterHead("03 · SUBSTRATE SELECTION MAP", "P04 · 材质快查", "按金属基材快速找对药剂", "清晰大字标签对照 · 标 ★ 为产线主力明星产品")}
      <div class="sub-card-list">
        ${cards.map((c) => `
          <div class="sub-card">
            <h3>${esc(c.title)}</h3>
            <div class="pill-wrap">
              ${c.codes.map(([lbl, st]) => `<span class="code-pill ${st ? "is-star" : ""}">${esc(lbl)}</span>`).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `;
    return wrapInnerPage(4, "SUBSTRATE MAP", content);
  }

  function buildFlagshipPage(pageNum, code, industriesText) {
    const p = byCode(code);
    const content = `
      ${buildChapterHead("FLAGSHIP PRODUCT · 明星主打推荐", "P" + String(pageNum).padStart(2, "0") + " · 明星单品", `${p.code} ${p.name.zh}`, p.name.en)}
      <div class="star-focus-hero">
        <div class="star-focus-img">
          <img src="${esc(p.image)}" alt="${esc(p.code)}" />
        </div>
        <div class="star-focus-meta">
          <span class="star-code-tag">★ 明星主力 · ${esc(p.code)}</span>
          <h3>${esc(p.name.zh)}</h3>
          <p>形态包装：${esc(p.packaging.zh)}</p>
        </div>
      </div>
      <div class="big-spec-box">
        <strong>核心产品优势与工艺特性：</strong><br/>
        ${esc(p.summary.zh)}
      </div>
      <div class="big-spec-box">
        <strong>主要适用范围：</strong>${esc(p.scope.zh)}<br/>
        <strong>典型合作领域：</strong>${esc(industriesText)}
      </div>
      <div class="callout-tip">
        <strong>技术试样提示：</strong>支持免费寄样或来件试洗测试。技术专线范先生 ${esc(DATA.contact.techContact.phone)} 随叫随到协助确定工艺槽浓度与温度参数。
      </div>
    `;
    return wrapInnerPage(pageNum, `FLAGSHIP ${p.code}`, content);
  }

  function buildSeriesPage(pageNum, seriesId, calloutText) {
    const sObj = DATA.series.find((s) => s.id === seriesId);
    const items = DATA.products.filter((p) => p.series === seriesId);

    const groupsHtml = sObj.subSeries.map((sub) => {
      const subItems = items.filter((p) => p.subSeries === sub.id);
      return `
        <div class="prod-stack-group">
          <div class="group-divider">${esc(sub.name.zh)}（${subItems.length}款）</div>
          ${subItems.map((p) => `
            <article class="prod-mobile-card ${p.isStar ? "is-star" : ""}">
              <div class="pmc-top">
                <span class="pmc-code">${esc(p.code)}${p.isStar ? " ★" : ""}</span>
                <div class="pmc-badges">
                  ${p.isStar ? `<span class="pmc-badge-star">★ 明星主力</span>` : ""}
                  ${p.sgsReportNo ? `<span class="pmc-badge-form">SGS RoHS ✓</span>` : ""}
                  <span class="pmc-badge-form">${p.form === "powder" ? "粉剂" : "液剂"}</span>
                </div>
              </div>
              <div class="pmc-name">${esc(p.name.zh)}</div>
              <div class="pmc-summary">${esc(p.summary.zh)}</div>
              <div class="pmc-scope">适用基材：${esc(p.scope.zh)}</div>
            </article>
          `).join("")}
        </div>
      `;
    }).join("");

    const content = `
      ${buildChapterHead(`SERIES ${sObj.code} · ${sObj.name.en}`, `P${pageNum} · 共${items.length}款`, `${sObj.code} ${sObj.name.zh}`, sObj.desc.zh)}
      ${groupsHtml}
      ${calloutText ? `<div class="callout-tip">${calloutText}</div>` : ""}
    `;
    return wrapInnerPage(pageNum, `${sObj.code} SERIES`, content);
  }

  function buildP15Aux() {
    const auxItems = DATA.products.filter((p) => p.series === "auxiliary");
    const chains = DATA.solutions.slice(0, 3);
    const content = `
      ${buildChapterHead("SERIES 06 · AUXILIARIES", "P15 · 助剂与工艺", "06 辅助性产品（3款）与标准工艺链", "配套 JG-600A 皮膜剂及钢铁清洗线提升整线稳定性")}
      <div class="prod-stack-group">
        ${auxItems.map((p) => `
          <article class="prod-mobile-card">
            <div class="pmc-top">
              <span class="pmc-code">${esc(p.code)}</span>
              <span class="pmc-badges"><span class="pmc-badge-form">${p.form === "powder" ? "粉剂" : "液剂"}</span></span>
            </div>
            <div class="pmc-name">${esc(p.name.zh)}</div>
            <div class="pmc-summary">${esc(p.summary.zh)}</div>
            <div class="pmc-scope">适用：${esc(p.scope.zh)}</div>
          </article>
        `).join("")}
      </div>
      <div class="group-divider">推荐典型工艺工序链</div>
      <div class="sub-card-list">
        ${chains.map((ch) => `
          <div class="sub-card">
            <h3>${esc(ch.title.zh)}</h3>
            <div class="pill-wrap">
              ${ch.steps.map((st, idx) => `<span class="code-pill">${idx + 1}. ${esc(st.title ? st.title.zh : st.step || "")}（${esc(st.codes.join("/"))}）</span>`).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `;
    return wrapInnerPage(15, "06 AUXILIARIES", content);
  }

  function buildP16Sgs() {
    const sgs = DATA.certifications.sgsRoHS;
    const content = `
      ${buildChapterHead("SGS-CSTC · EU ROHS 2.0", "P16 · 环保资质", "SGS 权威环保合规检测报告", `${sgs.sampleName.zh} · 报告编号 ${sgs.reportNo}`)}
      <div class="sgs-verdict-box">
        <strong>检测结论：${esc(sgs.conclusion.zh)}</strong>
        <span>${esc(sgs.conclusion.en)} · 检测机构：${esc(sgs.lab.zh)}（${esc(sgs.date.zh)}）</span>
      </div>
      <div class="sgs-table-wrap">
        <table class="sgs-table">
          <thead>
            <tr>
              <th>检测项目（中/英）</th>
              <th>限值</th>
              <th>实测结果</th>
              <th>判定</th>
            </tr>
          </thead>
          <tbody>
            ${sgs.items.map((it) => `
              <tr>
                <td><strong>${esc(it.name.zh)}</strong><br/><small style="color:#526a82;">${esc(it.name.en)}</small></td>
                <td>${esc(it.limit)}</td>
                <td><strong>${esc(it.result.zh)}</strong></td>
                <td style="color:#16655b;font-weight:800;">✓ 合格</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      <div class="callout-tip">
        依据 ${esc(sgs.directive.zh)} 测定（工单号：${esc(sgs.workOrderNo)}），满足出口欧标与高端供应链环保要求。
      </div>
    `;
    return wrapInnerPage(16, "SGS ROHS 2.0", content);
  }

  function buildP17Service() {
    const cases = DATA.effectCases || [];
    const content = `
      ${buildChapterHead("REAL RESULTS & SERVICE", "P17 · 实拍与服务", "JG-206 产线清洗实拍 & 随叫随到售后", "客户问题随叫随到，全程协助试样打通工艺")}
      <div class="case-pair-list">
        ${cases.slice(0, 2).map((cs) => `
          <div class="case-box">
            <img src="${esc(cs.image)}" alt="${esc(cs.title.zh)}" />
            <div class="case-box-cap">
              <strong>${esc(cs.title.zh)}</strong>
              ${esc(cs.desc.zh)}
            </div>
          </div>
        `).join("")}
      </div>
      <div class="kpi-grid-2x2">
        ${DATA.afterSales.pillars.map((pl) => `
          <div class="kpi-box">
            <span style="font-size:12px;font-weight:800;color:var(--teal-600);">${esc(pl.num)}</span>
            <div style="font-size:16px;font-weight:900;color:var(--ink-900);margin:3px 0;">${esc(pl.title.zh)}</div>
            <span>${esc(pl.desc.zh)}</span>
          </div>
        `).join("")}
      </div>
    `;
    return wrapInnerPage(17, "CASES & SERVICE", content);
  }

  function buildP18BackCover() {
    const content = `
      ${buildChapterHead("CONTACT YOUJIE NEW MATERIALS", "P18 · 联系我们", "欢迎来件免费试样 · 诚邀合作洽谈", "广东省东莞市常平镇司马环保工业路5号厂房10栋403")}
      <a href="tel:${esc(DATA.contact.techContact.phone)}" class="call-card">
        <div>
          <span>产品技术 / 售后支持 · 范先生（点击直接拨号）</span>
          <strong>${esc(DATA.contact.techContact.phone)}</strong>
        </div>
        <span style="background:var(--navy-800);color:#fff;padding:7px 14px;border-radius:999px;">立即拨打</span>
      </a>
      <a href="tel:${esc(DATA.contact.businessContact.phone)}" class="call-card" style="border-left-color:var(--teal-500);">
        <div>
          <span>整体业务 / 商务合作 · 刘小姐（点击直接拨号）</span>
          <strong>${esc(DATA.contact.businessContact.phone)}</strong>
        </div>
        <span style="background:var(--teal-600);color:#fff;padding:7px 14px;border-radius:999px;">立即拨打</span>
      </a>
      <div class="big-spec-box">
        <strong>公司全称：</strong>${esc(DATA.company.name.zh)}<br/>
        <strong>英文名称：</strong>${esc(DATA.company.name.en)}<br/>
        <strong>详细地址：</strong>${esc(DATA.company.address.zh)}<br/>
        <strong>经营宗旨：</strong>优在专业、洁在细节，以客为尊、务实守信
      </div>
      <div class="action-cta-row">
        <a href="ecard.html">保存 范先生/刘小姐 电子名片</a>
        <a href="product-catalog.html" style="background:var(--teal-600);">打开网页可翻页产品目录</a>
      </div>
    `;
    return wrapInnerPage(18, "CONTACT US", content);
  }

  function renderAllPages() {
    const html = [
      buildP01(),
      buildP02(),
      buildP03CultureToc(),
      buildP04Matrix(),
      buildFlagshipPage(5, "JG-861", "五金制造、汽车钢铁结构件、紧固件、冷轧板喷涂/电镀前处理"),
      buildFlagshipPage(6, "JG-865", "重油污五金件、机械加工轴齿、铜配件及不锈钢电镀前处理"),
      buildFlagshipPage(7, "JG-204", "精密五金、轴承齿轮、钢铁/铜/不锈钢多材质通用清洗工序"),
      buildFlagshipPage(8, "JG-102", "五金烤漆、环氧漆、聚氨酯及多层复合涂层不良品返工脱漆"),
      buildFlagshipPage(9, "JG-105", "电泳涂装流水线挂具定期清理、电泳不良品整体剥离返工"),
      buildSeriesPage(10, "degreasing-powder", "<strong>选型提示：</strong>除油粉系列均为高水溶性配方；重油污钢铁首选 <strong>JG-861 / JG-865</strong>，锌合金电镀建议搭配 <strong>JG-862 + JG-866A + JG-301</strong>。"),
      buildSeriesPage(11, "degreasing-liquid", "<strong>选型提示：</strong>纯铝及3C铝壳推荐使用 <strong>JG-205</strong>；压铸铝 ADC12 推荐使用三合一清洗剂 <strong>JG-206</strong>；钢铁除锈推荐 <strong>JG-209</strong>。"),
      buildSeriesPage(12, "functional", "<strong>协同说明：</strong><strong>JG-705</strong> 同时满足「压铸铝 ADC12 拉白」与「镀银防变色保护」，一剂多用精简产线备料。"),
      buildSeriesPage(13, "protective", "<strong>协同说明：</strong>钢铁皮膜剂 <strong>JG-600A</strong> 建议配合 <strong>JG-600C 表调</strong> 与 <strong>JG-600B 促进剂</strong>，附着力与防锈表现最佳。"),
      buildSeriesPage(14, "paint-stripper", "<strong>挂具专项：</strong>光油挂具专脱选 <strong>JG-103</strong>；电泳挂具选明星款 <strong>JG-105</strong>；厚层黑泳选高温款 <strong>JG-109A</strong>。"),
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

  function initControls() {
    const sel = document.getElementById("pageJumpSelect");
    sel.innerHTML = PAGE_TITLES.map((t, i) => `<option value="${i}">${esc(t)}</option>`).join("");
    sel.addEventListener("change", (e) => {
      currentPage = Number(e.target.value);
      syncFlipState();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.getElementById("prevPageBtn").addEventListener("click", () => {
      if (currentPage > 0) { currentPage--; syncFlipState(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    });
    document.getElementById("nextPageBtn").addEventListener("click", () => {
      if (currentPage < TOTAL_PAGES - 1) { currentPage++; syncFlipState(); window.scrollTo({ top: 0, behavior: "smooth" }); }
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

    document.getElementById("exportPdfBtn").addEventListener("click", () => window.print());

    document.addEventListener("keydown", (e) => {
      if (!stage.classList.contains("is-flipbook")) return;
      if (e.key === "ArrowLeft" && currentPage > 0) { currentPage--; syncFlipState(); }
      else if (e.key === "ArrowRight" && currentPage < TOTAL_PAGES - 1) { currentPage++; syncFlipState(); }
    });
  }

  renderAllPages();
  initControls();
  syncFlipState();
})();
