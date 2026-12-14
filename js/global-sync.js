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

      const existing = new Set(window.KAMUS_JB_DATA.map((e) => e.term.toLowerCase()));
      let added = 0;
      list.forEach((item) => {
        if (item && item.term && !existing.has(item.term.toLowerCase())) {
          window.KAMUS_JB_DATA.unshift(item);
          existing.add(item.term.toLowerCase());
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
