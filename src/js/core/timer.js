/* ==========================================================================
   DATA CENTER MASTER — HIGH-PRECISION ROUND TIMER (45s + Elapsed Tracking)
   ========================================================================== */
window.DCM = window.DCM || {};

(function () {
  let roundRaf = null;
  let roundStartAt = 0;
  let roundDurationMs = 45000;
  let roundEndAt = 0;
  let lastWholeSec = -1;

  let resultInterval = null;
  let resultRemainingSec = 15;
  let resultPaused = false;

  let rulesIdleTimeout = null;

  function stopRoundTimer() {
    if (roundRaf) {
      cancelAnimationFrame(roundRaf);
      roundRaf = null;
    }
  }

  function getElapsedSec() {
    if (!roundStartAt) return 0;
    const elapsedMs = Math.max(0, Math.min(roundDurationMs, performance.now() - roundStartAt));
    return Math.round((elapsedMs / 1000) * 10) / 10;
  }

  function startRoundTimer(durationSec, onTick, onExpire) {
    stopRoundTimer();
    roundDurationMs = durationSec * 1000;
    roundStartAt = performance.now();
    roundEndAt = roundStartAt + roundDurationMs;
    lastWholeSec = Math.ceil(durationSec);

    function loop(now) {
      const remainMs = Math.max(0, roundEndAt - now);
      const remainSec = remainMs / 1000;
      const wholeSec = Math.ceil(remainSec);

      const changedSecond = wholeSec !== lastWholeSec;
      if (changedSecond) lastWholeSec = wholeSec;

      onTick(remainSec, wholeSec, changedSecond);

      if (remainMs <= 0) {
        roundRaf = null;
        onExpire();
        return;
      }
      roundRaf = requestAnimationFrame(loop);
    }

    roundRaf = requestAnimationFrame(loop);
  }

  function stopResultWatchdog() {
    if (resultInterval) {
      clearInterval(resultInterval);
      resultInterval = null;
    }
    resultPaused = false;
  }

  function startResultWatchdog(seconds, onTick, onAutoReset) {
    stopResultWatchdog();
    resultRemainingSec = seconds;
    resultPaused = false;
    onTick(resultRemainingSec, resultPaused);

    resultInterval = setInterval(() => {
      if (resultPaused) return;
      resultRemainingSec -= 1;
      onTick(resultRemainingSec, resultPaused);
      if (resultRemainingSec <= 0) {
        stopResultWatchdog();
        onAutoReset();
      }
    }, 1000);
  }

  function togglePauseResultWatchdog(onTick) {
    resultPaused = !resultPaused;
    if (onTick) onTick(resultRemainingSec, resultPaused);
    return resultPaused;
  }

  function startRulesIdleWatchdog(seconds, onTimeout) {
    stopRulesIdleWatchdog();
    rulesIdleTimeout = setTimeout(onTimeout, seconds * 1000);
  }

  function stopRulesIdleWatchdog() {
    if (rulesIdleTimeout) {
      clearTimeout(rulesIdleTimeout);
      rulesIdleTimeout = null;
    }
  }

  window.DCM.Timer = {
    startRoundTimer,
    stopRoundTimer,
    getElapsedSec,
    startResultWatchdog,
    stopResultWatchdog,
    togglePauseResultWatchdog,
    startRulesIdleWatchdog,
    stopRulesIdleWatchdog
  };
})();
