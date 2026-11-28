// LAHMACUNBLOX v8.0 — Realistic 15-Joint Articulated Humanoid Figure & AAA Source First-Person Viewmodel System
// Replaces boxy blocks with an anatomical sculpted character: contoured head/jaw/ears/3D eyes, tapered V-chest & pelvis,
// ball-jointed shoulders, bending elbows & forearms, sculpted hands, bending knees, calves & contoured tactical sneakers,
// PLUS a dedicated camera-space 3D First-Person Viewmodel (arms, gloves, weapon sway, walk bob, landing kick & melee combos)!
(function () {
  const DEFAULT_AVATAR = {
    name: 'Oyuncu',
    rigType: 'R6',
    headColor: '#eab696',
    torsoColor: '#1d4ed8',
    leftArmColor: '#1d4ed8',
    rightArmColor: '#1d4ed8',
    leftLegColor: '#1e293b',
    rightLegColor: '#1e293b',
    hair: 'spiky',
    hat: 'none',
    face: 'smile',
    shirt: 'jacket',
    backItem: 'none',
    trail: 'none',
    isFounder: false,
    customPixels: Array(64).fill('transparent')
  };

  const OUTFIT_PRESETS = {
    classic_noob: {
      rigType: 'R6', headColor: '#eab696', torsoColor: '#1d4ed8', leftArmColor: '#1d4ed8', rightArmColor: '#1d4ed8',
      leftLegColor: '#0f172a', rightLegColor: '#0f172a', hair: 'spiky', hat: 'none', face: 'smile', shirt: 'jacket', backItem: 'none', trail: 'none'
    },
    bloxxer_2008: {
      rigType: 'R6', headColor: '#dfa684', torsoColor: '#18181b', leftArmColor: '#18181b', rightArmColor: '#18181b',
      leftLegColor: '#09090b', rightLegColor: '#09090b', hair: 'shaggy', hat: 'shades', face: 'cool', shirt: 'bloxxer', backItem: 'swordpack', trail: 'none'
    },
    dominus_lord: {
      rigType: 'R6', headColor: '#f1ccb8', torsoColor: '#111827', leftArmColor: '#1f2937', rightArmColor: '#1f2937',
      leftLegColor: '#09090b', rightLegColor: '#09090b', hair: 'none', hat: 'dominus_empyreus', face: 'determined', shirt: 'armor', backItem: 'cape', trail: 'prism'
    },
    builder_2008: {
      rigType: 'R6', headColor: '#d49573', torsoColor: '#ea580c', leftArmColor: '#ea580c', rightArmColor: '#ea580c',
      leftLegColor: '#1e293b', rightLegColor: '#1e293b', hair: 'none', hat: 'builders_hardhat', face: 'chill', shirt: 'gekky_core', backItem: 'none', trail: 'none'
    }
  };

  const SHOP_CATALOG = [
    { id: 'founder_crown', founderOnly: true, category: 'hat', value: 'founder_crown', label: '👑 Kurucu Altın Tacı', icon: '👑', price: 0 },
    { id: 'quantum_wings', founderOnly: true, category: 'backItem', value: 'quantum_wings', label: '🌌 Kurucu Alev Kanatları', icon: '🌌', price: 0 },
    { id: 'founder_aura', founderOnly: true, category: 'trail', value: 'founder_aura', label: '⚡ Kurucu Yıldırım Aurası', icon: '⚡', price: 0 },

    { id: 'hat_shades', category: 'hat', value: 'shades', label: 'Taktik Aviator Gözlük', icon: '🕶️', price: 0 },
    { id: 'hat_visor', category: 'hat', value: 'visor', label: 'Spor Kırmızı Vizör Şapka', icon: '🥽', price: 0 },
    { id: 'hat_hardhat', category: 'hat', value: 'builders_hardhat', label: 'Saha Mühendisi Bareti', icon: '👷', price: 0 },
    { id: 'hat_dominus_emp', category: 'hat', value: 'dominus_empyreus', label: 'Dominus Empyreus Başlığı', icon: '🤍', price: 0 },
    { id: 'hat_dominus_inf', category: 'hat', value: 'dominus_inferno', label: 'Dominus Infernus (Ateş)', icon: '🔥', price: 0 },
    { id: 'hat_valkyrie', category: 'hat', value: 'valkyrie', label: 'Valkyrie Kanatlı Miğfer', icon: '🪽', price: 0 },
    { id: 'hat_fedora', category: 'hat', value: 'sparkle_fedora', label: 'Gece Fedorası', icon: '🎩', price: 0 },
    { id: 'hat_viking', category: 'hat', value: 'bluesteel_viking', label: 'Çelik Kuzey Miğferi', icon: '⚔️', price: 0 },
    { id: 'hat_tophat', category: 'hat', value: 'tophat', label: 'Kırmızı Şeritli Silindir', icon: '🎩', price: 0 },
    { id: 'hat_teapot', category: 'hat', value: 'teapot', label: 'Efsanevi Demlik Başlık', icon: '🫖', price: 0 },
    { id: 'hat_icecrown', category: 'hat', value: 'ice_crown', label: 'Kristal Buz Tacı', icon: '❄️', price: 0 },
    { id: 'hat_ninjamask', category: 'hat', value: 'ninja_mask', label: 'Taktik Gölge Maskesi', icon: '🥷', price: 0 },

    { id: 'hair_spiky', category: 'hair', value: 'spiky', label: 'Modern Dokulu Kısa Saç', icon: '💇', price: 0 },
    { id: 'hair_shaggy', category: 'hair', value: 'shaggy', label: 'Dalgalı Kahverengi Saç', icon: '🧑', price: 0 },
    { id: 'hair_long', category: 'hair', value: 'long', label: 'Uzun Akıcı Saç', icon: '✨', price: 0 },

    { id: 'back_swordpack', category: 'backItem', value: 'swordpack', label: 'Sırtta Çapraz Çelik Kılıçlar', icon: '⚔️', price: 0 },
    { id: 'back_cape', category: 'backItem', value: 'cape', label: 'Kraliyet Pelerini', icon: '🧣', price: 0 },
    { id: 'back_jetwings', category: 'backItem', value: 'jetwings', label: 'Taktik Çelik Kanatlar', icon: '🛸', price: 0 },
    { id: 'trail_solar', category: 'trail', value: 'solar', label: 'Plazma Ateş İzi', icon: '🔥', price: 0 },
    { id: 'trail_prism', category: 'trail', value: 'prism', label: 'Foton Yıldız İzi', icon: '🌈', price: 0 },

    { id: 'gear_crowbar', category: 'gear', value: 'crowbar', label: 'Source Levye (Crowbar)', icon: '🔧', price: 0 },
    { id: 'gear_physgun', category: 'gear', value: 'physgun', label: 'Source Fizik Silahı (Physgun)', icon: '🔫', price: 0 },
    { id: 'gear_pulsesword', category: 'gear', value: 'pulsesword', label: 'Çelik Şövalye Kılıcı', icon: '🗡️', price: 0 },
    { id: 'gear_jetpack', category: 'gear', value: 'jetpack', label: 'Taktik Jetpack', icon: '🚀', price: 0 },
    { id: 'gear_speedcoil', category: 'gear', value: 'speedcoil', label: 'Kinetik Hız Bobini', icon: '🌀', price: 0 },
    { id: 'gear_grapple', category: 'gear', value: 'grapple', label: 'Taktik Kanca (Grapple)', icon: '🪝', price: 0 }
  ];

  function damp(cur, target, lambda, dt) {
    return THREE.MathUtils.lerp(cur, target, 1 - Math.exp(-lambda * dt));
  }

  // Upgrade legacy yellow-noob default profiles automatically to realistic human skin & sleek outfit!
  function normalizeRealisticColors(rawCfg) {
    const c = Object.assign({}, DEFAULT_AVATAR, rawCfg || {}, { rigType: 'R6' });
    const hLow = String(c.headColor || '').toLowerCase();
    const lLegLow = String(c.leftLegColor || '').toLowerCase();
    if (hLow === '#f5cd30' && (lLegLow === '#4b974b' || lLegLow === '#a4bd47')) {
      c.headColor = '#eab696';
      c.torsoColor = '#1d4ed8';
      c.leftArmColor = '#1d4ed8';
      c.rightArmColor = '#1d4ed8';
      c.leftLegColor = '#1e293b';
      c.rightLegColor = '#1e293b';
      if (!c.hair || c.hair === 'none') c.hair = 'spiky';
      if (c.hat === 'visor') c.hat = 'none';
    }
    return c;
  }

  // ==================== REALISTIC ANATOMICAL HEAD (SCULPTED CRANIUM, JAW, EARS, NOSE & 3D EYES) ====================
  function buildRealisticHead(skinColor, faceType) {
    const group = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.42, metalness: 0.02 });
    const lipMat = new THREE.MeshStandardMaterial({ color: '#b56557', roughness: 0.48, metalness: 0.02 });

    // Sculpted neck with natural trapezius flare
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.25, 0.36, 20), skinMat);
    neck.position.y = -0.50;
    neck.castShadow = true;
    group.add(neck);

    // Upper cranium + contoured face/jawline
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.54, 28, 22), skinMat);
    cranium.scale.set(0.92, 1.04, 0.98);
    cranium.position.set(0, 0.08, -0.02);
    cranium.castShadow = true;

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.29, 0.48, 24), skinMat);
    jaw.scale.set(0.88, 1.0, 0.92);
    jaw.position.set(0, -0.18, 0.03);
    jaw.castShadow = true;

    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), skinMat);
    chin.scale.set(0.92, 0.62, 0.95);
    chin.position.set(0, -0.36, 0.08);
    group.add(cranium, jaw, chin);

    // Sculpted 3D Nose bridge & tip
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 12), skinMat);
    nose.position.set(0, -0.03, 0.51);
    nose.rotation.x = 0.28;
    group.add(nose);

    // Sculpted 3D Ears
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), skinMat);
      ear.scale.set(0.42, 1.18, 0.72);
      ear.position.set(side * 0.49, 0.01, -0.02);
      group.add(ear);
    }

    // Realistic 3D Eyes (Sclera + Colored Iris + Pupil + Specular Catchlight + Eyebrows)
    const irisColor = faceType === 'star_eyes' ? '#f59e0b'
      : faceType === 'determined' ? '#ef4444'
      : faceType === 'chill' ? '#10b981'
      : '#2563eb';
    const scleraMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.16 });
    const irisMat = new THREE.MeshStandardMaterial({ color: irisColor, roughness: 0.2 });
    const pupilMat = new THREE.MeshBasicMaterial({ color: '#09090b' });
    const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const browMat = new THREE.MeshStandardMaterial({ color: '#27201c', roughness: 0.65 });

    for (const side of [-1, 1]) {
      const eyeSocket = new THREE.Group();
      eyeSocket.position.set(side * 0.185, 0.09, 0.455);
      eyeSocket.rotation.y = side * 0.16;

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 12), scleraMat);
      sclera.scale.set(1.18, 0.86, 0.55);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 10), irisMat);
      iris.scale.set(1.0, 1.0, 0.45);
      iris.position.z = 0.032;

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), pupilMat);
      pupil.scale.set(1.0, 1.0, 0.4);
      pupil.position.z = 0.048;

      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), glintMat);
      glint.position.set(-side * 0.018, 0.02, 0.058);

      eyeSocket.add(sclera, iris, pupil, glint);
      group.add(eyeSocket);

      // Expressive 3D Eyebrow
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.032, 0.045), browMat);
      brow.position.set(side * 0.19, 0.205, 0.465);
      brow.rotation.y = side * 0.16;
      if (faceType === 'determined') brow.rotation.z = -side * 0.24;
      else if (faceType === 'chill') brow.rotation.z = side * 0.08;
      group.add(brow);
    }

    // Expressive 3D Mouth
    if (faceType === 'epic_face') {
      const grin = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 16, Math.PI), new THREE.MeshBasicMaterial({ color: '#7f1d1d' }));
      grin.rotation.z = Math.PI;
      grin.position.set(0, -0.19, 0.46);
      group.add(grin);
    } else if (faceType === 'determined') {
      const firm = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.026, 0.03), lipMat);
      firm.position.set(0, -0.21, 0.455);
      group.add(firm);
    } else {
      const smile = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.02, 8, 16, Math.PI * 0.85), lipMat);
      smile.rotation.z = Math.PI + 0.22;
      smile.position.set(0, -0.175, 0.45);
      group.add(smile);
    }

    if (faceType === 'cool') {
      const glassMat = new THREE.MeshStandardMaterial({ color: '#09090b', metalness: 0.88, roughness: 0.12 });
      const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.13, 0.05), glassMat);
      lensL.position.set(-0.18, 0.095, 0.50);
      const lensR = lensL.clone(); lensR.position.x = 0.18;
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.04), glassMat);
      bridge.position.set(0, 0.11, 0.505);
      group.add(lensL, lensR, bridge);
    }

    return group;
  }

  function buildHair(hairType) {
    const g = new THREE.Group();
    if (!hairType || hairType === 'none') return g;
    const col = hairType === 'spiky_gold' ? '#eab308' : hairType === 'shaggy' ? '#4a2e1b' : '#1c1917';
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.52, metalness: 0.05 });

    if (hairType === 'spiky' || hairType === 'spiky_gold') {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.55, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), mat);
      cap.scale.set(0.95, 1.04, 1.02);
      cap.position.set(0, 0.11, -0.03);
      g.add(cap);
      // Textured layered hair tufts along crown & forehead
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.36, 7), mat);
        tuft.position.set(Math.cos(a) * 0.34, 0.56, Math.sin(a) * 0.36 - 0.02);
        tuft.rotation.z = -Math.cos(a) * 0.38;
        tuft.rotation.x = Math.sin(a) * 0.42 + 0.12;
        g.add(tuft);
      }
    } else if (hairType === 'shaggy') {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.58, 22, 16), mat);
      dome.scale.set(0.98, 0.88, 1.04);
      dome.position.set(0, 0.20, -0.03);
      const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), mat);
      fringe.scale.set(1.12, 0.42, 0.55);
      fringe.position.set(0, 0.32, 0.36);
      fringe.rotation.z = -0.08;
      g.add(dome, fringe);
    } else if (hairType === 'long') {
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.57, 22, 16), mat);
      top.scale.set(0.98, 0.86, 1.04);
      top.position.set(0, 0.22, -0.03);
      const backFlow = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.52, 1.45, 18), mat);
      backFlow.scale.set(1.0, 1.0, 0.48);
      backFlow.position.set(0, -0.38, -0.34);
      g.add(top, backFlow);
    }
    return g;
  }

  function buildHat(hatType) {
    const g = new THREE.Group();
    if (!hatType || hatType === 'none') return g;
    g.scale.setScalar(0.84);

    if (hatType === 'founder_crown') {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 0.36, 22), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.92, roughness: 0.12 }));
      ring.position.y = 0.66; g.add(ring);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 6), new THREE.MeshStandardMaterial({ color: '#fde047', metalness: 0.94, roughness: 0.1 }));
        spire.position.set(Math.cos(a) * 0.62, 1.0, Math.sin(a) * 0.62); g.add(spire);
      }
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.065, 12, 32), new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 1.0 }));
      halo.rotation.x = Math.PI / 2; halo.position.y = 1.42; halo.name = 'founder_halo'; g.add(halo);
    } else if (hatType === 'dominus_empyreus' || hatType === 'dominus_inferno') {
      const isInf = hatType === 'dominus_inferno';
      const hoodMat = new THREE.MeshStandardMaterial({ color: isInf ? '#18181b' : '#f8fafc', roughness: 0.28, metalness: 0.2 });
      const voidMat = new THREE.MeshStandardMaterial({ color: '#050507', roughness: 0.9 });
      const trimMat = new THREE.MeshStandardMaterial({ color: isInf ? '#ef4444' : '#fbbf24', emissive: isInf ? '#dc2626' : '#000000', emissiveIntensity: isInf ? 0.6 : 0, metalness: 0.8 });
      const outerHood = new THREE.Mesh(new THREE.SphereGeometry(0.92, 20, 16), hoodMat); outerHood.scale.set(0.96, 1.08, 1.02); outerHood.position.y = 0.16;
      const innerVoid = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 14), voidMat); innerVoid.position.set(0, 0.08, 0.28);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.55, 4), trimMat); crest.position.set(0, 1.12, 0); crest.rotation.y = Math.PI / 4;
      const flapL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.95, 0.22), trimMat); flapL.position.set(-0.78, -0.42, -0.1); flapL.rotation.z = 0.32;
      const flapR = flapL.clone(); flapR.position.x = 0.78; flapR.rotation.z = -0.32;
      g.add(outerHood, innerVoid, crest, flapL, flapR);
    } else if (hatType === 'visor') {
      const mat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.32 });
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.20, 24), mat); band.position.y = 0.34;
      const bill = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.07, 20, 1, false, -Math.PI * 0.35, Math.PI * 0.7), mat);
      bill.position.set(0, 0.28, 0.28); bill.rotation.x = 0.14;
      g.add(band, bill);
    } else if (hatType === 'shades') {
      const frameMat = new THREE.MeshStandardMaterial({ color: '#09090b', metalness: 0.85, roughness: 0.14 });
      const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.12), frameMat); lensL.position.set(-0.26, 0.11, 0.56);
      const lensR = lensL.clone(); lensR.position.x = 0.26;
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.1), frameMat); bridge.position.set(0, 0.15, 0.58);
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.72), frameMat); armL.position.set(-0.52, 0.13, 0.22);
      const armR = armL.clone(); armR.position.x = 0.52;
      g.add(lensL, lensR, bridge, armL, armR);
    } else if (hatType === 'builders_hardhat') {
      const yellowMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.22, metalness: 0.15 });
      const orangeMat = new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.32 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.74, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), yellowMat); dome.position.y = 0.38;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.08, 24), orangeMat); brim.position.set(0, 0.38, 0.06);
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 1.2), orangeMat); ridge.position.set(0, 0.92, 0);
      g.add(dome, brim, ridge);
    } else if (hatType === 'sparkle_fedora') {
      const feltMat = new THREE.MeshStandardMaterial({ color: '#3b0764', metalness: 0.45, roughness: 0.25 });
      const bandMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#a855f7', emissiveIntensity: 0.45 });
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.08, 26), feltMat); brim.position.y = 0.50;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 0.62, 24), feltMat); crown.position.y = 0.82;
      const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.69, 0.13, 24), bandMat); ribbon.position.y = 0.59;
      g.add(brim, crown, ribbon);
    } else if (hatType === 'bluesteel_viking') {
      const steel = new THREE.MeshStandardMaterial({ color: '#3b82f6', metalness: 0.88, roughness: 0.18 });
      const hornMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.28 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.72, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), steel); dome.position.y = 0.38;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.16, 20), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.85 })); rim.position.y = 0.40;
      const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.82, 12), hornMat); hornL.position.set(-0.90, 0.78, 0); hornL.rotation.z = 0.85;
      const hornR = hornL.clone(); hornR.position.x = 0.90; hornR.rotation.z = -0.85;
      g.add(dome, rim, hornL, hornR);
    } else if (hatType === 'tophat' || hatType === 'red_tophat') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.09, 26), new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.32 })); brim.position.y = 0.52;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.60, 0.94, 26), new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.32 })); top.position.y = 1.0;
      const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.16, 26), new THREE.MeshStandardMaterial({ color: '#dc2626' })); ribbon.position.y = 0.64;
      g.add(brim, top, ribbon);
    } else if (hatType === 'teapot') {
      const potMat = new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.22, metalness: 0.35 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.80, 20, 16), potMat); body.scale.y = 0.78; body.position.y = 0.78;
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 0.20, 16), potMat); lid.position.y = 1.42;
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.18, 0.72, 12), potMat); spout.position.set(0.78, 0.92, 0); spout.rotation.z = -0.75;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.08, 8, 16), potMat); handle.position.set(-0.74, 0.82, 0);
      g.add(body, lid, spout, handle);
    } else if (hatType === 'ice_crown') {
      const iceMat = new THREE.MeshStandardMaterial({ color: '#7dd3fc', emissive: '#0284c7', emissiveIntensity: 0.45, metalness: 0.55, roughness: 0.14 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.65, 0.26, 18), iceMat); base.position.y = 0.56; g.add(base);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const shard = new THREE.Mesh(new THREE.ConeGeometry(0.13, i % 2 === 0 ? 0.72 : 0.44, 5), iceMat);
        shard.position.set(Math.cos(a) * 0.60, 0.88, Math.sin(a) * 0.60); g.add(shard);
      }
    } else if (hatType === 'ninja_mask') {
      const wrap = new THREE.Mesh(new THREE.SphereGeometry(0.68, 22, 18), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.58 }));
      wrap.scale.set(0.95, 1.08, 1.0);
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.22, 0.20), new THREE.MeshStandardMaterial({ color: '#dc2626' })); band.position.set(0, 0.12, 0.54);
      g.add(wrap, band);
    } else if (hatType === 'valkyrie') {
      const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.70, 0.44, 20), new THREE.MeshStandardMaterial({ color: '#06b6d4', metalness: 0.88, roughness: 0.16 })); helm.position.y = 0.56;
      const wingMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.88, roughness: 0.18 });
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 1.18), wingMat); wingL.position.set(-0.74, 0.84, -0.18); wingL.rotation.x = -0.45; wingL.rotation.z = 0.32;
      const wingR = wingL.clone(); wingR.position.x = 0.74; wingR.rotation.z = -0.32;
      g.add(helm, wingL, wingR);
    }
    return g;
  }

  function buildBackItem(backType) {
    const g = new THREE.Group();
    if (!backType || backType === 'none') return g;

    if (backType === 'swordpack') {
      for (const side of [-1, 1]) {
        const sw = new THREE.Group();
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.35, 0.06), new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.92, roughness: 0.14 }));
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.16), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.88 })); guard.position.y = 0.82;
        const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.55, 10), new THREE.MeshStandardMaterial({ color: '#1d4ed8' })); hilt.position.y = 1.15;
        sw.add(blade, guard, hilt); sw.position.set(0, -0.05, -0.48); sw.rotation.z = side * 0.62; g.add(sw);
      }
    } else if (backType === 'quantum_wings' || backType === 'jetwings') {
      const colors = backType === 'quantum_wings' ? ['#fbbf24', '#ef4444', '#f97316'] : ['#64748b', '#94a3b8', '#cbd5e1'];
      for (const side of [-1, 1]) {
        const wingPivot = new THREE.Group(); wingPivot.name = side < 0 ? 'wing_l' : 'wing_r';
        for (let b = 0; b < 3; b++) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(1.85 - b * 0.26, 0.30, 0.12), new THREE.MeshStandardMaterial({ color: colors[b], metalness: 0.78, roughness: 0.18 }));
          blade.position.set(side * (1.12 + b * 0.18), 0.48 - b * 0.45, -0.48); blade.rotation.z = side * (0.34 - b * 0.2);
          wingPivot.add(blade);
        }
        g.add(wingPivot);
      }
    } else if (backType === 'cape') {
      const cape = new THREE.Mesh(new THREE.BoxGeometry(1.56, 2.65, 0.07), new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.58 }));
      cape.position.set(0, -0.62, -0.48); cape.rotation.x = 0.15; g.add(cape);
    }
    return g;
  }

  function buildToolMesh(toolId, customToolsMap = null) {
    const g = new THREE.Group();
    if (!toolId) return g;

    if (toolId === 'crowbar') {
      const redShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.85, 12), new THREE.MeshStandardMaterial({ color: '#b91c1c', metalness: 0.76, roughness: 0.24 }));
      redShaft.position.y = 0.7;
      const gripWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.55, 12), new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.7 }));
      gripWrap.position.y = 0.05;
      const hookCurve = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.052, 8, 14, Math.PI * 0.92), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.92, roughness: 0.16 }));
      hookCurve.position.set(0, 1.62, 0.14);
      const claw = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.05, 0.32), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.92, roughness: 0.16 }));
      claw.position.set(0, 1.72, 0.28); claw.rotation.x = 0.35;
      g.add(redShaft, gripWrap, hookCurve, claw);
      g.rotation.x = Math.PI / 2.3;
      g.position.set(0, -0.04, 0.16);
    } else if (toolId === 'physgun') {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.12, 16), new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.84, roughness: 0.2 }));
      body.rotation.x = Math.PI / 2; body.position.set(0, 0.10, 0.44);
      const coreGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.56, 16), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 1.4 }));
      coreGlow.rotation.x = Math.PI / 2; coreGlow.position.set(0, 0.10, 0.52);
      coreGlow.name = 'physgun_core';
      const prongs = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.038, 8, 18), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.92 }));
      prongs.position.set(0, 0.10, 1.04);
      prongs.name = 'physgun_muzzle';
      g.add(body, coreGlow, prongs);
      g.rotation.x = 1.32;
      g.position.set(0, -0.06, 0.10);
    } else if (toolId === 'pulsesword' || toolId === 'sword') {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.68, 12), new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.38 }));
      const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9 })); pommel.position.y = -0.36;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.18), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.16 })); guard.position.y = 0.36;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.55, 0.055), new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.94, roughness: 0.1 })); blade.position.y = 1.68;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.34, 4), new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.94, roughness: 0.1 })); tip.position.y = 3.10; tip.rotation.y = Math.PI / 4;
      g.add(grip, pommel, guard, blade, tip);
      g.rotation.x = Math.PI / 2.35; g.position.set(0, -0.04, 0.16);
    } else if (toolId === 'grapple') {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.22), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.5 }));
      handle.position.set(0, -0.08, 0.08); handle.rotation.x = 0.25;
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.92, 14), new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.82, roughness: 0.2 }));
      barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.14, 0.46);
      const hookHead = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.34, 6), new THREE.MeshStandardMaterial({ color: '#ef4444', metalness: 0.85 }));
      hookHead.rotation.x = Math.PI / 2; hookHead.position.set(0, 0.14, 1.04);
      g.add(handle, barrel, hookHead); g.rotation.x = 1.32; g.position.set(0, -0.06, 0.10);
    } else if (toolId === 'jetpack') {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.52, 12), new THREE.MeshStandardMaterial({ color: '#0f172a' }));
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 1.0 })); orb.position.y = 0.36;
      g.add(handle, orb); g.rotation.x = Math.PI / 2.4; g.position.set(0, -0.04, 0.14);
    } else if (toolId === 'speedcoil' || toolId === 'coil') {
      const ringMat = new THREE.MeshStandardMaterial({ color: '#06b6d4', emissive: '#0284c7', emissiveIntensity: 0.7, metalness: 0.7 });
      for (let i = 0; i < 4; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.065, 8, 20), ringMat);
        ring.rotation.x = Math.PI / 2 + 0.18; ring.position.y = 0.14 + i * 0.20; g.add(ring);
      }
    } else {
      const customDef = customToolsMap?.get?.(toolId) || (window.app?.engine?.worldData?.meta?.customTools || []).find(t => t.name === toolId || t.id === toolId);
      const col = customDef?.handleColor || '#38bdf8';
      const sz = customDef?.handleSize || [0.4, 2.0, 0.4];
      const handleMesh = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(1.2, sz[0] || 0.4), Math.min(3.0, sz[1] || 2.0), Math.min(1.2, sz[2] || 0.4)),
        new THREE.MeshStandardMaterial({ color: col, metalness: 0.55, roughness: 0.28 })
      );
      handleMesh.position.y = 0.8;
      g.add(handleMesh);
      g.rotation.x = Math.PI / 2.35;
      g.position.set(0, -0.04, 0.16);
    }
    return g;
  }

  function createNameTagSprite(nameText, color = '#ffffff', isFounder = false) {
    const c = document.createElement('canvas');
    c.width = 440; c.height = 108;
    const ctx = c.getContext('2d');
    ctx.fillStyle = isFounder ? 'rgba(9, 13, 22, 0.92)' : 'rgba(13, 18, 29, 0.82)';
    ctx.beginPath(); ctx.roundRect(16, 16, 408, 76, 22); ctx.fill();
    if (isFounder) {
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.font = '900 14px Segoe UI, sans-serif';
      ctx.fillStyle = '#fbbf24'; ctx.textAlign = 'center';
      ctx.fillText('👑 KURUCU • DOĞRULANMIŞ', 220, 40);
      ctx.font = 'bold 24px Segoe UI, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${nameText} ✦`, 220, 69);
    } else {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = 'bold 24px Segoe UI, sans-serif';
      ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((nameText || 'Oyuncu').slice(0, 18), 220, 54);
    }
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sprite.scale.set(4.3, 1.06, 1);
    sprite.frustumCulled = false;
    return sprite;
  }

  function createChatBubbleSprite(messageText) {
    const clean = String(messageText || '').trim().slice(0, 120);
    const c = document.createElement('canvas');
    c.width = 512; c.height = 190;
    const ctx = c.getContext('2d');
    ctx.font = 'bold 23px Segoe UI, Inter, sans-serif';
    const words = clean.split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > 440 && cur) { lines.push(cur); cur = w; if (lines.length >= 2) break; }
      else cur = test;
    }
    if (cur && lines.length < 3) lines.push(cur);

    const boxH = Math.max(64, 28 + lines.length * 31);
    const boxY = 150 - boxH;
    ctx.fillStyle = 'rgba(15, 21, 34, 0.94)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(24, boxY, 464, boxH, 20); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(238, 148); ctx.lineTo(256, 176); ctx.lineTo(274, 148); ctx.closePath();
    ctx.fillStyle = 'rgba(15, 21, 34, 0.94)'; ctx.fill(); ctx.stroke();
    ctx.fillRect(240, 144, 32, 7);

    ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((ln, idx) => ctx.fillText(ln, 256, boxY + 25 + idx * 30));

    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sp.scale.set(5.5, 2.05, 1);
    sp.frustumCulled = false;
    return sp;
  }

  // ==================== 15-JOINT REALISTIC ARTICULATED HUMANOID CHARACTER ====================
  function createCharacterRig(cfg, showNametag = true) {
    const config = normalizeRealisticColors(cfg);
    const skinCol = config.headColor || '#eab696';
    const topCol = config.torsoColor || '#1d4ed8';
    const lSleeveCol = config.leftArmColor || topCol;
    const rSleeveCol = config.rightArmColor || topCol;
    const lPantCol = config.leftLegColor || '#1e293b';
    const rPantCol = config.rightLegColor || '#1e293b';

    const skinMat = new THREE.MeshStandardMaterial({ color: skinCol, roughness: 0.42, metalness: 0.02 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: topCol, roughness: 0.52, metalness: 0.08 });
    const beltMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.45, metalness: 0.35 });
    const buckleMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.22, metalness: 0.85 });
    const shoeUpperMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.48, metalness: 0.14 });
    const shoeSoleMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.65, metalness: 0.04 });

    const root = new THREE.Group();
    root.frustumCulled = false;
    const bodyHolder = new THREE.Group();
    root.add(bodyHolder);

    // Pelvis / Waist Pivot at y = 2.52 (exact sole contact at y = 0.00!)
    const waistPivot = new THREE.Group();
    waistPivot.position.set(0, 2.52, 0);
    bodyHolder.add(waistPivot);

    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.49, 0.44, 24), new THREE.MeshStandardMaterial({ color: lPantCol, roughness: 0.58 }));
    pelvis.scale.set(1.02, 1.0, 0.68);
    pelvis.position.y = -0.06;
    pelvis.castShadow = true;

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.55, 0.14, 24), beltMat);
    belt.scale.set(1.03, 1.0, 0.70);
    belt.position.y = 0.14;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.10), buckleMat);
    buckle.position.set(0, 0.14, 0.38);
    waistPivot.add(pelvis, belt, buckle);

    // Upper Torso (Abdomen + V-Tapered Athletic Ribcage/Chest + Collar + Emblem)
    const upperTorsoGroup = new THREE.Group();
    upperTorsoGroup.position.set(0, 0.20, 0);
    waistPivot.add(upperTorsoGroup);

    const abdomen = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.52, 0.50, 24), jacketMat);
    abdomen.scale.set(1.0, 1.0, 0.66);
    abdomen.position.y = 0.24;
    abdomen.castShadow = true;

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.58, 0.96, 26), jacketMat);
    chest.scale.set(1.04, 1.0, 0.68);
    chest.position.y = 0.92;
    chest.castShadow = true;
    chest.receiveShadow = true;

    const shoulderBridge = new THREE.Mesh(new THREE.SphereGeometry(0.74, 24, 14), jacketMat);
    shoulderBridge.scale.set(1.08, 0.28, 0.66);
    shoulderBridge.position.y = 1.38;

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.085, 10, 22), jacketMat);
    collar.rotation.x = Math.PI / 2;
    collar.scale.set(1.05, 0.92, 1.0);
    collar.position.set(0, 1.48, 0.01);

    // Front chest emblem / custom 8x8 graphic badge
    const emblemTex = window.BloxTextures.getTorsoFrontTexture(topCol, config.shirt || 'none', config.customPixels);
    const chestBadge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.88, 0.88),
      new THREE.MeshStandardMaterial({ map: emblemTex, roughness: 0.45, metalness: 0.08, polygonOffset: true, polygonOffsetFactor: -1 })
    );
    chestBadge.position.set(0, 0.96, 0.495);
    chestBadge.rotation.x = -0.09;

    upperTorsoGroup.add(abdomen, chest, shoulderBridge, collar, chestBadge);

    const backGroup = buildBackItem(config.backItem);
    backGroup.position.set(0, 0.95, 0);
    upperTorsoGroup.add(backGroup);

    // Head & Neck Pivot
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.56, 0);
    const headMesh = buildRealisticHead(skinCol, config.face);
    headMesh.position.y = 0.58;
    headPivot.add(headMesh);

    const hairGroup = buildHair(config.hair);
    hairGroup.position.y = 0.58;
    headPivot.add(hairGroup);

    const hatGroup = buildHat(config.hat);
    hatGroup.position.y = 0.58;
    headPivot.add(hatGroup);
    upperTorsoGroup.add(headPivot);

    // Articulated Arm Builder (Shoulder Ball + Bicep + Bending Elbow + Forearm + Sculpted Hand)
    function makeArticulatedArm(sleeveColor, isRight) {
      const sleeveMat = new THREE.MeshStandardMaterial({ color: sleeveColor, roughness: 0.50, metalness: 0.08 });
      const shoulder = new THREE.Group();
      shoulder.position.set(isRight ? -0.92 : 0.92, 1.28, 0);

      const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.255, 18, 14), sleeveMat);
      deltoid.castShadow = true;

      const bicep = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.185, 0.86, 18), sleeveMat);
      bicep.position.y = -0.43;
      bicep.castShadow = true;

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.86, 0);

      const elbowSphere = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), sleeveMat);
      const forearmMat = (sleeveColor.toLowerCase() === skinCol.toLowerCase()) ? skinMat : sleeveMat;
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.80, 18), forearmMat);
      forearm.position.y = -0.40;
      forearm.castShadow = true;

      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 16), beltMat);
      cuff.position.y = -0.78;

      // Sculpted Hand (Palm + Fingers + Thumb)
      const hand = new THREE.Group();
      hand.position.set(0, -0.88, 0);
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.13), skinMat);
      palm.castShadow = true;
      const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.12), skinMat);
      fingers.position.set(0, -0.14, 0.02);
      fingers.rotation.x = -0.25;
      const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.035, 0.14, 8), skinMat);
      thumb.position.set(isRight ? 0.10 : -0.10, -0.02, 0.06);
      thumb.rotation.z = isRight ? -0.5 : 0.5;
      hand.add(palm, fingers, thumb);

      elbow.add(elbowSphere, forearm, cuff, hand);
      shoulder.add(deltoid, bicep, elbow);
      return { shoulder, elbow, hand };
    }

    // Articulated Leg Builder (Hip Joint + Thigh + Bending Knee + Calf/Shin + Contoured Sneaker)
    const lowerLegsHolder = new THREE.Group();
    bodyHolder.add(lowerLegsHolder);

    function makeArticulatedLeg(pantColor, isRight) {
      const pantMat = new THREE.MeshStandardMaterial({ color: pantColor, roughness: 0.58, metalness: 0.05 });
      const hip = new THREE.Group();
      hip.position.set(isRight ? -0.31 : 0.31, 2.48, 0);

      const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), pantMat);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.215, 1.14, 20), pantMat);
      thigh.position.y = -0.57;
      thigh.castShadow = true;

      const knee = new THREE.Group();
      knee.position.set(0, -1.14, 0);

      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), pantMat);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.155, 1.10, 20), pantMat);
      shin.position.y = -0.55;
      shin.castShadow = true;

      // Contoured 3D Sneaker / Tactical Boot (sole bottom sits at y = -1.34 from knee -> 2.48 - 1.14 - 1.34 = 0.00!)
      const shoe = new THREE.Group();
      shoe.position.set(0, -1.16, 0.09);
      const upperBoot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.62), shoeUpperMat);
      upperBoot.position.y = -0.02;
      upperBoot.castShadow = true;
      const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), shoeUpperMat);
      toeCap.scale.set(1.0, 0.68, 1.15);
      toeCap.position.set(0, -0.05, 0.26);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.08, 0.72), shoeSoleMat);
      sole.position.set(0, -0.14, 0.04);
      shoe.add(upperBoot, toeCap, sole);

      knee.add(kneeCap, shin, shoe);
      hip.add(hipBall, thigh, knee);
      return { hip, knee, shoe };
    }

    const lArm = makeArticulatedArm(lSleeveCol, false);
    const rArm = makeArticulatedArm(rSleeveCol, true);
    const lLeg = makeArticulatedLeg(lPantCol, false);
    const rLeg = makeArticulatedLeg(rPantCol, true);

    upperTorsoGroup.add(lArm.shoulder, rArm.shoulder);
    lowerLegsHolder.add(lLeg.hip, rLeg.hip);

    const toolMount = new THREE.Group();
    toolMount.position.set(0, -0.08, 0.06);
    rArm.hand.add(toolMount);

    let nameTagSprite = null;
    if (showNametag && config.name) {
      nameTagSprite = createNameTagSprite(config.name, config.tagColor || '#ffffff', !!config.isFounder);
      nameTagSprite.position.set(0, config.isFounder ? 6.55 : 6.18, 0);
      root.add(nameTagSprite);
    }

    root.traverse(obj => { obj.frustumCulled = false; });

    let chatBubbleSprite = null;
    let chatBubbleTimer = 0;
    let stepAudioAccum = 0;

    return {
      root,
      config,
      waistPivot,
      upperTorsoGroup,
      lowerLegsHolder,
      headPivot,
      nameTagSprite,
      leftShoulder: lArm.shoulder,
      rightShoulder: rArm.shoulder,
      leftElbow: lArm.elbow,
      rightElbow: rArm.elbow,
      leftHip: lLeg.hip,
      rightHip: rLeg.hip,
      leftKnee: lLeg.knee,
      rightKnee: rLeg.knee,
      walkPhase: 0,
      idlePhase: Math.random() * Math.PI * 2,
      swingTimer: 0,
      seated: false,
      crouching: false,
      firstPersonHidden: false,
      customPose: null,
      customToolsMap: null,
      equippedTool: null,
      setFirstPersonMode(isFP) {
        if (this.firstPersonHidden === isFP) return;
        this.firstPersonHidden = isFP;
        // Hide upper body/head in First-Person so camera never clips, while keeping legs visible when looking down!
        upperTorsoGroup.visible = !isFP;
        pelvis.visible = !isFP;
        belt.visible = !isFP;
        buckle.visible = !isFP;
        if (nameTagSprite) nameTagSprite.visible = !isFP;
        lowerLegsHolder.position.z = isFP ? -0.26 : 0;
      },
      setTool(toolId) {
        this.equippedTool = toolId;
        while (toolMount.children.length) toolMount.remove(toolMount.children[0]);
        if (toolId) {
          const tm = buildToolMesh(toolId, this.customToolsMap);
          tm.traverse(o => { o.frustumCulled = false; });
          toolMount.add(tm);
          if (toolId === 'pulsesword' || toolId === 'sword' || toolId === 'crowbar') window.SFX?.swordUnsheath?.();
        }
      },
      showChatBubble(text) {
        if (chatBubbleSprite) { root.remove(chatBubbleSprite); chatBubbleSprite = null; }
        if (!text || !String(text).trim()) return;
        chatBubbleSprite = createChatBubbleSprite(text);
        chatBubbleSprite.position.set(0, config.isFounder ? 7.95 : 7.55, 0);
        root.add(chatBubbleSprite);
        chatBubbleTimer = 6.5;
      },
      triggerSwing() { this.swingTimer = 0.28; },
      animate(dt, horizSpeed, onGround, playFootsteps = false) {
        const safeDt = Math.min(0.1, Math.max(0.001, dt));
        this.idlePhase += safeDt * 2.1;
        if (this.swingTimer > 0) this.swingTimer = Math.max(0, this.swingTimer - safeDt);

        if (chatBubbleSprite) {
          chatBubbleTimer -= safeDt;
          if (chatBubbleTimer <= 0) { root.remove(chatBubbleSprite); chatBubbleSprite = null; }
          else if (chatBubbleTimer < 0.5) chatBubbleSprite.material.opacity = chatBubbleTimer / 0.5;
        }

        const halo = hatGroup.getObjectByName('founder_halo');
        if (halo) { halo.rotation.z += safeDt * 2.2; halo.position.y = 1.42 + Math.sin(this.idlePhase * 1.8) * 0.07; }
        const wingL = backGroup.getObjectByName('wing_l'), wingR = backGroup.getObjectByName('wing_r');
        if (wingL && wingR) {
          const flap = Math.sin(this.idlePhase * (onGround ? 2.2 : 6.0)) * 0.22;
          wingL.rotation.y = flap; wingR.rotation.y = -flap;
        }

        if (this.customPose) {
          lArm.shoulder.rotation.x = this.customPose.lArm || 0;
          rArm.shoulder.rotation.x = this.customPose.rArm || 0;
          lLeg.hip.rotation.x = this.customPose.lLeg || 0;
          rLeg.hip.rotation.x = this.customPose.rLeg || 0;
          lArm.elbow.rotation.x = -0.25;
          rArm.elbow.rotation.x = -0.25;
          lLeg.knee.rotation.x = 0.15;
          rLeg.knee.rotation.x = 0.15;
          return;
        }

        // Seated in vehicle: realistic 90-degree hip & knee bend + hands on steering wheel!
        if (this.seated) {
          bodyHolder.position.y = damp(bodyHolder.position.y, -0.55, 16, safeDt);
          waistPivot.position.y = damp(waistPivot.position.y, 2.35, 16, safeDt);
          waistPivot.rotation.x = damp(waistPivot.rotation.x, -0.08, 14, safeDt);
          lLeg.hip.rotation.x = damp(lLeg.hip.rotation.x, -1.35, 16, safeDt);
          rLeg.hip.rotation.x = damp(rLeg.hip.rotation.x, -1.35, 16, safeDt);
          lLeg.knee.rotation.x = damp(lLeg.knee.rotation.x, 1.25, 16, safeDt);
          rLeg.knee.rotation.x = damp(rLeg.knee.rotation.x, 1.25, 16, safeDt);
          lArm.shoulder.rotation.x = damp(lArm.shoulder.rotation.x, -0.95, 16, safeDt);
          rArm.shoulder.rotation.x = damp(rArm.shoulder.rotation.x, -0.95, 16, safeDt);
          lArm.elbow.rotation.x = damp(lArm.elbow.rotation.x, -0.45, 16, safeDt);
          rArm.elbow.rotation.x = damp(rArm.elbow.rotation.x, -0.45, 16, safeDt);
          return;
        }

        const crouchDrop = this.crouching ? -0.68 : 0;
        waistPivot.position.y = damp(waistPivot.position.y, 2.52 + crouchDrop, 16, safeDt);
        lowerLegsHolder.position.y = damp(lowerLegsHolder.position.y, crouchDrop, 16, safeDt);
        const forwardLean = this.crouching ? 0.30 : Math.min(0.18, horizSpeed * 0.0055);
        upperTorsoGroup.rotation.x = damp(upperTorsoGroup.rotation.x, forwardLean, 14, safeDt);
        headPivot.rotation.x = damp(headPivot.rotation.x, -forwardLean * 0.65, 14, safeDt);

        if (!onGround) {
          // Athletic mid-air jump / parkour tuck pose (bending knees & elbows naturally!)
          bodyHolder.position.y = damp(bodyHolder.position.y, 0, 14, safeDt);
          lArm.shoulder.rotation.x = damp(lArm.shoulder.rotation.x, -0.95, 14, safeDt);
          lArm.shoulder.rotation.z = damp(lArm.shoulder.rotation.z, 0.28, 12, safeDt);
          lArm.elbow.rotation.x = damp(lArm.elbow.rotation.x, -0.68, 14, safeDt);
          if (this.swingTimer <= 0) {
            rArm.shoulder.rotation.x = damp(rArm.shoulder.rotation.x, this.equippedTool ? -1.25 : -0.85, 14, safeDt);
            rArm.shoulder.rotation.z = damp(rArm.shoulder.rotation.z, -0.28, 12, safeDt);
            rArm.elbow.rotation.x = damp(rArm.elbow.rotation.x, -0.62, 14, safeDt);
          }
          lLeg.hip.rotation.x = damp(lLeg.hip.rotation.x, -0.58, 14, safeDt);
          rLeg.hip.rotation.x = damp(rLeg.hip.rotation.x, 0.18, 14, safeDt);
          lLeg.knee.rotation.x = damp(lLeg.knee.rotation.x, 0.92, 14, safeDt);
          rLeg.knee.rotation.x = damp(rLeg.knee.rotation.x, 0.48, 14, safeDt);
          upperTorsoGroup.rotation.y = damp(upperTorsoGroup.rotation.y, 0, 12, safeDt);
        } else if (horizSpeed > 0.5) {
          // Biomechanical Run/Walk Stride with real knee flexion & elbow pump!
          const strideRate = Math.min(14.5, 4.2 + horizSpeed * 0.44);
          this.walkPhase += safeDt * strideRate;
          const amp = this.crouching ? 0.52 : Math.min(0.86, 0.35 + horizSpeed * 0.024);
          const ph = this.walkPhase;
          const sinL = Math.sin(ph);
          const sinR = Math.sin(ph + Math.PI);

          const bob = Math.abs(Math.cos(ph)) * (this.crouching ? 0.05 : 0.11);
          bodyHolder.position.y = damp(bodyHolder.position.y, bob, 22, safeDt);

          // Hips swing forward (-X rot) & backward (+X rot); knees ONLY bend backward (+X rot) during swing & crouch!
          const crouchKneeBase = this.crouching ? 0.88 : 0.08;
          lLeg.hip.rotation.x = damp(lLeg.hip.rotation.x, -sinL * amp - (this.crouching ? 0.45 : 0), 24, safeDt);
          rLeg.hip.rotation.x = damp(rLeg.hip.rotation.x, -sinR * amp - (this.crouching ? 0.45 : 0), 24, safeDt);
          lLeg.knee.rotation.x = damp(lLeg.knee.rotation.x, crouchKneeBase + Math.max(0, -Math.cos(ph)) * amp * 1.15, 24, safeDt);
          rLeg.knee.rotation.x = damp(rLeg.knee.rotation.x, crouchKneeBase + Math.max(0, -Math.cos(ph + Math.PI)) * amp * 1.15, 24, safeDt);

          // Natural counter-rotating shoulders & bent pumping elbows
          upperTorsoGroup.rotation.y = damp(upperTorsoGroup.rotation.y, -sinL * 0.13, 18, safeDt);
          headPivot.rotation.y = damp(headPivot.rotation.y, sinL * 0.09, 18, safeDt);

          lArm.shoulder.rotation.x = damp(lArm.shoulder.rotation.x, sinL * amp * 0.85, 22, safeDt);
          lArm.shoulder.rotation.z = damp(lArm.shoulder.rotation.z, 0.08, 14, safeDt);
          lArm.elbow.rotation.x = damp(lArm.elbow.rotation.x, -0.35 - Math.max(0, -sinL) * 0.55, 22, safeDt);

          if (this.swingTimer <= 0) {
            if (this.equippedTool) {
              rArm.shoulder.rotation.x = damp(rArm.shoulder.rotation.x, -0.95 + bob * 0.4, 20, safeDt);
              rArm.shoulder.rotation.z = damp(rArm.shoulder.rotation.z, -0.08, 14, safeDt);
              rArm.elbow.rotation.x = damp(rArm.elbow.rotation.x, -0.62, 20, safeDt);
            } else {
              rArm.shoulder.rotation.x = damp(rArm.shoulder.rotation.x, sinR * amp * 0.85, 22, safeDt);
              rArm.shoulder.rotation.z = damp(rArm.shoulder.rotation.z, -0.08, 14, safeDt);
              rArm.elbow.rotation.x = damp(rArm.elbow.rotation.x, -0.35 - Math.max(0, -sinR) * 0.55, 22, safeDt);
            }
          }

          if (playFootsteps) {
            stepAudioAccum += safeDt * strideRate;
            if (stepAudioAccum >= Math.PI) {
              stepAudioAccum = 0;
              window.SFX?.step?.();
            }
          }
        } else {
          // Natural athletic idle breathing + relaxed elbows & crouch stance
          const breathe = Math.sin(this.idlePhase) * 0.032;
          bodyHolder.position.y = damp(bodyHolder.position.y, breathe * 0.6, 14, safeDt);
          upperTorsoGroup.rotation.y = damp(upperTorsoGroup.rotation.y, Math.sin(this.idlePhase * 0.5) * 0.03, 10, safeDt);
          headPivot.rotation.y = damp(headPivot.rotation.y, Math.sin(this.idlePhase * 0.35) * 0.04, 10, safeDt);

          lLeg.hip.rotation.x = damp(lLeg.hip.rotation.x, this.crouching ? -0.68 : -0.03, 14, safeDt);
          rLeg.hip.rotation.x = damp(rLeg.hip.rotation.x, this.crouching ? -0.52 : 0.03, 14, safeDt);
          lLeg.knee.rotation.x = damp(lLeg.knee.rotation.x, this.crouching ? 1.18 : 0.06, 14, safeDt);
          rLeg.knee.rotation.x = damp(rLeg.knee.rotation.x, this.crouching ? 1.05 : 0.06, 14, safeDt);

          lArm.shoulder.rotation.x = damp(lArm.shoulder.rotation.x, breathe - 0.05, 14, safeDt);
          lArm.shoulder.rotation.z = damp(lArm.shoulder.rotation.z, 0.09, 10, safeDt);
          lArm.elbow.rotation.x = damp(lArm.elbow.rotation.x, -0.24, 14, safeDt);

          if (this.swingTimer <= 0) {
            rArm.shoulder.rotation.x = damp(rArm.shoulder.rotation.x, this.equippedTool ? -0.92 + breathe : -breathe - 0.05, 14, safeDt);
            rArm.shoulder.rotation.z = damp(rArm.shoulder.rotation.z, -0.09, 10, safeDt);
            rArm.elbow.rotation.x = damp(rArm.elbow.rotation.x, this.equippedTool ? -0.58 : -0.24, 14, safeDt);
          }
        }

        if (this.swingTimer > 0) {
          const prog = 1 - this.swingTimer / 0.28;
          const arc = Math.sin(prog * Math.PI);
          rArm.shoulder.rotation.x = -2.35 + prog * 2.15;
          rArm.shoulder.rotation.z = -0.35 + prog * 0.55;
          rArm.elbow.rotation.x = -0.85 + arc * 0.65;
          upperTorsoGroup.rotation.y = damp(upperTorsoGroup.rotation.y, 0.28 - prog * 0.56, 28, safeDt);
        }
      }
    };
  }

  // ==================== AAA FIRST-PERSON 3D VIEWMODEL (CAMERA-SPACE FOREARMS, GLOVES & WEAPON) ====================
  function createFirstPersonViewModel(cfg) {
    const config = normalizeRealisticColors(cfg);
    const skinCol = config.headColor || '#eab696';
    const sleeveCol = config.rightArmColor || config.torsoColor || '#1d4ed8';

    const skinMat = new THREE.MeshStandardMaterial({ color: skinCol, roughness: 0.42, metalness: 0.02 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: sleeveCol, roughness: 0.50, metalness: 0.08 });
    const gloveMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.44, metalness: 0.22 });

    const root = new THREE.Group();
    root.visible = false;
    root.frustumCulled = false;

    const swayHolder = new THREE.Group();
    root.add(swayHolder);

    function makeFpArm(isRight) {
      const armPivot = new THREE.Group();
      const s = isRight ? 1 : -1;
      armPivot.position.set(s * 0.34, -0.34, -0.48);

      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.088, 0.52, 16), sleeveMat);
      sleeve.rotation.x = Math.PI / 2.25;
      sleeve.position.set(s * 0.05, -0.08, 0.20);

      const wristGlove = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.085, 0.15), gloveMat);
      wristGlove.position.set(0, 0.01, -0.04);

      const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.068, 0.11), skinMat);
      fingers.position.set(0, 0.005, -0.14);

      const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.09, 8), skinMat);
      thumb.position.set(-s * 0.062, 0.025, -0.08);
      thumb.rotation.z = s * 0.55;
      thumb.rotation.x = 0.6;

      armPivot.add(sleeve, wristGlove, fingers, thumb);
      return armPivot;
    }

    const leftArm = makeFpArm(false);
    const rightArm = makeFpArm(true);
    swayHolder.add(leftArm, rightArm);

    const weaponMount = new THREE.Group();
    weaponMount.position.set(-0.02, 0.04, -0.12);
    rightArm.add(weaponMount);

    const muzzleAnchor = new THREE.Object3D();
    muzzleAnchor.position.set(0, 0.10, -0.82);
    weaponMount.add(muzzleAnchor);

    let equippedTool = null;
    let bobPhase = 0;
    let idleTime = 0;
    let swingTimer = 0;
    let comboFlip = 1;
    let swayX = 0, swayY = 0, landKick = 0;

    function buildFpWeapon(toolId, customToolsMap) {
      const wg = new THREE.Group();
      if (!toolId) return wg;
      const m = buildToolMesh(toolId, customToolsMap);
      // Orient tool forward (-Z in camera space!) for natural FPS viewmodel perspective
      m.position.set(0, 0, 0);
      if (toolId === 'physgun' || toolId === 'grapple') {
        m.rotation.set(0, Math.PI, 0);
        m.scale.setScalar(0.62);
        m.position.set(-0.04, -0.04, -0.10);
      } else if (toolId === 'crowbar' || toolId === 'pulsesword' || toolId === 'sword') {
        m.rotation.set(-0.32, 0.18, 0.12);
        m.scale.setScalar(0.56);
        m.position.set(-0.02, -0.06, -0.08);
      } else {
        m.rotation.set(-0.4, 0, 0);
        m.scale.setScalar(0.52);
      }
      wg.add(m);
      return wg;
    }

    root.traverse(o => { o.frustumCulled = false; });

    return {
      root,
      muzzleAnchor,
      setTool(toolId, customToolsMap = null) {
        equippedTool = toolId;
        while (weaponMount.children.length > 1) {
          const ch = weaponMount.children[weaponMount.children.length - 1];
          if (ch !== muzzleAnchor) weaponMount.remove(ch);
          else break;
        }
        for (let i = weaponMount.children.length - 1; i >= 0; i--) {
          if (weaponMount.children[i] !== muzzleAnchor) weaponMount.remove(weaponMount.children[i]);
        }
        if (toolId) {
          const wMesh = buildFpWeapon(toolId, customToolsMap);
          wMesh.traverse(o => { o.frustumCulled = false; });
          weaponMount.add(wMesh);
          // Drop-in equip animation impulse
          landKick = -0.10;
        }
      },
      addLookDelta(dx, dy) {
        swayX = THREE.MathUtils.clamp(swayX - dx * 0.00055, -0.065, 0.065);
        swayY = THREE.MathUtils.clamp(swayY + dy * 0.00055, -0.055, 0.055);
      },
      triggerLandImpulse(impactSpeed = 25) {
        landKick = -Math.min(0.13, Math.max(0.03, impactSpeed * 0.0018));
      },
      triggerSwing() {
        swingTimer = 0.25;
        comboFlip = -comboFlip;
      },
      update(dt, horizSpeed, onGround, isCrouching, isHoldingProp) {
        const safeDt = Math.min(0.1, Math.max(0.001, dt));
        idleTime += safeDt;
        if (swingTimer > 0) swingTimer = Math.max(0, swingTimer - safeDt);

        swayX = damp(swayX, 0, 14, safeDt);
        swayY = damp(swayY, 0, 14, safeDt);
        landKick = damp(landKick, 0, 14, safeDt);

        let bobX = 0, bobY = 0;
        if (onGround && horizSpeed > 0.6) {
          bobPhase += safeDt * Math.min(14, 4.5 + horizSpeed * 0.42);
          const amp = Math.min(1.0, horizSpeed / 22) * (isCrouching ? 0.55 : 1.0);
          bobX = Math.cos(bobPhase * 0.5) * 0.018 * amp;
          bobY = Math.abs(Math.sin(bobPhase)) * 0.020 * amp - 0.010 * amp;
        } else if (!onGround) {
          bobY = 0.022;
        } else {
          bobX = Math.sin(idleTime * 1.4) * 0.003;
          bobY = Math.cos(idleTime * 2.1) * 0.004;
        }

        swayHolder.position.set(swayX + bobX, swayY + bobY + landKick, 0);
        swayHolder.rotation.z = swayX * 1.4;
        swayHolder.rotation.x = swayY * 0.8 + landKick * 1.2;

        // Spin Physgun core in FPS!
        const pCore = weaponMount.getObjectByName('physgun_core');
        if (pCore) pCore.rotation.z += safeDt * 4.5;

        // Left & Right hand poses depending on tool / prop carry / unarmed
        if (isHoldingProp) {
          leftArm.position.x = damp(leftArm.position.x, -0.26, 16, safeDt);
          leftArm.position.y = damp(leftArm.position.y, -0.25, 16, safeDt);
          leftArm.position.z = damp(leftArm.position.z, -0.58, 16, safeDt);
          leftArm.rotation.set(0.28, -0.25, 0.15);

          rightArm.position.x = damp(rightArm.position.x, 0.26, 16, safeDt);
          rightArm.position.y = damp(rightArm.position.y, -0.25, 16, safeDt);
          rightArm.position.z = damp(rightArm.position.z, -0.58, 16, safeDt);
          rightArm.rotation.set(0.28, 0.25, -0.15);
          return;
        }

        if (equippedTool === 'physgun') {
          // Two-handed GMod Physgun grip!
          leftArm.position.set(-0.14, -0.29, -0.52);
          leftArm.rotation.set(0.18, -0.52, 0.22);
          rightArm.position.set(0.26, -0.28, -0.46);
          rightArm.rotation.set(0.08, 0.14, -0.05);
        } else if (equippedTool) {
          // Tactical right-hand weapon ready + subtle left-hand guard
          leftArm.position.set(-0.34, -0.36, -0.44);
          leftArm.rotation.set(0.22, -0.32, 0.18);
          rightArm.position.set(0.30, -0.29, -0.48);
          rightArm.rotation.set(0.10, 0.12, -0.06);
        } else {
          // Unarmed Parkour / Tactical FPS hands
          const sprintLift = (!onGround || horizSpeed > 14) ? 0.05 : 0;
          leftArm.position.set(-0.33, -0.37 + sprintLift, -0.44);
          leftArm.rotation.set(0.34, -0.26, 0.18);
          rightArm.position.set(0.33, -0.37 + sprintLift, -0.44);
          rightArm.rotation.set(0.34, 0.26, -0.18);
        }

        // Visceral First-Person Melee Slash / Recoil Animation!
        if (swingTimer > 0) {
          const p = 1 - swingTimer / 0.25;
          const strike = Math.sin(p * Math.PI);
          if (equippedTool === 'physgun' || equippedTool === 'grapple') {
            rightArm.position.z += strike * 0.09;
            rightArm.rotation.x += strike * 0.18;
          } else {
            rightArm.position.x += -strike * 0.26 * comboFlip;
            rightArm.position.y += strike * 0.10 - p * 0.08;
            rightArm.position.z -= strike * 0.18;
            rightArm.rotation.x -= strike * 0.95;
            rightArm.rotation.y += strike * 0.85 * comboFlip;
            rightArm.rotation.z += strike * 0.65 * comboFlip;
          }
        }
      }
    };
  }

  window.BloxAvatar = {
    DEFAULT_AVATAR,
    OUTFIT_PRESETS,
    SHOP_CATALOG,
    normalizeRealisticColors,
    createR6Character: createCharacterRig,
    createCharacterRig,
    createFirstPersonViewModel,
    createNameTagSprite,
    createChatBubbleSprite
  };
})();
