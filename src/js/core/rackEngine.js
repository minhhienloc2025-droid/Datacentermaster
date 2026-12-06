/* ==========================================================================
   DATA CENTER MASTER — 22U RACK ENGINE, AUTO-SHIFT & SCORING FORMULA
   Rules:
   - Total height = 22U (U1 bottom .. U22 top)
   - Valid condition: 0 < P_total <= P_rack and U_total <= 22
   - Power Score = 6 * (P_total / P_rack)
   - Airflow Score = 4 * (U_total / 22)
   ========================================================================== */
window.DCM = window.DCM || {};

(function () {
  const TOTAL_U = 22;
  let mounted = []; // Array of { uid, dev, startU (1..22), kw }
  let nextUid = 1;

  function getOccupiedMap(excludeUid = null) {
    const map = new Array(TOTAL_U + 1).fill(null);
    for (const item of mounted) {
      if (item.uid === excludeUid) continue;
      for (let u = item.startU; u < item.startU + item.dev.u; u++) {
        if (u >= 1 && u <= TOTAL_U) map[u] = item;
      }
    }
    return map;
  }

  function getUsedU() {
    return mounted.reduce((sum, it) => sum + it.dev.u, 0);
  }

  function getSkuCount(devId) {
    return mounted.filter(it => it.dev.id === devId).length;
  }

  function canAddSku(dev) {
    if (!dev) return { ok: false, reason: 'Thiết bị không hợp lệ' };
    const cfg = window.DCM.State.state.config;
    if (!dev.unlimited && cfg.maxSkuDuplicates > 0) {
      if (getSkuCount(dev.id) >= cfg.maxSkuDuplicates) {
        return { ok: false, reason: `Tối đa ${cfg.maxSkuDuplicates} máy cùng mã (${dev.badge})` };
      }
    }
    const freeU = TOTAL_U - getUsedU();
    if (dev.u > freeU) {
      return { ok: false, reason: `Không đủ chiều cao U trống (cần ${dev.u}U, còn trống ${freeU}U)` };
    }
    return { ok: true };
  }

  // Find nearest contiguous slot of height uNeeded around preferredStartU (1..22)
  function findContiguousSlot(uNeeded, preferredStartU = 1, excludeUid = null) {
    const map = getOccupiedMap(excludeUid);
    const maxStart = TOTAL_U - uNeeded + 1;
    if (maxStart < 1) return -1;

    const clampedPref = Math.max(1, Math.min(maxStart, Math.round(preferredStartU)));

    function isFreeAt(startU) {
      for (let k = 0; k < uNeeded; k++) {
        if (map[startU + k] !== null) return false;
      }
      return true;
    }

    if (isFreeAt(clampedPref)) return clampedPref;

    for (let delta = 1; delta <= TOTAL_U; delta++) {
      const down = clampedPref - delta;
      if (down >= 1 && isFreeAt(down)) return down;
      const up = clampedPref + delta;
      if (up <= maxStart && isFreeAt(up)) return up;
    }
    return -1;
  }

  // Compact existing items downward so fragmented gaps merge cleanly at preferredU or top
  function compactAndPlace(dev, preferredStartU) {
    const sorted = [...mounted].sort((a, b) => a.startU - b.startU);
    const clampedStart = Math.max(1, Math.min(TOTAL_U - dev.u + 1, Math.round(preferredStartU || 1)));

    // Split existing items into below-insertion and above-insertion based on center U
    const below = [];
    const above = [];
    let belowU = 0;
    for (const it of sorted) {
      if (belowU + it.dev.u <= clampedStart - 1) {
        below.push(it);
        belowU += it.dev.u;
      } else {
        above.push(it);
      }
    }

    let cursor = 1;
    const updates = [];
    for (const it of below) {
      if (it.startU !== cursor) updates.push({ uid: it.uid, newStartU: cursor });
      it.startU = cursor;
      cursor += it.dev.u;
    }
    const newDevStartU = cursor;
    cursor += dev.u;
    for (const it of above) {
      if (it.startU !== cursor) updates.push({ uid: it.uid, newStartU: cursor });
      it.startU = cursor;
      cursor += it.dev.u;
    }
    return { newDevStartU, updates };
  }

  // Preview where a dragged device would land given pointer U coordinate (1..22)
  function previewDrop(dev, pointerU) {
    const check = canAddSku(dev);
    if (!check.ok) {
      const fallbackStart = Math.max(1, Math.min(TOTAL_U - Math.min(dev.u, TOTAL_U) + 1, Math.round(pointerU - dev.u / 2 + 0.5)));
      return { valid: false, startU: fallbackStart, willAutoShift: false, reason: check.reason };
    }
    const desiredStart = Math.max(1, Math.min(TOTAL_U - dev.u + 1, Math.round(pointerU - dev.u / 2 + 0.5)));
    const contiguous = findContiguousSlot(dev.u, desiredStart);
    if (contiguous !== -1) {
      return { valid: true, startU: contiguous, willAutoShift: false, reason: '' };
    }
    // Fragmented gaps, but total free U is sufficient -> Auto-Shift makes room!
    return { valid: true, startU: desiredStart, willAutoShift: true, reason: 'Tự dồn gọn khe trống để lắp vừa' };
  }

  function mountDevice(dev, preferredStartU = null) {
    const check = canAddSku(dev);
    if (!check.ok) return { ok: false, reason: check.reason };

    const st = window.DCM.State.state;
    const effKw = window.DCM.getEffectiveKw(dev, st.targetKw, st.config.powerMode);

    let finalStartU = -1;
    let shiftedItems = [];

    if (preferredStartU === null) {
      // Quick-mount: lowest contiguous free slot, or compact at top
      finalStartU = findContiguousSlot(dev.u, 1);
      if (finalStartU === -1) {
        const res = compactAndPlace(dev, TOTAL_U);
        finalStartU = res.newDevStartU;
        shiftedItems = res.updates;
      }
    } else {
      finalStartU = findContiguousSlot(dev.u, preferredStartU);
      if (finalStartU === -1) {
        const res = compactAndPlace(dev, preferredStartU);
        finalStartU = res.newDevStartU;
        shiftedItems = res.updates;
      }
    }

    const item = {
      uid: nextUid++,
      dev,
      startU: finalStartU,
      kw: effKw
    };
    mounted.push(item);

    window.DCM.State.emit('rackChanged', {
      type: 'mount',
      item,
      shiftedItems,
      metrics: getMetrics()
    });
    return { ok: true, item, shiftedItems };
  }

  function unmountByUid(uid) {
    const idx = mounted.findIndex(it => it.uid === uid);
    if (idx === -1) return null;
    const [removed] = mounted.splice(idx, 1);
    window.DCM.State.emit('rackChanged', {
      type: 'unmount',
      item: removed,
      metrics: getMetrics()
    });
    return removed;
  }

  function compactRack() {
    if (mounted.length === 0) return [];
    const sorted = [...mounted].sort((a, b) => a.startU - b.startU);
    let cursor = 1;
    const shiftedItems = [];
    for (const it of sorted) {
      if (it.startU !== cursor) {
        it.startU = cursor;
        shiftedItems.push({ uid: it.uid, newStartU: cursor });
      }
      cursor += it.dev.u;
    }
    if (shiftedItems.length > 0) {
      window.DCM.State.emit('rackChanged', {
        type: 'compact',
        shiftedItems,
        metrics: getMetrics()
      });
    }
    return shiftedItems;
  }

  function clearRack(silent = false) {
    mounted = [];
    if (!silent) {
      window.DCM.State.emit('rackChanged', {
        type: 'clear',
        metrics: getMetrics()
      });
    }
  }

  function recalculateEffectivePower() {
    const st = window.DCM.State.state;
    mounted.forEach(it => {
      it.kw = window.DCM.getEffectiveKw(it.dev, st.targetKw, st.config.powerMode);
    });
  }

  function getEmptyRanges() {
    const map = getOccupiedMap();
    const ranges = [];
    let u = 1;
    while (u <= TOTAL_U) {
      if (map[u] === null) {
        const start = u;
        while (u <= TOTAL_U && map[u] === null) u++;
        ranges.push({ startU: start, sizeU: u - start });
      } else {
        u++;
      }
    }
    return ranges;
  }

  function getMetrics() {
    const st = window.DCM.State.state;
    const targetKw = st.targetKw || 30;
    const usedU = getUsedU();
    const freeU = TOTAL_U - usedU;
    const usedKw = Math.round(mounted.reduce((s, it) => s + it.kw, 0) * 100) / 100;
    const isOverloaded = usedKw > targetKw + 0.0001;
    const hasPowerLoad = usedKw > 0.0001;
    const canSubmit = hasPowerLoad && !isOverloaded && usedU <= TOTAL_U;

    const rawPowerScore = 6.0 * (usedKw / targetKw);
    const rawAirflowScore = 4.0 * (usedU / TOTAL_U);

    const powerScore = isOverloaded ? 0 : Math.min(6.0, rawPowerScore);
    const airflowScore = Math.min(4.0, rawAirflowScore);
    const totalScore = isOverloaded ? 0 : Math.min(10.0, powerScore + airflowScore);

    return {
      totalU: TOTAL_U,
      usedU,
      freeU,
      targetKw,
      usedKw,
      kwPercent: (usedKw / targetKw) * 100,
      uPercent: (usedU / TOTAL_U) * 100,
      isOverloaded,
      overloadDeltaKw: Math.max(0, Math.round((usedKw - targetKw) * 100) / 100),
      hasPowerLoad,
      canSubmit,
      powerScore: Number(powerScore.toFixed(2)),
      airflowScore: Number(airflowScore.toFixed(2)),
      totalScore: Number(totalScore.toFixed(2)),
      itemCount: mounted.length,
      emptyRanges: getEmptyRanges()
    };
  }

  function getMountedItems() {
    return [...mounted];
  }

  window.DCM.RackEngine = {
    TOTAL_U,
    getMountedItems,
    getSkuCount,
    canAddSku,
    previewDrop,
    mountDevice,
    unmountByUid,
    compactRack,
    clearRack,
    recalculateEffectivePower,
    getMetrics
  };
})();
