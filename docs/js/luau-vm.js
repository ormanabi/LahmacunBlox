// LahmacunStudio & LahmacunBlox v6.0 — 1:1 Roblox Studio Luau / Lua Runtime Engine
// Supports Server Script, Client LocalScript, ModuleScript (require), RemoteEvent (FireServer / OnServerEvent / FireAllClients),
// Workspace, Players (PlayerAdded, LocalPlayer, Character, Humanoid, leaderstats), Lighting, TweenService, RunService, UserInputService,
// StarterGui (ScreenGui / Frame / TextLabel / TextButton.MouseButton1Click), Instance.new, Vector3, CFrame, Color3, BrickColor, UDim2 & task.wait!
(function () {
  const FORBIDDEN_GLOBALS_RE = /\b(__proto__|prototype|constructor|import\s*\(|Function\b|eval\b|localStorage\b|sessionStorage\b|HostBridge\b|LahmacunAuth\b|XMLHttpRequest\b|WebSocket\b|fetch\b)\b/;

  function createSignal() {
    const listeners = [];
    const waiters = [];
    return {
      Connect(fn) {
        if (typeof fn === 'function') listeners.push(fn);
        return {
          Connected: true,
          Disconnect() {
            this.Connected = false;
            const idx = listeners.indexOf(fn);
            if (idx >= 0) listeners.splice(idx, 1);
          }
        };
      },
      Once(fn) {
        const conn = this.Connect((...args) => {
          conn.Disconnect();
          fn(...args);
        });
        return conn;
      },
      Wait() {
        return new Promise(resolve => waiters.push(resolve));
      },
      _fire(...args) {
        while (waiters.length) {
          const w = waiters.shift();
          try { w(...args); } catch (_) {}
        }
        for (const fn of [...listeners]) {
          try { fn(...args); } catch (err) { window.app?.appendConsoleLog?.(`[Luau Hatası]: ${err.message}`, 'err'); }
        }
      }
    };
  }

  // ==================== LUAU -> STRICT SANDBOXED ASYNC JS TRANSPILER ====================
  function transpileLuauToJs(rawCode) {
    let src = String(rawCode || '');
    const placeholders = [];
    const stash = (val) => {
      const tok = `__LUA_LIT_${placeholders.length}__`;
      placeholders.push(val);
      return tok;
    };

    // 1. Strip multi-line Lua comments --[[ ... ]]
    src = src.replace(/--\[\[[\s\S]*?\]\]/g, '');

    // 2. Stash multi-line Lua strings [[ ... ]]
    src = src.replace(/\[\[([\s\S]*?)\]\]/g, (_, body) => stash(JSON.stringify(body)));

    // 3. Strip single-line -- comments BEFORE stashing strings on each line safely
    src = src.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|--[^\n]*/g, (m, strLit) => {
      if (strLit) return stash(strLit);
      return '';
    });

    // If pure legacy JS script (uses `function onTouch(` or `let ` / `const ` without `end`/`then`/`local`), preserve JS directly!
    const looksLikeLuau = /\b(local|then|elseif|end|ipairs|pairs|repeat|until)\b|~=|:Connect\s*\(|:GetService\s*\(|:FindFirstChild/.test(src);
    if (!looksLikeLuau) {
      return src.replace(/__LUA_LIT_(\d+)__/g, (_, i) => placeholders[Number(i)]);
    }

    // 4. Normalize Lua operators & keywords
    src = src.replace(/~=/g, '!==');
    src = src.replace(/\band\b/g, '&&');
    src = src.replace(/\bor\b/g, '||');
    src = src.replace(/\bnot\s+/g, '!');
    src = src.replace(/\bnil\b/g, 'null');

    // Length operator #ident -> __luaLen(ident)
    src = src.replace(/#([A-Za-z_][A-Za-z0-9_.]*)/g, '__luaLen($1)');

    // Colon method calls: obj:Method( -> obj.Method(
    src = src.replace(/:([A-Za-z_][A-Za-z0-9_]*)\s*\(/g, '.$1(');

    // `task.wait(...)` and standalone `wait(...)` -> `await task.wait(...)`
    src = src.replace(/\btask\.wait\s*\(/g, 'await task.wait(');
    src = src.replace(/(?<![.\w])wait\s*\(/g, 'await task.wait(');

    // String concat `a .. b` (avoid `...` varargs)
    src = src.replace(/([^.])\.\.([^.])/g, '$1 + "" + $2');

    // 5. Control structures & functions
    // `local function foo(a, b)` -> `async function foo(a, b) {`
    src = src.replace(/\blocal\s+function\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)/g, 'async function $1($2) {');
    // `function M.foo(a, b)` or `function M:foo(a, b)` -> `M.foo = async function(a, b) {`
    src = src.replace(/\bfunction\s+([A-Za-z_][A-Za-z0-9_]*\.[A-Za-z_][A-Za-z0-9_.]*)\s*\(([^)]*)\)/g, '$1 = async function($2) {');
    // Named `function foo(a, b)` -> `async function foo(a, b) {`
    src = src.replace(/\bfunction\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)/g, 'async function $1($2) {');
    // Anonymous `function(a, b)` -> `async function(a, b) {`
    src = src.replace(/\bfunction\s*\(([^)]*)\)/g, 'async function($1) {');

    // Numeric for with step: `for i = a, b, s do`
    src = src.replace(/\bfor\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*([^,;\n]+),\s*([^,;\n]+),\s*([^\n]+?)\s+do\b/g,
      'for (let $1 = ($2); (($4) >= 0 ? $1 <= ($3) : $1 >= ($3)); $1 += ($4)) {');
    // Numeric for without step: `for i = a, b do`
    src = src.replace(/\bfor\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*([^,;\n]+),\s*([^\n]+?)\s+do\b/g,
      'for (let $1 = ($2); $1 <= ($3); $1++) {');
    // Generic for: `for k, v in pairs(x) do` / `for i, v in ipairs(x) do` / `for _, v in expr do`
    src = src.replace(/\bfor\s+([A-Za-z_][A-Za-z0-9_]*)\s*,\s*([A-Za-z_][A-Za-z0-9_]*)\s+in\s+(?:ipairs|pairs)\s*\(([^)]+)\)\s+do\b/g,
      'for (const [$1, $2] of __luaPairs($3)) {');
    src = src.replace(/\bfor\s+([A-Za-z_][A-Za-z0-9_]*)\s*,\s*([A-Za-z_][A-Za-z0-9_]*)\s+in\s+([^\n]+?)\s+do\b/g,
      'for (const [$1, $2] of __luaPairs($3)) {');

    // `while cond do` -> `while (cond) { await __loopGuard();`
    src = src.replace(/\bwhile\s+([\s\S]+?)\s+do\b/g, 'while ($1) { await __loopGuard();');
    // `repeat` ... `until cond` -> `do { await __loopGuard();` ... `} while (!(cond));`
    src = src.replace(/\brepeat\b/g, 'do { await __loopGuard();');
    src = src.replace(/\buntil\s+([^\n;]+)/g, '} while (!($1));');

    // `elseif cond then` / `if cond then` / `else` / `end`
    src = src.replace(/\belseif\s+([\s\S]+?)\s+then\b/g, '} else if ($1) {');
    src = src.replace(/\bif\s+([\s\S]+?)\s+then\b/g, 'if ($1) {');
    src = src.replace(/\belse\b/g, '} else {');
    // `end)` -> `})` (common in `:Connect(function() ... end)`)
    src = src.replace(/\bend\s*\)/g, '})');
    src = src.replace(/\bend\s*,/g, '},');
    src = src.replace(/\bend\b/g, '}');

    // `local a, b = 1, 2` or `local x = 5` or `local x`
    src = src.replace(/\blocal\s+([A-Za-z_][A-Za-z0-9_]*(?:\s*,\s*[A-Za-z_][A-Za-z0-9_]*)+)\s*=\s*([^\n;]+)/g, 'let [$1] = [$2]');
    src = src.replace(/\blocal\s+([A-Za-z_][A-Za-z0-9_]*)/g, 'let $1');

    // Lua array table `{ "a", "b", "c" }` vs dict `{ a = 1, b = 2 }`
    src = src.replace(/\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/g, '{ $1:');
    src = src.replace(/,\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/g, ', $1:');

    // Restore string literals
    return src.replace(/__LUA_LIT_(\d+)__/g, (_, i) => placeholders[Number(i)]);
  }

  // ==================== ROBLOX VALUE TYPES ====================
  const Vector3API = {
    new(x = 0, y = 0, z = 0) {
      return {
        X: Number(x) || 0, Y: Number(y) || 0, Z: Number(z) || 0,
        get x() { return this.X; }, get y() { return this.Y; }, get z() { return this.Z; },
        get Magnitude() { return Math.hypot(this.X, this.Y, this.Z); },
        get Unit() {
          const m = Math.hypot(this.X, this.Y, this.Z) || 1;
          return Vector3API.new(this.X / m, this.Y / m, this.Z / m);
        },
        Lerp(goal, alpha) {
          return Vector3API.new(
            this.X + (goal.X - this.X) * alpha,
            this.Y + (goal.Y - this.Y) * alpha,
            this.Z + (goal.Z - this.Z) * alpha
          );
        }
      };
    },
    get zero() { return Vector3API.new(0, 0, 0); },
    get one() { return Vector3API.new(1, 1, 1); }
  };

  const Vector2API = {
    new(x = 0, y = 0) { return { X: Number(x) || 0, Y: Number(y) || 0 }; }
  };

  const Color3API = {
    new(r = 1, g = 1, b = 1) {
      const hex = '#' + [r * 255, g * 255, b * 255].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
      return { R: r, G: g, B: b, _hex: hex, ToHex: () => hex.slice(1) };
    },
    fromRGB(r = 255, g = 255, b = 255) {
      return Color3API.new((Number(r) || 0) / 255, (Number(g) || 0) / 255, (Number(b) || 0) / 255);
    },
    fromHex(hexStr) {
      const c = String(hexStr || '#ffffff').replace('#', '');
      const n = parseInt(c, 16) || 0xffffff;
      return Color3API.fromRGB((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
  };

  const BRICK_NAMED = {
    'bright red': '#c4281c', 'really red': '#ff0000', 'bright blue': '#0d69ac', 'really blue': '#0000ff',
    'bright yellow': '#f5cd30', 'bright green': '#4b974b', 'lime green': '#00ff00', 'bright violet': '#6b327c',
    'bright orange': '#da8541', 'white': '#f2f3f3', 'institutional white': '#f8f8f8', 'really black': '#111111',
    'black': '#1b2a35', 'medium stone grey': '#a3a2a5', 'dark stone grey': '#635f62', 'cyan': '#04afec', 'gold': '#efb838'
  };
  const BrickColorAPI = {
    new(name) {
      const hex = BRICK_NAMED[String(name || '').toLowerCase()] || '#a3a2a5';
      return { Name: String(name || 'Medium stone grey'), Color: Color3API.fromHex(hex), _hex: hex };
    },
    Random() {
      const cols = Object.values(BRICK_NAMED);
      const hex = cols[Math.floor(Math.random() * cols.length)];
      return { Name: 'Random', Color: Color3API.fromHex(hex), _hex: hex };
    }
  };

  const UDim2API = {
    new(xs = 0, xo = 0, ys = 0, yo = 0) { return { xs: Number(xs) || 0, xo: Number(xo) || 0, ys: Number(ys) || 0, yo: Number(yo) || 0 }; },
    fromScale(xs = 0, ys = 0) { return UDim2API.new(xs, 0, ys, 0); },
    fromOffset(xo = 0, yo = 0) { return UDim2API.new(0, xo, 0, yo); }
  };

  const CFrameAPI = {
    new(x = 0, y = 0, z = 0) {
      if (x && typeof x === 'object') return { Position: Vector3API.new(x.X, x.Y, x.Z), rx: 0, ry: 0, rz: 0 };
      return { Position: Vector3API.new(x, y, z), rx: 0, ry: 0, rz: 0 };
    },
    Angles(rx = 0, ry = 0, rz = 0) {
      return {
        Position: Vector3API.new(0, 0, 0),
        rx: THREE.MathUtils.radToDeg(rx),
        ry: THREE.MathUtils.radToDeg(ry),
        rz: THREE.MathUtils.radToDeg(rz)
      };
    }
  };

  const EnumAPI = {
    Material: {
      Plastic: 'Plastic', SmoothPlastic: 'SmoothPlastic', Neon: 'Neon', Wood: 'Wood',
      Brick: 'Brick', Metal: 'Metal', Grass: 'Grass', Ice: 'Ice', Glass: 'Glass', ForceField: 'ForceField'
    },
    PartType: { Block: 'Block', Ball: 'Sphere', Cylinder: 'Cylinder', Wedge: 'Wedge' },
    KeyCode: new Proxy({}, { get: (_, prop) => 'Key' + String(prop) }),
    EasingStyle: { Linear: 'Linear', Quad: 'Quad', Sine: 'Sine', Bounce: 'Bounce' },
    EasingDirection: { In: 'In', Out: 'Out', InOut: 'InOut' }
  };

  const TweenInfoAPI = {
    new(time = 1.0) { return { Time: Math.max(0.05, Number(time) || 1.0) }; }
  };

  // ==================== SESSION RUNTIME PER WORLD PLAY ====================
  class RobloxWorldSession {
    constructor(engine) {
      this.engine = engine;
      this.alive = true;
      this.tweens = [];
      this.leaderstatsValues = new Map(); // statName -> { Name, Value }
      this.moduleCache = new Map();
      this.partWrappers = new Map();
      this.containerWrappers = new Map();
      this.toolWrappers = new Map();
      this.soundWrappers = [];
      this.guiWrappers = new Map();
      this.remoteWrappers = new Map();
      this.serviceWrappers = new Map();

      this.heartbeatSignal = createSignal();
      this.renderSteppedSignal = createSignal();
      this.inputBeganSignal = createSignal();
      this.inputEndedSignal = createSignal();
      this.playerAddedSignal = createSignal();

      this._initDataModel();
      this._bindInputForwarding();
    }

    destroy() {
      this.alive = false;
      if (this._onKeyDown) window.removeEventListener('keydown', this._onKeyDown);
      if (this._onKeyUp) window.removeEventListener('keyup', this._onKeyUp);
      for (const sw of this.soundWrappers) {
        try { sw._audio?.pause?.(); } catch (_) {}
      }
      this.tweens = [];
    }

    _bindInputForwarding() {
      this._onKeyDown = (e) => {
        if (!this.alive || !this.engine.isPlaying()) return;
        const typing = document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
        this.inputBeganSignal._fire({ KeyCode: e.code, UserInputType: 'Keyboard' }, !!typing);
      };
      this._onKeyUp = (e) => {
        if (!this.alive || !this.engine.isPlaying()) return;
        const typing = document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
        this.inputEndedSignal._fire({ KeyCode: e.code, UserInputType: 'Keyboard' }, !!typing);
      };
      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
    }

    _makeInstanceBase(name, className, childrenProvider = () => []) {
      const attrs = new Map();
      const customChildren = [];
      const self = {
        Name: name,
        ClassName: className,
        Parent: null,
        _customChildren: customChildren,
        IsA(cls) {
          if (cls === className || cls === 'Instance') return true;
          if (cls === 'BasePart' && ['Part', 'SpawnLocation', 'WedgePart', 'MeshPart', 'VehicleSeat', 'TrussPart'].includes(className)) return true;
          if (cls === 'GuiObject' && ['Frame', 'TextLabel', 'TextButton', 'TextBox', 'ImageLabel'].includes(className)) return true;
          return false;
        },
        GetChildren() { return [...childrenProvider(), ...customChildren]; },
        GetDescendants() {
          const out = [];
          const walk = (node) => {
            for (const ch of node.GetChildren()) { out.push(ch); if (ch.GetChildren) walk(ch); }
          };
          walk(self);
          return out;
        },
        FindFirstChild(childName) {
          return self.GetChildren().find(c => c.Name === childName) || null;
        },
        WaitForChild(childName) {
          return self.FindFirstChild(childName);
        },
        FindFirstChildOfClass(cls) {
          return self.GetChildren().find(c => c.ClassName === cls || c.IsA?.(cls)) || null;
        },
        FindFirstChildWhichIsA(cls) {
          return self.FindFirstChildOfClass(cls);
        },
        SetAttribute(k, v) { attrs.set(k, v); },
        GetAttribute(k) { return attrs.get(k); }
      };
      return new Proxy(self, {
        get(target, prop) {
          if (prop in target) return target[prop];
          if (typeof prop === 'string' && !prop.startsWith('_') && prop !== 'then') {
            const found = target.FindFirstChild(prop);
            if (found) return found;
          }
          return undefined;
        },
        set(target, prop, val) {
          target[prop] = val;
          return true;
        }
      });
    }

    wrapPart(rt) {
      if (this.partWrappers.has(rt.data.id)) return this.partWrappers.get(rt.data.id);
      const engine = this.engine;
      const touchedSig = createSignal();
      const clickSig = createSignal();
      const promptSig = createSignal();

      const clickDetector = this._makeInstanceBase('ClickDetector', 'ClickDetector');
      clickDetector.MouseClick = clickSig;

      const proximityPrompt = this._makeInstanceBase('ProximityPrompt', 'ProximityPrompt');
      proximityPrompt.Triggered = promptSig;

      const base = this._makeInstanceBase(rt.data.name, rt.data.rbxClass || (rt.data.behavior === 'SpawnLocation' ? 'SpawnLocation' : 'Part'), () => {
        const arr = [clickDetector, proximityPrompt];
        return arr;
      });

      Object.defineProperties(base, {
        _rt: { value: rt },
        _touchedSig: { value: touchedSig },
        _clickSig: { value: clickSig },
        _promptSig: { value: promptSig },
        Touched: { get: () => touchedSig },
        ClickDetector: { get: () => clickDetector },
        ProximityPrompt: { get: () => proximityPrompt },
        name: { get: () => rt.data.name, set: (v) => { rt.data.name = String(v); base.Name = rt.data.name; } },
        Position: {
          get: () => Vector3API.new(rt.mesh.position.x, rt.mesh.position.y, rt.mesh.position.z),
          set: (v) => { if (v) { rt.mesh.position.set(Number(v.X ?? v.x ?? 0), Number(v.Y ?? v.y ?? 0), Number(v.Z ?? v.z ?? 0)); rt.data.position = [rt.mesh.position.x, rt.mesh.position.y, rt.mesh.position.z]; } }
        },
        position: { get: () => ({ x: rt.mesh.position.x, y: rt.mesh.position.y, z: rt.mesh.position.z }) },
        Size: {
          get: () => Vector3API.new(rt.data.size[0], rt.data.size[1], rt.data.size[2]),
          set: (v) => {
            if (v) {
              rt.data.size = [Math.max(0.1, Number(v.X ?? 4)), Math.max(0.1, Number(v.Y ?? 1)), Math.max(0.1, Number(v.Z ?? 4))];
              rt.mesh.scale.fromArray(rt.data.size);
            }
          }
        },
        CFrame: {
          get: () => ({ Position: Vector3API.new(rt.mesh.position.x, rt.mesh.position.y, rt.mesh.position.z) }),
          set: (cf) => {
            if (cf?.Position) {
              rt.mesh.position.set(cf.Position.X, cf.Position.Y, cf.Position.Z);
              rt.data.position = [cf.Position.X, cf.Position.Y, cf.Position.Z];
            }
          }
        },
        Color: {
          get: () => Color3API.fromHex(rt.data.color),
          set: (c) => {
            const hex = typeof c === 'string' ? c : (c?._hex || '#94a3b8');
            base.setColor(hex);
          }
        },
        BrickColor: {
          get: () => BrickColorAPI.new(rt.data.color),
          set: (bc) => { base.setColor(typeof bc === 'string' ? bc : (bc?._hex || '#94a3b8')); }
        },
        Transparency: {
          get: () => Number(rt.data.transparency || 0),
          set: (t) => {
            rt.data.transparency = Math.max(0, Math.min(1, Number(t) || 0));
            const mats = Array.isArray(rt.mesh.material) ? rt.mesh.material : [rt.mesh.material];
            mats.forEach(m => { if (m) { m.transparent = rt.data.transparency > 0; m.opacity = 1 - rt.data.transparency; } });
          }
        },
        CanCollide: {
          get: () => rt.data.canCollide !== false,
          set: (b) => { rt.data.canCollide = !!b; }
        },
        Anchored: {
          get: () => rt.data.anchored !== false,
          set: (b) => { rt.data.anchored = !!b; }
        },
        Material: {
          get: () => rt.data.material || 'Plastic',
          set: (m) => { rt.data.material = String(m || 'Plastic'); engine.rebuildPartMesh(rt.data.id); }
        }
      });

      // Legacy LahmacunScript helpers + Roblox Instance methods
      base.setPosition = (x, y, z) => { rt.mesh.position.set(x, y, z); rt.data.position = [x, y, z]; };
      base.move = (dx, dy, dz) => { rt.mesh.position.x += dx; rt.mesh.position.y += dy; rt.mesh.position.z += dz; };
      base.rotate = (rx, ry, rz) => {
        rt.mesh.rotation.x += THREE.MathUtils.degToRad(rx || 0);
        rt.mesh.rotation.y += THREE.MathUtils.degToRad(ry || 0);
        rt.mesh.rotation.z += THREE.MathUtils.degToRad(rz || 0);
      };
      base.setColor = (hex) => {
        rt.data.color = hex;
        const mats = Array.isArray(rt.mesh.material) ? rt.mesh.material : [rt.mesh.material];
        mats.forEach(m => m?.color?.set(hex));
      };
      base.playSound = (freq = 640) => window.SFX?.tone(freq, freq * 1.4, 0.18, 'triangle', 0.2);
      base.Destroy = () => { rt.mesh.visible = false; rt.data.canCollide = false; };
      base.destroy = base.Destroy;
      base.Clone = () => {
        const copy = JSON.parse(JSON.stringify(rt.data));
        copy.id = 'clone_' + Date.now() + '_' + Math.floor(Math.random() * 99999);
        engine.worldData.parts.push(copy);
        engine.addPartToScene(copy);
        return this.wrapPart(engine.partRuntime.get(copy.id));
      };

      this.partWrappers.set(rt.data.id, base);
      return base;
    }

    wrapGui(gItem, domEl) {
      if (this.guiWrappers.has(gItem.id)) {
        const existing = this.guiWrappers.get(gItem.id);
        if (domEl) existing._domEl = domEl;
        return existing;
      }
      const clickSig = createSignal();
      const guis = this.engine.worldData?.meta?.starterGui || [];
      const base = this._makeInstanceBase(gItem.name || gItem.type, gItem.type, () =>
        guis.filter(ch => ch.parentId === gItem.id).map(ch => this.wrapGui(ch, ch._domEl))
      );
      base._domEl = domEl || null;
      base._clickSig = clickSig;
      base.MouseButton1Click = clickSig;
      base.Activated = clickSig;

      Object.defineProperties(base, {
        Text: {
          get: () => gItem.text || '',
          set: (v) => { gItem.text = String(v ?? ''); if (base._domEl) base._domEl.textContent = gItem.text; }
        },
        Visible: {
          get: () => gItem.visible !== false,
          set: (v) => { gItem.visible = !!v; if (base._domEl) base._domEl.style.display = gItem.visible ? '' : 'none'; }
        },
        BackgroundColor3: {
          get: () => Color3API.fromHex(gItem.bg || '#1e293b'),
          set: (c) => {
            const hex = typeof c === 'string' ? c : (c?._hex || '#1e293b');
            gItem.bg = hex;
            if (base._domEl) base._domEl.style.background = hex;
          }
        },
        TextColor3: {
          get: () => Color3API.fromHex(gItem.color || '#ffffff'),
          set: (c) => {
            const hex = typeof c === 'string' ? c : (c?._hex || '#ffffff');
            gItem.color = hex;
            if (base._domEl) base._domEl.style.color = hex;
          }
        },
        Position: {
          get: () => gItem.udimPos || UDim2API.fromScale((gItem.x || 0) / 100, (gItem.y || 0) / 100),
          set: (u) => {
            if (!u) return;
            gItem.udimPos = u;
            if (base._domEl) {
              base._domEl.style.left = `calc(${(u.xs || 0) * 100}% + ${u.xo || 0}px)`;
              base._domEl.style.top = `calc(${(u.ys || 0) * 100}% + ${u.yo || 0}px)`;
            }
          }
        },
        Size: {
          get: () => gItem.udimSize || UDim2API.fromOffset(gItem.w || 180, gItem.h || 42),
          set: (u) => {
            if (!u) return;
            gItem.udimSize = u;
            if (base._domEl) {
              base._domEl.style.width = `calc(${(u.xs || 0) * 100}% + ${u.xo || 0}px)`;
              base._domEl.style.height = `calc(${(u.ys || 0) * 100}% + ${u.yo || 0}px)`;
            }
          }
        }
      });

      this.guiWrappers.set(gItem.id, base);
      return base;
    }

    _buildLocalPlayerWrapper() {
      const engine = this.engine;
      const acc = window.LahmacunAuth?.getCurrentAccount();
      const diedSig = createSignal();

      const humanoid = this._makeInstanceBase('Humanoid', 'Humanoid');
      humanoid.Died = diedSig;
      Object.defineProperties(humanoid, {
        Health: {
          get: () => engine.player.hp,
          set: (v) => {
            const nv = Math.max(0, Number(v) || 0);
            engine.player.hp = nv;
            if (nv <= 0) { diedSig._fire(); engine.killPlayer('Humanoid.Health = 0'); }
          }
        },
        MaxHealth: {
          get: () => engine.player.maxHp,
          set: (v) => { engine.player.maxHp = Math.max(1, Number(v) || 100); }
        },
        WalkSpeed: {
          get: () => (engine.worldData?.meta?.walkSpeed || 21) + (engine.player.speedBoostBonus || 0),
          set: (v) => { if (engine.worldData?.meta) engine.worldData.meta.walkSpeed = Math.max(0, Number(v) || 16); }
        },
        JumpPower: {
          get: () => engine.worldData?.meta?.jumpPower || 52,
          set: (v) => { if (engine.worldData?.meta) engine.worldData.meta.jumpPower = Math.max(0, Number(v) || 50); }
        },
        JumpHeight: {
          get: () => (engine.worldData?.meta?.jumpPower || 52) * 0.15,
          set: (v) => { if (engine.worldData?.meta) engine.worldData.meta.jumpPower = Math.max(0, (Number(v) || 7.2) * 7); }
        }
      });
      humanoid.TakeDamage = (dmg) => { humanoid.Health = humanoid.Health - (Number(dmg) || 0); };

      const rootPart = this._makeInstanceBase('HumanoidRootPart', 'Part');
      Object.defineProperties(rootPart, {
        Position: {
          get: () => Vector3API.new(engine.player.pos.x, engine.player.pos.y, engine.player.pos.z),
          set: (v) => { if (v) { engine.player.pos.set(v.X ?? v.x ?? 0, v.Y ?? v.y ?? 5, v.Z ?? v.z ?? 0); engine.player.vel.set(0, 0, 0); } }
        },
        CFrame: {
          get: () => CFrameAPI.new(engine.player.pos.x, engine.player.pos.y, engine.player.pos.z),
          set: (cf) => { if (cf?.Position) { engine.player.pos.set(cf.Position.X, cf.Position.Y, cf.Position.Z); engine.player.vel.set(0, 0, 0); } }
        }
      });

      const character = this._makeInstanceBase(acc?.displayName || 'Oyuncu', 'Model', () => [humanoid, rootPart]);
      humanoid.Parent = character;
      rootPart.Parent = character;
      character.Humanoid = humanoid;
      character.HumanoidRootPart = rootPart;
      character.PrimaryPart = rootPart;
      character.MoveTo = (vec) => { if (vec) engine.player.pos.set(vec.X ?? 0, vec.Y ?? 5, vec.Z ?? 0); };
      character.PivotTo = (cf) => { if (cf?.Position) engine.player.pos.set(cf.Position.X, cf.Position.Y, cf.Position.Z); };

      const screenGuiWrap = this._makeInstanceBase('MainScreenGui', 'ScreenGui', () =>
        (engine.worldData?.meta?.starterGui || []).filter(g => !g.parentId).map(g => this.wrapGui(g, g._domEl))
      );
      const playerGui = this._makeInstanceBase('PlayerGui', 'PlayerGui', () => [screenGuiWrap]);

      const playerWrap = this._makeInstanceBase(acc?.displayName || acc?.username || 'Oyuncu', 'Player', () => {
        const ch = [playerGui];
        if (playerWrap._leaderstatsFolder) ch.push(playerWrap._leaderstatsFolder);
        return ch;
      });
      playerWrap.UserId = acc?.id || 1;
      playerWrap.DisplayName = acc?.displayName || 'Oyuncu';
      playerWrap.Character = character;
      playerWrap.CharacterAdded = createSignal();
      playerWrap.PlayerGui = playerGui;
      character.Parent = playerWrap;

      // Legacy LahmacunScript compatibility methods on player
      playerWrap.giveCoins = (n) => {
        engine.player.coins += Number(n) || 0;
        engine.player.score += Number(n) || 0;
        window.SFX?.coin?.();
      };
      playerWrap.heal = (hp) => { humanoid.Health = Math.min(humanoid.MaxHealth, humanoid.Health + (Number(hp) || 0)); };
      playerWrap.launch = (vy) => { engine.player.vel.y = Number(vy) || 80; engine.player.onGround = false; window.SFX?.spring?.(); };
      playerWrap.teleport = (x, y, z) => { engine.player.pos.set(x, y, z); engine.player.vel.set(0, 0, 0); };
      playerWrap.giveTool = (t) => engine.givePlayerTool(t);

      return playerWrap;
    }

    _wrapSoundData(sData) {
      const snd = this._makeInstanceBase(sData.name || 'Sound', 'Sound');
      snd.SoundId = sData.soundId || '';
      snd.Volume = sData.volume ?? 0.5;
      snd.Looped = !!sData.looped;
      snd.PlaybackSpeed = sData.pitch || 1;
      snd.Playing = false;
      snd.Play = () => {
        if (!this.alive) return;
        snd.Playing = true;
        window.SFX?.tone?.(440 * (snd.PlaybackSpeed || 1), 660 * (snd.PlaybackSpeed || 1), 0.2, 'triangle', Math.min(0.35, (snd.Volume || 0.5) * 0.4));
      };
      snd.Stop = () => { snd.Playing = false; try { snd._audio?.pause?.(); } catch (_) {} };
      this.soundWrappers.push(snd);
      return snd;
    }

    _wrapContainer(cData) {
      if (this.containerWrappers.has(cData.id)) return this.containerWrappers.get(cData.id);
      const engine = this.engine;
      const containers = engine.worldData?.containers || [];
      const wrap = this._makeInstanceBase(cData.name || cData.className || 'Model', cData.className || 'Model', () => {
        const ch = [];
        for (const sub of containers) {
          if (sub.parentId === cData.id) ch.push(this._wrapContainer(sub));
        }
        for (const rt of engine.partRuntime.values()) {
          if (rt.data.parentId === cData.id) ch.push(this.wrapPart(rt));
        }
        return ch;
      });
      this.containerWrappers.set(cData.id, wrap);
      return wrap;
    }

    _wrapCustomTool(tData) {
      if (this.toolWrappers.has(tData.name)) return this.toolWrappers.get(tData.name);
      const activatedSig = createSignal();
      const equippedSig = createSignal();
      const unequippedSig = createSignal();
      const handlePart = this._makeInstanceBase('Handle', 'Part');
      handlePart.Size = Vector3API.new(...(tData.handleSize || [1, 1, 3]));
      handlePart.Color = Color3API.fromHex(tData.handleColor || '#94a3b8');

      const toolWrap = this._makeInstanceBase(tData.name || 'Tool', 'Tool', () => [handlePart]);
      handlePart.Parent = toolWrap;
      toolWrap.Handle = handlePart;
      toolWrap.Activated = activatedSig;
      toolWrap.Equipped = equippedSig;
      toolWrap.Unequipped = unequippedSig;
      toolWrap._activatedSig = activatedSig;
      toolWrap._equippedSig = equippedSig;
      toolWrap._unequippedSig = unequippedSig;
      toolWrap._toolData = tData;
      this.toolWrappers.set(tData.name, toolWrap);
      return toolWrap;
    }

    _initDataModel() {
      const engine = this.engine;
      this.localPlayer = this._buildLocalPlayerWrapper();

      const containers = engine.worldData?.containers || [];
      const workspaceSounds = (engine.worldData?.sounds || []).filter(s => !s.parentPartId).map(s => this._wrapSoundData(s));

      const workspaceSvc = this._makeInstanceBase('Workspace', 'Workspace', () => {
        const arr = [this.localPlayer.Character, ...workspaceSounds];
        for (const c of containers) {
          if (!c.parentId) arr.push(this._wrapContainer(c));
        }
        for (const rt of engine.partRuntime.values()) {
          if (!rt.data.parentId) arr.push(this.wrapPart(rt));
        }
        return arr;
      });
      workspaceSvc.Gravity = engine.worldData?.meta?.gravity || 115;
      workspaceSvc.toast = (txt) => engine.toast(String(txt));
      workspaceSvc.setSky = (s) => engine.applySky(s);

      // Build Server & Client Players views (Players.LocalPlayer is ONLY defined in LocalScript, nil in Server Script!)
      this.playersServer = this._makeInstanceBase('Players', 'Players', () => [this.localPlayer]);
      this.playersServer.PlayerAdded = this.playerAddedSignal;
      this.playersServer.LocalPlayer = null;
      this.playersServer.GetPlayers = () => [this.localPlayer];
      this.playersServer.GetPlayerFromCharacter = (ch) => (ch === this.localPlayer.Character ? this.localPlayer : null);

      this.playersClient = this._makeInstanceBase('Players', 'Players', () => [this.localPlayer]);
      this.playersClient.PlayerAdded = this.playerAddedSignal;
      this.playersClient.LocalPlayer = this.localPlayer;
      this.playersClient.GetPlayers = () => [this.localPlayer];
      this.playersClient.GetPlayerFromCharacter = (ch) => (ch === this.localPlayer.Character ? this.localPlayer : null);

      const lightingSvc = this._makeInstanceBase('Lighting', 'Lighting');
      Object.defineProperties(lightingSvc, {
        ClockTime: {
          get: () => engine.worldData?.meta?.clockTime ?? 14,
          set: (v) => {
            const ct = Number(v) || 0;
            if (engine.worldData?.meta) engine.worldData.meta.clockTime = ct;
            const sky = (ct < 6 || ct >= 19.5) ? 'night' : (ct >= 17 && ct < 19.5) ? 'sunset' : 'day';
            engine.applySky(sky, engine.worldData?.meta);
          }
        },
        Brightness: {
          get: () => engine.sunLight.intensity,
          set: (v) => { engine.sunLight.intensity = Math.max(0.1, Number(v) || 1.35); }
        }
      });

      // RemoteEvents & ModuleScripts in ReplicatedStorage
      const repChildren = [];
      for (const rm of (engine.worldData?.remotes || [])) {
        repChildren.push(this._getOrCreateRemote(rm.name));
      }
      for (const sc of (engine.worldData?.scripts || [])) {
        if (sc.className === 'ModuleScript' && sc.parentService === 'ReplicatedStorage') {
          const modWrap = this._makeInstanceBase(sc.name, 'ModuleScript');
          modWrap._moduleData = sc;
          repChildren.push(modWrap);
        }
      }
      const repStorageSvc = this._makeInstanceBase('ReplicatedStorage', 'ReplicatedStorage', () => repChildren);

      const sssChildren = [];
      for (const sc of (engine.worldData?.scripts || [])) {
        if (sc.className === 'ModuleScript' && sc.parentService === 'ServerScriptService') {
          const modWrap = this._makeInstanceBase(sc.name, 'ModuleScript');
          modWrap._moduleData = sc;
          sssChildren.push(modWrap);
        }
      }
      const sssSvc = this._makeInstanceBase('ServerScriptService', 'ServerScriptService', () => sssChildren);

      const starterGuiSvc = this._makeInstanceBase('StarterGui', 'StarterGui', () => [this.localPlayer.PlayerGui.MainScreenGui]);

      const tweenSvc = {
        ClassName: 'TweenService',
        Create: (inst, tweenInfo, goalProps) => {
          const duration = tweenInfo?.Time || 1.0;
          return {
            Play: () => {
              const startVals = {};
              for (const k of Object.keys(goalProps || {})) startVals[k] = inst[k];
              this.tweens.push({ inst, duration, elapsed: 0, startVals, goalProps });
            }
          };
        }
      };

      const uisSvc = {
        ClassName: 'UserInputService',
        InputBegan: this.inputBeganSignal,
        InputEnded: this.inputEndedSignal,
        IsKeyDown: (kc) => !!engine.keys[String(kc)]
      };

      const debrisSvc = {
        ClassName: 'Debris',
        AddItem: (item, lifetime = 3) => {
          setTimeout(() => { if (this.alive) item?.Destroy?.(); }, Math.max(50, Number(lifetime) * 1000));
        }
      };

      const soundSvc = this._makeInstanceBase('SoundService', 'SoundService', () => this.soundWrappers);
      const starterPackTools = (engine.worldData?.meta?.customTools || []).map(t => this._wrapCustomTool(t));
      const starterPackSvc = this._makeInstanceBase('StarterPack', 'StarterPack', () => starterPackTools);

      this.serviceWrappers.set('Workspace', workspaceSvc);
      this.serviceWrappers.set('Lighting', lightingSvc);
      this.serviceWrappers.set('ReplicatedStorage', repStorageSvc);
      this.serviceWrappers.set('ServerScriptService', sssSvc);
      this.serviceWrappers.set('StarterGui', starterGuiSvc);
      this.serviceWrappers.set('StarterPack', starterPackSvc);
      this.serviceWrappers.set('SoundService', soundSvc);
      this.serviceWrappers.set('TweenService', tweenSvc);
      this.serviceWrappers.set('UserInputService', uisSvc);
      this.serviceWrappers.set('Debris', debrisSvc);
    }

    _getOrCreateRemote(name) {
      if (this.remoteWrappers.has(name)) return this.remoteWrappers.get(name);
      const onServer = createSignal();
      const onClient = createSignal();
      const rem = this._makeInstanceBase(name, 'RemoteEvent');
      rem.OnServerEvent = onServer;
      rem.OnClientEvent = onClient;
      rem.FireServer = (...args) => {
        if (!this.alive) return;
        onServer._fire(this.localPlayer, ...args);
      };
      rem.FireClient = (_plr, ...args) => {
        if (!this.alive) return;
        onClient._fire(...args);
      };
      rem.FireAllClients = (...args) => {
        if (!this.alive) return;
        onClient._fire(...args);
      };
      this.remoteWrappers.set(name, rem);
      return rem;
    }

    _createGameProxy(isLocalScript) {
      const session = this;
      const playersView = isLocalScript ? this.playersClient : this.playersServer;
      const runSvc = {
        ClassName: 'RunService',
        Heartbeat: this.heartbeatSignal,
        Stepped: this.heartbeatSignal,
        RenderStepped: this.renderSteppedSignal,
        IsClient: () => !!isLocalScript,
        IsServer: () => !isLocalScript,
        IsStudio: () => this.engine.mode === 'studio_play'
      };

      const getSvc = (svcName) => {
        if (svcName === 'Players') return playersView;
        if (svcName === 'RunService') return runSvc;
        return session.serviceWrappers.get(svcName) || session._makeInstanceBase(svcName, svcName);
      };

      return new Proxy({
        Name: 'Game',
        ClassName: 'DataModel',
        PlaceId: 1,
        GetService: getSvc,
        FindService: getSvc
      }, {
        get(target, prop) {
          if (prop in target) return target[prop];
          if (prop === 'Players') return playersView;
          if (prop === 'RunService') return runSvc;
          if (typeof prop === 'string' && session.serviceWrappers.has(prop)) return session.serviceWrappers.get(prop);
          return undefined;
        }
      });
    }

    _instanceNew(className, parent = null) {
      const engine = this.engine;
      if (['Part', 'SpawnLocation', 'WedgePart'].includes(className)) {
        const pd = window.BloxPresets.makePart({
          id: 'inst_' + Date.now() + '_' + Math.floor(Math.random() * 999999),
          name: className,
          shape: className === 'WedgePart' ? 'Wedge' : 'Block',
          position: [0, 6, 0],
          size: [4, 1.2, 2],
          color: '#a3a2a5',
          behavior: className === 'SpawnLocation' ? 'SpawnLocation' : 'Normal'
        });
        engine.worldData.parts.push(pd);
        engine.addPartToScene(pd);
        const w = this.wrapPart(engine.partRuntime.get(pd.id));
        if (parent && parent._customChildren) parent._customChildren.push(w);
        return w;
      }

      if (className === 'Explosion') {
        const exp = this._makeInstanceBase('Explosion', 'Explosion');
        let pos = Vector3API.new(0, 4, 0);
        Object.defineProperty(exp, 'Position', {
          get: () => pos,
          set: (v) => {
            pos = v;
            engine.spawnBurst(new THREE.Vector3(v.X || 0, v.Y || 0, v.Z || 0), '#f97316', 26);
            window.SFX?.oof?.();
          }
        });
        return exp;
      }

      if (className === 'Folder' || className === 'Model') {
        const fld = this._makeInstanceBase(className, className);
        if (parent) {
          fld.Parent = parent;
          parent._customChildren?.push(fld);
          if (parent === this.localPlayer && fld.Name === 'leaderstats') this.localPlayer._leaderstatsFolder = fld;
        }
        return new Proxy(fld, {
          set: (t, prop, val) => {
            t[prop] = val;
            if (prop === 'Name' && val === 'leaderstats' && t.Parent === this.localPlayer) {
              this.localPlayer._leaderstatsFolder = t;
            }
            if (prop === 'Parent' && val === this.localPlayer && t.Name === 'leaderstats') {
              this.localPlayer._leaderstatsFolder = t;
            }
            return true;
          }
        });
      }

      if (['IntValue', 'NumberValue', 'StringValue', 'BoolValue'].includes(className)) {
        const valObj = this._makeInstanceBase('Value', className);
        let curVal = className === 'StringValue' ? '' : className === 'BoolValue' ? false : 0;
        const changedSig = createSignal();
        valObj.Changed = changedSig;
        Object.defineProperty(valObj, 'Value', {
          get: () => curVal,
          set: (nv) => {
            curVal = nv;
            if (valObj.Parent?.Name === 'leaderstats') {
              this.leaderstatsValues.set(valObj.Name, curVal);
            }
            changedSig._fire(nv);
          }
        });
        if (parent) {
          valObj.Parent = parent;
          parent._customChildren?.push(valObj);
        }
        return new Proxy(valObj, {
          set: (t, prop, v) => {
            t[prop] = v;
            if ((prop === 'Name' || prop === 'Value' || prop === 'Parent') && t.Parent?.Name === 'leaderstats') {
              this.leaderstatsValues.set(t.Name, t.Value);
            }
            return true;
          }
        });
      }

      if (className === 'RemoteEvent') {
        const rem = this._getOrCreateRemote('RemoteEvent');
        if (parent?._customChildren) parent._customChildren.push(rem);
        return rem;
      }

      if (['Frame', 'TextLabel', 'TextButton'].includes(className)) {
        const gItem = {
          id: 'gui_dyn_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
          type: className, name: className, x: 10, y: 20, w: 180, h: 42,
          bg: '#1e293b', color: '#ffffff', borderColor: '#3b82f6', fontSize: 14, text: '', visible: true
        };
        engine.worldData.meta.starterGui = engine.worldData.meta.starterGui || [];
        engine.worldData.meta.starterGui.push(gItem);
        engine.renderCustomStarterGui();
        return this.wrapGui(gItem, gItem._domEl);
      }

      if (className === 'Sound') {
        const snd = this._wrapSoundData({ name: 'Sound', volume: 0.5, looped: false, pitch: 1 });
        if (parent?._customChildren) { snd.Parent = parent; parent._customChildren.push(snd); }
        return snd;
      }

      const generic = this._makeInstanceBase(className, className);
      if (parent?._customChildren) parent._customChildren.push(generic);
      return generic;
    }

    requireModule(modTarget) {
      const modData = modTarget?._moduleData || (this.engine.worldData?.scripts || []).find(s => s.className === 'ModuleScript' && s.name === (modTarget?.Name || modTarget));
      if (!modData) return {};
      if (this.moduleCache.has(modData.id)) return this.moduleCache.get(modData.id);
      const res = this._executeSourceSyncOrAsync(modData.source, {
        name: modData.name,
        className: 'ModuleScript',
        isLocal: false,
        parent: this.serviceWrappers.get(modData.parentService || 'ReplicatedStorage')
      }, true);
      this.moduleCache.set(modData.id, res || {});
      return res || {};
    }

    _executeSourceSyncOrAsync(rawCode, meta, isModule = false) {
      if (!rawCode || !String(rawCode).trim()) return null;
      if (FORBIDDEN_GLOBALS_RE.test(rawCode)) {
        this.engine.log(`[Güvenlik Duvarı - ${meta.name}]: İzin verilmeyen erişim engellendi.`, 'err');
        return null;
      }

      const session = this;
      const engine = this.engine;
      const isLocal = !!meta.isLocal;
      const gameProxy = this._createGameProxy(isLocal);
      const workspaceProxy = this.serviceWrappers.get('Workspace');
      const scriptInstance = this._makeInstanceBase(meta.name || 'Script', meta.className || 'Script');
      scriptInstance.Parent = meta.parent || workspaceProxy;

      const printFn = (...args) => engine.log(`[${meta.className || 'Script'}:${meta.name}] ` + args.map(a => (typeof a === 'object' && a !== null ? (a.Name || JSON.stringify(a)) : String(a))).join(' '), 'print');
      const warnFn = (...args) => engine.log(`[UYARI:${meta.name}] ` + args.map(String).join(' '), 'warn');

      const taskAPI = {
        wait: (sec = 0.03) => new Promise((resolve, reject) => {
          const ms = Math.max(16, (Number(sec) || 0.03) * 1000);
          setTimeout(() => { if (session.alive) resolve(ms / 1000); else reject(new Error('__STOPPED__')); }, ms);
        }),
        spawn: (fn, ...args) => { Promise.resolve().then(() => session.alive && fn?.(...args)).catch(() => {}); },
        delay: (sec, fn, ...args) => {
          setTimeout(() => { if (session.alive) Promise.resolve().then(() => fn?.(...args)).catch(() => {}); }, Math.max(16, (Number(sec) || 0) * 1000));
        }
      };

      let loopCounter = 0;
      const __loopGuard = async () => {
        if (!session.alive) throw new Error('__STOPPED__');
        if (++loopCounter % 250 === 0) await taskAPI.wait(0.016);
      };
      const __luaPairs = (obj) => {
        if (!obj) return [];
        if (Array.isArray(obj)) return obj.map((v, idx) => [idx + 1, v]);
        if (typeof obj.GetChildren === 'function') return obj.GetChildren().map((v, idx) => [idx + 1, v]);
        return Object.entries(obj);
      };
      const __luaLen = (obj) => {
        if (!obj) return 0;
        if (typeof obj === 'string' || Array.isArray(obj)) return obj.length;
        return Object.keys(obj).length;
      };

      const mathAPI = Object.assign({}, Math, {
        rad: (d) => (d * Math.PI) / 180,
        deg: (r) => (r * 180) / Math.PI,
        clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
        huge: Infinity,
        pi: Math.PI,
        random: (a, b) => {
          if (a === undefined) return Math.random();
          if (b === undefined) return Math.floor(Math.random() * a) + 1;
          return Math.floor(Math.random() * (b - a + 1)) + a;
        }
      });

      const tableAPI = {
        insert: (arr, idxOrVal, maybeVal) => {
          if (!Array.isArray(arr)) return;
          if (maybeVal === undefined) arr.push(idxOrVal);
          else arr.splice(Math.max(0, idxOrVal - 1), 0, maybeVal);
        },
        remove: (arr, idx) => Array.isArray(arr) ? arr.splice(idx ? idx - 1 : arr.length - 1, 1)[0] : undefined,
        find: (arr, val) => { const i = Array.isArray(arr) ? arr.indexOf(val) : -1; return i >= 0 ? i + 1 : null; },
        concat: (arr, sep = '') => Array.isArray(arr) ? arr.join(sep) : ''
      };

      const stringAPI = {
        upper: (s) => String(s).toUpperCase(),
        lower: (s) => String(s).toLowerCase(),
        len: (s) => String(s).length,
        sub: (s, i, j) => String(s).slice(Math.max(0, (i || 1) - 1), j === undefined ? undefined : j),
        find: (s, pat) => { const idx = String(s).indexOf(pat); return idx >= 0 ? idx + 1 : null; },
        split: (s, sep = ',') => String(s).split(sep)
      };

      const InstanceAPI = { new: (cls, par) => session._instanceNew(cls, par) };
      const requireFn = (target) => session.requireModule(target);
      const pcallFn = (fn, ...a) => {
        try { return [true, fn(...a)]; } catch (e) { return [false, e.message]; }
      };

      let jsBody = '';
      try {
        jsBody = transpileLuauToJs(rawCode);
      } catch (err) {
        engine.log(`[Luau Derleme Hatası - ${meta.name}]: ${err.message}`, 'err');
        return null;
      }

      const paramNames = [
        'game', 'workspace', 'world', 'script', 'part', 'player',
        'Instance', 'Vector3', 'Vector2', 'Color3', 'BrickColor', 'UDim2', 'CFrame', 'Enum', 'TweenInfo',
        'task', 'math', 'table', 'string', 'os', 'tick', 'require', 'pcall', 'tonumber', 'tostring', 'type', 'typeof',
        'print', 'warn', '__loopGuard', '__luaPairs', '__luaLen',
        // Shadow dangerous browser globals
        'window', 'document', 'localStorage', 'sessionStorage', 'fetch', 'XMLHttpRequest', 'WebSocket', 'HostBridge', 'chrome', 'LahmacunAuth', 'globalThis', 'self', 'top', 'parent'
      ];

      const paramVals = [
        gameProxy, workspaceProxy, workspaceProxy, scriptInstance, meta.partWrap || scriptInstance.Parent, this.localPlayer,
        InstanceAPI, Vector3API, Vector2API, Color3API, BrickColorAPI, UDim2API, CFrameAPI, EnumAPI, TweenInfoAPI,
        taskAPI, mathAPI, tableAPI, stringAPI, { clock: () => performance.now() / 1000, time: () => Math.floor(Date.now() / 1000) },
        () => performance.now() / 1000, requireFn, pcallFn,
        (x) => { const n = Number(x); return Number.isNaN(n) ? null : n; },
        (x) => String(x ?? 'nil'),
        (x) => (x === null || x === undefined ? 'nil' : typeof x),
        (x) => (x?.ClassName || typeof x),
        printFn, warnFn, __loopGuard, __luaPairs, __luaLen
      ];

      try {
        if (isModule) {
          // Synchronous ModuleScript evaluation so `local M = require(...)` returns immediately!
          const syncSrc = jsBody.replace(/\basync\s+function\b/g, 'function').replace(/\bawait\s+/g, '');
          const modFn = new Function(...paramNames, `"use strict";\n${syncSrc}`);
          return modFn(...paramVals);
        }

        const runner = new Function(...paramNames, `"use strict";\nreturn (async () => {\n${jsBody}\nreturn {\n  onStart: typeof onStart === 'function' ? onStart : null,\n  onUpdate: typeof onUpdate === 'function' ? onUpdate : null,\n  onTouch: typeof onTouch === 'function' ? onTouch : null,\n  onClick: typeof onClick === 'function' ? onClick : null\n};\n})();`);
        const promise = runner(...paramVals);
        promise.then((hooks) => {
          if (!session.alive || !hooks) return;
          if (meta.rt) meta.rt.scriptHooks = hooks;
          if (hooks.onStart) Promise.resolve(hooks.onStart()).catch(() => {});
        }).catch((err) => {
          if (err && err.message !== '__STOPPED__') {
            engine.log(`[${meta.className || 'Script'} Hatası - ${meta.name}]: ${err.message}`, 'err');
          }
        });
      } catch (err) {
        engine.log(`[${meta.className || 'Script'} Sözdizimi Hatası - ${meta.name}]: ${err.message}`, 'err');
      }
      return null;
    }

    startAllScripts() {
      const engine = this.engine;
      const executedPartIds = new Set();

      // 1. Part-attached Scripts
      for (const rt of engine.partRuntime.values()) {
        if (rt.data.script && rt.data.script.trim()) {
          executedPartIds.add(rt.data.id);
          const pWrap = this.wrapPart(rt);
          const isLocal = rt.data.scriptClass === 'LocalScript';
          this._executeSourceSyncOrAsync(rt.data.script, {
            name: rt.data.scriptName || `${rt.data.name}.Script`,
            className: rt.data.scriptClass || 'Script',
            isLocal,
            parent: pWrap,
            partWrap: pWrap,
            rt
          });
        }
      }

      // 2. GUI-attached LocalScripts
      for (const g of (engine.worldData?.meta?.starterGui || [])) {
        if (g.localScript && g.localScript.trim()) {
          const gWrap = this.wrapGui(g, g._domEl);
          this._executeSourceSyncOrAsync(g.localScript, {
            name: `${g.name}.LocalScript`,
            className: 'LocalScript',
            isLocal: true,
            parent: gWrap
          });
        }
      }

      // 3. Standalone DataModel Scripts & LocalScripts (ServerScriptService, Workspace, StarterPlayerScripts, StarterGui)
      for (const sc of (engine.worldData?.scripts || [])) {
        if (sc.disabled || sc.className === 'ModuleScript') continue;
        if (sc.parentPartId && executedPartIds.has(sc.parentPartId)) continue;
        if (sc.parentGuiId) continue;

        const isLocal = sc.className === 'LocalScript';
        const parentObj = this.serviceWrappers.get(sc.parentService || (isLocal ? 'StarterGui' : 'ServerScriptService')) || this.serviceWrappers.get('Workspace');
        this._executeSourceSyncOrAsync(sc.source, {
          name: sc.name || sc.className,
          className: sc.className || 'Script',
          isLocal,
          parent: parentObj
        });
      }

      // 4. Custom StarterPack Tools (.rbxl / .rbxm Tool LocalScripts & Server Scripts)
      for (const ct of (engine.worldData?.meta?.customTools || [])) {
        const tWrap = this._wrapCustomTool(ct);
        tWrap.Parent = this.localPlayer.Character;
        if (ct.localScript && ct.localScript.trim()) {
          this._executeSourceSyncOrAsync(ct.localScript, {
            name: `${ct.name}.LocalScript`,
            className: 'LocalScript',
            isLocal: true,
            parent: tWrap
          });
        }
        if (ct.serverScript && ct.serverScript.trim()) {
          this._executeSourceSyncOrAsync(ct.serverScript, {
            name: `${ct.name}.Script`,
            className: 'Script',
            isLocal: false,
            parent: tWrap
          });
        }
      }

      // Fire Players.PlayerAdded after server scripts connect!
      setTimeout(() => {
        if (this.alive) this.playerAddedSignal._fire(this.localPlayer);
      }, 30);
    }

    notifyCustomToolActivated(toolName) {
      if (!this.alive) return;
      const tWrap = this.toolWrappers.get(toolName);
      tWrap?._activatedSig?._fire();
    }

    notifyCustomToolEquipped(toolName, isEquipped) {
      if (!this.alive) return;
      const tWrap = this.toolWrappers.get(toolName);
      if (!tWrap) return;
      if (isEquipped) tWrap._equippedSig?._fire();
      else tWrap._unequippedSig?._fire();
    }

    stepFrame(dt) {
      if (!this.alive) return;
      for (let i = this.tweens.length - 1; i >= 0; i--) {
        const tw = this.tweens[i];
        tw.elapsed += dt;
        const alpha = Math.min(1, tw.elapsed / tw.duration);
        for (const [k, goal] of Object.entries(tw.goalProps)) {
          const st = tw.startVals[k];
          if (typeof goal === 'number' && typeof st === 'number') {
            tw.inst[k] = st + (goal - st) * alpha;
          } else if (goal && st && typeof st.Lerp === 'function') {
            tw.inst[k] = st.Lerp(goal, alpha);
          } else if (alpha >= 1) {
            tw.inst[k] = goal;
          }
        }
        if (alpha >= 1) this.tweens.splice(i, 1);
      }
      this.heartbeatSignal._fire(dt);
      this.renderSteppedSignal._fire(dt);
    }

    notifyPartTouched(rt) {
      if (!this.alive) return;
      const pWrap = this.partWrappers.get(rt.data.id);
      if (pWrap) {
        // Pass HumanoidRootPart (`hit`) whose `.Parent` is the Player's Character (with `Humanoid`), PLUS legacy helpers!
        const hitPart = this.localPlayer.Character.HumanoidRootPart;
        Object.assign(hitPart, {
          giveCoins: this.localPlayer.giveCoins,
          heal: this.localPlayer.heal,
          launch: this.localPlayer.launch,
          teleport: this.localPlayer.teleport,
          giveTool: this.localPlayer.giveTool
        });
        pWrap._touchedSig._fire(hitPart);
      }
    }

    notifyPartClicked(rt) {
      if (!this.alive) return;
      const pWrap = this.partWrappers.get(rt.data.id);
      if (pWrap) {
        pWrap._clickSig._fire(this.localPlayer);
        pWrap._promptSig._fire(this.localPlayer);
      }
    }
  }

  window.RobloxVM = { RobloxWorldSession, transpileLuauToJs };
})();
