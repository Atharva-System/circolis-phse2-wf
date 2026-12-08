/* Double materiality: IRO register and scoring, shared by dma.html (and, later, the Disclosures and Report pages).
   Structure and formulas follow Circolis's "DMA Structure" workbook (Flavia, Nov 2026):
     topic > subtopic (fixed list from Circolis) > IROs (impacts, risks, opportunities; varies by company).
     REVISED 27 Nov 2026 ("DMA_Structure_formulas_revised", applied 3 Dec 2026):
     Impact          : I = (a + b + c) x l   a scale 0-5, b scope 0-5, c remediability 0-5 (negative impacts only),
                                            l likelihood 1-5 (actual impacts are 5)
     Risk/opportunity: R/O = x x y          x magnitude 0-5, y likelihood 1-5
     Thresholds (Flavia, call 30 Nov): positive impact 35 (max 50), negative impact 50 (max 75), risk or opportunity 15 (max 25).
     Matches data model v0.2: iro_score a, b, c, l, x, y; dma_assessment threshold_positive, threshold_negative, threshold_ro.
   The IROs, descriptions, scores and stakeholder scores below are DUMMY data for the invented tenant
   Kestrel Insurance Group (an insurance broker and underwriter). They are not Howden's.
   Flavia's DMA workflow (26 Nov 2026) sets the method:
     0. The owner selects the applicable ESRS subtopics; a subtopic marked not applicable carries no IROs.
     1-2. Impact materiality (inside-out): the undertaking scores impacts; stakeholder groups (optional) score the same impacts.
     3-4. Financial materiality (outside-in): the undertaking scores risks and opportunities; stakeholders (optional) score the same.
     5. Each IRO is tested on its own score against the threshold of its dimension. Material IROs stay linked to their subtopic;
        a subtopic (and its topic) is material when any of its IROs is. Disclosure requirements are reported per material subtopic.
   Still ASSUMPTIONS (not in the workbook, the specs or the workflow):
     a. Combined score = company score x (1 - stakeholder weight) + stakeholder score x weight. The stakeholder score
        (0 to 5) is put on the company score's range first: score / 5 x the highest score of that IRO type (50, 75 or 25).
     b. A score equal to the threshold counts as material (>=).
     c. SUB_DRS below: which disclosure requirements each subtopic unlocks is DEMO mapping; the catalogue holds the real one. */
window.DMA = (function () {
  var TOPICS = [
    { code: 'E1', name: 'Climate change', esg: 'Environmental' },
    { code: 'E2', name: 'Pollution', esg: 'Environmental' },
    { code: 'E3', name: 'Water', esg: 'Environmental' },
    { code: 'E4', name: 'Biodiversity and ecosystems', esg: 'Environmental' },
    { code: 'E5', name: 'Circular economy and resource use', esg: 'Environmental' },
    { code: 'S1', name: 'Own workforce', esg: 'Social' },
    { code: 'S2', name: 'Workers in the value chain', esg: 'Social' },
    { code: 'S3', name: 'Affected communities', esg: 'Social' },
    { code: 'S4', name: 'Consumers and end-users', esg: 'Social' },
    { code: 'G1', name: 'Business conduct', esg: 'Governance' }
  ];

  /* The 37 subtopics, as in the workbook. [code, short name, full name] */
  var SUBS = [
    ['E1.1', 'Climate change mitigation', 'Climate change mitigation'],
    ['E1.2', 'Climate change adaptation', 'Climate change adaptation'],
    ['E1.3', 'Energy', 'Energy'],
    ['E2.1', 'Pollution of air', 'Pollution of air'],
    ['E2.2', 'Pollution of water', 'Pollution of water'],
    ['E2.3', 'Pollution of soil', 'Pollution of soil'],
    ['E2.4', 'Substances of concern', 'Substances of concern, including substances of very high concern'],
    ['E2.5', 'Microplastics', 'Microplastics'],
    ['E3', 'Water use', 'Water use, which include withdrawal, consumption, discharges and storage'],
    ['E4.1', 'Drivers of biodiversity change', 'Drivers of biodiversity and ecosystem change (including terrestrial and marine habitat change, invasive species)'],
    ['E4.2', 'State of species', 'State of species'],
    ['E4.3', 'Extent and condition of ecosystems', 'The extent and condition of terrestrial and marine ecosystems'],
    ['E4.4', 'Ecosystem services', 'Ecosystem services'],
    ['E5.1', 'Resource inflows', 'Resource inflows'],
    ['E5.2', 'Resource outflows: products and services', 'Resource outflows related to products and services'],
    ['E5.3', 'Resource outflows: waste', 'Resource outflows (waste)'],
    ['S1.1', 'Working conditions', 'Working conditions (including adequate wages, work-life balance, working time, secure employment) and social protection'],
    ['S1.2', 'Social dialogue and collective bargaining', 'Social dialogue and collective bargaining, freedom of association, information and consultation rights of workers, including through works councils'],
    ['S1.3', 'Health and safety', 'Health and safety'],
    ['S1.4', 'Training and skills development', 'Training and skills development'],
    ['S1.5', 'Diversity and equal treatment', 'Diversity and equal treatment (including gender equality, equal pay for work of equal value, employment and inclusion of people with disabilities, non-discrimination, anti-harassment, measures against violence)'],
    ['S1.6', 'Other labour-related human rights', 'Other labour-related human rights (including child labour, forced labour, privacy and adequate housing, water and sanitation)'],
    ['S2.1', 'Working conditions', 'Working conditions (including adequate wages, work-life balance, working time, secure employment) and social protection'],
    ['S2.2', 'Social dialogue and collective bargaining', 'Social dialogue and collective bargaining, freedom of association, information and consultation rights of workers, including through works councils'],
    ['S2.3', 'Health and safety', 'Health and safety'],
    ['S2.4', 'Training and skills development', 'Training and skills development'],
    ['S2.5', 'Diversity and equal treatment', 'Diversity and equal treatment (including gender equality, equal pay for work of equal value, employment and inclusion of people with disabilities, non-discrimination, anti-harassment, measures against violence)'],
    ['S2.6', 'Other labour-related human rights', 'Other labour-related human rights (including child labour, forced labour, privacy and adequate housing, water and sanitation)'],
    ['S3.1', 'Economic, social and cultural rights', 'Communities’ economic, social and cultural rights (including land-related impacts, security-related impacts, adequate housing and food, water and sanitation)'],
    ['S3.2', 'Civil and political rights', 'Communities’ civil and political rights (including freedom of expression, freedom of assembly, impacts on human rights defenders)'],
    ['S3.3', 'Rights of indigenous peoples', 'Rights of indigenous peoples (including free, prior and informed consent (FPIC), self-determination, cultural rights)'],
    ['S4.1', 'Information-related impacts', 'Information-related impacts for consumers or users (including privacy, access to information, freedom of expression)'],
    ['S4.2', 'Personal safety', 'Personal safety of consumers or end-users (including health and safety, protection of children, security of a person)'],
    ['S4.3', 'Social inclusion', 'Social inclusion of consumers or end-users (including access to products and services, responsible marketing practices, non-discrimination)'],
    ['G1.1', 'Corporate culture and anti-corruption', 'Corporate culture, including anti-corruption and bribery, the protection of whistle-blowers and animal welfare'],
    ['G1.2', 'Political influence and lobbying', 'Political influence, including lobbying activities'],
    ['G1.3', 'Relationships with suppliers', 'Management of relationships with suppliers, including payment practices especially late payment to small- and medium-sized undertakings (SMEs)']
  ].map(function (s) { return { code: s[0], topic: s[0].slice(0, 2), name: s[1], full: s[2] }; });

  /* Stakeholder groups. Scores are averaged within each group and across groups; no individual is ever shown. */
  var GROUPS = [
    { id: 'emp', name: 'Employees' },
    { id: 'cli', name: 'Clients and policyholders' },
    { id: 'inv', name: 'Investors and lenders' },
    { id: 'car', name: 'Insurers and capacity providers' }
  ];
  var MORE_GROUPS = [{ id: 'reg', name: 'Regulators and supervisors' }, { id: 'sup', name: 'Suppliers' }];
  // Spread of the group scores around the stakeholder average (sums to 0, so the average is unchanged).
  var SPREAD = { emp: 0.3, cli: -0.2, inv: 0.1, car: -0.2 };

  /* IRO register (DUMMY). t: I impact, R risk, O opportunity. pn: + / -. ap: A actual / P potential.
     sc scale, sp scope, rm remediability (0 to 5), lk likelihood (1 to 5; actual impacts count 5), mag magnitude (0 to 5).
     st: stakeholder score (average of the groups, 0 to 5). */
  var IROS = [
    { id: 'E1.1-01', sub: 'E1.1', t: 'I', pn: '-', ap: 'A', h: 'Short-term', vc: 'Own operations', sc: 3, sp: 3, rm: 4, st: 3.6,
      d: 'Greenhouse gas emissions from Kestrel’s offices, business travel and purchased services contribute to climate change.',
      why: 'Scope 1, 2 and 3 inventory for 2027; travel is the largest controllable source.', ev: 'GHG_inventory_FY2027.pdf' },
    { id: 'E1.1-02', sub: 'E1.1', t: 'I', pn: '-', ap: 'P', h: 'Long-term', vc: 'Downstream', sc: 5, sp: 5, rm: 4, lk: 4, st: 3.0,
      d: 'Insurance placed and underwritten for carbon-intensive clients may support the continuation of high-emission activities (insurance-associated emissions).',
      why: 'Share of premium from energy, mining and heavy industry clients; peer disclosures.', ev: 'Portfolio_sector_split_2028.xlsx' },
    { id: 'E1.1-03', sub: 'E1.1', t: 'O', h: 'Medium-term', vc: 'Downstream', mag: 4, lk: 4, st: 2.8,
      d: 'Growing demand for cover of renewable energy projects and transition technologies creates new broking and underwriting income.',
      why: 'Pipeline from the specialty energy team; market studies.', ev: 'Energy_transition_pipeline.pptx' },
    { id: 'E1.2-01', sub: 'E1.2', t: 'R', h: 'Medium-term', vc: 'Downstream', mag: 4, lk: 4, st: 3.4,
      d: 'More frequent and severe weather events increase claims on underwritten property portfolios and reduce insurability in exposed regions, affecting underwriting income and capital requirements.',
      why: 'Catastrophe model outputs and 2025 to 2028 claims experience.', ev: 'Cat_model_summary_2028.pdf' },
    { id: 'E1.3-01', sub: 'E1.3', t: 'I', pn: '+', ap: 'A', h: 'Short-term', vc: 'Own operations', sc: 2, sp: 2, st: 2.2,
      d: 'Moving four of six entities’ offices to renewable electricity tariffs reduces demand for fossil-fuel generation.',
      why: 'Energy contracts renewed in 2028.', ev: 'Energy_contracts_2028.pdf' },
    { id: 'E2.1-01', sub: 'E2.1', t: 'I', pn: '-', ap: 'P', h: 'Medium-term', vc: 'Upstream', sc: 2, sp: 2, rm: 2, lk: 2, st: 1.0,
      d: 'Air emissions from vehicle repair workshops contracted through motor claims handling.',
      why: 'Volume of motor claims is small within the group.', ev: '' },
    { id: 'E3-01', sub: 'E3', t: 'I', pn: '-', ap: 'A', h: 'Short-term', vc: 'Own operations', sc: 1, sp: 1, rm: 1, st: 1.0,
      d: 'Water withdrawn for drinking, sanitation and cooling at group offices.',
      why: 'Office-only use; no water-intensive operations.', ev: '' },
    { id: 'E4.1-01', sub: 'E4.1', t: 'I', pn: '-', ap: 'P', h: 'Long-term', vc: 'Downstream', sc: 3, sp: 2, rm: 4, lk: 3, st: 2.0,
      d: 'Placing or underwriting cover for projects in or near biodiversity-sensitive areas may enable habitat change.',
      why: 'Few such risks in the 2028 book; reviewed annually.', ev: '' },
    { id: 'E5.3-01', sub: 'E5.3', t: 'I', pn: '-', ap: 'A', h: 'Short-term', vc: 'Own operations', sc: 1, sp: 2, rm: 2, st: 1.5,
      d: 'Office waste and end-of-life IT equipment from group offices.',
      why: 'Waste contracts in place; IT equipment is refurbished or recycled.', ev: '' },
    { id: 'S1.1-01', sub: 'S1.1', ss: 'Working time; work-life balance', t: 'I', pn: '-', ap: 'A', h: 'Short-term', vc: 'Own operations', sc: 3, sp: 3, rm: 4, st: 3.4,
      d: 'High workload and long hours in claims and broking teams during peak renewal periods affect employee wellbeing.',
      why: 'Engagement survey 2028 and overtime records.', ev: 'Engagement_survey_2028.pdf' },
    { id: 'S1.3-01', sub: 'S1.3', t: 'I', pn: '-', ap: 'P', h: 'Short-term', vc: 'Own operations', sc: 3, sp: 2, rm: 2, lk: 3, st: 2.0,
      d: 'Work-related stress and mental-health conditions among employees.',
      why: 'Absence data and employee assistance programme usage.', ev: '' },
    { id: 'S1.4-01', sub: 'S1.4', t: 'I', pn: '+', ap: 'A', h: 'Medium-term', vc: 'Own operations', sc: 4, sp: 4, st: 3.2,
      d: 'Professional qualification programmes improve employees’ long-term employability inside and outside the group.',
      why: 'Training hours and qualifications completed in 2028.', ev: 'Learning_report_2028.xlsx' },
    { id: 'S1.5-01', sub: 'S1.5', ss: 'Gender equality and equal pay for work of equal value', t: 'R', h: 'Medium-term', vc: 'Own operations', mag: 3, lk: 4, st: 2.6,
      d: 'A persistent gender pay gap in senior broking roles may lead to regulatory scrutiny, reputational damage and loss of talent.',
      why: 'Gender pay gap report 2028.', ev: 'Gender_pay_gap_2028.pdf' },
    { id: 'S2.1-01', sub: 'S2.1', t: 'I', pn: '-', ap: 'P', h: 'Medium-term', vc: 'Upstream', sc: 3, sp: 2, rm: 2, lk: 2, st: 1.4,
      d: 'Working conditions at outsourced claims-handling and IT service providers.',
      why: 'Providers are mainly UK and EU professional services firms.', ev: '' },
    { id: 'S3.1-01', sub: 'S3.1', t: 'I', pn: '+', ap: 'P', h: 'Long-term', vc: 'Downstream', sc: 2, sp: 2, lk: 3, st: 1.6,
      d: 'Access to affordable insurance for small businesses and households in under-served communities.',
      why: 'Small commercial book is limited in size.', ev: '' },
    { id: 'S4.1-01', sub: 'S4.1', ss: 'Privacy', t: 'I', pn: '-', ap: 'P', h: 'Short-term', vc: 'Downstream', sc: 5, sp: 4, rm: 4, lk: 4, st: 3.4,
      d: 'A breach of personal and health data held on policyholders and claimants could harm their privacy and expose them to fraud.',
      why: 'Volume of personal data held; 2028 cyber risk assessment.', ev: 'Cyber_risk_assessment_2028.pdf' },
    { id: 'S4.1-02', sub: 'S4.1', ss: 'Privacy', t: 'R', h: 'Short-term', vc: 'Downstream', mag: 4, lk: 4, st: 3.2,
      d: 'A data protection breach could lead to regulatory fines and loss of client trust.',
      why: 'Fines regime under UK GDPR; client retention analysis.', ev: '' },
    { id: 'S4.3-01', sub: 'S4.3', ss: 'Access to products and services', t: 'I', pn: '-', ap: 'A', h: 'Medium-term', vc: 'Downstream', sc: 4, sp: 3, rm: 4, st: 3.0,
      d: 'Pricing and underwriting criteria may exclude some customer groups from affordable cover.',
      why: 'Fair value assessments under consumer duty rules.', ev: 'Fair_value_assessment_2028.pdf' },
    { id: 'G1.1-01', sub: 'G1.1', ss: 'Corruption and bribery', t: 'R', h: 'Short-term', vc: 'Own operations', mag: 5, lk: 4, st: 2.8,
      d: 'Bribery or improper inducements when placing business through intermediaries in higher-risk markets could lead to prosecution and fines.',
      why: 'Business placed through overseas intermediaries; anti-bribery risk assessment.', ev: 'ABC_risk_assessment_2028.pdf' },
    { id: 'G1.1-02', sub: 'G1.1', ss: 'Protection of whistle-blowers', t: 'I', pn: '+', ap: 'A', h: 'Short-term', vc: 'Own operations', sc: 4, sp: 4, st: 3.0,
      d: 'A confidential whistle-blowing channel open to all employees and contractors helps detect misconduct early.',
      why: 'Channel use and case outcomes in 2028.', ev: 'Speak_up_report_2028.pdf' },
    { id: 'G1.2-01', sub: 'G1.2', t: 'I', pn: '-', ap: 'P', h: 'Medium-term', vc: 'Downstream', sc: 2, sp: 3, rm: 3, lk: 2, st: 1.4,
      d: 'Industry lobbying on climate-related insurance regulation could delay public-interest rules.',
      why: 'Kestrel lobbies only through trade associations.', ev: '' },
    { id: 'G1.3-01', sub: 'G1.3', ss: 'Payment practices', t: 'I', pn: '-', ap: 'A', h: 'Short-term', vc: 'Upstream', sc: 2, sp: 2, rm: 2, st: 2.4,
      d: 'Late payment to small suppliers, such as claims repairers, affects their cash flow.',
      why: 'Payment practices report 2028.', ev: '' }
  ];

  IROS.forEach(function (i) { if (i.lk != null) i.lk = l5(i.lk); });

  /* Non-materiality rationale for topics below the threshold (FR-001 AC-4). E2 and S3 arrive without one in the demo file. */
  var RATIONALE = {
    E3: 'Water use is limited to offices and Kestrel has no water-intensive operations or underwriting focus. Monitored for reassessment.',
    E4: 'Exposure through placed cover is indirect and small relative to the portfolio. Reviewed with the climate risk assessment each year.',
    E5: 'Resource use is limited to office consumables and IT equipment, handled under existing waste and recycling contracts.',
    S2: 'Outsourced providers are mainly UK and EU professional services firms with low labour-rights risk, covered by supplier due diligence.'
  };
  /* Text carried over into 2029 for the two topics the 2028 file left blank (as if added before the 2028 approval). */
  var CARRIED_RATIONALE = {
    E2: 'Kestrel has no manufacturing or industrial sites. Pollution from contracted repair workshops is small within the group.',
    S3: 'Kestrel has no operations that affect local communities directly. Access to insurance is covered under consumers (S4).'
  };

  /* Scoring guide: Circolis default 1 to 5 scales. The company can replace them before downloading the template (FR-001). */
  var GUIDE = {
    sc: { name: 'Scale', q: 'How grave the negative impact is, or how beneficial the positive impact is, for people or the environment.', levels: [
      ['Minimal', 'Negligible effect on people or the environment; no lasting change.'],
      ['Low', 'Limited effect, such as temporary inconvenience or minor environmental change.'],
      ['Medium', 'Noticeable effect on wellbeing, rights or environmental quality that can be recovered from.'],
      ['High', 'Serious harm to health, livelihoods, human rights or ecosystems.'],
      ['Very high', 'Severe harm, such as loss of life, grave human rights violations or long-term ecosystem damage.']] },
    sp: { name: 'Scope', q: 'How widespread the impact is: the number of people affected or the extent of the environmental damage.', levels: [
      ['Very limited', 'A few individuals or a single site.'],
      ['Limited', 'One group of people or one location.'],
      ['Medium', 'Several sites, a whole entity or a region.'],
      ['Widespread', 'Most of the group’s operations or a large part of the value chain.'],
      ['Global or total', 'All operations and the value chain, or a whole population or ecosystem.']] },
    rm: { name: 'Remediability', q: 'Whether, and how far, a negative impact can be remediated. Negative impacts only.', levels: [
      ['Easily remediable', 'Can be remediated quickly and at low cost.'],
      ['Remediable', 'Can be remediated within a year with moderate effort.'],
      ['Difficult to remediate', 'Remediation takes significant time or resources (one to five years).'],
      ['Very difficult to remediate', 'Only partial or long-term remediation is possible (more than five years).'],
      ['Irremediable', 'The harm cannot be reversed.']] },
    mag: { name: 'Magnitude', q: 'The size of the financial effect on Kestrel’s cash flows, performance, position or access to finance. Bands set by Group Finance (demo values).', levels: [
      ['Negligible', 'Less than £0.5m a year.'],
      ['Minor', '£0.5m to £2m a year.'],
      ['Moderate', '£2m to £10m a year.'],
      ['Significant', '£10m to £50m a year.'],
      ['Critical', 'More than £50m a year, or a threat to the licence to operate.']] },
    lk: { name: 'Likelihood', q: 'How likely a potential impact, risk or opportunity is, from 1 to 5. Actual impacts are scored 5.', levels: [
      ['Remote', 'Could occur only in exceptional circumstances.'],
      ['Unlikely', 'Not expected, but possible within the time horizon.'],
      ['Possible', 'Could occur within the time horizon.'],
      ['Likely', 'Expected to occur within the time horizon.'],
      ['Virtually certain', 'Will occur unless circumstances change; actual impacts.']] }
  };
  var HORIZONS = ['Short-term', 'Medium-term', 'Long-term'];
  var HORIZON_DEF = { 'Short-term': 'The reporting period (one year)', 'Medium-term': 'One to five years', 'Long-term': 'More than five years' };
  var STAGES = ['Upstream', 'Own operations', 'Downstream'];

  var DEFAULTS = { excluded: {}, mode: 'sum', scales: { crit: [0, 5], lk: [1, 5] }, thrPos: 35, thrNeg: 50, thrRO: 15, stake: true, weight: 0.3, groups: ['emp', 'cli', 'inv', 'car'], approver: 'Daniel Moore (CFO)', reviewer: 'Sarah Collins (Head of Sustainability)' };
  /* Highest possible score of each IRO type under the formula mode: sum (Howden) or average */
  var MAXES = { pos: 50, neg: 75, ro: 25 };
  function maxes(o) {
    var c = ((o && o.scales) || DEFAULTS.scales).crit[1], l = ((o && o.scales) || DEFAULTS.scales).lk[1];
    return o && o.mode === 'avg' ? { pos: c * l, neg: c * l, ro: c * l } : { pos: 2 * c * l, neg: 3 * c * l, ro: c * l };
  }
  /* Changing the mode keeps each threshold at the same share of its highest score */
  function scaleThr(o, toMode) {
    var a = maxes(o), b = maxes(Object.assign({}, o, { mode: toMode })), r = function (v, k) { return Math.round(v / a[k] * b[k]); };
    return { mode: toMode, thrPos: r(o.thrPos, 'pos'), thrNeg: r(o.thrNeg, 'neg'), thrRO: r(o.thrRO, 'ro') };
  }
  function kindOf(i) { return i.t !== 'I' ? 'ro' : i.pn === '+' ? 'pos' : 'neg'; }
  function thrOf(i, o) { var k = kindOf(i); return k === 'ro' ? o.thrRO : k === 'pos' ? o.thrPos : o.thrNeg; }
  /* Likelihood on 1 to 5. Earlier demo data used a 0.2 to 1.0 weight: read it as 1 to 5. */
  function l5(v) { return v == null ? null : v <= 1 ? Math.round(v * 5) : v; }
  function likelihood(i) { return i.t === 'I' && i.ap === 'A' ? 5 : l5(i.lk); }

  function r1(x) { return Math.round(x * 10 + 1e-9) / 10; }
  function avg(a) { return a.reduce(function (s, x) { return s + x; }, 0) / a.length; }
  function topic(code) { return TOPICS.filter(function (t) { return t.code === code; })[0]; }
  function sub(code) { return SUBS.filter(function (s) { return s.code === code; })[0]; }
  function dim(i) { return i.t === 'I' ? 'imp' : 'fin'; }
  function typeLabel(i) {
    if (i.t === 'R') return 'Risk';
    if (i.t === 'O') return 'Opportunity';
    return (i.pn === '+' ? 'Positive' : 'Negative') + ', ' + (i.ap === 'A' ? 'actual' : 'potential');
  }

  /* Company score of one IRO, exactly as the workbook: I = (a + b + c) x l; R/O = x x y. */
  function companyScore(i, o) {
    if (i.t !== 'I') return r1((+i.mag || 0) * (likelihood(i) || 0));
    var crit = [+i.sc || 0, +i.sp || 0].concat(i.pn === '-' ? [+i.rm || 0] : []);
    var sev = o && o.mode === 'avg' ? avg(crit) : crit.reduce(function (a, x) { return a + x; }, 0);
    return r1(sev * (likelihood(i) || 0));
  }
  function formula(i, o) {
    if (i.t !== 'I') return 'Magnitude ' + i.mag + ' × likelihood ' + likelihood(i);
    var a = o && o.mode === 'avg';
    var parts = 'scale ' + i.sc + (a ? ', ' : ' + ') + 'scope ' + i.sp + (i.pn === '-' ? (a ? ', ' : ' + ') + 'remediability ' + i.rm : '');
    return (a ? 'Average(' : '(') + parts + ') × likelihood ' + likelihood(i) + (i.ap === 'A' ? ' (actual)' : '');
  }
  function opts(o) {
    var r = Object.assign({}, DEFAULTS, o || {});
    if (r.thr && r.thr.length === 3) { r.thrPos = r.thr[0]; r.thrNeg = r.thr[1]; r.thrRO = r.thr[2]; }
    return r;
  }
  /* Company, stakeholder and combined score of one IRO. edits: per-IRO overrides from scoring in Circolis. */
  function score(i, o) {
    o = opts(o);
    var x = o.edits && o.edits[i.id] ? Object.assign({}, i, o.edits[i.id]) : i;
    var c = companyScore(x, o), s = stakeScore(x, o);
    var f = s != null ? r1(c * (1 - o.weight) + s * o.weight) : c;
    var thr = thrOf(x, o);
    return { company: c, stake: s, final: f, dim: dim(x), kind: kindOf(x), thr: thr, max: maxes(o)[kindOf(x)], rel: thr ? f / thr : 0, mat: f >= thr, iro: x };
  }
  /* Stakeholder groups are optional: only the groups switched on in the set-up are averaged (all four by default). */
  function activeGroups(o) { var on = (o && o.groups) || DEFAULTS.groups; return GROUPS.filter(function (g) { return on.indexOf(g.id) >= 0; }); }
  function groupScores(i, o) {
    if (i.st == null) return [];
    return activeGroups(o).map(function (g) { return { id: g.id, name: g.name, v: Math.max(0, Math.min(5, r1(i.st + SPREAD[g.id]))) }; });
  }
  function stakeScore(x, o) {
    if (!o.stake || x.st == null) return null;
    var gs = activeGroups(o);
    if (!gs.length) return null;
    var v = gs.length === GROUPS.length ? x.st : avg(groupScores(x, o).map(function (g) { return g.v; }));
    return r1(v / 5 * maxes(o)[kindOf(x)]);
  }
  /* Result levels shown on the Review page, per dimension, from the highest combined IRO score (presentation only;
     materiality itself is decided by the threshold). 0 not assessed, 1 low, 2 medium, 3 high. */
  var LEVELS = ['Not assessed', 'Low', 'Medium', 'High'];
  var MEDIUM_BAND = 1.0;
  function level(v, thr) { if (v == null) return 0; return v >= thr ? 3 : v >= thr * 0.8 ? 2 : 1; }
  function best(list, key) {
    var b = null;
    list.forEach(function (x) { if (!b || x.rel > b.rel) b = x; });
    return b;
  }
  /* Subtopic results (only subtopics with at least one IRO). */
  /* Applicability: o.excluded = { subtopic code: reason }. */
  function isExcluded(code, o) { return !!(o && o.excluded && Object.prototype.hasOwnProperty.call(o.excluded, code)); }
  function applicableIros(o) { o = opts(o); return IROS.filter(function (i) { return !isExcluded(i.sub, o); }); }
  function subtopics(o, keep) {
    o = opts(o);
    return SUBS.filter(function (s) { return !isExcluded(s.code, o); }).map(function (s) {
      var rows = IROS.filter(function (i) { return i.sub === s.code && (!keep || keep(i)); }).map(function (i) { return score(i, o); });
      if (!rows.length) return null;
      var imp = best(rows.filter(function (r) { return r.dim === 'imp'; })), fin = best(rows.filter(function (r) { return r.dim === 'fin'; }));
      var matImp = !!imp && imp.mat, matFin = !!fin && fin.mat;
      return { code: s.code, topic: s.topic, name: s.name, full: s.full, imp: imp, fin: fin, rows: rows, mat: matImp || matFin, matImp: matImp, matFin: matFin };
    }).filter(Boolean);
  }
  function topics(o) {
    o = opts(o);
    var subs = subtopics(o);
    return TOPICS.map(function (t) {
      var ss = subs.filter(function (s) { return s.topic === t.code; });
      var imp = 0, fin = 0;
      ss.forEach(function (s) { if (s.imp && s.imp.final > imp) imp = s.imp.final; if (s.fin && s.fin.final > fin) fin = s.fin.final; });
      var na = SUBS.filter(function (s) { return s.topic === t.code && isExcluded(s.code, o); });
      return { code: t.code, name: t.name, imp: imp, fin: fin, na: na.length, hasImp: ss.some(function (s) { return !!s.imp; }), hasFin: ss.some(function (s) { return !!s.fin; }), mat: ss.some(function (s) { return s.mat; }), subs: ss, assessed: SUBS.filter(function (s) { return s.topic === t.code && !isExcluded(s.code, o); }).length, iros: IROS.filter(function (i) { return i.sub.slice(0, 2) === t.code && !isExcluded(i.sub, o); }).length };
    });
  }
  function materialTopics(o) { return topics(o).filter(function (t) { return t.mat; }).map(function (t) { return t.code; }); }
  function counts(o) {
    o = opts(o);
    var subs = subtopics(o), tps = topics(o), list = applicableIros(o);
    return {
      iros: list.length,
      impacts: list.filter(function (i) { return i.t === 'I'; }).length,
      ros: list.filter(function (i) { return i.t !== 'I'; }).length,
      materialIros: list.filter(function (i) { return score(i, o).mat; }).length,
      subtopics: SUBS.length - SUBS.filter(function (x) { return isExcluded(x.code, o); }).length, subtopicsWithIros: subs.length,
      materialSubtopics: subs.filter(function (x) { return x.mat; }).length,
      topics: TOPICS.length, materialTopics: tps.filter(function (t) { return t.mat; }).length
    };
  }



  /* FY2027 (DMA FY2027 v1, approved 21 Jan 2028): stored subtopic results, read-only (TR-003 AC-3). [impact, financial]. DUMMY. */
  var PREV = { fy: 'FY2027', version: 'FY2027 v1', approved: 'Daniel Moore (CFO), 21 Jan 2028', thrImp: 2.5, thrFin: 2.5, iros: 21, subs: {
    'E1.1': [3.2, 2.3], 'E1.2': [null, 2.9], 'E1.3': [1.9, null], 'E2.1': [0.9, null], 'E3': [1.0, null], 'E4.1': [1.5, null], 'E5.3': [1.6, null],
    'S1.1': [2.7, null], 'S1.3': [1.8, null], 'S1.4': [3.0, null], 'S1.5': [null, 2.0], 'S2.1': [1.1, null],
    'S4.1': [3.0, 2.6], 'S4.3': [2.2, null], 'G1.1': [3.3, 2.4], 'G1.2': [1.2, null], 'G1.3': [2.6, null] } };
  /* Where the DMA text is copied (TR-002): material IROs feed SBM-3 and IRO-1; the rationale of a topic below the threshold feeds the omission explanation (IRO-2). */
  function copiedTo(i, mat) { return mat ? ['SBM-3 · material impacts, risks and opportunities', 'IRO-1 · how IROs were identified'] : ['IRO-1 · how IROs were identified (monitored IRO)']; }
  /* What the uploaded file carries at assessment level (FR-001). DUMMY. */
  function fileMeta(fy) { return { reviewed: 'Sarah Collins, 3 Feb ' + (fy === 'FY2029' ? '2030' : '2029'), committee: 'Steering committee, 10 Feb ' + (fy === 'FY2029' ? '2030' : '2029'), evidence: 12, hash: fy === 'FY2029' ? '9c41e07a' : '4f2a91c3' }; }
  /* Year-on-year comparison by subtopic (TR-003 US-2). prev: {code: [imp, fin]}; thresholds of each side. */
  function compare(o, prev, prevThr) {
    o = opts(o);
    return subtopics(o).map(function (s) {
      var p = prev[s.code], pi = p ? p[0] : null, pf = p ? p[1] : null;
      var pm = !!p && ((pi != null && pi >= prevThr[0]) || (pf != null && pf >= prevThr[1]));
      var ch = !p ? 'New subtopic' : pm && !s.mat ? 'No longer material' : !pm && s.mat ? 'Became material' : '';
      return { code: s.code, name: s.name, prevImp: pi, prevFin: pf, imp: s.imp ? s.imp.final : null, fin: s.fin ? s.fin.final : null, prevMat: pm, mat: s.mat, change: ch };
    });
  }

  /* Disclosure requirements per subtopic (DEMO mapping, assumption c). '*' = topic-wide requirements (policies, actions,
     targets and similar), reported once for every topic with a material subtopic. ESRS 2 is always reported. */
  var SUB_DRS = {
    E1: { '*': ['E1-2', 'E1-3', 'E1-4'], 'E1.1': ['E1-1', 'E1-6', 'E1-7', 'E1-8', 'E1-9'], 'E1.2': ['E1-9'], 'E1.3': ['E1-5'] },
    E2: { '*': ['E2-1', 'E2-2', 'E2-3', 'E2-6'], 'E2.1': ['E2-4'], 'E2.2': ['E2-4'], 'E2.3': ['E2-4'], 'E2.4': ['E2-5'], 'E2.5': ['E2-4'] },
    E3: { '*': ['E3-1', 'E3-2', 'E3-3', 'E3-5'], 'E3': ['E3-4'] },
    E4: { '*': ['E4-1', 'E4-2', 'E4-3', 'E4-4', 'E4-6'], 'E4.1': ['E4-5'], 'E4.2': ['E4-5'], 'E4.3': ['E4-5'], 'E4.4': ['E4-5'] },
    E5: { '*': ['E5-1', 'E5-2', 'E5-3', 'E5-6'], 'E5.1': ['E5-4'], 'E5.2': ['E5-5'], 'E5.3': ['E5-5'] },
    S1: { '*': ['S1-1', 'S1-2', 'S1-3', 'S1-4', 'S1-5'], 'S1.1': ['S1-6', 'S1-7', 'S1-10', 'S1-11', 'S1-15'], 'S1.2': ['S1-8'], 'S1.3': ['S1-14'], 'S1.4': ['S1-13'], 'S1.5': ['S1-9', 'S1-12', 'S1-16'], 'S1.6': ['S1-17'] },
    S2: { '*': ['S2-1', 'S2-2', 'S2-3', 'S2-4', 'S2-5'] },
    S3: { '*': ['S3-1', 'S3-2', 'S3-3', 'S3-4', 'S3-5'] },
    S4: { '*': ['S4-1', 'S4-2', 'S4-3', 'S4-4', 'S4-5'] },
    G1: { '*': ['G1-1'], 'G1.1': ['G1-3', 'G1-4'], 'G1.2': ['G1-5'], 'G1.3': ['G1-2', 'G1-6'] }
  };
  function drsFor(code) {
    var m = SUB_DRS[code.slice(0, 2)] || {}, n = function (c) { return +c.split('-')[1]; };
    return (m['*'] || []).concat(m[code] || []).sort(function (a, b) { return n(a) - n(b); });
  }
  /* What the result unlocks: ESRS 2 plus the requirements of every material subtopic (TR-001). */
  function unlocked(o) {
    var STDS = (window.CIRCOLIS && window.CIRCOLIS.STDS) || [], dp = {}, name = {};
    STDS.forEach(function (st) { st.drs.forEach(function (d) { dp[d[0]] = d[2]; name[d[0]] = d[1]; }); });
    var set = {}, bySub = {}, stds = {};
    STDS.filter(function (st) { return st.always; }).forEach(function (st) { stds[st.code] = true; st.drs.forEach(function (d) { set[d[0]] = true; }); });
    subtopics(o).filter(function (x) { return x.mat; }).forEach(function (x) { var l = drsFor(x.code); bySub[x.code] = l; stds[x.topic] = true; l.forEach(function (c) { set[c] = true; }); });
    var drs = Object.keys(set);
    return { drs: drs, dps: drs.reduce(function (a, c) { return a + (dp[c] || 0); }, 0), bySub: bySub, standards: Object.keys(stds), name: function (c) { return name[c] || ''; } };
  }

  /* ---------- Upload of a completed DMA workbook (3 Dec 2026) ----------
     Reads Howden's workbook layout (and the Circolis template, which adds stakeholder scores, evidence and rationale).
     Every row is recalculated with the assessment's formula; the checks follow the import rules in
     docs/03_Reference/CSRD_DMA_End_to_End_Guide.pdf §5-6 (completeness, formula integrity, no netting, value chain and horizon). */
  var BUILTIN = IROS.slice();
  function norm(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
  function num(v) { if (v === '' || v == null) return null; var n = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.')); return isNaN(n) ? NaN : n; }
  function parseBook(book, o) {
    o = opts(o);
    var cand = (book.sheets || []).map(function (sh) {
      var rows = sh.rows || [], h = -1;
      for (var r = 0; r < Math.min(rows.length, 30); r++) { var up = (rows[r] || []).map(function (c) { return norm(c).toUpperCase(); }); if (up.indexOf('SUBTOPIC CODE') >= 0 && up.indexOf('IRO DESCRIPTION') >= 0) { h = r; break; } }
      if (h < 0) return null;
      var head = rows[h].map(function (c) { return norm(c).toUpperCase(); }), col = {};
      head.forEach(function (c, i) { if (!c) return; if (c === 'LIKELIHOOD') { if (col.l == null) col.l = i; else col.y = i; } else if (col[c] == null) col[c] = i; });
      var n = 0; for (var k = h + 1; k < rows.length; k++) if (norm((rows[k] || [])[col['IRO DESCRIPTION']])) n++;
      return { sh: sh, h: h, col: col, n: n };
    }).filter(Boolean).sort(function (a, b) { return b.n - a.n; });
    var out = { sheet: '', iros: [], topicWhy: {}, errors: [], warns: [], checks: [], rows: 0 };
    if (!cand.length) { out.errors.push({ row: '', col: 'Sheet', msg: 'No sheet with the DMA columns (SUBTOPIC CODE, IRO DESCRIPTION). Use the Circolis template or the DMA workbook.' }); out.checks.push(['Reading the file', false, 'DMA columns not found']); return out; }
    var c = cand[0], rows = c.sh.rows, C = c.col, at = function (row, name) { var i = name === 'l' || name === 'y' ? C[name] : C[name]; return i == null ? '' : row[i]; };
    out.sheet = c.sh.name;
    var CR = (o.scales || DEFAULTS.scales).crit, LK = (o.scales || DEFAULTS.scales).lk;
    var noSt = [], seq = {}, seen = {}, diffs = 0, netted = 0, matchedByName = 0;
    var E = function (r, col, msg) { out.errors.push({ row: r, col: col, msg: msg }); }, W = function (r, col, msg) { out.warns.push({ row: r, col: col, msg: msg }); };
    for (var k = c.h + 1; k < rows.length; k++) {
      var row = rows[k] || [], rn = k + 1, ty = norm(at(row, 'IRO')), d = norm(at(row, 'IRO DESCRIPTION')), why = norm(at(row, 'RATIONALE'));
      var code = norm(at(row, 'SUBTOPIC CODE')).replace(/\s+/g, '').toUpperCase(), tcode = norm(at(row, 'TOPIC CODE')).toUpperCase();
      if (/^notes$/i.test(norm(row[1])) || /^notes$/i.test(norm(row[0])) || /^the scoring/i.test(ty)) continue;
      if (!ty && !d) { if (why) { var tc = (code || tcode).slice(0, 2); if (tc) out.topicWhy[tc] = (out.topicWhy[tc] ? out.topicWhy[tc] + ' ' : '') + why; } continue; }
      out.rows++;
      var sb = sub(code);
      if (!sb) { var nm = norm(at(row, 'SUBTOPIC')).toLowerCase(), hit = SUBS.filter(function (x) { return nm && (x.full.toLowerCase() === nm || x.name.toLowerCase() === nm); })[0]; if (hit) { sb = hit; matchedByName++; W(rn, 'Subtopic code', '“' + code + '” matched by name to ' + hit.code + ' ' + hit.name + '.'); } else { E(rn, 'Subtopic code', '“' + (code || 'empty') + '” is not in the ESRS list.'); continue; } }
      var t = /^imp/i.test(ty) ? 'I' : /^risk/i.test(ty) ? 'R' : /^opp/i.test(ty) ? 'O' : '';
      if (!t) { E(rn, 'IRO', '“' + (ty || 'empty') + '”: use Impact, Risk or Opportunity.'); continue; }
      if (!d) E(rn, 'IRO description', 'Missing.');
      var hz = norm(at(row, 'TIME HORIZON')), h = /short/i.test(hz) ? 'Short-term' : /medium/i.test(hz) ? 'Medium-term' : /long/i.test(hz) ? 'Long-term' : '';
      if (!h) E(rn, 'Time horizon', hz ? '“' + hz + '”: use Short-term, Medium-term or Long-term.' : 'Missing.');
      var vcs = norm(at(row, 'VALUE CHAIN STAGE')), vc = /up/i.test(vcs) ? 'Upstream' : /own/i.test(vcs) ? 'Own operations' : /down/i.test(vcs) ? 'Downstream' : '';
      if (!vc) E(rn, 'Value chain stage', vcs ? '“' + vcs + '”: use Upstream, Own operations or Downstream.' : 'Missing.');
      var i = { sub: sb.code, t: t, h: h, vc: vc, d: d, why: why, ev: norm(at(row, 'EVIDENCE FILE NAME')), row: rn };
      var rng = function (name, label, lo, hi, need) {
        var v = num(at(row, name));
        if (v === null) { if (need) E(rn, label, 'Missing.'); return null; }
        if (isNaN(v) || v < lo || v > hi) { E(rn, label, '“' + at(row, name) + '” is outside ' + lo + ' to ' + hi + (lo === 1 && v > 0 && v < 1 ? ' (the old 0.2 to 1.0 scale: use levels 1 to 5)' : '') + '.'); return null; }
        return v;
      };
      if (t === 'I') {
        var pns = norm(at(row, 'POSITIVE/NEGATIVE')), aps = norm(at(row, 'ACTUAL/POTENTIAL'));
        i.pn = /^pos/i.test(pns) ? '+' : /^neg/i.test(pns) ? '-' : ''; i.ap = /^act/i.test(aps) ? 'A' : /^pot/i.test(aps) ? 'P' : '';
        if (!i.pn) E(rn, 'Positive/negative', 'Missing for an impact.');
        if (!i.ap) E(rn, 'Actual/potential', 'Missing for an impact.');
        i.sc = rng('SCALE', 'Scale', CR[0], CR[1], true); i.sp = rng('SCOPE', 'Scope', CR[0], CR[1], true);
        if (i.pn === '-') i.rm = rng('REMEDIABILITY', 'Remediability', CR[0], CR[1], true);
        else if (num(at(row, 'REMEDIABILITY')) !== null) W(rn, 'Remediability', 'Ignored: remediability counts for negative impacts only.');
        if (i.ap === 'P') i.lk = rng('l', 'Likelihood', LK[0], LK[1], true);
        else if (i.ap === 'A' && num(at(row, 'l')) !== null && num(at(row, 'l')) !== 5) W(rn, 'Likelihood', 'Actual impacts score 5; ' + at(row, 'l') + ' replaced by 5.');
        if (num(at(row, 'MAGNITUDE')) !== null || num(at(row, 'RISK/OPPORTUNITY SCORE')) !== null) { netted++; W(rn, 'Magnitude', 'An impact row also carries a risk or opportunity score. Put each on its own row; the financial part is ignored.'); }
        var stI = num(at(row, 'STAKEHOLDER IMPACT SCORE')); if (stI !== null) { if (isNaN(stI) || stI < 0 || stI > 5) E(rn, 'Stakeholder impact score', 'Outside 0 to 5.'); else i.st = stI; }
      } else {
        i.mag = rng('MAGNITUDE', 'Magnitude', CR[0], CR[1], true); i.lk = rng('y', 'Likelihood', LK[0], LK[1], true);
        if (num(at(row, 'SCALE')) !== null || num(at(row, 'IMPACT SCORE')) !== null) { netted++; W(rn, 'Scale', 'A ' + (t === 'R' ? 'risk' : 'opportunity') + ' row also carries impact scores. Put each on its own row; the impact part is ignored.'); }
        var stF = num(at(row, 'STAKEHOLDER RISK/OPPORTUNITY SCORE')); if (stF !== null) { if (isNaN(stF) || stF < 0 || stF > 5) E(rn, 'Stakeholder risk/opportunity score', 'Outside 0 to 5.'); else i.st = stF; }
      }
      if (o.stake && i.st == null) noSt.push(rn);
      var key = i.sub + '|' + d.toLowerCase(); if (d && seen[key]) E(rn, 'IRO', 'Repeats row ' + seen[key] + '.'); else seen[key] = rn;
      seq[i.sub] = (seq[i.sub] || 0) + 1; i.id = norm(at(row, 'IRO ID')) || (i.sub + '-' + ('0' + seq[i.sub]).slice(-2));
      var bad = out.errors.some(function (e) { return e.row === rn; });
      if (!bad) {
        var calc = companyScore(i, o), given = num(at(row, t === 'I' ? 'IMPACT SCORE' : 'RISK/OPPORTUNITY SCORE'));
        if (given !== null && !isNaN(given) && Math.abs(given - calc) > 0.05) { diffs++; W(rn, t === 'I' ? 'Impact score' : 'Risk/opportunity score', 'The file says ' + given + '; ' + formula(i, o) + ' = ' + calc + '. Circolis uses ' + calc + '.'); }
        if (o.excluded && Object.prototype.hasOwnProperty.call(o.excluded, i.sub)) W(rn, 'Subtopic code', i.sub + ' is marked not applicable in Prepare; this IRO is not counted.');
        out.iros.push(i);
      }
    }
    if (noSt.length) W(noSt.length > 3 ? noSt[0] + '–' + noSt[noSt.length - 1] : noSt.join(', '), 'Stakeholder score', noSt.length + ' IROs have no stakeholder score: the company score is used alone for them.');
    var subsN = {}; out.iros.forEach(function (i) { subsN[i.sub] = 1; });
    var none = TOPICS.filter(function (t) { return !out.iros.some(function (i) { return i.sub.slice(0, 2) === t.code; }); }).map(function (t) { return t.code; });
    var e1 = out.iros.filter(function (i) { return i.sub.slice(0, 2) === 'E1'; }).some(function (i) { return score(i, o).mat; });
    var cnt = function (col) { return out.errors.filter(function (e) { return col.test(e.col) && !/^Repeats/.test(e.msg); }).length; };
    var probs = function (n) { return n === 1 ? '1 problem' : n ? n + ' problems' : 'None missing or invalid'; };
    out.checks = [
      ['Reading the file', true, 'Sheet “' + out.sheet + '”: ' + out.rows + ' IRO rows in ' + Object.keys(subsN).length + ' subtopics'],
      ['Subtopic codes match the ESRS list', !cnt(/^Subtopic/), cnt(/^Subtopic/) ? cnt(/^Subtopic/) + ' not recognised' : matchedByName ? 'All matched; ' + matchedByName + ' by name' : 'All matched'],
      ['Type, description, time horizon and value chain on every row', !cnt(/^(IRO|IRO description|Time horizon|Value chain stage|Positive\/negative|Actual\/potential)$/), probs(cnt(/^(IRO|IRO description|Time horizon|Value chain stage|Positive\/negative|Actual\/potential)$/))],
      ['Scores complete and in range (' + CR[0] + '–' + CR[1] + '; likelihood ' + LK[0] + '–' + LK[1] + ')', !cnt(/^(Scale|Scope|Remediability|Likelihood|Magnitude|Stakeholder)/), probs(cnt(/^(Scale|Scope|Remediability|Likelihood|Magnitude|Stakeholder)/))],
      ['Recalculated with ' + fxOf(o)[0] + ' and ' + fxOf(o)[1], true, diffs ? diffs + ' scores in the file differ; Circolis values used' : 'Every score in the file matches'],
      ['One dimension per row (no netting of impacts against risks)', !netted, netted ? netted + ' rows carry both' : 'Impacts, risks and opportunities on separate rows'],
      ['Topics assessed', true, none.length ? none.join(', ') + ' without IROs: each needs a rationale before submitting' : 'All ten topics have IROs'],
      ['Climate change (E1)', e1, e1 ? 'Material' : 'Not material: ESRS expects a detailed explanation']
    ];
    var dup = out.errors.filter(function (e) { return /^Repeats/.test(e.msg); }).length;
    out.checks.splice(4, 0, ['No duplicate IROs', !dup, dup === 1 ? '1 duplicate' : dup ? dup + ' duplicates' : 'None']);
    return out;
  }
  function fxOf(o) { return o && o.mode === 'avg' ? ['average(Scale, Scope, Irremediability) × Likelihood', 'Magnitude × Likelihood'] : ['(Scale + Scope + Irremediability) × Likelihood', 'Magnitude × Likelihood']; }
  var TPL_COLS = ['ESG', 'TOPIC CODE', 'TOPIC', 'SUBTOPIC CODE', 'SUBTOPIC', 'IRO', 'IRO DESCRIPTION', 'TIME HORIZON', 'VALUE CHAIN STAGE', 'POSITIVE/NEGATIVE', 'ACTUAL/POTENTIAL',
    'SCALE', 'SCOPE', 'REMEDIABILITY', 'LIKELIHOOD', 'IMPACT SCORE', 'MAGNITUDE', 'LIKELIHOOD', 'RISK/OPPORTUNITY SCORE',
    'STAKEHOLDER IMPACT SCORE', 'STAKEHOLDER RISK/OPPORTUNITY SCORE', 'EVIDENCE FILE NAME', 'RATIONALE', 'IRO ID'];
  function tplNotes(o) {
    var sc = (o.scales || DEFAULTS.scales), c = sc.crit[0] + ' to ' + sc.crit[1], l = sc.lk[0] + ' to ' + sc.lk[1];
    return ['Notes', '', '', 'ESRS code', '', 'Impact, Risk or Opportunity', 'One impact, risk or opportunity per row', 'Short-term, Medium-term or Long-term', 'Upstream, Own operations or Downstream', 'Impacts only', 'Impacts only',
      'a: ' + c, 'b: ' + c, 'c: ' + c + ', negative impacts only', 'l: ' + l + '; actual impacts count ' + sc.lk[1], fxOf(o)[0], 'x: ' + c, 'y: ' + l, fxOf(o)[1],
      'Average of the stakeholder groups, 0 to 5', 'Average of the stakeholder groups, 0 to 5', 'Name of the file that backs the company score', 'Fact and source · value chain and horizon · score against the threshold', 'Optional; Circolis numbers rows when empty'];
  }
  function tplFormulas(o, r) {
    var lk = 'IF($K' + r + '="Actual",' + (o.scales || DEFAULTS.scales).lk[1] + ',$O' + r + ')';
    var sev = o.mode === 'avg' ? 'IF($J' + r + '="Negative",($L' + r + '+$M' + r + '+$N' + r + ')/3,($L' + r + '+$M' + r + ')/2)' : '($L' + r + '+$M' + r + '+IF($J' + r + '="Negative",$N' + r + ',0))';
    return { imp: 'IF($F' + r + '="Impact",' + sev + '*' + lk + ',"")', ro: 'IF(OR($F' + r + '="Risk",$F' + r + '="Opportunity"),$Q' + r + '*$R' + r + ',"")' };
  }
  function tplSheet(o, title, rows, extra) {
    var out = [[title], TPL_COLS.slice(), tplNotes(o)], last = 3 + rows.length + (extra || 0), sc = (o.scales || DEFAULTS.scales);
    for (var r = 4; r <= last; r++) { var row = (rows[r - 4] || []).slice(); while (row.length < TPL_COLS.length) row.push(''); var fx = tplFormulas(o, r); row[15] = { f: fx.imp }; row[18] = { f: fx.ro }; out.push(row); }
    var rg = function (c) { return c + '4:' + c + last; }, crit = 'Whole number from ' + sc.crit[0] + ' to ' + sc.crit[1] + '.', lk = 'Likelihood is a level from ' + sc.lk[0] + ' to ' + sc.lk[1] + '. Actual impacts count ' + sc.lk[1] + '.';
    return { rows: out, freeze: 3, title: [1], head: [2], note: [3], calc: [16, 19], wrap: [7, 23],
      widths: [13, 8, 22, 10, 26, 13, 60, 13, 17, 11, 11, 8, 8, 10, 10, 10, 10, 10, 12, 12, 14, 30, 60, 10],
      validations: [{ sqref: rg('F'), list: ['Impact', 'Risk', 'Opportunity'] }, { sqref: rg('H'), list: ['Short-term', 'Medium-term', 'Long-term'] }, { sqref: rg('I'), list: ['Upstream', 'Own operations', 'Downstream'] },
        { sqref: rg('J'), list: ['Positive', 'Negative'] }, { sqref: rg('K'), list: ['Actual', 'Potential'] },
        { sqref: rg('L') + ' ' + rg('M') + ' ' + rg('N') + ' ' + rg('Q'), type: 'whole', min: sc.crit[0], max: sc.crit[1], msg: crit },
        { sqref: rg('O') + ' ' + rg('R'), type: 'whole', min: sc.lk[0], max: sc.lk[1], msg: lk },
        { sqref: rg('T') + ' ' + rg('U'), type: 'decimal', min: 0, max: 5, msg: 'Number from 0 to 5.' }] };
  }
  function tplReadMe(o, info) {
    var sc = (o.scales || DEFAULTS.scales), m = maxes(o), t = thrOf;
    var rows = [['Circolis DMA template' + (info && info.year ? ', reporting year ' + info.year : ''), ''],
      ['What it is', 'One row per impact, risk or opportunity (IRO). Circolis reads the sheet, recalculates every score and checks the rows before anything is saved.'],
      ['Built from', info && info.subs != null ? info.subs + ' applicable subtopics and the scoring set in Prepare' + (info.at ? ' on ' + info.at : '') + '. Download it again if the settings change.' : 'The default settings.'],
      ['Impact score', fxOf(o)[0] + '. Irremediability is scored for negative impacts only' + (o.mode === 'avg' ? '' : ' (0 for positive impacts)') + '; actual impacts count likelihood as ' + sc.lk[1] + '.'],
      ['Risk or opportunity score', fxOf(o)[1] + '. Magnitude of the financial effect times its likelihood.'],
      ['Highest scores', 'Positive impact ' + m.pos + ', negative impact ' + m.neg + ', risk or opportunity ' + m.ro + '.'],
      ['Thresholds', 'Positive impact ' + o.thrPos + ', negative impact ' + o.thrNeg + ', risk or opportunity ' + o.thrRO + '. A score at or above its threshold is material.'],
      ['Scales', 'Scale, scope, remediability and magnitude: ' + sc.crit[0] + ' to ' + sc.crit[1] + '. Likelihood: levels ' + sc.lk[0] + ' to ' + sc.lk[1] + ' (see below).'],
      ['Gross basis', 'Score each IRO before mitigation and remediation actions. You confirm this when importing.'],
      ['One dimension per row', 'Put an impact and the risk or opportunity it causes on separate rows. Do not net a positive against a negative.'],
      ['Value chain and horizon', 'Every row needs a time horizon and a value chain stage.'],
      ['Stakeholder scores', o.stake === false ? 'Not used in this assessment (company scores only).' : 'Average of the stakeholder groups, 0 to 5. Circolis weights them against the company score as set in Prepare.'],
      ['Evidence file name', 'The name of the file that backs the company score. Upload the files in Circolis; they are matched to the rows by this name.'],
      ['Rationale', 'Why this score: the fact and its source, the value chain stage and time horizon, and how the score compares with the threshold. Feeds ESRS 2 IRO-1.'],
      ['Topics without IROs', 'Add a row with the topic code and a RATIONALE only, to explain why the topic is not material.'],
      ['IRO ID', 'Optional. Circolis numbers the rows (E1.1-01, E1.1-02 ...) when it is empty.'],
      ['', ''], ['Scoring levels', '']];
    var h = rows.length + 1; rows.push(['Criterion', 'Level', 'Name', 'Meaning']);
    ['sc', 'sp', 'rm', 'lk', 'mag'].forEach(function (k) { var g = GUIDE[k]; if (g) g.levels.forEach(function (l, n) { rows.push([g.name, n + 1, l[0], l[1]]); }); });
    return { rows: rows, title: [1], head: [h], widths: [26, 100, 26, 80], wrap: [2, 4] };
  }
  /* The blank template for the assessment in view: applicable subtopics only, its formula and scales */
  function templateBook(o, info) {
    o = opts(o);
    var esg = function (c) { return c.charAt(0) === 'E' ? 'Environment' : c.charAt(0) === 'S' ? 'Social' : 'Governance'; };
    var subs = SUBS.filter(function (x) { return !isExcluded(x.code, o); });
    var rows = subs.map(function (x) { return [esg(x.code), x.topic, topic(x.topic).name, x.code, x.name]; });
    var rm = tplReadMe(o, Object.assign({ subs: subs.length }, info || {})); rm.name = 'Read me';
    var st = tplSheet(o, 'DMA Structure: one row per IRO. Add rows under each subtopic as needed.', rows, 200); st.name = 'DMA Structure';
    return { sheets: [rm, st] };
  }

  /* Uploaded IROs replace the built-in example for the year in view (kept in the Store until a new upload) */
  function useIros(list) { IROS.splice.apply(IROS, [0, IROS.length].concat(list && list.length ? list : window.UI && UI.isBlank() ? [] : BUILTIN)); }
  function upload() { return get('Upload', null); }
  function applyUpload() { var u = upload(); useIros(u && u.iros); return u; }

  /* The settings of the reporting year in view (reads the demo Store when the page shell is loaded). */
  function key(k) { var UI = window.UI; return (UI && UI.isNew && UI.isNew() ? 'ny:dma' : 'dma') + k; }
  function get(k, d) { var UI = window.UI; return UI ? UI.Store.get(key(k), d) : d; }
  function current() {
    applyUpload();
    get('Added', []).forEach(function (i) { if (!IROS.some(function (x) { return x.id === i.id; })) IROS.push(i); });
    IROS.forEach(function (i) { if (i.lk != null) i.lk = l5(i.lk); });
    return opts(Object.assign({}, get('Settings', null) || {}, { edits: get('Edits', {}) }));
  }
  /* Where the DMA of the year in view stands. source: 'upload' | 'reuse' | 'score' | null (nothing loaded this year). */
  function status() {
    var nw = window.UI && window.UI.isNew && window.UI.isNew(), src = get('Source', null);
    return { year: nw ? 'FY2029' : 'FY2028', source: src, submitted: get('Submitted', false), approved: get('Approved', false),
      version: nw ? (src === 'reuse' ? 'FY2028 v3' : src ? 'FY2029 v1' : null) : (window.UI && window.UI.isBlank && window.UI.isBlank() ? (src ? 'FY2028 v1' : null) : src ? 'FY2028 v3' : 'FY2028 v2') };
  }
  /* Non-materiality rationale of a topic for the year in view ('' when missing). */
  function rationaleFor(code) {
    var r = get('Rationale', {}), u = upload();
    if (u) return r[code] || (u.topicWhy || {})[code] || '';
    return r[code] || RATIONALE[code] || (get('Source', null) === 'reuse' && CARRIED_RATIONALE[code]) || '';
  }

  return {
    TOPICS: TOPICS, SUBS: SUBS, GROUPS: GROUPS, MORE_GROUPS: MORE_GROUPS, IROS: IROS, RATIONALE: RATIONALE, CARRIED_RATIONALE: CARRIED_RATIONALE,
    GUIDE: GUIDE, HORIZONS: HORIZONS, HORIZON_DEF: HORIZON_DEF, STAGES: STAGES, DEFAULTS: DEFAULTS,
    topic: topic, sub: sub, typeLabel: typeLabel, companyScore: companyScore, formula: formula, likelihood: likelihood, thrOf: thrOf, kindOf: kindOf, MAXES: MAXES, maxes: maxes, scaleThr: scaleThr, parseBook: parseBook, templateBook: templateBook, TPL_COLS: TPL_COLS, tplNotes: tplNotes, fxOf: fxOf, useIros: useIros, applyUpload: applyUpload, upload: upload, BUILTIN: BUILTIN, score: score, groupScores: groupScores, activeGroups: activeGroups, level: level, LEVELS: LEVELS, MEDIUM_BAND: MEDIUM_BAND,
    subtopics: subtopics, topics: topics, isExcluded: isExcluded, applicableIros: applicableIros, SUB_DRS: SUB_DRS, drsFor: drsFor, unlocked: unlocked, PREV: PREV, copiedTo: copiedTo, fileMeta: fileMeta, compare: compare, materialTopics: materialTopics, counts: counts, current: current, status: status, rationaleFor: rationaleFor, r1: r1
  };
})();
