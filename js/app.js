/* Leksikon JB Nusantara V4, Main Application Controller + Chat Normalizer + 5 New Tools + Bug Fixes */
(function () {
  "use strict";

  const BASE_DATA = Array.isArray(window.KAMUS_JB_DATA) ? window.KAMUS_JB_DATA : [];
  const Storage = window.JBStorage;
  const Normalizer = window.JBChatNormalizer;
  const Decoder = window.JBDecoder;
  const Quiz = window.JBQuiz;
  const Tools = window.JBTools;
  const ToolsV4 = window.JBToolsV4;

  const PAGE_SIZE = 36;
  const POPULAR_QUICK = ["Rekber", "Monsep", "No Afgan", "Quishing", "Nokos", "Ex Mining", "BNIB", "Sablon DTF"];
  const LETTERS = ["Semua", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), "#"];

  let DATA = [];
  let filtered = [];
  let byId = new Map();
  let byTermLower = new Map();
  let bySlug = new Map();
  let categoryCounts = new Map();
  let letterCounts = new Map();
  let sortedForDecoder = [];

  const state = {
    tab: "kamus",
    query: "",
    category: "Semua",
    type: "Semua",
    risk: "Semua",
    letter: "Semua",
    sort: "az",
    viewMode: "list",
    page: 1,
    activeEntry: null,
    suggestIdx: -1,
    suggestItems: [],
    lastDecoderRes: null,
  };

  function rebuildIndexes() {
    const custom = ToolsV4 ? ToolsV4.loadCustomTerms() : [];
    DATA = [...custom, ...BASE_DATA];
    byId = new Map();
    byTermLower = new Map();
    bySlug = new Map();
    categoryCounts = new Map();
    letterCounts = new Map();

    DATA.forEach((e) => {
      byId.set(e.id, e);
      byTermLower.set(e.term.toLowerCase(), e);
      bySlug.set(e.slug, e);
      categoryCounts.set(e.category, (categoryCounts.get(e.category) || 0) + 1);
      letterCounts.set(e.letter, (letterCounts.get(e.letter) || 0) + 1);
    });

    sortedForDecoder = Decoder.buildIndex(DATA);
    const totalFormatted = DATA.length.toLocaleString("id-ID");
    const numEl = document.getElementById("total-entries-num");
    if (numEl) numEl.textContent = totalFormatted;
    const decNumEl = document.getElementById("decoder-total-num");
    if (decNumEl) decNumEl.textContent = totalFormatted;
    const footEl = document.getElementById("footer-copy");
    if (footEl) {
      footEl.textContent = `Leksikon JB Nusantara V4, ${totalFormatted} entri terkurasi untuk transaksi jual beli daring yang lebih cerdas dan aman.`;
    }
  }

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const els = {
    searchInput: $("#search-input"),
    searchClear: $("#search-clear"),
    suggestList: $("#suggest-list"),
    historyRow: $("#history-row"),
    alphaBar: $("#alpha-bar"),
    categoryList: $("#category-list"),
    resultsMeta: $("#results-meta"),
    activeFilters: $("#active-filters"),
    entriesContainer: $("#entries-container"),
    pagination: $("#pagination"),
    sortSelect: $("#sort-select"),
    bmBadge: $("#bm-badge"),
    themeToggle: $("#theme-toggle"),
    sidebar: $("#kamus-sidebar"),
    sidebarBackdrop: $("#sidebar-backdrop"),
    mobileFilterOpen: $("#mobile-filter-open"),
    mobileFilterClose: $("#mobile-filter-close"),
    mobileFilterCount: $("#mobile-filter-count"),
    drawerBackdrop: $("#drawer-backdrop"),
    drawerLemma: $("#drawer-lemma"),
    drawerExpansion: $("#drawer-expansion"),
    drawerTags: $("#drawer-tags"),
    drawerMeaning: $("#drawer-meaning"),
    drawerEtymology: $("#drawer-etymology"),
    drawerExample: $("#drawer-example"),
    drawerSafety: $("#drawer-safety"),
    drawerRelated: $("#drawer-related"),
    drawerBmBtn: $("#drawer-bm-btn"),
    drawerSpeakBtn: $("#drawer-speak-btn"),
    drawerCopyBtn: $("#drawer-copy-btn"),
    drawerShareBtn: $("#drawer-share-btn"),
    drawerClose: $("#drawer-close"),
    toast: $("#toast"),
  };

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlightMatch(text, query) {
    const raw = String(text || "");
    if (!query || query.trim().length < 2) return escapeHtml(raw);
    const escaped = escapeRegex(query.trim());
    try {
      const re = new RegExp(`(${escaped})`, "gi");
      return raw
        .split(re)
        .map((part, idx) => (idx % 2 === 1 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
        .join("");
    } catch {
      return escapeHtml(raw);
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    els.themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
    els.themeToggle.textContent = theme === "dark" ? "Mode Terang" : "Mode Gelap";
    Storage.setTheme(theme);
  }

  function applyFontSize(size) {
    document.documentElement.setAttribute("data-font-size", size);
    $$(".font-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.font === size)));
    Storage.setFontSize(size);
  }

  function updateBookmarkBadge() {
    const count = Storage.getBookmarks().length;
    els.bmBadge.textContent = count;
    els.bmBadge.hidden = count === 0;
  }

  /* ---------- Mobile Filter Drawer ---------- */
  function setMobileSidebar(open) {
    if (!els.sidebar) return;
    els.sidebar.classList.toggle("mobile-open", open);
    els.sidebarBackdrop.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    if (open && els.mobileFilterClose) els.mobileFilterClose.focus();
  }

  function updateMobileFilterBadge() {
    let activeCount = 0;
    if (state.category !== "Semua") activeCount++;
    if (state.type !== "Semua") activeCount++;
    if (state.risk !== "Semua") activeCount++;
    if (els.mobileFilterCount) {
      els.mobileFilterCount.textContent = activeCount;
      els.mobileFilterCount.hidden = activeCount === 0;
    }
  }

  /* ---------- Word of the Day ---------- */
  function renderWotd() {
    if (!DATA.length) return;
    const now = new Date();
    const daySeed = now.getFullYear() * 1000 + (now.getMonth() + 1) * 40 + now.getDate();
    const popularPool = DATA.filter((e) => e.popular);
    const pool = popularPool.length ? popularPool : DATA;
    const wotd = pool[daySeed % pool.length];
    $("#wotd-term").textContent = wotd.term;
    $("#wotd-exp").textContent = wotd.expansion;
    $("#wotd-meaning").textContent = wotd.short_meaning || wotd.meaning;
    $("#wotd-open").onclick = () => openDrawer(wotd);
  }

  /* ---------- Alphabet Bar & Category Sidebar ---------- */
  function renderAlphaBar() {
    els.alphaBar.innerHTML = LETTERS.map((ch) => {
      const count = ch === "Semua" ? DATA.length : letterCounts.get(ch) || 0;
      const disabled = ch !== "Semua" && count === 0 ? "disabled" : "";
      const pressed = state.letter === ch ? "true" : "false";
      return `<button type="button" class="alpha-btn" data-letter="${ch}" aria-pressed="${pressed}" ${disabled}>${ch}</button>`;
    }).join("");

    els.alphaBar.querySelectorAll(".alpha-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.letter = btn.dataset.letter;
        state.page = 1;
        applyFiltersAndRender();
      });
    });
  }

  function renderCategorySidebar() {
    const cats = Array.from(categoryCounts.entries()).sort((a, b) => b[1] - a[1]);
    const items = [["Semua", DATA.length], ...cats];
    els.categoryList.innerHTML = items
      .map(([cat, cnt]) => {
        const pressed = state.category === cat ? "true" : "false";
        return `<li><button type="button" class="filter-item-btn" data-cat="${escapeHtml(cat)}" aria-pressed="${pressed}"><span>${escapeHtml(cat)}</span><span class="filter-count">${cnt}</span></button></li>`;
      })
      .join("");

    els.categoryList.querySelectorAll(".filter-item-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        state.page = 1;
        applyFiltersAndRender();
        if (window.innerWidth <= 960) setMobileSidebar(false);
      });
    });
  }

  function renderHistoryRow() {
    const hist = Storage.getHistory();
    const list = hist.length ? hist : POPULAR_QUICK;
    const label = hist.length ? "Riwayat:" : "Sering dicari:";
    els.historyRow.innerHTML =
      `<span>${label}</span>` +
      list
        .map((q) => `<button type="button" class="quick-chip liquid-glass" data-quick="${escapeHtml(q)}">${escapeHtml(q)}</button>`)
        .join("");
    els.historyRow.querySelectorAll(".quick-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        els.searchInput.value = btn.dataset.quick;
        state.query = btn.dataset.quick;
        state.page = 1;
        closeSuggest();
        applyFiltersAndRender();
      });
    });
  }

  /* ---------- Filtering, Ranking & Rendering ---------- */
  function scoreMatch(entry, qLower) {
    const t = entry.term.toLowerCase();
    const exp = entry.expansion.toLowerCase();
    const m = entry.meaning.toLowerCase();
    const c = entry.category.toLowerCase();
    if (t === qLower) return 1000;
    if (t.startsWith(qLower)) return 600;
    if (exp.startsWith(qLower)) return 400;
    if (t.includes(qLower)) return 300;
    if (exp.includes(qLower)) return 200;
    if (c.includes(qLower)) return 120;
    if (m.includes(qLower)) return 80;
    return 0;
  }

  function applyFiltersAndRender() {
    const q = state.query.trim().toLowerCase();
    els.searchClear.hidden = q.length === 0;

    filtered = DATA.filter((e) => {
      if (state.category !== "Semua" && e.category !== state.category) return false;
      if (state.type !== "Semua" && e.type !== state.type) return false;
      if (state.risk !== "Semua" && e.risk !== state.risk) return false;
      if (state.letter !== "Semua" && e.letter !== state.letter) return false;
      if (q) {
        return (
          e.term.toLowerCase().includes(q) ||
          e.expansion.toLowerCase().includes(q) ||
          e.meaning.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.example.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (q) {
      filtered.sort((a, b) => scoreMatch(b, q) - scoreMatch(a, q) || a.term.localeCompare(b.term, "id"));
    } else if (state.sort === "az") {
      filtered.sort((a, b) => a.term.localeCompare(b.term, "id"));
    } else if (state.sort === "za") {
      filtered.sort((a, b) => b.term.localeCompare(a.term, "id"));
    } else if (state.sort === "popular") {
      filtered.sort((a, b) => Number(b.popular) - Number(a.popular) || a.term.localeCompare(b.term, "id"));
    } else if (state.sort === "risk") {
      const rank = { Tinggi: 3, Sedang: 2, Rendah: 1 };
      filtered.sort((a, b) => (rank[b.risk] || 0) - (rank[a.risk] || 0) || a.term.localeCompare(b.term, "id"));
    }

    els.alphaBar.querySelectorAll(".alpha-btn").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.letter === state.letter));
    });
    els.categoryList.querySelectorAll(".filter-item-btn").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.cat === state.category));
    });
    $$("[data-type]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.type === state.type)));
    $$("[data-risk]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.risk === state.risk)));

    updateMobileFilterBadge();
    renderActiveFilters();
    renderEntriesPage();
  }

  function renderActiveFilters() {
    const chips = [];
    if (state.query.trim()) chips.push({ key: "query", label: `Cari: "${state.query.trim()}"` });
    if (state.category !== "Semua") chips.push({ key: "category", label: `Kategori: ${state.category}` });
    if (state.type !== "Semua") chips.push({ key: "type", label: `Tipe: ${state.type}` });
    if (state.risk !== "Semua") chips.push({ key: "risk", label: `Risiko: ${state.risk}` });
    if (state.letter !== "Semua") chips.push({ key: "letter", label: `Huruf: ${state.letter}` });

    if (!chips.length) {
      els.activeFilters.hidden = true;
      els.activeFilters.innerHTML = "";
      return;
    }

    els.activeFilters.hidden = false;
    els.activeFilters.innerHTML =
      chips
        .map((c) => `<button type="button" class="active-tag" data-clear="${c.key}">${escapeHtml(c.label)} &times;</button>`)
        .join("") + `<button type="button" class="link-btn" id="reset-all-filters">Reset semua</button>`;

    els.activeFilters.querySelectorAll("[data-clear]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.clear;
        if (k === "query") {
          state.query = "";
          els.searchInput.value = "";
        } else {
          state[k] = "Semua";
        }
        state.page = 1;
        applyFiltersAndRender();
      });
    });

    $("#reset-all-filters").addEventListener("click", resetAllFilters);
  }

  function resetAllFilters() {
    state.query = "";
    state.category = "Semua";
    state.type = "Semua";
    state.risk = "Semua";
    state.letter = "Semua";
    state.page = 1;
    els.searchInput.value = "";
    applyFiltersAndRender();
  }

  function entryCardHtml(entry, query, isGrid) {
    const saved = Storage.isBookmarked(entry.id);
    const showExp = entry.expansion && entry.expansion.toLowerCase() !== entry.term.toLowerCase();
    return `
      <article class="entry-card ${isGrid ? "liquid-glass" : ""}" data-entry-id="${entry.id}" tabindex="0" role="button" aria-label="Buka detail istilah ${escapeHtml(entry.term)}">
        <div class="entry-head">
          <div class="entry-title-group">
            <h3 class="entry-lemma">${highlightMatch(entry.term, query)}</h3>
            ${showExp ? `<span class="entry-exp">,  ${highlightMatch(entry.expansion, query)}</span>` : ""}
          </div>
          <div class="entry-actions">
            <button type="button" class="bm-btn" data-bm-id="${entry.id}" aria-pressed="${saved}">${saved ? "Tersimpan" : "Simpan"}</button>
          </div>
        </div>
        <p class="entry-meaning">${highlightMatch(entry.meaning, query)}</p>
        <div class="entry-meta">
          <span class="tag tag-cat">${escapeHtml(entry.category)}</span>
          <span class="tag tag-type">${escapeHtml(entry.type)}</span>
          <span class="tag tag-risk-${entry.risk}">Risiko: ${entry.risk}</span>
          ${entry.popular ? `<span class="tag tag-pop">Populer</span>` : ""}
        </div>
      </article>
    `;
  }

  function bindEntryCards(container) {
    container.querySelectorAll(".entry-card").forEach((card) => {
      const id = Number(card.dataset.entryId);
      const entry = byId.get(id);
      if (!entry) return;
      card.addEventListener("click", (e) => {
        if (e.target.closest(".bm-btn")) return;
        openDrawer(entry);
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (e.target.closest(".bm-btn")) return;
          e.preventDefault();
          openDrawer(entry);
        }
      });
    });

    container.querySelectorAll(".bm-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.bmId);
        const nowSaved = Storage.toggleBookmark(id);
        btn.setAttribute("aria-pressed", String(nowSaved));
        btn.textContent = nowSaved ? "Tersimpan" : "Simpan";
        updateBookmarkBadge();
        showToast(nowSaved ? "Disimpan ke Kamus Saku" : "Dihapus dari tersimpan");
        if (state.tab === "bookmarks") renderBookmarksView();
      });
    });
  }

  function renderEntriesPage() {
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;

    const start = (state.page - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);

    els.resultsMeta.innerHTML =
      total === 0
        ? `Tidak ditemukan entri untuk kriteria saat ini.`
        : `Menampilkan <strong>${start + 1}–${Math.min(start + PAGE_SIZE, total)}</strong> dari <strong>${total.toLocaleString("id-ID")}</strong> entri`;

    const isGrid = state.viewMode === "grid";
    els.entriesContainer.className = isGrid
      ? "entries-container mode-grid"
      : "entries-container mode-list liquid-glass";

    if (!slice.length) {
      els.entriesContainer.innerHTML = `
        <div class="empty-state liquid-glass">
          <h3>Istilah tidak ditemukan</h3>
          <p>Coba periksa ejaan, gunakan kata kunci yang lebih singkat, atau reset filter yang aktif.</p>
          <button type="button" class="btn-primary" id="empty-reset-btn">Tampilkan Semua ${DATA.length.toLocaleString("id-ID")} Istilah</button>
        </div>
      `;
      $("#empty-reset-btn").addEventListener("click", resetAllFilters);
      els.pagination.innerHTML = "";
      return;
    }

    els.entriesContainer.innerHTML = slice.map((e) => entryCardHtml(e, state.query, isGrid)).join("");
    bindEntryCards(els.entriesContainer);
    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    if (totalPages <= 1) {
      els.pagination.innerHTML = "";
      return;
    }
    const p = state.page;
    const pages = [];
    pages.push(1);
    if (p > 3) pages.push("...");
    for (let i = Math.max(2, p - 1); i <= Math.min(totalPages - 1, p + 1); i++) pages.push(i);
    if (p < totalPages - 2) pages.push("...");
    if (totalPages > 1) pages.push(totalPages);

    els.pagination.innerHTML =
      `<button type="button" class="page-btn" data-page="${p - 1}" ${p === 1 ? "disabled" : ""}>Sebelumnya</button>` +
      pages
        .map((item) =>
          item === "..."
            ? `<span style="padding:0 0.3rem;color:var(--ink-muted)">…</span>`
            : `<button type="button" class="page-btn" data-page="${item}" ${item === p ? 'aria-current="page"' : ""}>${item}</button>`
        )
        .join("") +
      `<button type="button" class="page-btn" data-page="${p + 1}" ${p === totalPages ? "disabled" : ""}>Berikutnya</button>`;

    els.pagination.querySelectorAll("[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.page = Number(btn.dataset.page);
        renderEntriesPage();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  /* ---------- Auto-Suggest ---------- */
  function openSuggest(query) {
    const q = query.trim().toLowerCase();
    if (q.length < 1) {
      closeSuggest();
      return;
    }
    const matches = DATA.filter((e) => e.term.toLowerCase().includes(q) || e.expansion.toLowerCase().includes(q))
      .sort((a, b) => scoreMatch(b, q) - scoreMatch(a, q))
      .slice(0, 7);

    if (!matches.length) {
      closeSuggest();
      return;
    }

    state.suggestItems = matches;
    state.suggestIdx = -1;
    els.suggestList.innerHTML = matches
      .map(
        (m, idx) => `
      <li class="suggest-item" role="option" data-sidx="${idx}" aria-selected="false">
        <div>
          <span class="suggest-term">${highlightMatch(m.term, query)}</span>
          ${m.expansion.toLowerCase() !== m.term.toLowerCase() ? `<span class="suggest-exp">${escapeHtml(m.expansion)}</span>` : ""}
        </div>
        <span class="suggest-cat">${escapeHtml(m.category)}</span>
      </li>
    `
      )
      .join("");
    els.suggestList.hidden = false;

    els.suggestList.querySelectorAll(".suggest-item").forEach((li) => {
      li.addEventListener("mousedown", (e) => {
        e.preventDefault();
        const item = state.suggestItems[Number(li.dataset.sidx)];
        if (item) {
          Storage.addHistory(item.term);
          renderHistoryRow();
          closeSuggest();
          openDrawer(item);
        }
      });
    });
  }

  function closeSuggest() {
    els.suggestList.hidden = true;
    state.suggestIdx = -1;
    state.suggestItems = [];
  }

  /* ---------- Detail Drawer + Deep Linking (#istilah/slug) ---------- */
  function openDrawer(entry, pushHash = true) {
    state.activeEntry = entry;
    els.drawerLemma.textContent = entry.term;
    els.drawerExpansion.textContent =
      entry.expansion && entry.expansion.toLowerCase() !== entry.term.toLowerCase()
        ? entry.expansion
        : `${entry.type} | ${entry.category}`;

    els.drawerTags.innerHTML = `
      <span class="tag tag-cat">${escapeHtml(entry.category)}</span>
      <span class="tag tag-type">${escapeHtml(entry.type)}</span>
      <span class="tag tag-risk-${entry.risk}">Risiko: ${entry.risk}</span>
      ${entry.popular ? `<span class="tag tag-pop">Populer</span>` : ""}
    `;

    els.drawerMeaning.textContent = entry.meaning;
    els.drawerEtymology.textContent = entry.etymology;
    els.drawerExample.textContent = `"${entry.example}"`;
    els.drawerSafety.className = `safety-card risk-${entry.risk}`;
    els.drawerSafety.textContent = entry.safety_tip;

    const saved = Storage.isBookmarked(entry.id);
    els.drawerBmBtn.setAttribute("aria-pressed", String(saved));
    els.drawerBmBtn.textContent = saved ? "Tersimpan" : "Simpan";

    els.drawerRelated.innerHTML = (entry.related || [])
      .map((term) => `<button type="button" class="quick-chip" data-rel="${escapeHtml(term)}">${escapeHtml(term)}</button>`)
      .join("");

    els.drawerRelated.querySelectorAll("[data-rel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = byTermLower.get(btn.dataset.rel.toLowerCase());
        if (target) openDrawer(target);
      });
    });

    if (pushHash) {
      try {
        history.replaceState(null, "", `#istilah/${entry.slug}`);
      } catch {}
    }

    els.drawerBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    els.drawerClose.focus();
  }

  function closeDrawer() {
    els.drawerBackdrop.hidden = true;
    document.body.style.overflow = "";
    state.activeEntry = null;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (location.hash.startsWith("#istilah/")) {
      try {
        history.replaceState(null, "", location.pathname + location.search);
      } catch {}
    }
  }

  function checkDeepLink() {
    const hash = location.hash || "";
    if (hash.startsWith("#istilah/")) {
      const slug = decodeURIComponent(hash.slice("#istilah/".length));
      const found = bySlug.get(slug);
      if (found) {
        if (state.tab !== "kamus") switchTab("kamus");
        openDrawer(found, false);
      }
    }
  }

  /* ---------- Tabs & Sub-Tabs ---------- */
  function switchTab(tabName) {
    state.tab = tabName;
    $$(".nav-tab").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === tabName)));
    $$(".view-panel").forEach((p) => {
      p.hidden = p.id !== `view-${tabName}`;
    });
    $("#search-masthead").hidden = tabName !== "kamus";
    if (tabName === "bookmarks") renderBookmarksView();
    if (tabName === "practice" && !quizInitialized) initQuiz();
  }

  function initSubnav(attrName, panelPrefix) {
    $$(`[data-${attrName}]`).forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute(`data-${attrName}`);
        $$(`[data-${attrName}]`).forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
        $$(`.${panelPrefix}-subpanel`).forEach((p) => {
          p.hidden = p.id !== `${panelPrefix}-panel-${key}`;
        });
      });
    });
  }

  /* ---------- Decoder + Auto-Clean Everyday Chat Abbreviations + Anti-Scam Scanner ---------- */
  function initDecoderTab() {
    const sampleWrap = $("#decoder-samples");
    sampleWrap.innerHTML =
      `<span>Contoh cepat:</span>` +
      Decoder.SAMPLE_CHATS.map(
        (s, i) => `<button type="button" class="quick-chip liquid-glass" data-sample="${i}">${escapeHtml(s.label)}</button>`
      ).join("");

    sampleWrap.querySelectorAll("[data-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = Decoder.SAMPLE_CHATS[Number(btn.dataset.sample)];
        $("#decoder-input").value = s.text;
        runDecoder();
      });
    });

    $("#decoder-run-btn").addEventListener("click", runDecoder);
    $("#decoder-clear-btn").addEventListener("click", () => {
      $("#decoder-input").value = "";
      $("#decoder-result").hidden = true;
      $("#scam-meter-card").hidden = true;
      $("#clean-sentence-card").hidden = true;
      state.lastDecoderRes = null;
    });

    const toggleEl = $("#clean-expand-jb-toggle");
    if (toggleEl) {
      toggleEl.addEventListener("change", () => {
        if (state.lastDecoderRes) renderCleanSentence($("#decoder-input").value, state.lastDecoderRes);
      });
    }

    const copyCleanBtn = $("#clean-copy-btn");
    if (copyCleanBtn) {
      copyCleanBtn.addEventListener("click", () => {
        const txt = $("#clean-sentence-text").textContent;
        if (txt) ToolsV4.safeCopy(txt, showToast, "Kalimat bersih tanpa singkatan disalin");
      });
    }
  }

  function renderCleanSentence(text, res) {
    const card = $("#clean-sentence-card");
    if (!Normalizer || !text.trim()) {
      card.hidden = true;
      return;
    }
    const expandJB = Boolean($("#clean-expand-jb-toggle") && $("#clean-expand-jb-toggle").checked);
    const norm = Normalizer.normalizeChat(text, res.matches, expandJB);
    card.hidden = false;
    $("#clean-sentence-text").textContent = norm.cleanText;

    const abbrevWrap = $("#clean-abbrev-list");
    if (norm.replacements.length) {
      abbrevWrap.innerHTML =
        `<span style="font-size:0.78rem;color:var(--ink-muted);align-self:center;margin-right:0.25rem">${norm.replacements.length} singkatan dirapikan:</span>` +
        norm.replacements
          .map(
            (r) =>
              `<span class="abbrev-pill"><s>${escapeHtml(r.from)}</s> &rarr; ${escapeHtml(r.to)}</span>`
          )
          .join("");
    } else {
      abbrevWrap.innerHTML = `<span style="font-size:0.8rem;color:var(--ink-muted)">Kalimat ini sudah rapi tanpa singkatan chat harian.</span>`;
    }
  }

  function runDecoder() {
    const text = $("#decoder-input").value;
    if (!text.trim()) {
      showToast("Tempelkan teks chat JB terlebih dahulu");
      return;
    }

    const res = Decoder.analyzeChat(text, sortedForDecoder);
    state.lastDecoderRes = res;

    // 1. Render Clean Rewritten Sentence (auto-expands ak, mw, kmu, gk, mhl2, etc.)
    renderCleanSentence(text, res);

    // 2. Render Anti-Scam Meter
    const meterCard = $("#scam-meter-card");
    if (res.riskReport) {
      const r = res.riskReport;
      meterCard.hidden = false;
      $("#scam-verdict").textContent = r.verdict;
      $("#scam-score-num").textContent = `${r.score}/100`;
      $("#scam-advice").textContent = r.advice;
      const bar = $("#scam-bar-fill");
      bar.style.width = `${r.score}%`;
      bar.style.background =
        r.tone === "Tinggi"
          ? "var(--risk-high-text)"
          : r.tone === "Sedang"
          ? "var(--risk-mid-text)"
          : "var(--risk-low-text)";

      const redHtml = r.redFlags.length
        ? r.redFlags.map((f) => `<li>${escapeHtml(f)}</li>`).join("")
        : `<li>Tidak ditemukan pola penipuan mencolok di teks ini.</li>`;
      const greenHtml = r.greenFlags.length
        ? r.greenFlags.map((f) => `<li>${escapeHtml(f)}</li>`).join("")
        : `<li>Belum terlihat jaminan rekber, COD, atau garansi tertulis.</li>`;

      $("#scam-flags-grid").innerHTML = `
        <div class="scam-flag-box">
          <h4 style="color:var(--risk-high-text)">Sinyal Risiko / Red Flags</h4>
          <ul>${redHtml}</ul>
        </div>
        <div class="scam-flag-box">
          <h4 style="color:var(--risk-low-text)">Sinyal Aman / Green Flags</h4>
          <ul>${greenHtml}</ul>
        </div>
      `;
    }

    // 3. Render JB Terms detected
    const outBox = $("#decoder-result");
    outBox.hidden = false;
    $("#decoded-count").textContent = `${res.uniqueEntries.length} istilah JB terdeteksi`;

    $("#decoded-highlighted").innerHTML = res.segments
      .map((seg) =>
        seg.type === "text"
          ? escapeHtml(seg.text)
          : `<span class="decoded-token risk-${seg.entry.risk}" data-dec-id="${seg.entry.id}" title="${escapeHtml(seg.entry.expansion)}">${escapeHtml(seg.text)}</span>`
      )
      .join("");

    $("#decoded-highlighted").querySelectorAll("[data-dec-id]").forEach((el) => {
      el.addEventListener("click", () => {
        const entry = byId.get(Number(el.dataset.decId));
        if (entry) openDrawer(entry);
      });
    });

    if (!res.uniqueEntries.length) {
      $("#decoded-grid").innerHTML = `<p style="color:var(--ink-secondary)">Tidak ada istilah khusus JB di teks ini, tetapi singkatan chat harian sudah dirapikan di kotak atas.</p>`;
      return;
    }

    $("#decoded-grid").innerHTML = res.uniqueEntries
      .map(
        (e) => `
      <div class="decoded-card" data-dec-card="${e.id}">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:0.5rem">
          <strong style="font-family:var(--font-serif);font-size:1.06rem">${escapeHtml(e.term)}</strong>
          <span class="tag tag-risk-${e.risk}">${e.risk}</span>
        </div>
        <div style="font-size:0.8rem;color:var(--accent-primary);font-weight:600;margin:0.15rem 0 0.35rem">${escapeHtml(e.expansion)}</div>
        <div style="font-size:0.86rem;color:var(--ink-secondary);line-height:1.55">${escapeHtml(e.short_meaning || e.meaning)}</div>
      </div>
    `
      )
      .join("");

    $("#decoded-grid").querySelectorAll("[data-dec-card]").forEach((el) => {
      el.addEventListener("click", () => {
        const entry = byId.get(Number(el.dataset.decCard));
        if (entry) openDrawer(entry);
      });
    });
  }

  /* ---------- Quiz ---------- */
  let quizInitialized = false;
  const quizState = { score: 0, streak: 0, answered: false, current: null };

  function initQuiz() {
    quizInitialized = true;
    const sel = $("#quiz-category");
    const cats = Array.from(categoryCounts.keys()).sort();
    sel.innerHTML =
      `<option value="Semua">Semua Kategori (${DATA.length.toLocaleString("id-ID")} Istilah)</option>` +
      cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    sel.addEventListener("change", nextQuizQuestion);
    $("#quiz-next-btn").addEventListener("click", nextQuizQuestion);
    $("#quiz-best").textContent = Storage.getBestQuiz();
    nextQuizQuestion();
  }

  function nextQuizQuestion() {
    const cat = $("#quiz-category").value;
    const q = Quiz.generateQuestion(DATA, cat);
    if (!q) return;
    quizState.current = q;
    quizState.answered = false;

    $("#quiz-cat-badge").textContent = `${q.target.category} | ${q.target.type}`;
    $("#quiz-term").textContent = q.target.term;
    $("#quiz-hint").textContent =
      q.target.expansion.toLowerCase() !== q.target.term.toLowerCase()
        ? `Pilih arti yang paling tepat untuk istilah atau singkatan di atas.`
        : `Apa makna yang tepat untuk istilah JB di atas?`;

    const optsWrap = $("#quiz-options");
    optsWrap.innerHTML = q.options
      .map(
        (opt, idx) =>
          `<button type="button" class="quiz-opt" data-qidx="${idx}">${escapeHtml(opt.short_meaning || opt.meaning)}</button>`
      )
      .join("");

    $("#quiz-feedback").hidden = true;
    $("#quiz-next-btn").hidden = true;

    optsWrap.querySelectorAll(".quiz-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (quizState.answered) return;
        quizState.answered = true;
        const chosenIdx = Number(btn.dataset.qidx);
        const chosen = q.options[chosenIdx];
        const isCorrect = chosen.id === q.correctId;

        optsWrap.querySelectorAll(".quiz-opt").forEach((b, i) => {
          b.disabled = true;
          if (q.options[i].id === q.correctId) b.classList.add("correct");
          else if (i === chosenIdx) b.classList.add("wrong");
        });

        if (isCorrect) {
          quizState.score += 10;
          quizState.streak += 1;
          Storage.saveBestQuiz(quizState.score);
        } else {
          quizState.streak = 0;
        }

        $("#quiz-score").textContent = quizState.score;
        $("#quiz-streak").textContent = quizState.streak;
        $("#quiz-best").textContent = Storage.getBestQuiz();

        const fb = $("#quiz-feedback");
        fb.hidden = false;
        fb.innerHTML = isCorrect
          ? `<strong>Benar!</strong> ${escapeHtml(q.target.term)} (${escapeHtml(q.target.expansion)}). Contoh chat: "${escapeHtml(q.target.example)}"`
          : `<strong>Kurang tepat.</strong> Jawaban benar untuk <strong>${escapeHtml(q.target.term)}</strong> (${escapeHtml(q.target.expansion)}) sudah ditandai warna hijau.`;

        $("#quiz-next-btn").hidden = false;
      });
    });
  }

  /* ---------- Bookmarks View ---------- */
  function renderBookmarksView() {
    const ids = Storage.getBookmarks();
    const list = ids.map((id) => byId.get(id)).filter(Boolean);
    $("#bm-count-label").textContent = `${list.length} istilah tersimpan di perangkat Anda.`;
    const container = $("#bookmarks-list");
    if (!list.length) {
      container.innerHTML = `
        <div class="empty-state liquid-glass">
          <h3>Belum ada istilah tersimpan</h3>
          <p>Klik tombol "Simpan" pada istilah mana pun di Kamus untuk menyimpannya di Kamus Saku Anda.</p>
          <button type="button" class="btn-primary" id="bm-go-kamus">Jelajahi Kamus</button>
        </div>
      `;
      $("#bm-go-kamus").addEventListener("click", () => switchTab("kamus"));
      return;
    }
    container.innerHTML = `<div class="entries-container mode-list liquid-glass">${list.map((e) => entryCardHtml(e, "", false)).join("")}</div>`;
    bindEntryCards(container);
  }

  /* ---------- Export JSON / CSV ---------- */
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportCSV(items, filename) {
    const header = ["ID", "Istilah", "Tipe", "Kategori", "Kepanjangan", "Arti", "Contoh Chat", "Risiko"];
    const rows = items.map((e) =>
      [e.id, e.term, e.type, e.category, e.expansion, e.meaning, e.example, e.risk]
        .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
        .join(",")
    );
    downloadFile(filename, "\uFEFF" + [header.join(","), ...rows].join("\n"), "text/csv;charset=utf-8");
    showToast(`Berhasil mengunduh ${items.length} entri (CSV)`);
  }

  /* ---------- Event Wiring ---------- */
  function initEvents() {
    $$(".nav-tab").forEach((btn) => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
    $$("[data-go-tab]").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        switchTab(btn.dataset.goTab);
      })
    );

    initSubnav("tool-panel", "tool");
    initSubnav("practice-panel", "practice");

    els.themeToggle.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(cur === "dark" ? "light" : "dark");
    });

    $$(".font-btn").forEach((btn) => btn.addEventListener("click", () => applyFontSize(btn.dataset.font)));

    if (els.mobileFilterOpen) els.mobileFilterOpen.addEventListener("click", () => setMobileSidebar(true));
    if (els.mobileFilterClose) els.mobileFilterClose.addEventListener("click", () => setMobileSidebar(false));
    if (els.sidebarBackdrop) els.sidebarBackdrop.addEventListener("click", () => setMobileSidebar(false));

    // Bug fix: Flashcard 3D keyboard Enter/Space accessibility
    const fcCard = $("#fc-card");
    if (fcCard) {
      fcCard.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          fcCard.classList.toggle("is-flipped");
        }
      });
    }

    let debounceTimer = null;
    els.searchInput.addEventListener("input", () => {
      const val = els.searchInput.value;
      state.query = val;
      state.page = 1;
      openSuggest(val);
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(applyFiltersAndRender, 80);
    });

    els.searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (!els.suggestList.hidden) closeSuggest();
        else els.searchInput.blur();
        return;
      }

      if (els.suggestList.hidden) {
        if (e.key === "Enter" && els.searchInput.value.trim()) {
          Storage.addHistory(els.searchInput.value.trim());
          renderHistoryRow();
        }
        return;
      }

      const items = els.suggestList.querySelectorAll(".suggest-item");
      if (e.key === "ArrowDown") {
        e.preventDefault();
        state.suggestIdx = (state.suggestIdx + 1) % items.length;
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        state.suggestIdx = (state.suggestIdx - 1 + items.length) % items.length;
      } else if (e.key === "Enter" && state.suggestIdx >= 0) {
        e.preventDefault();
        const chosen = state.suggestItems[state.suggestIdx];
        if (chosen) {
          Storage.addHistory(chosen.term);
          renderHistoryRow();
          closeSuggest();
          openDrawer(chosen);
        }
        return;
      }
      items.forEach((li, i) => li.setAttribute("aria-selected", String(i === state.suggestIdx)));
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-box-wrap")) closeSuggest();
    });

    els.searchClear.addEventListener("click", () => {
      els.searchInput.value = "";
      state.query = "";
      state.page = 1;
      closeSuggest();
      applyFiltersAndRender();
      els.searchInput.focus();
    });

    $("#random-btn").addEventListener("click", () => {
      const rand = DATA[Math.floor(Math.random() * DATA.length)];
      if (rand) openDrawer(rand);
    });

    $$("[data-type]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.type = btn.dataset.type;
        state.page = 1;
        applyFiltersAndRender();
        if (window.innerWidth <= 960) setMobileSidebar(false);
      })
    );

    $$("[data-risk]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.risk = btn.dataset.risk;
        state.page = 1;
        applyFiltersAndRender();
        if (window.innerWidth <= 960) setMobileSidebar(false);
      })
    );

    els.sortSelect.addEventListener("change", () => {
      state.sort = els.sortSelect.value;
      state.page = 1;
      applyFiltersAndRender();
    });

    $$("[data-view]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.viewMode = btn.dataset.view;
        $$("[data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === state.viewMode)));
        renderEntriesPage();
      })
    );

    $("#export-json-btn").addEventListener("click", () => {
      downloadFile("kamus-jb-nusantara-v3.json", JSON.stringify(filtered, null, 2), "application/json");
      showToast(`Berhasil mengunduh ${filtered.length} entri (JSON)`);
    });
    $("#export-csv-btn").addEventListener("click", () => exportCSV(filtered, "kamus-jb-nusantara-v3.csv"));
    $("#bm-export-btn").addEventListener("click", () => {
      const items = Storage.getBookmarks().map((id) => byId.get(id)).filter(Boolean);
      if (!items.length) return showToast("Belum ada istilah tersimpan");
      exportCSV(items, "kamus-saku-jb.csv");
    });
    $("#bm-clear-btn").addEventListener("click", () => {
      if (!Storage.getBookmarks().length) return;
      Storage.clearBookmarks();
      updateBookmarkBadge();
      renderBookmarksView();
      renderEntriesPage();
      showToast("Semua simpanan dihapus");
    });

    els.drawerClose.addEventListener("click", closeDrawer);
    els.drawerBackdrop.addEventListener("click", (e) => {
      if (e.target === els.drawerBackdrop) closeDrawer();
    });

    els.drawerBmBtn.addEventListener("click", () => {
      if (!state.activeEntry) return;
      const nowSaved = Storage.toggleBookmark(state.activeEntry.id);
      els.drawerBmBtn.setAttribute("aria-pressed", String(nowSaved));
      els.drawerBmBtn.textContent = nowSaved ? "Tersimpan" : "Simpan";
      updateBookmarkBadge();
      renderEntriesPage();
      showToast(nowSaved ? "Disimpan ke Kamus Saku" : "Dihapus dari tersimpan");
    });

    els.drawerCopyBtn.addEventListener("click", () => {
      if (!state.activeEntry) return;
      const e = state.activeEntry;
      const txt = `${e.term} (${e.expansion})\nArti: ${e.meaning}\nContoh: "${e.example}"\nCatatan: ${e.safety_tip}`;
      ToolsV4.safeCopy(txt, showToast, "Arti istilah disalin ke clipboard");
    });

    els.drawerShareBtn.addEventListener("click", () => {
      if (!state.activeEntry) return;
      const url = `${location.origin}${location.pathname}#istilah/${state.activeEntry.slug}`;
      ToolsV4.safeCopy(url, showToast, "Link langsung istilah berhasil disalin");
    });

    els.drawerSpeakBtn.addEventListener("click", () => {
      if (!state.activeEntry) return;
      if (!("speechSynthesis" in window)) {
        showToast("Browser tidak mendukung pembacaan suara");
        return;
      }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(`${state.activeEntry.term}. ${state.activeEntry.expansion}. ${state.activeEntry.meaning}`);
      u.lang = "id-ID";
      u.rate = 0.98;
      window.speechSynthesis.speak(u);
      showToast("Membacakan penjelasan...");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
        e.preventDefault();
        switchTab("kamus");
        els.searchInput.focus();
      } else if (e.key === "Escape") {
        if (!els.drawerBackdrop.hidden) closeDrawer();
        else if (els.sidebar && els.sidebar.classList.contains("mobile-open")) setMobileSidebar(false);
      }
    });

    window.addEventListener("hashchange", checkDeepLink);
  }

  /* ---------- Bootstrap ---------- */
  rebuildIndexes();
  applyTheme(Storage.getTheme());
  applyFontSize(Storage.getFontSize());
  updateBookmarkBadge();
  renderWotd();
  renderAlphaBar();
  renderCategorySidebar();
  renderHistoryRow();
  initDecoderTab();
  initEvents();

  // Initialize V2 + V4 Tools
  Tools.initLiquidGlassMotion();
  Tools.initCalculators();
  Tools.initTemplateGenerator(showToast);
  Tools.initComparator(DATA, openDrawer);
  Tools.initChecklist();
  Tools.initCorpusStats(DATA, (cat) => {
    state.category = cat;
    state.page = 1;
    switchTab("kamus");
    applyFiltersAndRender();
    showToast(`Menampilkan kategori: ${cat}`);
  });
  Tools.initFlashcards(DATA);

  // 5 Brand-new V4 Features
  ToolsV4.initReceiptGenerator(showToast);
  ToolsV4.initMarginCalculator();
  ToolsV4.initWarrantyTracker(showToast);
  ToolsV4.initPriceListBuilder(showToast);
  ToolsV4.initCustomTermsManager(() => {
    rebuildIndexes();
    renderAlphaBar();
    renderCategorySidebar();
    applyFiltersAndRender();
  }, showToast);

  applyFiltersAndRender();
  checkDeepLink();

  window.addEventListener("ljb:global-entries-loaded", () => {
    rebuildIndexes();
    renderAlphaBar();
    renderCategorySidebar();
    applyFiltersAndRender();
    if (typeof window.LJB_REFRESH_CUSTOM_TERMS === "function") {
      window.LJB_REFRESH_CUSTOM_TERMS();
    }
  });
})();
