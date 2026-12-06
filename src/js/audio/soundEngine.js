/* ==========================================================================
   DATA CENTER MASTER — PROCEDURAL WEB AUDIO SYNTHESIZER (100% Offline)
   Sounds: Rack rail latch click, unmount slide, overload buzzer, countdown tick, victory fanfare
   ========================================================================== */
window.DCM = window.DCM || {};

(function () {
  let ctx = null;

  function getCtx() {
    if (!window.DCM.State.state.config.soundEnabled) return null;
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) ctx = new AudioContext();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlockAudio() {
    getCtx();
  }

  function playTone(freq, type, duration, gainVal, startDelay = 0, freqEnd = null) {
    const ac = getCtx();
    if (!ac) return;
    const vol = (window.DCM.State.state.config.soundVolume ?? 0.75) * gainVal;
    const now = ac.currentTime + startDelay;

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(Math.max(0.001, vol), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function playClick() {
    playTone(680, 'triangle', 0.045, 0.14, 0, 420);
  }

  // Mechanical server rail snap + confirmation harmonic
  function playMount() {
    playTone(190, 'square', 0.05, 0.18, 0, 110);
    playTone(540, 'triangle', 0.09, 0.22, 0.045, 820);
  }

  function playUnmount() {
    playTone(520, 'triangle', 0.08, 0.18, 0, 240);
  }

  function playOverloadAlarm() {
    playTone(220, 'sawtooth', 0.14, 0.24, 0, 185);
    playTone(185, 'sawtooth', 0.16, 0.24, 0.16, 150);
  }

  function playError() {
    playTone(250, 'sawtooth', 0.14, 0.18, 0, 160);
  }

  function playTick(urgent = false) {
    playTone(urgent ? 980 : 740, 'sine', 0.055, urgent ? 0.22 : 0.12);
  }

  function playStartRound() {
    playTone(440, 'triangle', 0.10, 0.20, 0.00);
    playTone(554, 'triangle', 0.10, 0.20, 0.09);
    playTone(659, 'triangle', 0.18, 0.24, 0.18);
  }

  function playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      playTone(n, 'triangle', 0.22, 0.24, i * 0.09);
    });
    playTone(1318.5, 'sine', 0.45, 0.22, 0.38);
  }

  window.DCM.Sound = {
    unlockAudio,
    playClick,
    playMount,
    playUnmount,
    playOverloadAlarm,
    playError,
    playTick,
    playStartRound,
    playVictory
  };
})();
