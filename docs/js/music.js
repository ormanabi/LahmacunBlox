// LahmacunBlox Jukebox: Composed Sweden-style Calm Ambient Piano + Classic 2007-2008 Retro Blox Soundtracks + User MP3/OGG/WAV Files
(function () {
  const LS_KEY = 'lahmacunblox_music';
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // Rich composed note-sequenced soundtracks (8 eighth-note steps per bar)
  // Each bar: { bass: [midi,...], pad: [midi,...], notes: [[step, midi, durSteps, vel], ...] }
  const BUILTIN = [
    {
      id: 'sweden_calm',
      name: '🎹 Sweden — Calm Ambient Piano',
      voice: 'felt_piano',
      bpm: 64,
      bars: [
        // Bar 1: Fmaj7 warm low voicing
        { bass: 41, pad: [53, 57, 60, 64], notes: [[0, 65, 4, 0.16], [2, 69, 3, 0.13], [4, 72, 4, 0.18], [6, 69, 2, 0.11]] },
        // Bar 2: Am7 tender response
        { bass: 45, pad: [57, 60, 64, 67], notes: [[0, 76, 5, 0.19], [3, 74, 2, 0.14], [5, 72, 3, 0.15]] },
        // Bar 3: Gadd9 open horizon
        { bass: 43, pad: [55, 59, 62, 69], notes: [[0, 71, 4, 0.17], [2, 67, 3, 0.12], [4, 74, 4, 0.18]] },
        // Bar 4: Cmaj7 -> Dm9 breath
        { bass: 48, pad: [55, 60, 64, 71], notes: [[0, 72, 6, 0.18], [5, 69, 3, 0.13]] },
        // Bar 5: Fmaj9 high bell-like piano motif
        { bass: 41, pad: [53, 57, 64, 67], notes: [[0, 76, 3, 0.18], [2, 79, 3, 0.20], [5, 81, 3, 0.21]] },
        // Bar 6: Am9 descending nostalgia
        { bass: 45, pad: [57, 60, 64, 71], notes: [[0, 79, 4, 0.19], [3, 76, 2, 0.15], [5, 72, 3, 0.16]] },
        // Bar 7: Dm7 warm suspension
        { bass: 38, pad: [50, 57, 60, 65], notes: [[0, 74, 4, 0.17], [3, 72, 2, 0.14], [5, 69, 3, 0.14]] },
        // Bar 8: G6 gentle resolution
        { bass: 43, pad: [55, 59, 64, 67], notes: [[0, 67, 6, 0.16], [6, 64, 2, 0.11]] }
      ]
    },
    {
      id: 'classic_strategy',
      name: '⚔️ Classic 2007 Brickbattle March (Retro Blox)',
      voice: 'retro_synth',
      bpm: 126,
      bars: [
        { bass: 45, pad: [57, 60, 64], notes: [[0, 69, 2, 0.18], [2, 72, 2, 0.18], [4, 76, 2, 0.20], [6, 72, 1, 0.16], [7, 74, 1, 0.17]] },
        { bass: 41, pad: [53, 57, 60], notes: [[0, 76, 3, 0.21], [3, 74, 1, 0.16], [4, 72, 2, 0.18], [6, 69, 2, 0.16]] },
        { bass: 48, pad: [55, 60, 64], notes: [[0, 72, 2, 0.18], [2, 76, 2, 0.19], [4, 79, 2, 0.21], [6, 76, 2, 0.17]] },
        { bass: 43, pad: [55, 59, 62], notes: [[0, 74, 4, 0.20], [4, 71, 2, 0.17], [6, 67, 2, 0.16]] }
      ]
    },
    {
      id: 'wind_fjords',
      name: '🌬️ Wind of Sky Islands (2008 Obby Flute & Harp)',
      voice: 'flute_harp',
      bpm: 84,
      bars: [
        { bass: 40, pad: [52, 59, 64], notes: [[0, 64, 1, 0.12], [1, 67, 1, 0.12], [2, 71, 2, 0.18], [4, 76, 4, 0.20]] },
        { bass: 48, pad: [55, 60, 67], notes: [[0, 79, 3, 0.20], [3, 78, 1, 0.15], [4, 76, 2, 0.18], [6, 71, 2, 0.15]] },
        { bass: 43, pad: [55, 59, 62], notes: [[0, 74, 3, 0.19], [3, 71, 1, 0.14], [4, 67, 4, 0.17]] },
        { bass: 45, pad: [57, 61, 64], notes: [[0, 69, 4, 0.18], [4, 71, 2, 0.16], [6, 67, 2, 0.14]] }
      ]
    },
    {
      id: 'bloxtopia_day',
      name: '🏰 Happy Day in Lahmacuntopia (Classic Chiptune)',
      voice: 'chiptune',
      bpm: 116,
      bars: [
        { bass: 48, pad: [60, 64, 67], notes: [[0, 72, 2, 0.16], [2, 76, 2, 0.16], [4, 79, 2, 0.18], [6, 84, 2, 0.19]] },
        { bass: 53, pad: [60, 65, 69], notes: [[0, 81, 2, 0.18], [2, 79, 2, 0.16], [4, 76, 2, 0.16], [6, 72, 2, 0.15]] },
        { bass: 55, pad: [59, 62, 67], notes: [[0, 74, 2, 0.17], [2, 77, 2, 0.17], [4, 79, 2, 0.18], [6, 74, 2, 0.15]] },
        { bass: 48, pad: [60, 64, 67], notes: [[0, 72, 6, 0.18], [6, 67, 2, 0.14]] }
      ]
    }
  ];

  const state = { on: true, vol: 42, trackId: 'sweden_calm' };
  try {
    const saved = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
    Object.assign(state, saved);
    if (!BUILTIN.some(b => b.id === state.trackId) && !String(state.trackId).startsWith('u_')) {
      state.trackId = 'sweden_calm';
    }
  } catch (_) {}
  const save = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (_) {} };

  let userTracks = [];
  let current = null;
  let playing = false;
  let audioEl = null;
  let timer = null, nextStepTime = 0, stepIdx = 0, bar = 0;
  let bus = null, wet = null;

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
      userTracks = await new Promise((res) => {
        const r = d.transaction('tracks').objectStore('tracks').getAll();
        r.onsuccess = () => res(r.result || []);
        r.onerror = () => res([]);
      });
    } catch (_) { userTracks = []; }
  }
  async function putUser(t) { try { const d = await db(); d.transaction('tracks', 'readwrite').objectStore('tracks').put(t); } catch (_) {} }
  async function delUser(id) { try { const d = await db(); d.transaction('tracks', 'readwrite').objectStore('tracks').delete(id); } catch (_) {} }

  const all = () => [...BUILTIN, ...userTracks.map(t => ({ id: t.id, name: t.name, user: true, blob: t.blob }))];

  function ensureBus() {
    window.SFX?.init();
    const ctx = window.SFX?.ctx;
    if (!ctx) return null;
    if (!bus) {
      bus = ctx.createGain();
      bus.gain.value = state.vol / 100;
      const conv = ctx.createConvolver();
      const len = Math.floor(ctx.sampleRate * 3.0);
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = ir.getChannelData(c);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
      }
      conv.buffer = ir;
      wet = ctx.createGain();
      wet.gain.value = 0.45;
      bus.connect(window.SFX.masterGain);
      bus.connect(conv);
      conv.connect(wet);
      wet.connect(window.SFX.masterGain);
    }
    return ctx;
  }

  function playVoice(ctx, voice, midi, t, dur, vel) {
    const f = mtof(midi);
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';

    if (voice === 'retro_synth' || voice === 'chiptune') {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel * 0.75, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, t + dur + 0.08);
      lp.frequency.value = voice === 'chiptune' ? 3600 : 2800;
      const o1 = ctx.createOscillator();
      o1.type = voice === 'chiptune' ? 'square' : 'sawtooth';
      o1.frequency.setValueAtTime(f, t);
      o1.connect(g); g.connect(lp); lp.connect(bus);
      o1.start(t); o1.stop(t + dur + 0.12);
    } else if (voice === 'flute_harp') {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel, t + 0.045);
      g.gain.exponentialRampToValueAtTime(0.0004, t + dur + 0.55);
      lp.frequency.value = 2600;
      const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.setValueAtTime(f, t);
      const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.setValueAtTime(f * 2, t);
      const g2 = ctx.createGain(); g2.gain.value = 0.14;
      o1.connect(g); o2.connect(g2); g2.connect(g);
      g.connect(lp); lp.connect(bus);
      o1.start(t); o2.start(t); o1.stop(t + dur + 0.6); o2.stop(t + dur + 0.6);
    } else {
      // Warm Acoustic Felt Piano (Sweden ambient voice)
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel, t + 0.018);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0006, vel * 0.36), t + Math.min(dur * 0.55, 1.3));
      g.gain.exponentialRampToValueAtTime(0.0003, t + dur + 1.25);
      lp.frequency.value = 1750 + vel * 4200;
      const o1 = ctx.createOscillator(); o1.type = 'triangle'; o1.frequency.setValueAtTime(f, t);
      const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.setValueAtTime(f * 2, t);
      const o3 = ctx.createOscillator(); o3.type = 'sine'; o3.frequency.setValueAtTime(f * 0.999, t);
      const g2 = ctx.createGain(); g2.gain.value = 0.18;
      const g3 = ctx.createGain(); g3.gain.value = 0.45;
      o1.connect(g); o2.connect(g2); g2.connect(g); o3.connect(g3); g3.connect(g);
      g.connect(lp); lp.connect(bus);
      o1.start(t); o2.start(t); o3.start(t);
      o1.stop(t + dur + 1.3); o2.stop(t + dur + 1.3); o3.stop(t + dur + 1.3);
    }
  }

  function scheduleStep(ctx, tr, t, step, barNo) {
    const stepDur = 60 / tr.bpm / 2;
    const bData = tr.bars[barNo % tr.bars.length];
    const voice = tr.voice || 'felt_piano';

    if (step === 0 && bData.bass) {
      playVoice(ctx, voice === 'retro_synth' ? 'retro_synth' : 'felt_piano', bData.bass, t, stepDur * 7.2, 0.16);
    }
    if (step === 0 && Array.isArray(bData.pad)) {
      bData.pad.forEach((m, idx) => {
        playVoice(ctx, 'felt_piano', m, t + idx * 0.035, stepDur * 6.8, 0.065);
      });
    }
    if (voice === 'retro_synth' && step === 4 && bData.bass) {
      playVoice(ctx, 'retro_synth', bData.bass + 12, t, stepDur * 3, 0.12);
    }
    for (const [nStep, midi, durSteps, vel] of (bData.notes || [])) {
      if (nStep === step) {
        playVoice(ctx, voice, midi, t, stepDur * durSteps, vel);
      }
    }
  }

  function startProcedural(tr) {
    const ctx = ensureBus();
    if (!ctx) return false;
    stopProcedural();
    stepIdx = 0; bar = 0; nextStepTime = ctx.currentTime + 0.12;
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

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function refresh() {
    const activeTrack = current || all().find(t => t.id === state.trackId) || BUILTIN[0];
    document.querySelectorAll('.jukebox-track-pill').forEach(el => {
      el.textContent = (playing ? '🎵 ' : '⏸ ') + activeTrack.name;
    });
    const list = $('music-list');
    if (!list) return;
    const T = (k) => window.I18N ? window.I18N.t(k) : k;
    $('music-now').textContent = (playing ? '♪ ' : '⏸ ') + activeTrack.name;
    $('music-toggle').textContent = playing ? '⏸' : '▶';
    $('music-vol').value = state.vol; $('music-vol-lbl').textContent = state.vol + '%';
    list.innerHTML = all().map(t => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px;background:var(--gb-card);border:1px solid var(--gb-border);${t.id === state.trackId ? 'outline:2px solid var(--gb-primary);' : ''}">
        <span style="font-weight:700;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t.user ? '📁' : ''} ${esc(t.name)}</span>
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
