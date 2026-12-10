/* Step 5 Report: chapter approvals, the report freeze and the statement style.
   Used only by report.html, report-editor.html and report-preview.html (load after app.js).
   Functional Flow v1.8: chapters are the sections ESRS 2, E, S and G; each is approved by its section approver;
   the final approver (section "Report") freezes the whole report; they or the platform administrator reopen a
   frozen report, with a reason (one-pagers roles table, p. 50). Nobody approves their own work. Withdraw and reopen-after-approval are our proposal.
   Store keys: reportChapters {key: {st, by, at, note, hist[]}}, reportFrozen {by, at} | null, reportReopens [],
   reportQueries [], reportStyle {tpl, cover, font, pal, logo, ok, by, at}. secStatus is mirrored for approvals.html. */
window.RF = (function () {
  var UI = window.UI, Store = UI.Store, D = UI.D, esc = UI.esc;
  var KEYS = ['ESRS 2', 'E', 'S', 'G'];
  var LINK = 'report.html#board';
  var PROP = '<span class="prop" title="Our proposal: not in Functional Flow v1.8">Proposal</span>';

  function now() { var d = new Date(); return D.TENANT.today + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function meName() { return UI.me().name; }
  function inScope() {
    var list = [];
    try {
      var ratings = Store.get('dmaRatings', {});
      list = D.STDS.filter(function (s) {
        if (s.always) return true;
        var t = D.TOPICS.filter(function (x) { return x.code === s.code; })[0];
        var r = ratings[s.code] && !ratings[s.code].ai ? ratings[s.code] : t.p;
        return D.score(r).mat;
      }).map(function (s) { return s.code; });
    } catch (e) { list = []; }
    return list.length ? list : ['ESRS 2', 'E1', 'S1', 'S4', 'G1'];
  }
  function preparer() { return UI.section('Report').preparer || (UI.isBlank() ? UI.me().name : ''); }
  function finalApprover() { return UI.section('Report').approver; }
  /* The section approver signs the chapter, unless they also prepared the report: then the final approver does (our proposal). */
  function conflict(key) { var name = UI.section(key).approver; return name === preparer() || UI.team('report', 'P').indexOf(name) >= 0; }
  function approverOf(key) { return conflict(key) ? finalApprover() : UI.section(key).approver; }
  function chapters() {
    var sc = inScope();
    return KEYS.map(function (k) {
      var s = UI.section(k);
      return { key: k, name: k === 'ESRS 2' ? 'General disclosures' : s.name, short: s.short, tone: s.tone, due: s.due,
        stds: (s.stds || []).filter(function (c) { return sc.indexOf(c) >= 0; }), approver: approverOf(k), secApprover: s.approver, conflict: conflict(k) };
    }).filter(function (c) { return c.stds.length; });
  }
  function chapter(key) { return chapters().filter(function (c) { return c.key === key; })[0]; }
  function chapterOf(std) { var c = chapters().filter(function (x) { return x.stds.indexOf(std) >= 0 || x.key === std; })[0]; return c ? c.key : null; }
  function stdName(code) { var s = D.STDS.filter(function (x) { return x.code === code; })[0]; return s ? s.name : code; }

  function all() { return Store.get('reportChapters', {}); }
  function rec(key) { var r = all()[key]; return r || { st: Store.get('reportGenerated', false) ? 'draft' : 'none', hist: [] }; }
  function frozen() { return Store.get('reportFrozen', null); }
  function st(key) { var s = rec(key).st; return frozen() && s === 'approved' ? 'frozen' : s; }
  function stateName(s) { var x = D.FLOW.states.filter(function (y) { return y.k === s; })[0]; return x ? x.name : s; }
  function pill(key, s) { s = s || st(key); return '<span class="state k-' + s + '">' + stateName(s) + '</span>'; }
  function counts() { var cs = chapters(); return { total: cs.length, approved: cs.filter(function (c) { return rec(c.key).st === 'approved'; }).length }; }
  function allApproved() { var c = counts(); return c.total > 0 && c.approved === c.total; }

  function put(key, s, note) {
    var a = all(), r = a[key] || { hist: [] };
    r.st = s; r.by = meName(); r.at = now(); r.note = note || '';
    r.hist = [{ st: s, by: r.by, at: r.at, note: r.note }].concat(r.hist || []).slice(0, 20);
    a[key] = r; Store.set('reportChapters', a);
    var ss = Store.get('secStatus', {});   // approvals.html counts approved report sections from secStatus
    if (s === 'approved') ss[key] = 'approved'; else delete ss[key];
    Store.set('secStatus', ss);
  }

  /* ---------- What the signed-in person may do ---------- */
  var me = meName;
  function generated() { return Store.get('reportGenerated', false); }
  function mayEdit(key) { var s = rec(key).st; return UI.can('report.prepare') && generated() && !frozen() && (s === 'draft' || s === 'returned'); }
  function maySubmit(key) { return mayEdit(key); }
  function mayWithdraw(key) { return UI.can('report.prepare') && !frozen() && rec(key).st === 'submitted'; }
  function mayDecide(key) { return !frozen() && rec(key).st === 'submitted' && approverOf(key) === me() && me() !== preparer() && UI.hasRole('Ap'); }
  function mayReopenChapter(key) { return !frozen() && rec(key).st === 'approved' && approverOf(key) === me() && me() !== preparer(); }
  function openComments() { return (Store.get('stmtComments', []) || []).filter(function (c) { return !c.res; }).length; }
  function mayFreeze() { return UI.can('report.freeze') && me() !== preparer() && !frozen() && allApproved() && !openComments(); }
  function isFinal() { return UI.can('report.freeze'); }
  function mayUnfreeze() { return UI.can('section.unfreeze', 'Report') && !!frozen(); }
  function mayQuery() { return UI.can('query') && (!!frozen() || UI.hasRole('R')); }   // Reviewer queries at any stage; assurance after freeze
  function mayExport() { return UI.can('export') && !!frozen(); }
  function peopleWith(code) { return D.PEOPLE.filter(function (p) { return UI.rolesOf(p).some(function (r) { return r.r === code; }); }).map(function (p) { return p.name; }); }

  /* ---------- Actions: each one notifies the next person and is logged ---------- */
  function cname(key) { var c = chapter(key); return key === 'ESRS 2' ? 'ESRS 2' : (c ? c.name : key); }
  function submit(key) {
    put(key, 'submitted');
    UI.notify([approverOf(key)], 'Chapter <strong>' + esc(cname(key)) + '</strong> submitted for your approval', LINK);
    UI.log('Report', 'Submitted the ' + cname(key) + ' chapter for approval', 'Approver: ' + approverOf(key));
  }
  function withdraw(key) {
    put(key, 'draft', 'Withdrawn by the preparer');
    UI.notify([approverOf(key)], 'Chapter <strong>' + esc(cname(key)) + '</strong> withdrawn by the preparer; nothing to approve for now', LINK);
    UI.log('Report', 'Withdrew the ' + cname(key) + ' chapter', 'Before the approver acted (proposal)');
  }
  function approve(key) {
    put(key, 'approved');
    UI.notify([preparer()], 'Chapter <strong>' + esc(cname(key)) + '</strong> approved by ' + esc(me()), LINK);
    if (allApproved()) UI.notify([finalApprover()], 'Every chapter is approved. The report is ready for you to freeze', LINK);
    UI.log('Report', 'Approved the ' + cname(key) + ' chapter', 'Chapter approver');
  }
  function sendBack(key, note) {
    put(key, 'returned', note);
    UI.notify([preparer()], 'Chapter <strong>' + esc(cname(key)) + '</strong> sent back: “' + esc(note) + '”', 'report-editor.html#' + encodeURIComponent(key));
    UI.log('Report', 'Sent the ' + cname(key) + ' chapter back', note);
  }
  function reopenChapter(key, why) {
    put(key, 'returned', why);
    UI.notify([preparer()], 'Chapter <strong>' + esc(cname(key)) + '</strong> reopened: “' + esc(why) + '”', LINK);
    UI.log('Report', 'Reopened the approved ' + cname(key) + ' chapter', why + ' (proposal)');
  }
  function freeze() {
    Store.set('reportFrozen', { by: me(), at: now() });
    var to = [preparer()].concat(peopleWith('Ad'), peopleWith('As'));
    UI.notify(to, 'The sustainability statement FY2028 is <strong>frozen</strong>. Export is open.', LINK);
    UI.log('Report', 'Froze the sustainability statement', counts().total + ' chapters approved; nothing can change until it is reopened with a reason');
  }
  function unfreeze(why) {
    var f = frozen(), rs = Store.get('reportReopens', []);
    rs.unshift({ by: me(), at: now(), why: why, was: f }); Store.set('reportReopens', rs);
    Store.set('reportFrozen', null);
    UI.notify([finalApprover(), preparer()], 'The frozen report was reopened by ' + esc(me()) + ': “' + esc(why) + '”. The final approver freezes it again.', LINK);
    UI.log('Report', 'Reopened the frozen report', why);
  }
  function queries() { return Store.get('reportQueries', []); }
  function query(key, text) {
    var q = queries(); q.unshift({ id: 'q' + Date.now(), key: key, text: text, by: me(), at: now(), to: approverOf(key), ans: null }); Store.set('reportQueries', q);
    UI.notify([approverOf(key)], 'Assurance query on <strong>' + esc(cname(key)) + '</strong>: “' + esc(text) + '”', LINK);
    UI.log('Report', 'Raised an assurance query on ' + cname(key), text);
  }
  function answer(id, text) {
    var q = queries(), it = q.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    it.ans = { by: me(), at: now(), text: text }; Store.set('reportQueries', q);
    UI.notify([it.by], 'Your query on <strong>' + esc(cname(it.key)) + '</strong> was answered by ' + esc(me()), LINK);
    UI.log('Report', 'Answered an assurance query on ' + cname(it.key), text);
  }
  function onGenerate() {
    var a = {}; chapters().forEach(function (c) { a[c.key] = { st: 'draft', by: 'Circolis', at: now(), note: '', hist: [{ st: 'draft', by: 'Circolis', at: now(), note: 'Draft generated' }] }; });
    Store.set('reportChapters', a); Store.set('secStatus', {});
  }

  /* "Use dummy data" on the empty editor, preview and review (Tejas, 7 Dec 2026): a first draft without going through step 2 */
  function dummyDraft() {
    Store.set('reportGenerated', true); Store.set('reportVer', 1); Store.set('reportGaps', UI.dataState().missing); if (!style().ok) Store.set('reportStyle', Object.assign(style(), { ok: true, by: preparer(), at: now() }));
    onGenerate(); UI.log('Report', 'Generated report draft 1', 'Dummy data', preparer()); window.softReload();
  }
  /* Only the report preparer makes a draft; anyone else gets a demo shortcut to that person */
  var PP = UI.person(preparer());
  var DUMMY = UI.can('report.prepare') ? '<button class="btn" type="button" data-dummy-draft>Use dummy data</button>' : PP ? '<button class="btn demo-only" type="button" data-person="' + PP.id + '">Open as ' + esc(PP.name.split(' ')[0]) + '</button>' : '';
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-dummy-draft]')) dummyDraft(); });

  /* ---------- Statement style: template, cover, font, colours, logo ---------- */
  var TPLS = [
    { k: 'standard', name: 'Standard', d: 'One column, chart and full-width tables' },
    { k: 'editorial', name: 'Editorial', d: 'Key figures first, wide margins, large headings' },
    { k: 'compact', name: 'Compact', d: 'Two columns and small type, for long statements' }
  ];
  var COVERS = [{ k: 'solid', name: 'Full colour', d: 'Colour page with landscape artwork' }, { k: 'band', name: 'Side band', d: 'White page, colour band with artwork' }, { k: 'plain', name: 'Minimal', d: 'White page, accent rule and ring' }];
  var FONTS = [
    { k: 'serif', name: 'Source Serif', css: '"Source Serif 4", Georgia, serif' },
    { k: 'sans', name: 'Poppins', css: 'Poppins, "Segoe UI", system-ui, sans-serif' },
    { k: 'classic', name: 'Georgia', css: 'Georgia, "Times New Roman", serif' }
  ];
  var PALS = [
    { k: 'emerald', name: 'Emerald', a: '#00694c', b: '#8dc63f' },
    { k: 'forest', name: 'Forest', a: '#1f4a2f', b: '#f2b705' },
    { k: 'navy', name: 'Navy', a: '#1d3a5f', b: '#e9a23b' },
    { k: 'teal', name: 'Teal', a: '#0f5e63', b: '#f0a070' },
    { k: 'plum', name: 'Plum', a: '#4b2d5c', b: '#e6b450' },
    { k: 'graphite', name: 'Graphite', a: '#2d3338', b: '#5fb38a' }
  ];
  var DEF = { tpl: 'standard', cover: 'solid', font: 'sans', pal: 'emerald', logo: null, ok: false };
  function style() { return Object.assign({}, DEF, Store.get('reportStyle', {})); }
  function setStyle(patch) { var s = Object.assign(style(), patch, { by: me(), at: now() }); Store.set('reportStyle', s); return s; }
  function pick(list, k) { return list.filter(function (x) { return x.k === k; })[0] || list[0]; }
  function vars(s) { s = s || style(); var p = pick(PALS, s.pal); return '--rs-a:' + p.a + ';--rs-b:' + p.b + ';--rs-hf:' + pick(FONTS, s.font).css.replace(/"/g, '&quot;') + ';'; }
  function logoHtml(s, letter) {
    s = s || style();
    if (s.logo && s.logo.src) return '<span class="rlogo img"><img src="' + s.logo.src + '" alt="' + esc(s.logo.name) + '"></span>';
    if (s.logo) return '<span class="rlogo mark"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="currentColor" opacity=".18"/><path d="M9 21c4-9 9-12 15-12-1 7-5 13-13 13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></span>';
    return '<span class="rlogo mono">' + esc(letter || 'K') + '</span>';
  }
  /* Report artwork: inline vector scenes drawn in the statement colours (--rs-a, --rs-b), so they follow the chosen palette and print sharp at any size.
     art('scene')  landscape with sun, hills and wind turbines (cover, contents banner)
     art('wind')   closer view of turbines, for the climate opener
     art('people') a group of figures, for the people opener
     art('sprout') seedling on a tile, for case studies */
  function turbine(x, y, k, r) {
    var b = '';
    [0, 120, 240].forEach(function (a) { b += '<path d="M0 0 L-1.7 -3 L0 -25 L1.7 -3Z" fill="#fff" transform="rotate(' + (a + r) + ')"/>'; });
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M-1.4 0 L-.7 -46 L.7 -46 L1.4 0Z" fill="#fff" opacity=".96"/><g transform="translate(0 -46)">' + b + '<circle r="2.6" fill="#fff"/></g></g>';
  }
  function leaf(x, y, r, k, o) { return '<path transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + k + ')" d="M0 0 C-7 -6 -7 -17 0 -24 C7 -17 7 -6 0 0Z" style="fill:var(--rs-b)" opacity="' + (o || .9) + '"/>'; }
  function art(kind) {
    var open = '<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">', g = '';
    if (kind === 'banner') {
      g = '<circle cx="640" cy="64" r="66" style="fill:var(--rs-b)" opacity=".22"/><circle cx="640" cy="64" r="42" style="fill:var(--rs-b)"/>' +
        '<path d="M-10 104 C100 74 220 70 340 96 S600 112 810 78 L810 200 L-10 200Z" style="fill:var(--rs-b)" opacity=".34"/>' +
        turbine(120, 96, .95, 15) + turbine(196, 90, .7, 55) + turbine(330, 98, 1.1, 30) + turbine(420, 92, .75, 80) + turbine(520, 102, .9, 5) +
        '<path d="M-10 134 C120 112 260 120 400 134 S660 138 810 118 L810 200 L-10 200Z" fill="#000" opacity=".16"/>' +
        '<path d="M-10 162 C150 146 300 160 460 152 S700 146 810 154 L810 200 L-10 200Z" fill="#000" opacity=".28"/>' +
        leaf(560, 176, 20, 1) + leaf(584, 184, -20, .65, .75) + leaf(700, 172, -15, .9) + leaf(724, 182, 25, .6, .7) + leaf(60, 178, -20, .9);
      return '<svg viewBox="0 0 800 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + g + '</svg>';
    }
    if (kind === 'scene' || kind === 'wind') {
      var wide = kind === 'wind';
      g += '<circle cx="' + (wide ? 318 : 300) + '" cy="' + (wide ? 62 : 74) + '" r="' + (wide ? 56 : 52) + '" style="fill:var(--rs-b)" opacity=".22"/><circle cx="' + (wide ? 318 : 300) + '" cy="' + (wide ? 62 : 74) + '" r="' + (wide ? 36 : 34) + '" style="fill:var(--rs-b)"/>';
      g += '<path d="M-10 128 C50 96 110 92 170 118 S300 132 410 98 L410 230 L-10 230Z" style="fill:var(--rs-b)" opacity=".34"/>';
      g += wide ? turbine(196, 124, .95, 10) + turbine(256, 116, 1.25, 40) + turbine(338, 128, .85, 70) : turbine(86, 112, .8, 10) + turbine(146, 104, .6, 50) + turbine(246, 118, .95, 25);
      g += '<path d="M-10 160 C60 136 140 140 220 158 S350 156 410 138 L410 230 L-10 230Z" fill="#000" opacity=".16"/>';
      g += '<path d="M-10 190 C80 172 190 186 280 178 S370 170 410 174 L410 230 L-10 230Z" fill="#000" opacity=".28"/>';
      g += leaf(300, 200, -20, .9) + leaf(322, 208, 25, .6, .7) + leaf(350, 196, 18, 1) + leaf(372, 206, -22, .65, .75);
    } else if (kind === 'people') {
      g += '<circle cx="300" cy="70" r="70" style="fill:var(--rs-b)" opacity=".24"/><circle cx="300" cy="70" r="44" style="fill:var(--rs-b)"/>';
      var fig = function (x, y, k, c, o) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="' + c + '" opacity="' + (o || 1) + '"><circle cx="0" cy="-58" r="14"/><path d="M-26 0 C-26 -30 -16 -40 0 -40 S26 -30 26 0Z"/></g>'; };
      g += fig(130, 210, 1.5, '#fff', .35) + fig(330, 210, 1.5, '#fff', .35);
      g += fig(190, 215, 1.9, '#fff', .92) + fig(262, 215, 1.65, 'var(--rs-b)') + fig(92, 215, 1.45, '#fff', .6) + fig(350, 215, 1.35, '#fff', .75);
      g += leaf(40, 200, -25, 1.1) + leaf(62, 208, 20, .7, .75);
    } else if (kind === 'sprout') {
      return '<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><rect width="160" height="160" rx="16" style="fill:var(--rs-a)"/><circle cx="116" cy="44" r="30" style="fill:var(--rs-b)" opacity=".9"/><path d="M80 140 C80 110 80 96 80 78" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M80 98 C58 98 44 84 42 62 C64 62 80 76 80 98Z" fill="#fff" opacity=".95"/><path d="M80 82 C80 62 94 48 116 46 C116 66 102 82 80 82Z" style="fill:var(--rs-b)"/><path d="M0 140 C40 128 100 134 160 126 L160 160 L0 160Z" fill="#000" opacity=".25"/></svg>';
    }
    return open + g + '</svg>';
  }
  /* Cover page. o: {co, title, sub, foot, letter, stamp} */
  function coverHtml(s, o) {
    s = s || style();
    return '<div class="rcov c-' + s.cover + '" style="' + (window.RF && window.RF.vars ? window.RF.vars : vars)(s) + '">' + (s.cover === 'solid' || s.cover === 'band' ? '<div class="rcov-art" aria-hidden="true">' + art('scene') + '</div>' : '') +
      '<div class="rcov-top">' + logoHtml(s, o.letter) + '<span class="rcov-co">' + esc(o.co) + '</span></div>' +
      '<div class="rcov-mid"><div class="rcov-k">' + esc(o.kicker || 'Sustainability statement 2028') + '</div><div class="rcov-t">' + esc(o.title) + '</div>' + (o.sub ? '<p class="rcov-s">' + esc(o.sub) + '</p>' : '') + '</div>' +
      '<div class="rcov-foot"><span>' + esc(o.foot || '') + '</span>' + (o.stamp || '') + '</div></div>';
  }

  /* Small shared styles for the three report pages */
  var css = document.createElement('style');
  css.textContent =
    '.prop{font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--lilac);background:var(--lilac-soft);border-radius:999px;padding:1px 7px;white-space:nowrap}' +
    '.stamp.still{animation:none}' +
    '.rcov{position:relative;aspect-ratio:1/1.3;padding:2.6em 2.4em;display:flex;flex-direction:column;justify-content:space-between;gap:1em;font-family:var(--font);overflow:hidden;border-radius:3px;background:#fff;color:#14201a;transition:background .35s var(--ease),color .35s}' +
    '.rcov-top{display:flex;align-items:center;gap:.7em;position:relative;z-index:1}' +
    '.rcov-co{font-size:.85em;font-weight:600;letter-spacing:.02em}' +
    '.rcov-mid{display:grid;gap:.7em;position:relative;z-index:1}' +
    '.rcov-k{font-size:.72em;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--rs-a)}' +
    '.rcov-t{font-family:var(--rs-hf);font-size:calc(2.5em * var(--rs-hs,1));line-height:1.05;font-weight:600;letter-spacing:-.015em;color:var(--rs-a);transition:font-family .2s}' +
    '.rcov-s{font-size:.82em;line-height:1.5;margin:0;opacity:.8;max-width:30em}' +
    '.rcov-foot{display:flex;justify-content:space-between;align-items:flex-end;gap:1em;font-size:.72em;opacity:.85;position:relative;z-index:1}' +
    '.rcov.c-solid{background:var(--rs-a);color:#f3f6f4}.rcov.c-solid .rcov-k{color:var(--rs-b)}.rcov.c-solid .rcov-t{color:#fff;font-size:calc(3.1em * var(--rs-hs,1));font-weight:700;line-height:1.02;letter-spacing:-.025em}' +
    '.rcov-art{position:absolute;left:0;right:0;bottom:0;height:52%;pointer-events:none}.rcov-art svg{width:100%;height:100%;display:block}' +
    '.rcov.c-band::before{content:"";position:absolute;left:0;top:0;bottom:0;width:30%;background:var(--rs-a)}.rcov.c-band::after{content:"";position:absolute;left:30%;top:0;bottom:0;width:.5em;background:var(--rs-b)}' +
    '.rcov.c-band .rcov-art{right:auto;width:30%;height:100%;z-index:0}.rcov.c-band .rcov-art svg{height:100%}' +
    '.rcov.c-band .rcov-t{font-size:calc(2.1em * var(--rs-hs,1));overflow-wrap:anywhere}' +
    '.rcov.c-band .rcov-top,.rcov.c-band .rcov-mid,.rcov.c-band .rcov-foot{margin-left:36%}' +
    '.rcov.c-plain{border-top:.5em solid var(--rs-a)}.rcov.c-plain::after{content:"";position:absolute;right:-16%;bottom:-12%;width:58%;aspect-ratio:1;border-radius:50%;border:1.1em solid color-mix(in srgb,var(--rs-b) 60%,#fff);pointer-events:none}.rcov.c-plain::before{content:"";position:absolute;right:12%;bottom:22%;width:14%;aspect-ratio:1;border-radius:50%;background:var(--rs-a);opacity:.9;pointer-events:none}.rcov.c-plain .rcov-mid::before{content:"";width:3em;height:.3em;background:var(--rs-b);border-radius:2px}' +
    '.rlogo{width:2.4em;height:2.4em;border-radius:.5em;display:inline-grid;place-items:center;flex:none;overflow:hidden}' +
    '.rlogo.mono{background:var(--rs-b);color:var(--rs-a);font-weight:700;font-size:1em}' +
    '.rlogo.mark{color:var(--rs-b)}.rcov:not(.c-solid) .rlogo.mark{color:var(--rs-a)}.rlogo.mark svg{width:100%;height:100%}' +
    '.rlogo.img{background:#fff}.rlogo.img img{max-width:100%;max-height:100%;object-fit:contain}';
  document.head.appendChild(css);

  return { openComments: openComments, KEYS: KEYS, PROP: PROP, now: now, inScope: inScope, stdName: stdName, preparer: preparer, finalApprover: finalApprover, approverOf: approverOf, conflict: conflict,
    chapters: chapters, chapter: chapter, chapterOf: chapterOf, cname: cname, rec: rec, st: st, stateName: stateName, pill: pill, frozen: frozen, counts: counts, allApproved: allApproved,
    generated: generated, mayEdit: mayEdit, maySubmit: maySubmit, mayWithdraw: mayWithdraw, mayDecide: mayDecide, mayReopenChapter: mayReopenChapter, mayFreeze: mayFreeze, isFinal: isFinal,
    mayUnfreeze: mayUnfreeze, mayQuery: mayQuery, mayExport: mayExport, peopleWith: peopleWith,
    submit: submit, withdraw: withdraw, approve: approve, sendBack: sendBack, reopenChapter: reopenChapter, freeze: freeze, unfreeze: unfreeze, queries: queries, query: query, answer: answer, onGenerate: onGenerate, DUMMY: DUMMY,
    TPLS: TPLS, COVERS: COVERS, FONTS: FONTS, PALS: PALS, style: style, setStyle: setStyle, vars: vars, logoHtml: logoHtml, coverHtml: coverHtml, pickOf: pick, art: art };
})();
