/* Leksikon JB Nusantara V3 — 5 Fitur Baru Super Berguna:
 * 1. Generator Nota / Kwitansi Digital JB (Unduh PNG via Canvas 2D + Salin Teks)
 * 2. Kalkulator Margin & Laba Jualan (Reseller / Dropship / Marketplace)
 * 3. Pelacak Garansi Personal & Transaksi (Countdown Tersimpan di localStorage)
 * 4. Pembuat Price List / Katalog Lapak (Auto-Format WA / Telegram / IG)
 * 5. Kamus Saku Kustom (Tambah Istilah JB Pribadi ke Pencarian Kamus)
 */
(function () {
  "use strict";

  const WARRANTY_KEY = "jb_lexicon_warranties_v3";
  const CUSTOM_TERMS_KEY = "jb_lexicon_custom_terms_v3";

  function formatRp(num) {
    return "Rp" + Math.round(Number(num) || 0).toLocaleString("id-ID");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function safeCopy(text, showToast, msg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => fallbackCopy(text, showToast, msg));
    } else {
      fallbackCopy(text, showToast, msg);
    }
  }

  function fallbackCopy(text, showToast, msg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(msg);
    } catch {
      showToast("Gagal menyalin otomatis, silakan salin manual");
    }
    ta.remove();
  }

  /* ---------- FITUR BARU 1: Generator Nota / Kwitansi Digital JB (Unduh PNG) ---------- */
  function initReceiptGenerator(showToast) {
    const sellerEl = document.getElementById("rcp-seller");
    const buyerEl = document.getElementById("rcp-buyer");
    const itemEl = document.getElementById("rcp-item");
    const condEl = document.getElementById("rcp-cond");
    const priceEl = document.getElementById("rcp-price");
    const methodEl = document.getElementById("rcp-method");
    const noteEl = document.getElementById("rcp-note");
    const previewEl = document.getElementById("rcp-preview");
    const dlBtn = document.getElementById("rcp-download-btn");
    const copyBtn = document.getElementById("rcp-copy-btn");
    if (!sellerEl || !previewEl) return;

    const receiptCode = "LJB-" + new Date().getFullYear() + "-" + String(Math.floor(1000 + Math.random() * 9000));

    function getData() {
      const today = new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
      return {
        code: receiptCode,
        date: today,
        seller: sellerEl.value.trim() || "Toko Nusantara JB",
        buyer: buyerEl.value.trim() || "Pembeli Terverifikasi",
        item: itemEl.value.trim() || "iPhone 13 128GB iBox Resmi",
        cond: condEl.value.trim() || "Mulus 98%, BH 95%, fullset ori no minus",
        price: Number(priceEl.value) || 7850000,
        method: methodEl.value,
        note: noteEl.value.trim() || "Garansi personal 3 hari (no human error, wajib video unboxing).",
      };
    }

    function renderPreview() {
      const d = getData();
      previewEl.innerHTML = `
        <div class="receipt-paper">
          <div class="receipt-head">
            <div>
              <div style="font-family:var(--font-serif);font-size:1.15rem;font-weight:700;color:var(--accent-primary)">KWITANSI DIGITAL JB</div>
              <div style="font-size:0.78rem;color:var(--ink-muted)">No: ${d.code} • ${d.date}</div>
            </div>
            <span class="tag tag-risk-Rendah">LUNAS / DEAL</span>
          </div>
          <div class="receipt-rows">
            <div class="calc-line"><span>Penjual</span><strong>${escapeHtml(d.seller)}</strong></div>
            <div class="calc-line"><span>Pembeli</span><strong>${escapeHtml(d.buyer)}</strong></div>
            <div class="calc-line"><span>Barang / Akun</span><strong>${escapeHtml(d.item)}</strong></div>
            <div class="calc-line"><span>Kondisi / Spek</span><span style="text-align:right;max-width:65%">${escapeHtml(d.cond)}</span></div>
            <div class="calc-line"><span>Metode Bayar</span><strong>${escapeHtml(d.method)}</strong></div>
          </div>
          <div class="receipt-total">
            <span>TOTAL TRANSAKSI</span>
            <strong>${formatRp(d.price)}</strong>
          </div>
          <div style="font-size:0.8rem;color:var(--ink-secondary);margin-top:0.65rem;padding-top:0.6rem;border-top:1px dashed var(--border-strong)">
            <strong>Ketentuan Garansi:</strong> ${escapeHtml(d.note)}
          </div>
        </div>
      `;
    }

    function downloadPng() {
      const d = getData();
      const canvas = document.createElement("canvas");
      canvas.width = 900;
      canvas.height = 620;
      const ctx = canvas.getContext("2d");

      // Crisp clean white & cobalt card
      const grad = ctx.createLinearGradient(0, 0, 900, 620);
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(1, "#EEF5FF");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 900, 620);

      // Top cobalt accent stripe
      ctx.fillStyle = "#0F52BA";
      ctx.fillRect(0, 0, 900, 14);

      // Header
      ctx.fillStyle = "#0F52BA";
      ctx.font = "bold 30px Georgia, serif";
      ctx.fillText("KWITANSI DIGITAL JUAL BELI", 48, 72);

      ctx.fillStyle = "#5A6780";
      ctx.font = "500 18px sans-serif";
      ctx.fillText(`No. Nota: ${d.code}   |   Tanggal: ${d.date}`, 48, 104);

      // Status badge
      ctx.fillStyle = "#E6F5F2";
      ctx.fillRect(700, 44, 152, 42);
      ctx.fillStyle = "#0D6E66";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText("LUNAS / DEAL", 718, 71);

      // Divider
      ctx.strokeStyle = "#CBD7EC";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(48, 130);
      ctx.lineTo(852, 130);
      ctx.stroke();

      // Rows
      const rows = [
        ["Penjual", d.seller],
        ["Pembeli", d.buyer],
        ["Barang / Akun", d.item],
        ["Kondisi / Spek", d.cond],
        ["Metode Pembayaran", d.method],
      ];
      let y = 180;
      rows.forEach(([label, val]) => {
        ctx.fillStyle = "#5A6780";
        ctx.font = "600 19px sans-serif";
        ctx.fillText(label, 48, y);
        ctx.fillStyle = "#121824";
        ctx.font = "bold 20px sans-serif";
        ctx.fillText(String(val).slice(0, 48), 280, y);
        y += 46;
      });

      // Total Box
      ctx.fillStyle = "#0F52BA";
      ctx.fillRect(48, 420, 804, 72);
      ctx.fillStyle = "#DCEBFF";
      ctx.font = "600 18px sans-serif";
      ctx.fillText("TOTAL NOMINAL TRANSAKSI", 72, 463);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 30px Georgia, serif";
      ctx.fillText(formatRp(d.price), 560, 466);

      // Footer warranty note
      ctx.fillStyle = "#3B475C";
      ctx.font = "500 17px sans-serif";
      ctx.fillText("Catatan Garansi: " + d.note.slice(0, 78), 48, 538);
      ctx.fillStyle = "#7D8CA8";
      ctx.font = "500 15px sans-serif";
      ctx.fillText("Dibuat dengan Leksikon JB Nusantara V3 — Simpan bukti ini beserta video unboxing.", 48, 576);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `nota-jb-${d.code.toLowerCase()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast("Nota digital PNG berhasil diunduh");
    }

    [sellerEl, buyerEl, itemEl, condEl, priceEl, methodEl, noteEl].forEach((el) => {
      if (el) el.addEventListener("input", renderPreview);
      if (el) el.addEventListener("change", renderPreview);
    });

    if (dlBtn) dlBtn.addEventListener("click", downloadPng);
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const d = getData();
        const txt = `[KWITANSI DIGITAL JB — ${d.code}]\nTanggal : ${d.date}\nPenjual : ${d.seller}\nPembeli : ${d.buyer}\nItem    : ${d.item}\nKondisi : ${d.cond}\nMetode  : ${d.method}\nTotal   : ${formatRp(d.price)}\nGaransi : ${d.note}`;
        safeCopy(txt, showToast, "Teks nota digital berhasil disalin");
      });
    }
    renderPreview();
  }

  /* ---------- FITUR BARU 2: Simulasi Margin & Laba Jualan Marketplace ---------- */
  function initMarginCalculator() {
    const hppEl = document.getElementById("mgn-hpp");
    const packEl = document.getElementById("mgn-pack");
    const sellEl = document.getElementById("mgn-sell");
    const platEl = document.getElementById("mgn-platform");
    const outEl = document.getElementById("mgn-out");
    if (!hppEl || !outEl) return;

    function update() {
      const hpp = Math.max(0, Number(hppEl.value) || 0);
      const pack = Math.max(0, Number(packEl.value) || 0);
      const sell = Math.max(0, Number(sellEl.value) || 0);
      const feePct = Number(platEl.value) || 0;

      const adminFee = Math.round(sell * (feePct / 100));
      const totalCost = hpp + pack + adminFee;
      const netProfit = sell - totalCost;
      const marginPct = sell > 0 ? (netProfit / sell) * 100 : 0;
      const roiPct = (hpp + pack) > 0 ? (netProfit / (hpp + pack)) * 100 : 0;
      const minBepSell = feePct < 100 ? Math.ceil((hpp + pack) / (1 - feePct / 100)) : 0;

      const badge =
        netProfit <= 0
          ? `<span class="tag tag-risk-Tinggi">Rugi / Impas</span>`
          : marginPct < 15
          ? `<span class="tag tag-risk-Sedang">Margin Tipis</span>`
          : `<span class="tag tag-risk-Rendah">Margin Sehat</span>`;

      outEl.innerHTML = `
        <div class="calc-line"><span>Status Keuntungan</span>${badge}</div>
        <div class="calc-line"><span>Potongan Admin Platform (${feePct}%)</span><strong>${formatRp(adminFee)}</strong></div>
        <div class="calc-line"><span>Laba Bersih per Barang</span><strong style="color:${netProfit > 0 ? "var(--risk-low-text)" : "var(--risk-high-text)"}">${formatRp(netProfit)}</strong></div>
        <div class="calc-line"><span>Persentase Margin / ROI</span><strong>${marginPct.toFixed(1)}% / ${roiPct.toFixed(1)}%</strong></div>
        <div class="calc-line"><span>Harga Jual Minimal Impas (BEP)</span><strong>${formatRp(minBepSell)}</strong></div>
      `;
    }

    [hppEl, packEl, sellEl, platEl].forEach((el) => {
      if (el) el.addEventListener("input", update);
      if (el) el.addEventListener("change", update);
    });
    update();
  }

  /* ---------- FITUR BARU 3: Pelacak Garansi Personal & Transaksi ---------- */
  function initWarrantyTracker(showToast) {
    const form = document.getElementById("war-form");
    const listEl = document.getElementById("war-list");
    if (!form || !listEl) return;

    function loadItems() {
      try {
        return JSON.parse(localStorage.getItem(WARRANTY_KEY) || "[]");
      } catch {
        return [];
      }
    }

    function saveItems(items) {
      localStorage.setItem(WARRANTY_KEY, JSON.stringify(items));
    }

    function render() {
      const items = loadItems();
      if (!items.length) {
        listEl.innerHTML = `<p style="font-size:0.88rem;color:var(--ink-secondary)">Belum ada catatan garansi. Tambahkan transaksi yang baru selesai agar kamu tahu sisa hari garansi personalnya.</p>`;
        return;
      }

      const now = Date.now();
      listEl.innerHTML = items
        .map((it) => {
          const endMs = new Date(it.date).getTime() + it.days * 86400000;
          const diffDays = Math.ceil((endMs - now) / 86400000);
          const statusTag =
            diffDays > 1
              ? `<span class="tag tag-risk-Rendah">Aktif • Sisa ${diffDays} hari</span>`
              : diffDays === 1
              ? `<span class="tag tag-risk-Sedang">Besok Berakhir</span>`
              : `<span class="tag tag-risk-Tinggi">Garansi Selesai</span>`;
          return `
            <div class="war-item">
              <div>
                <strong>${escapeHtml(it.item)}</strong>
                <div style="font-size:0.8rem;color:var(--ink-muted)">Penjual: ${escapeHtml(it.seller)} • Beli: ${escapeHtml(it.date)} (${it.days} hari)</div>
              </div>
              <div style="display:flex;align-items:center;gap:0.45rem">
                ${statusTag}
                <button type="button" class="bm-btn" data-del-war="${it.id}">Hapus</button>
              </div>
            </div>
          `;
        })
        .join("");

      listEl.querySelectorAll("[data-del-war]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = loadItems().filter((x) => String(x.id) !== btn.dataset.delWar);
          saveItems(next);
          render();
          showToast("Catatan garansi dihapus");
        });
      });
    }

    const dateInput = document.getElementById("war-date");
    if (dateInput && !dateInput.value) {
      dateInput.value = new Date().toISOString().slice(0, 10);
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const item = document.getElementById("war-item").value.trim();
      const seller = document.getElementById("war-seller").value.trim() || "Penjual JB";
      const date = document.getElementById("war-date").value || new Date().toISOString().slice(0, 10);
      const days = Math.max(1, Number(document.getElementById("war-days").value) || 3);
      if (!item) return showToast("Isi nama barang atau akun terlebih dahulu");

      const items = loadItems();
      items.unshift({ id: Date.now(), item, seller, date, days });
      saveItems(items);
      document.getElementById("war-item").value = "";
      render();
      showToast("Pengingat garansi berhasil disimpan");
    });

    render();
  }

  /* ---------- FITUR BARU 4: Pembuat Price List / Katalog Lapak ---------- */
  function initPriceListBuilder(showToast) {
    const titleEl = document.getElementById("pl-title");
    const nameEl = document.getElementById("pl-item-name");
    const priceEl = document.getElementById("pl-item-price");
    const statusEl = document.getElementById("pl-item-status");
    const addBtn = document.getElementById("pl-add-btn");
    const rowsEl = document.getElementById("pl-rows");
    const outEl = document.getElementById("pl-output");
    const copyBtn = document.getElementById("pl-copy-btn");
    if (!addBtn || !outEl) return;

    const catalog = [
      { name: "iPhone 13 128GB iBox Mulus", price: "Rp7.850.000", status: "READY" },
      { name: "Akun MLBB Collector + Monsep", price: "Rp450.000", status: "PROMO" },
      { name: "Joki Rank Mythic Glory (Per Bintang)", price: "Rp18.000", status: "READY" },
    ];

    function render() {
      const title = titleEl.value.trim() || "DAFTAR HARGA LAPAK JB HARI INI";
      rowsEl.innerHTML = catalog
        .map(
          (c, i) => `
          <div class="war-item" style="padding:0.5rem 0.7rem">
            <span><strong>${escapeHtml(c.name)}</strong> — ${escapeHtml(c.price)} <span class="tag tag-type">${escapeHtml(c.status)}</span></span>
            <button type="button" class="bm-btn" data-pl-del="${i}">Hapus</button>
          </div>
        `
        )
        .join("");

      rowsEl.querySelectorAll("[data-pl-del]").forEach((b) => {
        b.addEventListener("click", () => {
          catalog.splice(Number(b.dataset.plDel), 1);
          render();
        });
      });

      const lines = catalog.map((c, idx) => `${idx + 1}. ${c.name}\n   Harga: ${c.price} [${c.status}]`);
      outEl.value = `=== ${title.toUpperCase()} ===\n\n${lines.join("\n\n")}\n\nKetentuan: Wajib rekber resmi / COD aman. Minat langsung PC ya kak!`;
    }

    addBtn.addEventListener("click", () => {
      const n = nameEl.value.trim();
      const p = priceEl.value.trim();
      if (!n || !p) return showToast("Isi nama item dan harganya dulu");
      catalog.push({ name: n, price: p, status: statusEl.value });
      nameEl.value = "";
      priceEl.value = "";
      render();
    });

    titleEl.addEventListener("input", render);
    copyBtn.addEventListener("click", () => safeCopy(outEl.value, showToast, "Daftar harga lapak berhasil disalin"));
    render();
  }

  /* ---------- FITUR BARU 5: Kamus Saku Kustom (Tambah Istilah Pribadi) ---------- */
  function loadCustomTerms() {
    try {
      return JSON.parse(localStorage.getItem(CUSTOM_TERMS_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function initCustomTermsManager(onCorpusUpdated, showToast) {
    const form = document.getElementById("ct-form");
    const listEl = document.getElementById("ct-list");
    if (!form || !listEl) return;

    function render() {
      const list = loadCustomTerms();
      if (!list.length) {
        listEl.innerHTML = `<p style="font-size:0.88rem;color:var(--ink-secondary)">Belum ada istilah kustom. Tambahkan kode atau istilah khas komunitasmu sendiri agar otomatis muncul di pencarian kamus utama.</p>`;
        return;
      }
      listEl.innerHTML = list
        .map(
          (item) => `
          <div class="war-item">
            <div>
              <strong>${escapeHtml(item.term)}</strong> <span class="tag tag-type">${escapeHtml(item.category)}</span>
              <div style="font-size:0.84rem;color:var(--ink-secondary)">${escapeHtml(item.meaning)}</div>
            </div>
            <button type="button" class="bm-btn" data-del-ct="${item.id}">Hapus</button>
          </div>
        `
        )
        .join("");

      listEl.querySelectorAll("[data-del-ct]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = loadCustomTerms().filter((x) => String(x.id) !== btn.dataset.delCt);
          localStorage.setItem(CUSTOM_TERMS_KEY, JSON.stringify(next));
          render();
          onCorpusUpdated();
          showToast("Istilah kustom dihapus");
        });
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const term = document.getElementById("ct-term").value.trim();
      const exp = document.getElementById("ct-exp").value.trim() || term;
      const cat = document.getElementById("ct-cat").value;
      const meaning = document.getElementById("ct-meaning").value.trim();
      if (!term || !meaning) return showToast("Isi istilah dan artinya terlebih dahulu");

      const list = loadCustomTerms();
      const entry = {
        id: 900000 + Date.now() % 90000,
        term,
        slug: "kustom-" + term.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        letter: /^[A-Za-z]/.test(term) ? term[0].toUpperCase() : "#",
        type: "Kustom",
        category: cat,
        expansion: exp,
        short_meaning: meaning,
        meaning,
        etymology: "Istilah pribadi yang ditambahkan sendiri oleh pengguna di perangkat ini.",
        example: `Contoh pemakaian lokal untuk ${term}.`,
        risk: "Rendah",
        safety_tip: "Catatan pribadi pengguna.",
        popular: false,
        related: [],
      };
      list.unshift(entry);
      localStorage.setItem(CUSTOM_TERMS_KEY, JSON.stringify(list));
      form.reset();
      render();
      onCorpusUpdated();
      showToast(`"${term}" ditambahkan ke kamus utama`);
    });

    render();
  }

  window.JBToolsV3 = {
    safeCopy,
    loadCustomTerms,
    initReceiptGenerator,
    initMarginCalculator,
    initWarrantyTracker,
    initPriceListBuilder,
    initCustomTermsManager,
  };
})();
