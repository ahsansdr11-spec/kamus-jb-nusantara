const { getSessionFromReq } = require("../_auth");
const { getStorageMode, getUsersMap } = require("../_db");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Metode tidak diizinkan." });
  }
  res.setHeader("Cache-Control", "no-store");
  const session = getSessionFromReq(req);
  if (!session) {
    return res.status(200).json({ authenticated: false, user: null, storageMode: getStorageMode() });
  }

  let userCount = null;
  if (session.role === "admin") {
    try {
      const users = await getUsersMap();
      userCount = Object.keys(users).length;
    } catch (_) {}
  }

  return res.status(200).json({
    authenticated: true,
    user: {
      username: session.username,
      displayName: session.displayName,
      role: session.role,
    },
    storageMode: getStorageMode(),
    userCount,
  });
};
