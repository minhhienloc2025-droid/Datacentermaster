/* ==========================================================================
   DATA CENTER MASTER — GLOBAL GAME CONFIGURATION
   ========================================================================== */
window.DCM = window.DCM || {};

window.DCM.DEFAULT_CONFIG = {
  rackTotalU: 22,
  rackRealInches: 40,
  rackUsableInches: 38.5,
  roundDurationSec: 45,
  resultAutoResetSec: 15,
  rulesIdleResetSec: 40,

  // Power Mode:
  // 'exhibition_boost' -> Keeps all 6 GDD targets [5, 10, 30, 50, 100, 120] kW;
  //                       For >= 50 kW, activates Liquid-Cooled AI Cluster density multiplier so 10/10 is achievable!
  // 'realistic_22u'    -> Uses [5, 10, 15, 20, 28, 35] kW with 1x raw device wattage.
  powerMode: 'exhibition_boost',
  fixedTargetKw: 0, // 0 = random from pool; >0 = lock target kW for tournament
  exhibitionTargetsKw: [5, 10, 30, 50, 100, 120],
  realisticTargetsKw: [5, 10, 15, 20, 28, 35],

  // Max duplicates per non-auxiliary SKU (0 = unlimited)
  maxSkuDuplicates: 3,

  // Scoring & Gift Tiers
  powerScoreWeight: 6.0,
  airflowScoreWeight: 4.0,
  tierAThreshold: 8.0, // >= 8.0 -> Quà Lớn (Hạng A); < 8.0 -> Quà Lưu Niệm (Hạng B)

  // Timeout behavior when overloaded (P_total > P_rack at 00:00):
  // 'strict_trip' -> Breaker tripped (0 pts, invite replay)
  // 'consolation' -> Apply 50% penalty and allow consolation gift
  overloadTimeoutPolicy: 'strict_trip',

  // Audio & Motion
  soundEnabled: true,
  soundVolume: 0.75,
  giftCodePrefix: 'VDCIM',

  // Google Drive / Google Sheets Live Sync Webhook (Apps Script Web App URL for GAME-Datacentermaster)
  googleDriveWebhookUrl: ''
};
