/**
 * 优洁（东莞）新材料技术有限公司 · 微信公众号推文精华长图（三版融合去卡片化渲染）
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
        <rect x="35" y="54" width="70" height="46" rx="6" fill="#ffffff"/>
        <rect x="35" y="54" width="70" height="9" rx="2" fill="#00A39B"/>
        <text x="70" y="81" text-anchor="middle" font-size="15.5" font-weight="800" fill="#00306E">${esc(product.code)}</text>
        <text x="70" y="94" text-anchor="middle" font-size="7.5" font-weight="700" fill="#475569">YOUJIE SERIES</text>
      </svg>`;
  }

  function renderPoster() {
    const starOrder = ["JG-861", "JG-865", "JG-204", "JG-102", "JG-105"];
    const starList = starOrder
      .map((c) => DATA.products.find((p) => p.code === c))
      .filter(Boolean);

    const substrateQuick = [
      { title: "钢铁 / 冷轧板", codes: "JG-861★ · JG-865★ · JG-209 · JG-600A/B/C · JG-610 · JG-704" },
      { title: "压铸铝 ADC12 / 纯铝", codes: "JG-206 · JG-205 · JG-705拉白 · JG-501/502/503" },
      { title: "锌合金", codes: "JG-862 · JG-866A · JG-811 · JG-301 · JG-302" },
      { title: "黄铜 / 紫铜", codes: "JG-701 · JG-701A · JG-702 · JG-703 · JG-863" },
      { title: "不锈钢", codes: "JG-865★ · JG-204★ · JG-601电解抛光 · JG-602钝化" },
      { title: "光油/电泳挂具 & 镀金银", codes: "JG-103(光油) · JG-105★(电泳) · JG-705 · JG-706" }
    ];

    const qrHtml = DATA.contact.wechatQrImage
      ? `<img src="${esc(DATA.contact.wechatQrImage)}" alt="微信二维码" />`
      : `<span>长按关注公众号 /<br/>添加范先生或刘小姐微信<br/>（二维码预留位）</span>`;

    const html = `
      <!-- 1. Diagonal Slanted Hero (Style B) -->
      <section class="wp-hero">
        <img src="assets/images/hero-2.png" alt="优洁新材金属表面处理" class="wp-hero-bg" />
        <div class="wp-hero-scrim"></div>
        <div class="wp-hero-inner">
          <div class="wp-brand-pill">
            <img src="assets/images/logo.jpg" alt="Logo" />
            <div>
              <strong>${esc(DATA.company.name.zh)}</strong>
              <span>${esc(DATA.company.tagline.zh)}</span>
            </div>
          </div>
          <div class="wp-hero-badge">2007 洁高启航 → 2026 优洁升级 · 持续稳健运营</div>
          <h1>2026 金属表面处理<br/>全流程产品精华指南</h1>
          <p>覆盖除油清洗、抛光脱膜、皮膜钝化、涂装脱漆与防锈助剂 6 大系列 47 款成熟配方，助力制造企业提质降本、绿色合规。</p>
        </div>
      </section>

      <!-- 2. Unboxed Hairline Trust Strip -->
      <section class="wp-trust-strip">
        <div class="wp-trust-item">
          <strong>2007</strong>
          <span>近20年行业积淀</span>
        </div>
        <div class="wp-trust-item">
          <strong>6系列·47款</strong>
          <span>JG成熟工艺配方</span>
        </div>
        <div class="wp-trust-item">
          <strong>1V1试样</strong>
          <span>专属技术选型支持</span>
        </div>
      </section>

      <!-- 3. Style A Full-Bleed Dark Star Products Band (Zero Cards) -->
      <section class="wp-star-band">
        <div class="wp-sec-head">
          <div>
            <div class="wp-sec-eyebrow">FLAGSHIP RECOMMENDATIONS · 明星主力</div>
            <h2>五大核心明星产品</h2>
            <p>产线长期验证的主力型号，兼顾高效去污脱漆与长效槽液稳定</p>
          </div>
        </div>
        <div class="wp-star-rows">
          ${starList.map((p) => `
            <div class="wp-star-row">
              <div class="wp-star-visual">${renderVisual(p)}</div>
              <div>
                <div class="wp-star-top">
                  <span class="wp-star-code">${esc(p.code)}</span>
                  <span class="wp-star-badge">★ 明星主力</span>
                  <span class="wp-star-scope">${esc(p.scope.zh)}</span>
                </div>
                <h3>${esc(p.name.zh)}</h3>
                <p>${esc(p.summary.zh)}</p>
              </div>
            </div>
          `).join("")}
        </div>
      </section>

      <!-- 4. Style C Lookbook Hairline 6-Series 47-Product Directory -->
      <section class="wp-section">
        <div class="wp-sec-head">
          <div>
            <div class="wp-sec-eyebrow">COMPLETE 47-PRODUCT DIRECTORY · 细线目录全表</div>
            <h2>6 大系列 · 47 款产品速查全表</h2>
            <p>去框化清晰规格排表，方便采购与工程 10 秒核对型号与基材</p>
          </div>
        </div>
        <div class="wp-series-stack">
          ${DATA.series.map((s) => {
            const items = DATA.products.filter((p) => p.series === s.id);
            return `
              <div>
                <div class="wp-series-group-head">
                  <div class="wp-series-group-title">
                    <span class="wp-series-num">${esc(s.code)}<span>.</span></span>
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

      <!-- 5. Style B Watermark-Numbered Substrate Guide -->
      <section class="wp-section wp-section-ice">
        <div class="wp-sec-head">
          <div>
            <div class="wp-sec-eyebrow">BY METAL SUBSTRATE · 材质快查</div>
            <h2>按工件材质快速找对药剂</h2>
            <p>同款 JG-705 协同支持压铸铝拉白与镀银保护 · JG-600B/C 专配 JG-600A 皮膜使用</p>
          </div>
        </div>
        <div class="wp-sub-grid">
          ${substrateQuick.map((item, idx) => `
            <div class="wp-sub-item">
              <div class="wp-wm-num">0${idx + 1}</div>
              <h4>${esc(item.title)}</h4>
              <p>${item.codes.split(" · ").map((seg) => `<span style="display:inline-block;white-space:nowrap;">${esc(seg)}</span>`).join(" · ")}</p>
            </div>
          `).join("")}
        </div>
      </section>

      <!-- 5B. Bilingual SGS RoHS Compliance Section -->
      ${(() => {
        const sgs = DATA.certifications && DATA.certifications.sgsRoHS;
        if (!sgs) return "";
        return `
      <section class="wp-section">
        <div class="wp-sec-head">
          <div>
            <div class="wp-sec-eyebrow">SGS RoHS 2.0 · BILINGUAL COMPLIANCE</div>
            <h2>权威环保合规检测 · 中英双语报告</h2>
            <p>${esc(sgs.sampleName.zh)}（${esc(sgs.sampleName.en)}）已通过 EU RoHS 2.0 指令检测</p>
          </div>
          <div class="wp-sec-num">05</div>
        </div>
        <div class="wp-sgs-meta">
          <div>
            <span style="display:block;font-size:11px;color:#64748b;font-weight:700;">REPORT NO. · 报告编号</span>
            <strong style="color:#00306e;font-size:14px;">${esc(sgs.reportNo)}</strong>
            <div style="font-size:11px;color:#475569;margin-top:2px;">验证码：${esc(sgs.verifyCode)}</div>
          </div>
          <div>
            <span style="display:block;font-size:11px;color:#64748b;font-weight:700;">SAMPLE &amp; LAB · 样品与机构</span>
            <strong style="color:#0f172a;font-size:13px;">${esc(sgs.sampleName.zh)}</strong>
            <div style="font-size:11px;color:#475569;margin-top:2px;">${esc(sgs.lab.zh)} · ${esc(sgs.date.zh)}</div>
          </div>
          <div>
            <span style="display:block;font-size:11px;color:#64748b;font-weight:700;">CONCLUSION · 综合结论</span>
            <strong style="color:#007f78;font-size:13px;">${esc(sgs.conclusion.zh)}</strong>
            <div style="font-size:11px;color:#475569;margin-top:2px;">${esc(sgs.conclusion.en)}</div>
          </div>
        </div>
        <table class="wp-series-table">
          <thead>
            <tr>
              <th>检测项目（中/英对照）</th>
              <th style="width:14%;">限值 Limit</th>
              <th style="width:14%;">方法检出限</th>
              <th style="width:18%;">实测结果 Result</th>
              <th style="width:14%;">判定</th>
            </tr>
          </thead>
          <tbody>
            ${sgs.items.map((it) => `
              <tr>
                <td>
                  <strong>${esc(it.name.zh)}</strong>
                  <div style="font-size:11px;color:#64748b;">${esc(it.name.en)}</div>
                </td>
                <td>${esc(it.limit)}</td>
                <td>${esc(it.mdl)}</td>
                <td><strong>${esc(it.result.zh)}</strong> / ${esc(it.result.en)}</td>
                <td><strong style="color:#007f78;">${it.pass ? "✓ 符合" : "—"}</strong></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
        <div style="margin-top:10px;padding-top:10px;border-top:1px dashed #cbd5e1;font-size:11.5px;color:#475569;line-height:1.6;">
          <div><strong>检测依据：</strong>${esc(sgs.directive.zh)}（${esc(sgs.methods.zh)}）</div>
          <div><strong>送检主体说明：</strong>${esc(sgs.entityNote.zh)}（工单编号：${esc(sgs.workOrderNo)}）</div>
        </div>
      </section>`;
      })()}

      <!-- 6. Real JG-206 Effect Cases & On-Call After-Sales -->
      <section class="wp-section">
        <div class="wp-sec-head">
          <div>
            <div class="wp-sec-eyebrow">REAL RESULTS · 产线实拍对比</div>
            <h2>JG-206 压铸铝三合一清洗效果对比</h2>
            <p>实拍验证：压铸油污与硅灰一次洁净，表面均匀银亮</p>
          </div>
          <div class="wp-sec-num">06</div>
        </div>
        <div class="wp-cases-2col">
          ${(DATA.effectCases || []).slice(0, 2).map((cs) => `
            <div class="wp-case-item">
              <img src="${esc(cs.image)}" alt="${esc(cs.title.zh)}" />
              <div class="wp-case-cap">
                <strong style="color:#00306E;display:block;margin-bottom:2px;">${esc(cs.title.zh)}</strong>
                ${esc(cs.desc.zh)}
              </div>
            </div>
          `).join("")}
        </div>
      </section>

      <section class="wp-section">
        <div class="wp-sec-head">
          <div>
            <div class="wp-sec-eyebrow">ON-CALL SERVICE · 随叫随到售后服务</div>
            <h2>以服务为核心 · 客户问题随叫随到</h2>
            <p>不仅提供成熟配方，更以真诚热情的态度全程护航您的产线稳定</p>
          </div>
          <div class="wp-sec-num">07</div>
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

      <!-- 7. Frameless Lookbook Photos -->
      <section class="wp-section">
        <div class="wp-sec-head">
          <div>
            <div class="wp-sec-eyebrow">ABOUT YOUJIE · 走进优洁</div>
            <h2>优洁（东莞）新材料技术有限公司</h2>
            <p>服务五金卫浴、汽车配件、3C电子、压铸新能源、电镀涂装等制造领域</p>
          </div>
        </div>
        <div class="wp-photos-grid">
          <div class="wp-lk-photo">
            <img src="assets/images/company-entrance.jpg" alt="公司正门形象" />
            <span class="wp-lk-cap">FIG 01 · 公司正门实景（常平司马环保工业路）</span>
          </div>
          <div class="wp-lk-photo">
            <img src="assets/images/company-culture.jpg" alt="企业文化展示墙" />
            <span class="wp-lk-cap">FIG 02 · 企业文化墙 · 专业 · 高效 · 洁净 · 共赢</span>
          </div>
        </div>
        <div class="wp-slogan-bar">优在专业、洁在细节，以客为尊、务实守信</div>
      </section>

      <!-- 8. Conversion Footer -->
      <section class="wp-footer-card">
        <div class="wp-footer-flex">
          <div>
            <div style="font-size:12px;font-weight:700;color:#7ef2eb;letter-spacing:0.1em;">ON-CALL TECH SUPPORT &amp; BUSINESS INQUIRY</div>
            <h2 style="margin:4px 0 8px;font-size:21px;">随叫随到试样 · 双线专人服务</h2>
            <div style="font-size:14px;color:#dbeafe;">产品技术 / 售后支持：<strong>范先生</strong></div>
            <div class="wp-phone-big" style="margin-bottom:6px;">${esc(DATA.contact.techContact.phone)}</div>
            <div style="font-size:14px;color:#dbeafe;margin-bottom:8px;">整体业务 / 商务合作：<strong>刘小姐 ${esc(DATA.contact.businessContact.phone)}</strong></div>
            <div style="font-size:13px;color:#dbeafe;line-height:1.6;">
              <div><strong>公司名称：</strong>${esc(DATA.company.name.zh)}</div>
              <div><strong>公司地址：</strong>${esc(DATA.company.address.zh)}</div>
              ${DATA.contact.email ? `<div><strong>企业邮箱：</strong>${esc(DATA.contact.email)}</div>` : ""}
            </div>
          </div>
          <div class="wp-qr-card">
            <div class="wp-qr-slot">${qrHtml}</div>
            <div style="font-size:13px;font-weight:800;">长按识别添加沟通</div>
            <div style="font-size:11px;color:#64748b;">获取报价表与完整电子画册</div>
          </div>
        </div>
        <div class="wp-bottom-cta">
          点击「阅读原文」或访问优洁新材官网，在线筛选 47 款产品与查看 18 页高清电子翻页画册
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
