/* New-hire onboarding packet (EN/ES) -> Google Apps Script -> private onboarding spreadsheet.
   Field names must match ONBOARDING_FIELDS in apps-script/Code.gs.
   This page collects SSNs and bank details: do not add analytics, draft saving or third-party scripts to it. */
(function () {
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbwWMEz4nJ4AdN3VXIcyC0wjwocrolwO0SYbVSLqVrJl9d_1TVzCwmbsT4glMYqiMTDE/exec';
  // Change this whenever the wording people sign changes
  var FORM_VERSION = '2026-12-28';
  var LANG_KEY = 'telliusco-lang';

  var YESNO = [['Yes', 'Sí'], ['No', 'No']];

  var YEARS = [];
  for (var y = new Date().getFullYear(); y >= 1950; y--) YEARS.push([String(y), String(y)]);

  var MONTHS = [['Jan', 'Ene'], ['Feb', 'Feb'], ['Mar', 'Mar'], ['Apr', 'Abr'], ['May', 'May'], ['Jun', 'Jun'],
    ['Jul', 'Jul'], ['Aug', 'Ago'], ['Sep', 'Sep'], ['Oct', 'Oct'], ['Nov', 'Nov'], ['Dec', 'Dic']];

  var FAMILY_RELATIONS = [['Spouse', 'Esposo(a)'], ['Partner', 'Pareja'], ['Parent', 'Padre/Madre'], ['Child', 'Hijo(a)'],
    ['Brother/Sister', 'Hermano(a)'], ['Other Relative', 'Otro familiar'], ['Friend', 'Amigo(a)'], ['Other', 'Otro']];
  var REFERENCE_RELATIONS = [['Supervisor/Manager', 'Supervisor(a)/Gerente'], ['Coworker', 'Compañero(a) de trabajo'], ['Employer', 'Empleador(a)'],
    ['Client', 'Cliente'], ['Teacher/Trainer', 'Maestro(a)/Instructor(a)'], ['Other', 'Otro']];

  // Saved as the two-letter code
  var STATES = ('Alabama AL,Alaska AK,Arizona AZ,Arkansas AR,California CA,Colorado CO,Connecticut CT,' +
    'Delaware DE,District of Columbia DC,Florida FL,Georgia GA,Hawaii HI,Idaho ID,Illinois IL,' +
    'Indiana IN,Iowa IA,Kansas KS,Kentucky KY,Louisiana LA,Maine ME,Maryland MD,' +
    'Massachusetts MA,Michigan MI,Minnesota MN,Mississippi MS,Missouri MO,Montana MT,Nebraska NE,' +
    'Nevada NV,New Hampshire NH,New Jersey NJ,New Mexico NM,New York NY,North Carolina NC,North Dakota ND,' +
    'Ohio OH,Oklahoma OK,Oregon OR,Pennsylvania PA,Puerto Rico PR,Rhode Island RI,South Carolina SC,' +
    'South Dakota SD,Tennessee TN,Texas TX,Utah UT,Vermont VT,Virginia VA,Washington WA,' +
    'West Virginia WV,Wisconsin WI,Wyoming WY').split(',').map(function (s) {
    var name = s.slice(0, -3);
    return [s.slice(-2), name, name];
  });

  // Builders. Text is always [English, Spanish]; saved option values are always English.
  function f(name, en, es, o) { return Object.assign({ kind: 'input', type: 'text', name: name, label: [en, es] }, o); }
  function area(name, en, es, o) { return f(name, en, es, Object.assign({ kind: 'area' }, o)); }
  function pick(name, en, es, options, o) { return Object.assign({ kind: 'radio', name: name, label: [en, es], options: options }, o); }
  function many(name, en, es, options, o) { return pick(name, en, es, options, Object.assign({ kind: 'checks' }, o)); }
  function drop(name, en, es, options, o) { return pick(name, en, es, options, Object.assign({ kind: 'select' }, o)); }
  function monthYear(name, en, es, years) { return { kind: 'monthyear', name: name, label: [en, es], years: years }; }
  function yn(name, en, es, o) { return pick(name, en, es, YESNO, o); }
  function row() { return { kind: 'row', items: [].slice.call(arguments) }; }
  function h(en, es) { return { kind: 'h3', text: [en, es] }; }
  function p(en, es) { return { kind: 'p', text: [en, es] }; }
  function sign(name) { return { kind: 'sign', name: name }; }
  var REQ = { required: true };
  var SSN = '[0-9]{3}-?[0-9]{2}-?[0-9]{4}';
  function req(o) { return Object.assign({ required: true }, o); }

  function school(k, en, es, doneEn, doneEs, credential) {
    return [
      row(f(k + '_name', en, es), f(k + '_location', 'Location/Address', 'Ubicación/Dirección')),
      row(drop(k + '_from', 'From (year)', 'Desde (año)', YEARS), drop(k + '_to', 'To (year)', 'Hasta (año)', YEARS), credential),
      yn(k + '_completed', doneEn, doneEs)
    ];
  }
  function employer(n) {
    var k = 'emp' + n + '_';
    return [
      h('Employer #' + n, 'Empleador n.º ' + n),
      row(f(k + 'name', 'Employer', 'Empleador'), f(k + 'phone', 'Phone', 'Teléfono', { type: 'tel' })),
      row(f(k + 'address', 'Address', 'Dirección'), f(k + 'supervisor', 'Supervisor', 'Supervisor')),
      f(k + 'title', 'Job Title', 'Puesto'),
      area(k + 'duties', 'Responsibilities', 'Responsabilidades'),
      row(monthYear(k + 'from', 'From', 'Desde', YEARS), monthYear(k + 'to', 'To', 'Hasta', [['Present', 'Actualidad']].concat(YEARS))),
      row(f(k + 'start_pay', 'Starting Salary', 'Salario inicial'), f(k + 'end_pay', 'Ending Salary', 'Salario final')),
      yn(k + 'may_contact', 'May we contact your supervisor for a reference?', '¿Podemos comunicarnos con su supervisor para pedir una referencia?'),
      f(k + 'reason_left', 'Reason for Leaving', 'Motivo de salida')
    ];
  }
  function reference(n) {
    var k = 'ref' + n + '_';
    return [
      h('Reference #' + n, 'Referencia n.º ' + n),
      row(f(k + 'name', 'Name', 'Nombre'), f(k + 'company', 'Company/Title', 'Empresa/Puesto')),
      row(f(k + 'email', 'Email', 'Correo electrónico', { type: 'email' }), f(k + 'phone', 'Phone', 'Teléfono', { type: 'tel' }),
        drop(k + 'relationship', 'Relationship', 'Relación', REFERENCE_RELATIONS))
    ];
  }

  var SECTIONS = [
    { title: ['Welcome Checklist', 'Lista de bienvenida'], items: [
      many('documents_ready', 'Check the documents you already have ready. HR will complete the rest with you.', 'Marque los documentos que ya tiene listos. Recursos Humanos completará los demás con usted.', [
        ['Resume', 'Currículum (si corresponde)', 'Resume (if applicable)'],
        ['Two Forms of Identification', 'Dos formas de identificación'],
        ['I-9', 'Verificación de elegibilidad de empleo (I-9)', 'Employment Eligibility Verification (I-9)'],
        ['W-4', 'Certificado de retenciones del empleado (W-4)', 'Employee’s Withholding Certificate (W-4)'],
        ['W-9', 'Solicitud de número de identificación del contribuyente y certificación (W-9)', 'Request for Taxpayer Identification Number and Certification (W-9)'],
        ['State Withholding Form', 'Formulario de retención estatal (si corresponde: G-4, GA / A-4, AL)', 'State Withholding Form (if applicable: G-4, GA / A-4, AL)'],
        ['Background Check Authorization', 'Autorización de verificación de antecedentes', 'Background Check Authorization Form']
      ], { stack: true })
    ] },
    { title: ['Applicant Information', 'Información del solicitante'], items: [
      row(f('first_name', 'First Name', 'Nombre', req({ auto: 'given-name' })),
        f('middle_name', 'Middle Name (if any)', 'Segundo nombre (si tiene)', { auto: 'additional-name' }),
        f('last_name', 'Last Name', 'Apellido(s)', req({ auto: 'family-name' }))),
      f('address', 'Address', 'Dirección', req({ auto: 'street-address' })),
      row(f('city', 'City', 'Ciudad', req({ auto: 'address-level2' })), drop('state', 'State', 'Estado', STATES, req({ auto: 'address-level1' })),
        f('zip', 'ZIP', 'Código postal', req({ auto: 'postal-code', mode: 'numeric' }))),
      row(f('phone', 'Phone', 'Teléfono', req({ type: 'tel', auto: 'tel' })), f('email', 'Email', 'Correo electrónico', { type: 'email', auto: 'email' })),
      row(f('date_available', 'Date Available', 'Fecha disponible', req({ type: 'date' })), drop('position', 'Position Applied For', 'Puesto que solicita', [
        ['Picker / Packer', 'Preparación y empaque (Picker/Packer)'],
        ['Warehouse Associate', 'Trabajador(a) de almacén'],
        ['Forklift Operator / Material Handler', 'Operador(a) de montacargas / Manejo de materiales'],
        ['General Labor', 'Trabajo general'],
        ['Electrician', 'Electricista'],
        ['Welder', 'Soldador(a)'],
        ['Pipefitter', 'Tubero(a)'],
        ['Human Resources', 'Recursos Humanos'],
        ['Other', 'Otro']
      ], REQ)),
      f('position_other', 'Other position (please specify)', 'Otro puesto (especifique)', { showIf: ['position', 'Other'], required: true }),
      f('ssn', 'Social Security No.', 'Número de Seguro Social', req({ mode: 'numeric', pattern: SSN, hint: ['9 digits, e.g. 123-45-6789', '9 dígitos, p. ej. 123-45-6789'] })),
      h('Work Authorization', 'Autorización de trabajo'),
      yn('us_citizen', 'Are you a citizen of the United States?', '¿Es ciudadano(a) de los Estados Unidos?', REQ),
      yn('work_authorized', 'If no, are you authorized to work in the U.S.?', 'Si no, ¿está autorizado(a) para trabajar en los EE. UU.?', { showIf: ['us_citizen', 'No'], required: true }),
      yn('felony', 'Have you ever been convicted of a felony?', '¿Alguna vez ha sido condenado(a) por un delito grave (felony)?', REQ),
      area('felony_explain', 'If yes, explain', 'Si respondió sí, explique', { showIf: ['felony', 'Yes'], required: true })
    ] },
    { title: ['Education', 'Educación'], items: [].concat(
      school('hs', 'High School', 'Escuela secundaria (high school)', 'Did you graduate?', '¿Se graduó?',
        drop('hs_credential', 'Diploma', 'Diploma', [
          ['High School Diploma', 'Diploma de escuela secundaria'], ['GED / Equivalent', 'GED / Equivalente'], ['None', 'Ninguno']])),
      school('college', 'College/University', 'Universidad', 'Did you graduate?', '¿Se graduó?',
        drop('college_credential', 'Degree', 'Título', [
          ['Associate', 'Técnico superior (Associate)'], ['Bachelor’s', 'Licenciatura (Bachelor’s)'], ['Master’s', 'Maestría'],
          ['Doctorate', 'Doctorado'], ['Other', 'Otro'], ['None', 'Ninguno']])),
      school('training', 'Other/Training', 'Otro/Capacitación', 'Completed?', '¿Lo completó?',
        f('training_credential', 'Certificate', 'Certificado'))
    ) },
    { title: ['Previous Employment', 'Empleos anteriores'], items: employer(1).concat(employer(2)) },
    { title: ['References (Professional Only)', 'Referencias (solo profesionales)'], items: reference(1).concat(reference(2), [
      yn('background_consent', 'If asked, are you willing to consent to a background check?', 'Si se le solicita, ¿está dispuesto(a) a autorizar una verificación de antecedentes?', REQ)
    ]) },
    { title: ['Applicant Certification', 'Certificación del solicitante'], items: [
      p('Applicant understands that this is an Equal Opportunity Employer and committed to excellence through diversity. To ensure this application is acceptable, please complete all sections. I certify that my answers are true and complete to the best of my knowledge. I understand that any false or misleading information may result in termination.',
        'El solicitante entiende que esta empresa ofrece igualdad de oportunidades de empleo y está comprometida con la excelencia a través de la diversidad. Para que esta solicitud sea aceptable, complete todas las secciones. Certifico que mis respuestas son verdaderas y completas a mi leal saber y entender. Entiendo que cualquier información falsa o engañosa puede resultar en la terminación del empleo.'),
      sign('sign_certification')
    ] },
    { title: ['Drug Screen Release Form', 'Autorización para pruebas de drogas'], items: [
      p('The possession of alcohol, unauthorized or illegal drugs, or the misuse of drugs or alcohol on company premises or while on company business is prohibited and may constitute grounds for termination. Any employee who reports to work unfit to work or under the influence of drugs or alcohol may be subject to termination. Reasonable searches may be conducted, and cooperation is a condition of employment. Telliusco may perform random or for-cause drug/alcohol screenings. Positive results or refusal to test may result in termination.',
        'La posesión de alcohol, de drogas ilegales o no autorizadas, o el uso indebido de drogas o alcohol en las instalaciones de la empresa o durante actividades de la empresa está prohibido y puede ser motivo de terminación. Todo empleado que se presente a trabajar no apto para trabajar o bajo la influencia de drogas o alcohol puede ser despedido. Se pueden realizar registros razonables, y la cooperación es una condición de empleo. Telliusco puede realizar pruebas de drogas o alcohol al azar o por causa justificada. Los resultados positivos o la negativa a hacerse la prueba pueden resultar en la terminación del empleo.'),
      many('drug_screen_types', 'I understand I may be subject to drug/alcohol screening for:', 'Entiendo que puedo estar sujeto(a) a pruebas de drogas/alcohol por:', [
        ['Pre-Employment', 'Antes del empleo'], ['Post-Hire', 'Después de la contratación'], ['Post-Accident', 'Después de un accidente'],
        ['Suspension', 'Suspensión'], ['Random', 'Al azar'], ['Promotion/Transition', 'Ascenso/Cambio de puesto']
      ]),
      sign('sign_drug_screen')
    ] },
    { title: ['Company Policy Agreement', 'Acuerdo de políticas de la empresa'], items: [
      h('Cell Phones', 'Teléfonos celulares'),
      p('No cell phones during working hours. If it is an emergency, go to the break area and take care of your business.',
        'No se permite el uso de teléfonos celulares durante las horas de trabajo. Si es una emergencia, vaya al área de descanso para atenderla.'),
      h('ID Badge', 'Credencial de identificación'),
      p('Protect your ID badge. Do not allow anyone else to use it. Badges must be returned at the end of the assignment; otherwise a $25 charge may be deducted from your final check. Use of another person’s badge may result in immediate removal from assignment.',
        'Proteja su credencial. No permita que nadie más la use. Las credenciales deben devolverse al final de la asignación; de lo contrario, se puede descontar un cargo de $25 de su último cheque. El uso de la credencial de otra persona puede resultar en el retiro inmediato de la asignación.'),
      h('Time Clock', 'Reloj de asistencia'),
      p('Clock in and out daily as required by the worksite. Time clock records must match the attendance report. Overtime must be approved and supported by the worksite management.',
        'Marque su entrada y salida todos los días según lo requiera el lugar de trabajo. Los registros del reloj deben coincidir con el informe de asistencia. Las horas extras deben ser aprobadas y respaldadas por la gerencia del lugar de trabajo.'),
      h('T-Shirts', 'Camisetas'),
      p('Upon hire, you will receive two Telliusco shirts to wear to work. Additional shirts are $10 each. If you stop working within the first 4 weeks, up to $50 may be deducted for company gear (such as shirts, hats, and a safety vest).',
        'Al ser contratado(a), recibirá dos camisetas de Telliusco para usar en el trabajo. Las camisetas adicionales cuestan $10 cada una. Si deja de trabajar dentro de las primeras 4 semanas, se pueden descontar hasta $50 por artículos de la empresa (como camisetas, gorras y un chaleco de seguridad).'),
      p('By signing below, I understand and agree to the Telliusco staffing shirt policy and general worksite policies.',
        'Al firmar abajo, entiendo y acepto la política de camisetas de Telliusco y las políticas generales del lugar de trabajo.'),
      sign('sign_policy')
    ] },
    { title: ['Emergency Contact Information', 'Contacto de emergencia'], items: [
      f('date_of_birth', 'Your Date of Birth', 'Su fecha de nacimiento', req({ type: 'date', auto: 'bday' })),
      row(f('emergency_name', 'Emergency Contact Name', 'Nombre del contacto de emergencia', REQ), drop('emergency_relationship', 'Relationship', 'Relación', FAMILY_RELATIONS, REQ)),
      row(f('emergency_phone', 'Primary Phone', 'Teléfono principal', req({ type: 'tel' })), f('emergency_phone_alt', 'Alternate Phone', 'Teléfono alternativo', { type: 'tel' }))
    ] },
    { title: ['Direct Deposit Authorization', 'Autorización de depósito directo'], items: [
      pick('pay_method', 'How do you receive payroll?', '¿Cómo recibe su pago?', [['Check', 'Cheque'], ['Bank Deposit', 'Depósito bancario']], req({ initial: 'Bank Deposit' })),
      { kind: 'group', showIf: ['pay_method', 'Bank Deposit'], items: [
        row(f('bank_name', 'Bank Name', 'Nombre del banco', REQ), pick('account_type', 'Account Type', 'Tipo de cuenta', [['Checking', 'Corriente'], ['Saving', 'Ahorros']], REQ)),
        row(f('routing_number', 'Routing Number', 'Número de ruta (routing)', req({ mode: 'numeric', pattern: '[0-9]{9}', hint: ['9 digits', '9 dígitos'] })),
          f('account_number', 'Account Number', 'Número de cuenta', req({ mode: 'numeric', pattern: '[0-9]{4,17}', hint: ['Numbers only', 'Solo números'] }))),
        p('I authorize Telliusco to initiate credit entries (and adjustments if necessary) to the account listed above. This authorization remains in effect until revoked in writing.',
          'Autorizo a Telliusco a realizar depósitos (y ajustes si es necesario) en la cuenta indicada arriba. Esta autorización permanece vigente hasta que se revoque por escrito.'),
        sign('sign_deposit')
      ] }
    ] },
    { title: ['Candidate Pre-Screening Questionnaire', 'Cuestionario de preselección'], items: [
      pick('heard_from', '1. How did you learn about this job opening?', '1. ¿Cómo se enteró de esta vacante?', [
        ['SNS', 'Redes sociales', 'Social media'], ['Indeed', 'Indeed'], ['Family/Relative', 'Familiar'], ['Friend', 'Amigo(a)'], ['Other', 'Otro']], REQ),
      f('heard_from_other', 'Other (please specify)', 'Otro (especifique)', { showIf: ['heard_from', 'Other'], required: true }),
      yn('forced_referral_fee', '2. If referred, were you forced to pay any referral fee or commission after getting hired?', '2. Si fue referido(a), ¿le obligaron a pagar alguna cuota o comisión por la referencia después de ser contratado(a)?'),
      yn('has_ride', '3. Do you have a vehicle or ride for commuting to work?', '3. ¿Tiene vehículo o transporte para ir al trabajo?', REQ),
      yn('forced_vehicle_fee', '4. Have you been forced to pay a fee to use a vehicle for commuting?', '4. ¿Le han obligado a pagar una cuota por usar un vehículo para ir al trabajo?', REQ),
      yn('factory_experience', '5. Do you have assembly or factory experience?', '5. ¿Tiene experiencia en ensamblaje o en fábrica?', REQ),
      yn('understands_plant', '6. Do you understand the manufacturing plant working environment?', '6. ¿Entiende cómo es el ambiente de trabajo en una planta de manufactura?', REQ),
      sign('sign_prescreening')
    ] },
    { title: ['Contract Labor Agreement (Optional – 1099)', 'Acuerdo de trabajo por contrato (opcional – 1099)'], items: [
      { kind: 'single', name: 'is_contractor', label: ['HR told me I will work as a 1099 independent contractor', 'Recursos Humanos me informó que trabajaré como contratista independiente (1099)'] },
      { kind: 'group', showIf: ['is_contractor', 'Yes'], items: [
        p('I agree that I am engaging in independent contract labor and I am responsible for all taxes on any income received from Telliusco. I understand that I am not entitled to employee benefits from Telliusco. I am responsible for my own insurance as applicable. I hold Telliusco harmless for accidents, injuries, or illness that may occur while I am working under this contract agreement. I understand that Telliusco will issue a 1099 form to me at year-end, if applicable.',
          'Acepto que realizo trabajo por contrato independiente y que soy responsable de todos los impuestos sobre cualquier ingreso recibido de Telliusco. Entiendo que no tengo derecho a beneficios de empleado de Telliusco. Soy responsable de mi propio seguro, según corresponda. Eximo a Telliusco de responsabilidad por accidentes, lesiones o enfermedades que puedan ocurrir mientras trabajo bajo este acuerdo. Entiendo que Telliusco me emitirá un formulario 1099 al final del año, si corresponde.'),
        row(f('contract_start', 'Length of Service – Start Date', 'Duración del servicio – Fecha de inicio', req({ type: 'date' })), f('contract_end', 'Finish Date', 'Fecha de finalización', { type: 'date' })),
        h('1099 Mailing Address', 'Dirección postal para el 1099'),
        p('Leave blank if it is the same as your address above.', 'Déjelo en blanco si es la misma dirección de arriba.'),
        f('contract_mail_name', 'Name', 'Nombre'),
        row(f('contract_mail_address', 'Address', 'Dirección'), f('contract_mail_city', 'City/State/ZIP', 'Ciudad/Estado/Código postal')),
        f('contract_mail_phone', 'Phone', 'Teléfono', { type: 'tel' }),
        f('contract_tax_id', 'Federal Tax ID (leave blank to use your SSN)', 'Número de identificación fiscal federal (déjelo en blanco para usar su Seguro Social)', { mode: 'numeric', pattern: '[0-9]{2}-?[0-9]{7}|' + SSN }),
        sign('sign_contract')
      ] }
    ] }
  ];

  var UI = {
    title: ['Employment / Onboarding Forms', 'Formularios de empleo e incorporación'],
    intro: ['Use this packet for new-hire onboarding. Fill in all required fields (*) and sign where indicated. Your answers are not saved until you submit, so please finish in one sitting.',
      'Use este paquete para su incorporación como nuevo empleado. Complete todos los campos obligatorios (*) y firme donde se indica. Sus respuestas no se guardan hasta que las envíe, así que termine en una sola sesión.'],
    selectOne: ['Select one', 'Seleccione una opción'],
    month: ['Month', 'Mes'],
    year: ['Year', 'Año'],
    signLabel: ['Signature (type your full legal name)', 'Firma (escriba su nombre legal completo)'],
    signAgree: ['I agree that typing my name above is my electronic signature.', 'Acepto que escribir mi nombre arriba es mi firma electrónica.'],
    date: ['Date', 'Fecha'],
    submit: ['Submit Forms', 'Enviar formularios'],
    sending: ['Sending…', 'Enviando…'],
    invalid: ['Some required answers are missing or not in the right format. The first one is highlighted.', 'Faltan respuestas obligatorias o alguna no tiene el formato correcto. La primera está señalada.'],
    failed: ['Your forms could not be saved. Your answers are still on this page. Please try again, or call 678-861-4933.',
      'No se pudieron guardar sus formularios. Sus respuestas siguen en esta página. Inténtelo de nuevo o llame al 678-861-4933.'],
    done: ['Thank you. Your forms were received. HR will contact you about the remaining documents.',
      'Gracias. Recibimos sus formularios. Recursos Humanos se comunicará con usted sobre los documentos restantes.']
  };

  var form = document.getElementById('ob-form');
  var lang = 0; // index into every [English, Spanish] pair
  var texts = []; // [node, pair] for everything that follows the language
  var conditions = []; // [element, fieldName, value]

  function el(tag, cls, parent) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (parent) parent.appendChild(n);
    return n;
  }
  function say(node, pair) { texts.push([node, pair]); return node; }
  function label(parent, item, tag, cls) {
    var wrap = el(tag || 'span', cls, parent);
    say(el('span', '', wrap), item.label);
    if (item.required) { var s = el('span', 'ob-req', wrap); s.textContent = ' *'; s.setAttribute('aria-hidden', 'true'); }
  }
  function check(parent, type, name, value, pair, required) {
    var l = el('label', 'ob-check', parent);
    var i = el('input', '', l);
    i.type = type; i.name = name; i.value = value; i.required = !!required;
    say(el('span', '', l), pair);
    return i;
  }

  function select(parent, item, placeholder, options) {
    var s = el('select', '', parent);
    s.name = item.name; s.required = !!item.required;
    if (item.auto) s.autocomplete = item.auto;
    if (item.kind === 'monthyear') s.setAttribute('aria-label', placeholder.join(' / '));
    say(el('option', '', s), placeholder).value = '';
    options.forEach(function (o) { say(el('option', '', s), [o[2] || o[0], o[1]]).value = o[0]; });
  }

  function render(item, parent) {
    var box;
    if (item.kind === 'row' || item.kind === 'group') {
      box = el('div', item.kind === 'row' ? 'ob-row' : 'ob-section ob-sub', parent);
      item.items.forEach(function (c) { render(c, box); });
    } else if (item.kind === 'h3' || item.kind === 'p') {
      box = say(el(item.kind, '', parent), item.text);
    } else if (item.kind === 'single') {
      box = el('div', '', parent);
      check(box, 'checkbox', item.name, 'Yes', item.label);
    } else if (item.kind === 'radio' || item.kind === 'checks') {
      box = el('fieldset', 'ob-group', parent);
      label(box, item, 'legend');
      var opts = el('div', 'ob-opts' + (item.stack ? ' stack' : ''), box);
      item.options.forEach(function (o) {
        // option = [saved value, Spanish text, English text if it differs from the saved value]
        var c = check(opts, item.kind === 'radio' ? 'radio' : 'checkbox', item.name, o[0], [o[2] || o[0], o[1]], item.kind === 'radio' && item.required);
        if (o[0] === item.initial) c.checked = true;
      });
    } else if (item.kind === 'select') {
      box = el('label', 'ob-field', parent);
      label(box, item);
      select(box, item, UI.selectOne, item.options);
    } else if (item.kind === 'monthyear') {
      // Both selects share one name, so the sheet gets one value such as "Mar 2024"
      box = el('fieldset', 'ob-group', parent);
      label(box, item, 'legend');
      var pair = el('div', 'ob-pair', box);
      select(pair, item, UI.month, MONTHS);
      select(pair, item, UI.year, item.years);
    } else if (item.kind === 'sign') {
      box = el('div', 'ob-sign', parent);
      render(f(item.name, UI.signLabel[0], UI.signLabel[1], REQ), box);
      check(box, 'checkbox', item.name + '_agree', 'Yes', UI.signAgree, true);
      var d = el('p', '', box);
      say(el('span', '', d), UI.date);
      d.appendChild(document.createTextNode(': ' + new Date().toLocaleDateString('en-US')));
    } else {
      box = el('label', 'ob-field', parent);
      label(box, item);
      var i = el(item.kind === 'area' ? 'textarea' : 'input', '', box);
      if (item.kind === 'area') i.rows = 3; else i.type = item.type;
      i.name = item.name; i.required = !!item.required; i.maxLength = item.kind === 'area' ? 1500 : 200;
      i.autocomplete = item.auto || 'off';
      if (item.mode) i.inputMode = item.mode;
      if (item.pattern) i.pattern = item.pattern;
      if (item.hint) say(el('small', 'ob-hint', box), item.hint);
    }
    if (item.showIf) conditions.push([box, item.showIf[0], item.showIf[1]]);
  }

  SECTIONS.forEach(function (s, n) {
    var sec = el('section', 'ob-section', form);
    var h2 = el('h2', '', sec);
    h2.appendChild(document.createTextNode((n + 1) + ') '));
    say(el('span', '', h2), s.title);
    s.items.forEach(function (i) { render(i, sec); });
  });
  var error = el('p', 'ob-error', form);
  error.setAttribute('role', 'alert');
  error.hidden = true;
  var button = el('button', 'btn btn-primary ob-submit', form);
  button.type = 'submit';

  function applyLang() {
    document.documentElement.lang = lang ? 'es' : 'en';
    texts.forEach(function (t) { t[0].textContent = t[1][lang]; });
    document.querySelectorAll('#ob-lang .lang-opt').forEach(function (o) {
      o.classList.toggle('active', o.getAttribute('data-lang') === (lang ? 'es' : 'en'));
    });
  }
  // Hidden questions are disabled, so they are neither required nor sent
  function applyConditions() {
    conditions.forEach(function (c) {
      var on = new FormData(form).getAll(c[1]).indexOf(c[2]) !== -1;
      c[0].hidden = !on;
      c[0].querySelectorAll('input,select,textarea').forEach(function (i) { i.disabled = !on; });
    });
  }

  say(document.getElementById('ob-title'), UI.title);
  say(document.getElementById('ob-intro'), UI.intro);
  say(button, UI.submit);
  say(error, UI.invalid);
  say(document.getElementById('ob-done'), UI.done);
  function setText(node, pair) {
    texts.forEach(function (t) { if (t[0] === node) t[1] = pair; });
    node.textContent = pair[lang];
  }

  // ?lang=es lets HR send a link that opens in Spanish
  var wanted = new URLSearchParams(location.search).get('lang');
  if (!wanted) { try { wanted = localStorage.getItem(LANG_KEY); } catch (e) {} }
  lang = wanted === 'es' ? 1 : 0;
  document.getElementById('ob-lang').addEventListener('click', function () {
    lang = lang ? 0 : 1;
    try { localStorage.setItem(LANG_KEY, lang ? 'es' : 'en'); } catch (e) {}
    applyLang();
  });
  form.addEventListener('change', applyConditions);
  applyConditions();
  applyLang();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (button.disabled) return;
    error.hidden = true;
    if (!form.checkValidity()) {
      setText(error, UI.invalid);
      error.hidden = false;
      form.reportValidity();
      return;
    }
    var data = new FormData();
    new FormData(form).forEach(function (value, name) {
      if (!value) return;
      var sep = form.querySelector('select[name="' + name + '"]') ? ' ' : ', ';
      data.set(name, data.has(name) ? data.get(name) + sep + value : value);
    });
    data.append('form_type', 'onboarding');
    data.append('form_version', FORM_VERSION);
    data.append('lang', lang ? 'es' : 'en');
    button.disabled = true;
    setText(button, UI.sending);
    fetch(ENDPOINT, { method: 'POST', body: data })
      .then(function (res) { return res.json(); })
      .then(function (r) {
        // Requiring form === 'onboarding' catches an endpoint still running the script without this form
        if (!r || r.ok !== true || r.form !== 'onboarding') throw new Error('not saved');
        form.hidden = true;
        document.getElementById('ob-intro').hidden = true;
        var done = document.getElementById('ob-done');
        done.hidden = false;
        done.focus();
      })
      .catch(function () {
        button.disabled = false;
        setText(button, UI.submit);
        setText(error, UI.failed);
        error.hidden = false;
      });
  });
})();
