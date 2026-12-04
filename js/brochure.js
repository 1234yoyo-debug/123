/**
 * 优洁（东莞）新材料技术有限公司 · 17页 A4 电子目录（三版融合去卡片化渲染）
 */
(function () {
  "use strict";

  const DATA = window.YOUJIE_DATA;
  if (!DATA) return;

  const PAGE_TITLES = [
    "P01 · 品牌封面",
    "P02 · 关于优洁新材与企业文化",
    "P03 · 画册总目录",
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
    "P15 · 06 辅助性产品与三大工艺链",
    "P16 · SGS 权威环保检测报告（中英双语）",
    "P17 · 服务流程与八大应用行业",
    "P18 · 联系我们（封底）"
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

  function renderVisual(product) {
    if (product.image) {
      return `<img src="${esc(product.image)}" alt="${esc(product.code)}" />`;
    }
    if (product.form === "powder") {
      return `
        <svg viewBox="0 0 140 150" aria-hidden="true">
          <path d="M28 24 L112 24 L118 36 L122 128 C122 134 117 138 111 138 L29 138 C23 138 18 134 18 128 L22 36 Z" fill="#f8fafc" stroke="#00306E" stroke-width="2.5"/>
          <rect x="26" y="20" width="88" height="10" rx="3" fill="#00306E"/>
          <path d="M20 56 L120 56 L121 96 L19 96 Z" fill="#00306E"/>
          <path d="M20 92 L121 92 L121 99 L19 99 Z" fill="#00A39B"/>
          <text x="70" y="47" text-anchor="middle" font-size="8.5" font-weight="700" fill="#00306E">YOUJIE TECH</text>
          <text x="70" y="79" text-anchor="middle" font-size="18" font-weight="800" fill="#ffffff">${esc(product.code)}</text>
          <text x="70" y="118" text-anchor="middle" font-size="8.5" font-weight="700" fill="#00306E">POWDER</text>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 140 150" aria-hidden="true">
        <rect x="44" y="12" width="18" height="10" rx="2" fill="#1e293b"/>
        <rect x="82" y="14" width="14" height="8" rx="2" fill="#00A39B"/>
        <rect x="28" y="22" width="84" height="114" rx="14" fill="#00306E"/>
        <rect x="26" y="42" width="88" height="7" rx="3" fill="rgba(255,255,255,0.2)"/>
        <rect x="26" y="106" width="88" height="7" rx="3" fill="rgba(255,255,255,0.2)"/>
        <rect x="35" y="54" width="70" height="46" rx="6" fill="#ffffff"/>
        <rect x="35" y="54" width="70" height="9" rx="2" fill="#00A39B"/>
        <text x="70" y="81" text-anchor="middle" font-size="15.5" font-weight="800" fill="#00306E">${esc(product.code)}</text>
        <text x="70" y="94" text-anchor="middle" font-size="7.5" font-weight="700" fill="#475569">YOUJIE SERIES</text>
      </svg>`;
  }

  function wrapInnerPage(pageNum, sectionEn, contentHtml) {
    const pStr = "P" + String(pageNum).padStart(2, "0");
    return `
      <section class="a4-page" data-page-index="${pageNum - 1}">
        <div class="page-running-head">
          <div class="running-head-left">
            <img src="assets/images/logo.jpg" alt="Logo" />
            <span class="running-head-title">${esc(DATA.company.name.zh)} · 2026 产品目录</span>
          </div>
          <span class="running-head-en">${esc(sectionEn)}</span>
        </div>
        <div class="page-body">${contentHtml}</div>
        <div class="page-running-foot">
          <span>咨询热线：${esc(DATA.contact.phone)}（${esc(DATA.contact.contactPerson.zh)}） | ${esc(DATA.company.address.zh)}</span>
          <span class="foot-page-num">${pStr} / ${TOTAL_PAGES}</span>
        </div>
      </section>
    `;
  }

  function buildP01() {
    return `
      <section class="a4-page cover-page" data-page-index="0">
        <div class="cover-top">
          <div class="cover-logo-pill">
            <img src="assets/images/logo.jpg" alt="优洁新材 Logo" />
            <div>
              <strong>优洁新材 · YOUJIE</strong>
              <span>Clean Tech · Efficient Purification</span>
            </div>
          </div>
          <span class="cover-year-tag">2026 EDITION · EST. 2007</span>
        </div>

        <div class="cover-main">
          <div class="cover-en-label">2026 PRODUCT CATALOG &amp; SURFACE TREATMENT SOLUTIONS</div>
          <h1 class="cover-h1">2026 产品目录与<br/>金属表面处理解决方案</h1>
          <div class="cover-tagline">${esc(DATA.company.tagline.zh)}</div>
        </div>

        <div class="cover-visual-frame">
          <img src="assets/images/hero-1.png" alt="精密金属表面处理" />
          <div class="cover-visual-caption">
            <span>覆盖除油粉、除油剂、功能性助剂、钝化保护剂、脱漆剂与配套辅助 6 大系列 47 款配方</span>
            <strong>JG-SERIES</strong>
          </div>
        </div>

        <div class="cover-bottom-bar">
          <div>
            <div class="cover-company-cn">${esc(DATA.company.name.zh)}</div>
            <div class="cover-company-en">${esc(DATA.company.name.en)}</div>
          </div>
          <div class="cover-contact-mini">
            <div>服务热线：<strong>${esc(DATA.contact.phone)}（${esc(DATA.contact.contactPerson.zh)}）</strong></div>
            <div>${esc(DATA.company.address.zh)}</div>
          </div>
        </div>
      </section>
    `;
  }

  function buildP02() {
    const content = `
      <div class="ed-hero-bar">
        <div class="ed-hero-left">
          <div class="ed-chapter-num">01<span>.</span></div>
          <div>
            <div class="inner-eyebrow">ABOUT YOUJIE NEW MATERIALS</div>
            <h2 class="inner-title">走进优洁新材 · 品牌沿革与企业文化</h2>
            <p class="inner-subtitle">始创于 2007 年东莞洁高金属科技，2026 年战略升级为优洁（东莞）新材料技术有限公司 · 持续稳健运营</p>
          </div>
        </div>
        <span class="ed-tag-right">2007 — 至今</span>
      </div>

      <!-- Unboxed Full-Bleed Hairline KPI Strip -->
      <div class="p2-kpi-strip">
        ${DATA.company.stats.map((s) => `
          <div class="p2-kpi-cell">
            <div class="p2-kpi-val">${esc(s.value)} <small>${esc(s.unit.zh)}</small></div>
            <div class="p2-kpi-lbl">${esc(s.label.zh)}</div>
          </div>
        `).join("")}
      </div>

      <!-- Editorial Asymmetric Prose Split -->
      <div class="p2-prose-split">
        <div class="p2-prose-aside">
          <div class="inner-eyebrow">PROFILE</div>
          <h4>绿色洁净表面处理践行者</h4>
          <p>立足东莞常平司马环保工业路，服务华南及全国制造客户。</p>
        </div>
        <div class="p2-prose-body">
          ${DATA.company.introParagraphs.zh.map((p) => `<p>${esc(p)}</p>`).join("")}
        </div>
      </div>

      <!-- Frameless Lookbook Photos -->
      <div class="p2-lookbook-photos">
        ${DATA.company.gallery.map((g, idx) => `
          <div class="lk-photo-item">
            <img src="${esc(g.image)}" alt="${esc(g.title.zh)}" />
            <span class="lk-photo-label">FIG 0${idx + 1} · ${esc(g.title.zh)}</span>
          </div>
        `).join("")}
      </div>

      <!-- Watermark Culture Row (Zero Cards) -->
      <div class="wm-section-label">企业文化核心理念 · CORPORATE CULTURE</div>
      <div class="p2-wm-culture">
        ${DATA.company.culture.map((c, idx) => `
          <div class="wm-item">
            <div class="wm-num">0${idx + 1}</div>
            <div class="wm-title">${esc(c.title.zh)}</div>
            <p class="wm-desc">${esc(c.content.zh)}</p>
          </div>
        `).join("")}
      </div>

      <!-- Connected Dot-and-Line Brand Timeline -->
      <div class="p2-ribbon-timeline">
        <div class="wm-section-label" style="margin-bottom:1.5mm;">品牌发展历程 · DEVELOPMENT MILESTONES（2007 — 至今）</div>
        <div class="ribbon-track">
          ${DATA.company.timeline.map((m, idx) => `
            ${idx > 0 ? `<div class="ribbon-connector"></div>` : ""}
            <div class="ribbon-node">
              <div class="ribbon-node-year"><span class="ribbon-dot"></span>${esc(typeof m.year === "string" ? m.year : m.year.zh)}</div>
              <h5>${esc(m.title.zh)}</h5>
              <p>${esc(m.desc.zh)}</p>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    return wrapInnerPage(2, "COMPANY PROFILE & CULTURE", content);
  }

  function buildP03Toc() {
    const groups = [
      {
        num: "PART 01",
        title: "品牌与选型导航篇",
        items: [
          { idx: 1, label: "走进优洁新材 · 品牌沿革与企业文化", detail: "2007—至今 · 文化理念 · 现货仓储实景", page: "P02" },
          { idx: 2, label: "画册总目录 · CONTENTS", detail: "四大篇章与 47 款产品快速索引", page: "P03" },
          { idx: 3, label: "全材质快速选型地图", detail: "按钢铁/铝/锌/铜/不锈钢/镀金银与挂具一步对照", page: "P04" }
        ]
      },
      {
        num: "PART 02",
        title: "五大明星产品深度详页（全幅视觉展区）",
        items: [
          { idx: 4, label: "JG-861 高温除油粉 ★", detail: "钢铁主力高温脱脂 · 耐高温槽液稳定", page: "P05" },
          { idx: 5, label: "JG-865 黑碱除油粉 ★", detail: "钢铁 / 铜 / 不锈钢重油污强力前处理", page: "P06" },
          { idx: 6, label: "JG-204 多功能清洗剂 ★", detail: "环保合规 · 通用高效去污综合降本", page: "P07" },
          { idx: 7, label: "JG-102 强力脱漆剂 ★", detail: "多种金属顽固多层烤漆返工剥离", page: "P08" },
          { idx: 8, label: "JG-105 电泳脱漆剂 ★", detail: "电泳挂具与不良品返工 · 长期循环复用", page: "P09" }
        ]
      },
      {
        num: "PART 03",
        title: "六大产品系列规格清单（47款配方）",
        items: [
          { idx: 9, label: "01 除油粉系列（8款）", detail: "JG-860 / 861 / 862 / 863 / 865 / 866A / 866B / 811", page: "P10" },
          { idx: 10, label: "02 除油剂系列（10款）", detail: "JG-201~209 / JG-204A / JG-900 液体清洗除锈", page: "P11" },
          { idx: 11, label: "03 功能性系列（8款）", detail: "铜与不锈钢抛光 / 脱膜 / 切水 / JG-705 ADC12拉白", page: "P12" },
          { idx: 12, label: "04 保护剂系列（10款）", detail: "皮膜磷化 / 铝材蓝本钝化 / 铜不锈钢金银保护", page: "P13" },
          { idx: 13, label: "05 脱漆剂系列（8款）", detail: "JG-101~109A · 塑粉 / 光油挂具 / 电泳 / 高温", page: "P14" },
          { idx: 14, label: "06 辅助性产品（3款）+ 三大工艺链", detail: "JG-600B 促进剂 / JG-600C 表调 / JG-704 防锈剂", page: "P15" }
        ]
      },
      {
        num: "PART 04",
        title: "服务流程 · 行业应用 · 联系我们",
        items: [
          { idx: 15, label: "SGS RoHS 2.0 权威检测报告（中英双语）", detail: "JG-502 三价铬钝化剂通过欧盟 (EU) 2015/863 合规检测", page: "P16" },
          { idx: 16, label: "随叫随到售后服务 · 五步流程与八大行业", detail: "极速售后响应 · 五金卫浴 / 汽配 / 3C / 压铸新能源等", page: "P17" },
          { idx: 17, label: "联系我们（品牌封底）", detail: "技术范先生 15899949515 · 业务刘小姐 13929218579 · 常平地址", page: "P18" }
        ]
      }
    ];

    const content = `
      <div class="ed-hero-bar">
        <div class="ed-hero-left">
          <div class="ed-chapter-num">02<span>.</span></div>
          <div>
            <div class="inner-eyebrow">TABLE OF CONTENTS · 杂志级细线目录</div>
            <h2 class="inner-title">2026 产品目录索引导航</h2>
            <p class="inner-subtitle">全册共 18 页（A4 精装排版），翻页模式下点击任意条目即可直达对应页码</p>
          </div>
        </div>
        <span class="ed-tag-right">P01 — P18</span>
      </div>

      <div class="toc-editorial-wrap">
        <div class="toc-vertical-rail">
          <div style="font-size:10px;font-weight:800;color:var(--teal-600);letter-spacing:0.1em;">INDEX 2026</div>
          <div class="toc-vertical-text">YOUJIE CATALOG</div>
          <div style="font-size:9px;color:var(--slate-500);line-height:1.4;">6 大系列<br/>47 款配方</div>
        </div>

        <div class="toc-chapters-col">
          ${groups.map((g) => `
            <div class="toc-chapter-block">
              <div class="toc-chapter-head">
                <h3>${esc(g.title)}</h3>
                <span>${esc(g.num)}</span>
              </div>
              <div>
                ${g.items.map((it) => `
                  <button type="button" class="toc-hairline-row" data-jump-page="${it.idx}">
                    <div>
                      <span class="toc-row-main">${esc(it.label)}</span>
                      <span class="toc-row-detail">${esc(it.detail)}</span>
                    </div>
                    <span class="toc-row-pg">${esc(it.page)} →</span>
                  </button>
                `).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="toc-bottom-strip">
        <div>
          <strong style="font-size:11.5px;color:var(--navy-900);">需要快速确认工件配方或申请免费试样？</strong>
          <div style="font-size:10px;color:var(--slate-600);margin-top:2px;">技术选型与售后问题请联系范先生；整体业务合作与报价请联系刘小姐。</div>
        </div>
        <div style="text-align:right;white-space:nowrap;">
          <span style="font-size:9.5px;color:var(--teal-600);font-weight:800;display:block;">技术/售后(范先生) · 业务(刘小姐)</span>
          <strong style="font-size:13.5px;color:var(--navy-800);">15899949515 · 13929218579</strong>
        </div>
      </div>
    `;
    return wrapInnerPage(3, "CONTENTS · LOOKBOOK INDEX", content);
  }

  function buildP04Matrix() {
    const rows = [
      {
        substrate: "钢铁 / 冷轧板",
        subEn: "Steel & Cold-Rolled",
        clean: [
          { t: "JG-861 ★", star: true }, { t: "JG-865 ★", star: true },
          { t: "JG-860" }, { t: "JG-863" },
          { t: "JG-866B" }, { t: "JG-204 ★", star: true },
          { t: "JG-209" }
        ],
        func: [{ t: "JG-303" }],
        protect: [{ t: "JG-600A" }, { t: "JG-610" }, { t: "JG-704" }],
        strip: [{ t: "JG-101" }, { t: "JG-102 ★", star: true }, { t: "JG-600B" }, { t: "JG-600C" }]
      },
      {
        substrate: "压铸铝 ADC12",
        subEn: "Die-Cast Aluminum",
        clean: [{ t: "JG-206" }, { t: "JG-204A" }],
        func: [{ t: "JG-705" }, { t: "JG-303" }],
        protect: [{ t: "JG-502" }, { t: "JG-503" }],
        strip: [{ t: "JG-102 ★", star: true }, { t: "JG-105 ★", star: true }]
      },
      {
        substrate: "纯铝 / 铝型材",
        subEn: "Pure Aluminum",
        clean: [{ t: "JG-205" }, { t: "JG-204A" }, { t: "JG-201" }],
        func: [{ t: "JG-303" }],
        protect: [{ t: "JG-501" }, { t: "JG-503" }],
        strip: [{ t: "JG-101" }, { t: "JG-102 ★", star: true }, { t: "JG-105 ★", star: true }]
      },
      {
        substrate: "锌合金",
        subEn: "Zinc Alloy",
        clean: [{ t: "JG-862" }, { t: "JG-866A" }, { t: "JG-811" }, { t: "JG-204A" }, { t: "JG-900" }],
        func: [{ t: "JG-301" }, { t: "JG-302" }, { t: "JG-901" }, { t: "JG-303" }],
        protect: [{ t: "电镀前处理配套", wide: true }],
        strip: [{ t: "JG-101" }, { t: "JG-102A" }]
      },
      {
        substrate: "黄铜 / 紫铜",
        subEn: "Brass & Copper",
        clean: [{ t: "JG-863" }, { t: "JG-865 ★", star: true }, { t: "JG-866B" }, { t: "JG-204 ★", star: true }, { t: "JG-900" }],
        func: [{ t: "JG-701" }, { t: "JG-701A" }, { t: "JG-901" }, { t: "JG-303" }],
        protect: [{ t: "JG-702" }, { t: "JG-703" }],
        strip: [{ t: "JG-101" }, { t: "JG-102 ★", star: true }]
      },
      {
        substrate: "不锈钢",
        subEn: "Stainless Steel",
        clean: [{ t: "JG-865 ★", star: true }, { t: "JG-204 ★", star: true }, { t: "JG-900" }],
        func: [{ t: "JG-601" }, { t: "JG-901" }, { t: "JG-303" }],
        protect: [{ t: "JG-602" }],
        strip: [{ t: "JG-102 ★", star: true }, { t: "JG-109A" }]
      },
      {
        substrate: "镀金银 & 挂具",
        subEn: "Precious Metal & Racks",
        clean: [{ t: "JG-203" }, { t: "JG-207" }],
        func: [{ t: "JG-303" }],
        protect: [{ t: "JG-705" }, { t: "JG-706" }],
        strip: [
          { t: "JG-103 光油挂具", wide: true },
          { t: "JG-105 ★ 电泳挂具", star: true, wide: true },
          { t: "JG-109" }, { t: "JG-109A" }
        ]
      }
    ];

    const renderGrid = (arr) => `
      <div class="matrix-chip-grid">
        ${arr.map((item) => `
          <span class="matrix-pill ${item.star ? "is-star" : ""} ${item.wide ? "is-wide" : ""}">${esc(item.t)}</span>
        `).join("")}
      </div>
    `;

    const combos = [
      {
        title: "钢铁重油及皮膜磷化组合",
        flow: "JG-861★ → JG-209 → JG-600C → JG-600A+600B",
        desc: "高温剥离冲压重油与氧化锈层，生成细腻锌系转化膜，提升烤漆/电泳附着力。"
      },
      {
        title: "压铸铝 ADC12 清洗钝化组合",
        flow: "JG-206 → JG-705(按需拉白) → JG-502 / 503",
        desc: "三合一清除压铸油污与硅灰，支持蓝钝或本色透明钝化，护航新能源与3C压铸件。"
      },
      {
        title: "涂装与电泳挂具循环脱漆",
        flow: "JG-103(光油挂具) / JG-105★(电泳) / JG-109A",
        desc: "工作液过滤残渣后可长期循环复用，不腐蚀铁铝基材，显著降低挂具返工成本。"
      }
    ];

    const content = `
      <div class="ed-hero-bar">
        <div class="ed-hero-left">
          <div class="ed-chapter-num">03<span>.</span></div>
          <div>
            <div class="inner-eyebrow">QUICK SELECTION MATRIX · 快速选型地图</div>
            <h2 class="inner-title">全材质快速选型对照表</h2>
            <p class="inner-subtitle">按您的工件金属基材与目标工序对齐查阅，5 秒锁定精准匹配的 JG 系列配方</p>
          </div>
        </div>
        <span class="ed-tag-right">47 款全覆盖</span>
      </div>

      <table class="matrix-table">
        <colgroup>
          <col style="width:29mm;" />
          <col style="width:45mm;" />
          <col style="width:36mm;" />
          <col style="width:36mm;" />
          <col style="width:36mm;" />
        </colgroup>
        <thead>
          <tr>
            <th>适用金属基材</th>
            <th>除油 / 清洗 / 除锈</th>
            <th>抛光 / 脱膜 / 切水</th>
            <th>皮膜 / 钝化 / 保护</th>
            <th>脱漆 / 配套助剂</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((r) => `
            <tr>
              <td class="matrix-substrate-cell">
                ${esc(r.substrate)}
                <span class="matrix-substrate-sub">${esc(r.subEn)}</span>
              </td>
              <td>${renderGrid(r.clean)}</td>
              <td>${renderGrid(r.func)}</td>
              <td>${renderGrid(r.protect)}</td>
              <td>${renderGrid(r.strip)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="matrix-combos-wm">
        ${combos.map((c, idx) => `
          <div class="matrix-combo-col">
            <div class="wm-num">0${idx + 1}</div>
            <div class="wm-title">${esc(c.title)}</div>
            <div class="matrix-combo-flow">${esc(c.flow)}</div>
            <p class="wm-desc">${esc(c.desc)}</p>
          </div>
        `).join("")}
      </div>

      <div class="matrix-legend">
        <span><strong>注：</strong>琥珀标星 <strong style="color:#92400e;">★ 型号</strong> 为 5 款核心明星主力产品；<strong>JG-705</strong> 为多场景协同配方（压铸铝拉白 &amp; 银保护）。</span>
        <strong style="white-space:nowrap;">技术 15899949515(范先生) · 业务 13929218579(刘小姐)</strong>
      </div>
    `;
    return wrapInnerPage(4, "SUBSTRATE QUICK SELECTION", content);
  }

  function buildFlagshipPage(pageNum, code, industriesText) {
    const p = byCode(code);
    if (!p) return "";
    const sObj = DATA.series.find((s) => s.id === p.series);
    const formText = p.form === "powder" ? "固体粉剂" : "液体助剂";
    const content = `
      <!-- Style A Full-Bleed Dark Hero Showcase -->
      <div class="ap-flagship-hero">
        <div>
          <span class="ap-flagship-tag">★ FLAGSHIP PRODUCT · 产线验证明星型号</span>
          <h2 class="ap-flagship-title">${esc(p.code)} · ${esc(p.name.zh)}</h2>
          <div class="ap-flagship-sub">${esc(p.name.en)} | ${esc(sObj ? sObj.name.zh : "")} | 适用：${esc(p.scope.zh)}</div>
        </div>
        <div class="ap-flagship-visual">${renderVisual(p)}</div>
      </div>

      <div class="ap-summary-lead">${esc(p.summary.zh)}</div>

      <!-- Style B Borderless Watermark Advantages Row (Zero Cards) -->
      <div class="wm-section-label">核心性能优势 · KEY ADVANTAGES</div>
      <div class="ap-adv-row">
        ${p.features.zh.map((feat, i) => `
          <div class="wm-item">
            <div class="wm-num">0${i + 1}</div>
            <div class="wm-title">优势 0${i + 1}</div>
            <p class="wm-desc" style="font-size:10.5px;line-height:1.55;color:var(--slate-700);">${esc(feat)}</p>
          </div>
        `).join("")}
      </div>

      <!-- Style A Full-Bleed Soft Ice Technical Band -->
      <div class="ap-spec-band">
        <div class="wm-section-label" style="margin-bottom:2mm;">技术与工艺参数 · TECHNICAL SPECIFICATION</div>
        <table class="hairline-spec-table">
          <tbody>
            <tr><th>产品型号 / 名称</th><td><strong>${esc(p.code)}</strong> ${esc(p.name.zh)}（${esc(p.name.en)}）</td></tr>
            <tr><th>所属系列</th><td>${esc(sObj ? sObj.name.zh : "")}</td></tr>
            <tr><th>适用范围</th><td><strong>${esc(p.scope.zh)}</strong></td></tr>
            <tr><th>产品形态</th><td>${esc(formText)}</td></tr>
            <tr><th>推荐工艺说明</th><td>${esc(p.processNote.zh)}</td></tr>
            <tr><th>配套协同建议</th><td>${esc(p.pairing.zh)}</td></tr>
            <tr><th>包装规格</th><td>${esc(p.packaging.zh)}</td></tr>
          </tbody>
        </table>
      </div>

      <div class="ap-app-foot">
        <div>
          <strong style="color:var(--navy-900);">典型应用行业：</strong>
          <span style="color:var(--slate-700);">${esc(industriesText)}</span>
        </div>
        <strong style="color:var(--teal-600);white-space:nowrap;">支持免费试样对接</strong>
      </div>
    `;
    return wrapInnerPage(pageNum, `FLAGSHIP ${p.code}`, content);
  }

  function buildSeriesPage(pageNum, seriesId, calloutHtml) {
    const sObj = DATA.series.find((s) => s.id === seriesId);
    const items = DATA.products.filter((p) => p.series === seriesId);

    const groupsHtml = sObj.subSeries.map((sub) => {
      const subItems = items.filter((p) => p.subSeries === sub.id);
      return `
        <div class="spec-group-block">
          <div class="spec-group-head">
            <h3>${esc(sub.name.zh)}</h3>
            <span>${subItems.length} 款配方</span>
          </div>
          <table class="spec-list-table">
            <tbody>
              ${subItems.map((p) => `
                <tr class="${p.isStar ? "is-star-row" : ""}">
                  <td class="spec-col-code">${esc(p.code)}${p.isStar ? " ★" : ""}</td>
                  <td class="spec-col-main">
                    <strong>${esc(p.name.zh)}</strong>${p.sgsReportNo ? `<span class="sgs-mini-pill">SGS RoHS ✓</span>` : ""}
                    <span>${esc(p.summary.zh)}</span>
                  </td>
                  <td class="spec-col-form">${p.form === "powder" ? "粉剂" : "液剂"}</td>
                  <td class="spec-col-scope">${esc(p.scope.zh)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    }).join("");

    const content = `
      <div class="ed-hero-bar">
        <div class="ed-hero-left">
          <div class="ed-chapter-num">${esc(sObj.code)}<span>.</span></div>
          <div>
            <div class="inner-eyebrow">SERIES ${esc(sObj.code)} · ${esc(sObj.name.en)}</div>
            <h2 class="inner-title">${esc(sObj.name.zh)}（共 ${items.length} 款）</h2>
            <p class="inner-subtitle">${esc(sObj.desc.zh)}</p>
          </div>
        </div>
        <span class="ed-tag-right">${items.length} FORMULAS</span>
      </div>

      ${groupsHtml}

      ${calloutHtml ? `<div class="ed-callout-bar">${calloutHtml}</div>` : ""}
    `;
    return wrapInnerPage(pageNum, `${sObj.code} ${sObj.name.en}`, content);
  }

  function buildP15Aux() {
    const auxItems = DATA.products.filter((p) => p.series === "auxiliary");
    const chains = DATA.solutions.slice(0, 3);
    const content = `
      <div class="ed-hero-bar">
        <div class="ed-hero-left">
          <div class="ed-chapter-num">06<span>.</span></div>
          <div>
            <div class="inner-eyebrow">SERIES 06 · AUXILIARIES &amp; PROCESS FLOWS</div>
            <h2 class="inner-title">辅助性产品（3款）与标准工艺链</h2>
            <p class="inner-subtitle">涵盖 JG-600A 锌系皮膜配套促进剂、表调与钢铁防锈剂，助力整线工艺高效协同</p>
          </div>
        </div>
        <span class="ed-tag-right">WORKFLOWS</span>
      </div>

      <!-- Borderless Watermark Auxiliaries -->
      <div class="p15-aux-wm">
        ${auxItems.map((p, idx) => `
          <div class="wm-item">
            <div class="wm-num">0${idx + 1}</div>
            <div class="wm-title">${esc(p.code)} · ${esc(p.name.zh)}</div>
            <div style="font-size:9.2px;font-weight:700;color:var(--teal-600);margin:3px 0;">适用：${esc(p.scope.zh)}（${p.form === "powder" ? "粉剂" : "液剂"}）</div>
            <p class="wm-desc">${esc(p.summary.zh)}</p>
          </div>
        `).join("")}
      </div>

      <!-- Flowing Connected Dot-and-Line Ribbons -->
      <div class="wm-section-label">三大典型金属表面处理工艺搭配链 · PROCESS FLOWCHARTS</div>
      ${chains.map((sol) => `
        <div class="p15-ribbon-block">
          <div class="p15-ribbon-title">${esc(sol.title.zh)}</div>
          <div class="p15-flow-steps">
            ${sol.steps.map((st, idx) => `
              ${idx > 0 ? `<div class="p15-flow-arrow"></div>` : ""}
              <div class="p15-flow-node">
                <div class="p15-flow-dot">${esc(st.step)}</div>
                <h5>${esc(st.title.zh)}</h5>
                <span>${esc(st.codes.join(" / "))}</span>
              </div>
            `).join("")}
          </div>
        </div>
      `).join("")}
    `;
    return wrapInnerPage(15, "AUXILIARIES & PROCESS CHAINS", content);
  }

  function buildP16Sgs() {
    const r = DATA.certifications.sgsRoHS;
    const content = `
      <div class="ed-hero-bar">
        <div class="ed-hero-left">
          <div class="ed-chapter-num">07<span>.</span></div>
          <div>
            <div class="inner-eyebrow">SGS-CSTC · EU ROHS 2.0 BILINGUAL REPORT</div>
            <h2 class="inner-title">SGS 权威环保合规检测报告（中英双语）</h2>
            <p class="inner-subtitle">严控环保合规标准 · 代表配方 JG-502 通过欧盟 RoHS 十项限用物质检测</p>
          </div>
        </div>
        <span class="ed-tag-right">${esc(r.reportNo)}</span>
      </div>

      <div class="sgs-bi-grid">
        <div class="sgs-bi-col">
          <div class="sgs-bi-col-title">
            <span>中文检测报告摘要</span>
            <span class="sgs-bi-verdict">✓ ${esc(r.conclusion.zh)}</span>
          </div>
          <div><strong>报告编号：</strong>${esc(r.reportNo)}（工作号 ${esc(r.workOrderNo)}）</div>
          <div><strong>报告日期：</strong>${esc(r.date.zh)}</div>
          <div><strong>检测机构：</strong>${esc(r.lab.zh)}</div>
          <div><strong>受检样品：</strong>${esc(r.sampleName.zh)}</div>
          <div><strong>检测要求：</strong>${esc(r.directive.zh)}</div>
        </div>
        <div class="sgs-bi-col">
          <div class="sgs-bi-col-title">
            <span>English Official Test Summary</span>
            <span class="sgs-bi-verdict">✓ ${esc(r.conclusion.en)}</span>
          </div>
          <div><strong>Report No.:</strong> ${esc(r.reportNo)} (Order ${esc(r.workOrderNo)})</div>
          <div><strong>Report Date:</strong> ${esc(r.date.en)}</div>
          <div><strong>Testing Lab:</strong> ${esc(r.lab.en)}</div>
          <div><strong>Sample:</strong> ${esc(r.sampleName.en)}</div>
          <div><strong>Directive:</strong> ${esc(r.directive.en)}</div>
        </div>
      </div>

      <div class="wm-section-label">欧盟 RoHS 2.0 十项限用物质实测数据 · TEST RESULTS (UNIT: mg/kg)</div>
      <table class="sgs-a4-table">
        <thead>
          <tr>
            <th>检测项目 / Test Item</th>
            <th>欧盟限值 / Limit</th>
            <th>检出限 / MDL</th>
            <th>实测结果 / Result</th>
            <th>判定 / Status</th>
          </tr>
        </thead>
        <tbody>
          ${r.items.map((it) => `
            <tr>
              <td><strong>${esc(it.name.zh)}</strong> <span style="color:var(--slate-500);">/ ${esc(it.name.en)}</span></td>
              <td>${esc(it.limit)}</td>
              <td>${esc(it.mdl)} mg/kg</td>
              <td style="font-family:monospace;font-weight:700;color:var(--navy-800);">${esc(it.result.zh)}</td>
              <td style="font-weight:800;color:var(--teal-600);">✓ ${esc(r.conclusion.zh)} / ${esc(r.conclusion.en)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="sgs-a4-foot">
        <div><strong>检测方法 / Test Methods：</strong>${esc(r.methods.zh)}</div>
        <div style="margin-top:2px;"><strong>企业更名与核验说明：</strong>${esc(r.entityNote.zh)} · 官方防伪核验码：<strong>${esc(r.verifyCode)}</strong></div>
      </div>
    `;
    return wrapInnerPage(16, "SGS ROHS BILINGUAL REPORT", content);
  }

  function buildP17Service() {
    const as = DATA.afterSales;
    const flowSteps = [
      { n: "01", t: "需求沟通", d: "确认基材与工况" },
      { n: "02", t: "工艺选型", d: "1V1 匹配 JG 配方" },
      { n: "03", t: "免费试样", d: "带工件实测对比" },
      { n: "04", t: "参数调优", d: "指导浓度温度节拍" },
      { n: "05", t: "随叫随到", d: "全程跟踪快速兜底" }
    ];
    const content = `
      <div class="ed-hero-bar">
        <div class="ed-hero-left">
          <div class="ed-chapter-num">08<span>.</span></div>
          <div>
            <div class="inner-eyebrow">ON-CALL AFTER-SALES &amp; APPLICATION INDUSTRIES</div>
            <h2 class="inner-title">随叫随到售后服务与八大应用行业</h2>
            <p class="inner-subtitle">以服务为核心——客户问题随叫随到、真诚热情服务态度，全周期护航产线稳定与交付良品率</p>
          </div>
        </div>
        <span class="ed-tag-right">随叫随到</span>
      </div>

      <!-- After-Sales 4-Pillar Hairline Commitment -->
      <div class="wm-section-label">核心售后服务保障 · ON-CALL SERVICE PROMISE</div>
      <div class="p17-aftersales-strip">
        ${as.pillars.map((pl) => `
          <div class="p17-as-col">
            <div class="p17-as-num">${esc(pl.num)}</div>
            <h4>${esc(pl.title.zh)}</h4>
            <p>${esc(pl.desc.zh)}</p>
          </div>
        `).join("")}
      </div>

      <!-- Flowing Service Ribbon -->
      <div class="p16-service-ribbon">
        <div class="wm-section-label" style="margin-bottom:2.2mm;">五步技术对接与售后护航闭环 · SERVICE PROCESS</div>
        <div class="p15-flow-steps">
          ${flowSteps.map((st, idx) => `
            ${idx > 0 ? `<div class="p15-flow-arrow"></div>` : ""}
            <div class="p15-flow-node">
              <div class="p15-flow-dot">${esc(st.n)}</div>
              <h5>${esc(st.t)}</h5>
              <span style="color:var(--slate-600);font-weight:500;">${esc(st.d)}</span>
            </div>
          `).join("")}
        </div>
      </div>

      <!-- 2-Col Hairline Editorial Industry Index -->
      <div class="wm-section-label">核心服务行业与应用场景 · APPLICATION INDUSTRIES</div>
      <div class="p16-ind-2col">
        ${DATA.industries.map((ind, idx) => `
          <div class="p16-ind-row">
            <span class="p16-ind-idx">0${idx + 1}</span>
            <div>
              <h4>${esc(ind.name.zh)}（${esc(ind.name.en)}）</h4>
              <p>${esc(ind.desc.zh)}</p>
            </div>
          </div>
        `).join("")}
      </div>
    `;
    return wrapInnerPage(17, "AFTER-SALES & INDUSTRIES", content);
  }

  function buildP18BackCover() {
    const qrHtml = DATA.contact.wechatQrImage
      ? `<img src="${esc(DATA.contact.wechatQrImage)}" alt="微信二维码" />`
      : `<span>微信 / 公众号<br/>二维码预留位</span>`;

    return `
      <section class="a4-page back-cover-page" data-page-index="17">
        <div class="back-top-brand">
          <img src="assets/images/logo.jpg" alt="Logo" />
          <div>
            <div style="font-size:19px;font-weight:800;">${esc(DATA.company.name.zh)}</div>
            <div style="font-size:11px;color:#7ef2eb;font-weight:600;">${esc(DATA.company.name.en)}</div>
          </div>
        </div>

        <div style="margin:auto 0;">
          <div style="font-size:11px;letter-spacing:0.15em;color:#7ef2eb;font-weight:700;margin-bottom:6px;">CONTACT YOUJIE NEW MATERIALS</div>
          <h2 style="margin:0 0 18px;font-size:26px;font-weight:800;">产品试样 · 技术随叫随到 · 商务合作</h2>

          <div class="back-editorial-split">
            <div>
              <div class="back-contact-line">
                <span>产品技术 / 售后支持（范先生）</span>
                <strong style="font-size:21px;color:#7ef2eb;">${esc(DATA.contact.techContact.phone)}</strong>
              </div>
              <div class="back-contact-line">
                <span>整体业务 / 商务合作（刘小姐）</span>
                <strong style="font-size:21px;color:#ffffff;">${esc(DATA.contact.businessContact.phone)}</strong>
              </div>
              <div class="back-contact-line">
                <span>公司地址 / ADDRESS</span>
                <strong style="font-size:13px;">${esc(DATA.company.address.zh)}</strong>
              </div>
              <div class="back-contact-line" style="margin-bottom:0;">
                <span>服务承诺 / SERVICE COMMITMENT</span>
                <strong style="font-size:12px;">${esc(DATA.contact.serviceHours.zh)}</strong>
              </div>
              ${DATA.contact.email ? `
                <div class="back-contact-line" style="margin-top:4mm;margin-bottom:0;">
                  <span>企业邮箱 / EMAIL</span>
                  <strong style="font-size:13px;">${esc(DATA.contact.email)}</strong>
                </div>
              ` : ""}
            </div>

            <div class="back-qr-box">
              <div class="back-qr-slot">${qrHtml}</div>
              <div style="font-size:11.5px;font-weight:800;">扫码关注公众号 / 添加微信</div>
              <div style="font-size:9.5px;color:#64748b;margin-top:2px;">支持配方选型 · 报价试样</div>
            </div>
          </div>
        </div>

        <div class="back-bottom-slogan">
          <div style="font-size:14px;font-weight:800;letter-spacing:0.08em;color:#7ef2eb;">${esc(DATA.company.tagline.zh)}</div>
          <div style="font-size:10.5px;color:#cbd5e1;margin-top:4px;">前身：东莞市洁高金属科技有限公司（始创于2007年） · 2026年升级更名 · 持续稳健运营</div>
        </div>
      </section>
    `;
  }

  function renderAllPages() {
    const html = [
      buildP01(),
      buildP02(),
      buildP03Toc(),
      buildP04Matrix(),
      buildFlagshipPage(5, "JG-861", "五金制造、汽车钢铁结构件、紧固件、冷轧板喷涂/电镀前处理"),
      buildFlagshipPage(6, "JG-865", "重油污五金件、机械加工轴齿、铜配件及不锈钢电镀前处理"),
      buildFlagshipPage(7, "JG-204", "精密五金、轴承齿轮、钢铁/铜/不锈钢多材质通用清洗工序"),
      buildFlagshipPage(8, "JG-102", "五金烤漆、环氧漆、聚氨酯及多层复合涂层不良品返工脱漆"),
      buildFlagshipPage(9, "JG-105", "电泳涂装流水线挂具定期清理、电泳不良品整体剥离返工"),
      buildSeriesPage(10, "degreasing-powder", "<strong>选型提示：</strong>除油粉系列均采用高水溶性配方；重油污钢铁优先选用 <strong>JG-861 / JG-865</strong>，锌合金电镀建议搭配 <strong>JG-862 + JG-866A + JG-301</strong>。"),
      buildSeriesPage(11, "degreasing-liquid", "<strong>选型提示：</strong>纯铝及3C铝壳推荐使用 <strong>JG-205</strong>；高硅压铸铝 ADC12 推荐使用三合一清洗剂 <strong>JG-206</strong>；钢铁可循环除锈推荐 <strong>JG-209</strong>。"),
      buildSeriesPage(12, "functional", "<strong>多场景协同说明：</strong><strong>JG-705</strong> 同款配方兼顾「压铸铝 ADC12 拉白」与「金属镀银产品保护」（亦列于保护剂系列第35项），一剂多用，满足多品类工厂精简物料需求。"),
      buildSeriesPage(13, "protective", "<strong>协同提示：</strong>冷轧板及钢铁使用 <strong>JG-600A 锌系皮膜剂</strong> 时，建议配套 <strong>JG-600C 表调</strong> 与 <strong>JG-600B 促进剂</strong>；<strong>JG-705</strong> 同步支持压铸铝 ADC12 拉白工艺。"),
      buildSeriesPage(14, "paint-stripper", "<strong>挂具专项提示：</strong>光油涂装挂具专脱推荐 <strong>JG-103</strong>；电泳涂装挂具专脱推荐明星款 <strong>JG-105</strong>；黑泳厚涂层高温深溶推荐 <strong>JG-109A</strong>（80–95℃）。"),
      buildP15Aux(),
      buildP16Sgs(),
      buildP17Service(),
      buildP18BackCover()
    ].join("");

    document.getElementById("brochureStage").innerHTML = html;

    document.querySelectorAll("[data-jump-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentPage = Number(btn.dataset.jumpPage);
        syncFlipState();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  function syncFlipState() {
    const pages = document.querySelectorAll(".a4-page");
    pages.forEach((el, idx) => {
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

    document.getElementById("exportPdfBtn").addEventListener("click", () => {
      window.print();
    });

    document.addEventListener("keydown", (e) => {
      if (!stage.classList.contains("is-flipbook")) return;
      if (e.key === "ArrowLeft" && currentPage > 0) {
        currentPage--;
        syncFlipState();
      } else if (e.key === "ArrowRight" && currentPage < TOTAL_PAGES - 1) {
        currentPage++;
        syncFlipState();
      }
    });
  }

  renderAllPages();
  initControls();
  syncFlipState();
})();
