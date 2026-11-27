// LAHMACUN BLOX Advanced 3D Avatar System: True Distinct R6 (6-Part) & R15 (15-Joint Articulated) + Hair, Hats, Shirts, Shoes, Animation Packs & Marketplace!
(function () {
  const DEFAULT_AVATAR = {
    name: 'Player',
    rigType: 'R15', // R6 | R15
    headColor: '#f5cd30',
    torsoColor: '#2563eb',
    leftArmColor: '#f5cd30',
    rightArmColor: '#f5cd30',
    leftLegColor: '#1e293b',
    rightLegColor: '#1e293b',
    bodyScale: 'classic', // classic | tall | chibi | tank
    hair: 'spiky',
    hat: 'visor',
    face: 'smile',
    shirt: 'gekky_core',
    shoes: 'sneaker',
    backItem: 'none',
    animPack: 'standard', // standard | ninja | robot | heroic
    trail: 'none',
    isFounder: false,
    customPixels: Array(64).fill('transparent')
  };

  const OUTFIT_PRESETS = {
    classic_r6: {
      rigType: 'R6', headColor: '#f5cd30', torsoColor: '#0284c7', leftArmColor: '#f5cd30', rightArmColor: '#f5cd30',
      leftLegColor: '#10b981', rightLegColor: '#10b981', bodyScale: 'classic', hair: 'none', hat: 'none', face: 'smile', shirt: 'none', shoes: 'none', backItem: 'none', animPack: 'standard', trail: 'none'
    },
    cyber_r15: {
      rigType: 'R15', headColor: '#e2e8f0', torsoColor: '#0f172a', leftArmColor: '#1e293b', rightArmColor: '#06b6d4',
      leftLegColor: '#0f172a', rightLegColor: '#0f172a', bodyScale: 'tall', hair: 'cyberbob', hat: 'headphones', face: 'cyber', shirt: 'jacket', shoes: 'hoverboots', backItem: 'jetwings', animPack: 'ninja', trail: 'prism'
    },
    executive: {
      rigType: 'R15', headColor: '#fed7aa', torsoColor: '#18181b', leftArmColor: '#18181b', rightArmColor: '#18181b',
      leftLegColor: '#27272a', rightLegColor: '#27272a', bodyScale: 'classic', hair: 'spiky', hat: 'tophat', face: 'cool', shirt: 'suit', shoes: 'sneaker', backItem: 'cape', animPack: 'heroic', trail: 'none'
    },
    orbital: {
      rigType: 'R15', headColor: '#f8fafc', torsoColor: '#e2e8f0', leftArmColor: '#f8fafc', rightArmColor: '#f8fafc',
      leftLegColor: '#334155', rightLegColor: '#334155', bodyScale: 'tank', hair: 'none', hat: 'astronaut', face: 'determined', shirt: 'gekky_core', shoes: 'hoverboots', backItem: 'jetwings', animPack: 'robot', trail: 'solar'
    }
  };

  const SHOP_CATALOG = [
    { id: 'founder_crown', founderOnly: true, category: 'hat', value: 'founder_crown', nameKey: 'item_founder_crown', icon: '👑', price: 0 },
    { id: 'quantum_wings', founderOnly: true, category: 'backItem', value: 'quantum_wings', nameKey: 'item_quantum_wings', icon: '🌌', price: 0 },
    { id: 'founder_aura', founderOnly: true, category: 'trail', value: 'founder_aura', nameKey: 'item_founder_aura', icon: '⚡', price: 0 },

    { id: 'hat_visor', category: 'hat', value: 'visor', nameKey: 'item_hat_visor', icon: '🥽', price: 0 },
    { id: 'hat_tophat', category: 'hat', value: 'tophat', nameKey: 'item_hat_tophat', icon: '🎩', price: 120 },
    { id: 'hat_headphones', category: 'hat', value: 'headphones', nameKey: 'item_hat_headphones', icon: '🎧', price: 160 },
    { id: 'hat_valkyrie', category: 'hat', value: 'valkyrie', nameKey: 'item_hat_valkyrie', icon: '🪽', price: 380 },
    { id: 'hat_astronaut', category: 'hat', value: 'astronaut', nameKey: 'item_hat_astronaut', icon: '👨‍🚀', price: 240 },

    { id: 'hair_spiky', category: 'hair', value: 'spiky', nameKey: 'item_hair_spiky', icon: '💇', price: 0 },
    { id: 'hair_cyberbob', category: 'hair', value: 'cyberbob', nameKey: 'item_hair_cyberbob', icon: '💠', price: 90 },
    { id: 'hair_long', category: 'hair', value: 'long', nameKey: 'item_hair_long', icon: '✨', price: 110 },
    { id: 'hair_mohawk', category: 'hair', value: 'mohawk', nameKey: 'item_hair_mohawk', icon: '⚡', price: 140 },

    { id: 'back_cape', category: 'backItem', value: 'cape', nameKey: 'item_back_cape', icon: '🧣', price: 150 },
    { id: 'back_jetwings', category: 'backItem', value: 'jetwings', nameKey: 'item_back_jetwings', icon: '🛸', price: 320 },
    { id: 'shoe_sneaker', category: 'shoes', value: 'sneaker', nameKey: 'item_shoe_sneaker', icon: '👟', price: 0 },
    { id: 'shoe_hoverboots', category: 'shoes', value: 'hoverboots', nameKey: 'item_shoe_hoverboots', icon: '🥾', price: 260 },

    { id: 'anim_ninja', category: 'animPack', value: 'ninja', nameKey: 'item_anim_ninja', icon: '🥷', price: 200 },
    { id: 'anim_robot', category: 'animPack', value: 'robot', nameKey: 'item_anim_robot', icon: '🤖', price: 180 },
    { id: 'anim_heroic', category: 'animPack', value: 'heroic', nameKey: 'item_anim_heroic', icon: '🦸', price: 220 },

    { id: 'trail_solar', category: 'trail', value: 'solar', nameKey: 'item_trail_solar', icon: '🔥', price: 190 },
    { id: 'trail_prism', category: 'trail', value: 'prism', nameKey: 'item_trail_prism', icon: '🌈', price: 280 },

    { id: 'gear_jetpack', category: 'gear', value: 'jetpack', nameKey: 'item_gear_jetpack', icon: '🚀', price: 420 },
    { id: 'gear_pulsesword', category: 'gear', value: 'pulsesword', nameKey: 'item_gear_pulsesword', icon: '🗡️', price: 300 },
    { id: 'gear_grapple', category: 'gear', value: 'grapple', nameKey: 'item_gear_grapple', icon: '🪝', price: 260 },
    { id: 'gear_speedcoil', category: 'gear', value: 'speedcoil', nameKey: 'item_gear_speedcoil', icon: '🌀', price: 190 }
  ];

  function buildRobloxHead(headColor, faceType) {
    const group = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: headColor, roughness: 0.32 });
    const mainCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.94, 24), skinMat);
    mainCyl.castShadow = true;
    const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.645, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), skinMat);
    topCap.scale.y = 0.28; topCap.position.y = 0.45;
    const botCap = new THREE.Mesh(new THREE.SphereGeometry(0.645, 24, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), skinMat);
    botCap.scale.y = 0.25; botCap.position.y = -0.45;
    group.add(mainCyl, topCap, botCap);

    const faceTex = window.BloxTextures.getFaceTexture(faceType, headColor);
    const faceArc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.658, 0.658, 0.92, 18, 1, true, -Math.PI * 0.28, Math.PI * 0.56),
      new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.32 })
    );
    group.add(faceArc);
    return group;
  }

  function buildHair(hairType) {
    const g = new THREE.Group();
    if (!hairType || hairType === 'none') return g;
    const col = hairType === 'spiky_gold' ? '#fbbf24' : hairType === 'cyberbob' ? '#06b6d4' : hairType === 'mohawk' ? '#ec4899' : '#292524';
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 });

    if (hairType === 'spiky' || hairType === 'spiky_gold') {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.69, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), mat);
      cap.position.y = 0.12;
      g.add(cap);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.52, 5), mat);
        cone.position.set(Math.cos(a) * 0.44, 0.68, Math.sin(a) * 0.44);
        cone.rotation.z = -Math.cos(a) * 0.4;
        cone.rotation.x = Math.sin(a) * 0.4;
        g.add(cone);
      }
    } else if (hairType === 'cyberbob') {
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 1.42), mat);
      top.position.y = 0.48;
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.1, 1.35), mat);
      sideL.position.set(-0.66, 0.05, -0.05);
      const sideR = sideL.clone(); sideR.position.x = 0.66;
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.1, 0.28), mat);
      back.position.set(0, 0.05, -0.62);
      g.add(top, sideL, sideR, back);
    } else if (hairType === 'long') {
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), mat);
      top.scale.set(1.04, 0.65, 1.06); top.position.y = 0.35;
      const drape = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.9, 0.42), mat);
      drape.position.set(0, -0.45, -0.55);
      g.add(top, drape);
    } else if (hairType === 'mohawk') {
      for (let i = 0; i < 5; i++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.55, 0.32), mat);
        fin.position.set(0, 0.68 - i * 0.08, 0.38 - i * 0.26);
        g.add(fin);
      }
    }
    return g;
  }

  function buildHat(hatType) {
    const g = new THREE.Group();
    if (!hatType || hatType === 'none') return g;

    if (hatType === 'founder_crown') {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 0.36, 18), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.88, roughness: 0.14 }));
      ring.position.y = 0.66;
      g.add(ring);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 4), new THREE.MeshStandardMaterial({ color: '#fde047', metalness: 0.9, roughness: 0.12 }));
        spire.position.set(Math.cos(a) * 0.62, 1.0, Math.sin(a) * 0.62);
        g.add(spire);
      }
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.075, 12, 32), new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#10b981', emissiveIntensity: 1.1 }));
      halo.rotation.x = Math.PI / 2; halo.position.y = 1.45; halo.name = 'founder_halo';
      g.add(halo);
    } else if (hatType === 'visor') {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.24, 22), new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.5 }));
      band.position.y = 0.28;
      const lens = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.26, 0.35), new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#10b981', emissiveIntensity: 0.75 }));
      lens.position.set(0, 0.26, 0.58);
      g.add(band, lens);
    } else if (hatType === 'tophat') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.04, 0.12, 22), new THREE.MeshStandardMaterial({ color: '#111827' }));
      brim.position.y = 0.62;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.65, 1.02, 22), new THREE.MeshStandardMaterial({ color: '#18181b' }));
      top.position.y = 1.14;
      const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.69, 0.16, 22), new THREE.MeshStandardMaterial({ color: '#10b981' }));
      ribbon.position.y = 0.76;
      g.add(brim, top, ribbon);
    } else if (hatType === 'headphones') {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.09, 8, 20, Math.PI), new THREE.MeshStandardMaterial({ color: '#06b6d4', metalness: 0.6 }));
      arc.position.y = 0.08;
      const earGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.22, 16);
      const earMat = new THREE.MeshStandardMaterial({ color: '#0284c7', emissive: '#06b6d4', emissiveIntensity: 0.55 });
      const earL = new THREE.Mesh(earGeo, earMat); earL.rotation.z = Math.PI / 2; earL.position.set(-0.74, 0.02, 0);
      const earR = earL.clone(); earR.position.x = 0.74;
      g.add(arc, earL, earR);
    } else if (hatType === 'valkyrie') {
      const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.74, 0.48, 16), new THREE.MeshStandardMaterial({ color: '#06b6d4', metalness: 0.8, roughness: 0.18 }));
      helm.position.y = 0.64;
      const wingMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.8, roughness: 0.2 });
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 1.25), wingMat);
      wingL.position.set(-0.8, 0.92, -0.2); wingL.rotation.x = -0.45; wingL.rotation.z = 0.32;
      const wingR = wingL.clone(); wingR.position.x = 0.8; wingR.rotation.z = -0.32;
      g.add(helm, wingL, wingR);
    } else if (hatType === 'astronaut') {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.92, 20, 16), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.22 }));
      const visor = new THREE.Mesh(new THREE.SphereGeometry(0.76, 18, 14), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.1 }));
      visor.position.set(0, 0.04, 0.26);
      g.add(dome, visor);
    }
    return g;
  }

  function buildBackItem(backType) {
    const g = new THREE.Group();
    if (!backType || backType === 'none') return g;

    if (backType === 'quantum_wings' || backType === 'jetwings') {
      const colors = backType === 'quantum_wings' ? ['#fbbf24', '#10b981', '#8b5cf6'] : ['#06b6d4', '#3b82f6', '#38bdf8'];
      for (let side of [-1, 1]) {
        const wingPivot = new THREE.Group();
        wingPivot.name = side < 0 ? 'wing_l' : 'wing_r';
        for (let b = 0; b < 3; b++) {
          const mat = new THREE.MeshStandardMaterial({ color: colors[b], emissive: colors[b], emissiveIntensity: 0.6, metalness: 0.7, roughness: 0.18 });
          const blade = new THREE.Mesh(new THREE.BoxGeometry(2.05 - b * 0.28, 0.34, 0.14), mat);
          blade.position.set(side * (1.3 + b * 0.22), 0.6 - b * 0.52, -0.62);
          blade.rotation.z = side * (0.36 - b * 0.22);
          wingPivot.add(blade);
        }
        g.add(wingPivot);
      }
    } else if (backType === 'cape') {
      const cape = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.9, 0.09), new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.55 }));
      cape.position.set(0, -0.55, -0.62); cape.rotation.x = 0.16;
      g.add(cape);
    }
    return g;
  }

  function buildShoeMesh(shoeType) {
    if (!shoeType || shoeType === 'none') return null;
    if (shoeType === 'hoverboots') {
      const g = new THREE.Group();
      const boot = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.42, 1.18), new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.6 }));
      const sole = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 1.22), new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#10b981', emissiveIntensity: 0.9 }));
      sole.position.y = -0.22;
      g.add(boot, sole);
      return g;
    }
    const g = new THREE.Group();
    const sneaker = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.36, 1.14), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 }));
    g.add(sneaker);
    return g;
  }

  function buildToolMesh(toolId) {
    const g = new THREE.Group();
    if (!toolId) return g;
    if (toolId === 'pulsesword' || toolId === 'sword') {
      // Held in hand at (0,0,0), pointing forward (+Z) and slightly up
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.75, 10), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 }));
      const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.8 }));
      pommel.position.y = -0.4;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.14, 0.24), new THREE.MeshStandardMaterial({ color: '#10b981', metalness: 0.75, roughness: 0.2 }));
      guard.position.y = 0.38;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.55, 0.08), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#10b981', emissiveIntensity: 0.9, metalness: 0.5 }));
      blade.position.y = 1.72;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 4), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#10b981', emissiveIntensity: 0.95 }));
      tip.position.y = 3.16; tip.rotation.y = Math.PI / 4;
      g.add(grip, pommel, guard, blade, tip);
      g.rotation.x = Math.PI / 2.35;
      g.position.set(0, -0.05, 0.22);
    } else if (toolId === 'grapple') {
      // Sleek Cyber Grapple Hook Launcher held in hand (no blocky purple rectangle!)
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.26), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 }));
      handle.position.set(0, -0.1, 0.1);
      handle.rotation.x = 0.25;
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.95, 12), new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.75, roughness: 0.25 }));
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.16, 0.48);
      const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 8, 16), new THREE.MeshStandardMaterial({ color: '#06b6d4', emissive: '#06b6d4', emissiveIntensity: 0.9 }));
      coreRing.position.set(0, 0.16, 0.52);
      const hookHead = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 6), new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#10b981', emissiveIntensity: 0.65, metalness: 0.8 }));
      hookHead.rotation.x = Math.PI / 2;
      hookHead.position.set(0, 0.16, 1.08);
      g.add(handle, barrel, coreRing, hookHead);
      g.rotation.x = 1.32;
      g.position.set(0, -0.08, 0.12);
    } else if (toolId === 'jetpack') {
      // Compact Flight Thruster Controller held cleanly in hand
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.55, 10), new THREE.MeshStandardMaterial({ color: '#0f172a' }));
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.26), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#06b6d4', emissiveIntensity: 0.95 }));
      orb.position.y = 0.38;
      g.add(handle, orb);
      g.rotation.x = Math.PI / 2.4;
      g.position.set(0, -0.05, 0.18);
    } else if (toolId === 'speedcoil' || toolId === 'coil') {
      // Classic glowing helical Speed Coil wrapping cleanly around the right forearm!
      const coilGroup = new THREE.Group();
      const ringMat = new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#059669', emissiveIntensity: 0.8, metalness: 0.5 });
      for (let i = 0; i < 4; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.085, 8, 20), ringMat);
        ring.rotation.x = Math.PI / 2 + 0.18;
        ring.position.y = 0.18 + i * 0.24;
        coilGroup.add(ring);
      }
      g.add(coilGroup);
    }
    return g;
  }

  function createNameTagSprite(nameText, color = '#ffffff', isFounder = false) {
    const c = document.createElement('canvas');
    c.width = 384; c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = isFounder ? 'rgba(11, 15, 23, 0.88)' : 'rgba(15, 23, 42, 0.74)';
    ctx.beginPath(); ctx.roundRect(16, 16, 352, 64, 18); ctx.fill();
    if (isFounder) {
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 4; ctx.stroke();
      ctx.font = '900 16px Segoe UI, sans-serif';
      ctx.fillStyle = '#fbbf24'; ctx.textAlign = 'center';
      ctx.fillText('👑 FOUNDER • VERIFIED', 192, 36);
      ctx.font = 'bold 23px Segoe UI, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${nameText} ✦`, 192, 63);
    } else {
      ctx.font = 'bold 25px Segoe UI, sans-serif';
      ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((nameText || 'Player').slice(0, 18), 192, 49);
    }
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sprite.scale.set(4.4, 1.1, 1);
    return sprite;
  }

  // ==================== TRUE DISTINCT R6 (6 PARTS) vs R15 (15 ARTICULATED JOINTS) ====================
  function createCharacterRig(cfg, showNametag = true) {
    const config = Object.assign({}, DEFAULT_AVATAR, cfg || {});
    const isR15 = config.rigType !== 'R6';
    const lArmCol = config.leftArmColor || '#f5cd30';
    const rArmCol = config.rightArmColor || '#f5cd30';
    const lLegCol = config.leftLegColor || '#1e293b';
    const rLegCol = config.rightLegColor || '#1e293b';

    const root = new THREE.Group();
    const bodyHolder = new THREE.Group();
    root.add(bodyHolder);

    if (config.bodyScale === 'tall') bodyHolder.scale.set(0.95, 1.16, 0.95);
    else if (config.bodyScale === 'chibi') bodyHolder.scale.set(0.84, 0.76, 0.84);
    else if (config.bodyScale === 'tank') bodyHolder.scale.set(1.24, 1.04, 1.2);

    const torsoSideMat = new THREE.MeshStandardMaterial({ color: config.torsoColor, roughness: 0.4 });
    const torsoFrontMat = new THREE.MeshStandardMaterial({
      map: window.BloxTextures.getTorsoFrontTexture(config.torsoColor, config.shirt || 'gekky_core', config.customPixels),
      roughness: 0.4
    });
    const torsoMats = [torsoSideMat, torsoSideMat, torsoSideMat, torsoSideMat, torsoFrontMat, torsoSideMat];

    const waistPivot = new THREE.Group();
    waistPivot.position.set(0, 2.0, 0);
    bodyHolder.add(waistPivot);

    const upperTorsoGroup = new THREE.Group();
    if (isR15) {
      // R15: Distinct LowerTorso + Articulated UpperTorso with visible waist seam & joint spheres!
      const lowerTorso = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.58, 0.94), torsoSideMat);
      lowerTorso.position.y = 0.32; lowerTorso.castShadow = true;
      waistPivot.add(lowerTorso);

      upperTorsoGroup.position.y = 0.66;
      const upperTorso = new THREE.Mesh(new THREE.BoxGeometry(2.04, 1.32, 1.04), torsoMats);
      upperTorso.position.y = 0.68; upperTorso.castShadow = true;
      upperTorsoGroup.add(upperTorso);
      waistPivot.add(upperTorsoGroup);
    } else {
      // R6: Classic 1-piece solid 2x2x1 rectangular Torso!
      upperTorsoGroup.position.y = 0;
      const solidTorso = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.0, 1.0), torsoMats);
      solidTorso.position.y = 1.0; solidTorso.castShadow = true;
      upperTorsoGroup.add(solidTorso);
      waistPivot.add(upperTorsoGroup);
    }

    const chestY = isR15 ? 1.34 : 2.0;
    const backGroup = buildBackItem(config.backItem);
    backGroup.position.set(0, isR15 ? 0.72 : 1.1, 0);
    upperTorsoGroup.add(backGroup);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, chestY + 0.05, 0);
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

    function makeArm(col, isRight) {
      const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 });
      const jointMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.5 });
      const shoulder = new THREE.Group();
      shoulder.position.set(isRight ? -1.50 : 1.50, isR15 ? (chestY - 0.12) : 1.75, 0);
      const elbow = new THREE.Group();
      const wrist = new THREE.Group();

      if (isR15) {
        // R15: UpperArm + visible Elbow Joint + LowerArm + Hand (3 segments per arm!)
        const upper = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.82, 0.92), mat);
        upper.position.y = -0.42; upper.castShadow = true;
        const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), jointMat);
        elbowBall.position.y = -0.86;
        elbow.position.y = -0.88;
        const lower = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.76, 0.86), mat);
        lower.position.y = -0.4; lower.castShadow = true;
        wrist.position.y = -0.82;
        const hand = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.34, 0.84), new THREE.MeshStandardMaterial({ color: config.headColor, roughness: 0.35 }));
        hand.position.y = -0.18; hand.castShadow = true;
        wrist.add(hand);
        elbow.add(lower, wrist);
        shoulder.add(upper, elbowBall, elbow);
      } else {
        // R6: Single solid 1x2x1 block arm flush with torso top & bottom!
        const solid = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.0, 0.98), mat);
        solid.position.y = -0.75; solid.castShadow = true;
        elbow.position.y = -0.85;
        wrist.position.y = -0.80;
        elbow.add(wrist);
        shoulder.add(solid, elbow);
      }
      return { shoulder, elbow, wrist };
    }

    function makeLeg(col, isRight) {
      const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 });
      const jointMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.5 });
      const hip = new THREE.Group();
      hip.position.set(isRight ? -0.52 : 0.52, 2.0, 0);
      const knee = new THREE.Group();
      const ankle = new THREE.Group();

      if (isR15) {
        // R15: UpperLeg + Knee Joint + LowerLeg + Foot/Shoe (3 segments per leg!)
        const upper = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.88, 0.94), mat);
        upper.position.y = -0.44; upper.castShadow = true;
        const kneeBall = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), jointMat);
        kneeBall.position.y = -0.92;
        knee.position.y = -0.94;
        const lower = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.78, 0.88), mat);
        lower.position.y = -0.4; lower.castShadow = true;
        ankle.position.y = -0.86;
        const shoe = buildShoeMesh(config.shoes) || new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.28, 1.06), mat);
        ankle.add(shoe);
        knee.add(lower, ankle);
        hip.add(upper, kneeBall, knee);
      } else {
        // R6: Single solid 1x2x1 block leg!
        const solid = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.0, 0.98), mat);
        solid.position.y = -1.0; solid.castShadow = true;
        if (config.shoes && config.shoes !== 'none') {
          const sh = buildShoeMesh(config.shoes);
          if (sh) { sh.position.y = -1.85; hip.add(sh); }
        }
        hip.add(solid, knee);
      }
      return { hip, knee, ankle };
    }

    const lArm = makeArm(lArmCol, false);
    const rArm = makeArm(rArmCol, true);
    const lLeg = makeLeg(lLegCol, false);
    const rLeg = makeLeg(rLegCol, true);

    upperTorsoGroup.add(lArm.shoulder, rArm.shoulder);
    bodyHolder.add(lLeg.hip, rLeg.hip);

    const toolMount = new THREE.Group();
    if (isR15) {
      toolMount.position.set(0, -0.22, 0.12);
      rArm.wrist.add(toolMount);
    } else {
      toolMount.position.set(0, -1.62, 0.12);
      rArm.shoulder.add(toolMount);
    }

    if (showNametag && config.name) {
      const tag = createNameTagSprite(config.name, config.tagColor || '#ffffff', !!config.isFounder);
      tag.position.set(0, config.isFounder ? 6.85 : 6.45, 0);
      root.add(tag);
    }

    return {
      root,
      config,
      waistPivot,
      upperTorsoGroup,
      headPivot,
      leftShoulder: lArm.shoulder,
      rightShoulder: rArm.shoulder,
      leftElbow: lArm.elbow,
      rightElbow: rArm.elbow,
      leftHip: lLeg.hip,
      rightHip: rLeg.hip,
      leftKnee: lLeg.knee,
      rightKnee: rLeg.knee,
      walkPhase: 0,
      idlePhase: 0,
      swingTimer: 0,
      seated: false,
      customPose: null, // Used by Studio Keyframe Animation Editor!
      equippedTool: null,
      setTool(toolId) {
        this.equippedTool = toolId;
        while (toolMount.children.length) toolMount.remove(toolMount.children[0]);
        if (toolId) toolMount.add(buildToolMesh(toolId));
      },
      triggerSwing() { this.swingTimer = 0.28; },
      animate(dt, horizSpeed, onGround) {
        this.idlePhase += dt * 2.4;
        if (this.swingTimer > 0) this.swingTimer = Math.max(0, this.swingTimer - dt);

        const halo = hatGroup.getObjectByName('founder_halo');
        if (halo) {
          halo.rotation.z += dt * 2.2;
          halo.position.y = 1.45 + Math.sin(this.idlePhase * 1.8) * 0.08;
        }
        const wingL = backGroup.getObjectByName('wing_l');
        const wingR = backGroup.getObjectByName('wing_r');
        if (wingL && wingR) {
          const flap = Math.sin(this.idlePhase * (onGround ? 2.2 : 6.0)) * 0.24;
          wingL.rotation.y = flap; wingR.rotation.y = -flap;
        }

        // Studio Animation Editor custom keyframe pose override
        if (this.customPose) {
          lArm.shoulder.rotation.x = this.customPose.lArm || 0;
          rArm.shoulder.rotation.x = this.customPose.rArm || 0;
          lLeg.hip.rotation.x = this.customPose.lLeg || 0;
          rLeg.hip.rotation.x = this.customPose.rLeg || 0;
          upperTorsoGroup.rotation.y = this.customPose.torso || 0;
          return;
        }

        // Seated in Vehicle pose!
        if (this.seated) {
          lLeg.hip.rotation.x = -1.45; rLeg.hip.rotation.x = -1.45;
          lArm.shoulder.rotation.x = -1.1; rArm.shoulder.rotation.x = -1.1;
          if (isR15) { lLeg.knee.rotation.x = 0.2; rLeg.knee.rotation.x = 0.2; }
          return;
        }

        const pack = config.animPack || 'standard';

        if (!onGround) {
          lArm.shoulder.rotation.x = THREE.MathUtils.lerp(lArm.shoulder.rotation.x, pack === 'heroic' ? -2.9 : -2.5, dt * 12);
          if (this.swingTimer <= 0) rArm.shoulder.rotation.x = THREE.MathUtils.lerp(rArm.shoulder.rotation.x, -2.5, dt * 12);
          lLeg.hip.rotation.x = THREE.MathUtils.lerp(lLeg.hip.rotation.x, 0.35, dt * 10);
          rLeg.hip.rotation.x = THREE.MathUtils.lerp(rLeg.hip.rotation.x, -0.35, dt * 10);
          if (isR15) { lLeg.knee.rotation.x = 0.5; rLeg.knee.rotation.x = 0.5; lArm.elbow.rotation.x = -0.3; }
        } else if (horizSpeed > 0.6) {
          const rate = pack === 'robot' ? 0.52 : pack === 'ninja' ? 0.82 : 0.68;
          this.walkPhase += dt * Math.min(16, horizSpeed * rate);
          const s = Math.sin(this.walkPhase) * (pack === 'robot' ? 0.6 : 0.85);
          lLeg.hip.rotation.x = s;
          rLeg.hip.rotation.x = -s;

          if (pack === 'ninja') {
            upperTorsoGroup.rotation.x = 0.28;
            lArm.shoulder.rotation.x = 0.95;
            if (this.swingTimer <= 0) rArm.shoulder.rotation.x = this.equippedTool ? -1.3 : 0.95;
          } else {
            upperTorsoGroup.rotation.x = 0;
            lArm.shoulder.rotation.x = -s * 0.88;
            if (this.swingTimer <= 0) rArm.shoulder.rotation.x = this.equippedTool ? -1.35 - s * 0.16 : s * 0.88;
          }

          if (isR15) {
            lLeg.knee.rotation.x = Math.max(0, -s * 0.85);
            rLeg.knee.rotation.x = Math.max(0, s * 0.85);
            lArm.elbow.rotation.x = pack === 'robot' ? -0.9 : -Math.abs(s) * 0.5;
            rArm.elbow.rotation.x = this.equippedTool ? -0.35 : -Math.abs(s) * 0.5;
          }
        } else {
          upperTorsoGroup.rotation.x = THREE.MathUtils.lerp(upperTorsoGroup.rotation.x, 0, dt * 10);
          const breathe = pack === 'heroic' ? Math.sin(this.idlePhase * 1.4) * 0.12 : Math.sin(this.idlePhase) * 0.04;
          if (pack === 'heroic') waistPivot.position.y = 2.0 + Math.sin(this.idlePhase * 1.4) * 0.18;
          else waistPivot.position.y = 2.0;

          lLeg.hip.rotation.x = THREE.MathUtils.lerp(lLeg.hip.rotation.x, 0, dt * 12);
          rLeg.hip.rotation.x = THREE.MathUtils.lerp(rLeg.hip.rotation.x, 0, dt * 12);
          lArm.shoulder.rotation.x = THREE.MathUtils.lerp(lArm.shoulder.rotation.x, breathe, dt * 12);
          if (isR15) {
            lLeg.knee.rotation.x = THREE.MathUtils.lerp(lLeg.knee.rotation.x, 0, dt * 12);
            rLeg.knee.rotation.x = THREE.MathUtils.lerp(rLeg.knee.rotation.x, 0, dt * 12);
            lArm.elbow.rotation.x = THREE.MathUtils.lerp(lArm.elbow.rotation.x, 0, dt * 12);
            rArm.elbow.rotation.x = THREE.MathUtils.lerp(rArm.elbow.rotation.x, 0, dt * 12);
          }
          if (this.swingTimer <= 0) {
            rArm.shoulder.rotation.x = THREE.MathUtils.lerp(rArm.shoulder.rotation.x, this.equippedTool ? -1.35 : -breathe, dt * 12);
          }
        }

        if (this.swingTimer > 0) {
          const prog = 1 - this.swingTimer / 0.28;
          rArm.shoulder.rotation.x = -2.6 + prog * 2.55;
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
    createNameTagSprite
  };
})();
