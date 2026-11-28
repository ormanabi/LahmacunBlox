// LAHMACUNBLOX v5.0 Ana Uygulama Kontrolcüsü — 2. Görseldeki Sol Menülü Modern Arayüz, Yuvarlak R6 Arkadaş Ekleme/Katılma, XSS Koruması & Oyun Bazlı Tekil Sohbet
(function () {
  function escHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Gerçekçi 3D İnsan Karakter Portresi Çizici (Ana Sayfa ve Arkadaşlar Şeridi İçin)
  function drawR6Headshot(canvas, rawCfg = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const avatarCfg = window.BloxAvatar?.normalizeRealisticColors ? window.BloxAvatar.normalizeRealisticColors(rawCfg) : rawCfg;
    const skinCol = avatarCfg.headColor || '#eab696';
    const topCol = avatarCfg.torsoColor || '#1d4ed8';
    const hat = avatarCfg.hat || 'none';
    const hair = avatarCfg.hair || 'spiky';
    const face = avatarCfg.face || 'smile';

    // Şık Kozmik Stüdyo Arka Plan Gradyanı
    const g = ctx.createRadialGradient(w * 0.5, h * 0.35, 3, w * 0.5, h * 0.55, w * 0.62);
    g.addColorStop(0, '#2a364f');
    g.addColorStop(1, '#0c101a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Yuvarlatılmış Atletik Omuzlar & Ceket Yakası
    ctx.fillStyle = topCol;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.96, w * 0.40, h * 0.32, 0, Math.PI, 0);
    ctx.fill();

    // Boyun
    ctx.fillStyle = skinCol;
    ctx.fillRect(w * 0.42, h * 0.56, w * 0.16, h * 0.16);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(w * 0.42, h * 0.56, w * 0.16, h * 0.05);

    // Kulaklar
    ctx.fillStyle = skinCol;
    ctx.beginPath();
    ctx.ellipse(w * 0.29, h * 0.43, w * 0.04, h * 0.07, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.71, h * 0.43, w * 0.04, h * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();

    // Anatomik Oval Baş ve Çene Konturu
    ctx.fillStyle = skinCol;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.41, w * 0.21, h * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Yumuşak 3B Yüz Işığı
    const faceGlow = ctx.createRadialGradient(w * 0.43, h * 0.33, 2, w * 0.5, h * 0.42, w * 0.24);
    faceGlow.addColorStop(0, 'rgba(255,255,255,0.22)');
    faceGlow.addColorStop(1, 'rgba(0,0,0,0.08)');
    ctx.fillStyle = faceGlow;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.41, w * 0.21, h * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Saç Katmanı (Şapka yoksa veya vizör/gözlük varsa)
    if (hair && hair !== 'none' && !['dominus_empyreus', 'dominus_inferno', 'builders_hardhat', 'ninja_mask'].includes(hat)) {
      ctx.fillStyle = hair === 'shaggy' ? '#4a2e1b' : '#1c1917';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.36, w * 0.225, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      if (hair === 'spiky') {
        ctx.beginPath();
        ctx.moveTo(w * 0.32, h * 0.27); ctx.lineTo(w * 0.38, h * 0.16); ctx.lineTo(w * 0.45, h * 0.24);
        ctx.lineTo(w * 0.51, h * 0.14); ctx.lineTo(w * 0.58, h * 0.24); ctx.lineTo(w * 0.65, h * 0.17); ctx.lineTo(w * 0.68, h * 0.28);
        ctx.closePath();
        ctx.fill();
      }
    }

    // 3B Gözler (Sklera + Renkli İris + Göz Bebeği + Parıltı + Kaşlar)
    if (face === 'cool' || hat === 'shades') {
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.roundRect(w * 0.32, h * 0.36, w * 0.16, h * 0.09, 3);
      ctx.roundRect(w * 0.52, h * 0.36, w * 0.16, h * 0.09, 3);
      ctx.fill();
      ctx.fillRect(w * 0.47, h * 0.38, w * 0.06, h * 0.025);
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.fillRect(w * 0.34, h * 0.375, w * 0.06, h * 0.022);
      ctx.fillRect(w * 0.54, h * 0.375, w * 0.06, h * 0.022);
    } else {
      for (const ex of [0.42, 0.58]) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(w * ex, h * 0.40, w * 0.042, h * 0.028, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = face === 'chill' ? '#10b981' : '#2563eb';
        ctx.beginPath(); ctx.arc(w * ex, h * 0.40, w * 0.025, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#09090b';
        ctx.beginPath(); ctx.arc(w * ex, h * 0.40, w * 0.013, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(w * (ex - 0.009), h * 0.391, w * 0.007, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#27201c';
      ctx.lineWidth = Math.max(1.5, w * 0.024);
      ctx.beginPath();
      ctx.moveTo(w * 0.37, h * 0.35); ctx.lineTo(w * 0.46, h * 0.355);
      ctx.moveTo(w * 0.54, h * 0.355); ctx.lineTo(w * 0.63, h * 0.35);
      ctx.stroke();
    }

    // Burun Gölgesi & Doğal Dudak İfadesi
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.455, w * 0.018, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#9f4f43';
    ctx.lineWidth = Math.max(1.8, w * 0.028);
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.495, w * 0.062, 0.16 * Math.PI, 0.84 * Math.PI);
    ctx.stroke();

    // Başlık & Aksesuarlar
    if (hat === 'founder_crown') {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(w * 0.30, h * 0.25); ctx.lineTo(w * 0.34, h * 0.11); ctx.lineTo(w * 0.43, h * 0.20);
      ctx.lineTo(w * 0.50, h * 0.09); ctx.lineTo(w * 0.57, h * 0.20); ctx.lineTo(w * 0.66, h * 0.11); ctx.lineTo(w * 0.70, h * 0.25);
      ctx.closePath(); ctx.fill();
    } else if (hat === 'visor') {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(w * 0.29, h * 0.24, w * 0.42, h * 0.065);
    } else if (hat === 'tophat' || hat === 'sparkle_fedora') {
      ctx.fillStyle = hat === 'sparkle_fedora' ? '#4c1d95' : '#18181b';
      ctx.fillRect(w * 0.34, h * 0.08, w * 0.32, h * 0.16);
      ctx.fillRect(w * 0.25, h * 0.22, w * 0.50, h * 0.045);
    } else if (hat === 'builders_hardhat') {
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.26, w * 0.21, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(w * 0.27, h * 0.24, w * 0.46, h * 0.04);
    } else if (hat === 'dominus_empyreus' || hat === 'dominus_inferno') {
      ctx.strokeStyle = hat === 'dominus_inferno' ? '#ef4444' : '#f8fafc';
      ctx.lineWidth = Math.max(3.5, w * 0.065);
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.40, w * 0.23, 0, Math.PI * 2); ctx.stroke();
    }
  }

  const pendingCallbacks = new Map();
  let reqSeq = 1;

  function reportImport(world) {
    const r = world?.importReport;
    if (!r || !window.app) return;
    window.app.showNotice(`📦 Sahne Aktarıldı: ${r.parts || 0} Parça, ${r.spawns || 0} Spawn, ${r.guis || 0} GUI, ${r.scripts || 0} Script!`, 6500);
  }

  window.HostBridge = {
    isNative: !!(window.chrome && window.chrome.webview),
    send(action, payload = {}) {
      return new Promise((resolve) => {
        if (!this.isNative) { resolve(null); return; }
        const reqId = 'req_' + (reqSeq++);
        pendingCallbacks.set(reqId, resolve);
        window.chrome.webview.postMessage(JSON.stringify({ reqId, action, payload }));
      });
    },
    toggleFullscreen() {
      if (this.isNative) this.send('toggleFullscreen');
      else if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    },
    async saveWorldDialog(worldData) {
      if (this.isNative) {
        await this.send('saveFileDialog', {
          defaultName: (worldData.meta?.title || 'LahmacunOyunu').replace(/[^a-zA-Z0-9_-]/g, '_') + '.blox',
          json: JSON.stringify(worldData, null, 2)
        });
      } else {
        const blob = new Blob([JSON.stringify(worldData, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = (worldData.meta?.title || 'LahmacunOyunu') + '.blox';
        a.click();
      }
    },
    async importFile(file) {
      try {
        const name = file.name || 'world.blox';
        const ext = name.split('.').pop().toLowerCase();
        if (ext === 'blox' || ext === 'json') return JSON.parse(await file.text());
        const world = await window.RbxImport.importBytes(name, await file.arrayBuffer());
        reportImport(world);
        return world;
      } catch (err) {
        window.app?.showNotice('⚠️ ' + (err?.message || err), 6000);
        return null;
      }
    },
    async openWorldDialog() {
      if (this.isNative) {
        const res = await this.send('openFileDialog');
        if (!res?.ok) return null;
        try {
          if (res.json) return JSON.parse(res.json);
          if (res.base64) {
            const bin = atob(res.base64);
            const u8 = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
            const world = await window.RbxImport.importBytes(res.name || 'import.rbxl', u8);
            reportImport(world);
            return world;
          }
        } catch (err) {
          window.app?.showNotice('⚠️ ' + (err?.message || err), 6000);
        }
        return null;
      }
      return new Promise((resolve) => {
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = '.blox,.json,.rbxl,.rbxm,.rbxlx,.rbxmx,.gma,.bsp';
        inp.onchange = async () => resolve(inp.files?.[0] ? await this.importFile(inp.files[0]) : null);
        inp.click();
      });
    },
    async pickRbxModelForScene(targetPos = [0, 1, 0]) {
      if (this.isNative) {
        const res = await this.send('openFileDialog');
        if (!res?.ok) return null;
        try {
          if (res.json) {
            const parsed = JSON.parse(res.json);
            return { parts: parsed.parts || [], report: { parts: (parsed.parts || []).length, scripts: 0, meshes: 0, terrain: false } };
          }
          if (res.base64) {
            const bin = atob(res.base64);
            const u8 = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
            const out = await window.RbxImport.importModelParts(res.name || 'model.rbxm', u8, targetPos);
            reportImport({ importReport: out.report });
            return out;
          }
        } catch (err) {
          window.app?.showNotice('⚠️ ' + (err?.message || err), 6000);
        }
        return null;
      }
      return new Promise((resolve) => {
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = '.rbxm,.rbxmx,.rbxl,.rbxlx,.gma,.bsp,.blox,.json';
        inp.onchange = async () => {
          const f = inp.files?.[0];
          if (!f) { resolve(null); return; }
          try {
            const ext = f.name.split('.').pop().toLowerCase();
            if (ext === 'blox' || ext === 'json') {
              const parsed = JSON.parse(await f.text());
              resolve({ parts: parsed.parts || [] });
              return;
            }
            const out = await window.RbxImport.importModelParts(f.name, await f.arrayBuffer(), targetPos);
            reportImport({ importReport: out.report });
            resolve(out);
          } catch (err) {
            window.app?.showNotice('⚠️ ' + (err?.message || err), 6000);
            resolve(null);
          }
        };
        inp.click();
      });
    },
    async exportGameExe(worldData) {
      if (this.isNative) {
        const res = await this.send('exportStandaloneExe', {
          title: worldData.meta?.title || 'LahmacunOyunu',
          json: JSON.stringify(worldData, null, 2)
        });
        if (res?.ok) window.app?.showNotice('🚀 .EXE Paketlendi: ' + res.exePath);
      } else {
        this.saveWorldDialog(worldData);
      }
    },
    async saveToDiskWorlds(worldData) {
      if (this.isNative) await this.send('saveLibraryWorld', { id: worldData.meta.id, json: JSON.stringify(worldData, null, 2) });
    },
    async listDiskWorlds() {
      if (this.isNative) { const res = await this.send('listLibraryWorlds'); return res?.worlds || []; }
      return [];
    },
    async deleteDiskWorld(id) {
      if (this.isNative) await this.send('deleteLibraryWorld', { id });
    }
  };

  if (window.chrome && window.chrome.webview) {
    window.chrome.webview.addEventListener('message', (ev) => {
      try {
        const msg = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
        if (msg.reqId && pendingCallbacks.has(msg.reqId)) {
          const cb = pendingCallbacks.get(msg.reqId);
          pendingCallbacks.delete(msg.reqId);
          cb(msg);
        }
      } catch (_) {}
    });
  }

  class LahmacunBloxApp {
    constructor() {
      this.engine = new window.BloxEngine(document.getElementById('viewport-container'));
      this.studio = new window.BloxStudio(this.engine, this);
      this.allGames = [];
      this.customWorlds = [];
      this.currentTab = 'home';
      this.discoverSort = 'all';
      this.discoverCat = 'all';
      this.favoriteGameIds = new Set(JSON.parse(localStorage.getItem('lahmacunblox_favs') || '[]'));
      this.shopFilter = 'all';
      this.brushColor = '#10b981';
      this.authMode = 'login';
      this.selectedChatPeerId = 0;
      this.selectedChatPeerUsername = '';
      this.selectedDetailGame = null;
      this.currentChatGameId = '';
      this.socialCache = { friendsList: [], pendingIncoming: [], pendingOutgoing: new Set(), allPlayers: [], messages: [], groups: [], myGroupIds: [] };
      this.toastTimer = null;
      this.avatarPreview = null;

      this.engine.onLog = (msg, level) => this.appendConsoleLog(msg, level);
      this.engine.onToast = (msg) => this.showToast(msg);
      this.engine.onHudUpdate = (player, meta) => this.updatePlayHud(player, meta);

      window.I18N.applyTranslations();
      this._bindEvents();
      this._initTouchControls();
      this.init();
    }

    onLanguageChanged() {
      window.Jukebox?.refresh();
      this.renderHomeTab();
      this.renderDiscoverGrid();
      this.renderShopGrid();
      this.renderMyWorldsGrid();
      this.renderEscSettingsUI();
    }

    async onOnlineStateUpdated() {
      this.refreshAccountHeader();
      if (!document.getElementById('hub-screen')?.classList.contains('hidden')) {
        this.socialCache = await window.LahmacunAuth.getUnifiedSocialData();
        this._updatePendingBadges();
        if (this.currentTab === 'home') this.renderHomeTab();
        if (this.currentTab === 'social') this.renderSocialTab();
      }
      if (!document.getElementById('add-friend-modal')?.classList.contains('hidden')) {
        this.renderAddFriendModalContents();
      }
    }

    _updatePendingBadges() {
      const cnt = (this.socialCache?.pendingIncoming || []).length;
      const b = document.getElementById('nav-social-badge');
      if (b) {
        b.textContent = String(cnt);
        b.classList.toggle('hidden', cnt === 0);
      }
      document.getElementById('top-notif-dot')?.classList.toggle('hidden', cnt === 0);
    }

    async init() {
      const boot = window.__BOOT_CONFIG__ || {};
      const urlParams = new URLSearchParams(location.search);
      this.launchGameId = boot.launchGameId || urlParams.get('launchGameId') || null;
      this.launchRoomId = boot.launchRoomId || urlParams.get('launchRoomId') || null;

      this.isDesktopNative = !!(window.chrome && window.chrome.webview) || location.hostname === 'bloxverse.local';
      this.isAndroidNative = location.hostname === 'appassets.androidplatform.net' || boot.platform === 'android_native';
      this.isWebBrowser = !this.isDesktopNative && !this.isAndroidNative;
      this.isMobileDevice = this.isAndroidNative || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

      if (this.isMobileDevice) {
        document.body.classList.add('mobile-client');
      }

      document.title = (boot.mode === 'studio' && this.isDesktopNative) ? 'LahmacunStudio' : 'LahmacunBlox';

      if (this.isWebBrowser) {
        document.getElementById('web-download-bar')?.classList.remove('hidden');
      }
      this._bindLauncherModalEvents();

      await this.loadCustomWorldsList();
      await this.refreshGamesCatalog();
      this.renderEscSettingsUI();

      const restored = await window.LahmacunAuth.restoreSession();

      if (boot.mode === 'play_custom' && boot.world && !this.isWebBrowser) {
        this.playWorld(boot.world, null, true);
        return;
      }

      this.pendingBootTarget = (boot.mode === 'studio' && this.isDesktopNative) ? 'studio' : 'hub';
      this.pendingStudioWorld = boot.world || null;

      if (!restored) {
        this.showLoginScreen();
      } else {
        this._enterPostAuth();
      }
    }

    _bindLauncherModalEvents() {
      document.getElementById('launcher-close-btn')?.addEventListener('click', () => {
        clearTimeout(this._launcherTimer);
        document.getElementById('app-launcher-modal')?.classList.add('hidden');
      });
      const triggerConfirmedLaunch = () => {
        if (!this._lastProtocolUrl) return;
        const remember = document.getElementById('launcher-remember-chk')?.checked;
        try {
          if (remember) localStorage.setItem('lahmacun_app_launch_allowed', '1');
          else localStorage.removeItem('lahmacun_app_launch_allowed');
        } catch (_) {}
        this._executeDesktopOpen(this._lastProtocolUrl, this._lastIsStudio);
      };
      document.getElementById('launcher-allow-open-btn')?.addEventListener('click', triggerConfirmedLaunch);
      document.getElementById('launcher-retry-proto-btn')?.addEventListener('click', triggerConfirmedLaunch);
    }

    _fireProtocolUri(protoUrl) {
      try {
        // Synchronous top-frame custom scheme navigation triggers Chrome/Edge's native app permission dialog reliably!
        window.location.assign(protoUrl);
      } catch (_) {}
    }

    async _probeLocalDesktopHelper() {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 900);
        const r = await fetch('http://127.0.0.1:4777/api/desktop/status', { signal: ctrl.signal });
        clearTimeout(t);
        if (r.ok) return await r.json();
      } catch (_) {}
      return null;
    }

    async _executeDesktopOpen(protoUrl, isStudio = false) {
      const titleEl = document.getElementById('launcher-title');
      const subEl = document.getElementById('launcher-sub');
      const instBox = document.getElementById('launcher-install-box');
      const instHead = document.getElementById('launcher-install-heading');
      const dlBtn = document.getElementById('launcher-download-btn');

      let launchedViaBridge = false;
      let appBlurred = false;
      const onBlur = () => {
        appBlurred = true;
        if (titleEl) titleEl.textContent = `✅ ${isStudio ? 'LahmacunStudio' : 'LahmacunBlox'} Açıldı!`;
        if (subEl) subEl.textContent = 'Masaüstü uygulaması başlatıldı, pencereye geçiş yapılıyor!';
      };
      window.addEventListener('blur', onBlur, { once: true });

      // 1. Trigger OS custom URI scheme synchronously inside user click gesture!
      this._fireProtocolUri(protoUrl);

      // 2. Also ask local loopback helper (127.0.0.1:4777) to spawn LahmacunBlox.exe directly if running!
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 1100);
        const r = await fetch('http://127.0.0.1:4777/api/desktop/launch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ protoUrl, isStudio }),
          signal: ctrl.signal
        });
        clearTimeout(t);
        if (r.ok) {
          const j = await r.json();
          if (j?.ok) {
            launchedViaBridge = true;
            if (titleEl) titleEl.textContent = `✅ ${isStudio ? 'LahmacunStudio' : 'LahmacunBlox'} Başlatıldı!`;
            if (subEl) subEl.textContent = 'Masaüstü uygulaması açıldı! İyi eğlenceler.';
          }
        }
      } catch (_) {}

      clearTimeout(this._launcherTimer);
      this._launcherTimer = setTimeout(() => {
        window.removeEventListener('blur', onBlur);
        if (!launchedViaBridge && !appBlurred) {
          if (titleEl) titleEl.textContent = '⬇️ LahmacunBlox Kurulumu Gerekli';
          if (subEl) subEl.textContent = 'Bilgisayarında LahmacunBlox açılamadı. Aşağıdaki resmi kurulum aracını indirip kurarak hemen oyuna katılabilirsin:';
          if (instBox) instBox.style.borderColor = '#00b06f';
          if (instHead) instHead.textContent = '🚀 Hemen İndir ve Otomatik Kur:';
          if (dlBtn) { dlBtn.classList.remove('btn-accent'); dlBtn.classList.add('btn-play'); }
        }
      }, 1700);
    }

    launchViaDesktopProtocol(protoUrl, targetTitle = 'LahmacunBlox', isStudio = false) {
      if (isStudio && this.isMobileDevice) {
        this.showNotice('💻 LahmacunStudio yalnızca bilgisayarlarda (Windows PC) kullanılabilir!');
        return;
      }
      this._lastProtocolUrl = protoUrl;
      this._lastIsStudio = !!isStudio;
      const modal = document.getElementById('app-launcher-modal');
      if (!modal) return;

      document.getElementById('game-detail-modal')?.classList.add('hidden');
      modal.classList.remove('hidden');

      const appName = isStudio ? 'LahmacunStudio' : 'LahmacunBlox';
      const titleEl = document.getElementById('launcher-title');
      const subEl = document.getElementById('launcher-sub');
      const allowBtn = document.getElementById('launcher-allow-open-btn');
      const dlBtn = document.getElementById('launcher-download-btn');
      const instBox = document.getElementById('launcher-install-box');
      const instHead = document.getElementById('launcher-install-heading');
      const badgeEl = document.getElementById('launcher-detect-badge');

      if (titleEl) titleEl.textContent = `🔐 ${appName} Uygulamasını Açma İzni`;
      if (subEl) {
        subEl.innerHTML = `<strong>"${escHtml(targetTitle)}"</strong> için bilgisayarındaki <strong>${appName}</strong> masaüstü uygulamasını başlatmaya izin veriyor musun?`;
      }
      if (allowBtn) allowBtn.textContent = `✅ İzin Ver ve ${appName}'u Aç`;
      if (dlBtn) {
        dlBtn.classList.remove('btn-play');
        dlBtn.classList.add('btn-accent');
        if (this.isMobileDevice) {
          dlBtn.href = 'downloads/LahmacunBlox.apk';
          dlBtn.textContent = '📱 LahmacunBlox.apk İndir ve Kur (Android)';
        } else {
          dlBtn.href = 'downloads/LahmacunBloxInstaller.exe';
          dlBtn.textContent = '⬇️ LahmacunBloxInstaller.exe İndir ve Kur';
        }
      }
      if (instBox) instBox.style.borderColor = 'var(--gb-border)';
      if (instHead) instHead.textContent = 'LahmacunBlox henüz bilgisayarında kurulu değil mi?';
      if (badgeEl) badgeEl.textContent = '🔍 Bilgisayarındaki uygulama kontrol ediliyor...';

      // Probe local desktop status to show live installed badge!
      this._probeLocalDesktopHelper().then((st) => {
        if (!badgeEl) return;
        const okInstalled = isStudio ? st?.studioInstalled : st?.installed;
        if (okInstalled) {
          badgeEl.textContent = `🟢 ${appName} Bilgisayarında Kurulu!`;
        } else if (st && !okInstalled) {
          badgeEl.textContent = `⚪ ${appName} Kurulu Değil — Aşağıdan Kur`;
        } else {
          badgeEl.textContent = `🔐 Uygulamayı Açmak İçin İzin Ver`;
        }
      });

      // Also fire custom protocol immediately if user previously checked "Her zaman izin ver"
      let autoAllowed = false;
      try { autoAllowed = localStorage.getItem('lahmacun_app_launch_allowed') === '1'; } catch (_) {}
      if (autoAllowed) {
        this._executeDesktopOpen(protoUrl, isStudio);
      }
    }

    async refreshGamesCatalog() {
      const raw = await window.LahmacunAuth.fetchPlatformGames();
      this.allGames = (raw || []).filter(g => g.id !== 'builtin_baseplate');
      this.renderHomeTab();
      this.renderDiscoverGrid();
    }

    showLoginScreen() {
      this.studio.closeStudio();
      this.engine.clearScene();
      this.engine.mode = 'idle';
      document.getElementById('hub-screen')?.classList.add('hidden');
      document.getElementById('play-hud')?.classList.add('hidden');
      document.getElementById('pause-modal')?.classList.add('hidden');
      document.getElementById('login-screen')?.classList.remove('hidden');
      document.getElementById('auth-username').value = '';
      document.getElementById('auth-password').value = '';
      document.getElementById('auth-error').textContent = '';
    }

    async _enterPostAuth() {
      document.getElementById('login-screen')?.classList.add('hidden');
      this.socialCache = await window.LahmacunAuth.getUnifiedSocialData();
      this._updatePendingBadges();
      this.refreshAccountHeader();
      await this.refreshGamesCatalog();
      this.renderShopGrid();
      this.renderMyWorldsGrid();

      if (this.launchGameId && !this.isWebBrowser) {
        const targetId = this.launchGameId;
        const targetRoom = this.launchRoomId;
        this.launchGameId = null;
        this.launchRoomId = null;
        const found = this.allGames.find(g => g.id === targetId) || this.allGames[0];
        if (found) {
          const w = found.factory ? found.factory() : found.world;
          this.playWorld(w, targetRoom ? { roomId: targetRoom } : null, false);
          return;
        }
      }

      if (this.pendingBootTarget === 'studio' && this.isDesktopNative) {
        this.pendingBootTarget = 'hub';
        this.openInStudio(this.pendingStudioWorld || window.BloxPresets.createEmptyBaseplate());
      } else {
        this.showHub('home');
      }
    }

    refreshAccountHeader() {
      const acc = window.LahmacunAuth.getCurrentAccount();
      if (!acc) return;
      const isFounder = window.LahmacunAuth.isFounder();
      const isAdmin = window.LahmacunAuth.isAdmin();

      document.querySelectorAll('.active-username-label').forEach(el => {
        el.textContent = acc.displayName || acc.username;
      });
      document.querySelectorAll('.founder-only-badge').forEach(el => el.classList.toggle('hidden', !isFounder));
      document.getElementById('nav-btn-admin')?.classList.toggle('hidden', !isAdmin);

      drawR6Headshot(document.getElementById('home-user-headshot'), acc.avatar || {});

      const srvBadge = document.getElementById('server-status-pill');
      if (srvBadge) {
        const on = window.LahmacunAuth.isServerOnline();
        const cnt = window.LahmacunAuth.getOnlineCount();
        srvBadge.textContent = on ? `🟢 Çevrimiçi (${cnt} Aktif)` : '⚪ Yerel Mod';
      }
    }

    async loadCustomWorldsList() {
      const map = new Map();
      try {
        const localRaw = localStorage.getItem('lahmacunblox_studio_worlds_v3');
        if (localRaw) JSON.parse(localRaw).forEach(w => map.set(w.meta.id, w));
      } catch (_) {}
      const diskList = await window.HostBridge.listDiskWorlds();
      diskList.forEach(raw => {
        try { const w = JSON.parse(raw); if (w?.meta?.id) map.set(w.meta.id, w); } catch (_) {}
      });
      this.customWorlds = Array.from(map.values());
    }

    saveCustomWorld(worldData) {
      if (!worldData.meta.id || worldData.meta.id.startsWith('builtin_')) {
        worldData.meta.id = 'world_' + Date.now();
      }
      const idx = this.customWorlds.findIndex(w => w.meta.id === worldData.meta.id);
      const clone = JSON.parse(JSON.stringify(worldData));
      if (idx >= 0) this.customWorlds[idx] = clone;
      else this.customWorlds.unshift(clone);
      try { localStorage.setItem('lahmacunblox_studio_worlds_v3', JSON.stringify(this.customWorlds)); } catch (_) {}
      window.HostBridge.saveToDiskWorlds(clone);
      this.renderMyWorldsGrid();
    }

    async deleteCustomWorld(id) {
      this.customWorlds = this.customWorlds.filter(w => w.meta.id !== id);
      try { localStorage.setItem('lahmacunblox_studio_worlds_v3', JSON.stringify(this.customWorlds)); } catch (_) {}
      await window.HostBridge.deleteDiskWorld(id);
      this.renderMyWorldsGrid();
    }

    showHub(tab = 'home') {
      if (!window.LahmacunAuth.getCurrentAccount()) { this.showLoginScreen(); return; }
      document.title = 'LahmacunBlox';
      window.LahmacunAuth.sendWs({ type: 'leave_room' });
      window.LahmacunOnline?.leaveRoom();

      document.body.classList.remove('studio-play-active');
      if (document.pointerLockElement) document.exitPointerLock?.();
      this.studio.closeStudio();
      this.engine.clearScene();
      this.engine.mode = 'idle';
      this.escConfirmMode = null;
      document.getElementById('play-hud')?.classList.add('hidden');
      document.getElementById('pause-modal')?.classList.add('hidden');
      document.getElementById('esc-confirm-overlay')?.classList.add('hidden');
      document.getElementById('hub-screen')?.classList.remove('hidden');
      this.refreshAccountHeader();
      this.switchHubTab(tab);
    }

    switchHubTab(tab) {
      if (tab === 'worlds') {
        if (this.isMobileDevice) {
          this.showNotice('💻 LahmacunStudio yalnızca bilgisayarlarda (PC) kullanılabilir!');
          return;
        }
        if (this.isWebBrowser) {
          this.launchViaDesktopProtocol('lahmacunstudio://open', 'LahmacunStudio', true);
          return;
        }
      }
      this.currentTab = tab;
      const titles = {
        home: 'Ana Sayfa',
        discover: 'Oyunlar',
        avatar: 'Gerçekçi 3D Karakter',
        shop: 'Ücretsiz Katalog',
        social: 'Arkadaşlar & Sohbet',
        worlds: 'LahmacunStudio Projelerim',
        admin: 'Yönetici Paneli'
      };
      const topTitle = document.getElementById('hub-top-title');
      if (topTitle) topTitle.textContent = titles[tab] || 'Ana Sayfa';

      document.querySelectorAll('.rail-icon-btn[data-tab]').forEach(b => b.classList.toggle('active', b.getAttribute('data-tab') === tab));
      ['home', 'discover', 'avatar', 'shop', 'social', 'worlds', 'admin'].forEach(t => {
        document.getElementById('tab-' + t)?.classList.toggle('hidden', t !== tab);
      });

      if (tab === 'home') { this.onOnlineStateUpdated(); this.renderHomeTab(); }
      if (tab === 'discover') this.refreshGamesCatalog();
      if (tab === 'avatar') this.initAvatarCustomizer();
      if (tab === 'shop') this.renderShopGrid();
      if (tab === 'social') this.renderSocialTab();
      if (tab === 'worlds') this.renderMyWorldsGrid();
      if (tab === 'admin') this.renderAdminTab();
    }

    // ==================== 2. GÖRSELDEKİ ANA SAYFA (ARKADAŞLAR ŞERİDİ + KARE OYUN KARTLARI) ====================
    _buildSquareGameTile(g) {
      const title = g.titleKey ? window.I18N.t(g.titleKey) : (g.title || 'Oyun');
      const grad = g.gradient || 'linear-gradient(135deg, #059669, #0284c7, #4f46e5)';
      const icon = g.icon || '🎮';
      const badge = g.badgeKey ? window.I18N.t(g.badgeKey) : 'STUDIO';
      const totalVotes = (g.likes || 1) + (g.dislikes || 0);
      const pct = Math.round(((g.likes || 1) / Math.max(1, totalVotes)) * 100);

      const tile = document.createElement('div');
      tile.className = 'rbx-tile';
      tile.innerHTML = `
        <div class="rbx-tile-thumb" style="background:${escHtml(grad)}">
          <span class="rbx-tile-badge">${escHtml(badge)}</span>
          <div class="rbx-tile-icon">${escHtml(icon)}</div>
          <button class="rbx-tile-play-hover" data-quick-play="1" title="Hemen Oyna">▶</button>
        </div>
        <div class="rbx-tile-title">${escHtml(title)}</div>
        <div class="rbx-tile-stats">
          <span>👍 %${pct}</span>
          <span>👥 ${Number(g.activePlayers || 0)}</span>
        </div>
      `;
      tile.querySelector('[data-quick-play]').onclick = (e) => {
        e.stopPropagation();
        window.SFX?.click();
        const w = g.factory ? g.factory() : g.world;
        this.playWorld(w, null, false);
      };
      tile.onclick = () => this.openGameDetailModal(g);
      return tile;
    }

    renderHomeTab() {
      const acc = window.LahmacunAuth.getCurrentAccount();
      if (!acc) return;
      drawR6Headshot(document.getElementById('home-user-headshot'), acc.avatar || {});

      // 1. Arkadaşlar (X) Şeridi: İlk daire "Arkadaş Ekle (+)", yanına kabul edilen arkadaşlar ve çevrimiçi oyuncular!
      const strip = document.getElementById('home-friends-strip');
      const friends = this.socialCache?.friendsList || [];
      const countEl = document.getElementById('home-friends-count');
      if (countEl) countEl.textContent = String(friends.length);

      if (strip) {
        strip.innerHTML = '';
        const addCircle = document.createElement('div');
        addCircle.className = 'friend-circle-item';
        addCircle.innerHTML = `
          <div class="friend-avatar-ring add-btn">👤+</div>
          <div class="friend-circle-name">Arkadaş Ekle</div>
          <div class="friend-circle-sub">Oyuncu Bul</div>
        `;
        addCircle.onclick = () => this.openAddFriendModal();
        strip.appendChild(addCircle);

        friends.forEach(fr => {
          const item = document.createElement('div');
          item.className = 'friend-circle-item';
          const inGame = !!(fr.online && fr.gameId);
          const statusSub = inGame ? `▶ ${fr.gameTitle || 'Oyunda'}` : (fr.online ? 'Çevrimiçi' : 'Çevrimdışı');
          item.innerHTML = `
            <div class="friend-avatar-ring">
              <canvas width="76" height="76"></canvas>
              ${fr.online ? `<span class="friend-status-dot ${inGame ? 'playing' : ''}"></span>` : ''}
            </div>
            <div class="friend-circle-name">${escHtml(fr.displayName || fr.username)}</div>
            <div class="friend-circle-sub" style="color:${inGame ? '#38bdf8' : 'var(--gb-muted)'}">${escHtml(statusSub)}</div>
          `;
          drawR6Headshot(item.querySelector('canvas'), fr.avatar || {});
          item.onclick = () => {
            if (inGame) {
              this.joinFriendGame(fr);
            } else {
              this.selectedChatPeerId = Number(fr.id) || 0;
              this.selectedChatPeerUsername = fr.username;
              this.switchHubTab('social');
            }
          };
          strip.appendChild(item);
        });
      }

      // 2. Oynamaya Devam Et & Başlangıç (Sadece Nasıl Oynanır + Favoriler)
      const contGrid = document.getElementById('home-continue-grid');
      if (contGrid) {
        contGrid.innerHTML = '';
        const contList = this.allGames.filter(g => g.id === 'builtin_tutorial' || this.favoriteGameIds.has(g.id));
        contList.forEach(g => contGrid.appendChild(this._buildSquareGameTile(g)));
      }

      // 3. Senin İçin Önerilenler (Sadece Nasıl Oynanır + Yayınlanan Studio Oyunları — Sahte Oyun Yok!)
      const recGrid = document.getElementById('home-recommended-grid');
      if (recGrid) {
        recGrid.innerHTML = '';
        this.allGames.forEach(g => recGrid.appendChild(this._buildSquareGameTile(g)));
      }
    }

    joinFriendGame(fr) {
      if (!fr?.gameId) return;
      const found = this.allGames.find(g => g.id === fr.gameId);
      if (found) {
        const w = found.factory ? found.factory() : found.world;
        this.playWorld(w, { roomId: fr.roomId || null });
        this.showNotice(`🌐 ${fr.displayName || fr.username} adlı arkadaşının odasına katılıyorsun!`);
      } else {
        this.showNotice('Bu oyun henüz cihazında yüklü değil.');
      }
    }

    // ==================== ARKADAŞ EKLE & İSTEKLER MODALI ====================
    async openAddFriendModal() {
      document.getElementById('add-friend-modal')?.classList.remove('hidden');
      this.socialCache = await window.LahmacunAuth.getUnifiedSocialData();
      this._updatePendingBadges();
      this.renderAddFriendModalContents();
    }

    renderAddFriendModalContents() {
      const incSec = document.getElementById('af-incoming-section');
      const incList = document.getElementById('af-incoming-list');
      const incoming = this.socialCache?.pendingIncoming || [];
      if (incSec && incList) {
        incSec.classList.toggle('hidden', incoming.length === 0);
        incList.innerHTML = incoming.map(u => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:var(--gb-card);border-radius:10px">
            <strong>👋 ${escHtml(u.displayName || u.username)}</strong>
            <div style="display:flex;gap:6px">
              <button class="btn btn-play" style="padding:4px 10px;font-size:11.5px" data-af-act="accept" data-uname="${escHtml(u.username)}" data-uid="${escHtml(u.id)}">✓ Kabul Et</button>
              <button class="btn btn-danger" style="padding:4px 10px;font-size:11.5px" data-af-act="remove" data-uname="${escHtml(u.username)}" data-uid="${escHtml(u.id)}">✕</button>
            </div>
          </div>
        `).join('');
      }

      const plBox = document.getElementById('af-players-list');
      if (plBox) {
        const friendKeys = new Set((this.socialCache?.friendsList || []).map(f => f.username.toLowerCase()));
        const outKeys = this.socialCache?.pendingOutgoing || new Set();
        const players = this.socialCache?.allPlayers || [];

        if (players.length === 0) {
          plBox.innerHTML = `<div style="color:var(--gb-muted);font-size:12.5px;padding:8px 0">Yukarıdaki kutuya arkadaşının kullanıcı adını yazıp doğrudan istek gönderebilirsin!</div>`;
        } else {
          plBox.innerHTML = players.map(u => {
            const k = u.username.toLowerCase();
            const isFr = friendKeys.has(k);
            const isSent = outKeys.has(k);
            return `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:9px 12px;background:var(--gb-card);border-radius:10px">
                <div>
                  <div style="font-weight:800;font-size:13px">${u.online ? '🟢' : '⚪'} ${escHtml(u.displayName || u.username)} ${u.role === 'admin' ? '👑' : ''}</div>
                  <div style="font-size:11px;color:var(--gb-muted)">${u.gameId ? '▶ Oyunda: ' + escHtml(u.gameTitle || 'Oyun') : (u.bio ? escHtml(u.bio) : 'LahmacunBlox Oyuncusu')}</div>
                </div>
                <div style="display:flex;gap:6px">
                  ${isFr
                    ? `<span style="font-size:11.5px;color:#34d399;font-weight:800">✓ Arkadaş</span>`
                    : isSent
                      ? `<span style="font-size:11.5px;color:#fbbf24;font-weight:700">⏳ Gönderildi</span>`
                      : `<button class="btn btn-play" style="padding:5px 10px;font-size:11.5px" data-af-act="request" data-uname="${escHtml(u.username)}" data-uid="${escHtml(u.id)}">👤+ Ekle</button>`}
                </div>
              </div>
            `;
          }).join('');
        }
      }

      document.querySelectorAll('#add-friend-modal [data-af-act]').forEach(btn => {
        btn.onclick = async () => {
          await window.LahmacunAuth.sendFriendAction(btn.getAttribute('data-uname'), btn.getAttribute('data-uid'), btn.getAttribute('data-af-act'));
          window.SFX?.buy();
          await this.onOnlineStateUpdated();
        };
      });
    }

    // ==================== KEŞFET & OYUN DETAY ====================
    renderDiscoverGrid() {
      const grid = document.getElementById('discover-grid');
      if (!grid) return;
      grid.innerHTML = '';
      const q = (document.getElementById('hub-game-search')?.value || '').toLowerCase().trim();

      let list = [...this.allGames];
      if (this.discoverCat !== 'all') list = list.filter(g => (g.category || 'adventure') === this.discoverCat);
      if (this.discoverSort === 'favorites') list = list.filter(g => this.favoriteGameIds.has(g.id));
      else if (this.discoverSort === 'popular') list.sort((a, b) => (b.likes || 0) - (a.likes || 0));
      else if (this.discoverSort === 'top') list.sort((a, b) => (b.plays || 0) - (a.plays || 0));
      else if (this.discoverSort === 'new') list.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

      list.forEach(g => {
        const title = g.titleKey ? window.I18N.t(g.titleKey) : (g.title || '');
        const desc = g.descKey ? window.I18N.t(g.descKey) : (g.description || '');
        if (q && !title.toLowerCase().includes(q) && !desc.toLowerCase().includes(q) && !(g.authorName || '').toLowerCase().includes(q)) return;
        grid.appendChild(this._buildSquareGameTile(g));
      });
    }

    async openGameDetailModal(game) {
      this.selectedDetailGame = game;
      const modal = document.getElementById('game-detail-modal');
      if (!modal) return;
      modal.classList.remove('hidden');

      const title = game.titleKey ? window.I18N.t(game.titleKey) : game.title;
      const desc = game.descKey ? window.I18N.t(game.descKey) : game.description;
      document.getElementById('gd-title').textContent = title;
      document.getElementById('gd-desc').textContent = desc;
      document.getElementById('gd-meta').textContent = `${window.I18N.t('by_creator')} ${game.authorName || 'LahmacunBlox'} • 👍 ${game.likes || 100} • ▶ ${game.plays || 0}`;

      const srvRes = await window.LahmacunAuth.apiFetch(`/api/servers?gameId=${encodeURIComponent(game.id)}`, 'GET');
      const srvBox = document.getElementById('gd-servers-list');
      if (srvBox) {
        const list = srvRes?.servers || [];
        if (list.length === 0) {
          srvBox.innerHTML = `<div style="color:var(--gb-muted);font-size:12.5px;padding:6px 0">${escHtml(window.I18N.t('no_servers_yet'))}</div>`;
        } else {
          srvBox.innerHTML = list.map(s => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:9px 12px;background:var(--gb-card);border-radius:10px;margin-bottom:6px">
              <span>🌐 ${escHtml(s.id)} (${Number(s.playerCount)} oyuncu: ${escHtml((s.players || []).join(', '))})</span>
              <button class="btn btn-play" data-join-room="${escHtml(s.id)}">▶ Katıl</button>
            </div>
          `).join('');
          srvBox.querySelectorAll('[data-join-room]').forEach(btn => {
            btn.onclick = () => {
              modal.classList.add('hidden');
              const w = game.factory ? game.factory() : game.world;
              this.playWorld(w, { roomId: btn.getAttribute('data-join-room') });
            };
          });
        }
      }
    }

    // ==================== %100 ÜCRETSİZ 2008 KATALOĞU ====================
    renderShopGrid() {
      const grid = document.getElementById('shop-grid');
      if (!grid) return;
      grid.innerHTML = '';

      const acc = window.LahmacunAuth.getCurrentAccount();
      if (!acc) return;
      const isFounder = window.LahmacunAuth.isFounder();
      const gears = acc.equippedGears || [];
      const av = acc.avatar || {};

      const list = window.BloxAvatar.SHOP_CATALOG.filter(item => {
        if (this.shopFilter === 'all') return true;
        if (this.shopFilter === 'hat') return item.category === 'hat' || item.category === 'hair';
        if (this.shopFilter === 'wear') return item.category === 'backItem';
        if (this.shopFilter === 'fx') return item.category === 'trail';
        if (this.shopFilter === 'gear') return item.category === 'gear';
        return true;
      });

      list.forEach(item => {
        const lockedFounder = item.founderOnly && !isFounder;
        const equipped = item.category === 'gear' ? gears.includes(item.value) : av[item.category] === item.value;

        const card = document.createElement('div');
        card.className = 'shop-card';
        card.innerHTML = `
          <div class="shop-icon-box">
            <span>${escHtml(item.icon)}</span>
            <span class="shop-price-tag ${lockedFounder ? 'founder' : ''}">${lockedFounder ? '👑 KURUCU' : 'ÜCRETSİZ'}</span>
          </div>
          <div style="font-weight:800;font-size:13.5px;min-height:36px;line-height:1.3">${escHtml(item.label)}</div>
          <button class="btn ${lockedFounder ? '' : (equipped ? 'btn-play' : 'btn-accent')}" style="justify-content:center;width:100%;margin-top:auto;opacity:${lockedFounder ? 0.5 : 1}">
            ${lockedFounder ? '👑 Kurucuya Özel' : equipped ? '✓ Kuşanıldı' : 'Ücretsiz Kuşan'}
          </button>
        `;

        card.querySelector('button').onclick = async () => {
          if (lockedFounder) { window.SFX?.oof(); return; }
          window.SFX?.click();
          await window.LahmacunAuth.buyMarketItem(item);

          if (item.category === 'gear') {
            await window.LahmacunAuth.toggleEquipGear(item.value);
          } else {
            const nextAv = Object.assign({}, window.BloxAvatar.DEFAULT_AVATAR, window.LahmacunAuth.getCurrentAccount().avatar, { rigType: 'R6' });
            nextAv[item.category] = nextAv[item.category] === item.value ? 'none' : item.value;
            await window.LahmacunAuth.syncAvatarAndProfile({ avatar: nextAv });
          }
          this.refreshAccountHeader();
          this.renderShopGrid();
          this.rebuildAvatarPreview();
        };
        grid.appendChild(card);
      });
    }

    // ==================== SOSYAL, ARKADAŞLAR & ÖZEL SOHBET ====================
    async renderSocialTab() {
      const acc = window.LahmacunAuth.getCurrentAccount();
      if (!acc) return;
      const bioIn = document.getElementById('social-bio-input');
      if (bioIn && document.activeElement !== bioIn) bioIn.value = acc.bio || '';

      this.socialCache = await window.LahmacunAuth.getUnifiedSocialData();
      this._updatePendingBadges();

      const { friendsList, pendingIncoming, pendingOutgoing, allPlayers, messages, groups, myGroupIds } = this.socialCache;
      const friendSet = new Set(friendsList.map(f => f.username.toLowerCase()));
      const myGroupSet = new Set(myGroupIds || []);

      const dmTitle = document.getElementById('dm-Target-Title');
      if (dmTitle) {
        dmTitle.textContent = this.selectedChatPeerUsername ? `💬 Özel Sohbet: ${this.selectedChatPeerUsername}` : '💬 Özel Mesajlar';
      }

      const uBox = document.getElementById('social-users-list');
      if (uBox) {
        const combined = [...pendingIncoming.map(u => Object.assign({}, u, { _inc: true })), ...allPlayers.filter(u => !pendingIncoming.some(p => p.username.toLowerCase() === u.username.toLowerCase()))];
        uBox.innerHTML = combined.map(u => {
          const k = u.username.toLowerCase();
          const isFr = friendSet.has(k);
          const isInc = !!u._inc;
          const isOut = pendingOutgoing.has(k);
          return `
            <div style="padding:10px;background:var(--gb-card);border-radius:11px;display:flex;justify-content:space-between;align-items:center;gap:6px">
              <div style="min-width:0">
                <div style="font-weight:800;font-size:13px">${u.online ? '🟢' : '⚪'} ${escHtml(u.displayName || u.username)} ${u.role === 'admin' ? '👑' : ''}</div>
                <div style="font-size:11px;color:var(--gb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${u.gameId ? '▶ ' + escHtml(u.gameTitle || 'Oyunda') : escHtml(u.bio || '')}</div>
              </div>
              <div style="display:flex;gap:4px;flex-shrink:0">
                ${u.online && u.gameId ? `<button class="btn btn-play" style="padding:4px 8px;font-size:11px" data-join-fr="${escHtml(u.username)}">▶ Katıl</button>` : ''}
                <button class="btn" style="padding:4px 8px;font-size:11px" data-dm-uname="${escHtml(u.username)}" data-dm-uid="${escHtml(u.id)}">💬</button>
                ${isInc
                  ? `<button class="btn btn-play" style="padding:4px 8px;font-size:11px" data-fr-act="accept" data-uname="${escHtml(u.username)}" data-uid="${escHtml(u.id)}">✓ Kabul</button>`
                  : isFr
                    ? `<button class="btn btn-danger" style="padding:4px 8px;font-size:11px" data-fr-act="remove" data-uname="${escHtml(u.username)}" data-uid="${escHtml(u.id)}">✕</button>`
                    : isOut
                      ? `<span style="font-size:11px;color:#fbbf24;padding:4px">⏳</span>`
                      : `<button class="btn btn-accent" style="padding:4px 8px;font-size:11px" data-fr-act="request" data-uname="${escHtml(u.username)}" data-uid="${escHtml(u.id)}">👤+</button>`}
              </div>
            </div>
          `;
        }).join('') || `<div style="color:var(--gb-muted);font-size:12.5px">Üstteki "Kullanıcı Adıyla Arkadaş Ekle" butonundan arkadaşlarını ekleyebilirsin!</div>`;

        uBox.querySelectorAll('[data-fr-act]').forEach(btn => {
          btn.onclick = async () => {
            await window.LahmacunAuth.sendFriendAction(btn.getAttribute('data-uname'), btn.getAttribute('data-uid'), btn.getAttribute('data-fr-act'));
            this.renderSocialTab();
          };
        });
        uBox.querySelectorAll('[data-dm-uname]').forEach(btn => {
          btn.onclick = () => {
            this.selectedChatPeerUsername = btn.getAttribute('data-dm-uname');
            this.selectedChatPeerId = Number(btn.getAttribute('data-dm-uid')) || 0;
            this.renderSocialTab();
          };
        });
        uBox.querySelectorAll('[data-join-fr]').forEach(btn => {
          btn.onclick = () => {
            const target = combined.find(x => x.username === btn.getAttribute('data-join-fr'));
            if (target) this.joinFriendGame(target);
          };
        });
      }

      const dmBox = document.getElementById('social-dm-messages');
      if (dmBox) {
        dmBox.innerHTML = (messages || []).map(m => `
          <div style="padding:7px 10px;background:var(--gb-card);border-radius:9px;font-size:12.5px">
            <strong style="color:var(--gb-primary)">${escHtml(m.sender_name)}:</strong> ${escHtml(m.content)}
          </div>
        `).join('');
        dmBox.scrollTop = dmBox.scrollHeight;
      }

      const gBox = document.getElementById('social-groups-list');
      if (gBox) {
        gBox.innerHTML = (groups || []).map(g => `
          <div style="padding:10px;background:var(--gb-card);border-radius:11px">
            <div style="font-weight:800;font-size:13.5px">🛡️ ${escHtml(g.name)} (${Number(g.members_count || 1)} üye)</div>
            <div style="font-size:11.5px;color:var(--gb-muted);margin:3px 0">${escHtml(g.description)}</div>
            ${myGroupSet.has(g.id)
              ? `<span style="font-size:11px;color:var(--gb-primary);font-weight:800">✓ Üyesin</span>`
              : `<button class="btn btn-play" style="padding:4px 10px;font-size:11px" data-join-grp="${escHtml(g.id)}">Katıl</button>`}
          </div>
        `).join('');
        gBox.querySelectorAll('[data-join-grp]').forEach(btn => {
          btn.onclick = async () => {
            await window.LahmacunAuth.apiFetch('/api/social/group', 'POST', { action: 'join', groupId: btn.getAttribute('data-join-grp') });
            this.renderSocialTab();
          };
        });
      }
    }

    // ==================== YÖNETİCİ PANELİ ====================
    async renderAdminTab() {
      if (!window.LahmacunAuth.isAdmin()) return;
      const res = await window.LahmacunAuth.apiFetch('/api/admin/dashboard', 'GET');
      if (!res?.ok) return;

      const s = res.stats;
      document.getElementById('adm-stat-users').textContent = s.totalUsers;
      document.getElementById('adm-stat-online').textContent = s.onlineUsers;
      document.getElementById('adm-stat-games').textContent = s.totalGames;
      document.getElementById('adm-stat-servers').textContent = s.activeServers;
      document.getElementById('adm-stat-reports').textContent = s.openReports;

      document.getElementById('adm-users-list').innerHTML = res.users.map(u => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:var(--gb-card);border-radius:9px;margin-bottom:6px;font-size:12px">
          <span><strong>#${Number(u.id)} ${escHtml(u.username)}</strong> [${escHtml(u.role)}] • Uyarı: ${Number(u.warnings)} ${u.banned ? '🚫 YASAKLI' : ''}</span>
          <div style="display:flex;gap:5px">
            <button class="btn" style="padding:4px 8px;font-size:11px" data-adm="warn_user" data-id="${Number(u.id)}">Uyar</button>
            ${u.role !== 'admin' ? (u.banned
              ? `<button class="btn btn-play" style="padding:4px 8px;font-size:11px" data-adm="unban_user" data-id="${Number(u.id)}">Aç</button>`
              : `<button class="btn btn-danger" style="padding:4px 8px;font-size:11px" data-adm="ban_user" data-id="${Number(u.id)}">Yasakla</button>`) : ''}
          </div>
        </div>
      `).join('');

      document.getElementById('adm-games-list').innerHTML = res.games.map(g => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:var(--gb-card);border-radius:9px;margin-bottom:6px;font-size:12px">
          <span><strong>${escHtml(g.title)}</strong> — ${escHtml(g.author_name)} (▶ ${Number(g.plays)}) ${g.removed ? '🚫' : ''}</span>
          <button class="btn ${g.removed ? 'btn-play' : 'btn-danger'}" style="padding:4px 8px;font-size:11px" data-adm="${g.removed ? 'restore_game' : 'remove_game'}" data-id="${escHtml(g.id)}">
            ${g.removed ? 'Geri Yükle' : 'Kaldır'}
          </button>
        </div>
      `).join('');

      document.getElementById('adm-reports-list').innerHTML = res.reports.map(r => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;background:var(--gb-card);border-radius:9px;margin-bottom:6px;font-size:12px">
          <span>[${escHtml(r.status)}] <strong>${escHtml(r.reporter_name)}</strong> -> ${escHtml(r.target_id)}: "${escHtml(r.reason)}"</span>
          ${r.status === 'open' ? `<button class="btn btn-play" style="padding:4px 8px;font-size:11px" data-adm="resolve_report" data-id="${Number(r.id)}">Çözüldü</button>` : ''}
        </div>
      `).join('') || `<div style="color:var(--gb-muted);font-size:12.5px">Açık bildirim yok.</div>`;

      document.querySelectorAll('#tab-admin [data-adm]').forEach(btn => {
        btn.onclick = async () => {
          await window.LahmacunAuth.apiFetch('/api/admin/action', 'POST', {
            action: btn.getAttribute('data-adm'),
            targetId: btn.getAttribute('data-id'),
            reason: 'Yönetici İşlemi'
          });
          this.renderAdminTab();
        };
      });
    }

    // ==================== LAHMACUNSTUDIO PROJELERİM ====================
    renderMyWorldsGrid() {
      const grid = document.getElementById('myworlds-grid');
      if (!grid) return;
      grid.innerHTML = '';

      if (this.customWorlds.length === 0) {
        grid.innerHTML = `
          <div style="grid-column:1/-1;background:var(--gb-surface);border:1px dashed var(--gb-border);border-radius:18px;padding:36px;text-align:center">
            <div style="font-size:44px;margin-bottom:8px">🛠️</div>
            <h3 style="margin-bottom:6px;font-size:19px">${escHtml(window.I18N.t('creations_title'))}</h3>
            <p style="color:var(--gb-muted);font-size:13px;margin-bottom:14px">${escHtml(window.I18N.t('open_in_studio_hint'))}</p>
            <button id="empty-create-btn" class="btn btn-play">${escHtml(window.I18N.t('new_project_btn'))}</button>
          </div>
        `;
        grid.querySelector('#empty-create-btn').onclick = () => this.openInStudio(window.BloxPresets.createEmptyBaseplate());
        return;
      }

      this.customWorlds.forEach(w => {
        const card = document.createElement('div');
        card.className = 'game-card';
        card.innerHTML = `
          <div class="game-thumb" style="background:linear-gradient(135deg, #0284c7, #4f46e5)">
            <div class="game-thumb-icon">🏗️</div>
            <span class="game-badge">${Number(w.parts?.length || 0)} PARÇA</span>
            <span class="game-badge">${Number((w.meta?.starterGui || []).length)} GUI</span>
          </div>
          <div class="game-card-body">
            <div class="game-card-title">${escHtml(w.meta?.title || 'İsimsiz Oyun')}</div>
            <div class="game-card-desc">${escHtml(w.meta?.description || '')}</div>
            <div class="game-card-actions">
              <button class="btn btn-play" data-act="play">▶ Oyna</button>
              <button class="btn" data-act="edit">🛠️ Studio</button>
              <button class="btn btn-accent" data-act="exe">📦 .EXE</button>
              <button class="btn btn-danger" data-act="del">🗑️</button>
            </div>
          </div>
        `;
        card.querySelector('[data-act="play"]').onclick = () => this.playWorld(w);
        card.querySelector('[data-act="edit"]').onclick = () => this.openInStudio(w);
        card.querySelector('[data-act="exe"]').onclick = () => window.HostBridge.exportGameExe(w);
        card.querySelector('[data-act="del"]').onclick = () => this.deleteCustomWorld(w.meta.id);
        grid.appendChild(card);
      });
    }

    // ==================== OYUN BAZLI İZOLE & TEKİL SOHBET ====================
    _getGameChatStorageKey(gameId) {
      return 'lahmacunblox_gamechat_v5_' + String(gameId || 'local');
    }

    resetGameChatUI(gameId, serverHistory = null) {
      const cleanId = String(gameId || 'local');
      this.currentChatGameId = cleanId;
      const box = document.getElementById('chat-messages');
      if (!box) return;
      box.innerHTML = '';

      const titleEl = document.getElementById('chat-room-title');
      if (titleEl) {
        const gTitle = this.engine.worldData?.meta?.title || 'Oyun';
        titleEl.textContent = `💬 ${gTitle}`;
      }

      let history = serverHistory;
      if (!Array.isArray(history)) {
        try {
          history = JSON.parse(localStorage.getItem(this._getGameChatStorageKey(cleanId)) || '[]');
        } catch (_) { history = []; }
      } else {
        try {
          localStorage.setItem(this._getGameChatStorageKey(cleanId), JSON.stringify(history.slice(-40)));
        } catch (_) {}
      }

      history.forEach(item => {
        const col = item.role === 'admin' || item.color === '#fbbf24' ? '#fbbf24' : '#38bdf8';
        this._renderChatDomLine(box, item.sender || 'Oyuncu', item.text || '', col);
      });
    }

    appendGameChatLine(gameId, sender, text, color = '#38bdf8', persistLocal = false) {
      const cleanId = String(gameId || this.currentChatGameId || 'local');
      if (this.currentChatGameId && cleanId !== this.currentChatGameId) return;

      const box = document.getElementById('chat-messages');
      if (box) this._renderChatDomLine(box, sender, text, color);

      if (persistLocal) {
        try {
          const key = this._getGameChatStorageKey(cleanId);
          const arr = JSON.parse(localStorage.getItem(key) || '[]');
          arr.push({ sender, text, color, ts: Date.now() });
          localStorage.setItem(key, JSON.stringify(arr.slice(-40)));
        } catch (_) {}
      }
    }

    _renderChatDomLine(box, sender, text, color) {
      const line = document.createElement('div');
      line.innerHTML = `<strong style="color:${escHtml(color)}">[${escHtml(sender)}]:</strong> ${escHtml(text)}`;
      box.appendChild(line);
      box.scrollTop = box.scrollHeight;
    }

    playWorld(worldJson, serverOpts = null, isStandaloneGame = false) {
      const gameId = worldJson?.meta?.id || 'builtin_tutorial';
      const gameTitle = worldJson?.meta?.title || 'Nasıl Oynanır?';
      const roomId = serverOpts?.roomId || `pub_${gameId}_1`;

      // Web Tarayıcı Kapısı: Web'den doğrudan 3D oynatılmaz! Yüklüyse izin isteyerek uygulamayı açar, değilse Installer indirir!
      if (this.isWebBrowser) {
        const proto = `lahmacunblox://play?gameId=${encodeURIComponent(gameId)}&roomId=${encodeURIComponent(roomId)}`;
        this.launchViaDesktopProtocol(proto, gameTitle, false);
        return;
      }

      this.isStandaloneGame = isStandaloneGame;
      this.escConfirmMode = null;
      document.title = 'LahmacunBlox';
      document.body.classList.remove('studio-play-active');
      this.studio.closeStudio();
      document.getElementById('login-screen')?.classList.add('hidden');
      document.getElementById('hub-screen')?.classList.add('hidden');
      document.getElementById('pause-modal')?.classList.add('hidden');
      document.getElementById('esc-confirm-overlay')?.classList.add('hidden');
      document.getElementById('game-detail-modal')?.classList.add('hidden');
      document.getElementById('add-friend-modal')?.classList.add('hidden');
      document.getElementById('play-hud')?.classList.remove('hidden');

      const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
      document.getElementById('mobile-touch-controls')?.classList.toggle('hidden', !isTouch);

      this.engine.loadWorld(worldJson, 'play');
      this.resetGameChatUI(gameId);

      window.LahmacunAuth.sendWs({
        type: 'join_room',
        gameId,
        gameTitle,
        roomId: serverOpts?.roomId || null,
        isPrivate: !!serverOpts?.isPrivate
      });
      window.LahmacunOnline?.joinRoom(gameId, roomId, gameTitle);
    }

    openInStudio(worldJson) {
      if (this.isMobileDevice) {
        this.showNotice('💻 LahmacunStudio yalnızca bilgisayarlarda (Windows PC) kullanılabilir!');
        return;
      }
      if (this.isWebBrowser) {
        this.launchViaDesktopProtocol('lahmacunstudio://open', 'LahmacunStudio', true);
        return;
      }
      if (!window.LahmacunAuth.getCurrentAccount()) {
        this.pendingBootTarget = 'studio';
        this.pendingStudioWorld = worldJson;
        this.showLoginScreen();
        return;
      }
      document.title = 'LahmacunStudio';
      document.getElementById('login-screen')?.classList.add('hidden');
      document.getElementById('hub-screen')?.classList.add('hidden');
      document.getElementById('play-hud')?.classList.add('hidden');
      this.refreshAccountHeader();
      this.studio.openWorld(worldJson || window.BloxPresets.createEmptyBaseplate());
    }

    // ==================== R6 AVATAR ÖNİZLEME ====================
    initAvatarCustomizer() {
      const wrap = document.getElementById('avatar-preview-canvas-wrap');
      if (!wrap) return;

      if (!this.avatarPreview) {
        const scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(42, Math.max(1, wrap.clientWidth) / Math.max(1, wrap.clientHeight), 0.1, 100);
        cam.position.set(0, 3.3, 10.6);
        cam.lookAt(0, 2.9, 0);

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(wrap.clientWidth || 300, wrap.clientHeight || 420);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);

        scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.1));
        const dir = new THREE.DirectionalLight(0xffffff, 1.35);
        dir.position.set(6, 12, 8);
        scene.add(dir);

        const pedestal = new THREE.Mesh(
          new THREE.CylinderGeometry(2.6, 2.9, 0.5, 28),
          new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.45, roughness: 0.3 })
        );
        pedestal.position.y = -0.25;
        scene.add(pedestal);

        const holder = new THREE.Group();
        holder.rotation.y = -0.35;
        scene.add(holder);

        let dragging = false, lastX = 0;
        renderer.domElement.addEventListener('mousedown', (e) => { dragging = true; lastX = e.clientX; });
        window.addEventListener('mouseup', () => { dragging = false; });
        window.addEventListener('mousemove', (e) => {
          if (dragging) { holder.rotation.y += (e.clientX - lastX) * 0.015; lastX = e.clientX; }
        });

        this.avatarPreview = { scene, cam, renderer, holder, rig: null };
        const anim = () => {
          requestAnimationFrame(anim);
          if (!document.getElementById('tab-avatar')?.classList.contains('hidden')) {
            this.avatarPreview.rig?.animate(0.016, 0, true, false);
            renderer.render(scene, cam);
          }
        };
        anim();
      }

      this._initPixelGrid();
      this.rebuildAvatarPreview();
      this.renderSavedOutfits();
    }

    _initPixelGrid() {
      const grid = document.getElementById('tshirt-pixel-grid');
      if (!grid || grid.children.length === 64) return;
      grid.innerHTML = '';
      let painting = false;
      window.addEventListener('mouseup', () => { painting = false; });

      const paintIdx = async (idx, erase = false) => {
        const acc = window.LahmacunAuth.getCurrentAccount();
        if (!acc) return;
        const cfg = Object.assign({}, window.BloxAvatar.DEFAULT_AVATAR, acc.avatar, { rigType: 'R6' });
        if (!Array.isArray(cfg.customPixels) || cfg.customPixels.length !== 64) cfg.customPixels = Array(64).fill('transparent');
        cfg.customPixels[idx] = erase ? 'transparent' : this.brushColor;
        cfg.shirt = 'custom';
        await window.LahmacunAuth.syncAvatarAndProfile({ avatar: cfg });
        this.rebuildAvatarPreview();
      };

      for (let i = 0; i < 64; i++) {
        const cell = document.createElement('div');
        cell.className = 'pixel-cell';
        cell.onmousedown = (e) => { e.preventDefault(); painting = true; paintIdx(i, e.button === 2); };
        cell.onmouseenter = (e) => { if (painting) paintIdx(i, e.buttons === 2); };
        cell.oncontextmenu = (e) => e.preventDefault();
        grid.appendChild(cell);
      }
    }

    rebuildAvatarPreview() {
      const acc = window.LahmacunAuth.getCurrentAccount();
      if (!acc) return;
      const cfg = Object.assign({}, window.BloxAvatar.DEFAULT_AVATAR, acc.avatar, {
        name: acc.displayName || acc.username,
        rigType: 'R6',
        isFounder: window.LahmacunAuth.isFounder()
      });

      drawR6Headshot(document.getElementById('home-user-headshot'), cfg);

      const grid = document.getElementById('tshirt-pixel-grid');
      if (grid && grid.children.length === 64 && Array.isArray(cfg.customPixels)) {
        for (let i = 0; i < 64; i++) {
          const c = cfg.customPixels[i];
          grid.children[i].style.background = (!c || c === 'transparent') ? '#0f172a' : c;
        }
      }

      if (this.avatarPreview) {
        while (this.avatarPreview.holder.children.length) this.avatarPreview.holder.remove(this.avatarPreview.holder.children[0]);
        this.avatarPreview.rig = window.BloxAvatar.createCharacterRig(cfg, false);
        this.avatarPreview.rig.setTool(null);
        this.avatarPreview.holder.add(this.avatarPreview.rig.root);
      }

      ['headColor', 'torsoColor', 'leftArmColor', 'rightArmColor', 'leftLegColor', 'rightLegColor'].forEach(k => {
        const el = document.getElementById('av-' + k);
        if (el) el.value = cfg[k] || '#f5cd30';
      });
      ['hair', 'hat', 'face', 'shirt', 'backItem', 'trail'].forEach(prop => {
        document.querySelectorAll(`[data-${prop}]`).forEach(b => b.classList.toggle('active', b.getAttribute(`data-${prop}`) === cfg[prop]));
      });
    }

    renderSavedOutfits() {
      const row = document.getElementById('saved-outfits-list');
      const acc = window.LahmacunAuth.getCurrentAccount();
      if (!row || !acc) return;
      row.innerHTML = '';
      (acc.outfits || []).forEach(slot => {
        const btn = document.createElement('button');
        btn.className = 'pill-btn';
        btn.textContent = `👕 ${slot.label}`;
        btn.onclick = async () => {
          await window.LahmacunAuth.syncAvatarAndProfile({ avatar: Object.assign({}, slot.config, { rigType: 'R6' }) });
          window.SFX?.click();
          this.rebuildAvatarPreview();
        };
        row.appendChild(btn);
      });
    }

    _initTouchControls() {
      const zone = document.getElementById('touch-joystick-zone');
      const knob = document.getElementById('touch-joystick-knob');
      if (!zone || !knob) return;

      let activeId = null;
      const updateKnob = (clientX, clientY) => {
        const r = zone.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        let dx = clientX - cx, dy = clientY - cy;
        const maxR = 40;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        this.engine.touchMove = { x: dx / maxR, y: dy / maxR };
      };

      zone.addEventListener('touchstart', (e) => {
        const t = e.changedTouches[0];
        activeId = t.identifier;
        updateKnob(t.clientX, t.clientY);
      }, { passive: true });
      zone.addEventListener('touchmove', (e) => {
        for (const t of e.changedTouches) if (t.identifier === activeId) updateKnob(t.clientX, t.clientY);
      }, { passive: true });
      const reset = () => { activeId = null; knob.style.transform = 'translate(0px, 0px)'; this.engine.touchMove = { x: 0, y: 0 }; };
      zone.addEventListener('touchend', reset, { passive: true });
      zone.addEventListener('touchcancel', reset, { passive: true });

      const jumpBtn = document.getElementById('touch-btn-jump');
      jumpBtn?.addEventListener('touchstart', () => { this.engine.keys['Space'] = true; }, { passive: true });
      jumpBtn?.addEventListener('touchend', () => { this.engine.keys['Space'] = false; }, { passive: true });
      document.getElementById('touch-btn-interact')?.addEventListener('click', () => this.engine.tryInteractOrDrive());
      document.getElementById('touch-btn-fp')?.addEventListener('click', () => this.engine.toggleFirstPersonMode());
    }

    // ==================== ESC MENÜSÜ ====================
    openEscMenu(defaultTab = 'settings') {
      const pm = document.getElementById('pause-modal');
      if (!pm) return;
      this.escConfirmMode = null;
      document.getElementById('esc-confirm-overlay')?.classList.add('hidden');
      this.engine.pauseInputs();
      pm.classList.remove('hidden');
      if (document.pointerLockElement) document.exitPointerLock?.();
      window.SFX?.click();
      this.switchEscTab(defaultTab);
      this.renderEscPeopleAndAchievements();
      this.renderEscSettingsUI();
    }

    closeEscMenu() {
      this.escConfirmMode = null;
      document.getElementById('esc-confirm-overlay')?.classList.add('hidden');
      document.getElementById('pause-modal')?.classList.add('hidden');
      this.engine.pauseInputs();
      if (this.engine.isPlaying() && (this.engine.player.shiftLock || this.engine.isFirstPersonActive?.())) {
        this.engine._gamePointerLocked = true;
        this.engine.renderer.domElement.requestPointerLock?.();
      }
    }

    promptEscConfirm(mode) {
      this.escConfirmMode = mode;
      const ov = document.getElementById('esc-confirm-overlay');
      if (!ov) return;
      const isLeave = mode === 'leave';
      document.getElementById('esc-confirm-icon').textContent = isLeave ? '🚪' : '🔄';
      document.getElementById('esc-confirm-title').textContent = window.I18N.t(isLeave ? 'esc_confirm_leave_title' : 'esc_confirm_reset_title');
      document.getElementById('esc-confirm-desc').textContent = window.I18N.t(isLeave ? 'esc_confirm_leave_desc' : 'esc_confirm_reset_desc');
      document.getElementById('esc-confirm-accept-lbl').textContent = window.I18N.t(isLeave ? 'esc_leave' : 'esc_reset');
      ov.classList.remove('hidden');
      window.SFX?.click();
    }

    executeResetCharacter() {
      this.closeEscMenu();
      this.engine.killPlayer(window.I18N.t('esc_reset'));
    }

    executeLeaveGame() {
      this.escConfirmMode = null;
      document.getElementById('esc-confirm-overlay')?.classList.add('hidden');
      document.getElementById('pause-modal')?.classList.add('hidden');
      this.engine.pauseInputs();
      window.LahmacunAuth.sendWs({ type: 'leave_room' });
      window.LahmacunOnline?.leaveRoom();
      if (this.studio.playtesting) {
        this.studio.stopPlaytest();
      } else if (this.isStandaloneGame) {
        this.playWorld(this.engine.worldData, null, true);
      } else {
        this.showHub('home');
      }
    }

    switchEscTab(tab) {
      document.querySelectorAll('[data-esc-tab]').forEach(b => b.classList.toggle('active', b.getAttribute('data-esc-tab') === tab));
      ['people', 'settings', 'achievements', 'help'].forEach(t => {
        document.getElementById('esc-pane-' + t)?.classList.toggle('hidden', t !== tab);
      });
    }

    renderEscPeopleAndAchievements() {
      const acc = window.LahmacunAuth.getCurrentAccount();
      const pBox = document.getElementById('esc-people-list');
      if (pBox && acc) {
        let html = `
          <div style="display:flex;justify-content:space-between;padding:11px 14px;background:var(--gb-card);border-radius:11px;margin-bottom:8px">
            <strong>${window.LahmacunAuth.isFounder() ? '👑 ' : '👤 '}${escHtml(acc.displayName)} (Sv.${Number(acc.level || 1)})</strong>
            <span style="color:var(--gb-primary);font-weight:800">${Number(this.engine.player.score)} Skor</span>
          </div>
        `;
        for (const peer of this.engine.remotePeers.values()) {
          html += `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:9px 14px;background:var(--gb-card);border-radius:10px;margin-bottom:6px">
              <span>🌐 ${escHtml(peer.username)}</span>
              <button class="btn btn-play" style="padding:4px 10px;font-size:11px" data-esc-addfr="${escHtml(peer.username)}">👤+ Arkadaş Ekle</button>
            </div>
          `;
        }
        pBox.innerHTML = html;
        pBox.querySelectorAll('[data-esc-addfr]').forEach(btn => {
          btn.onclick = async () => {
            await window.LahmacunAuth.sendFriendAction(btn.getAttribute('data-esc-addfr'), 0, 'request');
            btn.textContent = '✓ Gönderildi';
            window.SFX?.buy();
          };
        });
      }

      const achBox = document.getElementById('esc-achievements-list');
      if (achBox && acc) {
        const list = acc.achievements || [];
        const allAchs = [
          { id: 'COIN_COLLECTOR', icon: '⭐', label: 'Yıldız Avcısı' },
          { id: 'DRIVER', icon: '🚗', label: 'Usta Sürücü' },
          { id: 'CHECKPOINT', icon: '🚩', label: 'Parkur Kaşifi' },
          { id: 'TUTORIAL_MASTER', icon: '🏆', label: 'Başlangıç Şampiyonu' },
          { id: 'FOUNDER_BADGE', icon: '👑', label: 'LahmacunBlox Kurucusu' }
        ];
        achBox.innerHTML = allAchs.map(a => {
          const unlocked = list.includes(a.id) || (a.id === 'FOUNDER_BADGE' && window.LahmacunAuth.isFounder());
          return `
            <div style="display:flex;justify-content:space-between;padding:10px 14px;background:var(--gb-card);border-radius:11px;margin-bottom:7px;opacity:${unlocked ? 1 : 0.45}">
              <span>${a.icon} <strong>${escHtml(a.label)}</strong></span>
              <span style="color:${unlocked ? 'var(--gb-primary)' : 'var(--gb-muted)'};font-weight:800">${unlocked ? '✓ AÇILDI' : 'KİLİTLİ'}</span>
            </div>
          `;
        }).join('');
      }
    }

    renderEscSettingsUI() {
      const s = window.LahmacunAuth.loadSettings();
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      setVal('set-cam-mode', s.cameraMode);
      setVal('set-sens', s.sensitivity);
      setVal('set-fov', s.fov);
      setVal('set-vol', s.volume);
      setVal('set-gfx-mode', s.graphicsMode);

      document.getElementById('lbl-sens').textContent = `${Number(s.sensitivity).toFixed(1)}x`;
      document.getElementById('lbl-fov').textContent = `${s.fov}°`;
      document.getElementById('lbl-vol').textContent = `${s.volume}%`;

      document.getElementById('btn-toggle-shiftlock').textContent = s.shiftLockEnabled !== false ? window.I18N.t('on') : window.I18N.t('off');
      document.getElementById('btn-toggle-shadows').textContent = s.shadows !== false ? window.I18N.t('on') : window.I18N.t('off');
      document.getElementById('btn-toggle-fps').textContent = s.showStats ? window.I18N.t('on') : window.I18N.t('off');
      window.Jukebox?.refresh();

      const barWrap = document.getElementById('gfx-bars-wrap');
      if (barWrap) {
        barWrap.innerHTML = '';
        const q = s.graphicsMode === 'auto' ? 8 : (s.graphicsQuality || 8);
        for (let i = 1; i <= 10; i++) {
          const seg = document.createElement('div');
          seg.className = 'gfx-bar-seg' + (i <= q ? ' lit' : '');
          seg.onclick = () => {
            s.graphicsMode = 'manual'; s.graphicsQuality = i;
            window.LahmacunAuth.saveSettings(s);
            this.engine.applySettings(s);
            this.renderEscSettingsUI();
            window.SFX?.click();
          };
          barWrap.appendChild(seg);
        }
      }
    }

    updatePlayHud(player, meta) {
      const pct = Math.max(0, Math.min(100, Math.round((player.hp / player.maxHp) * 100)));
      const bar = document.getElementById('hud-hp-fill');
      if (bar) bar.style.width = pct + '%';
      const hpTxt = document.getElementById('hud-hp-text');
      if (hpTxt) hpTxt.textContent = `${Math.max(0, Math.round(player.hp))} / ${Math.round(player.maxHp)}`;

      const isFP = !!this.engine.isFirstPersonActive?.();
      const fpBtn = document.getElementById('unibar-fp-btn');
      if (fpBtn) fpBtn.classList.toggle('active-pill', isFP);
      const flBtn = document.getElementById('unibar-flash-btn');
      if (flBtn) flBtn.classList.toggle('active-pill', !!this.engine.flashlightOn);

      document.getElementById('hud-pill-fp')?.classList.toggle('hidden', !isFP);
      document.getElementById('hud-pill-crouch')?.classList.toggle('hidden', !player.crouching);
      document.getElementById('hud-pill-flash')?.classList.toggle('hidden', !this.engine.flashlightOn);

      // Dynamic Tactical FPS / Shift-Lock Crosshair & [E] Interaction Prompt
      const ch = document.getElementById('fps-crosshair');
      if (ch) {
        const showCh = (isFP || player.shiftLock) && !this.engine.isMenuBlocking();
        ch.classList.toggle('hidden', !showCh);
        document.getElementById('shiftlock-crosshair')?.classList.add('hidden');
        if (showCh) {
          const spd = Math.hypot(player.vel.x, player.vel.z);
          const gap = Math.round(5 + Math.min(9, spd * 0.35));
          ch.style.setProperty('--ch-gap', gap + 'px');
          ch.classList.toggle('target-lock', !!player.interactHint);
        }
      }
      const promptEl = document.getElementById('hud-interact-prompt');
      if (promptEl) {
        if (player.interactHint && !this.engine.isMenuBlocking()) {
          if (promptEl.textContent !== player.interactHint) promptEl.textContent = player.interactHint;
          promptEl.classList.remove('hidden');
        } else {
          promptEl.classList.add('hidden');
        }
      }

      const acc = window.LahmacunAuth.getCurrentAccount();
      const ls = document.getElementById('hud-leaderstats-rows');
      if (ls && acc) {
        let rows = `
          <div class="leaderstats-row"><span>${window.LahmacunAuth.isFounder() ? '👑' : '👤'} ${escHtml(acc.displayName)}</span><span style="color:#34d399">Sv.${Number(acc.level || 1)}</span></div>
          <div class="leaderstats-row"><span>⭐ Skor</span><span style="color:#38bdf8">${Number(player.score)}</span></div>
        `;
        if (this.engine.robloxSession?.leaderstatsValues) {
          for (const [statName, statVal] of this.engine.robloxSession.leaderstatsValues.entries()) {
            rows += `<div class="leaderstats-row"><span>🏅 ${escHtml(statName)}</span><span style="color:#fbbf24">${escHtml(statVal)}</span></div>`;
          }
        }
        for (const peer of this.engine.remotePeers.values()) {
          rows += `<div class="leaderstats-row"><span>🌐 ${escHtml(peer.username)}</span><span style="color:#94a3b8">Aktif</span></div>`;
        }
        ls.innerHTML = rows;
      }

      const qBox = document.getElementById('hud-quest-rows');
      if (qBox) {
        const quests = meta?.quests || [];
        if (quests.length === 0) {
          document.getElementById('hud-quest-tracker')?.classList.add('hidden');
        } else {
          document.getElementById('hud-quest-tracker')?.classList.remove('hidden');
          qBox.innerHTML = quests.map(q => {
            const done = (q.type === 'coins' && player.coins >= q.goal) || (q.type === 'victory' && player.victoryReached);
            return `<div style="margin-top:4px;color:${done ? '#34d399' : '#cbd5e1'}">${done ? '✓' : '○'} ${escHtml(window.I18N.t(q.titleKey))}</div>`;
          }).join('');
        }
      }

      const hbKey = player.tools.join(',') + '|' + player.equippedIdx;
      const hb = document.getElementById('hud-hotbar');
      if (hb && hb.dataset.key !== hbKey) {
        hb.dataset.key = hbKey;
        hb.innerHTML = '';
        const metaMap = {
          pulsesword: { icon: '🗡️', name: 'Kılıç' },
          jetpack: { icon: '🚀', name: 'Jetpack' },
          grapple: { icon: '🪝', name: 'Kanca' },
          speedcoil: { icon: '🌀', name: 'Hız Yayı' },
          crowbar: { icon: '🔧', name: 'Levye' },
          physgun: { icon: '🔫', name: 'Fizik Silahı' }
        };
        player.tools.forEach((tId, idx) => {
          const info = metaMap[tId] || { icon: '🎒', name: tId };
          const slot = document.createElement('div');
          slot.className = 'hotbar-slot' + (player.equippedIdx === idx ? ' equipped' : '');
          slot.innerHTML = `<span class="hotbar-key">${idx + 1}</span><span class="hotbar-icon">${escHtml(info.icon)}</span><span class="hotbar-name">${escHtml(info.name)}</span>`;
          slot.onclick = () => this.engine.equipToolSlot(idx);
          hb.appendChild(slot);
        });
      }
    }

    showNotice(msg, ms = 4200) {
      document.querySelectorAll('.gb-notice').forEach(n => n.remove());
      const el = document.createElement('div');
      el.className = 'gb-notice';
      el.textContent = msg;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), ms);
    }

    showToast(msg) {
      const el = document.getElementById('hud-toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
    }

    appendConsoleLog(msg, level = 'info') {
      const out = document.getElementById('studio-output');
      if (!out) return;
      const div = document.createElement('div');
      div.className = 'log-' + level;
      div.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
      out.appendChild(div);
      out.scrollTop = out.scrollHeight;
    }

    _bindEvents() {
      window.addEventListener('dragover', (e) => e.preventDefault());
      window.addEventListener('drop', async (e) => {
        e.preventDefault();
        const f = e.dataTransfer?.files?.[0];
        if (!f) return;
        if (!window.LahmacunAuth.getCurrentAccount()) { this.showNotice(window.I18N.t('import_login_first'), 5000); return; }
        const world = await window.HostBridge.importFile(f);
        if (world?.parts) { this.saveCustomWorld(world); this.openInStudio(world); }
      });

      document.querySelectorAll('[data-auth-tab]').forEach(btn => {
        btn.onclick = () => {
          this.authMode = btn.getAttribute('data-auth-tab');
          document.querySelectorAll('[data-auth-tab]').forEach(b => b.classList.toggle('active', b === btn));
          document.getElementById('auth-submit-btn').textContent =
            this.authMode === 'login' ? window.I18N.t('login_btn') : window.I18N.t('signup_btn');
          document.getElementById('auth-error').textContent = '';
        };
      });

      const submitAuth = async () => {
        const u = document.getElementById('auth-username').value;
        const p = document.getElementById('auth-password').value;
        const res = this.authMode === 'login' ? await window.LahmacunAuth.login(u, p) : await window.LahmacunAuth.signup(u, p);
        if (!res?.ok) {
          document.getElementById('auth-error').textContent = window.I18N.t(res?.errorKey || 'err_invalid_credentials');
          window.SFX?.oof();
          return;
        }
        window.SFX?.buy();
        this._enterPostAuth();
      };
      document.getElementById('auth-submit-btn')?.addEventListener('click', submitAuth);
      document.getElementById('auth-password')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitAuth(); });

      document.querySelectorAll('.btn-logout-trigger').forEach(btn => {
        btn.onclick = () => { window.LahmacunAuth.logout(); this.showLoginScreen(); };
      });

      // Sol İkon Menüsü & Ana Sayfa Kısayolları
      document.getElementById('brand-home-click')?.addEventListener('click', () => this.switchHubTab('home'));
      document.getElementById('home-user-headshot')?.addEventListener('click', () => this.switchHubTab('avatar'));
      document.getElementById('btn-goto-friends')?.addEventListener('click', () => this.switchHubTab('social'));
      document.querySelectorAll('[data-goto-discover]').forEach(btn => {
        btn.onclick = () => {
          this.discoverSort = btn.getAttribute('data-goto-discover') || 'all';
          this.switchHubTab('discover');
        };
      });

      document.querySelectorAll('.rail-icon-btn[data-tab]').forEach(btn => {
        btn.onclick = () => { window.SFX?.click(); this.switchHubTab(btn.getAttribute('data-tab')); };
      });

      document.getElementById('hub-game-search')?.addEventListener('input', (e) => {
        if (e.target.value.trim() && this.currentTab !== 'discover') this.switchHubTab('discover');
        this.renderDiscoverGrid();
      });

      // Arkadaş Ekle Modalı
      document.getElementById('btn-top-add-friend')?.addEventListener('click', () => this.openAddFriendModal());
      document.getElementById('btn-social-add-modal')?.addEventListener('click', () => this.openAddFriendModal());
      document.getElementById('af-close')?.addEventListener('click', () => document.getElementById('add-friend-modal')?.classList.add('hidden'));
      const sendByUsername = async () => {
        const inp = document.getElementById('af-username-input');
        const uname = inp?.value.trim();
        if (!uname) return;
        inp.value = '';
        await window.LahmacunAuth.sendFriendAction(uname, 0, 'request');
        window.SFX?.buy();
        this.showNotice(`👋 "${uname}" kullanıcısına arkadaşlık isteği gönderildi!`);
        await this.onOnlineStateUpdated();
      };
      document.getElementById('af-send-req-btn')?.addEventListener('click', sendByUsername);
      document.getElementById('af-username-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendByUsername(); });

      document.querySelectorAll('[data-disc-sort]').forEach(btn => {
        btn.onclick = () => {
          this.discoverSort = btn.getAttribute('data-disc-sort');
          document.querySelectorAll('[data-disc-sort]').forEach(b => b.classList.toggle('active', b === btn));
          this.renderDiscoverGrid();
        };
      });
      document.querySelectorAll('[data-disc-cat]').forEach(btn => {
        btn.onclick = () => {
          this.discoverCat = btn.getAttribute('data-disc-cat');
          document.querySelectorAll('[data-disc-cat]').forEach(b => b.classList.toggle('active', b === btn));
          this.renderDiscoverGrid();
        };
      });

      document.getElementById('btn-open-studio-main')?.addEventListener('click', () => this.openInStudio(window.BloxPresets.createEmptyBaseplate()));
      document.getElementById('btn-new-world')?.addEventListener('click', () => this.openInStudio(window.BloxPresets.createEmptyBaseplate()));
      document.getElementById('btn-import-blox')?.addEventListener('click', async () => {
        const loaded = await window.HostBridge.openWorldDialog();
        if (loaded && loaded.parts) { this.saveCustomWorld(loaded); this.openInStudio(loaded); }
      });

      document.querySelectorAll('.btn-studio-insert-rbxm').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!this.engine.worldData) return;
          const cp = this.studio.camPos || new THREE.Vector3(0, 12, 24);
          const fwd = new THREE.Vector3(-Math.sin(this.studio.camYaw || 0), 0, -Math.cos(this.studio.camYaw || 0));
          const target = [Math.round(cp.x + fwd.x * 18), 1, Math.round(cp.z + fwd.z * 18)];
          const res = await window.HostBridge.pickRbxModelForScene(target);
          if (res && (res.parts?.length || res.starterGui?.length || res.scripts?.length)) {
            this.studio.pushUndo();
            this.studio.ensureDataModelArrays();
            (res.parts || []).forEach(p => {
              this.engine.worldData.parts.push(p);
              this.engine.addPartToScene(p);
            });
            (res.starterGui || []).forEach(g => this.engine.worldData.meta.starterGui.push(g));
            (res.scripts || []).forEach(s => this.engine.worldData.scripts.push(s));
            (res.remotes || []).forEach(r => this.engine.worldData.remotes.push(r));
            (res.containers || []).forEach(c => this.engine.worldData.containers.push(c));
            (res.customTools || []).forEach(t => {
              this.engine.worldData.meta.customTools = this.engine.worldData.meta.customTools || [];
              this.engine.worldData.meta.customTools.push(t);
            });
            this.studio.refreshExplorer();
            this.studio.renderGuiStudioCanvas();
            if (res.parts?.[0]?.id) this.studio.selectPart(res.parts[0].id);
            window.SFX?.buy();
          }
        });
      });

      ['larm', 'rarm', 'lleg', 'rleg'].forEach(limb => {
        document.getElementById('anim-' + limb)?.addEventListener('input', () => {
          const rt = this.studio.selectedId ? this.engine.partRuntime.get(this.studio.selectedId) : null;
          const rig = rt?.mesh?.userData?.botRig;
          if (rig) {
            rig.customPose = {
              lArm: parseFloat(document.getElementById('anim-larm').value) || 0,
              rArm: parseFloat(document.getElementById('anim-rarm').value) || 0,
              lLeg: parseFloat(document.getElementById('anim-lleg').value) || 0,
              rLeg: parseFloat(document.getElementById('anim-rleg').value) || 0
            };
            rig.animate(0.016, 0, true);
          }
        });
      });

      document.getElementById('gd-close')?.addEventListener('click', () => document.getElementById('game-detail-modal')?.classList.add('hidden'));
      document.getElementById('gd-play-public')?.addEventListener('click', () => {
        if (!this.selectedDetailGame) return;
        const w = this.selectedDetailGame.factory ? this.selectedDetailGame.factory() : this.selectedDetailGame.world;
        this.playWorld(w, { isPrivate: false });
      });
      document.getElementById('gd-create-vip')?.addEventListener('click', () => {
        if (!this.selectedDetailGame) return;
        const code = 'ODA-' + Math.random().toString(36).slice(2, 7).toUpperCase();
        const w = this.selectedDetailGame.factory ? this.selectedDetailGame.factory() : this.selectedDetailGame.world;
        this.playWorld(w, { roomId: code, isPrivate: true });
        this.showToast(`🔒 Özel Oda Kodu: ${code}`);
      });
      document.getElementById('gd-join-code-btn')?.addEventListener('click', () => {
        const code = document.getElementById('gd-code-input')?.value.trim();
        if (!code || !this.selectedDetailGame) return;
        const w = this.selectedDetailGame.factory ? this.selectedDetailGame.factory() : this.selectedDetailGame.world;
        this.playWorld(w, { roomId: code, isPrivate: true });
      });
      document.getElementById('gd-like')?.addEventListener('click', async () => {
        if (!this.selectedDetailGame) return;
        await window.LahmacunAuth.apiFetch('/api/games/vote', 'POST', { gameId: this.selectedDetailGame.id, vote: 1 });
        await this.refreshGamesCatalog();
        window.SFX?.coin();
      });
      document.getElementById('gd-fav')?.addEventListener('click', () => {
        if (!this.selectedDetailGame) return;
        const id = this.selectedDetailGame.id;
        if (this.favoriteGameIds.has(id)) this.favoriteGameIds.delete(id); else this.favoriteGameIds.add(id);
        localStorage.setItem('lahmacunblox_favs', JSON.stringify(Array.from(this.favoriteGameIds)));
        window.SFX?.buy();
        this.renderHomeTab();
      });

      document.querySelectorAll('[data-shop-filter]').forEach(btn => {
        btn.onclick = () => {
          this.shopFilter = btn.getAttribute('data-shop-filter');
          document.querySelectorAll('[data-shop-filter]').forEach(b => b.classList.toggle('active', b === btn));
          this.renderShopGrid();
        };
      });

      const sendSocialDm = async () => {
        const inp = document.getElementById('social-dm-input');
        const txt = inp?.value.trim();
        if (!txt) return;
        inp.value = '';
        await window.LahmacunAuth.sendDirectMessageToUser(this.selectedChatPeerUsername, this.selectedChatPeerId, txt);
        this.renderSocialTab();
      };
      document.getElementById('btn-send-dm')?.addEventListener('click', sendSocialDm);
      document.getElementById('social-dm-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendSocialDm(); });

      document.getElementById('btn-create-group')?.addEventListener('click', async () => {
        const name = document.getElementById('grp-name-in')?.value.trim();
        const desc = document.getElementById('grp-desc-in')?.value.trim();
        if (!name) return;
        await window.LahmacunAuth.apiFetch('/api/social/group', 'POST', { action: 'create', name, description: desc });
        document.getElementById('grp-name-in').value = '';
        this.renderSocialTab();
      });
      document.getElementById('btn-save-bio')?.addEventListener('click', async () => {
        const bio = document.getElementById('social-bio-input')?.value || '';
        await window.LahmacunAuth.syncAvatarAndProfile({ bio });
        window.SFX?.buy();
        this.showNotice('✓ Profil durumun güncellendi!');
      });

      const updateAvatar = async (patch) => {
        const acc = window.LahmacunAuth.getCurrentAccount();
        if (!acc) return;
        const cfg = Object.assign({}, window.BloxAvatar.DEFAULT_AVATAR, acc.avatar, patch, { rigType: 'R6' });
        await window.LahmacunAuth.syncAvatarAndProfile({ avatar: cfg });
        this.rebuildAvatarPreview();
      };
      ['headColor', 'torsoColor', 'leftArmColor', 'rightArmColor', 'leftLegColor', 'rightLegColor'].forEach(k => {
        document.getElementById('av-' + k)?.addEventListener('input', (e) => updateAvatar({ [k]: e.target.value }));
      });
      document.querySelectorAll('[data-skin-tone]').forEach(btn => {
        btn.onclick = () => {
          const tone = btn.getAttribute('data-skin-tone');
          if (tone) { window.SFX?.click(); updateAvatar({ headColor: tone }); }
        };
      });
      document.querySelectorAll('[data-outfit]').forEach(btn => {
        btn.onclick = () => {
          const p = window.BloxAvatar.OUTFIT_PRESETS[btn.getAttribute('data-outfit')];
          if (p) { window.SFX?.click(); updateAvatar(p); }
        };
      });
      ['hair', 'hat', 'face', 'shirt', 'backItem', 'trail'].forEach(prop => {
        document.querySelectorAll(`[data-${prop}]`).forEach(btn => {
          btn.onclick = () => { window.SFX?.click(); updateAvatar({ [prop]: btn.getAttribute(`data-${prop}`) }); };
        });
      });
      document.getElementById('pixel-brush-color')?.addEventListener('input', (e) => { this.brushColor = e.target.value; });
      document.getElementById('btn-clear-pixels')?.addEventListener('click', () => updateAvatar({ customPixels: Array(64).fill('transparent'), shirt: 'custom' }));
      document.getElementById('btn-save-outfit')?.addEventListener('click', async () => {
        const acc = window.LahmacunAuth.getCurrentAccount();
        if (!acc) return;
        const outfits = acc.outfits || [];
        outfits.unshift({ label: `Kombin #${outfits.length + 1}`, config: Object.assign({}, acc.avatar, { rigType: 'R6' }) });
        await window.LahmacunAuth.syncAvatarAndProfile({ outfits: outfits.slice(0, 8) });
        window.SFX?.buy();
        this.renderSavedOutfits();
      });

      document.getElementById('unibar-esc-btn')?.addEventListener('click', () => this.openEscMenu('settings'));
      document.getElementById('unibar-fp-btn')?.addEventListener('click', () => this.engine.toggleFirstPersonMode());
      document.getElementById('unibar-flash-btn')?.addEventListener('click', () => this.engine.toggleFlashlight());
      document.getElementById('unibar-chat-btn')?.addEventListener('click', () => document.getElementById('hud-chat-box')?.classList.toggle('hidden'));
      document.getElementById('unibar-reset-btn')?.addEventListener('click', () => this.executeResetCharacter());
      document.getElementById('unibar-leave-btn')?.addEventListener('click', () => this.executeLeaveGame());

      document.querySelectorAll('[data-esc-tab]').forEach(btn => {
        btn.onclick = () => { window.SFX?.click(); this.switchEscTab(btn.getAttribute('data-esc-tab')); };
      });

      const updateSetting = (patch) => {
        const s = Object.assign(window.LahmacunAuth.loadSettings(), patch);
        s.theme = 'dark';
        window.LahmacunAuth.saveSettings(s);
        this.engine.applySettings(s);
        this.renderEscSettingsUI();
      };
      document.getElementById('set-cam-mode')?.addEventListener('change', (e) => updateSetting({ cameraMode: e.target.value }));
      document.getElementById('set-sens')?.addEventListener('input', (e) => updateSetting({ sensitivity: parseFloat(e.target.value) || 1.0 }));
      document.getElementById('set-fov')?.addEventListener('input', (e) => updateSetting({ fov: parseInt(e.target.value, 10) || 72 }));
      document.getElementById('set-vol')?.addEventListener('input', (e) => updateSetting({ volume: parseInt(e.target.value, 10) || 0 }));
      document.getElementById('set-gfx-mode')?.addEventListener('change', (e) => updateSetting({ graphicsMode: e.target.value }));

      document.getElementById('btn-toggle-shiftlock')?.addEventListener('click', () => updateSetting({ shiftLockEnabled: !(window.LahmacunAuth.loadSettings().shiftLockEnabled !== false) }));
      document.getElementById('btn-toggle-shadows')?.addEventListener('click', () => updateSetting({ shadows: !(window.LahmacunAuth.loadSettings().shadows !== false) }));
      document.getElementById('btn-toggle-fps')?.addEventListener('click', () => updateSetting({ showStats: !window.LahmacunAuth.loadSettings().showStats }));
      document.getElementById('btn-toggle-fullscreen')?.addEventListener('click', () => window.HostBridge.toggleFullscreen());

      document.getElementById('pause-resume')?.addEventListener('click', () => this.closeEscMenu());
      document.getElementById('pause-reset')?.addEventListener('click', () => this.executeResetCharacter());
      document.getElementById('pause-leave')?.addEventListener('click', () => this.executeLeaveGame());

      document.getElementById('esc-confirm-cancel')?.addEventListener('click', () => {
        this.escConfirmMode = null;
        document.getElementById('esc-confirm-overlay')?.classList.add('hidden');
        window.SFX?.click();
      });
      document.getElementById('esc-confirm-accept')?.addEventListener('click', () => {
        if (this.escConfirmMode === 'leave') this.executeLeaveGame();
        else if (this.escConfirmMode === 'reset') this.executeResetCharacter();
      });

      const chatIn = document.getElementById('chat-input');
      window.addEventListener('keydown', (e) => {
        if (e.code === 'F11') {
          e.preventDefault();
          window.HostBridge.toggleFullscreen();
          return;
        }
        if (!this.engine.isPlaying()) return;

        if (document.activeElement === chatIn) {
          if (e.code === 'Escape') { e.preventDefault(); chatIn.blur(); }
          return;
        }

        const pm = document.getElementById('pause-modal');
        const escOpen = pm && !pm.classList.contains('hidden');

        if (escOpen) {
          if (e.code === 'Escape') {
            e.preventDefault();
            if (this.escConfirmMode) {
              this.escConfirmMode = null;
              document.getElementById('esc-confirm-overlay')?.classList.add('hidden');
              window.SFX?.click();
            } else {
              this.closeEscMenu();
            }
          } else if (e.code === 'KeyL' && !e.ctrlKey && !e.altKey) {
            e.preventDefault();
            if (this.escConfirmMode === 'leave') this.executeLeaveGame();
            else this.promptEscConfirm('leave');
          } else if (e.code === 'KeyR' && !e.ctrlKey && !e.altKey) {
            e.preventDefault();
            if (this.escConfirmMode === 'reset') this.executeResetCharacter();
            else this.promptEscConfirm('reset');
          } else if (e.code === 'Enter' || e.code === 'NumpadEnter') {
            if (this.escConfirmMode === 'leave') {
              e.preventDefault();
              this.executeLeaveGame();
            } else if (this.escConfirmMode === 'reset') {
              e.preventDefault();
              this.executeResetCharacter();
            }
          }
          return;
        }

        if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;

        if (e.key === '/') {
          e.preventDefault();
          document.getElementById('hud-chat-box')?.classList.remove('hidden');
          chatIn?.focus();
        } else if (e.code === 'Escape') {
          e.preventDefault();
          this.openEscMenu('settings');
        }
      });

      // TEK SEFERDE SOHBET GÖNDERİMİ (SIFIR ÇİFT GİTME + 3D BAŞ ÜSTÜ KONUŞMA BALONU + OYUN BAZLI KAYIT!)
      chatIn?.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.code === 'NumpadEnter') && !e.repeat && !e.isComposing) {
          e.preventDefault();
          e.stopPropagation();
          const txt = chatIn.value.trim();
          chatIn.value = '';
          chatIn.blur();
          if (!txt) return;

          const acc = window.LahmacunAuth.getCurrentAccount();
          const gameId = this.engine.worldData?.meta?.id || this.currentChatGameId || 'local';
          const clientId = 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);

          let sentDedicated = false;
          if (this.engine.mode === 'play') {
            sentDedicated = window.LahmacunAuth.sendWs({ type: 'chat', text: txt, clientId });
            window.LahmacunOnline?.sendRoomChat(txt, clientId);
          }

          this.engine.handleIncomingChat({
            clientId,
            gameId,
            userId: acc?.id,
            isLocal: true,
            sender: acc?.displayName || acc?.username || 'Oyuncu',
            role: window.LahmacunAuth.isFounder() ? 'admin' : (acc?.role || 'user'),
            text: txt,
            persistLocal: !sentDedicated
          });
        }
      });

      document.getElementById('btn-studio-home')?.addEventListener('click', () => this.showHub('home'));
      document.getElementById('btn-studio-new')?.addEventListener('click', () => this.studio.openWorld(window.BloxPresets.createEmptyBaseplate()));
      document.getElementById('btn-studio-open')?.addEventListener('click', async () => {
        const w = await window.HostBridge.openWorldDialog();
        if (w && w.parts) this.studio.openWorld(w);
      });
      document.getElementById('btn-studio-save')?.addEventListener('click', () => this.studio.saveProject());
      document.getElementById('btn-studio-saveas')?.addEventListener('click', () => window.HostBridge.saveWorldDialog(this.engine.worldData));
      document.querySelectorAll('.btn-studio-publish-trigger').forEach(b => b.onclick = () => this.studio.publishToPlatform());
      document.querySelectorAll('.btn-studio-export-exe-trigger').forEach(b => b.onclick = () => this.studio.exportStandaloneExe());
      document.querySelectorAll('.btn-studio-play-trigger').forEach(b => b.onclick = () => this.studio.startPlaytest(false));
      document.getElementById('btn-studio-playhere')?.addEventListener('click', () => this.studio.startPlaytest(true));
      document.querySelectorAll('.btn-studio-stop-trigger').forEach(b => b.onclick = () => this.studio.stopPlaytest());
      document.querySelectorAll('[data-gizmo-mode]').forEach(btn => { btn.onclick = () => this.studio.setToolMode(btn.getAttribute('data-gizmo-mode')); });
      document.getElementById('studio-snap-select')?.addEventListener('change', (e) => this.studio.setGridSnap(e.target.value));
      document.getElementById('btn-studio-dup')?.addEventListener('click', () => this.studio.duplicateSelected());
      document.getElementById('btn-studio-del')?.addEventListener('click', () => this.studio.deleteSelected());
      document.getElementById('btn-studio-undo')?.addEventListener('click', () => this.studio.undo());
      document.getElementById('btn-studio-redo')?.addEventListener('click', () => this.studio.redo());
      document.getElementById('btn-clear-output')?.addEventListener('click', () => { const o = document.getElementById('studio-output'); if (o) o.innerHTML = ''; });
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.app = new LahmacunBloxApp();
  });
})();
