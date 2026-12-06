/**
 * ============================================================================
 * GOOGLE APPS SCRIPT — TỰ ĐỘNG GHI FILE "GAME-Datacentermaster" TRÊN GOOGLE DRIVE
 * Cách kích hoạt 1 lần (2 phút):
 *   1. Mở https://script.google.com -> Dự án mới (New Project) -> Dán toàn bộ code này.
 *   2. Bấm "Triển khai" (Deploy) -> "Tùy chọn triển khai mới" (New deployment).
 *   3. Chọn loại: "Ứng dụng web" (Web app)
 *      - Thực thi dưới dạng (Execute as): Tôi (Me)
 *      - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 *   4. Bấm Triển khai -> Copy đường link Web App URL (https://script.google.com/macros/s/.../exec)
 *      dán vào ô "Google Drive Auto-Sync URL" trong bảng Admin của Game (hoặc trong src/js/config.js).
 * ============================================================================
 */

const FILE_NAME = 'GAME-Datacentermaster';
const SHEET_RANKING = 'Bang_Xep_Hang';
const SHEET_LOGS = 'Lich_Su_Chi_Tiet';

function getOrCreateSpreadsheet_() {
  const props = PropertiesService.getScriptProperties();
  let fileId = props.getProperty('GAME_SHEET_ID');
  let ss = null;

  if (fileId) {
    try { ss = SpreadsheetApp.openById(fileId); } catch (e) { ss = null; }
  }

  if (!ss) {
    const files = DriveApp.getFilesByName(FILE_NAME);
    if (files.hasNext()) {
      ss = SpreadsheetApp.open(files.next());
    } else {
      ss = SpreadsheetApp.create(FILE_NAME);
    }
    props.setProperty('GAME_SHEET_ID', ss.getId());
  }

  // Sheet 1: Bảng xếp hạng tổng hợp (STT BXH, Tên, SĐT, Số lần chơi...)
  let rankSheet = ss.getSheetByName(SHEET_RANKING);
  if (!rankSheet) {
    rankSheet = ss.getSheets()[0];
    rankSheet.setName(SHEET_RANKING);
    rankSheet.appendRow([
      'Số thứ tự BXH',
      'Tên người chơi',
      'Số điện thoại',
      'Số lần chơi',
      'Điểm cao nhất (/10)',
      'Thời gian nhanh nhất (giây)',
      'Mã nhận quà',
      'Cập nhật lúc'
    ]);
    rankSheet.getRange(1, 1, 1, 8).setFontWeight('bold').setBackground('#0C2D6B').setFontColor('#FFFFFF');
    rankSheet.setFrozenRows(1);
  }

  // Sheet 2: Nhật ký từng lượt chơi
  let logSheet = ss.getSheetByName(SHEET_LOGS);
  if (!logSheet) {
    logSheet = ss.insertSheet(SHEET_LOGS);
    logSheet.appendRow([
      'Thời gian',
      'Tên người chơi',
      'Số điện thoại',
      'Lần chơi thứ',
      'Tổng điểm',
      'Thời gian hoàn thành (giây)',
      'Mục tiêu (kW)',
      'Đạt được (kW)',
      'Số U lấp kín',
      'Mã quà',
      'Trạng thái'
    ]);
    logSheet.getRange(1, 1, 1, 11).setFontWeight('bold').setBackground('#0284C7').setFontColor('#FFFFFF');
    logSheet.setFrozenRows(1);
  }

  return { ss, rankSheet, logSheet };
}

function normalizePhone_(phone, name) {
  const digits = String(phone || '').replace(/\D+/g, '');
  if (digits.indexOf('84') === 0 && digits.length >= 10) return '0' + digits.slice(2);
  if (digits.length >= 7) return digits;
  return 'name_' + String(name || 'khach').trim().toLowerCase();
}

function maskPhone_(phone) {
  const s = String(phone || '').replace(/\s+/g, '');
  if (s.length < 7) return s;
  return s.slice(0, 4) + '***' + s.slice(-3);
}

function rebuildAndReadLeaderboard_(rankSheet, logSheet) {
  const lastRow = logSheet.getLastRow();
  if (lastRow <= 1) {
    if (rankSheet.getLastRow() > 1) {
      rankSheet.getRange(2, 1, rankSheet.getLastRow() - 1, 8).clearContent();
    }
    return [];
  }

  const values = logSheet.getRange(2, 1, lastRow - 1, 11).getValues();
  const map = {};

  for (let i = 0; i < values.length; i++) {
    const [ts, name, rawPhone, , scoreRaw, elapsedRaw, , , , giftCode] = values[i];
    const phone = String(rawPhone || '').replace(/^'/, '');
    const key = normalizePhone_(phone, name);
    const score = Number(scoreRaw || 0);
    const elapsed = Number(elapsedRaw || 45);

    if (!map[key]) {
      map[key] = {
        playerName: String(name || 'Khách'),
        playerPhone: phone,
        playCount: 1,
        totalScore: score,
        elapsedSec: elapsed,
        giftCode: String(giftCode || '-'),
        timestamp: String(ts || ''),
        firstIndex: i
      };
    } else {
      const cur = map[key];
      cur.playCount += 1;
      cur.playerName = String(name || cur.playerName);
      cur.timestamp = String(ts || cur.timestamp);
      const better = (score > cur.totalScore + 0.0001) ||
        (Math.abs(score - cur.totalScore) <= 0.0001 && elapsed < cur.elapsedSec - 0.001);
      if (better) {
        cur.totalScore = score;
        cur.elapsedSec = elapsed;
        cur.giftCode = String(giftCode || cur.giftCode);
      }
    }
  }

  const list = Object.keys(map).map(k => map[k]);
  list.sort((a, b) => {
    if (Math.abs(b.totalScore - a.totalScore) > 0.0001) return b.totalScore - a.totalScore;
    if (Math.abs(a.elapsedSec - b.elapsedSec) > 0.001) return a.elapsedSec - b.elapsedSec;
    return a.firstIndex - b.firstIndex;
  });

  if (rankSheet.getLastRow() > 1) {
    rankSheet.getRange(2, 1, rankSheet.getLastRow() - 1, 8).clearContent();
  }

  const rowsOut = list.map((p, idx) => {
    p.rank = idx + 1;
    p.maskedPhone = maskPhone_(p.playerPhone);
    return [
      p.rank,
      p.playerName,
      "'" + p.playerPhone,
      p.playCount,
      Number(p.totalScore.toFixed(2)),
      Number(p.elapsedSec.toFixed(1)),
      p.giftCode,
      p.timestamp
    ];
  });

  if (rowsOut.length > 0) {
    rankSheet.getRange(2, 1, rowsOut.length, 8).setValues(rowsOut);
  }

  return list;
}

function doGet(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    const { rankSheet, logSheet } = getOrCreateSpreadsheet_();
    const leaderboard = rebuildAndReadLeaderboard_(rankSheet, logSheet);
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, fileName: FILE_NAME, leaderboard }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const { rankSheet, logSheet } = getOrCreateSpreadsheet_();

    if (body.latestPlay) {
      const p = body.latestPlay;
      logSheet.appendRow([
        p.timestamp || new Date().toLocaleString('vi-VN'),
        p.playerName || 'Khách',
        "'" + String(p.playerPhone || ''),
        p.playCount || 1,
        Number(p.totalScore || 0),
        Number(p.elapsedSec || 45),
        Number(p.targetKw || 30),
        Number(p.usedKw || 0),
        Number(p.usedU || 0),
        p.giftCode || '-',
        p.status || ''
      ]);
    }

    const leaderboard = rebuildAndReadLeaderboard_(rankSheet, logSheet);
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, fileName: FILE_NAME, leaderboard }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
