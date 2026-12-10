/* Master evidence library (Design B): the documents uploaded in every reporting year (7 Dec 2026: Settings = ever-to-date, across all years).
   Used by evidence-b.html (Settings, all years) and audit-b.html (Audit trail, filtered to one reporting year).
   Fields: f file, type, ent entity, per reporting year the document was uploaded for, dps datapoint disclosures it supports, by + on uploader and date,
   appr who approved it, cls classification, hash, hist optional history. Dummy content (Kestrel). */
window.EVLIB = (function () {
  var BASE = [
    { f: 'UKPower_Invoice_Q3_2028_LondonHQ.pdf', type: 'Invoice', ent: 'UK Broking', per: 'FY2028', dps: ['E1-5', 'E1-6'], by: 'Sarah Collins', on: '12 Jan 2029', appr: 'Daniel Moore', cls: 'Internal', hash: '9f2c…a41e',
      hist: [['12 Jan 10:42', 'Uploaded by Sarah Collins; virus scan passed; hash recorded'], ['12 Jan 10:46', 'Linked to E1-5 and E1-6, London HQ'], ['14 Jan 16:05', 'Reviewed and approved by Aisha Khan']] },
    { f: 'REGO_Certificate_2028_LondonHQ.pdf', type: 'Certificate', ent: 'UK Broking', per: 'FY2028', dps: ['E1-6'], by: 'Sarah Collins', on: '12 Jan 2029', appr: 'Daniel Moore', cls: 'Internal', hash: '41aa…07c2' },
    { f: 'Facilities_meter_reads_FY2028.xlsx', type: 'Template upload', ent: 'Group', per: 'FY2028', dps: ['E1-5', 'E1-6'], by: 'Sarah Collins', on: '12 Feb 2029', appr: 'Daniel Moore', cls: 'Confidential', hash: 'c3d0…5b19' },
    { f: 'Workday_headcount_31Dec2028.xlsx', type: 'System extract', ent: 'Group', per: 'FY2028', dps: ['S1-6', 'S1-9', 'S1-16'], by: 'Sarah Collins', on: '8 Jan 2029', appr: 'Daniel Moore', cls: 'Confidential, personal data', hash: '7e19…d2f4' },
    { f: 'Anti-bribery_training_UK_2028.xlsx', type: 'Report', ent: 'UK Broking', per: 'FY2028', dps: ['G1-3'], by: 'Sarah Collins', on: '20 Jan 2029', appr: 'Daniel Moore', cls: 'Internal', hash: '0b77…e810' },
    { f: 'Board_minutes_Sustainability_Nov2028.pdf', type: 'Minutes', ent: 'Group', per: 'FY2028', dps: ['GOV-1', 'GOV-2'], by: 'Sarah Collins', on: '4 Jan 2029', appr: 'Daniel Moore', cls: 'Confidential', hash: '5d31…a9be' },
    { f: 'Fuel_cards_Q3_2028_Iberia.pdf', type: 'Statement', ent: 'Iberia', per: 'FY2028', dps: ['E1-6'], by: 'Aisha Khan', on: '15 Jan 2029', appr: 'Daniel Moore', cls: 'Internal', hash: 'e2f8…3c61' },
    { f: 'NZC_export_FY2028_travel.csv', type: 'System export', ent: 'Group', per: 'FY2028', dps: ['E1-6'], by: 'Aisha Khan', on: '6 Feb 2029', appr: 'Daniel Moore', cls: 'Internal', hash: 'aa04…91d7' },
    { f: 'DMA_FY2028_approved_v3.xlsx', type: 'DMA output', ent: 'Group', per: 'FY2028', dps: ['IRO-1', 'SBM-3'], by: 'Sarah Collins', on: '3 Jan 2029', appr: 'Daniel Moore', cls: 'Confidential', hash: '66b2…f0a3' },
    { f: 'Facilities_meter_reads_FY2027.xlsx', type: 'Template upload', ent: 'Group', per: 'FY2027', dps: ['E1-5', 'E1-6'], by: 'Sarah Collins', on: '14 Feb 2028', appr: 'Daniel Moore', cls: 'Confidential', hash: '19c7…b2e0' },
    { f: 'People_policy_Board_pack_2028.pptx', type: 'Board pack', ent: 'Group', per: 'FY2028', dps: ['S1-1'], by: 'Aisha Khan', on: '20 Jan 2029', appr: 'Daniel Moore', cls: 'Internal', hash: '58ad…7f31' },
    { f: 'Whistleblowing_register_2028.xlsx', type: 'Register', ent: 'Group', per: 'FY2028', dps: ['G1-4'], by: 'Aisha Khan', on: '24 Jan 2029', appr: 'Daniel Moore', cls: 'Confidential', hash: 'a90c…5d12' },
    { f: 'Workday_headcount_31Dec2027.xlsx', type: 'System extract', ent: 'Group', per: 'FY2027', dps: ['S1-6'], by: 'Sarah Collins', on: '9 Jan 2028', appr: 'Daniel Moore', cls: 'Confidential, personal data', hash: '83d5…44af' },
    /* Earlier years: kept in the master library so the all-years view is real. They stay read-only. */
    { f: 'UKPower_Invoice_Q3_2027_LondonHQ.pdf', type: 'Invoice', ent: 'UK Broking', per: 'FY2027', dps: ['E1-5', 'E1-6'], by: 'Sarah Collins', on: '10 Jan 2028', appr: 'Daniel Moore', cls: 'Internal', hash: '4c18…d903' },
    { f: 'REGO_Certificate_2027_LondonHQ.pdf', type: 'Certificate', ent: 'UK Broking', per: 'FY2027', dps: ['E1-6'], by: 'Sarah Collins', on: '10 Jan 2028', appr: 'Daniel Moore', cls: 'Internal', hash: 'b6e2…19a4' },
    { f: 'Board_minutes_Sustainability_Nov2027.pdf', type: 'Minutes', ent: 'Group', per: 'FY2027', dps: ['GOV-1'], by: 'Sarah Collins', on: '5 Jan 2028', appr: 'Daniel Moore', cls: 'Confidential', hash: '27f0…c5b8' },
    { f: 'Whistleblowing_register_2027.xlsx', type: 'Register', ent: 'Group', per: 'FY2027', dps: ['G1-4'], by: 'Aisha Khan', on: '22 Jan 2028', appr: 'Daniel Moore', cls: 'Confidential', hash: 'e0a9…7714' },
    { f: 'Facilities_meter_reads_FY2026.xlsx', type: 'Template upload', ent: 'Group', per: 'FY2026', dps: ['E1-5', 'E1-6'], by: 'Sarah Collins', on: '16 Feb 2027', appr: 'Daniel Moore', cls: 'Confidential', hash: '71d4…02ce' },
    { f: 'Workday_headcount_31Dec2026.xlsx', type: 'System extract', ent: 'Group', per: 'FY2026', dps: ['S1-6'], by: 'Sarah Collins', on: '11 Jan 2027', appr: 'Daniel Moore', cls: 'Confidential, personal data', hash: '3ab8…f651' },
    { f: 'Board_minutes_Sustainability_Nov2026.pdf', type: 'Minutes', ent: 'Group', per: 'FY2026', dps: ['GOV-1'], by: 'Sarah Collins', on: '7 Jan 2027', appr: 'Daniel Moore', cls: 'Confidential', hash: 'd92e…8a03' }
  ];
  var YEARS = ['FY2028', 'FY2027', 'FY2026'];
  function fy(s) { return String(s || ''); }          // FY2028, no space (7 Dec 2026)
  function byName(f) { return BASE.filter(function (e) { return e.f === f; })[0] || null; }
  function forYear(y) { return BASE.filter(function (e) { return e.per === y; }); }
  return { base: BASE, YEARS: YEARS, fy: fy, byName: byName, forYear: forYear };
})();
