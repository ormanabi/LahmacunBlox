// LahmacunBlox Roblox Place & Model Importer: .rbxl / .rbxm (binary LZ4 + Zstd) and .rbxlx / .rbxmx (XML)
// Supports full Place import AND direct .rbxm Model insertion into Lahmacun Studio, including BrickColor, Color3, SpecialMesh, CFrame & SpawnLocations.
(function () {
  const PART_CLASSES = new Set(['Part', 'WedgePart', 'CornerWedgePart', 'SpawnLocation', 'Seat', 'VehicleSeat', 'TrussPart', 'MeshPart', 'UnionOperation', 'PartOperation']);
  const SCRIPT_CLASSES = new Set(['Script', 'LocalScript', 'ModuleScript']);
  const MAX_PARTS = 6500;
  const MATERIAL_MAP = {
    288: 'Neon', 1568: 'Glass', 1536: 'Ice', 1280: 'Grass',
    512: 'Wood', 528: 'Wood', 848: 'Brick',
    1088: 'Metal', 1040: 'Metal', 1056: 'Metal', 1072: 'Metal',
    272: 'SmoothPlastic', 1584: 'ForceField'
  };

  // Classic Roblox BrickColor ID Palette -> RGB
  const BRICK_COLORS = {
    1: [242, 243, 243], 5: [215, 197, 154], 9: [232, 186, 200], 11: [128, 187, 219],
    18: [204, 142, 105], 21: [196, 40, 28], 23: [13, 105, 172], 24: [245, 205, 48],
    26: [27, 42, 53], 28: [40, 127, 71], 29: [161, 196, 140], 37: [75, 151, 75],
    38: [160, 95, 53], 45: [180, 210, 228], 101: [218, 134, 122], 102: [110, 153, 202],
    104: [107, 50, 124], 105: [226, 155, 64], 106: [218, 133, 65], 107: [0, 143, 156],
    119: [164, 189, 71], 135: [116, 134, 157], 141: [39, 70, 45], 151: [120, 144, 130],
    153: [149, 121, 119], 192: [105, 64, 40], 194: [163, 162, 165], 199: [99, 95, 98],
    208: [229, 228, 223], 217: [124, 92, 70], 226: [253, 234, 141],
    1001: [248, 248, 248], 1002: [205, 205, 205], 1003: [17, 17, 17], 1004: [255, 0, 0],
    1006: [180, 128, 255], 1009: [255, 255, 0], 1010: [0, 0, 255], 1013: [4, 175, 236],
    1015: [170, 0, 170], 1017: [255, 175, 0], 1018: [18, 238, 212], 1019: [0, 255, 255],
    1020: [0, 255, 0], 1031: [98, 37, 209], 1032: [255, 0, 191]
  };

  // NormalId order: Right, Top, Back, Left, Bottom, Front
  const NORMALS = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]];
  const tmpDv = new DataView(new ArrayBuffer(4));

  function ascii(u8) { let s = ''; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return s; }
  function isZstd(c) { return c.length > 4 && c[0] === 0x28 && c[1] === 0xB5 && c[2] === 0x2F && c[3] === 0xFD; }

  function lz4Decompress(src, outLen) {
    const dst = new Uint8Array(outLen);
    let si = 0, di = 0;
    while (si < src.length) {
      const token = src[si++];
      let lit = token >> 4;
      if (lit === 15) { let b; do { b = src[si++]; lit += b; } while (b === 255); }
      for (let i = 0; i < lit; i++) dst[di++] = src[si++];
      if (si >= src.length || di >= outLen) break;
      const off = src[si] | (src[si + 1] << 8); si += 2;
      let ml = token & 15;
      if (ml === 15) { let b; do { b = src[si++]; ml += b; } while (b === 255); }
      ml += 4;
      let from = di - off;
      if (off === 0 || from < 0) throw new Error('Corrupt LZ4 chunk');
      for (let i = 0; i < ml && di < outLen; i++) dst[di++] = dst[from++];
    }
    return dst;
  }

  class Reader {
    constructor(u8) { this.b = u8; this.p = 0; this.dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength); }
    u8() { return this.b[this.p++]; }
    u32() { const v = this.dv.getUint32(this.p, true); this.p += 4; return v; }
    f32() { const v = this.dv.getFloat32(this.p, true); this.p += 4; return v; }
    str() { const n = this.u32(); const s = new TextDecoder().decode(this.b.subarray(this.p, this.p + n)); this.p += n; return s; }
    planes(n) {
      const out = new Uint32Array(n);
      const base = this.p;
      for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) out[i] |= this.b[base + k * n + i] << (24 - 8 * k);
      this.p = base + 4 * n;
      return out;
    }
    ints(n) { const u = this.planes(n); const o = new Int32Array(n); for (let i = 0; i < n; i++) o[i] = (u[i] >>> 1) ^ -(u[i] & 1); return o; }
    refs(n) { const o = this.ints(n); for (let i = 1; i < n; i++) o[i] += o[i - 1]; return o; }
    floats(n) {
      const u = this.planes(n); const o = new Float32Array(n);
      for (let i = 0; i < n; i++) { tmpDv.setUint32(0, ((u[i] >>> 1) | (u[i] << 31)) >>> 0); o[i] = tmpDv.getFloat32(0); }
      return o;
    }
  }

  function orient(oid) {
    if (oid < 0 || oid > 35) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const x = NORMALS[(oid / 6) | 0], y = NORMALS[oid % 6];
    if (!x || !y) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  }

  function readProp(r, type, n) {
    const out = new Array(n);
    switch (type) {
      case 1: for (let i = 0; i < n; i++) out[i] = r.str(); return out;
      case 2: for (let i = 0; i < n; i++) out[i] = r.u8() !== 0; return out;
      case 3: { const a = r.ints(n); for (let i = 0; i < n; i++) out[i] = a[i]; return out; }
      case 4: { const a = r.floats(n); for (let i = 0; i < n; i++) out[i] = a[i]; return out; }
      case 5: for (let i = 0; i < n; i++) { out[i] = r.dv.getFloat64(r.p, true); r.p += 8; } return out;
      case 11: case 18: { const a = r.planes(n); for (let i = 0; i < n; i++) out[i] = a[i] >>> 0; return out; }
      case 12: { const R = r.floats(n), G = r.floats(n), B = r.floats(n); for (let i = 0; i < n; i++) out[i] = [R[i] * 255, G[i] * 255, B[i] * 255]; return out; }
      case 14: { const X = r.floats(n), Y = r.floats(n), Z = r.floats(n); for (let i = 0; i < n; i++) out[i] = [X[i], Y[i], Z[i]]; return out; }
      case 26: { const R = r.b.subarray(r.p, r.p + n); const G = r.b.subarray(r.p + n, r.p + 2 * n); const B = r.b.subarray(r.p + 2 * n, r.p + 3 * n); r.p += 3 * n; for (let i = 0; i < n; i++) out[i] = [R[i], G[i], B[i]]; return out; }
      case 16: {
        const rots = [];
        for (let i = 0; i < n; i++) {
          const id = r.u8();
          if (id === 0) { const m = []; for (let k = 0; k < 9; k++) m.push(r.f32()); rots.push(m); } else rots.push(orient(id - 1));
        }
        const X = r.floats(n), Y = r.floats(n), Z = r.floats(n);
        for (let i = 0; i < n; i++) out[i] = { pos: [X[i], Y[i], Z[i]], rot: rots[i] };
        return out;
      }
      default: return null;
    }
  }

  function scanChunks(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const list = [];
    let p = 32;
    while (p + 16 <= u8.length) {
      const name = ascii(u8.subarray(p, p + 4));
      const cl = dv.getUint32(p + 4, true), ul = dv.getUint32(p + 8, true);
      p += 16;
      const len = cl === 0 ? ul : cl;
      list.push({ name, cl, ul, start: p, len });
      p += len;
      if (name === 'END\0') break;
    }
    return list;
  }

  function parseBinary(u8, zstdMap) {
    const instances = [];
    const classes = new Map();
    const byRef = new Map();
    for (const ch of scanChunks(u8)) {
      let data;
      if (ch.cl === 0) data = u8.subarray(ch.start, ch.start + ch.ul);
      else {
        const comp = u8.subarray(ch.start, ch.start + ch.cl);
        data = isZstd(comp) ? zstdMap.get(ch.start) : lz4Decompress(comp, ch.ul);
        if (!data) throw new Error('Zstd chunk could not be decompressed');
      }
      const r = new Reader(data);
      if (ch.name === 'INST') {
        const id = r.u32(), cls = r.str(); r.u8();
        const n = r.u32();
        const refs = r.refs(n);
        const list = [];
        for (let i = 0; i < n; i++) {
          const inst = { ref: refs[i], cls, props: {}, parent: -1, children: [] };
          list.push(inst); instances.push(inst); byRef.set(refs[i], inst);
        }
        classes.set(id, { cls, list });
      } else if (ch.name === 'PROP') {
        const c = classes.get(r.u32());
        if (!c) continue;
        const name = r.str(), type = r.u8();
        let vals = null;
        try { vals = readProp(r, type, c.list.length); } catch (_) { vals = null; }
        if (vals) for (let i = 0; i < c.list.length; i++) c.list[i].props[name] = vals[i];
      } else if (ch.name === 'PRNT') {
        r.u8();
        const n = r.u32();
        const child = r.refs(n), parent = r.refs(n);
        for (let i = 0; i < n; i++) {
          const inst = byRef.get(child[i]);
          if (inst) {
            inst.parent = parent[i];
            const par = byRef.get(parent[i]);
            if (par) par.children.push(inst);
          }
        }
      }
    }
    return instances;
  }

  function xmlNum(el, tag) { const e = el.getElementsByTagName(tag)[0]; return e ? parseFloat(e.textContent) : 0; }
  function readXmlProp(pe) {
    const t = pe.tagName, txt = (pe.textContent || '').trim();
    switch (t) {
      case 'string': case 'ProtectedString': return txt;
      case 'bool': return txt === 'true';
      case 'float': case 'double': return parseFloat(txt);
      case 'int': case 'token': case 'BrickColor': return parseInt(txt, 10);
      case 'Color3': {
        if (pe.children.length >= 3) {
          let rv = xmlNum(pe, 'R'), gv = xmlNum(pe, 'G'), bv = xmlNum(pe, 'B');
          if (rv <= 1 && gv <= 1 && bv <= 1) { rv *= 255; gv *= 255; bv *= 255; }
          return [rv, gv, bv];
        }
        const v = parseInt(txt, 10) >>> 0;
        return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
      }
      case 'Color3uint8': { const v = parseInt(txt, 10) >>> 0; return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }
      case 'Vector3': return [xmlNum(pe, 'X'), xmlNum(pe, 'Y'), xmlNum(pe, 'Z')];
      case 'CoordinateFrame': return {
        pos: [xmlNum(pe, 'X'), xmlNum(pe, 'Y'), xmlNum(pe, 'Z')],
        rot: [xmlNum(pe, 'R00'), xmlNum(pe, 'R01'), xmlNum(pe, 'R02'), xmlNum(pe, 'R10'), xmlNum(pe, 'R11'), xmlNum(pe, 'R12'), xmlNum(pe, 'R20'), xmlNum(pe, 'R21'), xmlNum(pe, 'R22')]
      };
      default: return undefined;
    }
  }
  function parseXml(text) {
    const doc = new DOMParser().parseFromString(text, 'text/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('Invalid XML Roblox file');
    const instances = [];
    (function walk(el, parentInst) {
      for (const child of el.children) {
        if (child.tagName !== 'Item') continue;
        const inst = { cls: child.getAttribute('class'), props: {}, parent: 0, children: [] };
        if (parentInst) parentInst.children.push(inst);
        for (const c of child.children) {
          if (c.tagName !== 'Properties') continue;
          for (const pe of c.children) { const v = readXmlProp(pe); if (v !== undefined) inst.props[pe.getAttribute('name')] = v; }
        }
        instances.push(inst);
        walk(child, inst);
      }
    })(doc.documentElement, null);
    return instances;
  }

  const hex2 = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  const r2 = (v) => Math.round(v * 1000) / 1000;

  function extractPartsAndReport(instances) {
    const parts = [];
    const report = { parts: 0, scripts: 0, meshes: 0, terrain: false, skipped: 0 };
    const m = new THREE.Matrix4(), q = new THREE.Matrix4().makeRotationZ(-Math.PI / 2), eul = new THREE.Euler();

    for (const inst of instances) {
      const cls = inst.cls;
      if (cls === 'Terrain') { report.terrain = true; continue; }
      if (SCRIPT_CLASSES.has(cls)) { report.scripts++; continue; }
      if (!PART_CLASSES.has(cls)) continue;
      const P = inst.props;
      const cf = P.CFrame, size = P.size || P.Size || P.InitialSize;
      if (!cf || !size) { report.skipped++; continue; }
      if (parts.length >= MAX_PARTS) { report.skipped++; continue; }
      if (cls === 'MeshPart' || cls === 'UnionOperation' || cls === 'PartOperation') report.meshes++;

      let shape = 'Block';
      const sh = P.shape !== undefined ? P.shape : P.Shape;
      if (cls === 'WedgePart' || cls === 'CornerWedgePart') shape = 'Wedge';
      else if (cls === 'Part') shape = sh === 0 ? 'Sphere' : sh === 2 ? 'Cylinder' : 'Block';

      // Check child SpecialMesh / CylinderMesh for classic .rbxm models
      let meshScale = [1, 1, 1];
      if (inst.children && inst.children.length) {
        const sm = inst.children.find(ch => ch.cls === 'SpecialMesh' || ch.cls === 'CylinderMesh' || ch.cls === 'BlockMesh');
        if (sm) {
          if (sm.props.Scale) meshScale = sm.props.Scale;
          if (sm.cls === 'CylinderMesh') shape = 'Cylinder';
          else if (sm.cls === 'SpecialMesh') {
            const mt = sm.props.MeshType;
            if (mt === 3) shape = 'Sphere';
            else if (mt === 4) shape = 'Cylinder';
            else if (mt === 2) shape = 'Wedge';
          }
        }
      }

      const R = cf.rot;
      m.set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1);
      let sz = [
        Math.max(0.05, size[0] * (meshScale[0] || 1)),
        Math.max(0.05, size[1] * (meshScale[1] || 1)),
        Math.max(0.05, size[2] * (meshScale[2] || 1))
      ];
      if (shape === 'Cylinder') { m.multiply(q); sz = [sz[1], sz[0], sz[2]]; }
      eul.setFromRotationMatrix(m, 'XYZ');

      const col = P.Color3uint8 || P.Color || BRICK_COLORS[P.BrickColor] || [163, 162, 165];
      const beh = cls === 'SpawnLocation' ? 'SpawnLocation' : cls === 'VehicleSeat' ? 'Vehicle' : 'Normal';

      parts.push({
        id: 'rbx_' + Date.now() + '_' + parts.length,
        name: String(P.Name || cls).slice(0, 40),
        shape,
        position: [r2(cf.pos[0]), r2(cf.pos[1]), r2(cf.pos[2])],
        size: sz.map(r2),
        rotation: [r2(THREE.MathUtils.radToDeg(eul.x)), r2(THREE.MathUtils.radToDeg(eul.y)), r2(THREE.MathUtils.radToDeg(eul.z))],
        color: '#' + hex2(col[0]) + hex2(col[1]) + hex2(col[2]),
        material: MATERIAL_MAP[P.Material] || 'Plastic',
        transparency: Math.min(0.95, Math.max(0, P.Transparency || 0)),
        anchored: true,
        canCollide: P.CanCollide !== false,
        behavior: beh,
        params: beh === 'Vehicle' ? { maxSpeed: 56, turnSpeed: 2.3 } : {},
        script: ''
      });
    }
    return { parts, report };
  }

  function toWorld(instances, fileName, isPlace) {
    const { parts, report } = extractPartsAndReport(instances);
    if (parts.length === 0) throw new Error('No parts found in this file (only Parts/Wedges/MeshParts are imported).');

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of parts) {
      const ext = Math.max(p.size[0], p.size[1], p.size[2]) * 0.5;
      minX = Math.min(minX, p.position[0] - ext); maxX = Math.max(maxX, p.position[0] + ext);
      minY = Math.min(minY, p.position[1] - ext); maxY = Math.max(maxY, p.position[1] + ext);
      minZ = Math.min(minZ, p.position[2] - ext); maxZ = Math.max(maxZ, p.position[2] + ext);
    }
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;

    if (!isPlace) {
      const dy = 1 - minY;
      for (const p of parts) { p.position = [r2(p.position[0] - cx), r2(p.position[1] + dy), r2(p.position[2] - cz)]; }
      const front = (maxZ - minZ) / 2 + 14;
      parts.unshift({ id: 'rbx_base', name: 'Baseplate', shape: 'Block', position: [0, 0, 0], size: [Math.max(256, (maxX - minX) * 2), 2, Math.max(256, (maxZ - minZ) * 2)], rotation: [0, 0, 0], color: '#475569', material: 'Plastic', transparency: 0, anchored: true, canCollide: true, behavior: 'Normal', params: {}, script: '' });
      parts.push({ id: 'rbx_spawn', name: 'SpawnLocation', shape: 'Block', position: [0, 1.3, front], size: [8, 0.6, 8], rotation: [0, 0, 0], color: '#10b981', material: 'Plastic', transparency: 0, anchored: true, canCollide: true, behavior: 'SpawnLocation', params: {}, script: '' });
    } else if (!parts.some(p => p.behavior === 'SpawnLocation')) {
      parts.push({ id: 'rbx_spawn', name: 'SpawnLocation', shape: 'Block', position: [r2(cx), r2(maxY + 4), r2(cz)], size: [8, 0.6, 8], rotation: [0, 0, 0], color: '#10b981', material: 'Plastic', transparency: 0, anchored: true, canCollide: true, behavior: 'SpawnLocation', params: {}, script: '' });
    }

    report.parts = parts.length;
    const title = String(fileName || 'Imported').replace(/\.[^.]+$/, '').slice(0, 48) || 'Imported';
    return {
      meta: {
        id: 'world_rbx_' + Date.now(), title, author: 'Imported', category: 'sandbox',
        description: 'Imported from ' + fileName + ' (' + parts.length + ' parts).',
        sky: 'day', gravity: 115, walkSpeed: 21, jumpPower: 52, starterTools: [], quests: []
      },
      parts,
      importReport: report
    };
  }

  function toBase64(u8) {
    let s = '';
    for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return btoa(s);
  }

  async function prefetchZstd(u8) {
    const map = new Map();
    for (const ch of scanChunks(u8)) {
      if (ch.cl === 0) continue;
      const comp = u8.subarray(ch.start, ch.start + ch.cl);
      if (!isZstd(comp)) continue;
      const res = await window.LahmacunAuth.apiFetch('/api/util/zstd', 'POST', { b64: toBase64(comp) });
      if (!res || !res.ok) throw new Error('This file uses Zstd compression - start the local server (Sunucu_Baslat.bat) and try again.');
      const bin = atob(res.b64); const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      map.set(ch.start, out);
    }
    return map;
  }

  async function parseAnyInstances(u8) {
    if (ascii(u8.subarray(0, 8)) === '<roblox!') {
      return parseBinary(u8, await prefetchZstd(u8));
    }
    const text = new TextDecoder().decode(u8);
    if (!/<roblox/i.test(text.slice(0, 600))) throw new Error('This is not a Roblox .rbxl/.rbxm/.rbxlx/.rbxmx file.');
    return parseXml(text);
  }

  async function importBytes(fileName, buf) {
    const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    const ext = String(fileName || '').split('.').pop().toLowerCase();
    const isPlace = ext === 'rbxl' || ext === 'rbxlx';
    const instances = await parseAnyInstances(u8);
    return toWorld(instances, fileName, isPlace);
  }

  // Insert .rbxm / .rbxmx model parts centered at a target [x, y, z] inside an active Studio world!
  async function importModelParts(fileName, buf, targetPos = [0, 1, 0]) {
    const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    const instances = await parseAnyInstances(u8);
    const { parts, report } = extractPartsAndReport(instances);
    if (parts.length === 0) throw new Error('No parts found in model file.');

    let minX = Infinity, maxX = -Infinity, minY = Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of parts) {
      const ext = Math.max(p.size[0], p.size[1], p.size[2]) * 0.5;
      minX = Math.min(minX, p.position[0] - ext); maxX = Math.max(maxX, p.position[0] + ext);
      minY = Math.min(minY, p.position[1] - p.size[1] * 0.5);
      minZ = Math.min(minZ, p.position[2] - ext); maxZ = Math.max(maxZ, p.position[2] + ext);
    }
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
    const tx = targetPos[0] || 0, ty = targetPos[1] ?? 1, tz = targetPos[2] || 0;
    for (const p of parts) {
      p.position = [r2(p.position[0] - cx + tx), r2(p.position[1] - minY + ty), r2(p.position[2] - cz + tz)];
    }
    report.parts = parts.length;
    return { parts, report };
  }

  window.RbxImport = { importBytes, importModelParts };
})();
