// LAHMACUN STUDIO — Next-Gen 3D Game Engine IDE: Gizmos, Sculptable 3D Terrain, Anim & Sound Editors, LahmacunScript IDE, AI World/NPC/Script Assistant, Team Sync & Platform Publish
(function () {
  const TOOLBOX_ITEMS = [
    // Parts (build)
    { id: 'block', cat: 'build', icon: '🧱', label: 'Block', make: () => [{ name: 'Block', shape: 'Block', size: [4, 2, 4], color: '#10b981', material: 'Plastic' }] },
    { id: 'sphere', cat: 'build', icon: '🔵', label: 'Sphere', make: () => [{ name: 'Sphere', shape: 'Sphere', size: [4, 4, 4], color: '#06b6d4', material: 'SmoothPlastic' }] },
    { id: 'cylinder', cat: 'build', icon: '🛢️', label: 'Cylinder', make: () => [{ name: 'Cylinder', shape: 'Cylinder', size: [4, 4, 4], color: '#8b5cf6', material: 'Plastic' }] },
    { id: 'wedge', cat: 'build', icon: '📐', label: 'Wedge Ramp', make: () => [{ name: 'Wedge', shape: 'Wedge', size: [6, 4, 8], color: '#f59e0b', material: 'Plastic' }] },
    { id: 'glass_wall', cat: 'build', icon: '🪟', label: 'Glass Panel', make: () => [{ name: 'GlassPanel', shape: 'Block', size: [10, 8, 1], color: '#38bdf8', material: 'Glass' }] },
    { id: 'neon_pillar', cat: 'build', icon: '✨', label: 'Neon Pillar', make: () => [{ name: 'NeonPillar', shape: 'Cylinder', size: [2.5, 14, 2.5], color: '#10b981', material: 'Neon' }] },
    { id: 'wood_bridge', cat: 'build', icon: '🌉', label: 'Wood Bridge', make: () => [{ name: 'WoodBridge', shape: 'Block', size: [6, 0.8, 22], color: '#92400e', material: 'Wood' }] },
    { id: 'ice_floor', cat: 'build', icon: '🧊', label: 'Ice Rink', make: () => [{ name: 'IceFloor', shape: 'Block', size: [16, 1, 16], color: '#7dd3fc', material: 'Ice' }] },

    // Gameplay Mechanics (mech)
    { id: 'spawn', cat: 'mech', icon: '💠', label: 'SpawnLocation', make: () => [{ name: 'SpawnLocation', shape: 'Block', size: [7, 0.6, 7], color: '#10b981', behavior: 'SpawnLocation' }] },
    { id: 'vehicle', cat: 'mech', icon: '🚗', label: 'Lahmacun Rover', make: () => [{ name: 'LahmacunRover', shape: 'Block', size: [5.5, 2.4, 9.5], color: '#00d2ff', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 58, turnSpeed: 2.3 } }] },
    { id: 'jumppad', cat: 'mech', icon: '⚡', label: 'Jump Pad', make: () => [{ name: 'JumpPad', shape: 'Block', size: [5, 0.7, 5], color: '#fde047', material: 'Neon', behavior: 'JumpPad', params: { power: 84 } }] },
    { id: 'conveyor', cat: 'mech', icon: '⏩', label: 'Conveyor Belt', make: () => [{ name: 'Conveyor', shape: 'Block', size: [5, 1, 14], color: '#1e293b', behavior: 'Conveyor', params: { speed: 15, dirX: 0, dirZ: 1 } }] },
    { id: 'checkpoint', cat: 'mech', icon: '🚩', label: 'Checkpoint', make: () => [{ name: 'Checkpoint', shape: 'Block', size: [5, 0.6, 5], color: '#10b981', material: 'Neon', behavior: 'Checkpoint', params: { stage: 2 } }] },
    { id: 'coin', cat: 'mech', icon: '🪙', label: 'Lahmacun Coin', make: () => [{ name: 'LahmacunCoin', shape: 'Cylinder', size: [2, 0.45, 2], rotation: [0, 0, 90], color: '#fbbf24', material: 'Neon', canCollide: false, behavior: 'Coin', params: { value: 15 } }] },
    { id: 'spinner', cat: 'mech', icon: '🌀', label: 'Laser Spinner', make: () => [{ name: 'Spinner', shape: 'Block', size: [12, 1, 1], color: '#f43f5e', material: 'Neon', behavior: 'Spinner', params: { speed: 2.0, kill: true } }] },
    { id: 'moving', cat: 'mech', icon: '↔️', label: 'Moving Pad', make: () => [{ name: 'MovingPad', shape: 'Block', size: [7, 1.2, 7], color: '#06b6d4', behavior: 'Moving', params: { axis: 'x', range: 9, speed: 2.0 } }] },
    { id: 'lava', cat: 'mech', icon: '🔥', label: 'Hazard Lava', make: () => [{ name: 'HazardBlock', shape: 'Block', size: [6, 1, 6], color: '#ff2a00', material: 'Lava', behavior: 'Kill' }] },
    { id: 'victory', cat: 'mech', icon: '🏆', label: 'Finish Trophy', make: () => [{ name: 'FinishTrophy', shape: 'Cylinder', size: [3.6, 6.2, 3.6], color: '#fde047', material: 'Neon', behavior: 'Victory' }] },

    // Rigs, NPCs & Gear Givers (npc)
    { id: 'quest_npc', cat: 'npc', icon: '💬', label: 'Quest Guide NPC', make: () => [{ name: 'QuestMentor', shape: 'Block', size: [2.5, 5, 2.5], color: '#10b981', behavior: 'QuestNPC', params: { name: 'Quest Mentor', rigType: 'R15', torsoColor: '#059669', dialogText: 'Collect all Lahmacun Coins and reach the Trophy!' } }] },
    { id: 'r15_rig', cat: 'npc', icon: '🏃', label: 'R15 Character Rig', make: () => [{ name: 'R15_Rig', shape: 'Block', size: [2.5, 5, 2.5], color: '#2563eb', behavior: 'Dummy', params: { name: 'R15 Rig', rigType: 'R15', torsoColor: '#2563eb' } }] },
    { id: 'r6_rig', cat: 'npc', icon: '🧍', label: 'R6 Classic Rig', make: () => [{ name: 'R6_Rig', shape: 'Block', size: [2.5, 5, 2.5], color: '#0284c7', behavior: 'Dummy', params: { name: 'R6 Rig', rigType: 'R6', torsoColor: '#0284c7' } }] },
    { id: 'guard_npc', cat: 'npc', icon: '🛡️', label: 'Patrol Guard NPC', make: () => [{ name: 'PatrolGuard', shape: 'Block', size: [2.5, 5, 2.5], color: '#dc2626', behavior: 'NPC', params: { name: 'Arena Guard', hp: 100, speed: 13, torsoColor: '#dc2626' } }] },
    { id: 'jetpack_pad', cat: 'npc', icon: '🚀', label: 'Jetpack Pad', make: () => [{ name: 'JetpackGiver', shape: 'Block', size: [4, 0.7, 4], color: '#06b6d4', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'jetpack' } }] },
    { id: 'sword_pad', cat: 'npc', icon: '🗡️', label: 'Pulse Blade Pad', make: () => [{ name: 'BladeGiver', shape: 'Block', size: [4, 0.7, 4], color: '#10b981', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'pulsesword' } }] },
    { id: 'grapple_pad', cat: 'npc', icon: '🪝', label: 'Grapple Pad', make: () => [{ name: 'GrappleGiver', shape: 'Block', size: [4, 0.7, 4], color: '#8b5cf6', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'grapple' } }] },

    // Multi-Part Architectural Models (models)
    { id: 'mdl_tree', cat: 'models', icon: '🌳', label: 'Pine Tree', make: () => [
      { name: 'Trunk', shape: 'Cylinder', offset: [0, 3, 0], size: [2.2, 8, 2.2], color: '#78350f', material: 'Wood' },
      { name: 'Canopy', shape: 'Sphere', offset: [0, 9, 0], size: [9, 8, 9], color: '#15803d', material: 'Grass' }
    ] },
    { id: 'mdl_house', cat: 'models', icon: '🏠', label: 'Starter Villa', make: () => [
      { name: 'VillaFloor', shape: 'Block', offset: [0, 0, 0], size: [18, 0.8, 18], color: '#cbd5e1', material: 'Wood' },
      { name: 'VillaWall1', shape: 'Block', offset: [0, 5, -8.5], size: [18, 10, 1], color: '#e2e8f0', material: 'Brick' },
      { name: 'VillaWall2', shape: 'Block', offset: [-8.5, 5, 0], size: [1, 10, 18], color: '#e2e8f0', material: 'Brick' },
      { name: 'VillaWall3', shape: 'Block', offset: [8.5, 5, 0], size: [1, 10, 18], color: '#e2e8f0', material: 'Brick' },
      { name: 'VillaRoof1', shape: 'Wedge', offset: [0, 12.5, -4.5], size: [20, 5, 10], rotation: [0, 180, 0], color: '#10b981', material: 'Plastic' },
      { name: 'VillaRoof2', shape: 'Wedge', offset: [0, 12.5, 4.5], size: [20, 5, 10], rotation: [0, 0, 0], color: '#10b981', material: 'Plastic' }
    ] },
    { id: 'mdl_tower', cat: 'models', icon: '🗼', label: 'Watchtower', make: () => [
      { name: 'Leg1', shape: 'Block', offset: [-4, 7, -4], size: [1.5, 16, 1.5], color: '#78350f', material: 'Wood' },
      { name: 'Leg2', shape: 'Block', offset: [4, 7, -4], size: [1.5, 16, 1.5], color: '#78350f', material: 'Wood' },
      { name: 'Leg3', shape: 'Block', offset: [-4, 7, 4], size: [1.5, 16, 1.5], color: '#78350f', material: 'Wood' },
      { name: 'Leg4', shape: 'Block', offset: [4, 7, 4], size: [1.5, 16, 1.5], color: '#78350f', material: 'Wood' },
      { name: 'Deck', shape: 'Block', offset: [0, 15.5, 0], size: [12, 1, 12], color: '#92400e', material: 'Wood' },
      { name: 'LiftPad', shape: 'Block', offset: [0, 0, 7], size: [4, 0.6, 4], color: '#06b6d4', material: 'Neon', behavior: 'JumpPad', params: { power: 76 } }
    ] },
    { id: 'mdl_castle', cat: 'models', icon: '🏰', label: 'Castle Gate', make: () => [
      { name: 'GateTowerL', shape: 'Cylinder', offset: [-9, 8, 0], size: [6, 18, 6], color: '#64748b', material: 'Brick' },
      { name: 'GateTowerR', shape: 'Cylinder', offset: [9, 8, 0], size: [6, 18, 6], color: '#64748b', material: 'Brick' },
      { name: 'GateArch', shape: 'Block', offset: [0, 13, 0], size: [14, 4, 4], color: '#475569', material: 'Brick' }
    ] }
  ];

  const SCRIPT_SNIPPETS = {
    coinpad: `-- LahmacunScript (Lua/JS Hybrid) Reward Pad\nfunction onTouch(player) {\n  const palette = ['#10b981', '#06b6d4', '#8b5cf6', '#fbbf24'];\n  part.setColor(palette[Math.floor(Math.random() * palette.length)]);\n  player.giveCoins(10);\n  part.playSound(740);\n  print(part.name + ' granted +10 GC!');\n}`,
    spinner: `-- Continuous smooth rotation\nfunction onUpdate(dt) {\n  part.rotate(0, 90 * dt, 0);\n}`,
    elevator: `-- Smooth vertical elevator\nlet t = 0;\nlet startY = 0;\nfunction onStart() {\n  startY = part.position.y;\n}\nfunction onUpdate(dt) {\n  t += dt * 2;\n  part.setPosition(part.position.x, startY + Math.sin(t) * 8, part.position.z);\n}`,
    teleporter: `-- Sky Teleporter Pad\nfunction onTouch(player) {\n  player.teleport(0, 35, 0);\n  workspace.toast('Teleported to Sky Deck!');\n}`,
    gearpad: `-- Equip Jetpack & Pulse Blade\nfunction onTouch(player) {\n  player.giveTool('jetpack');\n  player.giveTool('pulsesword');\n}`
  };

  const QUICK_COLORS = [
    '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e',
    '#f97316', '#f59e0b', '#eab308', '#22c55e', '#f8fafc', '#94a3b8',
    '#475569', '#1e293b', '#78350f', '#0f172a'
  ];

  class BloxStudio {
    constructor(engine, app) {
      this.engine = engine;
      this.app = app;
      this.active = false;
      this.playtesting = false;
      this.selectedId = null;
      this.toolMode = 'translate';
      this.terrainBrush = null; // null | 'raise' | 'lower' | 'flatten'
      this.snapMove = 1.0;
      this.editSnapshot = null;
      this.toolboxCategory = 'all';
      this.userPrefabs = this._loadUserPrefabs();

      this.openScriptTabs = new Map();
      this.activeDocTab = '__scene__';
      this.undoStack = [];
      this.redoStack = [];

      this.camPos = new THREE.Vector3(0, 24, 46);
      this.camYaw = 0;
      this.camPitch = -0.38;

      this.gridHelper = new THREE.GridHelper(256, 64, 0x10b981, 0x1e293b);
      this.gridHelper.position.y = 1.02;
      this.gridHelper.visible = false;
      this.engine.scene.add(this.gridHelper);

      this.selectionBox = new THREE.BoxHelper(new THREE.Mesh(), 0x10b981);
      this.selectionBox.visible = false;
      this.engine.scene.add(this.selectionBox);

      this.gizmo = new window.TransformControls(this.engine.camera, this.engine.renderer.domElement);
      this.gizmo.setTranslationSnap(this.snapMove);
      this.gizmo.setRotationSnap(THREE.MathUtils.degToRad(15));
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
        const raw = localStorage.getItem('lahmacunblox_user_toolbox_v3');
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      return [];
    }

    saveSelectedToToolbox() {
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) { this.engine.toast('Select a part first!'); return; }
      const copy = JSON.parse(JSON.stringify(rt.data));
      delete copy.id;
      this.userPrefabs.unshift({ id: 'usr_' + Date.now(), cat: 'mine', icon: '⭐', label: copy.name, partTemplate: copy });
      try { localStorage.setItem('lahmacunblox_user_toolbox_v3', JSON.stringify(this.userPrefabs)); } catch (_) {}
      this.toolboxCategory = 'mine';
      this.renderToolbox();
      window.SFX?.buy();
      this.engine.log(`⭐ Saved "${copy.name}" to Toolbox!`, 'success');
    }

    // ==================== 3D SCULPTABLE TERRAIN TOOLS ====================
    generateTerrain(biome = 'grass') {
      this.pushUndo();
      const segs = 32;
      const stride = segs + 1;
      const heights = [];
      const seed = Math.random() * 100;
      for (let z = 0; z <= segs; z++) {
        for (let x = 0; x <= segs; x++) {
          const nx = (x - segs / 2) / 6;
          const nz = (z - segs / 2) / 6;
          const distCenter = Math.hypot(nx, nz);
          // Keep spawn center flat, sculpt rolling hills around perimeter!
          const hill = distCenter < 1.3 ? 0 : (Math.sin(nx + seed) * Math.cos(nz + seed) * 7.5 + Math.max(0, (distCenter - 2.2) * 3.2));
          heights.push(Math.round(hill * 10) / 10);
        }
      }
      this.engine.worldData.terrain = { size: 240, segments: segs, biome, heights };
      this.engine.buildOrUpdateTerrain(this.engine.worldData.terrain);
      window.SFX?.buy();
      this.engine.log(`🏔️ Generated 240x240 3D Terrain (${biome})! Click terrain with Raise/Lower brushes to sculpt.`, 'success');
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

    // ==================== AI GAME CREATION SUITE ====================
    aiGenerateWorldFromPrompt(promptText) {
      const txt = String(promptText || '').toLowerCase();
      if (!txt.trim()) { this.engine.toast('Enter a world description first!'); return; }
      this.pushUndo();

      const isSnow = /kar|snow|buz|ice|kış|winter/.test(txt);
      const isDesert = /çöl|desert|kum|sand|dune/.test(txt);
      const isNight = /gece|night|uzay|space|cyber|siber|neon/.test(txt);
      const wantCastle = /kale|castle|kule|tower|fort/.test(txt);
      const wantRace = /yarış|race|araba|araç|car|rover|pist|track/.test(txt);
      const wantParkour = /parkur|obby|zıpla|jump/.test(txt);

      const biome = isSnow ? 'snow' : isDesert ? 'desert' : isNight ? 'volcanic' : 'grass';
      this.engine.worldData.meta.sky = isNight ? 'night' : isDesert ? 'sunset' : 'day';
      this.engine.worldData.meta.title = promptText.trim().slice(0, 42);
      this.engine.applySky(this.engine.worldData.meta.sky);

      // Reset to clean base + procedural 3D terrain
      this.engine.clearScene();
      this.engine.worldData.parts = [];
      this.generateTerrain(biome);

      const addP = (ov) => {
        const pd = window.BloxPresets.makePart(Object.assign({ id: 'ai_' + Date.now() + '_' + Math.floor(Math.random() * 99999) }, ov));
        this.engine.worldData.parts.push(pd);
        this.engine.addPartToScene(pd);
      };

      addP({ name: 'SpawnPad', position: [0, 1.2, 16], size: [14, 1, 14], color: '#1e293b', material: 'Metal' });
      addP({ name: 'SpawnLocation', position: [0, 1.9, 16], size: [7, 0.5, 7], color: '#10b981', behavior: 'SpawnLocation' });

      // Quest Guide NPC
      addP({
        name: 'AI_QuestGuide',
        position: [-6, 4.2, 8],
        size: [2.5, 5, 2.5],
        color: '#10b981',
        behavior: 'QuestNPC',
        params: { name: 'AI Guide', rigType: 'R15', torsoColor: '#10b981', dialogText: `Welcome to "${this.engine.worldData.meta.title}"! Explore, collect coins, and reach the Trophy!` }
      });

      if (wantCastle || !wantRace) {
        addP({ name: 'CitadelKeep', position: [0, 9, -38], size: [24, 16, 20], color: isSnow ? '#cbd5e1' : '#64748b', material: 'Brick' });
        addP({ name: 'CitadelTowerL', shape: 'Cylinder', position: [-13, 12, -28], size: [7, 22, 7], color: '#475569', material: 'Brick' });
        addP({ name: 'CitadelTowerR', shape: 'Cylinder', position: [13, 12, -28], size: [7, 22, 7], color: '#475569', material: 'Brick' });
      }

      if (wantRace || /araba|car|rover/.test(txt)) {
        addP({ name: 'AI_Highway', position: [28, 1.0, -18], size: [18, 0.8, 86], color: '#0f172a', material: 'SmoothPlastic' });
        addP({ name: 'AI_Rover_1', position: [24, 2.8, 16], size: [5.5, 2.4, 9.5], color: '#10b981', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 62, turnSpeed: 2.4 } });
        addP({ name: 'AI_Rover_2', position: [32, 2.8, 16], size: [5.5, 2.4, 9.5], color: '#8b5cf6', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 62, turnSpeed: 2.4 } });
      } else {
        addP({ name: 'AI_ExplorerRover', position: [12, 2.8, 14], size: [5.5, 2.4, 9.5], color: '#06b6d4', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 56, turnSpeed: 2.3 } });
      }

      if (wantParkour) {
        for (let i = 0; i < 6; i++) {
          addP({ name: `SkyStep_${i + 1}`, position: [-18, 4 + i * 3.2, -4 - i * 8], size: [6, 1.2, 6], color: i % 2 === 0 ? '#10b981' : '#06b6d4', material: 'Neon' });
        }
      }

      // Scatter Coins, Trees & Victory Goal
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tx = Math.cos(a) * 48, tz = Math.sin(a) * 48;
        const th = this.engine.getTerrainHeightAt(tx, tz) || 0;
        addP({ name: `TreeTrunk_${i}`, shape: 'Cylinder', position: [tx, th + 4, tz], size: [2.2, 8, 2.2], color: '#78350f', material: 'Wood' });
        addP({ name: `TreeTop_${i}`, shape: 'Sphere', position: [tx, th + 10, tz], size: [9, 8, 9], color: isSnow ? '#e2e8f0' : '#15803d', material: 'Grass' });
      }
      for (let i = 0; i < 6; i++) {
        addP({ name: `AICoin_${i}`, shape: 'Cylinder', position: [0, 3.4, 2 - i * 6], size: [2, 0.45, 2], rotation: [0, 0, 90], color: '#fbbf24', material: 'Neon', canCollide: false, behavior: 'Coin', params: { value: 20 } });
      }
      addP({ name: 'AI_GoalTrophy', shape: 'Cylinder', position: [0, 20, -38], size: [3.6, 6, 3.6], color: '#fde047', material: 'Neon', behavior: 'Victory' });
      addP({ name: 'AI_JetpackPad', position: [6, 1.9, 8], size: [4, 0.7, 4], color: '#06b6d4', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'jetpack' } });

      this.refreshExplorer();
      this.selectPart('__workspace__');
      window.SFX?.victory();
      this.engine.log(`🪄 AI World Generator built ${this.engine.worldData.parts.length} objects + 3D ${biome} terrain for: "${promptText}"!`, 'success');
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
            this.engine.log(`❌ [AI Script Debugger] Error in "${p.name}": ${err.message}`, 'err');
          }
        }
        return true;
      });

      this.refreshExplorer();
      if (scriptErrors === 0) {
        this.engine.log(`✅ [AI Optimizer] Checked ${scriptsChecked} scripts (0 errors) & removed ${optimizedCount} redundant overlapping parts!`, 'success');
        window.SFX?.checkpoint();
      }
    }

    aiRunAutomatedBotTest() {
      if (!this.engine.worldData) return;
      const hasSpawn = this.engine.worldData.parts.some(p => p.behavior === 'SpawnLocation');
      const coins = this.engine.worldData.parts.filter(p => p.behavior === 'Coin').length;
      const vehicles = this.engine.worldData.parts.filter(p => p.behavior === 'Vehicle').length;
      const hazards = this.engine.worldData.parts.filter(p => p.behavior === 'Kill').length;
      this.engine.log(`🤖 [AI Playtest Report] SpawnLocation: ${hasSpawn ? 'OK' : 'MISSING (Auto-adding!)'} | Parts: ${this.engine.worldData.parts.length} | Coins: ${coins} | Vehicles: ${vehicles} | Hazards: ${hazards} | Est. FPS: ${this.engine.currentFps}`, 'print');
      if (!hasSpawn) {
        this.spawnPrefabList([{ name: 'SpawnLocation', shape: 'Block', size: [7, 0.6, 7], color: '#10b981', behavior: 'SpawnLocation' }]);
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

    _initUI() {
      document.querySelectorAll('[data-rib-tab]').forEach(btn => {
        btn.onclick = () => {
          const target = btn.getAttribute('data-rib-tab');
          document.querySelectorAll('[data-rib-tab]').forEach(b => b.classList.toggle('active', b === btn));
          document.querySelectorAll('[data-rib-pane]').forEach(p => p.classList.toggle('hidden', p.getAttribute('data-rib-pane') !== target));
        };
      });

      // Terrain Ribbon Controls
      document.getElementById('btn-ter-gen')?.addEventListener('click', () => {
        const biome = document.getElementById('ter-biome-select')?.value || 'grass';
        this.generateTerrain(biome);
      });
      document.querySelectorAll('[data-ter-brush]').forEach(btn => {
        btn.onclick = () => {
          const b = btn.getAttribute('data-ter-brush');
          this.terrainBrush = this.terrainBrush === b ? null : b;
          document.querySelectorAll('[data-ter-brush]').forEach(el => el.classList.toggle('active', el.getAttribute('data-ter-brush') === this.terrainBrush));
          if (this.terrainBrush) {
            this.gizmo.detach(); this.gizmo.visible = false;
            this.engine.toast(`🏔️ Terrain Brush: ${this.terrainBrush.toUpperCase()} (Click terrain in 3D view)`);
          }
        };
      });
      document.getElementById('ter-biome-select')?.addEventListener('change', (e) => {
        if (this.engine.worldData?.terrain) {
          this.engine.worldData.terrain.biome = e.target.value;
          this.engine.buildOrUpdateTerrain(this.engine.worldData.terrain);
        }
      });

      // AI Ribbon Controls
      document.getElementById('btn-ai-gen-world')?.addEventListener('click', () => {
        const prompt = document.getElementById('ai-world-prompt')?.value || '';
        this.aiGenerateWorldFromPrompt(prompt);
      });
      document.getElementById('btn-ai-add-npc')?.addEventListener('click', () => {
        const prompt = document.getElementById('ai-world-prompt')?.value || 'Explore the world and collect 50 Lahmacun Coins!';
        this.spawnPrefabList([{
          name: 'AI_QuestNPC', shape: 'Block', size: [2.5, 5, 2.5], color: '#10b981', behavior: 'QuestNPC',
          params: { name: 'AI Quest Giver', rigType: 'R15', torsoColor: '#059669', dialogText: prompt }
        }]);
      });
      document.getElementById('btn-ai-debug')?.addEventListener('click', () => this.aiLintAndOptimizeScene());
      document.getElementById('btn-ai-bottest')?.addEventListener('click', () => this.aiRunAutomatedBotTest());

      // Animation & Sound Editors + API Docs Modals
      document.getElementById('btn-open-anim-editor')?.addEventListener('click', () => {
        document.getElementById('anim-editor-modal')?.classList.remove('hidden');
      });
      document.getElementById('btn-close-anim-editor')?.addEventListener('click', () => {
        document.getElementById('anim-editor-modal')?.classList.add('hidden');
      });
      document.getElementById('btn-open-sound-editor')?.addEventListener('click', () => {
        document.getElementById('sound-editor-modal')?.classList.remove('hidden');
      });
      document.getElementById('btn-close-sound-editor')?.addEventListener('click', () => {
        document.getElementById('sound-editor-modal')?.classList.add('hidden');
      });
      document.getElementById('btn-test-synth')?.addEventListener('click', () => {
        const wave = document.getElementById('snd-wave').value;
        const f1 = Number(document.getElementById('snd-f1').value) || 440;
        const f2 = Number(document.getElementById('snd-f2').value) || 880;
        const dur = Number(document.getElementById('snd-dur').value) || 0.25;
        window.SFX?.tone(f1, f2, dur, wave, 0.24);
      });
      document.getElementById('btn-attach-synth')?.addEventListener('click', () => {
        const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
        if (!rt) { this.engine.toast('Select a part first!'); return; }
        rt.data.customSound = {
          wave: document.getElementById('snd-wave').value,
          freq: Number(document.getElementById('snd-f1').value) || 440,
          endFreq: Number(document.getElementById('snd-f2').value) || 880,
          duration: Number(document.getElementById('snd-dur').value) || 0.25
        };
        document.getElementById('sound-editor-modal')?.classList.add('hidden');
        this.engine.log(`🔊 Attached custom synth sound to "${rt.data.name}"!`, 'success');
      });

      document.getElementById('btn-open-api-docs')?.addEventListener('click', () => {
        document.getElementById('api-docs-modal')?.classList.remove('hidden');
      });
      document.getElementById('btn-close-api-docs')?.addEventListener('click', () => {
        document.getElementById('api-docs-modal')?.classList.add('hidden');
      });

      // Rig & Shape Quick Spawners
      document.querySelectorAll('[data-spawn-rig]').forEach(btn => {
        btn.onclick = () => {
          const kind = btn.getAttribute('data-spawn-rig');
          if (kind === 'r6') this.spawnPrefabList([{ name: 'R6_Rig', shape: 'Block', size: [2.5, 5, 2.5], color: '#0284c7', behavior: 'Dummy', params: { name: 'R6 Rig', rigType: 'R6', torsoColor: '#0284c7' } }]);
          else if (kind === 'r15') this.spawnPrefabList([{ name: 'R15_Rig', shape: 'Block', size: [2.5, 5, 2.5], color: '#10b981', behavior: 'Dummy', params: { name: 'R15 Rig', rigType: 'R15', torsoColor: '#10b981' } }]);
          else if (kind === 'quest') this.spawnPrefabList([{ name: 'QuestMentor', shape: 'Block', size: [2.5, 5, 2.5], color: '#059669', behavior: 'QuestNPC', params: { name: 'Quest Mentor', rigType: 'R15', torsoColor: '#059669', dialogText: 'Welcome explorer!' } }]);
          else if (kind === 'guard') this.spawnPrefabList([{ name: 'GuardNPC', shape: 'Block', size: [2.5, 5, 2.5], color: '#dc2626', behavior: 'NPC', params: { name: 'Guard', hp: 100, speed: 13, torsoColor: '#dc2626' } }]);
          else if (kind === 'vehicle') this.spawnPrefabList([{ name: 'LahmacunRover', shape: 'Block', size: [5.5, 2.4, 9.5], color: '#00d2ff', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 58, turnSpeed: 2.3 } }]);
        };
      });

      document.querySelectorAll('[data-insert-shape]').forEach(btn => {
        btn.onclick = () => {
          const sh = btn.getAttribute('data-insert-shape');
          if (sh === 'Spawn') this.spawnPrefabList([{ name: 'SpawnLocation', shape: 'Block', size: [7, 0.6, 7], color: '#10b981', behavior: 'SpawnLocation' }]);
          else this.spawnPrefabList([{ name: sh, shape: sh, size: sh === 'Wedge' ? [6, 4, 8] : [4, 4, 4], color: '#10b981', material: 'Plastic' }]);
        };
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
            this.engine.log(`Error: ${err.message}`, 'err');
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
      sceneTab.innerHTML = `<span>🌍 ${this.engine.worldData?.meta?.title || 'World'} (3D)</span>`;
      sceneTab.onclick = () => this.switchDocTab('__scene__');
      bar.appendChild(sceneTab);

      for (const [partId, label] of this.openScriptTabs.entries()) {
        if (!this.engine.partRuntime.has(partId)) { this.openScriptTabs.delete(partId); continue; }
        const tab = document.createElement('div');
        tab.className = 'doc-tab' + (this.activeDocTab === partId ? ' active' : '');
        tab.innerHTML = `<span>📜 ${label}.gekky</span><span class="close-x" style="opacity:0.7;padding:0 3px">×</span>`;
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
          document.getElementById('ide-script-title').textContent = `${rt.data.name}.gekky`;
          const ta = document.getElementById('script-textarea');
          ta.value = rt.data.script || `-- LahmacunScript for ${rt.data.name}\npart.Touched:Connect(function(player)\n  print('${rt.data.name} touched!');\n}\n`;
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
        for (const rt of this.engine.partRuntime.values()) meshes.push(rt.mesh);
        const hits = ray.intersectObjects(meshes, true);
        if (hits.length > 0) {
          let obj = hits[0].object;
          while (obj && !obj.userData.partId) obj = obj.parent;
          if (obj?.userData?.partId) { this.selectPart(obj.userData.partId); return; }
        }
        this.selectPart(null);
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
        this.camPos.addScaledVector(this._getCamForward(), e.deltaY < 0 ? 5.5 : -5.5);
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
      this.gridHelper.visible = true;
      this.gizmo.enabled = true;
      this.camPos.set(0, 24, 46); this.camYaw = 0; this.camPitch = -0.38;

      this.engine.customFrameHook = (dt) => this._updateStudioFrame(dt);
      this.setToolMode(this.toolMode);
      this.selectPart('__workspace__');
      this.refreshExplorer();
      this.renderDocTabs();
      this.engine.log(`Lahmacun Studio Ready: "${this.engine.worldData.meta.title}"`, 'success');
    }

    closeStudio() {
      if (this.playtesting) this.stopPlaytest();
      this.active = false;
      this.gizmo.detach(); this.gizmo.visible = false; this.gizmo.enabled = false;
      this.gridHelper.visible = false; this.selectionBox.visible = false;
      this.engine.customFrameHook = null;
      document.getElementById('studio-ui')?.classList.add('hidden');
    }

    _updateStudioFrame(dt) {
      if (this.playtesting || this.activeDocTab !== '__scene__') return;
      const typing = document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
      if (!typing) {
        const fast = this.engine.keys['ShiftLeft'] || this.engine.keys['ShiftRight'] ? 2.4 : 1.0;
        const speed = 36 * fast * dt;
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
      copy.name = copy.name + '_Copy';
      copy.position[1] += copy.size[1];
      this.engine.worldData.parts.push(copy);
      this.engine.addPartToScene(copy);
      this.refreshExplorer();
      this.selectPart(copy.id);
      window.SFX?.click();
    }

    deleteSelected() {
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) return;
      this.pushUndo();
      this.openScriptTabs.delete(this.selectedId);
      this.gizmo.detach(); this.gizmo.visible = false; this.selectionBox.visible = false;
      this.engine.removePart(this.selectedId);
      this.selectedId = null;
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
      const rt = id && id !== '__workspace__' ? this.engine.partRuntime.get(id) : null;
      if (rt) {
        this.selectionBox.setFromObject(rt.mesh);
        this.selectionBox.visible = true;
        if (this.toolMode !== 'select' && !this.terrainBrush) {
          this.gizmo.setMode(this.toolMode); this.gizmo.attach(rt.mesh); this.gizmo.visible = true;
        } else { this.gizmo.detach(); this.gizmo.visible = false; }
      } else {
        this.selectionBox.visible = false; this.gizmo.detach(); this.gizmo.visible = false;
      }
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

    refreshExplorer() {
      const list = document.getElementById('explorer-list');
      if (!list || !this.engine.worldData) return;
      const q = (document.getElementById('explorer-search')?.value || '').toLowerCase().trim();
      list.innerHTML = '';

      const wsRow = document.createElement('div');
      wsRow.className = 'explorer-item' + (this.selectedId === '__workspace__' ? ' selected' : '');
      wsRow.dataset.id = '__workspace__';
      wsRow.innerHTML = `<span>🌍 Workspace (${this.engine.worldData.parts.length})</span><span>⚙️</span>`;
      wsRow.onclick = () => this.selectPart('__workspace__');
      list.appendChild(wsRow);

      for (const p of this.engine.worldData.parts) {
        if (q && !p.name.toLowerCase().includes(q) && !p.behavior.toLowerCase().includes(q)) continue;
        const row = document.createElement('div');
        row.className = 'explorer-item' + (this.selectedId === p.id ? ' selected' : '');
        row.dataset.id = p.id;
        const hasScript = p.script && p.script.trim();
        const badge = hasScript ? '📜' : (p.behavior === 'Vehicle' ? '🚗' : p.behavior !== 'Normal' ? '⚡' : '🧊');
        row.innerHTML = `<span>${badge} ${p.name}</span><span style="opacity:0.55;font-size:10px">${p.behavior}</span>`;
        row.onclick = () => this.selectPart(p.id);
        row.ondblclick = () => { this.selectPart(p.id); if (hasScript) this.openScriptEditor(p.id); else this.focusSelected(); };
        list.appendChild(row);
      }
    }

    renderProperties() {
      const box = document.getElementById('properties-panel');
      if (!box || !this.engine.worldData) return;

      if (this.selectedId === '__workspace__') {
        const meta = this.engine.worldData.meta;
        const tools = new Set(meta.starterTools || []);
        box.innerHTML = `
          <div style="font-weight:800;color:#10b981;margin-bottom:4px">🌍 World & Lighting</div>
          <div class="prop-row"><label>Title</label><input id="ws-title" class="prop-input" value="${meta.title || ''}"></div>
          <div class="prop-row"><label>Genre</label>
            <select id="ws-cat" class="prop-select">
              ${['adventure', 'sandbox', 'racing', 'obby', 'roleplay'].map(c => `<option value="${c}" ${meta.category === c ? 'selected' : ''}>${c.toUpperCase()}</option>`).join('')}
            </select>
          </div>
          <div class="prop-row"><label>Description</label><input id="ws-desc" class="prop-input" value="${meta.description || ''}"></div>
          <div class="prop-row"><label>Sky</label>
            <select id="ws-sky" class="prop-select">
              <option value="day" ${meta.sky === 'day' ? 'selected' : ''}>☀️ Day</option>
              <option value="sunset" ${meta.sky === 'sunset' ? 'selected' : ''}>🌇 Sunset</option>
              <option value="night" ${meta.sky === 'night' ? 'selected' : ''}>🌙 Night</option>
            </select>
          </div>
          <div class="prop-row"><label>WalkSpeed</label><input id="ws-speed" type="number" class="prop-input" value="${meta.walkSpeed || 21}"></div>
          <div class="prop-row"><label>JumpPower</label><input id="ws-jump" type="number" class="prop-input" value="${meta.jumpPower || 52}"></div>
          <div class="prop-row"><label>Gravity</label><input id="ws-grav" type="number" class="prop-input" value="${meta.gravity || 115}"></div>
          <div style="font-size:11px;color:#94a3b8;margin-top:6px;font-weight:700">StarterPack Gears:</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;font-size:11.5px">
            <label><input type="checkbox" data-starter="pulsesword" ${tools.has('pulsesword') ? 'checked' : ''}> 🗡️ PulseBlade</label>
            <label><input type="checkbox" data-starter="jetpack" ${tools.has('jetpack') ? 'checked' : ''}> 🚀 Jetpack</label>
            <label><input type="checkbox" data-starter="grapple" ${tools.has('grapple') ? 'checked' : ''}> 🪝 Grapple</label>
            <label><input type="checkbox" data-starter="speedcoil" ${tools.has('speedcoil') ? 'checked' : ''}> ⚡ SpeedCoil</label>
          </div>
        `;
        box.querySelector('#ws-title').oninput = (e) => { meta.title = e.target.value; this.renderDocTabs(); };
        box.querySelector('#ws-cat').onchange = (e) => { meta.category = e.target.value; };
        box.querySelector('#ws-desc').oninput = (e) => { meta.description = e.target.value; };
        box.querySelector('#ws-sky').onchange = (e) => { meta.sky = e.target.value; this.engine.applySky(meta.sky); };
        box.querySelector('#ws-speed').onchange = (e) => { meta.walkSpeed = parseFloat(e.target.value) || 21; };
        box.querySelector('#ws-jump').onchange = (e) => { meta.jumpPower = parseFloat(e.target.value) || 52; };
        box.querySelector('#ws-grav').onchange = (e) => { meta.gravity = parseFloat(e.target.value) || 115; };
        box.querySelectorAll('[data-starter]').forEach(chk => {
          chk.onchange = () => {
            const arr = [];
            box.querySelectorAll('[data-starter]:checked').forEach(c => arr.push(c.getAttribute('data-starter')));
            meta.starterTools = arr;
          };
        });
        return;
      }

      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) { box.innerHTML = `<div style="color:#64748b;font-size:11.5px;padding:12px;text-align:center">Select an object in Explorer or 3D scene.</div>`; return; }

      const d = rt.data;
      const swatches = QUICK_COLORS.map(c => `<div class="color-swatch" data-qcol="${c}" style="background:${c}"></div>`).join('');
      const hasScript = d.script && d.script.trim().length > 0;

      box.innerHTML = `
        <button id="btn-open-script" class="btn ${hasScript ? 'btn-play' : 'btn-accent'}" style="width:100%;justify-content:center;margin-bottom:4px;font-size:12px">
          📜 ${hasScript ? 'Edit LahmacunScript' : '+ Add LahmacunScript'}
        </button>
        <div class="prop-row"><label>Name</label><input id="pr-name" class="prop-input" value="${d.name}"></div>
        <div class="prop-row"><label>Shape</label>
          <select id="pr-shape" class="prop-select">
            ${['Block', 'Sphere', 'Cylinder', 'Wedge'].map(s => `<option value="${s}" ${d.shape === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="prop-row"><label>Color</label><input id="pr-color" type="color" class="prop-input" style="height:26px;padding:2px" value="${d.color || '#94a3b8'}"></div>
        <div class="swatch-row">${swatches}</div>
        <div class="prop-row"><label>Material</label>
          <select id="pr-mat" class="prop-select">
            ${['Plastic', 'SmoothPlastic', 'Neon', 'Grass', 'Wood', 'Brick', 'Metal', 'Glass', 'Ice', 'Lava', 'ForceField'].map(m => `<option value="${m}" ${d.material === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
        </div>
        <div class="prop-row"><label>Transparency</label><input id="pr-trans" type="number" step="0.1" min="0" max="0.95" class="prop-input" value="${d.transparency || 0}"></div>
        <div class="prop-row"><label>Position</label>
          <div class="vec3-inputs">
            <input id="pr-px" type="number" step="0.5" class="prop-input" value="${d.position[0]}">
            <input id="pr-py" type="number" step="0.5" class="prop-input" value="${d.position[1]}">
            <input id="pr-pz" type="number" step="0.5" class="prop-input" value="${d.position[2]}">
          </div>
        </div>
        <div class="prop-row"><label>Size</label>
          <div class="vec3-inputs">
            <input id="pr-sx" type="number" step="0.5" min="0.2" class="prop-input" value="${d.size[0]}">
            <input id="pr-sy" type="number" step="0.5" min="0.2" class="prop-input" value="${d.size[1]}">
            <input id="pr-sz" type="number" step="0.5" min="0.2" class="prop-input" value="${d.size[2]}">
          </div>
        </div>
        <div class="prop-row"><label>Rotation</label>
          <div class="vec3-inputs">
            <input id="pr-rx" type="number" step="15" class="prop-input" value="${d.rotation?.[0] || 0}">
            <input id="pr-ry" type="number" step="15" class="prop-input" value="${d.rotation?.[1] || 0}">
            <input id="pr-rz" type="number" step="15" class="prop-input" value="${d.rotation?.[2] || 0}">
          </div>
        </div>
        <div class="prop-row"><label>CanCollide</label><input id="pr-collide" type="checkbox" ${d.canCollide !== false ? 'checked' : ''}></div>
        <div class="prop-row"><label>Behavior</label>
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
        d.name = e.target.value || 'Part';
        if (this.openScriptTabs.has(d.id)) this.openScriptTabs.set(d.id, d.name);
        this.refreshExplorer(); this.renderDocTabs();
      };
      box.querySelector('#pr-shape').onchange = (e) => { d.shape = e.target.value; rebuild(); };
      box.querySelector('#pr-color').oninput = (e) => { d.color = e.target.value; rebuild(); };
      box.querySelectorAll('[data-qcol]').forEach(sw => { sw.onclick = () => { d.color = sw.getAttribute('data-qcol'); rebuild(); this.renderProperties(); }; });
      box.querySelector('#pr-mat').onchange = (e) => { d.material = e.target.value; rebuild(); };
      box.querySelector('#pr-trans').onchange = (e) => { d.transparency = THREE.MathUtils.clamp(parseFloat(e.target.value) || 0, 0, 0.95); rebuild(); };
      box.querySelector('#pr-collide').onchange = (e) => { d.canCollide = e.target.checked; };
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

      document.body.classList.add('studio-play-active');
      document.getElementById('studio-ui')?.classList.add('playtesting');
      document.querySelectorAll('.btn-studio-play-trigger').forEach(b => b.classList.add('hidden'));
      document.querySelectorAll('.btn-studio-stop-trigger').forEach(b => b.classList.remove('hidden'));
      document.getElementById('play-hud')?.classList.remove('hidden');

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
      this.selectPart('__workspace__');
      this.app.refreshAccountHeader();
    }

    saveProject() {
      if (!this.engine.worldData) return;
      this.app.saveCustomWorld(this.engine.worldData);
      window.SFX?.buy();
      this.engine.log(`💾 Saved "${this.engine.worldData.meta.title}"`, 'success');
    }

    async publishToPlatform() {
      if (!this.engine.worldData) return;
      this.saveProject();
      const meta = this.engine.worldData.meta;
      const res = await window.LahmacunAuth.publishStudioGame({
        id: meta.id,
        title: meta.title || 'My Lahmacun World',
        description: meta.description || 'Created in Lahmacun Studio',
        category: meta.category || 'adventure',
        world: this.engine.worldData
      });
      if (res?.ok) {
        meta.id = res.gameId;
        window.SFX?.victory();
        this.engine.log(`🚀 Published "${meta.title}" to Lahmacun Blox Discover (${res.gameId})!`, 'success');
        this.engine.toast(`🚀 Published "${meta.title}" to Lahmacun Blox!`);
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
