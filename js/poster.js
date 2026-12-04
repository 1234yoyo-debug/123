/**
 * 优洁（东莞）新材料技术有限公司 · 微信公众号推文精华长图（750px 规范版）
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

  function renderVisual(product) {
    if (product.image) {
      return `<img src="${esc(product.image)}" alt="${esc(product.code)}" />`;
    }
    return `<span>${esc(product.code)}</span>`;
  }

  function renderPoster() {
    const starOrder = ["JG-861", "JG-865", "JG-204", "JG-102", "JG-105"];
    const starList = starOrder
      .map((c) => DATA.products.find((p) => p.code === c))
      .filter(Boolean);

    const substrateQuick = [
      {
        title: "钢铁 / 冷轧板 / 镀锌件",
        note: "重油脱脂 · 磷化皮膜 · 除锈防锈",
        accent: "#24406b",
        items: [
          { code: "JG-861", tag: "高温除油粉", star: true },
          { code: "JG-865", tag: "黑碱强力脱脂", star: true },
          { code: "JG-209", tag: "循环除锈剂" },
          { code: "JG-600A/B/C", tag: "锌系皮膜组合" },
          { code: "JG-610", tag: "环保皮膜剂" },
          { code: "JG-704", tag: "水性防锈剂" }
        ]
      },
      {
        title: "压铸铝 ADC12 / 纯铝",
        note: "去油拉白 · 除硅灰 · 蓝膜本色钝化",
        accent: "#1f6f8b",
        items: [
          { code: "JG-206", tag: "ADC12三合一清洗", star: true },
          { code: "JG-205", tag: "纯铝环保除油" },
          { code: "JG-705", tag: "压铸铝表面拉白" },
          { code: "JG-501", tag: "铝蓝膜钝化" },
          { code: "JG-502", tag: "铝本色钝化" },
          { code: "JG-503", tag: "无铬强钝化" }
        ]
      },
      {
        title: "锌合金压铸 / 卫浴五金",
        note: "防腐蚀温和除油 · 除蜡脱膜",
        accent: "#1f7a6e",
        items: [
          { code: "JG-862", tag: "锌合金除油粉" },
          { code: "JG-866A", tag: "微波超声波除蜡" },
          { code: "JG-811", tag: "低温精密清洗" },
          { code: "JG-301", tag: "锌合金脱膜粉" },
          { code: "JG-302", tag: "高效除垢剂" }
        ]
      },
      {
        title: "黄铜 / 紫铜 / 端子",
        note: "免酸洗抛光 · 钝化抗变色",
        accent: "#a36a2d",
        items: [
          { code: "JG-701", tag: "环保铜酸洗" },
          { code: "JG-701A", tag: "精密镜面抛光" },
          { code: "JG-702", tag: "光亮防氧化" },
          { code: "JG-703", tag: "无铬长效钝化" },
          { code: "JG-863", tag: "铜件专用除油粉" }
        ]
      },
      {
        title: "不锈钢精密构件",
        note: "前处理脱脂 · 电解抛光增亮",
        accent: "#3a688a",
        items: [
          { code: "JG-865", tag: "前处理黑碱除油", star: true },
          { code: "JG-204", tag: "多功能清洗剂", star: true },
          { code: "JG-601", tag: "电解抛光增亮" },
          { code: "JG-602", tag: "不锈钢本色钝化" }
        ]
      },
      {
        title: "光油/电泳挂具 & 镀金银",
        note: "漆膜返工剥离 · 贵金属保护",
        accent: "#9c5678",
        items: [
          { code: "JG-102", tag: "强力多层烤漆", star: true },
          { code: "JG-105", tag: "电泳挂具专脱", star: true },
          { code: "JG-103", tag: "光油挂具剥离" },
          { code: "JG-705", tag: "镀银抗硫变色" },
          { code: "JG-706", tag: "镀金防变色保护" }
        ]
      }
    ];

    const qrHtml = DATA.contact.wechatQrImage
      ? `<img src="${esc(DATA.contact.wechatQrImage)}" alt="微信二维码" style="width:100%;height:100%;object-fit:cover;border-radius:6px;" />`
      : `<span>扫码添加微信<br/>免费试样报价<br/>（二维码预留位）</span>`;

    const html = `
      <!-- 1. Halftone Cyan Magazine Hero -->
      <section class="wp-hero">
        <div class="wp-hero-inner">
          <div class="wp-brand-row">
            <div class="wp-brand-left">
              <img src="assets/images/logo-mark-transparent.png" alt="Logo" />
              <div>
                <strong>${esc(DATA.company.name.zh)}</strong>
                <span>${esc(DATA.company.tagline.zh)}</span>
              </div>
            </div>
            <div class="wp-hero-badge">EST. 2007 · 6大系列 47款 JG 配方</div>
          </div>
          <h1>2026 金属表面处理<br/>全流程选型精华长图</h1>
          <p>专注除油清洗、抛光脱膜、皮膜钝化、涂装脱漆与防锈助剂研发应用。支持来件免费试样，技术问题随叫随到。</p>
        </div>
      </section>

      <!-- 2. Trust Strip -->
      <section class="wp-trust-strip">
        <div class="wp-trust-item">
          <strong>2007—至今</strong>
          <span>近 20 年表面处理积淀</span>
        </div>
        <div class="wp-trust-item">
          <strong>6 系列 · 47 款</strong>
          <span>全材质成熟工艺配方</span>
        </div>
        <div class="wp-trust-item">
          <strong>RoHS 2.0</strong>
          <span>SGS 欧盟十项未检出</span>
        </div>
      </section>

      <!-- 3. Star Products -->
      <section class="wp-star-band">
        <div class="wp-sec-head">
          <div>
            <div class="wp-sec-eyebrow">FLAGSHIP RECOMMENDATIONS · 01</div>
            <h2>五大核心明星主力产品</h2>
            <p>经过上千家制造产线长期验证的主力配方，高效率、低损耗</p>
          </div>
          <div class="wp-sec-num" style="color:rgba(255,255,255,0.2);">01</div>
        </div>
        <div class="wp-star-cards">
          ${starList.map((p) => `
            <article class="wp-star-card">
              <div class="wp-star-visual">${renderVisual(p)}</div>
              <div>
                <div class="wp-star-top">
                  <span class="wp-star-code">${esc(p.code)}</span>
                  <span class="wp-star-badge">★ 明星主力</span>
                  <span style="font-size:12px;color:#b7d7e6;">${esc(p.scope.zh)}</span>
                </div>
                <h3>${esc(p.name.zh)}</h3>
                <p>${esc(p.summary.zh)}</p>
              </div>
            </article>
          `).join("")}
        </div>
      </section>

      <!-- 4. Complete 47-Product Directory -->
      <section class="wp-section">
        <div class="wp-sec-head">
          <div>
            <div class="wp-sec-eyebrow">COMPLETE 47-PRODUCT DIRECTORY · 02</div>
            <h2>6 大系列 · 47 款产品速查全表</h2>
            <p>按系列清晰归纳，方便采购与工程快速核对型号与基材</p>
          </div>
          <div class="wp-sec-num">02</div>
        </div>
        <div class="wp-series-stack">
          ${DATA.series.map((s) => {
            const items = DATA.products.filter((p) => p.series === s.id);
            return `
              <div class="wp-series-group">
                <div class="wp-series-group-head">
                  <div class="wp-series-group-title">
                    <span class="wp-series-num">${esc(s.code)}</span>
                    <h3>${esc(s.name.zh)}</h3>
                  </div>
                  <span class="wp-series-count">共 ${items.length} 款</span>
                </div>
                <table class="wp-series-table">
                  <tbody>
                    ${items.map((p) => `
                      <tr class="${p.isStar ? "is-star-tr" : ""}">
                        <td class="wp-td-code">${esc(p.code)}${p.isStar ? " ★" : ""}</td>
                        <td class="wp-td-name">${esc(p.name.zh)}</td>
                        <td class="wp-td-scope">${esc(p.scope.zh)}</td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            `;
          }).join("")}
        </div>
      </section>

      <!-- 5. Overhauled Structured Substrate Matrix (Crisp Pills + Highlighted Stars) -->
      <section class="wp-section wp-section-ice">
        <div class="wp-sec-head">
          <div>
            <div class="wp-sec-eyebrow">BY METAL SUBSTRATE · 03</div>
            <h2>按工件材质快速找对药剂</h2>
            <p>按 6 大基材分类高亮对应型号 · 深色标记 ★ 为优先推荐明星产品</p>
          </div>
          <div class="wp-sec-num">03</div>
        </div>
        <div class="wp-sub-cards">
          ${substrateQuick.map((item, idx) => `
            <article class="wp-sub-card" style="--sub-accent:${item.accent};">
              <div class="wp-sub-card-top">
                <div class="wp-sub-card-title">
                  <span class="wp-sub-badge">0${idx + 1}</span>
                  <h4>${esc(item.title)}</h4>
                </div>
                <span class="wp-sub-note">${esc(item.note)}</span>
              </div>
              <div class="wp-sub-pills">
                ${item.items.map((prod) => `
                  <span class="wp-prod-pill ${prod.star ? "is-star" : ""}">
                    <strong>${prod.star ? "★ " : ""}${esc(prod.code)}</strong>
                    <span>${esc(prod.tag)}</span>
                  </span>
                `).join("")}
              </div>
            </article>
          `).join("")}
        </div>
      </section>

      <!-- 6. SGS RoHS 2.0 Compliance -->
      ${(() => {
        const sgs = DATA.certifications && DATA.certifications.sgsRoHS;
        if (!sgs) return "";
        return `
      <section class="wp-section">
        <div class="wp-sec-head">
          <div>
            <div class="wp-sec-eyebrow">SGS ROHS 2.0 COMPLIANCE · 04</div>
            <h2>权威环保合规检测 · 中英双语报告</h2>
            <p>${esc(sgs.sampleName.zh)} 已通过 EU RoHS 2.0 全部十项限用物质检测</p>
          </div>
          <div class="wp-sec-num">04</div>
        </div>
        <div class="wp-sgs-meta">
          <div>
            <span style="display:block;font-size:11px;color:#526a82;font-weight:700;">报告编号 REPORT NO.</span>
            <strong style="color:#24406b;font-size:14.5px;">${esc(sgs.reportNo)}</strong>
          </div>
          <div>
            <span style="display:block;font-size:11px;color:#526a82;font-weight:700;">检测机构 TESTING LAB</span>
            <strong style="color:#0f2136;font-size:13.5px;">${esc(sgs.lab.zh)}</strong>
          </div>
          <div>
            <span style="display:block;font-size:11px;color:#526a82;font-weight:700;">综合结论 CONCLUSION</span>
            <strong style="color:#16655b;font-size:14px;">✓ 全部未检出 (ND)</strong>
          </div>
        </div>
        <table class="wp-series-table">
          <tbody>
            ${sgs.items.map((it) => `
              <tr>
                <td class="wp-td-name">${esc(it.name.zh)} <small style="color:#526a82;">${esc(it.name.en)}</small></td>
                <td>限值 ${esc(it.limit)}</td>
                <td><strong>${esc(it.result.zh)}</strong></td>
                <td style="color:#16655b;font-weight:800;">✓ 符合</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </section>`;
      })()}

      <!-- 7. Real Cases & After-Sales -->
      <section class="wp-section">
        <div class="wp-sec-head">
          <div>
            <div class="wp-sec-eyebrow">REAL WORKPIECE RESULTS · 05</div>
            <h2>JG-206 产线清洗前后实拍对比</h2>
            <p>一次彻底脱除压铸脱模油污与黑灰硅垢，还原均一银亮金属本色</p>
          </div>
          <div class="wp-sec-num">05</div>
        </div>
        <div class="wp-cases-2col" style="margin-bottom:18px;">
          ${(DATA.effectCases || []).slice(0, 2).map((cs) => `
            <div class="wp-case-item">
              <img src="${esc(cs.image)}" alt="${esc(cs.title.zh)}" />
              <div class="wp-case-cap">
                <strong style="color:#24406b;display:block;margin-bottom:3px;">${esc(cs.title.zh)}</strong>
                ${esc(cs.desc.zh)}
              </div>
            </div>
          `).join("")}
        </div>
        <div class="wp-aftersales-grid">
          ${DATA.afterSales.pillars.map((pl) => `
            <div class="wp-as-cell">
              <h4>${esc(pl.num)} · ${esc(pl.title.zh)}</h4>
              <p>${esc(pl.desc.zh)}</p>
            </div>
          `).join("")}
        </div>
      </section>

      <!-- 8. Company Presence -->
      <section class="wp-section">
        <div class="wp-sec-head">
          <div>
            <div class="wp-sec-eyebrow">ABOUT YOUJIE · 06</div>
            <h2>走进优洁（东莞）新材料技术有限公司</h2>
            <p>立足东莞常平司马环保工业路，服务五金卫浴、汽车配件、3C电子及压铸新能源行业</p>
          </div>
          <div class="wp-sec-num">06</div>
        </div>
        <div class="wp-photos-grid">
          <div class="wp-lk-photo">
            <img src="assets/images/company-entrance.jpg" alt="公司正门形象" />
            <span class="wp-lk-cap">FIG 01 · 公司正门实景（常平司马环保工业路5号）</span>
          </div>
          <div class="wp-lk-photo">
            <img src="assets/images/company-culture.jpg" alt="企业文化展示墙" />
            <span class="wp-lk-cap">FIG 02 · 企业文化 · 专业、高效、洁净、共赢</span>
          </div>
        </div>
        <div class="wp-slogan-bar">优在专业、洁在细节，以客为尊、务实守信</div>
      </section>

      <!-- 9. Conversion Footer -->
      <section class="wp-footer-card">
        <div class="wp-footer-flex">
          <div>
            <div style="font-size:12px;font-weight:700;color:#9ee0ee;letter-spacing:0.1em;">ON-CALL TECH SUPPORT &amp; BUSINESS INQUIRY</div>
            <h2 style="margin:4px 0 10px;font-size:22px;">随叫随到试样 · 双线专人服务</h2>
            <div style="font-size:14px;color:#dbeafe;">产品技术 / 售后支持：<strong>范先生</strong></div>
            <div class="wp-phone-big" style="margin-bottom:8px;">${esc(DATA.contact.techContact.phone)}</div>
            <div style="font-size:14.5px;color:#dbeafe;margin-bottom:10px;">整体业务 / 商务合作：<strong>刘小姐 ${esc(DATA.contact.businessContact.phone)}</strong></div>
            <div style="font-size:13px;color:#dbeafe;line-height:1.65;">
              <div><strong>公司名称：</strong>${esc(DATA.company.name.zh)}</div>
              <div><strong>公司地址：</strong>${esc(DATA.company.address.zh)}</div>
            </div>
          </div>
          <div class="wp-qr-card">
            <div class="wp-qr-slot">${qrHtml}</div>
            <div style="font-size:13px;font-weight:800;">长按识别添加微信</div>
            <div style="font-size:11.5px;color:#526a82;">领电子名片与完整目录</div>
          </div>
        </div>
        <div class="wp-bottom-cta">
          点击「阅读原文」访问优洁新材官网，或查看网页同款《可翻页产品目录》与《手机电子名片》
        </div>
      </section>
    `;

    document.getElementById("posterCanvas").innerHTML = html;
  }

  function initToolbar() {
    const canvas = document.getElementById("posterCanvas");
    const btn750 = document.getElementById("width750Btn");
    const btn390 = document.getElementById("width390Btn");

    btn750.addEventListener("click", () => {
      canvas.classList.remove("is-mobile-preview");
      btn750.classList.add("is-active");
      btn390.classList.remove("is-active");
    });

    btn390.addEventListener("click", () => {
      canvas.classList.add("is-mobile-preview");
      btn390.classList.add("is-active");
      btn750.classList.remove("is-active");
    });

    document.getElementById("posterPrintBtn").addEventListener("click", () => {
      window.print();
    });
  }

  renderPoster();
  initToolbar();
})();
