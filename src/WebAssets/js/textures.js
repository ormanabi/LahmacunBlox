// LAHMACUN BLOX Procedural Textures, Faces, Custom Clothing & Biome Materials
(function () {
  const cache = {};

  function makeCanvas(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    return c;
  }

  function getStudTexture() {
    if (cache.stud) return cache.stud;
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
      ctx.beginPath(); ctx.arc(66, 68, 32, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fill();
      ctx.beginPath(); ctx.arc(64, 64, 31, 0, Math.PI * 2);
      ctx.fillStyle = '#f5f5f5'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.stroke();
      // Subtle hexagonal Lahmacun stud mark
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = 64 + Math.cos(a) * 14, py = 64 + Math.sin(a) * 14;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 2; ctx.stroke();
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
    cache.stud = tex;
    return tex;
  }

  function getGrassTexture() {
    if (cache.grass) return cache.grass;
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#d9f2d0'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.12)';
        ctx.fillRect(Math.random() * w, Math.random() * h, 4, 8);
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    cache.grass = tex;
    return tex;
  }

  function getBrickTexture() {
    if (cache.brick) return cache.brick;
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#e5e5e5'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 4;
      for (let row = 0; row < 4; row++) {
        const y = row * 32;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        const offset = (row % 2) * 32;
        for (let col = 0; col < 3; col++) {
          const x = (col * 64 + offset) % w;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke();
        }
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    cache.brick = tex;
    return tex;
  }

  function getWoodTexture() {
    if (cache.wood) return cache.wood;
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#ece0d1'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 28; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(80,45,15,0.08)' : 'rgba(255,255,255,0.06)';
        ctx.fillRect(0, i * 4.6, w, 2.2);
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, w, 64); ctx.strokeRect(0, 64, w, 64);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    cache.wood = tex;
    return tex;
  }

  function getConveyorTexture() {
    if (cache.conveyor) return cache.conveyor;
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 12; ctx.lineCap = 'round';
      for (let y of [36, 96]) {
        ctx.beginPath(); ctx.moveTo(26, y + 18); ctx.lineTo(64, y - 16); ctx.lineTo(102, y + 18); ctx.stroke();
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    cache.conveyor = tex;
    return tex;
  }

  function getSpawnDecalTexture() {
    if (cache.spawn) return cache.spawn;
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 10;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      // Original Lahmacun Blox Hexagonal Prism Spawn Emblem
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        const px = 128 + Math.cos(a) * 68, py = 128 + Math.sin(a) * 68;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = '#34d399'; ctx.lineWidth = 10; ctx.stroke();
      ctx.fillStyle = '#10b981';
      ctx.font = '900 72px Segoe UI, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('G', 128, 132);
    });
    cache.spawn = new THREE.CanvasTexture(c);
    return cache.spawn;
  }

  function getFaceTexture(faceType = 'smile', bgHex = '#f5cd30') {
    const key = `face_${faceType}_${bgHex}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = bgHex; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#111111'; ctx.strokeStyle = '#111111'; ctx.lineCap = 'round';

      if (faceType === 'cool') {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(34, 82, 82, 46); ctx.fillRect(140, 82, 82, 46); ctx.fillRect(114, 92, 28, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(46, 90, 26, 10); ctx.fillRect(152, 90, 26, 10);
        ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(128, 155, 36, 0.15 * Math.PI, 0.78 * Math.PI); ctx.stroke();
      } else if (faceType === 'star_eyes') {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.arc(86, 98, 19, 0, Math.PI * 2); ctx.arc(170, 98, 19, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(80, 90, 12, 12); ctx.fillRect(164, 90, 12, 12);
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(128, 142, 38, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      } else if (faceType === 'determined') {
        ctx.lineWidth = 11;
        ctx.beginPath(); ctx.moveTo(62, 80); ctx.lineTo(106, 94); ctx.moveTo(194, 80); ctx.lineTo(150, 94); ctx.stroke();
        ctx.beginPath(); ctx.arc(86, 108, 12, 0, Math.PI * 2); ctx.arc(170, 108, 12, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(92, 164); ctx.lineTo(164, 156); ctx.stroke();
      } else if (faceType === 'cyber') {
        ctx.fillStyle = '#0f172a'; ctx.fillRect(42, 78, 172, 52);
        ctx.fillStyle = '#10b981'; ctx.fillRect(64, 92, 44, 24); ctx.fillRect(148, 92, 44, 24);
        ctx.fillRect(82, 162, 92, 12);
      } else if (faceType === 'wink') {
        ctx.beginPath(); ctx.ellipse(88, 98, 11, 17, 0, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(152, 98); ctx.lineTo(184, 98); ctx.stroke();
        ctx.beginPath(); ctx.arc(128, 138, 40, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(88, 98, 11, 17, 0, 0, Math.PI * 2);
        ctx.ellipse(168, 98, 11, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(128, 136, 42, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    });
    cache[key] = new THREE.CanvasTexture(c);
    return cache[key];
  }

  function getTorsoFrontTexture(torsoColor = '#2563eb', shirt = 'gekky_core', customPixels = null) {
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = torsoColor; ctx.fillRect(0, 0, w, h);

      if (shirt === 'gekky_founder' || shirt === 'gekky_core') {
        const isF = shirt === 'gekky_founder';
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.beginPath(); ctx.roundRect(48, 48, 160, 160, 28); ctx.fill();
        ctx.strokeStyle = isF ? '#fbbf24' : '#10b981';
        ctx.lineWidth = 6; ctx.stroke();
        ctx.fillStyle = isF ? '#fde047' : '#34d399';
        ctx.font = '900 98px Segoe UI, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('G', 128, 136);
      } else if (shirt === 'jacket') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 74, 256); ctx.fillRect(182, 0, 74, 256);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(74, 0, 8, 256); ctx.fillRect(174, 0, 8, 256);
      } else if (shirt === 'suit') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(88, 0); ctx.lineTo(168, 0); ctx.lineTo(128, 140); ctx.fill();
        ctx.fillStyle = '#10b981'; ctx.fillRect(120, 18, 16, 95);
      } else if (shirt === 'custom' && Array.isArray(customPixels) && customPixels.length === 64) {
        const cell = 20, start = (256 - cell * 8) / 2;
        for (let i = 0; i < 64; i++) {
          const col = customPixels[i];
          if (col && col !== 'transparent') {
            ctx.fillStyle = col;
            ctx.fillRect(start + (i % 8) * cell, start + Math.floor(i / 8) * cell, cell + 0.6, cell + 0.6);
          }
        }
      }
    });
    return new THREE.CanvasTexture(c);
  }

  function createPartMaterial(partData) {
    const color = new THREE.Color(partData.color || '#94a3b8');
    const matType = partData.material || 'Plastic';
    const opacity = 1 - (partData.transparency || 0);
    const transparent = opacity < 0.99 || matType === 'Glass' || matType === 'ForceField';

    if (matType === 'Neon' || matType === 'Lava') {
      return new THREE.MeshStandardMaterial({
        color, emissive: color, emissiveIntensity: matType === 'Lava' ? 0.95 : 0.8,
        roughness: 0.2, metalness: 0.05, transparent, opacity
      });
    }

    if (partData.behavior === 'SpawnLocation') {
      const topMat = new THREE.MeshStandardMaterial({ map: getSpawnDecalTexture(), roughness: 0.4, transparent, opacity });
      const sideMat = new THREE.MeshStandardMaterial({ color, roughness: 0.5, transparent, opacity });
      return [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
    }

    if (partData.behavior === 'Conveyor') {
      const convTex = getConveyorTexture().clone();
      convTex.needsUpdate = true; convTex.wrapS = THREE.RepeatWrapping; convTex.wrapT = THREE.RepeatWrapping;
      convTex.repeat.set(Math.max(1, (partData.size?.[0] || 4) / 4), Math.max(1, (partData.size?.[2] || 8) / 4));
      const topMat = new THREE.MeshStandardMaterial({ map: convTex, roughness: 0.6 });
      const sideMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.5 });
      return [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
    }

    if (matType === 'Plastic' && (!partData.shape || partData.shape === 'Block')) {
      const sx = Math.max(1, Math.round((partData.size?.[0] || 4) / 1.5));
      const sz = Math.max(1, Math.round((partData.size?.[2] || 4) / 1.5));
      const studTex = getStudTexture().clone();
      studTex.needsUpdate = true; studTex.wrapS = THREE.RepeatWrapping; studTex.wrapT = THREE.RepeatWrapping;
      studTex.repeat.set(sx, sz);
      const topMat = new THREE.MeshStandardMaterial({ color, map: studTex, roughness: 0.36, metalness: 0.05, transparent, opacity });
      const sideMat = new THREE.MeshStandardMaterial({ color, roughness: 0.44, metalness: 0.05, transparent, opacity });
      return [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
    }

    const opts = { color, roughness: 0.45, metalness: 0.05, transparent, opacity };
    if (matType === 'SmoothPlastic') opts.roughness = 0.24;
    else if (matType === 'Metal') { opts.roughness = 0.22; opts.metalness = 0.78; }
    else if (matType === 'Glass') { opts.roughness = 0.08; opts.metalness = 0.15; opts.transparent = true; opts.opacity = Math.min(opacity, 0.45); }
    else if (matType === 'Ice') { opts.roughness = 0.06; opts.metalness = 0.1; }
    else if (matType === 'Grass') {
      const tex = getGrassTexture().clone();
      tex.needsUpdate = true; tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(Math.max(1, (partData.size?.[0] || 4) / 4), Math.max(1, (partData.size?.[2] || 4) / 4));
      opts.map = tex; opts.roughness = 0.85;
    } else if (matType === 'Brick') {
      const tex = getBrickTexture().clone();
      tex.needsUpdate = true; tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(Math.max(1, (partData.size?.[0] || 4) / 4), Math.max(1, (partData.size?.[1] || 4) / 4));
      opts.map = tex; opts.roughness = 0.75;
    } else if (matType === 'Wood') {
      const tex = getWoodTexture().clone();
      tex.needsUpdate = true; tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(Math.max(1, (partData.size?.[0] || 4) / 4), Math.max(1, (partData.size?.[2] || 4) / 4));
      opts.map = tex; opts.roughness = 0.65;
    } else if (matType === 'ForceField') {
      opts.emissive = color; opts.emissiveIntensity = 0.5; opts.transparent = true; opts.opacity = 0.38;
    }
    return new THREE.MeshStandardMaterial(opts);
  }

  window.BloxTextures = { createPartMaterial, getFaceTexture, getTorsoFrontTexture, getSpawnDecalTexture };
})();
