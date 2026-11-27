// LAHMACUN BLOX Official Starter Worlds: ONLY Classic Baseplate & Interactive Tutorial Island!
// (All other games on the platform are built & published exclusively via Lahmacun Studio!)
(function () {
  let _uid = 1;
  function p(overrides) {
    return Object.assign({
      id: 'p_' + (_uid++),
      name: 'Part',
      shape: 'Block',
      position: [0, 2, 0],
      size: [4, 1, 4],
      rotation: [0, 0, 0],
      color: '#94a3b8',
      material: 'Plastic',
      transparency: 0,
      anchored: true,
      canCollide: true,
      behavior: 'Normal',
      params: {},
      script: ''
    }, overrides);
  }

  // ==================== 1. CLASSIC BASEPLATE ====================
  function createBaseplateWorld() {
    _uid = 100;
    const parts = [
      p({ name: 'Baseplate', position: [0, 0, 0], size: [256, 2, 256], color: '#475569', material: 'Plastic' }),
      p({ name: 'SpawnLocation', position: [0, 1.3, 0], size: [8, 0.6, 8], color: '#10b981', behavior: 'SpawnLocation' }),
      // Driveable Lahmacun Sports Rover parked nearby for testing physics & driving!
      p({ name: 'LahmacunRover', position: [14, 2.8, -10], size: [5.5, 2.4, 9.5], color: '#00d2ff', material: 'Metal', behavior: 'Vehicle', params: { maxSpeed: 54, turnSpeed: 2.3 } })
    ];

    return {
      meta: {
        id: 'builtin_baseplate',
        titleKey: 'world_baseplate_title',
        descKey: 'world_baseplate_desc',
        title: 'Classic Baseplate',
        author: 'Lahmacun Blox',
        category: 'sandbox',
        description: 'Clean 256x256 studded Baseplate with a driveable Lahmacun Rover. Open Lahmacun Studio to build and publish your own worlds!',
        sky: 'day',
        gravity: 115,
        walkSpeed: 21,
        jumpPower: 52,
        starterTools: [],
        quests: [
          { id: 'q_explore', titleKey: 'quest_explore_baseplate', goal: 1, rewardCoins: 25, rewardXp: 50 }
        ]
      },
      parts
    };
  }

  // ==================== 2. INTERACTIVE LAHMACUN BLOX TUTORIAL ====================
  function createTutorialWorld() {
    _uid = 300;
    const parts = [];

    // Main Welcome Plaza
    parts.push(p({ name: 'TutorialPlaza', position: [0, 0, 0], size: [64, 2, 64], color: '#1e293b', material: 'Plastic' }));
    parts.push(p({ name: 'PlazaTrim', position: [0, 1.05, 0], size: [56, 0.2, 56], color: '#0f172a', material: 'SmoothPlastic' }));
    parts.push(p({ name: 'SpawnLocation', position: [0, 1.35, 18], size: [7, 0.5, 7], color: '#10b981', behavior: 'SpawnLocation' }));

    // Step 1: Guide NPC Mentor (Quest Giver)
    parts.push(p({
      name: 'Mentor_Atlas',
      position: [0, 3.6, 4],
      size: [2.5, 5, 2.5],
      color: '#10b981',
      behavior: 'QuestNPC',
      params: {
        name: 'Guide Atlas',
        rigType: 'R15',
        torsoColor: '#059669',
        legColor: '#0f172a',
        dialogKey: 'tut_npc_welcome',
        questId: 'collect_coins'
      }
    }));

    // Step 2: Movement, Jump Pads & Lahmacun Coin Collection Bridge
    parts.push(p({ name: 'BridgeWalkway', position: [0, 0.5, -46], size: [12, 1.5, 28], color: '#334155', material: 'Plastic' }));
    for (let i = 0; i < 5; i++) {
      const z = -36 - i * 5;
      parts.push(p({
        name: `LahmacunCoin_${i + 1}`,
        shape: 'Cylinder',
        position: [0, 3.2, z],
        size: [2.0, 0.45, 2.0],
        rotation: [0, 0, 90],
        color: '#fbbf24',
        material: 'Neon',
        canCollide: false,
        behavior: 'Coin',
        params: { value: 15 }
      }));
    }

    // Elevated Acrobatics Terrace + JumpPad
    parts.push(p({ name: 'JumpPad_Step2', position: [0, 1.4, -58], size: [5.5, 0.6, 5.5], color: '#00f5d4', material: 'Neon', behavior: 'JumpPad', params: { power: 82 } }));
    parts.push(p({ name: 'UpperTerrace', position: [0, 14, -84], size: [38, 2, 32], color: '#0284c7', material: 'Plastic' }));
    parts.push(p({ name: 'Checkpoint_Stage2', position: [0, 15.3, -72], size: [6, 0.5, 6], color: '#10b981', material: 'Neon', behavior: 'Checkpoint', params: { stage: 2 } }));

    // Gear Equip Pedestals on Upper Terrace
    parts.push(p({ name: 'JetpackPedestal', position: [-9, 15.4, -86], size: [4.2, 0.7, 4.2], color: '#38bdf8', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'jetpack' } }));
    parts.push(p({ name: 'PulseSwordPedestal', position: [9, 15.4, -86], size: [4.2, 0.7, 4.2], color: '#a855f7', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'pulsesword' } }));

    // Ramp Down to Vehicle Test Track!
    parts.push(p({ name: 'TrackRamp', shape: 'Wedge', position: [28, 7.5, -84], size: [12, 13, 22], rotation: [0, -90, 0], color: '#f59e0b', material: 'Plastic' }));
    parts.push(p({ name: 'RaceTrackStraight', position: [68, 0, -84], size: [64, 2, 34], color: '#1e293b', material: 'SmoothPlastic' }));
    parts.push(p({ name: 'TrackStripe', position: [68, 1.05, -84], size: [54, 0.15, 1.5], color: '#fde047', material: 'Neon' }));
    parts.push(p({
      name: 'TutorialRover',
      position: [46, 2.8, -84],
      size: [5.5, 2.4, 9.5],
      color: '#10b981',
      material: 'Metal',
      behavior: 'Vehicle',
      params: { maxSpeed: 58, turnSpeed: 2.4 }
    }));

    // Completion Trophy at End of Track!
    parts.push(p({ name: 'TutorialFinishTrophy', shape: 'Cylinder', position: [92, 4.5, -84], size: [3.8, 6.5, 3.8], color: '#fde047', material: 'Neon', behavior: 'Victory' }));

    return {
      meta: {
        id: 'builtin_tutorial',
        titleKey: 'world_tutorial_title',
        descKey: 'world_tutorial_desc',
        title: 'Lahmacun Blox Interactive Tutorial',
        author: 'Lahmacun Blox',
        category: 'tutorial',
        description: 'Learn movement, R6/R15 animation, quests, Jetpack flight, vehicle driving, VR mode, and how to publish your own games in Lahmacun Studio!',
        sky: 'day',
        gravity: 115,
        walkSpeed: 21,
        jumpPower: 53,
        starterTools: ['speedcoil'],
        quests: [
          { id: 'q_coins', titleKey: 'quest_collect_5_coins', type: 'coins', goal: 50, rewardCoins: 75, rewardXp: 150 },
          { id: 'q_finish', titleKey: 'quest_reach_trophy', type: 'victory', goal: 1, rewardCoins: 120, rewardXp: 250 }
        ]
      },
      parts
    };
  }

  window.BloxPresets = {
    getBuiltInGames() {
      return [
        {
          id: 'builtin_tutorial',
          icon: '🎓',
          badgeKey: 'badge_official_tutorial',
          category: 'tutorial',
          gradient: 'linear-gradient(135deg, #059669, #0284c7, #6d28d9)',
          factory: createTutorialWorld
        },
        {
          id: 'builtin_baseplate',
          icon: '🧱',
          badgeKey: 'badge_starter_sandbox',
          category: 'sandbox',
          gradient: 'linear-gradient(135deg, #1e293b, #334155, #0f766e)',
          factory: createBaseplateWorld
        }
      ].map(item => {
        const w = item.factory();
        return Object.assign(item, {
          titleKey: w.meta.titleKey,
          descKey: w.meta.descKey,
          title: w.meta.title,
          description: w.meta.description,
          world: w
        });
      });
    },
    createById(id) {
      if (id === 'builtin_tutorial') return createTutorialWorld();
      return createBaseplateWorld();
    },
    createEmptyBaseplate: createBaseplateWorld,
    makePart: p
  };
})();
