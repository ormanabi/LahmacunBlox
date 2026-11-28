// LAHMACUNBLOX Starter Worlds: ONLY the Interactive "Nasıl Oynanır?" Tutorial Game is built-in!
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

  // Blank Studio Workspace Template (for LahmacunStudio "Yeni Proje" only — NOT in Games catalog!)
  function createStudioStarterWorld() {
    _uid = 100;
    const parts = [
      p({ name: 'AnaZemin', position: [0, 0, 0], size: [256, 2, 256], color: '#273244', material: 'Plastic', locked: true }),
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

  // Official Step-by-Step "Nasıl Oynanır?" (How to Play) Experience — The ONLY Built-In Platform Game!
  function createTutorialWorld() {
    _uid = 300;
    const parts = [];

    // Adım 1: Başlangıç Meydanı & Hareket Eğitimi
    parts.push(p({ name: 'BaslangicMeydani', position: [0, 0, 0], size: [68, 2, 68], color: '#1e293b', material: 'Plastic', locked: true }));
    parts.push(p({ name: 'MeydanCerceve', position: [0, 1.05, 0], size: [58, 0.2, 58], color: '#0f172a', material: 'SmoothPlastic', locked: true }));
    parts.push(p({ name: 'SpawnLocation', position: [0, 1.35, 20], size: [8, 0.5, 8], color: '#3b82f6', behavior: 'SpawnLocation' }));

    // Adım 1 Rehber NPC + Source Fizik Kutuları
    parts.push(p({
      name: 'Egitmen_Usta',
      position: [-6, 3.6, 8],
      size: [2.5, 5, 2.5],
      color: '#1d4ed8',
      behavior: 'QuestNPC',
      params: {
        name: 'Eğitmen Usta [E]',
        rigType: 'R6',
        headColor: '#eab696',
        torsoColor: '#1d4ed8',
        legColor: '#1e293b',
        dialogText: 'Adım 1: [V] tuşuyla Birinci Şahıs (FPS) modunu aç, [E] ile fizik kutularını tutup Sol Tık ile fırlat, [F] ile feneri aç!'
      }
    }));

    parts.push(p({ name: 'FizikKutusu_1', position: [6, 3.5, 11], size: [2.8, 2.8, 2.8], color: '#ea580c', material: 'SourceDevOrange', anchored: false }));
    parts.push(p({ name: 'FizikKutusu_2', position: [9.5, 3.5, 11], size: [2.8, 2.8, 2.8], color: '#b45309', material: 'Wood', anchored: false }));

    // Adım 2 NPC: Sohbet & Eşya Kuşanma
    parts.push(p({
      name: 'Silah_Ustasi',
      position: [7, 3.6, -12],
      size: [2.5, 5, 2.5],
      color: '#059669',
      behavior: 'QuestNPC',
      params: {
        name: 'Ekipman Rehberi [E]',
        rigType: 'R6',
        headColor: '#dfa684',
        torsoColor: '#059669',
        legColor: '#0f172a',
        dialogText: 'Adım 2: Alt çubuktan [1], [2], [3] tuşlarıyla Levye, Fizik Silahı ve Kılıcı kuşan! FPS modunda [V] vuruş hissini dene!'
      }
    }));

    // Köprü & Yıldızlar
    parts.push(p({ name: 'EgitimKoprusu', position: [0, 0.5, -48], size: [12, 1.5, 32], color: '#334155', material: 'Plastic' }));
    for (let i = 0; i < 5; i++) {
      const z = -36 - i * 5.5;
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

    // Adım 3: Zıplatma Trambolini & Jetpack Terası
    parts.push(p({ name: 'ZiplatmaTrambolini', position: [0, 1.4, -61], size: [6, 0.6, 6], color: '#00f5d4', material: 'Neon', behavior: 'JumpPad', params: { power: 84 } }));
    parts.push(p({ name: 'UstTeras', position: [0, 14, -86], size: [40, 2, 34], color: '#0284c7', material: 'Plastic' }));
    parts.push(p({ name: 'KontrolNoktasi_2', position: [0, 15.3, -73], size: [6, 0.5, 6], color: '#10b981', material: 'Neon', behavior: 'Checkpoint', params: { stage: 2 } }));

    parts.push(p({ name: 'JetpackStandi', position: [-9, 15.4, -88], size: [4.2, 0.7, 4.2], color: '#38bdf8', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'jetpack' } }));
    parts.push(p({ name: 'KilicStandi', position: [9, 15.4, -88], size: [4.2, 0.7, 4.2], color: '#ef4444', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'pulsesword' } }));

    // Adım 4: Rampa, Spor Araba & Bitiş Kupası
    parts.push(p({ name: 'PistRampasi', shape: 'Wedge', position: [29, 7.5, -86], size: [12, 13, 22], rotation: [0, -90, 0], color: '#f59e0b', material: 'Plastic' }));
    parts.push(p({ name: 'YarisPisti', position: [70, 0, -86], size: [66, 2, 36], color: '#1e293b', material: 'SmoothPlastic' }));
    parts.push(p({ name: 'PistSeridi', position: [70, 1.05, -86], size: [56, 0.15, 1.5], color: '#fde047', material: 'Neon' }));
    parts.push(p({
      name: 'LahmacunAraci',
      position: [47, 2.8, -86],
      size: [5.5, 2.4, 9.5],
      color: '#ef4444',
      material: 'Metal',
      behavior: 'Vehicle',
      params: { maxSpeed: 60, turnSpeed: 2.4 }
    }));

    parts.push(p({ name: 'BitisKupasi', shape: 'Cylinder', position: [94, 4.5, -86], size: [3.8, 6.5, 3.8], color: '#fde047', material: 'Neon', behavior: 'Victory' }));

    return {
      meta: {
        id: 'builtin_tutorial',
        titleKey: 'world_tutorial_title',
        descKey: 'world_tutorial_desc',
        title: 'Nasıl Oynanır? — Başlangıç Eğitimi',
        author: 'LahmacunBlox',
        category: 'tutorial',
        description: 'LahmacunBlox\'u adım adım öğren: R6 yürüyüş ve zıplama, sohbet balonu, Linked Sword & Jetpack kuşanma ve spor araba sürüşü!',
        sky: 'day',
        gravity: 115,
        walkSpeed: 21,
        jumpPower: 53,
        starterTools: ['crowbar', 'physgun', 'pulsesword', 'speedcoil'],
        quests: [
          { id: 'q_coins', titleKey: 'quest_collect_5_coins', type: 'coins', goal: 50, rewardCoins: 0, rewardXp: 150 },
          { id: 'q_finish', titleKey: 'quest_reach_trophy', type: 'victory', goal: 1, rewardCoins: 0, rewardXp: 250 }
        ],
        starterGui: [
          {
            id: 'gui_tut_hint',
            type: 'TextLabel',
            name: 'NasilOynanirRehber',
            x: 34,
            y: 2,
            w: 480,
            h: 34,
            bg: 'rgba(11, 16, 27, 0.78)',
            color: '#7dd3fc',
            borderColor: 'rgba(56, 189, 248, 0.35)',
            borderWidth: 1,
            borderRadius: 99,
            fontSize: 12,
            text: '🎥 [V] FPS Modu • [E] Kutu Tut / Araç • [F] Fener • [C] Eğil • [1-4] Silahlar'
          }
        ]
      },
      parts
    };
  }

  window.BloxPresets = {
    getBuiltInGames() {
      // ONLY the "How to Play" tutorial experience is built-in!
      const w = createTutorialWorld();
      return [{
        id: 'builtin_tutorial',
        icon: '🎓',
        badgeKey: 'badge_official_tutorial',
        category: 'tutorial',
        gradient: 'linear-gradient(135deg, #10b981 0%, #0284c7 55%, #1e1b4b 100%)',
        factory: createTutorialWorld,
        titleKey: w.meta.titleKey,
        descKey: w.meta.descKey,
        title: w.meta.title,
        description: w.meta.description,
        likes: 100,
        plays: 1,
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
