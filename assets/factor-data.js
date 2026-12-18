/* Emission factor sets and factors, in one place (Dec 2026). Circolis loads and approves every published set in its own
   console (Excel R181; Figma #682, #590); the customer reads them in Emission factors and in Data collection. Demo values.
   SETS: [id, name, publisher, document, web address, loaded (who, when, file, fingerprint), checks, approved, applies to, count, licence, published]
   Published and applies-to are separate (Flavia, 25 Nov): a residual mix for one year is published the next.
   F: [id, activity, scope, region, value, unit, set, location in the source, data year, used-by count, used-by list, change vs last year] */
window.FACTORS = (function () {
  var SETS = [
    ['desnz', 'UK conversion factors 2028', 'UK government (DESNZ)', 'Greenhouse gas reporting: conversion factors 2028, full set (.xlsx)', 'gov.uk, collection “Government conversion factors for company reporting”', ['Circolis content team', '12 Jul 2028', 'ghg-conversion-factors-2028-full-set.xlsx', 'sha256 3b9e…c71a'], 'Units and completeness passed; 41 changes over 10% reviewed', 'Priya Raman (Circolis), 18 Sep 2028', 'FY2028', 402, 'Open Government Licence', 'Jun 2028'],
    ['aib', 'European residual mix 2027', 'Association of Issuing Bodies (AIB)', 'European Residual Mixes 2027 (.pdf, table of country residual mixes), the latest available for FY2028', 'aib-net.org, “European Residual Mix” page', ['Circolis content team', '20 Jun 2028', 'European-Residual-Mix-2027.pdf', 'sha256 77d0…19be'], 'All 4 EU site countries present', 'Priya Raman (Circolis), 18 Sep 2028', 'FY2028', 38, 'Free to use with attribution', 'May 2028'],
    ['seai', 'Ireland grid factor 2028', 'Sustainable Energy Authority of Ireland (SEAI)', 'Conversion factors for Ireland, 2028 edition', 'seai.ie, “Conversion factors” page', ['Circolis content team', '2 Sep 2028', 'seai-conversion-factors-2028.xlsx', 'sha256 c4a1…0e2f'], 'Matches the published value', 'Priya Raman (Circolis), 18 Sep 2028', 'FY2028', 6, 'Open', 'Aug 2028'],
    ['supplier', 'Supplier fuel-mix disclosures 2028', 'Kestrel’s energy suppliers', 'Fuel-mix disclosure letters, one per supplier and site', 'Uploaded by Facilities as evidence', ['Sarah Collins', '9 Jan 2029', '3 supplier letters (see Evidence)', 'linked to evidence'], 'Checked against the contract and the REGO certificate', 'Daniel Moore, 10 Jan 2029', 'FY2028', 7, 'Supplier documents', 'Jan 2029'],
    ['ipcc', 'Global warming potentials (AR4)', 'Intergovernmental Panel on Climate Change (IPCC)', 'Fourth Assessment Report, Working Group I, table 2.14 (100-year values), as used by the EU and UK F-gas rules', 'ipcc.ch', ['Circolis content team', '4 Jan 2028', 'ipcc-ar4-gwp100.csv', 'sha256 0f6e…88a3'], 'Matches the DESNZ refrigerant table', 'Priya Raman (Circolis), 6 Jan 2028', 'All years until changed', 24, 'Open', '2007']
  ];
  var F = [
    ['EF-DESNZ-ELEC-UK-28', 'Electricity, UK grid average (generation)', 'Scope 2', 'United Kingdom', '0.20705', 'kgCO₂e/kWh', 'desnz', 'Sheet “UK electricity” › row “Electricity: UK” › column kg CO₂e per kWh', '2028', 64, ['Scope 2 location-based · 1,236 t', 'SECR UK energy and carbon', '11 UK sites'], '−4.0% vs 2027'],
    ['EF-SUP-RM-UK-28', 'Electricity, residual mix after certified renewables (market-based)', 'Scope 2', 'United Kingdom', '0.41280', 'kgCO₂e/kWh', 'supplier', 'London HQ supplier letter, section “Fuel mix and emissions”, residual figure', '2028', 12, ['Scope 2 market-based · 418 t', 'London HQ calculation · 142 t'], '−1.2% vs 2027'],
    ['EF-SEAI-ELEC-IE-28', 'Electricity, Ireland grid average', 'Scope 2', 'Ireland', '0.29610', 'kgCO₂e/kWh', 'seai', 'Table “Electricity” › row “Grid average”', '2028', 12, ['Kestrel Europe DAC Scope 2 · 88 t'], '−6.3% vs 2027'],
    ['EF-AIB-RM-NL-27', 'Electricity, Netherlands residual mix', 'Scope 2', 'Netherlands', '0.48900', 'kgCO₂e/kWh', 'aib', 'Table “Residual mixes 2027” › row “Netherlands” › emissions column', '2027', 8, ['Kestrel Benelux BV Scope 2 market-based · 24 t'], '+2.1% vs the 2026 mix'],
    ['EF-DESNZ-GAS-28', 'Natural gas (gross calorific value)', 'Scope 1', 'United Kingdom', '0.18296', 'kgCO₂e/kWh', 'desnz', 'Sheet “Fuels” › “Gaseous fuels” › “Natural gas” › kWh (gross CV)', '2028', 72, ['Scope 1 · 412 t (gas 286 t)', 'Manchester gas check'], '0.0% vs 2027'],
    ['EF-DESNZ-DSL-28', 'Diesel, average biofuel blend', 'Scope 1', 'United Kingdom', '2.51', 'kgCO₂e/litre', 'desnz', 'Sheet “Fuels” › “Liquid fuels” › “Diesel (average biofuel blend)” › litres', '2028', 18, ['Fleet fuel · 118 t', 'Iberia proxy Q4'], '−0.8% vs 2027'],
    ['EF-DESNZ-FLT-LH-28', 'Flight, long-haul, economy, with radiative forcing', 'Scope 3', 'International', '0.14981', 'kgCO₂e/passenger-km', 'desnz', 'Sheet “Business travel – air” › “Long-haul, to/from UK” › “Economy class” › with RF', '2028', 1, ['Business travel · 6,210 t'], '−3.1% vs 2027'],
    ['EF-DESNZ-HTL-UK-28', 'Hotel stay, UK', 'Scope 3', 'United Kingdom', '10.4', 'kgCO₂e/room-night', 'desnz', 'Sheet “Hotel stay” › row “UK”', '2028', 1, ['Business travel · 6,210 t'], '−2.9% vs 2027'],
    ['EF-IPCC-R410A', 'Refrigerant R-410A', 'GWP', 'Global', '2,088', 'GWP, 100 years', 'ipcc', 'Table 2.14 › R-32 and R-125, blended 50/50 for R-410A', 'All', 3, ['Refrigerant leaks · 8 t'], 'No change']
  ];

  /* The yearly UK update, as Circolis checks it: [factor, this year, next year, change] */
  var NEXT = { name: 'UK conversion factors 2029', fy: 'FY2029', from: '1 Jan 2029', count: 409, changed: 41, used: 6, rows: [
    ['Electricity, UK grid', '0.20705', '0.19173', '−7.4%'], ['Natural gas', '0.18296', '0.18290', '0.0%'], ['Diesel', '2.51', '2.49', '−0.8%'],
    ['Flight, long-haul', '0.14981', '0.14512', '−3.1%'], ['Rail, national', '0.03549', '0.03390', '−4.5%'], ['Hotel stay, UK', '10.4', '10.1', '−2.9%']
  ] };
  var SM = {}; SETS.forEach(function (s) { SM[s[0]] = s; });
  return { SETS: SETS, F: F, NEXT: NEXT, set: function (id) { return SM[id]; } };
})();
