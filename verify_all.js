// Automated End-to-End Verification Suite for LahmacunBlox & LahmacunStudio v4.0
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const WebSocket = globalThis.WebSocket;

const root = __dirname;
const webDir = path.join(root, 'src', 'WebAssets');

// 1. Verify ZERO Nextbot & ZERO VR references in active WebAssets
for (const rel of ['index.html', 'css/styles.css', 'js/i18n.js', 'js/presets.js', 'js/textures.js', 'js/avatar.js', 'js/engine.js', 'js/studio.js', 'js/app.js']) {
  const txt = fs.readFileSync(path.join(webDir, rel), 'utf8');
  if (/nextbot/i.test(txt)) throw new Error(`Forbidden Nextbot reference in ${rel}`);
  if (/vr-stereo-overlay|set_vr_stereo|vr_btn/i.test(txt)) throw new Error(`Forbidden VR leftover in ${rel}`);
}
console.log('✓ Cleanliness check passed: 0 Nextbot & 0 VR references!');

// 2. Verify Turkish-only i18n coverage, Baseplate removal, R6-only & 100% Free Catalog
global.window = { app: null };
global.document = { documentElement: {}, querySelectorAll: () => [] };
global.localStorage = { getItem: () => 'tr', setItem: () => {} };
global.THREE = { Group: class {}, Mesh: class {}, MeshStandardMaterial: class {} };

require(path.join(webDir, 'js', 'i18n.js'));
require(path.join(webDir, 'js', 'presets.js'));
require(path.join(webDir, 'js', 'avatar.js'));

const html = fs.readFileSync(path.join(webDir, 'index.html'), 'utf8');
if (!html.includes('<title>LahmacunBlox</title>')) throw new Error('index.html title must be exact LahmacunBlox!');
if (!html.includes('data-theme="dark"')) throw new Error('index.html must default to sleek dark mode!');

const keyMatches = [...html.matchAll(/data-i18n(?:-ph|-title)?="([^"]+)"/g)].map(m => m[1]);
for (const k of keyMatches) {
  const trVal = window.I18N.t(k);
  if (trVal === k) throw new Error(`Missing Turkish translation key in i18n.js: ${k}`);
}
console.log(`✓ Turkish localization check passed: All ${keyMatches.length} HTML keys translated!`);

const builtIn = window.BloxPresets.getBuiltInGames();
if (builtIn.some(g => g.id === 'builtin_baseplate' || /baseplate/i.test(g.title))) {
  throw new Error('Baseplate must NOT be listed in public Discover games!');
}
console.log(`✓ Discover catalog check passed: Baseplate deleted (${builtIn.length} starter experience: ${builtIn[0].title})!`);

if (window.BloxAvatar.DEFAULT_AVATAR.rigType !== 'R6') throw new Error('Default avatar must be R6!');
if (window.BloxAvatar.SHOP_CATALOG.some(it => it.price !== 0)) throw new Error('All catalog items must be 100% Free (price: 0)!');
console.log(`✓ Pure R6 & 100% Free 2008 Catalog check passed (${window.BloxAvatar.SHOP_CATALOG.length} free items)!`);

// 3. Verify MainForm.cs exact Window Titles ("LahmacunBlox" & "LahmacunStudio")
const csSrc = fs.readFileSync(path.join(root, 'src', 'BloxVerseHost', 'MainForm.cs'), 'utf8');
if (!csSrc.includes('Text = "LahmacunStudio"') || !csSrc.includes('Text = "LahmacunBlox"')) {
  throw new Error('MainForm.cs must set exact window titles LahmacunBlox and LahmacunStudio!');
}
console.log('✓ Native .EXE Window Titles verified: "LahmacunBlox" and "LahmacunStudio"!');

// 4. Verify Live Backend Auth (Gekdake / Banana 2015), Free Market & Per-Game Isolated Chat
(async () => {
  const env = Object.assign({}, process.env, { PORT: '4799' });
  const srv = spawn(process.execPath, [path.join(root, 'server', 'server.js')], { env, stdio: 'pipe' });
  await new Promise(r => setTimeout(r, 1300));

  try {
    const badRes = await fetch('http://localhost:4799/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'Gekdake', password: 'wrongpassword' })
    });
    if (badRes.status !== 401) throw new Error('Security check failed: Gekdake accepted wrong password!');

    const okRes = await fetch('http://localhost:4799/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'Gekdake', password: 'Banana 2015' })
    });
    const okData = await okRes.json();
    if (!okData.ok || !okData.user.badges.includes('FOUNDER') || okData.user.role !== 'admin') {
      throw new Error('Founder login check failed!');
    }
    console.log('✓ Security check passed: Gekdake protected by "Banana 2015"!');

    // Verify Per-Game Scoped Chat over WebSocket (messages in game_alpha MUST NOT leak into game_beta!)
    await new Promise((resolve, reject) => {
      const ws = new WebSocket('ws://localhost:4799/ws');
      const uniq = 'Selam_' + Date.now();
      let step = 0;

      ws.addEventListener('open', () => ws.send(JSON.stringify({ type: 'auth', token: okData.token })));
      ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(String(ev.data));
        if (msg.type === 'auth_ok') {
          ws.send(JSON.stringify({ type: 'join_room', gameId: 'game_alpha' }));
        } else if (msg.type === 'room_joined' && step === 0) {
          step = 1;
          ws.send(JSON.stringify({ type: 'chat', text: uniq, clientId: 'cid_test_1' }));
        } else if (msg.type === 'room_chat' && step === 1) {
          if (msg.clientId !== 'cid_test_1' || msg.gameId !== 'game_alpha') {
            reject(new Error('room_chat missing clientId or gameId!'));
            return;
          }
          step = 2;
          ws.send(JSON.stringify({ type: 'join_room', gameId: 'game_beta' }));
        } else if (msg.type === 'room_joined' && step === 2) {
          const leaked = (msg.recentChats || []).some(c => c.text === uniq);
          if (leaked) {
            reject(new Error('Chat message from game_alpha leaked into game_beta!'));
            return;
          }
          ws.close();
          resolve();
        }
      });
      ws.addEventListener('error', (err) => reject(err));
      setTimeout(() => reject(new Error('WS per-game chat test timed out')), 4500);
    });
    console.log('✓ Per-game chat isolation & clientId deduplication verified on live server!');
  } finally {
    srv.kill();
  }
})();
