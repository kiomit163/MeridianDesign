/*!
 * Meridian behavior layer · v1.4
 * 零依赖参考实现。契约见 docs/06-accessibility-compliance.md §八。
 * 加载即自动绑定：
 *   [data-overlay-open="id"]  打开带焦点陷阱的浮层（.m-drawer / .m-lightbox），Esc 关闭并归还焦点
 *   [data-overlay-close]      关闭最近的已打开浮层
 *   [data-tabs]               标签页：roving tabindex + 方向键（RTL 自动镜像）
 *   [data-seg]                分段控件：aria-pressed + roving + 方向键（RTL 自动镜像）
 *   [data-combobox]           组合框：过滤、方向键、Enter 选中、Esc 收起
 *   [data-side-rail]          后台侧栏图标轨：.is-rail + aria-pressed + localStorage 持久化
 *   [data-theme-cycle]        三态主题：浅色 → 深色 → 跟随系统 → 浅色（localStorage 持久化）
 * 浮层打开时：兄弟节点 inert、body 锁滚动、焦点进入第一个可聚焦件。
 */
(function () {
  "use strict";

  var FOCUSABLE = [
    "a[href]", "button:not([disabled])", "input:not([disabled]):not([type=hidden])",
    "select:not([disabled])", "textarea:not([disabled])", "[tabindex]:not([tabindex='-1'])",
  ].join(",");

  function focusable(root) {
    return Array.prototype.filter.call(root.querySelectorAll(FOCUSABLE), function (el) {
      return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
    });
  }

  /* 遮罩与 toast 区域保持可交互/可播报，不能被 inert */
  function keep(el) {
    return el.hasAttribute("data-overlay-keep") || el.id === "toasts" ||
      el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "LINK";
  }

  function siblingsOf(el) {
    if (!el.parentElement) return [];
    return Array.prototype.filter.call(el.parentElement.children, function (n) {
      return n !== el && !n.contains(el) && !keep(n);
    });
  }

  var overlays = new Map();

  function openOverlay(overlay, trigger) {
    if (!overlay || overlays.has(overlay)) return;
    var returnTo = trigger instanceof HTMLElement ? trigger : document.activeElement;
    var inerted = siblingsOf(overlay);
    inerted.forEach(function (el) { el.inert = true; });
    document.body.classList.add("is-overlay-open");
    overlay.inert = false;
    overlay.classList.add("is-open");
    if (overlay.hasAttribute("data-slot")) overlay.setAttribute("data-state", "open");
    if (!overlay.hasAttribute("role")) overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    if (!overlay.hasAttribute("tabindex")) overlay.setAttribute("tabindex", "-1");
    overlays.set(overlay, { returnTo: returnTo, inerted: inerted });
    var first = focusable(overlay)[0] || overlay;
    first.focus({ preventScroll: true });
    overlay.dispatchEvent(new CustomEvent("meridian:open", { detail: { trigger: trigger } }));
  }

  function closeOverlay(overlay) {
    var rec = overlays.get(overlay);
    if (!rec) return;
    overlay.classList.remove("is-open");
    if (overlay.hasAttribute("data-slot")) overlay.setAttribute("data-state", "closed");
    overlay.removeAttribute("aria-modal");
    overlay.inert = true;
    rec.inerted.forEach(function (el) { el.inert = false; });
    overlays.delete(overlay);
    if (!overlays.size) document.body.classList.remove("is-overlay-open");
    if (rec.returnTo && rec.returnTo.isConnected) rec.returnTo.focus({ preventScroll: true });
    overlay.dispatchEvent(new CustomEvent("meridian:close"));
  }

  /* 焦点陷阱：Tab 在浮层内循环，Esc 关闭 */
  document.addEventListener("keydown", function (e) {
    if (!overlays.size) return;
    var overlay = Array.prototype.pop.call(Array.from(overlays.keys()));
    if (e.key === "Escape") { e.preventDefault(); closeOverlay(overlay); return; }
    if (e.key !== "Tab") return;
    var list = focusable(overlay);
    if (!list.length) { e.preventDefault(); overlay.focus(); return; }
    var first = list[0], last = list[list.length - 1], now = document.activeElement;
    if (!overlay.contains(now)) { e.preventDefault(); first.focus(); return; }
    if (e.shiftKey && now === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && now === last) { e.preventDefault(); first.focus(); }
  }, true);

  document.addEventListener("click", function (e) {
    var themeToggle = e.target.closest("[data-theme-cycle]");
    if (themeToggle) { e.preventDefault(); cycleTheme(); return; }
    var opener = e.target.closest("[data-overlay-open]");
    if (opener) {
      var target = document.getElementById(opener.getAttribute("data-overlay-open"));
      if (target) { e.preventDefault(); openOverlay(target, opener); }
      return;
    }
    var closer = e.target.closest("[data-overlay-close]");
    if (closer) {
      var overlay = closer.closest(".is-open");
      if (overlay && overlays.has(overlay)) closeOverlay(overlay);
    }
  });

  function mirror(scope) {
    return getComputedStyle(scope).direction === "rtl" ? -1 : 1;
  }

  function initTabs(scope) {
    var tabs = Array.prototype.slice.call(scope.querySelectorAll(".m-tab, [role=tab]"))
      .filter(function (t) { return t.tagName === "BUTTON"; });
    if (!tabs.length) return;
    scope.setAttribute("role", "tablist");
    var activate = function (i) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.classList.toggle("is-active", on);
        t.setAttribute("role", "tab");
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
      });
    };
    var initial = tabs.findIndex(function (x) { return x.classList.contains("is-active"); });
    activate(initial < 0 ? 0 : initial);
    tabs.forEach(function (t, i) {
      if (!t.id) t.id = (scope.id || "tabs") + "-tab-" + i;
      t.addEventListener("click", function () { activate(i); });
    });
    scope.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      var dir = mirror(scope), next = null;
      if (e.key === "ArrowRight") next = tabs[(i + dir + tabs.length) % tabs.length];
      else if (e.key === "ArrowLeft") next = tabs[(i - dir + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (!next) return;
      e.preventDefault();
      next.focus();
      next.click();
    });
  }

  function initSeg(scope) {
    var btns = Array.prototype.slice.call(scope.querySelectorAll("button"));
    if (!btns.length) return;
    scope.setAttribute("role", "group");
    var activate = function (i) {
      btns.forEach(function (b, j) {
        var on = i === j;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
      });
    };
    btns.forEach(function (b, i) { b.addEventListener("click", function () { activate(i); }); });
    activate(Math.max(0, btns.findIndex(function (b) { return b.classList.contains("is-active"); })));
    scope.addEventListener("keydown", function (e) {
      var i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      var dir = mirror(scope), next = null;
      if (e.key === "ArrowRight") next = btns[(i + dir + btns.length) % btns.length];
      else if (e.key === "ArrowLeft") next = btns[(i - dir + btns.length) % btns.length];
      else if (e.key === "Home") next = btns[0];
      else if (e.key === "End") next = btns[btns.length - 1];
      if (!next) return;
      e.preventDefault();
      next.focus();
      next.click();
    });
  }

  function initCombobox(scope) {
    var input = scope.querySelector("input");
    var list = scope.querySelector("[role=listbox]");
    if (!input || !list) return;
    var options = Array.prototype.slice.call(list.querySelectorAll("[role=option]"));
    var empty = list.querySelector(".m-combobox__empty");
    if (!list.id) list.id = "combobox-list";
    /* v1.6 修复：异步搜索的列表初始就是空的。原实现在这里直接 return，
       导致 role / aria-expanded / aria-controls / 键盘全部缺失 —— 异步场景等于没实现，
       而 storefront/12 恰恰要求地址与商品走异步补全。现在语义先就位，选项到达后再补齐。 */
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-controls", list.id);
    input.setAttribute("aria-expanded", "false");
    function scan() {
      options = Array.prototype.slice.call(list.querySelectorAll("[role=option]"));
      options.forEach(function (o, i) {
        if (!o.id) o.id = list.id + "-opt-" + i;
        if (!o.dataset.bound) {
          o.dataset.bound = "1";
          o.addEventListener("mousedown", function (e) { e.preventDefault(); choose(o); });
        }
      });
      return options;
    }

    var active = Math.max(0, options.findIndex(function (o) { return o.getAttribute("aria-selected") === "true"; }));

    function isOpen() { return scope.classList.contains("is-open"); }
    function setOpen(on) {
      scope.classList.toggle("is-open", on);
      input.setAttribute("aria-expanded", on ? "true" : "false");
    }
    function setActive(i) {
      active = i;
      options.forEach(function (o, j) { o.classList.toggle("is-active", j === i); });
      if (options[i]) input.setAttribute("aria-activedescendant", options[i].id);
      else input.removeAttribute("aria-activedescendant");
    }
    function choose(opt) {
      input.value = opt.textContent.trim();
      options.forEach(function (o) { o.setAttribute("aria-selected", o === opt ? "true" : "false"); });
      setOpen(false);
      input.focus();
    }

    setOpen(isOpen());
    setActive(active);
    scan();

    input.addEventListener("input", function () {
      scan();
      var q = input.value.trim().toLowerCase(), shown = 0;
      options.forEach(function (o) {
        var hit = !q || o.textContent.toLowerCase().indexOf(q) > -1;
        o.hidden = !hit;
        if (hit) shown++;
      });
      if (empty) empty.hidden = shown > 0;
      setOpen(true);
      setActive(options.indexOf(options.find(function (o) { return !o.hidden; })));
    });

    input.addEventListener("keydown", function (e) {
      var visible = options.filter(function (o) { return !o.hidden; });
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!isOpen()) { setOpen(true); return; }
        var idx = visible.indexOf(options[active]);
        var step = e.key === "ArrowDown" ? 1 : -1;
        var next = visible[Math.min(visible.length - 1, Math.max(0, idx + step))];
        if (next) setActive(options.indexOf(next));
      } else if (e.key === "Enter") {
        if (isOpen() && options[active] && !options[active].hidden) {
          e.preventDefault();
          choose(options[active]);
        }
      } else if (e.key === "Escape") {
        if (isOpen()) { e.preventDefault(); e.stopPropagation(); setOpen(false); }
      } else if (e.key === "Home" || e.key === "End") {
        if (!isOpen() || !visible.length) return;
        e.preventDefault();
        setActive(options.indexOf(e.key === "Home" ? visible[0] : visible[visible.length - 1]));
      }
    });
  }

  /* v1.6 · 表格键盘模型（roving tabindex）。
     后台表格常见几十到上百行、每行一个复选框；朴素 Tab 需要逐行按到底才能离开表格。
     模型：每行首个可聚焦控件组成一个 roving 组，方向键在行间移动，Home/End 到首末行。
     不做整行聚焦（role=grid）——行内已有交互控件，行焦点会与之争夺焦点。 */
  function initDataGrid(table) {
    var stops = Array.prototype.slice.call(table.querySelectorAll("tbody tr")).map(function (tr) {
      return tr.querySelector("input:not([type=hidden]), button, a[href], [tabindex]");
    });
    if (!stops.length || stops.some(function (s) { return !s; })) return;
    stops.forEach(function (s, i) { s.setAttribute("tabindex", i === 0 ? "0" : "-1"); });
    function moveTo(i) {
      stops[i].setAttribute("tabindex", "0");
      stops.forEach(function (s, j) { if (j !== i) s.setAttribute("tabindex", "-1"); });
      stops[i].focus();
    }
    table.addEventListener("keydown", function (e) {
      var i = stops.indexOf(document.activeElement);
      if (i < 0) return;
      var n = null;
      if (e.key === "ArrowDown") n = Math.min(stops.length - 1, i + 1);
      else if (e.key === "ArrowUp") n = Math.max(0, i - 1);
      else if (e.key === "Home") n = 0;
      else if (e.key === "End") n = stops.length - 1;
      if (n === null) return;
      e.preventDefault();
      moveTo(n);
    });
  }

  /* v1.7 · 粘性头部收缩（配套 .sf-header.is-stuck）。
     CSS 早就写好了 is-stuck 的分割线与 --m-header-h-stuck，但全仓没有任何行为去
     加这个类——样式是死的，原型只能各写一份内联 header。此处补上唯一的写入点。 */
  function initStickyHeader(root) {
    var headers = Array.prototype.slice.call(root.querySelectorAll(".sf-header"));
    if (!headers.length) return;
    var running = false;
    var update = function () {
      running = false;
      // rect.top 归零即已吸附：公告条滑出后 top 恒为 0（sticky top:0）
      headers.forEach(function (h) { h.classList.toggle("is-stuck", h.getBoundingClientRect().top <= 0); });
    };
    window.addEventListener("scroll", function () {
      if (running) return;
      running = true;
      requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", function () {
      if (running) return;
      running = true;
      requestAnimationFrame(update);
    });
    update();
  }

  /* v1.7 · 后台侧栏图标轨（admin/14 §2.2：≥1024 可手动收成 64px，状态持久化）。
     .is-rail 此前是一段没有挂载方的 CSS：规格里写着"状态持久化"，全仓没有一处写过这个状态，
     于是 O10 的折叠裁定只能靠人眼在浏览器 devtools 里手动加类来验证。 */
  var RAIL_KEY = "meridian.side-rail";
  function initSideRail(root) {
    var rails = Array.prototype.slice.call(root.querySelectorAll(".ad-sidenav"));
    var btns = Array.prototype.slice.call(root.querySelectorAll("[data-side-rail]"));
    if (!rails.length || !btns.length) return;
    function set(on) {
      rails.forEach(function (r) { r.classList.toggle("is-rail", on); });
      btns.forEach(function (b) { b.setAttribute("aria-pressed", on ? "true" : "false"); });
      localStorage.setItem(RAIL_KEY, on ? "1" : "0");
    }
    // 只在存过"收成轨道"时恢复；没存过就让静态标记的展开态成立，不在加载时无谓写一次存储。
    if (localStorage.getItem(RAIL_KEY) === "1") set(true);
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        set(!rails[0].classList.contains("is-rail"));
      });
    });
  }

  /* [data-theme-cycle] 三态主题。默认仍是浅色；auto 只在用户显式选择后生效，
     OS 跟随由 tokens.css 的 AUTO THEME 媒体查询承担（默认翻转 = v2 MAJOR，O11）。 */
  var THEME_KEY = "m-theme", THEME_MODES = ["light", "dark", "auto"];
  var THEME_LABEL = { light: "浅色", dark: "深色", auto: "跟随系统" };
  function getTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    return THEME_MODES.indexOf(saved) >= 0 ? saved : "light";
  }
  function setTheme(mode) {
    if (THEME_MODES.indexOf(mode) < 0) mode = "light";
    var root = document.documentElement;
    root.classList.toggle("theme-dark", mode === "dark");
    root.classList.toggle("theme-auto", mode === "auto");
    if (mode === "light") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", mode);
    try { localStorage.setItem(THEME_KEY, mode); } catch (e) {}
    var next = THEME_MODES[(THEME_MODES.indexOf(mode) + 1) % THEME_MODES.length];
    Array.prototype.forEach.call(document.querySelectorAll("[data-theme-cycle]"), function (b) {
      b.setAttribute("aria-label", "主题：" + THEME_LABEL[mode] + "（点击切换到" + THEME_LABEL[next] + "）");
      b.setAttribute("title", "主题：" + THEME_LABEL[mode]);
    });
    return mode;
  }
  function cycleTheme() {
    return setTheme(THEME_MODES[(THEME_MODES.indexOf(getTheme()) + 1) % THEME_MODES.length]);
  }

  /* v1.8 · 状态契约 A 演示：idle/pending/optimistic/confirmed/failed/rolledback 封闭枚举。
     pending 自动确认（模拟服务端 700ms），live region 播报当前状态。 */
  var STATE_LABEL = {
    idle: "未提交", pending: "已提交，等待确认", optimistic: "本地已先行",
    confirmed: "服务端已确认", failed: "失败并已回滚", rolledback: "乐观写入已撤销",
    "no-access": "无权限访问", "deleted-elsewhere": "已被他人删除", partial: "部分数据可读", "session-expired": "会话失效",
  };
  var AI_STATE_LABEL = {
    generating: "正在生成（可停止）", complete: "生成完成（待采纳）", adopted: "已采纳（保留 provenance）",
    rejected: "已拒绝", failed: "失败（区分配额/超时/限流）",
  };
  function initStateDemo(root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-state-demo]"), function (box) {
      var status = box.querySelector("[role=status]");
      var buttons = Array.prototype.slice.call(box.querySelectorAll("[data-set-state]"));
      function set(state) {
        box.setAttribute("data-state", state);
        var labels = box.getAttribute("data-state-kind") === "ai" ? AI_STATE_LABEL : STATE_LABEL;
        if (status) status.textContent = state + " · " + (labels[state] || STATE_LABEL[state] || "");
      }
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var state = btn.getAttribute("data-set-state");
          set(state);
          if (state === "pending") {
            buttons.forEach(function (b) { b.disabled = true; });
            window.setTimeout(function () {
              buttons.forEach(function (b) { b.disabled = false; });
              set("confirmed");
            }, 700);
          }
        });
      });
    });
  }

  /* v1.8 · Builder 发布生命周期（R-15）。draft/review/scheduled/published/failed/rolledback
     是页面级状态，不是组件 data-state 封闭枚举，故用 data-builder-state。
     审计日志只追加；冲突/权限/预览各有独立面板。 */
  var BUILDER_LABEL = {
    draft: "未提交发布", review: "审核中", scheduled: "已定时发布",
    published: "已发布", failed: "发布失败（可回滚）", rolledback: "已回滚到上一版",
  };
  function initBuilderLifecycle(root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-builder-lifecycle]"), function (box) {
      var drawer = box.closest(".m-drawer");
      var badge = box.querySelector("[data-builder-badge]");
      var status = box.querySelector("[data-builder-status]");
      var audit = box.querySelector("[data-builder-audit]");
      var preview = box.querySelector("[data-builder-preview]");
      var conflict = box.querySelector("[data-builder-conflict]");
      var permissionText = box.querySelector("[data-builder-permission-text]");
      function log(action) {
        if (!audit) return;
        var li = document.createElement("li");
        var t = new Date();
        var hh = String(t.getHours()).padStart(2, "0");
        var mm = String(t.getMinutes()).padStart(2, "0");
        li.textContent = hh + ":" + mm + " · " + box.getAttribute("data-builder-state") + " · " + action;
        audit.appendChild(li);
      }
      function set(state, message, action) {
        box.setAttribute("data-builder-state", state);
        if (badge) badge.textContent = state;
        if (status) status.textContent = state + " · " + (message || BUILDER_LABEL[state] || "");
        if (action) log(action);
      }
      box.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-builder-action]");
        if (!btn || !box.contains(btn)) return;
        var action = btn.getAttribute("data-builder-action");
        if (action === "preview") {
          if (preview) preview.hidden = false;
          if (status) status.textContent = "预览中 · 确认后才会发布";
          log("preview");
        } else if (action === "cancel-preview") {
          if (preview) preview.hidden = true;
          if (status) status.textContent = "已取消预览，未发布";
          log("cancel-preview");
        } else if (action === "publish") {
          if (preview && preview.hidden) return;   // 高风险发布必须先预览
          if (preview) preview.hidden = true;
          set("published", "已发布到线上店面", "publish");
        } else if (action === "review") {
          set("review", BUILDER_LABEL.review + "（Owner 审批后可变更为已发布）", "review");
        } else if (action === "schedule") {
          set("scheduled", "已定时：今晚 20:00（可取消）", "schedule");
        } else if (action === "fail") {
          set("failed", "发布失败：媒体缺少真实摄影（阻断），已加载内容未变", "fail");
        } else if (action === "rollback") {
          set("rolledback", "已回滚到 10-21 09:47 版本", "rollback");
        } else if (action === "conflict") {
          if (conflict) conflict.hidden = false;
          if (status) status.textContent = "检测到编辑冲突：需先解决再发布";
          log("conflict-detected");
        } else if (action === "resolve") {
          if (conflict) conflict.hidden = true;
          if (status) status.textContent = "冲突已解决（保留远端版本），可重新预览发布";
          log("conflict-resolved");
        } else if (action === "request") {
          if (permissionText) permissionText.textContent = "已向 Owner 发送发布权限申请；审批前发布按钮保持阻断。";
          if (status) status.textContent = "权限申请已发送（pending）";
          log("permission-requested");
        }
      });
      if (drawer) drawer.addEventListener("meridian:open", function () {
        var first = box.querySelector("[data-builder-action]");
        if (first) first.focus({ preventScroll: true });
      });
    });
  }

  /* v1.8 · AI 输出生命周期（R-16）。流式追加可停止；停止后不得再追加。
     失败分类（配额/超时/权限）不复用一条“网络错误”；provenance 只在采纳后常显。 */
  var AI_LABEL = {
    idle: "未生成",
    generating: "正在生成（可停止）", stopped: "已停止（部分输出）", complete: "生成完成（未采纳）",
    adopted: "已采纳（保留 provenance=ai）", rejected: "已拒绝（输出已移除）",
    failed: "失败", rolledback: "已回滚到上一版本",
  };
  function initAiLifecycle(root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-ai-lifecycle]"), function (box) {
      var output = box.querySelector("[data-ai-output]");
      var status = box.querySelector("[data-ai-status]");
      var sources = box.querySelector("[data-ai-sources]");
      var provenance = box.querySelector("[data-ai-provenance]");
      var badge = box.querySelector("[data-ai-badge]");
      var timer = null, run = 0, previous = "";
      function stop() { if (timer) { clearInterval(timer); timer = null; } }
      function set(state, message) {
        box.setAttribute("data-ai-state", state);
        if (badge) badge.textContent = state;
        if (status) status.textContent = state + " · " + (message || AI_LABEL[state] || "");
      }
      function start() {
        stop();
        run++;
        var my = run;
        previous = output ? output.textContent : previous;
        if (output) output.textContent = "";
        if (provenance) provenance.hidden = true;
        if (sources) sources.hidden = false;
        set("generating", AI_LABEL.generating);
        var chunks = ["根据最近 30 天订单，", "德国站销售额较上周上升 12%，", "峰值出现在周五 18–21 点。"];
        var i = 0;
        timer = window.setInterval(function () {
          if (my !== run) { stop(); return; }
          if (i >= chunks.length) {
            stop();
            set("complete", "生成完成；含 2 个来源，待人工采纳");
            return;
          }
          if (output) output.textContent += chunks[i++];
        }, 220);
      }
      box.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-ai-action]");
        if (!btn || !box.contains(btn)) return;
        var action = btn.getAttribute("data-ai-action");
        if (action === "generate" || action === "regenerate") {
          start();
        } else if (action === "stop") {
          if (!timer) return;
          stop();
          set("stopped", "已停止；不再追加内容，已输出部分保留");
        } else if (action === "adopt") {
          stop();
          previous = output ? output.textContent : previous;
          if (provenance) provenance.hidden = false;
          set("adopted", "已采纳；provenance 与来源保留供审计与撤回");
        } else if (action === "reject") {
          stop();
          if (output) output.textContent = "";
          if (provenance) provenance.hidden = true;
          set("rejected", "已拒绝；生成内容已移除，正文未变更");
        } else if (action === "fail-quota") {
          stop();
          set("failed", "配额不足：本月 AI 查询额度已用完，下月 1 日恢复");
        } else if (action === "fail-timeout") {
          stop();
          set("failed", "超时：模型 30s 未返回；可重试或缩小问题范围");
        } else if (action === "fail-permission") {
          stop();
          set("failed", "权限拒绝：当前角色不可读取订单明细；请申请 Analytics 权限");
        } else if (action === "rollback") {
          stop();
          if (output) output.textContent = previous;
          if (provenance) provenance.hidden = true;
          set("rolledback", "已回滚到采纳前文本");
        }
      });
    });
  }

  /* v1.8 · 到货通知（PDP 无货尺码）。原生 <dialog>：Esc/焦点归还由平台承担；
     本层只补 open 触发、邮箱校验、重复订阅与 pending/confirmed/failed 状态机。
     静态原型不请求真实后端；失败/成功后状态由 live region 播报。 */
  var NOTIFY_KEY = "meridian.notify.emails";
  var notifyFail = new WeakSet();
  function notifySeen() {
    try { return JSON.parse(localStorage.getItem(NOTIFY_KEY) || "[]"); } catch (e) { return []; }
  }
  function initNotify(root) {
    var dialogs = Array.prototype.slice.call(root.querySelectorAll("dialog[data-notify]"));
    if (!dialogs.length) return;
    dialogs.forEach(function (dlg) {
      var form = dlg.querySelector("form");
      var input = dlg.querySelector("input");
      var status = dlg.querySelector("[role=status]");
      var error = dlg.querySelector("[data-notify-error]");
      var submit = form && form.querySelector("[type=submit]");
      var setState = function (state, message, isError) {
        if (form) form.setAttribute("data-state", state);
        if (status) status.textContent = isError ? "" : (message || "");
        if (error) {
          error.textContent = isError ? (message || "") : "";
          error.hidden = !isError;
        }
      };
      function close() {
        if (typeof dlg.close === "function" && dlg.open) dlg.close();
        else dlg.removeAttribute("open");
      }
      Array.prototype.forEach.call(dlg.querySelectorAll("[data-notify-close]"), function (b) {
        b.addEventListener("click", close);
      });
      dlg.addEventListener("close", function () {
        dlg.setAttribute("data-state", "closed");
        if (dlg._returnTo && dlg._returnTo.isConnected) dlg._returnTo.focus({ preventScroll: true });
      });
      if (!form) return;
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var email = String(input && input.value || "").trim();
        setState("idle", "", false);
        if (!email) { setState("failed", "请输入邮箱地址", true); input.focus(); return; }
        if (email.length > 254) { setState("failed", "邮箱过长，请检查后再试", true); input.focus(); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setState("failed", "邮箱格式不正确，请检查后再试", true);
          input.focus();
          return;
        }
        submit.disabled = true;
        setState("pending", "正在提交…", false);
        window.setTimeout(function () {
          submit.disabled = false;
          if (notifyFail.has(dlg)) {
            notifyFail.delete(dlg);
            setState("failed", "网络异常，请稍后重试", true);
            return;
          }
          var seen = notifySeen();
          if (seen.indexOf(email) > -1) {
            setState("confirmed", "你已在名单中：到货后会通知 " + email, false);
            return;
          }
          seen.push(email);
          try { localStorage.setItem(NOTIFY_KEY, JSON.stringify(seen)); } catch (err) {}
          setState("confirmed", "已登记：到货后会邮件通知 " + email, false);
        }, 450);
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll("[data-notify-open]"), function (btn) {
      btn.addEventListener("click", function () {
        var dlg = document.getElementById(btn.getAttribute("data-notify-open"));
        if (!dlg) return;
        dlg._returnTo = btn;
        dlg.setAttribute("data-state", "open");
        if (typeof dlg.showModal === "function") dlg.showModal();
        else dlg.setAttribute("open", "");
        var input = dlg.querySelector("input");
        if (input) setTimeout(function () { input.focus(); }, 30);
      });
    });
  }

  /* v1.8 · PLP Load more（唯一分页机制；数字分页已废弃）。
     pending/confirmed/failed 三态写回 [data-state]，live region 播报进度。
     MeridianBehavior.loadMore.failNext(btn) 供门禁注入一次网络失败。 */
  var loadFail = new WeakSet();
  function initLoadMore(root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-load-more]"), function (btn) {
      var box = btn.closest("[data-slot=load-more]") || btn.parentElement;
      var grid = document.getElementById(btn.getAttribute("aria-controls") || "");
      var status = box ? box.querySelector("[role=status], [aria-live]") : null;
      var total = Number(btn.getAttribute("data-total") || 0);
      var shown = Number(btn.getAttribute("data-shown") || 0);
      var step = Number(btn.getAttribute("data-step") || 0);
      if (!box || !total || !step) return;
      function render(state, message) {
        box.setAttribute("data-state", state);
        if (status) status.textContent = message;
      }
      function finish() {
        btn.disabled = true;
        btn.textContent = "已全部加载";
        render("confirmed", "已显示全部 " + total + " 件");
      }
      btn.addEventListener("click", function () {
        if (btn.disabled) return;
        btn.disabled = true;
        btn.textContent = "加载中…";
        if (grid) grid.setAttribute("aria-busy", "true");
        render("pending", "正在加载更多商品…");
        window.setTimeout(function () {
          if (grid) grid.removeAttribute("aria-busy");
          btn.disabled = false;
          if (loadFail.has(btn)) {
            loadFail.delete(btn);
            btn.textContent = "重试";
            render("failed", "加载失败，已加载的商品仍保留。请重试。");
            return;
          }
          shown = Math.min(total, shown + step);
          btn.setAttribute("data-shown", String(shown));
          if (shown >= total) { finish(); return; }
          btn.textContent = "加载更多";
          render("idle", "已显示 " + shown + " / " + total + " 件");
        }, 450);
      });
      if (shown >= total) finish();
    });
  }

  function init(root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-tabs]"), initTabs);
    Array.prototype.forEach.call(root.querySelectorAll("[data-seg]"), initSeg);
    Array.prototype.forEach.call(root.querySelectorAll("[data-combobox]"), initCombobox);
    Array.prototype.forEach.call(root.querySelectorAll("table[data-grid]"), initDataGrid);
    initStateDemo(root);
    initBuilderLifecycle(root);
    initAiLifecycle(root);
    initNotify(root);
    initLoadMore(root);
    initStickyHeader(root);
    initSideRail(root);
    setTheme(getTheme());
  }

  /* v1.6 · 撤销栈（配套 admin/16 破坏性确认矩阵）。
     此前只有"10 秒 undo toast"——那是一次可撤销机会，不是一个撤销模型：
     第二次删除会覆盖第一次的机会，且没有任何 ⌘Z 语义。
     模型：应用级历史栈，深度 50；push 后清空 redo 支；编辑态一律交还原生撤销。 */
  var historyDone = [], historyUndone = [], HISTORY_MAX = 50;
  function historyPush(label, undo, redo) {
    historyDone.push({ label: label, undo: undo, redo: redo });
    if (historyDone.length > HISTORY_MAX) historyDone.shift();
    historyUndone.length = 0;
  }
  function historyUndo() {
    var e = historyDone.pop();
    if (!e) return false;
    e.undo();
    historyUndone.push(e);
    return true;
  }
  function historyRedo() {
    var e = historyUndone.pop();
    if (!e) return false;
    e.redo();
    historyDone.push(e);
    return true;
  }
  function inEditable(el) {
    if (!el) return false;
    if (el.isContentEditable === true) return true;
    var tag = el.tagName;
    if (tag === "TEXTAREA" || tag === "SELECT") return true;
    if (tag !== "INPUT") return false;
    // 只有"可输入文字"的 input 才交还原生撤销。
    // checkbox/radio/range/button 没有原生撤销语义，若一并排除，
    // 焦点停在表格复选框上时全局撤销就会失效。
    var t = String(el.type || "text").toLowerCase();
    return t === "text" || t === "search" || t === "url" || t === "tel" ||
      t === "email" || t === "password" || t === "number";
  }
  document.addEventListener("keydown", function (e) {
    if (!(e.metaKey || e.ctrlKey) || String(e.key).toLowerCase() !== "z") return;
    // 编辑态不接管：插件的撤销栈与输入框的文字撤销是两件事，抢过来会毁掉后者
    if (inEditable(document.activeElement)) return;
    e.preventDefault();
    if (e.shiftKey) historyRedo(); else historyUndo();
  });

  window.MeridianBehavior = {
    open: openOverlay, close: closeOverlay, init: init,
    theme: { get: getTheme, set: setTheme, cycle: cycleTheme },
    loadMore: {
      failNext: function (btn) { if (btn) loadFail.add(btn); }
    },
    notify: {
      failNext: function (dlg) { if (dlg) notifyFail.add(dlg); }
    },
    history: {
      push: historyPush, undo: historyUndo, redo: historyRedo,
      canUndo: function () { return historyDone.length > 0; },
      canRedo: function () { return historyUndone.length > 0; },
      size: function () { return historyDone.length; },
      clear: function () { historyDone.length = 0; historyUndone.length = 0; }
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { init(document); });
  else init(document);
})();
