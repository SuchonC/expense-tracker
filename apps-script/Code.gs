/**
 * My Money — optional append endpoint (Google Apps Script).
 *
 * Receives one expense as JSON (sent as text/plain so the browser sends
 * it with no CORS preflight) and appends a single row to Sheet1 columns
 * A:H of YOUR spreadsheet:
 *   A Date | B Description | C Category | D Amount (THB) |
 *   E Paid for her | F Paid for me | G Paid by | H Note
 * (E/F are written as No unless the payload says otherwise.)
 *
 * Deploy steps are in the repo README ("Optional future sync").
 * TL;DR: paste this into script.google.com, set SPREADSHEET_ID below
 * to a spreadsheet you control (or bind the script to that sheet via
 * Extensions > Apps Script), Deploy > Web app, Execute as "Me",
 * Who has access: "Anyone" (so the phone browser can POST; only people
 * who know the secret /exec URL can append — keep it private), then
 * put the /exec URL into config.js APPEND_ENDPOINT_URL.
 */

// PASTE the ID of your own spreadsheet here (from its URL:
// .../spreadsheets/d/<ID>/edit), or leave blank if this script is
// bound to the spreadsheet itself (Extensions > Apps Script), in
// which case getActiveSpreadsheet() below wins automatically.
var SPREADSHEET_ID = 'PASTE_YOUR_SHEET_ID_HERE';

var TAB_NAME = 'Sheet1';
var LOCK_MS = 15000;      // max wait for the script lock
var DUPE_SCAN_ROWS = 50;  // de-dupe against the last N rows

function getSheet_() {
  var ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) { /* unbound */ }
  if (!ss && SPREADSHEET_ID) ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  if (!ss) throw new Error('Spreadsheet not found — set SPREADSHEET_ID in Code.gs.');
  var sh = ss.getSheetByName(TAB_NAME);
  if (!sh) throw new Error('Tab "Sheet1" not found.');
  return sh;
}

function doGet() {
  return jsonOut_({ ok: true, service: 'my-money-append' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(LOCK_MS);
  } catch (err) {
    return jsonOut_({ ok: false, error: 'busy' });
  }
  try {
    return jsonOut_(doAppend_(e));
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (err) { /* already released */ }
  }
}

function doAppend_(e) {
  var payload = {};
  try {
    payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return { ok: false, error: 'invalid JSON' };
  }

  var date = String(payload.date || '').trim();
  var description = String(payload.description || '').trim().slice(0, 200);
  var category = String(payload.category || '').trim().slice(0, 80);
  var amount = Number(payload.amount);
  var paidForHer = payload.paidForHer === true || payload.paidForHer === 'Yes';
  var paidForMe = payload.paidForMe === true || payload.paidForMe === 'Yes';
  var paidBy = String(payload.paidBy || 'Me').trim().slice(0, 40) || 'Me';
  var note = String(payload.note || 'Entered via My Money website').slice(0, 300);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: 'date must be YYYY-MM-DD' };
  if (!description) return { ok: false, error: 'description is required' };
  if (!(isFinite(amount) && amount > 0)) return { ok: false, error: 'amount must be > 0' };

  var sheet = getSheet_();

  // De-dupe: same date + amount + description within the last N rows.
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    var start = Math.max(2, lastRow - DUPE_SCAN_ROWS + 1);
    var rows = sheet.getRange(start, 1, lastRow - start + 1, 4).getValues();
    for (var i = 0; i < rows.length; i++) {
      var d = rows[i][0];
      var dStr = (d instanceof Date)
        ? Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd')
        : String(d).trim();
      var desc = String(rows[i][1] || '').trim().toLowerCase();
      var amt = Number(rows[i][3]);
      if (dStr === date && desc === description.toLowerCase() &&
          isFinite(amt) && Math.abs(amt - amount) < 0.005) {
        return { ok: true, duplicate: true, row: start + i };
      }
    }
  }

  sheet.appendRow([
    date,
    description,
    category,
    amount,
    paidForHer ? 'Yes' : 'No',
    paidForMe ? 'Yes' : 'No',
    paidBy,
    note
  ]);
  return { ok: true, duplicate: false, row: sheet.getLastRow() };
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
