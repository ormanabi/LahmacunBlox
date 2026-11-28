// LAHMACUNSTUDIO v6.0 — 1:1 Roblox Studio Mimarisinde Gelişmiş PC IDE
// Workspace / Players / Lighting / ReplicatedStorage / ServerScriptService / StarterGui / StarterPack Explorer Ağacı,
// Gerçek Luau (Script, LocalScript, ModuleScript, RemoteEvent), Tam .RBXL/.RBXM/.RBXLX İçe & Dışa Aktarma,
// ve %100 Çalışan Gerçek Google Gemini 4 (gemini-4-hydrogen) Konuşmalı Yapay Zekâ Asistanı!
(function () {
  function escHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const TOOLBOX_ITEMS = [
    { id: 'block', cat: 'build', icon: '🧱', label: 'Part (Blok)', make: () => [{ name: 'Part', shape: 'Block', size: [4, 1.2, 2], color: '#a3a2a5', material: 'Plastic' }] },
    { id: 'sphere', cat: 'build', icon: '🔵', label: 'Ball (Küre)', make: () => [{ name: 'Ball', shape: 'Sphere', size: [4, 4, 4], color: '#06b6d4', material: 'SmoothPlastic' }] },
    { id: 'cylinder', cat: 'build', icon: '🛢️', label: 'Cylinder (Silindir)', make: () => [{ name: 'Cylinder', shape: 'Cylinder', size: [4, 4, 4], color: '#8b5cf6', material: 'Plastic' }] },
    { id: 'wedge', cat: 'build', icon: '📐', label: 'WedgePart (Rampa)', make: () => [{ name: 'Wedge', shape: 'Wedge', size: [6, 4, 8], color: '#f59e0b', material: 'Plastic' }] },
    { id: 'truss', cat: 'build', icon: '🪜', label: 'TrussPart (Merdiven)', make: () => [{ name: 'Truss', shape: 'Block', size: [2, 14, 2], color: '#64748b', material: 'Metal', behavior: 'Truss' }] },
    { id: 'glass_wall', cat: 'build', icon: '🪟', label: 'Cam Duvar', make: () => [{ name: 'GlassWall', shape: 'Block', size: [10, 8, 1], color: '#38bdf8', material: 'Glass', transparency: 0.45 }] },
    { id: 'neon_pillar', cat: 'build', icon: '✨', label: 'Neon Sütun', make: () => [{ name: 'NeonPillar', shape: 'Cylinder', size: [2.5, 14, 2.5], color: '#10b981', material: 'Neon', pointLight: true }] },
    { id: 'src_dev_orange', cat: 'build', icon: '🟧', label: 'Source Dev (Turuncu)', make: () => [{ name: 'DevMeasureOrange', shape: 'Block', size: [8, 8, 8], color: '#ea580c', material: 'SourceDevOrange' }] },
    { id: 'src_dev_grey', cat: 'build', icon: '⬜', label: 'Source Dev (Gri)', make: () => [{ name: 'DevMeasureGrey', shape: 'Block', size: [12, 1, 12], color: '#64748b', material: 'SourceDevGrey' }] },
    { id: 'src_crate', cat: 'mech', icon: '📦', label: 'Fizik Kutusu [E Tut]', make: () => [{ name: 'PhysicsCrate', shape: 'Block', size: [3.2, 3.2, 3.2], color: '#b45309', material: 'Wood', anchored: false }] },
    { id: 'crowbar_pad', cat: 'npc', icon: '🔧', label: 'Source Levye Giver', make: () => [{ name: 'CrowbarGiver', shape: 'Block', size: [4, 0.7, 4], color: '#dc2626', material: 'DiamondPlate', behavior: 'ToolGiver', params: { tool: 'crowbar' } }] },
    { id: 'physgun_pad', cat: 'npc', icon: '🔫', label: 'Fizik Silahı Giver', make: () => [{ name: 'PhysgunGiver', shape: 'Block', size: [4, 0.7, 4], color: '#0284c7', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'physgun' } }] },

    { id: 'spawn', cat: 'mech', icon: '💠', label: 'SpawnLocation', make: () => [{ name: 'SpawnLocation', shape: 'Block', size: [12, 1, 12], color: '#a3a2a5', behavior: 'SpawnLocation' }] },
    { id: 'vehicle', cat: 'mech', icon: '🚗', label: 'VehicleSeat (Araç)', make: () => [{ name: 'VehicleSeat', shape: 'Block', size: [5.5, 2.4, 9.5], color: '#ef4444', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 58, turnSpeed: 2.3 } }] },
    { id: 'jumppad', cat: 'mech', icon: '⚡', label: 'JumpPad (Trambolin)', make: () => [{ name: 'JumpPad', shape: 'Block', size: [6, 0.8, 6], color: '#fde047', material: 'Neon', behavior: 'JumpPad', params: { power: 85 } }] },
    { id: 'checkpoint', cat: 'mech', icon: '🚩', label: 'Checkpoint', make: () => [{ name: 'Checkpoint', shape: 'Block', size: [6, 0.8, 6], color: '#10b981', material: 'Neon', behavior: 'Checkpoint', params: { stage: 2 } }] },
    { id: 'coin', cat: 'mech', icon: '⭐', label: 'Coin (Puan)', make: () => [{ name: 'Coin', shape: 'Cylinder', size: [2, 0.45, 2], rotation: [0, 0, 90], color: '#fbbf24', material: 'Neon', canCollide: false, behavior: 'Coin', params: { value: 15 } }] },
    { id: 'spinner', cat: 'mech', icon: '🌀', label: 'Dönen Engel', make: () => [{ name: 'Spinner', shape: 'Block', size: [14, 1, 1], color: '#f43f5e', material: 'Neon', behavior: 'Spinner', params: { speed: 2.0, kill: true } }] },
    { id: 'lava', cat: 'mech', icon: '🔥', label: 'KillBrick (Lav)', make: () => [{ name: 'KillBrick', shape: 'Block', size: [6, 1, 6], color: '#ff2a00', material: 'Neon', behavior: 'Kill', script: 'script.Parent.Touched:Connect(function(hit)\n  local hum = hit.Parent:FindFirstChild("Humanoid")\n  if hum then hum.Health = 0 end\nend)\n' }] },
    { id: 'victory', cat: 'mech', icon: '🏆', label: 'Bitiş Kupası', make: () => [{ name: 'VictoryTrophy', shape: 'Cylinder', size: [3.6, 6.2, 3.6], color: '#fde047', material: 'Neon', behavior: 'Victory' }] },

    { id: 'quest_npc', cat: 'npc', icon: '💬', label: 'Dialog NPC (R6)', make: () => [{ name: 'DialogNPC', shape: 'Block', size: [2.5, 5, 2.5], color: '#0d69ac', behavior: 'QuestNPC', params: { name: 'Rehber Usta', rigType: 'R6', torsoColor: '#0d69ac', dialogText: 'Haritayı keşfet!' } }] },
    { id: 'r6_rig', cat: 'npc', icon: '🧍', label: 'R6 Rig Dummy', make: () => [{ name: 'R6_Dummy', shape: 'Block', size: [2.5, 5, 2.5], color: '#0d69ac', behavior: 'Dummy', params: { name: 'Dummy', rigType: 'R6', torsoColor: '#0d69ac' } }] },
    { id: 'guard_npc', cat: 'npc', icon: '🛡️', label: 'Drooling Zombie / Muhafız', make: () => [{ name: 'GuardNPC', shape: 'Block', size: [2.5, 5, 2.5], color: '#dc2626', behavior: 'NPC', params: { name: 'Muhafız', hp: 100, speed: 13, torsoColor: '#dc2626' } }] },
    { id: 'sword_pad', cat: 'npc', icon: '🗡️', label: 'Classic Linked Sword Giver', make: () => [{ name: 'SwordGiver', shape: 'Block', size: [4, 0.7, 4], color: '#ef4444', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'pulsesword' } }] },
    { id: 'jetpack_pad', cat: 'npc', icon: '🚀', label: 'Jetpack Giver', make: () => [{ name: 'JetpackGiver', shape: 'Block', size: [4, 0.7, 4], color: '#06b6d4', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'jetpack' } }] },

    { id: 'mdl_tree', cat: 'models', icon: '🌳', label: 'Classic Tree', make: () => [
      { name: 'Trunk', shape: 'Cylinder', offset: [0, 3, 0], size: [2.2, 8, 2.2], color: '#78350f', material: 'Wood' },
      { name: 'Leaves', shape: 'Sphere', offset: [0, 9, 0], size: [9, 8, 9], color: '#15803d', material: 'Grass' }
    ] },
    { id: 'mdl_house', cat: 'models', icon: '🏠', label: 'Happy Home', make: () => [
      { name: 'Floor', shape: 'Block', offset: [0, 0, 0], size: [18, 0.8, 18], color: '#94a3b8', material: 'Plastic' },
      { name: 'BackWall', shape: 'Block', offset: [0, 5, -8.5], size: [18, 10, 1], color: '#fef08a', material: 'Brick' },
      { name: 'LeftWall', shape: 'Block', offset: [-8.5, 5, 0], size: [1, 10, 18], color: '#fef08a', material: 'Brick' },
      { name: 'RightWall', shape: 'Block', offset: [8.5, 5, 0], size: [1, 10, 18], color: '#fef08a', material: 'Brick' },
      { name: 'Roof1', shape: 'Wedge', offset: [0, 12.5, -4.5], size: [20, 5, 10], rotation: [0, 180, 0], color: '#dc2626', material: 'Plastic' },
      { name: 'Roof2', shape: 'Wedge', offset: [0, 12.5, 4.5], size: [20, 5, 10], rotation: [0, 0, 0], color: '#dc2626', material: 'Plastic' }
    ] },
    { id: 'mdl_goal', cat: 'models', icon: '⚽', label: 'Soccer Goal', make: () => [
      { name: 'PostL', shape: 'Cylinder', offset: [-7, 4, 0], size: [0.8, 8, 0.8], color: '#ffffff', material: 'SmoothPlastic' },
      { name: 'PostR', shape: 'Cylinder', offset: [7, 4, 0], size: [0.8, 8, 0.8], color: '#ffffff', material: 'SmoothPlastic' },
      { name: 'Crossbar', shape: 'Block', offset: [0, 8, 0], size: [14.8, 0.8, 0.8], color: '#ffffff', material: 'SmoothPlastic' }
    ] }
  ];

  // Authentic 1:1 Roblox Luau Script Templates!
  const SCRIPT_SNIPPETS = {
    coinpad: `-- Roblox Luau: Dokununca Leaderstats Altın Veren ve Renk Değiştiren Parça
local part = script.Parent
local debounce = false

part.Touched:Connect(function(hit)
  local hum = hit.Parent:FindFirstChild("Humanoid")
  if hum and not debounce then
    debounce = true
    part.BrickColor = BrickColor.Random()
    local plr = game.Players:GetPlayerFromCharacter(hit.Parent)
    if plr and plr:FindFirstChild("leaderstats") and plr.leaderstats:FindFirstChild("Gold") then
      plr.leaderstats.Gold.Value = plr.leaderstats.Gold.Value + 25
    end
    workspace:toast("+25 Altın Kazandın!")
    task.wait(0.8)
    debounce = false
  end
end)
`,
    spinner: `-- Roblox Luau: RunService.Heartbeat ile Dönen Parça
local RunService = game:GetService("RunService")
local part = script.Parent

RunService.Heartbeat:Connect(function(dt)
  part:rotate(0, 110 * dt, 0)
end)
`,
    elevator: `-- Roblox Luau: TweenService ile Yukarı-Aşağı Hareketli Asansör
local TweenService = game:GetService("TweenService")
local part = script.Parent
local basePos = part.Position

while true do
  TweenService:Create(part, TweenInfo.new(2), { Position = Vector3.new(basePos.X, basePos.Y + 14, basePos.Z) }):Play()
  task.wait(2.2)
  TweenService:Create(part, TweenInfo.new(2), { Position = basePos }):Play()
  task.wait(2.2)
end
`,
    leaderstats: `-- ServerScriptService Script: Oyuncu Katıldığında Leaderstats Tablosu Kur
local Players = game:GetService("Players")

Players.PlayerAdded:Connect(function(player)
  local leaderstats = Instance.new("Folder", player)
  leaderstats.Name = "leaderstats"

  local gold = Instance.new("IntValue", leaderstats)
  gold.Name = "Gold"
  gold.Value = 100
  print(player.Name .. " için leaderstats oluşturuldu!")
end)
`,
    localgui: `-- StarterGui LocalScript: Butona Tıklanınca RemoteEvent Tetikle veya Hız Ver
local Players = game:GetService("Players")
local player = Players.LocalPlayer
local btn = script.Parent

btn.MouseButton1Click:Connect(function()
  local hum = player.Character:FindFirstChild("Humanoid")
  if hum then
    hum.WalkSpeed = 38
    btn.Text = "⚡ Süper Hız Aktif!"
  end
end)
`,
    modulescript: `-- ReplicatedStorage ModuleScript: Ortak Oyun Ayarları Modülü
local GameConfig = {
  Version = "1.0.0",
  MaxSpeed = 42,
  BonusMultiplier = 2
}

function GameConfig.Greet(name)
  return "Hoş geldin, " .. name .. "!"
end

return GameConfig
`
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
      this.selectedId = null;
      this.selectedIds = new Set();
      this.collapsedContainers = new Set();
      this.multiSelectionHelpers = [];
      this._gizmoDragStartPos = new Map();
      this.ctrlHeld = false;
      this.toolMode = 'translate';
      this.terrainBrush = null;
      this.snapMove = 1.0;
      this.snapRotDeg = 15;
      this.clipboardPart = null;
      this.editSnapshot = null;
      this.toolboxCategory = 'all';
      this.guiEditOverlayVisible = false;
      this.userPrefabs = this._loadUserPrefabs();

      this.geminiPreviousInteractionId = null;
      this.geminiBusy = false;
      this.serverHasGeminiKey = false;

      this.openScriptTabs = new Map(); // tabKey -> { title, kind: 'part'|'standalone'|'gui', targetId, className }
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
        if (ev.value) {
          this.pushUndo();
          this._gizmoDragStartPos.clear();
          for (const pid of this.selectedIds) {
            const prt = this.engine.partRuntime.get(pid);
            if (prt) this._gizmoDragStartPos.set(pid, prt.mesh.position.clone());
          }
        } else {
          this._commitTransformFromMesh(true);
          this._gizmoDragStartPos.clear();
        }
      });
      this.gizmo.addEventListener('change', () => {
        if (this.isDraggingGizmo) this._commitTransformFromMesh(false);
      });

      this._initUI();
      this._bindViewportEvents();
      this._probeServerGeminiStatus();
    }

    async _probeServerGeminiStatus() {
      const h = await window.LahmacunAuth?.apiFetch('/api/health', 'GET');
      if (h?.hasServerGeminiKey) this.serverHasGeminiKey = true;
      this._refreshGeminiBadge();
    }

    _getLocalGeminiKey() {
      try {
        return (localStorage.getItem('lahmacun_gemini_key_v5') || '').replace(/["'\s]/g, '');
      } catch (_) { return ''; }
    }

    _refreshGeminiBadge() {
      const badge = document.getElementById('gemini-status-badge');
      if (!badge) return;
      const hasKey = !!(this._getLocalGeminiKey() || this.serverHasGeminiKey);
      badge.textContent = hasKey ? '🟢 Gemini 4 Bağlı' : '🔑 API Anahtarı Gir';
      badge.classList.toggle('live', hasKey);
    }

    _loadUserPrefabs() {
      try {
        const raw = localStorage.getItem('lahmacunblox_user_toolbox_v4');
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      return [];
    }

    ensureDataModelArrays() {
      if (!this.engine.worldData) return;
      const wd = this.engine.worldData;
      wd.meta = wd.meta || {};
      if (!Array.isArray(wd.meta.starterGui)) wd.meta.starterGui = [];
      if (!Array.isArray(wd.scripts)) wd.scripts = [];
      if (!Array.isArray(wd.remotes)) wd.remotes = [];
      if (!Array.isArray(wd.containers)) wd.containers = [];
    }

    // ==================== GRUP (MODEL Ctrl+G / Ctrl+U) VE KLASÖR (FOLDER) SİSTEMİ ====================
    _getDescendantPartIdsOfContainer(containerId) {
      const wd = this.engine.worldData;
      if (!wd) return [];
      const out = [];
      const visit = (cid) => {
        for (const p of (wd.parts || [])) {
          if (p.parentId === cid) out.push(p.id);
        }
        for (const sub of (wd.containers || [])) {
          if (sub.parentId === cid) visit(sub.id);
        }
      };
      visit(containerId);
      return out;
    }

    createFolderContainer(parentId = null) {
      if (!this.engine.worldData) return;
      this.pushUndo();
      this.ensureDataModelArrays();
      const wd = this.engine.worldData;
      let targetParent = parentId;
      if (!targetParent && String(this.selectedId || '').startsWith('cnt_')) {
        targetParent = this.selectedId;
      }
      const count = wd.containers.filter(c => c.className === 'Folder').length + 1;
      const fld = {
        id: 'cnt_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
        name: count === 1 ? 'Folder' : `Folder${count}`,
        className: 'Folder',
        parentId: targetParent || null
      };
      wd.containers.push(fld);
      for (const pid of this.selectedIds) {
        const rt = this.engine.partRuntime.get(pid);
        if (rt) rt.data.parentId = fld.id;
      }
      this.refreshExplorer();
      this.selectPart(fld.id);
      window.SFX?.click();
      this.engine.toast(`📁 "${fld.name}" klasörü oluşturuldu!`);
    }

    groupSelectedIntoModel() {
      if (!this.engine.worldData) return;
      const partIds = [...this.selectedIds].filter(id => this.engine.partRuntime.has(id));
      if (partIds.length === 0) {
        this.engine.toast('Gruplamak için önce parçaları seçin (Shift+Tık ile çoklu seçim yapabilirsiniz)!');
        return;
      }
      this.pushUndo();
      this.ensureDataModelArrays();
      const wd = this.engine.worldData;
      const firstPart = this.engine.partRuntime.get(partIds[0])?.data;
      const commonParent = firstPart?.parentId || null;
      const mdlCount = wd.containers.filter(c => c.className === 'Model').length + 1;
      const mdl = {
        id: 'cnt_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
        name: mdlCount === 1 ? 'Model' : `Model_${mdlCount}`,
        className: 'Model',
        parentId: commonParent
      };
      wd.containers.push(mdl);
      for (const pid of partIds) {
        const rt = this.engine.partRuntime.get(pid);
        if (rt) rt.data.parentId = mdl.id;
      }
      this.refreshExplorer();
      this.selectPart(mdl.id);
      window.SFX?.buy();
      this.engine.toast(`📦 ${partIds.length} parça "${mdl.name}" içinde gruplandı! (Ctrl+U ile çözebilirsiniz)`);
    }

    ungroupSelectedModel() {
      if (!this.engine.worldData) return;
      this.ensureDataModelArrays();
      const wd = this.engine.worldData;
      let targetContainer = null;
      if (String(this.selectedId || '').startsWith('cnt_')) {
        targetContainer = wd.containers.find(c => c.id === this.selectedId);
      } else {
        const firstPid = [...this.selectedIds][0];
        const rt = firstPid ? this.engine.partRuntime.get(firstPid) : null;
        if (rt?.data?.parentId) {
          targetContainer = wd.containers.find(c => c.id === rt.data.parentId);
        }
      }
      if (!targetContainer) {
        this.engine.toast('Grubunu çözmek için bir Model veya Klasör seçin!');
        return;
      }
      this.pushUndo();
      const upperParent = targetContainer.parentId || null;
      const promotedIds = [];
      for (const p of wd.parts) {
        if (p.parentId === targetContainer.id) {
          p.parentId = upperParent;
          promotedIds.push(p.id);
        }
      }
      for (const sub of wd.containers) {
        if (sub.parentId === targetContainer.id) sub.parentId = upperParent;
      }
      wd.containers = wd.containers.filter(c => c.id !== targetContainer.id);
      this.refreshExplorer();
      if (promotedIds.length > 0) {
        this.selectedIds = new Set(promotedIds);
        this.selectPart(promotedIds[0], false, true);
      } else {
        this.selectPart('__workspace__');
      }
      window.SFX?.click();
      this.engine.toast(`🔓 "${targetContainer.name}" grubu çözüldü!`);
    }

    ensureStarterGuiArray() {
      this.ensureDataModelArrays();
      return this.engine.worldData?.meta?.starterGui || [];
    }

    // ==================== 1:1 ROBLOX STUDIO NESNE EKLEME (SCRIPT / LOCALSCRIPT / MODULESCRIPT / REMOTEEVENT) ====================
    insertDataModelInstance(className, parentService = 'ServerScriptService') {
      if (!this.engine.worldData) return;
      this.pushUndo();
      this.ensureDataModelArrays();
      const wd = this.engine.worldData;

      if (className === 'RemoteEvent') {
        const rem = {
          id: 'rem_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
          name: 'RemoteEvent' + (wd.remotes.length ? wd.remotes.length + 1 : ''),
          className: 'RemoteEvent',
          parentService: 'ReplicatedStorage'
        };
        wd.remotes.push(rem);
        this.refreshExplorer();
        this.selectPart(rem.id);
        window.SFX?.click();
        return;
      }

      if (['Script', 'LocalScript', 'ModuleScript'].includes(className)) {
        // Check if currently selected item is a Part or GUI Button!
        const selPart = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
        if (selPart && (className === 'Script' || className === 'LocalScript')) {
          selPart.data.scriptClass = className;
          selPart.data.scriptName = className;
          if (!selPart.data.script) {
            selPart.data.script = className === 'LocalScript'
              ? `-- ${selPart.data.name} LocalScript\nlocal Players = game:GetService("Players")\nprint("LocalScript çalıştı:", Players.LocalPlayer.Name)\n`
              : SCRIPT_SNIPPETS.coinpad;
          }
          this.refreshExplorer();
          this.openScriptEditor(selPart.data.id);
          return;
        }

        if (String(this.selectedId || '').startsWith('gui_') && className === 'LocalScript') {
          const gItem = wd.meta.starterGui.find(g => g.id === this.selectedId);
          if (gItem) {
            if (!gItem.localScript) gItem.localScript = SCRIPT_SNIPPETS.localgui;
            this.refreshExplorer();
            this.openGuiLocalScriptEditor(gItem.id);
            return;
          }
        }

        const defaultSvc = className === 'ModuleScript' ? 'ReplicatedStorage'
          : className === 'LocalScript' ? 'StarterPlayerScripts'
          : (parentService === 'Workspace' ? 'Workspace' : 'ServerScriptService');

        const defaultSrc = className === 'ModuleScript' ? SCRIPT_SNIPPETS.modulescript
          : className === 'LocalScript'
            ? `-- StarterPlayerScripts LocalScript\nlocal Players = game:GetService("Players")\nlocal UserInputService = game:GetService("UserInputService")\nlocal player = Players.LocalPlayer\n\nprint("İstemci (LocalScript) hazır:", player.Name)\n\nUserInputService.InputBegan:Connect(function(input, gpe)\n  if not gpe and input.KeyCode == "KeyG" then\n    workspace:toast("G tuşuna basıldı!")\n  end\nend)\n`
            : SCRIPT_SNIPPETS.leaderstats;

        const scr = {
          id: 'scr_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
          name: className + (wd.scripts.length + 1),
          className,
          parentService: defaultSvc,
          disabled: false,
          source: defaultSrc
        };
        wd.scripts.push(scr);
        this.refreshExplorer();
        this.selectPart(scr.id);
        this.openStandaloneScriptEditor(scr.id);
        window.SFX?.buy();
      }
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
    }

    // ==================== GÖRSEL 2D GUI STUDIO (UDim2 UYUMLU) ====================
    addGuiElement(kind = 'TextButton') {
      if (!this.engine.worldData) return;
      this.pushUndo();
      const list = this.ensureStarterGuiArray();
      const id = 'gui_' + Date.now() + '_' + Math.floor(Math.random() * 999);
      // Support nesting inside a selected Frame!
      const selGui = String(this.selectedId || '').startsWith('gui_') ? list.find(g => g.id === this.selectedId) : null;
      const parentId = selGui && selGui.type === 'Frame' ? selGui.id : null;

      if (kind === 'Frame') {
        list.push({ id, parentId: null, type: 'Frame', name: 'Frame', x: 8, y: 20, w: 220, h: 150, bg: 'rgba(15, 23, 42, 0.90)', color: '#ffffff', text: '', borderColor: '#3b82f6', fontSize: 14, action: 'none', actionParam: '', localScript: '' });
      } else if (kind === 'TextLabel') {
        list.push({ id, parentId, type: 'TextLabel', name: 'TextLabel', x: parentId ? 8 : 38, y: parentId ? 10 : 6, w: parentId ? 185 : 300, h: 38, bg: 'rgba(15, 23, 42, 0.82)', color: '#fde047', text: '🏆 Oyun Başlığı', borderColor: '#fbbf24', fontSize: 15, action: 'none', actionParam: '', localScript: '' });
      } else if (kind === 'PresetMenu') {
        const fid = 'gui_' + Date.now() + '_f', bid1 = 'gui_' + Date.now() + '_b1', bid2 = 'gui_' + Date.now() + '_b2';
        list.push(
          { id: fid, parentId: null, type: 'Frame', name: 'MainFrame', x: 4, y: 24, w: 210, h: 150, bg: 'rgba(15, 23, 42, 0.92)', color: '#ffffff', text: '⚡ HIZLI MENÜ', borderColor: '#3b82f6', fontSize: 13, action: 'none', actionParam: '', localScript: '' },
          { id: bid1, parentId: fid, type: 'TextButton', name: 'SwordButton', x: 9, y: 34, w: 172, h: 38, bg: '#2563eb', color: '#ffffff', text: '🗡️ Kılıç Kuşan', borderColor: '#60a5fa', fontSize: 13, action: 'give_sword', actionParam: '', localScript: '' },
          { id: bid2, parentId: fid, type: 'TextButton', name: 'SpeedButton', x: 9, y: 66, w: 172, h: 38, bg: '#00b06f', color: '#ffffff', text: '⚡ Süper Hız (LocalScript)', borderColor: '#34d399', fontSize: 12.5, action: 'none', actionParam: '', localScript: SCRIPT_SNIPPETS.localgui }
        );
        this.guiEditOverlayVisible = true;
        this.refreshExplorer();
        this.renderGuiStudioCanvas();
        this.selectPart(bid2);
        window.SFX?.buy();
        return;
      } else {
        list.push({ id, parentId, type: 'TextButton', name: 'TextButton', x: parentId ? 10 : 5, y: parentId ? 35 : (30 + (list.length % 5) * 8), w: 175, h: 40, bg: '#2563eb', color: '#ffffff', text: '⚡ Tıkla!', borderColor: '#60a5fa', fontSize: 13, action: 'none', actionParam: '', localScript: SCRIPT_SNIPPETS.localgui });
      }
      this.guiEditOverlayVisible = true;
      this.refreshExplorer();
      this.renderGuiStudioCanvas();
      this.selectPart(id);
      window.SFX?.click();
    }

    _syncGuiToggleBtnLabel() {
      const topBtn = document.getElementById('btn-top-toggle-gui');
      if (topBtn) {
        const cnt = (this.engine.worldData?.meta?.starterGui || []).length;
        topBtn.textContent = this.guiEditOverlayVisible ? `👁️ GUI: Açık (${cnt})` : `👁️ GUI: Gizli (${cnt})`;
        topBtn.classList.toggle('active', this.guiEditOverlayVisible);
      }
    }

    renderGuiStudioCanvas() {
      const layer = document.getElementById('studio-gui-canvas');
      this._syncGuiToggleBtnLabel();
      if (!layer) return;
      if (!this.active || this.playtesting || !this.guiEditOverlayVisible) {
        layer.classList.add('hidden');
        layer.innerHTML = '';
        return;
      }
      layer.classList.remove('hidden');
      layer.innerHTML = '';
      const list = this.ensureStarterGuiArray();
      const domById = new Map();

      list.forEach(item => {
        if (item.visible === false) return;
        const isContainerOnly = item.type === 'Frame' || item.rbxClass === 'ImageLabel' || item.rbxClass === 'ScrollingFrame';
        const el = document.createElement('div');
        el.className = 'studio-gui-widget' + (this.selectedId === item.id ? ' selected' : '');
        if (item.udimPos) {
          el.style.left = `calc(${(item.udimPos.xs || 0) * 100}% + ${item.udimPos.xo || 0}px)`;
          el.style.top = `calc(${(item.udimPos.ys || 0) * 100}% + ${item.udimPos.yo || 0}px)`;
        } else {
          el.style.left = Math.min(90, Math.max(0, item.x ?? 5)) + '%';
          el.style.top = Math.min(90, Math.max(0, item.y ?? 15)) + '%';
        }
        if (item.udimSize) {
          el.style.width = `calc(${(item.udimSize.xs || 0) * 100}% + ${item.udimSize.xo || 0}px)`;
          el.style.height = `calc(${(item.udimSize.ys || 0) * 100}% + ${item.udimSize.yo || 0}px)`;
        } else {
          el.style.width = (item.w || 180) + 'px';
          el.style.height = (item.h || 42) + 'px';
        }
        if (Array.isArray(item.anchorPoint) && (item.anchorPoint[0] || item.anchorPoint[1])) {
          el.style.transform = `translate(${-(item.anchorPoint[0] || 0) * 100}%, ${-(item.anchorPoint[1] || 0) * 100}%)`;
        }
        const isTransBg = item.bg === 'transparent' || (item.bgTrans !== undefined && item.bgTrans >= 0.98);
        el.style.background = isTransBg ? 'transparent' : (item.bg || 'rgba(15, 23, 42, 0.85)');
        el.style.color = item.color || '#ffffff';
        const bw = item.borderWidth !== undefined ? Number(item.borderWidth) : (isTransBg ? 0 : 2);
        el.style.border = bw > 0 ? `${bw}px solid ${item.borderColor || '#3b82f6'}` : (isTransBg ? '1px dashed rgba(148,163,184,0.18)' : 'none');
        if (isTransBg && bw === 0) el.style.boxShadow = 'none';
        if (item.clips) el.style.overflow = 'hidden';
        if (item.borderRadius !== undefined) el.style.borderRadius = `${item.borderRadius}px`;
        el.style.fontSize = (item.fontSize || 13) + 'px';
        if (isContainerOnly && !item.text) el.style.padding = '0';

        if (item.imageAssetId && window.BloxTextures?.resolveRbxAssetUrl) {
          window.BloxTextures.resolveRbxAssetUrl(item.imageAssetId, (url) => {
            el.style.backgroundImage = `url("${url}")`;
            el.style.backgroundSize = 'contain';
            el.style.backgroundRepeat = 'no-repeat';
            el.style.backgroundPosition = 'center';
          });
        }
        // NEVER print item.name inside empty Frames or ImageLabels!
        el.textContent = (item.text || '').replace(/<[^>]+>/g, '');
        domById.set(item.id, el);

        el.onmousedown = (ev) => {
          ev.stopPropagation();
          this.selectPart(item.id);
          const containerEl = (item.parentId && domById.get(item.parentId)) || layer;
          const rect = containerEl.getBoundingClientRect();
          const startX = ev.clientX, startY = ev.clientY;
          const origX = item.udimPos ? item.udimPos.xs * 100 : (item.x ?? 5);
          const origY = item.udimPos ? item.udimPos.ys * 100 : (item.y ?? 15);
          const origXo = item.udimPos ? (item.udimPos.xo || 0) : 0;
          const origYo = item.udimPos ? (item.udimPos.yo || 0) : 0;
          const onMove = (me) => {
            const dxPct = ((me.clientX - startX) / Math.max(1, rect.width)) * 100;
            const dyPct = ((me.clientY - startY) / Math.max(1, rect.height)) * 100;
            const nx = Math.round(Math.max(0, Math.min(92, origX + dxPct)) * 10) / 10;
            const ny = Math.round(Math.max(0, Math.min(92, origY + dyPct)) * 10) / 10;
            item.x = nx; item.y = ny;
            if (item.udimPos) {
              item.udimPos.xs = Math.round(nx * 10) / 1000;
              item.udimPos.ys = Math.round(ny * 10) / 1000;
              el.style.left = `calc(${item.udimPos.xs * 100}% + ${origXo}px)`;
              el.style.top = `calc(${item.udimPos.ys * 100}% + ${origYo}px)`;
            } else {
              el.style.left = nx + '%';
              el.style.top = ny + '%';
            }
          };
          const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            this.renderProperties();
          };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        };
      });

      list.forEach(item => {
        const el = domById.get(item.id);
        if (!el) return;
        const parEl = item.parentId ? domById.get(item.parentId) : null;
        if (parEl) parEl.appendChild(el);
        else layer.appendChild(el);
      });
    }

    // ==================== 3D ARAZİ SİSTEMİ ====================
    generateTerrain(biome = 'grass') {
      this.pushUndo();
      const segs = 32, heights = [], seed = Math.random() * 100;
      for (let z = 0; z <= segs; z++) {
        for (let x = 0; x <= segs; x++) {
          const nx = (x - segs / 2) / 6, nz = (z - segs / 2) / 6, distCenter = Math.hypot(nx, nz);
          const hill = distCenter < 1.3 ? 0 : (Math.sin(nx + seed) * Math.cos(nz + seed) * 7.5 + Math.max(0, (distCenter - 2.2) * 3.2));
          heights.push(Math.round(hill * 10) / 10);
        }
      }
      this.engine.worldData.terrain = { size: 240, segments: segs, biome, heights };
      this.engine.buildOrUpdateTerrain(this.engine.worldData.terrain);
      window.SFX?.buy();
    }

    clearTerrain() {
      if (!this.engine.worldData) return;
      this.pushUndo();
      this.engine.worldData.terrain = null;
      this.engine.buildOrUpdateTerrain(null);
    }

    sculptTerrainAtPoint(worldPoint, mode = 'raise') {
      const td = this.engine.worldData?.terrain;
      if (!td || !Array.isArray(td.heights)) return;
      const segs = td.segments || 32, size = td.size || 240, half = size * 0.5, stride = segs + 1, radius = 22;
      for (let z = 0; z <= segs; z++) {
        for (let x = 0; x <= segs; x++) {
          const vx = -half + (x / segs) * size, vz = -half + (z / segs) * size;
          const d = Math.hypot(vx - worldPoint.x, vz - worldPoint.z);
          if (d < radius) {
            const falloff = 1 - d / radius, idx = z * stride + x;
            if (mode === 'raise') td.heights[idx] = (td.heights[idx] || 0) + falloff * 2.8;
            else if (mode === 'lower') td.heights[idx] = (td.heights[idx] || 0) - falloff * 2.8;
            else if (mode === 'flatten') td.heights[idx] = THREE.MathUtils.lerp(td.heights[idx] || 0, 0, falloff * 0.65);
          }
        }
      }
      this.engine.buildOrUpdateTerrain(td);
    }

    // ==================== ✨ GERÇEK GOOGLE GEMİNİ 4 (gemini-4-hydrogen) KONUŞMALI STUDIO AI ====================
    appendAiChat(sender, text, isAi = true) {
      const box = document.getElementById('studio-ai-messages');
      let msgEl = null;
      if (box) {
        msgEl = document.createElement('div');
        msgEl.className = 'ai-msg ' + (isAi ? 'bot' : 'user');
        msgEl.innerHTML = `<strong>${isAi ? '✨ Gemini AI' : '👤 Sen'}:</strong> <span>${escHtml(text)}</span>`;
        box.appendChild(msgEl);
        box.scrollTop = box.scrollHeight;
      }
      this.engine.log(`[${isAi ? 'Gemini AI' : 'Sen'}] ${text}`, isAi ? 'success' : 'info');
      return msgEl;
    }

    _buildGeminiSystemPrompt() {
      const wd = this.engine.worldData || { meta: {}, parts: [], scripts: [] };
      const selRt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      const sampleParts = (wd.parts || []).slice(0, 20).map(p => `${p.name}(${p.shape}, pos:[${p.position}], beh:${p.behavior})`).join('; ');
      const scriptSummary = (wd.scripts || []).slice(0, 12).map(s => `${s.className}:${s.name} in ${s.parentService}`).join('; ');

      return [
        'Sen LahmacunStudio (1:1 Roblox Studio mimarisinde PC oyun motoru) içindeki resmi Google Gemini 4 yapay zekâ asistanısın.',
        'ÇOK ÖNEMLİ KURAL 1: Kullanıcı seninle sadece sohbet ediyorsa ("hey", "selam", "kanka", "nasılsın", soru sorma, fikir danışma vb.) ASLA <STUDIO_ACTION> etiketi üretme! Sadece doğal, samimi ve zeki bir Türkçe ile sohbet et!',
        'ÇOK ÖNEMLİ KURAL 2: YALNIZCA kullanıcı açıkça sahneye 3D nesne/harita/bina eklemeni, GUI kurmanı veya Roblox Luau (Script / LocalScript / ModuleScript) yazmanı istediğinde cevabının sonuna <STUDIO_ACTION>...</STUDIO_ACTION> JSON bloğu ekle.',
        `Mevcut Sahne: Başlık="${wd.meta?.title || ''}", Gökyüzü="${wd.meta?.sky || 'day'}", Parçalar=${(wd.parts || []).length}, GUI=${(wd.meta?.starterGui || []).length}, Scriptler=${(wd.scripts || []).length}.`,
        selRt ? `Seçili Parça: "${selRt.data.name}" (id:${selRt.data.id}, konum:[${selRt.data.position}]).` : 'Seçili Parça: Yok.',
        sampleParts ? `Bazı Parçalar: ${sampleParts}` : '',
        scriptSummary ? `Mevcut Scriptler: ${scriptSummary}` : '',
        'Eğer kullanıcı harita/parça/GUI/Script üretmeni isterse sonuna şu formatta tek bir <STUDIO_ACTION> JSON ekle:',
        '<STUDIO_ACTION>{"sky":"day|sunset|night","presetWorld":"stadium|city|obby|castle|none","addGuiMenu":false,"attachScriptToSelected":"","createScripts":[{"className":"Script|LocalScript|ModuleScript","name":"LeaderstatsScript","parentService":"ServerScriptService|StarterPlayerScripts|ReplicatedStorage|Workspace","source":"-- Roblox Luau code"}],"addParts":[{"name":"Part","shape":"Block|Sphere|Cylinder|Wedge","position":[0,5,0],"size":[6,4,6],"color":"#3b82f6","material":"Plastic|Neon|Brick|Wood|Grass|Glass|Metal","behavior":"Normal|SpawnLocation|Vehicle|JumpPad|Kill|Checkpoint|Coin|Spinner|Victory","pointLight":false,"script":""}]}</STUDIO_ACTION>',
        'Yazdığın tüm oyun kodları gerçek 1:1 Roblox Luau sözdiziminde olsun (game:GetService("Players"), script.Parent.Touched:Connect(function(hit) ... end), TweenService, RunService.Heartbeat, task.wait, Instance.new, Vector3.new, Color3.fromRGB).'
      ].filter(Boolean).join('\n');
    }

    _extractInteractionText(data) {
      if (!data) return '';
      if (typeof data.output_text === 'string' && data.output_text) return data.output_text;
      if (Array.isArray(data.steps)) {
        for (let i = data.steps.length - 1; i >= 0; i--) {
          if (data.steps[i].type === 'model_output' && Array.isArray(data.steps[i].content)) {
            const joined = data.steps[i].content.filter(c => c.type === 'text').map(c => c.text).join('\n');
            if (joined) return joined;
          }
        }
      }
      return '';
    }

    async _sendSingleGeminiInteraction(apiKey, model, systemInstruction, userPrompt, prevId) {
      const payloadObj = {
        model,
        system_instruction: systemInstruction || undefined,
        previous_interaction_id: prevId || undefined,
        input: userPrompt
      };
      const bodyJson = JSON.stringify(payloadObj);

      // Path A: Native C# HttpClient bridge inside LahmacunStudio.exe (100% zero CORS & 45s timeout!)
      if (window.HostBridge?.isNative && apiKey) {
        const nativeRes = await window.HostBridge.send('geminiInteract', { apiKey, bodyJson });
        if (nativeRes && nativeRes.json) {
          const parsed = JSON.parse(nativeRes.json);
          if (!nativeRes.ok) {
            const msg = Array.isArray(parsed) ? parsed[0]?.error?.message : parsed?.error?.message;
            throw new Error(msg || `HTTP ${nativeRes.status}`);
          }
          return { id: parsed.id, text: this._extractInteractionText(parsed) };
        }
      }

      // Path B: Direct GA /v1/interactions HTTPS fetch with CORS-approved headers ONLY
      if (apiKey) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 45000);
        try {
          const r = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey
            },
            body: bodyJson,
            signal: ctrl.signal
          });
          clearTimeout(timer);
          const rawTxt = await r.text();
          let data = null;
          try { data = JSON.parse(rawTxt); } catch (_) {}
          if (!r.ok) {
            const msg = Array.isArray(data) ? data[0]?.error?.message : data?.error?.message;
            throw new Error(msg || `HTTP ${r.status}`);
          }
          return { id: data?.id, text: this._extractInteractionText(data) };
        } finally {
          clearTimeout(timer);
        }
      }

      // Path C: Backend Server (/api/ai/gemini with 45s timeout)
      if (this.serverHasGeminiKey) {
        const srvRes = await window.LahmacunAuth?.apiFetch(
          '/api/ai/gemini',
          'POST',
          { input: userPrompt, systemInstruction, previousInteractionId: prevId, model },
          null,
          45000
        );
        if (srvRes?.ok && srvRes.text) {
          return { id: srvRes.id, text: srvRes.text };
        }
        if (srvRes?.error) throw new Error(srvRes.error);
      }

      return null;
    }

    async _callRealGeminiApi(userPrompt, systemInstructionOverride = null) {
      const localKey = this._getLocalGeminiKey();
      if (!localKey && !this.serverHasGeminiKey) return null;

      const model = document.getElementById('gemini-model-select')?.value || 'gemini-4-hydrogen';
      const sys = systemInstructionOverride !== null ? systemInstructionOverride : this._buildGeminiSystemPrompt();

      let out;
      try {
        out = await this._sendSingleGeminiInteraction(localKey, model, sys, userPrompt, this.geminiPreviousInteractionId);
      } catch (firstErr) {
        // Auto-recover if previous_interaction_id belonged to an older session/key/model!
        if (this.geminiPreviousInteractionId) {
          this.geminiPreviousInteractionId = null;
          out = await this._sendSingleGeminiInteraction(localKey, model, sys, userPrompt, null);
        } else {
          throw firstErr;
        }
      }

      if (out?.id) this.geminiPreviousInteractionId = out.id;
      return out?.text || '';
    }

    _executeStudioActionBlock(actionObj) {
      if (!actionObj || typeof actionObj !== 'object' || !this.engine.worldData) return;
      this.pushUndo();
      this.ensureDataModelArrays();

      if (actionObj.presetWorld && actionObj.presetWorld !== 'none') {
        this.aiGenerateWorldFromPrompt(actionObj.presetWorld, true);
      } else if (actionObj.clearScene === true) {
        this.engine.clearScene();
        this.engine.worldData.parts = [];
        this.engine.worldData.meta.quests = [];
      }

      if (actionObj.sky && ['day', 'sunset', 'night'].includes(actionObj.sky)) {
        this.engine.worldData.meta.sky = actionObj.sky;
        this.engine.applySky(actionObj.sky, this.engine.worldData.meta);
      }

      if (Array.isArray(actionObj.addParts) && actionObj.addParts.length > 0) {
        let lastId = null;
        actionObj.addParts.slice(0, 80).forEach(raw => {
          const pd = window.BloxPresets.makePart({
            id: 'gem_' + Date.now() + '_' + Math.floor(Math.random() * 99999),
            name: String(raw.name || 'Part').slice(0, 36),
            shape: ['Block', 'Sphere', 'Cylinder', 'Wedge'].includes(raw.shape) ? raw.shape : 'Block',
            position: Array.isArray(raw.position) && raw.position.length === 3 ? raw.position.map(Number) : [0, 4, 0],
            size: Array.isArray(raw.size) && raw.size.length === 3 ? raw.size.map(n => Math.max(0.2, Number(n) || 4)) : [4, 4, 4],
            rotation: Array.isArray(raw.rotation) && raw.rotation.length === 3 ? raw.rotation.map(Number) : [0, 0, 0],
            color: String(raw.color || '#3b82f6'),
            material: String(raw.material || 'Plastic'),
            behavior: String(raw.behavior || 'Normal'),
            pointLight: !!raw.pointLight,
            script: raw.script ? String(raw.script) : ''
          });
          this.engine.worldData.parts.push(pd);
          this.engine.addPartToScene(pd);
          lastId = pd.id;
        });
        if (lastId) this.selectPart(lastId);
      }

      if (Array.isArray(actionObj.createScripts)) {
        actionObj.createScripts.forEach(sc => {
          if (!sc || !sc.source) return;
          const cls = ['Script', 'LocalScript', 'ModuleScript'].includes(sc.className) ? sc.className : 'Script';
          const newScr = {
            id: 'scr_' + Date.now() + '_' + Math.floor(Math.random() * 99999),
            name: String(sc.name || cls).slice(0, 40),
            className: cls,
            parentService: sc.parentService || (cls === 'LocalScript' ? 'StarterPlayerScripts' : cls === 'ModuleScript' ? 'ReplicatedStorage' : 'ServerScriptService'),
            disabled: false,
            source: String(sc.source)
          };
          this.engine.worldData.scripts.push(newScr);
          this.openStandaloneScriptEditor(newScr.id);
        });
      }

      if (actionObj.addGuiMenu) {
        this.addGuiElement('PresetMenu');
      }

      if (actionObj.attachScriptToSelected) {
        let rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
        if (!rt) {
          this.spawnPrefabList([{ name: 'ScriptPart', shape: 'Block', size: [6, 1.2, 6], color: '#8b5cf6', material: 'Neon' }]);
          rt = this.engine.partRuntime.get(this.selectedId);
        }
        if (rt) {
          rt.data.script = String(actionObj.attachScriptToSelected);
          this.openScriptEditor(rt.data.id);
        }
      }

      this.refreshExplorer();
      window.SFX?.buy();
    }

    async runSmartAiCommand(rawPrompt) {
      const promptText = String(rawPrompt || '').trim();
      if (!promptText || this.geminiBusy) return;

      document.getElementById('studio-ai-dock')?.classList.remove('hidden');
      this.appendAiChat('Sen', promptText, false);

      const hasKey = !!(this._getLocalGeminiKey() || this.serverHasGeminiKey);
      this.geminiBusy = true;
      const thinkingEl = this.appendAiChat('Gemini AI', 'Düşünüyor...', true);

      if (hasKey) {
        try {
          const geminiReply = await this._callRealGeminiApi(promptText);
          let visibleReply = geminiReply || '';
          const actMatch = visibleReply.match(/<STUDIO_ACTION>([\s\S]*?)<\/STUDIO_ACTION>/i);
          if (actMatch) {
            visibleReply = visibleReply.replace(actMatch[0], '').trim();
            try {
              const parsedAction = JSON.parse(actMatch[1].trim());
              this._executeStudioActionBlock(parsedAction);
            } catch (_) {}
          }
          if (thinkingEl) {
            thinkingEl.innerHTML = `<strong>✨ Gemini AI:</strong> <span>${escHtml(visibleReply || 'Tamamdır!')}</span>`;
          }
        } catch (err) {
          // NEVER wipe the scene or overwrite the real Gemini API error! Show it clearly so user knows exact cause!
          if (thinkingEl) {
            thinkingEl.innerHTML = `<strong>✨ Gemini AI:</strong> <span style="color:#fca5a5">❌ Gemini API Hatası: ${escHtml(err.message)}. Lütfen üstteki "🔑 Anahtar" butonundan geçerli bir Google AI Studio anahtarı girdiğinden emin ol.</span>`;
          }
        } finally {
          this.geminiBusy = false;
        }
        return;
      }

      // Keyless Local Mode: NEVER accidentally create maps on normal chat!
      this.geminiBusy = false;
      this._runSafeKeylessAssistant(promptText, thinkingEl);
    }

    _runSafeKeylessAssistant(promptText, targetEl) {
      const txt = promptText.toLowerCase().trim();
      const setReply = (msg) => {
        if (targetEl) targetEl.innerHTML = `<strong>✨ Gemini AI:</strong> <span>${escHtml(msg)}</span>`;
        else this.appendAiChat('Gemini AI', msg, true);
      };

      const hasBuildVerb = /\b(yap|kur|oluştur|inşa|üret|ekle|yaz|koy|tasarla)\b/.test(txt);

      if (hasBuildVerb && /\b(script|localscript|modulescript|kod|asansör|ışınla|döndür|leaderstats)\b/.test(txt) && !/\b(stadyum|şehir|obby|parkur|kale)\b/.test(txt)) {
        if (/localscript/.test(txt)) {
          this.insertDataModelInstance('LocalScript', 'StarterPlayerScripts');
          setReply('StarterPlayerScripts içine yeni bir LocalScript ekledim ve kod editöründe açtım!');
          return;
        }
        if (/modulescript/.test(txt)) {
          this.insertDataModelInstance('ModuleScript', 'ReplicatedStorage');
          setReply('ReplicatedStorage içine yeni bir ModuleScript oluşturdum!');
          return;
        }
        if (/leaderstats/.test(txt)) {
          this.insertDataModelInstance('Script', 'ServerScriptService');
          setReply('ServerScriptService içine oyuncu katıldığında altın tablosu kuran Luau Script ekledim!');
          return;
        }
        let rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
        if (!rt) {
          this.spawnPrefabList([{ name: 'LuauPart', shape: 'Block', size: [6, 1.2, 6], color: '#3b82f6', material: 'Neon' }]);
          rt = this.engine.partRuntime.get(this.selectedId);
        }
        if (rt) {
          this.pushUndo();
          rt.data.script = /asansör/.test(txt) ? SCRIPT_SNIPPETS.elevator : /döndür/.test(txt) ? SCRIPT_SNIPPETS.spinner : SCRIPT_SNIPPETS.coinpad;
          this.refreshExplorer();
          this.openScriptEditor(rt.data.id);
          setReply(`"${rt.data.name}" parçasına gerçek Roblox Luau kodu yazdım!`);
          return;
        }
      }

      if (hasBuildVerb && /\b(gui|menü|buton|screengui)\b/.test(txt)) {
        this.addGuiElement('PresetMenu');
        setReply('StarterGui -> ScreenGui içine Frame, Buton ve LocalScript içeren etkileşimli Hızlı Menü ekledim!');
        return;
      }

      if (hasBuildVerb && /\b(futbol|stadyum|saha|şehir|gökdelen|obby|parkur|kale|ada)\b/.test(txt)) {
        const summary = this.aiGenerateWorldFromPrompt(promptText, true);
        setReply(summary);
        return;
      }

      // Default conversational answer — NEVER alters or wipes the user's scene!
      setReply('Selam! Gerçek Google Gemini 4 (gemini-4-hydrogen) ile sınırsız ve doğal Türkçe sohbet etmek için sağ üstteki "🔑 Anahtar" butonuna tıklayıp ücretsiz Google AI Studio API anahtarını yapıştırıp Kaydet\'e basabilirsin. Anahtarsız moddayken de benden açıkça "Stadyum kur", "Şehir yap", "GUI menüsü ekle" veya "Leaderstats script yaz" diyerek üretim isteyebilirsin — normal mesajlarda sahnene asla dokunmam!');
    }

    aiGenerateWorldFromPrompt(promptText, silentChat = false) {
      const txt = String(promptText || '').toLowerCase();
      this.pushUndo();
      this.ensureDataModelArrays();

      const isSnow = /kar|snow|buz|kış/.test(txt);
      const isDesert = /çöl|kum|piramit/.test(txt);
      const isNight = /gece|uzay|siber|neon/.test(txt);
      const isStadium = /futbol|stadyum|saha|maç|stadium/.test(txt);
      const isCity = /şehir|bina|gökdelen|cadde|city/.test(txt);
      const isObby = /obby|parkur/.test(txt);

      this.engine.worldData.meta.sky = isNight ? 'night' : isDesert ? 'sunset' : 'day';
      this.engine.worldData.meta.quests = [];
      this.engine.applySky(this.engine.worldData.meta.sky, this.engine.worldData.meta);

      this.engine.clearScene();
      this.engine.worldData.parts = [];
      this.engine.worldData.terrain = null;

      const addP = (ov) => {
        const pd = window.BloxPresets.makePart(Object.assign({ id: 'ai_' + Date.now() + '_' + Math.floor(Math.random() * 999999) }, ov));
        this.engine.worldData.parts.push(pd);
        this.engine.addPartToScene(pd);
      };

      let msg = '';
      if (isStadium) {
        addP({ name: 'FutbolCimi', position: [0, 0, 0], size: [110, 2, 160], color: '#15803d', material: 'Grass', locked: true });
        addP({ name: 'OrtaCizgi', position: [0, 1.05, 0], size: [106, 0.15, 1.2], color: '#ffffff', material: 'SmoothPlastic' });
        addP({ name: 'SpawnLocation', position: [0, 1.3, 0], size: [8, 0.4, 8], color: '#facc15', behavior: 'SpawnLocation' });
        for (const gz of [-74, 74]) {
          addP({ name: 'KaleSol', shape: 'Cylinder', position: [-10, 5, gz], size: [1, 8, 1], color: '#ffffff' });
          addP({ name: 'KaleSag', shape: 'Cylinder', position: [10, 5, gz], size: [1, 8, 1], color: '#ffffff' });
          addP({ name: 'KaleUst', position: [0, 9, gz], size: [21, 1, 1], color: '#ffffff' });
        }
        for (let step = 0; step < 4; step++) {
          addP({ name: `TribunBati_${step}`, position: [-60 - step * 5, 3 + step * 3, 0], size: [5, 4, 150], color: step % 2 === 0 ? '#dc2626' : '#facc15' });
          addP({ name: `TribunDogu_${step}`, position: [60 + step * 5, 3 + step * 3, 0], size: [5, 4, 150], color: step % 2 === 0 ? '#2563eb' : '#f8fafc' });
        }
        for (const [lx, lz] of [[-58, -78], [58, -78], [-58, 78], [58, 78]]) {
          addP({ name: 'ProjektorDirek', shape: 'Cylinder', position: [lx, 18, lz], size: [2, 34, 2], color: '#475569', material: 'Metal' });
          addP({ name: 'ProjektorIsik', position: [lx, 35, lz], size: [6, 3, 3], color: '#fef08a', material: 'Neon', pointLight: true });
        }
        addP({ name: 'StadyumKupasi', shape: 'Cylinder', position: [0, 4, -74], size: [3.2, 5.5, 3.2], color: '#fde047', material: 'Neon', behavior: 'Victory' });
        msg = '⚽ 3D Futbol Stadyumu sahneye kuruldu!';
      } else if (isCity) {
        addP({ name: 'SehirZemini', position: [0, 0, 0], size: [260, 2, 260], color: '#334155', material: 'Plastic', locked: true });
        addP({ name: 'AnaCadde', position: [0, 1.05, 0], size: [26, 0.2, 240], color: '#0f172a', material: 'SmoothPlastic' });
        addP({ name: 'YolSeridi', position: [0, 1.15, 0], size: [1.2, 0.15, 220], color: '#facc15', material: 'Neon' });
        addP({ name: 'SpawnLocation', position: [-18, 1.35, 35], size: [8, 0.5, 8], color: '#3b82f6', behavior: 'SpawnLocation' });
        const bCols = ['#1e40af', '#0f766e', '#4338ca', '#b91c1c', '#475569', '#0369a1'];
        for (let i = 0; i < 8; i++) {
          const z = -90 + i * 26, hL = 22 + (i % 3) * 14, hR = 26 + ((i + 1) % 3) * 12;
          addP({ name: `Gokdelen_Sol_${i}`, position: [-34, hL / 2 + 1, z], size: [22, hL, 18], color: bCols[i % bCols.length], material: 'Glass' });
          addP({ name: `Gokdelen_Sag_${i}`, position: [34, hR / 2 + 1, z], size: [22, hR, 18], color: bCols[(i + 2) % bCols.length], material: 'Brick' });
        }
        addP({ name: 'VehicleSeat_1', position: [-5, 2.5, 25], size: [5.5, 2.4, 9.5], color: '#ef4444', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 65, turnSpeed: 2.4 } });
        addP({ name: 'VehicleSeat_2', position: [6, 2.5, 25], size: [5.5, 2.4, 9.5], color: '#3b82f6', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 65, turnSpeed: 2.4 } });
        addP({ name: 'SehirKupasi', shape: 'Cylinder', position: [0, 4.5, -102], size: [3.8, 6, 3.8], color: '#fde047', material: 'Neon', behavior: 'Victory' });
        msg = '🏙️ Modern 3D Şehir ve sürülebilir araçlar sahneye kuruldu!';
      } else if (isObby) {
        addP({ name: 'BaslangicAdasi', position: [0, 0, 0], size: [28, 2, 28], color: '#1e293b', locked: true });
        addP({ name: 'SpawnLocation', position: [0, 1.35, 6], size: [7, 0.5, 7], color: '#10b981', behavior: 'SpawnLocation' });
        for (let i = 0; i < 10; i++) {
          const z = -18 - i * 11, x = Math.sin(i * 0.9) * 8, y = 2 + i * 2.2;
          addP({ name: `Stage_${i + 1}`, position: [x, y, z], size: [7, 1.2, 7], color: i % 2 === 0 ? '#3b82f6' : '#10b981', material: 'Plastic' });
          if (i % 3 === 1) addP({ name: `KillBrick_${i}`, position: [x, y + 0.9, z], size: [7.2, 0.5, 1.4], color: '#ff2a00', material: 'Neon', behavior: 'Kill' });
        }
        addP({ name: 'ZaferAdasi', position: [0, 24, -134], size: [24, 2, 24], color: '#0284c7' });
        addP({ name: 'Checkpoint_Final', position: [0, 25.3, -126], size: [6, 0.5, 6], color: '#10b981', material: 'Neon', behavior: 'Checkpoint', params: { stage: 2 } });
        addP({ name: 'ObbyKupasi', shape: 'Cylinder', position: [0, 28, -136], size: [3.8, 6.2, 3.8], color: '#fde047', material: 'Neon', behavior: 'Victory' });
        msg = '🏃 10 Aşamalı Gökyüzü Obby Parkuru sahneye üretildi!';
      } else {
        const biome = isSnow ? 'snow' : isDesert ? 'desert' : isNight ? 'volcanic' : 'grass';
        this.generateTerrain(biome);
        addP({ name: 'MeydanZemin', position: [0, 1.2, 16], size: [16, 1, 16], color: '#334155', material: 'Brick' });
        addP({ name: 'SpawnLocation', position: [0, 1.9, 16], size: [8, 0.6, 8], color: '#64748b', behavior: 'SpawnLocation' });
        addP({ name: 'AnaKaleGovde', position: [0, 9, -38], size: [26, 16, 20], color: isSnow ? '#cbd5e1' : '#64748b', material: 'Brick' });
        addP({ name: 'KaleKuleSol', shape: 'Cylinder', position: [-14, 12, -28], size: [7, 22, 7], color: '#475569', material: 'Brick' });
        addP({ name: 'KaleKuleSag', shape: 'Cylinder', position: [14, 12, -28], size: [7, 22, 7], color: '#475569', material: 'Brick' });
        addP({ name: 'KaleKupasi', shape: 'Cylinder', position: [0, 20, -38], size: [3.6, 6, 3.6], color: '#fde047', material: 'Neon', behavior: 'Victory' });
        msg = `🏰 3D ${biome} arazisi ve Kale sahneye kuruldu!`;
      }

      if (!silentChat) this.appendAiChat('Gemini AI', msg, true);
      this.refreshExplorer();
      this.selectPart('__workspace__');
      window.SFX?.victory();
      return msg;
    }

    aiLintAndOptimizeScene() {
      if (!this.engine.worldData) return;
      let scriptErrors = 0, scriptsChecked = 0, optimizedCount = 0;
      const seenSignatures = new Set();

      this.engine.worldData.parts = this.engine.worldData.parts.filter(p => {
        const sig = `${p.shape}_${p.position.join(',')}_${p.size.join(',')}_${p.behavior}`;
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
            const js = window.RobloxVM ? window.RobloxVM.transpileLuauToJs(p.script) : p.script;
            new Function(`"use strict"; return (async () => {\n${js}\n});`);
          } catch (err) {
            scriptErrors++;
            this.appendAiChat('Gemini AI', `❌ "${p.name}" Luau sözdizimi hatası: ${err.message}`, true);
          }
        }
        return true;
      });

      for (const sc of (this.engine.worldData.scripts || [])) {
        scriptsChecked++;
        try {
          const js = window.RobloxVM ? window.RobloxVM.transpileLuauToJs(sc.source) : sc.source;
          new Function(`"use strict"; return (async () => {\n${js}\n});`);
        } catch (err) {
          scriptErrors++;
          this.appendAiChat('Gemini AI', `❌ "${sc.name}" (${sc.className}) hatası: ${err.message}`, true);
        }
      }

      this.refreshExplorer();
      if (scriptErrors === 0) {
        this.appendAiChat('Gemini AI', `✅ Sahne denetlendi: ${scriptsChecked} Luau betikte 0 hata, ${optimizedCount} üst üste binen parça temizlendi!`, true);
        window.SFX?.checkpoint();
      }
    }

    aiRunAutomatedBotTest() {
      if (!this.engine.worldData) return;
      if (!this.engine.worldData.parts.some(p => p.behavior === 'SpawnLocation')) {
        this.spawnPrefabList([{ name: 'SpawnLocation', shape: 'Block', size: [8, 0.8, 8], color: '#64748b', behavior: 'SpawnLocation' }]);
      }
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

    exportRbxlxPlace() {
      if (!this.engine.worldData || !window.RbxImport?.exportRbxlx) return;
      const xml = window.RbxImport.exportRbxlx(this.engine.worldData);
      const safeName = (this.engine.worldData.meta?.title || 'LahmacunPlace').replace(/[^a-zA-Z0-9_-]/g, '_') + '.rbxlx';
      if (window.HostBridge?.isNative) {
        window.HostBridge.send('saveFileDialog', { defaultName: safeName, json: xml });
      } else {
        const blob = new Blob([xml], { type: 'application/xml' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = safeName;
        a.click();
      }
      this.engine.log(`📥 Roblox Studio uyumlu "${safeName}" dışa aktarıldı!`, 'success');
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
          } else if (target === 'ai') {
            document.getElementById('studio-ai-dock')?.classList.remove('hidden');
          }
        };
      });

      document.querySelectorAll('[data-insert-script]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.insertDataModelInstance(btn.getAttribute('data-insert-script'), btn.getAttribute('data-target-svc') || 'ServerScriptService');
        });
      });

      document.getElementById('btn-studio-export-rbxlx')?.addEventListener('click', () => this.exportRbxlxPlace());

      document.querySelectorAll('[data-add-gui]').forEach(btn => {
        btn.addEventListener('click', () => this.addGuiElement(btn.getAttribute('data-add-gui')));
      });
      document.getElementById('btn-toggle-gui-canvas')?.addEventListener('click', () => {
        this.guiEditOverlayVisible = !this.guiEditOverlayVisible;
        this.renderGuiStudioCanvas();
      });
      document.getElementById('btn-top-toggle-gui')?.addEventListener('click', () => {
        this.guiEditOverlayVisible = !this.guiEditOverlayVisible;
        this.renderGuiStudioCanvas();
      });
      document.querySelectorAll('.btn-studio-group-trigger').forEach(b => b.addEventListener('click', () => this.groupSelectedIntoModel()));
      document.querySelectorAll('.btn-studio-ungroup-trigger').forEach(b => b.addEventListener('click', () => this.ungroupSelectedModel()));
      document.querySelectorAll('.btn-studio-folder-trigger').forEach(b => b.addEventListener('click', () => this.createFolderContainer()));

      document.getElementById('btn-ter-gen')?.addEventListener('click', () => {
        this.generateTerrain(document.getElementById('ter-biome-select')?.value || 'grass');
      });
      document.getElementById('btn-ter-clear')?.addEventListener('click', () => this.clearTerrain());
      document.querySelectorAll('[data-ter-brush]').forEach(btn => {
        btn.onclick = () => {
          const b = btn.getAttribute('data-ter-brush');
          this.terrainBrush = this.terrainBrush === b ? null : b;
          document.querySelectorAll('[data-ter-brush]').forEach(el => el.classList.toggle('active', el.getAttribute('data-ter-brush') === this.terrainBrush));
          if (this.terrainBrush) { this.gizmo.detach(); this.gizmo.visible = false; }
        };
      });
      document.getElementById('ter-biome-select')?.addEventListener('change', (e) => {
        if (this.engine.worldData?.terrain) {
          this.engine.worldData.terrain.biome = e.target.value;
          this.engine.buildOrUpdateTerrain(this.engine.worldData.terrain);
        }
      });

      // Gemini 4 Key, Paste, Model Reset & Live Connection Test!
      document.getElementById('gemini-model-select')?.addEventListener('change', () => {
        this.geminiPreviousInteractionId = null;
      });
      document.getElementById('btn-toggle-gemini-key')?.addEventListener('click', () => {
        const bar = document.getElementById('gemini-key-bar');
        bar?.classList.toggle('hidden');
        const inp = document.getElementById('gemini-api-key-input');
        if (inp) { inp.value = this._getLocalGeminiKey(); inp.focus(); }
      });
      document.getElementById('btn-paste-gemini-key')?.addEventListener('click', async () => {
        try {
          const clip = await navigator.clipboard.readText();
          const inp = document.getElementById('gemini-api-key-input');
          if (inp && clip) inp.value = clip.replace(/["'\s]/g, '');
        } catch (_) {}
      });
      document.getElementById('btn-save-gemini-key')?.addEventListener('click', async () => {
        const rawVal = document.getElementById('gemini-api-key-input')?.value || '';
        const val = rawVal.replace(/["'\s]/g, '');
        this.geminiPreviousInteractionId = null;
        try {
          if (val) localStorage.setItem('lahmacun_gemini_key_v5', val);
          else localStorage.removeItem('lahmacun_gemini_key_v5');
        } catch (_) {}
        document.getElementById('gemini-key-bar')?.classList.add('hidden');
        this._refreshGeminiBadge();
        window.SFX?.buy();

        if (!val) {
          this.appendAiChat('Gemini AI', 'API anahtarı kaldırıldı.', true);
          return;
        }

        const testEl = this.appendAiChat('Gemini AI', '🔑 API anahtarı kaydedildi, gerçek Google Gemini 4 bağlantısı doğrulanıyor...', true);
        try {
          const pingReply = await this._callRealGeminiApi(
            'Merhaba! LahmacunStudio içinden bağlandım, bana tek bir kısa cümleyle Türkçe selam ver.',
            'Sen LahmacunStudio içindeki Google Gemini 4 yapay zekâ asistanısın. Sadece tek cümlelik samimi Türkçe selam ver, hiçbir etiket ekleme.'
          );
          if (testEl) {
            testEl.innerHTML = `<strong>✨ Gemini AI:</strong> <span style="color:#6ee7b7">✅ Bağlantı Başarılı!</span> <span>${escHtml(pingReply || 'Merhaba! Gerçek Gemini 4 hazır!')}</span>`;
          }
        } catch (err) {
          if (testEl) {
            testEl.innerHTML = `<strong>✨ Gemini AI:</strong> <span style="color:#fca5a5">❌ API Anahtarı Doğrulanamadı: ${escHtml(err.message)}</span>`;
          }
        }
      });
      document.getElementById('btn-clear-gemini-chat')?.addEventListener('click', () => {
        this.geminiPreviousInteractionId = null;
        const box = document.getElementById('studio-ai-messages');
        if (box) box.innerHTML = `<div class="ai-msg bot"><strong>✨ Gemini AI:</strong> Yeni sohbet başlatıldı! Benimle konuşabilir veya sahneye harita, GUI ve Luau Script ürettirebilirsin.</div>`;
      });

      const triggerDockAi = () => {
        const inp = document.getElementById('studio-ai-dock-input');
        if (inp && inp.value.trim()) {
          const val = inp.value;
          inp.value = '';
          this.runSmartAiCommand(val);
        }
      };
      document.getElementById('btn-ai-dock-send')?.addEventListener('click', triggerDockAi);
      document.getElementById('studio-ai-dock-input')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); triggerDockAi(); }
      });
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
        const inp = document.getElementById('ai-world-prompt');
        if (inp?.value.trim()) { const v = inp.value; inp.value = ''; this.runSmartAiCommand(v); }
      });
      document.getElementById('ai-world-prompt')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.repeat) {
          e.preventDefault();
          const v = e.target.value; e.target.value = '';
          this.runSmartAiCommand(v);
        }
      });
      document.getElementById('btn-ai-add-npc')?.addEventListener('click', () => {
        this.spawnPrefabList([{
          name: 'DialogNPC', shape: 'Block', size: [2.5, 5, 2.5], color: '#0d69ac', behavior: 'QuestNPC',
          params: { name: 'Rehber NPC', rigType: 'R6', torsoColor: '#0d69ac', dialogText: 'Hoş geldin!' }
        }]);
      });
      document.getElementById('btn-ai-debug')?.addEventListener('click', () => this.aiLintAndOptimizeScene());
      document.getElementById('btn-ai-bottest')?.addEventListener('click', () => this.aiRunAutomatedBotTest());

      document.getElementById('btn-open-anim-editor')?.addEventListener('click', () => document.getElementById('anim-editor-modal')?.classList.remove('hidden'));
      document.getElementById('btn-close-anim-editor')?.addEventListener('click', () => document.getElementById('anim-editor-modal')?.classList.add('hidden'));
      document.getElementById('btn-open-sound-editor')?.addEventListener('click', () => document.getElementById('sound-editor-modal')?.classList.remove('hidden'));
      document.getElementById('btn-close-sound-editor')?.addEventListener('click', () => document.getElementById('sound-editor-modal')?.classList.add('hidden'));
      document.getElementById('btn-test-synth')?.addEventListener('click', () => {
        window.SFX?.tone(
          Number(document.getElementById('snd-f1').value) || 440,
          Number(document.getElementById('snd-f2').value) || 880,
          Number(document.getElementById('snd-dur').value) || 0.25,
          document.getElementById('snd-wave').value,
          0.24
        );
      });
      document.getElementById('btn-attach-synth')?.addEventListener('click', () => {
        const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
        if (!rt) return;
        rt.data.customSound = {
          wave: document.getElementById('snd-wave').value,
          freq: Number(document.getElementById('snd-f1').value) || 440,
          endFreq: Number(document.getElementById('snd-f2').value) || 880,
          duration: Number(document.getElementById('snd-dur').value) || 0.25
        };
        document.getElementById('sound-editor-modal')?.classList.add('hidden');
      });

      document.getElementById('btn-open-api-docs')?.addEventListener('click', () => document.getElementById('api-docs-modal')?.classList.remove('hidden'));
      document.getElementById('btn-close-api-docs')?.addEventListener('click', () => document.getElementById('api-docs-modal')?.classList.add('hidden'));

      document.querySelectorAll('[data-spawn-rig]').forEach(btn => {
        btn.onclick = () => {
          const kind = btn.getAttribute('data-spawn-rig');
          if (kind === 'r6') this.spawnPrefabList([{ name: 'R6_Dummy', shape: 'Block', size: [2.5, 5, 2.5], color: '#0d69ac', behavior: 'Dummy', params: { name: 'R6 Karakter', rigType: 'R6', torsoColor: '#0d69ac' } }]);
          else if (kind === 'quest') this.spawnPrefabList([{ name: 'DialogNPC', shape: 'Block', size: [2.5, 5, 2.5], color: '#059669', behavior: 'QuestNPC', params: { name: 'Rehber Usta', rigType: 'R6', torsoColor: '#059669', dialogText: 'Hoş geldin!' } }]);
          else if (kind === 'guard') this.spawnPrefabList([{ name: 'GuardNPC', shape: 'Block', size: [2.5, 5, 2.5], color: '#dc2626', behavior: 'NPC', params: { name: 'Muhafız', rigType: 'R6', hp: 100, speed: 13, torsoColor: '#dc2626' } }]);
          else if (kind === 'vehicle') this.spawnPrefabList([{ name: 'VehicleSeat', shape: 'Block', size: [5.5, 2.4, 9.5], color: '#ef4444', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 58, turnSpeed: 2.3 } }]);
        };
      });

      document.querySelectorAll('[data-insert-shape]').forEach(btn => {
        btn.onclick = () => {
          const sh = btn.getAttribute('data-insert-shape');
          if (sh === 'Spawn') this.spawnPrefabList([{ name: 'SpawnLocation', shape: 'Block', size: [12, 1, 12], color: '#a3a2a5', behavior: 'SpawnLocation' }]);
          else this.spawnPrefabList([{ name: sh, shape: sh, size: sh === 'Wedge' ? [6, 4, 8] : [4, 1.2, 2], color: '#a3a2a5', material: 'Plastic' }]);
        };
      });

      document.getElementById('studio-rotsnap-select')?.addEventListener('change', (e) => {
        this.snapRotDeg = parseFloat(e.target.value) || 0;
        this.gizmo.setRotationSnap(this.snapRotDeg > 0 ? THREE.MathUtils.degToRad(this.snapRotDeg) : null);
      });
      document.getElementById('btn-studio-anchor')?.addEventListener('click', () => {
        const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
        if (rt) { rt.data.anchored = rt.data.anchored === false; this.renderProperties(); }
      });
      document.getElementById('btn-studio-lock')?.addEventListener('click', () => {
        const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
        if (rt) { rt.data.locked = !rt.data.locked; this.refreshExplorer(); this.renderProperties(); }
      });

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

      const ta = document.getElementById('script-textarea');
      ta?.addEventListener('input', () => {
        this._updateIdeLineNumbers();
        this._saveCurrentTabTextarea(ta.value);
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

      const cmdIn = document.getElementById('studio-cmd-input');
      cmdIn?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const code = cmdIn.value.trim();
          cmdIn.value = '';
          if (!code) return;
          this.engine.log(`> ${code}`, 'info');
          try {
            if (/\b(localStorage|sessionStorage|fetch|XMLHttpRequest|WebSocket|HostBridge|LahmacunAuth)\b/.test(code)) {
              throw new Error('Güvenlik duvarı: İzin verilmeyen erişim.');
            }
            const js = window.RobloxVM ? window.RobloxVM.transpileLuauToJs(code) : code;
            const fn = new Function('world', 'workspace', 'print', `"use strict";\n${js}`);
            const res = fn(this.engine.worldData, this.engine.worldData, (...a) => this.engine.log(a.join(' '), 'print'));
            if (res !== undefined) this.engine.log(String(res), 'success');
          } catch (err) {
            this.engine.log(`Hata: ${err.message}`, 'err');
          }
        }
      });

      this.renderToolbox();
    }

    _saveCurrentTabTextarea(val) {
      if (this.activeDocTab === '__scene__') return;
      const info = this.openScriptTabs.get(this.activeDocTab);
      if (!info) return;
      if (info.kind === 'part') {
        const rt = this.engine.partRuntime.get(info.targetId);
        if (rt) rt.data.script = val;
      } else if (info.kind === 'standalone') {
        const sc = (this.engine.worldData?.scripts || []).find(s => s.id === info.targetId);
        if (sc) sc.source = val;
      } else if (info.kind === 'gui') {
        const g = (this.engine.worldData?.meta?.starterGui || []).find(x => x.id === info.targetId);
        if (g) g.localScript = val;
      }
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
      sceneTab.innerHTML = `<span>🌍 ${escHtml(this.engine.worldData?.meta?.title || 'Place1')} (3D)</span>`;
      sceneTab.onclick = () => this.switchDocTab('__scene__');
      bar.appendChild(sceneTab);

      for (const [tabKey, info] of this.openScriptTabs.entries()) {
        const badgeIcon = info.className === 'LocalScript' ? '⚡' : info.className === 'ModuleScript' ? '📦' : '📜';
        const tab = document.createElement('div');
        tab.className = 'doc-tab' + (this.activeDocTab === tabKey ? ' active' : '');
        tab.innerHTML = `<span>${badgeIcon} ${escHtml(info.title)} (${escHtml(info.className)})</span><span class="close-x" style="opacity:0.7;padding:0 3px">×</span>`;
        tab.onclick = (e) => {
          if (e.target.classList.contains('close-x')) {
            this.openScriptTabs.delete(tabKey);
            if (this.activeDocTab === tabKey) this.switchDocTab('__scene__');
            else this.renderDocTabs();
          } else this.switchDocTab(tabKey);
        };
        bar.appendChild(tab);
      }
    }

    switchDocTab(tabKey) {
      this.activeDocTab = tabKey;
      const idePane = document.getElementById('studio-script-ide');
      if (tabKey === '__scene__') {
        idePane?.classList.add('hidden');
        this.refreshExplorer();
        this.renderProperties();
      } else {
        const info = this.openScriptTabs.get(tabKey);
        if (info) {
          idePane?.classList.remove('hidden');
          document.getElementById('ide-script-title').textContent = `${info.title} [${info.className}]`;
          const ta = document.getElementById('script-textarea');
          let src = '';
          if (info.kind === 'part') {
            const rt = this.engine.partRuntime.get(info.targetId);
            src = rt?.data?.script || `-- ${info.title} Luau Script\nlocal part = script.Parent\npart.Touched:Connect(function(hit)\n  print(part.Name .. " dokunuldu!")\nend)\n`;
          } else if (info.kind === 'standalone') {
            const sc = (this.engine.worldData?.scripts || []).find(s => s.id === info.targetId);
            src = sc?.source || '';
          } else if (info.kind === 'gui') {
            const g = (this.engine.worldData?.meta?.starterGui || []).find(x => x.id === info.targetId);
            src = g?.localScript || SCRIPT_SNIPPETS.localgui;
          }
          ta.value = src;
          this._updateIdeLineNumbers();
        }
      }
      this.renderDocTabs();
    }

    openScriptEditor(partIdOverride = null) {
      const pid = partIdOverride || this.selectedId;
      const rt = pid ? this.engine.partRuntime.get(pid) : null;
      if (!rt) return;
      const tabKey = 'part:' + pid;
      this.openScriptTabs.set(tabKey, {
        title: rt.data.scriptName || rt.data.name,
        kind: 'part',
        targetId: pid,
        className: rt.data.scriptClass || 'Script'
      });
      this.switchDocTab(tabKey);
    }

    openStandaloneScriptEditor(scrId) {
      const sc = (this.engine.worldData?.scripts || []).find(s => s.id === scrId);
      if (!sc) return;
      const tabKey = 'scr:' + scrId;
      this.openScriptTabs.set(tabKey, {
        title: sc.name,
        kind: 'standalone',
        targetId: scrId,
        className: sc.className || 'Script'
      });
      this.switchDocTab(tabKey);
    }

    openGuiLocalScriptEditor(guiId) {
      const g = (this.engine.worldData?.meta?.starterGui || []).find(x => x.id === guiId);
      if (!g) return;
      const tabKey = 'gui:' + guiId;
      this.openScriptTabs.set(tabKey, {
        title: `${g.name}.LocalScript`,
        kind: 'gui',
        targetId: guiId,
        className: 'LocalScript'
      });
      this.switchDocTab(tabKey);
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
      allItems.filter(it => (this.toolboxCategory === 'all' || it.cat === this.toolboxCategory) && (!q || it.label.toLowerCase().includes(q)))
        .forEach(item => {
          const card = document.createElement('div');
          card.className = 'toolbox-item';
          card.innerHTML = `<span class="icon">${escHtml(item.icon)}</span><span>${escHtml(item.label)}</span>`;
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
        for (const rt of this.engine.partRuntime.values()) {
          if (!rt.data.locked) meshes.push(rt.mesh);
        }
        const hits = ray.intersectObjects(meshes, true);
        if (hits.length > 0) {
          let obj = hits[0].object;
          while (obj && !obj.userData.partId) obj = obj.parent;
          if (obj?.userData?.partId) { this.selectPart(obj.userData.partId, e.shiftKey); return; }
        }
        if (!e.shiftKey) this.selectPart('__workspace__');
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

      window.addEventListener('keyup', (e) => {
        if (!e.ctrlKey && !e.metaKey) this.ctrlHeld = false;
      });
      window.addEventListener('blur', () => { this.ctrlHeld = false; });

      window.addEventListener('keydown', (e) => {
        this.ctrlHeld = !!(e.ctrlKey || e.metaKey);
        if (!this.active) return;
        const typing = document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
        if (e.code === 'F5') { e.preventDefault(); if (e.shiftKey || this.playtesting) this.stopPlaytest(); else this.startPlaytest(false); return; }
        if (e.code === 'F6' && !this.playtesting) { e.preventDefault(); this.startPlaytest(true); return; }
        if (this.playtesting || typing || this.activeDocTab !== '__scene__') return;

        if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') { e.preventDefault(); this.engine._clearMovementKeys?.(); this.undo(); }
        else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyY') { e.preventDefault(); this.engine._clearMovementKeys?.(); this.redo(); }
        else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyD') { e.preventDefault(); this.engine._clearMovementKeys?.(); this.duplicateSelected(); }
        else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'KeyG') { e.preventDefault(); this.engine._clearMovementKeys?.(); this.createFolderContainer(); }
        else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyG') { e.preventDefault(); this.engine._clearMovementKeys?.(); this.groupSelectedIntoModel(); }
        else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyU') { e.preventDefault(); this.engine._clearMovementKeys?.(); this.ungroupSelectedModel(); }
        else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyA') {
          e.preventDefault();
          this.engine._clearMovementKeys?.();
          const allIds = (this.engine.worldData?.parts || []).filter(p => !p.locked).map(p => p.id);
          if (allIds.length > 0) {
            this.selectedIds = new Set(allIds);
            this.selectPart(allIds[0], false, true);
            this.engine.toast(`✨ ${allIds.length} parça seçildi!`);
          }
        }
        else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyC') {
          this.engine._clearMovementKeys?.();
          const ids = [...this.selectedIds].filter(id => this.engine.partRuntime.has(id));
          this.clipboardPart = ids.map(id => JSON.parse(JSON.stringify(this.engine.partRuntime.get(id).data)));
        } else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyV') {
          this.engine._clearMovementKeys?.();
          if (Array.isArray(this.clipboardPart) && this.clipboardPart.length > 0) {
            const clones = this.clipboardPart.map(p => { const c = JSON.parse(JSON.stringify(p)); delete c.id; return c; });
            this.spawnPrefabList(clones);
          } else if (this.clipboardPart) {
            const clone = JSON.parse(JSON.stringify(this.clipboardPart));
            delete clone.id;
            this.spawnPrefabList([clone]);
          }
        }
        else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') { e.preventDefault(); this.engine._clearMovementKeys?.(); this.saveProject(); }
        else if (!e.ctrlKey && !e.metaKey && (e.code === 'Delete' || e.code === 'Backspace')) { e.preventDefault(); this.deleteSelected(); }
        else if (!e.ctrlKey && !e.metaKey && e.code === 'KeyF') { this.focusSelected(); }
        else if (!e.ctrlKey && !e.metaKey && e.code === 'Digit1') { this.setToolMode('select'); }
        else if (!e.ctrlKey && !e.metaKey && e.code === 'Digit2') { this.setToolMode('translate'); }
        else if (!e.ctrlKey && !e.metaKey && e.code === 'Digit3') { this.setToolMode('rotate'); }
        else if (!e.ctrlKey && !e.metaKey && e.code === 'Digit4') { this.setToolMode('scale'); }
      });
    }

    _getCamForward() {
      return new THREE.Vector3(-Math.sin(this.camYaw) * Math.cos(this.camPitch), Math.sin(this.camPitch), -Math.cos(this.camYaw) * Math.cos(this.camPitch)).normalize();
    }

    openWorld(worldJson) {
      document.title = 'LahmacunStudio';
      window.LahmacunAuth?.sendWs({ type: 'leave_room' });
      window.LahmacunOnline?.leaveRoom();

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
      this.ensureDataModelArrays();
      // Keep 3D viewport unobstructed on world open; user can toggle ScreenGui overlay anytime!
      this.guiEditOverlayVisible = false;
      this.selectedIds.clear();
      this.collapsedContainers.clear();
      this._clearMultiSelectionBoxes();
      this.gridHelper.visible = true;
      this.gizmo.enabled = true;

      // Center camera near SpawnLocation if available!
      const sp = (this.engine.worldData.parts || []).find(p => p.behavior === 'SpawnLocation');
      if (sp) {
        this.camPos.set(sp.position[0], sp.position[1] + 22, sp.position[2] + 40);
      } else {
        this.camPos.set(0, 24, 46);
      }
      this.camYaw = 0; this.camPitch = -0.38;

      this.engine.customFrameHook = (dt) => this._updateStudioFrame(dt);
      this.setToolMode(this.toolMode);
      this.selectPart('__workspace__');
      this.refreshExplorer();
      this.renderGuiStudioCanvas();
      this.renderDocTabs();
      this._refreshGeminiBadge();
      this.engine.log(`🛠️ LahmacunStudio Hazır: "${this.engine.worldData.meta.title}" (${this.engine.worldData.parts.length} Parça, ${this.engine.worldData.meta.starterGui.length} GUI, ${this.engine.worldData.scripts.length} Script)`, 'success');
    }

    closeStudio() {
      if (this.playtesting) this.stopPlaytest();
      if ((window.__BOOT_CONFIG__ || {}).mode !== 'studio') document.title = 'LahmacunBlox';
      this.active = false;
      this._clearMultiSelectionBoxes();
      this.gizmo.detach(); this.gizmo.visible = false; this.gizmo.enabled = false;
      this.gridHelper.visible = false; this.selectionBox.visible = false;
      this.engine.customFrameHook = null;
      document.getElementById('studio-gui-canvas')?.classList.add('hidden');
      document.getElementById('studio-ui')?.classList.add('hidden');
    }

    _updateStudioFrame(dt) {
      if (this.playtesting || this.activeDocTab !== '__scene__') return;
      const typing = document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
      if (!typing && !this.ctrlHeld && !this.engine.keys['ControlLeft'] && !this.engine.keys['ControlRight']) {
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
      for (const h of this.multiSelectionHelpers) h.update();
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
      this.ensureDataModelArrays();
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
        lastId = pData.id;
      });
      this.refreshExplorer();
      if (lastId) this.selectPart(lastId);
      window.SFX?.click();
    }

    duplicateSelected() {
      const partIds = [...this.selectedIds].filter(id => this.engine.partRuntime.has(id));
      if (partIds.length === 0) {
        const single = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
        if (single) partIds.push(single.data.id);
      }
      if (partIds.length === 0) return;
      this.pushUndo();
      const newIds = [];
      for (const pid of partIds) {
        const rt = this.engine.partRuntime.get(pid);
        if (!rt) continue;
        const copy = JSON.parse(JSON.stringify(rt.data));
        copy.id = 'p_' + Date.now() + '_' + Math.floor(Math.random() * 99999);
        copy.position[1] += Math.max(0.5, copy.size[1]);
        this.engine.worldData.parts.push(copy);
        this.engine.addPartToScene(copy);
        newIds.push(copy.id);
      }
      this.refreshExplorer();
      if (newIds.length > 0) {
        this.selectedIds = new Set(newIds);
        this.selectPart(newIds[0], false, true);
      }
      window.SFX?.click();
    }

    deleteSelected() {
      const sid = String(this.selectedId || '');
      if (sid.startsWith('cnt_')) {
        this.pushUndo();
        const descPartIds = this._getDescendantPartIdsOfContainer(sid);
        for (const pid of descPartIds) {
          this.openScriptTabs.delete('part:' + pid);
          this.engine.removePart(pid);
        }
        const toDrop = new Set([sid]);
        let changed = true;
        while (changed) {
          changed = false;
          for (const c of (this.engine.worldData.containers || [])) {
            if (c.parentId && toDrop.has(c.parentId) && !toDrop.has(c.id)) {
              toDrop.add(c.id);
              changed = true;
            }
          }
        }
        this.engine.worldData.containers = (this.engine.worldData.containers || []).filter(c => !toDrop.has(c.id));
        this.selectedIds.clear();
        this._clearMultiSelectionBoxes();
        this.gizmo.detach(); this.gizmo.visible = false; this.selectionBox.visible = false;
        this.selectedId = '__workspace__';
        this.refreshExplorer(); this.renderProperties(); this.renderDocTabs();
        window.SFX?.oof();
        return;
      }
      if (sid.startsWith('scr_')) {
        this.pushUndo();
        this.openScriptTabs.delete('scr:' + sid);
        this.engine.worldData.scripts = (this.engine.worldData.scripts || []).filter(s => s.id !== sid);
        this.selectedId = '__serverscriptservice__';
        this.refreshExplorer(); this.renderProperties(); this.renderDocTabs();
        window.SFX?.oof();
        return;
      }
      if (sid.startsWith('rem_')) {
        this.pushUndo();
        this.engine.worldData.remotes = (this.engine.worldData.remotes || []).filter(r => r.id !== sid);
        this.selectedId = '__replicatedstorage__';
        this.refreshExplorer(); this.renderProperties();
        window.SFX?.oof();
        return;
      }
      if (sid.startsWith('gui_')) {
        this.pushUndo();
        this.openScriptTabs.delete('gui:' + sid);
        const list = this.ensureStarterGuiArray();
        this.engine.worldData.meta.starterGui = list.filter(g => g.id !== sid && g.parentId !== sid);
        this.selectedId = '__startergui__';
        this.refreshExplorer();
        this.renderGuiStudioCanvas();
        this.renderProperties();
        this.renderDocTabs();
        window.SFX?.oof();
        return;
      }
      const partIds = [...this.selectedIds].filter(id => this.engine.partRuntime.has(id));
      if (partIds.length === 0 && this.engine.partRuntime.has(sid)) partIds.push(sid);
      if (partIds.length === 0) return;
      this.pushUndo();
      this.gizmo.detach(); this.gizmo.visible = false; this.selectionBox.visible = false;
      this._clearMultiSelectionBoxes();
      for (const pid of partIds) {
        this.openScriptTabs.delete('part:' + pid);
        this.engine.removePart(pid);
      }
      this.selectedIds.clear();
      this.selectedId = '__workspace__';
      this.refreshExplorer(); this.renderProperties(); this.renderDocTabs();
      window.SFX?.oof();
    }

    focusSelected() {
      const pid = this.engine.partRuntime.has(this.selectedId) ? this.selectedId : [...this.selectedIds][0];
      const rt = pid ? this.engine.partRuntime.get(pid) : null;
      if (!rt) return;
      const dist = Math.max(12, Math.hypot(...rt.data.size) * 1.6);
      this.camPos.copy(rt.mesh.position).addScaledVector(this._getCamForward(), -dist);
    }

    _clearMultiSelectionBoxes() {
      for (const h of this.multiSelectionHelpers) this.engine.scene.remove(h);
      this.multiSelectionHelpers = [];
    }

    _rebuildMultiSelectionBoxes(primaryId) {
      this._clearMultiSelectionBoxes();
      for (const pid of this.selectedIds) {
        if (pid === primaryId) continue;
        const rt = this.engine.partRuntime.get(pid);
        if (rt) {
          const bh = new THREE.BoxHelper(rt.mesh, 0x34d399);
          this.engine.scene.add(bh);
          this.multiSelectionHelpers.push(bh);
        }
      }
    }

    selectPart(id, additive = false, preserveSet = false) {
      const sid = String(id || '');
      const isPart = sid && this.engine.partRuntime.has(sid);

      if (additive && isPart) {
        if (this.selectedIds.has(sid)) {
          this.selectedIds.delete(sid);
          const nextPrimary = [...this.selectedIds][0] || '__workspace__';
          this.selectedId = nextPrimary;
        } else {
          this.selectedIds.add(sid);
          this.selectedId = sid;
        }
      } else if (sid.startsWith('cnt_')) {
        this.selectedId = sid;
        const desc = this._getDescendantPartIdsOfContainer(sid);
        this.selectedIds = new Set(desc);
      } else {
        this.selectedId = sid;
        if (!preserveSet) {
          this.selectedIds = isPart ? new Set([sid]) : new Set();
        }
      }

      const primaryPartId = this.engine.partRuntime.has(this.selectedId) ? this.selectedId : [...this.selectedIds][0];
      const rt = primaryPartId ? this.engine.partRuntime.get(primaryPartId) : null;

      if (rt) {
        this.selectionBox.setFromObject(rt.mesh);
        this.selectionBox.visible = true;
        this._rebuildMultiSelectionBoxes(primaryPartId);
        if (this.toolMode !== 'select' && !this.terrainBrush) {
          this.gizmo.setMode(this.toolMode); this.gizmo.attach(rt.mesh); this.gizmo.visible = true;
        } else { this.gizmo.detach(); this.gizmo.visible = false; }
      } else {
        this._clearMultiSelectionBoxes();
        this.selectionBox.visible = false; this.gizmo.detach(); this.gizmo.visible = false;
      }

      if (sid.startsWith('gui_') || sid === '__startergui__') {
        this.guiEditOverlayVisible = true;
      }
      this.renderGuiStudioCanvas();
      document.querySelectorAll('#explorer-list .explorer-item').forEach(el => {
        const eid = el.dataset.id;
        el.classList.toggle('selected', eid === this.selectedId || this.selectedIds.has(eid));
      });
      this.renderProperties();
    }

    _commitTransformFromMesh(rebuildTexture) {
      const primaryPartId = this.engine.partRuntime.has(this.selectedId) ? this.selectedId : [...this.selectedIds][0];
      const rt = primaryPartId ? this.engine.partRuntime.get(primaryPartId) : null;
      if (!rt) return;
      const r2 = (v) => Math.round(v * 100) / 100;

      const primaryStart = this._gizmoDragStartPos.get(primaryPartId);
      if (primaryStart && this.toolMode === 'translate' && this.selectedIds.size > 1) {
        const dx = rt.mesh.position.x - primaryStart.x;
        const dy = rt.mesh.position.y - primaryStart.y;
        const dz = rt.mesh.position.z - primaryStart.z;
        for (const pid of this.selectedIds) {
          if (pid === primaryPartId) continue;
          const prt = this.engine.partRuntime.get(pid);
          const pStart = this._gizmoDragStartPos.get(pid);
          if (prt && pStart) {
            prt.mesh.position.set(r2(pStart.x + dx), r2(pStart.y + dy), r2(pStart.z + dz));
            prt.data.position = [prt.mesh.position.x, prt.mesh.position.y, prt.mesh.position.z];
            prt.basePos.copy(prt.mesh.position);
          }
        }
      }

      rt.data.position = [r2(rt.mesh.position.x), r2(rt.mesh.position.y), r2(rt.mesh.position.z)];
      rt.data.rotation = [r2(THREE.MathUtils.radToDeg(rt.mesh.rotation.x)), r2(THREE.MathUtils.radToDeg(rt.mesh.rotation.y)), r2(THREE.MathUtils.radToDeg(rt.mesh.rotation.z))];
      if (rt.data.behavior !== 'Vehicle' && rt.data.shape !== 'CustomVerts') {
        rt.data.size = [Math.max(0.2, r2(rt.mesh.scale.x)), Math.max(0.2, r2(rt.mesh.scale.y)), Math.max(0.2, r2(rt.mesh.scale.z))];
        rt.mesh.scale.fromArray(rt.data.size);
      }
      if (rebuildTexture) {
        const newMesh = this.engine.rebuildPartMesh(rt.data.id);
        if (newMesh && this.toolMode !== 'select') this.gizmo.attach(newMesh);
        if (newMesh) this.selectionBox.setFromObject(newMesh);
        this._rebuildMultiSelectionBoxes(primaryPartId);
      }
      this.renderProperties();
    }

    // ==================== 1:1 ROBLOX STUDIO EXPLORER AĞACI ====================
    refreshExplorer() {
      const list = document.getElementById('explorer-list');
      if (!list || !this.engine.worldData) return;
      this.ensureDataModelArrays();
      const q = (document.getElementById('explorer-search')?.value || '').toLowerCase().trim();
      list.innerHTML = '';

      const scripts = (this.engine.worldData.scripts || []).filter(s => !s.parentPartId && !s.parentGuiId);
      const remotes = this.engine.worldData.remotes || [];
      const guis = this.ensureStarterGuiArray();

      const addServiceHeader = (id, icon, label, subCount = '', quickAddCb = null) => {
        const row = document.createElement('div');
        row.className = 'explorer-item service-row' + (this.selectedId === id ? ' selected' : '');
        row.dataset.id = id;
        row.innerHTML = `<span>${icon} <strong>${escHtml(label)}</strong> <small style="opacity:0.65">${escHtml(subCount)}</small></span><span class="exp-plus-btn" title="Nesne Ekle">${quickAddCb ? '➕' : '⚙️'}</span>`;
        row.onclick = (ev) => {
          if (quickAddCb && ev.target.classList.contains('exp-plus-btn')) {
            ev.stopPropagation();
            quickAddCb();
            return;
          }
          this.selectPart(id);
        };
        list.appendChild(row);
      };

      const addScriptRow = (sc) => {
        if (q && !sc.name.toLowerCase().includes(q) && !sc.className.toLowerCase().includes(q)) return;
        const row = document.createElement('div');
        row.className = 'explorer-item child-row' + (this.selectedId === sc.id ? ' selected' : '');
        row.dataset.id = sc.id;
        const ic = sc.className === 'LocalScript' ? '⚡' : sc.className === 'ModuleScript' ? '📦' : '📜';
        row.innerHTML = `<span style="padding-left:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${ic} ${escHtml(sc.name)}</span><span style="opacity:0.55;font-size:10px">${escHtml(sc.className)}</span>`;
        row.onclick = () => this.selectPart(sc.id);
        row.ondblclick = () => { this.selectPart(sc.id); this.openStandaloneScriptEditor(sc.id); };
        list.appendChild(row);
      };

      // 1. Workspace (with collapsible Folder & Model hierarchy + Shift+Click Multi-Selection!)
      const wsScripts = scripts.filter(s => s.parentService === 'Workspace');
      const containers = this.engine.worldData.containers || [];
      const containerIdSet = new Set(containers.map(c => c.id));

      addServiceHeader('__workspace__', '🌍', 'Workspace', `(${this.engine.worldData.parts.length})`, () => {
        this.createFolderContainer(null);
      });

      const renderPartRow = (p, depth = 1) => {
        if (q && !p.name.toLowerCase().includes(q) && !(p.behavior || '').toLowerCase().includes(q)) return;
        const row = document.createElement('div');
        const isSel = this.selectedId === p.id || this.selectedIds.has(p.id);
        row.className = 'explorer-item child-row' + (isSel ? ' selected' : '');
        row.dataset.id = p.id;
        const hasScript = p.script && p.script.trim();
        const badge = p.behavior === 'SpawnLocation' ? '💠' : hasScript ? '📜' : p.behavior === 'Vehicle' ? '🚗' : p.behavior !== 'Normal' ? '⚡' : '🧱';
        const padLeft = 10 + depth * 12;
        row.innerHTML = `<span style="padding-left:${padLeft}px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${badge} ${escHtml(p.name)} ${p.locked ? '🔒' : ''}</span><span style="opacity:0.55;font-size:10px">${escHtml(p.behavior === 'SpawnLocation' ? 'SpawnLocation' : p.rbxClass || 'Part')}</span>`;
        row.onclick = (ev) => this.selectPart(p.id, ev.shiftKey);
        row.ondblclick = () => { this.selectPart(p.id); if (hasScript) this.openScriptEditor(p.id); else this.focusSelected(); };
        list.appendChild(row);
      };

      const renderContainerSubtree = (cnt, depth = 1) => {
        const isCollapsed = !q && this.collapsedContainers.has(cnt.id);
        const childContainers = containers.filter(c => c.parentId === cnt.id);
        const childParts = this.engine.worldData.parts.filter(p => p.parentId === cnt.id);
        if (q && !cnt.name.toLowerCase().includes(q) && childParts.every(p => !p.name.toLowerCase().includes(q)) && childContainers.length === 0) {
          return;
        }
        const row = document.createElement('div');
        row.className = 'explorer-item child-row' + (this.selectedId === cnt.id ? ' selected' : '');
        row.dataset.id = cnt.id;
        const padLeft = 8 + depth * 12;
        const arrow = (childContainers.length || childParts.length) ? (isCollapsed ? '▸' : '▾') : '•';
        const ic = cnt.className === 'Folder' ? '📁' : '📦';
        row.innerHTML = `<span style="padding-left:${padLeft}px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><span class="exp-arrow" style="display:inline-block;width:12px;cursor:pointer">${arrow}</span>${ic} <strong>${escHtml(cnt.name)}</strong> <small style="opacity:0.55">(${childParts.length})</small></span><span style="opacity:0.55;font-size:10px">${escHtml(cnt.className)}</span>`;
        row.onclick = (ev) => {
          if (ev.target.classList.contains('exp-arrow')) {
            ev.stopPropagation();
            if (this.collapsedContainers.has(cnt.id)) this.collapsedContainers.delete(cnt.id);
            else this.collapsedContainers.add(cnt.id);
            this.refreshExplorer();
            return;
          }
          this.selectPart(cnt.id, ev.shiftKey);
        };
        row.ondblclick = () => {
          this.selectPart(cnt.id);
          this.focusSelected();
        };
        list.appendChild(row);

        if (!isCollapsed) {
          childContainers.forEach(sub => renderContainerSubtree(sub, depth + 1));
          childParts.forEach(p => renderPartRow(p, depth + 1));
        }
      };

      containers.filter(c => !c.parentId || !containerIdSet.has(c.parentId)).forEach(c => renderContainerSubtree(c, 1));
      this.engine.worldData.parts.filter(p => !p.parentId || !containerIdSet.has(p.parentId)).forEach(p => renderPartRow(p, 1));
      wsScripts.forEach(addScriptRow);

      // 2. Players & StarterPlayerScripts (LocalScript!)
      const spsScripts = scripts.filter(s => s.parentService === 'StarterPlayerScripts' || s.parentService === 'StarterCharacterScripts');
      addServiceHeader('__players__', '👥', 'Players / StarterPlayerScripts', `(${spsScripts.length})`, () => {
        this.insertDataModelInstance('LocalScript', 'StarterPlayerScripts');
      });
      spsScripts.forEach(addScriptRow);

      // 3. Lighting
      addServiceHeader('__lighting__', '☀️', 'Lighting');

      // 4. ReplicatedStorage (ModuleScript & RemoteEvent!)
      const rsScripts = scripts.filter(s => s.parentService === 'ReplicatedStorage');
      addServiceHeader('__replicatedstorage__', '📦', 'ReplicatedStorage', `(${remotes.length + rsScripts.length})`, () => {
        this.insertDataModelInstance('ModuleScript', 'ReplicatedStorage');
      });
      for (const rm of remotes) {
        if (q && !rm.name.toLowerCase().includes(q)) continue;
        const row = document.createElement('div');
        row.className = 'explorer-item child-row' + (this.selectedId === rm.id ? ' selected' : '');
        row.dataset.id = rm.id;
        row.innerHTML = `<span style="padding-left:12px">📡 ${escHtml(rm.name)}</span><span style="opacity:0.55;font-size:10px">RemoteEvent</span>`;
        row.onclick = () => this.selectPart(rm.id);
        list.appendChild(row);
      }
      rsScripts.forEach(addScriptRow);

      // 5. ServerScriptService (Server Script!)
      const sssScripts = scripts.filter(s => s.parentService === 'ServerScriptService');
      addServiceHeader('__serverscriptservice__', '⚡', 'ServerScriptService', `(${sssScripts.length})`, () => {
        this.insertDataModelInstance('Script', 'ServerScriptService');
      });
      sssScripts.forEach(addScriptRow);

      // 6. StarterGui (ScreenGui + LocalScripts!)
      const guiScripts = scripts.filter(s => s.parentService === 'StarterGui');
      addServiceHeader('__startergui__', '🖼️', 'StarterGui', `(${guis.length})`, () => {
        this.addGuiElement('TextButton');
      });
      for (const g of guis) {
        if (q && !g.name.toLowerCase().includes(q)) continue;
        const row = document.createElement('div');
        row.className = 'explorer-item child-row' + (this.selectedId === g.id ? ' selected' : '');
        row.dataset.id = g.id;
        const ic = g.type === 'Frame' ? '🪟' : g.type === 'TextLabel' ? '🔤' : '🔘';
        const indent = g.parentId ? 24 : 12;
        row.innerHTML = `<span style="padding-left:${indent}px">${ic} ${escHtml(g.name)} ${g.localScript ? '⚡' : ''}</span><span style="opacity:0.55;font-size:10px">${escHtml(g.rbxClass || g.type)}</span>`;
        row.onclick = () => this.selectPart(g.id);
        row.ondblclick = () => { this.selectPart(g.id); if (g.localScript) this.openGuiLocalScriptEditor(g.id); };
        list.appendChild(row);
      }
      guiScripts.forEach(addScriptRow);

      // 7. StarterPack
      addServiceHeader('__starterpack__', '🎒', 'StarterPack', `(${(this.engine.worldData.meta?.starterTools || []).length})`);
    }

    renderProperties() {
      const box = document.getElementById('properties-panel');
      if (!box || !this.engine.worldData) return;
      const meta = this.engine.worldData.meta;
      const sid = String(this.selectedId || '');

      if (sid === '__workspace__') {
        box.innerHTML = `
          <div style="font-weight:800;color:#38bdf8;margin-bottom:4px">🌍 Workspace Özellikleri</div>
          <div class="prop-row"><label>Place Adı</label><input id="ws-title" class="prop-input" value="${escHtml(meta.title || '')}"></div>
          <div class="prop-row"><label>Kategori</label>
            <select id="ws-cat" class="prop-select">
              <option value="adventure" ${meta.category === 'adventure' ? 'selected' : ''}>Macera</option>
              <option value="racing" ${meta.category === 'racing' ? 'selected' : ''}>Araç & Yarış</option>
              <option value="obby" ${meta.category === 'obby' ? 'selected' : ''}>Obby Parkur</option>
            </select>
          </div>
          <div class="prop-row"><label>Açıklama</label><input id="ws-desc" class="prop-input" value="${escHtml(meta.description || '')}"></div>
          <div class="prop-row"><label>WalkSpeed</label><input id="ws-speed" type="number" class="prop-input" value="${Number(meta.walkSpeed) || 21}"></div>
          <div class="prop-row"><label>JumpPower</label><input id="ws-jump" type="number" class="prop-input" value="${Number(meta.jumpPower) || 52}"></div>
          <div class="prop-row"><label>Gravity</label><input id="ws-grav" type="number" class="prop-input" value="${Number(meta.gravity) || 115}"></div>
          <button id="ws-add-scr" class="btn btn-accent" style="width:100%;justify-content:center;margin-top:6px">📜 + Workspace Script Ekle</button>
        `;
        box.querySelector('#ws-title').oninput = (e) => { meta.title = e.target.value; this.renderDocTabs(); };
        box.querySelector('#ws-cat').onchange = (e) => { meta.category = e.target.value; };
        box.querySelector('#ws-desc').oninput = (e) => { meta.description = e.target.value; };
        box.querySelector('#ws-speed').onchange = (e) => { meta.walkSpeed = parseFloat(e.target.value) || 21; };
        box.querySelector('#ws-jump').onchange = (e) => { meta.jumpPower = parseFloat(e.target.value) || 52; };
        box.querySelector('#ws-grav').onchange = (e) => { meta.gravity = parseFloat(e.target.value) || 115; };
        box.querySelector('#ws-add-scr').onclick = () => this.insertDataModelInstance('Script', 'Workspace');
        return;
      }

      if (sid === '__serverscriptservice__' || sid === '__players__' || sid === '__replicatedstorage__') {
        box.innerHTML = `
          <div style="font-weight:800;color:#34d399;margin-bottom:6px">⚡ Roblox Servis Ekleme</div>
          <button class="btn btn-play" id="svc-add-scr" style="width:100%;justify-content:center;margin-bottom:6px">📜 + Server Script Ekle</button>
          <button class="btn btn-accent" id="svc-add-loc" style="width:100%;justify-content:center;margin-bottom:6px">⚡ + LocalScript Ekle</button>
          <button class="btn" id="svc-add-mod" style="width:100%;justify-content:center;margin-bottom:6px">📦 + ModuleScript Ekle</button>
          <button class="btn" id="svc-add-rem" style="width:100%;justify-content:center">📡 + RemoteEvent Ekle</button>
        `;
        box.querySelector('#svc-add-scr').onclick = () => this.insertDataModelInstance('Script', 'ServerScriptService');
        box.querySelector('#svc-add-loc').onclick = () => this.insertDataModelInstance('LocalScript', 'StarterPlayerScripts');
        box.querySelector('#svc-add-mod').onclick = () => this.insertDataModelInstance('ModuleScript', 'ReplicatedStorage');
        box.querySelector('#svc-add-rem').onclick = () => this.insertDataModelInstance('RemoteEvent', 'ReplicatedStorage');
        return;
      }

      if (sid.startsWith('scr_')) {
        const sc = (this.engine.worldData.scripts || []).find(s => s.id === sid);
        if (!sc) return;
        box.innerHTML = `
          <div style="font-weight:800;color:#34d399;margin-bottom:6px">${sc.className === 'LocalScript' ? '⚡' : sc.className === 'ModuleScript' ? '📦' : '📜'} ${escHtml(sc.className)}</div>
          <button id="sc-open-btn" class="btn btn-play" style="width:100%;justify-content:center;margin-bottom:6px">📝 Kodu Aç & Düzenle</button>
          <div class="prop-row"><label>Name</label><input id="sc-name" class="prop-input" value="${escHtml(sc.name)}"></div>
          <div class="prop-row"><label>Parent</label>
            <select id="sc-parent" class="prop-select">
              ${['ServerScriptService', 'Workspace', 'StarterPlayerScripts', 'ReplicatedStorage', 'StarterGui'].map(sv => `<option value="${sv}" ${sc.parentService === sv ? 'selected' : ''}>${sv}</option>`).join('')}
            </select>
          </div>
          <label style="font-size:11.5px;display:flex;align-items:center;gap:6px;margin:6px 0"><input id="sc-dis" type="checkbox" ${sc.disabled ? 'checked' : ''}> Disabled (Devre Dışı)</label>
          <button id="sc-del-btn" class="btn btn-danger" style="width:100%;justify-content:center;margin-top:6px">🗑️ Sil</button>
        `;
        box.querySelector('#sc-open-btn').onclick = () => this.openStandaloneScriptEditor(sc.id);
        box.querySelector('#sc-name').onchange = (e) => { sc.name = e.target.value || sc.className; this.refreshExplorer(); this.renderDocTabs(); };
        box.querySelector('#sc-parent').onchange = (e) => { sc.parentService = e.target.value; this.refreshExplorer(); };
        box.querySelector('#sc-dis').onchange = (e) => { sc.disabled = e.target.checked; };
        box.querySelector('#sc-del-btn').onclick = () => this.deleteSelected();
        return;
      }

      if (sid.startsWith('rem_')) {
        const rm = (this.engine.worldData.remotes || []).find(r => r.id === sid);
        if (!rm) return;
        box.innerHTML = `
          <div style="font-weight:800;color:#fbbf24;margin-bottom:6px">📡 RemoteEvent</div>
          <div class="prop-row"><label>Name</label><input id="rm-name" class="prop-input" value="${escHtml(rm.name)}"></div>
          <div style="font-size:11px;color:#94a3b8;line-height:1.45;margin:6px 0">LocalScript: <code>game.ReplicatedStorage.${escHtml(rm.name)}:FireServer()</code><br>Script: <code>.OnServerEvent:Connect(function(plr) ... end)</code></div>
          <button id="rm-del" class="btn btn-danger" style="width:100%;justify-content:center">🗑️ Sil</button>
        `;
        box.querySelector('#rm-name').onchange = (e) => { rm.name = e.target.value || 'RemoteEvent'; this.refreshExplorer(); this.renderProperties(); };
        box.querySelector('#rm-del').onclick = () => this.deleteSelected();
        return;
      }

      if (sid === '__lighting__') {
        box.innerHTML = `
          <div style="font-weight:800;color:#fbbf24;margin-bottom:4px">☀️ Lighting (Atmosfer)</div>
          <div class="prop-row"><label>Gökyüzü</label>
            <select id="lt-sky" class="prop-select">
              <option value="day" ${meta.sky === 'day' ? 'selected' : ''}>☀️ Gündüz (14:00)</option>
              <option value="sunset" ${meta.sky === 'sunset' ? 'selected' : ''}>🌇 Gün Batımı (18:00)</option>
              <option value="night" ${meta.sky === 'night' ? 'selected' : ''}>🌙 Gece (00:00)</option>
            </select>
          </div>
          <div class="prop-row"><label>Brightness</label><input id="lt-bright" type="range" min="0.2" max="2.5" step="0.1" value="${Number(meta.brightness) || 1.35}"></div>
        `;
        box.querySelector('#lt-sky').onchange = (e) => { meta.sky = e.target.value; this.engine.applySky(meta.sky, meta); };
        box.querySelector('#lt-bright').oninput = (e) => { meta.brightness = parseFloat(e.target.value); this.engine.sunLight.intensity = meta.brightness; };
        return;
      }

      if (sid === '__starterpack__') {
        const tools = new Set(meta.starterTools || []);
        box.innerHTML = `
          <div style="font-weight:800;color:#10b981;margin-bottom:6px">🎒 StarterPack (Tools)</div>
          <div style="display:flex;flex-direction:column;gap:8px;font-size:12px">
            <label><input type="checkbox" data-starter="pulsesword" ${tools.has('pulsesword') ? 'checked' : ''}> 🗡️ Linked Sword</label>
            <label><input type="checkbox" data-starter="jetpack" ${tools.has('jetpack') ? 'checked' : ''}> 🚀 Jetpack</label>
            <label><input type="checkbox" data-starter="speedcoil" ${tools.has('speedcoil') ? 'checked' : ''}> 🌀 Speed Coil</label>
            <label><input type="checkbox" data-starter="grapple" ${tools.has('grapple') ? 'checked' : ''}> 🪝 Grapple Hook</label>
          </div>
        `;
        box.querySelectorAll('[data-starter]').forEach(chk => {
          chk.onchange = () => {
            meta.starterTools = Array.from(box.querySelectorAll('[data-starter]:checked')).map(c => c.getAttribute('data-starter'));
            this.refreshExplorer();
          };
        });
        return;
      }

      if (sid === '__startergui__') {
        box.innerHTML = `
          <div style="font-weight:800;color:#c084fc;margin-bottom:6px">🖼️ StarterGui / ScreenGui</div>
          <button class="btn btn-accent" id="insp-add-frame" style="width:100%;justify-content:center;margin-bottom:5px">🪟 + Frame Ekle</button>
          <button class="btn btn-accent" id="insp-add-lbl" style="width:100%;justify-content:center;margin-bottom:5px">🔤 + TextLabel Ekle</button>
          <button class="btn btn-play" id="insp-add-btn" style="width:100%;justify-content:center;margin-bottom:5px">🔘 + TextButton (+LocalScript)</button>
          <button class="btn" id="insp-add-menu" style="width:100%;justify-content:center">✨ + Hazır ScreenGui Menüsü</button>
        `;
        box.querySelector('#insp-add-frame').onclick = () => this.addGuiElement('Frame');
        box.querySelector('#insp-add-lbl').onclick = () => this.addGuiElement('TextLabel');
        box.querySelector('#insp-add-btn').onclick = () => this.addGuiElement('TextButton');
        box.querySelector('#insp-add-menu').onclick = () => this.addGuiElement('PresetMenu');
        return;
      }

      if (sid.startsWith('gui_')) {
        const gItem = this.ensureStarterGuiArray().find(g => g.id === sid);
        if (!gItem) return;
        box.innerHTML = `
          <div style="font-weight:800;color:#c084fc;margin-bottom:4px">🖼️ ${escHtml(gItem.rbxClass || gItem.type)}</div>
          <button id="gi-open-ls" class="btn btn-play" style="width:100%;justify-content:center;margin-bottom:5px;font-size:11.5px">⚡ ${gItem.localScript ? 'LocalScript Düzenle' : '+ LocalScript Ekle'}</button>
          <div class="prop-row"><label>Name</label><input id="gi-name" class="prop-input" value="${escHtml(gItem.name)}"></div>
          <div class="prop-row"><label>Text</label><input id="gi-text" class="prop-input" value="${escHtml(gItem.text || '')}"></div>
          <div class="prop-row"><label>Position (%)</label>
            <div class="vec3-inputs" style="grid-template-columns:1fr 1fr">
              <input id="gi-x" type="number" step="1" class="prop-input" value="${Number(gItem.x ?? 5)}">
              <input id="gi-y" type="number" step="1" class="prop-input" value="${Number(gItem.y ?? 15)}">
            </div>
          </div>
          <div class="prop-row"><label>Size (px)</label>
            <div class="vec3-inputs" style="grid-template-columns:1fr 1fr">
              <input id="gi-w" type="number" step="5" class="prop-input" value="${Number(gItem.w || 180)}">
              <input id="gi-h" type="number" step="5" class="prop-input" value="${Number(gItem.h || 42)}">
            </div>
          </div>
          <div class="prop-row"><label>Background</label><input id="gi-bg" class="prop-input" value="${escHtml(gItem.bg || '#2563eb')}"></div>
          <div class="prop-row"><label>TextColor3</label><input id="gi-col" type="color" class="prop-input" style="height:26px;padding:2px" value="${escHtml(gItem.color || '#ffffff')}"></div>
          ${gItem.type === 'TextButton' ? `
          <div class="prop-row"><label>Hızlı Aksiyon</label>
            <select id="gi-act" class="prop-select">
              <option value="none" ${!gItem.action || gItem.action === 'none' ? 'selected' : ''}>⚡ Sadece LocalScript</option>
              <option value="speed_boost" ${gItem.action === 'speed_boost' ? 'selected' : ''}>⚡ Süper Hız</option>
              <option value="super_jump" ${gItem.action === 'super_jump' ? 'selected' : ''}>🚀 Havaya Fırlat</option>
              <option value="give_sword" ${gItem.action === 'give_sword' ? 'selected' : ''}>🗡️ Kılıç Ver</option>
              <option value="give_jetpack" ${gItem.action === 'give_jetpack' ? 'selected' : ''}>🛸 Jetpack Ver</option>
              <option value="heal" ${gItem.action === 'heal' ? 'selected' : ''}>💚 Can Doldur</option>
              <option value="teleport_spawn" ${gItem.action === 'teleport_spawn' ? 'selected' : ''}>💠 Başlangıca Işınla</option>
            </select>
          </div>` : ''}
          <button id="gi-del" class="btn btn-danger" style="width:100%;justify-content:center;margin-top:6px">🗑️ Sil</button>
        `;
        const syncGui = () => { this.renderGuiStudioCanvas(); this.refreshExplorer(); };
        box.querySelector('#gi-open-ls').onclick = () => {
          if (!gItem.localScript) gItem.localScript = SCRIPT_SNIPPETS.localgui;
          this.refreshExplorer();
          this.openGuiLocalScriptEditor(gItem.id);
        };
        box.querySelector('#gi-name').oninput = (e) => { gItem.name = e.target.value || 'Gui'; syncGui(); };
        box.querySelector('#gi-text').oninput = (e) => { gItem.text = e.target.value; syncGui(); };
        box.querySelector('#gi-x').oninput = (e) => { gItem.x = parseFloat(e.target.value) || 0; delete gItem.udimPos; syncGui(); };
        box.querySelector('#gi-y').oninput = (e) => { gItem.y = parseFloat(e.target.value) || 0; delete gItem.udimPos; syncGui(); };
        box.querySelector('#gi-w').oninput = (e) => { gItem.w = Math.max(20, parseFloat(e.target.value) || 120); delete gItem.udimSize; syncGui(); };
        box.querySelector('#gi-h').oninput = (e) => { gItem.h = Math.max(18, parseFloat(e.target.value) || 36); delete gItem.udimSize; syncGui(); };
        box.querySelector('#gi-bg').oninput = (e) => { gItem.bg = e.target.value; syncGui(); };
        box.querySelector('#gi-col').oninput = (e) => { gItem.color = e.target.value; syncGui(); };
        if (box.querySelector('#gi-act')) box.querySelector('#gi-act').onchange = (e) => { gItem.action = e.target.value; };
        box.querySelector('#gi-del').onclick = () => this.deleteSelected();
        return;
      }

      if (sid.startsWith('cnt_')) {
        const cnt = (this.engine.worldData.containers || []).find(c => c.id === sid);
        if (!cnt) return;
        const descCount = this._getDescendantPartIdsOfContainer(cnt.id).length;
        box.innerHTML = `
          <div style="font-weight:800;color:#38bdf8;margin-bottom:6px">${cnt.className === 'Folder' ? '📁 Folder' : '📦 Model'} (${descCount} Parça)</div>
          <div class="prop-row"><label>Name</label><input id="cnt-name" class="prop-input" value="${escHtml(cnt.name)}"></div>
          <div class="prop-row"><label>Class</label>
            <select id="cnt-cls" class="prop-select">
              <option value="Model" ${cnt.className === 'Model' ? 'selected' : ''}>📦 Model</option>
              <option value="Folder" ${cnt.className === 'Folder' ? 'selected' : ''}>📁 Folder</option>
            </select>
          </div>
          <button id="cnt-add-sub" class="btn btn-accent" style="width:100%;justify-content:center;margin-top:6px">📁 + Alt Klasör Ekle</button>
          <button id="cnt-ungroup" class="btn btn-play" style="width:100%;justify-content:center;margin-top:5px">🔓 Grubu Çöz (Ctrl+U)</button>
          <button id="cnt-del" class="btn btn-danger" style="width:100%;justify-content:center;margin-top:5px">🗑️ İçindekilerle Sil</button>
        `;
        box.querySelector('#cnt-name').onchange = (e) => { cnt.name = e.target.value || cnt.className; this.refreshExplorer(); };
        box.querySelector('#cnt-cls').onchange = (e) => { cnt.className = e.target.value; this.refreshExplorer(); this.renderProperties(); };
        box.querySelector('#cnt-add-sub').onclick = () => this.createFolderContainer(cnt.id);
        box.querySelector('#cnt-ungroup').onclick = () => this.ungroupSelectedModel();
        box.querySelector('#cnt-del').onclick = () => this.deleteSelected();
        return;
      }

      const primaryPid = this.engine.partRuntime.has(this.selectedId) ? this.selectedId : [...this.selectedIds][0];
      const rt = primaryPid ? this.engine.partRuntime.get(primaryPid) : null;
      if (!rt) { box.innerHTML = `<div style="color:#64748b;font-size:11px;padding:10px;text-align:center">Bir nesne seçin (Shift+Tık ile çoklu seçim yapabilirsiniz).</div>`; return; }

      const d = rt.data;
      const swatches = QUICK_COLORS.map(c => `<div class="color-swatch" data-qcol="${c}" style="background:${c}"></div>`).join('');
      const hasScript = d.script && d.script.trim().length > 0;
      const multiCount = this.selectedIds.size;

      box.innerHTML = `
        ${multiCount > 1 ? `
        <div style="background:rgba(16,185,129,0.16);border:1px solid rgba(16,185,129,0.45);border-radius:8px;padding:6px 8px;margin-bottom:5px;display:flex;justify-content:space-between;align-items:center;font-size:11px">
          <strong>✨ ${multiCount} Parça Seçili</strong>
          <button id="btn-prop-group" class="btn btn-play" style="padding:3px 8px;font-size:10.5px">📦 Grupla (Ctrl+G)</button>
        </div>` : ''}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:5px">
          <button id="btn-open-script" class="btn ${hasScript ? 'btn-play' : 'btn-accent'}" style="justify-content:center;font-size:11px;padding:5px">
            📜 ${hasScript ? 'Script Düzenle' : '+ Script'}
          </button>
          <button id="btn-open-localscript" class="btn" style="justify-content:center;font-size:11px;padding:5px">
            ⚡ + LocalScript
          </button>
        </div>
        <div class="prop-row"><label>Name</label><input id="pr-name" class="prop-input" value="${escHtml(d.name)}"></div>
        <div class="prop-row"><label>Shape</label>
          <select id="pr-shape" class="prop-select">
            ${['Block', 'Sphere', 'Cylinder', 'Cone', 'Wedge'].map(s => `<option value="${s}" ${d.shape === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="prop-row"><label>Color</label><input id="pr-color" type="color" class="prop-input" style="height:26px;padding:2px" value="${escHtml(d.color || '#94a3b8')}"></div>
        <div class="swatch-row">${swatches}</div>
        <div class="prop-row"><label>Material</label>
          <select id="pr-mat" class="prop-select">
            ${['Plastic', 'SmoothPlastic', 'Concrete', 'Brick', 'Cobblestone', 'DiamondPlate', 'Metal', 'Wood', 'Grass', 'Sand', 'Glass', 'Ice', 'Neon', 'ForceField', 'SourceDevOrange', 'SourceDevGrey', 'Lava'].map(m => `<option value="${m}" ${d.material === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
        </div>
        <div class="prop-row"><label>TextureID</label><input id="pr-texid" class="prop-input" placeholder="rbxassetid://..." value="${escHtml(d.textureAssetId || '')}"></div>
        <div class="prop-row"><label>Transparency</label><input id="pr-trans" type="number" step="0.1" min="0" max="1" class="prop-input" value="${Number(d.transparency || 0)}"></div>
        <div class="prop-row"><label>Position</label>
          <div class="vec3-inputs">
            <input id="pr-px" type="number" step="0.5" class="prop-input" value="${Number(d.position[0])}">
            <input id="pr-py" type="number" step="0.5" class="prop-input" value="${Number(d.position[1])}">
            <input id="pr-pz" type="number" step="0.5" class="prop-input" value="${Number(d.position[2])}">
          </div>
        </div>
        <div class="prop-row"><label>Size</label>
          <div class="vec3-inputs">
            <input id="pr-sx" type="number" step="0.5" min="0.2" class="prop-input" value="${Number(d.size[0])}">
            <input id="pr-sy" type="number" step="0.5" min="0.2" class="prop-input" value="${Number(d.size[1])}">
            <input id="pr-sz" type="number" step="0.5" min="0.2" class="prop-input" value="${Number(d.size[2])}">
          </div>
        </div>
        <div class="prop-row"><label>Orientation</label>
          <div class="vec3-inputs">
            <input id="pr-rx" type="number" step="15" class="prop-input" value="${Number(d.rotation?.[0] || 0)}">
            <input id="pr-ry" type="number" step="15" class="prop-input" value="${Number(d.rotation?.[1] || 0)}">
            <input id="pr-rz" type="number" step="15" class="prop-input" value="${Number(d.rotation?.[2] || 0)}">
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:11px;padding:4px 0">
          <label><input id="pr-collide" type="checkbox" ${d.canCollide !== false ? 'checked' : ''}> CanCollide</label>
          <label><input id="pr-anchor" type="checkbox" ${d.anchored !== false ? 'checked' : ''}> Anchored</label>
          <label><input id="pr-locked" type="checkbox" ${d.locked ? 'checked' : ''}> 🔒 Locked</label>
          <label><input id="pr-light" type="checkbox" ${d.pointLight ? 'checked' : ''}> 💡 PointLight</label>
        </div>
        <div class="prop-row"><label>Class / Tür</label>
          <select id="pr-beh" class="prop-select">
            ${['Normal', 'SpawnLocation', 'Vehicle', 'Truss', 'QuestNPC', 'Kill', 'JumpPad', 'Conveyor', 'Checkpoint', 'Coin', 'Spinner', 'Moving', 'Disappearing', 'ToolGiver', 'Dummy', 'NPC', 'Victory'].map(b => `<option value="${b}" ${d.behavior === b ? 'selected' : ''}>${b}</option>`).join('')}
          </select>
        </div>
      `;

      const rebuild = () => {
        this.pushUndo();
        const m = this.engine.rebuildPartMesh(d.id);
        if (m) { this.selectionBox.setFromObject(m); if (this.toolMode !== 'select') this.gizmo.attach(m); }
        this.refreshExplorer();
      };

      if (box.querySelector('#btn-prop-group')) box.querySelector('#btn-prop-group').onclick = () => this.groupSelectedIntoModel();
      box.querySelector('#btn-open-script').onclick = () => { d.scriptClass = 'Script'; this.openScriptEditor(d.id); };
      box.querySelector('#btn-open-localscript').onclick = () => { d.scriptClass = 'LocalScript'; this.openScriptEditor(d.id); };
      box.querySelector('#pr-name').onchange = (e) => {
        d.name = e.target.value || 'Part';
        this.refreshExplorer(); this.renderDocTabs();
      };
      box.querySelector('#pr-shape').onchange = (e) => { d.shape = e.target.value; rebuild(); };
      box.querySelector('#pr-color').oninput = (e) => { d.color = e.target.value; rebuild(); };
      box.querySelectorAll('[data-qcol]').forEach(sw => { sw.onclick = () => { d.color = sw.getAttribute('data-qcol'); rebuild(); this.renderProperties(); }; });
      box.querySelector('#pr-mat').onchange = (e) => { d.material = e.target.value; rebuild(); };
      box.querySelector('#pr-texid').onchange = (e) => {
        const m = String(e.target.value || '').match(/(\d{4,15})/);
        d.textureAssetId = m ? m[1] : null;
        rebuild();
      };
      box.querySelector('#pr-trans').onchange = (e) => { d.transparency = THREE.MathUtils.clamp(parseFloat(e.target.value) || 0, 0, 1); rebuild(); };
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
      window.LahmacunAuth?.sendWs({ type: 'leave_room' });
      window.LahmacunOnline?.leaveRoom();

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
        this.engine.log(`🚀 "${meta.title}" çevrimiçi yayınlandı!`, 'success');
        this.app?.showNotice(`🚀 "${meta.title}" Ana Sayfa ve Oyunlar vitrininde yayınlandı!`);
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
