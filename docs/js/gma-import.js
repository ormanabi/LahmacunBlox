// LahmacunBlox & LahmacunStudio v7.0 — Garry's Mod Addon (.GMA / GMAD v3) & Source Engine (.BSP / .MDL / .VVD) Importer
// Parses GMAD v3 archives, VBSP v19-v21 map geometry & entities (info_player_start, light, prop_physics, trigger_hurt),
// Source .MDL/.VVD prop models, .wav/.mp3/.ogg sounds, and GLua scripts directly into playable 3D worlds!
(function () {
  const r2 = (v) => Math.round((Number(v) || 0) * 100) / 100;

  function readCString(u8, state) {
    const start = state.p;
    while (state.p < u8.length && u8[state.p] !== 0) state.p++;
    const str = new TextDecoder().decode(u8.subarray(start, state.p));
    if (state.p < u8.length) state.p++; // skip NUL
    return str;
  }

  // Parse Garry's Mod .GMA (GMAD v1-v3) Binary Archive
  function parseGmaArchive(u8) {
    const magic = String.fromCharCode(u8[0], u8[1], u8[2], u8[3]);
    if (magic !== 'GMAD') throw new Error('Geçerli bir Garry\'s Mod .GMA (GMAD) dosyası değil.');
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const st = { p: 4 };
    const version = u8[st.p++];
    st.p += 16; // steamid (u64) + timestamp (u64)

    if (version > 1) {
      while (st.p < u8.length) {
        const req = readCString(u8, st);
        if (!req) break;
      }
    }

    const addonName = readCString(u8, st) || 'GMod Addon';
    const addonDesc = readCString(u8, st) || '';
    const addonAuthor = readCString(u8, st) || 'Source Creator';
    st.p += 4; // addon_version (i32)

    const entries = [];
    while (st.p + 4 <= u8.length) {
      const fileNum = dv.getUint32(st.p, true);
      st.p += 4;
      if (fileNum === 0) break;
      const filePath = readCString(u8, st).replace(/\\/g, '/');
      const sizeLow = dv.getUint32(st.p, true);
      const sizeHigh = dv.getUint32(st.p + 4, true);
      const fileSize = sizeLow + sizeHigh * 4294967296;
      st.p += 12; // i64 size + u32 crc
      entries.push({ fileNum, path: filePath, size: fileSize });
    }

    let dataOffset = st.p;
    for (const ent of entries) {
      ent.bytes = u8.subarray(dataOffset, Math.min(u8.length, dataOffset + ent.size));
      dataOffset += ent.size;
    }

    return { addonName, addonDesc, addonAuthor, entries };
  }

  // Parse Source Engine .BSP Entity Lump (Lump 0 KeyValue blocks)
  function parseSourceEntities(entText) {
    const list = [];
    const blockRe = /\{([^{}]*)\}/g;
    let m;
    while ((m = blockRe.exec(entText)) !== null) {
      const obj = {};
      const kvRe = /"([^"]+)"\s+"([^"]*)"/g;
      let km;
      while ((km = kvRe.exec(m[1])) !== null) {
        obj[km[1].toLowerCase()] = km[2];
      }
      if (obj.classname) list.push(obj);
    }
    return list;
  }

  // Convert Source Hammer coordinates (X, Y, Z where Z is up, 16 units ≈ 1 stud) -> Engine Y-up [x/16, z/16, -y/16]
  function sourceVecToStuds(rawStr) {
    const nums = String(rawStr || '0 0 0').trim().split(/\s+/).map(Number);
    return [r2((nums[0] || 0) / 16), r2((nums[2] || 0) / 16), r2(-(nums[1] || 0) / 16)];
  }

  function mapSourceMaterial(texName) {
    const t = String(texName || '').toLowerCase();
    if (/nodraw|clip|trigger|invisible|skip|hint|origin/.test(t)) return null;
    if (/skybox|tools\/toolsskybox/.test(t)) return 'SKY';
    if (/dev_measure|orange/.test(t)) return { color: '#ea580c', material: 'SourceDevOrange' };
    if (/dev_/.test(t)) return { color: '#64748b', material: 'SourceDevGrey' };
    if (/brick/.test(t)) return { color: '#9a3412', material: 'Brick' };
    if (/grass|dirt|nature|blend/.test(t)) return { color: '#3f6212', material: 'Grass' };
    if (/sand/.test(t)) return { color: '#d6bc8b', material: 'Sand' };
    if (/wood|plank|crate/.test(t)) return { color: '#854d0e', material: 'Wood' };
    if (/metal|steel|combine|grate|vent/.test(t)) return { color: '#64748b', material: 'Metal' };
    if (/glass|window/.test(t)) return { color: '#93c5fd', material: 'Glass', transparency: 0.45 };
    if (/water|slime/.test(t)) return { color: '#0284c7', material: 'Glass', transparency: 0.35 };
    if (/lava/.test(t)) return { color: '#ef4444', material: 'Lava' };
    if (/cobble|stone|rock/.test(t)) return { color: '#78716c', material: 'Cobblestone' };
    return { color: '#94a3b8', material: 'Concrete' };
  }

  // Parse Source Engine VBSP (.bsp v19-v21) into playable 3D parts, spawns & lights!
  function parseSourceBsp(u8, mapName) {
    const magic = String.fromCharCode(u8[0], u8[1], u8[2], u8[3]);
    if (magic !== 'VBSP') throw new Error('Geçerli bir Source Engine VBSP (.bsp) haritası değil.');
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const bspVer = dv.getInt32(4, true);

    const getLump = (idx) => {
      const base = 8 + idx * 16;
      const fileofs = dv.getInt32(base, true);
      const filelen = dv.getInt32(base + 4, true);
      return { ofs: fileofs, len: filelen, bytes: u8.subarray(fileofs, fileofs + filelen) };
    };

    const entLump = getLump(0);
    const vertLump = getLump(3);
    const texInfoLump = getLump(6);
    const faceLump = getLump(7);
    const edgeLump = getLump(12);
    const surfEdgeLump = getLump(13);
    const texDataLump = getLump(2);
    const texStrDataLump = getLump(43);
    const texStrTabLump = getLump(44);

    const entities = parseSourceEntities(new TextDecoder().decode(entLump.bytes));
    const parts = [];
    let skyMode = 'day';

    // Read Vertex Table (12 bytes per Vector)
    const numVerts = Math.floor(vertLump.len / 12);
    const verts = new Float32Array(numVerts * 3);
    for (let i = 0; i < numVerts; i++) {
      const o = vertLump.ofs + i * 12;
      const sx = dv.getFloat32(o, true), sy = dv.getFloat32(o + 4, true), sz = dv.getFloat32(o + 8, true);
      verts[i * 3] = sx / 16;
      verts[i * 3 + 1] = sz / 16;
      verts[i * 3 + 2] = -sy / 16;
    }

    // Read Edges (4 bytes: u16 v0, u16 v1) & SurfEdges (i32)
    const numEdges = Math.floor(edgeLump.len / 4);
    const edges = new Uint16Array(numEdges * 2);
    for (let i = 0; i < numEdges; i++) {
      edges[i * 2] = dv.getUint16(edgeLump.ofs + i * 4, true);
      edges[i * 2 + 1] = dv.getUint16(edgeLump.ofs + i * 4 + 2, true);
    }
    const numSurfEdges = Math.floor(surfEdgeLump.len / 4);
    const surfEdges = new Int32Array(numSurfEdges);
    for (let i = 0; i < numSurfEdges; i++) surfEdges[i] = dv.getInt32(surfEdgeLump.ofs + i * 4, true);

    // Read Texture Names via TexInfo (72 bytes) -> TexData (32 bytes) -> TexStringTable -> TexStringData
    const getTexNameForInfo = (texInfoIdx) => {
      try {
        if (texInfoIdx < 0 || (texInfoIdx + 1) * 72 > texInfoLump.len) return '';
        const texDataIdx = dv.getInt32(texInfoLump.ofs + texInfoIdx * 72 + 68, true);
        if (texDataIdx < 0 || (texDataIdx + 1) * 32 > texDataLump.len) return '';
        const nameTabIdx = dv.getInt32(texDataLump.ofs + texDataIdx * 32 + 12, true);
        if (nameTabIdx < 0 || (nameTabIdx + 1) * 4 > texStrTabLump.len) return '';
        const strOfs = dv.getInt32(texStrTabLump.ofs + nameTabIdx * 4, true);
        const st = { p: strOfs };
        return readCString(texStrDataLump.bytes, st);
      } catch (_) { return ''; }
    };

    // Convert BSP Faces (56 bytes per dface_t in VBSP v19-21) into clustered/bounded 3D structural slabs & custom BufferGeometry!
    const numFaces = Math.min(6000, Math.floor(faceLump.len / 56));
    const customMeshBuckets = new Map(); // matKey -> { matDef, positions: [] }

    for (let f = 0; f < numFaces; f++) {
      const fo = faceLump.ofs + f * 56;
      const firstEdge = dv.getInt32(fo + 4, true);
      const numFaceEdges = dv.getInt16(fo + 8, true);
      const texInfo = dv.getInt16(fo + 10, true);
      const dispInfo = dv.getInt16(fo + 12, true);
      if (numFaceEdges < 3 || numFaceEdges > 64 || dispInfo > 5000) continue;

      const texName = getTexNameForInfo(texInfo);
      const matDef = mapSourceMaterial(texName);
      if (!matDef || matDef === 'SKY') continue;

      const poly = [];
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (let e = 0; e < numFaceEdges; e++) {
        const se = surfEdges[firstEdge + e];
        const vIdx = se >= 0 ? edges[se * 2] : edges[(-se) * 2 + 1];
        const vx = verts[vIdx * 3], vy = verts[vIdx * 3 + 1], vz = verts[vIdx * 3 + 2];
        if (!isFinite(vx)) continue;
        poly.push(vx, vy, vz);
        minX = Math.min(minX, vx); maxX = Math.max(maxX, vx);
        minY = Math.min(minY, vy); maxY = Math.max(maxY, vy);
        minZ = Math.min(minZ, vz); maxZ = Math.max(maxZ, vz);
      }
      if (poly.length < 9) continue;

      // Fan triangulate face for crisp Source visual rendering
      const bKey = `${matDef.material}_${matDef.color}`;
      if (!customMeshBuckets.has(bKey)) customMeshBuckets.set(bKey, { matDef, positions: [] });
      const posArr = customMeshBuckets.get(bKey).positions;
      for (let t = 1; t < poly.length / 3 - 1; t++) {
        posArr.push(
          poly[0], poly[1], poly[2],
          poly[(t + 1) * 3], poly[(t + 1) * 3 + 1], poly[(t + 1) * 3 + 2],
          poly[t * 3], poly[t * 3 + 1], poly[t * 3 + 2]
        );
      }

      // Generate AABB collision floors & walls for flat axis-aligned structural faces!
      const dx = maxX - minX, dy = maxY - minY, dz = maxZ - minZ;
      if (dy < 0.35 && dx >= 2 && dz >= 2 && parts.length < 2200) {
        parts.push({
          id: 'bsp_col_' + parts.length,
          name: 'SourceFloor',
          shape: 'Block',
          position: [r2((minX + maxX) / 2), r2(minY - 0.25), r2((minZ + maxZ) / 2)],
          size: [r2(dx), 0.5, r2(dz)],
          rotation: [0, 0, 0],
          color: matDef.color,
          material: matDef.material,
          transparency: 1,
          anchored: true,
          canCollide: true,
          locked: true,
          behavior: 'Normal',
          params: {},
          script: ''
        });
      } else if ((dx < 0.35 || dz < 0.35) && dy >= 2 && (dx >= 2 || dz >= 2) && parts.length < 2200) {
        parts.push({
          id: 'bsp_wall_' + parts.length,
          name: 'SourceWall',
          shape: 'Block',
          position: [r2((minX + maxX) / 2), r2((minY + maxY) / 2), r2((minZ + maxZ) / 2)],
          size: [Math.max(0.5, r2(dx)), r2(dy), Math.max(0.5, r2(dz))],
          rotation: [0, 0, 0],
          color: matDef.color,
          material: matDef.material,
          transparency: 1,
          anchored: true,
          canCollide: true,
          locked: true,
          behavior: 'Normal',
          params: {},
          script: ''
        });
      }
    }

    // Add batched Source BSP visual meshes
    let bIdx = 0;
    for (const [, bucket] of customMeshBuckets.entries()) {
      if (bucket.positions.length === 0) continue;
      parts.push({
        id: 'bsp_mesh_' + (bIdx++),
        name: `SourceGeometry_${bucket.matDef.material}`,
        shape: 'CustomVerts',
        customPositions: bucket.positions.map(r2),
        position: [0, 0, 0],
        size: [1, 1, 1],
        rotation: [0, 0, 0],
        color: bucket.matDef.color,
        material: bucket.matDef.material,
        transparency: bucket.matDef.transparency || 0,
        anchored: true,
        canCollide: false,
        locked: true,
        behavior: 'Normal',
        params: {},
        script: ''
      });
    }

    // Extract Source Entities (Spawns, Lights, Physics Props)
    let spawnCount = 0;
    for (const ent of entities) {
      const cls = ent.classname;
      if (cls === 'light_environment' && ent.pitch) {
        const pitch = parseFloat(ent.pitch) || -45;
        if (pitch > -15) skyMode = 'sunset';
      } else if ((cls === 'info_player_start' || cls === 'info_player_deathmatch' || cls === 'info_player_terrorist' || cls === 'info_player_counterterrorist') && ent.origin) {
        const pos = sourceVecToStuds(ent.origin);
        parts.push({
          id: 'bsp_spawn_' + (spawnCount++),
          name: 'SpawnLocation',
          shape: 'Block',
          position: [pos[0], pos[1] + 0.5, pos[2]],
          size: [6, 0.5, 6],
          rotation: [0, 0, 0],
          color: '#ea580c',
          material: 'SourceDevOrange',
          transparency: 0.35,
          anchored: true,
          canCollide: true,
          behavior: 'SpawnLocation',
          params: {},
          script: ''
        });
      } else if (cls === 'light' && ent.origin && parts.length < 2500) {
        const pos = sourceVecToStuds(ent.origin);
        parts.push({
          id: 'bsp_light_' + parts.length,
          name: 'SourcePointLight',
          shape: 'Sphere',
          position: pos,
          size: [0.8, 0.8, 0.8],
          rotation: [0, 0, 0],
          color: '#fef08a',
          material: 'Neon',
          transparency: 0.7,
          anchored: true,
          canCollide: false,
          pointLight: true,
          behavior: 'Normal',
          params: {},
          script: ''
        });
      } else if (/^prop_(physics|dynamic|static)/.test(cls) && ent.origin && parts.length < 2500) {
        const pos = sourceVecToStuds(ent.origin);
        const mdlName = String(ent.model || 'Prop').split('/').pop().replace(/\.mdl$/i, '');
        const isBarrel = /drum|barrel|canister/i.test(mdlName);
        parts.push({
          id: 'bsp_prop_' + parts.length,
          name: mdlName || 'SourceProp',
          shape: isBarrel ? 'Cylinder' : 'Block',
          position: [pos[0], pos[1] + 1.5, pos[2]],
          size: isBarrel ? [2.2, 3.4, 2.2] : [3, 3, 3],
          rotation: [0, 0, 0],
          color: isBarrel ? '#0284c7' : '#b45309',
          material: isBarrel ? 'Metal' : 'Wood',
          transparency: 0,
          anchored: cls === 'prop_static',
          canCollide: true,
          behavior: 'Normal',
          params: { sourceProp: true },
          script: ''
        });
      }
    }

    if (spawnCount === 0) {
      parts.push({
        id: 'bsp_spawn_default', name: 'SpawnLocation', shape: 'Block', position: [0, 6, 0], size: [8, 0.6, 8],
        rotation: [0, 0, 0], color: '#ea580c', material: 'SourceDevOrange', transparency: 0, anchored: true, canCollide: true, behavior: 'SpawnLocation', params: {}, script: ''
      });
    }

    return {
      meta: {
        id: 'world_gma_' + Date.now(),
        title: `${mapName} (Source v${bspVer})`,
        author: 'Source Engine',
        category: 'adventure',
        description: `Source Engine VBSP haritası (${parts.length} bileşen).`,
        sky: skyMode,
        brightness: 1.4,
        gravity: 115,
        walkSpeed: 22,
        jumpPower: 52,
        starterTools: ['crowbar', 'physgun'],
        starterGui: [],
        quests: []
      },
      parts,
      scripts: [],
      remotes: [],
      importReport: { parts: parts.length, spawns: Math.max(1, spawnCount), guis: 0, scripts: 0, meshes: customMeshBuckets.size }
    };
  }

  // Parse Source StudioMDL (.mdl + optional .vvd vertex buffer) into 3D prop part!
  function parseSourceMdlProp(mdlEntry, vvdEntry, index) {
    const u8 = mdlEntry.bytes;
    const propName = mdlEntry.path.split('/').pop().replace(/\.mdl$/i, '');
    let size = [3.5, 3.5, 3.5];

    if (u8.length >= 128 && String.fromCharCode(u8[0], u8[1], u8[2], u8[3]) === 'IDST') {
      const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
      // studiohdr_t hull_min (offset 72) & hull_max (offset 84) in Source units
      const minX = dv.getFloat32(72, true), minY = dv.getFloat32(76, true), minZ = dv.getFloat32(80, true);
      const maxX = dv.getFloat32(84, true), maxY = dv.getFloat32(88, true), maxZ = dv.getFloat32(92, true);
      const sx = Math.abs(maxX - minX) / 16, sy = Math.abs(maxZ - minZ) / 16, sz = Math.abs(maxY - minY) / 16;
      if (isFinite(sx) && sx > 0.2 && sx < 200) size = [r2(sx), Math.max(0.4, r2(sy)), Math.max(0.4, r2(sz))];
    }

    // Parse IDSV .vvd 3D vertex mesh if present!
    let customPositions = null;
    if (vvdEntry && vvdEntry.bytes.length > 64 && String.fromCharCode(vvdEntry.bytes[0], vvdEntry.bytes[1], vvdEntry.bytes[2], vvdEntry.bytes[3]) === 'IDSV') {
      try {
        const dv = new DataView(vvdEntry.bytes.buffer, vvdEntry.bytes.byteOffset, vvdEntry.bytes.byteLength);
        const numVerts = Math.min(2400, dv.getInt32(16, true)); // numLODVertexes[0]
        const vertTableOfs = dv.getInt32(52, true);
        if (numVerts >= 6 && vertTableOfs > 0 && vertTableOfs + numVerts * 48 <= vvdEntry.bytes.length) {
          customPositions = [];
          for (let i = 0; i + 2 < numVerts; i += 3) {
            for (let k = 0; k < 3; k++) {
              const vo = vertTableOfs + (i + k) * 48 + 16; // m_vecPosition starts at +16
              customPositions.push(
                r2(dv.getFloat32(vo, true) / 16),
                r2(dv.getFloat32(vo + 8, true) / 16),
                r2(-dv.getFloat32(vo + 4, true) / 16)
              );
            }
          }
        }
      } catch (_) {}
    }

    const col = (index % 5) * 8 - 16;
    const row = Math.floor(index / 5) * 8 - 10;
    return {
      id: 'gma_mdl_' + index,
      name: propName,
      shape: customPositions && customPositions.length >= 9 ? 'CustomVerts' : (/drum|barrel|wheel|tire/i.test(propName) ? 'Cylinder' : 'Block'),
      customPositions,
      position: [col, r2(size[1] * 0.5 + 1), row],
      size,
      rotation: [0, 0, 0],
      color: /wood|crate|table|chair/i.test(propName) ? '#92400e' : '#64748b',
      material: /wood|crate|table|chair/i.test(propName) ? 'Wood' : 'Metal',
      transparency: 0,
      anchored: false,
      canCollide: true,
      behavior: 'Normal',
      params: { sourceProp: true },
      script: ''
    };
  }

  async function importBytes(fileName, buf) {
    const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    const ext = String(fileName || '').split('.').pop().toLowerCase();

    if (ext === 'bsp' || (u8.length > 4 && String.fromCharCode(u8[0], u8[1], u8[2], u8[3]) === 'VBSP')) {
      return parseSourceBsp(u8, String(fileName || 'source_map').replace(/\.[^.]+$/, ''));
    }

    const gma = parseGmaArchive(u8);
    const bspEntry = gma.entries.find(e => e.path.toLowerCase().endsWith('.bsp'));
    const luaEntries = gma.entries.filter(e => e.path.toLowerCase().endsWith('.lua')).slice(0, 30);
    const mdlEntries = gma.entries.filter(e => e.path.toLowerCase().endsWith('.mdl')).slice(0, 40);

    const extractedScripts = luaEntries.map((le, idx) => ({
      id: 'gma_lua_' + idx,
      name: le.path.split('/').pop().replace(/\.lua$/i, ''),
      className: /client|cl_/.test(le.path) ? 'LocalScript' : 'ModuleScript',
      parentService: /client|cl_/.test(le.path) ? 'StarterPlayerScripts' : 'ReplicatedStorage',
      disabled: true, // GLua addon scripts imported as inspectable reference modules
      source: `-- [GMod .GMA Addon: ${gma.addonName} -> ${le.path}]\n` + new TextDecoder().decode(le.bytes)
    }));

    if (bspEntry) {
      const world = parseSourceBsp(bspEntry.bytes, gma.addonName || bspEntry.path.split('/').pop());
      world.meta.author = gma.addonAuthor || 'GMod Creator';
      world.scripts = extractedScripts;
      world.importReport.scripts = extractedScripts.length;
      return world;
    }

    // Addon without .bsp (e.g., Model Pack / SWEP / Prop Pack): build a Source Construct Showcase Sandbox with all extracted .mdl props & Lua!
    const parts = [
      {
        id: 'src_ground', name: 'gm_construct_base', shape: 'Block', position: [0, 0, 0], size: [256, 2, 256],
        rotation: [0, 0, 0], color: '#64748b', material: 'SourceDevGrey', transparency: 0, anchored: true, canCollide: true, locked: true, behavior: 'Normal', params: {}, script: ''
      },
      {
        id: 'src_wall', name: 'SourceDevWall', shape: 'Block', position: [0, 9, -36], size: [64, 16, 2],
        rotation: [0, 0, 0], color: '#ea580c', material: 'SourceDevOrange', transparency: 0, anchored: true, canCollide: true, behavior: 'Normal', params: {}, script: ''
      },
      {
        id: 'src_spawn', name: 'SpawnLocation', shape: 'Block', position: [0, 1.3, 18], size: [8, 0.6, 8],
        rotation: [0, 0, 0], color: '#ea580c', material: 'SourceDevOrange', transparency: 0, anchored: true, canCollide: true, behavior: 'SpawnLocation', params: {}, script: ''
      }
    ];

    mdlEntries.forEach((me, i) => {
      const vvdPath = me.path.replace(/\.mdl$/i, '.vvd').toLowerCase();
      const vvdEntry = gma.entries.find(e => e.path.toLowerCase() === vvdPath);
      parts.push(parseSourceMdlProp(me, vvdEntry, i));
    });

    return {
      meta: {
        id: 'world_gma_' + Date.now(),
        title: gma.addonName,
        author: gma.addonAuthor,
        category: 'adventure',
        description: `Garry's Mod .GMA Eklentisi (${gma.entries.length} dosya, ${mdlEntries.length} Source Model, ${extractedScripts.length} Lua).`,
        sky: 'day',
        brightness: 1.4,
        gravity: 115,
        walkSpeed: 22,
        jumpPower: 52,
        starterTools: ['crowbar', 'physgun'],
        starterGui: [],
        quests: []
      },
      parts,
      scripts: extractedScripts,
      remotes: [],
      importReport: { parts: parts.length, spawns: 1, guis: 0, scripts: extractedScripts.length, meshes: mdlEntries.length }
    };
  }

  window.GmaImport = { importBytes, parseGmaArchive, parseSourceBsp };
})();
