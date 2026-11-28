// LAHMACUNBLOX Starter Worlds: Baseplate removed from public catalog (ONLY Tutorial + Studio-Published Games!)
(function () {
  let _uid = 1;
  function p(overrides) {
    return Object.assign({
      id: 'p_' + (_uid++),
      name: 'Parca',
      shape: 'Block',
      position: [0, 2, 0],
      size: [4, 1, 4],
      rotation: [0, 0, 0],
      color: '#94a3b8',
      material: 'Plastic',
      transparency: 0,
      anchored: true,
      canCollide: true,
      locked: false,
      castShadow: true,
      behavior: 'Normal',
      params: {},
      script: ''
    }, overrides);
  }

  // Blank Studio Workspace Template (for LahmacunStudio "Yeni Proje" only — NOT listed as Baseplate on Discover!)
  function createStudioStarterWorld() {
    _uid = 100;
    const parts = [
      p({ name: 'AnaZemin', position: [0, 0, 0], size: [256, 2, 256], color: '#334155', material: 'Plastic', locked: true }),
      p({ name: 'SpawnLocation', position: [0, 1.3, 0], size: [8, 0.6, 8], color: '#64748b', behavior: 'SpawnLocation' })
    ];

    return {
      meta: {
        id: 'studio_project_' + Date.now(),
        title: 'Yeni LahmacunBlox Oyunu',
        author: 'Geliştirici',
        category: 'adventure',
        description: 'LahmacunStudio ile geliştirildi.',
        sky: 'day',
        clockTime: 14,
        brightness: 1.35,
        fogEnd: 650,
        gravity: 115,
        walkSpeed: 21,
        jumpPower: 52,
        starterTools: [],
        quests: [],
        starterGui: []
      },
      parts
    };
  }

  // Official Interactive Tutorial Experience
  function createTutorialWorld() {
    _uid = 300;
    const parts = [];

    parts.push(p({ name: 'BaslangicMeydani', position: [0, 0, 0], size: [64, 2, 64], color: '#1e293b', material: 'Plastic' }));
    parts.push(p({ name: 'MeydanCerceve', position: [0, 1.05, 0], size: [56, 0.2, 56], color: '#0f172a', material: 'SmoothPlastic' }));
    parts.push(p({ name: 'SpawnLocation', position: [0, 1.35, 18], size: [7, 0.5, 7], color: '#64748b', behavior: 'SpawnLocation' }));

    parts.push(p({
      name: 'Rehber_Usta',
      position: [0, 3.6, 4],
      size: [2.5, 5, 2.5],
      color: '#0d69ac',
      behavior: 'QuestNPC',
      params: {
        name: 'Rehber Usta',
        rigType: 'R6',
        torsoColor: '#0d69ac',
        legColor: '#4b974b',
        dialogText: 'LahmacunBlox\'a hoş geldin! Köprüden geç, üst terastan Kılıç ve Jetpack al, araçla Bitiş Kupasına ulaş!'
      }
    }));

    parts.push(p({ name: 'KopruYolu', position: [0, 0.5, -46], size: [12, 1.5, 28], color: '#334155', material: 'Plastic' }));
    for (let i = 0; i < 5; i++) {
      const z = -36 - i * 5;
      parts.push(p({
        name: `Yildiz_${i + 1}`,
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

    parts.push(p({ name: 'ZiplatmaPlakasi', position: [0, 1.4, -58], size: [5.5, 0.6, 5.5], color: '#00f5d4', material: 'Neon', behavior: 'JumpPad', params: { power: 82 } }));
    parts.push(p({ name: 'UstTeras', position: [0, 14, -84], size: [38, 2, 32], color: '#0284c7', material: 'Plastic' }));
    parts.push(p({ name: 'KontrolNoktasi_2', position: [0, 15.3, -72], size: [6, 0.5, 6], color: '#10b981', material: 'Neon', behavior: 'Checkpoint', params: { stage: 2 } }));

    parts.push(p({ name: 'JetpackStandi', position: [-9, 15.4, -86], size: [4.2, 0.7, 4.2], color: '#38bdf8', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'jetpack' } }));
    parts.push(p({ name: 'KilicStandi', position: [9, 15.4, -86], size: [4.2, 0.7, 4.2], color: '#ef4444', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'pulsesword' } }));

    parts.push(p({ name: 'PistRampasi', shape: 'Wedge', position: [28, 7.5, -84], size: [12, 13, 22], rotation: [0, -90, 0], color: '#f59e0b', material: 'Plastic' }));
    parts.push(p({ name: 'YarisPisti', position: [68, 0, -84], size: [64, 2, 34], color: '#1e293b', material: 'SmoothPlastic' }));
    parts.push(p({ name: 'PistSeridi', position: [68, 1.05, -84], size: [54, 0.15, 1.5], color: '#fde047', material: 'Neon' }));
    parts.push(p({
      name: 'LahmacunAraci',
      position: [46, 2.8, -84],
      size: [5.5, 2.4, 9.5],
      color: '#ef4444',
      material: 'Metal',
      behavior: 'Vehicle',
      params: { maxSpeed: 58, turnSpeed: 2.4 }
    }));

    parts.push(p({ name: 'BitisKupasi', shape: 'Cylinder', position: [92, 4.5, -84], size: [3.8, 6.5, 3.8], color: '#fde047', material: 'Neon', behavior: 'Victory' }));

    return {
      meta: {
        id: 'builtin_tutorial',
        titleKey: 'world_tutorial_title',
        descKey: 'world_tutorial_desc',
        title: 'LahmacunBlox Başlangıç Adası (Eğitim)',
        author: 'LahmacunBlox',
        category: 'tutorial',
        description: 'Klasik R6 hareketlerini, Linked Sword kılıcını, Jetpack uçuşunu ve araç sürmeyi dene; kendi oyununu yapmak için LahmacunStudio\'yu aç!',
        sky: 'day',
        gravity: 115,
        walkSpeed: 21,
        jumpPower: 53,
        starterTools: ['pulsesword', 'speedcoil'],
        quests: [
          { id: 'q_coins', titleKey: 'quest_collect_5_coins', type: 'coins', goal: 50, rewardCoins: 0, rewardXp: 150 },
          { id: 'q_finish', titleKey: 'quest_reach_trophy', type: 'victory', goal: 1, rewardCoins: 0, rewardXp: 250 }
        ],
        starterGui: []
      },
      parts
    };
  }

  window.BloxPresets = {
    getBuiltInGames() {
      // Baseplate is deleted from Discover! Only Tutorial + Studio-published community games appear here.
      const w = createTutorialWorld();
      return [{
        id: 'builtin_tutorial',
        icon: '🏰',
        badgeKey: 'badge_official_tutorial',
        category: 'tutorial',
        gradient: 'linear-gradient(135deg, #1d4ed8, #0f172a, #b91c1c)',
        factory: createTutorialWorld,
        titleKey: w.meta.titleKey,
        descKey: w.meta.descKey,
        title: w.meta.title,
        description: w.meta.description,
        world: w
      }];
    },
    createById(id) {
      if (id === 'builtin_tutorial') return createTutorialWorld();
      return createStudioStarterWorld();
    },
    createEmptyBaseplate: createStudioStarterWorld,
    makePart: p
  };
})();
