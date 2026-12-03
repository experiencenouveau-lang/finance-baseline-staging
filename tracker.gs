/**
 * Finance Baseline staging tracker.
 * Paste this into the sheet's Extensions > Apps Script, run setup() once,
 * then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 */
var TABS = {
  visit: { name: 'Visits', head: ['Time', 'Tester', 'Page', 'Device', 'Referrer'] },
  signup: { name: 'Sign-ups', head: ['Time', 'Tester', 'Email', 'Bank', 'Form'] },
  feedback: { name: 'Feedback', head: ['Time', 'Tester', 'Page', 'Rating', 'Message', 'Screen'] }
};

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var first = ss.getSheets()[0];
  if (first.getName() !== TABS.visit.name && ss.getSheetByName(TABS.visit.name) === null) first.setName(TABS.visit.name);
  Object.keys(TABS).forEach(function (k) { tab_(ss, TABS[k]); });
}

function tab_(ss, t) {
  var sh = ss.getSheetByName(t.name) || ss.insertSheet(t.name);
  sh.getRange(1, 1, 1, t.head.length).setValues([t.head]).setFontWeight('bold');
  sh.setFrozenRows(1);
  return sh;
}

// Text that starts with = + - @ is stored as plain text, so nobody can plant a formula.
function clean_(v, max) {
  var s = String(v == null ? '' : v).slice(0, max || 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(5000);
  try {
    var d = JSON.parse(e.postData.contents || '{}');
    var t = TABS[d.type];
    if (!t) return out_('ignored');
    var sh = tab_(SpreadsheetApp.getActiveSpreadsheet(), t);
    var when = new Date();
    var row;
    if (d.type === 'visit') row = [when, clean_(d.tester, 40), clean_(d.page, 40), clean_(d.device, 20), clean_(d.referrer, 200)];
    if (d.type === 'signup') row = [when, clean_(d.tester, 40), clean_(d.email, 120), clean_(d.bank, 40), clean_(d.form, 20)];
    if (d.type === 'feedback') row = [when, clean_(d.tester, 40), clean_(d.page, 40), clean_(d.rating, 2), clean_(d.message, 2000), clean_(d.screen, 20)];
    sh.appendRow(row);
    return out_('ok');
  } catch (err) {
    return out_('error');
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return out_('Finance Baseline staging tracker is running.'); }

function out_(msg) { return ContentService.createTextOutput(msg).setMimeType(ContentService.MimeType.TEXT); }
