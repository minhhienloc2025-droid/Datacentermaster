/* ==========================================================================
   DATA CENTER MASTER — HIDDEN STAFF ADMIN MODAL (5-Tap on Brand Logo)
   Configure Power Mode, Round Duration, Gift Threshold, View & Export History CSV
   ========================================================================== */
window.DCM = window.DCM || {};

(function () {
  let tapCount = 0;
  let tapResetTimer = null;

  function populateAdminUI() {
    const cfg = window.DCM.State.state.config;
    document.getElementById('adm-power-mode').value = cfg.powerMode;
    document.getElementById('adm-fixed-kw').value = String(cfg.fixedTargetKw || 0);
    document.getElementById('adm-duration').value = cfg.roundDurationSec;
    document.getElementById('adm-reset-sec').value = cfg.resultAutoResetSec;
    document.getElementById('adm-tier-a').value = cfg.tierAThreshold;
    document.getElementById('adm-max-dup').value = cfg.maxSkuDuplicates;
    document.getElementById('adm-timeout-policy').value = cfg.overloadTimeoutPolicy;
    const gdriveEl = document.getElementById('adm-gdrive-url');
    if (gdriveEl) gdriveEl.value = cfg.googleDriveWebhookUrl || '';

    const ranked = window.DCM.Storage.getPlayerSummaryRanking();
    const statsEl = document.getElementById('adm-stats-summary');
    const listEl = document.getElementById('adm-history-list');

    const tierACount = ranked.filter(h => h.totalScore >= cfg.tierAThreshold).length;
    if (statsEl) {
      statsEl.textContent = `Tổng lượt chơi: ${ranked.length} | Đạt Quà Hạng A (≥${cfg.tierAThreshold}đ): ${tierACount} lượt`;
    }

    if (listEl) {
      if (ranked.length === 0) {
        listEl.innerHTML = '<div style="color:var(--color-muted-foreground);">Chưa có dữ liệu người chơi nào.</div>';
      } else {
        listEl.innerHTML = ranked.slice(0, 50).map(h => `
          <div style="display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid var(--color-border-subtle);padding:5px 0;">
            <span><strong>#${h.rank} ${h.playerName || 'Khách'}</strong> · <span class="tabular">${h.playerPhone || '-'}</span> · <strong>${h.playCount || 1} lần</strong></span>
            <span class="tabular" style="color:var(--color-primary);font-weight:700;">${Number(h.totalScore).toFixed(2)}đ · ${Number(h.elapsedSec || 0).toFixed(1)}s</span>
          </div>
        `).join('');
      }
    }
  }

  function openAdmin() {
    populateAdminUI();
    document.getElementById('modal-admin')?.classList.add('open');
  }

  function closeAdmin() {
    document.getElementById('modal-admin')?.classList.remove('open');
  }

  function init() {
    function handleFiveTap() {
      tapCount++;
      clearTimeout(tapResetTimer);
      tapResetTimer = setTimeout(() => { tapCount = 0; }, 1600);
      if (tapCount >= 5) {
        tapCount = 0;
        openAdmin();
      }
    }

    document.getElementById('brand-admin-trigger')?.addEventListener('click', handleFiveTap);
    document.getElementById('signin-admin-trigger')?.addEventListener('click', handleFiveTap);

    document.getElementById('btn-save-admin')?.addEventListener('click', () => {
      const updated = {
        powerMode: document.getElementById('adm-power-mode').value,
        fixedTargetKw: Number(document.getElementById('adm-fixed-kw').value) || 0,
        roundDurationSec: Math.max(15, Math.min(180, Number(document.getElementById('adm-duration').value) || 45)),
        resultAutoResetSec: Math.max(5, Math.min(120, Number(document.getElementById('adm-reset-sec').value) || 15)),
        tierAThreshold: Math.max(1, Math.min(10, Number(document.getElementById('adm-tier-a').value) || 8.0)),
        maxSkuDuplicates: Math.max(0, Math.min(22, Number(document.getElementById('adm-max-dup').value) || 0)),
        overloadTimeoutPolicy: document.getElementById('adm-timeout-policy').value,
        googleDriveWebhookUrl: (document.getElementById('adm-gdrive-url')?.value || '').trim()
      };
      window.DCM.State.updateConfig(updated);
      window.DCM.RackEngine.recalculateEffectivePower();
      closeAdmin();
      window.DCM.UI?.showToast('Đã lưu cấu hình Kiosk thành công!');
    });

    document.getElementById('btn-export-csv')?.addEventListener('click', () => {
      const csv = window.DCM.Storage.exportHistoryCsv();
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'GAME-Datacentermaster.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    document.getElementById('btn-clear-history')?.addEventListener('click', () => {
      if (confirm('Xóa toàn bộ lịch sử lượt chơi và đặt lại bộ đếm mã quà về 0001?')) {
        window.DCM.Storage.clearHistory();
        populateAdminUI();
      }
    });

    document.getElementById('btn-close-admin')?.addEventListener('click', closeAdmin);
  }

  window.DCM.AdminModal = { init, openAdmin };
})();
