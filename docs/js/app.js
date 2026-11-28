// LAHMACUN BLOX Master Platform Controller: Discover, Game Detail & Server Browser, R6/R15 Avatar, Lahmacun Coin Wallet, Social/DMs/Groups, Verified Admin Panel, Mobile Touch & VR
(function () {
  const pendingCallbacks = new Map();
  let reqSeq = 1;

  function reportImport(world) {
    const r = world?.importReport;
    if (!r || !window.app) return;
    const T = window.I18N.t;
    window.app.showNotice('📦 ' + T('import_report')
      .replace('{n}', r.parts).replace('{s}', r.scripts).replace('{m}', r.meshes)
      .replace('{t}', r.terrain ? T('import_terrain') : ''), 9000);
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
          defaultName: (worldData.meta?.title || 'LahmacunWorld').replace(/[^a-zA-Z0-9_-]/g, '_') + '.blox',
          json: JSON.stringify(worldData, null, 2)
        });
      } else {
        const blob = new Blob([JSON.stringify(worldData, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = (worldData.meta?.title || 'LahmacunWorld') + '.blox';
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
        window.app?.showNotice('⚠️ ' + (err?.message || err), 8000);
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
          window.app?.showNotice('⚠️ ' + (err?.message || err), 8000);
        }
        return null;
      }
      return new Promise((resolve) => {
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = '.blox,.json,.rbxl,.rbxm,.rbxlx,.rbxmx';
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
          window.app?.showNotice('⚠️ ' + (err?.message || err), 8000);
        }
        return null;
      }
      return new Promise((resolve) => {
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = '.rbxm,.rbxmx,.rbxl,.rbxlx,.blox,.json';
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
            window.app?.showNotice('⚠️ ' + (err?.message || err), 8000);
            resolve(null);
          }
        };
        inp.click();
      });
    },
    async exportGameExe(worldData) {
      if (this.isNative) {
        const res = await this.send('exportStandaloneExe', {
          title: worldData.meta?.title || 'LahmacunGame',
          json: JSON.stringify(worldData, null, 2)
        });
        if (res?.ok) window.app?.showToast('🚀 .EXE Packaged: ' + res.exePath);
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
      this.discoverSort = 'all';
      this.discoverCat = 'all';
      this.favoriteGameIds = new Set(JSON.parse(localStorage.getItem('lahmacunblox_favs') || '[]'));
      this.shopFilter = 'all';
      this.brushColor = '#10b981';
      this.authMode = 'login';
      this.selectedChatPeerId = 0;
      this.selectedGroupId = 0;
      this.selectedDetailGame = null;
      this.toastTimer = null;
      this.avatarPreview = null;

      this.engine.onLog = (msg, level) => this.appendConsoleLog(msg, level);
      this.engine.onToast = (msg) => this.showToast(msg);
      this.engine.onHudUpdate = (player, meta) => this.updatePlayHud(player, meta);

      this._populateLanguageSelectors();
      this._bindEvents();
      this._initTouchControls();
      this.init();
    }

    _populateLanguageSelectors() {
      document.querySelectorAll('.lang-select-sync').forEach(sel => {
        sel.innerHTML = window.I18N.LANGUAGES.map(l => `<option value="${l.code}">${l.flag} ${l.label}</option>`).join('');
        sel.value = window.I18N.getLang();
        sel.onchange = (e) => window.I18N.setLanguage(e.target.value);
      });
      window.I18N.applyTranslations();
    }

    onLanguageChanged() {
      document.getElementById('auth-submit-btn').textContent =
        this.authMode === 'login' ? window.I18N.t('login_btn') : window.I18N.t('signup_btn');
      this.renderDiscoverGrid();
      this.renderShopGrid();
      this.renderMyWorldsGrid();
      this.renderEscSettingsUI();
      if (!document.getElementById('tab-economy')?.classList.contains('hidden')) this.renderEconomyTab();
      if (!document.getElementById('tab-social')?.classList.contains('hidden')) this.renderSocialTab();
      if (!document.getElementById('tab-admin')?.classList.contains('hidden')) this.renderAdminTab();
    }

    async init() {
      const isAndroid = /Android/i.test(navigator.userAgent);
      if (!window.HostBridge.isNative && !isAndroid) {
        document.getElementById('web-download-bar')?.classList.remove('hidden');
      }

      await this.loadCustomWorldsList();
      await this.refreshGamesCatalog();
      this.renderEscSettingsUI();

      const boot = window.__BOOT_CONFIG__ || {};
      const restored = await window.LahmacunAuth.restoreSession();

      if (boot.mode === 'play_custom' && boot.world) {
        this.playWorld(boot.world, null, true);
        return;
      }

      this.pendingBootTarget = boot.mode === 'studio' ? 'studio' : 'hub';
      this.pendingStudioWorld = boot.world || null;

      if (!restored) {
        this.showLoginScreen();
      } else {
        this._enterPostAuth();
      }
    }

    async refreshGamesCatalog() {
      this.allGames = await window.LahmacunAuth.fetchPlatformGames();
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
      // Clean inputs (no prefilled Gekdake or public quick login!)
      document.getElementById('auth-username').value = '';
      document.getElementById('auth-password').value = '';
      document.getElementById('auth-error').textContent = '';
    }

    _enterPostAuth() {
      document.getElementById('login-screen')?.classList.add('hidden');
      this.refreshAccountHeader();
      this.refreshGamesCatalog();
      this.renderShopGrid();
      this.renderMyWorldsGrid();

      if (this.pendingBootTarget === 'studio') {
        this.pendingBootTarget = 'hub';
        this.openInStudio(this.pendingStudioWorld || window.BloxPresets.createEmptyBaseplate());
      } else {
        this.showHub('discover');
      }
    }

    refreshAccountHeader() {
      const acc = window.LahmacunAuth.getCurrentAccount();
      if (!acc) return;
      const isFounder = window.LahmacunAuth.isFounder();
      const isAdmin = window.LahmacunAuth.isAdmin();

      document.querySelectorAll('.gekkycoin-amount').forEach(el => {
        el.textContent = `${(acc.gekkyCoins || 0).toLocaleString()} GC`;
      });
      document.querySelectorAll('.active-username-label').forEach(el => {
        el.textContent = acc.displayName || acc.username;
      });
      document.querySelectorAll('.founder-only-badge').forEach(el => el.classList.toggle('hidden', !isFounder));
      document.getElementById('nav-btn-admin')?.classList.toggle('hidden', !isAdmin);
      document.getElementById('retro-nav-admin')?.classList.toggle('hidden', !isAdmin);
      document.getElementById('retro-admin-pipe')?.classList.toggle('hidden', !isAdmin);

      const srvBadge = document.getElementById('server-status-pill');
      if (srvBadge) {
        const on = window.LahmacunAuth.isServerOnline();
        srvBadge.textContent = on ? `🟢 ${window.I18N.t('server_online')}` : `⚪ ${window.I18N.t('server_local')}`;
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

    showHub(tab = 'discover') {
      if (!window.LahmacunAuth.getCurrentAccount()) { this.showLoginScreen(); return; }
      document.body.classList.remove('studio-play-active');
      if (document.pointerLockElement) document.exitPointerLock?.();
      this.engine.toggleVRMode(false);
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
      document.querySelectorAll('.nav-btn[data-tab], .retro-nav-link[data-tab]').forEach(b => b.classList.toggle('active', b.getAttribute('data-tab') === tab));
      ['discover', 'avatar', 'shop', 'economy', 'social', 'worlds', 'admin'].forEach(t => {
        document.getElementById('tab-' + t)?.classList.toggle('hidden', t !== tab);
      });
      if (tab === 'discover') this.refreshGamesCatalog();
      if (tab === 'avatar') this.initAvatarCustomizer();
      if (tab === 'shop') this.renderShopGrid();
      if (tab === 'economy') this.renderEconomyTab();
      if (tab === 'social') this.renderSocialTab();
      if (tab === 'worlds') this.renderMyWorldsGrid();
      if (tab === 'admin') this.renderAdminTab();
    }

    // ==================== DISCOVER, CATEGORIES, SEARCH & GAME DETAILS / SERVERS ====================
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
        const title = g.titleKey ? window.I18N.t(g.titleKey) : g.title;
        const desc = g.descKey ? window.I18N.t(g.descKey) : g.description;
        if (q && !title.toLowerCase().includes(q) && !desc.toLowerCase().includes(q) && !(g.authorName || '').toLowerCase().includes(q)) return;

        const badge = g.badgeKey ? window.I18N.t(g.badgeKey) : window.I18N.t('badge_community_game');
        const grad = g.gradient || 'linear-gradient(135deg, #059669, #0284c7, #4f46e5)';
        const icon = g.icon || '🌍';
        const creator = g.authorName || 'Lahmacun Blox';

        const card = document.createElement('div');
        card.className = 'game-card';
        card.innerHTML = `
          <div class="game-thumb" style="background:${grad}">
            <div class="game-thumb-icon">${icon}</div>
            <span class="game-badge">${badge}</span>
            <span class="game-badge">👥 ${g.activePlayers || 0}</span>
          </div>
          <div class="game-card-body">
            <div class="game-card-title">${title}</div>
            <div class="game-card-meta">
              <span>${window.I18N.t('by_creator')} <strong>${creator}</strong></span>
              <span>👍 ${g.likes ?? 100}</span>
              <span>▶ ${g.plays ?? 0}</span>
            </div>
            <div class="game-card-desc">${desc}</div>
            <div class="game-card-actions">
              <button class="btn btn-play" data-play="1">▶ ${window.I18N.t('play_btn')}</button>
              <button class="btn" data-details="1">🌐 ${window.I18N.t('details_btn')}</button>
            </div>
          </div>
        `;
        card.querySelector('[data-play]').onclick = () => {
          window.SFX?.click();
          const w = g.factory ? g.factory() : g.world;
          this.playWorld(w, null, false);
        };
        card.querySelector('[data-details]').onclick = () => this.openGameDetailModal(g);
        grid.appendChild(card);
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
      document.getElementById('gd-meta').textContent = `${window.I18N.t('by_creator')} ${game.authorName || 'Lahmacun Blox'} • 👍 ${game.likes || 0} • ▶ ${game.plays || 0}`;

      const srvRes = await window.LahmacunAuth.apiFetch(`/api/servers?gameId=${encodeURIComponent(game.id)}`, 'GET');
      const srvBox = document.getElementById('gd-servers-list');
      if (srvBox) {
        const list = srvRes?.servers || [];
        if (list.length === 0) {
          srvBox.innerHTML = `<div style="color:var(--gb-muted);font-size:12.5px;padding:8px 0">${window.I18N.t('no_servers_yet')}</div>`;
        } else {
          srvBox.innerHTML = list.map(s => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:var(--gb-card);border-radius:10px;margin-bottom:6px">
              <span>🌐 ${s.id} (${s.playerCount} ${window.I18N.t('active_players')}: ${s.players.join(', ')})</span>
              <button class="btn btn-play" data-join-room="${s.id}">▶ ${window.I18N.t('play_btn')}</button>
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

    // ==================== MARKETPLACE & LAHMACUN COIN ECONOMY ====================
    renderShopGrid() {
      const grid = document.getElementById('shop-grid');
      if (!grid) return;
      grid.innerHTML = '';

      const acc = window.LahmacunAuth.getCurrentAccount();
      if (!acc) return;
      const isFounder = window.LahmacunAuth.isFounder();
      const inv = acc.inventory || [];
      const gears = acc.equippedGears || [];
      const av = acc.avatar || {};

      const list = window.BloxAvatar.SHOP_CATALOG.filter(item => {
        if (this.shopFilter === 'all') return true;
        if (this.shopFilter === 'hat') return item.category === 'hat' || item.category === 'hair';
        if (this.shopFilter === 'wear') return item.category === 'backItem' || item.category === 'shoes' || item.category === 'animPack';
        if (this.shopFilter === 'fx') return item.category === 'trail';
        if (this.shopFilter === 'gear') return item.category === 'gear';
        return true;
      });

      list.forEach((item, idx) => {
        const lockedFounder = item.founderOnly && !isFounder;
        const owned = !lockedFounder && (isFounder || item.price === 0 || inv.includes('ALL') || inv.includes(item.id));
        const equipped = item.category === 'gear' ? gears.includes(item.value) : av[item.category] === item.value;
        const soldCount = (idx + 1) * 137 + (item.price || 45) * 3;
        const favCount = (idx + 2) * 89 + 42;
        const updLabel = idx % 3 === 0 ? '2 days ago' : idx % 3 === 1 ? '1 week ago' : '3 months ago';

        const card = document.createElement('div');
        card.className = 'shop-card catalog-2008-item';
        card.innerHTML = `
          <div class="shop-icon-box">
            <span>${item.icon}</span>
            <span class="shop-price-tag">${lockedFounder ? '👑 FOUNDER' : (owned ? window.I18N.t('owned_tag') : item.price + ' GC')}</span>
          </div>
          <div class="catalog-item-title">${window.I18N.t(item.nameKey)}</div>
          <div class="catalog-item-meta">
            <div><strong>Updated:</strong> ${updLabel}</div>
            <div><strong>Creator:</strong> <span class="catalog-creator-link">LAHMACUNBLOX</span></div>
            <div><strong>Number Sold:</strong> ${soldCount.toLocaleString()}</div>
            <div><strong>Favorited:</strong> ${favCount} times</div>
            <div class="catalog-price-line">${lockedFounder ? '👑 Founder Exclusive' : (item.price === 0 ? 'Free' : `LC: ${item.price}`)}</div>
          </div>
          <button class="btn ${lockedFounder ? '' : (equipped ? '' : (owned ? 'btn-accent' : 'btn-play'))}" style="justify-content:center;width:100%;padding:5px 8px;font-size:11.5px;opacity:${lockedFounder ? 0.55 : 1}">
            ${lockedFounder ? window.I18N.t('err_founder_only') : equipped ? `✓ ${window.I18N.t('equipped_btn')}` : owned ? window.I18N.t('equip_btn') : `${window.I18N.t('buy_btn')} (${item.price} LC)`}
          </button>
        `;

        card.querySelector('button').onclick = async () => {
          if (lockedFounder) { window.SFX?.oof(); return; }
          if (!owned) {
            const res = await window.LahmacunAuth.buyMarketItem(item);
            if (!res?.ok) { window.SFX?.oof(); alert(window.I18N.t(res?.errorKey || 'err_not_enough_coins')); return; }
            window.SFX?.buy();
          } else {
            window.SFX?.click();
          }

          if (item.category === 'gear') {
            await window.LahmacunAuth.toggleEquipGear(item.value);
          } else {
            const nextAv = Object.assign({}, window.LahmacunAuth.getCurrentAccount().avatar);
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

    async renderEconomyTab() {
      const acc = window.LahmacunAuth.getCurrentAccount();
      if (!acc) return;
      document.getElementById('eco-val-balance').textContent = `${(acc.gekkyCoins || 0).toLocaleString()} GC`;
      document.getElementById('eco-val-level').textContent = `Lv. ${acc.level || 1} (${acc.xp || 0} XP)`;

      const remote = await window.LahmacunAuth.apiFetch('/api/economy/transactions', 'GET');
      const txs = remote?.transactions || window.LahmacunAuth.getLocalTransactions();
      document.getElementById('eco-val-dev').textContent = `${(remote?.devEarnings || 0).toLocaleString()} GC`;

      const listEl = document.getElementById('eco-tx-list');
      if (!listEl) return;
      if (txs.length === 0) {
        listEl.innerHTML = `<div style="color:var(--gb-muted);padding:14px">${window.I18N.t('tx_empty')}</div>`;
      } else {
        listEl.innerHTML = txs.map(t => `
          <div style="display:flex;justify-content:space-between;padding:10px 14px;border-bottom:1px solid var(--gb-border);font-size:13px">
            <span><strong>${t.type}</strong> — ${t.note || ''}</span>
            <strong style="color:${t.amount >= 0 ? 'var(--gb-primary)' : 'var(--gb-danger)'}">${t.amount >= 0 ? '+' : ''}${t.amount} GC</strong>
          </div>
        `).join('');
      }
    }

    // ==================== SOCIAL: FRIENDS, DMS, COMMUNITIES & PROFILE ====================
    async renderSocialTab() {
      const acc = window.LahmacunAuth.getCurrentAccount();
      if (!acc) return;
      const bioIn = document.getElementById('social-bio-input');
      if (bioIn && document.activeElement !== bioIn) bioIn.value = acc.bio || '';

      const res = await window.LahmacunAuth.apiFetch('/api/social/overview', 'GET');
      const users = res?.users || [acc];
      const rels = res?.relations || [];
      const groups = res?.groups || [];
      const myGroupIds = new Set(res?.myGroupIds || []);
      const msgs = res?.messages || [];

      const uBox = document.getElementById('social-users-list');
      if (uBox) {
        uBox.innerHTML = users.filter(u => u.id !== acc.id).map(u => {
          const rel = rels.find(r => r.user_id === u.id || r.friend_id === u.id);
          return `
            <div style="padding:10px;background:var(--gb-card);border-radius:11px;display:flex;justify-content:space-between;align-items:center;gap:6px">
              <div>
                <div style="font-weight:800;font-size:13.5px">${u.online ? '🟢' : '⚪'} ${u.displayName} ${u.role === 'admin' ? '👑' : ''}</div>
                <div style="font-size:11px;color:var(--gb-muted)">Lv.${u.level || 1} • ${u.bio || ''}</div>
              </div>
              <div style="display:flex;gap:4px">
                <button class="btn" style="padding:5px 8px;font-size:11px" data-dm-user="${u.id}">💬</button>
                ${rel?.status === 'accepted'
                  ? `<button class="btn btn-danger" style="padding:5px 8px;font-size:11px" data-fr-act="remove" data-uid="${u.id}">✕</button>`
                  : rel?.status === 'pending' && rel.friend_id === acc.id
                    ? `<button class="btn btn-play" style="padding:5px 8px;font-size:11px" data-fr-act="accept" data-uid="${u.id}">${window.I18N.t('accept_friend')}</button>`
                    : `<button class="btn btn-accent" style="padding:5px 8px;font-size:11px" data-fr-act="request" data-uid="${u.id}">+</button>`}
                <button class="btn" style="padding:5px 8px;font-size:11px" data-rep-uid="${u.username}">🚩</button>
              </div>
            </div>
          `;
        }).join('') || `<div style="color:var(--gb-muted);font-size:12.5px">Start server.js to see live community players!</div>`;

        uBox.querySelectorAll('[data-fr-act]').forEach(btn => {
          btn.onclick = async () => {
            await window.LahmacunAuth.apiFetch('/api/social/friend', 'POST', { targetId: btn.getAttribute('data-uid'), action: btn.getAttribute('data-fr-act') });
            this.renderSocialTab();
          };
        });
        uBox.querySelectorAll('[data-dm-user]').forEach(btn => {
          btn.onclick = () => { this.selectedChatPeerId = Number(btn.getAttribute('data-dm-user')); this.selectedGroupId = 0; this.renderSocialTab(); };
        });
        uBox.querySelectorAll('[data-rep-uid]').forEach(btn => {
          btn.onclick = async () => {
            const reason = prompt('Report reason:');
            if (reason) await window.LahmacunAuth.apiFetch('/api/report', 'POST', { targetType: 'user', targetId: btn.getAttribute('data-rep-uid'), reason });
          };
        });
      }

      const dmBox = document.getElementById('social-dm-messages');
      if (dmBox) {
        dmBox.innerHTML = msgs.map(m => `
          <div style="padding:6px 9px;background:var(--gb-card);border-radius:8px;font-size:12.5px">
            <strong style="color:var(--gb-primary)">${m.sender_name}:</strong> ${m.content.replace(/</g, '&lt;')}
          </div>
        `).join('');
        dmBox.scrollTop = dmBox.scrollHeight;
      }

      const gBox = document.getElementById('social-groups-list');
      if (gBox) {
        gBox.innerHTML = groups.map(g => `
          <div style="padding:10px;background:var(--gb-card);border-radius:11px">
            <div style="font-weight:800;font-size:14px">🛡️ ${g.name} (${g.members_count})</div>
            <div style="font-size:11.5px;color:var(--gb-muted);margin:4px 0">${g.description}</div>
            ${myGroupIds.has(g.id)
              ? `<span style="font-size:11px;color:var(--gb-primary);font-weight:800">✓ Member</span>`
              : `<button class="btn btn-play" style="padding:4px 10px;font-size:11px" data-join-grp="${g.id}">${window.I18N.t('join_group_btn')}</button>`}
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

    // ==================== VERIFIED ADMIN & MODERATION PANEL ====================
    async renderAdminTab() {
      if (!window.LahmacunAuth.isAdmin()) return;
      const res = await window.LahmacunAuth.apiFetch('/api/admin/dashboard', 'GET');
      if (!res?.ok) return;

      const s = res.stats;
      document.getElementById('adm-stat-users').textContent = s.totalUsers;
      document.getElementById('adm-stat-online').textContent = s.onlineUsers;
      document.getElementById('adm-stat-games').textContent = s.totalGames;
      document.getElementById('adm-stat-servers').textContent = s.activeServers;
      document.getElementById('adm-stat-coins').textContent = s.totalEconomyCoins.toLocaleString();
      document.getElementById('adm-stat-reports').textContent = s.openReports;

      const uTable = document.getElementById('adm-users-list');
      uTable.innerHTML = res.users.map(u => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:var(--gb-card);border-radius:9px;margin-bottom:6px;font-size:12.5px">
          <span><strong>#${u.id} ${u.username}</strong> [${u.role}] • ${u.gekky_coins} GC • Warns: ${u.warnings} ${u.banned ? '🚫 BANNED' : ''}</span>
          <div style="display:flex;gap:5px">
            <button class="btn" style="padding:4px 8px;font-size:11px" data-adm="grant_coins" data-id="${u.id}">${window.I18N.t('adm_grant_gc')}</button>
            <button class="btn" style="padding:4px 8px;font-size:11px" data-adm="warn_user" data-id="${u.id}">${window.I18N.t('adm_warn')}</button>
            ${u.role !== 'admin' ? (u.banned
              ? `<button class="btn btn-play" style="padding:4px 8px;font-size:11px" data-adm="unban_user" data-id="${u.id}">${window.I18N.t('adm_unban')}</button>`
              : `<button class="btn btn-danger" style="padding:4px 8px;font-size:11px" data-adm="ban_user" data-id="${u.id}">${window.I18N.t('adm_ban')}</button>`) : ''}
          </div>
        </div>
      `).join('');

      const gTable = document.getElementById('adm-games-list');
      gTable.innerHTML = res.games.map(g => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:var(--gb-card);border-radius:9px;margin-bottom:6px;font-size:12.5px">
          <span><strong>${g.title}</strong> by ${g.author_name} (▶ ${g.plays}) ${g.removed ? '🚫 REMOVED' : ''}</span>
          <button class="btn ${g.removed ? 'btn-play' : 'btn-danger'}" style="padding:4px 8px;font-size:11px" data-adm="${g.removed ? 'restore_game' : 'remove_game'}" data-id="${g.id}">
            ${g.removed ? window.I18N.t('adm_restore_game') : window.I18N.t('adm_remove_game')}
          </button>
        </div>
      `).join('');

      const rTable = document.getElementById('adm-reports-list');
      rTable.innerHTML = res.reports.map(r => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:var(--gb-card);border-radius:9px;margin-bottom:6px;font-size:12.5px">
          <span>[${r.status.toUpperCase()}] <strong>${r.reporter_name}</strong> -> ${r.target_type}:${r.target_id} — "${r.reason}"</span>
          ${r.status === 'open' ? `<button class="btn btn-play" style="padding:4px 8px;font-size:11px" data-adm="resolve_report" data-id="${r.id}">${window.I18N.t('adm_resolve')}</button>` : ''}
        </div>
      `).join('') || `<div style="color:var(--gb-muted);font-size:12.5px">0 reports</div>`;

      document.querySelectorAll('#tab-admin [data-adm]').forEach(btn => {
        btn.onclick = async () => {
          await window.LahmacunAuth.apiFetch('/api/admin/action', 'POST', {
            action: btn.getAttribute('data-adm'),
            targetId: btn.getAttribute('data-id'),
            amount: 500,
            reason: 'Admin Panel Action'
          });
          await window.LahmacunAuth.restoreSession();
          this.refreshAccountHeader();
          this.renderAdminTab();
        };
      });
    }

    // ==================== MY CREATIONS (LAHMACUN STUDIO PROJECTS) ====================
    renderMyWorldsGrid() {
      const grid = document.getElementById('myworlds-grid');
      if (!grid) return;
      grid.innerHTML = '';

      if (this.customWorlds.length === 0) {
        grid.innerHTML = `
          <div style="grid-column:1/-1;background:var(--gb-surface);border:1px dashed var(--gb-border);border-radius:16px;padding:36px;text-align:center">
            <div style="font-size:42px;margin-bottom:8px">🛠️</div>
            <h3 style="margin-bottom:6px">${window.I18N.t('creations_title')}</h3>
            <p style="color:var(--gb-muted);font-size:13px;margin-bottom:14px">${window.I18N.t('open_in_studio_hint')}</p>
            <button id="empty-create-btn" class="btn btn-accent">${window.I18N.t('new_project_btn')}</button>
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
            <span class="game-badge">${w.parts?.length || 0} PARTS</span>
          </div>
          <div class="game-card-body">
            <div class="game-card-title">${w.meta?.title || 'Untitled'}</div>
            <div class="game-card-desc">${w.meta?.description || ''}</div>
            <div class="game-card-actions">
              <button class="btn btn-play" data-act="play">▶ ${window.I18N.t('play_btn')}</button>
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

    playWorld(worldJson, serverOpts = null, isStandaloneGame = false) {
      this.isStandaloneGame = isStandaloneGame;
      this.escConfirmMode = null;
      document.body.classList.remove('studio-play-active');
      this.studio.closeStudio();
      document.getElementById('login-screen')?.classList.add('hidden');
      document.getElementById('hub-screen')?.classList.add('hidden');
      document.getElementById('pause-modal')?.classList.add('hidden');
      document.getElementById('esc-confirm-overlay')?.classList.add('hidden');
      document.getElementById('game-detail-modal')?.classList.add('hidden');
      document.getElementById('play-hud')?.classList.remove('hidden');

      // Show mobile touch joystick on touch screens / Android APK!
      const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
      document.getElementById('mobile-touch-controls')?.classList.toggle('hidden', !isTouch);

      this.engine.loadWorld(worldJson, 'play');
      window.LahmacunAuth.sendWs({
        type: 'join_room',
        gameId: worldJson.meta?.id || 'builtin_baseplate',
        roomId: serverOpts?.roomId || null,
        isPrivate: !!serverOpts?.isPrivate
      });
    }

    openInStudio(worldJson) {
      if (!window.LahmacunAuth.getCurrentAccount()) {
        this.pendingBootTarget = 'studio';
        this.pendingStudioWorld = worldJson;
        this.showLoginScreen();
        return;
      }
      document.getElementById('login-screen')?.classList.add('hidden');
      document.getElementById('hub-screen')?.classList.add('hidden');
      document.getElementById('play-hud')?.classList.add('hidden');
      this.refreshAccountHeader();
      this.studio.openWorld(worldJson || window.BloxPresets.createEmptyBaseplate());
    }

    // ==================== AVATAR CUSTOMIZER ====================
    initAvatarCustomizer() {
      const wrap = document.getElementById('avatar-preview-canvas-wrap');
      if (!wrap) return;

      if (!this.avatarPreview) {
        const scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(42, Math.max(1, wrap.clientWidth) / Math.max(1, wrap.clientHeight), 0.1, 100);
        cam.position.set(0, 3.25, 10.6);
        cam.lookAt(0, 2.85, 0);

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(wrap.clientWidth || 340, wrap.clientHeight || 460);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);

        scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.1));
        const dir = new THREE.DirectionalLight(0xffffff, 1.3);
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
            // Calm natural Idle breathing in Avatar Editor (no forced walking or backpack block!)
            this.avatarPreview.rig?.animate(0.016, 0, true);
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
        const cfg = Object.assign({}, window.BloxAvatar.DEFAULT_AVATAR, acc.avatar);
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
        isFounder: window.LahmacunAuth.isFounder()
      });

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
      ['rigType', 'bodyScale', 'hair', 'hat', 'face', 'shirt', 'shoes', 'backItem', 'animPack', 'trail'].forEach(prop => {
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
          await window.LahmacunAuth.syncAvatarAndProfile({ avatar: slot.config });
          window.SFX?.click();
          this.rebuildAvatarPreview();
        };
        row.appendChild(btn);
      });
    }

    // ==================== MOBILE APK VIRTUAL JOYSTICK ====================
    _initTouchControls() {
      const zone = document.getElementById('touch-joystick-zone');
      const knob = document.getElementById('touch-joystick-knob');
      if (!zone || !knob) return;

      let activeId = null;
      const updateKnob = (clientX, clientY) => {
        const r = zone.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        let dx = clientX - cx, dy = clientY - cy;
        const maxR = 42;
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
    }

    // ==================== ESC SETTINGS, [L] LEAVE & [R] RESET CHARACTER ====================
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
      if (this.engine.isPlaying() && this.engine.player.shiftLock) {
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
      if (this.studio.playtesting) {
        this.studio.stopPlaytest();
      } else if (this.isStandaloneGame) {
        this.playWorld(this.engine.worldData, null, true);
      } else {
        this.showHub('discover');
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
          <div style="display:flex;justify-content:space-between;padding:12px 16px;background:var(--gb-card);border-radius:10px;margin-bottom:8px">
            <strong>${window.LahmacunAuth.isFounder() ? '👑 ' : '👤 '}${acc.displayName} (Lv.${acc.level || 1})</strong>
            <span style="color:var(--gb-primary);font-weight:800">${this.engine.player.score} pts</span>
          </div>
        `;
        for (const peer of this.engine.remotePeers.values()) {
          html += `<div style="padding:10px 14px;background:var(--gb-card);border-radius:9px;margin-bottom:6px">🌐 ${peer.username}</div>`;
        }
        pBox.innerHTML = html;
      }

      const achBox = document.getElementById('esc-achievements-list');
      if (achBox && acc) {
        const list = acc.achievements || [];
        const allAchs = [
          { id: 'COIN_COLLECTOR', icon: '🪙', label: 'Coin Collector' },
          { id: 'DRIVER', icon: '🚗', label: 'Rover Test Driver' },
          { id: 'CHECKPOINT', icon: '🚩', label: 'Stage Explorer' },
          { id: 'TUTORIAL_MASTER', icon: '🏆', label: 'Tutorial Champion' },
          { id: 'FOUNDER_BADGE', icon: '👑', label: 'Lahmacun Blox Founder' }
        ];
        achBox.innerHTML = allAchs.map(a => {
          const unlocked = list.includes(a.id) || (a.id === 'FOUNDER_BADGE' && window.LahmacunAuth.isFounder());
          return `
            <div style="display:flex;justify-content:space-between;padding:11px 14px;background:var(--gb-card);border-radius:10px;margin-bottom:8px;opacity:${unlocked ? 1 : 0.45}">
              <span>${a.icon} <strong>${a.label}</strong></span>
              <span style="color:${unlocked ? 'var(--gb-primary)' : 'var(--gb-muted)'};font-weight:800">${unlocked ? '✓ UNLOCKED' : 'LOCKED'}</span>
            </div>
          `;
        }).join('');
      }
    }

    renderEscSettingsUI() {
      const s = window.LahmacunAuth.loadSettings();
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      setVal('set-theme', s.theme || 'dark');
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
      document.getElementById('btn-toggle-vr').textContent = this.engine.vrActive ? window.I18N.t('on') : window.I18N.t('off');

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

      const acc = window.LahmacunAuth.getCurrentAccount();
      const ls = document.getElementById('hud-leaderstats-rows');
      if (ls && acc) {
        ls.innerHTML = `
          <div class="leaderstats-row"><span>${window.LahmacunAuth.isFounder() ? '👑' : '👤'} ${acc.displayName}</span><span style="color:#34d399">Lv.${acc.level || 1}</span></div>
          <div class="leaderstats-row"><span>🪙 GC</span><span style="color:#fbbf24">${acc.gekkyCoins || 0}</span></div>
          <div class="leaderstats-row"><span>⭐ Score</span><span style="color:#38bdf8">${player.score}</span></div>
        `;
      }

      // Active Quests Tracker
      const qBox = document.getElementById('hud-quest-rows');
      if (qBox) {
        const quests = meta?.quests || [];
        if (quests.length === 0) {
          document.getElementById('hud-quest-tracker')?.classList.add('hidden');
        } else {
          document.getElementById('hud-quest-tracker')?.classList.remove('hidden');
          qBox.innerHTML = quests.map(q => {
            const done = (q.type === 'coins' && player.coins >= q.goal) || (q.type === 'victory' && player.victoryReached) || player.drivingVehicle;
            return `<div style="margin-top:4px;color:${done ? '#34d399' : '#cbd5e1'}">${done ? '✓' : '○'} ${window.I18N.t(q.titleKey)}</div>`;
          }).join('');
        }
      }

      const hbKey = player.tools.join(',') + '|' + player.equippedIdx;
      const hb = document.getElementById('hud-hotbar');
      if (hb && hb.dataset.key !== hbKey) {
        hb.dataset.key = hbKey;
        hb.innerHTML = '';
        const metaMap = {
          pulsesword: { icon: '🗡️', name: 'Blade' },
          jetpack: { icon: '🚀', name: 'Jetpack' },
          grapple: { icon: '🪝', name: 'Grapple' },
          speedcoil: { icon: '🌀', name: 'Coil' }
        };
        player.tools.forEach((tId, idx) => {
          const info = metaMap[tId] || { icon: '🎒', name: tId };
          const slot = document.createElement('div');
          slot.className = 'hotbar-slot' + (player.equippedIdx === idx ? ' equipped' : '');
          slot.innerHTML = `<span class="hotbar-key">${idx + 1}</span><span class="hotbar-icon">${info.icon}</span><span class="hotbar-name">${info.name}</span>`;
          slot.onclick = () => this.engine.equipToolSlot(idx);
          hb.appendChild(slot);
        });
      }
    }

    showNotice(msg, ms = 5000) {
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
      this.toastTimer = setTimeout(() => el.classList.add('hidden'), 3400);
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

    addChatMessage(sender, text, color = '#34d399') {
      const box = document.getElementById('chat-messages');
      if (!box) return;
      const line = document.createElement('div');
      line.innerHTML = `<strong style="color:${color}">[${sender}]:</strong> ${String(text).replace(/</g, '&lt;')}`;
      box.appendChild(line);
      box.scrollTop = box.scrollHeight;
    }

    _bindEvents() {
      // Drag & drop .blox / .rbxl / .rbxm / .rbxlx / .rbxmx anywhere to import into Studio
      window.addEventListener('dragover', (e) => e.preventDefault());
      window.addEventListener('drop', async (e) => {
        e.preventDefault();
        const f = e.dataTransfer?.files?.[0];
        if (!f) return;
        if (!window.LahmacunAuth.getCurrentAccount()) { this.showNotice(window.I18N.t('import_login_first'), 5000); return; }
        const world = await window.HostBridge.importFile(f);
        if (world?.parts) { this.saveCustomWorld(world); this.openInStudio(world); }
      });

      // Auth Tabs & Submit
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

      // Theme Toggle Button
      document.getElementById('btn-header-theme')?.addEventListener('click', () => {
        const s = window.LahmacunAuth.loadSettings();
        s.theme = ({ classic: 'dark', dark: 'light', light: 'classic' })[s.theme] || 'classic';
        window.LahmacunAuth.saveSettings(s);
        this.engine.applySettings(s);
      });

      // Classic 2008 Header & Nav Bindings
      document.querySelectorAll('.retro-nav-link[data-tab]').forEach(btn => {
        btn.onclick = () => { window.SFX?.click(); this.switchHubTab(btn.getAttribute('data-tab')); };
      });
      document.getElementById('btn-retro-open-studio')?.addEventListener('click', () => this.openInStudio(window.BloxPresets.createEmptyBaseplate()));
      document.getElementById('btn-retro-playnow')?.addEventListener('click', () => this.playWorld(window.BloxPresets.createById('builtin_tutorial')));
      document.getElementById('btn-retro-theme')?.addEventListener('click', () => document.getElementById('btn-header-theme')?.click());
      const runRetroSearch = () => {
        const val = document.getElementById('retro-search-input')?.value || '';
        const hubSearch = document.getElementById('hub-game-search');
        if (hubSearch) hubSearch.value = val;
        this.switchHubTab('discover');
        this.renderDiscoverGrid();
      };
      document.getElementById('retro-search-btn')?.addEventListener('click', runRetroSearch);
      document.getElementById('retro-search-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') runRetroSearch(); });
      document.querySelectorAll('[data-shop-sort]').forEach(btn => {
        btn.onclick = () => {
          document.querySelectorAll('[data-shop-sort]').forEach(b => b.classList.toggle('active', b === btn));
          this.renderShopGrid();
        };
      });

      // Studio Insert .RBXM Model directly into active 3D scene!
      document.querySelectorAll('.btn-studio-insert-rbxm').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!this.engine.worldData) return;
          const cp = this.studio.camPos || new THREE.Vector3(0, 12, 24);
          const fwd = new THREE.Vector3(-Math.sin(this.studio.camYaw || 0), 0, -Math.cos(this.studio.camYaw || 0));
          const target = [Math.round(cp.x + fwd.x * 18), 1, Math.round(cp.z + fwd.z * 18)];
          const res = await window.HostBridge.pickRbxModelForScene(target);
          if (res?.parts?.length) {
            this.studio.pushUndo();
            res.parts.forEach(p => {
              this.engine.worldData.parts.push(p);
              this.engine.addPartToScene(p);
            });
            this.studio.refreshExplorer();
            this.studio.selectPart(res.parts[0].id);
            window.SFX?.buy();
            this.engine.log(`🧩 Inserted ${res.parts.length} parts from .rbxm/.rbxl model into scene!`, 'success');
          }
        });
      });

      // Hub Nav & Filters
      document.querySelectorAll('.nav-btn[data-tab]').forEach(btn => {
        btn.onclick = () => { window.SFX?.click(); this.switchHubTab(btn.getAttribute('data-tab')); };
      });
      document.getElementById('hub-game-search')?.addEventListener('input', () => this.renderDiscoverGrid());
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

      document.getElementById('btn-hero-studio')?.addEventListener('click', () => this.openInStudio(window.BloxPresets.createEmptyBaseplate()));
      document.getElementById('btn-hero-tutorial')?.addEventListener('click', () => this.playWorld(window.BloxPresets.createById('builtin_tutorial')));
      document.getElementById('btn-open-studio-main')?.addEventListener('click', () => this.openInStudio(window.BloxPresets.createEmptyBaseplate()));
      document.getElementById('btn-new-world')?.addEventListener('click', () => this.openInStudio(window.BloxPresets.createEmptyBaseplate()));
      document.getElementById('btn-import-blox')?.addEventListener('click', async () => {
        const loaded = await window.HostBridge.openWorldDialog();
        if (loaded && loaded.parts) { this.saveCustomWorld(loaded); this.openInStudio(loaded); }
      });

      // Game Detail Modal Actions
      document.getElementById('gd-close')?.addEventListener('click', () => document.getElementById('game-detail-modal')?.classList.add('hidden'));
      document.getElementById('gd-play-public')?.addEventListener('click', () => {
        if (!this.selectedDetailGame) return;
        const w = this.selectedDetailGame.factory ? this.selectedDetailGame.factory() : this.selectedDetailGame.world;
        this.playWorld(w, { isPrivate: false });
      });
      document.getElementById('gd-create-vip')?.addEventListener('click', () => {
        if (!this.selectedDetailGame) return;
        const code = 'VIP-' + Math.random().toString(36).slice(2, 7).toUpperCase();
        const w = this.selectedDetailGame.factory ? this.selectedDetailGame.factory() : this.selectedDetailGame.world;
        this.playWorld(w, { roomId: code, isPrivate: true });
        this.showToast(`🔒 Private Server Code: ${code}`);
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
      });

      // Marketplace Filters
      document.querySelectorAll('[data-shop-filter]').forEach(btn => {
        btn.onclick = () => {
          this.shopFilter = btn.getAttribute('data-shop-filter');
          document.querySelectorAll('[data-shop-filter]').forEach(b => b.classList.toggle('active', b === btn));
          this.renderShopGrid();
        };
      });

      // Social Actions
      document.getElementById('btn-send-dm')?.addEventListener('click', async () => {
        const inp = document.getElementById('social-dm-input');
        const txt = inp?.value.trim();
        if (!txt) return;
        inp.value = '';
        await window.LahmacunAuth.apiFetch('/api/social/message', 'POST', { receiverId: this.selectedChatPeerId, groupId: this.selectedGroupId, content: txt });
        this.renderSocialTab();
      });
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
      });

      // Avatar Controls
      const updateAvatar = async (patch) => {
        const acc = window.LahmacunAuth.getCurrentAccount();
        if (!acc) return;
        const cfg = Object.assign({}, window.BloxAvatar.DEFAULT_AVATAR, acc.avatar, patch);
        await window.LahmacunAuth.syncAvatarAndProfile({ avatar: cfg });
        this.rebuildAvatarPreview();
      };
      ['headColor', 'torsoColor', 'leftArmColor', 'rightArmColor', 'leftLegColor', 'rightLegColor'].forEach(k => {
        document.getElementById('av-' + k)?.addEventListener('input', (e) => updateAvatar({ [k]: e.target.value }));
      });
      document.querySelectorAll('[data-outfit]').forEach(btn => {
        btn.onclick = () => {
          const p = window.BloxAvatar.OUTFIT_PRESETS[btn.getAttribute('data-outfit')];
          if (p) { window.SFX?.click(); updateAvatar(p); }
        };
      });
      ['rigType', 'bodyScale', 'hair', 'hat', 'face', 'shirt', 'shoes', 'backItem', 'animPack', 'trail'].forEach(prop => {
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
        outfits.unshift({ label: `Slot #${outfits.length + 1}`, config: Object.assign({}, acc.avatar) });
        await window.LahmacunAuth.syncAvatarAndProfile({ outfits: outfits.slice(0, 8) });
        window.SFX?.buy();
        this.renderSavedOutfits();
      });

      // In-Game Unibar, VR & ESC Settings
      document.getElementById('unibar-esc-btn')?.addEventListener('click', () => this.openEscMenu('settings'));
      document.getElementById('unibar-chat-btn')?.addEventListener('click', () => document.getElementById('hud-chat-box')?.classList.toggle('hidden'));
      document.getElementById('unibar-vr-btn')?.addEventListener('click', async () => {
        const active = await this.engine.toggleVRMode();
        document.getElementById('unibar-vr-btn').textContent = `🥽 ${active ? window.I18N.t('vr_exit') : window.I18N.t('vr_btn')}`;
      });

      document.querySelectorAll('[data-esc-tab]').forEach(btn => {
        btn.onclick = () => { window.SFX?.click(); this.switchEscTab(btn.getAttribute('data-esc-tab')); };
      });

      const updateSetting = (patch) => {
        const s = Object.assign(window.LahmacunAuth.loadSettings(), patch);
        window.LahmacunAuth.saveSettings(s);
        this.engine.applySettings(s);
        this.renderEscSettingsUI();
      };
      document.getElementById('set-theme')?.addEventListener('change', (e) => updateSetting({ theme: e.target.value }));
      document.getElementById('set-cam-mode')?.addEventListener('change', (e) => updateSetting({ cameraMode: e.target.value }));
      document.getElementById('set-sens')?.addEventListener('input', (e) => updateSetting({ sensitivity: parseFloat(e.target.value) || 1.0 }));
      document.getElementById('set-fov')?.addEventListener('input', (e) => updateSetting({ fov: parseInt(e.target.value, 10) || 72 }));
      document.getElementById('set-vol')?.addEventListener('input', (e) => updateSetting({ volume: parseInt(e.target.value, 10) || 0 }));
      document.getElementById('set-gfx-mode')?.addEventListener('change', (e) => updateSetting({ graphicsMode: e.target.value }));

      document.getElementById('btn-toggle-shiftlock')?.addEventListener('click', () => updateSetting({ shiftLockEnabled: !(window.LahmacunAuth.loadSettings().shiftLockEnabled !== false) }));
      document.getElementById('btn-toggle-shadows')?.addEventListener('click', () => updateSetting({ shadows: !(window.LahmacunAuth.loadSettings().shadows !== false) }));
      document.getElementById('btn-toggle-fps')?.addEventListener('click', () => updateSetting({ showStats: !window.LahmacunAuth.loadSettings().showStats }));
      document.getElementById('btn-toggle-vr')?.addEventListener('click', async () => { await this.engine.toggleVRMode(); this.renderEscSettingsUI(); });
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

        // If typing in chat input, Escape blurs chat, other keys go to chat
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

      chatIn?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const txt = chatIn.value.trim();
          chatIn.value = ''; chatIn.blur();
          if (!txt) return;
          const acc = window.LahmacunAuth.getCurrentAccount();
          this.addChatMessage(acc?.displayName || 'Player', txt, window.LahmacunAuth.isFounder() ? '#fbbf24' : '#34d399');
          window.LahmacunAuth.sendWs({ type: 'chat', text: txt });
        }
      });

      // Studio Ribbon Actions
      document.getElementById('btn-studio-home')?.addEventListener('click', () => this.showHub('worlds'));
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
