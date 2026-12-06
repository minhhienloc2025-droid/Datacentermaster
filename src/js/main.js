/* ==========================================================================
   DATA CENTER MASTER — KIOSK ENTRY POINT & TOUCH HARDENING
   ========================================================================== */
window.DCM = window.DCM || {};

document.addEventListener('DOMContentLoaded', () => {
  // Harden Kiosk Touchscreen: prevent accidental right-click context menu & pinch-zoom
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('wheel', e => {
    if (e.ctrlKey) e.preventDefault();
  }, { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());

  // Initialize subsystems in deterministic order with resilient error isolation
  try { window.DCM.Rack3DScene.init(); } catch (err) { console.error('3D Scene init warning:', err); }
  try { window.DCM.DragDrop3D.init(); } catch (err) { console.error('DragDrop init warning:', err); }
  try { window.DCM.AdminModal.init(); } catch (err) { console.error('Admin init warning:', err); }
  window.DCM.UI.init();
});
