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

async function enrichWithOpenAICompat(term, contextHint) {
  const apiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (process.env.AI_BASE_URL || "https://api.xingchiapi.com/v1").replace(/\/+$/, "");
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  const prompt = [
    `Kamu adalah leksikografer ahli dunia Jual Beli (JB) daring Indonesia (game, gadget, marketplace, rekber, hobi, jasa digital, otomotif, dan keamanan transaksi).`,
    `Tugasmu: jelaskan istilah/singkatan/sebutan "${term}"${contextHint ? ` (konteks tambahan dari admin: ${contextHint})` : ""} untuk dimasukkan ke Kamus JB Indonesia.`,
    `Aturan wajib:`,
    `1. Balas HANYA dalam JSON valid tanpa markdown fence.`,
    `2. Gunakan bahasa Indonesia yang sangat jelas, alami, mudah dipahami pemula, dan panjang penjelasan 2 sampai 3 kalimat (sekitar 220 sampai 380 karakter).`,
    `3. DILARANG menggunakan tanda pisah panjang (em-dash) atau simbol bullet.`,
    `4. Pilih "category" HANYA dari daftar ini: ${CATEGORIES.join(", ")}.`,
    `5. Pilih "type" HANYA dari: Istilah, Singkatan, Sebutan, Peringatan.`,
    `6. Pilih "risk" HANYA dari: Rendah, Sedang, Tinggi.`,
    `Format JSON:`,
    `{"term":"...","expansion":"kepanjangan atau padanan singkat","type":"Istilah","category":"...","risk":"Rendah","meaning":"...","example":"contoh kalimat chat JB Indonesia yang natural"}`,
  ].join("\n");

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.35,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const text =
    data &&
    data.choices &&
    data.choices[0] &&
    data.choices[0].message &&
    data.choices[0].message.content;
  if (!text) return null;

  const cleanedJson = String(text).replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
  const parsed = JSON.parse(cleanedJson);
  return {
    term: clean(parsed.term || term),
    expansion: clean(parsed.expansion || term),
    type: ["Istilah", "Singkatan", "Sebutan", "Peringatan"].includes(parsed.type) ? parsed.type : "Istilah",
    category: CATEGORIES.includes(parsed.category) ? parsed.category : "Komunitas & Panggilan JB",
    risk: ["Rendah", "Sedang", "Tinggi"].includes(parsed.risk) ? parsed.risk : "Rendah",
    meaning: clean(parsed.meaning),
    example: clean(parsed.example),
    provider: `xingchi-ai (${model})`,
  };
}

async function enrichWithGemini(term, contextHint) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const prompt = [
    `Kamu adalah leksikografer ahli dunia Jual Beli (JB) daring Indonesia (game, gadget, marketplace, rekber, hobi, jasa digital, otomotif, dan keamanan transaksi).`,
    `Tugasmu: jelaskan istilah/singkatan/sebutan "${term}"${contextHint ? ` (konteks tambahan dari admin: ${contextHint})` : ""} untuk dimasukkan ke Kamus JB Indonesia.`,
    `Aturan wajib:`,
    `1. Balas HANYA dalam JSON valid tanpa markdown fence.`,
    `2. Gunakan bahasa Indonesia yang sangat jelas, alami, mudah dipahami pemula, dan panjang penjelasan 2 sampai 3 kalimat (sekitar 220 sampai 380 karakter).`,
    `3. DILARANG menggunakan tanda pisah panjang (em-dash) atau simbol bullet.`,
    `4. Pilih "category" HANYA dari daftar ini: ${CATEGORIES.join(", ")}.`,
    `5. Pilih "type" HANYA dari: Istilah, Singkatan, Sebutan, Peringatan.`,
    `6. Pilih "risk" HANYA dari: Rendah, Sedang, Tinggi.`,
    `Format JSON:`,
    `{"term":"...","expansion":"kepanjangan atau padanan singkat","type":"Istilah","category":"...","risk":"Rendah","meaning":"...","example":"contoh kalimat chat JB Indonesia yang natural"}`,
  ].join("\n");

  const url = `[https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$](https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$){encodeURIComponent(apiKey)}`;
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

  const cleanedJson = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  const parsed = JSON.parse(cleanedJson);
  return {
    term: clean(parsed.term || term),
    expansion: clean(parsed.expansion || term),
    type: ["Istilah", "Singkatan", "Sebutan", "Peringatan"].includes(parsed.type) ? parsed.type : "Istilah",
    category: CATEGORIES.includes(parsed.category) ? parsed.category : "Komunitas & Panggilan JB",
    risk: ["Rendah", "Sedang", "Tinggi"].includes(parsed.risk) ? parsed.risk : "Rendah",
    meaning: clean(parsed.meaning),
    example: clean(parsed.example),
    provider: "gemini-ai",
  };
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
    const wikiUrl = `[https://id.wikipedia.org/api/rest_v1/page/summary/$](https://id.wikipedia.org/api/rest_v1/page/summary/$){encodeURIComponent(term)}`;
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
      draft = await enrichWithOpenAICompat(term, contextHint);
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
