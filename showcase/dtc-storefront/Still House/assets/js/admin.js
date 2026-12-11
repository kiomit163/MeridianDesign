/* Still House admin runtime.
 *
 * One script for every admin page: navigation, command palette, list pages
 * (views, search, sort, bulk, pagination, CSV), forms (dirty, validate, save)
 * and toasts. Every behaviour is opt-in through a data-* hook, so a page that
 * carries no hook simply does nothing rather than erroring.
 *
 * Contract:
 *   nav      [data-nav-toggle] + aria-controls -> .ad-subnav
 *   palette  [data-modal-open="palette"], [data-palette-filter], [data-palette-list]
 *   list     [data-list] card > table[data-list-table]; rows carry data-view tokens
 *            chips [data-view]; search [data-list-search]; count [data-list-count];
 *            paging [data-page-prev] [data-page-next] [data-page-info]
 *   bulk     [data-select-all], [data-bulk-count], [data-bulk-action]
 *   form     [data-form-scope] + [data-save] [data-discard] [data-dirty]
 *   export   [data-export] -> CSV of the visible table
 *   reorder  [data-reorder-list] > [data-reorder-item], [data-reorder="up|down"],
 *            [data-reorder-index]; the list renumbers itself and disables its edges
 *   local    [data-print] -> window.print(); [data-download-codes] -> .txt of .m-copyfield
 */
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.prototype.slice.call(root.querySelectorAll(sel));
  const num = (s) => {
    const n = Number(String(s).replace(/[^0-9.\-]/g, ""));
    return Number.isFinite(n) ? n : null;
  };

  /* ---------- toasts ---------- */
  let host = null;
  function toastHost() {
    if (host && document.body.contains(host)) return host;
    host = document.createElement("div");
    host.className = "m-toast-stack";
    host.setAttribute("data-toast-host", "");
    document.body.appendChild(host);
    return host;
  }
  function toast(message, kind) {
    const el = document.createElement("div");
    el.className = "m-toast";
    el.setAttribute("role", kind === "critical" ? "alert" : "status");
    if (kind) el.setAttribute("data-kind", kind);
    const text = document.createElement("span");
    text.className = "m-toast__text";
    text.textContent = message;
    el.appendChild(text);
    toastHost().appendChild(el);
    const close = document.createElement("button");
    close.type = "button";
    close.className = "m-tool m-tool--square m-tool--sm";
    close.setAttribute("aria-label", "Dismiss");
    close.textContent = "\u00d7";
    close.addEventListener("click", () => el.remove());
    el.appendChild(close);
    window.setTimeout(() => el.remove(), 4000);
  }

  /* ---------- navigation ---------- */
  function openGroup(toggle, open) {
    const panel = document.getElementById(toggle.getAttribute("aria-controls"));
    if (!panel) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    panel.classList.toggle("is-open", open);
  }
  function initNav() {
    $$("[data-nav-toggle]").forEach((toggle) => {
      const panel = document.getElementById(toggle.getAttribute("aria-controls"));
      if (!panel) return;
      const hasCurrent = !!panel.querySelector("[aria-current=\"page\"]");
      openGroup(toggle, hasCurrent);
      toggle.addEventListener("click", () => {
        openGroup(toggle, toggle.getAttribute("aria-expanded") !== "true");
      });
    });
  }

  /* ---------- command palette ---------- */
  function initPalette() {
    const input = $("[data-palette-filter]");
    const list = $("[data-palette-list]");
    if (!input || !list) return;
    const items = $$("li", list);
    const empty = $("[data-palette-empty]");
    const apply = () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      items.forEach((li) => {
        const hit = !q || (li.getAttribute("data-search") || "").indexOf(q) >= 0;
        li.hidden = !hit;
        if (hit) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    };
    input.addEventListener("input", apply);
    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const first = items.find((li) => !li.hidden);
      const link = first && first.querySelector("a");
      if (link) { e.preventDefault(); link.click(); }
    });
    apply();
  }

  /* ---------- generic dialog wiring ---------- */
  function initDialogs() {
    document.addEventListener("click", (e) => {
      const opener = e.target.closest("[data-modal-open]");
      if (opener) {
        const dialog = document.getElementById(opener.getAttribute("data-modal-open"));
        if (!dialog || dialog.open) return;
        $$("[data-modal-trigger]").forEach((el) => el.removeAttribute("data-modal-trigger"));
        opener.setAttribute("data-modal-trigger", "");
        dialog.showModal();
        const target = dialog.querySelector("[data-palette-filter]") || dialog.querySelector("input") || dialog.querySelector("button");
        if (target) window.setTimeout(() => target.focus(), 0);
        return;
      }
      const closer = e.target.closest("[data-modal-close]");
      if (closer) {
        const dialog = closer.closest("dialog");
        if (dialog) dialog.close();
        return;
      }
      // Demo actions: the storefront uses the same convention for controls that
      // need a server. Feedback is explicit about being a demo instead of silently
      // doing nothing.
      const demo = e.target.closest("[data-demo-action]");
      if (demo) {
        // Neutral, not success: the message says what is missing, so painting the
        // toast green would claim the action worked.
        toast("Demo — " + demo.getAttribute("data-demo-action"));
        return;
      }
      const confirmBtn = e.target.closest("[data-confirm]");
      if (confirmBtn) {
        const msg = confirmBtn.getAttribute("data-confirm");
        if (msg) toast(msg, "critical");
      }
    });
    document.addEventListener("close", (e) => {
      if (!(e.target instanceof HTMLDialogElement)) return;
      const trigger = $("[data-modal-trigger]");
      if (!trigger) return;
      trigger.removeAttribute("data-modal-trigger");
      trigger.focus();
    }, true);
    document.addEventListener("keydown", (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
      const trigger = $("[data-modal-open=\"palette\"]");
      if (!trigger) return;
      e.preventDefault();
      trigger.click();
    });
  }

  /* ---------- list pages ---------- */
  function csvOf(table) {
    const rows = $$("tr", table).filter((tr) => tr.offsetParent !== null && !tr.hidden);
    return rows.map((tr) => $$("th,td", tr).map((cell) => {
      const box = cell.querySelector("input[type=checkbox]");
      if (box) return "";
      const text = cell.innerText.replace(/\s+/g, " ").trim();
      return "\"" + text.replace(/"/g, "\"\"") + "\"";
    }).join(",")).join("\r\n");
  }
  function download(name, text) {
    const blob = new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function initList(card) {
    const table = $("table[data-list-table]", card) || $("table", card);
    if (!table) return;
    const tbody = $("tbody", table);
    if (!tbody) return;
    const rows = $$("tr", tbody);
    if (!rows.length) return;
    rows.forEach((tr, i) => { if (!tr.dataset.originalIndex) tr.dataset.originalIndex = String(i); });

    const pageSize = Number(card.getAttribute("data-page-size") || 0) || rows.length;
    // One list per page: the chips, search, count and paging live outside the
    // card, in the page head or the state wrapper, so scope these to the document.
    // Rows also carry data-view tokens; only the tabs are chips.
    const chips = $$('[data-view][role="tab"]');
    const search = $("[data-list-search]");
    const countOut = $("[data-list-count]");
    const prev = $("[data-page-prev]");
    const next = $("[data-page-next]");
    const info = $("[data-page-info]");
    const totalOut = $("[data-page-total]");
    const noMatch = $("[data-state=\"no-match\"]");
    const def = $("[data-state=\"default\"]");

    let view = "all";
    let query = "";
    let sortKey = null;
    let sortDir = 0;
    let page = 0;

    // A row belongs to a view only when it names it. Rows with no token are
    // "all" only — otherwise every unlabelled row would leak into every tab.
    const tokensOf = (tr) => (tr.getAttribute("data-view") || "").split(/\s+/).filter(Boolean);
    const rowMatches = (tr, key, q) => {
      if (key && key !== "all" && tokensOf(tr).indexOf(key) < 0) return false;
      if (q && tr.innerText.toLowerCase().indexOf(q) < 0) return false;
      return true;
    };
    const visible = () => rows.filter((tr) => rowMatches(tr, view, query));

    function chipCounts() {
      chips.forEach((chip) => {
        const key = chip.getAttribute("data-view");
        const out = chip.querySelector("[data-view-count]") || chip.querySelector(".count") || chip.querySelector(".ad-meta");
        if (!out) return;
        const n = rows.filter((tr) => rowMatches(tr, key, query)).length;
        out.textContent = "\u00b7\u00a0" + n;
        chip.disabled = n === 0 && key !== "all";
      });
    }

    function render() {
      const list = visible();
      const pages = Math.max(1, Math.ceil(list.length / pageSize));
      if (page > pages - 1) page = pages - 1;
      const start = page * pageSize;
      const slice = list.slice(start, start + pageSize);
      rows.forEach((tr) => { tr.hidden = true; });
      slice.forEach((tr) => { tr.hidden = false; });
      if (def) def.hidden = list.length === 0;
      if (noMatch) noMatch.hidden = list.length !== 0;
      if (countOut) countOut.textContent = String(list.length);
      // The footer already carries the range; the total would repeat it verbatim.
      if (totalOut) totalOut.textContent = "";
      if (info) {
        const from = list.length ? start + 1 : 0;
        const to = Math.min(start + pageSize, list.length);
        info.textContent = from + "\u2013" + to + " of " + list.length;
      }
      if (prev) prev.disabled = page === 0;
      if (next) next.disabled = page >= pages - 1;
      chipCounts();
    }

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((c) => {
          c.setAttribute("aria-selected", c === chip ? "true" : "false");
          c.classList.toggle("is-active", c === chip);
        });
        view = chip.getAttribute("data-view") || "all";
        page = 0;
        render();
      });
    });
    if (search) {
      search.addEventListener("input", () => {
        query = search.value.trim().toLowerCase();
        page = 0;
        render();
      });
    }
    if (prev) prev.addEventListener("click", () => { page = Math.max(0, page - 1); render(); });
    if (next) next.addEventListener("click", () => { page += 1; render(); });

    const sortSelect = $("[data-list-sort]");
    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        const mode = sortSelect.value;
        const key = mode.indexOf("total") === 0 ? "total" : "date";
        const dir = /asc$/.test(mode) ? 1 : -1;
        rows.sort((a, b) => {
          const av = key === "total" ? Number(a.dataset.total || 0) : (a.dataset.date || "");
          const bv = key === "total" ? Number(b.dataset.total || 0) : (b.dataset.date || "");
          if (av === bv) return 0;
          return (av > bv ? 1 : -1) * dir;
        });
        rows.forEach((tr) => tbody.appendChild(tr));
        page = 0;
        render();
      });
    }

    $$("th[aria-sort]", table).forEach((th) => {
      const button = th.querySelector("button");
      if (!button) return;
      button.addEventListener("click", () => {
        const state = th.getAttribute("aria-sort");
        const nextState = state === "ascending" ? "descending" : state === "descending" ? "none" : "ascending";
        $$("th[aria-sort]", table).forEach((other) => other.setAttribute("aria-sort", "none"));
        th.setAttribute("aria-sort", nextState);
        const index = Array.prototype.indexOf.call(th.parentNode.children, th);
        if (nextState === "none") {
          rows.sort((a, b) => Number(a.dataset.originalIndex) - Number(b.dataset.originalIndex));
        } else {
          const dir = nextState === "ascending" ? 1 : -1;
          rows.sort((a, b) => {
            const av = a.children[index] ? a.children[index].innerText.trim() : "";
            const bv = b.children[index] ? b.children[index].innerText.trim() : "";
            const an = num(av);
            const bn = num(bv);
            if (an !== null && bn !== null && /[0-9]/.test(av) && /[0-9]/.test(bv)) return (an - bn) * dir;
            return av.localeCompare(bv) * dir;
          });
        }
        rows.forEach((tr) => tbody.appendChild(tr));
        render();
      });
    });

    const selectAll = $("[data-select-all]", table) || $("[data-select-all]");
    const bulkbar = $("[data-bulkbar]") || $(".m-bulkbar");
    const bulkCount = $("[data-bulk-count]");
    const boxes = () => $$("tbody input[type=checkbox]", table);
    function syncBulk() {
      const checked = boxes().filter((b) => b.checked);
      if (bulkbar) bulkbar.hidden = checked.length === 0;
      if (bulkCount) bulkCount.textContent = String(checked.length);
      if (selectAll) {
        const shown = boxes().filter((b) => !b.closest("tr").hidden);
        const on = shown.filter((b) => b.checked).length;
        selectAll.checked = shown.length > 0 && on === shown.length;
        selectAll.indeterminate = on > 0 && on < shown.length;
      }
    }
    if (selectAll) {
      selectAll.addEventListener("change", () => {
        boxes().forEach((b) => { if (!b.closest("tr").hidden) b.checked = selectAll.checked; });
        syncBulk();
      });
    }
    table.addEventListener("change", (e) => {
      if (e.target instanceof HTMLInputElement && e.target.type === "checkbox") syncBulk();
    });
    $$("[data-bulk-action]").forEach((button) => {
      button.addEventListener("click", () => {
        const n = boxes().filter((b) => b.checked).length;
        const label = button.textContent.trim();
        toast(label + " \u2014 " + n + (n === 1 ? " order queued" : " orders queued"), "success");
        boxes().forEach((b) => { b.checked = false; });
        syncBulk();
      });
    });



    render();
  }

  /* ---------- export (any page with a table) ---------- */
  function initExports() {
    $$("[data-export]").forEach((button) => {
      if (button.getAttribute("data-export-bound") === "1") return;
      button.setAttribute("data-export-bound", "1");
      button.addEventListener("click", () => {
        const scope = button.closest("main") || document;
        const table = scope.querySelector("table.m-table");
        if (!table) {
          toast("Nothing to export on this page", "critical");
          return;
        }
        download((button.getAttribute("data-export") || "export") + ".csv", csvOf(table));
        toast("CSV downloaded", "success");
      });
    });
  }

  /* ---------- numeric steppers ---------- */
  function initSteppers() {
    $$("[data-qty-step]").forEach((button) => {
      button.addEventListener("click", () => {
        const wrap = button.closest(".m-stepper");
        const input = wrap && wrap.querySelector("input");
        if (!input) return;
        const delta = Number(button.getAttribute("data-qty-step")) || 0;
        const next = Math.max(0, (Number(input.value) || 0) + delta);
        input.value = String(next);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
    });
  }

  /* ---------- empty-state recovery ---------- */
  function initClearFilters() {
    $$("[data-clear-filters]").forEach((button) => {
      button.addEventListener("click", () => {
        const search = $("[data-list-search]");
        if (search) { search.value = ""; search.dispatchEvent(new Event("input", { bubbles: true })); }
        const all = $('[role="tab"][data-view="all"]');
        if (all) all.click();
      });
    });
  }

  /* ---------- forms ---------- */
  function initForm(scope) {
    const saves = $$("[data-save]");
    const discard = $("[data-discard]");
    const savebar = $("[data-savebar]", scope) || $(".m-savebar");
    const dirtyOut = $("[data-dirty]", scope);
    const fields = $$("input, select, textarea", scope).filter((f) => !f.closest("dialog"));
    const initial = new Map(fields.map((f) => [f, f.type === "checkbox" ? f.checked : f.value]));

    function setDirty(next) {
      if (savebar) savebar.hidden = !next;
      if (dirtyOut) dirtyOut.hidden = !next;
      scope.setAttribute("data-form-dirty", next ? "true" : "false");
    }
    fields.forEach((f) => {
      f.addEventListener("input", () => setDirty(true));
      f.addEventListener("change", () => setDirty(true));
    });
    if (discard) {
      discard.addEventListener("click", () => {
        fields.forEach((f) => {
          const v = initial.get(f);
          if (f.type === "checkbox") f.checked = v; else f.value = v;
        });
        clearErrors(scope);
        setDirty(false);
        toast("Changes discarded");
      });
    }

    function errorFor(field, message) {
      const fieldWrap = field.closest(".m-field") || field.parentNode;
      let out = fieldWrap.querySelector(".m-field__error");
      if (!out) {
        out = document.createElement("span");
        out.className = "m-field__error";
        out.setAttribute("role", "alert");
        fieldWrap.appendChild(out);
      }
      out.textContent = message;
      field.setAttribute("aria-invalid", "true");
      const id = field.id || "f-" + Math.random().toString(36).slice(2, 8);
      field.id = id;
      out.id = id + "-err";
      const described = (field.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
      if (described.indexOf(out.id) < 0) described.push(out.id);
      field.setAttribute("aria-describedby", described.join(" "));
    }
    function clearErrors(root) {
      $$("[aria-invalid]", root).forEach((f) => f.removeAttribute("aria-invalid"));
      $$(".m-field__error", root).forEach((e) => e.remove());
    }
    function validate() {
      clearErrors(scope);
      const bad = [];
      fields.forEach((f) => {
        if (f.disabled || f.type === "hidden" || f.type === "checkbox") return;
        const label = f.closest(".m-field") && f.closest(".m-field").querySelector(".m-field__label");
        const name = (label ? label.textContent : f.name || "This field").replace(/\s*\*$/, "").trim();
        if (f.required && !f.value.trim()) {
          errorFor(f, name + " is required.");
          bad.push(f);
          return;
        }
        if (f.type === "email" && f.value && !/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(f.value)) {
          errorFor(f, "Enter an email address like name@store.com.");
          bad.push(f);
          return;
        }
        if (f.getAttribute("inputmode") === "numeric" && f.value && !/^-?\d+$/.test(f.value.trim())) {
          errorFor(f, "Use a whole number, for example 12.");
          bad.push(f);
          return;
        }
        if (f.getAttribute("inputmode") === "decimal" && f.value && !/^-?\d+(\.\d{1,2})?$/.test(f.value.trim())) {
          errorFor(f, "Use an amount like 68.00.");
          bad.push(f);
        }
      });
      return bad;
    }

    saves.forEach((button) => {
      button.addEventListener("click", () => {
        const bad = validate();
        if (bad.length) {
          bad[0].focus();
          toast("Fix " + bad.length + (bad.length === 1 ? " field" : " fields") + " before saving", "critical");
          return;
        }
        scope.setAttribute("aria-busy", "true");
        const label = button.textContent;
        saves.forEach((b) => { b.disabled = true; });
        button.textContent = "Saving\u2026";
        window.setTimeout(() => {
          saves.forEach((b) => { b.disabled = false; });
          button.textContent = label;
          scope.removeAttribute("aria-busy");
          setDirty(false);
          const stamp = $("[data-last-updated]", scope);
          if (stamp) {
            const d = new Date();
            stamp.textContent = "Last updated " + d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) + " by HK.";
          }
          toast("Changes saved", "success");
        }, 320);
      });
    });
    if (scope.hasAttribute("data-form-scope")) setDirty(false);
  }

  /* ---------- settings scrollspy ---------- */
  function initScrollspy() {
    const nav = $("[data-section-nav]");
    if (!nav || !("IntersectionObserver" in window)) return;
    const links = $$("a[href^=\"#\"]", nav);
    const targets = links.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
    if (!targets.length) return;
    const setActive = (id) => {
      links.forEach((a) => {
        const on = a.getAttribute("href") === "#" + id;
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    };
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: "-96px 0px -60% 0px", threshold: [0, 1] });
    targets.forEach((t) => observer.observe(t));
    setActive(targets[0].id);
  }

  /* ---------- list reordering ---------- */
  function initReorder() {
    $$("[data-reorder-list]").forEach((list) => {
      const rows = () => $$("[data-reorder-item]", list);
      const status = list.parentElement ? $("[data-reorder-status]", list.parentElement) : null;
      function sync() {
        const items = rows();
        items.forEach((row, i) => {
          const index = $("[data-reorder-index]", row);
          if (index) index.textContent = String(i + 1).padStart(2, "0");
          const up = $('[data-reorder="up"]', row);
          const down = $('[data-reorder="down"]', row);
          if (up) { up.disabled = i === 0; up.setAttribute("aria-disabled", i === 0 ? "true" : "false"); }
          if (down) { down.disabled = i === items.length - 1; down.setAttribute("aria-disabled", i === items.length - 1 ? "true" : "false"); }
        });
        return items;
      }
      list.addEventListener("click", (event) => {
        const button = event.target.closest("[data-reorder]");
        if (!button) return;
        const row = button.closest("[data-reorder-item]");
        if (!row) return;
        const items = rows();
        const at = items.indexOf(row);
        const dir = button.getAttribute("data-reorder");
        const to = dir === "up" ? at - 1 : at + 1;
        if (at < 0 || to < 0 || to >= items.length) return;
        if (to < at) list.insertBefore(row, items[to]);
        else list.insertBefore(items[to], row);
        sync();
        const moves = $$("[data-reorder]", row).filter((b) => !b.disabled);
        const keep = moves.find((b) => b.getAttribute("data-reorder") === dir) || moves[0] || $("button, a", row);
        if (keep) keep.focus();
        if (status) {
          const name = (row.querySelector("[data-reorder-label]") || row).textContent.replace(/\s+/g, " ").replace(/^\d+\s*·\s*/, "").trim();
          status.hidden = false;
          status.textContent = name + " moved to position " + (to + 1) + " of " + items.length + ".";
        }
      });
      sync();
    });
  }

  /* ---------- actions that run locally ---------- */
  function initLocalActions() {
    $$("[data-print]").forEach((button) => {
      button.addEventListener("click", () => { window.print(); });
    });
    $$("[data-download-codes]").forEach((button) => {
      button.addEventListener("click", () => {
        const codes = $$(".m-copyfield .val").map((el) => el.textContent.trim()).filter(Boolean);
        if (!codes.length) { toast("No recovery codes on this screen", "critical"); return; }
        download("still-house-recovery-codes.txt", codes.join("\r\n") + "\r\n");
        toast("Recovery codes downloaded", "success");
      });
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    // Each feature is isolated: one page with unexpected markup must not take the
    // rest of the admin down with it. window.__boot records what ran for the gate.
    const steps = [
      ["nav", initNav],
      ["dialogs", initDialogs],
      ["palette", initPalette],
      ["lists", function () { $$("[data-list]").forEach(initList); }],
      ["export", initExports],
      ["clear", initClearFilters],
      ["steppers", initSteppers],
      ["reorder", initReorder],
      ["local", initLocalActions],
      ["forms", function () {
        const scopes = $$("[data-form-scope]");
        scopes.forEach(initForm);
        if (scopes.length) return;
        const save = $("[data-save]");
        if (!save) return;
        const bar = save.closest("[data-savebar], .m-savebar");
        initForm((bar && bar.parentElement) || save.closest("main") || document.body);
      }],
      ["scroll", initScrollspy],
    ];
    window.__boot = [];
    for (const step of steps) {
      try { step[1](); window.__boot.push(step[0] + ":ok"); }
      catch (err) { window.__boot.push(step[0] + ":err"); }
    }
    $$("[data-toast]").forEach((el) => {
      toast(el.getAttribute("data-toast"), el.getAttribute("data-toast-kind") || undefined);
      el.remove();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
