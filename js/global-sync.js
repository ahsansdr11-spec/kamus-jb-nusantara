/**
 * Leksikon JB Nusantara V5 - Sinkronisasi Kamus Global & Status Login Header
 */
(function () {
  "use strict";

  if (window.location.protocol === "file:") return;

  async function syncAuthHeader() {
    const authLink = document.getElementById("header-auth-link");
    if (!authLink) return;
    try {
      const res = await fetch("/api/auth/me", { credentials: "same-origin" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.authenticated && data.user) {
        if (data.user.role === "admin") {
          authLink.href = "admin.html";
          authLink.textContent = "Panel Admin";
        } else {
          authLink.href = "login.html";
          authLink.textContent = `@${data.user.username}`;
        }
      }
    } catch (_) {}
  }

  async function syncGlobalEntries() {
    try {
      const res = await fetch("/api/entries", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data.entries) ? data.entries : [];
      if (!list.length || !Array.isArray(window.KAMUS_JB_DATA)) return;

      const makeKey = (e) => `${String(e.term || "").toLowerCase()}||${String(e.expansion || "").toLowerCase()}`;
      const existing = new Set(window.KAMUS_JB_DATA.map(makeKey));
      const existingIds = new Set(window.KAMUS_JB_DATA.map((e) => String(e.id || "")));
      let added = 0;
      list.forEach((item) => {
        if (!item || !item.term) return;
        const k = makeKey(item);
        const itemId = String(item.id || "");
        if (!existing.has(k) && (!itemId || !existingIds.has(itemId))) {
          const firstCh = String(item.term || "").trim().charAt(0).toUpperCase();
          window.KAMUS_JB_DATA.unshift({
            ...item,
            letter: item.letter || (/[A-Z]/.test(firstCh) ? firstCh : "#"),
            short_meaning: item.short_meaning || String(item.meaning || "").slice(0, 180),
            etymology: item.etymology || `Ditambahkan admin ke kamus global (${item.expansion || item.term}).`,
            safety_tip: item.safety_tip || (item.risk === "Tinggi" ? "Risiko tinggi: wajib verifikasi ketat dan gunakan rekber tepercaya." : "Pastikan detail kesepakatan tertulis jelas di chat sebelum transaksi."),
            related: Array.isArray(item.related) ? item.related : [],
          });
          existing.add(k);
          if (itemId) existingIds.add(itemId);
          added++;
        }
      });

      if (added > 0) {
        window.dispatchEvent(new CustomEvent("ljb:global-entries-loaded", { detail: { added } }));
      }
    } catch (_) {}
  }

  document.addEventListener("DOMContentLoaded", () => {
    syncAuthHeader();
    syncGlobalEntries();
  });
})();
