const { getUser, verifyPassword, getStorageMode } = require("../_db");
const { setSessionCookie, readJsonBody } = require("../_auth");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Metode tidak diizinkan." });
  }
  try {
    const body = await readJsonBody(req);
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!username || !password) {
      return res.status(400).json({ error: "Username dan password wajib diisi." });
    }

    const user = await getUser(username);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: "Username atau password salah." });
    }

    const safeUser = {
      username: user.username,
      displayName: user.displayName,
      role: user.role,
    };
    setSessionCookie(res, safeUser, req);
    return res.status(200).json({
      ok: true,
      user: safeUser,
      storageMode: getStorageMode(),
    });
  } catch (err) {
    return res.status(500).json({ error: "Gagal memproses login: " + err.message });
  }
};
