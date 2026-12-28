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
  // jurat: tax forms need the penalty-of-perjury text right before the signature, and the signature as the last entry
  function sign(name, jurat) { return { kind: 'sign', name: name, jurat: jurat }; }
  // Official tax-form wording: the Spanish page also shows the original English, which is the text being signed
  function law(en, es) { return { kind: 'p', text: [en, es, en] }; }
  function lawOpt(value, en, es) { return [value, es, en, true]; }
  function tick(name, en, es, o) { return Object.assign({ kind: 'single', name: name, label: [en, es, en] }, o); }
  function money(name, en, es, o) { return f(name, en, es, Object.assign({ mode: 'decimal', pattern: '[0-9,]+([.][0-9]{1,2})?', orig: true, prefix: '$' }, o)); }
  function count(name, en, es, o) { return f(name, en, es, Object.assign({ mode: 'numeric', pattern: '[0-9]{1,2}', orig: true }, o)); }
  function links() { return { kind: 'links', links: [].slice.call(arguments) }; }
  function group(o, items) { return Object.assign({ kind: 'group', items: items }, o); }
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


  // /onboarding?tablet=1 is for a tablet many people share: nothing is kept on it, and it clears itself
  var TABLET = new URLSearchParams(location.search).get('tablet') === '1';

  function nameAndAddress() {
    return [
      row(f('first_name', 'First Name', 'Nombre', req({ auto: 'given-name' })),
        f('middle_name', 'Middle Name (if any)', 'Segundo nombre (si tiene)', { auto: 'additional-name' }),
        f('last_name', 'Last Name', 'Apellido(s)', req({ auto: 'family-name' }))),
      f('address', 'Address', 'Dirección', req({ auto: 'street-address' })),
      row(f('city', 'City', 'Ciudad', req({ auto: 'address-level2' })), drop('state', 'State', 'Estado', STATES, req({ auto: 'address-level1' })),
        f('zip', 'ZIP', 'Código postal', req({ auto: 'postal-code', mode: 'numeric' })))
    ];
  }
  function phone() { return f('phone', 'Phone', 'Teléfono', req({ type: 'tel', auto: 'tel' })); }
  function ssn() { return f('ssn', 'Social Security No.', 'Número de Seguro Social', req({ mode: 'numeric', pattern: SSN, hint: ['9 digits, e.g. 123-45-6789', '9 dígitos, p. ej. 123-45-6789'] })); }

  // One List A document, or one from List B plus one from List C. Never ask for a specific one: the employee chooses.
  var I9_DOCUMENTS = [
    ['Driver’s License or State ID', 'Licencia de conducir o identificación estatal'],
    ['Social Security Card', 'Tarjeta de Seguro Social'],
    ['U.S. Passport or Passport Card', 'Pasaporte o tarjeta de pasaporte de los EE. UU.'],
    ['Permanent Resident Card', 'Tarjeta de residente permanente'],
    ['Employment Authorization Card', 'Tarjeta de autorización de empleo'],
    ['Foreign Passport with I-94 or I-551', 'Pasaporte extranjero con I-94 o I-551'],
    ['Birth Certificate', 'Acta de nacimiento'],
    ['School ID with Photo', 'Identificación escolar con foto'],
    ['Voter Registration Card', 'Tarjeta de registro de votante'],
    ['U.S. Military Card', 'Tarjeta militar de los EE. UU.'],
    ['Native American Tribal Document', 'Documento tribal de nativo americano'],
    ['Other', 'Otro']];
  function documentPhotos(n) {
    var k = 'doc' + n + '_';
    return [
      drop(k + 'type', 'Document ' + n, 'Documento ' + n, I9_DOCUMENTS),
      { kind: 'row', showIf: [k + 'type', '*'], items: [
        { kind: 'photo', name: k + 'front', label: ['Front', 'Frente'] },
        { kind: 'photo', name: k + 'back', label: ['Back (if it has one)', 'Reverso (si tiene)'] }] }
    ];
  }

  // Sections marked only: EMPLOYEE or CONTRACTOR follow the staff member's choice
  var EMPLOYEE = 'W-2 employee', CONTRACTOR = '1099 contractor';
  // Also the identity check that the IRS expects behind an electronically signed W-4 or W-9
  function staffCheck() {
    return [
      pick('hire_type', 'How is this person hired?', '¿Cómo se contrata a esta persona?', [[EMPLOYEE, 'Empleado(a) W-2'], [CONTRACTOR, 'Contratista independiente 1099']], REQ),
      f('staff_name', 'Staff member’s name', 'Nombre del miembro del personal', REQ),
      { kind: 'single', name: 'identity_checked', required: true, label: ['I confirm that this person accepted our offer and is who they say they are.', 'Confirmo que esta persona aceptó nuestra oferta y es quien dice ser.'] }
    ];
  }

  var SECTIONS = [
    // Step 1, the application. Anything about ID, citizenship, SSN, birth date or bank belongs in step 2
    { title: ['Applicant Information', 'Información del solicitante'], items: nameAndAddress().concat([
      row(phone(), f('email', 'Email', 'Correo electrónico', { type: 'email', auto: 'email', hint: ['Needed to complete your I-9 online', 'Necesario para completar su I-9 en línea'] })),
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
      h('Work Authorization', 'Autorización de trabajo'),
      yn('work_authorized', 'Are you authorized to work in the U.S.?', '¿Está autorizado(a) para trabajar en los EE. UU.?', REQ),
      yn('felony', 'Have you ever been convicted of a felony?', '¿Alguna vez ha sido condenado(a) por un delito grave (felony)?', REQ),
      area('felony_explain', 'If yes, explain', 'Si respondió sí, explique', { showIf: ['felony', 'Yes'], required: true })
    ]) },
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
    { title: ['Applicant Certification', 'Certificación del solicitante'], items: [
      p('Applicant understands that this is an Equal Opportunity Employer and committed to excellence through diversity. To ensure this application is acceptable, please complete all sections. I certify that my answers are true and complete to the best of my knowledge. I understand that any false or misleading information may result in termination.',
        'El solicitante entiende que esta empresa ofrece igualdad de oportunidades de empleo y está comprometida con la excelencia a través de la diversidad. Para que esta solicitud sea aceptable, complete todas las secciones. Certifico que mis respuestas son verdaderas y completas a mi leal saber y entender. Entiendo que cualquier información falsa o engañosa puede resultar en la terminación del empleo.'),
      sign('sign_certification')
    ] },
    { title: ['For Telliusco Staff', 'Para el personal de Telliusco'], items: [
      p('Applicant: please hand the tablet to the staff member.', 'Solicitante: entregue la tableta al personal, por favor.'),
      pick('stage', 'What is next?', '¿Qué sigue?', [
        ['Application only', 'Enviar solo la solicitud', 'Submit the application only'],
        ['Offer accepted', 'Aceptó una oferta de trabajo: continuar con los formularios de contratación', 'Accepted a job offer: continue to the hire forms']
      ], req({ stack: true, initial: 'Application only' })),
      group({ showIf: ['stage', 'Offer accepted'], plain: true }, staffCheck())
    ] },
    // Step 2, the hire forms: only after the person accepts an offer (EEOC and I-9 rules)
    { hire: true, only: EMPLOYEE, title: ['Welcome Checklist', 'Lista de bienvenida'], items: [
      many('documents_ready', 'Check the documents you already have ready. HR will complete the rest with you.', 'Marque los documentos que ya tiene listos. Recursos Humanos completará los demás con usted.', [
        ['Resume', 'Currículum (si corresponde)', 'Resume (if applicable)'],
        ['I-9 Documents', 'Documentos para el I-9 (usted elige cuáles)', 'Documents for the I-9 (you choose which ones)'],
        ['Background Check Authorization', 'Autorización de verificación de antecedentes', 'Background Check Authorization Form']
      ], { stack: true })
    ] },
    { hire: true, tax: true, only: EMPLOYEE, title: ['Social Security', 'Seguro Social'], items: [ssn()] },
    { hire: true, title: ['Drug Screen Release Form', 'Autorización para pruebas de drogas'], items: [
      p('The possession of alcohol, unauthorized or illegal drugs, or the misuse of drugs or alcohol on company premises or while on company business is prohibited and may constitute grounds for termination. Any employee who reports to work unfit to work or under the influence of drugs or alcohol may be subject to termination. Reasonable searches may be conducted, and cooperation is a condition of employment. Telliusco may perform random or for-cause drug/alcohol screenings. Positive results or refusal to test may result in termination.',
        'La posesión de alcohol, de drogas ilegales o no autorizadas, o el uso indebido de drogas o alcohol en las instalaciones de la empresa o durante actividades de la empresa está prohibido y puede ser motivo de terminación. Todo empleado que se presente a trabajar no apto para trabajar o bajo la influencia de drogas o alcohol puede ser despedido. Se pueden realizar registros razonables, y la cooperación es una condición de empleo. Telliusco puede realizar pruebas de drogas o alcohol al azar o por causa justificada. Los resultados positivos o la negativa a hacerse la prueba pueden resultar en la terminación del empleo.'),
      many('drug_screen_types', 'I understand I may be subject to drug/alcohol screening for:', 'Entiendo que puedo estar sujeto(a) a pruebas de drogas/alcohol por:', [
        ['Pre-Employment', 'Antes del empleo'], ['Post-Hire', 'Después de la contratación'], ['Post-Accident', 'Después de un accidente'],
        ['Suspension', 'Suspensión'], ['Random', 'Al azar'], ['Promotion/Transition', 'Ascenso/Cambio de puesto']
      ]),
      sign('sign_drug_screen')
    ] },
    { hire: true, title: ['Company Policy Agreement', 'Acuerdo de políticas de la empresa'], items: [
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
    { hire: true, title: ['Emergency Contact Information', 'Contacto de emergencia'], items: [
      group({ showIf: ['hire_type', EMPLOYEE], plain: true }, [f('date_of_birth', 'Your Date of Birth', 'Su fecha de nacimiento', req({ type: 'date', auto: 'bday' }))]),
      row(f('emergency_name', 'Emergency Contact Name', 'Nombre del contacto de emergencia', REQ), drop('emergency_relationship', 'Relationship', 'Relación', FAMILY_RELATIONS, REQ)),
      row(f('emergency_phone', 'Primary Phone', 'Teléfono principal', req({ type: 'tel' })), f('emergency_phone_alt', 'Alternate Phone', 'Teléfono alternativo', { type: 'tel' }))
    ] },
    { hire: true, title: ['Direct Deposit Authorization', 'Autorización de depósito directo'], items: [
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
    { hire: true, only: CONTRACTOR, title: ['Contract Labor Agreement (1099)', 'Acuerdo de trabajo por contrato (1099)'], items: [
      p('I agree that I am engaging in independent contract labor and I am responsible for all taxes on any income received from Telliusco. I understand that I am not entitled to employee benefits from Telliusco. I am responsible for my own insurance as applicable. I hold Telliusco harmless for accidents, injuries, or illness that may occur while I am working under this contract agreement. I understand that Telliusco will issue a 1099 form to me at year-end, if applicable.',
        'Acepto que realizo trabajo por contrato independiente y que soy responsable de todos los impuestos sobre cualquier ingreso recibido de Telliusco. Entiendo que no tengo derecho a beneficios de empleado de Telliusco. Soy responsable de mi propio seguro, según corresponda. Eximo a Telliusco de responsabilidad por accidentes, lesiones o enfermedades que puedan ocurrir mientras trabajo bajo este acuerdo. Entiendo que Telliusco me emitirá un formulario 1099 al final del año, si corresponde.'),
      row(f('contract_start', 'Length of Service – Start Date', 'Duración del servicio – Fecha de inicio', req({ type: 'date' })), f('contract_end', 'Finish Date', 'Fecha de finalización', { type: 'date' })),
      h('1099 Mailing Address', 'Dirección postal para el 1099'),
      p('Leave blank if it is the same as your address above.', 'Déjelo en blanco si es la misma dirección de arriba.'),
      f('contract_mail_name', 'Name', 'Nombre'),
      row(f('contract_mail_address', 'Address', 'Dirección'), f('contract_mail_city', 'City/State/ZIP', 'Ciudad/Estado/Código postal')),
      f('contract_mail_phone', 'Phone', 'Teléfono', { type: 'tel' }),
      sign('sign_contract')
    ] },
    { hire: true, title: ['Form I-9, Employment Eligibility Verification', 'Formulario I-9, Verificación de elegibilidad de empleo'], only: EMPLOYEE, items: [
      yn('us_citizen', 'Are you a citizen of the United States?', '¿Es ciudadano(a) de los Estados Unidos?', REQ),
      p('You complete the I-9 on the U.S. government’s E-Verify+ website, not on this page. After you accept the job, HR starts your case and E-Verify sends a link to the email address you entered above.',
        'El I-9 se completa en el sitio E-Verify+ del gobierno de los EE. UU., no en esta página. Después de que acepte el empleo, Recursos Humanos inicia su caso y E-Verify envía un enlace al correo electrónico que escribió arriba.'),
      p('Finish your part no later than your first day of work. You choose which acceptable documents to use, and HR will examine them within 3 business days of your first day.',
        'Termine su parte a más tardar su primer día de trabajo. Usted elige qué documentos aceptables usar, y Recursos Humanos los examinará dentro de los 3 días hábiles posteriores a su primer día.')
    ] },
    { hire: true, title: ['Photos of Your ID Documents', 'Fotos de sus documentos de identidad'], items: [
      group({ showIf: ['hire_type', EMPLOYEE], plain: true }, [
        p('You choose which documents to show: either one from List A (such as a U.S. passport or Permanent Resident Card), or one from List B (such as a driver’s license) plus one from List C (such as a Social Security card). HR cannot ask for a specific one.',
          'Usted elige qué documentos mostrar: uno de la Lista A (como un pasaporte de los EE. UU. o una tarjeta de residente permanente), o uno de la Lista B (como una licencia de conducir) más uno de la Lista C (como una tarjeta de Seguro Social). Recursos Humanos no puede pedirle uno en particular.'),
        links(['https://www.uscis.gov/i-9-central/form-i-9-acceptable-documents', 'All acceptable documents (USCIS)', 'Todos los documentos aceptables (USCIS)']),
        p('Bring the originals too. HR must see them in person; a photo does not replace them.', 'Traiga también los originales. Recursos Humanos debe verlos en persona; la foto no los reemplaza.')
      ]),
      // Contractors have no I-9: these photos only show who the person is
      group({ showIf: ['hire_type', CONTRACTOR], plain: true }, [
        p('Take a photo of an ID that shows who you are. You can add a second document. These photos are for identification only, not for a Form I-9.',
          'Tome una foto de una identificación que muestre quién es usted. Puede agregar un segundo documento. Estas fotos son solo para identificarlo(a), no para un Formulario I-9.')
      ])
    ].concat(documentPhotos(1), documentPhotos(2)) },
    { hire: true, title: ['State Tax Withholding', 'Retención de impuestos estatales'], tax: true, only: EMPLOYEE, items: [
      pick('work_state', 'Which state will you work in?', '¿En qué estado va a trabajar?', [['Georgia', 'Georgia'], ['Alabama', 'Alabama'], ['Other', 'Otro']], REQ),
      p('The state where you work decides the form, not the state where you live. Ask HR if you are not sure.',
        'El formulario depende del estado donde trabaja, no del estado donde vive. Pregunte a Recursos Humanos si no está seguro(a).'),
      group({ showIf: ['work_state', 'Other'] }, [p('HR will give you the form for your state.', 'Recursos Humanos le dará el formulario de su estado.')]),
      group({ showIf: ['work_state', 'Georgia'] }, [
        h('Georgia Form G-4 (Rev. 06/03/26)', 'Formulario G-4 de Georgia (Rev. 06/03/26)'),
        links(['forms/ga-g4.pdf#page=2', 'Read the official instructions before completing Lines 3–8 (PDF)', 'Lea las instrucciones oficiales antes de completar las líneas 3 a 8 (PDF, en inglés)']),
        { kind: 'identity' },
        group({ offIf: [['ga4_exempt_a', 'Yes'], ['ga4_exempt_b', 'Yes']], plain: true }, [
          pick('ga4_status', '3. MARITAL STATUS', '3. ESTADO CIVIL', [
            lawOpt('A - Single', 'A. Single', 'A. Soltero(a)'),
            lawOpt('B - Married, both spouses working', 'B. Married Filing Separate or Married Filing Joint, both spouses working', 'B. Casado(a) que declara por separado, o casado(a) que declara en conjunto y ambos cónyuges trabajan'),
            lawOpt('C - Married, one spouse working', 'C. Married Filing Joint, one spouse working', 'C. Casado(a) que declara en conjunto y solo un cónyuge trabaja'),
            lawOpt('D - Head of Household', 'D. Head of Household', 'D. Cabeza de familia')], req({ stack: true })),
          count('ga4_dependents', '4. DEPENDENT ALLOWANCES', '4. DESCUENTOS POR DEPENDIENTES'),
          h('5. Georgia Adjustments Allowance: Worksheet for Calculating Additional Allowances', '5. Descuentos por ajustes de Georgia: hoja de cálculo para descuentos adicionales'),
          p('Most people leave this worksheet blank. It must be completed to claim Line 5. The totals are calculated for you.',
            'La mayoría de las personas deja esta hoja en blanco. Debe completarse para reclamar la línea 5. Los totales se calculan automáticamente.'),
          money('ga4_ws_a', 'A. Federal Estimated Itemized Deductions (If Itemizing Deductions)', 'A. Deducciones federales detalladas estimadas (si detalla deducciones)'),
          drop('ga4_ws_b', 'B. Georgia Standard Deduction (enter one)', 'B. Deducción estándar de Georgia (elija una)', [
            ['Single/Head of Household $15,000', 'Soltero(a)/Cabeza de familia $15,000'],
            ['Married Filing Joint $30,000', 'Casado(a) que declara en conjunto $30,000'],
            ['Married Filing Separate $15,000', 'Casado(a) que declara por separado $15,000']]),
          money('ga4_ws_c', 'C. Subtract Line B from Line A (If zero or less, enter zero)', 'C. Reste la línea B de la línea A (si es cero o menos, anote cero)', { readonly: true }),
          money('ga4_ws_d', 'D. Allowable Georgia Adjustments to Federal Adjusted Gross Income', 'D. Ajustes de Georgia permitidos al ingreso bruto ajustado federal'),
          money('ga4_ws_e', 'E. Add the Amounts on Lines C and D', 'E. Sume las cantidades de las líneas C y D', { readonly: true }),
          money('ga4_ws_f', 'F. Estimate of Taxable Income not Subject to Withholding', 'F. Estimación de ingresos tributables no sujetos a retención'),
          money('ga4_ws_g', 'G. Subtract Line F from Line E (if zero or less, stop here)', 'G. Reste la línea F de la línea E (si es cero o menos, deténgase aquí)', { readonly: true }),
          count('ga4_ws_h', 'H. Divide the Amount on Line G by $5,000. This is the number of Georgia Adjustments Allowances you can claim (Line 5). If the remainder is over $2,500 round up', 'H. Divida la cantidad de la línea G entre $5,000. Este es el número de descuentos por ajustes de Georgia que puede reclamar (línea 5). Si el residuo es mayor de $2,500, redondee hacia arriba', { readonly: true, pattern: '' }),
          money('ga4_additional', '6. ADDITIONAL WITHHOLDING', '6. RETENCIÓN ADICIONAL'),
          count('ga4_total', '7. TOTAL ALLOWANCES (Total of Lines 4 and 5). The letter used is the marital status you chose on Line 3', '7. TOTAL DE DESCUENTOS (total de las líneas 4 y 5). La letra usada es el estado civil que eligió en la línea 3', { readonly: true, pattern: '' })
        ]),
        h('8. EXEMPT', '8. EXENTO'),
        law('(Do not complete Lines 4 - 7 if claiming exempt) Read the Line 8 instructions before completing this section.', '(No complete las líneas 4 a 7 si reclama exención) Lea las instrucciones de la línea 8 antes de completar esta sección.'),
        tick('ga4_exempt_a', 'a) I claim exemption from withholding because I incurred no Georgia income tax liability last year and I do not expect to have a Georgia income tax liability this year.',
          'a) Reclamo exención de la retención porque no tuve obligación de impuesto sobre la renta de Georgia el año pasado y no espero tenerla este año.'),
        tick('ga4_exempt_b', 'b) I certify that I am not subject to Georgia withholding because I meet the conditions set forth under the Servicemembers Civil Relief Act as provided in the instructions. The states of residence must be the same to be exempt.',
          'b) Certifico que no estoy sujeto(a) a la retención de Georgia porque cumplo las condiciones de la Ley de Ayuda Civil para Miembros del Servicio Militar indicadas en las instrucciones. Los estados de residencia deben ser iguales para estar exento.'),
        group({ showIf: ['ga4_exempt_b', 'Yes'], plain: true }, [row(
          drop('ga4_my_state', 'My state of residence is', 'Mi estado de residencia es', STATES, REQ),
          drop('ga4_spouse_state', 'My spouse’s (servicemember) state of residence is', 'El estado de residencia de mi cónyuge (militar) es', STATES, REQ))]),
        sign('sign_ga4', ['I certify under penalty of perjury that I am entitled to the number of withholding allowances or the exemption from withholding status claimed on this Form G-4. Also, I authorize my employer to deduct per pay period the additional amount listed above.',
          'Certifico bajo pena de perjurio que tengo derecho al número de descuentos de retención o a la exención de retención que reclamo en este Formulario G-4. También autorizo a mi empleador a descontar en cada período de pago la cantidad adicional indicada arriba.'])
      ]),
      group({ showIf: ['work_state', 'Alabama'] }, [
        h('Alabama Form A4 (Rev. 4/2025)', 'Formulario A4 de Alabama (Rev. 4/2025)'),
        links(['forms/al-a4.pdf', 'Official Form A4 (PDF)', 'Formulario A4 oficial (PDF, en inglés)']),
        { kind: 'identity' },
        law('In the event the employee inflates the number of exemptions allowed by this Chapter on Form A4, the employee shall pay a penalty of five hundred dollars ($500) for such action pursuant to Section 40-29-75.',
          'Si el empleado infla el número de exenciones permitidas en el Formulario A4, deberá pagar una multa de quinientos dólares ($500) conforme a la Sección 40-29-75.'),
        pick('al4_exemption', 'Lines 1–3. How to claim your withholding exemptions', 'Líneas 1 a 3. Cómo reclamar sus exenciones de retención', [
          lawOpt('0 - No personal exemption', '“0”: You claim no personal exemption for yourself and wish to withhold at the highest rate', '“0”: No reclama exención personal y desea que se le retenga a la tasa más alta'),
          lawOpt('S - Single', '“S”: SINGLE. A $1,500 personal exemption is allowed', '“S”: SOLTERO(A). Se permite una exención personal de $1,500'),
          lawOpt('MS - Married filing separately', '“MS”: MARRIED FILING SEPARATELY. A $1,500 personal exemption is allowed', '“MS”: CASADO(A) QUE DECLARA POR SEPARADO. Se permite una exención personal de $1,500'),
          lawOpt('M - Married', '“M”: MARRIED, claiming an exemption for both yourself and your spouse. A $3,000 personal exemption is allowed', '“M”: CASADO(A), y reclama una exención para usted y su cónyuge. Se permite una exención personal de $3,000'),
          lawOpt('H - Head of family', '“H”: Single with qualifying dependents and claiming the HEAD OF FAMILY exemption. A $3,000 personal exemption is allowed', '“H”: Soltero(a) con dependientes calificados que reclama la exención de CABEZA DE FAMILIA. Se permite una exención personal de $3,000')
        ], req({ stack: true })),
        count('al4_dependents', '4. Number of dependents (other than spouse) that you will provide more than one-half of the support for during the year. See dependent qualification below.',
          '4. Número de dependientes (sin contar a su cónyuge) a quienes dará más de la mitad de su sustento durante el año. Vea abajo quién califica como dependiente.'),
        law('To qualify as your dependent, a person must receive more than one-half of his or her support from you for the year and must be related to you as follows: your son or daughter (including legally adopted children), grandchild, stepson, stepdaughter, son-in-law, or daughter-in-law; your father, mother, grandparent, stepfather, stepmother, father-in-law, or mother-in-law; your brother, sister, stepbrother, stepsister, half-brother, half-sister, brother-in-law, or sister-in-law; your uncle, aunt, nephew, or niece (but only if related by blood).',
          'Para calificar como su dependiente, una persona debe recibir de usted más de la mitad de su sustento durante el año y ser su: hijo(a) (incluso adoptado legalmente), nieto(a), hijastro(a), yerno o nuera; padre, madre, abuelo(a), padrastro, madrastra, suegro o suegra; hermano(a), hermanastro(a), medio hermano(a), cuñado(a); tío(a) o sobrino(a) (solo si son parientes de sangre).'),
        money('al4_additional', '5. Additional amount, if any, you want deducted each pay period', '5. Cantidad adicional, si la hay, que desea que se le descuente en cada período de pago'),
        sign('sign_al4', ['Under penalties of perjury, I certify that I have examined this certificate and to the best of my knowledge and belief, it is true, correct, and complete.',
          'Bajo pena de perjurio, certifico que he examinado este certificado y que, a mi leal saber y entender, es verdadero, correcto y completo.'])
      ])
    ] },
    // IRS Pub. 15-T: keep the W-4 wording exact, nothing hidden behind toggles, and its signature the last entry of the whole packet
    { hire: true, title: ['Form W-4 (2027), Employee’s Withholding Certificate', 'Formulario W-4 (2027), Certificado de Retenciones del Empleado'], tax: true, only: EMPLOYEE, items: [
      law('Complete Form W-4 so that your employer can withhold the correct federal income tax from your pay. Your withholding is subject to review by the IRS.',
        'Complete el Formulario W-4 para que su empleador pueda retener la cantidad correcta del impuesto federal sobre los ingresos de su paga. La cantidad de la retención de impuestos está sujeta a revisión por el IRS.'),
      links(['forms/w4-2027.pdf#page=3', 'General instructions (PDF)', 'Instrucciones generales (PDF, en inglés)'],
        ['forms/w4-2027.pdf#page=4', 'Multiple Jobs Worksheet', 'Hoja de trabajo para múltiples empleos'],
        ['forms/w4-2027.pdf#page=5', 'Credits Worksheet', 'Hoja de trabajo para créditos'],
        ['forms/w4-2027.pdf#page=7', 'Deductions Worksheet', 'Hoja de trabajo para deducciones'],
        ['https://www.irs.gov/pub/irs-pdf/fw4.pdf', 'Form W-4 on IRS.gov', 'Formulario W-4 en IRS.gov']),
      h('Step 1: Personal Information', 'Paso 1: Información personal'),
      { kind: 'identity' },
      law('Does your name match the name on your social security card? If not, to ensure you get credit for your earnings, contact SSA at 800-772-1213 or go to www.ssa.gov.',
        '¿Coincide su nombre con el nombre en su tarjeta de Seguro Social? De no ser así, para asegurarse de que se le acrediten sus ganancias, comuníquese con la Administración del Seguro Social (SSA) al 800-772-1213 o acceda a www.ssa.gov/es.'),
      group({ offIf: [['w4_exempt', 'Yes']], plain: true }, [
        pick('w4_status', 'Step 1(c): Filing status', 'Paso 1(c): Estado civil para la declaración', [
          lawOpt('Single or Married filing separately', 'Single or Married filing separately', 'Soltero o Casado que presenta una declaración por separado'),
          lawOpt('Married filing jointly or Qualifying surviving spouse', 'Married filing jointly or Qualifying surviving spouse', 'Casado que presenta una declaración conjunta o Cónyuge sobreviviente que reúne los requisitos'),
          lawOpt('Head of household', 'Head of household (Check only if you’re unmarried and pay more than half the costs of keeping up a home for yourself and a qualifying individual.)', 'Cabeza de familia (Marque solamente si no está casado y paga más de la mitad del costo de mantener una vivienda para usted y una persona calificada).')
        ], req({ stack: true })),
        law('Caution: To claim certain credits or deductions on your tax return, you (and/or your spouse if married filing jointly) are required to have a social security number valid for employment. See the general instructions for more information.',
          'Precaución: Para reclamar ciertos créditos o deducciones en su declaración de impuestos, usted (y/o su cónyuge, si es casado que presenta una declaración conjunta) tiene que tener un número de Seguro Social válido para trabajar. Vea las instrucciones generales para más información.'),
        tick('w4_nonresident', 'I am a nonresident alien (NRA) for tax purposes. See Notice 1392 before completing this form.', 'Soy extranjero(a) no residente (NRA) para fines de impuestos. Vea el Aviso 1392 antes de completar este formulario.'),
        links(['https://www.irs.gov/pub/irs-pdf/n1392.pdf', 'Notice 1392', 'Aviso 1392 (PDF, en inglés)']),
        law('TIP: Consider using the estimator at www.irs.gov/W4App to determine the most accurate withholding for the rest of the year if you: are completing this form after the beginning of the year; expect to work only part of the year; or have changes during the year in your marital status, number of jobs for you (and/or your spouse if married filing jointly), dependents, other income (not from jobs), deductions, or credits. Have your most recent pay stub(s) from this year available when using the estimator. At the beginning of next year, use the estimator again to recheck your withholding.',
          'CONSEJO: Considere usar el estimador de retención de impuestos en www.irs.gov/W4AppSP para calcular su retención con mayor precisión para el resto del año si: está completando este formulario después del comienzo del año; espera trabajar sólo parte del año; o tiene cambios durante el año en su estado civil, número de trabajos para usted (y/o su cónyuge, si es casado que presenta una declaración conjunta), dependientes, otros ingresos (no provenientes de trabajos), deducciones o créditos. Tenga disponible(s) su(s) talón(es) de cheque(s) más reciente(s) de este año cuando use el estimador. A comienzos del próximo año, use el estimador para volver a comprobar su retención.'),
        law('Complete Steps 2–4 ONLY if they apply to you; otherwise, skip to Step 5. See the general instructions for more information on each step, who can claim exemption from withholding, and when to use the estimator at www.irs.gov/W4App.',
          'Complete los Pasos 2 a 4 SOLAMENTE si le aplican a usted; de lo contrario, siga al Paso 5. Vea las instrucciones generales para más información sobre cada paso, quién puede reclamar la exención de la retención y cuándo usar el estimador en www.irs.gov/W4AppSP.'),
        h('Step 2: Multiple Jobs or Spouse Works', 'Paso 2: Personas con múltiples empleos o con cónyuges que trabajan'),
        law('Complete this step if you (1) hold more than one job at a time, or (2) are married filing jointly and your spouse also works. The correct amount of withholding depends on income earned from all of these jobs. Do only one of the following.',
          'Complete este paso si (1) tiene más de un empleo a la vez o (2) está casado y presenta una declaración conjunta y su cónyuge también trabaja. La cantidad correcta de retención depende de los ingresos obtenidos de todos los empleos. Tome sólo una de las siguientes opciones:'),
        law('(a) Use the estimator at www.irs.gov/W4App for the most accurate withholding for this step (and Steps 3–4). If you or your spouse have self-employment income, use this option; or',
          '(a) Use el estimador en www.irs.gov/W4AppSP para calcular su retención con la mayor precisión en este paso (y en los Pasos 3 a 4). Si usted o su cónyuge tiene ingresos del trabajo por cuenta propia, use esta opción; o'),
        law('(b) Use the Multiple Jobs Worksheet and enter the result in Step 4(c) below; or', '(b) Use la Hoja de Trabajo para Múltiples Empleos y anote el resultado en el Paso 4(c) a continuación; o'),
        tick('w4_two_jobs', '(c) If there are only two jobs total, you may check this box. Do the same on Form W-4 for the other job. This option is generally more accurate than Step 2(b) if pay at the lower paying job is more than half of the pay at the higher paying job. Otherwise, Step 2(b) is more accurate',
          '(c) Si sólo hay dos empleos en total, puede marcar este recuadro. Haga lo mismo en el Formulario W-4 para el otro empleo. Esta opción es, por lo general, más precisa que el Paso 2(b) si el pago del empleo con la paga más baja es mayor que la mitad del pago del empleo con la paga más alta. De lo contrario, el Paso 2(b) es la opción más precisa'),
        law('Complete Steps 3–4(b) on Form W-4 for only ONE of these jobs. Leave those steps blank for the other jobs. (Your withholding will be most accurate if you complete Steps 3–4(b) on the Form W-4 for the highest paying job.)',
          'Complete los Pasos 3 a 4(b) en el Formulario W-4 para sólo UNO de sus empleos. Deje esos pasos en blanco para los otros empleos. (Su retención será más precisa si completa los Pasos 3 a 4(b) en el Formulario W-4 para el empleo con la paga más alta).'),
        h('Step 3: Credits', 'Paso 3: Créditos'),
        law('If your total income will be $200,000 or less ($400,000 or less if married filing jointly):', 'Si su ingreso total será $200,000 o menos ($400,000 o menos, si es casado que presenta una declaración conjunta):'),
        money('w4_children', '(a) Multiply the number of qualifying children under age 17 by $2,300', '(a) Multiplique el número de hijos calificados menores de 17 años de edad por $2,300'),
        money('w4_other_dependents', '(b) Multiply the number of other dependents by $500', '(b) Multiplique el número de otros dependientes por $500'),
        money('w4_credits', 'If you do not expect to claim any other credits, add the amounts from Steps 3(a) and 3(b) and enter the total here. Otherwise, use the Credits Worksheet',
          'Si no espera reclamar otros créditos, sume las cantidades de los Pasos 3(a) y 3(b) y anote el total aquí. De lo contrario, use la Hoja de Trabajo para Créditos'),
        h('Step 4: Other Adjustments', 'Paso 4: Otros ajustes'),
        money('w4_other_income', '(a) Other income (not from jobs). If you want tax withheld for other income you expect this year that won’t have withholding, enter the total expected amount of other income here. This may include self-employment, interest, dividends, and retirement income',
          '(a) Otros ingresos (no provenientes de trabajos). Si desea que se le retengan impuestos por otros ingresos que espera este año que no tendrán retenciones, anote aquí la cantidad total de los otros ingresos. Esto puede incluir ingresos del trabajo por cuenta propia, intereses, dividendos e ingresos por jubilación'),
        money('w4_deductions', '(b) Deductions. Use the Deductions Worksheet to determine the amount of deductions you may claim, which will reduce your withholding. (If you skip this line, your withholding will be based on the standard deduction.) Enter the result here',
          '(b) Deducciones. Use la Hoja de Trabajo para Deducciones para determinar la cantidad de las deducciones que puede reclamar, lo cual reducirá su retención. (Si omite esta línea, su retención se basará en la deducción estándar). Anote el resultado aquí'),
        money('w4_extra', '(c) Extra withholding. Enter any additional tax you want withheld each pay period', '(c) Retención adicional. Anote todo impuesto adicional que desee que se le retenga en cada período de pago')
      ]),
      h('Exempt from withholding', 'Exento de la retención'),
      tick('w4_exempt', 'I claim exemption from withholding for 2027, and I certify that I meet both of the conditions for exemption for 2027. See Exemption from withholding in the general instructions. I understand I will need to submit a new Form W-4 for 2028',
        'Reclamo exención de la retención para 2027 y certifico que cumplo con ambas condiciones para la exención para 2027. Vea Exención de la retención en las instrucciones generales. Entiendo que necesitaré completar un nuevo Formulario W-4 para 2028'),
      law('The two conditions: you had no federal income tax liability in 2026 and you expect to have no federal income tax liability in 2027.',
        'Las dos condiciones: no tuvo obligación de impuesto federal sobre los ingresos en 2026 y espera no tenerla en 2027.'),
      h('Step 5: Sign Here', 'Paso 5: Firme aquí'),
      sign('sign_w4', ['Under penalties of perjury, I declare that this certificate, to the best of my knowledge and belief, is true, correct, and complete.',
        'Bajo pena de perjurio, declaro que este certificado, a mi leal saber y entender, es verídico, correcto y completo.'])
    ] },
    // IRS rules for an electronic W-9: same wording as the paper form, and the signature is the last entry
    { hire: true, tax: true, only: CONTRACTOR, title: ['Form W-9 (Rev. March 2024), Request for Taxpayer Identification Number and Certification', 'Formulario W-9 (Rev. marzo de 2024), Solicitud y Certificación del Número de Identificación del Contribuyente'], items: [
      links(['forms/w9-2024.pdf', 'Official form and instructions (PDF)', 'Formulario oficial e instrucciones (PDF, en inglés)'],
        ['https://www.irs.gov/pub/irs-pdf/fw9sp.pdf', 'Form W-9 in Spanish on IRS.gov', 'Formulario W-9 en español en IRS.gov']),
      yn('us_person', 'Are you a U.S. person for tax purposes (a U.S. citizen, a U.S. resident alien, or a U.S. business)?', '¿Es una persona de los EE. UU. para fines de impuestos (ciudadano, extranjero residente de los EE. UU. o empresa de los EE. UU.)?', REQ),
      group({ showIf: ['us_person', 'No'], plain: true }, [p('Do not use Form W-9. HR will give you the correct form (usually Form W-8BEN).', 'No use el Formulario W-9. Recursos Humanos le dará el formulario correcto (normalmente el Formulario W-8BEN).')]),
      group({ showIf: ['us_person', 'Yes'], plain: true }, [
        f('w9_name', '1. Name of entity/individual. An entry is required. (For a sole proprietor or disregarded entity, enter the owner’s name on line 1, and enter the business/disregarded entity’s name on line 2.)',
          '1. Nombre de la entidad/del individuo. Se requiere una anotación. (En el caso de un dueño único o una entidad no considerada como separada de su dueño, anote el nombre del dueño en la línea 1 y anote el nombre del negocio/de la entidad no considerada como separada de su dueño en la línea 2).', req({ orig: true })),
        f('w9_business', '2. Business name/disregarded entity name, if different from above.', '2. Nombre del negocio/nombre de la entidad no considerada como separada de su dueño, si es diferente al de arriba.', { orig: true }),
        pick('w9_class', '3a. Check the appropriate box for federal tax classification of the entity/individual whose name is entered on line 1. Check only one of the following seven boxes.',
          '3a. Marque el recuadro correspondiente para la clasificación tributaria federal de la entidad/del individuo cuyo nombre se indica en la línea 1. Marque sólo uno de los siguientes 7 recuadros.', [
            lawOpt('Individual/sole proprietor', 'Individual/sole proprietor', 'Individuo/dueño único de un negocio'),
            lawOpt('C corporation', 'C corporation', 'Sociedad anónima de tipo C'),
            lawOpt('S corporation', 'S corporation', 'Sociedad anónima de tipo S'),
            lawOpt('Partnership', 'Partnership', 'Sociedad colectiva'),
            lawOpt('Trust/estate', 'Trust/estate', 'Fideicomiso/caudal hereditario'),
            lawOpt('LLC', 'LLC', 'LLC'),
            lawOpt('Other', 'Other (see instructions)', 'Otro (vea las instrucciones)')], req({ stack: true })),
        drop('w9_llc', 'LLC. Enter the tax classification (C = C corporation, S = S corporation, P = Partnership)', 'LLC. Anote la clasificación tributaria (C = Soc. anónima de tipo C, S = Soc. anónima de tipo S, P = Soc. colectiva)',
          [['C', 'C'], ['S', 'S'], ['P', 'P']], req({ showIf: ['w9_class', 'LLC'] })),
        f('w9_other', 'Other classification', 'Otra clasificación', req({ showIf: ['w9_class', 'Other'] })),
        law('Note: Check the “LLC” box above and, in the entry space, enter the appropriate code (C, S, or P) for the tax classification of the LLC, unless it is a disregarded entity. A disregarded entity should instead check the appropriate box for the tax classification of its owner.',
          'Nota: Marque el recuadro “LLC” de arriba y, en el espacio para anotar, anote el código correspondiente (C, S o P) para la clasificación tributaria de la compañía de responsabilidad limitada (LLC), a menos que sea una entidad no considerada como separada de su dueño. En su lugar, la entidad no considerada como separada de su dueño debe marcar el recuadro correspondiente a la clasificación tributaria de su dueño.'),
        tick('w9_foreign_partners', '3b. If on line 3a you checked “Partnership” or “Trust/estate,” or checked “LLC” and entered “P” as its tax classification, and you are providing this form to a partnership, trust, or estate in which you have an ownership interest, check this box if you have any foreign partners, owners, or beneficiaries. See instructions',
          '3b. Si en la línea 3a marcó “Sociedad colectiva” o “Fideicomiso/caudal hereditario” o marcó “LLC” y anotó “P” como la clasificación tributaria, y está proporcionando este formulario a una sociedad colectiva, fideicomiso o caudal hereditario en el cual tiene un interés participativo, marque este recuadro si tiene algún socio, propietario o beneficiario extranjero. Vea las instrucciones'),
        law('4. Exemptions (codes apply only to certain entities, not individuals; see instructions):', '4. Exenciones (los códigos aplican sólo a ciertas entidades, no a individuos; vea las instrucciones):'),
        row(f('w9_exempt_payee', 'Exempt payee code (if any)', 'Código de beneficiario exento (si alguno)', { orig: true }),
          f('w9_fatca', 'Exemption from Foreign Account Tax Compliance Act (FATCA) reporting code (if any)', 'Código para la exención de la declaración conforme a FATCA (si alguno)', { orig: true })),
        { kind: 'identity' },
        f('w9_accounts', '7. List account number(s) here (optional)', '7. Anote el (los) número(s) de cuenta(s) aquí (opcional)', { orig: true }),
        h('Part I: Taxpayer Identification Number (TIN)', 'Parte I: Número de Identificación del Contribuyente (TIN)'),
        law('Enter your TIN in the appropriate box. The TIN provided must match the name given on line 1 to avoid backup withholding. For individuals, this is generally your social security number (SSN). However, for a resident alien, sole proprietor, or disregarded entity, see the instructions for Part I. For other entities, it is your employer identification number (EIN). If you do not have a number, see How to get a TIN in the instructions.',
          'Anote su número de identificación del contribuyente (TIN) en el encasillado correspondiente. El TIN tiene que concordar con el nombre provisto en la línea 1 para evitar la retención adicional de impuesto. Para los individuos, éste generalmente es su número de Seguro Social (SSN). Sin embargo, para un extranjero residente, dueño único de un negocio o entidad no considerada como separada de su dueño, vea las instrucciones para la Parte I. Para otras entidades, es su número de identificación del empleador (EIN). Si no tiene un número, vea Cómo obtener un TIN en las instrucciones.'),
        pick('w9_tin', 'Which number?', '¿Cuál número?', [
          ['SSN', 'Número de Seguro Social (o ITIN)', 'Social security number (or ITIN)'],
          ['EIN', 'Número de identificación del empleador (EIN)', 'Employer identification number (EIN)'],
          ['Applied For', 'Ya solicité un número y lo estoy esperando', 'I have applied for a number and am waiting for it']], req({ initial: 'SSN' })),
        f('w9_ssn', 'Social security number (or ITIN)', 'Número de Seguro Social (o ITIN)', req({ mode: 'numeric', pattern: SSN, showIf: ['w9_tin', 'SSN'] })),
        f('w9_ein', 'Employer identification number', 'Número de identificación del empleador', req({ mode: 'numeric', pattern: '[0-9]{2}-?[0-9]{7}', hint: ['9 digits, e.g. 12-3456789', '9 dígitos, p. ej. 12-3456789'], showIf: ['w9_tin', 'EIN'] })),
        h('Part II: Certification', 'Parte II: Certificación'),
        law('Certification instructions. You must cross out item 2 below if you have been notified by the IRS that you are currently subject to backup withholding because you have failed to report all interest and dividends on your tax return.',
          'Instrucciones para la certificación. Tiene que tachar la partida 2 a continuación si el IRS le ha notificado que usted en estos momentos está sujeto a la retención adicional porque no declaró todos los intereses y dividendos en su declaración de impuestos.'),
        tick('w9_backup', 'Cross out item 2: the IRS has notified me that I am currently subject to backup withholding', 'Tachar la partida 2: el IRS me ha notificado que en estos momentos estoy sujeto(a) a la retención adicional'),
        sign('sign_w9', ['Under penalties of perjury, I certify that:\n1. The number shown on this form is my correct taxpayer identification number (or I am waiting for a number to be issued to me); and\n2. I am not subject to backup withholding because (a) I am exempt from backup withholding, or (b) I have not been notified by the Internal Revenue Service (IRS) that I am subject to backup withholding as a result of a failure to report all interest or dividends, or (c) the IRS has notified me that I am no longer subject to backup withholding; and\n3. I am a U.S. citizen or other U.S. person (defined in the instructions); and\n4. The FATCA code(s) entered on this form (if any) indicating that I am exempt from FATCA reporting is correct.',
          'Bajo pena de perjurio, yo certifico que:\n1. El número que aparece en este formulario es mi número de identificación del contribuyente correcto (o estoy esperando que me emitan un número) y\n2. No estoy sujeto a la retención adicional de impuestos porque (a) estoy exento de la retención adicional o (b) no he sido notificado por el Servicio de Impuestos Internos (IRS) que estoy sujeto a la retención adicional de impuestos como resultado de no declarar todos los intereses o dividendos o (c) el IRS me ha notificado que ya no estoy sujeto a la retención adicional y\n3. Soy ciudadano de los EE. UU. u otra persona de los EE. UU. (definido en las instrucciones) y\n4. El (Los) código(s) de la FATCA anotado(s) en este formulario (si alguno) indicando que estoy exento de declarar conforme a FATCA es el (son los) correcto(s).'])
      ])
    ] }
  ];

  // mode 'full': both steps. 'hire': step 2 for someone who applied earlier. 'tax': only the tax forms, to correct them.
  // The last two open with the code from the person's row in the sheet.
  function sectionsFor(mode) {
    if (mode === 'full') return SECTIONS;
    var you = { title: ['Your Information', 'Su información'], items: nameAndAddress().concat([phone()]) };
    return [{ title: ['For Telliusco Staff', 'Para el personal de Telliusco'], items: staffCheck() }, you]
      .concat(SECTIONS.filter(function (x) { return x[mode]; }));
  }

  var UI = {
    title: ['Employment / Onboarding Forms', 'Formularios de empleo e incorporación'],
    intro: ['Start with the job application. The hire forms open after you accept a job offer. Fill in all required fields (*) and sign where indicated. Your answers are not saved until you submit, so please finish in one sitting.',
      'Comience con la solicitud de empleo. Los formularios de contratación se abren después de que acepte una oferta de trabajo. Complete todos los campos obligatorios (*) y firme donde se indica. Sus respuestas no se guardan hasta que las envíe, así que termine en una sola sesión.'],
    selectOne: ['Select one', 'Seleccione una opción'],
    month: ['Month', 'Mes'],
    year: ['Year', 'Año'],
    signLabel: ['Signature (type your full legal name)', 'Firma (escriba su nombre legal completo)'],
    signAgree: ['I agree that typing my name above is my electronic signature.', 'Acepto que escribir mi nombre arriba es mi firma electrónica.'],
    signAgreeBelow: ['I agree that typing my name below is my electronic signature.', 'Acepto que escribir mi nombre abajo es mi firma electrónica.'],
    date: ['Date', 'Fecha'],
    submit: ['Submit Forms', 'Enviar formularios'],
    sending: ['Sending…', 'Enviando…'],
    invalid: ['Some required answers are missing or not in the right format. The first one is highlighted.', 'Faltan respuestas obligatorias o alguna no tiene el formato correcto. La primera está señalada.'],
    failed: ['Your forms could not be saved. Your answers are still on this page. Please try again, or call 678-861-4933.',
      'No se pudieron guardar sus formularios. Sus respuestas siguen en esta página. Inténtelo de nuevo o llame al 678-861-4933.'],
    done: ['Thank you. Your forms were received. HR will contact you about the remaining documents. Watch your email for the I-9 link from E-Verify.',
      'Gracias. Recibimos sus formularios. Recursos Humanos se comunicará con usted sobre los documentos restantes. Esté pendiente de su correo electrónico para el enlace del I-9 de E-Verify.'],
    takePhoto: ['Take photo', 'Tomar foto'],
    retake: ['Take again', 'Tomar otra vez'],
    capture: ['Capture', 'Capturar'],
    cancel: ['Cancel', 'Cancelar'],
    photoTip: ['Fill the frame with the document. Make sure the text is readable and there is no glare.', 'Llene el cuadro con el documento. Asegúrese de que el texto se lea y no haya reflejos.'],
    photoFailed: ['That photo could not be read. Please try again.', 'No se pudo leer esa foto. Inténtelo de nuevo.'],
    askCopy: ['Ask HR if you would like a copy of your forms.', 'Pida a Recursos Humanos una copia de sus formularios si la desea.'],
    next: ['Finish and clear this tablet', 'Terminar y borrar esta tableta'],
    idle: ['Are you still there? Your answers will be erased in one minute.', '¿Sigue ahí? Sus respuestas se borrarán en un minuto.'],
    stay: ['I am still here', 'Sigo aquí'],
    copy: ['Save my signed copy: ', 'Guardar mi copia firmada: '],
    contracted: ['Thank you. Your forms were received. HR will contact you if anything else is needed.', 'Gracias. Recibimos sus formularios. Recursos Humanos se comunicará con usted si falta algo.'],
    applied: ['Thank you. Your application was received. HR will contact you about the next step.', 'Gracias. Recibimos su solicitud. Recursos Humanos se comunicará con usted sobre el siguiente paso.'],
    hireIntro: ['Complete the hire forms. Check that your information is still correct.', 'Complete los formularios de contratación. Revise que su información siga siendo correcta.'],
    resume: ['Staff: open an earlier application', 'Personal: abrir una solicitud anterior'],
    code: ['Staff code from the person’s row in the sheet', 'Código del personal, en la fila de la persona en la hoja'],
    openHire: ['Open hire forms', 'Abrir formularios de contratación'],
    openTax: ['Redo tax forms', 'Rehacer formularios de impuestos'],
    badCode: ['That code did not work. Check it, and check that its “Code Valid Until” date in the sheet has not passed.', 'Ese código no funcionó. Revíselo, y revise que la fecha “Code Valid Until” en la hoja no haya pasado.'],
    notHired: ['This person has not completed the hire forms yet. Open the hire forms instead.', 'Esta persona aún no ha completado los formularios de contratación. Abra esos formularios primero.'],
    taxTitle: ['Tax Forms', 'Formularios de impuestos'],
    taxIntro: ['Fill in and sign the tax forms again from the beginning. These replace the ones you sent before.', 'Llene y firme de nuevo los formularios de impuestos desde el principio. Estos reemplazan los que envió antes.'],
    taxDone: ['Thank you. Your new signed tax forms were received and replace the earlier ones.', 'Gracias. Recibimos sus nuevos formularios de impuestos firmados, que reemplazan los anteriores.'],
    identity: ['Name, address and Social Security number on this form (from what you typed above):', 'Nombre, dirección y número de Seguro Social en este formulario (de lo que escribió arriba):'],
    jurat: ['By signing this form you make the following declaration:', 'Al firmar este formulario, usted hace la siguiente declaración:']
  };

  var form = document.getElementById('ob-form');
  var lang = 0; // index into every [English, Spanish] pair
  var texts = []; // [node, pair] for everything that follows the language
  var conditions = []; // [element, 'show' | 'off', [[fieldName, value], ...] any of these, [fieldName, value] that hides it regardless]
  var photos = {}; // field name -> base64 JPEG, kept in memory only
  var identities = []; // where the tax forms repeat the name, address and SSN typed in section 2

  function el(tag, cls, parent) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (parent) parent.appendChild(n);
    return n;
  }
  function say(node, pair) { texts.push([node, pair]); return node; }
  function write(node, pair) {
    node.textContent = pair[lang];
    if (lang && pair[2]) { var o = el('small', 'ob-orig', node); o.lang = 'en'; o.textContent = pair[2]; }
  }
  function label(parent, item, tag, cls) {
    var wrap = el(tag || 'span', cls, parent);
    say(el('span', '', wrap), item.orig ? [item.label[0], item.label[1], item.label[0]] : item.label);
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
    s.autocomplete = (!TABLET && item.auto) || 'off';
    if (item.kind === 'monthyear') s.setAttribute('aria-label', placeholder.join(' / '));
    say(el('option', '', s), placeholder).value = '';
    options.forEach(function (o) { say(el('option', '', s), [o[2] || o[0], o[1]]).value = o[0]; });
  }

  function render(item, parent) {
    var box;
    if (item.kind === 'row' || item.kind === 'group') {
      box = el('div', item.kind === 'row' ? 'ob-row' : item.plain ? 'ob-plain' : 'ob-section ob-sub', parent);
      item.items.forEach(function (c) { render(c, box); });
    } else if (item.kind === 'h3' || item.kind === 'p') {
      box = say(el(item.kind, '', parent), item.text);
    } else if (item.kind === 'links') {
      box = el('p', 'ob-links', parent);
      item.links.forEach(function (l) {
        var a = say(el('a', '', box), [l[1], l[2]]);
        a.href = l[0].indexOf('https:') === 0 ? l[0] : '/onboarding/' + l[0];
        a.target = '_blank'; a.rel = 'noopener';
      });
    } else if (item.kind === 'identity') {
      box = el('div', 'ob-identity', parent);
      say(el('p', '', box), UI.identity);
      identities.push(el('p', '', box));
    } else if (item.kind === 'photo') {
      box = el('div', 'ob-photo', parent);
      label(box, item);
      var img = el('img', '', box);
      img.alt = ''; img.hidden = true;
      var take = el('button', 'btn', box);
      take.type = 'button';
      say(take, UI.takePhoto);
      take.addEventListener('click', function () {
        camera(function (jpeg) {
          photos[item.name] = jpeg.split(',')[1];
          img.src = jpeg; img.hidden = false;
          setText(take, UI.retake);
        });
      });
    } else if (item.kind === 'single') {
      box = el('div', '', parent);
      check(box, 'checkbox', item.name, 'Yes', item.label, item.required);
    } else if (item.kind === 'radio' || item.kind === 'checks') {
      box = el('fieldset', 'ob-group', parent);
      label(box, item, 'legend');
      var opts = el('div', 'ob-opts' + (item.stack ? ' stack' : ''), box);
      item.options.forEach(function (o) {
        // option = [saved value, Spanish text, English text if it differs from the saved value]
        var c = check(opts, item.kind === 'radio' ? 'radio' : 'checkbox', item.name, o[0], [o[2] || o[0], o[1], o[3] && o[2]], item.kind === 'radio' && item.required);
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
      if (item.jurat) {
        check(box, 'checkbox', item.name + '_agree', 'Yes', UI.signAgreeBelow, true);
        say(el('p', '', box), UI.jurat);
        say(el('p', 'ob-jurat', box), [item.jurat[0], item.jurat[1], item.jurat[0]]);
      }
      render(f(item.name, UI.signLabel[0], UI.signLabel[1], REQ), box);
      if (!item.jurat) check(box, 'checkbox', item.name + '_agree', 'Yes', UI.signAgree, true);
      var d = el('p', '', box);
      say(el('span', '', d), UI.date);
      d.appendChild(document.createTextNode(': ' + new Date().toLocaleDateString('en-US')));
    } else {
      box = el('label', 'ob-field', parent);
      label(box, item);
      var i = el(item.kind === 'area' ? 'textarea' : 'input', '', box);
      if (item.kind === 'area') i.rows = 3; else i.type = item.type;
      i.name = item.name; i.required = !!item.required; i.maxLength = item.kind === 'area' ? 1500 : 200;
      i.autocomplete = (!TABLET && item.auto) || 'off';
      if (item.mode) i.inputMode = item.mode;
      if (item.pattern) i.pattern = item.pattern;
      if (item.readonly) { i.readOnly = true; i.tabIndex = -1; }
      if (item.prefix) { var m = el('span', 'ob-money'); box.replaceChild(m, i); m.textContent = item.prefix; m.appendChild(i); }
      if (item.hint) say(el('small', 'ob-hint', box), item.hint);
    }
    if (item.showIf) conditions.push([box, 'show', [item.showIf]]);
    if (item.offIf) conditions.push([box, 'off', item.offIf]);
  }

  var error, button, mode, code = '';
  function build(newMode) {
    mode = newMode;
    texts = []; conditions = []; identities = []; photos = {};
    form.textContent = '';
    sectionsFor(mode).forEach(function (s) {
      var sec = el('section', 'ob-section', form);
      var h2 = el('h2', '', sec);
      el('span', 'ob-num', h2);
      say(el('span', '', h2), s.title);
      s.items.forEach(function (i) { render(i, sec); });
      var later = mode === 'full' && s.hire;
      if (s.only || later) conditions.push([sec, 'show', s.only ? [['hire_type', s.only]] : null, later && ['stage', 'Application only']]);
    });
    error = say(el('p', 'ob-error', form), UI.invalid);
    error.setAttribute('role', 'alert');
    error.hidden = true;
    button = say(el('button', 'btn btn-primary ob-submit', form), UI.submit);
    button.type = 'submit';
    say(document.getElementById('ob-title'), mode === 'tax' ? UI.taxTitle : UI.title);
    say(document.getElementById('ob-intro'), mode === 'tax' ? UI.taxIntro : mode === 'hire' ? UI.hireIntro : UI.intro);
    say(document.getElementById('ob-done'), mode === 'tax' ? UI.taxDone : UI.done);
    var resume = document.getElementById('ob-resume');
    resume.textContent = '';
    resume.hidden = mode !== 'full';
    if (mode === 'full') resumeBox(resume);
    applyConditions();
    calculate();
    applyLang();
  }
  // A typed code rather than a link: a link would stay in the shared tablet's history
  function resumeBox(parent) {
    say(el('summary', '', parent), UI.resume);
    var l = say(el('label', 'ob-field', parent), UI.code);
    l.htmlFor = 'ob-code';
    var input = el('input', '', parent);
    input.id = 'ob-code'; input.autocomplete = 'off'; input.maxLength = 12; input.spellcheck = false;
    input.setAttribute('autocapitalize', 'characters');
    var bar = el('div', 'ob-bar', parent);
    var problem = say(el('p', 'ob-error', parent), UI.badCode);
    problem.setAttribute('role', 'alert');
    problem.hidden = true;
    [['hire', UI.openHire], ['tax', UI.openTax]].forEach(function (o) {
      var b = say(el('button', 'btn', bar), o[1]);
      b.type = 'button';
      b.addEventListener('click', function () {
        var typed = input.value.trim().toUpperCase(), data = new FormData();
        if (!typed) return input.focus();
        data.append('form_type', 'onboarding_lookup');
        data.append('code', typed);
        problem.hidden = true;
        bar.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
        fetch(ENDPOINT, { method: 'POST', body: data }).then(function (res) { return res.json(); }).then(function (r) {
          if (!r || !r.ok || r.form !== 'onboarding' || !r.person) throw new Error('no match');
          if (o[0] === 'tax' && !r.hired) { setText(problem, UI.notHired); throw new Error('not hired'); }
          build(o[0]);
          code = typed;
          Object.keys(r.person).forEach(function (k) { if (field(k)) field(k).value = r.person[k]; });
          // Redoing tax forms never changes how someone was hired
          if (o[0] === 'tax') form.querySelectorAll('[name="hire_type"]').forEach(function (i) {
            i.checked = i.value === r.hire_type;
            i.closest('label').hidden = !i.checked;
          });
          applyConditions();
          calculate();
          scrollTo(0, 0);
        }).catch(function (e) {
          if (e.message !== 'not hired') setText(problem, UI.badCode);
          problem.hidden = false;
          bar.querySelectorAll('button').forEach(function (x) { x.disabled = false; });
        });
      });
    });
  }

  function applyLang() {
    document.documentElement.lang = lang ? 'es' : 'en';
    texts.forEach(function (t) { write(t[0], t[1]); });
    document.querySelectorAll('#ob-lang .lang-opt').forEach(function (o) {
      o.classList.toggle('active', o.getAttribute('data-lang') === (lang ? 'es' : 'en'));
    });
  }
  function chosen(name, value) {
    return [].some.call(form.querySelectorAll('[name="' + name + '"]'), function (i) {
      return (value === '*' ? i.value : i.value === value) && (i.tagName === 'SELECT' || i.checked);
    });
  }
  // Hidden or switched-off questions are disabled, so they are neither required nor sent
  function applyConditions() {
    conditions.forEach(function (c) {
      var met = !c[2] || c[2].some(function (t) { return chosen(t[0], t[1]); });
      if (c[1] === 'off') c[0].classList.toggle('ob-off', met);
      else c[0].hidden = !met || !!(c[3] && chosen(c[3][0], c[3][1]));
    });
    form.querySelectorAll('.ob-section:not([hidden]) .ob-num').forEach(function (n, i) { var t = (i + 1) + ') '; if (n.textContent !== t) n.textContent = t; });
    form.querySelectorAll('input,select,textarea').forEach(function (i) { i.disabled = !!i.closest('[hidden],.ob-off'); });
  }

  function dialog(cls) {
    var d = el('dialog', 'ob-dialog ' + (cls || ''), document.body);
    d.addEventListener('close', function () { d.remove(); });
    return d;
  }
  function plainButton(parent, pair, cls, onClick) {
    var b = el('button', 'btn ' + cls, parent);
    b.type = 'button'; b.textContent = pair[lang];
    b.addEventListener('click', onClick);
    return b;
  }
  function toJpeg(source, w, h) {
    var scale = Math.min(1, 1800 / Math.max(w, h));
    var canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
    canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.85);
  }
  // The camera runs inside the page, so ID photos never reach the tablet's own gallery
  function camera(done) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return pickPhoto(done);
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } }).then(function (stream) {
      var d = dialog('ob-camera');
      var video = el('video', '', d);
      video.playsInline = true; video.muted = true; video.srcObject = stream;
      video.play();
      el('p', '', d).textContent = UI.photoTip[lang];
      var bar = el('div', 'ob-bar', d);
      plainButton(bar, UI.capture, 'btn-primary', function () {
        if (!video.videoWidth) return;
        done(toJpeg(video, video.videoWidth, video.videoHeight));
        d.close();
      });
      plainButton(bar, UI.cancel, '', function () { d.close(); });
      d.addEventListener('close', function () { stream.getTracks().forEach(function (t) { t.stop(); }); });
      d.showModal();
    }, function () { pickPhoto(done); });
  }
  // Without camera permission the device's own camera app opens instead
  function pickPhoto(done) {
    var input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*'; input.setAttribute('capture', 'environment');
    input.addEventListener('change', function () {
      if (!input.files[0]) return;
      var url = URL.createObjectURL(input.files[0]), img = new Image();
      img.onload = function () { done(toJpeg(img, img.naturalWidth, img.naturalHeight)); URL.revokeObjectURL(url); };
      img.onerror = function () { URL.revokeObjectURL(url); alert(UI.photoFailed[lang]); };
      img.src = url;
    });
    input.click();
  }

  // A fresh load drops every answer, photo and PDF from memory
  function clearTablet() { form.reset(); location.replace(location.href); }
  function watchIdle() {
    var IDLE = 5 * 60000, WARNING = 60000, last = Date.now(), warned = null;
    form.setAttribute('autocomplete', 'off');
    // A page restored by the Back button would still hold the previous person's answers
    window.addEventListener('pageshow', function (e) { if (e.persisted) clearTablet(); });
    ['pointerdown', 'keydown', 'input', 'scroll'].forEach(function (t) {
      document.addEventListener(t, function () { if (!warned) last = Date.now(); }, { passive: true, capture: true });
    });
    setInterval(function () {
      var quiet = Date.now() - last;
      if (quiet > IDLE + WARNING && !button.disabled) return clearTablet();
      if (quiet > IDLE && !warned && !button.disabled) {
        warned = dialog();
        el('p', '', warned).textContent = UI.idle[lang];
        plainButton(warned, UI.stay, 'btn-primary', function () { warned.close(); });
        warned.addEventListener('close', function () { warned = null; last = Date.now(); });
        warned.showModal();
      }
    }, 1000);
  }

  function field(name) { return form.querySelector('[name="' + name + '"]'); }
  function num(name) { return parseFloat((/[\d,.]+$/.exec(field(name).value) || ['0'])[0].replace(/,/g, '')) || 0; }
  function put(name, n) { field(name).value = n === '' ? '' : (Math.round(n * 100) / 100).toLocaleString('en-US'); }
  function calculate(e) {
    var name = e && e.target.name;
    identities.forEach(function (n) {
      var v = {};
      ['first_name', 'middle_name', 'last_name', 'address', 'city', 'state', 'zip', 'ssn'].forEach(function (k) { v[k] = field(k).value.trim(); });
      n.textContent = [[v.first_name, v.middle_name, v.last_name].filter(Boolean).join(' '), v.address,
        [v.city, v.state, v.zip].filter(Boolean).join(' '), v.ssn].filter(Boolean).join(' · ') || '—';
    });
    // W-9 line 1 follows the person's name until someone types over it (a company name, for example)
    var line1 = field('w9_name');
    if (line1 && name === 'w9_name') line1.dataset.typed = '1';
    if (line1 && !line1.dataset.typed) line1.value = ['first_name', 'middle_name', 'last_name'].map(function (k) { return field(k).value.trim(); }).filter(Boolean).join(' ');
    // Step 3 total: filled in only from 3(a) and 3(b), and still editable for people who claim other credits
    if (name === 'w4_children' || name === 'w4_other_dependents') put('w4_credits', num('w4_children') + num('w4_other_dependents') || '');
    // G-4 worksheet
    var used = ['ga4_ws_a', 'ga4_ws_d', 'ga4_ws_f'].some(function (k) { return field(k).value; });
    field('ga4_ws_b').required = !!field('ga4_ws_a').value;
    var c = field('ga4_ws_a').value && field('ga4_ws_b').value ? Math.max(0, num('ga4_ws_a') - num('ga4_ws_b')) : 0;
    var sum = c + num('ga4_ws_d'), g = Math.max(0, sum - num('ga4_ws_f'));
    var h5 = Math.floor(g / 5000) + (g % 5000 > 2500 ? 1 : 0);
    put('ga4_ws_c', used ? c : ''); put('ga4_ws_e', used ? sum : ''); put('ga4_ws_g', used ? g : ''); put('ga4_ws_h', used ? h5 : '');
    put('ga4_total', used || field('ga4_dependents').value ? num('ga4_dependents') + h5 : '');
    var spouse = field('ga4_spouse_state');
    spouse.setCustomValidity(spouse.value && spouse.value !== field('ga4_my_state').value
      ? ['Both states must be the same to claim this exemption.', 'Los dos estados deben ser iguales para reclamar esta exención.'][lang] : '');
  }

  function setText(node, pair) {
    texts.forEach(function (t) { if (t[0] === node) t[1] = pair; });
    write(node, pair);
  }

  // ?lang=es lets HR send a link that opens in Spanish
  var wanted = new URLSearchParams(location.search).get('lang');
  if (!wanted && !TABLET) { try { wanted = localStorage.getItem(LANG_KEY); } catch (e) {} }
  lang = wanted === 'es' ? 1 : 0;
  document.getElementById('ob-lang').addEventListener('click', function () {
    lang = lang ? 0 : 1;
    if (!TABLET) try { localStorage.setItem(LANG_KEY, lang ? 'es' : 'en'); } catch (e) {}
    applyLang();
  });
  form.addEventListener('change', applyConditions);
  form.addEventListener('input', calculate);
  build('full');
  if (TABLET) watchIdle();

  // The sheet keeps every answer, so an old browser that cannot make the PDFs still submits; the row then says the PDF is missing
  function taxForms(data) {
    if (!data.has('sign_w4') && !data.has('sign_w9')) return Promise.resolve([]);
    var d = {};
    data.forEach(function (v, k) { d[k] = v; });
    var today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
    var tooSlow = new Promise(function (_, reject) { setTimeout(reject, 45000, new Error('Timed out')); });
    return Promise.race([tooSlow, import('/onboarding/tax-pdf.js').then(function (m) {
      var jobs = d.sign_w9 ? [['w9_pdf', 'W-9.pdf', m.fillW9]] : [['w4_pdf', 'W-4.pdf', m.fillW4]];
      if (d.work_state === 'Georgia') jobs.push(['state_pdf', 'Georgia G-4.pdf', m.fillG4]);
      if (d.work_state === 'Alabama') jobs.push(['state_pdf', 'Alabama A-4.pdf', m.fillA4]);
      return Promise.all(jobs.map(function (j) {
        return j[2](d, today).then(function (bytes) {
          var bin = '';
          for (var i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
          return { field: j[0], name: j[1], base64: btoa(bin), blob: new Blob([bytes], { type: 'application/pdf' }) };
        });
      }));
    })]).catch(function (err) { console.error('Tax PDFs not created', err); return []; });
  }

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
    var applyOnly = data.get('stage') === 'Application only';
    data.delete('stage');
    data.append('submission_type', mode === 'tax' ? 'Tax forms only' : mode === 'hire' ? 'Hire forms only' : applyOnly ? 'Application only' : 'Full packet');
    data.append('code', code);
    data.append('user_agent', navigator.userAgent);
    // A photo counts only while its document is still chosen
    Object.keys(photos).forEach(function (k) { if (data.has(k.replace(/_(front|back)$/, '_type'))) data.append(k, photos[k]); });
    button.disabled = true;
    setText(button, UI.sending);
    var copies = [];
    taxForms(data).then(function (files) {
      copies = files;
      // Text parts, not file parts: Apps Script only reads uploads sent as plain fields
      files.forEach(function (t) { data.append(t.field, t.base64); });
      return fetch(ENDPOINT, { method: 'POST', body: data });
    })
      .then(function (res) { return res.json(); })
      .then(function (r) {
        // Requiring form === 'onboarding' catches an endpoint still running the script without this form
        if (!r || r.ok !== true || r.form !== 'onboarding') throw new Error('not saved');
        form.hidden = true;
        document.getElementById('ob-intro').hidden = true;
        document.getElementById('ob-resume').hidden = true;
        var done = document.getElementById('ob-done');
        if (applyOnly) setText(done, UI.applied);
        else if (mode !== 'tax' && data.get('hire_type') === CONTRACTOR) setText(done, UI.contracted);
        if (TABLET) {
          el('p', '', done).textContent = UI.askCopy[lang];
          plainButton(done, UI.next, 'btn-primary', clearTablet);
          setTimeout(clearTablet, 30000);
        } else copies.forEach(function (t) {
          var a = el('a', '', el('p', '', done));
          a.href = URL.createObjectURL(t.blob); a.download = t.name;
          a.textContent = UI.copy[lang] + t.name;
        });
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
