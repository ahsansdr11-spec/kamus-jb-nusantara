/* Leksikon JB Nusantara V2 — 7 Fitur Unik JB + Pointer Liquid Glass Specular Handler */
(function () {
  "use strict";

  function formatRp(num) {
    const n = Math.round(Number(num) || 0);
    return "Rp" + n.toLocaleString("id-ID");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- 1. Liquid Glass Pointer Specular Sheen ---------- */
  function initLiquidGlassMotion() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.addEventListener("pointermove", (e) => {
      const target = e.target.closest ? e.target.closest(".liquid-glass") : null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
      target.style.setProperty("--lg-x", `${x.toFixed(1)}%`);
      target.style.setProperty("--lg-y", `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  /* ---------- 2. Kalkulator JB (Nego, Fee Rekber, Pajak Robux 30%, Marketplace) ---------- */
  function initCalculators() {
    // A. Kalkulator Nego Wajar vs Afgan/Rosa
    const askEl = document.getElementById("calc-ask-price");
    const bidEl = document.getElementById("calc-bid-price");
    const negoOut = document.getElementById("calc-nego-out");

    function updateNego() {
      const ask = Math.max(0, Number(askEl.value) || 0);
      const bid = Math.max(0, Number(bidEl.value) || 0);
      if (!ask) {
        negoOut.innerHTML = `<div class="calc-line"><span>Masukkan harga buka untuk melihat evaluasi tawar-menawar.</span></div>`;
        return;
      }
      const diff = ask - bid;
      const pct = (diff / ask) * 100;
      let status = "Nego Tipis / Sopan";
      let badgeClass = "tag-risk-Rendah";
      let note = "Masih sangat wajar dan besar peluang langsung deal.";
      if (bid >= ask) {
        status = "Harga Pas (Deal Langsung)";
        note = "Sesuai harga buka penjual, tidak perlu tawar lagi.";
      } else if (pct > 45) {
        status = "Afgan / Sadis (>45%)";
        badgeClass = "tag-risk-Tinggi";
        note = "Terlalu jauh dari harga buka; rawan diabaikan penjual.";
      } else if (pct > 25) {
        status = "Rosa / Agak Dalam (25–45%)";
        badgeClass = "tag-risk-Sedang";
        note = "Perlu alasan kuat (misal minus barang atau ambil borongan).";
      } else if (pct > 12) {
        status = "Nego Wajar (12–25%)";
        badgeClass = "tag-risk-Rendah";
        note = "Masuk akal untuk barang bekas, biasanya penjual balas harga tengah.";
      }

      const midPrice = Math.round((ask + bid) / 2);
      negoOut.innerHTML = `
        <div class="calc-line"><span>Status Tawaran</span><span class="tag ${badgeClass}">${status}</span></div>
        <div class="calc-line"><span>Potongan dari Harga Buka</span><strong>${pct > 0 ? pct.toFixed(1) + "%" : "0%"} (${formatRp(Math.max(0, diff))})</strong></div>
        <div class="calc-line"><span>Saran Harga Tengah</span><strong>${formatRp(midPrice)}</strong></div>
        <div style="font-size:0.82rem;color:var(--ink-secondary);margin-top:0.2rem">${note}</div>
      `;
    }
    if (askEl && bidEl) {
      askEl.addEventListener("input", updateNego);
      bidEl.addEventListener("input", updateNego);
      updateNego();
    }

    // B. Kalkulator Fee Rekber & Split Fee
    const dealEl = document.getElementById("calc-rekber-amount");
    const payerEl = document.getElementById("calc-rekber-payer");
    const rekberOut = document.getElementById("calc-rekber-out");

    function calcRekberFee(amount) {
      if (amount <= 0) return 0;
      if (amount <= 50000) return 3000;
      if (amount <= 150000) return 5000;
      if (amount <= 500000) return 10000;
      if (amount <= 1000000) return 15000;
      if (amount <= 3000000) return 25000;
      return Math.round(amount * 0.01);
    }

    function updateRekber() {
      const amount = Math.max(0, Number(dealEl.value) || 0);
      const payer = payerEl.value;
      const fee = calcRekberFee(amount);
      let buyerPays = amount;
      let sellerGets = amount;
      if (payer === "buyer") {
        buyerPays = amount + fee;
      } else if (payer === "seller") {
        sellerGets = Math.max(0, amount - fee);
      } else {
        buyerPays = amount + Math.ceil(fee / 2);
        sellerGets = Math.max(0, amount - Math.floor(fee / 2));
      }
      rekberOut.innerHTML = `
        <div class="calc-line"><span>Estimasi Fee Rekber Umum</span><strong>${formatRp(fee)}</strong></div>
        <div class="calc-line"><span>Total Transfer Pembeli ke Rekber</span><strong>${formatRp(buyerPays)}</strong></div>
        <div class="calc-line"><span>Dana Bersih Diterima Penjual</span><strong>${formatRp(sellerGets)}</strong></div>
      `;
    }
    if (dealEl && payerEl) {
      dealEl.addEventListener("input", updateRekber);
      payerEl.addEventListener("change", updateRekber);
      updateRekber();
    }

    // C. Kalkulator Pajak Robux 30% & Biaya Admin Marketplace
    const robuxEl = document.getElementById("calc-robux-val");
    const robuxModeEl = document.getElementById("calc-robux-mode");
    const robuxOut = document.getElementById("calc-robux-out");

    function updateRobux() {
      const val = Math.max(0, Number(robuxEl.value) || 0);
      const mode = robuxModeEl.value;
      if (mode === "after") {
        // Pembeli ingin menerima bersih `val` Robux (After Tax -> set Gamepass = ceil(val / 0.7))
        const gamepass = Math.ceil(val / 0.7);
        const tax = gamepass - val;
        robuxOut.innerHTML = `
          <div class="calc-line"><span>Target Robux Masuk Bersih</span><strong>${val.toLocaleString("id-ID")} R$</strong></div>
          <div class="calc-line"><span>Harga Gamepass yang Harus Diset</span><strong>${gamepass.toLocaleString("id-ID")} R$</strong></div>
          <div class="calc-line"><span>Potongan Pajak Roblox (30%)</span><strong>${tax.toLocaleString("id-ID")} R$</strong></div>
        `;
      } else {
        // Before Tax: penjual beli Gamepass seharga `val`, pembeli terima floor(val * 0.7)
        const net = Math.floor(val * 0.7);
        const tax = val - net;
        robuxOut.innerHTML = `
          <div class="calc-line"><span>Harga Gamepass (Before Tax)</span><strong>${val.toLocaleString("id-ID")} R$</strong></div>
          <div class="calc-line"><span>Robux Bersih Masuk Akun</span><strong>${net.toLocaleString("id-ID")} R$</strong></div>
          <div class="calc-line"><span>Potongan Pajak Roblox (30%)</span><strong>${tax.toLocaleString("id-ID")} R$</strong></div>
        `;
      }
    }
    if (robuxEl && robuxModeEl) {
      robuxEl.addEventListener("input", updateRobux);
      robuxModeEl.addEventListener("change", updateRobux);
      updateRobux();
    }
  }

  /* ---------- 3. Generator Template Iklan & Format Rekber ---------- */
  function initTemplateGenerator(showToast) {
    const typeEl = document.getElementById("tpl-type");
    const itemEl = document.getElementById("tpl-item");
    const condEl = document.getElementById("tpl-cond");
    const priceEl = document.getElementById("tpl-price");
    const locEl = document.getElementById("tpl-loc");
    const previewEl = document.getElementById("tpl-preview");
    const copyBtn = document.getElementById("tpl-copy-btn");

    if (!typeEl || !previewEl) return;

    function buildTemplate() {
      const kind = typeEl.value;
      const item = itemEl.value.trim() || "iPhone 13 128GB iBox Resmi";
      const cond = condEl.value.trim() || "Mulus 98%, BH 95%, fullset ori, no minus";
      const price = priceEl.value.trim() || "Rp7.850.000 (nego tipis no afgan)";
      const loc = locEl.value.trim() || "Makassar / Rekber & Marketplace OK";

      let text = "";
      if (kind === "wts") {
        text = `[WTS — JUAL CEPAT]\nBarang/Akun : ${item}\nKondisi     : ${cond}\nHarga       : ${price}\nLokasi/Kirim: ${loc}\n\nKetentuan:\n- Wajib rekber terpercaya atau transaksi marketplace (fee buyer)\n- Video unboxing tanpa jeda wajib untuk klaim garansi\n- Minat serius langsung PC / DM, no PHP & no HNR.`;
      } else if (kind === "wtb") {
        text = `[WTB — DICARI SERIUS]\nDicari      : ${item}\nKriteria    : ${cond}\nBudget      : ${price}\nDomisili    : ${loc}\n\nCatatan:\n- Prioritas unit mulus/akun aman (monsep/allun)\n- Wajib rekber resmi atau COD/PCB\n- Langsung tawarkan foto + harga nett di PC ya gan.`;
      } else if (kind === "rekber") {
        text = `[FORMAT GRUP REKBER RESMI]\nPenjual     : @penjual\nPembeli     : @pembeli\nBarang/Akun : ${item}\nSpek/Minus  : ${cond}\nNominal Deal: ${price}\nFee Rekber  : Ditanggung Pembeli / Split\n\nKetentuan Garansi:\n- Dana dicairkan setelah pembeli konfirmasi "DONE" dan cek kelengkapan.\n- Jika tidak sesuai deskripsi, wajib refund penuh.`;
      } else {
        text = `[LELANG TERBUKA]\nItem        : ${item}\nKondisi     : ${cond}\nOpen Bid    : ${price}\nKelipatan   : Rp25.000 | Buy Now: DM\nLokasi      : ${loc}\n\nAturan Lelang:\n- Close lelang 24 jam setelah bid terakhir (Snipe +10 menit)\n- Dilarang HNR / cancel bid sepihak\n- Pelunasan maksimal 1x24 jam via rekber atau transfer.`;
      }
      previewEl.value = text;
    }

    [typeEl, itemEl, condEl, priceEl, locEl].forEach((el) => {
      if (el) el.addEventListener("input", buildTemplate);
      if (el) el.addEventListener("change", buildTemplate);
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        navigator.clipboard?.writeText(previewEl.value).then(() => {
          showToast("Template iklan JB berhasil disalin");
        });
      });
    }
    buildTemplate();
  }

  /* ---------- 4. Pembanding 2 Istilah Side-by-Side ---------- */
  function initComparator(entries, openDrawer) {
    const leftInput = document.getElementById("cmp-left-input");
    const rightInput = document.getElementById("cmp-right-input");
    const dl = document.getElementById("cmp-datalist");
    const output = document.getElementById("cmp-output");
    const presetsWrap = document.getElementById("cmp-presets");
    if (!leftInput || !rightInput || !output) return;

    const byLower = new Map();
    entries.forEach((e) => byLower.set(e.term.toLowerCase(), e));

    // Populate datalist with all terms
    if (dl) {
      dl.innerHTML = entries
        .map((e) => `<option value="${escapeHtml(e.term)}"></option>`)
        .join("");
    }

    const PRESETS = [
      ["Monsep", "Nosep"],
      ["BNIB", "BNOB"],
      ["Dropship", "Reseller"],
      ["Rekber", "COD"],
      ["Fullset", "Batangan"],
    ];

    if (presetsWrap) {
      presetsWrap.innerHTML =
        `<span>Contoh cepat:</span>` +
        PRESETS.map(
          ([a, b]) =>
            `<button type="button" class="quick-chip" data-cmp-a="${escapeHtml(a)}" data-cmp-b="${escapeHtml(b)}">${escapeHtml(a)} vs ${escapeHtml(b)}</button>`
        ).join("");
      presetsWrap.querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", () => {
          leftInput.value = btn.dataset.cmpA;
          rightInput.value = btn.dataset.cmpB;
          renderCompare();
        });
      });
    }

    function findEntry(q) {
      const s = (q || "").trim().toLowerCase();
      if (!s) return null;
      if (byLower.has(s)) return byLower.get(s);
      return entries.find((e) => e.term.toLowerCase().includes(s)) || null;
    }

    function renderCol(entry, label) {
      if (!entry) {
        return `<div class="compare-col"><h3>${label}</h3><p style="color:var(--ink-secondary)">Ketik nama istilah JB yang ingin dibandingkan.</p></div>`;
      }
      return `
        <div class="compare-col">
          <div>
            <h3>${escapeHtml(entry.term)}</h3>
            <div style="font-size:0.86rem;color:var(--accent-primary);font-weight:600">${escapeHtml(entry.expansion)}</div>
          </div>
          <div class="entry-meta" style="margin-top:0">
            <span class="tag tag-cat">${escapeHtml(entry.category)}</span>
            <span class="tag tag-type">${escapeHtml(entry.type)}</span>
            <span class="tag tag-risk-${entry.risk}">Risiko: ${entry.risk}</span>
          </div>
          <p style="font-size:0.92rem;line-height:1.68;color:var(--ink-primary)">${escapeHtml(entry.meaning)}</p>
          <div class="chat-bubble">
            <div class="chat-bubble-meta">Contoh penggunaan</div>
            <div>"${escapeHtml(entry.example)}"</div>
          </div>
          <button type="button" class="link-btn" data-open-id="${entry.id}">Buka panel detail lengkap</button>
        </div>
      `;
    }

    function renderCompare() {
      const a = findEntry(leftInput.value);
      const b = findEntry(rightInput.value);
      output.innerHTML = renderCol(a, "Istilah Pertama") + renderCol(b, "Istilah Kedua");
      output.querySelectorAll("[data-open-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = entries.find((e) => e.id === Number(btn.dataset.openId));
          if (item) openDrawer(item);
        });
      });
    }

    leftInput.value = "Monsep";
    rightInput.value = "Nosep";
    leftInput.addEventListener("input", renderCompare);
    rightInput.addEventListener("input", renderCompare);
    renderCompare();
  }

  /* ---------- 5. Checklist Transaksi Aman Interaktif ---------- */
  const CHECKLIST_SCENARIOS = {
    akun_game: {
      title: "Beli Akun Game (MLBB / FF / PUBG / Valorant / Genshin)",
      items: [
        "Pastikan transaksi menggunakan admin rekber asli (cek nomor WA/ID langsung di grup resmi, waspada clone).",
        "Minta bukti rekam layar (screen record) langsung dari dalam game, bukan cuma tangkapan layar lama.",
        "Cek status bind: pastikan Monsep / Allun / Allkos dan tidak ada perangkat lain yang masih login.",
        "Ubah seluruh password email utama, aktifkan verifikasi 2 langkah (2FA), dan keluarkan semua perangkat lama.",
        "Tanyakan garansi anti-hackback tertulis di grup rekber sebelum konfirmasi cairkan dana (DONE).",
      ],
    },
    gadget_second: {
      title: "Beli HP / Laptop / Kamera Second",
      items: [
        "Cek IMEI resmi (untuk HP), kesesuaian nomor seri di dus, serta status garansi (Resmi / Ex Inter).",
        "Uji layar di latar putih & hitam: pastikan tidak ada shadow, burn-in, dead pixel, atau green line.",
        "Cek kesehatan baterai (BH), kamera depan/belakang, speaker, mikrofon, Wi-Fi, dan port pengisian.",
        "Sepakati garansi personal minimal 3 hari secara tertulis di chat untuk tes pemakaian harian.",
        "Wajib rekam video unboxing utuh tanpa jeda begitu paket tiba dari kurir.",
      ],
    },
    cod_pcb: {
      title: "Transaksi COD / PCB Tatap Muka",
      items: [
        "Pilih lokasi pertemuan yang ramai, terang, dan aman (minimarket, kafe, atau ruang publik ber-CCTV).",
        "Cek fisik dan fungsi barang sepuasnya sebelum mentransfer atau menyerahkan uang tunai.",
        "Untuk motor/mobil bekas, cocokkan nomor rangka & nomor mesin dengan STNK dan BPKB asli.",
        "Hindari transaksi segitiga: pastikan orang yang ditemui langsung adalah pemilik rekening tujuan transfer.",
        "Buat kwitansi bermaterai untuk transaksi bernilai besar dan simpan dokumentasinya.",
      ],
    },
    rekber_online: {
      title: "Transaksi Rekber Grup Facebook / WA / Telegram",
      items: [
        "Verifikasi profil dan nomor rekening admin rekber langsung dari pinned post komunitas resmi.",
        "Pastikan nama pemilik rekening tujuan sama persis dengan nama resmi admin rekber.",
        "Tuliskan detail barang, minus, harga deal, dan syarat refund secara jelas di dalam grup rekber.",
        "Cek nomor rekening penjual di CekRekening.id atau Kredibel jika diminta transfer langsung.",
        "Jangan pernah membagikan kode OTP atau menginstal file APK apa pun yang dikirim lewat chat.",
      ],
    },
  };

  function initChecklist() {
    const selectEl = document.getElementById("chk-scenario");
    const listEl = document.getElementById("chk-list");
    const progText = document.getElementById("chk-progress-text");
    const progBar = document.getElementById("chk-progress-bar");
    const resetBtn = document.getElementById("chk-reset-btn");
    if (!selectEl || !listEl) return;

    const checkedState = {};

    function renderChecklist() {
      const key = selectEl.value;
      const sc = CHECKLIST_SCENARIOS[key];
      if (!checkedState[key]) checkedState[key] = new Set();
      const set = checkedState[key];

      listEl.innerHTML = sc.items
        .map((txt, idx) => {
          const isChecked = set.has(idx);
          return `
            <label class="check-row ${isChecked ? "checked" : ""}">
              <input type="checkbox" data-chk-idx="${idx}" ${isChecked ? "checked" : ""} />
              <span>${escapeHtml(txt)}</span>
            </label>
          `;
        })
        .join("");

      const pct = Math.round((set.size / sc.items.length) * 100);
      progText.textContent = `${set.size} dari ${sc.items.length} langkah aman selesai (${pct}%)`;
      progBar.style.width = `${pct}%`;
      progBar.style.background = pct === 100 ? "var(--risk-low-text)" : "var(--accent-primary)";

      listEl.querySelectorAll("input[type='checkbox']").forEach((cb) => {
        cb.addEventListener("change", () => {
          const idx = Number(cb.dataset.chkIdx);
          if (cb.checked) set.add(idx);
          else set.delete(idx);
          renderChecklist();
        });
      });
    }

    selectEl.addEventListener("change", renderChecklist);
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        checkedState[selectEl.value] = new Set();
        renderChecklist();
      });
    }
    renderChecklist();
  }

  /* ---------- 6. Statistik & Peta Distribusi Korpus Interaktif ---------- */
  function initCorpusStats(entries, onSelectCategory) {
    const overviewEl = document.getElementById("stats-overview");
    const chartEl = document.getElementById("stats-category-bars");
    if (!overviewEl || !chartEl) return;

    const total = entries.length;
    const catMap = {};
    let highRisk = 0;
    let singkatan = 0;
    let popular = 0;
    entries.forEach((e) => {
      catMap[e.category] = (catMap[e.category] || 0) + 1;
      if (e.risk === "Tinggi") highRisk++;
      if (e.type === "Singkatan") singkatan++;
      if (e.popular) popular++;
    });

    overviewEl.innerHTML = `
      <div class="stat-card"><div class="stat-label">Total Entri Terkurasi</div><div class="stat-val">${total.toLocaleString("id-ID")}</div></div>
      <div class="stat-card"><div class="stat-label">Singkatan &amp; Kode</div><div class="stat-val">${singkatan.toLocaleString("id-ID")}</div></div>
      <div class="stat-card"><div class="stat-label">Rawan Scam / Waspada</div><div class="stat-val">${highRisk.toLocaleString("id-ID")}</div></div>
      <div class="stat-card"><div class="stat-label">Istilah Wajib Populer</div><div class="stat-val">${popular.toLocaleString("id-ID")}</div></div>
    `;

    const sortedCats = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
    const maxCount = sortedCats[0] ? sortedCats[0][1] : 1;

    chartEl.innerHTML = sortedCats
      .map(([cat, count]) => {
        const w = Math.max(6, Math.round((count / maxCount) * 100));
        return `
          <button type="button" class="bar-row-btn" data-stat-cat="${escapeHtml(cat)}">
            <div class="bar-row-head">
              <span>${escapeHtml(cat)}</span>
              <span>${count} entri</span>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${w}%"></div></div>
          </button>
        `;
      })
      .join("");

    chartEl.querySelectorAll("[data-stat-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        onSelectCategory(btn.dataset.statCat);
      });
    });
  }

  /* ---------- 7. Mode Flashcard 3D (Kartu Balik) ---------- */
  function initFlashcards(entries) {
    const deckSelect = document.getElementById("fc-deck");
    const cardEl = document.getElementById("fc-card");
    const frontCat = document.getElementById("fc-front-cat");
    const frontTerm = document.getElementById("fc-front-term");
    const frontHint = document.getElementById("fc-front-hint");
    const backExp = document.getElementById("fc-back-exp");
    const backMeaning = document.getElementById("fc-back-meaning");
    const backExample = document.getElementById("fc-back-example");
    const counterEl = document.getElementById("fc-counter");
    const prevBtn = document.getElementById("fc-prev");
    const flipBtn = document.getElementById("fc-flip");
    const nextBtn = document.getElementById("fc-next");
    const shuffleBtn = document.getElementById("fc-shuffle");

    if (!deckSelect || !cardEl) return;

    let deck = [];
    let index = 0;

    function buildDeck() {
      const mode = deckSelect.value;
      if (mode === "popular") {
        deck = entries.filter((e) => e.popular);
      } else if (mode === "scam") {
        deck = entries.filter((e) => e.risk === "Tinggi");
      } else if (mode === "game") {
        deck = entries.filter((e) => e.category === "Akun Game & Bind" || e.category === "Istilah Game JB");
      } else if (mode === "gadget") {
        deck = entries.filter((e) => e.category === "Kondisi Barang & Gadget");
      } else {
        deck = entries.slice();
      }
      if (!deck.length) deck = entries.slice(0, 20);
      index = 0;
      renderCard();
    }

    function renderCard() {
      cardEl.classList.remove("is-flipped");
      const item = deck[index];
      frontCat.textContent = `${item.category} • ${item.type}`;
      frontTerm.textContent = item.term;
      frontHint.textContent = "Klik kartu ini untuk membalik dan melihat arti lengkapnya";
      backExp.textContent = `${item.term} — ${item.expansion}`;
      backMeaning.textContent = item.meaning;
      backExample.textContent = `Contoh: "${item.example}"`;
      counterEl.textContent = `Kartu ${index + 1} dari ${deck.length}`;
    }

    function toggleFlip() {
      cardEl.classList.toggle("is-flipped");
    }

    cardEl.addEventListener("click", toggleFlip);
    if (flipBtn) flipBtn.addEventListener("click", toggleFlip);
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        index = (index - 1 + deck.length) % deck.length;
        renderCard();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        index = (index + 1) % deck.length;
        renderCard();
      });
    }
    if (shuffleBtn) {
      shuffleBtn.addEventListener("click", () => {
        for (let i = deck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        index = 0;
        renderCard();
      });
    }
    deckSelect.addEventListener("change", buildDeck);
    buildDeck();
  }

  window.JBTools = {
    initLiquidGlassMotion,
    initCalculators,
    initTemplateGenerator,
    initComparator,
    initChecklist,
    initCorpusStats,
    initFlashcards,
  };
})();
