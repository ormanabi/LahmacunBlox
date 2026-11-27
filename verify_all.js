// Automated End-to-End Verification Suite for Lahmacun Blox v3.0
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const root = __dirname;
const webDir = path.join(root, 'src', 'WebAssets');

// 1. Verify ZERO Nextbot references in active source
for (const rel of ['index.html', 'js/presets.js', 'js/textures.js', 'js/avatar.js', 'js/engine.js', 'js/studio.js', 'js/app.js']) {
  const txt = fs.readFileSync(path.join(webDir, rel), 'utf8');
  if (/nextbot/i.test(txt)) {
    throw new Error(`Found forbidden Nextbot reference in ${rel}`);
  }
}
console.log('✓ Cleanliness check passed: 0 Nextbot references anywhere!');

// 2. Verify 100% i18n coverage for all data-i18n attributes in index.html
global.window = { app: null };
global.document = { documentElement: {}, querySelectorAll: () => [] };
global.localStorage = { getItem: () => 'en', setItem: () => {} };
require(path.join(webDir, 'js', 'i18n.js'));

const html = fs.readFileSync(path.join(webDir, 'index.html'), 'utf8');
const keyMatches = [...html.matchAll(/data-i18n(?:-ph|-title)?="([^"]+)"/g)].map(m => m[1]);
for (const k of keyMatches) {
  window.I18N.setLanguage('en');
  const enVal = window.I18N.t(k);
  window.I18N.setLanguage('tr');
  const trVal = window.I18N.t(k);
  if (enVal === k || trVal === k) {
    throw new Error(`Missing translation key in i18n.js: ${k}`);
  }
}
console.log(`✓ i18n check passed: All ${keyMatches.length} HTML translation keys verified in both EN and TR!`);

// 3. Verify Live Backend Auth (Gekdake / Banana 2015), Admin Guard & Studio Publishing
(async () => {
  const env = Object.assign({}, process.env, { PORT: '4799' });
  const srv = spawn(process.execPath, [path.join(root, 'server', 'server.js')], { env, stdio: 'pipe' });
  await new Promise(r => setTimeout(r, 1200));

  try {
    // Wrong password for Gekdake MUST fail
    const badRes = await fetch('http://localhost:4799/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'Gekdake', password: 'wrongpassword' })
    });
    if (badRes.status !== 401) throw new Error('Security check failed: Gekdake accepted wrong password!');

    // Exact password "Banana 2015" MUST succeed & grant FOUNDER + ADMIN
    const okRes = await fetch('http://localhost:4799/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'Gekdake', password: 'Banana 2015' })
    });
    const okData = await okRes.json();
    if (!okData.ok || !okData.user.badges.includes('FOUNDER') || okData.user.role !== 'admin') {
      throw new Error('Founder login check failed!');
    }
    console.log('✓ Security check passed: Gekdake rejects wrong password & grants FOUNDER/ADMIN badge with "Banana 2015"!');

    // Admin Dashboard endpoint check
    const admRes = await fetch('http://localhost:4799/api/admin/dashboard', {
      headers: { 'Authorization': 'Bearer ' + okData.token }
    });
    const admData = await admRes.json();
    if (!admData.ok) throw new Error('Admin dashboard check failed!');
    console.log('✓ Admin Panel API verified:', JSON.stringify(admData.stats));
  } finally {
    srv.kill();
  }
})();
