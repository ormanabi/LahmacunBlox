// LAHMACUN BLOX v7.0 — Source Engine PBR + Classic R6 Hybrid 3D Engine:
// Ultra-Smooth Exponential Damping, Source Air-Strafe & Crouch [C], Impulse 100 Flashlight [F],
// Unanchored Physics Prop Pickup [E] & Physgun/Crowbar, .RBXL/.RBXM/.GMA/.BSP Support,
// 100% Reliable Local + Global Cloud Multiplayer Peers, and 1:1 Roblox Luau VM Integration!
(function () {
  function dampFactor(lambda, dt) {
    return 1 - Math.exp(-lambda * Math.min(dt, 0.1));
  }

  function shortestAngleDiff(target, current) {
    let diff = target - current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  function sanitizeRobloxRichText(raw) {
    const escaped = String(raw ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    return escaped
      .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
      .replace(/&lt;b&gt;/gi, '<b>').replace(/&lt;\/b&gt;/gi, '</b>')
      .replace(/&lt;i&gt;/gi, '<i>').replace(/&lt;\/i&gt;/gi, '</i>')
      .replace(/&lt;u&gt;/gi, '<u>').replace(/&lt;\/u&gt;/gi, '</u>')
      .replace(/&lt;font\s+color=&quot;([#a-zA-Z0-9(),.\s]+)&quot;\s*&gt;/gi, '<span style="color:$1">')
      .replace(/&lt;\/font&gt;/gi, '</span>');
  }

  function createWedgeGeometry() {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array([
      -0.5, -0.5, -0.5,  0.5, -0.5, -0.5,  0.5, -0.5,  0.5,
      -0.5, -0.5, -0.5,  0.5, -0.5,  0.5, -0.5, -0.5,  0.5,
      -0.5, -0.5,  0.5,  0.5, -0.5,  0.5,  0.5,  0.5,  0.5,
      -0.5, -0.5,  0.5,  0.5,  0.5,  0.5, -0.5,  0.5,  0.5,
      -0.5, -0.5, -0.5,  0.5,  0.5,  0.5,  0.5, -0.5, -0.5,
      -0.5, -0.5, -0.5, -0.5,  0.5,  0.5,  0.5,  0.5,  0.5,
      -0.5, -0.5, -0.5, -0.5, -0.5,  0.5, -0.5,  0.5,  0.5,
       0.5, -0.5, -0.5,  0.5,  0.5,  0.5,  0.5, -0.5,  0.5
    ]);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    return geo;
  }

  function makeBillboardLabel(text, bgColor = 'rgba(15,23,42,0.88)', textColor = '#ffffff') {
    const c = document.createElement('canvas');
    c.width = 420; c.height = 84;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.beginPath(); ctx.roundRect(10, 10, 400, 64, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(16,185,129,0.5)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.font = 'bold 23px Segoe UI, sans-serif';
    ctx.fillStyle = textColor; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(text).slice(0, 32), 210, 43);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sp.scale.set(6.0, 1.2, 1);
    return sp;
  }

  function buildVehicleMesh(colorHex = '#00d2ff') {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.68, roughness: 0.2 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.45, metalness: 0.25 });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', transparent: true, opacity: 0.45, roughness: 0.08 });
    const neonMat = new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#10b981', emissiveIntensity: 1.1 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.3, 9.2), bodyMat);
    chassis.position.y = 0.2; chassis.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.1, 4.2), glassMat);
    cabin.position.set(0, 1.35, -0.4);
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.25, 1.1), darkMat);
    spoiler.position.set(0, 1.3, -4.1);
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.26, 0.2), neonMat);
    lightBar.position.set(0, 0.4, 4.62);
    g.add(chassis, cabin, spoiler, lightBar);

    const wheels = [];
    const wheelGeo = new THREE.CylinderGeometry(1.05, 1.05, 0.85, 20);
    for (const [wx, wz] of [[-2.7, 2.9], [2.7, 2.9], [-2.7, -2.9], [2.7, -2.9]]) {
      const w = new THREE.Mesh(wheelGeo, darkMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, -0.35, wz);
      w.castShadow = true;
      g.add(w);
      wheels.push(w);
    }
    const tag = makeBillboardLabel('🚗 Lahmacun Aracı [E]', 'rgba(15,23,42,0.88)', '#38bdf8');
    tag.position.set(0, 3.2, 0);
    g.add(tag);
    g.userData.wheels = wheels;
    return g;
  }

  function transpileLahmacunScript(src) {
    let code = String(src || '');
    code = code.replace(/--([^\n]*)/g, '//$1');
    code = code.replace(/part\.Touched:Connect\s*\(\s*function\s*\(([^)]*)\)/g, 'function onTouch($1) {');
    return code;
  }

  function normalizePeerKey(userId, username) {
    const cleanName = String(username || '').trim().toLowerCase();
    if (cleanName && cleanName !== 'oyuncu') return 'u:' + cleanName;
    const rawId = String(userId ?? '').trim().toLowerCase().replace(/^cloud_/, '');
    return rawId ? 'id:' + rawId : '';
  }

  class BloxEngine {
    constructor(containerEl) {
      this.container = containerEl;
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(74, window.innerWidth / window.innerHeight, 0.08, 1600);
      this.scene.add(this.camera);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;
      this.container.appendChild(this.renderer.domElement);

      this.wedgeGeo = createWedgeGeometry();
      this.boxGeo = new THREE.BoxGeometry(1, 1, 1);
      this.sphereGeo = new THREE.SphereGeometry(0.5, 24, 18);
      this.cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 24);
      this.coneGeo = new THREE.ConeGeometry(0.5, 1, 22);

      this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.92);
      this.scene.add(this.hemiLight);

      this.sunLight = new THREE.DirectionalLight(0xfffbeb, 1.42);
      this.sunLight.position.set(95, 155, 80);
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(2048, 2048);
      const d = 140;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.camera.near = 8;
      this.sunLight.shadow.camera.far = 450;
      this.sunLight.shadow.bias = -0.0005;
      this.scene.add(this.sunLight, this.sunLight.target);

      // Source Engine Impulse 100 Tactical Flashlight [F]
      this.flashlight = new THREE.SpotLight(0xfffbeb, 0, 95, Math.PI / 5.2, 0.42, 1.1);
      this.flashlightTarget = new THREE.Object3D();
      this.scene.add(this.flashlight, this.flashlightTarget);
      this.flashlight.target = this.flashlightTarget;
      this.flashlightOn = false;

      this.worldGroup = new THREE.Group();
      this.terrainGroup = new THREE.Group();
      this.dynamicGroup = new THREE.Group();
      this.peersGroup = new THREE.Group();
      this.fxGroup = new THREE.Group();
      this.skyDecorGroup = new THREE.Group();
      this.scene.add(this.skyDecorGroup, this.terrainGroup, this.worldGroup, this.dynamicGroup, this.peersGroup, this.fxGroup);

      // Glowing 3D Energy Tether Beam for Physgun / Prop Carry!
      const beamGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -5)]);
      this.physgunBeam = new THREE.Line(beamGeo, new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 }));
      this.physgunBeam.visible = false;
      this.physgunBeam.frustumCulled = false;
      this.scene.add(this.physgunBeam);

      this.mode = 'idle';
      this.worldData = null;
      this.terrainMesh = null;
      this.partRuntime = new Map();
      this.remotePeers = new Map(); // normalizedKey -> { peerKey, userIds: Set, username, rig, targetPos, targetVel, targetRotY, speed, onGround, crouching, lastSeen }
      this.userIdToPeerKey = new Map();
      this.projectiles = [];
      this.particles = [];
      this.netSyncTimer = 0;
      this.touchMove = { x: 0, y: 0 };
      this._smoothCamPos = new THREE.Vector3(0, 10, 20);
      this._camInitialized = false;

      this.fpsFrames = 0;
      this.fpsAccum = 0;
      this.currentFps = 60;
      this.lastFrameMs = 2.0;
      this.settings = window.LahmacunAuth ? window.LahmacunAuth.loadSettings() : {
        theme: 'dark', cameraMode: 'classic', shiftLockEnabled: true, sensitivity: 1.0,
        fov: 74, volume: 80, graphicsMode: 'auto', graphicsQuality: 8, shadows: true, showStats: false
      };

      this.player = {
        rig: null,
        fpRig: null,
        pos: new THREE.Vector3(0, 6, 0),
        vel: new THREE.Vector3(0, 0, 0),
        spawnPos: new THREE.Vector3(0, 6, 0),
        onGround: false,
        wasOnGround: false,
        groundPart: null,
        drivingVehicle: null,
        heldProp: null,
        crouching: false,
        vehicleSpeed: 0,
        hp: 100,
        maxHp: 100,
        deadTimer: 0,
        coins: 0,
        score: 0,
        stage: 1,
        questsCompleted: new Set(),
        tools: [],
        customToolsMap: new Map(),
        equippedIdx: -1,
        toolCooldown: 0,
        trailTimer: 0,
        yaw: 0,
        pitch: 0.18,
        camDist: 14,
        savedThirdPersonDist: 14,
        camBobPhase: 0,
        landCamOffset: 0,
        interactHint: '',
        shiftLock: false,
        victoryReached: false
      };

      this.keys = {};
      this.rmbDown = false;
      this._gamePointerLocked = false;
      this._camRaycaster = new THREE.Raycaster();
      this._seenChatIds = new Set();
      this.onLog = null;
      this.onHudUpdate = null;
      this.onToast = null;
      this.customFrameHook = null;

      this.applySettings(this.settings);
      this._bindInputs();
      this._bindMultiplayerEvents();

      this.clock = new THREE.Clock();
      this.renderer.setAnimationLoop(() => this._loop());
    }

    applySettings(newSettings) {
      this.settings = Object.assign(this.settings, newSettings || {});
      this.settings.theme = 'dark';
      document.documentElement.setAttribute('data-theme', 'dark');
      const q = this.settings.graphicsMode === 'auto' ? 8 : THREE.MathUtils.clamp(this.settings.graphicsQuality || 8, 1, 10);

      this.camera.fov = THREE.MathUtils.clamp(this.settings.fov || 74, 50, 110);
      this.camera.far = 350 + q * 135;
      this.camera.updateProjectionMatrix();

      const maxDpr = window.devicePixelRatio || 1;
      const dpr = q <= 2 ? 0.65 : q <= 4 ? 0.85 : q <= 6 ? 1.0 : Math.min(maxDpr, 1.0 + (q - 6) * 0.25);
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(window.innerWidth, window.innerHeight);

      const wantShadows = this.settings.shadows !== false && q >= 4;
      this.renderer.shadowMap.enabled = wantShadows;
      this.sunLight.castShadow = wantShadows;
      this.skyDecorGroup.visible = q >= 3;

      window.SFX?.setMasterVolume(this.settings.volume ?? 80);
      if (this.settings.cameraMode === 'firstperson') this.player.camDist = 0;

      document.getElementById('perf-stats-bar')?.classList.toggle('hidden', !this.settings.showStats || !this.isPlaying());
    }

    log(msg, level = 'info') { if (this.onLog) this.onLog(msg, level); }
    toast(msg) { if (this.onToast) this.onToast(msg); }

    _isSelfPeer(userId, username) {
      const myAcc = window.LahmacunAuth?.getCurrentAccount();
      if (!myAcc) return false;
      const myU = String(myAcc.username || '').toLowerCase();
      const myD = String(myAcc.displayName || '').toLowerCase();
      const uLow = String(username || '').toLowerCase();
      if (uLow && (uLow === myU || uLow === myD)) return true;
      if (userId !== undefined && userId !== null) {
        if (userId === myAcc.id || String(userId).toLowerCase() === 'cloud_' + myU) return true;
      }
      return false;
    }

    _bindMultiplayerEvents() {
      window.LahmacunAuth?.setWsHandler((msg) => {
        if (msg.type === 'room_joined') {
          // IMPORTANT: Do NOT clearPeers() here! Cloud peers from LahmacunOnline may already be spawned!
          (msg.peers || []).forEach(p => this._spawnOrUpdatePeer(p));
          if (msg.gameId && Array.isArray(msg.recentChats)) {
            window.app?.resetGameChatUI(msg.gameId, msg.recentChats);
          }
        } else if (msg.type === 'peer_joined' && msg.peer) {
          const existed = this._findPeerEntry(msg.peer.userId, msg.peer.username);
          const peer = this._spawnOrUpdatePeer(msg.peer);
          if (peer && !existed) {
            this.toast(`🌐 ${peer.username} oyuna katıldı!`);
          }
        } else if (msg.type === 'peer_state') {
          if (this._isSelfPeer(msg.userId, msg.username)) return;
          let peer = this._findPeerEntry(msg.userId, msg.username);
          // Auto-spawn peer on first state packet if peer_joined was missed!
          if (!peer) {
            peer = this._spawnOrUpdatePeer({
              userId: msg.userId,
              username: msg.username || ('Oyuncu_' + String(msg.userId).slice(-4)),
              role: msg.role || 'user',
              avatar: msg.avatar || {},
              pos: msg.pos || [0, 5, 0],
              rotY: msg.rotY || 0
            });
          }
          if (peer && Array.isArray(msg.pos) && msg.pos.length === 3) {
            peer.targetPos.set(Number(msg.pos[0]) || 0, Number(msg.pos[1]) || 0, Number(msg.pos[2]) || 0);
            if (Array.isArray(msg.vel) && msg.vel.length === 3) {
              peer.targetVel.set(Number(msg.vel[0]) || 0, Number(msg.vel[1]) || 0, Number(msg.vel[2]) || 0);
            }
            peer.targetRotY = Number(msg.rotY) || 0;
            peer.speed = Number(msg.speed) || 0;
            peer.onGround = msg.onGround !== false;
            peer.crouching = !!msg.crouch;
            peer.lastSeen = performance.now();
            if (peer.rig.equippedTool !== msg.tool) peer.rig.setTool(msg.tool || null);
            peer.rig.root.visible = true;
          }
        } else if (msg.type === 'peer_left') {
          const peer = this._findPeerEntry(msg.userId, msg.username);
          if (peer) {
            this.peersGroup.remove(peer.rig.root);
            this.remotePeers.delete(peer.peerKey);
            for (const uid of peer.userIds) this.userIdToPeerKey.delete(uid);
          }
        } else if (msg.type === 'room_chat') {
          this.handleIncomingChat(Object.assign({}, msg, { persistLocal: false }));
        } else if (msg.type === 'studio_op' && this.mode === 'studio_edit') {
          window.app?.studio?.applyRemoteTeamOp?.(msg.op);
        }
      });
    }

    _findPeerEntry(userId, username) {
      if (userId !== undefined && userId !== null && this.userIdToPeerKey.has(String(userId))) {
        const pk = this.userIdToPeerKey.get(String(userId));
        if (this.remotePeers.has(pk)) return this.remotePeers.get(pk);
      }
      const pk = normalizePeerKey(userId, username);
      return pk ? (this.remotePeers.get(pk) || null) : null;
    }

    _spawnOrUpdatePeer(pInfo) {
      if (!pInfo || this._isSelfPeer(pInfo.userId, pInfo.username)) return null;
      const pk = normalizePeerKey(pInfo.userId, pInfo.username);
      if (!pk) return null;

      let existing = this._findPeerEntry(pInfo.userId, pInfo.username);
      if (existing) {
        if (pInfo.userId !== undefined && pInfo.userId !== null) {
          existing.userIds.add(String(pInfo.userId));
          this.userIdToPeerKey.set(String(pInfo.userId), existing.peerKey);
        }
        existing.lastSeen = performance.now();
        if (Array.isArray(pInfo.pos) && pInfo.pos.length === 3) {
          existing.targetPos.fromArray(pInfo.pos);
        }
        return existing;
      }

      const uname = String(pInfo.username || 'Oyuncu').slice(0, 22);
      const rig = window.BloxAvatar.createCharacterRig(Object.assign({}, window.BloxAvatar.DEFAULT_AVATAR, pInfo.avatar || {}, {
        name: uname,
        rigType: 'R6',
        isFounder: pInfo.role === 'admin'
      }), true);
      rig.customToolsMap = this.player.customToolsMap;
      const startPos = Array.isArray(pInfo.pos) && pInfo.pos.length === 3 ? pInfo.pos : [this.player.spawnPos.x + 3, this.player.spawnPos.y, this.player.spawnPos.z];
      rig.root.position.fromArray(startPos);
      rig.root.frustumCulled = false;
      rig.root.traverse(obj => { obj.frustumCulled = false; });
      this.peersGroup.add(rig.root);

      const entry = {
        peerKey: pk,
        userIds: new Set(pInfo.userId !== undefined && pInfo.userId !== null ? [String(pInfo.userId)] : []),
        username: uname,
        rig,
        targetPos: new THREE.Vector3().fromArray(startPos),
        targetVel: new THREE.Vector3(),
        targetRotY: Number(pInfo.rotY) || 0,
        speed: 0,
        onGround: true,
        crouching: false,
        lastSeen: performance.now()
      };
      this.remotePeers.set(pk, entry);
      if (pInfo.userId !== undefined && pInfo.userId !== null) {
        this.userIdToPeerKey.set(String(pInfo.userId), pk);
      }
      return entry;
    }

    clearPeers() {
      while (this.peersGroup.children.length) this.peersGroup.remove(this.peersGroup.children[0]);
      this.remotePeers.clear();
      this.userIdToPeerKey.clear();
    }

    handleIncomingChat(msg) {
      if (!msg || !msg.text) return;
      const myAcc = window.LahmacunAuth?.getCurrentAccount();

      if (msg.clientId) {
        if (this._seenChatIds.has(msg.clientId)) return;
        this._seenChatIds.add(msg.clientId);
        if (this._seenChatIds.size > 400) {
          const first = this._seenChatIds.values().next().value;
          this._seenChatIds.delete(first);
        }
      }

      if (!msg.isLocal) {
        if (this._isSelfPeer(msg.userId, msg.sender)) return;
        if (this._lastLocalChat && this._lastLocalChat.text === msg.text && (Date.now() - this._lastLocalChat.ts) < 4000) {
          return;
        }
      } else {
        this._lastLocalChat = { text: msg.text, ts: Date.now() };
      }

      const curGameId = this.worldData?.meta?.id || '';
      if (msg.gameId && curGameId && msg.gameId !== curGameId) return;

      const senderName = String(msg.sender || 'Oyuncu').slice(0, 24);
      const color = msg.role === 'admin' ? '#fbbf24' : '#38bdf8';
      window.app?.appendGameChatLine(curGameId || msg.gameId || 'local', senderName, msg.text, color, !!msg.persistLocal);

      if (msg.isLocal) {
        this.player.rig?.showChatBubble(msg.text);
      } else {
        const peer = this._findPeerEntry(msg.userId, msg.sender);
        peer?.rig?.showChatBubble(msg.text);
      }
      window.SFX?.chatPop?.();
    }

    _clearMovementKeys() {
      for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyQ', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
        this.keys[k] = false;
      }
    }

    _bindInputs() {
      window.addEventListener('resize', () => {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      });

      window.addEventListener('blur', () => this.pauseInputs());

      document.addEventListener('pointerlockchange', () => {
        const locked = document.pointerLockElement === this.renderer.domElement;
        if (!locked && this._gamePointerLocked) {
          this._gamePointerLocked = false;
          if (this.isPlaying() && (this.player.shiftLock || this.isFirstPersonActive()) && !this.isMenuBlocking()) {
            window.app?.openEscMenu('settings');
          }
        }
      });

      window.addEventListener('keydown', (e) => {
        if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
        if (this.isMenuBlocking()) return;

        // CRITICAL FIX: Never set WASD/movement keys while Ctrl, Alt, or Meta is held (fixes Ctrl+D moving Studio camera!)
        if (e.ctrlKey || e.altKey || e.metaKey || e.code === 'ControlLeft' || e.code === 'ControlRight') {
          this._clearMovementKeys();
          return;
        }

        this.keys[e.code] = true;

        if (this.isPlaying()) {
          if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && this.settings.shiftLockEnabled !== false && !e.repeat) {
            this.player.shiftLock = !this.player.shiftLock;
            document.getElementById('shiftlock-crosshair')?.classList.toggle('hidden', !this.player.shiftLock);
            if (this.player.shiftLock) {
              this._gamePointerLocked = true;
              this.renderer.domElement.requestPointerLock?.();
            } else {
              this._gamePointerLocked = false;
              if (document.pointerLockElement) document.exitPointerLock?.();
            }
          }
          if (e.code === 'KeyV' && !e.repeat) {
            this.toggleFirstPersonMode();
          }
          if (e.code === 'KeyE' && !e.repeat) {
            this.tryInteractOrDrive();
          }
          if (e.code === 'KeyF' && !e.repeat) {
            this.toggleFlashlight();
          }
          if (e.code === 'KeyC' && !e.repeat) {
            this.player.crouching = !this.player.crouching;
            if (this.player.rig) this.player.rig.crouching = this.player.crouching;
          }
          if (['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7'].includes(e.code) && !e.repeat) {
            this.equipToolSlot(parseInt(e.code.replace('Digit', ''), 10) - 1);
          }
        }
      });

      window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

      const dom = this.renderer.domElement;
      let lastMx = null, lastMy = null;
      dom.addEventListener('contextmenu', (e) => e.preventDefault());
      dom.addEventListener('mousedown', (e) => {
        if (this.isMenuBlocking()) return;
        window.SFX?.init();
        lastMx = e.clientX;
        lastMy = e.clientY;
        if (e.button === 2) this.rmbDown = true;
        else if (e.button === 0 && this.isPlaying()) {
          if ((this.player.shiftLock || this.isFirstPersonActive()) && document.pointerLockElement !== dom) {
            this._gamePointerLocked = true;
            dom.requestPointerLock?.();
          }
          this._handlePlayClick(e);
        }
      });
      window.addEventListener('mouseup', (e) => { if (e.button === 2) this.rmbDown = false; });
      window.addEventListener('mousemove', (e) => {
        if (!this.isPlaying() || this.isMenuBlocking()) {
          lastMx = e.clientX;
          lastMy = e.clientY;
          return;
        }
        const dx = (document.pointerLockElement === dom || e.movementX) ? e.movementX : (lastMx !== null ? e.clientX - lastMx : 0);
        const dy = (document.pointerLockElement === dom || e.movementY) ? e.movementY : (lastMy !== null ? e.clientY - lastMy : 0);
        lastMx = e.clientX;
        lastMy = e.clientY;

        if (this.rmbDown || document.pointerLockElement === dom || this.player.shiftLock || this.isFirstPersonActive()) {
          const sens = this.settings.sensitivity || 1.0;
          this.player.yaw -= dx * 0.0042 * sens;
          const maxDown = this.isFirstPersonActive() ? 1.44 : 1.40;
          const maxUp = this.isFirstPersonActive() ? -1.42 : -1.08;
          this.player.pitch = THREE.MathUtils.clamp(this.player.pitch + dy * 0.0038 * sens, maxUp, maxDown);
          this.player.fpRig?.addLookDelta(dx * sens, dy * sens);
        }
      });
      dom.addEventListener('wheel', (e) => {
        if (!this.isPlaying() || this.isMenuBlocking() || this.settings.cameraMode === 'firstperson') return;
        const prevFP = this.isFirstPersonActive();
        this.player.camDist = THREE.MathUtils.clamp(this.player.camDist + (e.deltaY > 0 ? 2.2 : -2.2), 0, 56);
        if (this.player.camDist >= 4) this.player.savedThirdPersonDist = this.player.camDist;
        const nowFP = this.isFirstPersonActive();
        if (!prevFP && nowFP) {
          this._gamePointerLocked = true;
          dom.requestPointerLock?.();
        } else if (prevFP && !nowFP && !this.player.shiftLock && document.pointerLockElement === dom) {
          this._gamePointerLocked = false;
          document.exitPointerLock?.();
        }
      }, { passive: true });

      let touchLookId = null, lastTx = 0, lastTy = 0;
      dom.addEventListener('touchstart', (e) => {
        if (!this.isPlaying()) return;
        window.SFX?.init();
        for (const t of e.changedTouches) {
          if (t.clientX > window.innerWidth * 0.4) {
            touchLookId = t.identifier; lastTx = t.clientX; lastTy = t.clientY;
          }
        }
      }, { passive: true });
      dom.addEventListener('touchmove', (e) => {
        if (!this.isPlaying()) return;
        for (const t of e.changedTouches) {
          if (t.identifier === touchLookId) {
            const sens = (this.settings.sensitivity || 1.0) * 0.006;
            this.player.yaw -= (t.clientX - lastTx) * sens;
            this.player.pitch = THREE.MathUtils.clamp(this.player.pitch + (t.clientY - lastTy) * sens, -1.1, 1.35);
            lastTx = t.clientX; lastTy = t.clientY;
          }
        }
      }, { passive: true });
      dom.addEventListener('touchend', (e) => {
        for (const t of e.changedTouches) if (t.identifier === touchLookId) touchLookId = null;
      }, { passive: true });
    }

    isFirstPersonActive() {
      return !this.player.drivingVehicle && (this.settings.cameraMode === 'firstperson' || this.player.camDist < 1.5);
    }

    toggleFirstPersonMode() {
      const dom = this.renderer.domElement;
      if (this.isFirstPersonActive()) {
        if (this.settings.cameraMode === 'firstperson') {
          this.settings.cameraMode = 'classic';
          window.LahmacunAuth?.saveSettings?.(this.settings);
        }
        this.player.camDist = Math.max(10, this.player.savedThirdPersonDist || 14);
        if (!this.player.shiftLock && document.pointerLockElement === dom) {
          this._gamePointerLocked = false;
          document.exitPointerLock?.();
        }
        window.SFX?.click?.();
        this.toast('🎥 Üçüncü Şahıs Kamerası [V]');
      } else {
        if (this.player.camDist >= 4) this.player.savedThirdPersonDist = this.player.camDist;
        this.player.camDist = 0;
        this.player.pitch = THREE.MathUtils.clamp(this.player.pitch, -0.5, 0.5);
        this._gamePointerLocked = true;
        dom.requestPointerLock?.();
        window.SFX?.click?.();
        this.toast('🎥 Birinci Şahıs (FPS) Modu Aktif [V]');
      }
      if (this.onHudUpdate) this.onHudUpdate(this.player, this.worldData?.meta);
    }

    toggleFlashlight() {
      this.flashlightOn = !this.flashlightOn;
      this.flashlight.intensity = this.flashlightOn ? 2.8 : 0;
      window.SFX?.click?.();
      this.toast(this.flashlightOn ? '🔦 Taktik Fener Açık [F]' : '🔦 Fener Kapatıldı');
    }

    isPlaying() { return this.mode === 'play' || this.mode === 'studio_play'; }

    isMenuBlocking() {
      const pm = document.getElementById('pause-modal');
      return !!(pm && !pm.classList.contains('hidden'));
    }

    pauseInputs() {
      this.keys = {};
      this.rmbDown = false;
      this.touchMove = { x: 0, y: 0 };
      this._gamePointerLocked = false;
    }

    _getSupportGroundY(wx, wz, curBottomY) {
      let bestY = null;
      const th = this.getTerrainHeightAt(wx, wz);
      if (th !== null) bestY = th;

      const pt = new THREE.Vector3(wx, curBottomY, wz);
      const invQ = new THREE.Quaternion();
      for (const rt of this.partRuntime.values()) {
        if (!rt.mesh.visible || rt.data.canCollide === false || rt === this.player.heldProp) continue;
        const b = rt.data.behavior;
        if (b === 'NPC' || b === 'Dummy' || b === 'QuestNPC' || b === 'Vehicle' || b === 'Coin') continue;

        const sx = rt.data.size[0] * 0.5, sy = rt.data.size[1] * 0.5, sz = rt.data.size[2] * 0.5;
        invQ.copy(rt.mesh.quaternion).invert();
        const loc = pt.clone().sub(rt.mesh.position).applyQuaternion(invQ);
        if (Math.abs(loc.x) <= sx + 0.6 && Math.abs(loc.z) <= sz + 0.6) {
          let topWorldY;
          if (rt.data.shape === 'Wedge') {
            const t = THREE.MathUtils.clamp((loc.z + sz) / (2 * sz), 0, 1);
            const localTop = -sy + t * (2 * sy);
            topWorldY = new THREE.Vector3(loc.x, localTop, loc.z).applyQuaternion(rt.mesh.quaternion).add(rt.mesh.position).y;
          } else {
            topWorldY = rt.mesh.position.y + sy;
          }
          if (topWorldY <= curBottomY + 2.8 && (bestY === null || topWorldY > bestY)) {
            bestY = topWorldY;
          }
        }
      }
      return bestY;
    }

    buildOrUpdateTerrain(terrainData) {
      while (this.terrainGroup.children.length) this.terrainGroup.remove(this.terrainGroup.children[0]);
      this.terrainMesh = null;
      if (!terrainData || !Array.isArray(terrainData.heights)) return;

      const segs = terrainData.segments || 32;
      const size = terrainData.size || 240;
      const geo = new THREE.PlaneGeometry(size, size, segs, segs);
      geo.rotateX(-Math.PI / 2);

      const posAttr = geo.attributes.position;
      const colors = new Float32Array(posAttr.count * 3);
      const biome = terrainData.biome || 'grass';

      for (let i = 0; i < posAttr.count; i++) {
        const h = terrainData.heights[i] || 0;
        posAttr.setY(i, h);
        const c = new THREE.Color();
        if (biome === 'snow') c.set(h > 8 ? '#f8fafc' : h > 2 ? '#cbd5e1' : '#64748b');
        else if (biome === 'desert') c.set(h > 7 ? '#d97706' : '#fbbf24');
        else if (biome === 'volcanic') c.set(h < -1 ? '#ff2a00' : h > 9 ? '#475569' : '#1e293b');
        else c.set(h > 14 ? '#f8fafc' : h > 7 ? '#64748b' : h < -0.5 ? '#eab308' : '#22c55e');
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.computeVertexNormals();

      const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, metalness: 0.04 });
      this.terrainMesh = new THREE.Mesh(geo, mat);
      this.terrainMesh.receiveShadow = true;
      this.terrainGroup.add(this.terrainMesh);
    }

    getTerrainHeightAt(wx, wz) {
      const td = this.worldData?.terrain;
      if (!td || !Array.isArray(td.heights)) return null;
      const size = td.size || 240;
      const segs = td.segments || 32;
      const half = size * 0.5;
      if (wx < -half || wx > half || wz < -half || wz > half) return null;

      const gx = ((wx + half) / size) * segs;
      const gz = ((wz + half) / size) * segs;
      const ix = Math.min(segs - 1, Math.max(0, Math.floor(gx)));
      const iz = Math.min(segs - 1, Math.max(0, Math.floor(gz)));
      const fx = gx - ix, fz = gz - iz;
      const stride = segs + 1;
      const h00 = td.heights[iz * stride + ix] || 0;
      const h10 = td.heights[iz * stride + ix + 1] || 0;
      const h01 = td.heights[(iz + 1) * stride + ix] || 0;
      const h11 = td.heights[(iz + 1) * stride + ix + 1] || 0;
      const h0 = h00 * (1 - fx) + h10 * fx;
      const h1 = h01 * (1 - fx) + h11 * fx;
      return h0 * (1 - fz) + h1 * fz;
    }

    applySky(skyMode = 'day', meta = null) {
      while (this.skyDecorGroup.children.length) this.skyDecorGroup.remove(this.skyDecorGroup.children[0]);
      if (skyMode === 'night') {
        this.scene.background = new THREE.Color('#070b18');
        this.scene.fog = new THREE.FogExp2('#070b18', 0.0022);
        this.hemiLight.intensity = 0.44; this.sunLight.intensity = meta?.brightness ?? 0.68; this.sunLight.color.set('#93c5fd');
        const starVerts = [];
        for (let i = 0; i < 480; i++) {
          const r = 460, theta = Math.random() * Math.PI * 2, phi = Math.random() * Math.PI * 0.48;
          starVerts.push(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) + 40, r * Math.sin(phi) * Math.sin(theta));
        }
        const sg = new THREE.BufferGeometry();
        sg.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
        this.skyDecorGroup.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2 })));
      } else if (skyMode === 'sunset') {
        this.scene.background = new THREE.Color('#e07a5f');
        this.scene.fog = new THREE.FogExp2('#f4a261', 0.0018);
        this.hemiLight.intensity = 0.84; this.sunLight.intensity = meta?.brightness ?? 1.32; this.sunLight.color.set('#fde047');
      } else {
        this.scene.background = new THREE.Color('#4aa8eb');
        this.scene.fog = new THREE.FogExp2('#cbe7fc', 0.0011);
        this.hemiLight.intensity = 0.96; this.sunLight.intensity = meta?.brightness ?? 1.44; this.sunLight.color.set('#fffbeb');
        const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82 });
        for (let i = 0; i < 16; i++) {
          const cloud = new THREE.Mesh(this.boxGeo, cloudMat);
          cloud.scale.set(28 + (i % 4) * 14, 4.5, 18 + (i % 3) * 10);
          cloud.position.set((i * 73 % 520) - 260, 132 + (i % 3) * 14, ((i * 131) % 520) - 260);
          this.skyDecorGroup.add(cloud);
        }
      }
    }

    clearScene() {
      if (this.robloxSession) {
        this.robloxSession.destroy();
        this.robloxSession = null;
      }
      while (this.worldGroup.children.length) this.worldGroup.remove(this.worldGroup.children[0]);
      while (this.terrainGroup.children.length) this.terrainGroup.remove(this.terrainGroup.children[0]);
      while (this.dynamicGroup.children.length) this.dynamicGroup.remove(this.dynamicGroup.children[0]);
      while (this.fxGroup.children.length) this.fxGroup.remove(this.fxGroup.children[0]);
      const guiLayer = document.getElementById('custom-starter-gui-layer');
      if (guiLayer) guiLayer.innerHTML = '';
      this.clearPeers();
      this.flashlightOn = false;
      this.flashlight.intensity = 0;
      if (this.physgunBeam) this.physgunBeam.visible = false;
      if (this.player.fpRig?.root) {
        this.camera.remove(this.player.fpRig.root);
      }
      this.terrainMesh = null;
      this.partRuntime.clear();
      this.projectiles = [];
      this.particles = [];
      this.player.rig = null;
      this.player.fpRig = null;
      this.player.drivingVehicle = null;
      this.player.heldProp = null;
      this.player.crouching = false;
      this.player.interactHint = '';
      this._camInitialized = false;
    }

    loadWorld(worldJson, mode = 'play', overrideSpawnPos = null) {
      this.clearScene();
      this.worldData = JSON.parse(JSON.stringify(worldJson));
      this.mode = mode;
      this.applySky(this.worldData.meta?.sky || 'day', this.worldData.meta);
      if (this.worldData.terrain) this.buildOrUpdateTerrain(this.worldData.terrain);

      for (const pData of (this.worldData.parts || [])) this.addPartToScene(pData);
      if (this.isPlaying()) this._initPlaySession(overrideSpawnPos);
      this.applySettings(this.settings);
    }

    createMeshForPart(pData) {
      if (pData.behavior === 'Vehicle') {
        const vGroup = buildVehicleMesh(pData.color || '#00d2ff');
        vGroup.position.fromArray(pData.position);
        vGroup.rotation.y = THREE.MathUtils.degToRad(pData.rotation?.[1] || 0);
        vGroup.userData.partId = pData.id;
        return vGroup;
      }

      if (pData.behavior === 'NPC' || pData.behavior === 'Dummy' || pData.behavior === 'QuestNPC') {
        const container = new THREE.Group();
        const isQuest = pData.behavior === 'QuestNPC';
        const botRig = window.BloxAvatar.createCharacterRig({
          name: pData.params?.name || (isQuest ? 'Rehber Usta' : 'NPC'),
          rigType: 'R6',
          headColor: pData.params?.headColor || '#eab696',
          torsoColor: pData.params?.torsoColor || pData.color || '#1d4ed8',
          leftArmColor: pData.params?.armColor || pData.params?.torsoColor || pData.color || '#1d4ed8',
          rightArmColor: pData.params?.armColor || pData.params?.torsoColor || pData.color || '#1d4ed8',
          leftLegColor: pData.params?.legColor || '#1e293b',
          rightLegColor: pData.params?.legColor || '#1e293b',
          hair: isQuest ? 'shaggy' : 'spiky',
          face: isQuest ? 'smile' : 'determined',
          hat: isQuest ? 'visor' : 'none',
          tagColor: isQuest ? '#34d399' : '#e2e8f0'
        }, true);
        if (pData.behavior === 'NPC') botRig.setTool('pulsesword');
        botRig.root.position.y = -2.5;
        container.add(botRig.root);
        container.position.fromArray(pData.position);
        container.userData.partId = pData.id;
        container.userData.botRig = botRig;
        return container;
      }

      const effectiveData = (pData.behavior === 'SpawnLocation' && this.mode === 'studio_edit' && (pData.transparency || 0) > 0.65)
        ? Object.assign({}, pData, { transparency: 0.35 })
        : pData;

      // Support Source .BSP / .MDL CustomVerts triangle soup directly!
      if (pData.shape === 'CustomVerts' && Array.isArray(pData.customPositions) && pData.customPositions.length >= 9) {
        const customGeo = new THREE.BufferGeometry();
        customGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pData.customPositions), 3));
        customGeo.computeVertexNormals();
        const mat = window.BloxTextures.createPartMaterial(effectiveData);
        if (!Array.isArray(mat)) mat.side = THREE.DoubleSide;
        const mesh = new THREE.Mesh(customGeo, mat);
        mesh.position.fromArray(pData.position);
        mesh.rotation.set(
          THREE.MathUtils.degToRad(pData.rotation?.[0] || 0),
          THREE.MathUtils.degToRad(pData.rotation?.[1] || 0),
          THREE.MathUtils.degToRad(pData.rotation?.[2] || 0)
        );
        mesh.castShadow = pData.castShadow !== false;
        mesh.receiveShadow = true;
        mesh.userData.partId = pData.id;
        return mesh;
      }

      let geo = this.boxGeo;
      if (pData.shape === 'Sphere') geo = this.sphereGeo;
      else if (pData.shape === 'Cylinder') geo = this.cylGeo;
      else if (pData.shape === 'Cone') geo = this.coneGeo;
      else if (pData.shape === 'Wedge') geo = this.wedgeGeo;

      const mat = window.BloxTextures.createPartMaterial(effectiveData);
      const mesh = new THREE.Mesh(geo, mat);
      if (this.isPlaying() && (pData.transparency || 0) >= 0.99) {
        mesh.visible = false;
      }
      mesh.position.fromArray(pData.position);
      mesh.scale.fromArray(pData.size);
      mesh.rotation.set(
        THREE.MathUtils.degToRad(pData.rotation?.[0] || 0),
        THREE.MathUtils.degToRad(pData.rotation?.[1] || 0),
        THREE.MathUtils.degToRad(pData.rotation?.[2] || 0)
      );
      mesh.castShadow = pData.castShadow !== false && (pData.transparency || 0) < 0.5;
      mesh.receiveShadow = true;
      mesh.userData.partId = pData.id;

      if (pData.pointLight) {
        const pl = new THREE.PointLight(pData.color || '#ffffff', 1.8, 46);
        pl.position.set(0, 0.5, 0);
        mesh.add(pl);
      }

      if (pData.behavior === 'Victory') {
        const lbl = makeBillboardLabel('🏆 BİTİŞ KUPASI 🏆', 'rgba(16,185,129,0.92)', '#ffffff');
        lbl.position.set(0, 1.0, 0); lbl.scale.set(1.8, 0.32, 1);
        mesh.add(lbl);
      } else if (pData.behavior === 'ToolGiver' && pData.params?.tool) {
        const toolNames = {
          pulsesword: 'LINKED SWORD', jetpack: 'JETPACK', grapple: 'KANCA',
          speedcoil: 'SPEED COIL', crowbar: 'LEVYE (SOURCE)', physgun: 'FİZİK SİLAHI'
        };
        const lbl = makeBillboardLabel(`⚡ ${toolNames[pData.params.tool] || pData.params.tool.toUpperCase()}`, 'rgba(6,182,212,0.9)', '#ffffff');
        lbl.position.set(0, 3.5, 0); lbl.scale.set(1.2, 1.5, 1);
        mesh.add(lbl);
      }
      return mesh;
    }

    addPartToScene(pData) {
      const mesh = this.createMeshForPart(pData);
      this.worldGroup.add(mesh);
      const rt = {
        data: pData,
        mesh,
        basePos: new THREE.Vector3().fromArray(pData.position),
        prevPos: new THREE.Vector3().fromArray(pData.position),
        vel: new THREE.Vector3(),
        physVel: new THREE.Vector3(),
        fadeState: 'solid',
        fadeTimer: 0,
        touchCooldown: 0,
        scriptHooks: null,
        npcState: pData.behavior === 'NPC' ? { hp: pData.params?.hp || 100, maxHp: pData.params?.hp || 100, velY: 0, atkCooldown: 0, deadTimer: 0 } : null
      };
      this.partRuntime.set(pData.id, rt);
      return rt;
    }

    rebuildPartMesh(partId) {
      const rt = this.partRuntime.get(partId);
      if (!rt) return null;
      this.worldGroup.remove(rt.mesh);
      rt.mesh = this.createMeshForPart(rt.data);
      rt.basePos.fromArray(rt.data.position);
      this.worldGroup.add(rt.mesh);
      return rt.mesh;
    }

    removePart(partId) {
      const rt = this.partRuntime.get(partId);
      if (!rt) return;
      if (this.player.heldProp === rt) this.player.heldProp = null;
      this.worldGroup.remove(rt.mesh);
      this.partRuntime.delete(partId);
      if (this.worldData) this.worldData.parts = this.worldData.parts.filter(x => x.id !== partId);
    }

    _initPlaySession(overrideSpawnPos = null) {
      let spawn = new THREE.Vector3(0, 6, 0);
      if (overrideSpawnPos) {
        spawn.copy(overrideSpawnPos);
      } else {
        for (const rt of this.partRuntime.values()) {
          if (rt.data.behavior === 'SpawnLocation') {
            spawn.set(rt.data.position[0], rt.data.position[1] + rt.data.size[1] * 0.5 + 0.6, rt.data.position[2]);
            break;
          }
        }
      }
      this.player.spawnPos.copy(spawn);
      this.player.pos.copy(spawn);
      this.player.vel.set(0, 0, 0);
      this.player.drivingVehicle = null;
      this.player.heldProp = null;
      this.player.crouching = false;
      this.player.vehicleSpeed = 0;
      this.player.hp = 100;
      this.player.deadTimer = 0;
      this.player.coins = 0;
      this.player.score = 0;
      this.player.stage = 1;
      this.player.questsCompleted.clear();
      this.player.victoryReached = false;
      this.player.shiftLock = false;
      this._camInitialized = false;

      // Register custom .rbxl StarterPack tools!
      this.player.customToolsMap.clear();
      for (const ct of (this.worldData.meta?.customTools || [])) {
        if (ct?.name) this.player.customToolsMap.set(ct.name, ct);
      }

      const acc = window.LahmacunAuth?.getCurrentAccount();
      const mergedTools = [...(this.worldData.meta?.starterTools || [])];
      for (const ctName of this.player.customToolsMap.keys()) {
        if (!mergedTools.includes(ctName)) mergedTools.push(ctName);
      }
      (acc?.equippedGears || []).forEach(g => { if (!mergedTools.includes(g)) mergedTools.push(g); });
      this.player.tools = mergedTools;
      this.player.equippedIdx = -1;

      const avatarCfg = Object.assign({}, window.BloxAvatar.DEFAULT_AVATAR, acc?.avatar || {}, {
        name: acc?.displayName || 'Oyuncu',
        rigType: 'R6',
        isFounder: acc?.role === 'admin'
      });
      this.player.rig = window.BloxAvatar.createCharacterRig(avatarCfg, true);
      this.player.rig.customToolsMap = this.player.customToolsMap;
      this.player.rig.root.position.copy(this.player.pos);
      this.player.rig.setTool(null);
      this.dynamicGroup.add(this.player.rig.root);

      if (window.BloxAvatar.createFirstPersonViewModel) {
        this.player.fpRig = window.BloxAvatar.createFirstPersonViewModel(avatarCfg);
        this.player.fpRig.setTool(null, this.player.customToolsMap);
        this.camera.add(this.player.fpRig.root);
      }
      this.player.speedBoostBonus = 0;

      this.renderCustomStarterGui();
      if (window.RobloxVM) {
        this.robloxSession = new window.RobloxVM.RobloxWorldSession(this);
        this.robloxSession.startAllScripts();
      } else {
        for (const rt of this.partRuntime.values()) {
          if (rt.data.script && rt.data.script.trim()) this._compileScriptForPart(rt);
        }
      }
      if (this.onHudUpdate) this.onHudUpdate(this.player, this.worldData.meta);
    }

    renderCustomStarterGui() {
      const layer = document.getElementById('custom-starter-gui-layer');
      if (!layer) return;
      layer.innerHTML = '';
      const guis = this.worldData?.meta?.starterGui;
      if (!Array.isArray(guis) || guis.length === 0) return;

      const domById = new Map();
      guis.forEach(g => {
        const isBtn = g.type === 'TextButton';
        const isInput = g.rbxClass === 'TextBox';
        const isContainerOnly = g.type === 'Frame' || g.rbxClass === 'ImageLabel' || g.rbxClass === 'ScrollingFrame';
        const el = document.createElement(isInput ? 'input' : isBtn ? 'button' : 'div');
        el.className = 'runtime-gui-elem ' + (isBtn ? 'runtime-gui-btn' : '');
        if (g.visible === false) el.style.display = 'none';

        if (g.udimPos) {
          el.style.left = `calc(${(g.udimPos.xs || 0) * 100}% + ${g.udimPos.xo || 0}px)`;
          el.style.top = `calc(${(g.udimPos.ys || 0) * 100}% + ${g.udimPos.yo || 0}px)`;
        } else {
          el.style.left = (g.x ?? 5) + '%';
          el.style.top = (g.y ?? 15) + '%';
        }
        if (g.udimSize) {
          el.style.width = `calc(${(g.udimSize.xs || 0) * 100}% + ${g.udimSize.xo || 0}px)`;
          el.style.height = `calc(${(g.udimSize.ys || 0) * 100}% + ${g.udimSize.yo || 0}px)`;
        } else {
          el.style.width = (g.w || 180) + 'px';
          el.style.height = (g.h || 44) + 'px';
        }
        if (Array.isArray(g.anchorPoint) && (g.anchorPoint[0] || g.anchorPoint[1])) {
          el.style.transform = `translate(${-(g.anchorPoint[0] || 0) * 100}%, ${-(g.anchorPoint[1] || 0) * 100}%)`;
        }

        const isTransBg = g.bg === 'transparent' || (g.bgTrans !== undefined && g.bgTrans >= 0.98);
        el.style.background = isTransBg ? 'transparent' : (g.bg || 'rgba(15, 23, 42, 0.88)');
        el.style.color = g.color || '#ffffff';

        const bw = g.borderWidth !== undefined ? Number(g.borderWidth) : (isTransBg ? 0 : 2);
        el.style.border = bw > 0 ? `${bw}px solid ${g.borderColor || '#3b82f6'}` : 'none';
        if (isTransBg && bw === 0) el.style.boxShadow = 'none';
        if (g.clips) el.style.overflow = 'hidden';
        if (g.borderRadius !== undefined) el.style.borderRadius = `${g.borderRadius}px`;
        el.style.fontSize = (g.fontSize || 14) + 'px';
        if (isContainerOnly && !g.text) el.style.padding = '0';

        if (g.imageAssetId && window.BloxTextures?.resolveRbxAssetUrl) {
          window.BloxTextures.resolveRbxAssetUrl(g.imageAssetId, (url) => {
            el.style.backgroundImage = `url("${url}")`;
            el.style.backgroundSize = 'contain';
            el.style.backgroundRepeat = 'no-repeat';
            el.style.backgroundPosition = 'center';
          });
        }

        if (isInput) {
          el.value = g.text || '';
          el.style.pointerEvents = 'auto';
        } else if (!isContainerOnly || g.text) {
          if (g.richText || /<font\b|<b>|<i>|<u>/i.test(g.text || '')) {
            el.innerHTML = sanitizeRobloxRichText(g.text || '');
          } else {
            el.textContent = g.text || '';
          }
        }

        g._domEl = el;
        domById.set(g.id, el);

        if (isBtn) {
          el.onclick = (ev) => {
            ev.stopPropagation();
            window.SFX?.click?.();
            const gWrap = this.robloxSession?.guiWrappers?.get(g.id);
            if (gWrap?._clickSig) gWrap._clickSig._fire();

            const act = g.action || 'none';
            if (act === 'none' && g.localScript) return;
            if (act === 'speed_boost') {
              this.player.speedBoostBonus = this.player.speedBoostBonus > 0 ? 0 : 18;
              this.toast(this.player.speedBoostBonus > 0 ? '⚡ Süper Hız Aktif!' : '⚡ Normal Hıza Dönüldü');
            } else if (act === 'super_jump') {
              const pwr = parseFloat(g.actionParam) || 92;
              this.player.vel.y = pwr;
              this.player.onGround = false;
              window.SFX?.spring?.();
            } else if (act === 'give_sword') {
              this.givePlayerTool('pulsesword');
              this.toast('🗡️ Klasik Linked Sword Kuşanıldı!');
            } else if (act === 'give_jetpack') {
              this.givePlayerTool('jetpack');
              this.toast('🚀 Roket Jetpack Kuşanıldı!');
            } else if (act === 'heal') {
              this.player.hp = this.player.maxHp;
              window.SFX?.checkpoint?.();
              this.toast('💚 Can Tamamen Dolduruldu!');
            } else if (act === 'teleport_spawn') {
              this.player.pos.copy(this.player.spawnPos);
              this.player.vel.set(0, 0, 0);
              window.SFX?.checkpoint?.();
              this.toast('💠 Başlangıç Noktasına Işınlandın!');
            } else if (act === 'toast') {
              this.toast(g.actionParam || g.text || 'Butona Tıklandı!');
            }
          };
        }
      });

      guis.forEach(g => {
        const el = domById.get(g.id);
        const parEl = g.parentId ? domById.get(g.parentId) : null;
        if (parEl) parEl.appendChild(el);
        else layer.appendChild(el);
      });
    }

    // ==================== VEHICLE, NPC & SOURCE PROP PICKUP [E] ====================
    tryInteractOrDrive() {
      if (this.player.heldProp) {
        this.player.heldProp.physVel.copy(this.player.vel).multiplyScalar(0.5);
        this.player.heldProp = null;
        window.SFX?.click?.();
        return;
      }

      if (this.player.drivingVehicle) {
        this.player.drivingVehicle = null;
        if (this.player.rig) this.player.rig.seated = false;
        this.player.pos.y += 2.6;
        this.player.vel.set(0, 18, 0);
        window.SFX?.jump();
        return;
      }

      let nearestProp = null, bestPropDist = 11.5;
      for (const rt of this.partRuntime.values()) {
        if (!rt.mesh.visible) continue;
        const dist = rt.mesh.position.distanceTo(this.player.pos);
        if (rt.data.behavior === 'Vehicle' && dist < 11) {
          this.player.drivingVehicle = rt;
          this.player.vehicleSpeed = 0;
          if (this.player.rig) this.player.rig.seated = true;
          window.SFX?.buy();
          window.LahmacunAuth?.grantGameplayReward(10, 40, 'DRIVER', this.worldData?.meta?.id);
          this.toast('🚗 ' + window.I18N.t('vehicle_prompt'));
          return;
        }
        if (rt.data.behavior === 'QuestNPC' && dist < 9.5) {
          const msg = rt.data.params?.dialogText || window.I18N.t(rt.data.params?.dialogKey || 'tut_npc_welcome');
          this.toast(`💬 ${rt.data.params?.name || 'NPC'}: ${msg}`);
          window.SFX?.checkpoint();
          return;
        }
        // Source Engine [E] Prop Pickup on unanchored parts!
        if (rt.data.anchored === false && rt.data.behavior === 'Normal' && dist < bestPropDist && Math.max(...rt.data.size) <= 14) {
          bestPropDist = dist;
          nearestProp = rt;
        }
      }

      if (nearestProp) {
        this.player.heldProp = nearestProp;
        nearestProp.physVel.set(0, 0, 0);
        window.SFX?.click?.();
        this.toast(`📦 "${nearestProp.data.name}" tutuldu ([E] Bırak • Sol Tık Fırlat)`);
      }
    }

    _compileScriptForPart(rt) {
      const engine = this;
      const partApi = {
        get name() { return rt.data.name; },
        get position() { return { x: rt.mesh.position.x, y: rt.mesh.position.y, z: rt.mesh.position.z }; },
        setPosition(x, y, z) { rt.mesh.position.set(x, y, z); },
        move(dx, dy, dz) { rt.mesh.position.x += dx; rt.mesh.position.y += dy; rt.mesh.position.z += dz; },
        rotate(rx, ry, rz) {
          rt.mesh.rotation.x += THREE.MathUtils.degToRad(rx);
          rt.mesh.rotation.y += THREE.MathUtils.degToRad(ry);
          rt.mesh.rotation.z += THREE.MathUtils.degToRad(rz);
        },
        setColor(hex) {
          rt.data.color = hex;
          const mats = Array.isArray(rt.mesh.material) ? rt.mesh.material : [rt.mesh.material];
          mats.forEach(m => m?.color?.set(hex));
        },
        playSound(freq = 640) { window.SFX?.tone(freq, freq * 1.4, 0.18, 'triangle', 0.2); },
        destroy() { rt.mesh.visible = false; }
      };
      const playerApi = {
        giveCoins(n) {
          engine.player.coins += n;
          window.LahmacunAuth?.grantGameplayReward(Math.min(50, n), n * 2, '', engine.worldData?.meta?.id);
          window.SFX?.coin();
        },
        heal(hp) { engine.player.hp = Math.min(engine.player.maxHp, engine.player.hp + hp); },
        launch(vy) { engine.player.vel.y = vy; engine.player.onGround = false; window.SFX?.spring(); },
        teleport(x, y, z) { engine.player.pos.set(x, y, z); engine.player.vel.set(0, 0, 0); },
        giveTool(t) { engine.givePlayerTool(t); }
      };
      const workspaceApi = {
        toast(txt) { engine.toast(String(txt)); },
        setSky(s) { engine.applySky(s); }
      };
      const printFn = (...args) => engine.log(`[${rt.data.name}] ` + args.map(String).join(' '), 'print');

      try {
        const jsSource = transpileLahmacunScript(rt.data.script);
        if (/\b(__proto__|prototype|constructor|import\s*\(|Function\b|eval\b|localStorage\b|sessionStorage\b|HostBridge\b|LahmacunAuth\b|XMLHttpRequest\b|WebSocket\b|fetch\b)\b/.test(jsSource)) {
          throw new Error('Güvenlik duvarı: İzin verilmeyen erişim engellendi.');
        }
        const wrapper = new Function(
          'part', 'player', 'world', 'workspace', 'print',
          'window', 'document', 'localStorage', 'sessionStorage', 'fetch', 'XMLHttpRequest', 'WebSocket', 'HostBridge', 'chrome', 'LahmacunAuth', 'globalThis', 'self', 'top', 'parent',
          `"use strict";\n${jsSource}\nreturn {
            onStart: typeof onStart === 'function' ? onStart : null,
            onUpdate: typeof onUpdate === 'function' ? onUpdate : null,
            onTouch: typeof onTouch === 'function' ? onTouch : null,
            onClick: typeof onClick === 'function' ? onClick : null
          };`
        );
        rt.scriptHooks = wrapper(partApi, playerApi, workspaceApi, workspaceApi, printFn);
        if (rt.scriptHooks.onStart) rt.scriptHooks.onStart();
      } catch (err) {
        this.log(`[LahmacunScript Hatası - ${rt.data.name}]: ${err.message}`, 'err');
      }
    }

    givePlayerTool(toolId) {
      if (!this.player.tools.includes(toolId)) {
        this.player.tools.push(toolId);
        this.equipToolSlot(this.player.tools.length - 1);
        window.SFX?.buy();
      }
    }

    equipToolSlot(idx) {
      if (idx < 0 || idx >= this.player.tools.length) return;
      const prevTool = this.player.equippedIdx >= 0 ? this.player.tools[this.player.equippedIdx] : null;
      if (prevTool) this.robloxSession?.notifyCustomToolEquipped(prevTool, false);

      if (this.player.equippedIdx === idx) {
        this.player.equippedIdx = -1;
        this.player.rig?.setTool(null);
        this.player.fpRig?.setTool(null, this.player.customToolsMap);
      } else {
        this.player.equippedIdx = idx;
        const nextTool = this.player.tools[idx];
        this.player.rig?.setTool(nextTool);
        this.player.fpRig?.setTool(nextTool, this.player.customToolsMap);
        this.robloxSession?.notifyCustomToolEquipped(nextTool, true);
        window.SFX?.click();
      }
      if (this.onHudUpdate) this.onHudUpdate(this.player, this.worldData?.meta);
    }

    _handlePlayClick(e) {
      if (this.player.deadTimer > 0) return;

      // Throw held Source physics prop on left click!
      if (this.player.heldProp) {
        const lookDir = new THREE.Vector3(-Math.sin(this.player.yaw) * Math.cos(this.player.pitch), -Math.sin(this.player.pitch), -Math.cos(this.player.yaw) * Math.cos(this.player.pitch)).normalize();
        this.player.heldProp.physVel.copy(lookDir).multiplyScalar(68);
        this.player.heldProp.physVel.y += 12;
        this.spawnBurst(this.player.heldProp.mesh.position, '#38bdf8', 8);
        this.player.heldProp = null;
        this.player.fpRig?.triggerSwing();
        window.SFX?.spring?.();
        return;
      }

      const rect = this.renderer.domElement.getBoundingClientRect();
      const lockedCenter = this.player.shiftLock || this.isFirstPersonActive();
      const ndc = new THREE.Vector2(
        lockedCenter ? 0 : ((e.clientX - rect.left) / rect.width) * 2 - 1,
        lockedCenter ? 0 : -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(ndc, this.camera);
      const visibleMeshes = [];
      for (const rt of this.partRuntime.values()) if (rt.mesh.visible) visibleMeshes.push(rt.mesh);
      const hits = raycaster.intersectObjects(visibleMeshes, true);
      let hitPartId = null, hitPoint = null;
      if (hits.length > 0) {
        hitPoint = hits[0].point;
        let obj = hits[0].object;
        while (obj && !obj.userData.partId) obj = obj.parent;
        if (obj) hitPartId = obj.userData.partId;
      }

      if (hitPartId) {
        const rt = this.partRuntime.get(hitPartId);
        if (rt?.data?.customSound) {
          const cs = rt.data.customSound;
          window.SFX?.tone(cs.freq || 520, cs.endFreq || 880, cs.duration || 0.22, cs.wave || 'triangle', 0.22);
        }
        if (rt?.scriptHooks?.onClick && hits[0].distance < 36) {
          try { rt.scriptHooks.onClick(); } catch (err) { this.log(err.message, 'err'); }
        }
        if (rt && hits[0].distance < 36) {
          this.robloxSession?.notifyPartClicked(rt);
        }
      }

      const activeTool = this.player.equippedIdx >= 0 ? this.player.tools[this.player.equippedIdx] : null;
      if (!activeTool || this.player.toolCooldown > 0) return;

      // Custom .rbxl Tool Activated signal!
      if (this.player.customToolsMap.has(activeTool)) {
        this.player.toolCooldown = 0.22;
        this.player.rig?.triggerSwing();
        this.player.fpRig?.triggerSwing();
        window.SFX?.click?.();
        this.robloxSession?.notifyCustomToolActivated(activeTool);
        return;
      }

      if (activeTool === 'pulsesword' || activeTool === 'sword' || activeTool === 'crowbar') {
        const isCrowbar = activeTool === 'crowbar';
        this.player.toolCooldown = isCrowbar ? 0.20 : 0.26;
        this.player.rig?.triggerSwing();
        this.player.fpRig?.triggerSwing();
        if (isCrowbar) window.SFX?.tone?.(920, 420, 0.09, 'sawtooth', 0.22);
        else window.SFX?.swordSwing();

        if (!isCrowbar) {
          const fwd = new THREE.Vector3(Math.sin(this.player.rig.root.rotation.y), 0, Math.cos(this.player.rig.root.rotation.y));
          this.player.vel.x += fwd.x * 11;
          this.player.vel.z += fwd.z * 11;
        } else if (hitPartId && hits[0].distance < 11) {
          const hitRt = this.partRuntime.get(hitPartId);
          this.spawnBurst(hitPoint, '#f97316', 7);
          window.SFX?.tone?.(1350, 680, 0.11, 'square', 0.24);
          if (hitRt && hitRt.data.anchored === false) {
            const impulse = hitPoint.clone().sub(this.player.pos).normalize().multiplyScalar(42);
            impulse.y = 14;
            hitRt.physVel.add(impulse);
          }
        }

        for (const rt of this.partRuntime.values()) {
          if (rt.mesh.visible && rt.data.behavior === 'NPC' && rt.npcState && rt.npcState.deadTimer <= 0) {
            if (rt.mesh.position.distanceTo(this.player.pos) < 9.5) {
              rt.npcState.hp -= isCrowbar ? 65 : 55;
              window.SFX?.swordHit();
              this.spawnBurst(rt.mesh.position, isCrowbar ? '#ef4444' : '#10b981', 12);
              if (rt.npcState.hp <= 0) {
                rt.npcState.deadTimer = 5.0;
                rt.mesh.visible = false;
                this.player.score += 100;
                window.LahmacunAuth?.grantGameplayReward(20, 60, 'WARRIOR', this.worldData?.meta?.id);
              }
            }
          }
        }
      } else if (activeTool === 'physgun' && hitPartId && hits[0].distance < 95) {
        const hitRt = this.partRuntime.get(hitPartId);
        if (hitRt && hitRt.data.behavior === 'Normal' && !hitRt.data.locked && Math.max(...hitRt.data.size) <= 24) {
          hitRt.data.anchored = false;
          this.player.heldProp = hitRt;
          this.player.fpRig?.triggerSwing();
          this.spawnBurst(hitPoint, '#38bdf8', 10);
          window.SFX?.tone?.(520, 960, 0.14, 'sine', 0.2);
          this.toast(`🔫 Fizik Silahı: "${hitRt.data.name}" yakalandı!`);
        }
      } else if (activeTool === 'grapple' && hitPoint && hits[0].distance < 110) {
        this.player.toolCooldown = 0.45;
        this.player.rig?.triggerSwing();
        this.player.fpRig?.triggerSwing();
        window.SFX?.spring();
        const pull = hitPoint.clone().sub(this.player.pos).normalize();
        this.player.vel.copy(pull.multiplyScalar(72));
        this.player.vel.y = Math.max(this.player.vel.y, 28);
        this.player.onGround = false;
        this.spawnBurst(hitPoint, '#8b5cf6', 10);
      }
    }

    spawnBurst(origin, colorHex = '#10b981', count = 12) {
      const q = this.settings.graphicsMode === 'auto' ? 8 : (this.settings.graphicsQuality || 8);
      const n = q <= 3 ? Math.max(3, Math.floor(count * 0.4)) : count;
      for (let i = 0; i < n; i++) {
        const m = new THREE.Mesh(this.boxGeo, new THREE.MeshBasicMaterial({ color: colorHex }));
        m.scale.setScalar(0.42 + Math.random() * 0.42);
        m.position.copy(origin);
        this.fxGroup.add(m);
        this.particles.push({
          mesh: m,
          vel: new THREE.Vector3((Math.random() - 0.5) * 24, Math.random() * 22 + 4, (Math.random() - 0.5) * 24),
          life: 0.7 + Math.random() * 0.4
        });
      }
    }

    killPlayer(reason = 'Respawning...') {
      if (this.player.deadTimer > 0) return;
      this.player.drivingVehicle = null;
      this.player.heldProp = null;
      if (this.player.rig) this.player.rig.seated = false;
      this.player.hp = 0;
      this.player.deadTimer = 1.2;
      window.SFX?.oof();
      if (this.player.rig) {
        this.player.rig.root.visible = false;
        this.spawnBurst(this.player.pos.clone().add(new THREE.Vector3(0, 3, 0)), '#10b981', 14);
      }
      this.toast(`💫 ${reason}`);
    }

    respawnPlayer() {
      this.player.hp = this.player.maxHp;
      this.player.deadTimer = 0;
      this.player.pos.copy(this.player.spawnPos);
      this.player.vel.set(0, 0, 0);
      if (this.player.rig) {
        this.player.rig.root.visible = true;
        this.player.rig.root.position.copy(this.player.pos);
      }
    }

    _updateWorldAndPeers(dt, elapsed) {
      const now = performance.now();
      const peerDamp = dampFactor(18, dt);

      // Ultra-smooth dead-reckoning & exponential damping for all remote multiplayer peers!
      for (const [pk, peer] of this.remotePeers.entries()) {
        if (now - peer.lastSeen > 22000) {
          this.peersGroup.remove(peer.rig.root);
          this.remotePeers.delete(pk);
          for (const uid of peer.userIds) this.userIdToPeerKey.delete(uid);
          continue;
        }
        peer.targetPos.addScaledVector(peer.targetVel, dt * 0.45);
        peer.targetVel.multiplyScalar(Math.max(0, 1 - dt * 6));
        peer.rig.root.position.lerp(peer.targetPos, peerDamp);
        peer.rig.root.rotation.y += shortestAngleDiff(peer.targetRotY, peer.rig.root.rotation.y) * peerDamp;
        peer.rig.crouching = !!peer.crouching;
        peer.rig.animate(dt, peer.speed, peer.onGround);
      }

      // Hold picked-up Source prop smoothly in front of camera!
      if (this.player.heldProp) {
        const hp = this.player.heldProp;
        const lookDir = new THREE.Vector3(-Math.sin(this.player.yaw) * Math.cos(this.player.pitch), -Math.sin(this.player.pitch), -Math.cos(this.player.yaw) * Math.cos(this.player.pitch)).normalize();
        const holdTarget = this.player.pos.clone().add(new THREE.Vector3(0, 3.8, 0)).addScaledVector(lookDir, 7.2);
        hp.mesh.position.lerp(holdTarget, dampFactor(22, dt));
        hp.data.position = [hp.mesh.position.x, hp.mesh.position.y, hp.mesh.position.z];
      }

      const worldGrav = this.worldData?.meta?.gravity || 115;

      for (const rt of this.partRuntime.values()) {
        const b = rt.data.behavior;
        const params = rt.data.params || {};
        rt.prevPos.copy(rt.mesh.position);
        if (rt.touchCooldown > 0) rt.touchCooldown = Math.max(0, rt.touchCooldown - dt);

        // Simple Source rigid-prop gravity & bounce for unanchored Normal parts!
        if (rt.data.anchored === false && b === 'Normal' && rt !== this.player.heldProp && rt.data.shape !== 'CustomVerts') {
          rt.physVel.y -= worldGrav * dt;
          rt.mesh.position.addScaledVector(rt.physVel, dt);
          const halfY = rt.data.size[1] * 0.5;
          const gY = this._getSupportGroundY(rt.mesh.position.x, rt.mesh.position.z, rt.mesh.position.y - halfY + 0.5);
          if (gY !== null && rt.mesh.position.y - halfY <= gY) {
            rt.mesh.position.y = gY + halfY;
            if (rt.physVel.y < -12) rt.physVel.y = -rt.physVel.y * 0.28;
            else rt.physVel.y = 0;
            rt.physVel.x *= Math.max(0, 1 - dt * 5.5);
            rt.physVel.z *= Math.max(0, 1 - dt * 5.5);
          }
          if (rt.mesh.position.y < -80) {
            rt.mesh.position.copy(rt.basePos);
            rt.physVel.set(0, 0, 0);
          }
          rt.data.position = [rt.mesh.position.x, rt.mesh.position.y, rt.mesh.position.z];
        } else if (b === 'Coin') {
          if (rt.fadeState === 'collected') {
            rt.fadeTimer -= dt;
            if (rt.fadeTimer <= 0) { rt.fadeState = 'solid'; rt.mesh.visible = true; }
          } else {
            rt.mesh.rotation.y += dt * 3.0;
            rt.mesh.position.y = rt.basePos.y + Math.sin(elapsed * 3.5 + rt.basePos.x) * 0.35;
          }
        } else if (b === 'Victory') {
          rt.mesh.rotation.y += dt * 1.8;
        } else if (b === 'Spinner') {
          rt.mesh.rotation.y += dt * (params.speed || 1.8);
        } else if (b === 'Moving') {
          const axis = params.axis || 'x';
          rt.mesh.position.copy(rt.basePos);
          rt.mesh.position[axis] = rt.basePos[axis] + Math.sin(elapsed * (params.speed ?? 2.0)) * (params.range ?? 8);
        } else if (b === 'Disappearing') {
          if (rt.fadeState === 'fading') {
            rt.fadeTimer -= dt;
            if (rt.fadeTimer <= 0) { rt.fadeState = 'gone'; rt.fadeTimer = params.respawn || 2.5; rt.mesh.visible = false; }
          } else if (rt.fadeState === 'gone') {
            rt.fadeTimer -= dt;
            if (rt.fadeTimer <= 0) { rt.fadeState = 'solid'; rt.mesh.visible = true; }
          }
        } else if (b === 'QuestNPC' || b === 'Dummy') {
          rt.mesh.userData.botRig?.animate(dt, 0, true);
        } else if (b === 'NPC' && rt.npcState) {
          if (rt.npcState.deadTimer > 0) {
            rt.npcState.deadTimer -= dt;
            if (rt.npcState.deadTimer <= 0) { rt.npcState.hp = rt.npcState.maxHp; rt.mesh.position.copy(rt.basePos); rt.mesh.visible = true; }
          } else {
            const botRig = rt.mesh.userData.botRig;
            const toP = this.player.pos.clone().sub(rt.mesh.position);
            const dist = Math.hypot(toP.x, toP.z);
            let spd = 0;
            if (dist < 42 && dist > 2.6) {
              spd = params.speed || 13;
              rt.mesh.position.x += (toP.x / dist) * spd * dt;
              rt.mesh.position.z += (toP.z / dist) * spd * dt;
              rt.mesh.rotation.y += shortestAngleDiff(Math.atan2(toP.x, toP.z), rt.mesh.rotation.y) * dampFactor(12, dt);
            }
            botRig?.animate(dt, spd, true);
          }
        }

        if (rt.scriptHooks?.onUpdate) {
          try { rt.scriptHooks.onUpdate(dt); } catch (_) {}
        }
        rt.vel.copy(rt.mesh.position).sub(rt.prevPos).divideScalar(Math.max(dt, 0.0001));
      }
      this.robloxSession?.stepFrame(dt);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        pt.vel.y -= 55 * dt;
        pt.mesh.position.addScaledVector(pt.vel, dt);
        if (pt.life <= 0) { this.fxGroup.remove(pt.mesh); this.particles.splice(i, 1); }
      }
    }

    _updatePlayerAndVehicles(dt) {
      const p = this.player;
      if (p.toolCooldown > 0) p.toolCooldown = Math.max(0, p.toolCooldown - dt);
      if (p.deadTimer > 0) {
        p.deadTimer -= dt;
        if (p.deadTimer <= 0) this.respawnPlayer();
        return;
      }

      const blocked = this.isMenuBlocking();
      let mx = blocked ? 0 : (this.touchMove.x || 0);
      let mz = blocked ? 0 : (this.touchMove.y || 0);
      if (!blocked) {
        if (this.keys['KeyW'] || this.keys['ArrowUp']) mz -= 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) mz += 1;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;
      }

      if (p.drivingVehicle) {
        const vRt = p.drivingVehicle;
        const maxSpd = vRt.data.params?.maxSpeed || 58;
        const turnRate = vRt.data.params?.turnSpeed || 2.35;
        const throttle = -mz;

        if (Math.abs(throttle) > 0.05) {
          p.vehicleSpeed = THREE.MathUtils.lerp(p.vehicleSpeed, throttle * maxSpd, dampFactor(4.2, dt));
        } else {
          p.vehicleSpeed = THREE.MathUtils.lerp(p.vehicleSpeed, 0, dampFactor(5.0, dt));
        }

        if (Math.abs(p.vehicleSpeed) > 1.0) {
          vRt.mesh.rotation.y -= mx * turnRate * dt * Math.sign(p.vehicleSpeed);
        }

        const heading = vRt.mesh.rotation.y;
        vRt.mesh.position.x += Math.sin(heading) * p.vehicleSpeed * dt;
        vRt.mesh.position.z += Math.cos(heading) * p.vehicleSpeed * dt;

        vRt.velY = (vRt.velY || 0) - 95 * dt;
        vRt.mesh.position.y += vRt.velY * dt;
        const wheelRestOffset = 1.40;
        const gY = this._getSupportGroundY(vRt.mesh.position.x, vRt.mesh.position.z, vRt.mesh.position.y - wheelRestOffset + 0.8);
        if (gY !== null && vRt.mesh.position.y - wheelRestOffset <= gY) {
          vRt.mesh.position.y = gY + wheelRestOffset;
          if (vRt.velY < 0) vRt.velY = 0;
        }
        if (vRt.mesh.position.y < -65) {
          vRt.mesh.position.copy(vRt.basePos);
          vRt.velY = 0;
          this.killPlayer('Araç boşluğa düştü!');
          return;
        }
        (vRt.mesh.userData.wheels || []).forEach(w => { w.rotation.x += p.vehicleSpeed * dt * 0.6; });

        p.pos.copy(vRt.mesh.position).add(new THREE.Vector3(0, 0.9, -0.3));
        p.vel.set(Math.sin(heading) * p.vehicleSpeed, 0, Math.cos(heading) * p.vehicleSpeed);
        if (p.rig) {
          p.rig.root.position.copy(p.pos);
          p.rig.root.rotation.y = heading;
          p.rig.animate(dt, 0, true);
        }
        this._resolvePlayerCollisions();
      } else {
        const activeTool = p.equippedIdx >= 0 ? p.tools[p.equippedIdx] : null;
        const coilBoost = (activeTool === 'speedcoil' || activeTool === 'coil') ? 1.45 : 1.0;
        const crouchMult = p.crouching ? 0.52 : 1.0;
        const baseSpeed = ((this.worldData?.meta?.walkSpeed || 21) + (p.speedBoostBonus || 0)) * coilBoost * crouchMult;
        const jumpPower = (this.worldData?.meta?.jumpPower || 52) * (coilBoost > 1 ? 1.28 : 1.0);
        const gravity = this.worldData?.meta?.gravity || 115;

        const moveVec = new THREE.Vector3();
        if (mx !== 0 || mz !== 0) {
          const len = Math.max(1, Math.hypot(mx, mz));
          const nx = mx / len, nz = mz / len;
          const sinY = Math.sin(p.yaw), cosY = Math.cos(p.yaw);
          moveVec.x = nx * cosY + nz * sinY;
          moveVec.z = -nx * sinY + nz * cosY;
          if (this.settings.cameraMode === 'follow' && !this.rmbDown && !p.shiftLock) {
            p.yaw -= nx * 1.4 * dt;
          }
        }

        if (p.onGround) {
          const groundDamp = dampFactor(18, dt);
          p.vel.x = THREE.MathUtils.lerp(p.vel.x, moveVec.x * baseSpeed, groundDamp);
          p.vel.z = THREE.MathUtils.lerp(p.vel.z, moveVec.z * baseSpeed, groundDamp);
        } else {
          // Source Engine Air-Accelerate / Air-Strafe Feel!
          if (moveVec.lengthSq() > 0.001) {
            const airCap = baseSpeed * 1.08;
            const proj = p.vel.x * moveVec.x + p.vel.z * moveVec.z;
            const addSpd = airCap - proj;
            if (addSpd > 0) {
              const accelSpd = Math.min(addSpd, 115 * dt);
              p.vel.x += moveVec.x * accelSpd;
              p.vel.z += moveVec.z * accelSpd;
            }
          } else {
            const airDrag = dampFactor(1.4, dt);
            p.vel.x = THREE.MathUtils.lerp(p.vel.x, 0, airDrag);
            p.vel.z = THREE.MathUtils.lerp(p.vel.z, 0, airDrag);
          }
        }

        if (p.onGround && p.groundPart) {
          p.pos.addScaledVector(p.groundPart.vel, dt);
          if (p.groundPart.data.behavior === 'Conveyor') {
            const cSpd = p.groundPart.data.params?.speed || 12;
            p.pos.x += (p.groundPart.data.params?.dirX || 0) * cSpd * dt;
            p.pos.z += (p.groundPart.data.params?.dirZ ?? 1) * cSpd * dt;
          }
        }

        if (!blocked && this.keys['Space'] && p.onGround) {
          p.vel.y = jumpPower;
          p.onGround = false;
          p.groundPart = null;
          window.SFX?.jump();
        } else if (!blocked && this.keys['Space'] && activeTool === 'jetpack') {
          p.vel.y = Math.min(44, p.vel.y + 185 * dt);
          p.onGround = false;
          if (Math.random() < 0.5) this.spawnBurst(p.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), '#06b6d4', 2);
        }

        const prevFallSpeed = -p.vel.y;
        p.vel.y -= gravity * dt;

        const prevGround = p.onGround;
        p.onGround = false;
        p.groundPart = null;
        for (let s = 0; s < 2; s++) {
          p.pos.addScaledVector(p.vel, dt * 0.5);
          this._resolvePlayerCollisions();
        }

        const th = this.getTerrainHeightAt(p.pos.x, p.pos.z);
        if (th !== null && p.pos.y < th) {
          p.pos.y = th;
          if (p.vel.y < 0) p.vel.y = 0;
          p.onGround = true;
        }

        // Landing impulse & boot thud!
        if (!prevGround && p.onGround && prevFallSpeed > 14) {
          p.landCamOffset = -Math.min(0.32, prevFallSpeed * 0.0055);
          p.fpRig?.triggerLandImpulse(prevFallSpeed);
          window.SFX?.land?.();
        }
        p.wasOnGround = p.onGround;

        if (p.pos.y < -85) {
          this.killPlayer('Harita dışına düştün!');
          return;
        }

        const isFP = this.isFirstPersonActive();
        if (p.rig) {
          p.rig.root.position.copy(p.pos);
          p.rig.crouching = p.crouching;
          p.rig.setFirstPersonMode?.(isFP);
          if (p.shiftLock || isFP) {
            p.rig.root.rotation.y += shortestAngleDiff(p.yaw + Math.PI, p.rig.root.rotation.y) * dampFactor(28, dt);
          } else if (moveVec.lengthSq() > 0.01) {
            const targetAngle = Math.atan2(moveVec.x, moveVec.z);
            p.rig.root.rotation.y += shortestAngleDiff(targetAngle, p.rig.root.rotation.y) * dampFactor(18, dt);
          }
          p.rig.root.visible = p.deadTimer <= 0;
          p.rig.animate(dt, Math.hypot(p.vel.x, p.vel.z), p.onGround, true);
        }
      }

      const trailType = p.rig?.config?.trail;
      if (trailType && trailType !== 'none' && Math.hypot(p.vel.x, p.vel.z) > 3.0) {
        p.trailTimer = (p.trailTimer || 0) - dt;
        if (p.trailTimer <= 0) {
          p.trailTimer = 0.07;
          const col = trailType === 'founder_aura' ? '#10b981' : trailType === 'solar' ? '#f59e0b' : ['#06b6d4', '#8b5cf6', '#10b981'][Math.floor(Math.random() * 3)];
          this.spawnBurst(p.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), col, 1);
        }
      }

      // Ultra-Smooth Camera Follow + AAA First-Person Head-Bob/Viewmodel + Dynamic Sprint FOV + Physgun Beam!
      const horizSpd = Math.hypot(p.vel.x, p.vel.z);
      p.landCamOffset = THREE.MathUtils.lerp(p.landCamOffset || 0, 0, dampFactor(14, dt));

      const baseFov = THREE.MathUtils.clamp(this.settings.fov || 74, 50, 110);
      const sprintFovBonus = (!p.drivingVehicle && horizSpd > 22) ? Math.min(6.5, (horizSpd - 22) * 0.35) : 0;
      const targetFov = baseFov + sprintFovBonus;
      if (Math.abs(this.camera.fov - targetFov) > 0.05) {
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, dampFactor(10, dt));
        this.camera.updateProjectionMatrix();
      }

      const isFP = this.isFirstPersonActive();
      const effectiveDist = isFP ? 0 : (p.drivingVehicle ? Math.max(18, p.camDist) : p.camDist);
      const targetEyeH = p.crouching ? 3.52 : 4.56;
      p._smoothEyeH = p._smoothEyeH === undefined ? targetEyeH : THREE.MathUtils.lerp(p._smoothEyeH, targetEyeH, dampFactor(18, dt));

      const headFocus = p.pos.clone().add(new THREE.Vector3(0, p._smoothEyeH + (p.landCamOffset || 0), 0));
      if (p.shiftLock && !isFP) {
        headFocus.addScaledVector(new THREE.Vector3(Math.cos(p.yaw), 0, -Math.sin(p.yaw)), 1.75);
      }

      const lookDir = new THREE.Vector3(-Math.sin(p.yaw) * Math.cos(p.pitch), -Math.sin(p.pitch), -Math.cos(p.yaw) * Math.cos(p.pitch));

      if (isFP) {
        if (p.onGround && horizSpd > 0.6) {
          p.camBobPhase = (p.camBobPhase || 0) + dt * Math.min(13.5, 4.4 + horizSpd * 0.42);
        }
        const bobScale = (p.onGround && horizSpd > 0.6) ? Math.min(1, horizSpd / 22) * (p.crouching ? 0.5 : 1.0) : 0;
        const rightVec = new THREE.Vector3(Math.cos(p.yaw), 0, -Math.sin(p.yaw));
        const fpEyePos = headFocus.clone()
          .addScaledVector(rightVec, Math.cos((p.camBobPhase || 0) * 0.5) * 0.045 * bobScale)
          .add(new THREE.Vector3(0, Math.sin(p.camBobPhase || 0) * 0.055 * bobScale, 0));

        this.camera.position.copy(fpEyePos);
        this._smoothCamPos.copy(fpEyePos);
        this.camera.lookAt(fpEyePos.clone().add(lookDir));

        if (p.fpRig) {
          p.fpRig.root.visible = p.deadTimer <= 0;
          p.fpRig.update(dt, horizSpd, p.onGround, p.crouching, !!p.heldProp);
        }
      } else {
        if (p.fpRig) p.fpRig.root.visible = false;
        if (p.drivingVehicle && p.rig) p.rig.setFirstPersonMode?.(false);

        const camOffset = new THREE.Vector3(
          Math.sin(p.yaw) * Math.cos(p.pitch) * effectiveDist,
          Math.sin(p.pitch) * effectiveDist,
          Math.cos(p.yaw) * Math.cos(p.pitch) * effectiveDist
        );
        const dirNorm = camOffset.clone().normalize();
        this._camRaycaster.set(headFocus, dirNorm);
        this._camRaycaster.near = 0.2;
        this._camRaycaster.far = effectiveDist;
        const occluders = [];
        for (const rt of this.partRuntime.values()) {
          if (rt.mesh.visible && rt !== p.heldProp && rt.data.canCollide !== false && (rt.data.transparency || 0) < 0.75 && rt.data.behavior !== 'Vehicle') {
            occluders.push(rt.mesh);
          }
        }
        if (this.terrainMesh) occluders.push(this.terrainMesh);
        const camHits = this._camRaycaster.intersectObjects(occluders, false);
        let safeDist = effectiveDist;
        if (camHits.length > 0) {
          safeDist = Math.max(1.8, camHits[0].distance - 0.55);
        }
        const desiredCam = headFocus.clone().addScaledVector(dirNorm, safeDist);
        const camGroundY = this._getSupportGroundY(desiredCam.x, desiredCam.z, desiredCam.y + 4);
        if (camGroundY !== null && desiredCam.y < camGroundY + 0.75) {
          desiredCam.y = camGroundY + 0.75;
        }
        if (!this._camInitialized) {
          this._smoothCamPos.copy(desiredCam);
          this._camInitialized = true;
        } else {
          this._smoothCamPos.lerp(desiredCam, dampFactor(28, dt));
        }
        this.camera.position.copy(this._smoothCamPos);
        this.camera.lookAt(headFocus);
      }

      // Live 3D Physgun / Prop Carry Energy Beam!
      if (this.physgunBeam) {
        if (p.heldProp && p.deadTimer <= 0) {
          const beamStart = new THREE.Vector3();
          if (isFP && p.fpRig?.muzzleAnchor) {
            this.camera.updateMatrixWorld(true);
            p.fpRig.muzzleAnchor.getWorldPosition(beamStart);
          } else {
            beamStart.copy(p.pos).add(new THREE.Vector3(0, 3.6, 0));
          }
          const posArr = this.physgunBeam.geometry.attributes.position;
          posArr.setXYZ(0, beamStart.x, beamStart.y, beamStart.z);
          posArr.setXYZ(1, p.heldProp.mesh.position.x, p.heldProp.mesh.position.y, p.heldProp.mesh.position.z);
          posArr.needsUpdate = true;
          this.physgunBeam.visible = true;
        } else {
          this.physgunBeam.visible = false;
        }
      }

      // Interactive [E] Target Prompt Detection for sleek FPS/TPS HUD!
      let hint = '';
      if (p.heldProp) {
        hint = '[E] Bırak  •  [Sol Tık] Fırlat';
      } else if (p.drivingVehicle) {
        hint = '[E] Araçtan İn';
      } else {
        for (const rt of this.partRuntime.values()) {
          if (!rt.mesh.visible) continue;
          const dist = rt.mesh.position.distanceTo(p.pos);
          if (rt.data.behavior === 'Vehicle' && dist < 11) { hint = '[E] Araca Bin'; break; }
          if (rt.data.behavior === 'QuestNPC' && dist < 9.5) { hint = `[E] ${rt.data.params?.name || 'NPC ile Konuş'}`; break; }
          if (rt.data.anchored === false && rt.data.behavior === 'Normal' && dist < 10.5 && Math.max(...rt.data.size) <= 14) {
            hint = `[E] "${rt.data.name}" Tut`;
            break;
          }
        }
      }
      p.interactHint = hint;

      if (this.flashlightOn) {
        this.flashlight.position.copy(this.camera.position);
        this.flashlightTarget.position.copy(this.camera.position).addScaledVector(lookDir, 32);
      }

      // Broadcast Real-Time State to Both Local Server & Global Cloud Mesh at 16Hz!
      this.netSyncTimer -= dt;
      if (this.netSyncTimer <= 0) {
        this.netSyncTimer = 0.062;
        const activeTool = p.equippedIdx >= 0 ? p.tools[p.equippedIdx] : null;
        const statePacket = {
          type: 'state',
          pos: [Math.round(p.pos.x * 100) / 100, Math.round(p.pos.y * 100) / 100, Math.round(p.pos.z * 100) / 100],
          vel: [Math.round(p.vel.x * 10) / 10, Math.round(p.vel.y * 10) / 10, Math.round(p.vel.z * 10) / 10],
          rotY: p.rig ? Math.round(p.rig.root.rotation.y * 100) / 100 : 0,
          speed: Math.round(Math.hypot(p.vel.x, p.vel.z) * 10) / 10,
          onGround: p.onGround,
          crouch: p.crouching,
          tool: activeTool
        };
        window.LahmacunAuth?.sendWs(statePacket);
        if (this.mode === 'play') window.LahmacunOnline?.sendRoomState(statePacket);
      }
    }

    _resolvePlayerCollisions() {
      const p = this.player;
      const pRadius = 0.85, pHalfH = p.crouching ? 1.95 : 2.5;
      const centerWorld = new THREE.Vector3(p.pos.x, p.pos.y + pHalfH, p.pos.z);
      const invQuat = new THREE.Quaternion();
      const localCenter = new THREE.Vector3();
      const pushWorld = new THREE.Vector3();

      for (const rt of this.partRuntime.values()) {
        if (!rt.mesh.visible || rt === p.heldProp || rt.data.shape === 'CustomVerts') continue;
        const b = rt.data.behavior;
        if (b === 'NPC' || b === 'Dummy' || b === 'QuestNPC' || b === 'Vehicle') continue;

        const sx = rt.data.size[0] * 0.5, sy = rt.data.size[1] * 0.5, sz = rt.data.size[2] * 0.5;
        const dx0 = centerWorld.x - rt.mesh.position.x, dy0 = centerWorld.y - rt.mesh.position.y, dz0 = centerWorld.z - rt.mesh.position.z;
        const maxR = Math.hypot(sx, sy, sz) + 3.8;
        if (dx0 * dx0 + dy0 * dy0 + dz0 * dz0 > maxR * maxR) continue;

        invQuat.copy(rt.mesh.quaternion).invert();
        localCenter.copy(centerWorld).sub(rt.mesh.position).applyQuaternion(invQuat);

        if (rt.data.canCollide === false || p.drivingVehicle) {
          if (Math.abs(localCenter.x) < sx + 2.2 && Math.abs(localCenter.y) < sy + 3.2 && Math.abs(localCenter.z) < sz + 2.2) {
            this._onPartTouched(rt);
          }
          continue;
        }

        if (rt.data.shape === 'Wedge') {
          if (Math.abs(localCenter.x) < sx + pRadius * 0.85 && Math.abs(localCenter.z) < sz + pRadius * 0.85) {
            const t = THREE.MathUtils.clamp((localCenter.z + sz) / (2 * sz), 0, 1);
            const slopeTopY = -sy + t * (2 * sy);
            const feetLocalY = localCenter.y - pHalfH;
            if (feetLocalY < slopeTopY && feetLocalY > -sy - 1.5 && p.vel.y <= 15) {
              localCenter.y = slopeTopY + pHalfH;
              const correctedWorld = localCenter.clone().applyQuaternion(rt.mesh.quaternion).add(rt.mesh.position);
              p.pos.y = correctedWorld.y - pHalfH;
              centerWorld.y = correctedWorld.y;
              p.vel.y = Math.max(0, p.vel.y);
              p.onGround = true;
              p.groundPart = rt;
              this._onPartTouched(rt);
            }
          }
          continue;
        }

        const ox = (sx + pRadius) - Math.abs(localCenter.x);
        const oy = (sy + pHalfH) - Math.abs(localCenter.y);
        const oz = (sz + pRadius) - Math.abs(localCenter.z);

        if (ox > 0 && oy > 0 && oz > 0) {
          this._onPartTouched(rt);
          if (p.deadTimer > 0) return;

          const feetBottom = localCenter.y - pHalfH;
          if (feetBottom >= sy - 1.15 && p.vel.y <= 4) {
            localCenter.y = sy + pHalfH;
            const wPos = localCenter.clone().applyQuaternion(rt.mesh.quaternion).add(rt.mesh.position);
            p.pos.set(wPos.x, wPos.y - pHalfH, wPos.z);
            centerWorld.copy(wPos);
            p.vel.y = 0; p.onGround = true; p.groundPart = rt;
            continue;
          }

          pushWorld.set(0, 0, 0);
          if (oy <= ox && oy <= oz) pushWorld.y = localCenter.y >= 0 ? oy : -oy;
          else if (ox <= oz) pushWorld.x = localCenter.x >= 0 ? ox : -ox;
          else pushWorld.z = localCenter.z >= 0 ? oz : -oz;

          pushWorld.applyQuaternion(rt.mesh.quaternion);
          p.pos.add(pushWorld);
          centerWorld.add(pushWorld);

          if (pushWorld.y > 0.001) {
            if (p.vel.y < 0) p.vel.y = 0;
            p.onGround = true;
            p.groundPart = rt;
          } else if (pushWorld.y < -0.001 && p.vel.y > 0) {
            p.vel.y = 0;
          }
        }
      }
    }

    _onPartTouched(rt) {
      const b = rt.data.behavior;
      const params = rt.data.params || {};
      if (b === 'Kill' || (b === 'Spinner' && params.kill)) {
        this.killPlayer('Tehlikeli engele değdin!');
        return;
      }
      if (b === 'JumpPad' && rt.touchCooldown <= 0) {
        rt.touchCooldown = 0.25;
        this.player.vel.y = params.power || 82;
        this.player.onGround = false;
        window.SFX?.spring();
      } else if (b === 'Checkpoint') {
        const stg = params.stage || 2;
        if (stg > this.player.stage) {
          this.player.stage = stg;
          this.player.spawnPos.set(rt.mesh.position.x, rt.mesh.position.y + 1.5, rt.mesh.position.z);
          this.player.score += 50;
          window.LahmacunAuth?.grantGameplayReward(0, 50, 'CHECKPOINT', this.worldData?.meta?.id);
          window.SFX?.checkpoint();
          this.spawnBurst(rt.mesh.position, '#10b981', 14);
          this.toast(`🚩 Kontrol Noktası ${stg}! (+50 XP)`);
        }
      } else if (b === 'Coin' && rt.fadeState !== 'collected') {
        rt.fadeState = 'collected';
        rt.fadeTimer = 8.0;
        rt.mesh.visible = false;
        const val = params.value || 15;
        this.player.coins += val;
        this.player.score += val;
        window.LahmacunAuth?.grantGameplayReward(0, val * 2, 'COIN_COLLECTOR', this.worldData?.meta?.id);
        window.SFX?.coin();
        this.spawnBurst(rt.mesh.position, '#fbbf24', 8);
      } else if (b === 'Disappearing' && rt.fadeState === 'solid') {
        rt.fadeState = 'fading';
        rt.fadeTimer = params.delay || 0.6;
      } else if (b === 'ToolGiver' && params.tool) {
        this.givePlayerTool(params.tool);
      } else if (b === 'Victory' && !this.player.victoryReached) {
        this.player.victoryReached = true;
        this.player.score += 500;
        window.LahmacunAuth?.grantGameplayReward(0, 250, 'TUTORIAL_MASTER', this.worldData?.meta?.id);
        window.SFX?.victory();
        this.spawnBurst(rt.mesh.position, '#fde047', 35);
        this.toast('🏆 Tebrikler! Bitiş Kupasına Ulaştın! (+500 Skor & +250 XP)');
      }

      if (b === 'Truss' && (this.keys['KeyW'] || this.keys['Space'])) {
        this.player.vel.y = 22;
        this.player.onGround = false;
      }
      if (rt.touchCooldown <= 0) {
        rt.touchCooldown = 0.35;
        if (rt.scriptHooks?.onTouch) {
          try { rt.scriptHooks.onTouch(this.player); } catch (err) { this.log(err.message, 'err'); }
        }
        this.robloxSession?.notifyPartTouched(rt);
      }
    }

    _loop() {
      const t0 = performance.now();
      const rawDt = this.clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const elapsed = this.clock.elapsedTime;

      if (this.isPlaying()) {
        this._updateWorldAndPeers(dt, elapsed);
        this._updatePlayerAndVehicles(dt);
        if (this.onHudUpdate) this.onHudUpdate(this.player, this.worldData?.meta);
      } else if (this.customFrameHook) {
        this.customFrameHook(dt, elapsed);
      }

      if (this.mode !== 'idle') {
        this.renderer.render(this.scene, this.camera);
      }

      this.fpsFrames++;
      this.fpsAccum += rawDt;
      if (this.fpsAccum >= 0.35) {
        this.currentFps = Math.round(this.fpsFrames / this.fpsAccum);
        this.lastFrameMs = Math.round((performance.now() - t0) * 10) / 10;
        this.fpsFrames = 0;
        this.fpsAccum = 0;
        if (this.settings.showStats && this.isPlaying()) {
          const sb = document.getElementById('perf-stats-bar');
          const q = this.settings.graphicsMode === 'auto' ? 'Auto(8)' : `${this.settings.graphicsQuality}/10`;
          if (sb) sb.textContent = `FPS: ${this.currentFps} | Frame: ${this.lastFrameMs}ms | Peers: ${this.remotePeers.size} | Parts: ${this.partRuntime.size} | Gfx: ${q}`;
        }
      }
    }
  }

  window.BloxEngine = BloxEngine;
})();
