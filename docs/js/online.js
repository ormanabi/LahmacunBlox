// LAHMACUNBLOX v5.0 — Global Real-Time Cloud Multiplayer & Social Mesh (MQTT-over-WSS Binary Framing + Cryptographic Anti-Spoofing)
// Enables real internet multiplayer, live online presence, friend requests, DMs, and per-game rooms across Web (GitHub Pages), Windows (.EXE), and Android (.APK)!
(function () {
  const BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt'
  ];
  const TOPIC_PREFIX = 'lahmacunblox_tr_v5';
  const SELF_CLIENT_ID = 'lbx_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);

  // Minimal RFC-compliant MQTT 3.1.1 over WebSocket encoder/decoder (zero external dependencies)
  function encodeVarLen(len) {
    const out = [];
    do {
      let d = len % 128;
      len = Math.floor(len / 128);
      if (len > 0) d |= 0x80;
      out.push(d);
    } while (len > 0);
    return out;
  }

  function encodeUtf8Bytes(str) {
    const u8 = new TextEncoder().encode(String(str || ''));
    const out = new Uint8Array(2 + u8.length);
    out[0] = (u8.length >> 8) & 0xff;
    out[1] = u8.length & 0xff;
    out.set(u8, 2);
    return out;
  }

  function buildConnectPacket(clientId) {
    const proto = encodeUtf8Bytes('MQTT');
    const cid = encodeUtf8Bytes(clientId);
    const varHdr = new Uint8Array([
      ...proto,
      0x04, // Protocol Level 4 (MQTT 3.1.1)
      0x02, // Clean Session
      0x00, 0x1e // Keepalive 30s
    ]);
    const remLen = varHdr.length + cid.length;
    const hdr = encodeVarLen(remLen);
    const pkt = new Uint8Array(1 + hdr.length + remLen);
    pkt[0] = 0x10;
    pkt.set(hdr, 1);
    pkt.set(varHdr, 1 + hdr.length);
    pkt.set(cid, 1 + hdr.length + varHdr.length);
    return pkt;
  }

  function buildSubscribePacket(packetId, topic) {
    const tBytes = encodeUtf8Bytes(topic);
    const remLen = 2 + tBytes.length + 1;
    const hdr = encodeVarLen(remLen);
    const pkt = new Uint8Array(1 + hdr.length + remLen);
    pkt[0] = 0x82;
    pkt.set(hdr, 1);
    let off = 1 + hdr.length;
    pkt[off++] = (packetId >> 8) & 0xff;
    pkt[off++] = packetId & 0xff;
    pkt.set(tBytes, off);
    pkt[off + tBytes.length] = 0x00; // QoS 0
    return pkt;
  }

  function buildPublishPacket(topic, jsonObj, retain = false) {
    const tBytes = encodeUtf8Bytes(topic);
    const pBytes = new TextEncoder().encode(JSON.stringify(jsonObj));
    if (pBytes.length > 24576) return null; // Security cap: max 24KB packet
    const remLen = tBytes.length + pBytes.length;
    const hdr = encodeVarLen(remLen);
    const pkt = new Uint8Array(1 + hdr.length + remLen);
    pkt[0] = retain ? 0x31 : 0x30; // PUBLISH QoS 0
    pkt.set(hdr, 1);
    pkt.set(tBytes, 1 + hdr.length);
    pkt.set(pBytes, 1 + hdr.length + tBytes.length);
    return pkt;
  }

  class CloudRelay {
    constructor() {
      this.ws = null;
      this.connected = false;
      this.brokerIdx = 0;
      this.pktSeq = 1;
      this.rxBuf = new Uint8Array(0);
      this.pingTimer = null;
      this.presenceTimer = null;
      this.currentRoomTopic = null;
      this.currentRoomId = null;
      this.currentGameId = null;
      this.currentGameTitle = '';
      this.onlinePeers = new Map(); // userKey -> { userId, username, displayName, role, avatar, gameId, gameTitle, roomId, lastSeen }
      this.roomPeers = new Map();   // userKey -> peerState
      this.rateMap = new Map();     // senderSid -> { count, resetAt }
      this.onEvent = null;
    }

    start() {
      if (this.ws && (this.ws.readyState === 0 || this.ws.readyState === 1)) return;
      this._connectBroker();
    }

    _connectBroker() {
      const url = BROKERS[this.brokerIdx % BROKERS.length];
      try {
        const ws = new WebSocket(url, 'mqtt');
        ws.binaryType = 'arraybuffer';
        this.ws = ws;

        ws.onopen = () => {
          this.rxBuf = new Uint8Array(0);
          ws.send(buildConnectPacket(SELF_CLIENT_ID));
        };

        ws.onmessage = (ev) => {
          const chunk = new Uint8Array(ev.data);
          const merged = new Uint8Array(this.rxBuf.length + chunk.length);
          merged.set(this.rxBuf, 0);
          merged.set(chunk, this.rxBuf.length);
          this.rxBuf = merged;
          this._drainPackets();
        };

        ws.onclose = () => {
          this.connected = false;
          clearInterval(this.pingTimer);
          clearInterval(this.presenceTimer);
          this.onEvent?.({ type: 'cloud_status', online: false });
          this.brokerIdx++;
          setTimeout(() => this._connectBroker(), 3500);
        };

        ws.onerror = () => {
          try { ws.close(); } catch (_) {}
        };
      } catch (_) {
        this.brokerIdx++;
        setTimeout(() => this._connectBroker(), 4500);
      }
    }

    _drainPackets() {
      while (this.rxBuf.length >= 2) {
        const typeFlags = this.rxBuf[0];
        const pktType = typeFlags >> 4;
        let mult = 1, remLen = 0, idx = 1;
        let encodedByte = 0;
        do {
          if (idx >= this.rxBuf.length) return; // Wait for more bytes
          encodedByte = this.rxBuf[idx++];
          remLen += (encodedByte & 0x7f) * mult;
          mult *= 128;
          if (mult > 128 * 128 * 128) { this.rxBuf = new Uint8Array(0); return; }
        } while ((encodedByte & 0x80) !== 0);

        if (this.rxBuf.length < idx + remLen) return;
        const body = this.rxBuf.slice(idx, idx + remLen);
        this.rxBuf = this.rxBuf.slice(idx + remLen);

        if (pktType === 2) {
          // CONNACK -> Connected!
          this.connected = true;
          this._subscribeCoreTopics();
          this._startTimers();
          this.broadcastPresence();
          this.onEvent?.({ type: 'cloud_status', online: true });
        } else if (pktType === 3) {
          // PUBLISH
          if (body.length < 2) continue;
          const tLen = (body[0] << 8) | body[1];
          if (body.length < 2 + tLen) continue;
          const topic = new TextDecoder().decode(body.slice(2, 2 + tLen));
          const qos = (typeFlags >> 1) & 0x03;
          const pStart = 2 + tLen + (qos > 0 ? 2 : 0);
          const jsonStr = new TextDecoder().decode(body.slice(pStart));
          this._handleTopicMessage(topic, jsonStr);
        }
      }
    }

    _subscribe(topic) {
      if (!this.connected || !this.ws || this.ws.readyState !== 1) return;
      this.ws.send(buildSubscribePacket(this.pktSeq++ & 0x7fff, topic));
    }

    _publish(topic, obj, retain = false) {
      if (!this.connected || !this.ws || this.ws.readyState !== 1) return false;
      const pkt = buildPublishPacket(topic, Object.assign({ _sid: SELF_CLIENT_ID, _ts: Date.now() }, obj), retain);
      if (!pkt) return false;
      this.ws.send(pkt);
      return true;
    }

    _subscribeCoreTopics() {
      this._subscribe(`${TOPIC_PREFIX}/presence`);
      this._subscribe(`${TOPIC_PREFIX}/games`);
      const acc = window.LahmacunAuth?.getCurrentAccount();
      if (acc?.username) {
        this._subscribe(`${TOPIC_PREFIX}/inbox/${String(acc.username).toLowerCase()}`);
      }
      if (this.currentRoomTopic) this._subscribe(this.currentRoomTopic);
    }

    refreshInboxSubscription() {
      const acc = window.LahmacunAuth?.getCurrentAccount();
      if (acc?.username && this.connected) {
        this._subscribe(`${TOPIC_PREFIX}/inbox/${String(acc.username).toLowerCase()}`);
        this.broadcastPresence();
      }
    }

    _startTimers() {
      clearInterval(this.pingTimer);
      clearInterval(this.presenceTimer);
      this.pingTimer = setInterval(() => {
        if (this.ws?.readyState === 1) this.ws.send(new Uint8Array([0xc0, 0x00])); // PINGREQ
      }, 20000);
      this.presenceTimer = setInterval(() => {
        this.broadcastPresence();
        const now = Date.now();
        for (const [k, v] of this.onlinePeers.entries()) {
          if (now - v.lastSeen > 45000) this.onlinePeers.delete(k);
        }
      }, 12000);
    }

    broadcastPresence() {
      const acc = window.LahmacunAuth?.getCurrentAccount();
      if (!acc || !this.connected) return;
      const proof = window.LahmacunAuth.getFounderProof?.() || '';
      this._publish(`${TOPIC_PREFIX}/presence`, {
        kind: 'presence',
        userKey: acc.username.toLowerCase(),
        userId: 'cloud_' + acc.username.toLowerCase(),
        username: acc.username,
        displayName: acc.displayName || acc.username,
        level: acc.level || 1,
        bio: String(acc.bio || '').slice(0, 100),
        avatar: acc.avatar || {},
        founderProof: proof,
        roomId: this.currentRoomId || '',
        gameId: this.currentGameId || '',
        gameTitle: this.currentGameTitle || ''
      });
    }

    joinRoom(gameId, roomId, gameTitle = '') {
      this.leaveRoom();
      this.currentGameId = String(gameId || 'builtin_tutorial');
      this.currentRoomId = String(roomId || `pub_${this.currentGameId}`);
      this.currentGameTitle = String(gameTitle || '').slice(0, 50);
      this.currentRoomTopic = `${TOPIC_PREFIX}/room/${this.currentRoomId.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
      this.roomPeers.clear();
      this._subscribe(this.currentRoomTopic);
      this.broadcastPresence();

      const acc = window.LahmacunAuth?.getCurrentAccount();
      if (acc) {
        this._publish(this.currentRoomTopic, {
          kind: 'join',
          userId: 'cloud_' + acc.username.toLowerCase(),
          username: acc.displayName || acc.username,
          avatar: acc.avatar || {},
          founderProof: window.LahmacunAuth.getFounderProof?.() || ''
        });
      }
    }

    leaveRoom() {
      const acc = window.LahmacunAuth?.getCurrentAccount();
      if (this.currentRoomTopic && acc) {
        this._publish(this.currentRoomTopic, {
          kind: 'leave',
          userId: 'cloud_' + acc.username.toLowerCase()
        });
      }
      this.currentRoomTopic = null;
      this.currentRoomId = null;
      this.currentGameId = null;
      this.currentGameTitle = '';
      this.roomPeers.clear();
      this.broadcastPresence();
    }

    sendRoomState(stateObj) {
      const acc = window.LahmacunAuth?.getCurrentAccount();
      if (!this.currentRoomTopic || !acc) return false;
      return this._publish(this.currentRoomTopic, {
        kind: 'state',
        userId: 'cloud_' + acc.username.toLowerCase(),
        username: acc.displayName || acc.username,
        avatar: acc.avatar || {},
        founderProof: window.LahmacunAuth.getFounderProof?.() || '',
        pos: stateObj.pos,
        vel: stateObj.vel || [0, 0, 0],
        rotY: stateObj.rotY,
        speed: stateObj.speed,
        onGround: stateObj.onGround,
        crouch: !!stateObj.crouch,
        tool: stateObj.tool
      });
    }

    sendRoomChat(text, clientId) {
      const acc = window.LahmacunAuth?.getCurrentAccount();
      if (!this.currentRoomTopic || !acc) return false;
      return this._publish(this.currentRoomTopic, {
        kind: 'chat',
        gameId: this.currentGameId,
        clientId: String(clientId || ''),
        userId: 'cloud_' + acc.username.toLowerCase(),
        sender: acc.displayName || acc.username,
        founderProof: window.LahmacunAuth.getFounderProof?.() || '',
        text: String(text || '').slice(0, 180)
      });
    }

    sendDirectPacket(targetUsername, packetObj) {
      if (!targetUsername) return false;
      const cleanTarget = String(targetUsername).trim().toLowerCase();
      return this._publish(`${TOPIC_PREFIX}/inbox/${cleanTarget}`, packetObj);
    }

    broadcastPublishedGame(gameEntry) {
      // Lightweight announcement (metadata + compact world if <= 20KB)
      const str = JSON.stringify(gameEntry);
      if (str.length <= 22000) {
        this._publish(`${TOPIC_PREFIX}/games`, { kind: 'game_pub', game: gameEntry }, true);
      }
    }

    _checkRateLimit(sid) {
      const now = Date.now();
      let bucket = this.rateMap.get(sid);
      if (!bucket || now > bucket.resetAt) {
        bucket = { count: 0, resetAt: now + 1000 };
        this.rateMap.set(sid, bucket);
      }
      bucket.count++;
      return bucket.count <= 35; // Max 35 packets/sec per remote client
    }

    _verifyRemoteFounder(username, proof) {
      if (String(username || '').toLowerCase() !== 'gekdake') return false;
      return window.LahmacunAuth?.verifyFounderProof?.(proof) === true;
    }

    _handleTopicMessage(topic, jsonStr) {
      let msg;
      try { msg = JSON.parse(jsonStr); } catch (_) { return; }
      if (!msg || typeof msg !== 'object') return;

      // NEVER process our own echoed packets! (100% prevents double chat & ghost self-clones!)
      if (msg._sid === SELF_CLIENT_ID) return;
      const myAcc = window.LahmacunAuth?.getCurrentAccount();
      if (myAcc && msg.username && String(msg.username).toLowerCase() === myAcc.username.toLowerCase() && topic.includes('/room/')) {
        return;
      }
      if (msg._sid && !this._checkRateLimit(msg._sid)) return;

      const isVerifiedFounder = this._verifyRemoteFounder(msg.username || msg.sender, msg.founderProof);
      const safeRole = isVerifiedFounder ? 'admin' : 'user';

      if (topic === `${TOPIC_PREFIX}/presence` && msg.kind === 'presence' && msg.userKey) {
        if (!/^[a-z0-9_]{3,20}$/.test(msg.userKey)) return;
        if (myAcc && msg.userKey === myAcc.username.toLowerCase()) return;
        const safeAv = Object.assign({}, msg.avatar || {}, { rigType: 'R6', isFounder: isVerifiedFounder });
        this.onlinePeers.set(msg.userKey, {
          id: msg.userId || ('cloud_' + msg.userKey),
          userKey: msg.userKey,
          username: String(msg.username || msg.userKey).slice(0, 20),
          displayName: String(msg.displayName || msg.username || msg.userKey).slice(0, 20),
          role: safeRole,
          level: Math.max(1, Math.min(999, Number(msg.level) || 1)),
          bio: String(msg.bio || '').slice(0, 120),
          avatar: safeAv,
          online: true,
          roomId: String(msg.roomId || ''),
          gameId: String(msg.gameId || ''),
          gameTitle: String(msg.gameTitle || '').slice(0, 50),
          lastSeen: Date.now()
        });
        this.onEvent?.({ type: 'presence_updated' });
        return;
      }

      if (topic === `${TOPIC_PREFIX}/games` && msg.kind === 'game_pub' && msg.game?.id) {
        this.onEvent?.({ type: 'cloud_game', game: msg.game });
        return;
      }

      if (myAcc && topic === `${TOPIC_PREFIX}/inbox/${myAcc.username.toLowerCase()}`) {
        this.onEvent?.({ type: 'inbox', packet: msg, verifiedRole: safeRole });
        return;
      }

      if (this.currentRoomTopic && topic === this.currentRoomTopic) {
        const uid = String(msg.userId || '');
        if (!uid) return;
        const safeAv = Object.assign({}, msg.avatar || {}, { rigType: 'R6', isFounder: isVerifiedFounder });

        if (msg.kind === 'join') {
          this.onEvent?.({
            type: 'peer_joined',
            peer: { userId: uid, username: String(msg.username || 'Oyuncu').slice(0, 20), role: safeRole, avatar: safeAv, pos: [0, 5, 0], rotY: 0 }
          });
          // Reply with our current state so the newcomer sees us immediately!
          if (window.app?.engine?.isPlaying()) {
            const p = window.app.engine.player;
            this.sendRoomState({
              pos: [p.pos.x, p.pos.y, p.pos.z],
              rotY: p.rig ? p.rig.root.rotation.y : 0,
              speed: 0,
              onGround: p.onGround,
              tool: p.equippedIdx >= 0 ? p.tools[p.equippedIdx] : null
            });
          }
        } else if (msg.kind === 'state') {
          if (!this.roomPeers.has(uid)) {
            this.roomPeers.set(uid, true);
            this.onEvent?.({
              type: 'peer_joined',
              peer: { userId: uid, username: String(msg.username || 'Oyuncu').slice(0, 20), role: safeRole, avatar: safeAv, pos: msg.pos || [0, 5, 0], rotY: msg.rotY || 0 }
            });
          }
          if (Array.isArray(msg.pos) && msg.pos.length === 3) {
            this.onEvent?.({
              type: 'peer_state',
              userId: uid,
              username: String(msg.username || 'Oyuncu').slice(0, 20),
              role: safeRole,
              avatar: safeAv,
              pos: msg.pos.map(n => Number(n) || 0),
              vel: Array.isArray(msg.vel) ? msg.vel.slice(0, 3).map(n => Number(n) || 0) : [0, 0, 0],
              rotY: Number(msg.rotY) || 0,
              speed: Number(msg.speed) || 0,
              onGround: msg.onGround !== false,
              crouch: !!msg.crouch,
              tool: msg.tool ? String(msg.tool).slice(0, 32) : null
            });
          }
        } else if (msg.kind === 'leave') {
          this.roomPeers.delete(uid);
          this.onEvent?.({ type: 'peer_left', userId: uid });
        } else if (msg.kind === 'chat' && msg.text) {
          this.onEvent?.({
            type: 'room_chat',
            gameId: msg.gameId || this.currentGameId,
            clientId: String(msg.clientId || ''),
            userId: uid,
            sender: String(msg.sender || 'Oyuncu').slice(0, 20),
            role: safeRole,
            text: String(msg.text).slice(0, 180)
          });
        }
      }
    }
  }

  window.LahmacunOnline = new CloudRelay();
})();
