/* Fills the official W-4, W-9, Georgia G-4 and Alabama A-4 PDFs in the browser, using the self-hosted pdf.js in ./pdfjs.
   Field names and signature positions belong to these exact editions: when a file in ./forms is replaced, recheck them. */
var pdfjs = import('./pdfjs/pdf.min.mjs').then(function (lib) {
  lib.GlobalWorkerOptions.workerSrc = new URL('./pdfjs/pdf.worker.min.mjs', import.meta.url).href;
  return lib;
});

// signature / notes: [text, x, y, font size] in PDF points from the bottom left of page 1
async function fill(file, values, notes) {
  var lib = await pdfjs;
  var doc = await lib.getDocument({ url: new URL('./forms/' + file, import.meta.url).href }).promise;
  try {
    var fields = await (await doc.getPage(1)).getAnnotations();
    Object.keys(values).forEach(function (name) {
      if (!values[name]) return;
      var boxes = fields.filter(function (w) { return w.fieldName === name; });
      if (!boxes.length) throw new Error('No field "' + name + '" in ' + file);
      boxes.forEach(function (w) { doc.annotationStorage.setValue(w.id, { value: values[name] }); });
    });
    notes.forEach(function (n, i) {
      if (!n[0]) return;
      doc.annotationStorage.setValue('pdfjs_internal_editor_' + i, {
        annotationType: lib.AnnotationEditorType.FREETEXT, color: [0, 0, 0], fontSize: n[3], value: n[0],
        pageIndex: 0, rect: [n[1], n[2], n[1] + n[0].length * n[3] + 4, n[2] + n[3] * 1.4], rotation: 0, structTreeParentId: null
      });
    });
    return await doc.saveDocument();
  } finally {
    doc.loadingTask.destroy();
  }
}

function person(d) {
  return {
    first: [d.first_name, d.middle_name && d.middle_name.charAt(0)].filter(Boolean).join(' '),
    full: [d.first_name, d.middle_name, d.last_name].filter(Boolean).join(' '),
    cityLine: d.city + ', ' + d.state + ' ' + d.zip,
    digits: (d.ssn || '').replace(/\D/g, ''),
    ssn: (d.ssn || '').replace(/\D/g, '').replace(/^(\d{3})(\d{2})(\d{4})$/, '$1-$2-$3')
  };
}

export function fillW4(d, today) {
  var me = person(d), p1 = 'topmostSubform[0].Page1[0].', a = p1 + 'Step1a[0].', v = {};
  v[a + 'f1_01[0]'] = me.first;
  v[a + 'f1_02[0]'] = d.last_name;
  v[a + 'f1_03[0]'] = d.address;
  v[a + 'f1_04[0]'] = me.cityLine;
  v[p1 + 'f1_05[0]'] = me.ssn;
  ['Single or Married filing separately', 'Married filing jointly or Qualifying surviving spouse', 'Head of household'].forEach(function (s, i) {
    v[p1 + 'c1_1[' + i + ']'] = d.w4_status === s;
  });
  v[p1 + 'c1_2[0]'] = !!d.w4_two_jobs;
  v[p1 + 'Step3_ReadOrder[0].f1_06[0]'] = d.w4_children;
  v[p1 + 'f1_07[0]'] = d.w4_other_dependents;
  v[p1 + 'f1_08[0]'] = d.w4_credits;
  v[p1 + 'f1_09[0]'] = d.w4_other_income;
  v[p1 + 'f1_10[0]'] = d.w4_deductions;
  v[p1 + 'f1_11[0]'] = d.w4_extra;
  v[p1 + 'c1_3[0]'] = !!d.w4_exempt;
  return fill('w4-2027.pdf', v, [[d.sign_w4, 104, 89, 12], [today, 474, 89, 11], [d.w4_nonresident && 'NRA', 150, 152, 11]]);
}

export function fillG4(d, today) {
  var me = person(d), exempt = d.ga4_exempt_a || d.ga4_exempt_b;
  return fill('ga-g4.pdf', {
    '1a YOUR FULL NAME': me.full,
    '1b YOUR SOCIAL SECURITY NUMBER': me.ssn,
    '2a HOME ADDRESS Number Street or Rural Route': d.address,
    '2b CITY STATE AND ZIP CODE': me.cityLine,
    'Dependent Allowances': d.ga4_dependents,
    'Georgia Adjustment Allowance': d.ga4_ws_h,
    'ADDITIONAL WITHHOLDING': d.ga4_additional,
    'Federal Estimated Itemized Deductions': d.ga4_ws_a,
    'Georgia Standard Deduction': (/\$([\d,]+)/.exec(d.ga4_ws_b) || [])[1],
    'Subtract Line B from Line A': d.ga4_ws_c,
    'Allowable Georgia Adjustments to Federal Adjusted Gross Income': d.ga4_ws_d,
    'Sum of Lines C and D': d.ga4_ws_e,
    'Estimate of Taxable Income Not Subject to Withholding': d.ga4_ws_f,
    'Subtract Line F from Line E (If zero stop here)': d.ga4_ws_g,
    'Line G Diuvided By $5000': d.ga4_ws_h,
    'LETTER USED Marital Status A B C or D': !exempt && d.ga4_status && d.ga4_status.charAt(0),
    'TOTAL ALLOWANCES: Total of Lines 4 and  5': d.ga4_total,
    'Check Box5': !!d.ga4_exempt_a,
    'State of Residence': d.ga4_my_state,
    'Spouse State of Residence': d.ga4_spouse_state,
    'The states of residence must be the same to be exempt. Check here to confirm': !!d.ga4_exempt_b,
    'Date': today
  }, [[d.sign_ga4, 135, 121, 12]]);
}

export function fillA4(d, today) {
  var me = person(d), code = d.al4_exemption.split(' ')[0];
  return fill('al-a4.pdf', {
    'Name': me.full, 'SSN': me.digits, 'Address': d.address, 'City': d.city, 'State': d.state, 'ZIP': d.zip,
    '1': code === '0' && '0',
    '2': (code === 'S' || code === 'MS') && code,
    '3': (code === 'M' || code === 'H') && code,
    '4': d.al4_dependents, '5': d.al4_additional, 'Date': today
  }, [[d.sign_al4, 135, 307, 12]]);
}

export function fillW9(d, today) {
  var me = person(d), p1 = 'topmostSubform[0].Page1[0].', b = p1 + 'Boxes3a-b_ReadOrder[0].', a = p1 + 'Address_ReadOrder[0].', v = {};
  v[p1 + 'f1_01[0]'] = d.w9_name;
  v[p1 + 'f1_02[0]'] = d.w9_business;
  ['Individual/sole proprietor', 'C corporation', 'S corporation', 'Partnership', 'Trust/estate', 'LLC', 'Other'].forEach(function (c, i) {
    v[b + 'c1_1[' + i + ']'] = d.w9_class === c;
  });
  v[b + 'f1_03[0]'] = d.w9_llc;
  v[b + 'f1_04[0]'] = d.w9_other;
  v[b + 'c1_2[0]'] = !!d.w9_foreign_partners;
  v[p1 + 'f1_05[0]'] = d.w9_exempt_payee;
  v[p1 + 'f1_06[0]'] = d.w9_fatca;
  v[a + 'f1_07[0]'] = d.address;
  v[a + 'f1_08[0]'] = me.cityLine;
  v[p1 + 'f1_10[0]'] = d.w9_accounts;
  var ssn = (d.w9_ssn || '').replace(/\D/g, ''), ein = (d.w9_ein || '').replace(/\D/g, '');
  v[p1 + 'f1_11[0]'] = ssn.slice(0, 3);
  v[p1 + 'f1_12[0]'] = ssn.slice(3, 5);
  v[p1 + 'f1_13[0]'] = ssn.slice(5);
  v[p1 + 'f1_14[0]'] = ein.slice(0, 2);
  v[p1 + 'f1_15[0]'] = ein.slice(2);
  var notes = [[d.sign_w9, 135, 191, 12], [today, 430, 191, 11], [d.w9_tin === 'Applied For' && 'Applied For', 430, 402, 11]];
  // A person under backup withholding must cross out item 2 of the certification: three lines of dashes over its text
  if (d.w9_backup) [300.2, 290.6, 281].forEach(function (y) { notes.push([new Array(54).join('\u2014'), 36, y, 10]); });
  return fill('w9-2024.pdf', v, notes);
}
