/* In-browser evidence viewer (FFD v1.8: "in-browser viewing of PDF, PowerPoint and Excel files").
   Office files are converted to PDF on upload for viewing; the original is kept. This prototype draws a mock page,
   slide or sheet and highlights the place a datapoint cites. Used by audit.html and evidence.html.
   window.DocView.open(fileName, { cite: { dp, ent }, back: { label, fn } }). Dummy content (Kestrel). */
window.DocView = (function () {
  var UI = window.UI, esc = UI.esc, icon = UI.icon;

  /* ---------- Documents. kind follows the file extension. cites: where each datapoint's value sits
     (p = page, slide or sheet index; l = line; b = bullet; r, c = row and column of the sheet body). ---------- */
  var DOCS = {
    'UKPower_Invoice_Q3_2028_LondonHQ.pdf': { type: 'Invoice', by: 'Tom Reid', on: '12 Jan 2029', hash: '9f2c…a41e', acc: '#2c6aa8',
      pages: [
        { org: 'UK Power Retail Ltd', title: 'Electricity invoice', meta: [['Invoice', 'UKP-2028-118842'], ['Period', '1 Jul to 30 Sep 2028'], ['Site', 'Kestrel UK Broking · London HQ'], ['Meter', '12 3456 7890 123']],
          lines: [['Day units', '280,550 kWh'], ['Night units (actual read)', '3,450 kWh'], ['Electricity consumed', '284,000 kWh'], ['Unit rate', '£0.241 per kWh'], ['Standing charge, 92 days', '£165.60'], ['Climate Change Levy', '£2,201.00'], ['Total due', '£70,810.60']],
          fine: 'Dummy invoice for the Circolis prototype. Payment due 30 days from issue.' },
        { org: 'UK Power Retail Ltd', title: 'Meter reads', meta: [['Meter', '12 3456 7890 123'], ['Read type', 'Actual, both registers']],
          lines: [['Day register, 30 Jun 2028', '1,204,118'], ['Day register, 30 Sep 2028', '1,484,668'], ['Night register, 30 Jun 2028', '88,212'], ['Night register, 30 Sep 2028', '91,662'], ['Night units', '3,450 kWh']],
          fine: 'Page 2 of 2.' }
      ],
      cites: [{ dp: 'E1-5_01', ent: 'ukb', p: 0, l: 2 }, { dp: 'E1-6_04', ent: 'ukb', p: 0, l: 2 }],
      links: [['E1-5_01', 'ukb', 'Q3 London HQ: 284,000 kWh'], ['E1-6_04', 'ukb', 'Feeds London HQ Scope 2: 142.0 t']] },
    'REGO_Certificate_2028_LondonHQ.pdf': { type: 'Certificate', by: 'Tom Reid', on: '12 Jan 2029', hash: '41aa…07c2', acc: '#2f7a52',
      pages: [{ org: 'Renewable Energy Guarantees of Origin', title: 'Certificate of retirement', meta: [['Certificate', 'RG-2028-55183'], ['Holder', 'Kestrel UK Broking Ltd'], ['Site', 'London HQ']],
        lines: [['Technology', 'Onshore wind, Scotland'], ['Generation period', 'Jan to Dec 2028'], ['Volume retired', '940,000 kWh'], ['Retired on', '9 Jan 2029']], fine: 'Dummy certificate for the Circolis prototype.' }],
      cites: [{ dp: 'E1-5_03', ent: 'grp', p: 0, l: 2 }, { dp: 'E1-6_04', ent: 'ukb', p: 0, l: 2 }],
      links: [['E1-5_03', 'grp', 'Renewable-backed: 940,000 kWh'], ['E1-6_04', 'ukb', 'Counts as zero in Scope 2 market-based']] },
    'Facilities_meter_reads_FY2028.xlsx': { type: 'Template upload', by: 'Tom Reid', on: '12 Feb 2029', hash: 'c3d0…5b19', acc: '#2f7a52',
      sheets: [
        { name: 'Electricity', head: ['Entity', 'Site', 'Meter', 'Q1 kWh', 'Q2 kWh', 'Q3 kWh', 'Q4 kWh', 'Total kWh'], hd: [4, 7],
          rows: [['UK Broking', 'London HQ', '12 3456 7890 123', '352,000', '298,000', '284,000', '350,000', '1,284,000'],
            ['UK Broking', 'Manchester', '12 4410 2231 908', '98,400', '84,100', '79,600', '101,300', '363,400'],
            ['UK Broking', 'Birmingham', '12 7720 1185 334', '41,200', '36,900', '10,300', '40,800', '129,200'],
            ['UK Broking', '6 other sites', 'various', '96,000', '88,000', '84,000', '96,000', '364,000'],
            ['UK Broking', 'Total', '', '587,600', '507,000', '457,900', '588,100', '2,140,600'],
            ['Underwriting', 'Lime Street', '12 9001 4471 210', '86,400', '70,100', '68,300', '77,100', '301,900'],
            ['Underwriting', 'Chelmsford', '12 6604 8823 517', '31,800', '26,300', '23,800', '29,000', '110,900'],
            ['Underwriting', 'Total', '', '118,200', '96,400', '92,100', '106,100', '412,800']] },
        { name: 'Gas', head: ['Entity', 'Site', 'Meter', 'Q1 kWh', 'Q2 kWh', 'Q3 kWh', 'Q4 kWh', 'Total kWh'], hd: [2],
          rows: [['UK Broking', 'London HQ', 'G-55 201 774', '212,000', '96,400', '41,800', '188,300', '538,500'], ['UK Broking', 'Manchester', 'G-55 871 002', '88,100', '39,000', '17,200', '79,900', '224,200'], ['UK Broking', 'Total', '', '300,100', '135,400', '59,000', '268,200', '762,700']] }
      ],
      cites: [{ dp: 'E1-5_01', ent: 'ukb', p: 0, r: 4, c: 7 }, { dp: 'E1-5_01', ent: 'ukw', p: 0, r: 7, c: 7 }, { dp: 'E1-6_01', ent: 'ukb', p: 1, r: 2, c: 7 }],
      links: [['E1-5_01', 'ukb', 'UK Broking total: 2,140,600 kWh'], ['E1-5_01', 'ukw', 'Underwriting total: 412,800 kWh'], ['E1-6_01', 'ukb', 'Gas reads behind Scope 1'], ['E1-6_04', 'ukb', 'London HQ Q1, Q2, Q4']] },
    'ESB_Networks_statement_2028.pdf': { type: 'Statement', by: 'Niamh Byrne', on: '9 Feb 2029', hash: '2b81…c04d', acc: '#2f7f9a',
      pages: [{ org: 'ESB Networks', title: 'Annual electricity statement 2028', meta: [['Customer', 'Kestrel Europe DAC'], ['Period', '1 Jan to 31 Dec 2028']],
        lines: [['Harcourt Street (Jan to Mar, previous office)', '96,300 kWh'], ['Grand Canal Dock (Apr to Dec)', '305,600 kWh'], ['Total consumed', '401,900 kWh']], fine: 'Dummy statement for the Circolis prototype.' }],
      cites: [{ dp: 'E1-5_01', ent: 'ie', p: 0, l: 2 }], links: [['E1-5_01', 'ie', 'Europe DAC: 401,900 kWh']] },
    'Iberdrola_Factura_Q4_2028.pdf': { type: 'Invoice', by: 'Marta López', on: '10 Feb 2029', hash: '7c55…e9a0', acc: '#b2512f',
      pages: [{ org: 'Iberdrola Clientes', title: 'Factura de electricidad', meta: [['Cliente', 'Kestrel Iberia SL'], ['Periodo', '1 oct a 31 dic 2028'], ['CUPS', 'ES0021 0000 1188 4421 KD']],
        lines: [['Energía consumida (oct a dic)', '31,200 kWh'], ['Término de potencia', '€412.80'], ['Impuesto eléctrico', '€228.90'], ['Total factura', '€6,014.20']], fine: 'Factura ficticia para el prototipo.' }],
      cites: [{ dp: 'E1-5_01', ent: 'es', p: 0, l: 0 }], links: [['E1-5_01', 'es', 'Iberia Q4: 31,200 kWh']] },
    'Eneco_Meter_Statement_Q4_2028.pdf': { type: 'Meter statement', by: 'Niamh Byrne', on: '9 Feb 2029', hash: 'd41f…0c9a', acc: '#6a4fb8',
      pages: [{ org: 'Eneco', title: 'Meterstanden 2028', meta: [['Klant', 'Kestrel Benelux BV'], ['Locatie', 'Rotterdam, Wilhelminakade']],
        lines: [['Q1', '71,200 kWh'], ['Q2', '58,900 kWh'], ['Q3', '54,300 kWh'], ['Q4', '69,600 kWh'], ['Totaal verbruik 2028', '254,000 kWh']], fine: 'Fictief overzicht voor het prototype.' }],
      cites: [{ dp: 'E1-5_01', ent: 'nl', p: 0, l: 4 }], links: [['E1-5_01', 'nl', 'Benelux: 254,000 kWh']] },
    'Eneco_Gas_Statement_FY2028.pdf': { type: 'Statement', by: 'Niamh Byrne', on: '10 Feb 2029', hash: '3e07…11b8', acc: '#6a4fb8',
      pages: [{ org: 'Eneco', title: 'Gasverbruik 2028', meta: [['Klant', 'Kestrel Benelux BV'], ['Periode', '1 jan tot 31 dec 2028']],
        lines: [['Gasverbruik', '5,410 m³'], ['Calorische waarde (gemiddeld)', '35.17 MJ/m³'], ['Energie', '57,600 kWh']], fine: 'Fictief overzicht voor het prototype.' }],
      cites: [{ dp: 'E1-5_02', ent: 'nl', p: 0, l: 0 }], links: [['E1-5_02', 'nl', 'Benelux gas: 5,410 m³ = 57,600 kWh']] },
    'Fuel_cards_Q3_2028_Iberia.pdf': { type: 'Statement', by: 'Marta López', on: '15 Jan 2029', hash: 'e2f8…3c61', acc: '#9a6200',
      pages: [{ org: 'Solred fuel cards', title: 'Statement, Q1 to Q3 2028', meta: [['Account', 'Kestrel Iberia SL · 6 cards']],
        lines: [['Diesel, Q1', '4,310 litres'], ['Diesel, Q2', '4,120 litres'], ['Diesel, Q3', '4,190 litres'], ['Diesel, Q1 to Q3', '12,620 litres']], fine: 'Dummy statement for the Circolis prototype.' }],
      cites: [{ dp: 'E1-6_01', ent: 'es', p: 0, l: 3 }], links: [['E1-6_01', 'es', 'Iberia fleet fuel, Q1 to Q3']] },
    'People_policy_Board_pack_2028.pptx': { type: 'Board pack', by: 'Grace Lee', on: '20 Jan 2029', hash: '58ad…7f31', acc: '#b2512f',
      slides: [
        { t: 'People policy framework 2028', s: 'People Committee · 14 Nov 2028' },
        { t: 'Policies in scope', b: ['Code of conduct', 'Equal opportunities and dignity at work', 'Health, safety and wellbeing', 'Flexible and hybrid working'] },
        { t: 'Coverage and accountability', b: ['Applies to all employees in the 6 entities', 'Owner: Chief People Officer; reviewed every year by the People Committee', 'Shared at onboarding and on the intranet; Iberia in Spanish'] },
        { t: 'Policy training completed', bars: [['UK Broking', 96], ['Underwriting', 93], ['Europe DAC', 91], ['Iberia', 84], ['Benelux', 89]] }
      ],
      cites: [{ dp: 'S1-1_02', ent: 'grp', p: 2, b: 1 }], links: [['S1-1_02', 'grp', 'Coverage, accountability, communication']] },
    'Whistleblowing_register_2028.xlsx': { type: 'Register', by: 'Owen Hughes', on: '24 Jan 2029', hash: 'a90c…5d12', acc: '#6a4fb8',
      sheets: [{ name: 'Register 2028', head: ['Ref', 'Received', 'Entity', 'Category', 'Status', 'Confirmed corruption'], hd: [6],
        rows: [['WB-01', '14 Feb 2028', 'UK Broking', 'Expenses', 'Closed, unfounded', 'No'], ['WB-02', '2 May 2028', 'Iberia', 'Gifts and hospitality', 'Closed, policy breach', 'No'], ['WB-03', '19 Jun 2028', 'Group', 'HR grievance', 'Closed, not corruption', 'No'],
          ['WB-04', '8 Sep 2028', 'Benelux', 'Supplier selection', 'Closed, unfounded', 'No'], ['WB-05', '30 Oct 2028', 'UK Broking', 'Conflict of interest', 'Under legal review', 'Pending'], ['WB-06', '11 Dec 2028', 'Europe DAC', 'Data handling', 'Closed, not corruption', 'No'],
          ['', '', '', '', 'Confirmed cases', '0']] }],
      cites: [{ dp: 'G1-4_01', ent: 'grp', p: 0, r: 6, c: 5 }], links: [['G1-4_01', 'grp', 'Confirmed cases: 0 (1 pending)']] },
    'Workday_headcount_31Dec2028.xlsx': { type: 'System extract', by: 'Priya Shah', on: '8 Jan 2029', hash: '7e19…d2f4', acc: '#2c6aa8',
      sheets: [{ name: 'Headcount', head: ['Entity', 'Women', 'Men', 'Other or not disclosed', 'Total'], hd: [6],
        rows: [['Group', '402', '371', '6', '779'], ['UK Broking', '1,288', '1,194', '11', '2,493'], ['Underwriting', '311', '342', '3', '656'], ['Europe DAC', '298', '276', '4', '578'], ['Iberia', '231', '207', '2', '440'], ['Benelux', '238', '226', '2', '466'], ['Total', '2,768', '2,616', '28', '5,412']] }],
      cites: [{ dp: 'S1-6_11', ent: 'grp', p: 0, r: 6, c: 4 }], links: [['S1-6_11', 'grp', 'Total headcount: 5,412'], ['S1-6_01', 'grp', 'Employees by gender']] },
    'Board_minutes_Sustainability_Nov2028.pdf': { type: 'Minutes', by: 'Leah Grant', on: '4 Jan 2029', hash: '5d31…a9be', acc: '#8a6a2c',
      pages: [{ org: 'Kestrel Insurance Group Ltd', title: 'Board minutes, 21 Nov 2028 (extract)', meta: [['Item', '7. Sustainability']],
        lines: [['7.1', 'Received the FY2028 double materiality results'], ['7.2', 'Sustainability committee to meet quarterly'], ['7.3', 'CFO accountable for CSRD reporting'], ['7.4', 'Approved the people policy framework']], fine: 'Dummy minutes for the Circolis prototype.' }],
      cites: [{ dp: 'GOV-1_06', ent: 'grp', p: 0, l: 2 }], links: [['GOV-1_06', 'grp', 'Roles overseeing IROs'], ['S1-1_04', 'grp', 'Policy approval date']] }
  };

  function ext(f) { var m = /\.([a-z0-9]+)$/i.exec(f || ''); return m ? m[1].toLowerCase() : ''; }
  function kind(f) { var e = ext(f); return e === 'ppt' || e === 'pptx' ? 'pptx' : (e === 'xls' || e === 'xlsx' || e === 'csv') ? 'xlsx' : 'pdf'; }
  function label(f) { return { pdf: 'PDF', pptx: 'PowerPoint', xlsx: /\.csv$/i.test(f) ? 'CSV' : 'Excel' }[kind(f)]; }
  function chip(f) { var k = kind(f); return '<span class="dv-type t-' + k + '">' + { pdf: 'PDF', pptx: 'PPT', xlsx: /\.csv$/i.test(f) ? 'CSV' : 'XLS' }[k] + '</span>'; }
  /* Unknown files: a plain page, sheet or slide set built from the name, so every file opens. */
  function generic(f, o) {
    var k = kind(f), nm = f.replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ');
    var m = { type: o && o.type || label(f), by: o && o.by || '', on: o && o.on || '', hash: o && o.hash || '', acc: '#44525c', cites: [], links: [], generic: true };
    if (k === 'pptx') m.slides = [{ t: nm, s: 'FY2028' }, { t: 'Summary', b: ['Key points for the reporting year', 'Owner and approval', 'Next review'] }];
    else if (k === 'xlsx') m.sheets = [{ name: 'Sheet1', head: ['Item', 'Entity', 'Period', 'Value'], rows: [['Line 1', 'Group', 'FY2028', '1,240'], ['Line 2', 'Group', 'FY2028', '860'], ['Line 3', 'Group', 'FY2028', '312'], ['Total', '', '', '2,412']], hd: [3] }];
    else m.pages = [{ org: o && o.org || 'Source document', title: nm, meta: [['Period', 'FY2028']], lines: [['Summary', 'See the original'], ['Prepared by', o && o.by || '—']], fine: 'Shown from the stored copy.' }];
    return m;
  }
  function meta(f, o) { return DOCS[f] || generic(f, o); }
  function parts(m) { return m.pages || m.slides || m.sheets || []; }
  function entShort(e) { if (e === 'grp') return 'Group'; var x = UI.D.ENTITIES.filter(function (y) { return y.id === e; })[0]; return x ? x.short : e; }
  function col(c) { return String.fromCharCode(65 + c); }

  /* ---------- Styles (page-independent, injected once) ---------- */
  function css() {
    if (document.getElementById('dv-css')) return;
    var s = document.createElement('style'); s.id = 'dv-css';
    s.textContent =
      '.dv-type{display:inline-grid;place-items:center;min-width:30px;height:18px;padding:0 5px;border-radius:4px;font:700 9.5px/1 var(--font);letter-spacing:.06em;color:#fff;flex:none}' +
      '.dv-type.t-pdf{background:#b2412f}.dv-type.t-pptx{background:#c0612b}.dv-type.t-xlsx{background:#2f7a52}' +
      '.dv{display:grid;gap:10px}' +
      '.dv-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;color:var(--muted)}.dv-bar .grow{flex:1;min-width:0}' +
      '.dv-bar .pg{font-variant-numeric:tabular-nums;color:var(--ink-strong);font-weight:600;min-width:64px;text-align:center}' +
      '.dv-stage{background:color-mix(in srgb,var(--neutral-soft) 75%,var(--surface-2));border:1px solid var(--line);border-radius:12px;padding:18px;height:min(50vh,440px);overflow:auto;display:grid;justify-items:center;align-content:start}' +
      '.dv-stage.sheet{justify-items:stretch;padding:12px;align-content:start;gap:0}' +
      '.dv-page{width:min(100%,460px);background:#fff;color:#1d2420;border-radius:3px;box-shadow:0 1px 2px rgba(0,0,0,.07),0 10px 26px rgba(40,34,20,.12);padding:26px 28px 22px;font-size:11.5px;line-height:1.5;animation:dv-in .35s var(--ease) both}' +
      '.dv-page header{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:2px solid var(--dv-acc);padding-bottom:10px;margin-bottom:12px}' +
      '.dv-page .org{font-weight:700;font-size:12.5px;color:var(--dv-acc)}.dv-page .logo{width:26px;height:26px;border-radius:6px;background:var(--dv-acc);opacity:.85}' +
      '.dv-page h5{font:600 15px/1.25 var(--serif);margin:0 0 8px;color:#111}' +
      '.dv-page table{width:100%;border-collapse:collapse;margin-top:6px}.dv-page td{padding:5px 6px;border-bottom:1px solid #eceeea}.dv-page td:last-child{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}' +
      '.dv-page .meta td{border:0;padding:1px 6px;color:#5b625e}.dv-page .meta td:last-child{color:#1d2420}' +
      '.dv-page .fine{margin-top:16px;color:#8a8f8c;font-size:10px}' +
      '.dv-page tr.dv-cite td{background:#fff1bf;box-shadow:inset 0 2px 0 #e0b100,inset 0 -2px 0 #e0b100;font-weight:700}' +
      '.dv-page tr.dv-cite td:first-child{box-shadow:inset 2px 2px 0 #e0b100,inset 0 -2px 0 #e0b100}.dv-page tr.dv-cite td:last-child{box-shadow:inset -2px 2px 0 #e0b100,inset 0 -2px 0 #e0b100}' +
      '.dv-flag{display:inline-block;margin-left:6px;font:600 9.5px/16px var(--font);color:#6d5200;background:#ffe58a;border-radius:4px;padding:0 5px;vertical-align:1px;animation:dv-pop .45s var(--spring) .25s both}' +
      '.dv-slide{position:relative;width:100%;max-width:680px;aspect-ratio:16/9;background:#fff;color:#1d2420;border-radius:6px;box-shadow:0 1px 2px rgba(0,0,0,.07),0 10px 26px rgba(40,34,20,.12);overflow:hidden;padding:5.5% 7% 5% 8.5%;display:grid;align-content:start;gap:14px}' +
      '.dv-slide::before{content:"";position:absolute;left:0;top:0;bottom:0;width:9px;background:var(--dv-acc)}' +
      '.dv-slide h5{font:600 clamp(16px,2.4vw,23px)/1.2 var(--serif);margin:0;color:#111}.dv-slide .s{font-size:13px;color:#6b726e}' +
      '.dv-slide.title{align-content:center}.dv-slide.title h5{font-size:clamp(20px,3vw,30px)}' +
      '.dv-slide ul{margin:0;padding-left:1.1em;display:grid;gap:9px;font-size:13.5px}.dv-slide li.dv-cite{background:#fff1bf;box-shadow:0 0 0 2px #e0b100;border-radius:4px;padding:2px 6px;margin-left:-6px;font-weight:600}' +
      '.dv-slide .sno{position:absolute;right:14px;bottom:10px;font-size:10.5px;color:#8a8f8c}' +
      '.dv-bars{display:grid;gap:7px;font-size:12px}.dv-bars div{display:grid;grid-template-columns:96px 1fr 34px;gap:8px;align-items:center}.dv-bars i{display:block;height:12px;border-radius:3px;background:var(--dv-acc);transform-origin:left;animation:grow .8s var(--ease) both}.dv-bars b{font-weight:600;text-align:right}' +
      '.dv-slide.in-r{animation:dv-sr .38s var(--ease) both}.dv-slide.in-l{animation:dv-sl .38s var(--ease) both}' +
      '.dv-dots{display:flex;gap:6px;justify-content:center}.dv-dots button{width:22px;height:5px;border-radius:3px;border:0;background:var(--line-strong);cursor:pointer;padding:0;transition:background .2s,width .2s}.dv-dots button[aria-current="true"]{background:var(--brand);width:34px}' +
      '.dv-fx{display:flex;border:1px solid var(--line);border-radius:7px 7px 0 0;background:var(--surface);font-size:12px;overflow:hidden}.dv-fx b{padding:5px 10px;border-right:1px solid var(--line);background:var(--surface-2);font-family:var(--mono);min-width:58px;text-align:center}.dv-fx span{padding:5px 10px;font-family:var(--mono);color:var(--ink-strong)}' +
      '.dv-grid-wrap{overflow:auto;background:#fff;border:1px solid #d9dcd8;border-top:0;max-height:calc(min(50vh,440px) - 90px)}' +
      '.dv-grid{border-collapse:separate;border-spacing:0;font-size:11.5px;color:#1d2420;min-width:100%}' +
      '.dv-grid th{background:#f1f3f1;color:#5b625e;font-weight:500;border-right:1px solid #dfe2de;border-bottom:1px solid #dfe2de;padding:3px 8px;position:sticky;top:0;z-index:1}' +
      '.dv-grid th.rn,.dv-grid td.rn{position:sticky;left:0;width:30px;text-align:center;background:#f1f3f1;color:#5b625e;z-index:2}' +
      '.dv-grid td{border-right:1px solid #eceeea;border-bottom:1px solid #eceeea;padding:4px 8px;white-space:nowrap}.dv-grid td.n{text-align:right;font-variant-numeric:tabular-nums}' +
      '.dv-grid tr.hd td{font-weight:700;background:#f7f8f6}.dv-grid tr.hdr td{font-weight:600;background:#fafbf9;color:#3b423e}' +
      '.dv-grid .on{background:#dcefe2 !important;color:#1f4a2f !important;font-weight:700}' +
      '.dv-grid td.dv-cite{background:#fff1bf !important;box-shadow:inset 0 0 0 2px #1f7a4a;font-weight:700;animation:dv-pop .45s var(--spring) .2s both}' +
      '.dv-sheets{display:flex;gap:2px;padding-left:30px}.dv-sheets button{font:inherit;font-size:11.5px;border:1px solid var(--line);border-top:0;background:var(--surface-2);padding:3px 12px;border-radius:0 0 6px 6px;cursor:pointer;color:var(--muted)}.dv-sheets button[aria-pressed="true"]{background:#fff;color:var(--ink-strong);font-weight:600}' +
      '.dv-cites{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px;color:var(--muted)}.dv-cites a{text-decoration:none}.dv-cites .on{box-shadow:0 0 0 1.5px var(--brand)}' +
      '.dv-note{font-size:11.5px;color:var(--muted);display:flex;gap:6px;align-items:center}.dv-note .ic{width:14px;height:14px}' +
      '@keyframes dv-in{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}' +
      '@keyframes dv-sr{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:none}}@keyframes dv-sl{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}' +
      '@keyframes dv-pop{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}' +
      '@media (prefers-reduced-motion:reduce){.dv-page,.dv-slide,.dv-flag,.dv-grid td.dv-cite,.dv-bars i{animation:none !important}}';
    document.head.appendChild(s);
  }

  /* ---------- Drawing ---------- */
  function citeFor(m, want) {
    var cs = m.cites || [];
    if (want) { var hit = cs.filter(function (c) { return c.dp === want.dp && (!want.ent || c.ent === want.ent); })[0] || cs.filter(function (c) { return c.dp === want.dp; })[0]; if (hit) return hit; }
    return want ? null : cs[0] || null;
  }
  function flag(c) { return '<span class="dv-flag">Cited by ' + esc(c.dp) + '</span>'; }
  function drawPdf(m, i, c) {
    var p = m.pages[i];
    return '<article class="dv-page" style="--dv-acc:' + m.acc + '"><header><div><div class="org">' + esc(p.org) + '</div></div><span class="logo" aria-hidden="true"></span></header>' +
      '<h5>' + esc(p.title) + '</h5><table class="meta">' + p.meta.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>' +
      '<table>' + p.lines.map(function (r, k) { var on = c && c.p === i && c.l === k; return '<tr' + (on ? ' class="dv-cite"' : '') + '><td>' + esc(r[0]) + (on ? flag(c) : '') + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>' +
      '<p class="fine">' + esc(p.fine || '') + '</p></article>';
  }
  function drawSlide(m, i, c, dir) {
    var s = m.slides[i], cls = 'dv-slide' + (s.b || s.bars ? '' : ' title') + (dir ? ' in-' + dir : '');
    var inner = '<h5>' + esc(s.t) + '</h5>' + (s.s ? '<p class="s">' + esc(s.s) + '</p>' : '');
    if (s.b) inner += '<ul>' + s.b.map(function (b, k) { var on = c && c.p === i && c.b === k; return '<li' + (on ? ' class="dv-cite"' : '') + '>' + esc(b) + (on ? flag(c) : '') + '</li>'; }).join('') + '</ul>';
    if (s.bars) inner += '<div class="dv-bars">' + s.bars.map(function (b, k) { return '<div><span>' + esc(b[0]) + '</span><i style="width:' + b[1] + '%;animation-delay:' + (k * 70) + 'ms"></i><b>' + b[1] + '%</b></div>'; }).join('') + '</div>';
    return '<article class="' + cls + '" style="--dv-acc:' + m.acc + '">' + inner + '<span class="sno">' + (i + 1) + ' / ' + m.slides.length + '</span></article>';
  }
  function drawSheet(m, i, c) {
    var sh = m.sheets[i], on = c && c.p === i ? c : null, hd = sh.hd || [];
    var ref = on ? col(on.c) + (on.r + 2) : 'A1', val = on ? sh.rows[on.r][on.c] : sh.head[0];
    return '<div class="dv-fx"><b>' + ref + '</b><span>' + esc(val) + '</span></div><div class="dv-grid-wrap"><table class="dv-grid"><thead><tr><th class="rn"></th>' + sh.head.map(function (h, k) { return '<th' + (on && on.c === k ? ' class="on"' : '') + '>' + col(k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      '<tr class="hdr"><td class="rn">1</td>' + sh.head.map(function (h) { return '<td>' + esc(h) + '</td>'; }).join('') + '</tr>' +
      sh.rows.map(function (r, ri) {
        return '<tr' + (hd.indexOf(ri) >= 0 ? ' class="hd"' : '') + '><td class="rn' + (on && on.r === ri ? ' on' : '') + '">' + (ri + 2) + '</td>' + r.map(function (v, k) {
          var cite = on && on.r === ri && on.c === k, num = /^[£€]?-?[\d,.]+%?$/.test(v);
          return '<td class="' + (num ? 'n' : '') + (cite ? ' dv-cite' : '') + '"' + (cite ? ' id="dv-hit"' : '') + '>' + esc(v) + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="dv-sheets" role="group" aria-label="Sheets">' + m.sheets.map(function (s, k) { return '<button type="button" data-dv-sheet="' + k + '" aria-pressed="' + (k === i) + '">' + esc(s.name) + '</button>'; }).join('') + '</div>';
  }

  /* ---------- Open ---------- */
  var cur = null;
  function open(f, opts) {
    opts = opts || {}; css();
    var m = meta(f, opts.info), k = kind(f), c = citeFor(m, opts.cite) || citeFor(m), n = parts(m).length;
    cur = { f: f, m: m, k: k, c: c, i: c ? c.p : 0, n: n, opts: opts };
    var unit = k === 'pptx' ? 'Slide' : k === 'xlsx' ? 'Sheet' : 'Page';
    var dup = {}; (m.links || []).forEach(function (l) { dup[l[0]] = (dup[l[0]] || 0) + 1; });
    var cites = (m.links || []).map(function (l) {
      var dr = l[0].split('_')[0], hit = c && c.dp === l[0] && (!c.ent || c.ent === l[1]);
      return '<a class="code' + (hit ? ' on' : '') + '" href="datapoint.html?dr=' + encodeURIComponent(dr) + '&dp=' + encodeURIComponent(l[0]) + '&ro=1" title="' + esc(l[2]) + '">' + esc(l[0]) + (dup[l[0]] > 1 ? ' · ' + esc(entShort(l[1])) : '') + '</a>';
    }).join('');
    var body = '<div class="dv" data-dv-root>' +
      '<div class="dv-bar">' + chip(f) + '<span class="grow">' + esc(m.type || label(f)) + (m.by ? ' · ' + esc(m.by) : '') + (m.on ? ', ' + esc(m.on) : '') + (m.hash ? ' · <span class="mono">sha256 ' + esc(m.hash) + '</span>' : '') + '</span>' +
        (n > 1 || k === 'pptx' ? '<button class="btn sm ghost" type="button" data-dv="prev" aria-label="Previous ' + unit.toLowerCase() + '">' + icon('back', 'sm') + '</button><span class="pg" data-dv-pg></span><button class="btn sm ghost" type="button" data-dv="next" aria-label="Next ' + unit.toLowerCase() + '">' + icon('arrow', 'sm') + '</button>' : '') + '</div>' +
      '<div class="dv-stage' + (k === 'xlsx' ? ' sheet' : '') + '" data-dv-stage></div>' +
      (k === 'pptx' ? '<div class="dv-dots" data-dv-dots></div>' : '') +
      (cites ? '<div class="dv-cites">Cited by ' + cites + '</div>' : '') +
      (k !== 'pdf' ? '<p class="dv-note">' + icon('info') + label(f) + ' files are converted to PDF on upload for viewing. The original is kept.</p>' : '') +
      '</div>';
    var el = UI.openModal({ eyebrow: 'Evidence · ' + label(f) + (c ? ' · ' + unit.toLowerCase() + ' ' + (c.p + 1) : ''), title: esc(f), wide: true, body: body,
      foot: (opts.back ? '<button class="btn" type="button" data-dv-back>' + icon('back', 'sm') + esc(opts.back.label || 'Back') + '</button>' : '') + '<button class="btn primary" type="button" data-close>Close</button>' });
    cur.el = el;
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dv]'); if (b) { go(b.getAttribute('data-dv') === 'next' ? 1 : -1); return; }
      var s = e.target.closest('[data-dv-sheet]'); if (s) { show(+s.getAttribute('data-dv-sheet')); return; }
      var d = e.target.closest('[data-dv-dot]'); if (d) { var j = +d.getAttribute('data-dv-dot'); show(j, j > cur.i ? 'r' : 'l'); return; }
      if (e.target.closest('[data-dv-back]') && cur.opts.back && cur.opts.back.fn) cur.opts.back.fn();
    });
    show(cur.i);
    if (UI.log && opts.log !== false) UI.log('Evidence', 'Viewed ' + f + ' in the browser', c ? 'Cited by ' + c.dp : '');
    return el;
  }
  function go(d) { if (!cur) return; var j = Math.max(0, Math.min(cur.n - 1, cur.i + d)); if (j !== cur.i) show(j, d > 0 ? 'r' : 'l'); }
  function show(i, dir) {
    if (!cur || !cur.el || !document.body.contains(cur.el)) return;
    cur.i = i; var m = cur.m, k = cur.k, stage = cur.el.querySelector('[data-dv-stage]');
    stage.innerHTML = k === 'pptx' ? drawSlide(m, i, cur.c, dir) : k === 'xlsx' ? drawSheet(m, i, cur.c) : drawPdf(m, i, cur.c);
    var pg = cur.el.querySelector('[data-dv-pg]'); if (pg) pg.textContent = (k === 'pptx' ? 'Slide ' : k === 'xlsx' ? 'Sheet ' : 'Page ') + (i + 1) + ' of ' + cur.n;
    cur.el.querySelectorAll('[data-dv]').forEach(function (b) { b.disabled = b.getAttribute('data-dv') === 'prev' ? i === 0 : i === cur.n - 1; });
    var dots = cur.el.querySelector('[data-dv-dots]'); if (dots) dots.innerHTML = m.slides.map(function (s, j) { return '<button type="button" data-dv-dot="' + j + '" aria-label="Slide ' + (j + 1) + '" aria-current="' + (j === i) + '"></button>'; }).join('');
    var hit = stage.querySelector('#dv-hit, .dv-cite'); if (hit) setTimeout(function () { var w = hit.closest('.dv-grid-wrap') || stage; var top = hit.offsetTop - w.clientHeight / 2; if (top > 0) w.scrollTop = top; if (hit.offsetLeft > w.clientWidth - 80) w.scrollLeft = hit.offsetLeft - w.clientWidth / 2; }, 30);
  }
  document.addEventListener('keydown', function (e) {
    if (!cur || !cur.el || !cur.el.classList.contains('show')) return;
    if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1);
  });

  css();
  return { open: open, kind: kind, label: label, chip: chip, meta: meta, DOCS: DOCS };
})();
