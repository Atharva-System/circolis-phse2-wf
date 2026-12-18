/* Datapoint-level collection model (Flavia, 30 Nov 2026: "we need visibility of the individual datapoints").
   One catalogue of datapoints per in-scope disclosure requirement (count = the catalogue count in data.js), with:
   - roles: preparer per DR (Disclosures page), approver per DR (default: the section approver), contributor per datapoint;
   - status per datapoint and entity, read from the same Store keys the disclosure workspace writes (dpw:<DR>, dpwB:<DR>).
   Used by collect.html (overview) and datapoint.html (workspace). Dummy content (Kestrel). */
window.CM = (function () {
  var UI = window.UI, Store = UI.Store, D = UI.D;
  var IN_SCOPE = ['ESRS 2', 'E1', 'S1', 'S4', 'G1'];
  var PILLARS = [
    { key: 'ESRS 2', name: 'ESRS 2', long: 'ESRS 2 General disclosures', stds: ['ESRS 2'] },
    { key: 'E', name: 'Environment', long: 'Environment', stds: ['E1'] },
    { key: 'S', name: 'Social', long: 'Social', stds: ['S1', 'S4'] },
    { key: 'G', name: 'Governance', long: 'Governance', stds: ['G1'] }
  ];
  var OPS = ['ukb', 'ukw', 'ie', 'es', 'nl'];                       // operating entities that send entity-level values
  var UNASSIGNED = { 'E1-9': true };                                // no preparer by default, as on the Disclosures page
  /* Section approvers: approve and lock a whole section (set in Organization, step 1). One person can hold several roles. */
  var SEC_APPROVER = { 'ESRS 2': 'Daniel Moore', E: 'Daniel Moore', S: 'Daniel Moore', G: 'Daniel Moore' };   // fallback; the live values come from UI.section() (Step 1)
  var GROUP_CONTRIB = { 'ESRS 2': 'Aisha Khan', E1: 'Aisha Khan', S1: 'Aisha Khan', S4: 'Aisha Khan', G1: 'Aisha Khan' };
  var ROLE_OF = { 'Sarah Collins': 'Head of Sustainability', 'Daniel Moore': 'Chief Financial Officer', 'Aisha Khan': 'Sustainability analyst' };

  /* Datapoints already detailed in the disclosure workspace (datapoint.html): same ids, labels and seeded statuses. */
  var DETAIL = {
    'E1-5_01': { l: 'Electricity consumed from purchased sources', num: 1, unit: 'MWh', lvl: 'entity', st: { ukb: 'approved', ukw: 'reviewed', ie: 'submitted', es: 'draft', nl: 'submitted' } },
    'E1-5_02': { l: 'Natural gas consumed', num: 1, unit: 'MWh', lvl: 'entity', st: { ukb: 'approved', ukw: 'approved', ie: 'approved', es: 'approved', nl: 'approved' } },
    'E1-5_03': { l: 'Purchased electricity backed by renewable energy certificates', num: 1, unit: 'MWh', lvl: 'group', who: 'Sarah Collins', st: { grp: 'submitted' } },
    'S1-1_01': { l: 'Policies that manage material impacts, risks and opportunities for the own workforce', st: { grp: 'approved' } },
    'S1-1_02': { l: 'Describe the policies: coverage, accountability, communication, review', st: { grp: 'draft' } },
    'S1-1_03': { l: 'Alignment with the UN Guiding Principles and ILO core conventions', st: { grp: 'submitted' } },
    'S1-1_04': { l: 'Date the main policy was adopted or last reviewed', st: { grp: 'approved' } },
    'S4-1_01': { l: 'Policies for consumers and end-users, incl. data privacy and fair treatment', st: { grp: 'draft' } },
    'S4-1_02': { l: 'Human rights commitments relevant to consumers and end-users', st: { grp: 'draft' } },
    'G1-4_01': { l: 'Confirmed incidents of corruption or bribery', num: 1, unit: 'incidents', lvl: 'group', who: 'Sarah Collins', st: { grp: 'draft' } },
    'G1-4_02': { l: 'Fines for violations of anti-corruption and anti-bribery laws', num: 1, unit: '£', lvl: 'group', who: 'Sarah Collins', st: { grp: 'approved' } },
    'G1-4_03': { l: 'Actions taken to address breaches of anti-corruption procedures', st: { grp: 'draft' } }
  };

  /* Labels. A trailing "#" = number, "#e" = number per entity, "=" = calculated from other datapoints. Dummy, ESRS-like. */
  var POL = ['Policy in place for these impacts, risks and opportunities', 'Key contents of the policy', 'Scope: activities, value chain and geographies covered', 'Most senior role accountable for the policy', 'Third-party standards the policy commits to', 'Stakeholder interests considered in setting the policy', 'How the policy is made available to those affected', 'Date the policy was adopted or last reviewed'];
  var ACT = ['Key actions taken in the year', 'Key actions planned for future years', 'Scope of the actions', 'Time horizon of each key action', 'Remedy provided to people harmed', 'Progress on actions reported last year', 'Operating expenditure allocated to the actions, £#', 'Capital expenditure allocated to the actions, £#', 'Future resources needed', 'Expected outcomes of the actions'];
  var TGT = ['Target and the policy it supports', 'Target value#', 'Unit and scope of the target', 'Base year', 'Baseline value#', 'Period the target applies to', 'Milestones and interim targets', 'Method and key assumptions', 'Whether the target is science-based', 'How stakeholders were involved in setting it', 'Progress against the target this year#', 'Changes to the target since last year', 'Scope 1 and 2 reduction target, %#', 'Scope 3 reduction target, %#', 'Target year', 'Decarbonisation levers'];
  var ENG = ['How the views of those affected inform decisions', 'Stage, type and frequency of engagement', 'Most senior role accountable for engagement', 'How the effectiveness of engagement is assessed', 'Steps to understand people who may be vulnerable'];
  var REM = ['Approach to providing remedy for negative impacts', 'Channels available to raise concerns', 'How issues raised are tracked and monitored', 'How the channels are made known and trusted', 'Protection from retaliation for people who raise concerns'];
  var NARR = ['Description', 'Who is responsible', 'Process and frequency', 'Scope and boundaries', 'Key judgements', 'Methods and assumptions', 'Changes since last year', 'Links to other disclosures', 'Supporting evidence'];
  var METRIC = ['Total for the year#', 'Breakdown by gender#', 'Breakdown by country#', 'Breakdown by entity#e', 'Share of employees, %#', 'Number of cases#', 'Value, £#', 'Method and assumptions', 'Data source', 'Explanation of changes from last year', 'Contextual information', 'Prior-year comparison#', 'Breakdown by category#', 'Share, %#'];
  var SPEC = {
    'E1-1': ['Transition plan adopted (yes, no, in preparation)', 'How targets are compatible with limiting warming to 1.5 °C', 'Decarbonisation levers and key actions', 'Investment and funding supporting the plan', 'Locked-in emissions from key assets and products', 'Taxonomy-aligned revenue and capital expenditure', 'Exclusion from EU Paris-aligned benchmarks', 'How the plan is embedded in strategy and financial planning', 'Approval of the plan by administrative bodies', 'Progress in implementing the plan', 'Date of adoption, or when a plan will be adopted', 'Capital expenditure in coal, oil and gas activities, £#', 'Share of revenue from fossil fuel activities, %#', 'Scenarios used to test the plan'],
    'E1-9': ['Assets at material physical risk, £#', 'Assets at material physical risk, share of total, %#', 'Assets at physical risk addressed by adaptation actions, £#', 'Location of significant assets at physical risk', 'Net revenue from activities at physical risk, £#', 'Assets at material transition risk, £#', 'Assets at transition risk, share of total, %#', 'Carrying amount of real estate by energy efficiency class, £#', 'Liabilities that may arise from transition risk, £#', 'Net revenue from customers in coal, oil and gas, £#', 'Expected cost savings from mitigation actions, £#', 'Potential market size of low-carbon products, £#', 'Expected changes to net revenue from low-carbon products, £#', 'Time horizons used', 'Method and key assumptions', 'Reconciliation to the financial statements', 'Climate scenarios used', 'Financial effects of physical risks', 'Financial effects of transition risks', 'Financial effects of climate opportunities'],
    'GOV-1': ['Executive and non-executive board members#', 'Representation of employees and other workers', 'Experience relevant to sectors, products and geographies', 'Gender diversity of the board, %#', 'Independent board members, %#', 'Roles overseeing impacts, risks and opportunities', 'How sustainability expertise is available to the board', 'Management’s role in governance processes and controls'],
    'E1-5': [null, null, null, 'Fuel from coal and coal products#e', 'Fuel from crude oil and petroleum products#e', 'Fuel from other fossil sources#e', 'Purchased heat, steam and cooling from fossil sources#e', 'Total fossil energy consumption=', 'Share of fossil sources, %=', 'Consumption from nuclear sources#e', 'Fuel from renewable sources#e', 'Purchased renewable electricity, heat, steam and cooling#e', 'Self-generated non-fuel renewable energy#e', 'Total renewable energy consumption=', 'Share of renewable sources, %=', 'Total energy consumption=', 'Energy intensity per net revenue=', 'Net revenue used for energy intensity#'],
    'E1-6': ['Gross Scope 1 GHG emissions#e', 'Scope 1 from regulated emission trading schemes, %#', 'Gross location-based Scope 2 emissions#e', 'Gross market-based Scope 2 emissions#e',
      'Scope 3 cat. 1: purchased goods and services#', 'Scope 3 cat. 2: capital goods#', 'Scope 3 cat. 3: fuel and energy-related activities=', 'Scope 3 cat. 4: upstream transport#', 'Scope 3 cat. 5: waste#e', 'Scope 3 cat. 6: business travel#', 'Scope 3 cat. 7: employee commuting#', 'Scope 3 cat. 8: upstream leased assets#', 'Scope 3 cat. 9: downstream transport#', 'Scope 3 cat. 10: processing of sold products#', 'Scope 3 cat. 11: use of sold products#', 'Scope 3 cat. 12: end-of-life of sold products#', 'Scope 3 cat. 13: downstream leased assets#', 'Scope 3 cat. 14: franchises#', 'Scope 3 cat. 15: investments (financed emissions)#',
      'Gross Scope 3 GHG emissions=', 'Total GHG emissions, location-based=', 'Total GHG emissions, market-based=', 'GHG intensity per net revenue, location-based=', 'GHG intensity per net revenue, market-based=', 'Net revenue used for GHG intensity#', 'Biogenic CO2 emissions#', 'Significant changes to the reporting boundary', 'Emissions by country=', 'Emissions by operating segment=', 'Method for each Scope 3 category', 'Refrigerant losses, kg#e', 'Fleet fuel, litres#e'],
    'S1-6': ['Employees by gender#e', 'Employees by country (50 or more)#', 'Permanent employees by gender#e', 'Temporary employees by gender#e', 'Non-guaranteed-hours employees by gender#e', 'Full-time employees by gender#e', 'Part-time employees by gender#e', 'Employees who left in the year#e', 'Employee turnover rate, %=', 'Method used to count employees', 'Total employees, headcount=', 'Contextual information on the figures'],
    'S1-13': ['Employees in regular performance reviews, %#e', 'Average training hours per employee=', 'Average training hours by gender=', 'Training hours in total#e', 'Performance reviews by gender, %#e', 'Training programmes offered'],
    'G1-2': ['Policy to prevent late payment, notably to SMEs', 'Social and environmental criteria in supplier selection', 'How supplier relationships are managed', 'Supplier engagement programmes', 'Number of suppliers#', 'Supplier spend, £#'],
    'G1-3': ['Procedures to prevent, detect and address corruption', 'Investigators separate from the management chain', 'How outcomes are reported to governance bodies', 'How the policies are communicated', 'Functions most at risk of corruption', 'Staff in at-risk functions trained, %#e', 'Training programmes: nature, scope and depth', 'Board members trained, %#', 'Reason, if no procedures are in place'],
    'G1-4': [null, null, null, 'Convictions for violating anti-corruption laws#', 'Employees dismissed for corruption#', 'Contracts with partners ended for corruption#', 'Public legal cases on corruption'],
    'G1-5': ['Representatives responsible for political engagement', 'Main lobbying topics', 'Political contributions, £#', 'In-kind political contributions, £#', 'Registration in the EU Transparency Register', 'Board members who held public office'],
    'G1-6': ['Average days to pay an invoice#', 'Standard payment terms by supplier category', 'Payments aligned to standard terms, %#', 'Legal proceedings for late payment#', 'Payment practices for SMEs', 'Method used', 'Changes from last year', 'Contextual information']
  };
  var UNIT = { 'E1-5': 'MWh', 'E1-6': 'tCO2e', 'S1-6': 'headcount', 'S1-13': 'hours', 'G1-3': '%', 'G1-4': 'cases' };

  function stdOf(dr) { return /^(GOV|SBM|IRO|BP)/.test(dr) ? 'ESRS 2' : dr.split('-')[0]; }
  function pillarOf(dr) { var s = stdOf(dr); return s === 'ESRS 2' ? 'ESRS 2' : s.charAt(0); }
  function pillar(key) { return PILLARS.filter(function (p) { return p.key === key; })[0]; }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function labelsFor(dr, name, n) {
    var base = SPEC[dr] || (/polic/i.test(name) ? POL : /^Actions/.test(name) ? ACT : /^Targets/.test(name) ? TGT : /^Engaging/.test(name) ? ENG : /^Remediation/.test(name) ? REM :
      stdOf(dr) === 'ESRS 2' || /Transition plan/.test(name) ? NARR.map(function (a) { return name + ': ' + a.toLowerCase(); }) : METRIC.map(function (a) { return name + ': ' + a.charAt(0).toLowerCase() + a.slice(1); }));
    var out = [];
    for (var i = 0; i < n; i++) out.push(base[i] !== undefined ? base[i] : (base[i % base.length] || name) + ' (' + (Math.floor(i / base.length) + 1) + ')');
    return out;
  }

  function typedLabels(d) {
    return labelsFor(d[0], d[1], d[2]).map(function (label, i) {
      var det = DETAIL[d[0] + '_' + pad(i + 1)];
      return det ? det.l + (det.num ? (det.lvl === 'entity' ? '#e' : '#') : '') : label;
    });
  }
  function isNumeric(label) { return /(?:=|#e?)$/.test(label); }
  function typeCounts(codes) {
    var counts = { qualitative: 0, quantitative: 0 };
    D.STDS.forEach(function (std) {
      std.drs.forEach(function (d) {
        if (codes.indexOf(d[0]) >= 0) typedLabels(d).forEach(function (label) {
          counts[isNumeric(label) ? 'quantitative' : 'qualitative']++;
        });
      });
    });
    return counts;
  }

  /* ---------- Catalogue ---------- */
  var CAT = null;
  function catalogue() {
    if (CAT) return CAT;
    CAT = { drs: [], byId: {}, byDr: {} };
    var cfg = Store.get('drCfg', {});
    var hid = Store.get('dmaHidden', []) || [];   /* no longer material after a DMA reopening: the data is kept, the topic is hidden (Excel R86) */
    D.STDS.filter(function (s) { return IN_SCOPE.indexOf(s.code) >= 0 && (s.always || hid.indexOf(s.code) < 0); }).forEach(function (s) {
      s.drs.forEach(function (d) {
        var c = cfg[d[0]] || {};
        if (!s.always && c.scope === false) return;
        var rl = Object.assign(d[3] ? { taken: true, first: 2028, years: parseInt(d[3], 10) } : { taken: false, first: 2028, years: 1 }, c.relief || {});
        var relief = rl.taken && 2028 >= rl.first && 2028 < rl.first + rl.years;
        var dr = { code: d[0], name: d[1], std: s.code, pillar: pillarOf(d[0]), need: d[2], relief: relief, due: c.due ? c.due.replace(/ 20\d\d$/, '') : '28 Feb', dps: [] };
        typedLabels(d).forEach(function (raw, i) {
          var id = d[0] + '_' + pad(i + 1), det = DETAIL[id];
          var calc = /=$/.test(raw), num = isNumeric(raw), lvl = det && det.lvl ? det.lvl : /#e$/.test(raw) ? 'entity' : 'group';
          var dp = { id: id, dr: d[0], i: i, label: raw.replace(/(#e|#|=)$/, ''), num: num, calc: calc, unit: det && det.unit || (num ? (/%/.test(raw) ? '%' : /£/.test(raw) ? '£' : UNIT[d[0]] || 'value') : ''), level: lvl, ents: lvl === 'entity' ? OPS.slice() : ['grp'], detail: !!det, who0: det && det.who };
          dr.dps.push(dp); CAT.byId[id] = dp;
        });
        CAT.drs.push(dr); CAT.byDr[d[0]] = dr;
      });
    });
    return CAT;
  }
  function dr(code) { return catalogue().byDr[code]; }

  /* ---------- Roles ---------- */
  function preparer(code) {
    var x = dr(code), so = Store.get('stdOwners', {}), dro = Store.get('drOwners', {});
    var p = dro[code] || (UNASSIGNED[code] ? '' : so[x.std] || UI.topicDefault(x.std));
    return p === 'To assign' ? '' : p;
  }
  function secApprover(pk) { var s = UI.section && UI.section(pk); return s ? s.approver : ''; }
  /* DR exception first, then the topic's approver (Disclosures), then the section approver (Reporting setup): a later change at any level shows here */
  function approver(code) { var x = dr(code), a = Store.get('drApprovers', {})[code] || (x && Store.get('stdApprovers', {})[x.std]) || secApprover(pillarOf(code)); return a || ''; }
  /* Who answers a datapoint: the person named for it, else the usual owner. Only people allocated to Data collection in Team allocation
     can hold it; if the usual owner is not in the team, the first allocated contributor takes it. */
  function contributor(dp, ent) {
    var o = Store.get('dpOwners', {})[dp.id]; if (o) return o;
    if (UI.isBlank()) return '';
    if (dp.calc) return '';
    var c;
    if (dp.level === 'entity') { var e = D.ENTITIES.filter(function (x) { return x.id === ent; })[0]; c = e ? e.owner : ''; }
    else if (dp.who0) c = dp.who0;
    else if (!dp.num) c = preparer(dp.dr) || GROUP_CONTRIB[dr(dp.dr).std];
    else c = GROUP_CONTRIB[dr(dp.dr).std];
    if (!c) return '';
    var cs = UI.team('collect', 'C'), ps = UI.team('collect', 'P');
    return (cs.indexOf(c) >= 0 || ps.indexOf(c) >= 0) ? c : (cs[0] || '');
  }

  /* ---------- Status per datapoint and entity ---------- */
  function blankNow() {
    if (!(UI.isBlank && UI.isBlank())) return false;
    var sim = Store.get('collectSim', { all: false, owners: {} });
    return !(sim.all || Store.get('dataIn', false));
  }
  /* Dummy data: data collection is always 100%, so nothing is left as not started or in progress */
  function seed(dp, ent) { var r = seed0(dp, ent); return (!(UI.isBlank && UI.isBlank()) && (r === 'draft' || r === 'none')) ? 'submitted' : r; }
  function seed0(dp, ent) {
    var x = dr(dp.dr);
    if (x.relief) return 'relief';
    if (blankNow()) return 'none';
    /* Blank start: every datapoint follows the demo flow, so the dashboard totals match the section status (Parul, 4 Dec 2026).
       Contributors answered all (with the preparer) → preparers submitted (to approve) → section frozen (approved). */
    if (UI.isBlank && UI.isBlank()) return lock(pillarOf(dp.dr)) ? 'approved' : Store.get('dataSubmitted', false) ? 'reviewed' : 'submitted';
    var det = DETAIL[dp.id]; if (det && det.st[ent]) return det.st[ent] === 'draft' ? 'draft' : det.st[ent];
    var gs = Store.get('gapState', {});
    var gaps = D.GAPS.filter(function (g) { return !g.relief && g.dr.split(',')[0].trim() === dp.dr && gs[g.id] !== 'received'; });
    var miss = Math.min(x.need, gaps.reduce(function (a, g) { return a + g.n; }, 0)), answered = x.need - miss;
    // Answered ones first in the list, the missing ones at the end of the disclosure.
    if (dp.i < answered) return hash(dp.id) % 10 < 6 ? 'approved' : (hash(dp.id) % 10 < 8 ? 'reviewed' : 'submitted');
    if (dp.level === 'entity') { var late = gaps.map(function (g) { return g.ent; }); if (late.length && late.indexOf(ent) < 0) return 'submitted'; }
    return (dp.i - answered) % 3 === 0 ? 'draft' : 'none';
  }
  function ns() { return UI.isBlank && UI.isBlank() ? 'B:' : ':'; }
  function wsRows(code) { return Store.get('dpw' + ns() + code, { rows: {}, hist: [] }); }
  function status(dp, ent) {
    var ws = wsRows(dp.dr).rows[dp.id + '|' + ent];
    if (UI.isBlank && UI.isBlank() && !dr(dp.dr).relief && lock(pillarOf(dp.dr))) return 'approved';   /* a frozen section is approved throughout */
    if (ws && ws.st) return ws.st;
    if (ws && (ws.a || (ws.d && ws.d.v))) return 'draft';
    return seed(dp, ent);
  }
  /* Datapoint status across its entities: approved only when every entity is approved. */
  function dpState(dp, entFilter) {
    var ents = entFilter ? dp.ents.filter(function (e) { return e === entFilter; }) : dp.ents;
    var sts = ents.map(function (e) { return status(dp, e); });
    var n = sts.length, c = function (k) { return sts.filter(function (s) { return k.indexOf(s) >= 0; }).length; };
    var key = !n ? 'na' : c(['relief']) === n ? 'relief' : c(['approved']) === n ? 'approved' : c(['returned']) ? 'returned' : c(['submitted', 'reviewed', 'approved']) === n ? 'submitted' : c(['submitted', 'reviewed', 'approved', 'draft', 'ready']) ? 'progress' : 'none';
    return { key: key, n: n, inN: c(['submitted', 'reviewed', 'approved']), appN: c(['approved']), sts: sts, ents: ents };
  }
  function setStatus(dp, ent, patch) {
    var k = 'dpw' + ns() + dp.dr, S = Store.get(k, { rows: {}, hist: [] }), id = dp.id + '|' + ent;
    S.rows[id] = Object.assign({}, S.rows[id] || {}, patch);
    if (patch.st) S.hist.unshift([D.TENANT.today, patch.app || patch.by || '', patch.act || (patch.st === 'approved' ? 'Approved' : patch.st), dp.id, patch.note || '', ent]);
    Store.set(k, S);
  }
  /* FFD v1.8 statuses. "ready" = a contributor has sent it to the preparer (still In progress for the approver). */
  var LABEL = { none: ['', 'Not started'], progress: ['info', 'In progress'], draft: ['info', 'In progress'], ready: ['info', 'With preparer'], submitted: ['warn', 'To approve'], reviewed: ['warn', 'To approve'], returned: ['bad', 'Returned'], approved: ['ok', 'Approved'], relief: ['', 'Can wait (relief)'], na: ['', '—'] };

  /* Section lock (approve and lock, like the DMA). Only an administrator can unlock. */
  function lock(pk) { return Store.get('secLock', {})[pk] || null; }
  function setLock(pk, v) { var L = Store.get('secLock', {}); if (v) L[pk] = v; else delete L[pk]; Store.set('secLock', L); }

  return { PILLARS: PILLARS, OPS: OPS, ROLE_OF: ROLE_OF, IN_SCOPE: IN_SCOPE, catalogue: catalogue, typeCounts: typeCounts, dr: dr, stdOf: stdOf, pillarOf: pillarOf, pillar: pillar,
    preparer: preparer, approver: approver, secApprover: secApprover, contributor: contributor, status: status, dpState: dpState, setStatus: setStatus,
    LABEL: LABEL, lock: lock, setLock: setLock, blankNow: blankNow, hash: hash };
})();
