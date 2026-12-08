/* Emission factors and imported emission results (Design B, 7 Dec 2026, Flavia and Parul).
   One source for three pages, so the numbers always agree:
   - factors-b.html (Settings): the MASTER library, every factor Circolis offers, not tied to a year.
   - collect-b.html (Data collection, Environmental, "Emission factors used"): the factors used in the reporting year, by imported result.
   - carbon-b.html: only a visualisation; it points here for the source and the factors used.
   Howden's emissions are calculated in Net Zero Cloud and exported. Circolis imports the results and shows which factor was used;
   it does not calculate Howden's activity data in this pilot. Demo values (Kestrel). */
window.EFDATA = (function () {
  /* Factor sets: [id, name, publisher, document, web address, loaded (who, when, file, hash), checks, approved, applies to, count, licence, published] */
  var SETS = [
    ['desnz', 'UK conversion factors 2028', 'UK government (DESNZ)', 'Greenhouse gas reporting: conversion factors 2028, full set (.xlsx)', 'gov.uk, collection “Government conversion factors for company reporting”', ['Aisha Khan', '12 Jul 2028', 'ghg-conversion-factors-2028-full-set.xlsx', 'sha256 3b9e…c71a'], 'Units and completeness passed; 41 changes over 10% reviewed', 'Sarah Collins, 3 Jan 2029', 'FY2028', 402, 'Open Government Licence', 'Jun 2028'],
    ['aib', 'European residual mix 2027', 'Association of Issuing Bodies (AIB)', 'European Residual Mixes 2027 (.pdf, table of country residual mixes), the latest available for FY2028', 'aib-net.org, “European Residual Mix” page', ['Aisha Khan', '20 Jun 2028', 'European-Residual-Mix-2027.pdf', 'sha256 77d0…19be'], 'All 4 EU site countries present', 'Sarah Collins, 3 Jan 2029', 'FY2028', 38, 'Free to use with attribution', 'May 2028'],
    ['seai', 'Ireland grid factor 2028', 'Sustainable Energy Authority of Ireland (SEAI)', 'Conversion factors for Ireland, 2028 edition', 'seai.ie, “Conversion factors” page', ['Aisha Khan', '2 Sep 2028', 'seai-conversion-factors-2028.xlsx', 'sha256 c4a1…0e2f'], 'Matches the published value', 'Sarah Collins, 3 Jan 2029', 'FY2028', 6, 'Open', 'Aug 2028'],
    ['supplier', 'Supplier fuel-mix disclosures 2028', 'Kestrel’s energy suppliers', 'Fuel-mix disclosure letters, one per supplier and site', 'Uploaded by Facilities as evidence', ['Tom Reid', '9 Jan 2029', '3 supplier letters (see Evidence)', 'linked to evidence'], 'Checked against the contract and the REGO certificate', 'Sarah Collins, 9 Jan 2029', 'FY2028', 7, 'Supplier documents', 'Jan 2029'],
    ['ipcc', 'Global warming potentials (AR4)', 'Intergovernmental Panel on Climate Change (IPCC)', 'Fourth Assessment Report, Working Group I, table 2.14 (100-year values), as used by the EU and UK F-gas rules', 'ipcc.ch', ['Circolis content team', '4 Jan 2028', 'ipcc-ar4-gwp100.csv', 'sha256 0f6e…88a3'], 'Matches the DESNZ refrigerant table', 'Sarah Collins, 4 Jan 2028', 'All years until changed', 24, 'Open', '2007']
  ];
  var CYCLE = { desnz: 'Yearly, after the June release', aib: 'Yearly, after the AIB release', seai: 'Yearly', supplier: 'Yearly, with new supplier letters', ipcc: 'When the GWP rules change' };
  var SM = {}; SETS.forEach(function (s) { SM[s[0]] = s; });

  /* The master library (a sample of the sets above). [id, activity, scope, region, value, unit, set, location in the source, data year, datapoints using it, used-by (filled in below), change vs last year]
     Factors with no result against them in the year are in the library but not used. */
  var F = [
    ['EF-DESNZ-ELEC-UK-28', 'Electricity, UK grid average (generation)', 'Scope 2', 'United Kingdom', '0.20705', 'kgCO₂e/kWh', 'desnz', 'Sheet “UK electricity” › row “Electricity: UK” › column kg CO₂e per kWh', '2028', 64, [], '−4.0% vs 2027'],
    ['EF-SUP-RM-UK-28', 'Electricity, residual mix after certified renewables (market-based)', 'Scope 2', 'United Kingdom', '0.41280', 'kgCO₂e/kWh', 'supplier', 'London HQ supplier letter, section “Fuel mix and emissions”, residual figure', '2028', 12, [], '−1.2% vs 2027'],
    ['EF-SEAI-ELEC-IE-28', 'Electricity, Ireland grid average', 'Scope 2', 'Ireland', '0.29610', 'kgCO₂e/kWh', 'seai', 'Table “Electricity” › row “Grid average”', '2028', 12, [], '−6.3% vs 2027'],
    ['EF-AIB-RM-NL-27', 'Electricity, Netherlands residual mix', 'Scope 2', 'Netherlands', '0.48900', 'kgCO₂e/kWh', 'aib', 'Table “Residual mixes 2027” › row “Netherlands” › emissions column', '2027', 8, [], '+2.1% vs the 2026 mix'],
    ['EF-AIB-RM-ES-27', 'Electricity, Spain residual mix', 'Scope 2', 'Spain', '0.38600', 'kgCO₂e/kWh', 'aib', 'Table “Residual mixes 2027” › row “Spain” › emissions column', '2027', 6, [], '+1.4% vs the 2026 mix'],
    ['EF-DESNZ-GAS-28', 'Natural gas (gross calorific value)', 'Scope 1', 'United Kingdom', '0.18296', 'kgCO₂e/kWh', 'desnz', 'Sheet “Fuels” › “Gaseous fuels” › “Natural gas” › kWh (gross CV)', '2028', 72, [], '0.0% vs 2027'],
    ['EF-DESNZ-DSL-28', 'Diesel, average biofuel blend', 'Scope 1', 'United Kingdom', '2.51', 'kgCO₂e/litre', 'desnz', 'Sheet “Fuels” › “Liquid fuels” › “Diesel (average biofuel blend)” › litres', '2028', 18, [], '−0.8% vs 2027'],
    ['EF-DESNZ-PET-28', 'Petrol, average biofuel blend', 'Scope 1', 'United Kingdom', '2.07', 'kgCO₂e/litre', 'desnz', 'Sheet “Fuels” › “Liquid fuels” › “Petrol (average biofuel blend)” › litres', '2028', 0, [], '−0.5% vs 2027'],
    ['EF-IPCC-R410A', 'Refrigerant R-410A', 'GWP', 'Global', '2,088', 'GWP, 100 years', 'ipcc', 'Table 2.14 › R-32 and R-125, blended 50/50 for R-410A', 'All', 3, [], 'No change'],
    ['EF-DESNZ-SUP-28', 'Purchased goods and services, spend-based (UK supply-chain average)', 'Scope 3', 'United Kingdom', '0.2096', 'kgCO₂e/£', 'desnz', 'Sheet “Supply chain” › “All sectors, average” › kg CO₂e per £ spent', '2028', 1, [], '−2.2% vs 2027'],
    ['EF-DESNZ-FLT-LH-28', 'Flight, long-haul, economy, with radiative forcing', 'Scope 3', 'International', '0.14981', 'kgCO₂e/passenger-km', 'desnz', 'Sheet “Business travel – air” › “Long-haul, to/from UK” › “Economy class” › with RF', '2028', 1, [], '−3.1% vs 2027'],
    ['EF-DESNZ-FLT-SH-28', 'Flight, short-haul, economy, with radiative forcing', 'Scope 3', 'International', '0.15298', 'kgCO₂e/passenger-km', 'desnz', 'Sheet “Business travel – air” › “Short-haul, to/from UK” › “Economy class” › with RF', '2028', 1, [], '−2.6% vs 2027'],
    ['EF-DESNZ-FLT-DOM-28', 'Flight, domestic, average passenger, with radiative forcing', 'Scope 3', 'United Kingdom', '0.24587', 'kgCO₂e/passenger-km', 'desnz', 'Sheet “Business travel – air” › “Domestic, to/from UK” › “Average passenger” › with RF', '2028', 0, [], '−1.8% vs 2027'],
    ['EF-DESNZ-HTL-UK-28', 'Hotel stay, UK', 'Scope 3', 'United Kingdom', '10.4', 'kgCO₂e/room-night', 'desnz', 'Sheet “Hotel stay” › row “UK”', '2028', 1, [], '−2.9% vs 2027'],
    ['EF-DESNZ-TAXI-28', 'Taxi, regular', 'Scope 3', 'United Kingdom', '0.14861', 'kgCO₂e/passenger-km', 'desnz', 'Sheet “Business travel – land” › “Taxis” › “Regular taxi”', '2028', 1, [], '−1.1% vs 2027'],
    ['EF-DESNZ-RAIL-28', 'Rail, national', 'Scope 3', 'United Kingdom', '0.03549', 'kgCO₂e/passenger-km', 'desnz', 'Sheet “Business travel – land” › “Rail” › “National rail”', '2028', 1, [], '−1.9% vs 2027'],
    ['EF-DESNZ-TD-28', 'Electricity, UK transmission and distribution losses', 'Scope 3', 'United Kingdom', '0.01879', 'kgCO₂e/kWh', 'desnz', 'Sheet “T&D – UK electricity” › row “Electricity: UK” › column kg CO₂e per kWh', '2028', 0, [], '−3.9% vs 2027'],
    ['EF-DESNZ-WAT-28', 'Water supply', 'Scope 3', 'United Kingdom', '0.1913', 'kgCO₂e/m³', 'desnz', 'Sheet “Water supply” › row “Water supply” › column kg CO₂e per cubic metre', '2028', 0, [], '+0.6% vs 2027']
  ];
  var FM = {}; F.forEach(function (f) { FM[f[0]] = f; });

  /* What Net Zero Cloud exported for the year: one line per emission result, with the factor it used.
     [id, group, result, entity, tCO₂e, factor id, datapoint key]. Totals agree with data.js TRACE: Scope 1 412, Scope 2 location 1,236, market 418, business travel 6,210. */
  var RESULTS = [
    ['r-gas', 'Scope 1', 'Natural gas', 'All entities, 18 sites', 286, 'EF-DESNZ-GAS-28', 's1'],
    ['r-fleet', 'Scope 1', 'Fleet fuel, company cars (diesel)', 'All entities', 118, 'EF-DESNZ-DSL-28', 's1'],
    ['r-ref', 'Scope 1', 'Refrigerant leaks (R-410A)', 'All entities', 8, 'EF-IPCC-R410A', 's1'],
    ['r-s2l', 'Scope 2, location-based', 'Purchased electricity, all sites', 'All entities, 18 sites', 1236, 'EF-DESNZ-ELEC-UK-28', 's2l'],
    ['r-s2m-hq', 'Scope 2, market-based', 'Purchased electricity, London HQ', 'UK Broking', 142, 'EF-SUP-RM-UK-28', 's2m'],
    ['r-s2m-uk', 'Scope 2, market-based', 'Purchased electricity, other UK sites', 'UK Broking, Underwriting', 133, 'EF-DESNZ-ELEC-UK-28', 's2m'],
    ['r-s2m-ie', 'Scope 2, market-based', 'Purchased electricity, Ireland', 'Europe DAC', 88, 'EF-SEAI-ELEC-IE-28', 's2m'],
    ['r-s2m-es', 'Scope 2, market-based', 'Purchased electricity, Spain', 'Iberia', 31, 'EF-AIB-RM-ES-27', 's2m'],
    ['r-s2m-nl', 'Scope 2, market-based', 'Purchased electricity, Netherlands', 'Benelux', 24, 'EF-AIB-RM-NL-27', 's2m'],
    ['r-c1', 'Scope 3', 'Cat. 1 · Purchased goods and services', 'Group', 11760, 'EF-DESNZ-SUP-28', 'c1'],
    ['r-c6-lh', 'Scope 3', 'Cat. 6 · Business travel, flights long-haul', 'Group', 3410, 'EF-DESNZ-FLT-LH-28', 'c6'],
    ['r-c6-sh', 'Scope 3', 'Cat. 6 · Business travel, flights short-haul', 'Group', 1570, 'EF-DESNZ-FLT-SH-28', 'c6'],
    ['r-c6-htl', 'Scope 3', 'Cat. 6 · Business travel, hotel nights', 'Group', 812, 'EF-DESNZ-HTL-UK-28', 'c6'],
    ['r-c6-taxi', 'Scope 3', 'Cat. 6 · Business travel, taxis and car hire', 'Group', 322, 'EF-DESNZ-TAXI-28', 'c6'],
    ['r-c6-rail', 'Scope 3', 'Cat. 6 · Business travel, rail', 'Group', 96, 'EF-DESNZ-RAIL-28', 'c6']
  ];
  /* Datapoint each group of results feeds (E1-6), matched by label in the collection catalogue */
  var DPKEY = { s1: /^Gross Scope 1/, s2l: /^Gross location-based Scope 2/, s2m: /^Gross market-based Scope 2/, c1: /^Scope 3 cat\. 1:/, c6: /^Scope 3 cat\. 6:/ };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-GB'); };
  RESULTS.forEach(function (r) { var f = FM[r[5]]; if (f) f[10].push(r[1] + ' · ' + r[2] + ' · ' + fmt(r[4]) + ' t'); });

  /* The Net Zero Cloud export Circolis imported for the year */
  var IMPORT = { source: 'Net Zero Cloud', file: 'NZC_export_FY2028_emissions.csv', on: '6 Feb 2029', by: 'Aisha Khan', lines: RESULTS.length };
  /* The import the page shows. Example workspace: the export already imported. Blank workspace: none until a preparer uploads one
     (collect-b.html, Environmental > Emission factors used). A new upload replaces the shown file, date and uploader; the 15 result lines are the demo set. */
  var SAMPLE_FILE = IMPORT.file;
  function key() { return window.UI.isNew() ? 'ny:nzcImport' : 'nzcImport'; }   /* a new year starts with no import */
  function current() {
    var U = window.UI, up = U.Store.get(key(), null);
    if (up) return { source: IMPORT.source, file: up.file, on: up.on, by: up.by, lines: RESULTS.length };
    return U.isNew() || U.isBlank() ? null : IMPORT;
  }
  function record(file, by) {
    var on = window.UI.D.TENANT.today, v = { file: file, on: on, by: by, lines: RESULTS.length };
    window.UI.Store.set(key(), v); return current();
  }
  function used() { var s = {}; RESULTS.forEach(function (r) { s[r[5]] = 1; }); return Object.keys(s); }
  function masterCount() { return SETS.reduce(function (a, s) { return a + s[9]; }, 0); }

  return { SETS: SETS, SM: SM, CYCLE: CYCLE, F: F, FM: FM, RESULTS: RESULTS, DPKEY: DPKEY, IMPORT: IMPORT, SAMPLE_FILE: SAMPLE_FILE, current: current, record: record, used: used, masterCount: masterCount, fmt: fmt };
})();
