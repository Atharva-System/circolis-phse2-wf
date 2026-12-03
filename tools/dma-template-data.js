// Rows for the DMA template (read by tools/make-dma-template.ps1): node tools/dma-template-data.js > dma-tpl.json
const fs = require('fs');
global.window = global;
eval(fs.readFileSync('d:/Projects/Circolis/prototype/assets/dma-data.js', 'utf8'));
const TOP = {}; DMA.TOPICS.forEach(t => TOP[t.code] = t);
const esg = c => c[0] === 'E' ? 'Environment' : c[0] === 'S' ? 'Social' : 'Governance';
const H = ['ESG', 'TOPIC CODE', 'TOPIC', 'SUBTOPIC CODE', 'SUBTOPIC', 'IRO', 'IRO DESCRIPTION', 'TIME HORIZON', 'VALUE CHAIN STAGE', 'POSITIVE/NEGATIVE', 'ACTUAL/POTENTIAL',
  'SCALE', 'SCOPE', 'REMEDIABILITY', 'LIKELIHOOD', 'IMPACT SCORE', 'MAGNITUDE', 'LIKELIHOOD', 'RISK/OPPORTUNITY SCORE',
  'STAKEHOLDER IMPACT SCORE', 'STAKEHOLDER RISK/OPPORTUNITY SCORE', 'EVIDENCE FILE NAME', 'RATIONALE', 'IRO ID'];
const NOTES = ['Notes', '', '', 'ESRS code', '', 'Impact, Risk or Opportunity', 'One impact, risk or opportunity per row', 'Short-term, Medium-term or Long-term', 'Upstream, Own operations or Downstream', 'Impacts only', 'Impacts only',
  'a: 0 to 5', 'b: 0 to 5', 'c: 0 to 5, negative impacts only', 'l: 1 to 5; actual impacts count 5', '(a + b + c) × l', 'x: 0 to 5', 'y: 1 to 5', 'x × y',
  'Average of the stakeholder groups, 0 to 5', 'Average of the stakeholder groups, 0 to 5', 'Name of the file that backs the company score', 'Fact and source · value chain and horizon · score against the threshold', 'Optional; Circolis numbers rows when empty'];
const row = i => {
  const s = DMA.sub(i.sub), imp = i.t === 'I';
  return [esg(i.sub), s.topic, TOP[s.topic].name, i.sub, s.name, imp ? 'Impact' : i.t === 'R' ? 'Risk' : 'Opportunity', i.d, i.h, i.vc,
    imp ? (i.pn === '+' ? 'Positive' : 'Negative') : '', imp ? (i.ap === 'A' ? 'Actual' : 'Potential') : '',
    imp ? i.sc : '', imp ? i.sp : '', imp && i.pn === '-' ? i.rm : '', imp && i.ap === 'P' ? DMA.likelihood(i) : '', 'F',
    imp ? '' : i.mag, imp ? '' : DMA.likelihood(i), 'F', imp && i.st != null ? i.st : '', !imp && i.st != null ? i.st : '', i.ev || '', i.why || '', i.id];
};
const ex = DMA.BUILTIN.map(row);
// topic rationale rows (topics that are not material or have no IROs in the example)
const o = {}, tps = DMA.topics(o);
const tw = tps.filter(t => !t.mat).map(t => [esg(t.code), t.code, t.name, '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', DMA.RATIONALE[t.code] || '', '']).filter(r => r[22]);
const structure = DMA.SUBS.map(s => [esg(s.code), s.topic, TOP[s.topic].name, s.code, s.name].concat(Array(H.length - 5).fill('')));
// sample with errors: five rows broken the way real files break
const bad = ex.map(r => r.slice());
const ix = id => bad.findIndex(r => r[23] === id);
bad[ix('S1.1-01')][6] = '';                               // description missing
bad[ix('E1.1-02')][14] = 0.8;                             // old 0.2-1.0 likelihood
bad[ix('G1.1-01')][3] = 'E1.4'; bad[ix('G1.1-01')][4] = 'Carbon removals'; // subtopic not in the ESRS list
bad[ix('E1.1-03')][7] = 'Soon';                           // horizon not in the list
const dup = bad[ix('S4.1-01')].slice(); dup[23] = ''; bad.splice(ix('S4.1-01') + 1, 0, dup); // duplicate
const G = []; ['sc','sp','rm','lk','mag'].forEach(k => { const g = DMA.GUIDE[k]; if (g) g.levels.forEach((l, n) => G.push([g.name, n + 1, l[0], l[1]])); });
process.stdout.write(JSON.stringify({ G, H, NOTES, ex: ex.concat(tw), structure, bad: bad.concat(tw), material: DMA.BUILTIN.filter(i => DMA.score(i, o).mat).length, n: DMA.BUILTIN.length }));
