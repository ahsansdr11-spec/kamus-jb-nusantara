const { createUser, getStorageMode } = require("../_db");
const { setSessionCookie, readJsonBody } = require("../_auth");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Metode tidak diizinkan." });
  }
  try {
    const body = await readJsonBody(req);
    const username = String(body.username || "").trim().toLowerCase();
    const displayName = String(body.displayName || username).trim();
    const password = String(body.password || "");

    if (!/^[a-z0-9_.-]{3,24}$/.test(username)) {
      return res.status(400).json({
        error: "Username harus 3 sampai 24 karakter (huruf kecil, angka, titik, atau garis bawah).",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password minimal 6 karakter." });
    }

    const result = await createUser({ username, displayName, password });
    if (result.error) {
      return res.status(409).json({ error: result.error });
    }

    const safeUser = {
      username: result.user.username,
      displayName: result.user.displayName,
      role: result.user.role,
    };
    setSessionCookie(res, safeUser, req);
    return res.status(201).json({
      ok: true,
      user: safeUser,
      storageMode: getStorageMode(),
    });
  } catch (err) {
    return res.status(500).json({ error: "Gagal mendaftarkan akun: " + err.message });
  }
};
