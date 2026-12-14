const crypto = require("crypto");
const fs = require("fs");

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
const FALLBACK_FILE = "/tmp/leksikon_jb_db_v5.json";

const USERS_KEY = "ljb:users:v1";
const ENTRIES_KEY = "ljb:global_entries:v1";

function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), s, 32).toString("hex");
  return `${s}:${derived}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, keyHex] = stored.split(":");
  const derived = crypto.scryptSync(String(password), salt, 32);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

// Seeded admin account requested by owner: username "ahsan", password "ahsanyoutube8"
const DEFAULT_ADMIN_SALT = "ljb_ahsan_admin_v5_salt_2026";
const DEFAULT_ADMIN_USER = {
  username: "ahsan",
  displayName: "Ahsan",
  role: "admin",
  passwordHash: hashPassword("ahsanyoutube8", DEFAULT_ADMIN_SALT),
  createdAt: "2026-12-14T00:00:00.000Z",
};

function hasRedis() {
  return Boolean(REDIS_URL && REDIS_TOKEN);
}

async function redisCmd(commandArray) {
  const res = await fetch(REDIS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commandArray),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Redis error ${res.status}: ${txt}`);
  }
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

function readFallbackFile() {
  try {
    if (fs.existsSync(FALLBACK_FILE)) {
      return JSON.parse(fs.readFileSync(FALLBACK_FILE, "utf8"));
    }
  } catch (_) {}
  return { users: {}, entries: [] };
}

function writeFallbackFile(state) {
  try {
    fs.writeFileSync(FALLBACK_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch (_) {}
}

async function getUsersMap() {
  let users = {};
  if (hasRedis()) {
    const raw = await redisCmd(["GET", USERS_KEY]);
    if (raw) {
      try {
        users = JSON.parse(raw);
      } catch (_) {
        users = {};
      }
    }
  } else {
    users = readFallbackFile().users || {};
  }

  // Always ensure owner admin account "ahsan" exists
  if (!users.ahsan) {
    users.ahsan = DEFAULT_ADMIN_USER;
    await saveUsersMap(users);
  }
  return users;
}

async function saveUsersMap(users) {
  if (hasRedis()) {
    await redisCmd(["SET", USERS_KEY, JSON.stringify(users)]);
  } else {
    const st = readFallbackFile();
    st.users = users;
    writeFallbackFile(st);
  }
}

async function getUser(username) {
  const key = String(username || "").trim().toLowerCase();
  if (!key) return null;
  const users = await getUsersMap();
  return users[key] || null;
}

async function createUser({ username, displayName, password }) {
  const key = String(username || "").trim().toLowerCase();
  const users = await getUsersMap();
  if (users[key]) {
    return { error: "Username sudah terdaftar. Pilih username lain." };
  }
  const userObj = {
    username: key,
    displayName: String(displayName || username).trim().slice(0, 40),
    role: "user",
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  users[key] = userObj;
  await saveUsersMap(users);
  return { user: userObj };
}

async function getGlobalEntries() {
  if (hasRedis()) {
    const raw = await redisCmd(["GET", ENTRIES_KEY]);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }
  const st = readFallbackFile();
  return Array.isArray(st.entries) ? st.entries : [];
}

async function saveGlobalEntries(entries) {
  if (hasRedis()) {
    await redisCmd(["SET", ENTRIES_KEY, JSON.stringify(entries)]);
  } else {
    const st = readFallbackFile();
    st.entries = entries;
    writeFallbackFile(st);
  }
}

async function upsertGlobalEntry(entry) {
  const list = await getGlobalEntries();
  const idx = list.findIndex(
    (e) => e.id === entry.id || (e.term.toLowerCase() === entry.term.toLowerCase() && String(e.expansion || '').toLowerCase() === String(entry.expansion || '').toLowerCase())
  );
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...entry, updatedAt: new Date().toISOString() };
  } else {
    list.unshift({ ...entry, createdAt: new Date().toISOString() });
  }
  await saveGlobalEntries(list);
  return list;
}

async function deleteGlobalEntry(id) {
  const list = await getGlobalEntries();
  const next = list.filter((e) => e.id !== id);
  await saveGlobalEntries(next);
  return next;
}

function getStorageMode() {
  return hasRedis() ? "upstash-redis" : "temp-fallback";
}

module.exports = {
  hashPassword,
  verifyPassword,
  getUsersMap,
  getUser,
  createUser,
  getGlobalEntries,
  upsertGlobalEntry,
  deleteGlobalEntry,
  getStorageMode,
};
