// LAHMACUN STUDIO v4.0 — Tam Kapsamlı 3D Oyun Motoru, Görsel GUI Studio (ScreenGui), Servis Gezgini, Işıklandırma, 3D Arazi, LahmacunScript IDE, .RBXL/.RBXM ve Akıllı Türkçe AI Asistanı
(function () {
  const TOOLBOX_ITEMS = [
    // Parçalar (build)
    { id: 'block', cat: 'build', icon: '🧱', label: 'Klasik Tuğla (Part)', make: () => [{ name: 'Parca', shape: 'Block', size: [4, 2, 4], color: '#3b82f6', material: 'Plastic' }] },
    { id: 'sphere', cat: 'build', icon: '🔵', label: 'Küre (Ball)', make: () => [{ name: 'Kure', shape: 'Sphere', size: [4, 4, 4], color: '#06b6d4', material: 'SmoothPlastic' }] },
    { id: 'cylinder', cat: 'build', icon: '🛢️', label: 'Silindir (Cylinder)', make: () => [{ name: 'Silindir', shape: 'Cylinder', size: [4, 4, 4], color: '#8b5cf6', material: 'Plastic' }] },
    { id: 'wedge', cat: 'build', icon: '📐', label: 'Rampa (WedgePart)', make: () => [{ name: 'Rampa', shape: 'Wedge', size: [6, 4, 8], color: '#f59e0b', material: 'Plastic' }] },
    { id: 'glass_wall', cat: 'build', icon: '🪟', label: 'Cam Duvar', make: () => [{ name: 'CamDuvar', shape: 'Block', size: [10, 8, 1], color: '#38bdf8', material: 'Glass', transparency: 0.45 }] },
    { id: 'neon_pillar', cat: 'build', icon: '✨', label: 'Neon Işık Sütunu', make: () => [{ name: 'NeonSutun', shape: 'Cylinder', size: [2.5, 14, 2.5], color: '#10b981', material: 'Neon', pointLight: true }] },
    { id: 'wood_bridge', cat: 'build', icon: '🌉', label: 'Ahşap Köprü', make: () => [{ name: 'AhsapKopru', shape: 'Block', size: [6, 0.8, 22], color: '#92400e', material: 'Wood' }] },
    { id: 'ice_floor', cat: 'build', icon: '🧊', label: 'Kaygan Buz Pisti', make: () => [{ name: 'BuzZemin', shape: 'Block', size: [16, 1, 16], color: '#7dd3fc', material: 'Ice' }] },

    // Oynanış Mekanikleri (mech)
    { id: 'spawn', cat: 'mech', icon: '💠', label: 'Doğuş Noktası (Spawn)', make: () => [{ name: 'SpawnLocation', shape: 'Block', size: [7, 0.6, 7], color: '#64748b', behavior: 'SpawnLocation' }] },
    { id: 'vehicle', cat: 'mech', icon: '🚗', label: 'Sürülebilir Araba', make: () => [{ name: 'LahmacunAraci', shape: 'Block', size: [5.5, 2.4, 9.5], color: '#ef4444', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 58, turnSpeed: 2.3 } }] },
    { id: 'jumppad', cat: 'mech', icon: '⚡', label: 'Zıplatma Trambolini', make: () => [{ name: 'Trambolin', shape: 'Block', size: [5, 0.7, 5], color: '#fde047', material: 'Neon', behavior: 'JumpPad', params: { power: 84 } }] },
    { id: 'conveyor', cat: 'mech', icon: '⏩', label: 'Yürüyen Bant', make: () => [{ name: 'YuruyenBant', shape: 'Block', size: [5, 1, 14], color: '#1e293b', behavior: 'Conveyor', params: { speed: 15, dirX: 0, dirZ: 1 } }] },
    { id: 'checkpoint', cat: 'mech', icon: '🚩', label: 'Kontrol Noktası', make: () => [{ name: 'Checkpoint', shape: 'Block', size: [5, 0.6, 5], color: '#10b981', material: 'Neon', behavior: 'Checkpoint', params: { stage: 2 } }] },
    { id: 'coin', cat: 'mech', icon: '⭐', label: 'Puan Yıldızı', make: () => [{ name: 'PuanYildizi', shape: 'Cylinder', size: [2, 0.45, 2], rotation: [0, 0, 90], color: '#fbbf24', material: 'Neon', canCollide: false, behavior: 'Coin', params: { value: 15 } }] },
    { id: 'spinner', cat: 'mech', icon: '🌀', label: 'Dönen Lazer Engel', make: () => [{ name: 'DonenEngel', shape: 'Block', size: [14, 1, 1], color: '#f43f5e', material: 'Neon', behavior: 'Spinner', params: { speed: 2.0, kill: true } }] },
    { id: 'moving', cat: 'mech', icon: '↔️', label: 'Hareketli Platform', make: () => [{ name: 'HareketliPlatform', shape: 'Block', size: [7, 1.2, 7], color: '#06b6d4', behavior: 'Moving', params: { axis: 'x', range: 9, speed: 2.0 } }] },
    { id: 'lava', cat: 'mech', icon: '🔥', label: 'Öldürücü Lav Bloğu', make: () => [{ name: 'LavBlogu', shape: 'Block', size: [6, 1, 6], color: '#ff2a00', material: 'Lava', behavior: 'Kill' }] },
    { id: 'disappear', cat: 'mech', icon: '👻', label: 'Kaybolan Platform', make: () => [{ name: 'KaybolanBlok', shape: 'Block', size: [6, 1, 6], color: '#a855f7', material: 'ForceField', behavior: 'Disappearing', params: { delay: 0.7, respawn: 2.5 } }] },
    { id: 'victory', cat: 'mech', icon: '🏆', label: 'Bitiş Kupası', make: () => [{ name: 'BitisKupasi', shape: 'Cylinder', size: [3.6, 6.2, 3.6], color: '#fde047', material: 'Neon', behavior: 'Victory' }] },

    // R6 Karakterler, NPC & Eşya Standları (npc)
    { id: 'quest_npc', cat: 'npc', icon: '💬', label: 'Konuşan Rehber NPC', make: () => [{ name: 'RehberNPC', shape: 'Block', size: [2.5, 5, 2.5], color: '#0d69ac', behavior: 'QuestNPC', params: { name: 'Rehber Usta', rigType: 'R6', torsoColor: '#0d69ac', dialogText: 'Haritayı keşfet ve kupaya ulaş!' } }] },
    { id: 'r6_rig', cat: 'npc', icon: '🧍', label: 'Klasik R6 Karakter Rig', make: () => [{ name: 'R6_Karakter', shape: 'Block', size: [2.5, 5, 2.5], color: '#0d69ac', behavior: 'Dummy', params: { name: 'R6 Dummy', rigType: 'R6', torsoColor: '#0d69ac' } }] },
    { id: 'guard_npc', cat: 'npc', icon: '🛡️', label: 'Savaşçı Muhafız NPC', make: () => [{ name: 'MuhafizNPC', shape: 'Block', size: [2.5, 5, 2.5], color: '#dc2626', behavior: 'NPC', params: { name: 'Arena Muhafızı', hp: 100, speed: 13, torsoColor: '#dc2626' } }] },
    { id: 'sword_pad', cat: 'npc', icon: '🗡️', label: 'Linked Sword Kılıç Standı', make: () => [{ name: 'KilicStandi', shape: 'Block', size: [4, 0.7, 4], color: '#ef4444', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'pulsesword' } }] },
    { id: 'jetpack_pad', cat: 'npc', icon: '🚀', label: 'Jetpack Verici Stand', make: () => [{ name: 'JetpackStandi', shape: 'Block', size: [4, 0.7, 4], color: '#06b6d4', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'jetpack' } }] },
    { id: 'coil_pad', cat: 'npc', icon: '🌀', label: 'Speed Coil Standı', make: () => [{ name: 'HizYayiStandi', shape: 'Block', size: [4, 0.7, 4], color: '#10b981', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'speedcoil' } }] },
    { id: 'grapple_pad', cat: 'npc', icon: '🪝', label: 'Kanca Verici Stand', make: () => [{ name: 'KancaStandi', shape: 'Block', size: [4, 0.7, 4], color: '#f59e0b', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'grapple' } }] },

    // Hazır 3D Modeller (models)
    { id: 'mdl_tree', cat: 'models', icon: '🌳', label: 'Klasik Ağaç', make: () => [
      { name: 'AgacGovde', shape: 'Cylinder', offset: [0, 3, 0], size: [2.2, 8, 2.2], color: '#78350f', material: 'Wood' },
      { name: 'AgacYaprak', shape: 'Sphere', offset: [0, 9, 0], size: [9, 8, 9], color: '#15803d', material: 'Grass' }
    ] },
    { id: 'mdl_house', cat: 'models', icon: '🏠', label: '2008 Klasik Ev (Happy Home)', make: () => [
      { name: 'EvZemin', shape: 'Block', offset: [0, 0, 0], size: [18, 0.8, 18], color: '#94a3b8', material: 'Plastic' },
      { name: 'EvDuvarArka', shape: 'Block', offset: [0, 5, -8.5], size: [18, 10, 1], color: '#fef08a', material: 'Brick' },
      { name: 'EvDuvarSol', shape: 'Block', offset: [-8.5, 5, 0], size: [1, 10, 18], color: '#fef08a', material: 'Brick' },
      { name: 'EvDuvarSag', shape: 'Block', offset: [8.5, 5, 0], size: [1, 10, 18], color: '#fef08a', material: 'Brick' },
      { name: 'EvCati1', shape: 'Wedge', offset: [0, 12.5, -4.5], size: [20, 5, 10], rotation: [0, 180, 0], color: '#dc2626', material: 'Plastic' },
      { name: 'EvCati2', shape: 'Wedge', offset: [0, 12.5, 4.5], size: [20, 5, 10], rotation: [0, 0, 0], color: '#dc2626', material: 'Plastic' }
    ] },
    { id: 'mdl_tower', cat: 'models', icon: '🗼', label: 'Brickbattle Gözetleme Kulesi', make: () => [
      { name: 'Direk1', shape: 'Block', offset: [-4, 7, -4], size: [1.5, 16, 1.5], color: '#2563eb', material: 'Plastic' },
      { name: 'Direk2', shape: 'Block', offset: [4, 7, -4], size: [1.5, 16, 1.5], color: '#2563eb', material: 'Plastic' },
      { name: 'Direk3', shape: 'Block', offset: [-4, 7, 4], size: [1.5, 16, 1.5], color: '#2563eb', material: 'Plastic' },
      { name: 'Direk4', shape: 'Block', offset: [4, 7, 4], size: [1.5, 16, 1.5], color: '#2563eb', material: 'Plastic' },
      { name: 'KuleTeras', shape: 'Block', offset: [0, 15.5, 0], size: [12, 1, 12], color: '#ef4444', material: 'Plastic' },
      { name: 'KuleZiplat', shape: 'Block', offset: [0, 0, 7], size: [4, 0.6, 4], color: '#fde047', material: 'Neon', behavior: 'JumpPad', params: { power: 76 } }
    ] },
    { id: 'mdl_goal', cat: 'models', icon: '⚽', label: 'Futbol Kalesi', make: () => [
      { name: 'KaleDirekSol', shape: 'Cylinder', offset: [-7, 4, 0], size: [0.8, 8, 0.8], color: '#ffffff', material: 'SmoothPlastic' },
      { name: 'KaleDirekSag', shape: 'Cylinder', offset: [7, 4, 0], size: [0.8, 8, 0.8], color: '#ffffff', material: 'SmoothPlastic' },
      { name: 'KaleUstDirek', shape: 'Block', offset: [0, 8, 0], size: [14.8, 0.8, 0.8], color: '#ffffff', material: 'SmoothPlastic' },
      { name: 'KaleFile', shape: 'Block', offset: [0, 4, -2.2], size: [14, 8, 0.4], color: '#e2e8f0', material: 'Glass', transparency: 0.6 }
    ] },
    { id: 'mdl_castle', cat: 'models', icon: '🏰', label: 'Kale Giriş Kapısı', make: () => [
      { name: 'KaleKuleSol', shape: 'Cylinder', offset: [-9, 8, 0], size: [6, 18, 6], color: '#64748b', material: 'Brick' },
      { name: 'KaleKuleSag', shape: 'Cylinder', offset: [9, 8, 0], size: [6, 18, 6], color: '#64748b', material: 'Brick' },
      { name: 'KaleKemer', shape: 'Block', offset: [0, 13, 0], size: [14, 4, 4], color: '#475569', material: 'Brick' }
    ] }
  ];

  const SCRIPT_SNIPPETS = {
    coinpad: `-- Dokununca Renk Değiştiren & Puan Veren Blok\npart.Touched:Connect(function(player)\n  const renkler = ['#10b981', '#06b6d4', '#f59e0b', '#ef4444', '#8b5cf6'];\n  part.setColor(renkler[Math.floor(Math.random() * renkler.length)]);\n  player.giveCoins(25);\n  part.playSound(780);\n  workspace.toast('+25 Puan Kazandın!');\n}\n`,
    spinner: `-- Sürekli Dönen Parça (Obby Engeli)\nfunction onUpdate(dt) {\n  part.rotate(0, 110 * dt, 0);\n}\n`,
    elevator: `-- Yukarı-Aşağı Hareket Eden Asansör\nlet zaman = 0;\nlet ilkY = 0;\nfunction onStart() {\n  ilkY = part.position.y;\n}\nfunction onUpdate(dt) {\n  zaman += dt * 2;\n  part.setPosition(part.position.x, ilkY + Math.sin(zaman) * 10, part.position.z);\n}\n`,
    teleporter: `-- Gökyüzüne Işınlanma Kapısı\npart.Touched:Connect(function(player)\n  player.teleport(0, 40, 0);\n  part.playSound(880);\n  workspace.toast('Gökyüzü Platformuna Işınlandın!');\n}\n`,
    gearpad: `-- Dokununca Linked Sword ve Jetpack Ver\npart.Touched:Connect(function(player)\n  player.giveTool('pulsesword');\n  player.giveTool('jetpack');\n  workspace.toast('Kılıç ve Jetpack Çantana Eklendi!');\n}\n`
  };

  const QUICK_COLORS = [
    '#ef4444', '#f97316', '#facc15', '#22c55e', '#10b981', '#06b6d4',
    '#3b82f6', '#2563eb', '#8b5cf6', '#ec4899', '#f8fafc', '#cbd5e1',
    '#64748b', '#334155', '#78350f', '#0f172a'
  ];

  class BloxStudio {
    constructor(engine, app) {
      this.engine = engine;
      this.app = app;
      this.active = false;
      this.playtesting = false;
      this.selectedId = null; // partId | '__workspace__' | '__lighting__' | '__starterpack__' | '__startergui__' | 'gui_<id>'
      this.toolMode = 'translate';
      this.terrainBrush = null;
      this.snapMove = 1.0;
      this.snapRotDeg = 15;
      this.clipboardPart = null;
      this.editSnapshot = null;
      this.toolboxCategory = 'all';
      this.guiEditOverlayVisible = false;
      this.userPrefabs = this._loadUserPrefabs();

      this.openScriptTabs = new Map();
      this.activeDocTab = '__scene__';
      this.undoStack = [];
      this.redoStack = [];

      this.camPos = new THREE.Vector3(0, 24, 46);
      this.camYaw = 0;
      this.camPitch = -0.38;

      this.gridHelper = new THREE.GridHelper(256, 64, 0x3b82f6, 0x1e293b);
      this.gridHelper.position.y = 1.02;
      this.gridHelper.visible = false;
      this.engine.scene.add(this.gridHelper);

      this.selectionBox = new THREE.BoxHelper(new THREE.Mesh(), 0x38bdf8);
      this.selectionBox.visible = false;
      this.engine.scene.add(this.selectionBox);

      this.gizmo = new window.TransformControls(this.engine.camera, this.engine.renderer.domElement);
      this.gizmo.setTranslationSnap(this.snapMove);
      this.gizmo.setRotationSnap(THREE.MathUtils.degToRad(this.snapRotDeg));
      this.gizmo.setScaleSnap(0.5);
      this.gizmo.visible = false;
      this.gizmo.enabled = false;
      this.engine.scene.add(this.gizmo);

      this.isDraggingGizmo = false;
      this.gizmo.addEventListener('dragging-changed', (ev) => {
        this.isDraggingGizmo = ev.value;
        if (ev.value) this.pushUndo();
        else this._commitTransformFromMesh(true);
      });
      this.gizmo.addEventListener('change', () => {
        if (this.isDraggingGizmo) this._commitTransformFromMesh(false);
      });

      this._initUI();
      this._bindViewportEvents();
    }

    _loadUserPrefabs() {
      try {
        const raw = localStorage.getItem('lahmacunblox_user_toolbox_v4');
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      return [];
    }

    saveSelectedToToolbox() {
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) { this.engine.toast('Önce bir 3D parça seç!'); return; }
      const copy = JSON.parse(JSON.stringify(rt.data));
      delete copy.id;
      this.userPrefabs.unshift({ id: 'usr_' + Date.now(), cat: 'mine', icon: '⭐', label: copy.name, partTemplate: copy });
      try { localStorage.setItem('lahmacunblox_user_toolbox_v4', JSON.stringify(this.userPrefabs)); } catch (_) {}
      this.toolboxCategory = 'mine';
      this.renderToolbox();
      window.SFX?.buy();
      this.engine.log(`⭐ "${copy.name}" Araç Kutusuna kaydedildi!`, 'success');
    }

    // ==================== GÖRSEL 2D GUI STUDIO (StarterGui / ScreenGui Editörü) ====================
    ensureStarterGuiArray() {
      if (!this.engine.worldData) return [];
      this.engine.worldData.meta = this.engine.worldData.meta || {};
      if (!Array.isArray(this.engine.worldData.meta.starterGui)) {
        this.engine.worldData.meta.starterGui = [];
      }
      return this.engine.worldData.meta.starterGui;
    }

    addGuiElement(kind = 'TextButton') {
      if (!this.engine.worldData) return;
      this.pushUndo();
      const list = this.ensureStarterGuiArray();
      const id = 'gui_' + Date.now() + '_' + Math.floor(Math.random() * 999);
      let elem;
      if (kind === 'Frame') {
        elem = { id, type: 'Frame', name: 'PanelFrame', x: 4, y: 18, w: 220, h: 140, bg: 'rgba(15, 23, 42, 0.88)', color: '#ffffff', text: '', borderColor: '#3b82f6', fontSize: 14, action: 'none', actionParam: '' };
      } else if (kind === 'TextLabel') {
        elem = { id, type: 'TextLabel', name: 'BaslikYazisi', x: 35, y: 4, w: 320, h: 44, bg: 'rgba(15, 23, 42, 0.82)', color: '#fde047', text: '🏆 Oyunuma Hoş Geldiniz!', borderColor: '#fbbf24', fontSize: 16, action: 'none', actionParam: '' };
      } else if (kind === 'PresetMenu') {
        const fid = 'gui_' + Date.now() + '_f', bid1 = 'gui_' + Date.now() + '_b1', bid2 = 'gui_' + Date.now() + '_b2';
        list.push(
          { id: fid, type: 'Frame', name: 'HizliMenuPaneli', x: 3, y: 24, w: 210, h: 155, bg: 'rgba(15, 23, 42, 0.90)', color: '#ffffff', text: '⚡ HIZLI MENÜ', borderColor: '#3b82f6', fontSize: 14, action: 'none', actionParam: '' },
          { id: bid1, type: 'TextButton', name: 'KilicAlButon', x: 4.2, y: 31, w: 180, h: 40, bg: '#2563eb', color: '#ffffff', text: '🗡️ Kılıç Kuşan', borderColor: '#60a5fa', fontSize: 14, action: 'give_sword', actionParam: '' },
          { id: bid2, type: 'TextButton', name: 'SuperZiplaButon', x: 4.2, y: 38, w: 180, h: 40, bg: '#10b981', color: '#ffffff', text: '🚀 Süper Zıpla!', borderColor: '#34d399', fontSize: 14, action: 'super_jump', actionParam: '95' }
        );
        this.guiEditOverlayVisible = true;
        this.refreshExplorer();
        this.renderGuiStudioCanvas();
        this.selectPart(bid1);
        window.SFX?.buy();
        this.engine.log('🖼️ GUI Studio: Hazır etkileşimli menü (Panel + 2 Buton) StarterGui içine eklendi!', 'success');
        return;
      } else {
        elem = { id, type: 'TextButton', name: 'AksiyonButonu', x: 5, y: 28 + (list.length % 5) * 8, w: 185, h: 44, bg: '#2563eb', color: '#ffffff', text: '⚡ Hız Takviyesi!', borderColor: '#60a5fa', fontSize: 14, action: 'speed_boost', actionParam: 'Sabit Hız Verildi!' };
      }
      list.push(elem);
      this.guiEditOverlayVisible = true;
      this.refreshExplorer();
      this.renderGuiStudioCanvas();
      this.selectPart(id);
      window.SFX?.click();
      this.engine.log(`🖼️ GUI Studio: "${elem.name}" (${elem.type}) eklendi. Sahnede fareyle sürükleyerek konumlandırabilirsin!`, 'success');
    }

    renderGuiStudioCanvas() {
      const layer = document.getElementById('studio-gui-canvas');
      if (!layer) return;
      if (!this.active || this.playtesting || !this.guiEditOverlayVisible) {
        layer.classList.add('hidden');
        layer.innerHTML = '';
        return;
      }
      layer.classList.remove('hidden');
      layer.innerHTML = '';
      const list = this.ensureStarterGuiArray();

      list.forEach(item => {
        const el = document.createElement('div');
        el.className = 'studio-gui-widget' + (this.selectedId === item.id ? ' selected' : '');
        el.style.left = (item.x ?? 5) + '%';
        el.style.top = (item.y ?? 15) + '%';
        el.style.width = (item.w || 180) + 'px';
        el.style.height = (item.h || 44) + 'px';
        el.style.background = item.bg || '#1e293b';
        el.style.color = item.color || '#ffffff';
        el.style.border = `2px solid ${item.borderColor || '#3b82f6'}`;
        el.style.fontSize = (item.fontSize || 14) + 'px';
        el.textContent = item.text || (item.type === 'Frame' ? item.name : '');

        // Drag to reposition directly inside Studio viewport!
        el.onmousedown = (ev) => {
          ev.stopPropagation();
          this.selectPart(item.id);
          const rect = layer.getBoundingClientRect();
          const startX = ev.clientX, startY = ev.clientY;
          const origX = item.x ?? 5, origY = item.y ?? 15;
          const onMove = (me) => {
            const dxPct = ((me.clientX - startX) / Math.max(1, rect.width)) * 100;
            const dyPct = ((me.clientY - startY) / Math.max(1, rect.height)) * 100;
            item.x = Math.round(Math.max(0, Math.min(92, origX + dxPct)) * 10) / 10;
            item.y = Math.round(Math.max(0, Math.min(92, origY + dyPct)) * 10) / 10;
            el.style.left = item.x + '%';
            el.style.top = item.y + '%';
          };
          const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            this.renderProperties();
          };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        };
        layer.appendChild(el);
      });
    }

    // ==================== 3D ARAZİ (TERRAIN) SİSTEMİ ====================
    generateTerrain(biome = 'grass') {
      this.pushUndo();
      const segs = 32;
      const heights = [];
      const seed = Math.random() * 100;
      for (let z = 0; z <= segs; z++) {
        for (let x = 0; x <= segs; x++) {
          const nx = (x - segs / 2) / 6;
          const nz = (z - segs / 2) / 6;
          const distCenter = Math.hypot(nx, nz);
          const hill = distCenter < 1.3 ? 0 : (Math.sin(nx + seed) * Math.cos(nz + seed) * 7.5 + Math.max(0, (distCenter - 2.2) * 3.2));
          heights.push(Math.round(hill * 10) / 10);
        }
      }
      this.engine.worldData.terrain = { size: 240, segments: segs, biome, heights };
      this.engine.buildOrUpdateTerrain(this.engine.worldData.terrain);
      window.SFX?.buy();
      this.engine.log(`🏔️ 240x240 3D Arazi (${biome}) oluşturuldu! Fırçalarla şekillendirebilirsin.`, 'success');
    }

    clearTerrain() {
      if (!this.engine.worldData) return;
      this.pushUndo();
      this.engine.worldData.terrain = null;
      this.engine.buildOrUpdateTerrain(null);
      this.engine.log('🗑️ 3D Arazi temizlendi.', 'info');
    }

    sculptTerrainAtPoint(worldPoint, mode = 'raise') {
      const td = this.engine.worldData?.terrain;
      if (!td || !Array.isArray(td.heights)) return;
      const segs = td.segments || 32;
      const size = td.size || 240;
      const half = size * 0.5;
      const stride = segs + 1;
      const radius = 22;

      for (let z = 0; z <= segs; z++) {
        for (let x = 0; x <= segs; x++) {
          const vx = -half + (x / segs) * size;
          const vz = -half + (z / segs) * size;
          const d = Math.hypot(vx - worldPoint.x, vz - worldPoint.z);
          if (d < radius) {
            const falloff = 1 - d / radius;
            const idx = z * stride + x;
            if (mode === 'raise') td.heights[idx] = (td.heights[idx] || 0) + falloff * 2.8;
            else if (mode === 'lower') td.heights[idx] = (td.heights[idx] || 0) - falloff * 2.8;
            else if (mode === 'flatten') td.heights[idx] = THREE.MathUtils.lerp(td.heights[idx] || 0, 0, falloff * 0.65);
          }
        }
      }
      this.engine.buildOrUpdateTerrain(td);
    }

    // ==================== GERÇEK ÇALIŞAN AKILLI TÜRKÇE STUDIO AI ASİSTANI ====================
    appendAiChat(sender, text, isAi = true) {
      const box = document.getElementById('studio-ai-messages');
      if (box) {
        const div = document.createElement('div');
        div.className = 'ai-msg ' + (isAi ? 'bot' : 'user');
        div.innerHTML = `<strong>${isAi ? '🤖 Studio AI' : '👤 Sen'}:</strong> ${text}`;
        box.appendChild(div);
        box.scrollTop = box.scrollHeight;
      }
      this.engine.log(`[AI Asistan] ${text}`, isAi ? 'success' : 'info');
    }

    runSmartAiCommand(rawPrompt) {
      const promptText = String(rawPrompt || '').trim();
      if (!promptText) { this.engine.toast('AI Asistana ne yapmasını istediğini yaz!'); return; }
      this.appendAiChat('Sen', promptText, false);
      const txt = promptText.toLowerCase();

      // 1. Check if user asked AI to write a Script for the selected part!
      if (/script|kod|yaz|döndür|zıplat|asansör|ışınla|öldür|lav/.test(txt) && !/dünya|harita|şehir|kale|stadyum|parkur yap/.test(txt)) {
        let rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
        if (!rt) {
          this.spawnPrefabList([{ name: 'AI_ScriptBlok', shape: 'Block', size: [6, 1.2, 6], color: '#3b82f6', material: 'Neon' }]);
          rt = this.engine.partRuntime.get(this.selectedId);
        }
        if (rt) {
          this.pushUndo();
          if (/asansör|yukarı/.test(txt)) {
            rt.data.script = SCRIPT_SNIPPETS.elevator;
            this.appendAiChat('AI', `"${rt.data.name}" parçasına yumuşak hareketli Asansör LahmacunScript kodu yazıldı!`);
          } else if (/ışınla|teleport/.test(txt)) {
            rt.data.script = SCRIPT_SNIPPETS.teleporter;
            this.appendAiChat('AI', `"${rt.data.name}" parçasına Gökyüzü Işınlanma scripti eklendi!`);
          } else if (/zıpla|trambolin/.test(txt)) {
            rt.data.behavior = 'JumpPad'; rt.data.params = { power: 95 };
            rt.data.color = '#fde047'; rt.data.material = 'Neon';
            this.engine.rebuildPartMesh(rt.data.id);
            this.appendAiChat('AI', `"${rt.data.name}" parçası süper güçlü Zıplatma Trambolinine dönüştürüldü!`);
          } else if (/öldür|lav|tehlike/.test(txt)) {
            rt.data.behavior = 'Kill'; rt.data.color = '#ff2a00'; rt.data.material = 'Lava';
            this.engine.rebuildPartMesh(rt.data.id);
            this.appendAiChat('AI', `"${rt.data.name}" parçası Öldürücü Lav bloğuna dönüştürüldü!`);
          } else if (/puan|altın|ödül|renk/.test(txt)) {
            rt.data.script = SCRIPT_SNIPPETS.coinpad;
            this.appendAiChat('AI', `"${rt.data.name}" parçasına dokununca renk değiştiren ödül scripti yazıldı!`);
          } else {
            rt.data.script = SCRIPT_SNIPPETS.spinner;
            this.appendAiChat('AI', `"${rt.data.name}" parçasına sürekli dönüş (onUpdate) scripti eklendi!`);
          }
          this.refreshExplorer();
          this.openScriptEditor(rt.data.id);
          window.SFX?.buy();
          return;
        }
      }

      // 2. Check if user asked AI to create GUI elements!
      if (/gui|menü|buton|arayüz|ekran/.test(txt)) {
        this.addGuiElement('PresetMenu');
        this.appendAiChat('AI', 'StarterGui içine etkileşimli Hızlı Menü (Panel + Kılıç Kuşan + Süper Zıpla butonları) eklendi! F5 ile test edebilirsin.');
        return;
      }

      // 3. Check if user asked AI for Lighting / Sky change only
      if ((txt === 'gece yap' || txt === 'gündüz yap' || txt === 'gün batımı yap') && this.engine.worldData) {
        const sky = /gece/.test(txt) ? 'night' : /batım/.test(txt) ? 'sunset' : 'day';
        this.engine.worldData.meta.sky = sky;
        this.engine.applySky(sky);
        this.appendAiChat('AI', `Gökyüzü ve ışıklandırma "${sky}" moduna geçirildi!`);
        return;
      }

      // 4. Full Rich 3D World / Structure Architect!
      this.aiGenerateWorldFromPrompt(promptText);
    }

    aiGenerateWorldFromPrompt(promptText) {
      const txt = String(promptText || '').toLowerCase();
      this.pushUndo();

      const isSnow = /kar|snow|buz|kış/.test(txt);
      const isDesert = /çöl|kum|piramit|tapınak/.test(txt);
      const isNight = /gece|uzay|siber|neon|karanlık/.test(txt);
      const isStadium = /futbol|stadyum|saha|maç|kale/.test(txt) && /futbol|stadyum|saha|maç/.test(txt);
      const isCity = /şehir|bina|gökdelen|cadde|sokak/.test(txt);
      const isObby = /obby|parkur|lav|zıpla/.test(txt);

      this.engine.worldData.meta.sky = isNight ? 'night' : isDesert ? 'sunset' : 'day';
      this.engine.worldData.meta.title = promptText.trim().slice(0, 42);
      this.engine.applySky(this.engine.worldData.meta.sky);

      this.engine.clearScene();
      this.engine.worldData.parts = [];
      this.engine.worldData.terrain = null;

      const addP = (ov) => {
        const pd = window.BloxPresets.makePart(Object.assign({ id: 'ai_' + Date.now() + '_' + Math.floor(Math.random() * 999999) }, ov));
        this.engine.worldData.parts.push(pd);
        this.engine.addPartToScene(pd);
      };

      if (isStadium) {
        // Complete 3D Football Stadium!
        addP({ name: 'FutbolCimi', position: [0, 0, 0], size: [110, 2, 160], color: '#15803d', material: 'Grass', locked: true });
        addP({ name: 'OrtaCizgi', position: [0, 1.05, 0], size: [106, 0.15, 1.2], color: '#ffffff', material: 'SmoothPlastic' });
        addP({ name: 'SpawnLocation', position: [0, 1.3, 0], size: [8, 0.4, 8], color: '#facc15', behavior: 'SpawnLocation' });
        // Goals North & South
        for (const gz of [-74, 74]) {
          addP({ name: 'KaleSol', shape: 'Cylinder', position: [-10, 5, gz], size: [1, 8, 1], color: '#ffffff' });
          addP({ name: 'KaleSag', shape: 'Cylinder', position: [10, 5, gz], size: [1, 8, 1], color: '#ffffff' });
          addP({ name: 'KaleUst', position: [0, 9, gz], size: [21, 1, 1], color: '#ffffff' });
        }
        // Grandstands & Floodlights
        for (let step = 0; step < 4; step++) {
          addP({ name: `TribunBati_${step}`, position: [-60 - step * 5, 3 + step * 3, 0], size: [5, 4, 150], color: step % 2 === 0 ? '#dc2626' : '#facc15' });
          addP({ name: `TribunDogu_${step}`, position: [60 + step * 5, 3 + step * 3, 0], size: [5, 4, 150], color: step % 2 === 0 ? '#2563eb' : '#f8fafc' });
        }
        for (const [lx, lz] of [[-58, -78], [58, -78], [-58, 78], [58, 78]]) {
          addP({ name: 'ProjektörDirek', shape: 'Cylinder', position: [lx, 18, lz], size: [2, 34, 2], color: '#475569', material: 'Metal' });
          addP({ name: 'ProjektörIsik', position: [lx, 35, lz], size: [6, 3, 3], color: '#fef08a', material: 'Neon', pointLight: true });
        }
        addP({ name: 'StadyumKupasi', shape: 'Cylinder', position: [0, 4, -74], size: [3.2, 5.5, 3.2], color: '#fde047', material: 'Neon', behavior: 'Victory' });
        this.appendAiChat('AI', `⚽ 3D Futbol Stadyumu (Saha çizgileri, 2 kale, 8 katlı tribünler, ışıklı projektörler ve Şampiyonluk Kupası) oluşturuldu!`);
      } else if (isCity) {
        // 3D City & Highway + Cars!
        addP({ name: 'SehirZemini', position: [0, 0, 0], size: [260, 2, 260], color: '#334155', material: 'Plastic', locked: true });
        addP({ name: 'AnaCadde', position: [0, 1.05, 0], size: [26, 0.2, 240], color: '#0f172a', material: 'SmoothPlastic' });
        addP({ name: 'YolSeridi', position: [0, 1.15, 0], size: [1.2, 0.15, 220], color: '#facc15', material: 'Neon' });
        addP({ name: 'SpawnLocation', position: [-18, 1.35, 35], size: [8, 0.5, 8], color: '#3b82f6', behavior: 'SpawnLocation' });
        const bCols = ['#1e40af', '#0f766e', '#4338ca', '#b91c1c', '#475569', '#0369a1'];
        for (let i = 0; i < 8; i++) {
          const z = -90 + i * 26;
          const hL = 22 + (i % 3) * 14, hR = 26 + ((i + 1) % 3) * 12;
          addP({ name: `Gokdelen_Sol_${i}`, position: [-34, hL / 2 + 1, z], size: [22, hL, 18], color: bCols[i % bCols.length], material: 'Glass' });
          addP({ name: `Gokdelen_Sag_${i}`, position: [34, hR / 2 + 1, z], size: [22, hR, 18], color: bCols[(i + 2) % bCols.length], material: 'Brick' });
          addP({ name: `SokakLambasi_${i}`, shape: 'Cylinder', position: [-15, 7, z], size: [0.8, 12, 0.8], color: '#94a3b8', pointLight: true });
        }
        addP({ name: 'SporAraba_1', position: [-5, 2.5, 25], size: [5.5, 2.4, 9.5], color: '#ef4444', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 65, turnSpeed: 2.4 } });
        addP({ name: 'SporAraba_2', position: [6, 2.5, 25], size: [5.5, 2.4, 9.5], color: '#3b82f6', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 65, turnSpeed: 2.4 } });
        addP({ name: 'SehirKupasi', shape: 'Cylinder', position: [0, 4.5, -102], size: [3.8, 6, 3.8], color: '#fde047', material: 'Neon', behavior: 'Victory' });
        this.appendAiChat('AI', `🏙️ Modern 3D Şehir (16 gökdelen, ana bulvar, sokak lambaları, 2 sürülebilir araba ve bitiş kupası) inşa edildi!`);
      } else if (isObby) {
        // Multi-Stage Sky Parkour (Obby)!
        addP({ name: 'BaslangicAdasi', position: [0, 0, 0], size: [28, 2, 28], color: '#1e293b', locked: true });
        addP({ name: 'SpawnLocation', position: [0, 1.35, 6], size: [7, 0.5, 7], color: '#10b981', behavior: 'SpawnLocation' });
        for (let i = 0; i < 10; i++) {
          const z = -18 - i * 11;
          const x = Math.sin(i * 0.9) * 8;
          const y = 2 + i * 2.2;
          addP({ name: `ParkurAdim_${i + 1}`, position: [x, y, z], size: [7, 1.2, 7], color: i % 2 === 0 ? '#3b82f6' : '#10b981', material: 'Plastic' });
          if (i % 3 === 1) {
            addP({ name: `LavEngel_${i}`, position: [x, y + 0.9, z], size: [7.2, 0.5, 1.4], color: '#ff2a00', material: 'Lava', behavior: 'Kill' });
          }
        }
        addP({ name: 'ZaferAdasi', position: [0, 24, -134], size: [24, 2, 24], color: '#0284c7' });
        addP({ name: 'Checkpoint_Final', position: [0, 25.3, -126], size: [6, 0.5, 6], color: '#10b981', material: 'Neon', behavior: 'Checkpoint', params: { stage: 2 } });
        addP({ name: 'ObbyKupasi', shape: 'Cylinder', position: [0, 28, -136], size: [3.8, 6.2, 3.8], color: '#fde047', material: 'Neon', behavior: 'Victory' });
        this.appendAiChat('AI', `🏃 10 Aşamalı Gökyüzü Obby Parkuru (Lav engelleri, kontrol noktası ve Zafer Kupası) üretildi!`);
      } else {
        // 3D Sculpted Biome + Castle + Vehicles + NPC!
        const biome = isSnow ? 'snow' : isDesert ? 'desert' : isNight ? 'volcanic' : 'grass';
        this.generateTerrain(biome);
        addP({ name: 'MeydanZemin', position: [0, 1.2, 16], size: [16, 1, 16], color: '#334155', material: 'Brick' });
        addP({ name: 'SpawnLocation', position: [0, 1.9, 16], size: [7, 0.5, 7], color: '#64748b', behavior: 'SpawnLocation' });
        addP({
          name: 'AI_RehberNPC', position: [-5, 4.2, 9], size: [2.5, 5, 2.5], color: '#0d69ac', behavior: 'QuestNPC',
          params: { name: 'Rehber Şövalye', rigType: 'R6', torsoColor: '#0d69ac', dialogText: `"${this.engine.worldData.meta.title}" dünyasına hoş geldin! Kılıcı al ve kaleye ulaş!` }
        });
        addP({ name: 'AnaKaleGovde', position: [0, 9, -38], size: [26, 16, 20], color: isSnow ? '#cbd5e1' : '#64748b', material: 'Brick' });
        addP({ name: 'KaleKuleSol', shape: 'Cylinder', position: [-14, 12, -28], size: [7, 22, 7], color: '#475569', material: 'Brick' });
        addP({ name: 'KaleKuleSag', shape: 'Cylinder', position: [14, 12, -28], size: [7, 22, 7], color: '#475569', material: 'Brick' });
        addP({ name: 'KesifAraci', position: [12, 2.8, 14], size: [5.5, 2.4, 9.5], color: '#ef4444', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 58, turnSpeed: 2.3 } });
        addP({ name: 'KilicStandi', position: [5, 1.9, 9], size: [4, 0.7, 4], color: '#ef4444', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'pulsesword' } });
        addP({ name: 'JetpackStandi', position: [9.5, 1.9, 9], size: [4, 0.7, 4], color: '#06b6d4', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'jetpack' } });
        addP({ name: 'KaleKupasi', shape: 'Cylinder', position: [0, 20, -38], size: [3.6, 6, 3.6], color: '#fde047', material: 'Neon', behavior: 'Victory' });
        this.appendAiChat('AI', `🏰 "${promptText}" için 3D ${biome} arazisi, kale kuleleri, konuşan R6 NPC, Linked Sword/Jetpack standları ve sürülebilir araç oluşturuldu!`);
      }

      this.refreshExplorer();
      this.selectPart('__workspace__');
      window.SFX?.victory();
    }

    aiLintAndOptimizeScene() {
      if (!this.engine.worldData) return;
      let scriptErrors = 0, scriptsChecked = 0, optimizedCount = 0;
      const seenSignatures = new Set();

      this.engine.worldData.parts = this.engine.worldData.parts.filter(p => {
        const sig = `${p.shape}_${p.position.join(',')}_${p.size.join(',')}`;
        if (seenSignatures.has(sig)) {
          this.engine.worldGroup.remove(this.engine.partRuntime.get(p.id)?.mesh);
          this.engine.partRuntime.delete(p.id);
          optimizedCount++;
          return false;
        }
        seenSignatures.add(sig);

        if (p.script && p.script.trim()) {
          scriptsChecked++;
          try {
            const transpiled = p.script.replace(/--([^\n]*)/g, '//$1').replace(/part\.Touched:Connect\s*\(\s*function\s*\(([^)]*)\)/g, 'function onTouch($1) {');
            new Function('part', 'player', 'world', 'workspace', 'print', transpiled);
          } catch (err) {
            scriptErrors++;
            this.appendAiChat('AI', `❌ "${p.name}" script hatası: ${err.message}`);
          }
        }
        return true;
      });

      this.refreshExplorer();
      if (scriptErrors === 0) {
        this.appendAiChat('AI', `✅ Sahne denetlendi: ${scriptsChecked} betikte 0 hata bulundu, ${optimizedCount} üst üste çakışan kopya parça temizlendi!`);
        window.SFX?.checkpoint();
      }
    }

    aiRunAutomatedBotTest() {
      if (!this.engine.worldData) return;
      const hasSpawn = this.engine.worldData.parts.some(p => p.behavior === 'SpawnLocation');
      if (!hasSpawn) {
        this.spawnPrefabList([{ name: 'SpawnLocation', shape: 'Block', size: [7, 0.6, 7], color: '#64748b', behavior: 'SpawnLocation' }]);
      }
      this.appendAiChat('AI', `🧪 Doğuş noktası ve fizik kontrol edildi (${this.engine.worldData.parts.length} parça, ${this.ensureStarterGuiArray().length} GUI öğesi). Canlı test başlatılıyor!`);
      this.startPlaytest(false);
    }

    applyRemoteTeamOp(op) {
      if (!op || !this.engine.worldData) return;
      if (op.kind === 'add' && op.part) {
        this.engine.worldData.parts.push(op.part);
        this.engine.addPartToScene(op.part);
        this.refreshExplorer();
      }
    }

    _initUI() {
      document.querySelectorAll('[data-rib-tab]').forEach(btn => {
        btn.onclick = () => {
          const target = btn.getAttribute('data-rib-tab');
          document.querySelectorAll('[data-rib-tab]').forEach(b => b.classList.toggle('active', b === btn));
          document.querySelectorAll('[data-rib-pane]').forEach(p => p.classList.toggle('hidden', p.getAttribute('data-rib-pane') !== target));
          if (target === 'gui') {
            this.guiEditOverlayVisible = true;
            this.renderGuiStudioCanvas();
          }
        };
      });

      // GUI Studio Ribbon Buttons
      document.querySelectorAll('[data-add-gui]').forEach(btn => {
        btn.addEventListener('click', () => this.addGuiElement(btn.getAttribute('data-add-gui')));
      });
      document.getElementById('btn-toggle-gui-canvas')?.addEventListener('click', () => {
        this.guiEditOverlayVisible = !this.guiEditOverlayVisible;
        this.renderGuiStudioCanvas();
      });

      // Terrain Ribbon Controls
      document.getElementById('btn-ter-gen')?.addEventListener('click', () => {
        const biome = document.getElementById('ter-biome-select')?.value || 'grass';
        this.generateTerrain(biome);
      });
      document.getElementById('btn-ter-clear')?.addEventListener('click', () => this.clearTerrain());
      document.querySelectorAll('[data-ter-brush]').forEach(btn => {
        btn.onclick = () => {
          const b = btn.getAttribute('data-ter-brush');
          this.terrainBrush = this.terrainBrush === b ? null : b;
          document.querySelectorAll('[data-ter-brush]').forEach(el => el.classList.toggle('active', el.getAttribute('data-ter-brush') === this.terrainBrush));
          if (this.terrainBrush) {
            this.gizmo.detach(); this.gizmo.visible = false;
            this.engine.toast(`🏔️ Arazi Fırçası: ${this.terrainBrush.toUpperCase()} (3D sahnede araziye tıkla)`);
          }
        };
      });
      document.getElementById('ter-biome-select')?.addEventListener('change', (e) => {
        if (this.engine.worldData?.terrain) {
          this.engine.worldData.terrain.biome = e.target.value;
          this.engine.buildOrUpdateTerrain(this.engine.worldData.terrain);
        }
      });

      // AI Dock & Ribbon Controls
      const triggerAi = () => {
        const inp = document.getElementById('studio-ai-dock-input') || document.getElementById('ai-world-prompt');
        if (inp && inp.value.trim()) {
          const val = inp.value;
          inp.value = '';
          this.runSmartAiCommand(val);
        }
      };
      document.getElementById('btn-ai-dock-send')?.addEventListener('click', triggerAi);
      document.getElementById('studio-ai-dock-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') triggerAi(); });
      document.getElementById('btn-toggle-ai-dock')?.addEventListener('click', () => {
        document.getElementById('studio-ai-dock')?.classList.toggle('hidden');
      });
      document.getElementById('btn-close-ai-dock')?.addEventListener('click', () => {
        document.getElementById('studio-ai-dock')?.classList.add('hidden');
      });
      document.querySelectorAll('[data-ai-quick]').forEach(btn => {
        btn.addEventListener('click', () => this.runSmartAiCommand(btn.getAttribute('data-ai-quick')));
      });

      document.getElementById('btn-ai-gen-world')?.addEventListener('click', () => {
        const prompt = document.getElementById('ai-world-prompt')?.value || '';
        this.runSmartAiCommand(prompt);
      });
      document.getElementById('ai-world-prompt')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.runSmartAiCommand(e.target.value);
      });
      document.getElementById('btn-ai-add-npc')?.addEventListener('click', () => {
        const prompt = document.getElementById('ai-world-prompt')?.value || 'Haritayı keşfet ve kupaya ulaş!';
        this.spawnPrefabList([{
          name: 'AI_RehberNPC', shape: 'Block', size: [2.5, 5, 2.5], color: '#0d69ac', behavior: 'QuestNPC',
          params: { name: 'Rehber NPC', rigType: 'R6', torsoColor: '#0d69ac', dialogText: prompt }
        }]);
        this.appendAiChat('AI', 'Sahnene konuşan R6 Rehber NPC eklendi!');
      });
      document.getElementById('btn-ai-debug')?.addEventListener('click', () => this.aiLintAndOptimizeScene());
      document.getElementById('btn-ai-bottest')?.addEventListener('click', () => this.aiRunAutomatedBotTest());

      // Animation & Sound Editors + API Docs Modals
      document.getElementById('btn-open-anim-editor')?.addEventListener('click', () => document.getElementById('anim-editor-modal')?.classList.remove('hidden'));
      document.getElementById('btn-close-anim-editor')?.addEventListener('click', () => document.getElementById('anim-editor-modal')?.classList.add('hidden'));
      document.getElementById('btn-open-sound-editor')?.addEventListener('click', () => document.getElementById('sound-editor-modal')?.classList.remove('hidden'));
      document.getElementById('btn-close-sound-editor')?.addEventListener('click', () => document.getElementById('sound-editor-modal')?.classList.add('hidden'));
      document.getElementById('btn-test-synth')?.addEventListener('click', () => {
        const wave = document.getElementById('snd-wave').value;
        const f1 = Number(document.getElementById('snd-f1').value) || 440;
        const f2 = Number(document.getElementById('snd-f2').value) || 880;
        const dur = Number(document.getElementById('snd-dur').value) || 0.25;
        window.SFX?.tone(f1, f2, dur, wave, 0.24);
      });
      document.getElementById('btn-attach-synth')?.addEventListener('click', () => {
        const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
        if (!rt) { this.engine.toast('Önce 3D sahneden bir parça seç!'); return; }
        rt.data.customSound = {
          wave: document.getElementById('snd-wave').value,
          freq: Number(document.getElementById('snd-f1').value) || 440,
          endFreq: Number(document.getElementById('snd-f2').value) || 880,
          duration: Number(document.getElementById('snd-dur').value) || 0.25
        };
        document.getElementById('sound-editor-modal')?.classList.add('hidden');
        this.engine.log(`🔊 "${rt.data.name}" parçasına özel ses efekti eklendi!`, 'success');
      });

      document.getElementById('btn-open-api-docs')?.addEventListener('click', () => document.getElementById('api-docs-modal')?.classList.remove('hidden'));
      document.getElementById('btn-close-api-docs')?.addEventListener('click', () => document.getElementById('api-docs-modal')?.classList.add('hidden'));

      // R6 Rig & Shape Quick Spawners
      document.querySelectorAll('[data-spawn-rig]').forEach(btn => {
        btn.onclick = () => {
          const kind = btn.getAttribute('data-spawn-rig');
          if (kind === 'r6') this.spawnPrefabList([{ name: 'R6_Dummy', shape: 'Block', size: [2.5, 5, 2.5], color: '#0d69ac', behavior: 'Dummy', params: { name: 'R6 Karakter', rigType: 'R6', torsoColor: '#0d69ac' } }]);
          else if (kind === 'quest') this.spawnPrefabList([{ name: 'RehberNPC', shape: 'Block', size: [2.5, 5, 2.5], color: '#059669', behavior: 'QuestNPC', params: { name: 'Rehber Usta', rigType: 'R6', torsoColor: '#059669', dialogText: 'Hoş geldin maceracı!' } }]);
          else if (kind === 'guard') this.spawnPrefabList([{ name: 'MuhafizNPC', shape: 'Block', size: [2.5, 5, 2.5], color: '#dc2626', behavior: 'NPC', params: { name: 'Muhafız', rigType: 'R6', hp: 100, speed: 13, torsoColor: '#dc2626' } }]);
          else if (kind === 'vehicle') this.spawnPrefabList([{ name: 'LahmacunAraci', shape: 'Block', size: [5.5, 2.4, 9.5], color: '#ef4444', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 58, turnSpeed: 2.3 } }]);
        };
      });

      document.querySelectorAll('[data-insert-shape]').forEach(btn => {
        btn.onclick = () => {
          const sh = btn.getAttribute('data-insert-shape');
          if (sh === 'Spawn') this.spawnPrefabList([{ name: 'SpawnLocation', shape: 'Block', size: [7, 0.6, 7], color: '#64748b', behavior: 'SpawnLocation' }]);
          else this.spawnPrefabList([{ name: sh, shape: sh, size: sh === 'Wedge' ? [6, 4, 8] : [4, 4, 4], color: '#3b82f6', material: 'Plastic' }]);
        };
      });

      document.getElementById('studio-rotsnap-select')?.addEventListener('change', (e) => {
        this.snapRotDeg = parseFloat(e.target.value) || 0;
        this.gizmo.setRotationSnap(this.snapRotDeg > 0 ? THREE.MathUtils.degToRad(this.snapRotDeg) : null);
      });
      document.getElementById('btn-studio-anchor')?.addEventListener('click', () => {
        const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
        if (rt) { rt.data.anchored = rt.data.anchored === false; this.renderProperties(); this.engine.toast(`⚓ Anchored: ${rt.data.anchored}`); }
      });
      document.getElementById('btn-studio-lock')?.addEventListener('click', () => {
        const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
        if (rt) { rt.data.locked = !rt.data.locked; this.refreshExplorer(); this.renderProperties(); this.engine.toast(`🔒 Kilitli: ${rt.data.locked}`); }
      });

      // Toolbox & Explorer
      document.querySelectorAll('[data-tb-cat]').forEach(btn => {
        btn.onclick = () => {
          this.toolboxCategory = btn.getAttribute('data-tb-cat');
          document.querySelectorAll('[data-tb-cat]').forEach(b => b.classList.toggle('active', b === btn));
          this.renderToolbox();
        };
      });
      document.getElementById('toolbox-search')?.addEventListener('input', () => this.renderToolbox());
      document.getElementById('btn-save-prefab')?.addEventListener('click', () => this.saveSelectedToToolbox());
      document.getElementById('explorer-search')?.addEventListener('input', () => this.refreshExplorer());

      // Script IDE
      const ta = document.getElementById('script-textarea');
      ta?.addEventListener('input', () => {
        this._updateIdeLineNumbers();
        if (this.activeDocTab !== '__scene__') {
          const rt = this.engine.partRuntime.get(this.activeDocTab);
          if (rt) rt.data.script = ta.value;
        }
      });
      ta?.addEventListener('scroll', () => {
        const ln = document.getElementById('ide-line-numbers');
        if (ln) ln.scrollTop = ta.scrollTop;
      });
      ta?.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          e.preventDefault();
          const s = ta.selectionStart, end = ta.selectionEnd;
          ta.value = ta.value.substring(0, s) + '  ' + ta.value.substring(end);
          ta.selectionStart = ta.selectionEnd = s + 2;
          ta.dispatchEvent(new Event('input'));
        }
      });

      document.querySelectorAll('[data-snippet]').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-snippet');
          if (ta && SCRIPT_SNIPPETS[key]) {
            ta.value = SCRIPT_SNIPPETS[key];
            ta.dispatchEvent(new Event('input'));
            window.SFX?.click();
          }
        });
      });
      document.getElementById('btn-ide-back3d')?.addEventListener('click', () => this.switchDocTab('__scene__'));

      // Command Bar
      const cmdIn = document.getElementById('studio-cmd-input');
      cmdIn?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const code = cmdIn.value.trim();
          cmdIn.value = '';
          if (!code) return;
          this.engine.log(`> ${code}`, 'info');
          try {
            const fn = new Function('world', 'engine', 'print', code);
            const res = fn(this.engine.worldData, this.engine, (...a) => this.engine.log(a.join(' '), 'print'));
            if (res !== undefined) this.engine.log(String(res), 'success');
          } catch (err) {
            this.engine.log(`Hata: ${err.message}`, 'err');
          }
        }
      });

      this.renderToolbox();
    }

    _updateIdeLineNumbers() {
      const ta = document.getElementById('script-textarea');
      const ln = document.getElementById('ide-line-numbers');
      if (!ta || !ln) return;
      const count = Math.max(1, ta.value.split('\n').length);
      ln.innerHTML = Array.from({ length: count }, (_, i) => i + 1).join('<br>');
    }

    renderDocTabs() {
      const bar = document.getElementById('studio-doctabs');
      if (!bar) return;
      bar.innerHTML = '';

      const sceneTab = document.createElement('div');
      sceneTab.className = 'doc-tab' + (this.activeDocTab === '__scene__' ? ' active' : '');
      sceneTab.innerHTML = `<span>🌍 ${this.engine.worldData?.meta?.title || 'Sahne'} (3D)</span>`;
      sceneTab.onclick = () => this.switchDocTab('__scene__');
      bar.appendChild(sceneTab);

      for (const [partId, label] of this.openScriptTabs.entries()) {
        if (!this.engine.partRuntime.has(partId)) { this.openScriptTabs.delete(partId); continue; }
        const tab = document.createElement('div');
        tab.className = 'doc-tab' + (this.activeDocTab === partId ? ' active' : '');
        tab.innerHTML = `<span>📜 ${label}.lua</span><span class="close-x" style="opacity:0.7;padding:0 3px">×</span>`;
        tab.onclick = (e) => {
          if (e.target.classList.contains('close-x')) {
            this.openScriptTabs.delete(partId);
            if (this.activeDocTab === partId) this.switchDocTab('__scene__');
            else this.renderDocTabs();
          } else this.switchDocTab(partId);
        };
        bar.appendChild(tab);
      }
    }

    switchDocTab(tabId) {
      this.activeDocTab = tabId;
      const idePane = document.getElementById('studio-script-ide');
      if (tabId === '__scene__') {
        idePane?.classList.add('hidden');
        this.refreshExplorer();
        this.renderProperties();
      } else {
        const rt = this.engine.partRuntime.get(tabId);
        if (rt) {
          idePane?.classList.remove('hidden');
          document.getElementById('ide-script-title').textContent = `${rt.data.name}.lua`;
          const ta = document.getElementById('script-textarea');
          ta.value = rt.data.script || `-- ${rt.data.name} için LahmacunScript\npart.Touched:Connect(function(player)\n  print('${rt.data.name} dokunuldu!');\n}\n`;
          this._updateIdeLineNumbers();
        }
      }
      this.renderDocTabs();
    }

    openScriptEditor(partIdOverride = null) {
      const pid = partIdOverride || this.selectedId;
      const rt = pid ? this.engine.partRuntime.get(pid) : null;
      if (!rt) return;
      this.openScriptTabs.set(pid, rt.data.name);
      this.switchDocTab(pid);
    }

    renderToolbox() {
      const tbGrid = document.getElementById('toolbox-grid');
      if (!tbGrid) return;
      tbGrid.innerHTML = '';
      const q = (document.getElementById('toolbox-search')?.value || '').toLowerCase().trim();

      const allItems = [
        ...TOOLBOX_ITEMS,
        ...this.userPrefabs.map(u => ({ id: u.id, cat: 'mine', icon: u.icon || '⭐', label: u.label, make: () => [JSON.parse(JSON.stringify(u.partTemplate))] }))
      ];
      const filtered = allItems.filter(it => {
        if (this.toolboxCategory !== 'all' && it.cat !== this.toolboxCategory) return false;
        if (q && !it.label.toLowerCase().includes(q)) return false;
        return true;
      });
      filtered.forEach(item => {
        const card = document.createElement('div');
        card.className = 'toolbox-item';
        card.innerHTML = `<span class="icon">${item.icon}</span><span>${item.label}</span>`;
        card.addEventListener('click', () => {
          this.switchDocTab('__scene__');
          this.spawnPrefabList(item.make());
        });
        tbGrid.appendChild(card);
      });
    }

    _bindViewportEvents() {
      const dom = this.engine.renderer.domElement;
      let downPos = { x: 0, y: 0 };

      dom.addEventListener('mousedown', (e) => {
        if (!this.active || this.playtesting || this.activeDocTab !== '__scene__') return;
        downPos = { x: e.clientX, y: e.clientY };

        if (e.button === 0 && this.terrainBrush && this.engine.terrainMesh) {
          const rect = dom.getBoundingClientRect();
          const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
          const ray = new THREE.Raycaster();
          ray.setFromCamera(ndc, this.engine.camera);
          const hits = ray.intersectObject(this.engine.terrainMesh);
          if (hits.length > 0) this.sculptTerrainAtPoint(hits[0].point, this.terrainBrush);
        }
      });

      dom.addEventListener('mouseup', (e) => {
        if (!this.active || this.playtesting || this.activeDocTab !== '__scene__' || e.button !== 0) return;
        if (this.isDraggingGizmo || this.terrainBrush) return;
        if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;

        const rect = dom.getBoundingClientRect();
        const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
        const ray = new THREE.Raycaster();
        ray.setFromCamera(ndc, this.engine.camera);
        const meshes = [];
        // Skip Locked parts (like AnaZemin) on viewport click so clicking objects on top never selects the floor by accident!
        for (const rt of this.engine.partRuntime.values()) {
          if (!rt.data.locked) meshes.push(rt.mesh);
        }
        const hits = ray.intersectObjects(meshes, true);
        if (hits.length > 0) {
          let obj = hits[0].object;
          while (obj && !obj.userData.partId) obj = obj.parent;
          if (obj?.userData?.partId) { this.selectPart(obj.userData.partId); return; }
        }
        this.selectPart('__workspace__');
      });

      window.addEventListener('mousemove', (e) => {
        if (!this.active || this.playtesting || this.activeDocTab !== '__scene__') return;
        if (this.engine.rmbDown) {
          this.camYaw -= e.movementX * 0.0042;
          this.camPitch = THREE.MathUtils.clamp(this.camPitch - e.movementY * 0.0042, -1.48, 1.48);
        }
      });

      dom.addEventListener('wheel', (e) => {
        if (!this.active || this.playtesting || this.activeDocTab !== '__scene__') return;
        this.camPos.addScaledVector(this._getCamForward(), e.deltaY < 0 ? 6.0 : -6.0);
      }, { passive: true });

      window.addEventListener('keydown', (e) => {
        if (!this.active) return;
        const typing = document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
        if (e.code === 'F5') { e.preventDefault(); if (e.shiftKey || this.playtesting) this.stopPlaytest(); else this.startPlaytest(false); return; }
        if (e.code === 'F6' && !this.playtesting) { e.preventDefault(); this.startPlaytest(true); return; }
        if (this.playtesting || typing || this.activeDocTab !== '__scene__') return;

        if (e.ctrlKey && e.code === 'KeyZ') { e.preventDefault(); this.undo(); }
        else if (e.ctrlKey && e.code === 'KeyY') { e.preventDefault(); this.redo(); }
        else if (e.ctrlKey && e.code === 'KeyD') { e.preventDefault(); this.duplicateSelected(); }
        else if (e.ctrlKey && e.code === 'KeyC') {
          const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
          if (rt) { this.clipboardPart = JSON.parse(JSON.stringify(rt.data)); this.engine.toast(`📋 Kopyalandı: ${rt.data.name}`); }
        } else if (e.ctrlKey && e.code === 'KeyV') {
          if (this.clipboardPart) {
            const clone = JSON.parse(JSON.stringify(this.clipboardPart));
            delete clone.id;
            this.spawnPrefabList([clone]);
          }
        }
        else if (e.ctrlKey && e.code === 'KeyS') { e.preventDefault(); this.saveProject(); }
        else if (e.code === 'Delete' || e.code === 'Backspace') { e.preventDefault(); this.deleteSelected(); }
        else if (e.code === 'KeyF') { this.focusSelected(); }
        else if (e.code === 'Digit1') { this.setToolMode('select'); }
        else if (e.code === 'Digit2') { this.setToolMode('translate'); }
        else if (e.code === 'Digit3') { this.setToolMode('rotate'); }
        else if (e.code === 'Digit4') { this.setToolMode('scale'); }
      });
    }

    _getCamForward() {
      return new THREE.Vector3(-Math.sin(this.camYaw) * Math.cos(this.camPitch), Math.sin(this.camPitch), -Math.cos(this.camYaw) * Math.cos(this.camPitch)).normalize();
    }

    openWorld(worldJson) {
      document.title = 'LahmacunStudio';
      this.active = true;
      this.playtesting = false;
      this.terrainBrush = null;
      this.undoStack = [];
      this.redoStack = [];
      this.openScriptTabs.clear();
      this.activeDocTab = '__scene__';
      document.getElementById('studio-script-ide')?.classList.add('hidden');
      document.getElementById('studio-ui')?.classList.remove('hidden', 'playtesting');

      this.engine.loadWorld(worldJson, 'studio_edit');
      this.ensureStarterGuiArray();
      this.guiEditOverlayVisible = this.engine.worldData.meta.starterGui.length > 0;
      this.gridHelper.visible = true;
      this.gizmo.enabled = true;
      this.camPos.set(0, 24, 46); this.camYaw = 0; this.camPitch = -0.38;

      this.engine.customFrameHook = (dt) => this._updateStudioFrame(dt);
      this.setToolMode(this.toolMode);
      this.selectPart('__workspace__');
      this.refreshExplorer();
      this.renderGuiStudioCanvas();
      this.renderDocTabs();
      this.engine.log(`🛠️ LahmacunStudio Hazır: "${this.engine.worldData.meta.title}"`, 'success');
    }

    closeStudio() {
      if (this.playtesting) this.stopPlaytest();
      if ((window.__BOOT_CONFIG__ || {}).mode !== 'studio') document.title = 'LahmacunBlox';
      this.active = false;
      this.gizmo.detach(); this.gizmo.visible = false; this.gizmo.enabled = false;
      this.gridHelper.visible = false; this.selectionBox.visible = false;
      this.engine.customFrameHook = null;
      document.getElementById('studio-gui-canvas')?.classList.add('hidden');
      document.getElementById('studio-ui')?.classList.add('hidden');
    }

    _updateStudioFrame(dt) {
      if (this.playtesting || this.activeDocTab !== '__scene__') return;
      const typing = document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
      if (!typing) {
        const fast = this.engine.keys['ShiftLeft'] || this.engine.keys['ShiftRight'] ? 2.4 : 1.0;
        const speed = 38 * fast * dt;
        const fwd = this._getCamForward();
        const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
        if (this.engine.keys['KeyW']) this.camPos.addScaledVector(fwd, speed);
        if (this.engine.keys['KeyS']) this.camPos.addScaledVector(fwd, -speed);
        if (this.engine.keys['KeyD']) this.camPos.addScaledVector(right, speed);
        if (this.engine.keys['KeyA']) this.camPos.addScaledVector(right, -speed);
        if (this.engine.keys['KeyE'] || this.engine.keys['Space']) this.camPos.y += speed;
        if (this.engine.keys['KeyQ']) this.camPos.y -= speed;
      }
      this.engine.camera.position.copy(this.camPos);
      this.engine.camera.lookAt(this.camPos.clone().add(this._getCamForward()));
      if (this.selectionBox.visible) this.selectionBox.update();
    }

    setToolMode(mode) {
      this.terrainBrush = null;
      document.querySelectorAll('[data-ter-brush]').forEach(el => el.classList.remove('active'));
      this.toolMode = mode;
      document.querySelectorAll('[data-gizmo-mode]').forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-gizmo-mode') === mode));
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt || mode === 'select') { this.gizmo.detach(); this.gizmo.visible = false; }
      else { this.gizmo.setMode(mode); this.gizmo.attach(rt.mesh); this.gizmo.visible = true; }
    }

    setGridSnap(val) {
      this.snapMove = parseFloat(val) || 0;
      this.gizmo.setTranslationSnap(this.snapMove > 0 ? this.snapMove : null);
      this.gizmo.setScaleSnap(this.snapMove > 0 ? Math.max(0.25, this.snapMove * 0.5) : null);
    }

    pushUndo() {
      if (!this.engine.worldData) return;
      this.undoStack.push(JSON.stringify(this.engine.worldData));
      if (this.undoStack.length > 35) this.undoStack.shift();
      this.redoStack = [];
    }
    undo() {
      if (!this.undoStack.length) return;
      this.redoStack.push(JSON.stringify(this.engine.worldData));
      this._reloadEditState(JSON.parse(this.undoStack.pop()));
    }
    redo() {
      if (!this.redoStack.length) return;
      this.undoStack.push(JSON.stringify(this.engine.worldData));
      this._reloadEditState(JSON.parse(this.redoStack.pop()));
    }
    _reloadEditState(worldObj) {
      const keepSel = this.selectedId;
      this.gizmo.detach();
      this.engine.loadWorld(worldObj, 'studio_edit');
      this.refreshExplorer();
      this.renderGuiStudioCanvas();
      this.selectPart(this.engine.partRuntime.has(keepSel) ? keepSel : '__workspace__');
      this.renderDocTabs();
    }

    spawnPrefabList(items) {
      this.pushUndo();
      const fwd = this._getCamForward();
      const base = this.camPos.clone().addScaledVector(fwd, 20);
      const snap = this.snapMove || 1;
      base.set(Math.round(base.x / snap) * snap, Math.max(1.6, Math.round(base.y / snap) * snap), Math.round(base.z / snap) * snap);
      let lastId = null;
      items.forEach(raw => {
        const off = raw.offset || [0, 0, 0];
        delete raw.offset;
        const pData = window.BloxPresets.makePart(Object.assign({}, raw, {
          id: 'p_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
          position: [base.x + off[0], base.y + off[1], base.z + off[2]]
        }));
        this.engine.worldData.parts.push(pData);
        this.engine.addPartToScene(pData);
        window.LahmacunAuth?.sendWs({ type: 'studio_op', op: { kind: 'add', part: pData } });
        lastId = pData.id;
      });
      this.refreshExplorer();
      if (lastId) this.selectPart(lastId);
      window.SFX?.click();
    }

    duplicateSelected() {
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) return;
      this.pushUndo();
      const copy = JSON.parse(JSON.stringify(rt.data));
      copy.id = 'p_' + Date.now() + '_' + Math.floor(Math.random() * 999);
      copy.name = copy.name + '_Kopya';
      copy.position[1] += copy.size[1];
      this.engine.worldData.parts.push(copy);
      this.engine.addPartToScene(copy);
      this.refreshExplorer();
      this.selectPart(copy.id);
      window.SFX?.click();
    }

    deleteSelected() {
      if (String(this.selectedId || '').startsWith('gui_')) {
        this.pushUndo();
        const list = this.ensureStarterGuiArray();
        const idx = list.findIndex(g => g.id === this.selectedId);
        if (idx >= 0) list.splice(idx, 1);
        this.selectedId = '__startergui__';
        this.refreshExplorer();
        this.renderGuiStudioCanvas();
        this.renderProperties();
        window.SFX?.oof();
        return;
      }
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) return;
      this.pushUndo();
      this.openScriptTabs.delete(this.selectedId);
      this.gizmo.detach(); this.gizmo.visible = false; this.selectionBox.visible = false;
      this.engine.removePart(this.selectedId);
      this.selectedId = '__workspace__';
      this.refreshExplorer(); this.renderProperties(); this.renderDocTabs();
      window.SFX?.oof();
    }

    focusSelected() {
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) return;
      const dist = Math.max(12, Math.hypot(...rt.data.size) * 1.6);
      this.camPos.copy(rt.mesh.position).addScaledVector(this._getCamForward(), -dist);
    }

    selectPart(id) {
      this.selectedId = id;
      const rt = id && !id.startsWith('__') && !id.startsWith('gui_') ? this.engine.partRuntime.get(id) : null;
      if (rt) {
        this.selectionBox.setFromObject(rt.mesh);
        this.selectionBox.visible = true;
        if (this.toolMode !== 'select' && !this.terrainBrush) {
          this.gizmo.setMode(this.toolMode); this.gizmo.attach(rt.mesh); this.gizmo.visible = true;
        } else { this.gizmo.detach(); this.gizmo.visible = false; }
      } else {
        this.selectionBox.visible = false; this.gizmo.detach(); this.gizmo.visible = false;
      }
      if (String(id || '').startsWith('gui_') || id === '__startergui__') {
        this.guiEditOverlayVisible = true;
      }
      this.renderGuiStudioCanvas();
      document.querySelectorAll('#explorer-list .explorer-item').forEach(el => el.classList.toggle('selected', el.dataset.id === this.selectedId));
      this.renderProperties();
    }

    _commitTransformFromMesh(rebuildTexture) {
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) return;
      const r2 = (v) => Math.round(v * 100) / 100;
      rt.data.position = [r2(rt.mesh.position.x), r2(rt.mesh.position.y), r2(rt.mesh.position.z)];
      rt.data.rotation = [r2(THREE.MathUtils.radToDeg(rt.mesh.rotation.x)), r2(THREE.MathUtils.radToDeg(rt.mesh.rotation.y)), r2(THREE.MathUtils.radToDeg(rt.mesh.rotation.z))];
      if (rt.data.behavior !== 'Vehicle') {
        rt.data.size = [Math.max(0.2, r2(rt.mesh.scale.x)), Math.max(0.2, r2(rt.mesh.scale.y)), Math.max(0.2, r2(rt.mesh.scale.z))];
        rt.mesh.scale.fromArray(rt.data.size);
      }
      if (rebuildTexture) {
        const newMesh = this.engine.rebuildPartMesh(rt.data.id);
        if (newMesh && this.toolMode !== 'select') this.gizmo.attach(newMesh);
        if (newMesh) this.selectionBox.setFromObject(newMesh);
      }
      this.renderProperties();
    }

    // ==================== ROBLOX STUDIO SERVİS GEZGİNİ (EXPLORER) ====================
    refreshExplorer() {
      const list = document.getElementById('explorer-list');
      if (!list || !this.engine.worldData) return;
      const q = (document.getElementById('explorer-search')?.value || '').toLowerCase().trim();
      list.innerHTML = '';

      const addServiceHeader = (id, icon, label, subCount = '') => {
        const row = document.createElement('div');
        row.className = 'explorer-item service-row' + (this.selectedId === id ? ' selected' : '');
        row.dataset.id = id;
        row.innerHTML = `<span>${icon} <strong>${label}</strong> ${subCount}</span><span>⚙️</span>`;
        row.onclick = () => this.selectPart(id);
        list.appendChild(row);
      };

      // 1. Workspace Service + Parts
      addServiceHeader('__workspace__', '🌍', 'Workspace', `(${this.engine.worldData.parts.length})`);
      for (const p of this.engine.worldData.parts) {
        if (q && !p.name.toLowerCase().includes(q) && !p.behavior.toLowerCase().includes(q)) continue;
        const row = document.createElement('div');
        row.className = 'explorer-item child-row' + (this.selectedId === p.id ? ' selected' : '');
        row.dataset.id = p.id;
        const hasScript = p.script && p.script.trim();
        const badge = hasScript ? '📜' : (p.behavior === 'Vehicle' ? '🚗' : p.behavior !== 'Normal' ? '⚡' : '🧱');
        row.innerHTML = `<span style="padding-left:12px">${badge} ${p.name} ${p.locked ? '🔒' : ''}</span><span style="opacity:0.55;font-size:10px">${p.behavior}</span>`;
        row.onclick = () => this.selectPart(p.id);
        row.ondblclick = () => { this.selectPart(p.id); if (hasScript) this.openScriptEditor(p.id); else this.focusSelected(); };
        list.appendChild(row);
      }

      // 2. Lighting Service
      addServiceHeader('__lighting__', '☀️', 'Lighting (Işık & Saat)');

      // 3. StarterGui (GUI Studio) + ScreenGui Elements
      const guis = this.ensureStarterGuiArray();
      addServiceHeader('__startergui__', '🖼️', 'StarterGui (GUI Studio)', `(${guis.length})`);
      for (const g of guis) {
        if (q && !g.name.toLowerCase().includes(q)) continue;
        const row = document.createElement('div');
        row.className = 'explorer-item child-row' + (this.selectedId === g.id ? ' selected' : '');
        row.dataset.id = g.id;
        const ic = g.type === 'Frame' ? '🪟' : g.type === 'TextLabel' ? '🔤' : '🔘';
        row.innerHTML = `<span style="padding-left:12px">${ic} ${g.name}</span><span style="opacity:0.55;font-size:10px">${g.type}</span>`;
        row.onclick = () => this.selectPart(g.id);
        list.appendChild(row);
      }

      // 4. StarterPack Service
      const spCount = (this.engine.worldData.meta?.starterTools || []).length;
      addServiceHeader('__starterpack__', '🎒', 'StarterPack (Eşyalar)', `(${spCount})`);
    }

    renderProperties() {
      const box = document.getElementById('properties-panel');
      if (!box || !this.engine.worldData) return;
      const meta = this.engine.worldData.meta;

      // A. Workspace Properties
      if (this.selectedId === '__workspace__') {
        box.innerHTML = `
          <div style="font-weight:800;color:#38bdf8;margin-bottom:4px">🌍 Workspace & Fizik Ayarları</div>
          <div class="prop-row"><label>Oyun Adı</label><input id="ws-title" class="prop-input" value="${meta.title || ''}"></div>
          <div class="prop-row"><label>Kategori</label>
            <select id="ws-cat" class="prop-select">
              <option value="adventure" ${meta.category === 'adventure' ? 'selected' : ''}>Macera</option>
              <option value="sandbox" ${meta.category === 'sandbox' ? 'selected' : ''}>Serbest İnşa</option>
              <option value="racing" ${meta.category === 'racing' ? 'selected' : ''}>Araç & Yarış</option>
              <option value="obby" ${meta.category === 'obby' ? 'selected' : ''}>Obby Parkur</option>
              <option value="roleplay" ${meta.category === 'roleplay' ? 'selected' : ''}>Rol Yapma</option>
            </select>
          </div>
          <div class="prop-row"><label>Açıklama</label><input id="ws-desc" class="prop-input" value="${meta.description || ''}"></div>
          <div class="prop-row"><label>Yürüme Hızı</label><input id="ws-speed" type="number" class="prop-input" value="${meta.walkSpeed || 21}"></div>
          <div class="prop-row"><label>Zıplama Gücü</label><input id="ws-jump" type="number" class="prop-input" value="${meta.jumpPower || 52}"></div>
          <div class="prop-row"><label>Yerçekimi</label><input id="ws-grav" type="number" class="prop-input" value="${meta.gravity || 115}"></div>
        `;
        box.querySelector('#ws-title').oninput = (e) => { meta.title = e.target.value; this.renderDocTabs(); };
        box.querySelector('#ws-cat').onchange = (e) => { meta.category = e.target.value; };
        box.querySelector('#ws-desc').oninput = (e) => { meta.description = e.target.value; };
        box.querySelector('#ws-speed').onchange = (e) => { meta.walkSpeed = parseFloat(e.target.value) || 21; };
        box.querySelector('#ws-jump').onchange = (e) => { meta.jumpPower = parseFloat(e.target.value) || 52; };
        box.querySelector('#ws-grav').onchange = (e) => { meta.gravity = parseFloat(e.target.value) || 115; };
        return;
      }

      // B. Lighting Service Properties
      if (this.selectedId === '__lighting__') {
        box.innerHTML = `
          <div style="font-weight:800;color:#fbbf24;margin-bottom:4px">☀️ Lighting (Atmosfer & Saat)</div>
          <div class="prop-row"><label>Gökyüzü</label>
            <select id="lt-sky" class="prop-select">
              <option value="day" ${meta.sky === 'day' ? 'selected' : ''}>☀️ Gündüz</option>
              <option value="sunset" ${meta.sky === 'sunset' ? 'selected' : ''}>🌇 Gün Batımı</option>
              <option value="night" ${meta.sky === 'night' ? 'selected' : ''}>🌙 Gece & Yıldızlar</option>
            </select>
          </div>
          <div class="prop-row"><label>Parlaklık</label><input id="lt-bright" type="range" min="0.2" max="2.5" step="0.1" value="${meta.brightness ?? 1.35}"></div>
          <div class="prop-row"><label>Sis Mesafesi</label><input id="lt-fog" type="number" step="50" class="prop-input" value="${meta.fogEnd || 650}"></div>
        `;
        box.querySelector('#lt-sky').onchange = (e) => { meta.sky = e.target.value; this.engine.applySky(meta.sky, meta); };
        box.querySelector('#lt-bright').oninput = (e) => { meta.brightness = parseFloat(e.target.value); this.engine.sunLight.intensity = meta.brightness; };
        box.querySelector('#lt-fog').onchange = (e) => { meta.fogEnd = parseFloat(e.target.value) || 650; };
        return;
      }

      // C. StarterPack Service Properties
      if (this.selectedId === '__starterpack__') {
        const tools = new Set(meta.starterTools || []);
        box.innerHTML = `
          <div style="font-weight:800;color:#10b981;margin-bottom:6px">🎒 StarterPack (Başlangıç Çantası)</div>
          <p style="font-size:11px;color:#94a3b8;margin-bottom:8px">Oyuna giren herkese otomatik verilecek ücretsiz eşyalar:</p>
          <div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px">
            <label><input type="checkbox" data-starter="pulsesword" ${tools.has('pulsesword') ? 'checked' : ''}> 🗡️ Klasik Linked Sword (Kılıç)</label>
            <label><input type="checkbox" data-starter="jetpack" ${tools.has('jetpack') ? 'checked' : ''}> 🚀 Roket Jetpack</label>
            <label><input type="checkbox" data-starter="speedcoil" ${tools.has('speedcoil') ? 'checked' : ''}> 🌀 Speed Coil (Hız Yayı)</label>
            <label><input type="checkbox" data-starter="grapple" ${tools.has('grapple') ? 'checked' : ''}> 🪝 Kanca (Grapple Hook)</label>
          </div>
        `;
        box.querySelectorAll('[data-starter]').forEach(chk => {
          chk.onchange = () => {
            const arr = [];
            box.querySelectorAll('[data-starter]:checked').forEach(c => arr.push(c.getAttribute('data-starter')));
            meta.starterTools = arr;
            this.refreshExplorer();
          };
        });
        return;
      }

      // D. StarterGui Root or Individual GUI Element Inspector
      if (this.selectedId === '__startergui__') {
        box.innerHTML = `
          <div style="font-weight:800;color:#c084fc;margin-bottom:6px">🖼️ GUI Studio (ScreenGui)</div>
          <p style="font-size:11.5px;color:#94a3b8;margin-bottom:10px">Oyun ekranına özel 2D paneller, yazılar ve tıklanabilir aksiyon butonları ekle:</p>
          <button class="btn btn-accent" id="insp-add-frame" style="width:100%;justify-content:center;margin-bottom:6px">🪟 + Panel Ekle (Frame)</button>
          <button class="btn btn-accent" id="insp-add-lbl" style="width:100%;justify-content:center;margin-bottom:6px">🔤 + Yazı Ekle (TextLabel)</button>
          <button class="btn btn-play" id="insp-add-btn" style="width:100%;justify-content:center;margin-bottom:6px">🔘 + Tıklanabilir Buton (TextButton)</button>
          <button class="btn" id="insp-add-menu" style="width:100%;justify-content:center">✨ + Hazır Etkileşimli Menü Kur</button>
        `;
        box.querySelector('#insp-add-frame').onclick = () => this.addGuiElement('Frame');
        box.querySelector('#insp-add-lbl').onclick = () => this.addGuiElement('TextLabel');
        box.querySelector('#insp-add-btn').onclick = () => this.addGuiElement('TextButton');
        box.querySelector('#insp-add-menu').onclick = () => this.addGuiElement('PresetMenu');
        return;
      }

      if (String(this.selectedId || '').startsWith('gui_')) {
        const gItem = this.ensureStarterGuiArray().find(g => g.id === this.selectedId);
        if (!gItem) return;
        box.innerHTML = `
          <div style="font-weight:800;color:#c084fc;margin-bottom:4px">🖼️ ${gItem.type} Özellikleri</div>
          <div class="prop-row"><label>Ad</label><input id="gi-name" class="prop-input" value="${gItem.name}"></div>
          <div class="prop-row"><label>Metin</label><input id="gi-text" class="prop-input" value="${gItem.text || ''}"></div>
          <div class="prop-row"><label>Konum (%)</label>
            <div class="vec3-inputs" style="grid-template-columns:1fr 1fr">
              <input id="gi-x" type="number" step="1" class="prop-input" value="${gItem.x ?? 5}">
              <input id="gi-y" type="number" step="1" class="prop-input" value="${gItem.y ?? 15}">
            </div>
          </div>
          <div class="prop-row"><label>Boyut (px)</label>
            <div class="vec3-inputs" style="grid-template-columns:1fr 1fr">
              <input id="gi-w" type="number" step="5" class="prop-input" value="${gItem.w || 180}">
              <input id="gi-h" type="number" step="5" class="prop-input" value="${gItem.h || 44}">
            </div>
          </div>
          <div class="prop-row"><label>Arka Plan</label><input id="gi-bg" class="prop-input" value="${gItem.bg || '#2563eb'}"></div>
          <div class="prop-row"><label>Yazı Rengi</label><input id="gi-col" type="color" class="prop-input" style="height:26px;padding:2px" value="${gItem.color || '#ffffff'}"></div>
          <div class="prop-row"><label>Yazı Boyutu</label><input id="gi-fs" type="number" class="prop-input" value="${gItem.fontSize || 14}"></div>
          ${gItem.type === 'TextButton' ? `
          <div class="prop-row"><label>Tıklama Olayı</label>
            <select id="gi-act" class="prop-select">
              <option value="speed_boost" ${gItem.action === 'speed_boost' ? 'selected' : ''}>⚡ Süper Hız Ver</option>
              <option value="super_jump" ${gItem.action === 'super_jump' ? 'selected' : ''}>🚀 Havaya Fırlat</option>
              <option value="give_sword" ${gItem.action === 'give_sword' ? 'selected' : ''}>🗡️ Kılıç Ver</option>
              <option value="give_jetpack" ${gItem.action === 'give_jetpack' ? 'selected' : ''}>🛸 Jetpack Ver</option>
              <option value="heal" ${gItem.action === 'heal' ? 'selected' : ''}>💚 Canı Doldur</option>
              <option value="teleport_spawn" ${gItem.action === 'teleport_spawn' ? 'selected' : ''}>💠 Başlangıca Işınla</option>
              <option value="toast" ${gItem.action === 'toast' ? 'selected' : ''}>💬 Ekrana Mesaj Yaz</option>
            </select>
          </div>
          <div class="prop-row"><label>Mesaj/Değer</label><input id="gi-param" class="prop-input" value="${gItem.actionParam || ''}"></div>
          ` : ''}
          <button id="gi-del" class="btn btn-danger" style="width:100%;justify-content:center;margin-top:6px">🗑️ GUI Öğesini Sil</button>
        `;
        const syncGui = () => { this.renderGuiStudioCanvas(); this.refreshExplorer(); };
        box.querySelector('#gi-name').oninput = (e) => { gItem.name = e.target.value || 'GuiItem'; syncGui(); };
        box.querySelector('#gi-text').oninput = (e) => { gItem.text = e.target.value; syncGui(); };
        box.querySelector('#gi-x').oninput = (e) => { gItem.x = parseFloat(e.target.value) || 0; syncGui(); };
        box.querySelector('#gi-y').oninput = (e) => { gItem.y = parseFloat(e.target.value) || 0; syncGui(); };
        box.querySelector('#gi-w').oninput = (e) => { gItem.w = Math.max(24, parseFloat(e.target.value) || 120); syncGui(); };
        box.querySelector('#gi-h').oninput = (e) => { gItem.h = Math.max(20, parseFloat(e.target.value) || 36); syncGui(); };
        box.querySelector('#gi-bg').oninput = (e) => { gItem.bg = e.target.value; syncGui(); };
        box.querySelector('#gi-col').oninput = (e) => { gItem.color = e.target.value; syncGui(); };
        box.querySelector('#gi-fs').oninput = (e) => { gItem.fontSize = parseInt(e.target.value, 10) || 14; syncGui(); };
        if (box.querySelector('#gi-act')) box.querySelector('#gi-act').onchange = (e) => { gItem.action = e.target.value; };
        if (box.querySelector('#gi-param')) box.querySelector('#gi-param').oninput = (e) => { gItem.actionParam = e.target.value; };
        box.querySelector('#gi-del').onclick = () => this.deleteSelected();
        return;
      }

      // E. 3D Part Inspector
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) { box.innerHTML = `<div style="color:#64748b;font-size:11.5px;padding:12px;text-align:center">Gezginden veya 3D sahneden bir nesne seçin.</div>`; return; }

      const d = rt.data;
      const swatches = QUICK_COLORS.map(c => `<div class="color-swatch" data-qcol="${c}" style="background:${c}"></div>`).join('');
      const hasScript = d.script && d.script.trim().length > 0;

      box.innerHTML = `
        <button id="btn-open-script" class="btn ${hasScript ? 'btn-play' : 'btn-accent'}" style="width:100%;justify-content:center;margin-bottom:4px;font-size:12px">
          📜 ${hasScript ? 'Scripti Düzenle (.lua)' : '+ Script Ekle (.lua)'}
        </button>
        <div class="prop-row"><label>Ad (Name)</label><input id="pr-name" class="prop-input" value="${d.name}"></div>
        <div class="prop-row"><label>Şekil</label>
          <select id="pr-shape" class="prop-select">
            ${['Block', 'Sphere', 'Cylinder', 'Wedge'].map(s => `<option value="${s}" ${d.shape === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="prop-row"><label>Renk</label><input id="pr-color" type="color" class="prop-input" style="height:26px;padding:2px" value="${d.color || '#94a3b8'}"></div>
        <div class="swatch-row">${swatches}</div>
        <div class="prop-row"><label>Materyal</label>
          <select id="pr-mat" class="prop-select">
            ${['Plastic', 'SmoothPlastic', 'Neon', 'Grass', 'Wood', 'Brick', 'Metal', 'Glass', 'Ice', 'Lava', 'ForceField'].map(m => `<option value="${m}" ${d.material === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
        </div>
        <div class="prop-row"><label>Saydamlık</label><input id="pr-trans" type="number" step="0.1" min="0" max="0.95" class="prop-input" value="${d.transparency || 0}"></div>
        <div class="prop-row"><label>Konum</label>
          <div class="vec3-inputs">
            <input id="pr-px" type="number" step="0.5" class="prop-input" value="${d.position[0]}">
            <input id="pr-py" type="number" step="0.5" class="prop-input" value="${d.position[1]}">
            <input id="pr-pz" type="number" step="0.5" class="prop-input" value="${d.position[2]}">
          </div>
        </div>
        <div class="prop-row"><label>Boyut</label>
          <div class="vec3-inputs">
            <input id="pr-sx" type="number" step="0.5" min="0.2" class="prop-input" value="${d.size[0]}">
            <input id="pr-sy" type="number" step="0.5" min="0.2" class="prop-input" value="${d.size[1]}">
            <input id="pr-sz" type="number" step="0.5" min="0.2" class="prop-input" value="${d.size[2]}">
          </div>
        </div>
        <div class="prop-row"><label>Döndürme</label>
          <div class="vec3-inputs">
            <input id="pr-rx" type="number" step="15" class="prop-input" value="${d.rotation?.[0] || 0}">
            <input id="pr-ry" type="number" step="15" class="prop-input" value="${d.rotation?.[1] || 0}">
            <input id="pr-rz" type="number" step="15" class="prop-input" value="${d.rotation?.[2] || 0}">
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:11.5px;padding:4px 0">
          <label><input id="pr-collide" type="checkbox" ${d.canCollide !== false ? 'checked' : ''}> CanCollide</label>
          <label><input id="pr-anchor" type="checkbox" ${d.anchored !== false ? 'checked' : ''}> Anchored</label>
          <label><input id="pr-locked" type="checkbox" ${d.locked ? 'checked' : ''}> 🔒 Kilitli</label>
          <label><input id="pr-light" type="checkbox" ${d.pointLight ? 'checked' : ''}> 💡 PointLight</label>
        </div>
        <div class="prop-row"><label>Davranış</label>
          <select id="pr-beh" class="prop-select">
            ${['Normal', 'SpawnLocation', 'Vehicle', 'QuestNPC', 'Kill', 'JumpPad', 'Conveyor', 'Checkpoint', 'Coin', 'Spinner', 'Moving', 'Disappearing', 'ToolGiver', 'Dummy', 'NPC', 'Victory'].map(b => `<option value="${b}" ${d.behavior === b ? 'selected' : ''}>${b}</option>`).join('')}
          </select>
        </div>
      `;

      const rebuild = () => {
        this.pushUndo();
        const m = this.engine.rebuildPartMesh(d.id);
        if (m) { this.selectionBox.setFromObject(m); if (this.toolMode !== 'select') this.gizmo.attach(m); }
        this.refreshExplorer();
      };

      box.querySelector('#btn-open-script').onclick = () => this.openScriptEditor();
      box.querySelector('#pr-name').onchange = (e) => {
        d.name = e.target.value || 'Parca';
        if (this.openScriptTabs.has(d.id)) this.openScriptTabs.set(d.id, d.name);
        this.refreshExplorer(); this.renderDocTabs();
      };
      box.querySelector('#pr-shape').onchange = (e) => { d.shape = e.target.value; rebuild(); };
      box.querySelector('#pr-color').oninput = (e) => { d.color = e.target.value; rebuild(); };
      box.querySelectorAll('[data-qcol]').forEach(sw => { sw.onclick = () => { d.color = sw.getAttribute('data-qcol'); rebuild(); this.renderProperties(); }; });
      box.querySelector('#pr-mat').onchange = (e) => { d.material = e.target.value; rebuild(); };
      box.querySelector('#pr-trans').onchange = (e) => { d.transparency = THREE.MathUtils.clamp(parseFloat(e.target.value) || 0, 0, 0.95); rebuild(); };
      box.querySelector('#pr-collide').onchange = (e) => { d.canCollide = e.target.checked; };
      box.querySelector('#pr-anchor').onchange = (e) => { d.anchored = e.target.checked; };
      box.querySelector('#pr-locked').onchange = (e) => { d.locked = e.target.checked; this.refreshExplorer(); };
      box.querySelector('#pr-light').onchange = (e) => { d.pointLight = e.target.checked; rebuild(); };
      box.querySelector('#pr-beh').onchange = (e) => { d.behavior = e.target.value; d.params = d.params || {}; rebuild(); };

      ['px', 'py', 'pz', 'sx', 'sy', 'sz', 'rx', 'ry', 'rz'].forEach(k => {
        box.querySelector('#pr-' + k).onchange = () => {
          d.position = [parseFloat(box.querySelector('#pr-px').value) || 0, parseFloat(box.querySelector('#pr-py').value) || 0, parseFloat(box.querySelector('#pr-pz').value) || 0];
          d.size = [Math.max(0.2, parseFloat(box.querySelector('#pr-sx').value) || 1), Math.max(0.2, parseFloat(box.querySelector('#pr-sy').value) || 1), Math.max(0.2, parseFloat(box.querySelector('#pr-sz').value) || 1)];
          d.rotation = [parseFloat(box.querySelector('#pr-rx').value) || 0, parseFloat(box.querySelector('#pr-ry').value) || 0, parseFloat(box.querySelector('#pr-rz').value) || 0];
          rebuild();
        };
      });
    }

    startPlaytest(playHere = false) {
      if (this.playtesting || !this.engine.worldData) return;
      this.switchDocTab('__scene__');
      this.playtesting = true;
      this.editSnapshot = JSON.parse(JSON.stringify(this.engine.worldData));
      this.gizmo.detach(); this.gizmo.visible = false; this.gizmo.enabled = false;
      this.gridHelper.visible = false; this.selectionBox.visible = false;

      document.getElementById('studio-gui-canvas')?.classList.add('hidden');
      document.body.classList.add('studio-play-active');
      document.getElementById('studio-ui')?.classList.add('playtesting');
      document.querySelectorAll('.btn-studio-play-trigger').forEach(b => b.classList.add('hidden'));
      document.querySelectorAll('.btn-studio-stop-trigger').forEach(b => b.classList.remove('hidden'));
      document.getElementById('play-hud')?.classList.remove('hidden');

      this.app?.resetGameChatUI?.(this.editSnapshot.meta?.id || 'studio_test');
      this.engine.loadWorld(this.editSnapshot, 'studio_play', playHere ? this.camPos.clone() : null);
    }

    stopPlaytest() {
      if (!this.playtesting) return;
      this.playtesting = false;
      document.body.classList.remove('studio-play-active');
      if (document.pointerLockElement) document.exitPointerLock?.();
      document.getElementById('play-hud')?.classList.add('hidden');
      document.getElementById('pause-modal')?.classList.add('hidden');
      document.getElementById('esc-confirm-overlay')?.classList.add('hidden');
      document.getElementById('studio-ui')?.classList.remove('playtesting');
      document.querySelectorAll('.btn-studio-play-trigger').forEach(b => b.classList.remove('hidden'));
      document.querySelectorAll('.btn-studio-stop-trigger').forEach(b => b.classList.add('hidden'));

      this.gridHelper.visible = true;
      this.gizmo.enabled = true;
      this.engine.loadWorld(this.editSnapshot, 'studio_edit');
      this.engine.customFrameHook = (dt) => this._updateStudioFrame(dt);
      this.refreshExplorer();
      this.renderGuiStudioCanvas();
      this.selectPart('__workspace__');
      this.app.refreshAccountHeader();
    }

    saveProject() {
      if (!this.engine.worldData) return;
      this.app.saveCustomWorld(this.engine.worldData);
      window.SFX?.buy();
      this.engine.log(`💾 Kaydedildi: "${this.engine.worldData.meta.title}"`, 'success');
    }

    async publishToPlatform() {
      if (!this.engine.worldData) return;
      this.saveProject();
      const meta = this.engine.worldData.meta;
      const res = await window.LahmacunAuth.publishStudioGame({
        id: meta.id,
        title: meta.title || 'Yeni LahmacunBlox Oyunu',
        description: meta.description || 'LahmacunStudio ile yapıldı.',
        category: meta.category || 'adventure',
        world: this.engine.worldData
      });
      if (res?.ok) {
        meta.id = res.gameId;
        window.SFX?.victory();
        this.engine.log(`🚀 "${meta.title}" LahmacunBlox Keşfet sayfasında yayınlandı!`, 'success');
        this.engine.toast(`🚀 "${meta.title}" yayınlandı!`);
        await this.app.refreshGamesCatalog();
      }
    }

    exportStandaloneExe() {
      if (!this.engine.worldData) return;
      this.saveProject();
      window.HostBridge.exportGameExe(this.engine.worldData);
    }
  }

  window.BloxStudio = BloxStudio;
})();
