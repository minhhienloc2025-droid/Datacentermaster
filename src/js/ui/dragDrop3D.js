/* ==========================================================================
   DATA CENTER MASTER — TOUCH POINTER DRAG & DROP TO 3D RACK
   Follows ui-ux-pro-max rules:
   - Custom Pointer Events (no HTML5 native DnD bugs on Kiosk touch)
   - Horizontal drag threshold (10px) so vertical scroll in catalog never conflicts
   - Live 3D Hologram U-slot preview inside Three.js Rack
   ========================================================================== */
window.DCM = window.DCM || {};

(function () {
  let activeDrag = null; // { pointerId, dev, startX, startY, dragging, preview }
  let ghostEl = null;

  function init() {
    ghostEl = document.getElementById('drag-ghost');
    const catalogGrid = document.getElementById('catalog-grid');
    if (!catalogGrid || !ghostEl) return;

    catalogGrid.addEventListener('pointerdown', e => {
      if (window.DCM.State.state.screen !== 'PLAYING') return;
      // Let the 1-tap [+ LẮP] button handle its own click cleanly
      if (e.target.closest('.btn-tap-mount')) return;

      const card = e.target.closest('.device-card');
      if (!card) return;
      const devId = card.dataset.devId;
      const dev = window.DCM.CATALOG_50.find(d => d.id === devId);
      if (!dev) return;

      activeDrag = {
        pointerId: e.pointerId,
        dev,
        startX: e.clientX,
        startY: e.clientY,
        dragging: false,
        preview: null
      };
    });

    window.addEventListener('pointermove', e => {
      if (!activeDrag || e.pointerId !== activeDrag.pointerId) return;

      const dx = e.clientX - activeDrag.startX;
      const dy = e.clientY - activeDrag.startY;

      if (!activeDrag.dragging) {
        // If user swipes vertically primarily, cancel drag so catalog scrolls naturally!
        if (Math.abs(dy) > 16 && Math.abs(dy) > Math.abs(dx) * 1.35) {
          activeDrag = null;
          return;
        }
        if (Math.hypot(dx, dy) < 10) return;

        // Start Drag!
        activeDrag.dragging = true;
        const st = window.DCM.State.state;
        const effKw = window.DCM.getEffectiveKw(activeDrag.dev, st.targetKw, st.config.powerMode);
        ghostEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong style="font-size:13px;color:var(--color-foreground);">${activeDrag.dev.name}</strong>
            <span class="chip-u-compact">${activeDrag.dev.u}U</span>
          </div>
          <div id="ghost-slot-hint" class="tabular" style="font-size:13px;font-weight:800;color:var(--color-primary);margin-top:4px;">
            ${effKw.toFixed(1)} kW — Kéo thả vào Tủ Rack 3D
          </div>
        `;
        ghostEl.classList.add('active');
      }

      e.preventDefault();
      ghostEl.style.transform = `translate3d(${e.clientX - 130}px, ${e.clientY - 38}px, 0)`;

      const slotU = window.DCM.Rack3DScene.raycastSlotU(e.clientX, e.clientY);
      const hintLine = document.getElementById('ghost-slot-hint');

      if (slotU !== null) {
        const prev = window.DCM.RackEngine.previewDrop(activeDrag.dev, slotU);
        activeDrag.preview = prev;
        window.DCM.Rack3DScene.showDropPreview(activeDrag.dev, prev.startU, prev.valid);
        ghostEl.classList.toggle('invalid', !prev.valid);
        if (hintLine) {
          if (prev.valid) {
            const endU = prev.startU + activeDrag.dev.u - 1;
            hintLine.style.color = 'var(--color-primary)';
            hintLine.textContent = `Thả gắn khe U${String(prev.startU).padStart(2, '0')}–U${String(endU).padStart(2, '0')}${prev.willAutoShift ? ' (Tự dồn khe)' : ''}`;
          } else {
            hintLine.style.color = 'var(--color-destructive)';
            hintLine.textContent = prev.reason;
          }
        }
      } else {
        activeDrag.preview = null;
        window.DCM.Rack3DScene.hideDropPreview();
        ghostEl.classList.remove('invalid');
      }
    }, { passive: false });

    function finishDrag(e) {
      if (!activeDrag || e.pointerId !== activeDrag.pointerId) return;
      const wasDragging = activeDrag.dragging;
      const dev = activeDrag.dev;
      const slotU = wasDragging ? window.DCM.Rack3DScene.raycastSlotU(e.clientX, e.clientY) : null;
      const prev = activeDrag.preview;

      activeDrag = null;
      ghostEl.classList.remove('active', 'invalid');
      ghostEl.style.transform = 'translate3d(-9999px, -9999px, 0)';
      window.DCM.Rack3DScene.hideDropPreview();

      if (wasDragging && slotU !== null) {
        if (prev && prev.valid) {
          const res = window.DCM.RackEngine.mountDevice(dev, prev.startU);
          if (res.ok) {
            window.DCM.UI?.onAfterMount(res.item);
          }
        } else if (prev && !prev.valid) {
          window.DCM.Sound?.playError();
          window.DCM.UI?.showToast(prev.reason, true);
        }
      }
    }

    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
  }

  window.DCM.DragDrop3D = { init };
})();
