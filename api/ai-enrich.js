const { getSessionFromReq, readJsonBody } = require("./_auth");

const CATEGORIES = [
  "Transaksi & Pembayaran",
  "Rekber & Perantara",
  "Negosiasi & Harga",
  "Istilah Game JB",
  "Akun Game & Bind",
  "Kondisi Barang & Gadget",
  "Logistik & Pengiriman",
  "E-Commerce & Marketplace",
  "Keamanan & Anti-Scam",
  "Komunitas & Panggilan JB",
  "Joki & Jasa Digital",
  "Koleksi, K-Pop & Hobi",
  "Otomotif & Properti",
  "Thrifting & Sneakers",
];

function clean(s) {
  return String(s || "")
    .replace(/ — /g, ", ")
    .replace(/—/g, ", ")
    .replace(/ • /g, ", ")
    .replace(/•/g, "")
    .trim();
}

function buildPrompt(term, contextHint) {
  return [
    `Kamu leksikografer Kamus Jual Beli (JB) daring Indonesia.`,
    `Jelaskan istilah "${term}"${contextHint ? ` (konteks: ${contextHint})` : ""} dalam bahasa Indonesia yang jelas untuk pemula (2-3 kalimat, tanpa tanda em-dash atau bullet).`,
    `Balas HANYA JSON valid tanpa markdown:`,
    `{"term":"${term}","expansion":"kepanjangan singkat","type":"Istilah|Singkatan|Sebutan|Peringatan","category":"pilih salah satu: ${CATEGORIES.join(", ")}","risk":"Rendah|Sedang|Tinggi","meaning":"arti lengkap 2-3 kalimat","example":"contoh kalimat chat JB Indonesia"}`,
  ].join(" ");
}

function parseAiDraft(rawText, term, providerName) {
  const match = String(rawText || "").match(/\{[\s\S]*\}/);
  if (!match) return null;
  const parsed = JSON.parse(match[0]);
  if (!parsed || !parsed.meaning) return null;
  return {
    term: clean(parsed.term || term),
    expansion: clean(parsed.expansion || term),
    type: ["Istilah", "Singkatan", "Sebutan", "Peringatan"].includes(parsed.type) ? parsed.type : "Istilah",
    category: CATEGORIES.includes(parsed.category) ? parsed.category : "Komunitas & Panggilan JB",
    risk: ["Rendah", "Sedang", "Tinggi"].includes(parsed.risk) ? parsed.risk : "Rendah",
    meaning: clean(parsed.meaning),
    example: clean(parsed.example),
    provider: providerName,
  };
}

async function fetchXrinaEndpoint(baseUrl, path, name, prompt) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const url = `${baseUrl}${path}?text=${encodeURIComponent(prompt)}`;
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const rawText =
      (json && json.data && (json.data.response || json.data.result || json.data.text)) ||
      (json && (json.result || json.response));
    if (!rawText) throw new Error("Empty response");
    const parsed = parseAiDraft(rawText, "", name);
    if (!parsed) throw new Error("Invalid JSON draft");
    return parsed;
  } finally {
    clearTimeout(timer);
  }
}

async function enrichWithXrina(term, contextHint) {
  const prompt = buildPrompt(term, contextHint);
  const baseUrl = (process.env.XRINA_BASE_URL || "https://apiii-xrina.my.id").replace(/\/+$/, "");
  const draft = await Promise.any([
    fetchXrinaEndpoint(baseUrl, "/ai/gemini", "xrina-gemini", prompt),
    fetchXrinaEndpoint(baseUrl, "/ai/gpt", "xrina-gpt", prompt),
  ]);
  if (draft && !draft.term) draft.term = clean(term);
  return draft;
}

async function enrichWithGemini(term, contextHint) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const prompt = buildPrompt(term, contextHint);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.35,
        responseMimeType: "application/json",
      },
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const text =
    data &&
    data.candidates &&
    data.candidates[0] &&
    data.candidates[0].content &&
    data.candidates[0].content.parts &&
    data.candidates[0].content.parts[0] &&
    data.candidates[0].content.parts[0].text;
  if (!text) return null;
  return parseAiDraft(text, term, "gemini-ai");
}

function guessCategoryAndRisk(term, hint) {
  const s = `${term} ${hint || ""}`.toLowerCase();
  if (/scam|tipu|ripper|phish|clone|palsu|hb|hackback|blokir|ilegal|curian/.test(s)) {
    return { category: "Keamanan & Anti-Scam", risk: "Tinggi" };
  }
  if (/rekber|mm|midman|escrow|fee|cair|pending/.test(s)) {
    return { category: "Rekber & Perantara", risk: "Sedang" };
  }
  if (/akun|bind|monsep|allun|email|login|otp|nokos|noktel|nokwa/.test(s)) {
    return { category: "Akun Game & Bind", risk: "Sedang" };
  }
  if (/ml|ff|valorant|roblox|steam|genshin|skin|rank|wr|mmr|top up|topup|mabar|joki/.test(s)) {
    return { category: "Istilah Game JB", risk: "Rendah" };
  }
  if (/nego|nett|afgan|harga|bid|lelang|ob|inc|bin|dp|tt|barter|add dana/.test(s)) {
    return { category: "Negosiasi & Harga", risk: "Rendah" };
  }
  if (/hp|iphone|android|laptop|lcd|imei|icloud|mulus|minus|batangan|fullset|garansi/.test(s)) {
    return { category: "Kondisi Barang & Gadget", risk: "Rendah" };
  }
  if (/resi|ongkir|kurir|jne|jnt|spx|cod|kargo|packing|paket/.test(s)) {
    return { category: "Logistik & Pengiriman", risk: "Rendah" };
  }
  if (/shopee|tokped|tokopedia|tiktok|checkout|retur|etalase|voucher/.test(s)) {
    return { category: "E-Commerce & Marketplace", risk: "Rendah" };
  }
  if (/motor|mobil|stnk|bpkb|pajak|kpr|rumah|properti/.test(s)) {
    return { category: "Otomotif & Properti", risk: "Rendah" };
  }
  if (/thrift|sneaker|sepatu|baju|hoodie|preloved|kaos|sablon/.test(s)) {
    return { category: "Thrifting & Sneakers", risk: "Rendah" };
  }
  if (/kpop|pc|album|go|figure|blind box|koleksi|kartu/.test(s)) {
    return { category: "Koleksi, K-Pop & Hobi", risk: "Rendah" };
  }
  if (/tf|transfer|qris|saldo|pulsa|bayar|lunas|mutasi/.test(s)) {
    return { category: "Transaksi & Pembayaran", risk: "Rendah" };
  }
  return { category: "Komunitas & Panggilan JB", risk: "Rendah" };
}

async function enrichWithFallback(term, contextHint) {
  const { category, risk } = guessCategoryAndRisk(term, contextHint);
  const isAcronym = term.length <= 6 && /^[A-Z0-9]+$/.test(term.trim());
  const type = risk === "Tinggi" ? "Peringatan" : isAcronym ? "Singkatan" : "Istilah";

  let wikiSummary = "";
  try {
    const wikiUrl = `https://id.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(term)}`;
    const r = await fetch(wikiUrl, { headers: { Accept: "application/json" } });
    if (r.ok) {
      const j = await r.json();
      if (j && j.extract && j.type !== "disambiguation") {
        wikiSummary = clean(j.extract).split(/(?<=[.!?])\s+/).slice(0, 2).join(" ");
      }
    }
  } catch (_) {}

  const hintPart = contextHint ? ` Dalam konteks transaksi JB, istilah ini berkaitan dengan ${clean(contextHint)}.` : "";
  const meaning = wikiSummary
    ? `${wikiSummary}${hintPart} Pastikan kedua belah pihak menyepakati detail kondisi dan metode pembayaran aman sebelum menyelesaikan transaksi.`
    : `${term} adalah istilah yang digunakan dalam komunitas jual beli daring Indonesia pada bidang ${category.toLowerCase()}.${hintPart} Pembeli dan penjual sebaiknya memastikan kesepakatan makna, rincian barang, dan keamanan pembayaran sebelum bertransaksi.`;

  return {
    term: clean(term),
    expansion: contextHint ? clean(contextHint).slice(0, 60) : `Istilah ${clean(term)} dalam JB`,
    type,
    category,
    risk,
    meaning,
    example: `Halo kak, untuk transaksi ini apakah sudah sesuai ketentuan ${clean(term)} yang dijelaskan di deskripsi?`,
    provider: "smart-fallback",
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Metode tidak diizinkan." });
  }

  const session = getSessionFromReq(req);
  if (!session || session.role !== "admin") {
    return res.status(403).json({ error: "Khusus admin yang dapat menggunakan fitur lengkapi otomatis." });
  }

  try {
    const body = await readJsonBody(req);
    const term = clean(body.term);
    const contextHint = clean(body.context || "");
    if (!term) {
      return res.status(400).json({ error: "Masukkan kata atau singkatan terlebih dahulu." });
    }

    let draft = null;
    try {
      draft = await enrichWithXrina(term, contextHint);
    } catch (_) {
      draft = null;
    }
    if (!draft) {
      try {
        draft = await enrichWithGemini(term, contextHint);
      } catch (_) {
        draft = null;
      }
    }
    if (!draft) {
      draft = await enrichWithFallback(term, contextHint);
    }

    return res.status(200).json({ ok: true, draft });
  } catch (err) {
    return res.status(500).json({ error: "Gagal menghasilkan draf otomatis: " + err.message });
  }
};
