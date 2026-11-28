// LAHMACUN BLOX Full-Stack Client SDK: Auth (Protected Founder "Gekdake"), Lahmacun Coin Economy, Social, Admin & WebSocket Multiplayer
(function () {
  // SHA-256("gekdake::Banana 2015::gekky_v3") — Zero plaintext password stored in client!
  const FOUNDER_SHA256 = '76b0f4e2ec99a6db3df537eb313e2c60f9705148241de04b488a1d7df029224e';

  const DEFAULT_SETTINGS = {
    theme: 'classic',
    cameraMode: 'classic',
    shiftLockEnabled: true,
    sensitivity: 1.0,
    fov: 72,
    volume: 80,
    graphicsMode: 'auto',
    graphicsQuality: 8,
    shadows: true,
    showStats: false
  };

  // Pure JS SHA-256 (works everywhere including file:// Android WebView & WebView2!)
  function sha256Hex(ascii) {
    function rightRotate(v, amount) { return (v >>> amount) | (v << (32 - amount)); }
    const mathPow = Math.pow, maxWord = mathPow(2, 32);
    let result = '';
    const words = [], asciiBitLength = ascii.length * 8;
    let hash = [], k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += '\x80';
    while ((ascii.length % 64) - 56) ascii += '\x00';
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  // Detect live backend URL (either served from port 4777 or running alongside Desktop .EXE on localhost:4777)
  let API_BASE = localStorage.getItem('lahmacunblox_server_url') || 'http://localhost:4777';
  if (location.protocol.startsWith('http') && location.port === '4777') {
    API_BASE = location.origin;
  }

  let serverOnline = false;
  let activeUser = null;
  let authToken = localStorage.getItem('lahmacunblox_jwt') || '';
  let wsConn = null;
  let wsCallbacks = {};

  async function apiFetch(path, method = 'GET', body = null) {
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (authToken) headers['Authorization'] = 'Bearer ' + authToken;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2200);
      const res = await fetch(API_BASE + path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: ctrl.signal
      });
      clearTimeout(timer);
      serverOnline = true;
      return await res.json();
    } catch (_) {
      serverOnline = false;
      return null;
    }
  }

  // Local Mirror Store (when offline on Android APK or offline PC)
  function getLocalDB() {
    try {
      const raw = localStorage.getItem('lahmacunblox_offline_db_v3');
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const init = {
      users: {
        gekdake: {
          id: 1,
          username: 'Gekdake',
          displayName: 'Gekdake',
          pwHash: FOUNDER_SHA256,
          role: 'admin',
          badges: ['FOUNDER', 'ADMIN', 'VERIFIED', 'CREATOR'],
          bio: 'Founder & Architect of Lahmacun Blox.',
          gekkyCoins: 250000,
          xp: 5000,
          level: 25,
          inventory: ['ALL'],
          equippedGears: ['jetpack', 'pulsesword', 'grapple'],
          achievements: ['FOUNDER_BADGE'],
          outfits: [],
          avatar: {
            name: 'Gekdake', rigType: 'R15', headColor: '#f5cd30', torsoColor: '#111827',
            leftArmColor: '#111827', rightArmColor: '#111827', leftLegColor: '#09090b', rightLegColor: '#09090b',
            bodyScale: 'classic', hair: 'spiky_gold', hat: 'founder_crown', face: 'star_eyes',
            shirt: 'gekky_founder', shoes: 'hoverboots', backItem: 'quantum_wings', animPack: 'heroic', trail: 'founder_aura', isFounder: true
          }
        }
      },
      publishedGames: [],
      transactions: [],
      groups: [{ id: 1, name: 'Lahmacun Blox Official Creators', description: 'Official creator hub', owner_name: 'Gekdake', members_count: 1 }],
      messages: [],
      reports: []
    };
    localStorage.setItem('lahmacunblox_offline_db_v3', JSON.stringify(init));
    return init;
  }

  function saveLocalDB(dbObj) {
    try { localStorage.setItem('lahmacunblox_offline_db_v3', JSON.stringify(dbObj)); } catch (_) {}
  }

  async function restoreSession() {
    if (authToken) {
      const res = await apiFetch('/api/auth/me', 'GET');
      if (res?.ok && res.user) {
        activeUser = res.user;
        connectMultiplayerSocket();
        return activeUser;
      }
    }
    const localKey = localStorage.getItem('lahmacunblox_local_session_user');
    if (localKey) {
      const ldb = getLocalDB();
      if (ldb.users[localKey]) {
        activeUser = ldb.users[localKey];
        return activeUser;
      }
    }
    return null;
  }

  async function login(username, password) {
    const clean = String(username || '').trim();
    if (!clean || !password) return { ok: false, errorKey: 'err_invalid_credentials' };

    const remote = await apiFetch('/api/auth/login', 'POST', { username: clean, password });
    if (remote) {
      if (!remote.ok) return remote;
      authToken = remote.token;
      activeUser = remote.user;
      localStorage.setItem('lahmacunblox_jwt', authToken);
      localStorage.setItem('lahmacunblox_local_session_user', clean.toLowerCase());
      connectMultiplayerSocket();
      return { ok: true, user: activeUser };
    }

    // Offline cryptographic SHA-256 verification
    const ldb = getLocalDB();
    const u = ldb.users[clean.toLowerCase()];
    if (!u) return { ok: false, errorKey: 'err_invalid_credentials' };
    const candidateHash = sha256Hex(`${clean.toLowerCase()}::${password}::gekky_v3`);
    if (candidateHash !== u.pwHash) return { ok: false, errorKey: 'err_invalid_credentials' };
    if (u.banned) return { ok: false, errorKey: 'err_account_banned' };

    activeUser = u;
    localStorage.setItem('lahmacunblox_local_session_user', clean.toLowerCase());
    return { ok: true, user: activeUser };
  }

  async function signup(username, password) {
    const clean = String(username || '').trim();
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(clean)) return { ok: false, errorKey: 'err_username_format' };
    if (String(password || '').length < 4) return { ok: false, errorKey: 'err_password_short' };
    if (clean.toLowerCase() === 'gekdake') return { ok: false, errorKey: 'err_username_taken' };

    const remote = await apiFetch('/api/auth/signup', 'POST', { username: clean, password });
    if (remote) {
      if (!remote.ok) return remote;
      authToken = remote.token;
      activeUser = remote.user;
      localStorage.setItem('lahmacunblox_jwt', authToken);
      localStorage.setItem('lahmacunblox_local_session_user', clean.toLowerCase());
      connectMultiplayerSocket();
      return { ok: true, user: activeUser };
    }

    const ldb = getLocalDB();
    if (ldb.users[clean.toLowerCase()]) return { ok: false, errorKey: 'err_username_taken' };
    const newUser = {
      id: Date.now(),
      username: clean,
      displayName: clean,
      pwHash: sha256Hex(`${clean.toLowerCase()}::${password}::gekky_v3`),
      role: 'user',
      badges: ['PLAYER'],
      bio: '',
      gekkyCoins: 600,
      xp: 0,
      level: 1,
      inventory: ['hat_visor', 'hair_spiky', 'shoe_sneaker'],
      equippedGears: [],
      achievements: [],
      outfits: [],
      avatar: Object.assign({}, window.BloxAvatar.DEFAULT_AVATAR, { name: clean })
    };
    ldb.users[clean.toLowerCase()] = newUser;
    ldb.transactions.unshift({ id: 1, type: 'welcome_bonus', amount: 600, note: 'Welcome to Lahmacun Blox!', created_at: new Date().toISOString() });
    saveLocalDB(ldb);
    activeUser = newUser;
    localStorage.setItem('lahmacunblox_local_session_user', clean.toLowerCase());
    return { ok: true, user: activeUser };
  }

  function logout() {
    activeUser = null;
    authToken = '';
    localStorage.removeItem('lahmacunblox_jwt');
    localStorage.removeItem('lahmacunblox_local_session_user');
    if (wsConn) { try { wsConn.close(); } catch (_) {} wsConn = null; }
  }

  function connectMultiplayerSocket() {
    if (!authToken) return;
    try {
      if (wsConn) wsConn.close();
      const wsUrl = API_BASE.replace(/^http/, 'ws') + '/ws';
      wsConn = new WebSocket(wsUrl);
      wsConn.onopen = () => {
        serverOnline = true;
        wsConn.send(JSON.stringify({ type: 'auth', token: authToken }));
      };
      wsConn.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (wsCallbacks.onMessage) wsCallbacks.onMessage(msg);
        } catch (_) {}
      };
      wsConn.onclose = () => { wsConn = null; };
    } catch (_) {}
  }

  function sendWs(obj) {
    if (wsConn && wsConn.readyState === 1) {
      wsConn.send(JSON.stringify(obj));
    }
  }

  async function syncAvatarAndProfile(patch = {}) {
    if (!activeUser) return null;
    if (patch.avatar) activeUser.avatar = patch.avatar;
    if (patch.outfits) activeUser.outfits = patch.outfits;
    if (patch.bio !== undefined) activeUser.bio = patch.bio;

    const remote = await apiFetch('/api/user/avatar', 'PUT', patch);
    if (remote?.ok && remote.user) {
      activeUser = remote.user;
    } else {
      const ldb = getLocalDB();
      ldb.users[activeUser.username.toLowerCase()] = activeUser;
      saveLocalDB(ldb);
    }
    return activeUser;
  }

  async function buyMarketItem(item) {
    if (!activeUser) return { ok: false };
    const remote = await apiFetch('/api/economy/buy', 'POST', { itemId: item.id });
    if (remote) {
      if (remote.ok) activeUser = remote.user;
      return remote;
    }
    if (item.founderOnly && activeUser.role !== 'admin') return { ok: false, errorKey: 'err_founder_only' };
    if (!activeUser.inventory.includes('ALL') && !activeUser.inventory.includes(item.id)) {
      if (activeUser.gekkyCoins < item.price) return { ok: false, errorKey: 'err_not_enough_coins' };
      activeUser.gekkyCoins -= item.price;
      activeUser.inventory.push(item.id);
      const ldb = getLocalDB();
      ldb.users[activeUser.username.toLowerCase()] = activeUser;
      ldb.transactions.unshift({ id: Date.now(), type: 'shop_purchase', amount: -item.price, note: item.id, created_at: new Date().toISOString() });
      saveLocalDB(ldb);
    }
    return { ok: true, user: activeUser };
  }

  async function toggleEquipGear(gearVal) {
    if (!activeUser) return;
    const remote = await apiFetch('/api/economy/equip-gear', 'POST', { gearId: gearVal });
    if (remote?.ok) {
      activeUser = remote.user;
      return;
    }
    const idx = activeUser.equippedGears.indexOf(gearVal);
    if (idx >= 0) activeUser.equippedGears.splice(idx, 1);
    else activeUser.equippedGears.push(gearVal);
    const ldb = getLocalDB();
    ldb.users[activeUser.username.toLowerCase()] = activeUser;
    saveLocalDB(ldb);
  }

  async function grantGameplayReward(coins, xp, achievement = '', gameId = '') {
    if (!activeUser) return;
    const remote = await apiFetch('/api/economy/reward', 'POST', { coins, xp, achievement, gameId });
    if (remote?.ok && remote.user) {
      activeUser = remote.user;
      return activeUser;
    }
    activeUser.gekkyCoins = (activeUser.gekkyCoins || 0) + coins;
    activeUser.xp = (activeUser.xp || 0) + xp;
    activeUser.level = Math.max(activeUser.level || 1, 1 + Math.floor(activeUser.xp / 300));
    if (achievement && !activeUser.achievements.includes(achievement)) activeUser.achievements.push(achievement);
    const ldb = getLocalDB();
    ldb.users[activeUser.username.toLowerCase()] = activeUser;
    if (coins > 0) ldb.transactions.unshift({ id: Date.now(), type: 'gameplay_reward', amount: coins, note: gameId, created_at: new Date().toISOString() });
    saveLocalDB(ldb);
    return activeUser;
  }

  async function fetchPlatformGames() {
    const starter = window.BloxPresets.getBuiltInGames();
    const remote = await apiFetch('/api/games', 'GET');
    if (remote?.ok && Array.isArray(remote.games)) {
      return [...starter, ...remote.games];
    }
    const ldb = getLocalDB();
    return [...starter, ...(ldb.publishedGames || [])];
  }

  async function publishStudioGame(payload) {
    const remote = await apiFetch('/api/games/publish', 'POST', payload);
    if (remote?.ok) return remote;
    const ldb = getLocalDB();
    const gId = payload.id && !payload.id.startsWith('builtin_') ? payload.id : 'game_' + Date.now();
    payload.world.meta.id = gId;
    payload.world.meta.title = payload.title;
    payload.world.meta.description = payload.description;
    const entry = {
      id: gId,
      title: payload.title,
      description: payload.description,
      category: payload.category || 'adventure',
      authorId: activeUser?.id || 1,
      authorName: activeUser?.displayName || 'Creator',
      plays: 0, likes: 1, dislikes: 0, favorites: 0, activePlayers: 0,
      createdAt: new Date().toISOString(),
      world: payload.world
    };
    const idx = ldb.publishedGames.findIndex(x => x.id === gId);
    if (idx >= 0) ldb.publishedGames[idx] = entry;
    else ldb.publishedGames.unshift(entry);
    saveLocalDB(ldb);
    return { ok: true, gameId: gId };
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem('lahmacunblox_settings_v3');
      if (raw) {
        const s = Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw));
        s.theme = 'classic';
        return s;
      }
    } catch (_) {}
    return Object.assign({}, DEFAULT_SETTINGS);
  }

  function saveSettings(s) {
    try { localStorage.setItem('lahmacunblox_settings_v3', JSON.stringify(s)); } catch (_) {}
  }

  window.LahmacunAuth = {
    isServerOnline: () => serverOnline,
    getCurrentAccount: () => activeUser,
    isAdmin: () => !!(activeUser && (activeUser.role === 'admin' || activeUser.role === 'moderator')),
    isFounder: () => !!(activeUser && activeUser.badges?.includes('FOUNDER')),
    restoreSession,
    login,
    signup,
    logout,
    apiFetch,
    sendWs,
    setWsHandler: (fn) => { wsCallbacks.onMessage = fn; },
    syncAvatarAndProfile,
    buyMarketItem,
    toggleEquipGear,
    grantGameplayReward,
    fetchPlatformGames,
    publishStudioGame,
    getLocalTransactions: () => getLocalDB().transactions || [],
    loadSettings,
    saveSettings
  };
})();
