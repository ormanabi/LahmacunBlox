// Automated End-to-End Verification Suite for LahmacunBlox & LahmacunStudio v5.0.0
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const WebSocket = globalThis.WebSocket;

const root = __dirname;
const webDir = path.join(root, 'src', 'WebAssets');

// 1. Verify Cleanliness, Zero Deprecated Gemini Models, Zero Nextbot & Zero VR
for (const rel of [
  'index.html', 'css/styles.css', 'js/i18n.js', 'js/online.js', 'js/auth.js',
  'js/presets.js', 'js/textures.js', 'js/avatar.js', 'js/engine.js', 'js/studio.js', 'js/app.js'
]) {
  const txt = fs.readFileSync(path.join(webDir, rel), 'utf8');
  if (/nextbot/i.test(txt)) throw new Error(`Forbidden Nextbot reference in ${rel}`);
  if (/vr-stereo-overlay|set_vr_stereo|vr_btn/i.test(txt)) throw new Error(`Forbidden VR leftover in ${rel}`);
  if (/gemini-(?:1\.5|2\.0|2\.5)/i.test(txt)) throw new Error(`Forbidden deprecated Gemini model in ${rel}`);
}
const srvSrc = fs.readFileSync(path.join(root, 'server', 'server.js'), 'utf8');
if (/gemini-(?:1\.5|2\.0|2\.5)/i.test(srvSrc)) throw new Error('Forbidden deprecated Gemini model in server.js');
if (!srvSrc.includes('gemini-4-hydrogen')) throw new Error('server.js must support gemini-4-hydrogen');
console.log('✓ Cleanliness & Gemini 4 model check passed (0 Nextbot, 0 VR, gemini-4-hydrogen verified)!');

// 2. Verify Modern Left-Rail UI, Friends Carousel, Only Tutorial Built-In, Pure R6 & 100% Free Catalog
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
if (!html.includes('app-left-rail') || !html.includes('home-friends-strip') || !html.includes('roblox-tiles-grid')) {
  throw new Error('index.html must implement the Image 2 Left Rail + Friends Carousel + Square Game Tiles layout!');
}
if (!html.includes('js/online.js') || !html.includes('gemini-4-hydrogen')) {
  throw new Error('index.html must load online.js and include Gemini 4 Studio selector!');
}

const keyMatches = [...html.matchAll(/data-i18n(?:-ph|-title)?="([^"]+)"/g)].map(m => m[1]);
for (const k of keyMatches) {
  const trVal = window.I18N.t(k);
  if (trVal === k) throw new Error(`Missing Turkish translation key in i18n.js: ${k}`);
}
console.log(`✓ Turkish localization & Modern App Layout check passed (${keyMatches.length} HTML keys translated)!`);

const builtIn = window.BloxPresets.getBuiltInGames();
if (builtIn.length !== 1 || builtIn[0].id !== 'builtin_tutorial') {
  throw new Error(`Expected ONLY builtin_tutorial as built-in game, found: ${builtIn.map(g => g.id).join(', ')}`);
}
console.log(`✓ Built-in game catalog check passed: ONLY "${window.I18N.t(builtIn[0].titleKey)}" (${builtIn[0].id})!`);

if (window.BloxAvatar.DEFAULT_AVATAR.rigType !== 'R6') throw new Error('Default avatar must be R6!');
if (window.BloxAvatar.SHOP_CATALOG.some(it => it.price !== 0)) throw new Error('All catalog items must be 100% Free (price: 0)!');
console.log(`✓ Pure R6 & 100% Free 2008 Catalog check passed (${window.BloxAvatar.SHOP_CATALOG.length} free items)!`);

// 3. Verify MainForm.cs Security, DPI Fit & Exact Window Titles
const csSrc = fs.readFileSync(path.join(root, 'src', 'BloxVerseHost', 'MainForm.cs'), 'utf8');
if (!csSrc.includes('Text = "LahmacunStudio"') || !csSrc.includes('Text = "LahmacunBlox"')) {
  throw new Error('MainForm.cs must set exact window titles LahmacunBlox and LahmacunStudio!');
}
if (!csSrc.includes('AutoScaleMode.Dpi') || !csSrc.includes('https://bloxverse.local/') || !csSrc.includes('Path.GetFullPath')) {
  throw new Error('MainForm.cs missing DPI scaling or WebView2 origin / path traversal containment checks!');
}
const engSrc = fs.readFileSync(path.join(webDir, 'js', 'engine.js'), 'utf8');
if (!engSrc.includes('localStorage') || !engSrc.includes('Güvenlik duvarı: İzin verilmeyen erişim engellendi.')) {
  throw new Error('engine.js missing LahmacunScript VM sandbox hardening!');
}
console.log('✓ Native .EXE Window Titles, DPI Fit, Origin/Path Containment & Script VM Sandbox verified!');

// 4. Verify Live Backend v5.0.0: Security Headers, Founder Auth, Online Friends & ZERO Double-Chat Echo
(async () => {
  const env = Object.assign({}, process.env, { PORT: '4799' });
  const srv = spawn(process.execPath, [path.join(root, 'server', 'server.js')], { env, stdio: 'pipe' });
  await new Promise(r => setTimeout(r, 1400));

  try {
    const healthRes = await fetch('http://localhost:4799/api/health');
    if (healthRes.headers.get('x-content-type-options') !== 'nosniff' || healthRes.headers.get('x-frame-options') !== 'DENY') {
      throw new Error('Missing HTTP security headers on server.js!');
    }
    const health = await healthRes.json();
    if (!health.ok || health.version !== '5.0.0') {
      throw new Error(`Unexpected server health version: ${JSON.stringify(health)}`);
    }
    console.log('✓ Server v5.0.0 health & HTTP security headers verified!');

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

    // Create/login peer user for friend + dual-WS chat verification
    const peerName = 'Oyuncu_' + (Date.now() % 100000);
    const peerRes = await fetch('http://localhost:4799/api/auth/signup', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: peerName, password: 'PeerPass123' })
    });
    const peerData = await peerRes.json();
    if (!peerData.ok) throw new Error('Peer signup failed!');

    // Verify Friend Request by Username & Accept Flow
    const reqFr = await fetch('http://localhost:4799/api/social/friend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + okData.token },
      body: JSON.stringify({ action: 'request', targetUsername: peerName })
    }).then(r => r.json());
    if (!reqFr.ok) throw new Error('Friend request by username failed!');

    const accFr = await fetch('http://localhost:4799/api/social/friend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + peerData.token },
      body: JSON.stringify({ action: 'accept', targetUsername: 'Gekdake' })
    }).then(r => r.json());
    if (!accFr.ok) throw new Error('Friend accept failed!');
    console.log('✓ Online Friend Request & Accept by username verified!');

    // Verify Dual-Client WebSocket Chat:
    // 1) Sender NEVER receives room_chat echo of its own message (0 duplicate chat!)
    // 2) Peer in game_alpha receives room_chat EXACTLY ONCE
    // 3) Switching to game_beta has 0 leaked messages from game_alpha
    await new Promise((resolve, reject) => {
      const wsSender = new WebSocket('ws://localhost:4799/ws');
      const wsPeer = new WebSocket('ws://localhost:4799/ws');
      const uniq = 'TekMesaj_' + Date.now();
      let senderEchoCount = 0;
      let peerRecvCount = 0;
      let senderJoined = false;
      let peerJoined = false;

      const trySendChat = () => {
        if (senderJoined && peerJoined) {
          wsSender.send(JSON.stringify({ type: 'chat', text: uniq, clientId: 'cid_v5_1' }));
        }
      };

      wsSender.addEventListener('open', () => wsSender.send(JSON.stringify({ type: 'auth', token: okData.token })));
      wsPeer.addEventListener('open', () => wsPeer.send(JSON.stringify({ type: 'auth', token: peerData.token })));

      wsSender.addEventListener('message', (ev) => {
        const msg = JSON.parse(String(ev.data));
        if (msg.type === 'auth_ok') {
          wsSender.send(JSON.stringify({ type: 'join_room', gameId: 'game_alpha' }));
        } else if (msg.type === 'room_joined') {
          senderJoined = true;
          trySendChat();
        } else if (msg.type === 'room_chat' && msg.text === uniq) {
          senderEchoCount++;
        }
      });

      wsPeer.addEventListener('message', (ev) => {
        const msg = JSON.parse(String(ev.data));
        if (msg.type === 'auth_ok') {
          wsPeer.send(JSON.stringify({ type: 'join_room', gameId: 'game_alpha' }));
        } else if (msg.type === 'room_joined' && !peerJoined) {
          peerJoined = true;
          trySendChat();
        } else if (msg.type === 'room_chat' && msg.text === uniq) {
          peerRecvCount++;
          if (msg.clientId !== 'cid_v5_1' || msg.gameId !== 'game_alpha') {
            reject(new Error('room_chat missing clientId or gameId!'));
            return;
          }
          // Wait briefly to confirm zero duplicate or self-echo packets arrive, then test game_beta isolation
          setTimeout(() => {
            if (senderEchoCount !== 0) {
              reject(new Error(`DOUBLE CHAT BUG: Sender received ${senderEchoCount} self-echoes!`));
              return;
            }
            if (peerRecvCount !== 1) {
              reject(new Error(`Peer received message ${peerRecvCount} times instead of 1!`));
              return;
            }
            wsPeer.send(JSON.stringify({ type: 'join_room', gameId: 'game_beta' }));
          }, 250);
        } else if (msg.type === 'room_joined' && peerJoined && msg.gameId === 'game_beta') {
          const leaked = (msg.recentChats || []).some(c => c.text === uniq);
          if (leaked) {
            reject(new Error('Chat message from game_alpha leaked into game_beta!'));
            return;
          }
          wsSender.close();
          wsPeer.close();
          resolve();
        }
      });

      wsSender.addEventListener('error', reject);
      wsPeer.addEventListener('error', reject);
      setTimeout(() => reject(new Error('Dual-WS chat verification timed out')), 5500);
    });
    console.log('✓ ZERO Double-Chat (0 self-echoes, 1 peer delivery) & Per-Game Chat Isolation verified!');
  } finally {
    srv.kill();
  }
})();
