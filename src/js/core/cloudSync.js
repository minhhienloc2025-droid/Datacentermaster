/* ==========================================================================
   DATA CENTER MASTER — GOOGLE DRIVE (GAME-Datacentermaster) LIVE CLOUD SYNC
   Automatically syncs player list (Rank, Name, Phone, PlayCount, BestScore, Time)
   to Google Drive Spreadsheet "GAME-Datacentermaster" via Apps Script Webhook,
   and supports global online leaderboard when played via Internet link!
   ========================================================================== */
window.DCM = window.DCM || {};

(function () {
  let cachedCloudLeaderboard = null;

  function getWebhookUrl() {
    const cfg = window.DCM.State?.state?.config || window.DCM.Storage.loadConfig();
    return (cfg.googleDriveWebhookUrl || '').trim();
  }

  async function syncPlayToGoogleDrive(latestPlay) {
    const url = getWebhookUrl();
    if (!url) return { ok: false, skipped: true };

    const fullRanking = window.DCM.Storage.getPlayerSummaryRanking().map(p => ({
      rank: p.rank,
      playerName: p.playerName,
      playerPhone: p.playerPhone,
      playCount: p.playCount,
      totalScore: p.totalScore,
      elapsedSec: p.elapsedSec,
      targetKw: p.targetKw,
      usedKw: p.usedKw,
      usedU: p.usedU,
      giftCode: p.giftCode,
      timestamp: p.timestamp
    }));

    const payload = {
      fileName: 'GAME-Datacentermaster',
      action: 'sync_play',
      latestPlay,
      localRanking: fullRanking
    };

    try {
      // text/plain avoids CORS preflight OPTIONS on Google Apps Script Web Apps!
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      if (resp.ok) {
        const data = await resp.json().catch(() => null);
        if (data && Array.isArray(data.leaderboard)) {
          cachedCloudLeaderboard = data.leaderboard;
        }
        return { ok: true, data };
      }
      return { ok: false };
    } catch (err) {
      // Fallback no-cors fire-and-forget if browser restricts redirect CORS
      try {
        await fetch(url, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });
        return { ok: true, opaque: true };
      } catch (e2) {
        return { ok: false, error: String(e2) };
      }
    }
  }

  async function fetchCloudLeaderboard() {
    const url = getWebhookUrl();
    if (!url) return null;
    try {
      const resp = await fetch(url + (url.includes('?') ? '&' : '?') + 'action=leaderboard', {
        method: 'GET'
      });
      if (!resp.ok) return cachedCloudLeaderboard;
      const data = await resp.json();
      if (data && Array.isArray(data.leaderboard)) {
        cachedCloudLeaderboard = data.leaderboard;
        return cachedCloudLeaderboard;
      }
    } catch (e) {}
    return cachedCloudLeaderboard;
  }

  window.DCM.CloudSync = {
    syncPlayToGoogleDrive,
    fetchCloudLeaderboard
  };
})();
