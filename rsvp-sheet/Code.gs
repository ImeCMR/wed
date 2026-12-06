// Paste this into Extensions → Apps Script of your RSVP Google Sheet.
// Every RSVP from the website adds one row: Name | Response (Accept / Decline) | Password.
//
// Replace PASTE-YOUR-SECRET-HERE with the same secret text you put in Vercel's RSVP_SECRET,
// so only your website (not anyone who finds this script's link) can add rows.
const SECRET = "PASTE-YOUR-SECRET-HERE";

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (!SECRET || SECRET === "PASTE-YOUR-SECRET-HERE" || p.secret !== SECRET) return reply({ ok: false, error: "forbidden" });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(["Name", "Response", "Password"]);
    else if (sheet.getRange(1, 3).getValue() === "") sheet.getRange(1, 3).setValue("Password");

    const name = safe(String(p.name || "").trim().slice(0, 200));
    if (!name) return reply({ ok: false, error: "missing name" });
    const response = p.response === "Accept" ? "Accept" : "Decline";
    const code = safe(String(p.code || "").trim().slice(0, 100));

    sheet.appendRow([name, response, code]);
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Stop text like "=SUM(...)" from being treated as a formula
function safe(text) {
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
