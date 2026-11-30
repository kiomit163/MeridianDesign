/**
 * Meridian Design — 8 条量化美学准则（§8.4）+ display 字体矩阵（Q-3）。
 * 函数体移植自 PROTOCOL-V2 §8.4；选择器按 Gate B 附录 B 对齐 Still House BEM，
 * 维度与阈值未改。由 showcase-visual.mjs 在每次截图后调用。
 */

function pageRules({ route, vp }) {
  const violations = [];
  const notes = [];
  const isDesktop = vp.width >= 1024;
  const isMobile = vp.width <= 480;

  const parseRgba = (str) => {
    if (!str || str === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
    const m = str.match(/[\d.]+/g);
    if (!m || m.length < 3) return { r: 0, g: 0, b: 0, a: 0 };
    return { r: Number(m[0]), g: Number(m[1]), b: Number(m[2]), a: m[3] !== undefined ? Number(m[3]) : 1 };
  };
  const getLuminance = ({ r, g, b }) => {
    const [R, G, B] = [r, g, b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
  };
  const isVisible = (el) => {
    if (!el) return false;
    if (el.closest(".sf-sr")) return false;
    const st = window.getComputedStyle(el);
    if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };

  // 准则 0：零横向溢出
  const docScrollWidth = document.documentElement.scrollWidth;
  if (docScrollWidth > vp.width + 1) {
    violations.push(`[Rule-0 Reflow] 页面发生横向溢出: scrollWidth=${docScrollWidth}px > viewport=${vp.width}px`);
  }

  // 准则 1：首屏字阶对比比
  const h1 = document.querySelector('main h1, .sf-hero__title, [data-role="primary-headline"]');
  const bodySample = document.querySelector("main p, .sf-body, body");
  if (route.archetype === "admin") {
    notes.push("[Rule-1 TypeScale] n/a — admin stage, per AGENTS §2");
  } else if (isVisible(h1) && isVisible(bodySample) && route.archetype !== "checkout") {
    const h1Size = parseFloat(window.getComputedStyle(h1).fontSize);
    const bodySize = parseFloat(window.getComputedStyle(bodySample).fontSize) || 16;
    const scaleRatio = h1Size / bodySize;
    const minRatio = isDesktop
      ? route.archetype === "homepage" || route.archetype === "editorial"
        ? 2.5
        : 2.25
      : 1.75;
    if (scaleRatio < minRatio) {
      violations.push(`[Rule-1 TypeScale] 首屏主标题字阶比不足: H1(${h1Size.toFixed(1)}px) / Body(${bodySize.toFixed(1)}px) = ${scaleRatio.toFixed(2)} < 要求下限 ${minRatio}`);
    }
  }

  // 准则 2：行高/文本平衡/行宽/等宽数字/Checkout display
  if (isVisible(h1)) {
    const h1Style = window.getComputedStyle(h1);
    const lineHeightRatio = parseFloat(h1Style.lineHeight) / parseFloat(h1Style.fontSize);
    if (route.archetype === "admin") {
      notes.push("[Rule-2 DisplayLeading] n/a — admin stage, per AGENTS §2");
    } else if (lineHeightRatio > 1.28) {
      violations.push(`[Rule-2 DisplayLeading] 主标题行高过松散 (${lineHeightRatio.toFixed(2)} > 1.28)，破坏编辑化紧凑张力`);
    }
    if (h1Style.textWrap && h1Style.textWrap !== "balance" && h1Style.textWrapStyle !== "balance") {
      violations.push(`[Rule-2 TextWrap] 主标题未启用 text-wrap: balance (当前为 ${h1Style.textWrap || "normal"})`);
    }
  }

  const proseParas = Array.from(
    document.querySelectorAll('article p, .sf-prose p, .sf-editorial p, .sf-journal__content p, [data-measure="prose"] p')
  ).filter((p) => isVisible(p) && !p.matches(".sf-eyebrow, .sf-lead, .sf-meta, .sf-small"));
  for (const p of proseParas) {
    const rect = p.getBoundingClientRect();
    if (isDesktop && rect.width > 780) {
      violations.push(`[Rule-2 Measure] 正文段落行宽超标: ${Math.round(rect.width)}px > 780px (约 72ch 上限)`);
    }
  }

  const numericEls = Array.from(
    document.querySelectorAll('.sf-price, [data-price], .sf-cartline__price, .sf-summary__total, [data-numeric="tabular"], .sf-summary__row .v, .sf-reviews2__score .big')
  ).filter((el) => isVisible(el) && (!el.hasAttribute("data-price") || /\d/.test(el.textContent || "")));
  for (const numEl of numericEls) {
    const fv = window.getComputedStyle(numEl).fontVariantNumeric;
    if (!fv.includes("tabular-nums")) {
      violations.push(`[Rule-2 TabularNums] 价格/金额元素 (${numEl.className || numEl.tagName}) 未启用 font-variant-numeric: tabular-nums (当前: ${fv})`);
    }
  }

  if (route.archetype === "checkout") {
    const rootDisplayFont = window
      .getComputedStyle(document.documentElement)
      .getPropertyValue("--m-font-display")
      .trim()
      .split(",")[0]
      .replace(/['"]/g, "");
    const checkoutHeadings = Array.from(document.querySelectorAll("main h2, main h3, main legend")).filter(isVisible);
    for (const ch of checkoutHeadings) {
      const ff = window.getComputedStyle(ch).fontFamily;
      if (rootDisplayFont && ff.includes(rootDisplayFont)) {
        violations.push(`[Rule-2 ArchetypeFont] Checkout 结账页标题 (${ch.textContent?.trim().slice(0, 20)}) 违规使用了装饰性 Display 字体 (${rootDisplayFont})`);
      }
    }
  }

  // 准则 3：主 CTA 近黑高对比
  if (route.archetype === "admin") {
    notes.push("[Rule-3 PrimaryCTA] n/a — admin stage, per AGENTS §2");
  } else {
    const primaryCtas = Array.from(
      document.querySelectorAll('.sf-btn--primary, [data-cta="primary"], button[type="submit"].sf-btn, .sf-buybox__submit, .m-btn--cta, .m-btn--primary')
    ).filter(isVisible);
    for (const cta of primaryCtas) {
      const bg = parseRgba(window.getComputedStyle(cta).backgroundColor);
      const lum = getLuminance(bg);
      const isHighContrastDark = bg.a >= 0.9 && lum <= 0.12;
      const isHighContrastLightOnDark = bg.a >= 0.9 && lum >= 0.85;
      if (!isHighContrastDark && !isHighContrastLightOnDark) {
        violations.push(`[Rule-3 PrimaryCTA] 主转化 CTA (${cta.textContent?.trim().slice(0, 20)}) 违反近黑高对比纪律: background=${window.getComputedStyle(cta).backgroundColor}, luminance=${lum.toFixed(3)}`);
      }
    }
  }

  // 准则 4：第二真实区块宏观留白；<2 区块显式 n/a
  if (route.archetype === "admin") {
    notes.push("[Rule-4 MacroSpace] n/a — admin stage, per AGENTS §2");
  } else {
    const sections = Array.from(document.querySelectorAll(".sf-section, [data-section]")).filter(isVisible);
    if (sections.length < 2) {
      notes.push(`[Rule-4 MacroSpace] n/a — 真实区块 ${sections.length} < 2`);
    } else {
      const sStyle = window.getComputedStyle(sections[1]);
      const macroSpace = Math.max(
        parseFloat(sStyle.paddingTop) || 0,
        parseFloat(sStyle.marginTop) || 0,
        parseFloat(sStyle.paddingBottom) || 0
      );
      const minMacro = isDesktop ? 72 : 44;
      if (macroSpace < minMacro) {
        violations.push(`[Rule-4 MacroSpace] Section 级宏观垂直留白不足: ${macroSpace}px < ${minMacro}px (${isDesktop ? "Desktop" : "Mobile"})`);
      }
    }
  }

  // 准则 5：叙事非对称网格
  if (isDesktop && (route.archetype === "homepage" || route.archetype === "editorial")) {
    const splitGrids = Array.from(document.querySelectorAll('.sf-grid--asymmetric, [data-grid="asymmetric"], .sf-editorial-split')).filter(isVisible);
    for (const grid of splitGrids) {
      const children = Array.from(grid.children).filter(isVisible);
      if (children.length === 2) {
        const w1 = children[0].getBoundingClientRect().width;
        const w2 = children[1].getBoundingClientRect().width;
        const ratio = Math.max(w1, w2) / Math.max(1, Math.min(w1, w2));
        if (ratio < 1.2) {
          violations.push(`[Rule-5 AsymmetricGrid] 叙事非对称网格退化为平庸均分 (50:50): 左右列宽比=${ratio.toFixed(2)} < 1.20`);
        }
      }
    }
  }

  // 准则 6 & 7：商品卡无容器 + 画幅 + 同行对齐
  const productCards = Array.from(document.querySelectorAll('.sf-product-card, [data-component="product-card"], .sf-pcard2')).filter(isVisible);
  const rowBuckets = new Map();
  for (const card of productCards) {
    const cs = window.getComputedStyle(card);
    const bg = parseRgba(cs.backgroundColor);
    const borderTop = parseFloat(cs.borderTopWidth) || 0;
    const borderRight = parseFloat(cs.borderRightWidth) || 0;
    const hasBoxShadow = cs.boxShadow && cs.boxShadow !== "none";
    if (bg.a > 0.01 || borderTop > 0 || borderRight > 0 || hasBoxShadow) {
      violations.push(`[Rule-7 ContainerlessCard] 商品卡违反无容器直出契约: bg=${cs.backgroundColor}, border=${borderTop}px, shadow=${cs.boxShadow}`);
    }
    const media = card.querySelector("img, .sf-product-card__media, .sf-pcard2__media, picture");
    if (isVisible(media)) {
      const mRect = media.getBoundingClientRect();
      if (mRect.height > 0) {
        const aspect = mRect.width / mRect.height;
        const isStandardPortrait = Math.abs(aspect - 0.8) <= 0.04 || Math.abs(aspect - 0.75) <= 0.04;
        if (!isStandardPortrait) {
          violations.push(`[Rule-6 ImageAspect] 商品卡主图违背 4:5 (0.80) 或 3:4 (0.75) 竖向画幅契约: 实测宽高比=${aspect.toFixed(3)} (${Math.round(mRect.width)}x${Math.round(mRect.height)})`);
        }
        const rowKey = Math.round(card.getBoundingClientRect().top / 10) * 10;
        if (!rowBuckets.has(rowKey)) rowBuckets.set(rowKey, []);
        rowBuckets.get(rowKey).push(mRect.bottom);
      }
    }
  }
  for (const [rowTop, bottoms] of rowBuckets.entries()) {
    if (bottoms.length >= 2) {
      const maxDiff = Math.max(...bottoms) - Math.min(...bottoms);
      if (maxDiff > 2.5) {
        violations.push(`[Rule-5/6 RowAlignment] 同一行商品卡 (top≈${rowTop}px) 图片底边未对齐，高低差=${maxDiff.toFixed(1)}px > 2.5px`);
      }
    }
  }

  // 准则 8：PLP 桌面抽屉隐藏 + 移动热区
  if (route.archetype === "plp" && isDesktop) {
    const filterDrawer = document.querySelector('.sf-filter-drawer, [data-component="filter-drawer"], #filter-drawer, .sf-filterdrawer');
    if (filterDrawer && isVisible(filterDrawer)) {
      const dRect = filterDrawer.getBoundingClientRect();
      const inViewport = dRect.right > 0 && dRect.left < vp.width;
      if (inViewport) {
        violations.push(`[Rule-8 / CF-09 DrawerLeak] PLP 桌面端 (1440px) 筛选 Drawer 处于可见/未收起状态，与桌面筛选侧栏发生状态冲突`);
      }
    }
  }

  if (isMobile) {
    const touchTargets = Array.from(
      document.querySelectorAll('button, a.sf-btn, input[type="checkbox"], input[type="radio"], .sf-qty-btn, [data-touch-target], .m-stepper button, [data-qty]')
    ).filter(isVisible);
    for (const target of touchTargets) {
      const r = target.getBoundingClientRect();
      if (r.width < 43.5 || r.height < 43.5) {
        violations.push(`[Rule-8 TouchTarget] 移动端交互控件 (${target.className || target.tagName}: "${target.textContent?.trim().slice(0, 15)}") 触控尺寸不达标: ${Math.round(r.width)}x${Math.round(r.height)}px < 44x44px`);
      }
    }
  }

  return { violations, notes };
}

function displayRules({ route }) {
  const violations = [];
  const display = getComputedStyle(document.documentElement).getPropertyValue("--m-font-display").trim();
  const first = display.split(",")[0].replace(/"/g, "").trim();
  const isVisible = (el) => {
    if (el.closest(".sf-sr")) return false;
    const st = getComputedStyle(el);
    if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const allow = (el) => el.tagName === "H1" || el.closest("h1") !== null || el.matches("a.sf-brand") || el.closest("blockquote") !== null || el.matches(".ad-storebtn__mark, .ad-login__brand");
  let h2Used = 0;
  for (const el of document.querySelectorAll("h1,h2,h3,p,span,a,button,th")) {
    if (!isVisible(el)) continue;
    if (!getComputedStyle(el).fontFamily.includes(first)) continue;
    if (allow(el)) continue;
    if (el.tagName === "H2") {
      if (route.archetype === "editorial") continue;
      if (route.archetype === "homepage" && h2Used < 2) { h2Used += 1; continue; }
    }
    violations.push(`[Q-3 DisplayFont] ${el.tagName}(${String(el.className).slice(0, 40)}) 在 ${route.archetype} 使用了 display 字体`);
  }
  return violations;
}

const evalFn = (cdp, fn, arg) => cdp.evaluate(`(${fn.toString()})(${JSON.stringify(arg)})`);

export async function runQuantifiedAestheticAssertions(cdp, route, vp) {
  const engine = await evalFn(cdp, pageRules, { route, vp });
  const display = await evalFn(cdp, displayRules, { route, vp });
  return { violations: [...engine.violations, ...display], notes: engine.notes };
}
