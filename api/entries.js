const crypto = require("crypto");
const { getSessionFromReq, readJsonBody } = require("./_auth");
const {
  getGlobalEntries,
  upsertGlobalEntry,
  deleteGlobalEntry,
  getStorageMode,
} = require("./_db");

const VALID_CATEGORIES = new Set([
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
]);

const VALID_TYPES = new Set(["Istilah", "Singkatan", "Sebutan", "Peringatan"]);
const VALID_RISKS = new Set(["Rendah", "Sedang", "Tinggi"]);

function cleanText(str) {
  return String(str || "")
    .replace(/ — /g, ", ")
    .replace(/—/g, ", ")
    .replace(/ • /g, ", ")
    .replace(/•/g, "")
    .trim();
}

function makeSlug(term) {
  return (
    String(term || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "istilah"
  );
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    try {
      const entries = await getGlobalEntries();
      return res.status(200).json({
        entries,
        count: entries.length,
        storageMode: getStorageMode(),
      });
    } catch (err) {
      return res.status(500).json({ error: "Gagal mengambil data kamus global: " + err.message });
    }
  }

  // Write operations strictly require admin role
  const session = getSessionFromReq(req);
  if (!session || session.role !== "admin") {
    return res.status(403).json({ error: "Akses ditolak. Hanya akun admin yang dapat mengubah kamus global." });
  }

  if (req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      const term = cleanText(body.term);
      const expansion = cleanText(body.expansion || term);
      const meaning = cleanText(body.meaning);
      const example = cleanText(body.example || `Istilah ${term} sering dipakai dalam percakapan transaksi JB online.`);
      const category = VALID_CATEGORIES.has(body.category) ? body.category : "Komunitas & Panggilan JB";
      const type = VALID_TYPES.has(body.type) ? body.type : "Istilah";
      const risk = VALID_RISKS.has(body.risk) ? body.risk : "Rendah";

      if (!term || !meaning) {
        return res.status(400).json({ error: "Istilah dan arti wajib diisi." });
      }

      const id = body.id && String(body.id).startsWith("global-")
        ? String(body.id)
        : `global-${makeSlug(term)}-${crypto.randomBytes(3).toString("hex")}`;

      const entry = {
        id,
        slug: `${makeSlug(term)}-${id.slice(-6)}`,
        term,
        letter: /^[A-Za-z]/.test(term) ? term[0].toUpperCase() : "#",
        expansion,
        short_meaning: meaning.slice(0, 180),
        type,
        category,
        meaning,
        example,
        risk,
        popular: Boolean(body.popular),
        isGlobal: true,
        addedBy: session.username,
      };

      const entries = await upsertGlobalEntry(entry);
      return res.status(200).json({
        ok: true,
        entry,
        entries,
        storageMode: getStorageMode(),
      });
    } catch (err) {
      return res.status(500).json({ error: "Gagal menyimpan entri global: " + err.message });
    }
  }

  if (req.method === "DELETE") {
    try {
      const body = await readJsonBody(req);
      const id = (req.query && req.query.id) || body.id;
      if (!id) {
        return res.status(400).json({ error: "ID entri wajib disertakan." });
      }
      const entries = await deleteGlobalEntry(String(id));
      return res.status(200).json({
        ok: true,
        entries,
        storageMode: getStorageMode(),
      });
    } catch (err) {
      return res.status(500).json({ error: "Gagal menghapus entri global: " + err.message });
    }
  }

  res.setHeader("Allow", "GET, POST, DELETE");
  return res.status(405).json({ error: "Metode tidak diizinkan." });
};
