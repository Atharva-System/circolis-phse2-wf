/* Fill the current reporting step with examples while retaining Empty mode. */
(function () {
  var U = window.UI, S = U && U.Store;
  if (!U || !document.body.classList.contains('ds-b')) return;
  var page = document.body.getAttribute('data-page');
  var pages = ['company', 'admin', 'dma', 'scope', 'collect', 'datapoint', 'review', 'approvals', 'report', 'report-editor', 'report-preview'];
  if (pages.indexOf(page) < 0 || !U.isBlank()) return;
  function missing(v) { return v === undefined || v === null || v === ''; }
  function merge(key, sample) {
    var data = S.get(key, {}) || {};
    Object.keys(sample).forEach(function (k) { if (missing(data[k])) data[k] = sample[k]; });
    S.set(key, data); return data;
  }
  function team() {
    var ids = S.get('team', ['james']);
    U.D.PEOPLE.forEach(function (p) { if (ids.indexOf(p.id) < 0 && S.get('removedPeople', []).indexOf(p.id) < 0) ids.push(p.id); });
    S.set('team', ids);
    var allocations = U.alloc().slice();
    U.allocSeed().forEach(function (a) { if (!allocations.some(function (x) { return x.p === a.p && x.r === a.r; })) allocations.push(a); });
    U.allocSave(allocations);
  }
  function setup() {
    S.set('orgLoaded', true);
    merge('orgProfile', { 'f-grp': 'Kestrel Insurance Group', 'f-name': 'Kestrel Insurance Group Ltd', 'f-hqa': '1 Demo Street, London EC3A 1AA, United Kingdom', 'f-no': '01234567', 'f-cur': 'GBP \u00a3', 'f-fy': '1 January to 31 December', 'f-own': 'Private company' });
    if (!S.get('nace', []).length) S.set('nace', ['65.12', '66.22']);
    if (!S.get('yrComp', '')) S.set('yrComp', 'with');
    if (!S.get('yrSet', null)) S.set('yrSet', { fy: U.cycleFy(), by: U.me().name, at: U.D.TENANT.today });
    team();
    var due = {}, changes = S.get('calChanges', []), fy = U.cycleFy(), nextYear = +(fy.match(/\d{4}/) || ['2028'])[0] + 1;
    U.D.SECTIONS.forEach(function (sec) {
      due[sec.key] = sec.due.replace(/20\d\d/, String(nextYear));
      if (!changes.some(function (c) { return c.fy === fy && c.ms === 'sec:' + sec.key; })) changes.push({ fy: fy, ms: 'sec:' + sec.key, to: due[sec.key], by: U.me().name, at: U.D.TENANT.today, reason: 'Sample deadline' });
    });
    [['due', '28 Feb '], ['approve', '30 Apr '], ['assure', '15 May '], ['publish', '30 Jun '], ['close', '31 Jul ']].forEach(function (m) {
      if (!changes.some(function (c) { return c.fy === fy && c.ms === m[0]; })) changes.push({ fy: fy, ms: m[0], to: m[1] + nextYear, by: U.me().name, at: U.D.TENANT.today, reason: 'Sample deadline' });
    });
    merge('secDue', due); S.set('calChanges', changes);
    if (U.delegGaps().length) merge('secDelegates', U.delegSeed());
  }
  function disclosures() {
    var owners = {}, approvers = {}, cfg = S.get('drCfg', {}), dueYear = +(U.cycleFy().match(/\d{4}/) || ['2028'])[0] + 1;
    U.D.STDS.forEach(function (std) {
      owners[std.code] = 'Sarah Collins'; approvers[std.code] = 'Daniel Moore';
      std.drs.forEach(function (dr) {
        var c = cfg[dr[0]] || {};
        if (missing(c.source)) c.source = 'Governed template (manual entry)';
        if (missing(c.due)) c.due = '28 Feb ' + dueYear;
        if (missing(c.freq)) c.freq = 'Annual';
        cfg[dr[0]] = c;
      });
    });
    merge('stdOwners', owners); merge('stdApprovers', approvers); S.set('drCfg', cfg);
  }
  function collection() {
    var CM = window.CM; if (!CM) return;
    var dpOwners = S.get('dpOwners', {});
    CM.catalogue().drs.forEach(function (dr) {
      var key = 'dpwB:' + dr.code, ws = S.get(key, { rows: {}, hist: [] }); ws.rows = ws.rows || {}; ws.hist = ws.hist || [];
      dr.dps.forEach(function (dp) {
        if (!dpOwners[dp.id]) dpOwners[dp.id] = 'Aisha Khan';
        dp.ents.forEach(function (ent) {
          var id = dp.id + '|' + ent, r = ws.rows[id] || {};
          if (['approved', 'reviewed', 'submitted'].indexOf(r.st) >= 0) return;
          if (dp.num) {
            r.d = r.d || {}; if (missing(r.d.v)) r.d.v = /%/.test(dp.unit) ? '45' : '125';
            if (!r.d.u) r.d.u = dp.unit; if (!r.d.m) r.d.m = 'actual';
            if (!r.d.src) r.d.src = 'Sample year-end records';
            if (!r.d.why) r.d.why = 'Sample value from the annual records for this entity.';
          } else if (!r.a) r.a = 'Sample response: ' + dp.label + '. The group policy applies to all entities. Progress is monitored quarterly and reported to the board. Supporting evidence is attached.';
          if (!r.ev || !r.ev.length) r.ev = [{ f: dr.code + '_sample_evidence.pdf', by: U.me().name, at: U.D.TENANT.today, sample: true }];
          r.sample = true; r.st = CM.lock(dr.pillar) ? 'approved' : r.st || 'draft'; ws.rows[id] = r;
        });
      });
      S.set(key, ws);
    });
    S.set('dpOwners', dpOwners);
  }
  function report() {
    // Reflect prerequisite data that the existing demo flow has already approved.
    if (S.get('dataIn', false)) collection();
    merge('reportStyle', { tpl: 'standard', cover: 'solid', font: 'sans', pal: 'emerald', title: 'Sustainability Report ' + U.cycleFy().replace('FY', ''), description: 'Our sustainability strategy, performance and progress across the group.', logo: { name: 'kestrel-logo.svg' } });
  }
  function sampleDraft() {
    if (!window.RF || !U.can('report.prepare')) return;
    report();
    if (!RF.generated()) { S.set('reportGenerated', true); S.set('reportVer', 1); S.set('reportGaps', 0); RF.onGenerate(); }
    var docs = S.get('stmtDoc', {});
    RF.inScope().forEach(function (code) {
      if (docs[code]) return;
      var standard = U.D.STDS.filter(function (x) { return x.code === code; })[0];
      if (standard) docs[code] = standard.drs.map(function (dr) { return '<h3>' + U.esc(dr[1]) + '</h3><p>Sample disclosure: the group policy applies across all entities. Progress is reviewed quarterly and reported to the board. This report describes our approach, performance and priorities, supported by the annual records.</p>'; }).join('');
    });
    S.set('stmtDoc', docs);
  }
  function fill() {
    if (!U.isBlank()) return;
    /* The DMA is closed until the reporting setup is complete: nothing to fill here yet */
    if (page === 'dma' && document.getElementById('gate')) { U.toast('Finish the reporting setup first. It has its own “Use dummy data”.'); return; }
    if (['report', 'report-editor', 'report-preview'].indexOf(page) >= 0 && window.RF && RF.frozen()) { U.toast('Reopen the report before changing its fields.'); return; }
    var event = new CustomEvent('circolis:use-dummy', { detail: { handled: false } });
    document.dispatchEvent(event);
    if (event.detail.handled) return;
    if (page === 'company') {
      var profile = S.get('orgProfile', {});
      document.querySelectorAll('#profile input[id^="f-"], #profile select[id^="f-"]').forEach(function (field) { if (field.value) profile[field.id] = field.value; });
      S.set('orgProfile', profile); setup();
    }
    else if (page === 'admin') team();
    else if (page === 'scope') { team(); disclosures(); }
    else if (page === 'collect' || page === 'review' || page === 'approvals') { team(); disclosures(); collection(); }
    else if (page === 'report') report();
    else if (page === 'report-preview' || page === 'report-editor') sampleDraft();
    else { U.toast('Open an editable step to fill its fields.'); return; }
    U.log('Demo', 'Filled ' + page + ' with sample data', 'Empty mode retained; existing values preserved.');
    window.softReload();
  }
  function init() {
    if (document.getElementById('empty-demo-fill')) return;
    if (U.accessOf(U.me()) === 'V') return;
    if (['company', 'admin'].indexOf(page) >= 0 && !U.can('edit.org')) return;
    if (page === 'scope' && !U.can('assign')) return;
    if (['report', 'report-editor', 'report-preview'].indexOf(page) >= 0 && (!U.can('report.prepare') || window.RF && RF.frozen())) return;
    var main = document.querySelector('main.page'); if (!main) return;
    var box = document.createElement('div'); box.id = 'empty-demo-fill'; box.className = 'row';
    box.style.cssText = 'justify-content:flex-end;margin:0 0 18px;gap:12px;flex-wrap:wrap';
    box.innerHTML = '<span class="muted" style="font-size:12.5px">Fill this step with sample data</span><button class="btn sm" type="button" id="empty-demo-fill-button">' + U.icon('plus', 'sm') + 'Use dummy data</button>';
    var head = main.querySelector('.page-head'); if (head) head.insertAdjacentElement('afterend', box); else main.prepend(box);
    box.querySelector('button').addEventListener('click', fill);
  }
  window.DemoFillB = { setup: setup, team: team, disclosures: disclosures, collection: collection, report: report, merge: merge };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
