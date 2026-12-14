(function () {
  "use strict";

  const THEME_KEY = "ljb_theme_v1";
  const themeBtn = document.getElementById("theme-toggle");
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
      themeBtn.textContent = t === "dark" ? "Mode Terang" : "Mode Gelap";
    }
  }
  applyTheme(localStorage.getItem(THEME_KEY) || "light");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  const welcomeEl = document.getElementById("admin-welcome");
  const pillDbText = document.getElementById("pill-db-text");
  const pillDbDot = document.getElementById("pill-db-dot");
  const pillCount = document.getElementById("pill-count");
  const pillUsers = document.getElementById("pill-users");
  const bannerEl = document.getElementById("admin-banner");
  const feedbackEl = document.getElementById("form-feedback");
  const listEl = document.getElementById("global-list");
  const searchInput = document.getElementById("global-search");

  const form = document.getElementById("global-entry-form");
  const fId = document.getElementById("ge-id");
  const fTerm = document.getElementById("ge-term");
  const fCtx = document.getElementById("ge-context");
  const fExp = document.getElementById("ge-expansion");
  const fType = document.getElementById("ge-type");
  const fCat = document.getElementById("ge-category");
  const fRisk = document.getElementById("ge-risk");
  const fMeaning = document.getElementById("ge-meaning");
  const fExample = document.getElementById("ge-example");

  const btnAi = document.getElementById("btn-ai-enrich");
  const btnSave = document.getElementById("btn-save-global");
  const btnReset = document.getElementById("btn-reset-form");
  const btnLogout = document.getElementById("logout-btn");

  let globalEntries = [];

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showFeedback(text, kind) {
    feedbackEl.textContent = text;
    feedbackEl.className = `auth-alert is-${kind || "info"}`;
    feedbackEl.hidden = false;
  }

  function clearFeedback() {
    feedbackEl.hidden = true;
    feedbackEl.textContent = "";
  }

  function updateStorageBadge(mode) {
    if (mode === "upstash-redis") {
      pillDbText.textContent = "Database Permanen (Upstash Redis)";
      pillDbDot.classList.remove("is-warn");
      bannerEl.hidden = true;
    } else {
      pillDbText.textContent = "Mode Sementara (Belum hubung Upstash Redis)";
      pillDbDot.classList.add("is-warn");
      bannerEl.textContent =
        "Tips: Hubungkan database gratis Upstash Redis di Vercel Dashboard (Storage > Create Database > Upstash Redis) agar semua kata global dan akun tersimpan permanen lintas restart server.";
      bannerEl.hidden = false;
    }
  }

  function renderList() {
    const q = (searchInput.value || "").trim().toLowerCase();
    const filtered = q
      ? globalEntries.filter(
          (e) =>
            e.term.toLowerCase().includes(q) ||
            (e.expansion || "").toLowerCase().includes(q) ||
            (e.meaning || "").toLowerCase().includes(q)
        )
      : globalEntries;

    pillCount.textContent = `${globalEntries.length} entri global`;

    if (!filtered.length) {
      listEl.innerHTML = `<p style="color:var(--text-secondary); font-size:0.9rem;">${
        globalEntries.length
          ? "Tidak ada entri global yang cocok dengan filter."
          : "Belum ada kata global tambahan. Tambahkan kata pertamamu di formulir sebelah kiri."
      }</p>`;
      return;
    }

    listEl.innerHTML = filtered
      .map(
        (e) => `
      <article class="global-item-card" data-id="${escapeHtml(e.id)}">
        <div class="global-item-head">
          <div>
            <div class="global-item-title">${escapeHtml(e.term)}</div>
            <div class="global-item-exp">${escapeHtml(e.expansion)}</div>
          </div>
          <div style="display:flex; gap:0.35rem;">
            <button type="button" class="icon-btn" style="padding:0.28rem 0.65rem; font-size:0.8rem;" data-edit-id="${escapeHtml(e.id)}">Edit</button>
            <button type="button" class="btn-danger-ghost" data-del-id="${escapeHtml(e.id)}">Hapus</button>
          </div>
        </div>
        <p class="global-item-meaning">${escapeHtml(e.meaning)}</p>
        <div class="global-item-meta">
          <span class="global-mini-pill">${escapeHtml(e.category)}</span>
          <span class="global-mini-pill">${escapeHtml(e.type)}</span>
          <span class="global-mini-pill">Risiko: ${escapeHtml(e.risk)}</span>
        </div>
      </article>
    `
      )
      .join("");

    listEl.querySelectorAll("[data-edit-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-edit-id");
        const found = globalEntries.find((x) => x.id === id);
        if (!found) return;
        fId.value = found.id;
        fTerm.value = found.term;
        fExp.value = found.expansion || "";
        fType.value = found.type || "Istilah";
        fCat.value = found.category || "Komunitas & Panggilan JB";
        fRisk.value = found.risk || "Rendah";
        fMeaning.value = found.meaning || "";
        fExample.value = found.example || "";
        syncAdminSelects();
        btnSave.textContent = "Perbarui Entri Global";
        showFeedback(`Sedang mengedit entri "${found.term}".`, "info");
        fTerm.focus();
      });
    });

    listEl.querySelectorAll("[data-del-id]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-del-id");
        const found = globalEntries.find((x) => x.id === id);
        if (!found) return;
        if (!window.confirm(`Hapus permanen "${found.term}" dari kamus global?`)) return;
        try {
          const res = await fetch(`/api/entries?id=${encodeURIComponent(id)}`, {
            method: "DELETE",
            credentials: "same-origin",
          });
          const data = await res.json();
          if (!res.ok || !data.ok) {
            showFeedback(data.error || "Gagal menghapus entri.", "error");
            return;
          }
          globalEntries = data.entries || [];
          renderList();
          showFeedback(`Entri "${found.term}" telah dihapus dari kamus global.`, "success");
        } catch (_) {
          showFeedback("Koneksi gagal saat menghapus entri.", "error");
        }
      });
    });
  }

  function syncAdminSelects() { [fType, fCat, fRisk].forEach((el) => { if (el && typeof el._ljbSync === 'function') el._ljbSync(); }); }

  function resetForm() {
    fId.value = "";
    form.reset();
    btnSave.textContent = "Simpan Permanen ke Kamus Global";
    syncAdminSelects();
  }

  btnReset.addEventListener("click", () => {
    resetForm();
    clearFeedback();
  });

  searchInput.addEventListener("input", renderList);

  btnAi.addEventListener("click", async () => {
    clearFeedback();
    const term = fTerm.value.trim();
    if (!term) {
      showFeedback("Ketik dulu kata atau singkatan yang ingin dicari artinya.", "error");
      fTerm.focus();
      return;
    }
    btnAi.disabled = true;
    btnAi.textContent = "Mencari arti...";
    try {
      const res = await fetch("/api/ai-enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ term, context: fCtx.value.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.draft) {
        showFeedback(data.error || "Gagal melengkapi arti otomatis.", "error");
        return;
      }
      const d = data.draft;
      fTerm.value = d.term || term;
      fExp.value = d.expansion || "";
      fType.value = d.type || "Istilah";
      fCat.value = d.category || "Komunitas & Panggilan JB";
      fRisk.value = d.risk || "Rendah";
      fMeaning.value = d.meaning || "";
      fExample.value = d.example || "";
      syncAdminSelects();

      const srcLabel =
        d.provider && d.provider !== "smart-fallback"
          ? `Draf selesai diisi oleh AI (${d.provider}).`
          : "Draf selesai diisi oleh sistem cadangan otomatis.";
      showFeedback(`${srcLabel} Tinjau sebentar lalu klik Simpan Permanen ke Kamus Global.`, "success");
    } catch (_) {
      showFeedback("Tidak dapat menghubungi layanan lengkapi otomatis.", "error");
    } finally {
      btnAi.disabled = false;
      btnAi.textContent = "Lengkapi Otomatis (AI)";
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFeedback();
    btnSave.disabled = true;
    const isEdit = Boolean(fId.value);
    btnSave.textContent = isEdit ? "Menyimpan perubahan..." : "Menyimpan ke kamus global...";

    try {
      const payload = {
        id: fId.value || undefined,
        term: fTerm.value.trim(),
        expansion: fExp.value.trim(),
        type: fType.value,
        category: fCat.value,
        risk: fRisk.value,
        meaning: fMeaning.value.trim(),
        example: fExample.value.trim(),
      };
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showFeedback(data.error || "Gagal menyimpan entri global.", "error");
        return;
      }
      globalEntries = data.entries || [];
      updateStorageBadge(data.storageMode);
      renderList();
      showFeedback(
        `Berhasil! "${payload.term}" sudah tersimpan di kamus global dan langsung bisa dicari semua pengunjung.`,
        "success"
      );
      resetForm();
    } catch (_) {
      showFeedback("Gagal terhubung ke server penyimpanan.", "error");
    } finally {
      btnSave.disabled = false;
      btnSave.textContent = fId.value ? "Perbarui Entri Global" : "Simpan Permanen ke Kamus Global";
    }
  });

  btnLogout.addEventListener("click", async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
    } catch (_) {}
    window.location.href = "login.html";
  });

  async function initAdmin() {
    if (window.location.protocol === "file:") {
      welcomeEl.textContent = "Pratinjau lokal (deploy ke Vercel untuk mengaktifkan login & database global).";
      updateStorageBadge("temp-fallback");
      listEl.innerHTML = `<p style="color:var(--text-secondary); font-size:0.9rem;">Deploy ke Vercel untuk melihat dan menambah entri global permanen.</p>`;
      return;
    }

    try {
      const meRes = await fetch("/api/auth/me", { credentials: "same-origin" });
      const me = await meRes.json();
      if (!me.authenticated || !me.user || me.user.role !== "admin") {
        window.location.href = "login.html";
        return;
      }
      welcomeEl.textContent = `Masuk sebagai ${me.user.displayName} (@${me.user.username}, Admin).`;
      updateStorageBadge(me.storageMode);
      if (typeof me.userCount === "number") {
        pillUsers.textContent = `${me.userCount} akun terdaftar`;
        pillUsers.hidden = false;
      }

      const entRes = await fetch("/api/entries", { credentials: "same-origin" });
      const entData = await entRes.json();
      globalEntries = Array.isArray(entData.entries) ? entData.entries : [];
      renderList();
    } catch (_) {
      window.location.href = "login.html";
    }
  }

  initAdmin();
})();
