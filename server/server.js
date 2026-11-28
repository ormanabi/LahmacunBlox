// LAHMACUN BLOX — Production Backend Server (Node 24 Built-in SQLite + Scrypt Auth + Economy + Social + Admin + WebSocket Multiplayer)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const { WebSocketServer } = require('ws');
let GoogleGenAI = null;
try { ({ GoogleGenAI } = require('@google/genai')); } catch (_) {}

const SERVER_VERSION = '8.0.0';
const PORT = Number(process.env.PORT || 4777);
const rbxThumbCache = new Map();
const DATA_DIR = path.join(__dirname, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

// Load optional server/.env safely without printing secrets
const ENV_PATH = path.join(__dirname, '.env');
if (fs.existsSync(ENV_PATH)) {
  for (const line of fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}
const DB_PATH = path.join(DATA_DIR, 'lahmacunblox.db');
const WEB_ROOT = path.resolve(__dirname, '..', 'src', 'WebAssets');
const TOKEN_SECRET = process.env.LAHMACUN_SECRET || 'lahmacunblox_nextgen_hmac_secret_2026_v3';

const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL COLLATE NOCASE,
    display_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    badges_json TEXT NOT NULL DEFAULT '["PLAYER"]',
    bio TEXT NOT NULL DEFAULT '',
    gekky_coins INTEGER NOT NULL DEFAULT 500,
    xp INTEGER NOT NULL DEFAULT 0,
    level INTEGER NOT NULL DEFAULT 1,
    avatar_json TEXT NOT NULL DEFAULT '{}',
    outfits_json TEXT NOT NULL DEFAULT '[]',
    inventory_json TEXT NOT NULL DEFAULT '["hat_visor","hair_spiky","shoe_sneaker"]',
    equipped_gears_json TEXT NOT NULL DEFAULT '[]',
    achievements_json TEXT NOT NULL DEFAULT '[]',
    banned INTEGER NOT NULL DEFAULT 0,
    ban_reason TEXT NOT NULL DEFAULT '',
    warnings INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS games (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'adventure',
    author_id INTEGER NOT NULL,
    author_name TEXT NOT NULL,
    world_json TEXT NOT NULL,
    plays INTEGER NOT NULL DEFAULT 0,
    likes INTEGER NOT NULL DEFAULT 0,
    dislikes INTEGER NOT NULL DEFAULT 0,
    favorites INTEGER NOT NULL DEFAULT 0,
    is_official INTEGER NOT NULL DEFAULT 0,
    featured INTEGER NOT NULL DEFAULT 0,
    removed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS game_votes (
    user_id INTEGER NOT NULL,
    game_id TEXT NOT NULL,
    vote INTEGER NOT NULL,
    favorite INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, game_id)
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    counterparty_id INTEGER DEFAULT 0,
    type TEXT NOT NULL,
    amount INTEGER NOT NULL,
    item_id TEXT NOT NULL DEFAULT '',
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS friends (
    user_id INTEGER NOT NULL,
    friend_id INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, friend_id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id INTEGER NOT NULL,
    sender_name TEXT NOT NULL,
    receiver_id INTEGER DEFAULT 0,
    group_id INTEGER DEFAULT 0,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL,
    owner_id INTEGER NOT NULL,
    owner_name TEXT NOT NULL,
    members_count INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS group_members (
    group_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    role TEXT NOT NULL DEFAULT 'member',
    PRIMARY KEY (group_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reporter_id INTEGER NOT NULL,
    reporter_name TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    text TEXT NOT NULL,
    read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS game_chats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    sender_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

function hashPassword(password, salt) {
  return crypto.scryptSync(String(password), salt, 64).toString('hex');
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  const bSig = Buffer.from(sig);
  const bExp = Buffer.from(expected);
  if (bSig.length !== bExp.length || !crypto.timingSafeEqual(bSig, bExp)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    // 7-day token expiration check
    if (parsed.ts && Date.now() - parsed.ts > 7 * 24 * 3600 * 1000) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

const loginAttemptMap = new Map();
function checkLoginRateLimit(ip) {
  const now = Date.now();
  let rec = loginAttemptMap.get(ip);
  if (!rec || now > rec.resetAt) {
    rec = { count: 0, resetAt: now + 60000 };
    loginAttemptMap.set(ip, rec);
  }
  rec.count++;
  return rec.count <= 15;
}

// Child-safety & anti-spam chat filter
const BAD_WORDS = ['hack_exploit', 'scam_link', 'free_password', 'küfür_test'];
const rateMap = new Map();
function sanitizeChat(text, userId) {
  const now = Date.now();
  const prev = rateMap.get(userId) || 0;
  if (now - prev < 450) return { ok: false, error: 'rate_limit' };
  rateMap.set(userId, now);
  let clean = String(text || '').trim().slice(0, 240);
  for (const w of BAD_WORDS) {
    const rx = new RegExp(w, 'gi');
    clean = clean.replace(rx, '####');
  }
  return { ok: true, text: clean };
}

// Seed Protected Founder Account ("Gekdake" / "Banana 2015") & Community Profiles + Starter Baseplate/Tutorial
function seedDatabase() {
  const now = new Date().toISOString();
  const founderCheck = db.prepare('SELECT id FROM users WHERE username = ?').get('Gekdake');
  if (!founderCheck) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword('Banana 2015', salt);
    const founderAvatar = JSON.stringify({
      name: 'Gekdake',
      rigType: 'R15',
      headColor: '#f5cd30',
      torsoColor: '#111827',
      leftArmColor: '#111827',
      rightArmColor: '#111827',
      leftLegColor: '#09090b',
      rightLegColor: '#09090b',
      bodyScale: 'classic',
      hair: 'spiky_gold',
      hat: 'founder_crown',
      face: 'star_eyes',
      shirt: 'gekky_founder',
      pants: 'obsidian_suit',
      shoes: 'hoverboots',
      backItem: 'quantum_wings',
      animPack: 'heroic',
      trail: 'founder_aura',
      isFounder: true
    });
    db.prepare(`
      INSERT INTO users (username, display_name, password_hash, password_salt, role, badges_json, bio, gekky_coins, xp, level, avatar_json, inventory_json, equipped_gears_json, created_at)
      VALUES (?, ?, ?, ?, 'admin', ?, ?, 250000, 5000, 25, ?, '["ALL"]', '["grapple","jetpack","pulsesword"]', ?)
    `).run(
      'Gekdake',
      'Gekdake',
      hash,
      salt,
      JSON.stringify(['FOUNDER', 'ADMIN', 'VERIFIED', 'CREATOR']),
      'Founder & Lead Architect of Lahmacun Blox Universe.',
      founderAvatar,
      now
    );

    for (const demo of [
      { u: 'StudioMimar', bio: '3D Harita ve Stadyum Tasarımcısı', gc: 0 },
      { u: 'AnadoluOyuncu', bio: 'Parkur ve Araç Yarışçısı', gc: 0 }
    ]) {
      const s2 = crypto.randomBytes(16).toString('hex');
      db.prepare(`
        INSERT INTO users (username, display_name, password_hash, password_salt, role, badges_json, bio, gekky_coins, created_at)
        VALUES (?, ?, ?, ?, 'user', '["PLAYER"]', ?, ?, ?)
      `).run(demo.u, demo.u, hashPassword(crypto.randomUUID(), s2), s2, demo.bio, demo.gc, now);
    }

    db.prepare(`
      INSERT INTO groups (name, description, owner_id, owner_name, members_count, created_at)
      VALUES ('LahmacunBlox Resmi Geliştiriciler', 'LahmacunStudio oyun yapımcıları ve Türk oyuncu topluluğu!', 1, 'Gekdake', 1, ?)
    `).run(now);
    db.prepare(`INSERT INTO group_members (group_id, user_id, role) VALUES (1, 1, 'owner')`).run();
  }

  // Remove any legacy Baseplate entry so ONLY Tutorial + user-published games exist
  db.prepare(`DELETE FROM games WHERE id = 'builtin_baseplate'`).run();
}
seedDatabase();

function serializeUser(row, includePrivate = false) {
  if (!row) return null;
  const onInfo = onlineUsers.get(row.id);
  const base = {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    badges: JSON.parse(row.badges_json || '[]'),
    bio: row.bio,
    level: row.level,
    xp: row.xp,
    avatar: JSON.parse(row.avatar_json || '{}'),
    online: !!onInfo,
    roomId: onInfo?.roomId || '',
    gameId: onInfo?.gameId || '',
    gameTitle: onInfo?.gameTitle || '',
    createdAt: row.created_at
  };
  if (includePrivate) {
    base.gekkyCoins = row.gekky_coins;
    base.outfits = JSON.parse(row.outfits_json || '[]');
    base.inventory = JSON.parse(row.inventory_json || '[]');
    base.equippedGears = JSON.parse(row.equipped_gears_json || '[]');
    base.achievements = JSON.parse(row.achievements_json || '[]');
    base.warnings = row.warnings;
  }
  return base;
}

function getAuthUser(req) {
  const auth = req.headers['authorization'] || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const decoded = verifyToken(token);
  if (!decoded?.uid) return null;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(decoded.uid);
  if (!user || user.banned) return null;
  return user;
}

function readBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 8 * 1024 * 1024) req.destroy();
    });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); } catch (_) { resolve({}); }
    });
  });
}

function sendJson(res, status, obj) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Gemini-Key',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
  });
  res.end(JSON.stringify(obj));
}

// Marketplace Server-Authoritative Catalog (100% Free — 0 Tickets / 0 Coins!)
const MARKET_ITEMS = [
  { id: 'founder_crown', category: 'hat', price: 0, founderOnly: true },
  { id: 'quantum_wings', category: 'backItem', price: 0, founderOnly: true },
  { id: 'founder_aura', category: 'trail', price: 0, founderOnly: true },
  { id: 'hat_visor', category: 'hat', price: 0 },
  { id: 'hat_shades', category: 'hat', price: 0 },
  { id: 'hat_hardhat', category: 'hat', price: 0 },
  { id: 'hat_dominus_emp', category: 'hat', price: 0 },
  { id: 'hat_dominus_inf', category: 'hat', price: 0 },
  { id: 'hat_valkyrie', category: 'hat', price: 0 },
  { id: 'hat_fedora', category: 'hat', price: 0 },
  { id: 'hat_viking', category: 'hat', price: 0 },
  { id: 'hat_tophat', category: 'hat', price: 0 },
  { id: 'hat_teapot', category: 'hat', price: 0 },
  { id: 'hat_icecrown', category: 'hat', price: 0 },
  { id: 'hat_ninjamask', category: 'hat', price: 0 },
  { id: 'hair_spiky', category: 'hair', price: 0 },
  { id: 'hair_shaggy', category: 'hair', price: 0 },
  { id: 'hair_long', category: 'hair', price: 0 },
  { id: 'back_swordpack', category: 'backItem', price: 0 },
  { id: 'back_cape', category: 'backItem', price: 0 },
  { id: 'back_jetwings', category: 'backItem', price: 0 },
  { id: 'trail_solar', category: 'trail', price: 0 },
  { id: 'trail_prism', category: 'trail', price: 0 },
  { id: 'gear_pulsesword', category: 'gear', price: 0 },
  { id: 'gear_jetpack', category: 'gear', price: 0 },
  { id: 'gear_speedcoil', category: 'gear', price: 0 },
  { id: 'gear_grapple', category: 'gear', price: 0 }
];

// Active Multiplayer Rooms & Online Users
const onlineUsers = new Map(); // userId -> { ws, username, roomId, gameId }
const rooms = new Map(); // roomId -> { id, gameId, isPrivate, code, players: Map<userId, state> }

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 200, { ok: true });
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const p = url.pathname;

  try {
    // ==================== HEALTH, DESKTOP APP LAUNCHER & RBX ASSET RESOLVER ====================
    if (p === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, {
        ok: true,
        version: SERVER_VERSION,
        onlineUsers: onlineUsers.size,
        activeRooms: rooms.size,
        hasServerGeminiKey: !!(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)
      });
    }

    if (p === '/api/desktop/status' && req.method === 'GET') {
      const localInstall = path.join(process.env.LOCALAPPDATA || '', 'LahmacunBlox', 'LahmacunBlox.exe');
      const rootExe = path.resolve(__dirname, '..', 'LahmacunBlox.exe');
      const installed = fs.existsSync(localInstall) || fs.existsSync(rootExe);
      return sendJson(res, 200, { ok: true, installed, version: SERVER_VERSION });
    }

    if (p === '/api/desktop/launch' && req.method === 'POST') {
      const ip = req.socket?.remoteAddress || '';
      if (ip !== '127.0.0.1' && ip !== '::1' && ip !== '::ffff:127.0.0.1') {
        return sendJson(res, 403, { ok: false });
      }
      const { protoUrl, isStudio } = await readBody(req);
      const exeName = isStudio ? 'LahmacunStudio.exe' : 'LahmacunBlox.exe';
      const localInstall = path.join(process.env.LOCALAPPDATA || '', 'LahmacunBlox', exeName);
      const rootExe = path.resolve(__dirname, '..', exeName);
      const targetExe = fs.existsSync(localInstall) ? localInstall : (fs.existsSync(rootExe) ? rootExe : null);
      if (!targetExe) return sendJson(res, 404, { ok: false, installed: false });
      const safeProto = String(protoUrl || (isStudio ? 'lahmacunstudio://open' : 'lahmacunblox://play')).slice(0, 220);
      const { spawn } = require('node:child_process');
      const args = isStudio ? ['--studio', safeProto] : [safeProto];
      const child = spawn(targetExe, args, { detached: true, stdio: 'ignore' });
      child.unref();
      return sendJson(res, 200, { ok: true, launched: true });
    }

    if (p === '/api/rbx/thumbs' && req.method === 'GET') {
      const rawIds = String(url.searchParams.get('ids') || '').split(',').map(s => s.replace(/\D/g, '')).filter(Boolean).slice(0, 80);
      if (!rawIds.length) return sendJson(res, 200, { ok: true, map: {} });
      const result = {};
      const missing = [];
      for (const id of rawIds) {
        if (rbxThumbCache.has(id)) result[id] = rbxThumbCache.get(id);
        else missing.push(id);
      }
      if (missing.length > 0) {
        try {
          const tr = await fetch(`https://thumbnails.roblox.com/v1/assets?assetIds=${missing.join(',')}&size=420x420&format=Png&isCircular=false`);
          const tj = await tr.json();
          for (const item of (tj?.data || [])) {
            if (item?.targetId && item?.imageUrl) {
              rbxThumbCache.set(String(item.targetId), item.imageUrl);
              result[String(item.targetId)] = item.imageUrl;
            }
          }
        } catch (_) {}
      }
      return sendJson(res, 200, { ok: true, map: result });
    }

    // ==================== OFFICIAL GEMINI 4 INTERACTIONS API ENDPOINT ====================
    if (p === '/api/ai/gemini' && req.method === 'POST') {
      const rawKey = String(req.headers['x-gemini-key'] || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '');
      const apiKey = rawKey.replace(/["'\s]/g, '');
      if (!apiKey) {
        return sendJson(res, 400, { ok: false, errorCode: 'MISSING_GEMINI_KEY', error: 'Gemini API anahtarı gerekli.' });
      }
      const { input, systemInstruction, previousInteractionId, model } = await readBody(req);
      const allowedModels = ['gemini-4-hydrogen', 'gemini-4-argon', 'gemini-4-neon', 'gemini-4-carbon', 'gemini-3.5-flash-lite'];
      const chosenModel = allowedModels.includes(model) ? model : 'gemini-4-hydrogen';

      const callInteractionsOnce = async (prevId) => {
        if (GoogleGenAI) {
          const ai = new GoogleGenAI({ apiKey });
          const reqParams = {
            model: chosenModel,
            input: String(input || '').slice(0, 10000)
          };
          if (systemInstruction) reqParams.system_instruction = String(systemInstruction).slice(0, 8000);
          if (prevId) reqParams.previous_interaction_id = String(prevId);

          const interaction = await ai.interactions.create(reqParams);
          return { id: interaction.id, text: interaction.output_text || '' };
        }
        const r = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
          method: 'POST',
          headers: {
            'x-goog-api-key': apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: chosenModel,
            system_instruction: systemInstruction ? String(systemInstruction).slice(0, 8000) : undefined,
            previous_interaction_id: prevId || undefined,
            input: String(input || '').slice(0, 10000)
          })
        });
        const data = await r.json();
        if (!r.ok) {
          const err = new Error(data?.error?.message || `HTTP ${r.status}`);
          err.status = r.status;
          throw err;
        }
        let outText = data.output_text || '';
        if (!outText && Array.isArray(data.steps)) {
          for (let i = data.steps.length - 1; i >= 0; i--) {
            if (data.steps[i].type === 'model_output' && Array.isArray(data.steps[i].content)) {
              outText = data.steps[i].content.filter(c => c.type === 'text').map(c => c.text).join('\n');
              if (outText) break;
            }
          }
        }
        return { id: data.id, text: outText };
      };

      try {
        let out;
        try {
          out = await callInteractionsOnce(previousInteractionId);
        } catch (firstErr) {
          if (previousInteractionId && /not found|invalid|previous_interaction/i.test(String(firstErr?.message || ''))) {
            out = await callInteractionsOnce(null);
          } else {
            throw firstErr;
          }
        }
        return sendJson(res, 200, { ok: true, id: out.id, model: chosenModel, text: out.text });
      } catch (err) {
        return sendJson(res, 200, { ok: false, error: String(err?.message || 'Gemini API hatası') });
      }
    }

    // ==================== UTIL: Zstd chunk decompression for .rbxl/.rbxm import ====================
    if (p === '/api/util/zstd' && req.method === 'POST') {
      const { b64 } = await readBody(req);
      try {
        const out = require('node:zlib').zstdDecompressSync(Buffer.from(String(b64 || ''), 'base64'));
        if (out.length > 64 * 1024 * 1024) return sendJson(res, 413, { ok: false });
        return sendJson(res, 200, { ok: true, b64: out.toString('base64') });
      } catch (_) { return sendJson(res, 400, { ok: false }); }
    }

    // ==================== AUTH API ====================
    if (p === '/api/auth/login' && req.method === 'POST') {
      const ip = req.socket?.remoteAddress || 'local';
      if (!checkLoginRateLimit(ip)) return sendJson(res, 429, { ok: false, errorKey: 'err_rate_limit' });
      const { username, password } = await readBody(req);
      const user = db.prepare('SELECT * FROM users WHERE username = ?').get(String(username || '').trim());
      if (!user) return sendJson(res, 401, { ok: false, errorKey: 'err_invalid_credentials' });
      if (user.banned) return sendJson(res, 403, { ok: false, errorKey: 'err_account_banned', reason: user.ban_reason });
      const checkHash = hashPassword(password || '', user.password_salt);
      if (checkHash !== user.password_hash) {
        return sendJson(res, 401, { ok: false, errorKey: 'err_invalid_credentials' });
      }
      const token = signToken({ uid: user.id, role: user.role, ts: Date.now() });
      return sendJson(res, 200, { ok: true, token, user: serializeUser(user, true) });
    }

    if (p === '/api/auth/signup' && req.method === 'POST') {
      const { username, password } = await readBody(req);
      const clean = String(username || '').trim();
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(clean)) return sendJson(res, 400, { ok: false, errorKey: 'err_username_format' });
      if (String(password || '').length < 4) return sendJson(res, 400, { ok: false, errorKey: 'err_password_short' });
      const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(clean);
      if (exists) return sendJson(res, 409, { ok: false, errorKey: 'err_username_taken' });

      const salt = crypto.randomBytes(16).toString('hex');
      const hash = hashPassword(password, salt);
      const now = new Date().toISOString();
      const defaultAv = JSON.stringify({
        name: clean, rigType: 'R15', headColor: '#f5cd30', torsoColor: '#2563eb',
        leftArmColor: '#f5cd30', rightArmColor: '#f5cd30', leftLegColor: '#1e293b', rightLegColor: '#1e293b',
        bodyScale: 'classic', hair: 'spiky', hat: 'visor', face: 'smile', shirt: 'gekky_core', shoes: 'sneaker',
        backItem: 'none', animPack: 'standard', trail: 'none', isFounder: false
      });
      const info = db.prepare(`
        INSERT INTO users (username, display_name, password_hash, password_salt, role, badges_json, gekky_coins, avatar_json, created_at)
        VALUES (?, ?, ?, ?, 'user', '["PLAYER"]', 600, ?, ?)
      `).run(clean, clean, hash, salt, defaultAv, now);
      db.prepare(`INSERT INTO transactions (user_id, type, amount, note, created_at) VALUES (?, 'welcome_bonus', 600, 'Welcome to Lahmacun Blox!', ?)`).run(info.lastInsertRowid, now);
      const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
      const token = signToken({ uid: user.id, role: user.role, ts: Date.now() });
      return sendJson(res, 200, { ok: true, token, user: serializeUser(user, true) });
    }

    if (p === '/api/auth/me' && req.method === 'GET') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { ok: false });
      return sendJson(res, 200, { ok: true, user: serializeUser(user, true) });
    }

    // ==================== AVATAR & PROFILE API ====================
    if (p === '/api/user/avatar' && req.method === 'PUT') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { ok: false });
      const { avatar, outfits, bio } = await readBody(req);
      if (avatar) {
        avatar.isFounder = user.role === 'admin';
        avatar.name = user.display_name;
        db.prepare('UPDATE users SET avatar_json = ? WHERE id = ?').run(JSON.stringify(avatar), user.id);
      }
      if (Array.isArray(outfits)) {
        db.prepare('UPDATE users SET outfits_json = ? WHERE id = ?').run(JSON.stringify(outfits.slice(0, 12)), user.id);
      }
      if (typeof bio === 'string') {
        db.prepare('UPDATE users SET bio = ? WHERE id = ?').run(bio.slice(0, 200), user.id);
      }
      const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
      return sendJson(res, 200, { ok: true, user: serializeUser(updated, true) });
    }

    // ==================== LAHMACUN COIN ECONOMY & MARKETPLACE ====================
    if (p === '/api/economy/buy' && req.method === 'POST') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { ok: false });
      const { itemId } = await readBody(req);
      const item = MARKET_ITEMS.find(x => x.id === itemId);
      if (!item) return sendJson(res, 404, { ok: false, errorKey: 'err_item_not_found' });
      if (item.founderOnly && user.role !== 'admin') return sendJson(res, 403, { ok: false, errorKey: 'err_founder_only' });

      const inv = JSON.parse(user.inventory_json || '[]');
      if (!inv.includes('ALL') && !inv.includes(item.id)) {
        if (user.gekky_coins < item.price) return sendJson(res, 400, { ok: false, errorKey: 'err_not_enough_coins' });
        inv.push(item.id);
        const now = new Date().toISOString();
        db.prepare('UPDATE users SET gekky_coins = gekky_coins - ?, inventory_json = ? WHERE id = ?').run(item.price, JSON.stringify(inv), user.id);
        db.prepare('INSERT INTO transactions (user_id, type, amount, item_id, note, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(user.id, 'shop_purchase', -item.price, item.id, `Purchased ${item.id}`, now);
      }
      const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
      return sendJson(res, 200, { ok: true, user: serializeUser(updated, true) });
    }

    if (p === '/api/economy/equip-gear' && req.method === 'POST') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { ok: false });
      const { gearId } = await readBody(req);
      const gears = JSON.parse(user.equipped_gears_json || '[]');
      const idx = gears.indexOf(gearId);
      if (idx >= 0) gears.splice(idx, 1);
      else gears.push(gearId);
      db.prepare('UPDATE users SET equipped_gears_json = ? WHERE id = ?').run(JSON.stringify(gears), user.id);
      const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
      return sendJson(res, 200, { ok: true, user: serializeUser(updated, true) });
    }

    if (p === '/api/economy/reward' && req.method === 'POST') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { ok: false });
      const { coins = 0, xp = 0, achievement = '', gameId = '' } = await readBody(req);
      // Anti-cheat server cap per reward event
      const safeCoins = Math.max(0, Math.min(150, Math.floor(Number(coins) || 0)));
      const safeXp = Math.max(0, Math.min(250, Math.floor(Number(xp) || 0)));
      const newXp = user.xp + safeXp;
      const newLevel = Math.max(user.level, 1 + Math.floor(newXp / 300));
      const achs = JSON.parse(user.achievements_json || '[]');
      if (achievement && !achs.includes(achievement)) achs.push(achievement);

      db.prepare('UPDATE users SET gekky_coins = gekky_coins + ?, xp = ?, level = ?, achievements_json = ? WHERE id = ?')
        .run(safeCoins, newXp, newLevel, JSON.stringify(achs), user.id);

      const now = new Date().toISOString();
      if (safeCoins > 0) {
        db.prepare('INSERT INTO transactions (user_id, type, amount, note, created_at) VALUES (?, ?, ?, ?, ?)').run(user.id, 'gameplay_reward', safeCoins, `Earned in ${gameId || 'Lahmacun Blox'}`, now);
        // Creator revenue share if playing a community Studio game!
        const gm = gameId ? db.prepare('SELECT * FROM games WHERE id = ?').get(gameId) : null;
        if (gm && gm.author_id && gm.author_id !== user.id) {
          const creatorCut = Math.max(1, Math.floor(safeCoins * 0.3));
          db.prepare('UPDATE users SET gekky_coins = gekky_coins + ? WHERE id = ?').run(creatorCut, gm.author_id);
          db.prepare('INSERT INTO transactions (user_id, counterparty_id, type, amount, note, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(gm.author_id, user.id, 'dev_payout', creatorCut, `Creator payout from ${gm.title}`, now);
        }
      }
      const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
      return sendJson(res, 200, { ok: true, user: serializeUser(updated, true) });
    }

    if (p === '/api/economy/transactions' && req.method === 'GET') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { ok: false });
      const rows = db.prepare('SELECT * FROM transactions WHERE user_id = ? ORDER BY id DESC LIMIT 40').all(user.id);
      const devTotal = db.prepare("SELECT COALESCE(SUM(amount), 0) AS s FROM transactions WHERE user_id = ? AND type = 'dev_payout'").get(user.id)?.s || 0;
      return sendJson(res, 200, { ok: true, transactions: rows, devEarnings: devTotal });
    }

    // ==================== GAMES DISCOVERY, STUDIO PUBLISH & SERVERS ====================
    if (p === '/api/games' && req.method === 'GET') {
      const rows = db.prepare('SELECT * FROM games WHERE removed = 0 ORDER BY featured DESC, plays DESC, updated_at DESC').all();
      const games = rows.map(r => {
        let activePlayers = 0;
        for (const rm of rooms.values()) if (rm.gameId === r.id) activePlayers += rm.players.size;
        return {
          id: r.id,
          title: r.title,
          description: r.description,
          category: r.category,
          authorId: r.author_id,
          authorName: r.author_name,
          plays: r.plays,
          likes: r.likes,
          dislikes: r.dislikes,
          favorites: r.favorites,
          activePlayers,
          isOfficial: !!r.is_official,
          createdAt: r.created_at,
          updatedAt: r.updated_at,
          world: JSON.parse(r.world_json)
        };
      });
      return sendJson(res, 200, { ok: true, games });
    }

    if (p === '/api/games/publish' && req.method === 'POST') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { ok: false });
      const { id, title, description, category, world } = await readBody(req);
      if (!world || !Array.isArray(world.parts)) return sendJson(res, 400, { ok: false, errorKey: 'err_invalid_world' });
      const now = new Date().toISOString();
      const gameId = id && !id.startsWith('builtin_') ? id : 'game_' + Date.now();
      const existing = db.prepare('SELECT * FROM games WHERE id = ?').get(gameId);

      world.meta = Object.assign({}, world.meta, {
        id: gameId,
        title: String(title || world.meta?.title || 'Untitled World').slice(0, 60),
        description: String(description || world.meta?.description || '').slice(0, 300),
        author: user.display_name
      });

      if (existing) {
        if (existing.author_id !== user.id && user.role !== 'admin') return sendJson(res, 403, { ok: false });
        db.prepare('UPDATE games SET title = ?, description = ?, category = ?, world_json = ?, updated_at = ? WHERE id = ?')
          .run(world.meta.title, world.meta.description, category || 'adventure', JSON.stringify(world), now, gameId);
      } else {
        db.prepare(`
          INSERT INTO games (id, title, description, category, author_id, author_name, world_json, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(gameId, world.meta.title, world.meta.description, category || 'adventure', user.id, user.display_name, JSON.stringify(world), now, now);
      }
      return sendJson(res, 200, { ok: true, gameId });
    }

    if (p === '/api/games/vote' && req.method === 'POST') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { ok: false });
      const { gameId, vote, favorite } = await readBody(req);
      const prev = db.prepare('SELECT * FROM game_votes WHERE user_id = ? AND game_id = ?').get(user.id, gameId);
      const v = vote !== undefined ? Number(vote) : (prev?.vote || 0);
      const f = favorite !== undefined ? (favorite ? 1 : 0) : (prev?.favorite || 0);
      db.prepare('INSERT OR REPLACE INTO game_votes (user_id, game_id, vote, favorite) VALUES (?, ?, ?, ?)').run(user.id, gameId, v, f);
      const likes = db.prepare('SELECT COUNT(*) AS c FROM game_votes WHERE game_id = ? AND vote = 1').get(gameId)?.c || 0;
      const dislikes = db.prepare('SELECT COUNT(*) AS c FROM game_votes WHERE game_id = ? AND vote = -1').get(gameId)?.c || 0;
      const favs = db.prepare('SELECT COUNT(*) AS c FROM game_votes WHERE game_id = ? AND favorite = 1').get(gameId)?.c || 0;
      db.prepare('UPDATE games SET likes = ?, dislikes = ?, favorites = ? WHERE id = ?').run(likes, dislikes, favs, gameId);
      return sendJson(res, 200, { ok: true, likes, dislikes, favorites: favs });
    }

    if (p === '/api/servers' && req.method === 'GET') {
      const gameId = url.searchParams.get('gameId') || '';
      const list = [];
      for (const rm of rooms.values()) {
        if ((!gameId || rm.gameId === gameId) && !rm.isPrivate) {
          list.push({
            id: rm.id,
            gameId: rm.gameId,
            playerCount: rm.players.size,
            players: Array.from(rm.players.values()).map(pl => pl.username)
          });
        }
      }
      return sendJson(res, 200, { ok: true, servers: list });
    }

    // ==================== SOCIAL: FRIENDS, DMS, GROUPS, REPORTS ====================
    if (p === '/api/social/overview' && req.method === 'GET') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { ok: false });
      const allUsers = db.prepare('SELECT * FROM users WHERE banned = 0 ORDER BY level DESC LIMIT 50').all().map(u => serializeUser(u, false));
      const rels = db.prepare('SELECT * FROM friends WHERE user_id = ? OR friend_id = ?').all(user.id, user.id);
      const groups = db.prepare('SELECT * FROM groups ORDER BY members_count DESC').all();
      const myGroupIds = db.prepare('SELECT group_id FROM group_members WHERE user_id = ?').all(user.id).map(x => x.group_id);
      const dms = db.prepare('SELECT * FROM messages WHERE (sender_id = ? OR receiver_id = ?) AND group_id = 0 ORDER BY id DESC LIMIT 50').all(user.id, user.id).reverse();
      const notifs = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 20').all(user.id);
      return sendJson(res, 200, { ok: true, users: allUsers, relations: rels, groups, myGroupIds, messages: dms, notifications: notifs });
    }

    if (p === '/api/social/friend' && req.method === 'POST') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { ok: false });
      const { targetId, targetUsername, action } = await readBody(req); // request | accept | block | remove
      let tid = Number(targetId);
      if (!tid && targetUsername) {
        const found = db.prepare('SELECT id FROM users WHERE username = ?').get(String(targetUsername).trim());
        if (!found) return sendJson(res, 404, { ok: false, errorKey: 'err_user_not_found' });
        tid = found.id;
      }
      if (!tid || tid === user.id) return sendJson(res, 400, { ok: false });
      const now = new Date().toISOString();
      if (action === 'remove') {
        db.prepare('DELETE FROM friends WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)').run(user.id, tid, tid, user.id);
      } else if (action === 'accept') {
        db.prepare("UPDATE friends SET status = 'accepted' WHERE user_id = ? AND friend_id = ?").run(tid, user.id);
        db.prepare('INSERT OR REPLACE INTO friends (user_id, friend_id, status, created_at) VALUES (?, ?, ?, ?)').run(user.id, tid, 'accepted', now);
        const peerSock = onlineUsers.get(tid);
        if (peerSock?.ws?.readyState === 1) {
          peerSock.ws.send(JSON.stringify({ type: 'social_event', kind: 'friend_accepted', fromUser: user.display_name }));
        }
      } else if (action === 'block') {
        db.prepare('INSERT OR REPLACE INTO friends (user_id, friend_id, status, created_at) VALUES (?, ?, ?, ?)').run(user.id, tid, 'blocked', now);
      } else {
        db.prepare('INSERT OR REPLACE INTO friends (user_id, friend_id, status, created_at) VALUES (?, ?, ?, ?)').run(user.id, tid, 'pending', now);
        db.prepare('INSERT INTO notifications (user_id, text, created_at) VALUES (?, ?, ?)').run(tid, `${user.display_name} sana arkadaşlık isteği gönderdi!`, now);
        const peerSock = onlineUsers.get(tid);
        if (peerSock?.ws?.readyState === 1) {
          peerSock.ws.send(JSON.stringify({ type: 'social_event', kind: 'friend_request', fromUser: user.display_name }));
        }
      }
      return sendJson(res, 200, { ok: true });
    }

    if (p === '/api/social/message' && req.method === 'POST') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { ok: false });
      const { receiverId = 0, groupId = 0, content } = await readBody(req);
      const filtered = sanitizeChat(content, user.id);
      if (!filtered.ok || !filtered.text) return sendJson(res, 400, { ok: false, errorKey: 'err_spam' });
      const now = new Date().toISOString();
      db.prepare('INSERT INTO messages (sender_id, sender_name, receiver_id, group_id, content, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(user.id, user.display_name, Number(receiverId) || 0, Number(groupId) || 0, filtered.text, now);
      const peerSock = onlineUsers.get(Number(receiverId));
      if (peerSock?.ws?.readyState === 1) {
        peerSock.ws.send(JSON.stringify({ type: 'social_event', kind: 'dm', fromUser: user.display_name, text: filtered.text }));
      }
      return sendJson(res, 200, { ok: true });
    }

    if (p === '/api/social/group' && req.method === 'POST') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { ok: false });
      const { action, name, description, groupId } = await readBody(req);
      const now = new Date().toISOString();
      if (action === 'create') {
        if (!name || String(name).trim().length < 3) return sendJson(res, 400, { ok: false });
        const info = db.prepare('INSERT INTO groups (name, description, owner_id, owner_name, members_count, created_at) VALUES (?, ?, ?, ?, 1, ?)')
          .run(String(name).trim().slice(0, 40), String(description || '').slice(0, 200), user.id, user.display_name, now);
        db.prepare('INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)').run(info.lastInsertRowid, user.id, 'owner');
      } else if (action === 'join' && groupId) {
        const exists = db.prepare('SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?').get(Number(groupId), user.id);
        if (!exists) {
          db.prepare('INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)').run(Number(groupId), user.id, 'member');
          db.prepare('UPDATE groups SET members_count = members_count + 1 WHERE id = ?').run(Number(groupId));
        }
      }
      const groupMsgs = groupId ? db.prepare('SELECT * FROM messages WHERE group_id = ? ORDER BY id DESC LIMIT 40').all(Number(groupId)).reverse() : [];
      return sendJson(res, 200, { ok: true, groupMessages: groupMsgs });
    }

    if (p === '/api/report' && req.method === 'POST') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { ok: false });
      const { targetType, targetId, reason } = await readBody(req);
      db.prepare('INSERT INTO reports (reporter_id, reporter_name, target_type, target_id, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(user.id, user.display_name, String(targetType || 'user'), String(targetId || ''), String(reason || '').slice(0, 240), new Date().toISOString());
      return sendJson(res, 200, { ok: true });
    }

    // ==================== VERIFIED ADMIN & MODERATION PANEL API ====================
    if (p.startsWith('/api/admin/')) {
      const admin = getAuthUser(req);
      if (!admin || (admin.role !== 'admin' && admin.role !== 'moderator')) {
        return sendJson(res, 403, { ok: false, errorKey: 'err_admin_only' });
      }

      if (p === '/api/admin/dashboard' && req.method === 'GET') {
        const users = db.prepare('SELECT id, username, display_name, role, gekky_coins, level, banned, ban_reason, warnings, created_at FROM users ORDER BY id ASC').all();
        const games = db.prepare('SELECT id, title, author_name, category, plays, likes, removed, created_at FROM games ORDER BY created_at DESC').all();
        const reports = db.prepare('SELECT * FROM reports ORDER BY id DESC LIMIT 50').all();
        const totalCoins = db.prepare('SELECT COALESCE(SUM(gekky_coins), 0) AS c FROM users').get()?.c || 0;
        const activeServerList = Array.from(rooms.values()).map(r => ({ id: r.id, gameId: r.gameId, isPrivate: r.isPrivate, players: r.players.size }));
        return sendJson(res, 200, {
          ok: true,
          stats: {
            totalUsers: users.length,
            onlineUsers: onlineUsers.size,
            totalGames: games.length,
            activeServers: rooms.size,
            totalEconomyCoins: totalCoins,
            openReports: reports.filter(r => r.status === 'open').length
          },
          users,
          games,
          reports,
          servers: activeServerList
        });
      }

      if (p === '/api/admin/action' && req.method === 'POST') {
        const { action, targetId, amount, reason } = await readBody(req);
        const now = new Date().toISOString();
        if (action === 'ban_user' && admin.role === 'admin') {
          if (Number(targetId) === admin.id) return sendJson(res, 400, { ok: false });
          db.prepare('UPDATE users SET banned = 1, ban_reason = ? WHERE id = ?').run(String(reason || 'Terms violation'), Number(targetId));
        } else if (action === 'unban_user' && admin.role === 'admin') {
          db.prepare('UPDATE users SET banned = 0, ban_reason = "" WHERE id = ?').run(Number(targetId));
        } else if (action === 'warn_user') {
          db.prepare('UPDATE users SET warnings = warnings + 1 WHERE id = ?').run(Number(targetId));
          db.prepare('INSERT INTO notifications (user_id, text, created_at) VALUES (?, ?, ?)').run(Number(targetId), `Moderator Warning: ${reason || 'Please follow community rules.'}`, now);
        } else if (action === 'grant_coins' && admin.role === 'admin') {
          const delta = Math.floor(Number(amount) || 0);
          db.prepare('UPDATE users SET gekky_coins = MAX(0, gekky_coins + ?) WHERE id = ?').run(delta, Number(targetId));
          db.prepare('INSERT INTO transactions (user_id, type, amount, note, created_at) VALUES (?, ?, ?, ?, ?)').run(Number(targetId), 'admin_adjustment', delta, reason || 'Admin grant', now);
        } else if (action === 'remove_game') {
          db.prepare('UPDATE games SET removed = 1 WHERE id = ?').run(String(targetId));
        } else if (action === 'restore_game') {
          db.prepare('UPDATE games SET removed = 0 WHERE id = ?').run(String(targetId));
        } else if (action === 'resolve_report') {
          db.prepare("UPDATE reports SET status = 'resolved' WHERE id = ?").run(Number(targetId));
        }
        return sendJson(res, 200, { ok: true });
      }
    }

    // ==================== STATIC WEB ASSETS FALLBACK ====================
    let relPath = p === '/' ? 'index.html' : p.replace(/^\/+/, '');
    const fullPath = path.resolve(WEB_ROOT, relPath);
    if (fullPath.startsWith(WEB_ROOT) && fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      const ext = path.extname(fullPath).toLowerCase();
      const mimes = {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.js': 'application/javascript; charset=utf-8',
        '.json': 'application/json; charset=utf-8',
        '.ico': 'image/x-icon',
        '.png': 'image/png'
      };
      res.writeHead(200, { 'Content-Type': mimes[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
      return;
    }

    sendJson(res, 404, { ok: false, error: 'Bulunamadı' });
  } catch (err) {
    console.error('[Server Error]', err);
    sendJson(res, 500, { ok: false, error: 'Sunucu işlemi tamamlanamadı.' });
  }
});

// ==================== REAL-TIME WEBSOCKET MULTIPLAYER & STUDIO TEAM-CREATE ====================
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 64 * 1024 });

function broadcastRoom(roomId, msgObj, excludeUid = null) {
  const rm = rooms.get(roomId);
  if (!rm) return;
  const payload = JSON.stringify(msgObj);
  for (const [uid, pl] of rm.players.entries()) {
    if (uid !== excludeUid && pl.ws.readyState === 1) {
      pl.ws.send(payload);
    }
  }
}

wss.on('connection', (ws) => {
  let myUser = null;
  let myRoomId = null;

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(String(raw));
      if (msg.type === 'auth') {
        const decoded = verifyToken(msg.token);
        if (!decoded?.uid) return;
        const u = db.prepare('SELECT * FROM users WHERE id = ?').get(decoded.uid);
        if (!u || u.banned) return;
        myUser = u;
        onlineUsers.set(u.id, { ws, username: u.display_name, roomId: null, gameId: null });
        ws.send(JSON.stringify({ type: 'auth_ok', userId: u.id }));
      } else if (msg.type === 'join_room' && myUser) {
        if (myRoomId) leaveCurrentRoom();
        const gameId = String(msg.gameId || 'builtin_tutorial');
        const gameTitle = String(msg.gameTitle || '').slice(0, 50);
        const isPrivate = !!msg.isPrivate;
        const roomId = msg.roomId || (isPrivate ? `vip_${Math.random().toString(36).slice(2, 8).toUpperCase()}` : `pub_${gameId}_1`);

        if (!rooms.has(roomId)) {
          rooms.set(roomId, { id: roomId, gameId, isPrivate, players: new Map() });
        }
        const rm = rooms.get(roomId);
        myRoomId = roomId;
        const playerState = {
          ws,
          userId: myUser.id,
          username: myUser.display_name,
          role: myUser.role,
          avatar: JSON.parse(myUser.avatar_json || '{}'),
          pos: [0, 5, 0],
          rotY: 0,
          speed: 0,
          onGround: true
        };
        rm.players.set(myUser.id, playerState);
        onlineUsers.set(myUser.id, { ws, username: myUser.display_name, roomId, gameId, gameTitle });

        db.prepare('UPDATE games SET plays = plays + 1 WHERE id = ?').run(gameId);

        // Send current peers + ONLY this specific game's recent chat history!
        const peers = [];
        for (const [uid, pl] of rm.players.entries()) {
          if (uid !== myUser.id) {
            peers.push({ userId: pl.userId, username: pl.username, role: pl.role, avatar: pl.avatar, pos: pl.pos, rotY: pl.rotY });
          }
        }
        const recentChats = db.prepare('SELECT user_id AS userId, sender_name AS sender, role, content AS text FROM game_chats WHERE game_id = ? ORDER BY id DESC LIMIT 25').all(gameId).reverse();
        ws.send(JSON.stringify({ type: 'room_joined', roomId, gameId, isPrivate, peers, recentChats }));
        broadcastRoom(roomId, {
          type: 'peer_joined',
          peer: { userId: myUser.id, username: myUser.display_name, role: myUser.role, avatar: playerState.avatar, pos: [0, 5, 0], rotY: 0 }
        }, myUser.id);
      } else if (msg.type === 'state' && myUser && myRoomId) {
        const rm = rooms.get(myRoomId);
        const pl = rm?.players.get(myUser.id);
        if (pl) {
          pl.pos = msg.pos || pl.pos;
          pl.rotY = msg.rotY || 0;
          pl.speed = msg.speed || 0;
          pl.onGround = msg.onGround !== false;
          pl.tool = msg.tool || null;
          broadcastRoom(myRoomId, {
            type: 'peer_state',
            userId: myUser.id,
            pos: pl.pos,
            rotY: pl.rotY,
            speed: pl.speed,
            onGround: pl.onGround,
            tool: pl.tool
          }, myUser.id);
        }
      } else if (msg.type === 'leave_room' && myUser) {
        leaveCurrentRoom();
        onlineUsers.set(myUser.id, { ws, username: myUser.display_name, roomId: null, gameId: null, gameTitle: '' });
      } else if (msg.type === 'chat' && myUser && myRoomId) {
        const rm = rooms.get(myRoomId);
        const clean = sanitizeChat(msg.text, myUser.id);
        if (rm && clean.ok && clean.text) {
          db.prepare('INSERT INTO game_chats (game_id, user_id, sender_name, role, content, created_at) VALUES (?, ?, ?, ?, ?, ?)')
            .run(rm.gameId, myUser.id, myUser.display_name, myUser.role, clean.text, new Date().toISOString());
          // Exclude sender (myUser.id) so chat NEVER echoes twice on sender!
          broadcastRoom(myRoomId, {
            type: 'room_chat',
            gameId: rm.gameId,
            clientId: msg.clientId || '',
            userId: myUser.id,
            sender: myUser.display_name,
            role: myUser.role,
            text: clean.text
          }, myUser.id);
        }
      } else if (msg.type === 'studio_op' && myUser && myRoomId) {
        // Real-time Team Create part sync!
        broadcastRoom(myRoomId, { type: 'studio_op', userId: myUser.id, op: msg.op }, myUser.id);
      }
    } catch (_) {}
  });

  function leaveCurrentRoom() {
    if (myRoomId && myUser) {
      const rm = rooms.get(myRoomId);
      if (rm) {
        rm.players.delete(myUser.id);
        broadcastRoom(myRoomId, { type: 'peer_left', userId: myUser.id }, myUser.id);
        if (rm.players.size === 0) rooms.delete(myRoomId);
      }
      myRoomId = null;
    }
  }

  ws.on('close', () => {
    leaveCurrentRoom();
    if (myUser) onlineUsers.delete(myUser.id);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[LAHMACUN BLOX SERVER] Running on http://localhost:${PORT} (SQLite + WebSocket Multiplayer Ready)`);
});
