// Jukebox: original procedural ambient piano tracks + your own audio files (stored on this device in IndexedDB).
(function () {
  const LS_KEY = 'lahmacunblox_music';
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // chord: [rootSemitoneOffset, [tones]]
  const BUILTIN = [
    { id: 'b_soft', name: 'Soft Studs (calm piano)', bpm: 62, root: 60, scale: [0, 2, 4, 7, 9], prog: [[0, [0, 4, 7, 11]], [9, [0, 3, 7, 10]], [5, [0, 4, 7, 11]], [7, [0, 4, 7, 9]]], melody: 0.34, seed: 11 },
    { id: 'b_night', name: 'Night Plains (slow)', bpm: 54, root: 57, scale: [0, 3, 5, 7, 10], prog: [[0, [0, 3, 7, 10]], [8, [0, 4, 7, 11]], [3, [0, 4, 7, 11]], [10, [0, 4, 7, 10]]], melody: 0.26, seed: 29 },
    { id: 'b_sunny', name: 'Sunny Baseplate (bright)', bpm: 92, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], prog: [[0, [0, 4, 7]], [7, [0, 4, 7]], [9, [0, 3, 7]], [5, [0, 4, 7]]], melody: 0.5, seed: 53 }
  ];

  const state = { on: true, vol: 35, trackId: 'b_soft' };
  try { Object.assign(state, JSON.parse(localStorage.getItem(LS_KEY) || '{}')); } catch (_) {}
  const save = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (_) {} };

  let userTracks = [];       // {id, name, blob}
  let current = null;        // track object being played
  let playing = false;
  let audioEl = null;
  let timer = null, nextStepTime = 0, stepIdx = 0, bar = 0;
  let bus = null, wet = null;

  // ---------- IndexedDB ----------
  function db() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('lahmacun_music', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('tracks', { keyPath: 'id' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function loadUser() {
    try {
      const d = await db();
      userTracks = await new Promise((res) => { const r = d.transaction('tracks').objectStore('tracks').getAll(); r.onsuccess = () => res(r.result || []); r.onerror = () => res([]); });
    } catch (_) { userTracks = []; }
  }
  async function putUser(t) { try { const d = await db(); d.transaction('tracks', 'readwrite').objectStore('tracks').put(t); } catch (_) {} }
  async function delUser(id) { try { const d = await db(); d.transaction('tracks', 'readwrite').objectStore('tracks').delete(id); } catch (_) {} }

  const all = () => [...BUILTIN, ...userTracks.map(t => ({ id: t.id, name: t.name, user: true, blob: t.blob }))];

  // ---------- Procedural synth ----------
  function ensureBus() {
    window.SFX?.init();
    const ctx = window.SFX?.ctx;
    if (!ctx) return null;
    if (!bus) {
      bus = ctx.createGain();
      bus.gain.value = state.vol / 100;
      const conv = ctx.createConvolver();
      const len = Math.floor(ctx.sampleRate * 2.6);
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      conv.buffer = ir;
      wet = ctx.createGain(); wet.gain.value = 0.38;
      bus.connect(window.SFX.masterGain);
      bus.connect(conv); conv.connect(wet); wet.connect(window.SFX.masterGain);
    }
    return ctx;
  }

  function piano(ctx, midi, t, dur, vel) {
    const f = mtof(midi);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel, t + 0.012);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0005, vel * 0.32), t + Math.min(dur * 0.5, 1.2));
    g.gain.exponentialRampToValueAtTime(0.0003, t + dur + 0.9);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400 + vel * 6000;
    const o1 = ctx.createOscillator(); o1.type = 'triangle'; o1.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2;
    const g2 = ctx.createGain(); g2.gain.value = 0.22;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(lp); lp.connect(bus);
    o1.start(t); o2.start(t); o1.stop(t + dur + 1); o2.stop(t + dur + 1);
  }

  function scheduleStep(ctx, tr, t, step, barNo) {
    const stepDur = 60 / tr.bpm / 2;
    const chord = tr.prog[barNo % tr.prog.length];
    const base = tr.root + chord[0];
    const tones = chord[1];
    const r = rng(tr.seed * 1000 + (barNo % 8) * 37 + step * 11);
    if (step === 0) piano(ctx, base - 12, t, stepDur * 7, 0.2);
    if (step === 4 && tr.bpm > 80) piano(ctx, base - 12 + tones[2], t, stepDur * 3, 0.12);
    const arp = [0, 1, 2, 3, 2, 1, 2, 1];
    if (step % 2 === 0 || tr.bpm > 80) piano(ctx, base + 12 + tones[arp[step] % tones.length], t, stepDur * 3, 0.07 + (step === 0 ? 0.04 : 0));
    if (r() < tr.melody) {
      const sc = tr.scale;
      const idx = Math.floor(r() * sc.length);
      const oct = r() < 0.25 ? 36 : 24;
      piano(ctx, tr.root + oct + sc[idx], t + (r() < 0.3 ? stepDur * 0.5 : 0), stepDur * (2 + Math.floor(r() * 3)), 0.15);
    }
  }

  function startProcedural(tr) {
    const ctx = ensureBus();
    if (!ctx) return false;
    stopProcedural();
    stepIdx = 0; bar = 0; nextStepTime = ctx.currentTime + 0.15;
    timer = setInterval(() => {
      const stepDur = 60 / tr.bpm / 2;
      while (nextStepTime < ctx.currentTime + 0.5) {
        scheduleStep(ctx, tr, nextStepTime, stepIdx, bar);
        nextStepTime += stepDur;
        stepIdx++;
        if (stepIdx >= 8) { stepIdx = 0; bar++; }
      }
    }, 90);
    return true;
  }
  function stopProcedural() { if (timer) { clearInterval(timer); timer = null; } }

  // ---------- Transport ----------
  function stopAll() {
    stopProcedural();
    if (audioEl) { audioEl.onended = null; audioEl.pause(); try { URL.revokeObjectURL(audioEl.src); } catch (_) {} audioEl = null; }
    playing = false;
  }

  function play(id) {
    const list = all();
    const tr = list.find(t => t.id === (id || state.trackId)) || list[0];
    stopAll();
    current = tr; state.trackId = tr.id; state.on = true; save();
    if (tr.user) {
      audioEl = new Audio(URL.createObjectURL(tr.blob));
      audioEl.volume = state.vol / 100;
      audioEl.onended = () => step(1);
      audioEl.play().then(() => { playing = true; refresh(); }).catch(() => { playing = false; refresh(); });
      playing = true;
    } else {
      playing = startProcedural(tr);
    }
    refresh();
  }
  function pause() { stopAll(); state.on = false; save(); refresh(); }
  function toggle() { if (playing) pause(); else play(); }
  function step(dir) {
    const list = all();
    const i = Math.max(0, list.findIndex(t => t.id === state.trackId));
    play(list[(i + dir + list.length) % list.length].id);
  }
  function setVolume(v) {
    state.vol = Math.max(0, Math.min(100, v)); save();
    if (bus) bus.gain.value = state.vol / 100;
    if (audioEl) audioEl.volume = state.vol / 100;
    refresh();
  }
  async function addFiles(files) {
    for (const f of files) {
      if (!f.type.startsWith('audio/') && !/\.(mp3|ogg|wav|m4a|flac|aac|opus)$/i.test(f.name)) continue;
      const t = { id: 'u_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), name: f.name.replace(/\.[^.]+$/, ''), blob: f };
      userTracks.push(t);
      await putUser(t);
    }
    refresh();
  }
  async function removeUser(id) {
    if (state.trackId === id) { stopAll(); state.trackId = BUILTIN[0].id; }
    userTracks = userTracks.filter(t => t.id !== id);
    await delUser(id); save(); refresh();
  }

  // ---------- UI ----------
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function refresh() {
    const list = $('music-list');
    if (!list) return;
    const T = (k) => window.I18N ? window.I18N.t(k) : k;
    $('music-now').textContent = (playing ? '♪ ' : '⏸ ') + (current ? current.name : (all().find(t => t.id === state.trackId) || BUILTIN[0]).name);
    $('music-toggle').textContent = playing ? '⏸' : '▶';
    $('music-vol').value = state.vol; $('music-vol-lbl').textContent = state.vol + '%';
    list.innerHTML = all().map(t => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px;background:var(--gb-card);border:1px solid var(--gb-border);${t.id === state.trackId ? 'outline:2px solid var(--gb-primary);' : ''}">
        <span style="font-weight:700;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t.user ? '📁' : '🎼'} ${esc(t.name)}</span>
        <span style="display:flex;gap:5px"><button class="btn" data-mplay="${t.id}" style="padding:4px 9px">▶</button>${t.user ? `<button class="btn btn-danger" data-mdel="${t.id}" style="padding:4px 9px">🗑</button>` : ''}</span>
      </div>`).join('') || `<div>${T('music_empty')}</div>`;
    list.querySelectorAll('[data-mplay]').forEach(b => b.onclick = () => play(b.getAttribute('data-mplay')));
    list.querySelectorAll('[data-mdel]').forEach(b => b.onclick = () => removeUser(b.getAttribute('data-mdel')));
    document.querySelectorAll('[data-open-music]').forEach(b => b.classList.toggle('music-active', playing));
  }

  function bindUi() {
    document.querySelectorAll('[data-open-music]').forEach(b => b.addEventListener('click', () => { window.SFX?.init(); $('music-modal')?.classList.remove('hidden'); refresh(); }));
    $('music-close')?.addEventListener('click', () => $('music-modal')?.classList.add('hidden'));
    $('music-modal')?.addEventListener('mousedown', (e) => { if (e.target.id === 'music-modal') $('music-modal').classList.add('hidden'); });
    window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && !$('music-modal')?.classList.contains('hidden')) { e.stopPropagation(); $('music-modal').classList.add('hidden'); } }, true);
    $('music-toggle')?.addEventListener('click', toggle);
    $('music-next')?.addEventListener('click', () => step(1));
    $('music-prev')?.addEventListener('click', () => step(-1));
    $('music-vol')?.addEventListener('input', (e) => setVolume(parseInt(e.target.value, 10) || 0));
    $('music-add')?.addEventListener('click', () => $('music-file')?.click());
    $('music-file')?.addEventListener('change', async (e) => { await addFiles(Array.from(e.target.files || [])); e.target.value = ''; });
  }

  async function init() {
    await loadUser();
    bindUi();
    refresh();
    const start = () => { if (state.on !== false && !playing) play(state.trackId); };
    window.addEventListener('pointerdown', start, { once: true });
    window.addEventListener('keydown', start, { once: true });
  }

  window.Jukebox = { play, pause, toggle, next: () => step(1), prev: () => step(-1), setVolume, refresh, isPlaying: () => playing };
  window.addEventListener('DOMContentLoaded', init);
})();
