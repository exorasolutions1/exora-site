/**
 * Exora Solutions - contact form handler
 * Saves each enquiry to the Google Sheet and emails exorasolutions1@gmail.com
 */
const SHEET_ID = "1ry1oDn-Jypqhjvw9B7NemrmcpuqyKJr3N4Nmav1a4PA";
const NOTIFY_EMAIL = "exorasolutions1@gmail.com";

function doPost(e) {
  const p = (e && e.parameter) || {};
  const name = String(p.name || "").trim().slice(0, 100);
  const phone = String(p.phone || "").trim().slice(0, 30);
  const program = String(p.program || "").slice(0, 100);
  const want = String(p.want || "").slice(0, 100);
  const page = String(p.page || "").slice(0, 300);

  if (!name || phone.replace(/\D/g, "").length < 10) {
    return json_({ ok: false, error: "invalid" });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp", "Name", "Mobile", "Program", "Would like", "Page"]);
      sheet.getRange(1, 1, 1, 6).setFontWeight("bold");
    }
    // leading apostrophe keeps phone numbers as text
    sheet.appendRow([new Date(), name, "'" + phone, program, want, page]);
  } finally {
    lock.releaseLock();
  }

  try {
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: "New enquiry: " + name + " (" + want + ")",
      body:
        "A new enquiry came in from the Exora Solutions website.\n\n" +
        "Name: " + name + "\n" +
        "Mobile: " + phone + "\n" +
        "Program: " + program + "\n" +
        "Would like: " + want + "\n\n" +
        "Sheet: https://docs.google.com/spreadsheets/d/" + SHEET_ID + "/edit"
    });
  } catch (err) {
    // the lead is already saved in the sheet even if email fails
  }

  return json_({ ok: true });
}

function doGet() {
  return json_({ ok: true, message: "Exora leads endpoint is running." });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
