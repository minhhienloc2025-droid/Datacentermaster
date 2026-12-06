/* ==========================================================================
   DATA CENTER MASTER — PERSISTENT STORAGE, PLAY COUNT & LEADERBOARD RANKING
   Tracks per-player playCount (by normalized phone) and computes exact Rank:
   1) Highest Total Score DESC -> 2) Fastest Completion Time (elapsedSec) ASC
   ========================================================================== */
window.DCM = window.DCM || {};

(function () {
  const KEY_CONFIG = 'dcm_kiosk_config_v2';
  const KEY_COUNTER = 'dcm_gift_counter_v2';
  const KEY_HISTORY = 'dcm_play_history_v2';

  function loadConfig() {
    try {
      const raw = localStorage.getItem(KEY_CONFIG);
      if (!raw) return Object.assign({}, window.DCM.DEFAULT_CONFIG);
      return Object.assign({}, window.DCM.DEFAULT_CONFIG, JSON.parse(raw));
    } catch (e) {
      return Object.assign({}, window.DCM.DEFAULT_CONFIG);
    }
  }

  function saveConfig(partial) {
    const merged = Object.assign(loadConfig(), partial);
    try {
      localStorage.setItem(KEY_CONFIG, JSON.stringify(merged));
    } catch (e) {}
    return merged;
  }

  function resetConfig() {
    try {
      localStorage.removeItem(KEY_CONFIG);
    } catch (e) {}
    return Object.assign({}, window.DCM.DEFAULT_CONFIG);
  }

  function nextGiftCode(prefix) {
    let n = 1;
    try {
      n = parseInt(localStorage.getItem(KEY_COUNTER) || '0', 10) + 1;
      localStorage.setItem(KEY_COUNTER, String(n));
    } catch (e) {
      n = Math.floor(1000 + Math.random() * 9000);
    }
    return `${prefix || 'VDCIM'}-${String(n).padStart(4, '0')}`;
  }

  function normalizePhoneKey(phone, fallbackName) {
    const digits = String(phone || '').replace(/\D+/g, '');
    if (digits.startsWith('84') && digits.length >= 10) {
      return '0' + digits.slice(2);
    }
    if (digits.length >= 7) return digits;
    return 'name_' + String(fallbackName || 'guest').trim().toLowerCase();
  }

  function maskPhone(phone) {
    const clean = String(phone || '').replace(/\s+/g, '');
    if (clean.length < 7) return clean;
    return clean.slice(0, 4) + '***' + clean.slice(-3);
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(KEY_HISTORY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  // Count how many times each player (by normalized phone) has played
  function computePlayCountMap(historyList) {
    const counts = new Map();
    for (const item of historyList) {
      const key = normalizePhoneKey(item.playerPhone, item.playerName);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return counts;
  }

  function recordPlay(entry) {
    const list = loadHistory();
    const key = normalizePhoneKey(entry.playerPhone, entry.playerName);
    const priorCount = list.filter(x => normalizePhoneKey(x.playerPhone, x.playerName) === key).length;

    const playRecord = Object.assign({
      playId: 'P' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      createdAtMs: Date.now(),
      playCount: priorCount + 1
    }, entry);

    list.unshift(playRecord);
    if (list.length > 2000) list.length = 2000;
    try {
      localStorage.setItem(KEY_HISTORY, JSON.stringify(list));
    } catch (e) {}
    return playRecord;
  }

  // Consolidated Player Leaderboard (1 row per unique player phone with best score, fastest time & total playCount)
  function getPlayerSummaryRanking() {
    const list = loadHistory();
    const byPlayer = new Map();

    // Process oldest -> newest so latest name/giftCode updates while preserving best attempt
    for (let i = list.length - 1; i >= 0; i--) {
      const item = list[i];
      const key = normalizePhoneKey(item.playerPhone, item.playerName);
      if (!byPlayer.has(key)) {
        byPlayer.set(key, Object.assign({}, item, { playCount: 1 }));
      } else {
        const cur = byPlayer.get(key);
        cur.playCount += 1;
        cur.playerName = item.playerName || cur.playerName;
        const newScore = Number(item.totalScore || 0);
        const curScore = Number(cur.totalScore || 0);
        const newTime = Number(item.elapsedSec ?? 999);
        const curTime = Number(cur.elapsedSec ?? 999);

        const isBetter = (newScore > curScore + 0.0001) ||
          (Math.abs(newScore - curScore) <= 0.0001 && newTime < curTime - 0.001);

        if (isBetter) {
          const totalPlays = cur.playCount;
          Object.assign(cur, item, { playCount: totalPlays });
        } else {
          cur.lastPlayId = item.playId;
          cur.timestamp = item.timestamp || cur.timestamp;
        }
      }
    }

    const players = Array.from(byPlayer.values());
    players.sort((a, b) => {
      const scoreDiff = Number(b.totalScore || 0) - Number(a.totalScore || 0);
      if (Math.abs(scoreDiff) > 0.0001) return scoreDiff;
      const timeDiff = Number(a.elapsedSec ?? 999) - Number(b.elapsedSec ?? 999);
      if (Math.abs(timeDiff) > 0.001) return timeDiff;
      return Number(a.createdAtMs || 0) - Number(b.createdAtMs || 0);
    });

    return players.map((p, idx) => Object.assign({}, p, {
      rank: idx + 1,
      maskedPhone: maskPhone(p.playerPhone)
    }));
  }

  // Full ranked turns (with total playCount attached to each player)
  function getLeaderboard() {
    const list = loadHistory().slice();
    const counts = computePlayCountMap(list);
    list.sort((a, b) => {
      const scoreDiff = Number(b.totalScore || 0) - Number(a.totalScore || 0);
      if (Math.abs(scoreDiff) > 0.0001) return scoreDiff;
      const timeDiff = Number(a.elapsedSec ?? 999) - Number(b.elapsedSec ?? 999);
      if (Math.abs(timeDiff) > 0.001) return timeDiff;
      return Number(a.createdAtMs || 0) - Number(b.createdAtMs || 0);
    });
    return list.map((item, idx) => {
      const key = normalizePhoneKey(item.playerPhone, item.playerName);
      return Object.assign({}, item, {
        rank: idx + 1,
        playCount: counts.get(key) || 1,
        maskedPhone: maskPhone(item.playerPhone)
      });
    });
  }

  function clearHistory() {
    try {
      localStorage.removeItem(KEY_HISTORY);
      localStorage.removeItem(KEY_COUNTER);
    } catch (e) {}
  }

  // Export exact Excel-compatible CSV matching GAME-Datacentermaster columns
  function exportHistoryCsv() {
    const players = getPlayerSummaryRanking();
    const header = [
      'STT_Bang_Xep_Hang',
      'Ten_Nguoi_Choi',
      'So_Dien_Thoai',
      'So_Lan_Choi',
      'Tong_Diem_Cao_Nhat',
      'Thoi_Gian_Nhanh_Nhat_Giay',
      'Muc_Tieu_kW',
      'Cong_Suat_Dat_kW',
      'So_U_Lap_Kin',
      'Ma_Nhan_Qua',
      'Cap_Nhat_Luc'
    ];
    const lines = [header.join(',')];
    players.forEach(r => {
      lines.push([
        r.rank,
        `"${String(r.playerName || '').replace(/"/g, '""')}"`,
        `"=""${String(r.playerPhone || '')}"""`,
        r.playCount || 1,
        Number(r.totalScore || 0).toFixed(2),
        Number(r.elapsedSec || 0).toFixed(1),
        r.targetKw,
        r.usedKw,
        r.usedU,
        `"${r.giftCode || '-'}"`,
        `"${r.timestamp || ''}"`
      ].join(','));
    });
    return '\uFEFF' + lines.join('\r\n');
  }

  window.DCM.Storage = {
    loadConfig,
    saveConfig,
    resetConfig,
    nextGiftCode,
    normalizePhoneKey,
    maskPhone,
    loadHistory,
    recordPlay,
    getPlayerSummaryRanking,
    getLeaderboard,
    clearHistory,
    exportHistoryCsv
  };
})();
