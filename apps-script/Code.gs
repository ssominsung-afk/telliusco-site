// Telliusco Website Lead Capture
// Deploy as Web App: Execute as "Me", Access "Anyone"

var SPREADSHEET_ID = '1NLlEQSPZPdSzXQ9sBg2-U_Gz4m2ud1ZaLSlATthdP6I';
var NOTIFY_EMAIL = 'simon@telliusco.com';
var DRIVE_FOLDER_NAME = 'Telliusco Resumes';
// The form submits the visible option text, so inquiry_type arrives in the visitor's language
var EMPLOYER_PREFIXES = ['Employer', '고용주', 'Empleador'];

// New-hire packet at telliusco.com/onboarding. [field name on the page, column header]
// It holds SSNs and bank details, so it goes to its own spreadsheet, visible only to the script owner until they share it.
// The spreadsheet is created on the first submission.
var ONBOARDING_FILE_NAME = 'Telliusco Onboarding Forms (Confidential)';
var ONBOARDING_FIELDS = [
  ['first_name', 'First Name'],
  ['middle_name', 'Middle Name'],
  ['last_name', 'Last Name'],
  ['phone', 'Phone'],
  ['email', 'Email'],
  ['position', 'Position Applied For'],
  ['position_other', 'Position (Other)'],
  ['date_available', 'Date Available'],
  ['address', 'Address'],
  ['city', 'City'],
  ['state', 'State'],
  ['zip', 'ZIP'],
  ['date_of_birth', 'Date of Birth'],
  ['ssn', 'Social Security No.'],
  ['documents_ready', 'Documents Ready'],
  ['us_citizen', 'US Citizen'],
  ['work_authorized', 'Authorized to Work'],
  ['felony', 'Felony Conviction'],
  ['felony_explain', 'Felony Explanation'],
  ['hs_name', 'High School'],
  ['hs_location', 'High School Location'],
  ['hs_from', 'High School From'],
  ['hs_to', 'High School To'],
  ['hs_completed', 'High School Completed'],
  ['hs_credential', 'High School Diploma'],
  ['college_name', 'College'],
  ['college_location', 'College Location'],
  ['college_from', 'College From'],
  ['college_to', 'College To'],
  ['college_completed', 'College Completed'],
  ['college_credential', 'College Degree'],
  ['training_name', 'Other Training'],
  ['training_location', 'Other Training Location'],
  ['training_from', 'Other Training From'],
  ['training_to', 'Other Training To'],
  ['training_completed', 'Other Training Completed'],
  ['training_credential', 'Other Training Certificate'],
  ['emp1_name', 'Employer 1'],
  ['emp1_phone', 'Employer 1 Phone'],
  ['emp1_address', 'Employer 1 Address'],
  ['emp1_supervisor', 'Employer 1 Supervisor'],
  ['emp1_title', 'Employer 1 Job Title'],
  ['emp1_duties', 'Employer 1 Responsibilities'],
  ['emp1_from', 'Employer 1 From'],
  ['emp1_to', 'Employer 1 To'],
  ['emp1_may_contact', 'Employer 1 May Contact'],
  ['emp1_reason_left', 'Employer 1 Reason for Leaving'],
  ['emp1_start_pay', 'Employer 1 Starting Salary'],
  ['emp1_end_pay', 'Employer 1 Ending Salary'],
  ['emp2_name', 'Employer 2'],
  ['emp2_phone', 'Employer 2 Phone'],
  ['emp2_address', 'Employer 2 Address'],
  ['emp2_supervisor', 'Employer 2 Supervisor'],
  ['emp2_title', 'Employer 2 Job Title'],
  ['emp2_duties', 'Employer 2 Responsibilities'],
  ['emp2_from', 'Employer 2 From'],
  ['emp2_to', 'Employer 2 To'],
  ['emp2_may_contact', 'Employer 2 May Contact'],
  ['emp2_reason_left', 'Employer 2 Reason for Leaving'],
  ['emp2_start_pay', 'Employer 2 Starting Salary'],
  ['emp2_end_pay', 'Employer 2 Ending Salary'],
  ['ref1_name', 'Reference 1'],
  ['ref1_company', 'Reference 1 Company/Title'],
  ['ref1_email', 'Reference 1 Email'],
  ['ref1_phone', 'Reference 1 Phone'],
  ['ref1_relationship', 'Reference 1 Relationship'],
  ['ref2_name', 'Reference 2'],
  ['ref2_company', 'Reference 2 Company/Title'],
  ['ref2_email', 'Reference 2 Email'],
  ['ref2_phone', 'Reference 2 Phone'],
  ['ref2_relationship', 'Reference 2 Relationship'],
  ['background_consent', 'Background Check Consent'],
  ['sign_certification', 'Signature: Certification'],
  ['drug_screen_types', 'Drug Screening Types'],
  ['sign_drug_screen', 'Signature: Drug Screen'],
  ['sign_policy', 'Signature: Company Policy'],
  ['emergency_name', 'Emergency Contact'],
  ['emergency_relationship', 'Emergency Relationship'],
  ['emergency_phone', 'Emergency Phone'],
  ['emergency_phone_alt', 'Emergency Alternate Phone'],
  ['pay_method', 'Payroll Method'],
  ['bank_name', 'Bank Name'],
  ['account_type', 'Account Type'],
  ['routing_number', 'Routing Number'],
  ['account_number', 'Account Number'],
  ['sign_deposit', 'Signature: Direct Deposit'],
  ['heard_from', 'Heard About Job From'],
  ['heard_from_other', 'Heard From (Other)'],
  ['forced_referral_fee', 'Forced Referral Fee'],
  ['has_ride', 'Has Vehicle/Ride'],
  ['forced_vehicle_fee', 'Forced Vehicle Fee'],
  ['factory_experience', 'Factory Experience'],
  ['understands_plant', 'Understands Plant Environment'],
  ['sign_prescreening', 'Signature: Pre-Screening'],
  ['is_contractor', '1099 Contractor'],
  ['contract_start', 'Contract Start'],
  ['contract_end', 'Contract Finish'],
  ['contract_mail_name', '1099 Mail Name'],
  ['contract_mail_address', '1099 Mail Address'],
  ['contract_mail_city', '1099 Mail City/State/ZIP'],
  ['contract_mail_phone', '1099 Mail Phone'],
  ['contract_tax_id', '1099 Federal Tax ID'],
  ['sign_contract', 'Signature: Contractor'],
  ['work_state', 'Work State'],
  ['ga4_status', 'G-4 Marital Status'],
  ['ga4_dependents', 'G-4 Line 4 Dependents'],
  ['ga4_ws_a', 'G-4 Worksheet A'],
  ['ga4_ws_b', 'G-4 Worksheet B'],
  ['ga4_ws_c', 'G-4 Worksheet C'],
  ['ga4_ws_d', 'G-4 Worksheet D'],
  ['ga4_ws_e', 'G-4 Worksheet E'],
  ['ga4_ws_f', 'G-4 Worksheet F'],
  ['ga4_ws_g', 'G-4 Worksheet G'],
  ['ga4_ws_h', 'G-4 Line 5 (Worksheet H)'],
  ['ga4_additional', 'G-4 Line 6 Additional Withholding'],
  ['ga4_total', 'G-4 Line 7 Total Allowances'],
  ['ga4_exempt_a', 'G-4 Line 8a Exempt'],
  ['ga4_exempt_b', 'G-4 Line 8b Exempt'],
  ['ga4_my_state', 'G-4 8b State of Residence'],
  ['ga4_spouse_state', 'G-4 8b Spouse State'],
  ['sign_ga4', 'Signature: G-4'],
  ['al4_exemption', 'A-4 Lines 1-3 Exemption'],
  ['al4_dependents', 'A-4 Line 4 Dependents'],
  ['al4_additional', 'A-4 Line 5 Additional Amount'],
  ['sign_al4', 'Signature: A-4'],
  ['w4_status', 'W-4 1(c) Filing Status'],
  ['w4_nonresident', 'W-4 Nonresident Alien'],
  ['w4_two_jobs', 'W-4 2(c) Two Jobs'],
  ['w4_children', 'W-4 3(a) Children'],
  ['w4_other_dependents', 'W-4 3(b) Other Dependents'],
  ['w4_credits', 'W-4 Step 3 Total'],
  ['w4_other_income', 'W-4 4(a) Other Income'],
  ['w4_deductions', 'W-4 4(b) Deductions'],
  ['w4_extra', 'W-4 4(c) Extra Withholding'],
  ['w4_exempt', 'W-4 Exempt'],
  ['sign_w4', 'Signature: W-4'],
  ['submission_type', 'Submission Type'],
  ['lang', 'Language'],
  ['form_version', 'Form Version'],
  ['user_agent', 'Browser']
];
// Filled by the script, after the fields above
var ONBOARDING_FILE_COLUMNS = ['W-4 PDF', 'State Form PDF', 'Tax Forms Status', 'State Must Review'];
var TAX_FORMS_CURRENT = 'CURRENT';
var ONBOARDING_FOLDER_NAME = 'Telliusco Tax Forms (Confidential)';
var ONBOARDING_OLD_FOLDER_NAME = 'OLD VERSIONS - DO NOT USE';
// Left blank for HR to fill in on the sheet
var ONBOARDING_HR_COLUMNS = ['HR: Drug Screen Witness', 'HR: Telliusco Contract Signature', 'HR: Notes'];

function doPost(e) {
  try {
    var p = e.parameter || {};
    if (p.form_type === 'onboarding') return saveOnboarding(p);
    var type = p.inquiry_type || '';
    var isEmployer = EMPLOYER_PREFIXES.some(function (prefix) { return type.indexOf(prefix) === 0; });
    var lang = detectLang(type);
    var now = new Date();

    var sheetName = isEmployer ? 'Hire Leads' : 'Apply Leads';
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var sheet = ss.getSheetByName(sheetName);

    // Handle resume upload (base64 fields sent by the website form)
    var resumeUrl = 'No file';
    if (p.resume_data) {
      try {
        var resumeBlob = Utilities.newBlob(
          Utilities.base64Decode(p.resume_data),
          p.resume_mimetype || 'application/pdf',
          p.resume_filename || 'resume.pdf'
        );
        var folder = getOrCreateFolder(DRIVE_FOLDER_NAME);
        // Not shared by link: only people with access to the folder can open resumes
        var file = folder.createFile(resumeBlob);
        resumeUrl = file.getUrl();
      } catch (ex) {
        resumeUrl = 'Upload failed: ' + ex;
      }
    }

    var row;
    if (isEmployer) {
      // Timestamp, Company, Contact, Email, Phone, CityState, RoleNeeded, Headcount, StartDate, Shift, Message, Source, Lang
      row = [now, p.company || '', p.name || '', p.email || '', p.phone || '',
        p.city_state || '', p.desired_role || '', '', p.availability || '', '',
        p.message || '', 'Website', lang];
    } else {
      // Timestamp, FullName, Email, Phone, CityState, DesiredRole, Availability, Message, ResumeURL, Source, Lang
      row = [now, p.name || '', p.email || '', p.phone || '',
        p.city_state || '', p.desired_role || '', p.availability || '',
        p.message || '', resumeUrl, 'Website', lang];
    }
    sheet.appendRow(row);

    // Email notification
    try {
      var subject = 'New ' + (isEmployer ? 'Hire' : 'Apply') + ' Lead: ' + (p.name || p.company || '') + ' - ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
      var body = 'New lead from telliusco.com\n\n'
        + 'Type: ' + type + '\n'
        + 'Name: ' + (p.name || '') + '\n'
        + 'Company: ' + (p.company || '') + '\n'
        + 'Email: ' + (p.email || '') + '\n'
        + 'Phone: ' + (p.phone || '') + '\n';
      if (isEmployer) {
        body += 'Worksite City/State: ' + (p.city_state || '') + '\n'
          + 'Positions Needed: ' + (p.desired_role || '') + '\n'
          + 'Workers Needed By: ' + (p.availability || '') + '\n';
      } else {
        body += 'City/State: ' + (p.city_state || '') + '\n'
          + 'Desired Role: ' + (p.desired_role || '') + '\n'
          + 'Availability: ' + (p.availability || '') + '\n';
      }
      body += 'Message: ' + (p.message || '') + '\n'
        + (resumeUrl !== 'No file' ? 'Resume: ' + resumeUrl + '\n' : '')
        + '\nLogged to: ' + sheetName;
      MailApp.sendEmail(NOTIFY_EMAIL, subject, body);
    } catch (mailErr) {
      // The lead is already in the sheet; reporting a failure would make the visitor send it twice
      console.error('Lead saved but notification email failed: ' + mailErr);
    }

    return ContentService.createTextOutput(JSON.stringify({ok: true}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, error: String(err)}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function saveOnboarding(p) {
  var taxOnly = p.submission_type === 'Tax forms only';
  if (!p.first_name || !p.last_name || !p.phone || !(taxOnly ? p.ssn && p.sign_w4 : p.sign_certification)) throw new Error('Missing required onboarding fields');
  var fullName = [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(' ');

  // work_state is only sent when the tax forms were filled in, so not for 1099 contractors
  var w4Url = p.work_state ? saveTaxForm(p.w4_pdf, fullName + ' - W-4') : '';
  var stateUrl = p.work_state === 'Georgia' ? saveTaxForm(p.state_pdf, fullName + ' - Georgia G-4')
    : p.work_state === 'Alabama' ? saveTaxForm(p.state_pdf, fullName + ' - Alabama A-4') : '';
  // The states ask employers to send these in or call: G-4 exempt or over 14 allowances, A-4 with 8 or more dependents
  var review = p.work_state === 'Georgia' && (p.ga4_exempt_a || p.ga4_exempt_b || Number(p.ga4_total) > 14) ? 'Mail G-4 to Georgia DOR'
    : p.work_state === 'Alabama' && Number(p.al4_dependents) >= 8 ? 'Verify A-4 with Alabama DOR' : '';

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = getOrCreateOnboardingFile();
    var sheet = ss.getSheets()[0];
    var fileUrl = ss.getUrl();
    if (p.work_state) retireOldTaxForms(sheet, p);
    sheet.appendRow([new Date()].concat(ONBOARDING_FIELDS.map(function (f) { return asPlainText(p[f[0]]); }),
      [w4Url, stateUrl, p.work_state ? TAX_FORMS_CURRENT : '', review]));
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  try {
    // Personal answers stay in the sheet; the email only says who submitted
    MailApp.sendEmail(NOTIFY_EMAIL, (taxOnly ? 'Corrected Tax Forms: ' : 'New Onboarding Packet: ') + fullName.slice(0, 100).replace(/[\r\n]+/g, ' '),
      (taxOnly ? 'New tax forms were submitted. The earlier ones were moved to "' + ONBOARDING_OLD_FOLDER_NAME + '".\n\n' : 'A new-hire packet was submitted at telliusco.com/onboarding.\n\n')
      + 'Name: ' + fullName + '\nPhone: ' + p.phone + '\nPosition: ' + (p.position_other || p.position || '')
      + '\n\nOpen the sheet: ' + fileUrl
      + '\n\nTo fix a mistake in the tax forms, have the employee fill in and sign only those again: https://www.telliusco.com/onboarding?forms=tax');
  } catch (mailErr) {
    console.error('Onboarding packet saved but notification email failed: ' + mailErr);
  }
  return ContentService.createTextOutput(JSON.stringify({ok: true, form: 'onboarding'}))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateOnboardingFile() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('ONBOARDING_SPREADSHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  var ss = SpreadsheetApp.create(ONBOARDING_FILE_NAME);
  var sheet = ss.getSheets()[0];
  sheet.appendRow(['Submitted'].concat(ONBOARDING_FIELDS.map(function (f) { return f[1]; }), ONBOARDING_FILE_COLUMNS, ONBOARDING_HR_COLUMNS));
  sheet.setFrozenRows(1);
  props.setProperty('ONBOARDING_SPREADSHEET_ID', ss.getId());
  return ss;
}

// Returns the link for the sheet. A failure is written there instead: the row still holds every answer and signature
function saveTaxForm(base64, name) {
  if (!base64) return 'PDF missing: fill in from this row';
  try {
    var bytes = Utilities.base64Decode(base64);
    if (Utilities.newBlob(bytes.slice(0, 5)).getDataAsString() !== '%PDF-') throw new Error('not a PDF');
    var date = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH.mm');
    var safeName = name.slice(0, 150).replace(/[\r\n\/\\]+/g, ' ') + ' - signed ' + date + '.pdf';
    return getOrCreateTaxFolder().createFile(Utilities.newBlob(bytes, 'application/pdf', safeName)).getUrl();
  } catch (err) {
    return 'PDF not saved: fill in from this row (' + String(err).slice(0, 200) + ')';
  }
}

// One person, one current set: earlier PDFs are renamed and moved aside, never deleted, and their row is marked.
// Name and phone also match, so a correction to a mistyped SSN still replaces the first version
function retireOldTaxForms(sheet, p) {
  var rows = sheet.getDataRange().getValues();
  var col = {};
  rows[0].forEach(function (title, i) { col[title] = i; });
  var digits = function (v) { return String(v || '').replace(/\D/g, ''); };
  var same = function (a, b) { return String(a).trim().toLowerCase() === String(b).trim().toLowerCase(); };
  for (var r = 1; r < rows.length; r++) {
    var row = rows[r];
    if (row[col['Tax Forms Status']] !== TAX_FORMS_CURRENT) continue;
    var match = digits(row[col['Social Security No.']]) === digits(p.ssn)
      || (same(row[col['First Name']], p.first_name) && same(row[col['Last Name']], p.last_name) && digits(row[col['Phone']]) === digits(p.phone));
    if (!match) continue;
    var status = 'REPLACED by a newer submission';
    try {
      [row[col['W-4 PDF']], row[col['State Form PDF']]].forEach(function (url) {
        var id = /\/d\/([-\w]+)/.exec(url);
        if (!id) return;
        var file = DriveApp.getFileById(id[1]);
        file.setName('OLD - ' + file.getName());
        file.moveTo(getOrCreateTaxFolder('ONBOARDING_OLD_FOLDER_ID'));
      });
    } catch (err) {
      status += ' (could not move the old PDF: ' + String(err).slice(0, 200) + ')';
    }
    sheet.getRange(r + 1, col['Tax Forms Status'] + 1).setValue(status);
  }
}

// Kept by id, not by name, so a folder someone else shared under the same name is never used
function getOrCreateTaxFolder(property) {
  property = property || 'ONBOARDING_FOLDER_ID';
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty(property);
  if (id) return DriveApp.getFolderById(id);
  var folder = property === 'ONBOARDING_FOLDER_ID' ? DriveApp.createFolder(ONBOARDING_FOLDER_NAME)
    : getOrCreateTaxFolder().createFolder(ONBOARDING_OLD_FOLDER_NAME);
  props.setProperty(property, folder.getId());
  return folder;
}

// The page is public: the leading apostrophe stops Sheets running an answer such as =IMPORTXML(...) as a formula,
// and keeps ZIP codes and phone numbers exactly as typed
function asPlainText(value) {
  return value ? "'" + String(value).slice(0, 2000) : '';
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
