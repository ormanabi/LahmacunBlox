// LAHMACUNBLOX v7.0 — Realistic Sculpted & Smoothly Articulated R6 Character System
// Features beveled/chamfered limbs & collar/belt details, PBR shaders, Source Crowbar & Gravity Gun, custom RBXL Tools,
// frame-rate-independent exponential animation damping (zero jitter at 60-240Hz!), crouch pose, and 3D Overhead Chat Bubbles!
(function () {
  const DEFAULT_AVATAR = {
    name: 'Oyuncu',
    rigType: 'R6',
    headColor: '#f5cd30',
    torsoColor: '#0d69ac',
    leftArmColor: '#f5cd30',
    rightArmColor: '#f5cd30',
    leftLegColor: '#4b974b',
    rightLegColor: '#4b974b',
    hair: 'none',
    hat: 'visor',
    face: 'smile',
    shirt: 'bloxxer',
    backItem: 'none',
    trail: 'none',
    isFounder: false,
    customPixels: Array(64).fill('transparent')
  };

  const OUTFIT_PRESETS = {
    classic_noob: {
      rigType: 'R6', headColor: '#f5cd30', torsoColor: '#0d69ac', leftArmColor: '#f5cd30', rightArmColor: '#f5cd30',
      leftLegColor: '#4b974b', rightLegColor: '#4b974b', hair: 'none', hat: 'none', face: 'smile', shirt: 'none', backItem: 'none', trail: 'none'
    },
    bloxxer_2008: {
      rigType: 'R6', headColor: '#f5cd30', torsoColor: '#1e293b', leftArmColor: '#f5cd30', rightArmColor: '#f5cd30',
      leftLegColor: '#0f172a', rightLegColor: '#0f172a', hair: 'none', hat: 'visor', face: 'epic_face', shirt: 'bloxxer', backItem: 'swordpack', trail: 'none'
    },
    dominus_lord: {
      rigType: 'R6', headColor: '#e2e8f0', torsoColor: '#111827', leftArmColor: '#111827', rightArmColor: '#111827',
      leftLegColor: '#09090b', rightLegColor: '#09090b', hair: 'none', hat: 'dominus_empyreus', face: 'determined', shirt: 'armor', backItem: 'cape', trail: 'prism'
    },
    builder_2008: {
      rigType: 'R6', headColor: '#f5cd30', torsoColor: '#d97706', leftArmColor: '#f5cd30', rightArmColor: '#f5cd30',
      leftLegColor: '#1e3a8a', rightLegColor: '#1e3a8a', hair: 'none', hat: 'builders_hardhat', face: 'chill', shirt: 'gekky_core', backItem: 'none', trail: 'none'
    }
  };

  const SHOP_CATALOG = [
    { id: 'founder_crown', founderOnly: true, category: 'hat', value: 'founder_crown', label: '👑 Kurucu Altın Tacı', icon: '👑', price: 0 },
    { id: 'quantum_wings', founderOnly: true, category: 'backItem', value: 'quantum_wings', label: '🌌 Kurucu Alev Kanatları', icon: '🌌', price: 0 },
    { id: 'founder_aura', founderOnly: true, category: 'trail', value: 'founder_aura', label: '⚡ Kurucu Yıldırım Aurası', icon: '⚡', price: 0 },

    { id: 'hat_visor', category: 'hat', value: 'visor', label: '2008 Klasik Kırmızı Vizör', icon: '🥽', price: 0 },
    { id: 'hat_shades', category: 'hat', value: 'shades', label: 'Clockwork Güneş Gözlüğü', icon: '🕶️', price: 0 },
    { id: 'hat_hardhat', category: 'hat', value: 'builders_hardhat', label: 'Builders Club Sarı Baret', icon: '👷', price: 0 },
    { id: 'hat_dominus_emp', category: 'hat', value: 'dominus_empyreus', label: 'Dominus Empyreus', icon: '🤍', price: 0 },
    { id: 'hat_dominus_inf', category: 'hat', value: 'dominus_inferno', label: 'Dominus Infernus (Ateş)', icon: '🔥', price: 0 },
    { id: 'hat_valkyrie', category: 'hat', value: 'valkyrie', label: 'Valkyrie Kanatlı Miğfer', icon: '🪽', price: 0 },
    { id: 'hat_fedora', category: 'hat', value: 'sparkle_fedora', label: 'Sparkle Time Fedora', icon: '🎩', price: 0 },
    { id: 'hat_viking', category: 'hat', value: 'bluesteel_viking', label: 'Bluesteel Viking Kaskı', icon: '⚔️', price: 0 },
    { id: 'hat_tophat', category: 'hat', value: 'tophat', label: 'Kırmızı Şeritli Silindir Şapka', icon: '🎩', price: 0 },
    { id: 'hat_teapot', category: 'hat', value: 'teapot', label: 'Klasik Demlik Şapka', icon: '🫖', price: 0 },
    { id: 'hat_icecrown', category: 'hat', value: 'ice_crown', label: 'Buz Kralı Tacı (Ice Crown)', icon: '❄️', price: 0 },
    { id: 'hat_ninjamask', category: 'hat', value: 'ninja_mask', label: 'Gölge Ninja Maskesi', icon: '🥷', price: 0 },

    { id: 'hair_spiky', category: 'hair', value: 'spiky', label: 'Klasik Diken Saç', icon: '💇', price: 0 },
    { id: 'hair_shaggy', category: 'hair', value: 'shaggy', label: 'Shaggy Kahverengi Saç', icon: '🧑', price: 0 },
    { id: 'hair_long', category: 'hair', value: 'long', label: 'Uzun Klasik Saç', icon: '✨', price: 0 },

    { id: 'back_swordpack', category: 'backItem', value: 'swordpack', label: 'Sırtta Çapraz Linked Sword', icon: '⚔️', price: 0 },
    { id: 'back_cape', category: 'backItem', value: 'cape', label: 'Klasik Şövalye Pelerini', icon: '🧣', price: 0 },
    { id: 'back_jetwings', category: 'backItem', value: 'jetwings', label: 'Bluesteel Çelik Kanatlar', icon: '🛸', price: 0 },
    { id: 'trail_solar', category: 'trail', value: 'solar', label: 'Ateş İzi (Fire Trail)', icon: '🔥', price: 0 },
    { id: 'trail_prism', category: 'trail', value: 'prism', label: 'Yıldız İzi (Sparkle Trail)', icon: '🌈', price: 0 },

    { id: 'gear_pulsesword', category: 'gear', value: 'pulsesword', label: 'Klasik Linked Sword (Kılıç)', icon: '🗡️', price: 0 },
    { id: 'gear_crowbar', category: 'gear', value: 'crowbar', label: 'Source Levye (Crowbar)', icon: '🔧', price: 0 },
    { id: 'gear_physgun', category: 'gear', value: 'physgun', label: 'Source Fizik Silahı (Physgun)', icon: '🔫', price: 0 },
    { id: 'gear_jetpack', category: 'gear', value: 'jetpack', label: 'Roket Jetpack', icon: '🚀', price: 0 },
    { id: 'gear_speedcoil', category: 'gear', value: 'speedcoil', label: 'Speed Coil (Hız Yayı)', icon: '🌀', price: 0 },
    { id: 'gear_grapple', category: 'gear', value: 'grapple', label: 'Kanca (Grapple Hook)', icon: '🪝', price: 0 }
  ];

  // Frame-rate independent damping helper
  function damp(cur, target, lambda, dt) {
    return THREE.MathUtils.lerp(cur, target, 1 - Math.exp(-lambda * dt));
  }

  // Smoothly beveled / sculpted limb helper (realistic rounded edges + subtle wrist/boot cuff)
  function createSculptedLimb(w, h, d, mainColor, cuffColor = null) {
    const grp = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.36, metalness: 0.04 });
    const core = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, h * 0.88, d * 0.94), skinMat);
    core.castShadow = true; core.receiveShadow = true;

    const topBevel = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.45, w * 0.48, h * 0.12, 16), skinMat);
    topBevel.position.y = h * 0.44;
    topBevel.castShadow = true;

    const botMat = cuffColor ? new THREE.MeshStandardMaterial({ color: cuffColor, roughness: 0.48, metalness: 0.08 }) : skinMat;
    const botBevel = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.48, w * 0.45, h * 0.14, 16), botMat);
    botBevel.position.y = -h * 0.43;
    botBevel.castShadow = true;

    grp.add(core, topBevel, botBevel);
    return grp;
  }

  function buildRobloxHead(headColor, faceType) {
    const group = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: headColor, roughness: 0.30, metalness: 0.04 });
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.24, 16), skinMat);
    neck.position.y = -0.52;
    const mainCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.64, 0.92, 28), skinMat);
    mainCyl.castShadow = true;
    const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.645, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), skinMat);
    topCap.scale.y = 0.30; topCap.position.y = 0.44;
    const botCap = new THREE.Mesh(new THREE.SphereGeometry(0.64, 28, 14, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), skinMat);
    botCap.scale.y = 0.26; botCap.position.y = -0.44;
    group.add(neck, mainCyl, topCap, botCap);

    const faceTex = window.BloxTextures.getFaceTexture(faceType, headColor);
    const faceArc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.658, 0.648, 0.90, 22, 1, true, -Math.PI * 0.28, Math.PI * 0.56),
      new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.28 })
    );
    group.add(faceArc);
    return group;
  }

  function buildHair(hairType) {
    const g = new THREE.Group();
    if (!hairType || hairType === 'none') return g;
    const col = hairType === 'spiky_gold' ? '#fbbf24' : hairType === 'shaggy' ? '#5c3a21' : '#292524';
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.46 });

    if (hairType === 'spiky' || hairType === 'spiky_gold') {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.69, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), mat);
      cap.position.y = 0.12; g.add(cap);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.52, 6), mat);
        cone.position.set(Math.cos(a) * 0.44, 0.68, Math.sin(a) * 0.44);
        cone.rotation.z = -Math.cos(a) * 0.4; cone.rotation.x = Math.sin(a) * 0.4;
        g.add(cone);
      }
    } else if (hairType === 'shaggy') {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.75, 18, 14), mat);
      dome.scale.set(1.06, 0.78, 1.08); dome.position.y = 0.26;
      const fringe = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.34, 0.42), mat);
      fringe.position.set(0, 0.34, 0.52); fringe.rotation.z = -0.08;
      g.add(dome, fringe);
    } else if (hairType === 'long') {
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.7, 18, 14), mat);
      top.scale.set(1.04, 0.65, 1.06); top.position.y = 0.35;
      const drape = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.9, 0.42), mat);
      drape.position.set(0, -0.45, -0.55);
      g.add(top, drape);
    }
    return g;
  }

  function buildHat(hatType) {
    const g = new THREE.Group();
    if (!hatType || hatType === 'none') return g;

    if (hatType === 'founder_crown') {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 0.36, 20), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.12 }));
      ring.position.y = 0.66; g.add(ring);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 5), new THREE.MeshStandardMaterial({ color: '#fde047', metalness: 0.92, roughness: 0.1 }));
        spire.position.set(Math.cos(a) * 0.62, 1.0, Math.sin(a) * 0.62); g.add(spire);
      }
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.07, 12, 32), new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 1.0 }));
      halo.rotation.x = Math.PI / 2; halo.position.y = 1.45; halo.name = 'founder_halo'; g.add(halo);
    } else if (hatType === 'dominus_empyreus' || hatType === 'dominus_inferno') {
      const isInf = hatType === 'dominus_inferno';
      const hoodMat = new THREE.MeshStandardMaterial({ color: isInf ? '#18181b' : '#f8fafc', roughness: 0.28 });
      const voidMat = new THREE.MeshStandardMaterial({ color: '#050507', roughness: 0.9 });
      const trimMat = new THREE.MeshStandardMaterial({ color: isInf ? '#ef4444' : '#fbbf24', emissive: isInf ? '#dc2626' : '#000000', emissiveIntensity: isInf ? 0.6 : 0, metalness: 0.75 });
      const outerHood = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.56, 1.62), hoodMat); outerHood.position.y = 0.16;
      const innerVoid = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.12, 0.25), voidMat); innerVoid.position.set(0, 0.08, 0.72);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.55, 4), trimMat); crest.position.set(0, 1.15, 0); crest.rotation.y = Math.PI / 4;
      const flapL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.22), trimMat); flapL.position.set(-0.95, -0.45, -0.2); flapL.rotation.z = 0.35;
      const flapR = flapL.clone(); flapR.position.x = 0.95; flapR.rotation.z = -0.35;
      g.add(outerHood, innerVoid, crest, flapL, flapR);
    } else if (hatType === 'visor') {
      const mat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.32 });
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.24, 24), mat); band.position.y = 0.28;
      const bill = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.11, 0.62), mat); bill.position.set(0, 0.22, 0.66);
      g.add(band, bill);
    } else if (hatType === 'shades') {
      const frameMat = new THREE.MeshStandardMaterial({ color: '#09090b', metalness: 0.7, roughness: 0.18 });
      const front = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.34, 0.2), frameMat); front.position.set(0, 0.12, 0.66);
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.85), frameMat); armL.position.set(-0.66, 0.14, 0.26);
      const armR = armL.clone(); armR.position.x = 0.66;
      g.add(front, armL, armR);
    } else if (hatType === 'builders_hardhat') {
      const yellowMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.25 });
      const orangeMat = new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.32 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.76, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), yellowMat); dome.position.y = 0.42;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.1, 22), orangeMat); brim.position.set(0, 0.42, 0.08);
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 1.3), orangeMat); ridge.position.set(0, 0.98, 0);
      g.add(dome, brim, ridge);
    } else if (hatType === 'sparkle_fedora') {
      const feltMat = new THREE.MeshStandardMaterial({ color: '#3b0764', metalness: 0.45, roughness: 0.25 });
      const bandMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#a855f7', emissiveIntensity: 0.45 });
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.1, 24), feltMat); brim.position.y = 0.56;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 0.68, 22), feltMat); crown.position.y = 0.92;
      const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.73, 0.73, 0.14, 22), bandMat); ribbon.position.y = 0.66;
      g.add(brim, crown, ribbon);
    } else if (hatType === 'bluesteel_viking') {
      const steel = new THREE.MeshStandardMaterial({ color: '#3b82f6', metalness: 0.85, roughness: 0.2 });
      const hornMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.75, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), steel); dome.position.y = 0.4;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.77, 0.77, 0.18, 18), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.8 })); rim.position.y = 0.42;
      const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 10), hornMat); hornL.position.set(-0.95, 0.82, 0); hornL.rotation.z = 0.85;
      const hornR = hornL.clone(); hornR.position.x = 0.95; hornR.rotation.z = -0.85;
      g.add(dome, rim, hornL, hornR);
    } else if (hatType === 'tophat' || hatType === 'red_tophat') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.04, 0.12, 24), new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.35 })); brim.position.y = 0.58;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.65, 1.02, 24), new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.35 })); top.position.y = 1.1;
      const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.69, 0.18, 24), new THREE.MeshStandardMaterial({ color: '#dc2626' })); ribbon.position.y = 0.72;
      g.add(brim, top, ribbon);
    } else if (hatType === 'teapot') {
      const potMat = new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.22, metalness: 0.35 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.84, 20, 16), potMat); body.scale.y = 0.78; body.position.y = 0.82;
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.45, 0.22, 16), potMat); lid.position.y = 1.5;
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.2, 0.75, 12), potMat); spout.position.set(0.82, 0.95, 0); spout.rotation.z = -0.75;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.09, 8, 16), potMat); handle.position.set(-0.78, 0.85, 0);
      g.add(body, lid, spout, handle);
    } else if (hatType === 'ice_crown') {
      const iceMat = new THREE.MeshStandardMaterial({ color: '#7dd3fc', emissive: '#0284c7', emissiveIntensity: 0.45, metalness: 0.5, roughness: 0.15 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.7, 0.3, 16), iceMat); base.position.y = 0.62; g.add(base);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const shard = new THREE.Mesh(new THREE.ConeGeometry(0.14, i % 2 === 0 ? 0.78 : 0.48, 4), iceMat);
        shard.position.set(Math.cos(a) * 0.64, 0.96, Math.sin(a) * 0.64); g.add(shard);
      }
    } else if (hatType === 'ninja_mask') {
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.02, 20), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.6 }));
      const band = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.28, 0.22), new THREE.MeshStandardMaterial({ color: '#dc2626' })); band.position.set(0, 0.14, 0.6);
      g.add(wrap, band);
    } else if (hatType === 'valkyrie') {
      const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.74, 0.48, 18), new THREE.MeshStandardMaterial({ color: '#06b6d4', metalness: 0.85, roughness: 0.16 })); helm.position.y = 0.64;
      const wingMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.85, roughness: 0.18 });
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 1.25), wingMat); wingL.position.set(-0.8, 0.92, -0.2); wingL.rotation.x = -0.45; wingL.rotation.z = 0.32;
      const wingR = wingL.clone(); wingR.position.x = 0.8; wingR.rotation.z = -0.32;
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
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.5, 0.08), new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.88, roughness: 0.18 }));
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.18), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.85 })); guard.position.y = 0.85;
        const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 10), new THREE.MeshStandardMaterial({ color: '#1d4ed8' })); hilt.position.y = 1.2;
        sw.add(blade, guard, hilt); sw.position.set(0, -0.1, -0.62); sw.rotation.z = side * 0.62; g.add(sw);
      }
    } else if (backType === 'quantum_wings' || backType === 'jetwings') {
      const colors = backType === 'quantum_wings' ? ['#fbbf24', '#ef4444', '#f97316'] : ['#64748b', '#94a3b8', '#cbd5e1'];
      for (const side of [-1, 1]) {
        const wingPivot = new THREE.Group(); wingPivot.name = side < 0 ? 'wing_l' : 'wing_r';
        for (let b = 0; b < 3; b++) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(2.0 - b * 0.28, 0.34, 0.14), new THREE.MeshStandardMaterial({ color: colors[b], metalness: 0.75, roughness: 0.2 }));
          blade.position.set(side * (1.28 + b * 0.2), 0.55 - b * 0.5, -0.62); blade.rotation.z = side * (0.34 - b * 0.2);
          wingPivot.add(blade);
        }
        g.add(wingPivot);
      }
    } else if (backType === 'cape') {
      const cape = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.85, 0.09), new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.55 }));
      cape.position.set(0, -0.55, -0.62); cape.rotation.x = 0.16; g.add(cape);
    }
    return g;
  }

  function buildToolMesh(toolId) {
    const g = new THREE.Group();
    if (!toolId) return g;

    if (toolId === 'crowbar') {
      // Iconic Source Engine Half-Life / GMod Red & Steel Crowbar!
      const redShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.85, 10), new THREE.MeshStandardMaterial({ color: '#b91c1c', metalness: 0.72, roughness: 0.28 }));
      redShaft.position.y = 0.7;
      const hookCurve = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.06, 8, 12, Math.PI * 0.9), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.9, roughness: 0.18 }));
      hookCurve.position.set(0, 1.62, 0.14);
      const claw = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.32), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.9, roughness: 0.18 }));
      claw.position.set(0, 1.72, 0.28); claw.rotation.x = 0.35;
      g.add(redShaft, hookCurve, claw);
      g.rotation.x = Math.PI / 2.3;
      g.position.set(0, -0.05, 0.22);
    } else if (toolId === 'physgun') {
      // Iconic Garry's Mod Blue Physics Gun!
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.15, 14), new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8, roughness: 0.22 }));
      body.rotation.x = Math.PI / 2; body.position.set(0, 0.12, 0.45);
      const coreGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.55, 14), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 1.2 }));
      coreGlow.rotation.x = Math.PI / 2; coreGlow.position.set(0, 0.12, 0.52);
      const prongs = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 16), new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.9 }));
      prongs.position.set(0, 0.12, 1.05);
      g.add(body, coreGlow, prongs);
      g.rotation.x = 1.32;
      g.position.set(0, -0.08, 0.12);
    } else if (toolId === 'pulsesword' || toolId === 'sword') {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.72, 12), new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.35 }));
      const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.88 })); pommel.position.y = -0.38;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 0.22), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.88, roughness: 0.18 })); guard.position.y = 0.38;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 0.07), new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.92, roughness: 0.12 })); blade.position.y = 1.72;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 4), new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.92, roughness: 0.12 })); tip.position.y = 3.16; tip.rotation.y = Math.PI / 4;
      g.add(grip, pommel, guard, blade, tip);
      g.rotation.x = Math.PI / 2.35; g.position.set(0, -0.05, 0.22);
    } else if (toolId === 'grapple') {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.26), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 }));
      handle.position.set(0, -0.1, 0.1); handle.rotation.x = 0.25;
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.95, 12), new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.78, roughness: 0.22 }));
      barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.16, 0.48);
      const hookHead = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 6), new THREE.MeshStandardMaterial({ color: '#ef4444', metalness: 0.82 }));
      hookHead.rotation.x = Math.PI / 2; hookHead.position.set(0, 0.16, 1.08);
      g.add(handle, barrel, hookHead); g.rotation.x = 1.32; g.position.set(0, -0.08, 0.12);
    } else if (toolId === 'jetpack') {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.55, 10), new THREE.MeshStandardMaterial({ color: '#0f172a' }));
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.26), new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#f97316', emissiveIntensity: 0.9 })); orb.position.y = 0.38;
      g.add(handle, orb); g.rotation.x = Math.PI / 2.4; g.position.set(0, -0.05, 0.18);
    } else if (toolId === 'speedcoil' || toolId === 'coil') {
      const ringMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.65, metalness: 0.65 });
      for (let i = 0; i < 4; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.085, 8, 20), ringMat);
        ring.rotation.x = Math.PI / 2 + 0.18; ring.position.y = 0.18 + i * 0.24; g.add(ring);
      }
    } else {
      // Custom Imported .RBXL Tool Handle!
      const customDef = (window.app?.engine?.worldData?.meta?.customTools || []).find(t => t.id === toolId);
      const col = customDef?.handleColor || '#38bdf8';
      const sz = customDef?.handleSize || [0.4, 2.2, 0.4];
      const handleMesh = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(1.5, sz[0] || 0.4), Math.min(3.4, sz[1] || 2.2), Math.min(1.5, sz[2] || 0.4)),
        new THREE.MeshStandardMaterial({ color: col, metalness: 0.5, roughness: 0.3 })
      );
      handleMesh.position.y = 0.85;
      g.add(handleMesh);
      g.rotation.x = Math.PI / 2.35;
      g.position.set(0, -0.05, 0.22);
    }
    return g;
  }

  function createNameTagSprite(nameText, color = '#ffffff', isFounder = false) {
    const c = document.createElement('canvas');
    c.width = 420; c.height = 104;
    const ctx = c.getContext('2d');
    ctx.fillStyle = isFounder ? 'rgba(11, 15, 23, 0.92)' : 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath(); ctx.roundRect(16, 16, 388, 72, 18); ctx.fill();
    if (isFounder) {
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4; ctx.stroke();
      ctx.font = '900 15px Segoe UI, sans-serif';
      ctx.fillStyle = '#fbbf24'; ctx.textAlign = 'center';
      ctx.fillText('👑 KURUCU • DOĞRULANMIŞ', 210, 39);
      ctx.font = 'bold 24px Segoe UI, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${nameText} ✦`, 210, 68);
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = 'bold 25px Segoe UI, sans-serif';
      ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((nameText || 'Oyuncu').slice(0, 18), 210, 52);
    }
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sprite.scale.set(4.5, 1.12, 1);
    sprite.frustumCulled = false;
    return sprite;
  }

  function createChatBubbleSprite(messageText) {
    const clean = String(messageText || '').trim().slice(0, 120);
    const c = document.createElement('canvas');
    c.width = 512; c.height = 190;
    const ctx = c.getContext('2d');
    ctx.font = 'bold 24px Segoe UI, Verdana, sans-serif';
    const words = clean.split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > 440 && cur) { lines.push(cur); cur = w; if (lines.length >= 2) break; }
      else cur = test;
    }
    if (cur && lines.length < 3) lines.push(cur);

    const boxH = Math.max(66, 28 + lines.length * 32);
    const boxY = 152 - boxH;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(24, boxY, 464, boxH, 18); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(238, 150); ctx.lineTo(256, 178); ctx.lineTo(274, 150); ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.97)'; ctx.fill(); ctx.stroke();
    ctx.fillRect(240, 146, 32, 8);

    ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((ln, idx) => ctx.fillText(ln, 256, boxY + 26 + idx * 31));

    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sp.scale.set(5.8, 2.15, 1);
    sp.frustumCulled = false;
    return sp;
  }

  function createCharacterRig(cfg, showNametag = true) {
    const config = Object.assign({}, DEFAULT_AVATAR, cfg || {}, { rigType: 'R6' });
    const lArmCol = config.leftArmColor || '#f5cd30';
    const rArmCol = config.rightArmColor || '#f5cd30';
    const lLegCol = config.leftLegColor || '#4b974b';
    const rLegCol = config.rightLegColor || '#4b974b';

    const root = new THREE.Group();
    root.frustumCulled = false;
    const bodyHolder = new THREE.Group();
    root.add(bodyHolder);

    const torsoSideMat = new THREE.MeshStandardMaterial({ color: config.torsoColor, roughness: 0.42, metalness: 0.06 });
    const torsoFrontMat = new THREE.MeshStandardMaterial({
      map: window.BloxTextures.getTorsoFrontTexture(config.torsoColor, config.shirt || 'none', config.customPixels),
      roughness: 0.42, metalness: 0.06
    });
    const torsoMats = [torsoSideMat, torsoSideMat, torsoSideMat, torsoSideMat, torsoFrontMat, torsoSideMat];

    const waistPivot = new THREE.Group();
    waistPivot.position.set(0, 2.0, 0);
    bodyHolder.add(waistPivot);

    const upperTorsoGroup = new THREE.Group();
    const solidTorso = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.92, 0.98), torsoMats);
    solidTorso.position.y = 1.0; solidTorso.castShadow = true; solidTorso.receiveShadow = true;
    // Sculpted collar & belt trim for realistic depth
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.14, 18), torsoSideMat);
    collar.position.y = 1.98;
    const belt = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.18, 1.04), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.5, metalness: 0.3 }));
    belt.position.y = 0.09;
    upperTorsoGroup.add(solidTorso, collar, belt);
    waistPivot.add(upperTorsoGroup);

    const backGroup = buildBackItem(config.backItem);
    backGroup.position.set(0, 1.1, 0);
    upperTorsoGroup.add(backGroup);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 2.05, 0);
    const headMesh = buildRobloxHead(config.headColor, config.face);
    headMesh.position.y = 0.62;
    headPivot.add(headMesh);

    const hairGroup = buildHair(config.hair);
    hairGroup.position.y = 0.62;
    headPivot.add(hairGroup);

    const hatGroup = buildHat(config.hat);
    hatGroup.position.y = 0.62;
    headPivot.add(hatGroup);
    upperTorsoGroup.add(headPivot);

    function makeR6Arm(col, isRight) {
      const shoulder = new THREE.Group();
      shoulder.position.set(isRight ? -1.48 : 1.48, 1.76, 0);
      const limb = createSculptedLimb(0.96, 1.96, 0.96, col);
      limb.position.y = -0.75;
      shoulder.add(limb);
      return { shoulder };
    }

    function makeR6Leg(col, isRight) {
      const hip = new THREE.Group();
      hip.position.set(isRight ? -0.50 : 0.50, 2.0, 0);
      const limb = createSculptedLimb(0.96, 1.98, 0.96, col, '#1e293b');
      limb.position.y = -1.0;
      hip.add(limb);
      return { hip };
    }

    const lArm = makeR6Arm(lArmCol, false);
    const rArm = makeR6Arm(rArmCol, true);
    const lLeg = makeR6Leg(lLegCol, false);
    const rLeg = makeR6Leg(rLegCol, true);

    upperTorsoGroup.add(lArm.shoulder, rArm.shoulder);
    bodyHolder.add(lLeg.hip, rLeg.hip);

    const toolMount = new THREE.Group();
    toolMount.position.set(0, -1.62, 0.12);
    rArm.shoulder.add(toolMount);

    if (showNametag && config.name) {
      const tag = createNameTagSprite(config.name, config.tagColor || '#ffffff', !!config.isFounder);
      tag.position.set(0, config.isFounder ? 6.65 : 6.25, 0);
      root.add(tag);
    }

    // Prevent frustum-culling disappearance on all child meshes (critical for smooth multiplayer!)
    root.traverse(obj => { obj.frustumCulled = false; });

    let chatBubbleSprite = null;
    let chatBubbleTimer = 0;
    let stepAudioAccum = 0;

    return {
      root,
      config,
      waistPivot,
      upperTorsoGroup,
      headPivot,
      leftShoulder: lArm.shoulder,
      rightShoulder: rArm.shoulder,
      leftHip: lLeg.hip,
      rightHip: rLeg.hip,
      walkPhase: 0,
      idlePhase: 0,
      swingTimer: 0,
      seated: false,
      crouching: false,
      customPose: null,
      equippedTool: null,
      setTool(toolId) {
        this.equippedTool = toolId;
        while (toolMount.children.length) toolMount.remove(toolMount.children[0]);
        if (toolId) {
          toolMount.add(buildToolMesh(toolId));
          if (toolId === 'pulsesword' || toolId === 'sword' || toolId === 'crowbar') window.SFX?.swordUnsheath?.();
        }
      },
      showChatBubble(text) {
        if (chatBubbleSprite) { root.remove(chatBubbleSprite); chatBubbleSprite = null; }
        if (!text || !String(text).trim()) return;
        chatBubbleSprite = createChatBubbleSprite(text);
        chatBubbleSprite.position.set(0, config.isFounder ? 8.15 : 7.75, 0);
        root.add(chatBubbleSprite);
        chatBubbleTimer = 6.5;
      },
      triggerSwing() { this.swingTimer = 0.26; },
      animate(dt, horizSpeed, onGround, playFootsteps = false) {
        const safeDt = Math.min(0.1, Math.max(0.001, dt));
        this.idlePhase += safeDt * 2.2;
        if (this.swingTimer > 0) this.swingTimer = Math.max(0, this.swingTimer - safeDt);

        if (chatBubbleSprite) {
          chatBubbleTimer -= safeDt;
          if (chatBubbleTimer <= 0) { root.remove(chatBubbleSprite); chatBubbleSprite = null; }
          else if (chatBubbleTimer < 0.5) chatBubbleSprite.material.opacity = chatBubbleTimer / 0.5;
        }

        const halo = hatGroup.getObjectByName('founder_halo');
        if (halo) { halo.rotation.z += safeDt * 2.2; halo.position.y = 1.45 + Math.sin(this.idlePhase * 1.8) * 0.08; }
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
          return;
        }

        // Crouch posture offset
        const targetWaistY = this.crouching ? 1.35 : 2.0;
        waistPivot.position.y = damp(waistPivot.position.y, targetWaistY, 16, safeDt);
        waistPivot.rotation.x = damp(waistPivot.rotation.x, this.crouching ? 0.28 : Math.min(0.14, horizSpeed * 0.004), 14, safeDt);

        if (this.seated) {
          lLeg.hip.rotation.x = damp(lLeg.hip.rotation.x, -1.52, 16, safeDt);
          rLeg.hip.rotation.x = damp(rLeg.hip.rotation.x, -1.52, 16, safeDt);
          lArm.shoulder.rotation.x = damp(lArm.shoulder.rotation.x, -1.1, 16, safeDt);
          rArm.shoulder.rotation.x = damp(rArm.shoulder.rotation.x, -1.1, 16, safeDt);
          return;
        }

        if (!onGround) {
          lArm.shoulder.rotation.x = damp(lArm.shoulder.rotation.x, -2.75, 16, safeDt);
          if (this.swingTimer <= 0) rArm.shoulder.rotation.x = damp(rArm.shoulder.rotation.x, -2.75, 16, safeDt);
          lLeg.hip.rotation.x = damp(lLeg.hip.rotation.x, 0.22, 12, safeDt);
          rLeg.hip.rotation.x = damp(rLeg.hip.rotation.x, -0.22, 12, safeDt);
          upperTorsoGroup.rotation.y = damp(upperTorsoGroup.rotation.y, 0, 12, safeDt);
        } else if (horizSpeed > 0.5) {
          this.walkPhase += safeDt * Math.min(16, horizSpeed * 0.65);
          const s = Math.sin(this.walkPhase) * (this.crouching ? 0.5 : 0.84);
          const bob = Math.abs(Math.cos(this.walkPhase)) * 0.08;
          bodyHolder.position.y = damp(bodyHolder.position.y, bob, 20, safeDt);
          lLeg.hip.rotation.x = damp(lLeg.hip.rotation.x, s, 24, safeDt);
          rLeg.hip.rotation.x = damp(rLeg.hip.rotation.x, -s, 24, safeDt);
          lArm.shoulder.rotation.x = damp(lArm.shoulder.rotation.x, -s * 0.88, 24, safeDt);
          upperTorsoGroup.rotation.y = damp(upperTorsoGroup.rotation.y, s * 0.10, 18, safeDt);
          if (this.swingTimer <= 0) {
            rArm.shoulder.rotation.x = damp(rArm.shoulder.rotation.x, this.equippedTool ? -1.48 : s * 0.88, 24, safeDt);
          }
          if (playFootsteps) {
            stepAudioAccum += safeDt * Math.min(14, horizSpeed * 0.45);
            if (stepAudioAccum >= 2.05) { stepAudioAccum = 0; window.SFX?.step?.(); }
          }
        } else {
          const breathe = Math.sin(this.idlePhase) * 0.04;
          bodyHolder.position.y = damp(bodyHolder.position.y, 0, 14, safeDt);
          lLeg.hip.rotation.x = damp(lLeg.hip.rotation.x, this.crouching ? -0.45 : 0, 14, safeDt);
          rLeg.hip.rotation.x = damp(rLeg.hip.rotation.x, this.crouching ? 0.45 : 0, 14, safeDt);
          lArm.shoulder.rotation.x = damp(lArm.shoulder.rotation.x, breathe, 14, safeDt);
          lArm.shoulder.rotation.z = damp(lArm.shoulder.rotation.z, 0.04, 10, safeDt);
          rArm.shoulder.rotation.z = damp(rArm.shoulder.rotation.z, -0.04, 10, safeDt);
          upperTorsoGroup.rotation.y = damp(upperTorsoGroup.rotation.y, 0, 12, safeDt);
          if (this.swingTimer <= 0) {
            rArm.shoulder.rotation.x = damp(rArm.shoulder.rotation.x, this.equippedTool ? -1.48 : -breathe, 14, safeDt);
          }
        }

        if (this.swingTimer > 0) {
          const prog = 1 - this.swingTimer / 0.26;
          rArm.shoulder.rotation.x = -2.65 + prog * 2.55;
        }
      }
    };
  }

  window.BloxAvatar = {
    DEFAULT_AVATAR,
    OUTFIT_PRESETS,
    SHOP_CATALOG,
    createR6Character: createCharacterRig,
    createCharacterRig,
    createNameTagSprite,
    createChatBubbleSprite
  };
})();
