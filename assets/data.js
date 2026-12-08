/* Dummy data shared by every page of the prototype.
   All company names, people and figures are invented for the demo. To show the prototype under
   a customer's name, change TENANT below; every page reads it from here. */
window.CIRCOLIS = (function () {
  var TENANT = {
    name: 'Kestrel Insurance Group',
    short: 'Kestrel',
    legal: 'Kestrel Insurance Group Ltd',
    cycle: 'FY2028',
    cycleLong: 'Reporting year 2028 (1 Jan to 31 Dec 2028)',
    report: 'CSRD Article 40a group report',
    today: '18 Feb 2029'
  };

  /* Reporting years (Flavia, 25 Nov 2026: every DMA and data collection belongs to one reporting year).
     open = the work-in-progress demo; new = the same workspace on day zero of the next year (empty);
     locked = published, read-only. The top bar switches between them (Store key "cycle"). */
  var YEARS = [
    { fy: 'FY2029', label: 'Reporting year 2029', period: '1 Jan to 31 Dec 2029', state: 'new', st: 'Not started' },
    { fy: 'FY2028', label: 'Reporting year 2028', period: '1 Jan to 31 Dec 2028', state: 'open', st: 'In progress' },
    { fy: 'FY2027', label: 'Reporting year 2027', period: '1 Jan to 31 Dec 2027', state: 'locked', st: 'Published, read-only' }
  ];

  /* The signed-in person. app.js replaces it with the persona chosen at sign-in (Store key "me"); default Sarah Collins. */
  var USER = { id: 'sarah', name: 'Sarah Collins', role: 'Head of Sustainability', initials: 'SC' };

  /* Header link to the Circolis Marketplace (buyers and vendors). The two apps are linked by a
     signed, short-lived token, not one shared sign-in. Placeholder address: replace with the live one. */
  var MARKETPLACE = { url: 'https://circolis.co.uk', label: 'Marketplace' };

  /* Workspace address for this tenant (multi-tenant: one workspace per company). */
  var WORKSPACE = 'Kestrel Insurance Group';   // no per-company address (26 Nov 2026)

  /* The nine steps of the Howden reporting flow, in the order the user works through them. */
  var STEPS = [
    { n: 1, key: 'org', label: 'Organisation', icon: 'building', href: 'company.html', pages: ['company'], does: 'Check the organisation Circolis set up for you, add anything missing, confirm' },
    { n: 2, key: 'dma', label: 'Double materiality', icon: 'target', href: 'dma.html', pages: ['dma'], does: 'Complete, review and approve the DMA for the year' },
    { n: 3, key: 'scope', label: 'Disclosures and roles', icon: 'list', href: 'scope.html', pages: ['scope'], does: 'Confirm the disclosures the DMA switches on, name an owner for each, send the data requests' },
    { n: 4, key: 'collect', label: 'Data collection', icon: 'upload', href: 'collect.html', pages: ['collect', 'extract', 'datapoint', 'review', 'approvals'], does: 'Owners and contributors answer each datapoint with evidence; checks and approval happen datapoint by datapoint',
      subs: [{ p: 'review', label: 'Checks', href: 'review.html' }, { p: 'approvals', label: 'Approvals', href: 'approvals.html' }] },
    { n: 5, key: 'report', label: 'Report', icon: 'file', href: 'report.html', pages: ['report', 'report-preview', 'report-editor'], does: 'Draft the statement chapter by chapter, review, approve and export' }
  ];

  /* Sidebar: Dashboard and Metrics, then the five steps (drawn from STEPS by app.js), the audit trail, then Settings (collapsed). */
  var NAV = [
    { group: null, items: [
      { p: 'dashboard', label: 'Dashboard', icon: 'home', href: 'dashboard.html' }
    ] },
    { steps: true },
    { group: null, items: [
      { p: 'audit', label: 'Audit trail', icon: 'shield', href: 'audit.html' },
      { p: 'workflow', label: 'User roles', icon: 'users', href: 'workflow.html' },
      /* Flavia and Parul, 4 Dec 2026: lower in the menu and greyed out for the Howden walkthrough (still open) */
      { p: 'calculations', label: 'Metrics', icon: 'chart', href: 'calculations.html' },
      { p: 'regulations', label: 'Regulation hub', icon: 'globe', href: 'regulations.html' },
      { p: 'carbon', label: 'Carbon', icon: 'leaf', href: 'carbon-b.html' }
    ] },
    { group: 'Settings', key: 'settings', items: [
      /* Hidden for now (commented out, restore to show again): Data sources, Emission factors, Evidence library
      { p: 'sources', label: 'Data sources', icon: 'plug', href: 'sources.html' },
      */
      { p: 'admin', label: 'Users and roles', icon: 'key', href: 'admin.html' }
      /*,
      { p: 'factors', label: 'Emission factors', icon: 'db', href: 'factors.html' },
      { p: 'evidence', label: 'Evidence library', icon: 'book', href: 'evidence.html' }
      */
    ] }
  ];

  var ORDER = ['dashboard', 'company', 'dma', 'scope', 'collect', 'report', 'audit'];
  // Detail and library pages: the footer sends you back to the step they belong to.
  var PARENT = { extract: 'collect', datapoint: 'collect', review: 'collect', approvals: 'collect', calculations: 'dashboard', sources: 'dashboard', regulations: 'dashboard', factors: 'dashboard', 'report-preview': 'report', 'report-editor': 'report', evidence: 'dashboard', admin: 'dashboard', workflow: 'dashboard', coverage: 'dashboard', 'circolis-scope': 'dashboard' };
  var TITLES = {
    dashboard: 'Dashboard', company: 'Organisation and entities', regulations: 'Regulation hub', carbon: 'Carbon accounting', dma: 'Double materiality',
    scope: 'Disclosures and roles', collect: 'Data collection', extract: 'What AI read', datapoint: 'Datapoint', sources: 'Data sources',
    calculations: 'Metrics', factors: 'Emission factors', review: 'Checks', approvals: 'Approvals',
    report: 'Report', 'report-preview': 'Report preview', 'report-editor': 'Statement editor', audit: 'Audit trail', evidence: 'Evidence library',
    admin: 'Users and roles', workflow: 'User roles', coverage: 'Howden requirements covered', 'circolis-scope': 'Circolis scope: now and later'
  };

  /* ---------- Double materiality ----------
     The 10 ESRS topics with their sub-topics (ESRS 1, appendix A, AR 16).
     p = demo ratings. neg: negative impact (1) or positive (0); sc scale, sp scope, ir how hard to undo (1 to 5);
     lk likelihood (0 to 1); mag financial size (1 to 5); flk financial likelihood.
     Scoring follows the DMA workbook: impact = average(scale, scope[, hard to undo]) x likelihood;
     financial = size x likelihood; material if either is 2.5 or more. */
  var THRESHOLD = 2.5;
  var TOPICS = [
    { code: 'E1', name: 'Climate change', subs: 'Climate change adaptation, climate change mitigation, energy', p: { neg: 1, sc: 4, sp: 4, ir: 4, lk: 1, mag: 4, flk: 0.9 } },
    { code: 'E2', name: 'Pollution', subs: 'Pollution of air, water and soil; substances of concern; microplastics', p: { neg: 1, sc: 1, sp: 1, ir: 2, lk: 0.5, mag: 1, flk: 0.4 } },
    { code: 'E3', name: 'Water and marine resources', subs: 'Water use, marine resources', p: { neg: 1, sc: 1, sp: 1, ir: 1, lk: 0.5, mag: 1, flk: 0.3 } },
    { code: 'E4', name: 'Biodiversity and ecosystems', subs: 'Drivers of biodiversity loss, species, ecosystems and their services', p: { neg: 1, sc: 3, sp: 2, ir: 3, lk: 0.6, mag: 2, flk: 0.6 } },
    { code: 'E5', name: 'Resource use and circular economy', subs: 'Resources used, products and services, waste', p: { neg: 1, sc: 1, sp: 1, ir: 1, lk: 1, mag: 1, flk: 0.3 } },
    { code: 'S1', name: 'Own workforce', subs: 'Working conditions, equal treatment and opportunities, other work-related rights', p: { neg: 1, sc: 4, sp: 3, ir: 3, lk: 1, mag: 3, flk: 0.7 } },
    { code: 'S2', name: 'Workers in the value chain', subs: 'Working conditions and rights of workers at suppliers and partners', p: { neg: 1, sc: 2, sp: 2, ir: 2, lk: 0.6, mag: 1, flk: 0.6 } },
    { code: 'S3', name: 'Affected communities', subs: 'Economic, social, cultural, civil and political rights of communities', p: { neg: 1, sc: 2, sp: 1, ir: 2, lk: 0.6, mag: 2, flk: 0.5 } },
    { code: 'S4', name: 'Consumers and end-users', subs: 'Information-related impacts (data privacy), personal safety, social inclusion', p: { neg: 1, sc: 4, sp: 4, ir: 3, lk: 0.9, mag: 4, flk: 0.9 } },
    { code: 'G1', name: 'Business conduct', subs: 'Corporate culture, whistle-blowers, lobbying, supplier payments, corruption and bribery', p: { neg: 1, sc: 4, sp: 2, ir: 3, lk: 0.6, mag: 4, flk: 0.8 } }
  ];
  function r1(x) { return Math.round(x * 10) / 10; }
  function score(r) {
    if (!r) return null;
    var imp = r.neg ? ((r.sc + r.sp + r.ir) / 3) * r.lk : ((r.sc + r.sp) / 2) * r.lk;
    var fin = r.mag * r.flk;
    imp = r1(imp); fin = r1(fin);
    return { imp: imp, fin: fin, mat: imp >= THRESHOLD || fin >= THRESHOLD };
  }

  /* ESRS catalogue: each standard and its disclosure requirements [code, name, datapoints (demo), relief]. */
  var STDS = [
    { code: 'ESRS 2', name: 'General disclosures', always: true, owner: 'Sarah Collins', drs: [['BP-1', 'General basis for preparation', 6], ['BP-2', 'Specific circumstances', 4], ['GOV-1', 'Role of the board and management', 8], ['GOV-2', 'Information given to the board', 4], ['GOV-3', 'Sustainability in incentive schemes', 4], ['GOV-4', 'Due diligence statement', 3], ['GOV-5', 'Risk management and internal controls', 5], ['SBM-1', 'Strategy, business model and value chain', 9], ['SBM-2', 'Interests of stakeholders', 4], ['SBM-3', 'Material impacts, risks and opportunities', 7], ['IRO-1', 'How impacts, risks and opportunities were identified', 6], ['IRO-2', 'Disclosure requirements covered', 4]] },
    { code: 'E1', name: 'Climate change', owner: 'Tom Reid', drs: [['E1-1', 'Transition plan', 14], ['E1-2', 'Policies', 6], ['E1-3', 'Actions and resources', 10], ['E1-4', 'Targets', 16], ['E1-5', 'Energy consumption and mix', 18], ['E1-6', 'Gross Scope 1, 2, 3 and total GHG emissions', 32], ['E1-7', 'GHG removals and carbon credits', 8], ['E1-8', 'Internal carbon pricing', 4], ['E1-9', 'Anticipated financial effects', 20]] },
    { code: 'E2', name: 'Pollution', owner: 'To assign', drs: [['E2-1', 'Policies', 5], ['E2-2', 'Actions and resources', 4], ['E2-3', 'Targets', 5], ['E2-4', 'Pollution of air, water and soil', 12], ['E2-5', 'Substances of concern', 8], ['E2-6', 'Anticipated financial effects', 6]] },
    { code: 'E3', name: 'Water and marine resources', owner: 'To assign', drs: [['E3-1', 'Policies', 4], ['E3-2', 'Actions and resources', 4], ['E3-3', 'Targets', 4], ['E3-4', 'Water consumption', 8], ['E3-5', 'Anticipated financial effects', 5]] },
    { code: 'E4', name: 'Biodiversity and ecosystems', owner: 'To assign', drs: [['E4-1', 'Transition plan and biodiversity in strategy', 6], ['E4-2', 'Policies', 5], ['E4-3', 'Actions and resources', 4], ['E4-4', 'Targets', 5], ['E4-5', 'Impact metrics', 14], ['E4-6', 'Anticipated financial effects', 5]] },
    { code: 'E5', name: 'Resource use and circular economy', owner: 'To assign', drs: [['E5-1', 'Policies', 4], ['E5-2', 'Actions and resources', 4], ['E5-3', 'Targets', 5], ['E5-4', 'Resource inflows', 8], ['E5-5', 'Resource outflows', 12], ['E5-6', 'Anticipated financial effects', 5]] },
    { code: 'S1', name: 'Own workforce', owner: 'Priya Shah', drs: [['S1-1', 'Policies', 6], ['S1-2', 'Engaging with workers', 5], ['S1-3', 'Remediation and channels to raise concerns', 5], ['S1-4', 'Actions', 8], ['S1-5', 'Targets', 5], ['S1-6', 'Employee characteristics', 12], ['S1-7', 'Non-employee workers', 4], ['S1-8', 'Collective bargaining and social dialogue', 6], ['S1-9', 'Diversity', 6], ['S1-10', 'Adequate wages', 5, '1 year'], ['S1-11', 'Social protection', 6, '1 year'], ['S1-12', 'Persons with disabilities', 4, '1 year'], ['S1-13', 'Training and skills development', 6], ['S1-14', 'Health and safety', 12, '1 year'], ['S1-15', 'Work-life balance', 6], ['S1-16', 'Pay gap and total remuneration', 14], ['S1-17', 'Incidents, complaints and human rights impacts', 8]] },
    { code: 'S2', name: 'Workers in the value chain', owner: 'To assign', drs: [['S2-1', 'Policies', 5], ['S2-2', 'Engaging with value-chain workers', 4], ['S2-3', 'Remediation and channels to raise concerns', 5], ['S2-4', 'Actions', 6], ['S2-5', 'Targets', 5]] },
    { code: 'S3', name: 'Affected communities', owner: 'To assign', drs: [['S3-1', 'Policies', 5], ['S3-2', 'Engaging with communities', 4], ['S3-3', 'Remediation and channels to raise concerns', 5], ['S3-4', 'Actions', 6], ['S3-5', 'Targets', 5]] },
    { code: 'S4', name: 'Consumers and end-users', owner: 'Leah Grant', drs: [['S4-1', 'Policies', 5, '2 years'], ['S4-2', 'Engaging with consumers', 4, '2 years'], ['S4-3', 'Remediation and channels to raise concerns', 5, '2 years'], ['S4-4', 'Actions', 6, '2 years'], ['S4-5', 'Targets', 12]] },
    { code: 'G1', name: 'Business conduct', owner: 'Leah Grant', drs: [['G1-1', 'Business conduct policies and culture', 8], ['G1-2', 'Relationships with suppliers', 6], ['G1-3', 'Preventing corruption and bribery', 9], ['G1-4', 'Confirmed incidents of corruption', 7], ['G1-5', 'Political influence and lobbying', 6], ['G1-6', 'Payment practices', 8]] }
  ];

  /* ---------- Entities and data owners ----------
     total = datapoints requested from the entity for FY2028 (sums to 386). */
  var ENTITIES = [
    { id: 'grp', name: 'Kestrel Insurance Group Ltd', short: 'Group', country: 'United Kingdom', owner: 'Sarah Collins', sites: 0, total: 96, note: 'Group-level: governance, policies, targets, workforce from Workday' },
    { id: 'ukb', name: 'Kestrel UK Broking Ltd', short: 'UK Broking', country: 'United Kingdom', owner: 'Tom Reid', sites: 9, total: 104 },
    { id: 'ukw', name: 'Kestrel Underwriting Ltd', short: 'Underwriting', country: 'United Kingdom', owner: 'Tom Reid', sites: 2, total: 40 },
    { id: 'ie', name: 'Kestrel Europe DAC', short: 'Europe DAC', country: 'Ireland', owner: 'Niamh Byrne', sites: 3, total: 52 },
    { id: 'es', name: 'Kestrel Iberia SL', short: 'Iberia', country: 'Spain', owner: 'Marta López', sites: 2, total: 46 },
    { id: 'nl', name: 'Kestrel Benelux BV', short: 'Benelux', country: 'Netherlands', owner: 'Niamh Byrne', sites: 2, total: 48 }
  ];

  /* ---------- Data still missing, by disclosure and entity (85 datapoints) ----------
     relief: can be left out this year under the transition reliefs. */
  var GAPS = [
    { id: 'g1', dr: 'E1-9', what: 'Financial effects of climate risks', ent: 'grp', owner: 'Daniel Moore', n: 20 },
    { id: 'g2', dr: 'E1-6', what: 'GHG intensity: net revenue figure', ent: 'grp', owner: 'Daniel Moore', n: 3 },
    { id: 'g3', dr: 'E1-6', what: 'Fleet fuel, Q4 2028', ent: 'es', owner: 'Marta López', n: 1, due: '12 Feb', late: 6 },   // due dates as on Checks (review DUE)
    { id: 'g4', dr: 'S1-13', what: 'Training hours', ent: 'ie', owner: 'Niamh Byrne', n: 3, due: '21 Feb', soon: 3 },
    { id: 'g5', dr: 'S1-10, 11, 12, 14', what: 'Wages, social protection, disability, health and safety', ent: 'grp', owner: 'Priya Shah', n: 27, relief: true },
    { id: 'g6', dr: 'G1-3', what: 'Anti-bribery training completion', ent: 'ukb', owner: 'Tom Reid', n: 4 },
    { id: 'g7', dr: 'G1-3', what: 'Anti-bribery training completion', ent: 'es', owner: 'Marta López', n: 4 },
    { id: 'g8', dr: 'G1-3', what: 'Anti-bribery training completion', ent: 'nl', owner: 'Niamh Byrne', n: 4 },
    { id: 'g9', dr: 'G1-4', what: 'Confirmed corruption incidents', ent: 'grp', owner: 'Leah Grant', n: 2 },
    { id: 'g10', dr: 'S4-5', what: 'Customer complaints and data breaches', ent: 'ukb', owner: 'Tom Reid', n: 4 },
    { id: 'g11', dr: 'S4-5', what: 'Customer complaints and data breaches', ent: 'ie', owner: 'Niamh Byrne', n: 4 },
    { id: 'g12', dr: 'S4-5', what: 'Customer complaints and data breaches', ent: 'nl', owner: 'Niamh Byrne', n: 4 },
    { id: 'g13', dr: 'GOV-3', what: 'Sustainability targets in executive pay', ent: 'grp', owner: 'Priya Shah', n: 5 }
  ];

  /* ---------- Collected values that need a person to check (AI explains why) ---------- */
  var CHECKS = [
    { id: 'c1', dr: 'E1-6', title: 'Manchester office gas is 62% higher than 2027', ent: 'ukb', owner: 'Tom Reid',
      ai: 'The Q1 bill uses an estimated meter read, and Q1 2028 was about 14% colder than Q1 2027. Together they explain most of the rise.' },
    { id: 'c2', dr: 'E1-6', title: 'Business travel is 34% higher than 2027', ent: 'grp', owner: 'Travel booking feed',
      ai: 'In-person client renewals returned in Q2 and Q3, and 3 long-haul trips to the Singapore office account for 22% of the increase.', trace: 's3c6' },
    { id: 'c3', dr: 'E1-5', title: 'Benelux gas was reported in cubic metres', ent: 'nl', owner: 'Niamh Byrne',
      ai: 'Converted 9,800 m³ to 103,608 kWh with the Dutch average calorific value (demo value). In line with 2027 (98,900 kWh).' },
    { id: 'c4', dr: 'E1-5', title: 'Birmingham electricity: the invoice may not support the value', ent: 'ukb', owner: 'Tom Reid',
      ai: 'The entered 10,300 kWh matches the invoice for the day units (6,850 kWh). The night figure (3,450 kWh) is faint on the scan, so the evidence check is 71% sure. A person should confirm it.' }
  ];
  var TOTAL_DP = 386;

  /* Trace chains: click any reported figure to walk back to its source document.
     Each step: label, title and rows (kv pairs) or html. */
  var TRACE = {
    s2m: {
      title: 'Scope 2 GHG emissions, market-based',
      value: '418', unit: 'tCO₂e', dr: 'E1-6', period: 'FY2028',
      status: 'Approved by Sarah Collins, 16 Feb 2029',
      steps: [
        { label: 'Reported in', title: 'Sustainability statement › E1 Climate change › E1-6 table',
          rows: [['Row', 'Scope 2, market-based'], ['Value', '418 tCO₂e'], ['Change vs 2027', '−30.6% (602 → 418)']] },
        { label: 'Consolidated', title: 'Group total = sum of 5 entities (financial control, 100% owned)',
          rows: [['Kestrel UK Broking Ltd', '214', 1], ['Kestrel Underwriting Ltd', '61'], ['Kestrel Europe DAC (Ireland)', '88'], ['Kestrel Iberia SL (Spain)', '31'], ['Kestrel Benelux BV (Netherlands)', '24']] },
        { label: 'Entity', title: 'Kestrel UK Broking Ltd = 9 sites',
          rows: [['London HQ', '142', 1], ['Manchester office', '22'], ['Birmingham office', '18'], ['6 other sites, incl. the Dubai branch (UAE factor)', '32']] },
        { label: 'Calculation', title: 'London HQ electricity, market-based method v3 (approved 9 Jan 2029)',
          html: '<div class="formula">(1,284,000 kWh − 940,000 kWh REGO-backed) × 0.41280 kgCO₂e/kWh = 142.0 t</div><p class="muted">Residual-mix factor from the supplier fuel-mix disclosure (demo value). REGO-backed electricity counts as zero under the GHG Protocol Scope 2 market-based method.</p>' },
        { label: 'Source records', title: '4 quarterly invoices, London HQ (meter 12 3456 7890 123)',
          rows: [['Q1 2028 · 352,000 kWh', 'Meter-read file, template upload'], ['Q2 2028 · 298,000 kWh', 'Meter-read file, template upload'], ['Q3 2028 · 284,000 kWh', 'Invoice, entered and approved', 1], ['Q4 2028 · 350,000 kWh', 'Meter-read file, template upload']] },
        { label: 'Evidence', title: 'Source documents',
          html: '<div class="list"><div class="list-item"><span class="ic-box">' + '%FILE%' + '</span><div class="grow"><strong>UKPower_Invoice_Q3_2028_LondonHQ.pdf</strong><p>Page 1, line “Electricity consumed”. Uploaded by Tom Reid, 12 Jan 2029.</p></div></div><div class="list-item"><span class="ic-box">' + '%FILE%' + '</span><div class="grow"><strong>REGO_Certificate_2028_LondonHQ.pdf</strong><p>940,000 kWh renewable, certificate RG-2028-55183 (demo).</p></div><button class="btn sm" data-toast="Opens the certificate in the document viewer.">Open</button></div></div>' },
        { label: 'Approvals', title: 'Maker, checker, approver',
          rows: [['Submitted · Tom Reid (Facilities)', '12 Jan 2029 10:42'], ['Reviewed · Aisha Khan (Sustainability)', '14 Jan 2029 16:05'], ['Approved · Sarah Collins', '16 Feb 2029 09:18']] }
      ]
    },
    s2l: {
      title: 'Scope 2 GHG emissions, location-based',
      value: '1,236', unit: 'tCO₂e', dr: 'E1-6', period: 'FY2028',
      status: 'Approved by Sarah Collins, 16 Feb 2029',
      steps: [
        { label: 'Reported in', title: 'Sustainability statement › E1-6 table', rows: [['Row', 'Scope 2, location-based'], ['Change vs 2027', '−5.0% (1,301 → 1,236)']] },
        { label: 'Calculation', title: 'All electricity × grid factor',
          html: '<div class="formula">5,970,000 kWh × 0.20705 kgCO₂e/kWh = 1,236.1 t</div><p class="muted">UK grid average factor, DESNZ conversion factors (demo value). EU sites use their national grid factor in the full build.</p>' },
        { label: 'Source records', title: '18 sites, 72 quarterly meter records', rows: [['Meter-read file, template upload', '64 records'], ['Invoices, entered by the owners', '8 records']] },
        { label: 'Approvals', title: 'Maker, checker, approver', rows: [['Approved · Sarah Collins', '16 Feb 2029 09:18']] }
      ]
    },
    s1: {
      title: 'Scope 1 GHG emissions',
      value: '412', unit: 'tCO₂e', dr: 'E1-6', period: 'FY2028',
      status: 'Approved by Sarah Collins, 16 Feb 2029',
      steps: [
        { label: 'Reported in', title: 'Sustainability statement › E1-6 table', rows: [['Row', 'Gross Scope 1'], ['Change vs 2027', '−9.5% (455 → 412)']] },
        { label: 'Breakdown', title: 'Three emission sources', rows: [['Natural gas, 18 sites', '286', 1], ['Company cars (diesel)', '118'], ['Refrigerant leaks', '8']] },
        { label: 'Calculation', title: 'Natural gas',
          html: '<div class="formula">1,563,000 kWh × 0.18296 kgCO₂e/kWh = 286.0 t</div><div class="formula">47,000 litres diesel × 2.51 kgCO₂e/l = 118.0 t</div><div class="formula">3.8 kg R-410A × GWP 2,088 = 7.9 t</div><p class="muted">DESNZ factors and IPCC AR4 GWP, as used by the F-gas rules (demo values).</p>' },
        { label: 'Validation', title: 'One flag resolved', rows: [['Manchester gas +62% vs 2027', 'Accepted with comment'], ['Reviewed by', 'Aisha Khan, 15 Feb 2029']] },
        { label: 'Source records', title: 'Where the data came from', rows: [['Gas meter reads', 'Meter-read file, template upload'], ['Fleet fuel cards', 'Azure Databricks (finance)'], ['Refrigerant service logs', 'Manual form, Facilities']] }
      ]
    },
    s3c6: {
      title: 'Scope 3, category 6: business travel',
      value: '6,210', unit: 'tCO₂e', dr: 'E1-6', period: 'FY2028',
      status: 'Reviewed, awaiting approval',
      steps: [
        { label: 'Reported in', title: 'Sustainability statement › E1-6 table, Scope 3 breakdown', rows: [['Change vs 2027', '+34.0% (4,634 → 6,210)']] },
        { label: 'Breakdown', title: 'By travel mode', rows: [['Flights, long-haul', '3,410', 1], ['Flights, short-haul', '1,570'], ['Hotel nights', '812'], ['Taxis and car hire', '322'], ['Rail', '96']] },
        { label: 'Calculation', title: 'Distance-based method',
          html: '<div class="formula">Σ (passenger-km × class factor × 1.7 uplift for radiative forcing)</div><p class="muted">DESNZ business travel factors (demo values).</p>' },
        { label: 'Source records', title: 'Travel booking feed', rows: [['Trips imported', '2,311'], ['Monthly CSV files', '12']] },
        { label: 'Validation', title: 'Flag: +34% vs 2027', html: '<p>AI explanation accepted by Aisha Khan: return of in-person client renewals, plus 3 long-haul trips to the Singapore office that account for 22% of the increase.</p>' }
      ]
    },
    total: {
      title: 'Total GHG emissions, market-based',
      value: '170,682', unit: 'tCO₂e', dr: 'E1-6', period: 'FY2028',
      status: 'Calculated from approved inputs',
      steps: [
        { label: 'Reported in', title: 'Sustainability statement › E1-6 table', rows: [['Change vs 2027', '−5.7% (181,057 → 170,682)']] },
        { label: 'Sum of scopes', title: 'Scope 1 + Scope 2 (market) + Scope 3',
          rows: [['Scope 1', '412'], ['Scope 2, market-based', '418'], ['Scope 3, categories 1–7', '21,552'], ['Scope 3, category 15 (investments, estimate)', '148,300', 1]] },
        { label: 'Estimate', title: 'Category 15 uses PCAF',
          html: '<p>Investment-linked emissions are estimated with the PCAF method. Weighted data-quality score 3.6 (1 = best, 5 = worst). Shown separately in the statement.</p>' }
      ]
    }
  };

  /* Assistant: canned answers keyed by words in the question. */
  var ASSIST = [
    { keys: ['missing', 'gap', 'outstanding', 'still', 'open'], q: 'Which disclosures are still missing data?',
      a: '<p>85 of 386 datapoints are still open (78% collected).</p><ul><li><strong>S1 Own workforce:</strong> 30 open, but 27 of them fall under one-year relief (S1-10, S1-11, S1-12, S1-14), so only 3 need data this year.</li><li><strong>E1 Climate:</strong> 24 open, mostly E1-9 financial effects.</li><li><strong>G1 Business conduct:</strong> 14 open: anti-bribery training completion.</li><li><strong>S4 Consumers:</strong> 12 open: complaints and data-breach counts. S4-1 to S4-4 have two-year relief.</li><li><strong>ESRS 2:</strong> 5 open.</li></ul>',
      src: [['Data check', 'review.html'], ['Disclosures', 'scope.html']] },
    { keys: ['scope 2', 'fell', 'drop', 'decrease', 'down', 'reduce'], q: 'Why did Scope 2 fall?',
      a: '<p>Scope 2 market-based fell <strong>30.6%</strong>, from 602 to 418 tCO₂e.</p><ul><li>London HQ moved to a REGO-backed tariff in March 2028: <strong>−151 t</strong>.</li><li>The Dublin office moved to a smaller, more efficient building: <strong>−21 t</strong>.</li><li>Other sites: <strong>−12 t</strong>.</li></ul><p>Location-based Scope 2 fell only 5.0%, so most of the drop comes from buying renewable electricity, not from using less.</p>',
      trace: 's2m', src: [['Report', 'report.html']] },
    { keys: ['40a', 'article', 'require', 'csrd'], q: 'What does Article 40a require from us?',
      a: '<p>Because the parent company is outside the EU and the group has significant EU turnover, Kestrel publishes a <strong>group-level sustainability report</strong> under CSRD Article 40a.</p><ul><li>First report covers FY2028 and must be published within 12 months of year end: by <strong>31 Dec 2029</strong>.</li><li>It follows the standard for non-EU groups and covers impacts on people and environment.</li><li>It needs <strong>limited assurance</strong> from an independent provider.</li><li>An EU subsidiary (Kestrel Europe DAC) publishes it in the EU.</li></ul>',
      src: [['Regulatory hub', 'regulations.html']] },
    { keys: ['remind', 'email', 'chase', 'owner'], q: 'Draft a reminder to data owners',
      a: '<p>Here is a draft to the 6 owners with open requests:</p><div class="formula" style="white-space:normal;font-family:var(--font)">Subject: FY2028 sustainability data due 28 Feb<br><br>Hi {first name},<br>You have {n} open data requests for the FY2028 report, due 28 Feb 2029. Most take under 10 minutes. You can upload invoices or statements and Circolis will read them for you; you only confirm the values.<br><br>Thanks, Sarah</div><p><a class="btn sm primary" href="review.html">Open the data check to send it</a></p>',
      src: [['Data check', 'review.html']] },
    { keys: ['travel', 'scope 3', 'flight', 'category 6'], q: 'Why is business travel up?',
      a: '<p>Business travel (Scope 3, category 6) rose <strong>34%</strong>, from 4,634 to 6,210 tCO₂e.</p><ul><li>In-person client renewals returned in Q2 and Q3.</li><li>3 long-haul trips to the Singapore office account for 22% of the increase.</li><li>Rail use rose 18%, but rail is a small share.</li></ul>',
      trace: 's3c6', src: [['Data check', 'review.html']] },
    { keys: ['e1-6', 'ghg', 'what does', 'disclose'], q: 'What does E1-6 ask for?',
      a: '<p><strong>E1-6</strong> asks for gross Scope 1, Scope 2 (location- and market-based), significant Scope 3 categories and total GHG emissions, in tCO₂e, with the prior year for comparison and a GHG intensity per net revenue.</p><p>Kestrel’s E1-6 datapoints are 94% collected. The open item is the intensity ratio, which waits on final net revenue from Finance.</p>',
      src: [['Report', 'report.html']] }
  ];

  /* ---------- Roles (One-Pagers v1.8 rev 1 Dec: FR-046, FR-050, FR-053, TR-030) ----------
     Two dimensions. Access level (FR-050): Circolis Super Admin (SA, Circolis only), Platform administrator (Ad),
     User (U), Viewer (V). Workflow roles (FR-046): Contributor (C), Preparer (P), Owner/Approver (Ap), Reviewer (R),
     External assurance (As). Ad and U can hold C, P, Ap; V holds R or As. One person can hold several roles, by
     section and entity. An administrator cannot approve unless also named approver for that scope (FR-053 AC-3).
     All people are dummy personas. */
  var ACCESS = {
    SA: { name: 'Circolis Super Admin', short: 'Super Admin', roles: [], what: 'Circolis only. Views customer workspaces; edits only on the platform administrator’s request, for a limited time, every action logged (TR-030)' },
    Ad: { name: 'Platform administrator', short: 'Administrator', roles: ['C', 'P', 'Ap'], what: 'Creates users, maps roles, configures settings and the organisation' },
    U: { name: 'User', short: 'User', roles: ['C', 'P', 'Ap'], what: 'Works in the roles they are given' },
    V: { name: 'Viewer', short: 'Viewer', roles: ['R', 'As'], what: 'Reads only; can raise queries to the approver' }
  };
  var ROLE_DEFS = {
    Ad: { name: 'Platform administrator', short: 'Admin', tone: 'slate', icon: 'key',
      does: ['Invites users and gives each one or more roles', 'Names section preparers and approvers, and sets the dates', 'Can reopen a frozen section, with a reason; logged'],
      not: ['Approve data, unless also named approver for that scope'] },
    P: { name: 'Preparer', short: 'Preparer', tone: 'sage', icon: 'edit',
      does: ['Drafts quantitative and qualitative disclosures', 'Compiles the report', 'Invites contributors to specific datapoints', 'Returns contributor work that is not ready; submits the rest to the approver'],
      not: ['Give final sign-off', 'Freeze the data for the period'] },
    Ap: { name: 'Approver', short: 'Approver', tone: 'amber', icon: 'check',
      does: ['Gives final sign-off and freezes the data for the period', 'Returns what is not ready', 'Invites contributors and preparers to enter data', 'Reopens a frozen section, with a logged reason', 'Answers queries'],
      not: ['Edit data or report content directly', 'Approve their own work'] },
    C: { name: 'Contributor', short: 'Contributor', tone: 'sky', icon: 'upload',
      does: ['Enters quantitative data, qualitative information and evidence for the datapoints they are invited to', 'Sends them to the preparer'],
      not: ['Sign off', 'Re-map entities', 'Download or export documents', 'Edit anything not assigned to them'] },
    As: { name: 'External assurance', short: 'Assurance', tone: 'lilac', icon: 'shield',
      does: ['Views frozen data, evidence, calculations and the audit trail', 'Raises queries to the approver'],
      not: ['Change anything'], note: 'Viewer access, with an end date' },
    R: { name: 'Reviewer', short: 'Reviewer', tone: 'ice', icon: 'eye',
      does: ['Reviews every section at any stage: DMA, data, evidence, report', 'Raises queries to the approver'],
      not: ['Change, approve or sign off anything'], note: 'Viewer access, for top management' }
  };

  /* Sections (milestones). Each has one section approver who approves and freezes it; set in Step 1.
     Dates (3 Dec 2026): data is due 28 Feb; the four data sections are approved and frozen by 21 Mar; the report draft by 31 Mar. */
  var SECTIONS = [
    { key: 'DMA', name: 'Double materiality', short: 'DMA', approver: 'Daniel Moore', preparer: 'Sarah Collins', due: '20 Jan 2029', tone: 'sand' },
    { key: 'ESRS 2', name: 'ESRS 2 General disclosures', short: 'ESRS 2', approver: 'Daniel Moore', stds: ['ESRS 2'], due: '21 Mar 2029', tone: 'sand' },
    { key: 'E', name: 'Environment', short: 'E', approver: 'Sarah Collins', stds: ['E1', 'E2', 'E3', 'E4', 'E5'], due: '21 Mar 2029', tone: 'sage' },
    { key: 'S', name: 'Social', short: 'S', approver: 'Hannah Price', stds: ['S1', 'S2', 'S3', 'S4'], due: '21 Mar 2029', tone: 'peach' },
    { key: 'G', name: 'Governance', short: 'G', approver: 'Daniel Moore', stds: ['G1'], due: '21 Mar 2029', tone: 'lilac' },
    { key: 'Report', name: 'Report draft', short: 'Report', approver: 'Daniel Moore', preparer: 'Sarah Collins', due: '31 Mar 2029', tone: 'sky' }
  ];

  /* People and their roles. on = sections, standards or entity ids the role covers. */
  var PEOPLE = [
    { id: 'sarah', name: 'Sarah Collins', title: 'Head of Sustainability', initials: 'SC', email: 'sarah.collins@kestrel-demo.co.uk', av: '',
      roles: [{ r: 'P', on: ['DMA', 'ESRS 2', 'Report'] }, { r: 'Ap', on: ['E'] }] },
    { id: 'daniel', name: 'Daniel Moore', title: 'Chief Financial Officer', initials: 'DM', email: 'daniel.moore@kestrel-demo.co.uk', av: 'alt1',
      roles: [{ r: 'Ap', on: ['DMA', 'ESRS 2', 'G', 'Report'] }] },
    { id: 'hannah', name: 'Hannah Price', title: 'Chief People Officer', initials: 'HP', email: 'hannah.price@kestrel-demo.co.uk', av: 'alt2',
      roles: [{ r: 'Ap', on: ['S'] }] },
    /* Two people who both prepare and approve (each approves the other's topic, so nobody signs their own work) */
    { id: 'maya', name: 'Maya Patel', title: 'Sustainability reporting manager', initials: 'MP', email: 'maya.patel@kestrel-demo.co.uk', av: 'alt3',
      roles: [{ r: 'P', on: ['E1'] }, { r: 'Ap', on: ['S1'] }] },
    { id: 'arjun', name: 'Arjun Rao', title: 'Group reporting lead', initials: 'AR', email: 'arjun.rao@kestrel-demo.co.uk', av: 'alt4',
      roles: [{ r: 'P', on: ['S1'] }, { r: 'Ap', on: ['E1'] }] },
    { id: 'tom', name: 'Tom Reid', title: 'Facilities lead, UK', initials: 'TR', email: 'tom.reid@kestrel-demo.co.uk', av: 'alt4',
      roles: [{ r: 'P', on: ['E1'] }, { r: 'C', on: ['ukb', 'ukw'] }] },
    { id: 'priya', name: 'Priya Shah', title: 'HR director', initials: 'PS', email: 'priya.shah@kestrel-demo.co.uk', av: 'alt3',
      roles: [{ r: 'P', on: ['S1'] }] },
    { id: 'leah', name: 'Leah Grant', title: 'Compliance lead', initials: 'LG', email: 'leah.grant@kestrel-demo.co.uk', av: 'alt1',
      roles: [{ r: 'P', on: ['S4', 'G1'] }] },
    { id: 'aisha', name: 'Aisha Khan', title: 'Sustainability analyst', initials: 'AK', email: 'aisha.khan@kestrel-demo.co.uk', av: 'alt2', roles: [{ r: 'C', on: ['grp'] }] },
    { id: 'grace', name: 'Grace Lee', title: 'People data analyst', initials: 'GL', email: 'grace.lee@kestrel-demo.co.uk', av: 'alt3', roles: [{ r: 'C', on: ['grp'] }] },
    { id: 'owen', name: 'Owen Hughes', title: 'Compliance analyst', initials: 'OH', email: 'owen.hughes@kestrel-demo.co.uk', av: 'alt4', roles: [{ r: 'C', on: ['grp'] }] },
    { id: 'niamh', name: 'Niamh Byrne', title: 'Finance, Ireland and Benelux', initials: 'NB', email: 'niamh.byrne@kestrel-demo.ie', av: 'alt1', roles: [{ r: 'C', on: ['ie', 'nl'] }] },
    { id: 'marta', name: 'Marta López', title: 'Office manager, Iberia', initials: 'ML', email: 'marta.lopez@kestrel-demo.es', av: 'alt2', roles: [{ r: 'C', on: ['es'] }] },
    { id: 'james', name: 'James Okafor', title: 'IT systems lead', initials: 'JO', email: 'james.okafor@kestrel-demo.co.uk', av: 'alt3', roles: [{ r: 'Ad', on: ['*'] }] },
    { id: 'eva', name: 'Eva Lindqvist', title: 'Assurance partner, Northgate Assurance (external)', initials: 'EL', email: 'eva.lindqvist@northgate-demo.com', av: 'alt4',
      roles: [{ r: 'As', on: ['*'] }], expires: '30 Apr 2029', external: true },
    { id: 'catherine', name: 'Catherine Ward', title: 'Group Chief Executive', initials: 'CW', email: 'catherine.ward@kestrel-demo.co.uk', av: 'alt2',
      roles: [{ r: 'R', on: ['*'] }] }
  ];

  /* The one flow every item follows (datapoints, the DMA, report chapters): FFD v1.8 statuses
     Not started, In progress, Submitted, Approved, Returned. "With preparer" is a contributor hand-over inside
     In progress. Withdraw is our proposal (not in FFD v1.8): the sender can take an item back only until the next
     person acts on it; after approval, only a reopen by the approver (or the administrator, if frozen) changes it. */
  var FLOW = {
    states: [
      { k: 'none', name: 'Not started', tone: '' },
      { k: 'draft', name: 'In progress', tone: 'info' },
      { k: 'ready', name: 'With preparer', tone: 'info', sub: 'In progress' },
      { k: 'submitted', name: 'Submitted', tone: 'warn' },
      { k: 'returned', name: 'Returned', tone: 'bad' },
      { k: 'approved', name: 'Approved', tone: 'ok' },
      { k: 'frozen', name: 'Frozen', tone: 'ok', sub: 'Section' }
    ],
    actions: [
      { k: 'send', name: 'Send to preparer', by: 'C', from: ['draft', 'returned'], to: 'ready', notify: ['P'], acts: 'P', what: 'The preparer accepts it or returns it.' },
      { k: 'withdrawC', name: 'Withdraw', by: 'C', from: ['ready'], to: 'draft', notify: ['P'], acts: 'C', what: 'Only until the preparer acts. Back with the contributor, who edits and sends again; the preparer’s task is removed.', proposal: true },
      { k: 'sendback', name: 'Return', by: 'P', from: ['ready'], to: 'returned', notify: ['C'], acts: 'C', what: 'With a comment. The contributor corrects and sends again.' },
      { k: 'submit', name: 'Submit for approval', by: 'P', from: ['draft', 'ready', 'returned'], to: 'submitted', notify: ['Ap'], acts: 'Ap', what: 'The approver approves or returns.' },
      { k: 'withdrawP', name: 'Withdraw', by: 'P', from: ['submitted'], to: 'draft', notify: ['Ap', 'C'], acts: 'P', what: 'Only until the approver acts. Back with the preparer; the approver’s task is removed and contributors are told it is being reworked.', proposal: true },
      { k: 'return', name: 'Return', by: 'Ap', from: ['submitted'], to: 'returned', notify: ['P'], acts: 'P', what: 'With a comment. The preparer reworks (or returns it to the contributor) and submits again.' },
      { k: 'approve', name: 'Approve', by: 'Ap', from: ['submitted'], to: 'approved', notify: ['P', 'C'], acts: 'Ap', what: 'Never their own work. When every item in a section is approved, the section approver can freeze it.' },
      { k: 'reopen', name: 'Reopen', by: 'Ap', from: ['approved'], to: 'returned', notify: ['P', 'C'], acts: 'P', what: 'Instead of a withdraw after approval: the approver reopens with a reason. Not possible while the section is frozen.', proposal: true },
      { k: 'freeze', name: 'Approve and freeze section', by: 'Ap', from: ['approved'], to: 'frozen', notify: ['P', 'Ad', 'As'], acts: '', what: 'Section approver only, once every item is approved. Nothing in the section can change.' },
      { k: 'unfreeze', name: 'Reopen frozen section', by: 'Ap', from: ['frozen'], to: 'approved', notify: ['P', 'Ad'], acts: 'Ap', what: 'The section approver (or the administrator), with a reason; logged. The section approver must freeze it again.' }
    ]
  };

  /* Example queries (moved here from the audit page, so the dashboards show the same ones) */
  var QUERIES = [
    { id: 'Q-03', dp: 'G1-4_01', dr: 'G1-4', ent: 'grp', from: 'Eva Lindqvist', to: 'Daniel Moore', t: '17 Feb 2029 15:20', q: 'The value was withdrawn on 30 Jan. Will the case under legal review be reported as confirmed?', st: 'open' },
    { id: 'Q-02', dp: 'E1-5_01', dr: 'E1-5', ent: 'ukb', from: 'Eva Lindqvist', to: 'Sarah Collins', t: '18 Feb 2029 08:40', q: 'The night units were corrected from 3,150 to 3,450 kWh. Please confirm the read on page 2 of the invoice.', st: 'open' },
    { id: 'Q-01', dp: 'E1-6_01', dr: 'E1-6', ent: 'es', from: 'Eva Lindqvist', to: 'Sarah Collins', t: '16 Feb 2029 14:10', q: 'Iberia Q4 fleet fuel is an estimate. Which method, and who approved it?', st: 'answered',
      a: 'Proxy method M-07: prior quarter scaled by days. Approved with the value on 15 Feb; the Q4 statement arrives after the close.', by: 'Sarah Collins', at: '17 Feb 2029 09:02' }
  ];
  return { QUERIES: QUERIES, ACCESS: ACCESS, ROLE_DEFS: ROLE_DEFS, SECTIONS: SECTIONS, PEOPLE: PEOPLE, FLOW: FLOW, TENANT: TENANT, YEARS: YEARS, USER: USER, MARKETPLACE: MARKETPLACE, WORKSPACE: WORKSPACE, STEPS: STEPS, NAV: NAV, ORDER: ORDER, PARENT: PARENT, TITLES: TITLES, THRESHOLD: THRESHOLD, TOPICS: TOPICS, score: score, STDS: STDS, ENTITIES: ENTITIES, GAPS: GAPS, CHECKS: CHECKS, TOTAL_DP: TOTAL_DP, TRACE: TRACE, ASSIST: ASSIST };
})();
