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
  ['lang', 'Language'],
  ['form_version', 'Form Version']
];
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
  if (!p.first_name || !p.last_name || !p.phone || !p.sign_certification) throw new Error('Missing required onboarding fields');
  var fullName = [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(' ');

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = getOrCreateOnboardingFile();
    var sheet = ss.getSheets()[0];
    var fileUrl = ss.getUrl();
    sheet.appendRow([new Date()].concat(ONBOARDING_FIELDS.map(function (f) { return asPlainText(p[f[0]]); })));
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  try {
    // Personal answers stay in the sheet; the email only says who submitted
    MailApp.sendEmail(NOTIFY_EMAIL, 'New Onboarding Packet: ' + fullName.slice(0, 100).replace(/[\r\n]+/g, ' '),
      'A new-hire packet was submitted at telliusco.com/onboarding.\n\n'
      + 'Name: ' + fullName + '\nPhone: ' + p.phone + '\nPosition: ' + (p.position_other || p.position || '')
      + '\n\nOpen the sheet: ' + fileUrl);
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
  sheet.appendRow(['Submitted'].concat(ONBOARDING_FIELDS.map(function (f) { return f[1]; }), ONBOARDING_HR_COLUMNS));
  sheet.setFrozenRows(1);
  props.setProperty('ONBOARDING_SPREADSHEET_ID', ss.getId());
  return ss;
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
