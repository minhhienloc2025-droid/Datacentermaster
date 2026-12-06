/* ==========================================================================
   DATA CENTER MASTER — CENTRAL EVENT-DRIVEN STATE STORE
   Screens: 'ATTRACT' | 'RULES' | 'PLAYING' | 'RESULT'
   ========================================================================== */
window.DCM = window.DCM || {};

(function () {
  const listeners = new Map();

  const state = {
    screen: 'ATTRACT',
    config: window.DCM.Storage.loadConfig(),
    currentPlayer: { name: '', phone: '' },
    targetKw: 30,
    activeCategory: 'ai_gpu',
    roundResult: null,
    adminOpen: false,
    lastTargetKw: 0
  };

  function on(event, fn) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(fn);
    return () => listeners.get(event).delete(fn);
  }

  function emit(event, payload) {
    if (!listeners.has(event)) return;
    listeners.get(event).forEach(fn => {
      try { fn(payload); } catch (err) { console.error(err); }
    });
  }

  function setScreen(nextScreen) {
    state.screen = nextScreen;
    document.getElementById('app-root')?.setAttribute('data-screen', nextScreen);
    emit('screenChange', nextScreen);
  }

  function pickRandomTargetKw() {
    const cfg = state.config;
    if (cfg.fixedTargetKw && cfg.fixedTargetKw > 0) {
      state.targetKw = Number(cfg.fixedTargetKw);
      return state.targetKw;
    }
    const pool = cfg.powerMode === 'realistic_22u'
      ? cfg.realisticTargetsKw
      : cfg.exhibitionTargetsKw;

    const candidates = pool.length > 1
      ? pool.filter(v => v !== state.lastTargetKw)
      : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    state.lastTargetKw = chosen;
    state.targetKw = chosen;
    return chosen;
  }

  function updateConfig(partial) {
    state.config = window.DCM.Storage.saveConfig(partial);
    emit('configChange', state.config);
  }

  function resetConfigToDefault() {
    state.config = window.DCM.Storage.resetConfig();
    emit('configChange', state.config);
  }

  window.DCM.State = {
    state,
    on,
    emit,
    setScreen,
    pickRandomTargetKw,
    updateConfig,
    resetConfigToDefault
  };
})();
