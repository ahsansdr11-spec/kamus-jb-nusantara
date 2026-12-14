(function () {
  "use strict";

  const THEME_KEY = "ljb_theme_v1";
  const themeBtn = document.getElementById("theme-toggle");

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      themeBtn.textContent = theme === "dark" ? "Mode Terang" : "Mode Gelap";
    }
  }

  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  applyTheme(savedTheme);
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  const tabLogin = document.getElementById("tab-login");
  const tabReg = document.getElementById("tab-register");
  const loginForm = document.getElementById("login-form");
  const regForm = document.getElementById("register-form");
  const msgEl = document.getElementById("auth-message");
  const dbHintEl = document.getElementById("db-hint-text");

  function showMessage(text, kind) {
    msgEl.textContent = text;
    msgEl.className = `auth-alert is-${kind || "info"}`;
    msgEl.hidden = false;
  }

  function clearMessage() {
    msgEl.hidden = true;
    msgEl.textContent = "";
  }

  function switchMode(mode) {
    clearMessage();
    const isLogin = mode === "login";
    tabLogin.setAttribute("aria-selected", isLogin ? "true" : "false");
    tabReg.setAttribute("aria-selected", isLogin ? "false" : "true");
    loginForm.hidden = !isLogin;
    regForm.hidden = isLogin;
  }

  tabLogin.addEventListener("click", () => switchMode("login"));
  tabReg.addEventListener("click", () => switchMode("register"));

  document.querySelectorAll("[data-toggle-pw]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.getAttribute("data-toggle-pw"));
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.textContent = show ? "Sembunyi" : "Lihat";
    });
  });

  // Cek apakah sudah login atau sedang dibuka dari file://
  async function checkSession() {
    if (window.location.protocol === "file:") {
      dbHintEl.textContent = "Mode file lokal (deploy ke Vercel agar API database aktif)";
      showMessage(
        "Halaman login database berjalan penuh saat website sudah online di Vercel. Unggah pembaruan ke GitHub/Vercel lalu login dari URL web kamu.",
        "info"
      );
      return;
    }
    try {
      const res = await fetch("/api/auth/me", { credentials: "same-origin" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.storageMode === "upstash-redis") {
        dbHintEl.textContent = "Database global aktif (Upstash Redis)";
      } else {
        dbHintEl.textContent = "Server API aktif";
      }
      if (data.authenticated && data.user) {
        if (data.user.role === "admin") {
          window.location.href = "admin.html";
        } else {
          window.location.href = "index.html";
        }
      }
    } catch (_) {}
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearMessage();
    const submitBtn = document.getElementById("login-submit");
    const username = document.getElementById("login-username").value.trim();
    const password = document.getElementById("login-password").value;

    if (window.location.protocol === "file:") {
      showMessage("Login database membutuhkan server Vercel (/api/auth/login). Push dulu ke Vercel ya.", "error");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Memeriksa akun...";
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showMessage(data.error || "Gagal masuk. Periksa username dan password kamu.", "error");
        return;
      }
      showMessage(`Berhasil masuk sebagai ${data.user.displayName}. Mengalihkan...`, "success");
      setTimeout(() => {
        window.location.href = data.user.role === "admin" ? "admin.html" : "index.html";
      }, 450);
    } catch (err) {
      showMessage("Tidak dapat terhubung ke server login. Pastikan website berjalan di Vercel.", "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Masuk Sekarang";
    }
  });

  regForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearMessage();
    const submitBtn = document.getElementById("reg-submit");
    const displayName = document.getElementById("reg-name").value.trim();
    const username = document.getElementById("reg-username").value.trim();
    const password = document.getElementById("reg-password").value;

    if (window.location.protocol === "file:") {
      showMessage("Pendaftaran akun membutuhkan server Vercel (/api/auth/register).", "error");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Mendaftarkan akun...";
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ displayName, username, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showMessage(data.error || "Gagal membuat akun baru.", "error");
        return;
      }
      showMessage("Akun berhasil dibuat. Mengalihkan ke kamus...", "success");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 450);
    } catch (_) {
      showMessage("Tidak dapat terhubung ke server pendaftaran.", "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Buat Akun Baru";
    }
  });

  checkSession();
})();
