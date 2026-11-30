(() => {
  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-modal-open]");
    if (opener) {
      const dialog = document.getElementById(opener.dataset.modalOpen);
      if (!dialog || dialog.open) return;
      document.querySelectorAll("[data-modal-trigger]").forEach((el) => el.removeAttribute("data-modal-trigger"));
      opener.setAttribute("data-modal-trigger", "");
      dialog.showModal();
      const target = dialog.querySelector("input") || dialog.querySelector("button");
      if (target) target.focus();
      return;
    }
    const closer = e.target.closest("[data-modal-close]");
    if (closer) {
      const dialog = closer.closest("dialog");
      if (dialog) dialog.close();
      return;
    }
    const sorter = e.target.closest("th[aria-sort] button");
    if (sorter) {
      const th = sorter.closest("th");
      const next = { ascending: "descending", descending: "none", none: "ascending" };
      th.setAttribute("aria-sort", next[th.getAttribute("aria-sort")] || "ascending");
    }
  });

  document.addEventListener("change", (e) => {
    const box = e.target;
    if (!(box instanceof HTMLInputElement) || box.type !== "checkbox" || !box.closest("tbody")) return;
    const bar = document.querySelector(".m-bulkbar");
    if (!bar) return;
    const count = document.querySelectorAll("tbody input[type=checkbox]:checked").length;
    bar.hidden = count === 0;
    const out = bar.querySelector("[data-bulk-count]");
    if (out) out.textContent = String(count);
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      const trigger = document.querySelector('[data-modal-open="palette"]');
      if (!trigger) return;
      e.preventDefault();
      trigger.click();
    }
  });

  document.addEventListener("close", (e) => {
    if (!(e.target instanceof HTMLDialogElement)) return;
    const trigger = document.querySelector("[data-modal-trigger]");
    if (!trigger) return;
    trigger.removeAttribute("data-modal-trigger");
    trigger.focus();
  }, true);
})();
