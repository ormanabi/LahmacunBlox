// LahmacunBlox Background Music Controller
// Plays https://youtu.be/pNUK0UA921E ("Stealth Pilot - Happy Day in ROBLOXia") on loop with 1-click ON/OFF toggle + offline synth fallback!
(function () {
  const YT_VIDEO_ID = 'pNUK0UA921E';
  const LS_KEY = 'lahmacunblox_bgm_v2';

  const state = { on: true, vol: 50 };
  try {
    const saved = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
    if (typeof saved.on === 'boolean') state.on = saved.on;
    if (typeof saved.vol === 'number') state.vol = saved.vol;
  } catch (_) {}

  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (_) {}
  }

  let ytPlayer = null;
  let ytReady = false;
  let ytFailed = false;
  let fallbackTimer = null;
  let fallbackStep = 0;
  let fbBus = null;

  // Offline retro organ/brass fallback of the upbeat classic HQ theme if offline / YouTube blocked
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const FALLBACK_NOTES = [
    [60, 72, 76], [0, 79, 0], [67, 76, 81], [0, 79, 0],
    [65, 74, 77], [0, 81, 0], [67, 74, 79], [60, 72, 76],
    [60, 76, 79], [0, 84, 0], [65, 77, 81], [0, 79, 0],
    [67, 74, 79], [62, 71, 74], [60, 72, 76], [0, 0, 0]
  ];

  function playFallbackNote(midi, dur, vol) {
    if (!midi) return;
    window.SFX?.init();
    const ctx = window.SFX?.ctx;
    if (!ctx || !window.SFX.masterGain) return;
    if (!fbBus) {
      fbBus = ctx.createGain();
      fbBus.gain.value = (state.vol / 100) * 0.45;
      fbBus.connect(window.SFX.masterGain);
    }
    const t = ctx.currentTime + 0.02;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    o.type = midi < 68 ? 'triangle' : 'square';
    o.frequency.setValueAtTime(mtof(midi), t);
    lp.type = 'lowpass';
    lp.frequency.value = 1900;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    o.connect(lp); lp.connect(g); g.connect(fbBus);
    o.start(t); o.stop(t + dur + 0.04);
  }

  function startFallbackSynth() {
    if (fallbackTimer || !state.on) return;
    fallbackStep = 0;
    fallbackTimer = setInterval(() => {
      if (!state.on) { stopFallbackSynth(); return; }
      const chord = FALLBACK_NOTES[fallbackStep % FALLBACK_NOTES.length];
      if (chord[0]) playFallbackNote(chord[0] - 12, 0.24, 0.14);
      if (chord[1]) playFallbackNote(chord[1], 0.20, 0.08);
      if (chord[2]) playFallbackNote(chord[2], 0.20, 0.09);
      fallbackStep++;
    }, 230);
  }

  function stopFallbackSynth() {
    if (fallbackTimer) { clearInterval(fallbackTimer); fallbackTimer = null; }
  }

  function ensureYoutubeApi() {
    if (document.getElementById('yt-iframe-api-script')) return;
    let host = document.getElementById('yt-bgm-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'yt-bgm-host';
      host.style.cssText = 'position:fixed;width:1px;height:1px;left:-9999px;top:-9999px;opacity:0;pointer-events:none;overflow:hidden;';
      const inner = document.createElement('div');
      inner.id = 'yt-bgm-player';
      host.appendChild(inner);
      document.body.appendChild(host);
    }

    window.onYouTubeIframeAPIReady = function () {
      try {
        ytPlayer = new window.YT.Player('yt-bgm-player', {
          height: '1',
          width: '1',
          videoId: YT_VIDEO_ID,
          playerVars: {
            autoplay: state.on ? 1 : 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            loop: 1,
            playlist: YT_VIDEO_ID,
            modestbranding: 1,
            playsinline: 1,
            rel: 0
          },
          events: {
            onReady: () => {
              ytReady = true;
              ytFailed = false;
              stopFallbackSynth();
              ytPlayer.setVolume(state.vol);
              if (state.on) {
                try { ytPlayer.unMute(); ytPlayer.playVideo(); } catch (_) {}
              } else {
                try { ytPlayer.pauseVideo(); } catch (_) {}
              }
              refreshUi();
            },
            onStateChange: (ev) => {
              if (ev.data === 0 && state.on) {
                try { ytPlayer.seekTo(0); ytPlayer.playVideo(); } catch (_) {}
              }
              if (ev.data === 1 && !state.on) {
                try { ytPlayer.pauseVideo(); } catch (_) {}
              }
            },
            onError: () => {
              ytFailed = true;
              if (state.on) startFallbackSynth();
            }
          }
        });
      } catch (_) {
        ytFailed = true;
        if (state.on) startFallbackSynth();
      }
    };

    const tag = document.createElement('script');
    tag.id = 'yt-iframe-api-script';
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.onerror = () => {
      ytFailed = true;
      if (state.on) startFallbackSynth();
    };
    document.head.appendChild(tag);

    // If offline or YT API doesn't respond in 4s, start offline fallback until YT is ready
    setTimeout(() => {
      if (!ytReady && state.on) startFallbackSynth();
    }, 4000);
  }

  function applyPlaybackState() {
    if (state.on) {
      if (ytReady && ytPlayer && !ytFailed) {
        stopFallbackSynth();
        try {
          ytPlayer.unMute();
          ytPlayer.setVolume(state.vol);
          ytPlayer.playVideo();
        } catch (_) {}
      } else {
        startFallbackSynth();
      }
    } else {
      stopFallbackSynth();
      if (ytReady && ytPlayer) {
        try { ytPlayer.pauseVideo(); } catch (_) {}
      }
    }
    refreshUi();
  }

  function toggle() {
    state.on = !state.on;
    save();
    applyPlaybackState();
  }

  function setVolume(v) {
    state.vol = Math.max(0, Math.min(100, v));
    save();
    if (ytReady && ytPlayer) {
      try { ytPlayer.setVolume(state.vol); } catch (_) {}
    }
    if (fbBus) fbBus.gain.value = (state.vol / 100) * 0.45;
    refreshUi();
  }

  function refreshUi() {
    const lang = window.I18N?.getLang ? window.I18N.getLang() : 'tr';
    const onTxt = lang === 'tr' ? '🔊 Müzik: Açık' : '🔊 Music: ON';
    const offTxt = lang === 'tr' ? '🔇 Müzik: Kapalı' : '🔇 Music: OFF';
    document.querySelectorAll('[data-toggle-bgm]').forEach(btn => {
      btn.textContent = state.on ? onTxt : offTxt;
      btn.classList.toggle('bgm-off', !state.on);
    });
    const volSlider = document.getElementById('set-bgm-vol');
    if (volSlider) volSlider.value = state.vol;
    const volLbl = document.getElementById('lbl-bgm-vol');
    if (volLbl) volLbl.textContent = state.vol + '%';
  }

  function init() {
    ensureYoutubeApi();
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-toggle-bgm]');
      if (btn) {
        e.preventDefault();
        toggle();
      }
    });
    document.getElementById('set-bgm-vol')?.addEventListener('input', (e) => {
      setVolume(parseInt(e.target.value, 10) || 0);
    });

    const unlockGesture = () => {
      if (state.on) applyPlaybackState();
    };
    window.addEventListener('pointerdown', unlockGesture, { once: true });
    window.addEventListener('keydown', unlockGesture, { once: true });
    refreshUi();
  }

  window.Jukebox = {
    play: () => { state.on = true; save(); applyPlaybackState(); },
    pause: () => { state.on = false; save(); applyPlaybackState(); },
    toggle,
    setVolume,
    refresh: refreshUi,
    isPlaying: () => state.on
  };

  window.addEventListener('DOMContentLoaded', init);
})();
