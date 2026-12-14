(function () {
  "use strict";
  const CHEVRON_SVG = `<svg class="ljb-select-arrow" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 8 10 12 14 8"></polyline></svg>`;
  const CHECK_SVG = `<svg class="ljb-select-check" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 10 8.5 14.5 16 6"></polyline></svg>`;

  function closeAll(exceptWrap) {
    document.querySelectorAll(".ljb-select-wrap.is-open").forEach((w) => {
      if (w !== exceptWrap) {
        w.classList.remove("is-open", "open-up");
        const btn = w.querySelector(".ljb-select-trigger");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  function enhanceSelect(selectEl) {
    if (!selectEl || selectEl.dataset.ljbEnhanced === "1") return;
    selectEl.dataset.ljbEnhanced = "1";
    const wrap = document.createElement("div");
    wrap.className = "ljb-select-wrap";
    if (selectEl.id) wrap.dataset.for = selectEl.id;
    if (selectEl.id === "sort-select") { wrap.style.width = "auto"; wrap.style.minWidth = "165px"; }

    selectEl.parentNode.insertBefore(wrap, selectEl);
    wrap.appendChild(selectEl);
    selectEl.classList.add("ljb-select-native-hidden");
    selectEl.setAttribute("tabindex", "-1");
    selectEl.setAttribute("aria-hidden", "true");

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "ljb-select-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.innerHTML = `<span class="ljb-select-label"></span>${CHEVRON_SVG}`;

    const menu = document.createElement("div");
    menu.className = "ljb-select-menu";
    menu.setAttribute("role", "listbox");
    wrap.appendChild(trigger);
    wrap.appendChild(menu);

    const labelEl = trigger.querySelector(".ljb-select-label");
    function syncUI() {
      const opts = Array.from(selectEl.options);
      const selectedOpt = opts[selectEl.selectedIndex] || opts[0];
      labelEl.textContent = selectedOpt ? selectedOpt.textContent : "";
      menu.innerHTML = "";
      opts.forEach((opt) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "ljb-select-option";
        if (opt.value === selectEl.value) item.classList.add("is-selected");
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", opt.value === selectEl.value ? "true" : "false");
        item.innerHTML = `<span>${opt.textContent}</span>${CHECK_SVG}`;
        item.addEventListener("click", (e) => {
          e.stopPropagation();
          if (selectEl.value !== opt.value) {
            selectEl.value = opt.value;
            selectEl.dispatchEvent(new Event("change", { bubbles: true }));
          }
          syncUI();
          closeAll(null);
        });
        menu.appendChild(item);
      });
    }

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !wrap.classList.contains("is-open");
      closeAll(wrap);
      if (willOpen) {
        const rect = trigger.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        wrap.classList.toggle("open-up", spaceBelow < 240 && rect.top > 240);
        wrap.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      } else {
        wrap.classList.remove("is-open", "open-up");
        trigger.setAttribute("aria-expanded", "false");
      }
    });

    selectEl.addEventListener("change", syncUI);
    new MutationObserver(syncUI).observe(selectEl, { childList: true, subtree: true, attributes: true });
    selectEl._ljbSync = syncUI;
    syncUI();
  }

  function initAllSelects() { document.querySelectorAll("select").forEach(enhanceSelect); }
  document.addEventListener("click", () => closeAll(null));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(null); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAllSelects);
  else initAllSelects();
  window.LJBRefreshSelects = initAllSelects;
})();
