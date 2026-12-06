// Paste this into Extensions → Apps Script of your RSVP Google Sheet.
// Every RSVP from the website adds one row: Name | Response (Accept / Decline).

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(["Name", "Response"]);

    const p = (e && e.parameter) || {};
    let name = String(p.name || "").trim().slice(0, 200);
    if (!name) return reply({ ok: false, error: "missing name" });
    // Stop a name like "=SUM(...)" from being treated as a formula
    if (/^[=+\-@]/.test(name)) name = "'" + name;
    const response = p.response === "Accept" ? "Accept" : "Decline";

    sheet.appendRow([name, response]);
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
