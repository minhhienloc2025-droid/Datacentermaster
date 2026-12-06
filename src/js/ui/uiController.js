/* ==========================================================================
   DATA CENTER MASTER — UI CONTROLLER (Registration, Big Target Pop-up,
   Compact Green kW Library, Non-Overlapping Header, Leaderboard & Exit)
   ========================================================================== */
window.DCM = window.DCM || {};

(function () {
  let toastTimer = null;
  let activeVkbInput = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg, isWarn = false) {
    const el = document.getElementById('kiosk-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('warn', !!isWarn);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function closeAllModals() {
    ['modal-register', 'modal-mission', 'modal-leaderboard', 'modal-exit'].forEach(id => {
      document.getElementById(id)?.classList.remove('open');
    });
  }

  // ===================== COMPACT 50-DEVICE VAULT (REQ #7) =====================
  function renderCategoryTabs() {
    const wrap = document.getElementById('category-tabs');
    if (!wrap) return;
    const st = window.DCM.State.state;
    wrap.innerHTML = '';

    window.DCM.CATEGORIES.forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-tab' + (st.activeCategory === cat.id ? ' active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', st.activeCategory === cat.id ? 'true' : 'false');
      btn.innerHTML = `
        <span class="cat-tab-title">
          <span style="width:7px;height:7px;border-radius:50%;background:${cat.accent};display:inline-block;"></span>
          ${cat.index}. ${cat.name}
        </span>
        <span class="cat-tab-sub tabular">${cat.count} thiết bị</span>
      `;
      btn.addEventListener('click', () => {
        st.activeCategory = cat.id;
        window.DCM.Sound?.playClick();
        renderCategoryTabs();
        renderCatalogCards();
      });
      wrap.appendChild(btn);
    });
  }

  function renderCatalogCards() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;
    const st = window.DCM.State.state;
    const cfg = st.config;
    const list = window.DCM.CATALOG_50
      .filter(d => d.cat === st.activeCategory)
      .slice()
      .sort((a, b) => {
        const brandCmp = String(a.brand || a.name).localeCompare(String(b.brand || b.name), 'vi', { sensitivity: 'base' });
        if (brandCmp !== 0) return brandCmp;
        if (a.u !== b.u) return a.u - b.u;
        if (a.kw !== b.kw) return a.kw - b.kw;
        return String(a.name).localeCompare(String(b.name), 'vi', { sensitivity: 'base' });
      });

    grid.innerHTML = '';
    list.forEach(dev => {
      const effKw = window.DCM.getEffectiveKw(dev, st.targetKw, cfg.powerMode);
      const mountedCount = window.DCM.RackEngine.getSkuCount(dev.id);
      const canAdd = window.DCM.RackEngine.canAddSku(dev);
      const thumbUrl = window.DCM.Device3DFactory.getThumbnailDataUrl(dev);
      const boxH = Math.max(15, Math.min(32, 12 + dev.u * 2.5));

      const card = document.createElement('article');
      card.className = 'device-card' + (!canAdd.ok ? ' sku-maxed' : '');
      card.dataset.devId = dev.id;

      card.innerHTML = `
        <div class="card-3d-preview-stage">
          <div class="iso-3d-box" style="height:${boxH}px;">
            <div class="iso-face-top"></div>
            <div class="iso-face-side"></div>
            <img class="iso-face-front" src="${thumbUrl}" alt="" draggable="false" />
          </div>
        </div>
        <div class="device-title-row">
          <div class="device-title" title="${escapeHtml(dev.name)}">${escapeHtml(dev.name)}</div>
          <span class="chip-u-compact">${dev.u}U</span>
        </div>
        <div class="device-power-action-row">
          <div style="display:flex;align-items:baseline;gap:6px;">
            <span class="kw-prominent">${effKw.toFixed(1)} <span class="kw-unit">kW</span></span>
            ${mountedCount > 0 ? `<span class="chip-mounted-mini">×${mountedCount}</span>` : ''}
          </div>
          <button type="button" class="btn-tap-mount" ${!canAdd.ok ? 'disabled' : ''} aria-label="Lắp ${escapeHtml(dev.name)}">
            + LẮP
          </button>
        </div>
      `;

      const tapBtn = card.querySelector('.btn-tap-mount');
      tapBtn.addEventListener('click', e => {
        e.stopPropagation();
        if (window.DCM.State.state.screen !== 'PLAYING') return;
        const res = window.DCM.RackEngine.mountDevice(dev, null);
        if (res.ok) {
          onAfterMount(res.item);
        } else {
          window.DCM.Sound?.playError();
          showToast(res.reason, true);
        }
      });

      grid.appendChild(card);
    });
  }

  function onAfterMount(item) {
    const m = window.DCM.RackEngine.getMetrics();
    if (m.isOverloaded) {
      window.DCM.Sound?.playOverloadAlarm();
      showToast(`QUÁ TẢI CÔNG SUẤT (+${m.overloadDeltaKw.toFixed(1)} kW)! Hãy gỡ bớt thiết bị!`, true);
    } else {
      window.DCM.Sound?.playMount();
      const endU = item.startU + item.dev.u - 1;
      showToast(`Đã gắn [${item.dev.badge}] (${item.kw.toFixed(1)} kW) vào U${String(item.startU).padStart(2, '0')}${item.dev.u > 1 ? '–U' + String(endU).padStart(2, '0') : ''}`);
    }
  }

  // ===================== TOP HUD UPDATE (REQ #6) =====================
  function updateHUD(metrics) {
    const m = metrics || window.DCM.RackEngine.getMetrics();
    const st = window.DCM.State.state;

    const targetValEl = document.getElementById('hud-target-kw');
    const clusterChipEl = document.getElementById('hud-cluster-chip');
    if (targetValEl) targetValEl.textContent = `${m.targetKw} kW`;
    if (clusterChipEl) {
      const isBoosted = st.config.powerMode === 'exhibition_boost' && m.targetKw >= 50;
      clusterChipEl.style.display = isBoosted ? 'inline-block' : 'none';
    }

    const pText = document.getElementById('hud-power-text');
    const pBar = document.getElementById('hud-power-bar');
    const aText = document.getElementById('hud-air-text');
    const aBar = document.getElementById('hud-air-bar');
    const statusBadge = document.getElementById('rack-status-badge');
    const statusText = document.getElementById('rack-status-text');
    const btnFinish = document.getElementById('btn-finish-round');
    const btnFinishLabel = document.getElementById('btn-finish-label');
    const remKwLabel = document.getElementById('rem-kw-label');
    const remKwVal = document.getElementById('rem-kw-value');

    if (remKwLabel && remKwVal) {
      const remainKw = Math.round((m.targetKw - m.usedKw) * 100) / 100;
      if (m.isOverloaded) {
        remKwLabel.textContent = 'QUÁ TẢI — CẦN GỠ BỚT:';
        remKwVal.textContent = `+${m.overloadDeltaKw.toFixed(1)} kW`;
      } else if (remainKw <= 0.001) {
        remKwLabel.textContent = 'CÔNG SUẤT CẦN BỔ SUNG:';
        remKwVal.textContent = '0.0 kW (ĐỦ 100%)';
      } else {
        remKwLabel.textContent = 'CÔNG SUẤT CẦN BỔ SUNG:';
        remKwVal.textContent = `${remainKw.toFixed(1)} kW`;
      }
    }

    if (pBar) {
      pBar.style.transform = `scaleX(${Math.min(1, m.usedKw / m.targetKw).toFixed(4)})`;
      if (m.isOverloaded) pBar.className = 'meter-fill power-overload';
      else if (m.kwPercent >= 85) pBar.className = 'meter-fill power-sweet';
      else pBar.className = 'meter-fill power-safe';
    }

    if (pText) {
      if (m.isOverloaded) {
        pText.style.color = 'var(--color-destructive)';
        pText.textContent = `${m.usedKw.toFixed(1)}/${m.targetKw} kW (QUÁ TẢI)`;
      } else {
        pText.style.color = 'var(--color-primary)';
        pText.textContent = `${m.usedKw.toFixed(1)}/${m.targetKw} kW (${m.kwPercent.toFixed(0)}%)`;
      }
    }

    if (aBar) aBar.style.transform = `scaleX(${Math.min(1, m.usedU / m.totalU).toFixed(4)})`;
    if (aText) aText.textContent = `${m.usedU}/22U (${m.uPercent.toFixed(0)}%)`;

    if (statusBadge && statusText) {
      if (m.isOverloaded) {
        statusBadge.className = 'status-pill overload';
        statusText.textContent = `Quá tải +${m.overloadDeltaKw.toFixed(1)} kW! Chạm máy 3D để gỡ ra!`;
      } else {
        statusBadge.className = 'status-pill ok';
        if (m.usedU === 0) {
          statusText.textContent = `Người chơi: ${st.currentPlayer.name || 'Khách'} — Mục tiêu ${m.targetKw} kW`;
        } else if (m.freeU > 0) {
          statusText.textContent = `Còn hở ${m.freeU}U — Lắp thêm Blanking Panel 0 kW để kín gió!`;
        } else {
          statusText.textContent = 'Tuyệt vời! Đã lấp kín toàn bộ 22/22U luồng gió!';
        }
      }
    }

    if (btnFinish && btnFinishLabel) {
      btnFinish.disabled = !m.canSubmit;
      if (m.isOverloaded) {
        btnFinishLabel.textContent = 'ĐANG QUÁ TẢI';
      } else if (!m.hasPowerLoad) {
        btnFinishLabel.textContent = 'HOÀN THÀNH';
      } else {
        btnFinishLabel.textContent = `HOÀN THÀNH (${m.totalScore.toFixed(1)}đ)`;
      }
    }
  }

  // ===================== FLOW STEP 1: ATTRACT -> PLAYER REGISTRATION (REQ #1) =====================
  function goToAttract() {
    window.DCM.Timer.stopRoundTimer();
    window.DCM.Timer.stopResultWatchdog();
    window.DCM.Timer.stopRulesIdleWatchdog();
    window.DCM.FX?.stopFireworks();

    closeAllModals();
    window.DCM.RackEngine.clearRack(true);
    window.DCM.State.setScreen('ATTRACT');
  }

  function openRegistrationModal() {
    window.DCM.Sound?.unlockAudio();
    window.DCM.Sound?.playClick();
    window.DCM.Timer.stopResultWatchdog();
    window.DCM.FX?.stopFireworks();

    closeAllModals();
    window.DCM.State.setScreen('RULES');

    const errEl = document.getElementById('reg-error');
    if (errEl) errEl.textContent = '';

    const nameInput = document.getElementById('reg-player-name');
    const phoneInput = document.getElementById('reg-player-phone');
    if (nameInput) nameInput.value = '';
    if (phoneInput) phoneInput.value = '';

    document.getElementById('modal-register')?.classList.add('open');
    setTimeout(() => nameInput?.focus(), 60);
  }

  function validateAndSubmitRegistration() {
    const nameInput = document.getElementById('reg-player-name');
    const phoneInput = document.getElementById('reg-player-phone');
    const errEl = document.getElementById('reg-error');

    const rawName = (nameInput?.value || '').trim().replace(/\s+/g, ' ');
    const rawPhone = (phoneInput?.value || '').replace(/[\s.\-()]/g, '');

    if (rawName.length < 2) {
      if (errEl) errEl.textContent = 'Vui lòng nhập Họ và tên của bạn (ít nhất 2 ký tự).';
      nameInput?.focus();
      window.DCM.Sound?.playError();
      return;
    }

    if (!/^(?:\+?84|0)\d{8,10}$/.test(rawPhone) && !/^\d{9,11}$/.test(rawPhone)) {
      if (errEl) errEl.textContent = 'Vui lòng nhập Số điện thoại hợp lệ (9–11 chữ số).';
      phoneInput?.focus();
      window.DCM.Sound?.playError();
      return;
    }

    if (errEl) errEl.textContent = '';
    window.DCM.State.state.currentPlayer = {
      name: rawName,
      phone: rawPhone
    };

    prepareRoundAndShowTargetPopup();
  }

  // ===================== FLOW STEP 2: BIG CENTER TARGET POP-UP (REQ #5) =====================
  function prepareRoundAndShowTargetPopup() {
    window.DCM.Timer.stopRoundTimer();
    window.DCM.Timer.stopResultWatchdog();
    window.DCM.FX?.stopFireworks();
    closeAllModals();

    const targetKw = window.DCM.State.pickRandomTargetKw();
    const st = window.DCM.State.state;
    st.activeCategory = targetKw >= 30 ? 'ai_gpu' : 'compute';

    window.DCM.RackEngine.clearRack(false);
    window.DCM.State.setScreen('PLAYING');

    renderCategoryTabs();
    renderCatalogCards();
    updateHUD();

    // Reset timer display to full 45s while waiting on Target Mission Pop-up
    const duration = st.config.roundDurationSec || 45;
    const timerDigits = document.getElementById('hud-timer-digits');
    if (timerDigits) timerDigits.textContent = `00:${String(duration).padStart(2, '0')}`;
    document.getElementById('hud-timer-pod')?.classList.remove('warn', 'critical');

    // Show Giant Center Target Wattage Pop-up!
    const playerGreeting = document.getElementById('mission-player-greeting');
    const kwDisplay = document.getElementById('mission-target-kw');
    const subNote = document.getElementById('mission-sub-note');

    if (playerGreeting) {
      playerGreeting.textContent = `XIN CHÀO ${st.currentPlayer.name.toUpperCase()}!`;
    }
    if (kwDisplay) {
      kwDisplay.textContent = `${targetKw} kW`;
    }
    if (subNote) {
      const isBoost = st.config.powerMode === 'exhibition_boost' && targetKw >= 50;
      subNote.textContent = isBoost
        ? `Chế độ Tủ AI Làm mát Chất lỏng công suất lớn — Hãy lắp tổng công suất tiệm cận ${targetKw} kW (không vượt quá) và bịt kín 22U!`
        : `Hãy lắp thiết bị sao cho tổng công suất tiệm cận ${targetKw} kW nhất (tuyệt đối không để quá tải) và lấp kín đủ 22U!`;
    }

    window.DCM.Sound?.playStartRound();
    document.getElementById('modal-mission')?.classList.add('open');
  }

  function beginCountdownFromMissionPopup() {
    document.getElementById('modal-mission')?.classList.remove('open');
    window.DCM.Sound?.playClick();

    const st = window.DCM.State.state;
    const duration = st.config.roundDurationSec || 45;
    const timerPod = document.getElementById('hud-timer-pod');
    const timerDigits = document.getElementById('hud-timer-digits');

    window.DCM.Timer.startRoundTimer(
      duration,
      (remainSec, wholeSec, changedSec) => {
        if (timerDigits) {
          const s = Math.max(0, Math.ceil(remainSec));
          timerDigits.textContent = `00:${String(s).padStart(2, '0')}`;
        }
        if (timerPod) {
          timerPod.classList.toggle('warn', remainSec <= 15 && remainSec > 5);
          timerPod.classList.toggle('critical', remainSec <= 5);
        }
        if (changedSec && wholeSec <= 10 && wholeSec >= 1) {
          window.DCM.Sound?.playTick(wholeSec <= 5);
          if (wholeSec <= 5 && window.DCM.RackEngine.getMetrics().isOverloaded) {
            window.DCM.Sound?.playOverloadAlarm();
          }
        }
      },
      () => finishRound('timeout')
    );
  }

  // ===================== FLOW STEP 3: FINISH -> LEADERBOARD RANKING (REQ #3) =====================
  function finishRound(triggerReason) {
    if (window.DCM.State.state.screen !== 'PLAYING') return;
    const elapsedSec = window.DCM.Timer.getElapsedSec();
    window.DCM.Timer.stopRoundTimer();
    document.getElementById('hud-timer-pod')?.classList.remove('warn', 'critical');

    const st = window.DCM.State.state;
    const cfg = st.config;
    const m = window.DCM.RackEngine.getMetrics();
    const duration = cfg.roundDurationSec || 45;
    const finalElapsed = triggerReason === 'timeout' ? duration : Math.min(duration, Math.max(0.5, elapsedSec));

    let isSuccess = m.canSubmit;
    let finalPowerScore = m.powerScore;
    let finalAirflowScore = m.airflowScore;
    let finalTotal = m.totalScore;
    let statusLabel = 'HOÀN THÀNH HỢP LỆ';
    let tierLabel = 'CHƯA ĐẠT ĐIỀU KIỆN';
    let giftCode = null;

    if (isSuccess) {
      const isTierA = finalTotal >= cfg.tierAThreshold;
      tierLabel = isTierA
        ? `QUÀ HẠNG A (≥ ${cfg.tierAThreshold.toFixed(1)}đ)`
        : `QUÀ LƯU NIỆM (< ${cfg.tierAThreshold.toFixed(1)}đ)`;
      giftCode = window.DCM.Storage.nextGiftCode(cfg.giftCodePrefix);
      window.DCM.Sound?.playVictory();
      window.DCM.FX?.startFireworks();
    } else {
      if (m.isOverloaded && cfg.overloadTimeoutPolicy === 'consolation') {
        isSuccess = true;
        finalPowerScore = 1.5;
        finalAirflowScore = Number((m.airflowScore * 0.5).toFixed(2));
        finalTotal = Number((finalPowerScore + finalAirflowScore).toFixed(2));
        statusLabel = 'PHẠT QUÁ TẢI HẾT GIỜ';
        tierLabel = 'QUÀ KHUYẾN KHÍCH';
        giftCode = window.DCM.Storage.nextGiftCode(cfg.giftCodePrefix);
        window.DCM.Sound?.playError();
      } else {
        statusLabel = m.isOverloaded ? 'QUÁ TẢI HẾT GIỜ (0đ)' : 'CHƯA LẮP TẢI ĐIỆN (0đ)';
        finalPowerScore = 0;
        finalAirflowScore = 0;
        finalTotal = 0;
        window.DCM.Sound?.playError();
      }
    }

    const savedPlay = window.DCM.Storage.recordPlay({
      timestamp: new Date().toLocaleString('vi-VN'),
      playerName: st.currentPlayer.name || 'Khách tham quan',
      playerPhone: st.currentPlayer.phone || '',
      elapsedSec: finalElapsed,
      giftCode: giftCode || '-',
      targetKw: m.targetKw,
      usedKw: m.usedKw,
      usedU: m.usedU,
      powerScore: finalPowerScore,
      airflowScore: finalAirflowScore,
      totalScore: finalTotal,
      tierLabel,
      status: statusLabel
    });

    window.DCM.State.setScreen('RESULT');
    openLeaderboardModal(savedPlay, true);

    // Sync asynchronously to Google Drive file "GAME-Datacentermaster" if configured
    window.DCM.CloudSync?.syncPlayToGoogleDrive(savedPlay).then(res => {
      if (res && res.ok && res.data && Array.isArray(res.data.leaderboard)) {
        renderLeaderboardRows(res.data.leaderboard, savedPlay);
      }
    });
  }

  function renderLeaderboardRows(rankedList, highlightPlay) {
    const tbody = document.getElementById('lb-table-body');
    if (!tbody) return;
    const myPhoneKey = highlightPlay
      ? window.DCM.Storage.normalizePhoneKey(highlightPlay.playerPhone, highlightPlay.playerName)
      : null;

    if (!rankedList || rankedList.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--color-muted-foreground);">Chưa có lượt chơi nào được ghi nhận. Hãy là người đầu tiên chinh phục bảng tổng sắp!</td></tr>`;
      return;
    }

    tbody.innerHTML = rankedList.map(r => {
      const rKey = window.DCM.Storage.normalizePhoneKey(r.playerPhone, r.playerName);
      const isMe = myPhoneKey && rKey === myPhoneKey;
      const rankClass = r.rank === 1 ? 'r1' : (r.rank === 2 ? 'r2' : (r.rank === 3 ? 'r3' : ''));
      const masked = r.maskedPhone || window.DCM.Storage.maskPhone(r.playerPhone);
      return `
        <tr class="${isMe ? 'is-current-player' : ''}" data-phone-key="${escapeHtml(rKey)}">
          <td><span class="rank-badge tabular ${rankClass}">#${r.rank}</span></td>
          <td>${escapeHtml(r.playerName)}${isMe ? ' <span style="color:var(--color-primary);font-size:11px;">(Bạn)</span>' : ''}</td>
          <td class="tabular">${escapeHtml(masked)}</td>
          <td class="tabular">${r.playCount || 1} lần</td>
          <td class="tabular" style="color:var(--color-primary);font-weight:800;font-size:15px;">${Number(r.totalScore).toFixed(2)}</td>
          <td class="tabular">${Number(r.elapsedSec).toFixed(1)}s</td>
        </tr>
      `;
    }).join('');

    if (myPhoneKey) {
      setTimeout(() => {
        const myRow = tbody.querySelector(`tr[data-phone-key="${myPhoneKey}"]`);
        myRow?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
    }
  }

  function openLeaderboardModal(latestPlayObj = null, startAutoReset = false) {
    closeAllModals();
    const ranked = window.DCM.Storage.getPlayerSummaryRanking();
    const myPhoneKey = latestPlayObj
      ? window.DCM.Storage.normalizePhoneKey(latestPlayObj.playerPhone, latestPlayObj.playerName)
      : null;
    const myRankRow = myPhoneKey
      ? ranked.find(r => window.DCM.Storage.normalizePhoneKey(r.playerPhone, r.playerName) === myPhoneKey)
      : null;

    const mySummaryCol = document.getElementById('lb-my-summary-col');
    const lbLayout = document.getElementById('lb-layout-grid');
    const holdBtn = document.getElementById('btn-hold-result');

    if (latestPlayObj && mySummaryCol && lbLayout) {
      mySummaryCol.style.display = 'block';
      lbLayout.style.gridTemplateColumns = '330px 1fr';

      const displayRank = myRankRow ? myRankRow.rank : ranked.length;
      const totalPlays = myRankRow ? myRankRow.playCount : (latestPlayObj.playCount || 1);

      document.getElementById('lb-my-rank-pill').textContent = `HẠNG #${displayRank} / ${ranked.length} · LẦN CHƠI THỨ ${totalPlays}`;
      document.getElementById('lb-my-name').textContent = latestPlayObj.playerName;

      const deg = Math.round((latestPlayObj.totalScore / 10) * 360);
      const ringCol = latestPlayObj.totalScore > 0 ? 'var(--color-primary)' : 'var(--color-destructive)';
      document.getElementById('lb-score-gauge').style.background =
        `conic-gradient(${ringCol} ${deg}deg, var(--primitive-ice-150) ${deg}deg)`;

      const bigScoreEl = document.getElementById('lb-my-score');
      bigScoreEl.textContent = Number(latestPlayObj.totalScore).toFixed(2);
      bigScoreEl.style.color = ringCol;

      document.getElementById('lb-my-time').textContent = `Thời gian lượt này: ${Number(latestPlayObj.elapsedSec).toFixed(1)} giây`;
      document.getElementById('lb-my-breakdown').textContent =
        `Điện: ${Number(latestPlayObj.powerScore).toFixed(2)}/6đ (${latestPlayObj.usedKw}/${latestPlayObj.targetKw}kW) · Gió: ${Number(latestPlayObj.airflowScore).toFixed(2)}/4đ (${latestPlayObj.usedU}/22U)`;

      const codeBox = document.getElementById('lb-my-gift-box');
      if (latestPlayObj.giftCode && latestPlayObj.giftCode !== '-') {
        codeBox.style.display = 'block';
        document.getElementById('lb-my-gift-code').textContent = `${latestPlayObj.giftCode} · ${latestPlayObj.tierLabel}`;
      } else {
        codeBox.style.display = 'none';
      }
    } else if (mySummaryCol && lbLayout) {
      mySummaryCol.style.display = 'none';
      lbLayout.style.gridTemplateColumns = '1fr';
    }

    renderLeaderboardRows(ranked, latestPlayObj);

    // If browsing leaderboard and Cloud Sync URL is configured, refresh from Google Drive!
    if (!latestPlayObj) {
      window.DCM.CloudSync?.fetchCloudLeaderboard().then(cloudRows => {
        if (cloudRows && cloudRows.length > 0) renderLeaderboardRows(cloudRows, null);
      });
    }

    document.getElementById('modal-leaderboard')?.classList.add('open');

    if (startAutoReset) {
      if (holdBtn) holdBtn.style.display = 'inline-flex';
      const resetSec = window.DCM.State.state.config.resultAutoResetSec || 15;
      window.DCM.Timer.startResultWatchdog(
        resetSec,
        (sec, paused) => {
          if (holdBtn) {
            holdBtn.textContent = paused
              ? 'Đang giữ màn hình (Chạm để đếm tiếp)'
              : `Giữ màn hình (Tự về màn chính ${sec}s)`;
          }
        },
        () => goToAttract()
      );
    } else if (holdBtn) {
      holdBtn.style.display = 'none';
    }
  }

  // ===================== VIRTUAL TOUCH KEYBOARD HELPER FOR KIOSK =====================
  function initVirtualKeyboard() {
    const vkb = document.getElementById('kiosk-vkb');
    const toggleBtn = document.getElementById('btn-toggle-vkb');
    const nameInp = document.getElementById('reg-player-name');
    const phoneInp = document.getElementById('reg-player-phone');
    if (!vkb) return;

    const ROWS_TEXT = [
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
      ['Z', 'X', 'C', 'V', 'B', 'N', 'M', 'SPACE', '⌫']
    ];
    const ROWS_NUM = [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '⌫']
    ];

    function renderKeys(isNumeric) {
      vkb.innerHTML = '';
      const rows = isNumeric ? ROWS_NUM : ROWS_TEXT;
      rows.forEach(row => {
        const rEl = document.createElement('div');
        rEl.className = 'vkb-row';
        row.forEach(k => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'vkb-key';
          if (k === 'SPACE') {
            b.style.minWidth = '150px';
            b.textContent = 'Dấu cách';
          } else {
            b.textContent = k;
          }
          b.addEventListener('click', () => {
            const target = activeVkbInput || nameInp;
            if (!target) return;
            window.DCM.Sound?.playClick();
            if (k === '⌫') {
              target.value = target.value.slice(0, -1);
            } else if (k === 'SPACE') {
              target.value += ' ';
            } else {
              target.value += k;
            }
            target.focus();
          });
          rEl.appendChild(b);
        });
        vkb.appendChild(rEl);
      });
    }

    nameInp?.addEventListener('focus', () => {
      activeVkbInput = nameInp;
      if (vkb.classList.contains('show')) renderKeys(false);
    });

    phoneInp?.addEventListener('focus', () => {
      activeVkbInput = phoneInp;
      if (vkb.classList.contains('show')) renderKeys(true);
    });

    toggleBtn?.addEventListener('click', () => {
      const showing = vkb.classList.toggle('show');
      if (showing) {
        renderKeys(activeVkbInput === phoneInp);
      }
    });
  }

  // ===================== EXIT GAME HANDLER (REQ #2) =====================
  function attemptExitGame() {
    window.DCM.Timer.stopRoundTimer();
    window.DCM.Timer.stopResultWatchdog();
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    window.close();
    // Fallback if opened in normal browser tab where script window.close() is restricted
    setTimeout(() => {
      const msg = document.getElementById('exit-fallback-msg');
      if (msg) {
        msg.textContent = 'Đã thoát chế độ toàn màn hình. Bạn có thể đóng tab trình duyệt hoặc nhấn Alt + F4.';
      }
    }, 250);
  }

  function bindGlobalUIEvents() {
    // Attract Screen Actions
    document.getElementById('btn-attract-start')?.addEventListener('click', e => {
      e.stopPropagation();
      openRegistrationModal();
    });
    document.getElementById('btn-attract-leaderboard')?.addEventListener('click', e => {
      e.stopPropagation();
      window.DCM.Sound?.playClick();
      openLeaderboardModal(null, false);
    });
    document.getElementById('btn-attract-exit')?.addEventListener('click', e => {
      e.stopPropagation();
      window.DCM.Sound?.playClick();
      document.getElementById('modal-exit')?.classList.add('open');
    });

    // Registration Modal Actions
    document.getElementById('btn-submit-register')?.addEventListener('click', validateAndSubmitRegistration);
    document.getElementById('btn-cancel-register')?.addEventListener('click', goToAttract);
    document.getElementById('reg-player-phone')?.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.isComposing) validateAndSubmitRegistration();
    });

    // Mission Pop-up Action
    document.getElementById('btn-confirm-mission')?.addEventListener('click', beginCountdownFromMissionPopup);

    // Header Navigation & Game Controls
    document.getElementById('btn-home-screen')?.addEventListener('click', () => {
      window.DCM.Sound?.playClick();
      goToAttract();
    });

    document.getElementById('btn-open-leaderboard')?.addEventListener('click', () => {
      if (window.DCM.State.state.screen === 'PLAYING') {
        showToast('Hãy hoàn thành lượt chơi 45s để xem thứ hạng của bạn!', true);
        return;
      }
      window.DCM.Sound?.playClick();
      openLeaderboardModal(null, false);
    });

    document.getElementById('btn-exit-game')?.addEventListener('click', () => {
      window.DCM.Sound?.playClick();
      document.getElementById('modal-exit')?.classList.add('open');
    });
    document.getElementById('btn-cancel-exit')?.addEventListener('click', () => {
      document.getElementById('modal-exit')?.classList.remove('open');
    });
    document.getElementById('btn-confirm-exit')?.addEventListener('click', attemptExitGame);

    // Gameplay Reset & Submit
    document.getElementById('btn-reset-round')?.addEventListener('click', () => {
      if (window.DCM.State.state.screen !== 'PLAYING') return;
      window.DCM.Sound?.playClick();
      prepareRoundAndShowTargetPopup();
    });

    document.getElementById('btn-finish-round')?.addEventListener('click', () => {
      finishRound('submit');
    });

    document.getElementById('btn-compact-rack')?.addEventListener('click', () => {
      if (window.DCM.State.state.screen !== 'PLAYING') return;
      const shifted = window.DCM.RackEngine.compactRack();
      window.DCM.Sound?.playClick();
      showToast(shifted.length > 0 ? 'Đã dồn gọn các thiết bị xuống đáy tủ 22U!' : 'Các thiết bị trong tủ đã xếp sát nhau');
    });

    // Sound Toggle
    const muteBtn = document.getElementById('btn-toggle-sound');
    muteBtn?.addEventListener('click', () => {
      const cfg = window.DCM.State.state.config;
      const next = !cfg.soundEnabled;
      window.DCM.State.updateConfig({ soundEnabled: next });
      muteBtn.style.opacity = next ? '1' : '0.45';
      showToast(next ? 'Đã bật âm thanh' : 'Đã tắt âm thanh');
    });

    // Quick-Dock 0 kW Panels
    document.querySelectorAll('[data-quick-stt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.DCM.State.state.screen !== 'PLAYING') return;
        const stt = Number(btn.dataset.quickStt);
        const dev = window.DCM.CATALOG_50.find(d => d.stt === stt);
        if (!dev) return;
        const res = window.DCM.RackEngine.mountDevice(dev, null);
        if (res.ok) onAfterMount(res.item);
        else {
          window.DCM.Sound?.playError();
          showToast(res.reason, true);
        }
      });
    });

    // 3D Camera Presets
    document.querySelectorAll('[data-cam-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-cam-preset]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        window.DCM.Rack3DScene.setCameraPreset(btn.dataset.camPreset);
        document.getElementById('btn-spin-3d')?.classList.remove('active');
      });
    });

    document.getElementById('btn-spin-3d')?.addEventListener('click', e => {
      const on = window.DCM.Rack3DScene.toggleAutoSpin();
      e.currentTarget.classList.toggle('active', on);
    });

    // Leaderboard Footer Actions
    document.getElementById('btn-hold-result')?.addEventListener('click', () => {
      const holdBtn = document.getElementById('btn-hold-result');
      window.DCM.Timer.togglePauseResultWatchdog((sec, paused) => {
        if (holdBtn) {
          holdBtn.textContent = paused
            ? 'Đang giữ màn hình (Chạm để đếm tiếp)'
            : `Giữ màn hình (Tự về màn chính ${sec}s)`;
        }
      });
    });

    document.getElementById('btn-lb-new-player')?.addEventListener('click', openRegistrationModal);
    document.getElementById('btn-lb-replay-same')?.addEventListener('click', () => {
      if (window.DCM.State.state.currentPlayer.name) {
        prepareRoundAndShowTargetPopup();
      } else {
        openRegistrationModal();
      }
    });
    document.getElementById('btn-lb-home')?.addEventListener('click', goToAttract);

    window.DCM.State.on('rackChanged', evt => {
      updateHUD(evt.metrics);
      renderCatalogCards();
    });
  }

  function init() {
    initVirtualKeyboard();
    renderCategoryTabs();
    renderCatalogCards();
    bindGlobalUIEvents();
    goToAttract();
  }

  window.DCM.UI = {
    init,
    showToast,
    onAfterMount,
    openRulesFromAttract: openRegistrationModal,
    goToAttract
  };
})();
