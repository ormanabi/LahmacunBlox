// LAHMACUNBLOX v7.0 — Realistic Source Engine PBR Materials, Procedural Normal/Bump Maps & Roblox rbxassetid:// Texture Resolver
(function () {
  const cache = {};
  const rbxUrlCache = new Map();
  const rbxTexCache = new Map();
  let pendingIds = new Set();
  let pendingCallbacks = new Map(); // id -> [cb]
  let batchTimer = null;

  function makeCanvas(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    return c;
  }

  // Batched Roblox Asset Thumbnail/Texture Resolver (works in .EXE via C# HostBridge AND via local server!)
  function resolveRbxAssetUrl(assetId, onUrlReady) {
    const clean = String(assetId || '').replace(/\D/g, '');
    if (!clean) return;
    if (rbxUrlCache.has(clean)) {
      const u = rbxUrlCache.get(clean);
      if (u) onUrlReady(u);
      return;
    }
    if (!pendingCallbacks.has(clean)) pendingCallbacks.set(clean, []);
    pendingCallbacks.get(clean).push(onUrlReady);
    pendingIds.add(clean);

    if (!batchTimer) {
      batchTimer = setTimeout(async () => {
        const ids = Array.from(pendingIds).slice(0, 75);
        pendingIds.clear();
        batchTimer = null;
        let urlMap = {};
        try {
          if (window.HostBridge?.isNative) {
            const res = await window.HostBridge.send('resolveRbxThumbs', { ids: ids.join(',') });
            if (res?.ok && res.json) {
              const parsed = JSON.parse(res.json);
              for (const it of (parsed?.data || [])) {
                if (it?.targetId && it?.imageUrl) urlMap[String(it.targetId)] = it.imageUrl;
              }
            }
          } else {
            const srv = await window.LahmacunAuth?.apiFetch(`/api/rbx/thumbs?ids=${ids.join(',')}`, 'GET');
            if (srv?.ok && srv.map) urlMap = srv.map;
          }
        } catch (_) {}

        for (const id of ids) {
          const finalUrl = urlMap[id] || '';
          rbxUrlCache.set(id, finalUrl);
          const cbs = pendingCallbacks.get(id) || [];
          pendingCallbacks.delete(id);
          if (finalUrl) cbs.forEach(fn => { try { fn(finalUrl); } catch (_) {} });
        }
      }, 60);
    }
  }

  function loadRbxTextureIntoMaterial(assetId, targetMat) {
    resolveRbxAssetUrl(assetId, (imgUrl) => {
      if (rbxTexCache.has(imgUrl)) {
        targetMat.map = rbxTexCache.get(imgUrl);
        targetMat.needsUpdate = true;
        return;
      }
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin('anonymous');
      loader.load(imgUrl, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace || undefined;
        rbxTexCache.set(imgUrl, tex);
        targetMat.map = tex;
        targetMat.needsUpdate = true;
      });
    });
  }

  // Procedural High-Frequency PBR Micro-Surface Bump Map for Source Realism
  function getNoiseBumpTexture(key, contrast = 28, grainSize = 2) {
    if (cache[key]) return cache[key];
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += grainSize) {
        for (let x = 0; x < w; x += grainSize) {
          const v = Math.max(0, Math.min(255, Math.round(128 + (Math.random() - 0.5) * contrast * 2)));
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(x, y, grainSize, grainSize);
        }
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    cache[key] = tex;
    return tex;
  }

  // Iconic Source Engine Hammer Dev Measure Grid Texture (`dev_measuregeneric01`!)
  function getSourceDevGridTexture(kind = 'orange') {
    const key = 'srcdev_' + kind;
    if (cache[key]) return cache[key];
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = kind === 'orange' ? '#ea580c' : '#475569';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= 256; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.font = 'bold 20px Consolas, monospace';
      ctx.fillText('128 x 128', 14, 30);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
    cache[key] = tex;
    return tex;
  }

  function getStudTexture() {
    if (cache.stud) return cache.stud;
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(0,0,0,0.06)'; ctx.lineWidth = 2; ctx.strokeRect(1, 1, w - 2, h - 2);
      ctx.beginPath(); ctx.arc(65, 67, 28, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.11)'; ctx.fill();
      ctx.beginPath(); ctx.arc(64, 64, 27, 0, Math.PI * 2);
      ctx.fillStyle = '#f8f8f8'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke();
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
    cache.stud = tex;
    return tex;
  }

  function getConcreteTexture() {
    if (cache.concrete) return cache.concrete;
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const a = Math.random() * 0.08;
        ctx.fillStyle = i % 2 === 0 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 6, 3 + Math.random() * 6);
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
    cache.concrete = tex;
    return tex;
  }

  function getDiamondPlateTexture() {
    if (cache.diamond) return cache.diamond;
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f8fafc';
      for (let y = 16; y < h; y += 32) {
        for (let x = 16; x < w; x += 32) {
          ctx.save(); ctx.translate(x, y); ctx.rotate(((x + y) / 32 % 2) ? Math.PI / 4 : -Math.PI / 4);
          ctx.fillRect(-8, -2.5, 16, 5); ctx.restore();
        }
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    cache.diamond = tex;
    return tex;
  }

  function getGrassTexture() {
    if (cache.grass) return cache.grass;
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d4edcd'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = i % 3 === 0 ? 'rgba(20,50,15,0.11)' : i % 3 === 1 ? 'rgba(255,255,255,0.10)' : 'rgba(65,115,40,0.09)';
        ctx.fillRect(Math.random() * w, Math.random() * h, 2.5, 7);
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
    cache.grass = tex;
    return tex;
  }

  function getBrickTexture() {
    if (cache.brick) return cache.brick;
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d6d3d1'; ctx.fillRect(0, 0, w, h);
      for (let row = 0; row < 8; row++) {
        const y = row * 32;
        const off = (row % 2) * 32;
        for (let col = -1; col < 5; col++) {
          const x = col * 64 + off;
          const shade = 230 + Math.floor((Math.random() - 0.5) * 26);
          ctx.fillStyle = `rgb(${shade},${shade - 6},${shade - 10})`;
          ctx.fillRect(x + 2, y + 2, 60, 28);
        }
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
    cache.brick = tex;
    return tex;
  }

  function getCobbleTexture() {
    if (cache.cobble) return cache.cobble;
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#a8a29e'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 48; i++) {
        const x = (i % 8) * 32 + (Math.random() - 0.5) * 6, y = Math.floor(i / 8) * 42 + (Math.random() - 0.5) * 6;
        const s = 210 + Math.floor((Math.random() - 0.5) * 40);
        ctx.fillStyle = `rgb(${s},${s - 3},${s - 6})`;
        ctx.beginPath(); ctx.roundRect(x + 2, y + 2, 28, 36, 7); ctx.fill();
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    cache.cobble = tex;
    return tex;
  }

  function getWoodTexture() {
    if (cache.wood) return cache.wood;
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#e7d8c5'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 64; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(70,38,12,0.08)' : 'rgba(255,255,255,0.06)';
        ctx.fillRect(0, i * 4, w, 2);
      }
      ctx.strokeStyle = 'rgba(40,20,5,0.22)'; ctx.lineWidth = 2.5;
      for (let p = 0; p < 4; p++) ctx.strokeRect(0, p * 64, w, 64);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
    cache.wood = tex;
    return tex;
  }

  function getConveyorTexture() {
    if (cache.conveyor) return cache.conveyor;
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 12; ctx.lineCap = 'round';
      for (const y of [36, 96]) {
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
      ctx.fillStyle = '#64748b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.save(); ctx.translate(128, 128);
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.fillStyle = i % 2 === 0 ? '#f8fafc' : '#cbd5e1';
        ctx.beginPath(); ctx.moveTo(28, -8); ctx.lineTo(86, -18); ctx.lineTo(86, 18); ctx.lineTo(28, 8); ctx.closePath(); ctx.fill();
      }
      ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a'; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = '#f8fafc'; ctx.stroke();
      ctx.restore();
    });
    cache.spawn = new THREE.CanvasTexture(c);
    return cache.spawn;
  }

  // High-DPI 512px Realistic Expressive Face Texture with Specular Eye Highlights & Subtle Shading
  function getFaceTexture(faceType = 'smile', bgHex = '#f5cd30') {
    const key = `face512_${faceType}_${bgHex}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(512, 512, (ctx, w, h) => {
      ctx.fillStyle = bgHex; ctx.fillRect(0, 0, w, h);
      // Subtle realistic brow & cheek shading
      const grad = ctx.createRadialGradient(256, 220, 60, 256, 256, 280);
      grad.addColorStop(0, 'rgba(255,255,255,0.06)');
      grad.addColorStop(1, 'rgba(0,0,0,0.10)');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#111111'; ctx.strokeStyle = '#111111'; ctx.lineCap = 'round';
      ctx.scale(2, 2);

      if (faceType === 'epic_face') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(84, 92, 24, 0, Math.PI * 2); ctx.arc(172, 92, 24, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 5.5; ctx.stroke();
        ctx.fillStyle = '#111111';
        ctx.beginPath(); ctx.arc(90, 90, 10, 0, Math.PI * 2); ctx.arc(178, 90, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(86, 86, 3.5, 0, Math.PI * 2); ctx.arc(174, 86, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#450a0a';
        ctx.beginPath(); ctx.arc(128, 134, 56, 0, Math.PI, false); ctx.closePath(); ctx.fill();
        ctx.lineWidth = 5.5; ctx.stroke();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath(); ctx.arc(138, 168, 27, Math.PI, 0, false); ctx.fill();
      } else if (faceType === 'chill') {
        ctx.lineWidth = 7.5;
        ctx.beginPath(); ctx.moveTo(64, 92); ctx.lineTo(106, 92); ctx.moveTo(150, 92); ctx.lineTo(192, 92); ctx.stroke();
        ctx.beginPath(); ctx.arc(88, 102, 8.5, 0, Math.PI); ctx.arc(174, 102, 8.5, 0, Math.PI); ctx.fill();
        ctx.beginPath(); ctx.arc(130, 142, 34, 0.1 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      } else if (faceType === 'cool') {
        ctx.fillStyle = '#090d16';
        ctx.beginPath(); ctx.roundRect(34, 80, 82, 46, 8); ctx.roundRect(140, 80, 82, 46, 8); ctx.fill();
        ctx.fillRect(114, 90, 28, 10);
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.fillRect(46, 88, 28, 9); ctx.fillRect(152, 88, 28, 9);
        ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(128, 155, 36, 0.15 * Math.PI, 0.78 * Math.PI); ctx.stroke();
      } else if (faceType === 'star_eyes') {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.arc(86, 98, 19, 0, Math.PI * 2); ctx.arc(170, 98, 19, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(82, 92, 6, 0, Math.PI * 2); ctx.arc(166, 92, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(128, 142, 38, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      } else if (faceType === 'determined') {
        ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(62, 80); ctx.lineTo(106, 94); ctx.moveTo(194, 80); ctx.lineTo(150, 94); ctx.stroke();
        ctx.beginPath(); ctx.arc(86, 108, 12, 0, Math.PI * 2); ctx.arc(170, 108, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(83, 104, 3.5, 0, Math.PI * 2); ctx.arc(167, 104, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(92, 162); ctx.lineTo(164, 154); ctx.stroke();
      } else {
        // Refined Realistic Smile with Specular Catchlights & Eyebrows
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(17,17,17,0.55)';
        ctx.beginPath(); ctx.arc(88, 84, 18, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(168, 84, 18, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();

        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.ellipse(88, 100, 11.5, 17.5, 0, 0, Math.PI * 2);
        ctx.ellipse(168, 100, 11.5, 17.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(84, 93, 4.2, 0, Math.PI * 2); ctx.arc(164, 93, 4.2, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = '#111827'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(128, 136, 40, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke();
      }
    });
    cache[key] = new THREE.CanvasTexture(c);
    return cache[key];
  }

  function getTorsoFrontTexture(torsoColor = '#2563eb', shirt = 'gekky_core', customPixels = null) {
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = torsoColor; ctx.fillRect(0, 0, w, h);
      // Subtle fabric seam & ambient occlusion shading
      const ao = ctx.createLinearGradient(0, 0, 0, h);
      ao.addColorStop(0, 'rgba(255,255,255,0.08)');
      ao.addColorStop(0.7, 'rgba(0,0,0,0)');
      ao.addColorStop(1, 'rgba(0,0,0,0.18)');
      ctx.fillStyle = ao; ctx.fillRect(0, 0, w, h);

      if (shirt === 'bloxxer') {
        ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.roundRect(18, 86, 220, 68, 12); ctx.fill();
        ctx.fillStyle = '#ef4444'; ctx.font = '900 40px Impact, Arial Black, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BLOXXER', 128, 122);
      } else if (shirt === 'armor') {
        ctx.fillStyle = '#475569'; ctx.fillRect(16, 12, 224, 232);
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 7; ctx.strokeRect(22, 18, 212, 220);
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(128, 108, 26, 0, Math.PI * 2); ctx.fill();
      } else if (shirt === 'gekky_founder' || shirt === 'gekky_core') {
        const isF = shirt === 'gekky_founder';
        ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.roundRect(52, 52, 152, 152, 18); ctx.fill();
        ctx.strokeStyle = isF ? '#fbbf24' : '#ef4444'; ctx.lineWidth = 7; ctx.stroke();
        ctx.fillStyle = isF ? '#fde047' : '#ffffff'; ctx.font = '900 94px Segoe UI, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('L', 128, 134);
      } else if (shirt === 'jacket') {
        ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 78, 256); ctx.fillRect(178, 0, 78, 256);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(76, 0, 6, 256); ctx.fillRect(174, 0, 6, 256);
      } else if (shirt === 'suit') {
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(88, 0); ctx.lineTo(168, 0); ctx.lineTo(128, 145); ctx.fill();
        ctx.fillStyle = '#10b981'; ctx.fillRect(120, 18, 16, 98);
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

  function cloneRepeat(baseTex, rx, ry) {
    const t = baseTex.clone();
    t.needsUpdate = true;
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(Math.max(1, rx), Math.max(1, ry));
    return t;
  }

  function createPartMaterial(partData) {
    const color = new THREE.Color(partData.color || '#94a3b8');
    const matType = partData.material || 'Plastic';
    const opacity = 1 - (partData.transparency || 0);
    const transparent = opacity < 0.99 || matType === 'Glass' || matType === 'ForceField';
    const sx = partData.size?.[0] || 4, sy = partData.size?.[1] || 2, sz = partData.size?.[2] || 4;
    const microBump = getNoiseBumpTexture('pbr_micro', 22, 2);

    if (matType === 'Neon' || matType === 'Lava') {
      return new THREE.MeshStandardMaterial({
        color, emissive: color, emissiveIntensity: matType === 'Lava' ? 1.0 : 0.85,
        roughness: 0.18, metalness: 0.05, transparent, opacity
      });
    }

    if (partData.behavior === 'SpawnLocation') {
      const topMat = new THREE.MeshStandardMaterial({ map: getSpawnDecalTexture(), roughness: 0.35, metalness: 0.12, transparent, opacity });
      const sideMat = new THREE.MeshStandardMaterial({ color, bumpMap: microBump, bumpScale: 0.02, roughness: 0.45, transparent, opacity });
      return [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
    }

    if (partData.behavior === 'Conveyor') {
      const topMat = new THREE.MeshStandardMaterial({ map: cloneRepeat(getConveyorTexture(), sx / 4, sz / 4), roughness: 0.55 });
      const sideMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.5 });
      return [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
    }

    // Source Engine Dev Grid Materials (`dev_measuregeneric01`)
    if (matType === 'SourceDevOrange' || matType === 'SourceDevGrey') {
      const devTex = cloneRepeat(getSourceDevGridTexture(matType === 'SourceDevOrange' ? 'orange' : 'grey'), sx / 8, sz / 8);
      return new THREE.MeshStandardMaterial({ map: devTex, bumpMap: microBump, bumpScale: 0.015, roughness: 0.48, metalness: 0.08, transparent, opacity });
    }

    // Apply Roblox Decal / MeshPart Texture (`rbxassetid://`) when present!
    if (partData.textureAssetId) {
      if (partData.decalFace !== undefined && partData.decalFace >= 0 && (!partData.shape || partData.shape === 'Block')) {
        // Roblox NormalId: Right=0(+X), Top=1(+Y), Back=2(+Z), Left=3(-X), Bottom=4(-Y), Front=5(-Z)
        // Three.js BoxGeometry material order: 0:+X, 1:-X, 2:+Y, 3:-Y, 4:+Z, 5:-Z
        const faceToBoxIdx = { 0: 0, 3: 1, 1: 2, 4: 3, 2: 4, 5: 5 };
        const targetIdx = faceToBoxIdx[partData.decalFace] ?? 4;
        const baseMat = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.06, transparent, opacity });
        const decalMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0.05, transparent: true, opacity });
        loadRbxTextureIntoMaterial(partData.textureAssetId, decalMat);
        return [0, 1, 2, 3, 4, 5].map(i => (i === targetIdx ? decalMat : baseMat));
      }
      const texMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.08, transparent, opacity });
      loadRbxTextureIntoMaterial(partData.textureAssetId, texMat);
      return texMat;
    }

    if (matType === 'Plastic' && (!partData.shape || partData.shape === 'Block')) {
      const studTex = cloneRepeat(getStudTexture(), Math.round(sx / 1.5), Math.round(sz / 1.5));
      const topMat = new THREE.MeshStandardMaterial({ color, map: studTex, roughness: 0.34, metalness: 0.06, transparent, opacity });
      const sideMat = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.06, transparent, opacity });
      return [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
    }

    const opts = { color, roughness: 0.45, metalness: 0.06, transparent, opacity };
    if (matType === 'SmoothPlastic') {
      opts.roughness = 0.22; opts.metalness = 0.08;
    } else if (matType === 'Concrete') {
      const tex = cloneRepeat(getConcreteTexture(), sx / 6, sz / 6);
      opts.map = tex; opts.bumpMap = tex; opts.bumpScale = 0.045; opts.roughness = 0.84;
    } else if (matType === 'Cobblestone') {
      const tex = cloneRepeat(getCobbleTexture(), sx / 5, sz / 5);
      opts.map = tex; opts.bumpMap = tex; opts.bumpScale = 0.08; opts.roughness = 0.82;
    } else if (matType === 'Sand') {
      opts.bumpMap = cloneRepeat(microBump, sx / 3, sz / 3); opts.bumpScale = 0.05; opts.roughness = 0.90;
    } else if (matType === 'Metal') {
      opts.bumpMap = microBump; opts.bumpScale = 0.015; opts.roughness = 0.22; opts.metalness = 0.84;
    } else if (matType === 'DiamondPlate') {
      const tex = cloneRepeat(getDiamondPlateTexture(), sx / 3, sz / 3);
      opts.map = tex; opts.bumpMap = tex; opts.bumpScale = 0.06; opts.roughness = 0.28; opts.metalness = 0.80;
    } else if (matType === 'Glass') {
      opts.roughness = 0.05; opts.metalness = 0.18; opts.transparent = true; opts.opacity = Math.min(opacity, 0.42);
    } else if (matType === 'Ice') {
      opts.roughness = 0.06; opts.metalness = 0.14;
    } else if (matType === 'Grass') {
      const tex = cloneRepeat(getGrassTexture(), sx / 5, sz / 5);
      opts.map = tex; opts.bumpMap = tex; opts.bumpScale = 0.055; opts.roughness = 0.88;
    } else if (matType === 'Brick') {
      const tex = cloneRepeat(getBrickTexture(), sx / 4, Math.max(sy, sz) / 4);
      opts.map = tex; opts.bumpMap = tex; opts.bumpScale = 0.065; opts.roughness = 0.78;
    } else if (matType === 'Wood') {
      const tex = cloneRepeat(getWoodTexture(), sx / 4, sz / 4);
      opts.map = tex; opts.bumpMap = tex; opts.bumpScale = 0.04; opts.roughness = 0.64;
    } else if (matType === 'ForceField') {
      opts.emissive = color; opts.emissiveIntensity = 0.5; opts.transparent = true; opts.opacity = 0.38;
    }
    return new THREE.MeshStandardMaterial(opts);
  }

  window.BloxTextures = { createPartMaterial, getFaceTexture, getTorsoFrontTexture, getSpawnDecalTexture, resolveRbxAssetUrl };
})();
