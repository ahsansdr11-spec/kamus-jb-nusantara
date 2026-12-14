/* Leksikon JB Nusantara V2 — Penerjemah Chat JB + Detektor Risiko Anti-Scam (0-100) */
(function () {
  "use strict";

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function buildIndex(entries) {
    return entries
      .filter((e) => e.term && e.term.length >= 2)
      .slice()
      .sort((a, b) => b.term.length - a.term.length);
  }

  const RED_FLAG_RULES = [
    { re: /\b(no\s*rekber|tanpa\s*rekber|anti\s*rekber|tf\s*duluan|transfer\s*duluan|direct\s*only|langsung\s*tf)\b/i, weight: 28, label: "Menolak rekber atau memaksa transfer langsung di awal" },
    { re: /\b(otp|kode\s*verifikasi|kode\s*sms|pin\s*atm|cvv)\b/i, weight: 32, label: "Meminta kode OTP, verifikasi, atau data sensitif rahasia" },
    { re: /(\.apk|undangan\.apk|resi\.apk|instal\s*aplikasi|download\s*apk)/i, weight: 35, label: "Indikasi file APK berbahaya pencuri saldo/SMS" },
    { re: /\b(buruan|cepat\s*tf|slot\s*terakhir|sebentar\s*lagi\s*hangus|kalau\s*gak\s*sekarang)\b/i, weight: 14, label: "Tekanan waktu mendesak agar korban tidak sempat berpikir" },
    { re: /\b(hackback|hb|ripper|rip|clone|segitiga|gestun|carding|phishing|scam)\b/i, weight: 22, label: "Mengandung istilah yang erat dengan modus penipuan atau rawan sengketa" },
    { re: /\b(fnf|friends\s*and\s*family|via\s*login|nokos|full\s*enc)\b/i, weight: 15, label: "Metode pembayaran/layanan tanpa perlindungan sengketa" },
    { re: /\b(all\s*bind\s*mati|email\s*hilang|lupa\s*email|minus\s*bind|monkos\s*tapi\s*gmail\s*nyangkut)\b/i, weight: 20, label: "Kepemilikan akun game tidak bersih atau masih terkait email lama" },
  ];

  const GREEN_FLAG_RULES = [
    { re: /(?<!no\s)(?<!tanpa\s)(?<!anti\s)(?<!tolak\s)\b(rekber|pulber|midman|escrow|tokped|tokopedia|shopee|rekber\s*on|wajib\s*rekber)\b/i, bonus: 18, label: "Bersedia transaksi lewat rekber atau escrow marketplace" },
    { re: /\b(cod|pcb|pantau\s*cocok\s*bayar|cek\s*sepuasnya)\b/i, bonus: 14, label: "Mengizinkan cek barang langsung di tempat sebelum bayar" },
    { re: /\b(monsep|allun|allkos|nosep|cn\s*on|ce\s*on|no\s*minus|garansi\s*personal|garansi\s*resmi)\b/i, bonus: 12, label: "Menjelaskan status keamanan akun/barang dan garansi secara terbuka" },
    { re: /\b(video\s*unboxing|cek\s*mutasi|testi\s*real|kwitansi\s*bermaterai|packing\s*kayu)\b/i, bonus: 10, label: "Menerapkan prosedur bukti transaksi yang transparan" },
  ];

  function scanRisk(text, uniqueEntries) {
    let score = 78;
    const redFlags = [];
    const greenFlags = [];

    RED_FLAG_RULES.forEach((rule) => {
      if (rule.re.test(text)) {
        score -= rule.weight;
        redFlags.push(rule.label);
      }
    });

    GREEN_FLAG_RULES.forEach((rule) => {
      if (rule.re.test(text)) {
        score += rule.bonus;
        greenFlags.push(rule.label);
      }
    });

    const highRiskEntries = uniqueEntries.filter((e) => e.risk === "Tinggi");
    if (highRiskEntries.length > 0) {
      score -= Math.min(24, highRiskEntries.length * 8);
      redFlags.push(
        `Terdeteksi ${highRiskEntries.length} istilah berisiko tinggi: ${highRiskEntries
          .slice(0, 4)
          .map((e) => e.term)
          .join(", ")}`
      );
    }

    score = Math.max(5, Math.min(100, Math.round(score)));

    let verdict = "Relatif Aman";
    let tone = "Rendah";
    let advice = "Pesan ini cenderung mengikuti praktik jual beli wajar. Tetap verifikasi keaslian admin rekber dan simpan bukti pembayaran.";

    if (score < 45) {
      verdict = "Bahaya Tinggi — Tunda Transaksi";
      tone = "Tinggi";
      advice = "Terdeteksi beberapa sinyal kuat penipuan. Jangan mentransfer uang langsung, jangan klik tautan/APK, dan wajib gunakan rekber terverifikasi.";
    } else if (score < 75) {
      verdict = "Waspada — Perlu Verifikasi Ekstra";
      tone = "Sedang";
      advice = "Ada beberapa poin sensitif yang perlu dipastikan tertulis di chat (kondisi barang, status bind, dan jaminan rekber) sebelum deal.";
    }

    return { score, verdict, tone, advice, redFlags, greenFlags };
  }

  function analyzeChat(text, sortedEntries) {
    if (!text || !text.trim()) {
      return { matches: [], uniqueEntries: [], segments: [], riskReport: null };
    }

    const occupied = new Uint8Array(text.length);
    const spans = [];

    for (let i = 0; i < sortedEntries.length; i++) {
      const entry = sortedEntries[i];
      const escaped = escapeRegex(entry.term);
      const re = new RegExp(`(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`, "gi");
      let m;
      while ((m = re.exec(text)) !== null) {
        const start = m.index;
        const end = start + m[0].length;
        let overlap = false;
        for (let k = start; k < end; k++) {
          if (occupied[k]) {
            overlap = true;
            break;
          }
        }
        if (!overlap) {
          for (let k = start; k < end; k++) occupied[k] = 1;
          spans.push({ start, end, matchedText: m[0], entry });
        }
        if (m[0].length === 0) break;
      }
    }

    spans.sort((a, b) => a.start - b.start);

    const segments = [];
    let cursor = 0;
    const uniqueMap = new Map();

    for (const sp of spans) {
      if (sp.start > cursor) {
        segments.push({ type: "text", text: text.slice(cursor, sp.start) });
      }
      segments.push({ type: "match", text: sp.matchedText, entry: sp.entry });
      if (!uniqueMap.has(sp.entry.id)) {
        uniqueMap.set(sp.entry.id, sp.entry);
      }
      cursor = sp.end;
    }
    if (cursor < text.length) {
      segments.push({ type: "text", text: text.slice(cursor) });
    }

    const uniqueEntries = Array.from(uniqueMap.values());
    const riskReport = scanRisk(text, uniqueEntries);

    return {
      matches: spans,
      uniqueEntries,
      segments,
      riskReport,
    };
  }

  const SAMPLE_CHATS = [
    {
      label: "Chat Singkatan Harian (ak/mw/kmu)",
      text: "bg ak mw bli akun ml yg monsep allun tp hrg jgn mhl2 bgt ya, kmu bs rekber aj gk biar amn gk kena hb? kl cck lsg tf skrg mksh",
    },
    {
      label: "Iklan Akun Game Aman",
      text: "WTS akun ML monsep allun no minus, CN ON, skin Collector & Legend aman. Harga 450k nego tipis no afgan, wajib rekber admin terpercaya fee buyer.",
    },
    {
      label: "Chat Indikasi Scam (Uji Scanner)",
      text: "BU cepat jual iPhone 15 Pro fullset 4 juta saja, no rekber langsung tf duluan karena butuh dana sekarang. Tolong kirim kode OTP dan instal file resi.apk biar langsung dikirim!",
    },
    {
      label: "Iklan HP Second",
      text: "WTS iPhone 13 128GB iBox resmi bukan ex inter, BNOB like new, BH 96%, fullset ori no shadow no green line. Bisa COD atau PCB, garansi personal 3 hari.",
    },
    {
      label: "Jualan K-Pop & Hobi",
      text: "Open PO album official via GOM amanah, good condi no damage, ready video condi sebelum packing kayu. First pay first get, no keep tanpa DP.",
    },
  ];

  window.JBDecoder = {
    buildIndex,
    analyzeChat,
    SAMPLE_CHATS,
  };
})();
