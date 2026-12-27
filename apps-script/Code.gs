// Telliusco Website Lead Capture
// Deploy as Web App: Execute as "Me", Access "Anyone"
var SPREADSHEET_ID = '1NLlEQSPZPdSzXQ9sBg2-U_Gz4m2ud1ZaLSlATthdP6I';
var NOTIFY_EMAIL = 'info@telliusco.com';
var DRIVE_FOLDER_NAME = 'Telliusco Resumes';
// The form submits the visible option text, so inquiry_type arrives in the visitor's language
var EMPLOYER_PREFIXES = ['Employer', '고용주', 'Empleador'];
function doPost(e) {
  try {
    var p = e.parameter || {};
    var type = p.inquiry_type || '';
    var isEmployer = EMPLOYER_PREFIXES.some(function (prefix) { return type.indexOf(prefix) === 0; });
    var lang = detectLang(type);
    var now = new Date();
    var sheetName = isEmployer ? 'Hire Leads' : 'Apply Leads';
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var sheet = ss.getSheetByName(sheetName);
    var resumeUrl = 'No file';
    if (p.resume_data) {
      // The form sends the file as base64 text, not as an uploaded file
      var blob = Utilities.newBlob(Utilities.base64Decode(p.resume_data), p.resume_mimetype || 'application/octet-stream', p.resume_filename || 'resume');
      var folder = getOrCreateFolder(DRIVE_FOLDER_NAME);
      var file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      resumeUrl = file.getUrl();
    }
    var row;
    if (isEmployer) {
      var details = 'Worksite: ' + (p.city_state || '') + '\nPositions needed: ' + (p.desired_role || '') + '\nWorkers needed by: ' + (p.availability || '');
      row = [now, p.company || '', p.name || '', p.email || '', p.phone || '', '', '', '', '', '', details + '\n\n' + (p.message || ''), 'Website', lang];
    } else {
      row = [now, p.name || '', p.email || '', p.phone || '', p.city_state || '', p.desired_role || '', p.availability || '', p.message || '', resumeUrl, 'Website', lang];
    }
    sheet.appendRow(row);
    var subject = 'New ' + (isEmployer ? 'Hire' : 'Apply') + ' Lead: ' + (p.name || p.company || '');
    var body = 'New lead from telliusco.com\n\n' + 'Type: ' + type + '\n' + 'Name: ' + (p.name || '') + '\n' + 'Company: ' + (p.company || '') + '\n' + 'Email: ' + (p.email || '') + '\n' + 'Phone: ' + (p.phone || '') + '\n' + (isEmployer ? 'Worksite: ' : 'City / State: ') + (p.city_state || '') + '\n' + (isEmployer ? 'Positions needed: ' : 'Desired role: ') + (p.desired_role || '') + '\n' + (isEmployer ? 'Workers needed by: ' : 'Available from: ') + (p.availability || '') + '\n' + 'Message: ' + (p.message || '') + '\n' + (resumeUrl !== 'No file' ? 'Resume: ' + resumeUrl + '\n' : '') + '\nLogged to: ' + sheetName;
    try {
      MailApp.sendEmail(NOTIFY_EMAIL, subject, body);
    } catch (mailErr) {
      // The lead is already in the sheet; reporting a failure would make the visitor send it twice
      console.error('Lead saved but notification email failed: ' + mailErr);
    }
    return ContentService.createTextOutput(JSON.stringify({ok: true})).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, error: String(err)})).setMimeType(ContentService.MimeType.JSON);
  }
}
function detectLang(type) {
  if (/[가-힣]/.test(type)) return 'ko';
  if (/^(Empleador|Busco empleo)/.test(type)) return 'es';
  return 'en';
}
function getOrCreateFolder(name) {
  var folders = DriveApp.getFoldersByName(name);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(name);
}
function doGet() {
  return ContentService.createTextOutput('Telliusco lead endpoint is live.');
}
