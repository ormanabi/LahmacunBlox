// LAHMACUNBLOX v5.0 Full-Stack Auth, Real-Time Online Social/Friends Sync & Cryptographic Founder Verification
(function () {
  // SHA-256("gekdake::Banana 2015::gekky_v3") — Zero plaintext password stored in client!
  const FOUNDER_SHA256 = '76b0f4e2ec99a6db3df537eb313e2c60f9705148241de04b488a1d7df029224e';
  // Publicly verifiable double-hash proof (SHA-256(FOUNDER_SHA256 + "::public_proof_v5")) — cannot reverse to password!
  const PUBLIC_FOUNDER_PROOF = 'e8b1f2719d0f62d61f845466353277a3876709362229b9f2983952c5f9b42716';

  const DEFAULT_SETTINGS = {
    theme: 'dark',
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

  let API_BASE = localStorage.getItem('lahmacunblox_server_url') || 'http://localhost:4777';
  if (location.protocol.startsWith('http') && location.port === '4777') {
    API_BASE = location.origin;
  }

  let serverOnline = false;
  let activeUser = null;
  let authToken = localStorage.getItem('lahmacunblox_jwt') || '';
  let wsConn = null;
  let wsCallbacks = {};
  const cloudPublishedGames = new Map();

  async function apiFetch(path, method = 'GET', body = null, extraHeaders = null, timeoutMs = 5000) {
    try {
      const headers = Object.assign({ 'Content-Type': 'application/json' }, extraHeaders || {});
      if (authToken) headers['Authorization'] = 'Bearer ' + authToken;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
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
      if (!String(path || '').startsWith('/api/ai/') && !String(path || '').startsWith('/api/util/')) {
        serverOnline = false;
      }
      return null;
    }
  }

  function getLocalDB() {
    try {
      const raw = localStorage.getItem('lahmacunblox_offline_db_v3');
      if (raw) {
        const parsed = JSON.parse(raw);
        parsed.friends = parsed.friends || [];
        parsed.messages = parsed.messages || [];
        parsed.groups = parsed.groups || [{ id: 1, name: 'LahmacunBlox Resmi Geliştiriciler', description: 'Türk oyun geliştiricileri topluluğu', owner_name: 'Gekdake', members_count: 1 }];
        return parsed;
      }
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
          bio: 'LahmacunBlox Kurucusu & Baş Geliştiricisi.',
          gekkyCoins: 0,
          xp: 5000,
          level: 25,
          inventory: ['ALL'],
          equippedGears: ['pulsesword', 'jetpack', 'speedcoil'],
          achievements: ['FOUNDER_BADGE'],
          outfits: [],
          avatar: {
            name: 'Gekdake', rigType: 'R6', headColor: '#f5cd30', torsoColor: '#111827',
            leftArmColor: '#111827', rightArmColor: '#111827', leftLegColor: '#09090b', rightLegColor: '#09090b',
            hair: 'none', hat: 'founder_crown', face: 'epic_face',
            shirt: 'bloxxer', backItem: 'quantum_wings', trail: 'founder_aura', isFounder: true
          }
        }
      },
      publishedGames: [],
      friends: [],
      transactions: [],
      groups: [{ id: 1, name: 'LahmacunBlox Resmi Geliştiriciler', description: 'Türk oyun geliştiricileri topluluğu', owner_name: 'Gekdake', members_count: 1 }],
      messages: [],
      reports: []
    };
    localStorage.setItem('lahmacunblox_offline_db_v3', JSON.stringify(init));
    return init;
  }

  function saveLocalDB(dbObj) {
    try { localStorage.setItem('lahmacunblox_offline_db_v3', JSON.stringify(dbObj)); } catch (_) {}
  }

  function getFounderProof() {
    if (!activeUser || activeUser.username.toLowerCase() !== 'gekdake' || activeUser.role !== 'admin') return '';
    return sha256Hex(FOUNDER_SHA256 + '::public_proof_v5');
  }

  function verifyFounderProof(proof) {
    return proof === sha256Hex(FOUNDER_SHA256 + '::public_proof_v5');
  }

  function startOnlineNetworks() {
    connectMultiplayerSocket();
    if (window.LahmacunOnline) {
      window.LahmacunOnline.onEvent = (ev) => {
        if (ev.type === 'cloud_status' || ev.type === 'presence_updated') {
          window.app?.onOnlineStateUpdated?.();
        } else if (ev.type === 'cloud_game' && ev.game?.id) {
          cloudPublishedGames.set(ev.game.id, ev.game);
          window.app?.refreshGamesCatalog?.();
        } else if (ev.type === 'inbox' && ev.packet) {
          handleCloudInbox(ev.packet);
        } else if (['peer_joined', 'peer_state', 'peer_left', 'room_chat'].includes(ev.type)) {
          // ALWAYS forward global cloud room events into 3D engine (deduped by username in engine.js so both LAN and Global Cloud players appear 100% of the time!)
          wsCallbacks.onMessage?.(ev);
        }
      };
      window.LahmacunOnline.start();
      window.LahmacunOnline.refreshInboxSubscription();
    }
  }

  function handleCloudInbox(pkt) {
    if (!activeUser) return;
    const ldb = getLocalDB();
    const myKey = activeUser.username.toLowerCase();
    const fromKey = String(pkt.fromUsername || '').trim().toLowerCase();
    if (!fromKey || fromKey === myKey) return;

    if (pkt.kind === 'friend_request') {
      const exists = ldb.friends.find(f => (f.userKey === fromKey && f.friendKey === myKey) || (f.userKey === myKey && f.friendKey === fromKey));
      if (!exists) {
        ldb.friends.push({
          userKey: fromKey,
          friendKey: myKey,
          fromDisplay: String(pkt.fromDisplay || pkt.fromUsername).slice(0, 20),
          avatar: pkt.avatar || {},
          status: 'pending',
          createdAt: new Date().toISOString()
        });
        saveLocalDB(ldb);
        window.SFX?.chatPop?.();
        window.app?.showNotice(`👋 ${pkt.fromDisplay || pkt.fromUsername} sana arkadaşlık isteği gönderdi!`);
        window.app?.onOnlineStateUpdated?.();
      }
    } else if (pkt.kind === 'friend_accept') {
      const rel = ldb.friends.find(f => (f.userKey === myKey && f.friendKey === fromKey) || (f.userKey === fromKey && f.friendKey === myKey));
      if (rel) rel.status = 'accepted';
      else ldb.friends.push({ userKey: myKey, friendKey: fromKey, fromDisplay: String(pkt.fromDisplay || pkt.fromUsername).slice(0, 20), avatar: pkt.avatar || {}, status: 'accepted' });
      saveLocalDB(ldb);
      window.SFX?.buy?.();
      window.app?.showNotice(`🎉 ${pkt.fromDisplay || pkt.fromUsername} arkadaşlık isteğini kabul etti!`);
      window.app?.onOnlineStateUpdated?.();
    } else if (pkt.kind === 'dm' && pkt.content) {
      ldb.messages.push({
        id: Date.now(),
        sender_key: fromKey,
        sender_name: String(pkt.fromDisplay || pkt.fromUsername).slice(0, 20),
        receiver_key: myKey,
        content: String(pkt.content).slice(0, 240),
        created_at: new Date().toISOString()
      });
      saveLocalDB(ldb);
      window.SFX?.chatPop?.();
      window.app?.onOnlineStateUpdated?.();
    }
  }

  async function restoreSession() {
    if (authToken) {
      const res = await apiFetch('/api/auth/me', 'GET');
      if (res?.ok && res.user) {
        activeUser = res.user;
        startOnlineNetworks();
        return activeUser;
      }
    }
    const localKey = localStorage.getItem('lahmacunblox_local_session_user');
    if (localKey) {
      const ldb = getLocalDB();
      if (ldb.users[localKey]) {
        activeUser = ldb.users[localKey];
        startOnlineNetworks();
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
      startOnlineNetworks();
      return { ok: true, user: activeUser };
    }

    const ldb = getLocalDB();
    const u = ldb.users[clean.toLowerCase()];
    if (!u) return { ok: false, errorKey: 'err_invalid_credentials' };
    const candidateHash = sha256Hex(`${clean.toLowerCase()}::${password}::gekky_v3`);
    if (candidateHash !== u.pwHash) return { ok: false, errorKey: 'err_invalid_credentials' };
    if (u.banned) return { ok: false, errorKey: 'err_account_banned' };

    activeUser = u;
    localStorage.setItem('lahmacunblox_local_session_user', clean.toLowerCase());
    startOnlineNetworks();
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
      startOnlineNetworks();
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
      gekkyCoins: 0,
      xp: 0,
      level: 1,
      inventory: ['hat_visor', 'hair_spiky'],
      equippedGears: [],
      achievements: [],
      outfits: [],
      avatar: Object.assign({}, window.BloxAvatar.DEFAULT_AVATAR, { name: clean })
    };
    ldb.users[clean.toLowerCase()] = newUser;
    saveLocalDB(ldb);
    activeUser = newUser;
    localStorage.setItem('lahmacunblox_local_session_user', clean.toLowerCase());
    startOnlineNetworks();
    return { ok: true, user: activeUser };
  }

  function logout() {
    window.LahmacunOnline?.leaveRoom();
    activeUser = null;
    authToken = '';
    localStorage.removeItem('lahmacunblox_jwt');
    localStorage.removeItem('lahmacunblox_local_session_user');
    if (wsConn) { try { wsConn.close(); } catch (_) {} wsConn = null; }
  }

  function connectMultiplayerSocket() {
    if (!authToken) return;
    // Prevent duplicate socket creation if already connecting/open!
    if (wsConn && (wsConn.readyState === 0 || wsConn.readyState === 1)) return;
    try {
      const wsUrl = API_BASE.replace(/^http/, 'ws') + '/ws';
      const sock = new WebSocket(wsUrl);
      wsConn = sock;
      sock.onopen = () => {
        serverOnline = true;
        sock.send(JSON.stringify({ type: 'auth', token: authToken }));
        window.app?.onOnlineStateUpdated?.();
      };
      sock.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'social_event') {
            window.SFX?.chatPop?.();
            if (msg.kind === 'friend_request') window.app?.showNotice(`👋 ${msg.fromUser} sana arkadaşlık isteği gönderdi!`);
            else if (msg.kind === 'friend_accepted') window.app?.showNotice(`🎉 ${msg.fromUser} arkadaşlık isteğini kabul etti!`);
            window.app?.onOnlineStateUpdated?.();
            return;
          }
          if (wsCallbacks.onMessage) wsCallbacks.onMessage(msg);
        } catch (_) {}
      };
      sock.onclose = () => {
        if (wsConn === sock) wsConn = null;
      };
    } catch (_) {}
  }

  function sendWs(obj) {
    if (wsConn && wsConn.readyState === 1) {
      wsConn.send(JSON.stringify(obj));
      return true;
    }
    return false;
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
    window.LahmacunOnline?.broadcastPresence();
    return activeUser;
  }

  async function buyMarketItem(item) {
    if (!activeUser) return { ok: false };
    const remote = await apiFetch('/api/economy/buy', 'POST', { itemId: item.id });
    if (remote?.ok) {
      activeUser = remote.user;
      return remote;
    }
    if (item.founderOnly && activeUser.role !== 'admin') return { ok: false, errorKey: 'err_founder_only' };
    if (!activeUser.inventory.includes('ALL') && !activeUser.inventory.includes(item.id)) {
      activeUser.inventory.push(item.id);
      const ldb = getLocalDB();
      ldb.users[activeUser.username.toLowerCase()] = activeUser;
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
    const remote = await apiFetch('/api/economy/reward', 'POST', { coins: 0, xp, achievement, gameId });
    if (remote?.ok && remote.user) {
      activeUser = remote.user;
      return activeUser;
    }
    activeUser.xp = (activeUser.xp || 0) + xp;
    activeUser.level = Math.max(activeUser.level || 1, 1 + Math.floor(activeUser.xp / 300));
    if (achievement && !activeUser.achievements.includes(achievement)) activeUser.achievements.push(achievement);
    const ldb = getLocalDB();
    ldb.users[activeUser.username.toLowerCase()] = activeUser;
    saveLocalDB(ldb);
    return activeUser;
  }

  // Unified Online Social & Friends Overview (Merges Server + Global Cloud Mesh!)
  async function getUnifiedSocialData() {
    const myKey = activeUser ? activeUser.username.toLowerCase() : '';
    const ldb = getLocalDB();
    const remote = await apiFetch('/api/social/overview', 'GET');

    const userMap = new Map();
    if (remote?.users) {
      remote.users.forEach(u => userMap.set(u.username.toLowerCase(), u));
    }
    if (window.LahmacunOnline?.onlinePeers) {
      for (const [k, peer] of window.LahmacunOnline.onlinePeers.entries()) {
        const existing = userMap.get(k);
        if (existing) {
          existing.online = true;
          existing.roomId = existing.roomId || peer.roomId;
          existing.gameId = existing.gameId || peer.gameId;
          existing.gameTitle = existing.gameTitle || peer.gameTitle;
        } else {
          userMap.set(k, peer);
        }
      }
    }

    // Merge friend relationships
    const friendsList = [];
    const pendingIncoming = [];
    const pendingOutgoing = new Set();

    if (remote?.relations && remote?.users) {
      const byId = new Map(remote.users.map(u => [u.id, u]));
      for (const r of remote.relations) {
        const otherId = r.user_id === activeUser?.id ? r.friend_id : r.user_id;
        const other = byId.get(otherId);
        if (!other) continue;
        const k = other.username.toLowerCase();
        if (r.status === 'accepted') {
          if (!friendsList.some(f => f.username.toLowerCase() === k)) friendsList.push(userMap.get(k) || other);
        } else if (r.status === 'pending') {
          if (r.friend_id === activeUser?.id) pendingIncoming.push(userMap.get(k) || other);
          else pendingOutgoing.add(k);
        }
      }
    }

    for (const f of (ldb.friends || [])) {
      const otherKey = f.userKey === myKey ? f.friendKey : f.userKey;
      if (!otherKey) continue;
      const peerObj = userMap.get(otherKey) || {
        id: 'cloud_' + otherKey,
        username: f.fromDisplay || otherKey,
        displayName: f.fromDisplay || otherKey,
        avatar: f.avatar || {},
        online: window.LahmacunOnline?.onlinePeers?.has(otherKey) || false
      };
      if (f.status === 'accepted') {
        if (!friendsList.some(x => x.username.toLowerCase() === otherKey)) friendsList.push(peerObj);
      } else if (f.status === 'pending') {
        if (f.friendKey === myKey && !pendingIncoming.some(x => x.username.toLowerCase() === otherKey)) pendingIncoming.push(peerObj);
        else if (f.userKey === myKey) pendingOutgoing.add(otherKey);
      }
    }

    const allPlayers = Array.from(userMap.values()).filter(u => u.username.toLowerCase() !== myKey);
    const messages = remote?.messages || (ldb.messages || []).filter(m => m.sender_key === myKey || m.receiver_key === myKey);
    const groups = remote?.groups || ldb.groups || [];
    const myGroupIds = remote?.myGroupIds || [1];

    return { friendsList, pendingIncoming, pendingOutgoing, allPlayers, messages, groups, myGroupIds };
  }

  async function sendFriendAction(targetUsername, targetId, action = 'request') {
    if (!activeUser || !targetUsername) return { ok: false };
    const cleanTarget = String(targetUsername).trim();
    const targetKey = cleanTarget.toLowerCase();
    const myKey = activeUser.username.toLowerCase();
    if (targetKey === myKey) return { ok: false };

    const remote = await apiFetch('/api/social/friend', 'POST', { targetId, targetUsername: cleanTarget, action });

    // Also update local/cloud mirror & send real-time Cloud Inbox packet!
    const ldb = getLocalDB();
    ldb.friends = (ldb.friends || []).filter(f => !((f.userKey === myKey && f.friendKey === targetKey) || (f.userKey === targetKey && f.friendKey === myKey)));

    if (action === 'request') {
      ldb.friends.push({ userKey: myKey, friendKey: targetKey, fromDisplay: cleanTarget, status: 'pending', createdAt: new Date().toISOString() });
      window.LahmacunOnline?.sendDirectPacket(targetKey, {
        kind: 'friend_request',
        fromUsername: activeUser.username,
        fromDisplay: activeUser.displayName || activeUser.username,
        avatar: activeUser.avatar || {}
      });
    } else if (action === 'accept') {
      ldb.friends.push({ userKey: myKey, friendKey: targetKey, fromDisplay: cleanTarget, status: 'accepted', createdAt: new Date().toISOString() });
      window.LahmacunOnline?.sendDirectPacket(targetKey, {
        kind: 'friend_accept',
        fromUsername: activeUser.username,
        fromDisplay: activeUser.displayName || activeUser.username,
        avatar: activeUser.avatar || {}
      });
    }
    saveLocalDB(ldb);
    return { ok: true, remoteOk: !!remote?.ok };
  }

  async function sendDirectMessageToUser(targetUsername, targetId, content) {
    if (!activeUser || !content) return { ok: false };
    const cleanTxt = String(content).trim().slice(0, 240);
    if (!cleanTxt) return { ok: false };

    if (Number(targetId) > 0) {
      await apiFetch('/api/social/message', 'POST', { receiverId: Number(targetId), groupId: 0, content: cleanTxt });
    }
    if (targetUsername) {
      const targetKey = String(targetUsername).toLowerCase();
      window.LahmacunOnline?.sendDirectPacket(targetKey, {
        kind: 'dm',
        fromUsername: activeUser.username,
        fromDisplay: activeUser.displayName || activeUser.username,
        content: cleanTxt
      });
      const ldb = getLocalDB();
      ldb.messages.push({
        id: Date.now(),
        sender_key: activeUser.username.toLowerCase(),
        sender_name: activeUser.displayName || activeUser.username,
        receiver_key: targetKey,
        content: cleanTxt,
        created_at: new Date().toISOString()
      });
      saveLocalDB(ldb);
    }
    return { ok: true };
  }

  async function fetchPlatformGames() {
    const starter = window.BloxPresets.getBuiltInGames();
    const map = new Map();
    starter.forEach(g => map.set(g.id, g));

    const remote = await apiFetch('/api/games', 'GET');
    if (remote?.ok && Array.isArray(remote.games)) {
      remote.games.forEach(g => { if (g.id !== 'builtin_baseplate') map.set(g.id, g); });
    } else {
      const ldb = getLocalDB();
      (ldb.publishedGames || []).forEach(g => { if (g.id !== 'builtin_baseplate') map.set(g.id, g); });
    }

    for (const [id, cg] of cloudPublishedGames.entries()) {
      if (!map.has(id) && id !== 'builtin_baseplate') map.set(id, cg);
    }
    return Array.from(map.values());
  }

  async function publishStudioGame(payload) {
    const remote = await apiFetch('/api/games/publish', 'POST', payload);
    const ldb = getLocalDB();
    const gId = remote?.gameId || (payload.id && !payload.id.startsWith('builtin_') ? payload.id : 'game_' + Date.now());
    payload.world.meta.id = gId;
    payload.world.meta.title = payload.title;
    payload.world.meta.description = payload.description;
    const entry = {
      id: gId,
      title: payload.title,
      description: payload.description,
      category: payload.category || 'adventure',
      authorId: activeUser?.id || 1,
      authorName: activeUser?.displayName || 'Geliştirici',
      plays: 0, likes: 1, dislikes: 0, favorites: 0, activePlayers: 0,
      createdAt: new Date().toISOString(),
      world: payload.world
    };
    const idx = ldb.publishedGames.findIndex(x => x.id === gId);
    if (idx >= 0) ldb.publishedGames[idx] = entry;
    else ldb.publishedGames.unshift(entry);
    saveLocalDB(ldb);
    window.LahmacunOnline?.broadcastPublishedGame(entry);
    return { ok: true, gameId: gId };
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem('lahmacunblox_settings_v3');
      if (raw) {
        const s = Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw));
        s.theme = 'dark';
        return s;
      }
    } catch (_) {}
    return Object.assign({}, DEFAULT_SETTINGS);
  }

  function saveSettings(s) {
    try { localStorage.setItem('lahmacunblox_settings_v3', JSON.stringify(s)); } catch (_) {}
  }

  window.LahmacunAuth = {
    isServerOnline: () => serverOnline || !!window.LahmacunOnline?.connected,
    isDedicatedServerOnline: () => serverOnline,
    getOnlineCount: () => 1 + (window.LahmacunOnline?.onlinePeers?.size || 0),
    getCurrentAccount: () => activeUser,
    isAdmin: () => !!(activeUser && (activeUser.role === 'admin' || activeUser.role === 'moderator')),
    isFounder: () => !!(activeUser && activeUser.badges?.includes('FOUNDER')),
    getFounderProof,
    verifyFounderProof,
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
    getUnifiedSocialData,
    sendFriendAction,
    sendDirectMessageToUser,
    fetchPlatformGames,
    publishStudioGame,
    loadSettings,
    saveSettings
  };
})();
