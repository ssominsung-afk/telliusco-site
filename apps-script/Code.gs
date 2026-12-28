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
  ['contract_start', 'Contract Start'],
  ['contract_end', 'Contract Finish'],
  ['contract_mail_name', '1099 Mail Name'],
  ['contract_mail_address', '1099 Mail Address'],
  ['contract_mail_city', '1099 Mail City/State/ZIP'],
  ['contract_mail_phone', '1099 Mail Phone'],
  ['sign_contract', 'Signature: Contractor'],
  ['hire_type', 'Hire Type'],
  ['staff_name', 'Checked By (Staff)'],
  ['identity_checked', 'Offer Accepted and Identity Checked'],
  ['doc1_type', 'I-9 Document 1'],
  ['doc2_type', 'I-9 Document 2'],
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
  ['us_person', 'W-9 U.S. Person'],
  ['w9_name', 'W-9 Line 1 Name'],
  ['w9_business', 'W-9 Line 2 Business Name'],
  ['w9_class', 'W-9 Line 3a Classification'],
  ['w9_llc', 'W-9 LLC Code'],
  ['w9_other', 'W-9 Other Classification'],
  ['w9_foreign_partners', 'W-9 Line 3b Foreign Partners'],
  ['w9_exempt_payee', 'W-9 Exempt Payee Code'],
  ['w9_fatca', 'W-9 FATCA Code'],
  ['w9_accounts', 'W-9 Line 7 Accounts'],
  ['w9_tin', 'W-9 TIN Type'],
  ['w9_ssn', 'W-9 SSN/ITIN'],
  ['w9_ein', 'W-9 EIN'],
  ['w9_backup', 'W-9 Item 2 Crossed Out'],
  ['sign_w9', 'Signature: W-9'],
  ['lang', 'Language'],
  ['form_version', 'Form Version'],
  ['user_agent', 'Browser']
];
// Filled by the script. Titles must stay as they are, because rows are found and updated by them; columns may be moved or added
var ONBOARDING_START_COLUMNS = ['Submitted', 'Last Updated', 'Stage', 'Staff Code', 'Code Valid Until', 'Person Folder'];
var ONBOARDING_FILE_COLUMNS = ['W-4 PDF', 'State Form PDF', 'W-9 PDF', 'Tax Follow-Up', 'Document Photos'];
var ONBOARDING_CODE_DAYS = 60;
// Answers from step 1, kept when step 2 or the tax forms are saved later
var ONBOARDING_STEP1 = /^(position|date_available|email|work_authorized|felony|hs_|college_|training_|emp\d|ref\d|background_consent|sign_certification|heard_from|forced_|has_ride|factory_|understands_|sign_prescreening)/;
var ONBOARDING_TAX = /^(work_state|ga4_|al4_|w4_|w9_|us_person|sign_ga4|sign_al4|sign_w4|sign_w9)/;
var ONBOARDING_FOLDER_NAME = 'Telliusco Onboarding Documents (Confidential)';
var ONBOARDING_OLD_FOLDER_NAME = 'OLD VERSIONS - DO NOT USE';
// Left blank for HR to fill in on the sheet
var ONBOARDING_HR_COLUMNS = ['HR: Identity Checked By', 'HR: Drug Screen Witness', 'HR: Telliusco Contract Signature', 'HR: Notes'];

function doPost(e) {
  try {
    var p = e.parameter || {};
    if (p.form_type === 'onboarding') return saveOnboarding(p);
    if (p.form_type === 'onboarding_lookup') return lookupOnboarding(p);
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

function onboardingReply(o) {
  o.form = 'onboarding';
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// The code opens a person's record on the tablet. It returns contact details only, never the SSN or bank account
function lookupOnboarding(p) {
  var found = findByCode(getOrCreateOnboardingFile().getSheets()[0], p.code);
  if (!found) return onboardingReply({ok: false});
  var person = {};
  ONBOARDING_FIELDS.forEach(function (f) {
    if (/^(first_name|middle_name|last_name|address|city|state|zip|phone)$/.test(f[0])) person[f[0]] = String(found.get(f[1]));
  });
  return onboardingReply({ok: true, hired: found.get('Stage') === 'Hired', hire_type: found.get('Hire Type'), person: person});
}

function findByCode(sheet, code) {
  if (!code || String(code).length < 8) return null;
  var rows = sheet.getDataRange().getValues();
  var titles = rows[0];
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  for (var r = 1; r < rows.length; r++) {
    if (String(rows[r][titles.indexOf('Staff Code')]) !== String(code)) continue;
    var until = new Date(rows[r][titles.indexOf('Code Valid Until')]);
    if (!(until >= today)) return null;
    return { index: r + 1, titles: titles, get: (function (row) { return function (title) { return row[titles.indexOf(title)]; }; })(rows[r]) };
  }
  return null;
}

// No 0/O or 1/I/L, since staff type it by hand
function newCode() {
  var letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', code = '';
  while (code.length < 8) {
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid()).forEach(function (b) {
      b = b & 0xFF;
      if (code.length < 8 && b < 248) code += letters.charAt(b % 31);
    });
  }
  return code;
}

function saveOnboarding(p) {
  var type = p.submission_type;
  var needed = {
    'Application only': ['sign_certification'],
    'Full packet': ['sign_certification', 'hire_type', 'staff_name'],
    'Hire forms only': ['code', 'hire_type', 'staff_name'],
    'Tax forms only': ['code', 'hire_type', 'staff_name']
  }[type];
  var contractor = p.hire_type === '1099 contractor';
  if (needed && type !== 'Application only') {
    needed = needed.concat(contractor ? (p.us_person === 'No' ? [] : ['sign_w9']) : ['ssn', 'sign_w4']);
    if (type !== 'Tax forms only') needed = needed.concat('sign_policy', contractor ? 'sign_contract' : []);
  }
  if (!needed || ['first_name', 'last_name', 'phone'].concat(needed).some(function (k) { return !p[k]; })) throw new Error('Missing required onboarding fields');
  var fullName = [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(' ');
  var taxOnly = type === 'Tax forms only';
  var later = taxOnly || type === 'Hire forms only';

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = getOrCreateOnboardingFile();
    var sheet = ss.getSheets()[0];
    var fileUrl = ss.getUrl();
    var found = later ? findByCode(sheet, p.code) : null;
    if (later && !found) throw new Error('Code not found or expired');
    if (taxOnly && found.get('Hire Type') !== p.hire_type) throw new Error('Hire type does not match');

    var now = new Date(), until = new Date();
    until.setDate(until.getDate() + ONBOARDING_CODE_DAYS);
    // The code changes after every use, so one seen or left on the tablet stops working
    var set = {'Last Updated': now, 'Staff Code': newCode(), 'Code Valid Until': until};
    if (!found) set['Submitted'] = now;
    if (!taxOnly) set['Stage'] = type === 'Application only' ? 'Applied' : 'Hired';
    ONBOARDING_FIELDS.forEach(function (f) {
      var clear = !later || (taxOnly ? ONBOARDING_TAX.test(f[0]) : !ONBOARDING_STEP1.test(f[0]));
      if (p[f[0]] || clear) set[f[1]] = asPlainText(p[f[0]]);
    });

    if (type !== 'Application only') {
      var folder = personFolder(found && found.get('Person Folder'), fullName);
      set['Person Folder'] = folder.getUrl();
      // Employees have a W-4 and a state form, 1099 contractors a W-9
      var stateForm = {Georgia: 'Georgia G-4', Alabama: 'Alabama A-4'}[p.work_state];
      set['W-4 PDF'] = p.work_state ? saveTaxForm(folder, p.w4_pdf, fullName + ' - W-4') : '';
      set['State Form PDF'] = stateForm ? saveTaxForm(folder, p.state_pdf, fullName + ' - ' + stateForm) : '';
      // The states ask employers to send these in or call: G-4 exempt or over 14 allowances, A-4 with 8 or more dependents
      set['W-9 PDF'] = p.sign_w9 ? saveTaxForm(folder, p.w9_pdf, fullName + ' - W-9') : contractor ? 'Not a U.S. person: get Form W-8BEN' : '';
      set['Tax Follow-Up'] = p.work_state === 'Georgia' && (p.ga4_exempt_a || p.ga4_exempt_b || Number(p.ga4_total) > 14) ? 'Mail G-4 to Georgia DOR'
        : p.work_state === 'Alabama' && Number(p.al4_dependents) >= 8 ? 'Verify A-4 with Alabama DOR'
        : p.w9_backup || p.w9_tin === 'Applied For' ? 'Ask the tax adviser about backup withholding' : '';
      if (!taxOnly) {
        var photos = [];
        [1, 2].forEach(function (n) {
          ['front', 'back'].forEach(function (side) {
            var data = p['doc' + n + '_' + side];
            if (data) photos.push(saveConfidentialFile(folder, data, fullName + ' - ' + (p['doc' + n + '_type'] || 'Document') + ' ' + side, 'jpg'));
          });
        });
        set['Document Photos'] = photos.join('\n');
      }
      if (found) ['W-4 PDF', 'State Form PDF', 'W-9 PDF'].concat(taxOnly ? [] : ['Document Photos']).forEach(function (title) { retireFiles(folder, found.get(title)); });
    }

    if (found) {
      Object.keys(set).forEach(function (title) {
        var c = found.titles.indexOf(title);
        if (c !== -1) sheet.getRange(found.index, c + 1).setValue(set[title]);
      });
    } else {
      sheet.appendRow(sheet.getDataRange().getValues()[0].map(function (title) { return title in set ? set[title] : ''; }));
    }
    // Every submission is logged: the IRS expects a record of who submitted an electronic W-4 or W-9 and when
    ss.getSheetByName('History').appendRow([now, asPlainText(fullName), type, asPlainText(p.staff_name), asPlainText(p.sign_w4 || p.sign_w9), asPlainText(p.user_agent)]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  try {
    // Personal answers stay in the sheet; the email only says who submitted
    MailApp.sendEmail(NOTIFY_EMAIL, 'Onboarding (' + type + '): ' + fullName.slice(0, 100).replace(/[\r\n]+/g, ' '),
      'Submitted at telliusco.com/onboarding.\n\n'
      + 'Name: ' + fullName + '\nPhone: ' + p.phone + '\nPosition: ' + (p.position_other || p.position || '')
      + '\n\nOpen the sheet: ' + fileUrl
      + '\n\nTo open the hire forms or redo the tax forms (W-4 or W-9), type the Staff Code from this person\'s row at the top of the form.');
  } catch (mailErr) {
    console.error('Onboarding saved but notification email failed: ' + mailErr);
  }
  return onboardingReply({ok: true});
}

function getOrCreateOnboardingFile() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('ONBOARDING_SPREADSHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  var ss = SpreadsheetApp.create(ONBOARDING_FILE_NAME);
  var sheet = ss.getSheets()[0];
  sheet.appendRow(ONBOARDING_START_COLUMNS.concat(ONBOARDING_FIELDS.map(function (f) { return f[1]; }), ONBOARDING_FILE_COLUMNS, ONBOARDING_HR_COLUMNS));
  sheet.setFrozenRows(1);
  ss.insertSheet('History').appendRow(['Time', 'Name', 'Submission', 'Checked By (Staff)', 'W-4/W-9 Signature', 'Browser']);
  props.setProperty('ONBOARDING_SPREADSHEET_ID', ss.getId());
  return ss;
}

// Returns the link for the sheet. A failure is written there instead: the row still holds every answer and signature
function saveTaxForm(folder, base64, name) {
  return base64 ? saveConfidentialFile(folder, base64, name + ' - signed', 'pdf') : 'PDF missing: fill in from this row';
}

var CONFIDENTIAL_FILE_TYPES = { pdf: ['application/pdf', [0x25, 0x50, 0x44, 0x46]], jpg: ['image/jpeg', [0xFF, 0xD8, 0xFF]] };
function saveConfidentialFile(folder, base64, name, extension) {
  try {
    var type = CONFIDENTIAL_FILE_TYPES[extension];
    var bytes = Utilities.base64Decode(base64);
    // Apps Script bytes are signed, hence & 0xFF
    if (!type[1].every(function (b, i) { return (bytes[i] & 0xFF) === b; })) throw new Error('not a ' + extension);
    var date = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH.mm');
    return folder.createFile(Utilities.newBlob(bytes, type[0], fileName(name) + ' ' + date + '.' + extension)).getUrl();
  } catch (err) {
    return 'File not saved (' + String(err).slice(0, 200) + ')';
  }
}
function fileName(name) { return name.slice(0, 150).replace(/[\r\n\/\\]+/g, ' '); }

function driveId(url) {
  var m = /\/(?:d|folders)\/([-\w]+)/.exec(url || '');
  return m && m[1];
}

function personFolder(url, fullName) {
  if (driveId(url)) return DriveApp.getFolderById(driveId(url));
  // The main folder is kept by id, not by name, so a folder someone else shared under the same name is never used
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('ONBOARDING_FOLDER_ID');
  var main = id ? DriveApp.getFolderById(id) : DriveApp.createFolder(ONBOARDING_FOLDER_NAME);
  if (!id) props.setProperty('ONBOARDING_FOLDER_ID', main.getId());
  return main.createFolder(fileName(fullName) + ' ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd'));
}

// Replaced files are renamed and moved aside, never deleted
function retireFiles(folder, urls) {
  String(urls || '').split('\n').map(driveId).filter(Boolean).forEach(function (id) {
    try {
      var olds = folder.getFoldersByName(ONBOARDING_OLD_FOLDER_NAME);
      var file = DriveApp.getFileById(id);
      file.setName('OLD - ' + file.getName());
      file.moveTo(olds.hasNext() ? olds.next() : folder.createFolder(ONBOARDING_OLD_FOLDER_NAME));
    } catch (err) {
      console.error('Old file could not be moved: ' + err);
    }
  });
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
