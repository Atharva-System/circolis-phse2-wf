/* Shared shell and interactions for every prototype page.
   Each page sets <body data-page="..."> and includes data.js then app.js.
   Exposes window.UI for page scripts. */
(function () {
  var D = window.CIRCOLIS;
  var page = document.body.getAttribute('data-page') || '';
  /* Design B pages (body.ds-b, 3 Dec 2026): script navigations stay on the B version of the target page. No effect on A pages. */
  function nav(u) { return window.DSB && DSB.toB && document.body.classList.contains('ds-b') ? DSB.toB(u) : u; }
  function isB() { return !!(document.body && document.body.classList.contains('ds-b')); }
  /* Design B: the customer's administrator reads as Company administrator, so it is not confused with the Circolis platform (3 Dec 2026). */
  if (isB() && D.ROLE_DEFS.Ad) D.ROLE_DEFS.Ad.name = 'Company administrator';
  if (isB()) {
    D.ACCESS.Ad.name = 'Company Administrator';
    D.ROLE_DEFS.Ad.name = 'Company Administrator';
    D.ROLE_DEFS.R.name = 'Internal Reviewer';
    D.ROLE_DEFS.As.name = 'External Assurance';
    D.ROLE_DEFS.C.does[0] = 'Enters quantitative data, qualitative information and evidence for invited tasks or across all sections when declared for the year';
    D.ROLE_DEFS.C.not = ['Sign off', 'Re-map entities', 'Download or export documents', 'Work outside the declared year or task scope'];
    D.TITLES.admin = 'Users';
    D.TITLES.sources = /[?&]view=dictionary\b/.test(location.search) ? 'Data dictionary' : /[?&]view=history\b/.test(location.search) ? 'Historical data' : 'Data sources';
  }
  /* Design B proposal (3 Dec 2026): step 1 is the yearly set-up; the organisation itself moves to Settings › Organisation. */
  if (isB()) {
    (D.STEPS || []).forEach(function (s) { if (s.key === 'org') { s.label = 'Reporting setup'; s.does = 'Confirm which entities count this year, name the section preparers and approvers, set the calendar'; } });
    if (D.TITLES) D.TITLES.company = /[?&]view=org\b/.test(location.search) ? 'Organisation' : 'Reporting setup';
  }

  /* ---------- Storage (per-viewer demo state; works without it) ---------- */
  var mem = {};
  var PREFIX = 'circolis-demo:';
  /* A browser refresh (F5, the reload button) puts the demo back to its start: every saved choice is cleared and you are the default person again.
     Reloads the app does itself (switching person, generating a draft) call softReload(), which keeps the state. Moving between pages is not a refresh. */
  window.softReload = function () { try { sessionStorage.setItem('circolis-keep', '1'); } catch (e) {} location.reload(); };
  (function () {
    var keep = false, nav = null;
    try { keep = sessionStorage.getItem('circolis-keep') === '1'; sessionStorage.removeItem('circolis-keep'); } catch (e) {}
    try { nav = (performance.getEntriesByType('navigation')[0] || {}).type; } catch (e) {}
    if (nav !== 'reload' || keep) return;
    try {
      var ks = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PREFIX) === 0) ks.push(k); }
      ks.forEach(function (k) { localStorage.removeItem(k); });
      localStorage.removeItem('circolis-workspace-modes:v1');   // the saved Dummy / Empty snapshots go too, or switching mode would bring the old changes back
      localStorage.setItem(PREFIX + 'me', JSON.stringify('james'));
    } catch (e) {}
  })();
  var YEAR_KEYS = ['teamAlloc', 'teamRoster', 'annualRoles', 'drCfg', 'dpOwners', 'reportStyle', 'reportGenerated', 'reportChapters', 'reportFrozen', 'reportVer', 'reportGaps', 'stmtDocs', 'collectSim', 'secLock', 'secApprovers', 'secPreparers', 'secDue', 'secOpen', 'stdOwners', 'drOwners', 'stdApprovers', 'drApprovers', 'secDelegates'];
  function storageKey(k) {
    if (k.indexOf('fy2028:') === 0) return k.slice(7);
    if (YEAR_KEYS.indexOf(k) < 0 && !/^(dpwB:|dpcB:)/.test(k)) return k;
    var fy = mem.cycle || 'FY2028';
    try { fy = JSON.parse(localStorage.getItem(PREFIX + 'cycle')) || fy; } catch (e) {}
    return fy === 'FY2029' ? 'ny:' + k : k;
  }
  var Store = {
    get: function (k, d) {
      k = storageKey(k);
      try { var v = localStorage.getItem(PREFIX + k); if (v !== null) return JSON.parse(v); } catch (e) {}
      return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
    },
    set: function (k, v) {
      k = storageKey(k);
      mem[k] = v;
      try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) {}
    },
    forYear: function (k, fy, d) { return this.get((fy === 'FY2029' ? 'ny:' : 'fy2028:') + k, d); },
    reset: function () {
      try {
        var keys = [];
        for (var i = 0; i < localStorage.length; i++) { var key = localStorage.key(i); if (key && key.indexOf(PREFIX) === 0) keys.push(key); }
        keys.forEach(function (key) { localStorage.removeItem(key); });
        localStorage.removeItem('circolis-workspace-modes:v1');
      } catch (e) {}
      Object.keys(mem).forEach(function (k) { delete mem[k]; });
    }
  };

  /* Role names chosen by the customer (Users and roles > Rename roles); what each role may do stays fixed */
  (function () { var L = Store.get('roleLabels', null); if (!L || !D || !D.ROLE_DEFS) return; Object.keys(L).forEach(function (k) { var d = D.ROLE_DEFS[k]; if (d && L[k]) { if (!d.base) d.base = d.name; d.name = L[k]; } }); })();

  /* ---------- Icons ---------- */
  var ICONS = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    list: '<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    check: '<path d="M5 12l4 4 10-10"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2M16 12v4"/>',
    file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/><path d="M9 13h6M9 17h6"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    bell: '<path d="M6 16v-5a6 6 0 0112 0v5l2 2H4z"/><path d="M10 20a2 2 0 004 0"/>',
    link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    download: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M16 4a4 4 0 010 8M22 21c0-3-2-5-4-5.6"/>',
    plug: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 01-12 0zM12 18v4"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
    refresh: '<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    send: '<path d="M4 12l16-8-6 16-3-7z"/>',
    flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    db: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    tree: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
    cart: '<path d="M3 4h2l2.4 11h11l2-8H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    book: '<path d="M4 4h6a3 3 0 013 3v13a2 2 0 00-2-2H4z"/><path d="M20 4h-6a3 3 0 00-3 3v13a2 2 0 012-2h7z"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    history: '<path d="M3 12a9 9 0 103-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
    branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 7v10M18 10c0 4-6 3-11 7"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>',
    leaf: '<path d="M5 19c0-9 6-14 15-15-1 9-6 15-15 15z"/><path d="M5 19l7-7"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'
  };
  function icon(name, cls) {
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(n) { return Number(n).toLocaleString('en-GB'); }

  /* ---------- Who is signed in, and what their roles allow (FFD v1.8, FR-046) ----------
     The persona picked at sign-in is Store key "me". Section approvers and preparers come from Step 1
     (Store "secApprovers", "secPreparers"); other roles from Store "peopleRoles" or the defaults in data.js. */
  /* People the administrator invites by hand (Users and roles > Add a member, Store "invites") are real people in every picker.
     The Users and roles page lists them itself, as invitations. 7 Dec 2026. */
  function registerInvite(v) {
    if (D.PEOPLE.some(function (p) { return p.id === v.id || p.name === v.name; })) return;
    var person = { id: v.id, name: v.name, title: 'Invited ' + (v.at || ''), initials: v.name.split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase(), email: v.email, av: 'alt3', roles: v.acc === 'Ad' ? [{ r: 'Ad', on: ['*'] }] : v.acc === 'V' ? [{ r: (v.eligible || [])[0] === 'As' ? 'As' : 'R', on: ['*'] }] : (v.roles || []).filter(function (r) { return r.r === 'Ad' || r.r === 'R' || r.r === 'As'; }), external: v.acc === 'V' && (v.eligible || [])[0] === 'As' };
    D.PEOPLE.push(person);
    if (PBYID) { PBYID[person.id] = person; PBYNAME[person.name] = person; }
  }
  if (document.body.getAttribute('data-page') !== 'admin') Store.get('invites', []).forEach(registerInvite);
  /* A person the administrator removes (Users page, Store "removedPeople") is gone from every picker, list and role lookup, on every page. */
  if (document.body.getAttribute('data-page') !== 'admin') {
    var gonePeople = Store.get('removedPeople', []) || [];
    if (gonePeople.length) D.PEOPLE = D.PEOPLE.filter(function (p) { return gonePeople.indexOf(p.id) < 0; });
  }
  /* Organisation changes (Reporting setup > Entities, Store "entFx" and "nordicOk") reach every page: renamed, edited (country, owner) and
     added entities are applied to the shared entity list. An entity added here has no datapoints yet ("added": true). */
  (function () {
    var fx = Store.get('entFx', null), map = { KIG01: 'grp', KUB10: 'ukb', KUW11: 'ukw', KED20: 'ie', KIB21: 'es', KBX22: 'nl' };
    function shortOf(n) { return String(n).replace(/^Kestrels+/i, '').replace(/s+(Ltd|LLC|AB|BV|SL|DAC|GmbH|Inc).?$/i, ''); }
    if (fx) {
      Object.keys(fx.rename || {}).forEach(function (c) { var e = map[c] && D.ENTITIES.filter(function (x) { return x.id === map[c]; })[0]; if (e) { e.name = fx.rename[c]; e.short = shortOf(fx.rename[c]) || e.short; } });
      Object.keys(fx.edit || {}).forEach(function (c) { var e = map[c] && D.ENTITIES.filter(function (x) { return x.id === map[c]; })[0], ch = fx.edit[c] || {}; if (e) { if (ch.country) e.country = ch.country; if (ch.owner) e.owner = ch.owner; } });
      Object.keys(fx.inactive || {}).forEach(function (c) { var e = map[c] && D.ENTITIES.filter(function (x) { return x.id === map[c]; })[0]; if (e) e.inactive = fx.inactive[c]; });
    }
    var extra = ((fx && fx.added) || []).slice();
    if (Store.get('nordicOk', false)) extra.push({ code: 'KNO23', name: 'Kestrel Nordic AB', country: 'Sweden', owner: Store.get('nordicOwner', '') });
    extra.forEach(function (a) {
      if (!a || !a.code || D.ENTITIES.some(function (x) { return x.id === a.code; })) return;
      var ch = (fx && fx.edit && fx.edit[a.code]) || {}, nm = (fx && fx.rename && fx.rename[a.code]) || a.name;
      D.ENTITIES.push({ id: a.code, name: nm, short: shortOf(nm) || nm, country: ch.country || a.country, owner: ch.owner || a.owner || '', sites: 0, total: 0, added: true });
    });
  })();
  var PBYID = {}, PBYNAME = {};
  D.PEOPLE.forEach(function (p) { PBYID[p.id] = p; PBYNAME[p.name] = p; });
  var SEC_KEYS = D.SECTIONS.map(function (s) { return s.key; });
  /* ---------- Team allocation (Reporting setup, one per reporting year) ----------
     Every person has one access level: Company administrator, User or Viewer. Preparer, Approver and Contributor are NOT part of a
     person: the administrator allocates them for the year in Reporting setup > Team allocation, one person and role at a time, to one
     or more parts of the work: Report, Double materiality, Disclosures, Data collection.
     Store "teamAlloc" (per year): [{ u: name, r: 'P' | 'Ap' | 'C', p: part, s: [section keys], e: [entity ids] }]. s and e only apply to
     Disclosures and Data collection (empty = every section, every entity). e (Dec 2026): a role can be limited to chosen entities. Everything else (sections, roles, pickers, defaults) is derived from it, on every page. */
  var ALLOC_PARTS = [
    { k: 'report', name: 'Report', roles: ['P', 'Ap', 'C'], one: [], domain: 'report', note: 'The report draft: its preparer, its approver, and contributors who draft or review text' },
    { k: 'dma', name: 'Double materiality', roles: ['P', 'Ap', 'C'], one: ['Ap'], domain: 'dma', note: 'The double materiality assessment. The first preparer leads; preparers and contributors on this page can be invited to single IROs' },
    { k: 'disclosures', name: 'Disclosures', roles: ['P', 'Ap'], one: [], domain: 'data', scoped: true, note: 'Who can be named as preparer or approver of a disclosure requirement' },
    { k: 'collect', name: 'Data collection', roles: ['P', 'Ap', 'C'], one: [], domain: 'data', scoped: true, note: 'Who answers, checks and signs off the datapoints; the approver of a section freezes it' }
  ];
  var ALLOC_ROLES = { P: 'Preparer', Ap: 'Approver', C: 'Contributor' };
  var ALLOC_SECS = ['ESRS 2', 'E', 'S', 'G'];
  function allocPart(k) { return ALLOC_PARTS.filter(function (x) { return x.k === k; })[0]; }
  /* What the dummy year starts with: one person per role, on every part they can hold */
  function allocSeed() {
    var n = { P: 'Sarah Collins', Ap: 'Daniel Moore', C: 'Aisha Khan' };
    return [
      { u: n.P, r: 'P', p: 'report' }, { u: n.Ap, r: 'Ap', p: 'report' }, { u: n.C, r: 'C', p: 'report' },
      { u: n.P, r: 'P', p: 'dma' }, { u: n.Ap, r: 'Ap', p: 'dma' }, { u: n.C, r: 'C', p: 'dma' },
      { u: n.P, r: 'P', p: 'disclosures' }, { u: n.Ap, r: 'Ap', p: 'disclosures' },
      { u: n.P, r: 'P', p: 'collect' }, { u: n.Ap, r: 'Ap', p: 'collect' }, { u: n.C, r: 'C', p: 'collect' }
    ];
  }
  function alloc() {
    var a = Store.get('teamAlloc', null);
    if (a === null) a = isBlank() || isNew() ? [] : allocSeed();
    return a.filter(function (x) { return PBYNAME[x.u]; });
  }
  function allocSave(list) { Store.set('teamAlloc', list); }
  /* Names allocated to a role in a part, first allocated first. sec narrows Disclosures / Data collection to one section. */
  function team(part, role, sec, ent) {
    var out = [];
    alloc().forEach(function (a) {
      if (a.p !== part || a.r !== role) return;
      if (sec && a.s && a.s.length && a.s.indexOf(sec) < 0) return;
      if (ent && a.e && a.e.length && a.e.indexOf(ent) < 0) return;
      if (out.indexOf(a.u) < 0) out.push(a.u);
    });
    return out;
  }
  /* The year's team: each person holds one or more roles (Preparer, Approver, Contributor), then is switched on, role by role, for the
     pages they work on. Store "teamRoster": [{ u: name, rs: [roles] }]. People who only appear in the allocation (seed, copy from
     last year) are added automatically. */
  var ROLE_ORDER = ['P', 'Ap', 'C'];
  function sortRoles(rs) { return ROLE_ORDER.filter(function (r) { return rs.indexOf(r) >= 0; }); }
  function roster() {
    var out = (Store.get('teamRoster', null) || []).filter(function (x) { return PBYNAME[x.u]; }).map(function (x) { return { u: x.u, rs: x.rs ? x.rs.slice() : (x.r ? [x.r] : []) }; });
    alloc().forEach(function (a) {
      var m = out.filter(function (x) { return x.u === a.u; })[0];
      if (!m) { m = { u: a.u, rs: [] }; out.push(m); }
      if (m.rs.indexOf(a.r) < 0) m.rs.push(a.r);
    });
    out.forEach(function (m) { m.rs = sortRoles(m.rs); });
    return out;
  }
  function rosterSave(list) { Store.set('teamRoster', list.map(function (m) { return { u: m.u, rs: sortRoles(m.rs || (m.r ? [m.r] : [])) }; })); }
  function rosterRoles(name) { var m = roster().filter(function (x) { return x.u === name; })[0]; return m ? m.rs : []; }
  function rosterAdd(name, roles) {
    var P = person(name); roles = sortRoles([].concat(roles || []));
    if (!P) return { error: 'Choose a person.' };
    if (!roles.length) return { error: 'Choose at least one role.' };
    var acc = accessOf(P);
    /* WF-02 step 4 (Dec 2026): an administrator can also be preparer, approver or delegate. Only Viewers cannot. */
    if (acc === 'V') return { error: P.name.split(' ')[0] + ' is a Viewer: read-only access.' };
    var list = roster(), m = list.filter(function (x) { return x.u === name; })[0];
    if (m) m.rs = sortRoles(m.rs.concat(roles)); else list.push({ u: name, rs: roles });
    rosterSave(list);
    return { added: !m };
  }
  /* Switching a role off clears the pages that person held in that role */
  function rosterSetRoles(name, roles) {
    roles = sortRoles([].concat(roles || []));
    var list = roster(), m = list.filter(function (x) { return x.u === name; })[0];
    if (!m) return { error: 'Not in the team.' };
    if (!roles.length) return { error: 'Keep at least one role, or remove ' + name.split(' ')[0] + ' from the team.' };
    var gone = m.rs.filter(function (r) { return roles.indexOf(r) < 0; }), dropped = [];
    if (gone.length) {
      allocOf(name).forEach(function (a) { if (gone.indexOf(a.r) >= 0) dropped.push(a); });
      allocSave(alloc().filter(function (a) { return !(a.u === name && gone.indexOf(a.r) >= 0); }));
      dropped.forEach(function (a) { allocRelease(name, a.r, a.p); });
    }
    m.rs = roles; rosterSave(list);
    return { changed: true, dropped: dropped };
  }
  function rosterRemove(name) {
    allocRemovePerson(name);
    rosterSave(roster().filter(function (x) { return x.u !== name; }));
  }
  function allocOf(name) { return alloc().filter(function (a) { return a.u === name; }); }
  function sectionOfStd(std) { return D.SECTIONS.filter(function (s) { return (s.stds || []).indexOf(std) >= 0; })[0]; }
  /* The preparer a topic starts with, before anyone is named for it on Disclosures: the first allocated Disclosures preparer */
  function topicDefault(std) {
    if (isBlank()) return '';
    var t = D.STDS.filter(function (x) { return x.code === std; })[0];
    if (!t || !t.owner || t.owner === 'To assign') return '';
    var sec = sectionOfStd(std);
    return team('disclosures', 'P', sec ? sec.key : '')[0] || '';
  }
  function secOverlap(a, b) {
    var x = a.s && a.s.length ? a.s : ALLOC_SECS, y = b.s && b.s.length ? b.s : ALLOC_SECS;
    if (a.e && a.e.length && b.e && b.e.length && !a.e.some(function (k) { return b.e.indexOf(k) >= 0; })) return false;   /* different entities never overlap */
    return x.some(function (k) { return y.indexOf(k) >= 0; });
  }
  /* Nobody approves their own work: the entry (if any) that stops this person taking this role here */
  function allocClash(entry, list) {
    var def = allocPart(entry.p), opps = entry.r === 'Ap' ? ['P', 'C'] : ['Ap'];
    return (list || alloc()).filter(function (a) { var d = allocPart(a.p); return a.u === entry.u && opps.indexOf(a.r) >= 0 && d && def && d.domain === def.domain && secOverlap(a, entry); })[0] || null;
  }
  /* Entities a person covers in a role on a part; null = every entity */
  function allocEnts(name, part, role) {
    var l = alloc().filter(function (a) { return a.u === name && a.p === part && (!role || a.r === role); });
    if (!l.length || l.some(function (a) { return !a.e || !a.e.length; })) return null;
    return l.reduce(function (o, a) { return o.concat(a.e); }, []);
  }
  /* May the signed-in person work on this entity's data? Only limits people whose role is limited to chosen entities. */
  function entOk(ent, role) {
    var l = allocEnts(me().name, 'collect', role); return !l || !ent || l.indexOf(ent) >= 0;
  }
  /* Clear what a person held through this allocation: topic and requirement assignments on Disclosures, datapoints given to them */
  function allocRelease(name, role, part) {
    var clear = function (k) { var m = Store.get(k, {}), ch = false; Object.keys(m).forEach(function (x) { if (m[x] === name) { delete m[x]; ch = true; } }); if (ch) Store.set(k, m); };
    if (part === 'disclosures' && role === 'P') { clear('stdOwners'); clear('drOwners'); }
    if (part === 'disclosures' && role === 'Ap') { clear('stdApprovers'); clear('drApprovers'); }
    if (part === 'collect' && role === 'C') clear('dpOwners');
  }
  function allocRemove(name, role, part) {
    allocSave(alloc().filter(function (a) { return !(a.u === name && a.r === role && a.p === part); }));
    allocRelease(name, role, part);
  }
  function allocRemovePerson(name) {
    allocOf(name).forEach(function (a) { allocRelease(name, a.r, a.p); });
    allocSave(alloc().filter(function (a) { return a.u !== name; }));
    if (Store.get('teamRoster', null)) rosterSave(Store.get('teamRoster', []).filter(function (x) { return x.u !== name; }));
  }
  /* Allocate one person, in one role, to one or more parts. Returns { error } or { replaced: [{ part, name }], parts: n } */
  function allocAdd(name, role, parts, secsSel, entsSel) {
    var P = person(name);
    if (!P) return { error: 'Choose a person.' };
    if (!ALLOC_ROLES[role]) return { error: 'Choose a role.' };
    if (!parts || !parts.length) return { error: 'Tick at least one part.' };
    var acc = accessOf(P);
    if (acc === 'V') return { error: P.name.split(' ')[0] + ' is a Viewer: read-only access. Change the access level on the Users page first.' };
    var list = alloc().slice(), replaced = [], err = '';
    parts.forEach(function (pk) {
      if (err) return;
      var def = allocPart(pk); if (!def) return;
      if (def.roles.indexOf(role) < 0) { err = ALLOC_ROLES[role] + ' does not apply to ' + def.name + '.'; return; }
      var entry = { u: name, r: role, p: pk };
      if (def.scoped && secsSel && secsSel.length && secsSel.length < ALLOC_SECS.length) entry.s = secsSel.slice();
      if (def.scoped && entsSel && entsSel.length) entry.e = entsSel.slice();
      /* Nobody approves their own work: the same person cannot prepare and approve in the same area */
      var clash = allocClash(entry, list);
      if (clash) { err = P.name.split(' ')[0] + ' already ' + (clash.r === 'Ap' ? 'approves' : clash.r === 'P' ? 'prepares' : 'contributes to') + ' ' + allocPart(clash.p).name + '. Nobody approves their own work.'; return; }
      list = list.filter(function (a) {
        if (a.u === name && a.r === role && a.p === pk) return false;
        if (def.one.indexOf(role) >= 0 && a.p === pk && a.r === role) { replaced.push({ part: pk, name: a.u, role: role }); return false; }
        return true;
      });
      list.push(entry);
    });
    if (err) return { error: err };
    allocSave(list);
    replaced.forEach(function (x) { allocRelease(x.name, x.role, x.part); });
    return { replaced: replaced, parts: parts.length };
  }
  /* One line for lists: "Preparer · Report, Double materiality; Contributor · Data collection" */
  function allocLine(name) {
    var by = {};
    allocOf(name).forEach(function (a) { var d = allocPart(a.p); (by[a.r] = by[a.r] || []).push(d ? d.name : a.p); });
    return ['P', 'Ap', 'C'].filter(function (r) { return by[r]; }).map(function (r) { return ALLOC_ROLES[r] + ' · ' + by[r].join(', '); }).join('; ');
  }
  function sections() {
    var due = Store.get('secDue', {});
    return D.SECTIONS.map(function (s) {
      var ap, pr = '';
      if (s.key === 'DMA') { ap = team('dma', 'Ap')[0] || ''; pr = team('dma', 'P')[0] || ''; }
      else if (s.key === 'Report') { ap = team('report', 'Ap')[0] || ''; pr = team('report', 'P')[0] || ''; }
      else ap = team('collect', 'Ap', s.key)[0] || team('disclosures', 'Ap', s.key)[0] || '';
      return Object.assign({}, s, { approver: ap, preparer: pr, due: due[s.key] || s.due });
    });
  }
  function section(key) { return sections().filter(function (s) { return s.key === key; })[0]; }
  function person(x) { return PBYID[x] || PBYNAME[x] || null; }

  /* ---------- Delegates (WF-02 step 4, Dec 2026) ----------
     One delegate per section and per role, not one per person. A delegate can never be on the other side of the same section
     (nobody approves their own work). Store "secDelegates" (per year): { 'DMA:P': name, 'DMA:Ap': name, ... }. */
  var DELEG_SECS = [
    { k: 'DMA', name: 'Double materiality', p: 'dma' }, { k: 'Disc', name: 'Disclosures', p: 'disclosures' },
    { k: 'ESRS 2', name: 'ESRS 2', p: 'collect', s: 'ESRS 2' }, { k: 'E', name: 'Environment', p: 'collect', s: 'E' },
    { k: 'S', name: 'Social', p: 'collect', s: 'S' }, { k: 'G', name: 'Governance', p: 'collect', s: 'G' },
    { k: 'Report', name: 'Final report', p: 'report' }
  ];
  function delegSec(k) { return DELEG_SECS.filter(function (x) { return x.k === k; })[0]; }
  function delegHolders(k, role) { var x = delegSec(k); return x ? team(x.p, role, x.s) : []; }
  function delegSeed() {
    var m = {}; DELEG_SECS.forEach(function (x) { m[x.k + ':P'] = 'Aisha Khan'; m[x.k + ':Ap'] = 'James Okafor'; }); return m;
  }
  function delegates() { return Store.get('secDelegates', null) || (isBlank() || isNew() ? {} : delegSeed()); }
  function delegateOf(k, role) { return delegates()[k + ':' + role] || ''; }
  /* Why this person cannot be the delegate; '' when they can */
  function delegBlocked(name, k, role) {
    var P = person(name), x = delegSec(k), one = String(name || '').split(' ')[0]; if (!P || !x) return 'Choose a person.';
    if (accessOf(P) === 'V') return one + ' has read-only access.';
    if (delegHolders(k, role).indexOf(P.name) >= 0) return one + ' already ' + (role === 'P' ? 'prepares' : 'approves') + ' ' + x.name + '.';
    var opps = role === 'Ap' ? ['P', 'C'] : ['Ap'], dom = allocPart(x.p).domain, me1 = { s: x.s ? [x.s] : [] };
    var hit = alloc().filter(function (a) { var d = allocPart(a.p); return a.u === P.name && opps.indexOf(a.r) >= 0 && d && d.domain === dom && secOverlap(a, me1); })[0];
    if (hit) return one + ' ' + (hit.r === 'Ap' ? 'approves' : hit.r === 'P' ? 'prepares' : 'contributes to') + ' ' + allocPart(hit.p).name + ', so cannot cover the ' + (role === 'Ap' ? 'approver' : 'preparer') + ' of ' + x.name + '.';
    if (delegateOf(k, role === 'P' ? 'Ap' : 'P') === P.name) return one + ' is already the delegate of the ' + (role === 'P' ? 'approver' : 'preparer') + ' of ' + x.name + '.';
    return '';
  }
  function delegSet(k, role, name) {
    var m = Object.assign({}, delegates()), key = k + ':' + role;
    if (name) { var why = delegBlocked(name, k, role); if (why) return { error: why }; m[key] = name; } else delete m[key];
    Store.set('secDelegates', m); return { ok: true };
  }
  /* Sections that have a preparer or approver but nobody valid to cover them */
  function delegGaps() {
    var g = [];
    DELEG_SECS.forEach(function (x) {
      ['P', 'Ap'].forEach(function (r) {
        if (!delegHolders(x.k, r).length) return;
        var d = delegateOf(x.k, r), word = r === 'P' ? 'preparer' : 'approver';
        if (!d) g.push({ k: x.k, role: r, t: x.name + ': no delegate for the ' + word });
        else if (delegBlocked(d, x.k, r)) g.push({ k: x.k, role: r, t: x.name + ': ' + delegBlocked(d, x.k, r) });
      });
    });
    return g;
  }
  /* Parts of the work without a preparer, approver or contributor */
  function allocGaps() {
    var g = [], LONG = { 'ESRS 2': 'ESRS 2', E: 'Environment', S: 'Social', G: 'Governance' };
    ALLOC_PARTS.forEach(function (def) {
      def.roles.forEach(function (role) {
        if (role === 'C' && def.k !== 'collect') return;
        var word = role === 'P' ? 'preparer' : role === 'Ap' ? 'approver' : 'contributor';
        if (!team(def.k, role).length) { g.push({ part: def.k, role: role, t: def.name + ' has no ' + word }); return; }
        if (!def.scoped || role === 'C') return;
        var miss = ALLOC_SECS.filter(function (k) { return !team(def.k, role, k).length; });
        if (miss.length) g.push({ part: def.k, role: role, t: def.name + ': no ' + word + ' for ' + miss.map(function (k) { return LONG[k]; }).join(', ') });
      });
    });
    return g;
  }

  /* ---------- What must be ready before a step opens (WF-01 and WF-02, Dec 2026) ----------
     minSettings: without the minimum settings the reporting setup cannot start.
     setupNeeds: the DMA opens only when every part of the reporting setup is complete. The calendar is optional, so it is not here. */
  var WS_OPENED = '9 Feb 2029';   /* the day Circolis opened the (Empty) workspace for its administrator */
  var MON12 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dayNo(s) { var p = String(s || '').trim().split(/\s+/), t = Date.UTC(+p[2], MON12.indexOf(p[1]), +p[0]); return isNaN(t) ? null : Math.round(t / 864e5); }
  function wsAge() { return dayNo(D.TENANT.today) - dayNo(WS_OPENED); }
  function minSettings() {
    if (!isB() || !isBlank()) return [];
    var g = [], fx = Store.get('entFx', null) || {};
    if (!Store.get('orgProfile', null)) g.push({ t: 'Organisation profile: check it and save it', href: 'company-b.html?view=org#profile' });
    if (!(Store.get('nace', []) || []).length) g.push({ t: 'Main activity (NACE)', href: 'company-b.html?view=org#profile' });
    if (!Store.get('orgLoaded', false) && !(fx.added || []).length) g.push({ t: 'Legal entities: add at least one', href: 'company-b.html?view=org#entities' });
    return g;
  }
  function setupNeeds() {
    if (!isB() || !isBlank() || isNew()) return [];
    var g = minSettings();
    if (!Store.get('yrSet', null)) g.push({ t: 'Reporting year, comparative year and standard', href: 'company-b.html#year' });
    if (!Store.get('yrComp', '')) g.push({ t: '“In compliance with” or “With reference to” the standard', href: 'company-b.html#year' });
    allocGaps().forEach(function (x) { g.push({ t: x.t, href: 'company-b.html#access' }); });
    var dg = delegGaps(); if (dg.length) g.push({ t: dg.length === 1 ? dg[0].t : dg.length + ' roles have no delegate', href: 'company-b.html#confirm' });
    return g;
  }
  /* The DMA date has passed while the reporting setup is still open */
  function dmaOverdue() {
    if (!isB() || !isBlank() || isNew() || stepDone('org')) return '';
    var d = (Store.get('secDue', {}) || {}).DMA, n = dayNo(d);
    return d && n !== null && n < dayNo(D.TENANT.today) ? d : '';
  }
  function adminNames() { return D.PEOPLE.filter(function (p) { return hasAd(p); }).map(function (p) { return p.name; }); }
  function hasAd(p) { return rolesOf(p).some(function (r) { return r.r === 'Ad'; }); }
  function yearRole(p) {
    p = typeof p === 'string' ? person(p) : p;
    return p ? (Store.get('annualRoles', {})[p.id] || '') : '';
  }
  function rolesOf(p) {
    p = typeof p === 'string' ? person(p) : p; if (!p) return [];
    var declared = yearRole(p);
    if (declared === 'R') return [{ r: 'R', on: ['*'], annual: true }];
    /* Access roles (administrator, internal reviewer, external assurance) come with the person. Preparer, Approver and Contributor
       come only from Team allocation: section approvers and the DMA / Report preparers from the sections, topic preparers from the
       Disclosures defaults, contributors from their allocation. */
    var base = (Store.get('peopleRoles', {})[p.id] || p.roles || []).filter(function (r) { return r.r === 'Ad' || r.r === 'R' || r.r === 'As'; }).map(function (r) { return { r: r.r, on: (r.on || ['*']).slice(), until: r.until }; });
    sections().forEach(function (s) {
      if (s.approver === p.name) base.push({ r: 'Ap', on: [s.key], section: true });
      if (s.preparer === p.name) base.push({ r: 'P', on: [s.key], section: true });
    });
    var dflt = []; D.STDS.forEach(function (t) { if (topicDefault(t.code) === p.name) dflt.push(t.code); });
    if (dflt.length) base.push({ r: 'P', on: dflt });
    alloc().forEach(function (a) {
      if (a.u !== p.name) return;
      if (a.r === 'C') { base.push({ r: 'C', on: ['*'] }); return; }
      if (a.p === 'report' && !base.some(function (r) { return r.r === a.r && r.on.indexOf('Report') >= 0; })) base.push({ r: a.r, on: ['Report'] });
      if (a.p !== 'disclosures' && a.p !== 'collect') return;
      var keys = a.s && a.s.length ? a.s : ALLOC_SECS;
      /* Approvers of a section freeze it; Data collection preparers prepare every topic in the sections they are allocated */
      if (a.r === 'Ap') base.push({ r: 'Ap', on: keys.slice(), section: true });
      if (a.r === 'P' && a.p === 'collect') D.SECTIONS.forEach(function (x) { if (keys.indexOf(x.key) >= 0) base.push({ r: 'P', on: (x.stds || []).slice() }); });
    });
    /* Step 3 assignments (Disclosures and owners) also give roles: preparer per topic (stdOwners) or per DR
       (drOwners), approver per topic (stdApprovers) or per DR (drApprovers). A topic reassigned there replaces the default. */
    var so = Store.get('stdOwners', {}), dro = Store.get('drOwners', {}), sa = Store.get('stdApprovers', {}), dra = Store.get('drApprovers', {});
    var stdOfDr = function (dr) { return /^(GOV|SBM|IRO|BP)/.test(dr) ? 'ESRS 2' : dr.split('-')[0]; };
    base.forEach(function (r) { if (r.r === 'P') r.on = r.on.filter(function (o) { return !(so[o] && so[o] !== p.name); }); });
    var addP = [], addAp = [];
    Object.keys(so).forEach(function (k) { if (so[k] === p.name) addP.push(k); });
    Object.keys(dro).forEach(function (k) { if (dro[k] === p.name) addP.push(stdOfDr(k)); });
    Object.keys(sa).forEach(function (k) { if (sa[k] === p.name) addAp.push(k); });
    Object.keys(dra).forEach(function (k) { if (dra[k] === p.name) addAp.push(stdOfDr(k)); });
    if (addP.length) base.push({ r: 'P', on: addP });
    if (addAp.length) base.push({ r: 'Ap', on: addAp });
    base = base.filter(function (r) { return r.on.length || (r.r !== 'Ap' && r.r !== 'P'); });
    if (declared === 'C') {
      base = base.filter(function (r) { return r.r !== 'R' && r.r !== 'As'; });
      base.push({ r: 'C', on: ['*'], annual: true });
    }
    // Merge entries of the same role
    var out = {}; base.forEach(function (r) { out[r.r] = out[r.r] || { r: r.r, on: [] }; r.on.forEach(function (o) { if (out[r.r].on.indexOf(o) < 0) out[r.r].on.push(o); }); });
    return ['Ad', 'P', 'Ap', 'C', 'R', 'As'].filter(function (k) { return out[k]; }).map(function (k) { return out[k]; });
  }
  /* Who may be picked for a task (Tejas, 7 Dec 2026): only people who hold the role, wherever people are listed: dropdowns,
     mentions, comments, requests. codes = 'P', 'Ap', ['C', 'P']… A role counts if it was given at the invitation
     (peopleRoles or data.js) or comes from a section. not = names to leave out (the person in the opposite role, yourself). */
  function eligible(codes, not, part) {
    codes = [].concat(codes); not = [].concat(not || []);
    var list = alloc();
    return D.PEOPLE.filter(function (p) {
      if (not.indexOf(p.name) >= 0 || (window.DSB && DSB.invited && !DSB.invited(p.id))) return false;
      return list.some(function (a) { return a.u === p.name && codes.indexOf(a.r) >= 0 && (!part || a.p === part); });
    });
  }
  /* Access level (FR-050): Ad if they administer, V if they only read (Reviewer, External assurance), else U. */
  function accessOf(p) {
    var rs = rolesOf(p).map(function (r) { return r.r; });
    if (rs.indexOf('Ad') >= 0) return 'Ad';
    return rs.length && rs.every(function (c) { return c === 'R' || c === 'As'; }) ? 'V' : 'U';
  }
  /* Design B: nobody signed in yet means day one, so the company administrator (the first person in) */
  function me() { var d = isB() ? 'james' : 'sarah'; return PBYID[Store.get('me', d)] || PBYID[d]; }
  function myRoles() { return rolesOf(me()); }
  function hasRole(code, on) {
    return myRoles().some(function (r) { return r.r === code && (!on || r.on.indexOf('*') >= 0 || r.on.indexOf(on) >= 0); });
  }
  /* What the signed-in person may do. on = a section key (DMA, ESRS 2, E, S, G, Report), standard or entity. */
  function can(action, on) {
    // Empty-mode administrators can enter drafts; approval and freezing still require assigned approvers.
    if (isB() && isBlank() && hasRole('Ad') && ['dma.prepare', 'report.prepare', 'dp.answer'].indexOf(action) >= 0 && !(action === 'dma.prepare' && hasRole('Ap', 'DMA'))) return true;
    switch (action) {
      case 'admin': case 'edit.org': case 'edit.users': return hasRole('Ad');
      /* One-pagers roles table (p. 50): the approver permits a controlled reopening, with a reason; the administrator can too */
      case 'section.unfreeze': return hasRole('Ad') || (!!on && hasRole('Ap', on));
      case 'evidence.edit': return hasRole('C') || hasRole('P');
      case 'report.files': return hasRole('Ad') || hasRole('P', 'Report');
      case 'assign': return hasRole('Ad') || hasRole('P', 'DMA');
      /* WF-02 (Dec 2026): any administrator can edit the DMA too, unless they approve it */
      case 'dma.prepare': return hasRole('P', 'DMA') || (isB() && hasRole('Ad') && !hasRole('Ap', 'DMA'));
      case 'dma.approve': return hasRole('Ap', 'DMA');
      case 'dp.answer': return hasRole('C', on) || hasRole('P', on);
      case 'dp.prepare': return hasRole('P', on);
      case 'dp.approve': return hasRole('Ap', on);
      case 'section.freeze': return hasRole('Ap', on);
      case 'report.prepare': return hasRole('P', 'Report');
      case 'report.approve': return hasRole('Ap', on || 'Report');
      case 'report.freeze': return hasRole('Ap', 'Report') && section('Report').approver === me().name;
      case 'export': return hasRole('P') || hasRole('Ap') || hasRole('Ad');
      case 'query': return hasRole('As') || hasRole('R');
      case 'read.all': return hasRole('R') || hasRole('As');
      default: return false;
    }
  }
  /* Pages each role works on. Pages outside the app (guide, sign-in, notes) are always open. */
  var ROLE_PAGES = {
    Ad: ['dashboard', 'company', 'dma', 'scope', 'collect', 'report', 'report-preview', 'audit', 'sources', 'admin', 'regulations', 'carbon', 'factors', 'evidence', 'workflow'],
    P: ['dashboard', 'calculations', 'company', 'admin', 'dma', 'scope', 'collect', 'datapoint', 'extract', 'review', 'report', 'report-editor', 'report-preview', 'audit', 'evidence', 'sources', 'factors', 'regulations', 'carbon', 'workflow'],
    Ap: ['dashboard', 'calculations', 'company', 'admin', 'dma', 'scope', 'collect', 'datapoint', 'review', 'approvals', 'report', 'report-editor', 'report-preview', 'audit', 'evidence', 'regulations', 'carbon', 'workflow'],
    /* WF-02: contributors of other sections cannot open the DMA; a DMA contributor can (pageOk below) */
    C: ['dashboard', 'collect', 'datapoint', 'extract', 'evidence', 'workflow'],
    /* WF-01 step 5: settings are open to the Reviewer and to external assurance, read-only */
    As: ['dashboard', 'calculations', 'company', 'admin', 'sources', 'factors', 'dma', 'collect', 'datapoint', 'report', 'report-preview', 'audit', 'evidence', 'workflow'],
    R: ['dashboard', 'calculations', 'carbon', 'regulations', 'company', 'admin', 'sources', 'factors', 'dma', 'scope', 'collect', 'datapoint', 'report', 'report-preview', 'audit', 'evidence', 'workflow']
  };
  var APP_PAGES = ['dashboard', 'calculations', 'company', 'dma', 'scope', 'collect', 'datapoint', 'extract', 'review', 'approvals', 'report', 'report-editor', 'report-preview', 'audit', 'evidence', 'sources', 'admin', 'regulations', 'carbon', 'factors', 'workflow'];
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-example-here]')) setDemo('example', true); });
  function pageOk(p) {
    if (isB() && isBlank() && hasRole('Ad') && ['datapoint', 'report-editor', 'report-preview'].indexOf(p) >= 0) return true;
    if (APP_PAGES.indexOf(p) < 0) return true;
    /* Anyone on the Double materiality page access list can open it, to work on the IROs they are invited to */
    if (p === 'dma' && alloc().some(function (a) { return a.p === 'dma' && a.u === me().name; })) return true;
    return myRoles().some(function (r) { return ROLE_PAGES[r.r].indexOf(p) >= 0; });
  }
  function landing(p) {
    return 'dashboard.html';   /* every role has its own dashboard (Tejas, 7 Dec 2026) */
  }
  function roleChip(code, on, small) {
    var d = D.ROLE_DEFS[code]; if (!d) return '';
    var where = on && on.length && on[0] !== '*' ? ' · ' + on.map(function (o) { var e = D.ENTITIES.filter(function (x) { return x.id === o; })[0]; return e ? e.short : o; }).join(', ') : '';
    return '<span class="role-chip tone-' + d.tone + (small ? ' sm' : '') + '" title="' + esc(d.name + where) + '">' + esc(d.short) + (small ? '' : '<em>' + esc(where) + '</em>') + '</span>';
  }
  function avatar(p, cls) { p = typeof p === 'string' ? person(p) : p; if (!p) return '<span class="avatar ' + (cls || '') + '">?</span>'; return '<span class="avatar ' + (p.av || '') + ' ' + (cls || '') + '" title="' + esc(p.name) + '">' + p.initials + '</span>'; }
  (function () { var p = me(); D.USER = { id: p.id, name: p.name, role: p.title, initials: p.initials }; })();

  /* In-app notifications to a person (FFD: in-app and templated email). Kept per demo session. */
  function notify(to, what, link, from) {
    var list = Store.get('inbox', []);
    (Array.isArray(to) ? to : [to]).filter(Boolean).forEach(function (n) {
      if (n === me().name && !from) return;
      list.unshift({ to: n, what: what, link: link || '', from: from || me().name, t: D.TENANT.today.replace(/ 20\d\d$/, ''), unread: true });
    });
    Store.set('inbox', list.slice(0, 120));
  }
  /* Queries from the Reviewer and external assurance; they always go to the approver (Store "auditQueries", seed in data.js) */
  function queries() { return Store.get('auditQueries', null) || (isBlank() ? [] : D.QUERIES.slice()); }
  function raiseQuery(c, txt) {
    var Q = queries(), n = Q.reduce(function (m, q) { return Math.max(m, +q.id.slice(2)); }, 0) + 1, id = 'Q-' + (n < 10 ? '0' : '') + n, d = new Date();
    var q = { id: id, dp: c.dp || null, dr: c.dr, ent: c.ent || null, from: me().name, to: c.to, t: D.TENANT.today + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2), q: txt, st: 'open', live: true };
    Q.unshift(q); Store.set('auditQueries', Q);
    notify([q.to], 'Query ' + id + ' on ' + esc(q.dp || q.dr) + ': “' + esc(txt.length > 90 ? txt.slice(0, 88) + '…' : txt) + '”', 'audit.html#queries');
    log('Audit', 'Raised query ' + id + ' on ' + (q.dp || q.dr) + ' to ' + q.to, txt, me().name);
    return q;
  }
  function inbox(name) { return Store.get('inbox', []).filter(function (m) { return m.to === (name || me().name); }); }

  /* Fill {{tenant}} style tokens and [data-icon] placeholders in the static page. */
  function hydrate(root) {
    root = root || document;
    root.querySelectorAll('[data-icon]').forEach(function (el) {
      if (!el.querySelector('svg')) el.insertAdjacentHTML('afterbegin', icon(el.getAttribute('data-icon'), el.getAttribute('data-icon-cls') || ''));
    });
    /* Role-aware controls: data-can="dma.approve" or "section.freeze:E" hides the element when the signed-in
       person may not do it; data-can-mode="disable" disables it instead and says why. data-role-only="C,As" shows
       an element only to those roles. */
    root.querySelectorAll('[data-can]').forEach(function (el) {
      var v = el.getAttribute('data-can').split(':'), ok = can(v[0], v[1]);
      if (el.getAttribute('data-can-mode') === 'disable') { el.disabled = !ok; if (!ok) { el.setAttribute('title', 'Not part of your role'); el.classList.add('no-role'); } }
      else el.hidden = !ok;
    });
    root.querySelectorAll('[data-role-only]').forEach(function (el) {
      var want = el.getAttribute('data-role-only').split(','); el.hidden = !want.some(function (c) { return hasRole(c.trim()); });
    });
    root.querySelectorAll('[data-t]').forEach(function (el) {
      var k = el.getAttribute('data-t');
      if (D.TENANT[k]) el.textContent = D.TENANT[k];
    });
    /* data-optional="EXT-06": a feature shown in the prototype that is optional, not in the Howden pilot estimate. */
    root.querySelectorAll('[data-optional]').forEach(function (el) {
      if (el.getAttribute('data-opt-done')) return;
      el.setAttribute('data-opt-done', '1');
      var id = el.getAttribute('data-optional');
      el.insertAdjacentHTML(el.getAttribute('data-optional-at') || 'beforeend', '<span class="opt-badge" data-ext="' + id + '" title="Circolis platform feature that comes after the Howden pilot (' + id + ').">Optional · after pilot</span>');
    });
    /* Less text (Flavia, 25 Nov): a card or page description becomes an info icon next to its title; the text shows on hover or focus.
       In the simple view the paragraph itself is hidden by CSS; with Details on, the paragraph shows and the icon hides. */
    root.querySelectorAll('.card-h .t, .page-head .titles').forEach(function (t) {
      if (t.getAttribute('data-tip-done')) return;
      var h = t.querySelector('h1, h2'), p = t.querySelector(':scope > p');
      if (!h || !p || !p.textContent.trim()) return;
      t.setAttribute('data-tip-done', '1');
      var tip = p.textContent.replace(/\s+/g, ' ').trim();
      h.insertAdjacentHTML('beforeend', '<span class="info-tip" tabindex="0" role="note" aria-label="' + esc(tip) + '" data-tip="' + esc(tip) + '">i</span>');
    });
    /* data-reqs="FR-005,FR-010": the Howden requirements a screen covers, linked to the coverage page (internal build only). */
    root.querySelectorAll('[data-reqs]').forEach(function (el) {
      if (el.getAttribute('data-done')) return;
      if (!FULL) { el.setAttribute('data-done', '1'); el.hidden = true; return; }
      el.setAttribute('data-done', '1');
      el.classList.add('reqs');
      el.innerHTML = '<span>Howden requirements</span>' + el.getAttribute('data-reqs').split(',').map(function (r) {
        r = r.trim(); return '<a class="code" href="coverage.html#' + r + '">' + r + '</a>';
      }).join('');
    });
  }

  /* ---------- Client demo build (3 Dec 2026) ----------
     Hosted with the client access code: no internal pages (estimate, coverage, notes, AI extraction) and no links to them.
     Full view: running locally, or signed in with the internal code (the gate sets circolis_view=full). */
  var FULL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || /(^|;\s*)circolis_view=full(;|$)/.test(document.cookie);
  var INTERNAL_LINK = /(^|\/)(notes|coverage|circolis-scope|extract|user-flow|csrd-journey)(-b)?\.html/;
  function stripInternal(root) {
    if (FULL || !root || !root.querySelectorAll) return;
    root.querySelectorAll('a[href]').forEach(function (a) {
      if (!INTERNAL_LINK.test(a.getAttribute('href'))) return;
      if (a.classList.contains('tile') || a.closest('nav') || a.closest('.ai-grid')) { a.remove(); return; }
      var sp = document.createElement('span'); sp.className = a.className; sp.innerHTML = a.innerHTML; a.replaceWith(sp);
    });
  }
  if (!FULL) {
    document.documentElement.classList.add('client-build');
    var mo = new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { stripInternal(n.parentNode || n); } }); }); });
    document.addEventListener('DOMContentLoaded', function () { stripInternal(document); mo.observe(document.body, { childList: true, subtree: true }); });
  }

  /* ---------- Shell ---------- */
  function stepOf(p) {
    for (var i = 0; i < D.STEPS.length; i++) if (D.STEPS[i].pages.indexOf(p) >= 0) return D.STEPS[i];
    return null;
  }
  /* Where the data stands: missing datapoints, values to check, what is ready for the report. */
  /* Dummy data (Design B, example mode) always has data collection at 100%: every missing value counts as received and every check as accepted,
     so the report can be drafted straight away. Empty mode is untouched: it counts the datapoints the team really submits. */
  (function seedDummyComplete() {
    try {
      if (!isB() || isBlank()) return;
      var gs = {}, cs = {};
      D.GAPS.forEach(function (g) { if (!g.relief) gs[g.id] = 'received'; });
      D.CHECKS.forEach(function (c) { cs[c.id] = 'accepted'; });
      Store.set('gapState', gs); Store.set('checkState', cs);
      /* Two example people who both prepare and approve, each approving the other's disclosures (set once; the Disclosures page can change it) */
      if (!Store.get('dummyPairSeeded', false)) {
        var dro = Store.get('drOwners', {}), dra = Store.get('drApprovers', {});
        ['E1-7', 'E1-8'].forEach(function (c) { dro[c] = 'Sarah Collins'; dra[c] = 'Daniel Moore'; });
        ['S1-2', 'S1-3'].forEach(function (c) { dro[c] = 'Sarah Collins'; dra[c] = 'Daniel Moore'; });
        Store.set('drOwners', dro); Store.set('drApprovers', dra); Store.set('dummyPairSeeded', true);
      }
    } catch (e) {}
  })();
  function dataState() {
    var gs = Store.get('gapState', {});   // gap id -> 'notified' | 'received'
    var cs = Store.get('checkState', {}); // check id -> 'asked' | 'accepted'
    var st = { missing: 0, relief: 0, received: 0, gapRows: 0, notified: 0, checksOpen: 0, owners: {} };
    if (isB() && isBlank()) {
      var received = 0, checked = 0;
      D.STDS.forEach(function (std) { std.drs.forEach(function (dr) {
        var rows = Store.get('dpwB:' + dr[0], { rows: {} }).rows || {};
        Object.keys(rows).forEach(function (id) { var status = rows[id].st; if (['submitted', 'reviewed', 'approved'].indexOf(status) >= 0) received++; if (['reviewed', 'approved'].indexOf(status) >= 0) checked++; });
      }); });
      st.required = D.TOTAL_DP; st.collected = Math.min(st.required, received); st.ready = Math.min(st.collected, checked);
      st.missing = st.required - st.collected; st.checksOpen = st.collected - st.ready; st.pct = Math.round(st.collected / st.required * 100); st.issues = st.missing + st.checksOpen;
      st.complete = !st.issues; st.toNotify = []; return st;
    }
    D.GAPS.forEach(function (g) {
      if (g.relief) { st.relief += g.n; return; }
      if (gs[g.id] === 'received') { st.received += g.n; return; }
      st.missing += g.n; st.gapRows++;
      if (gs[g.id] === 'notified') st.notified++; else st.owners[g.owner] = true;
    });
    st.checksOpen = D.CHECKS.filter(function (c) { return cs[c.id] !== 'accepted'; }).length;
    st.collected = D.TOTAL_DP - st.relief - st.missing;
    st.ready = st.collected - st.checksOpen;
    st.required = D.TOTAL_DP - st.relief;
    st.issues = st.gapRows + st.checksOpen;
    st.complete = st.issues === 0;
    st.pct = st.complete ? 100 : Math.round(st.collected / D.TOTAL_DP * 100);   // nothing missing and nothing to check: data collection is 100%, relief items are not counted against it
    st.toNotify = Object.keys(st.owners);
    return st;
  }

  /* Audit log: every action in the demo adds an entry (shown on the audit log page). */
  function log(step, what, detail, who) {
    var now = new Date();
    var hh = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
    var list = Store.get('auditLog', []);
    list.unshift({ t: D.TENANT.today.replace(/ 20\d\d$/, '') + ' ' + hh, step: step, who: who || D.USER.name, what: what, detail: detail || '', you: true });
    Store.set('auditLog', list.slice(0, 200));
  }

  /* ---------- Reporting year ----------
     FY2028 is the work-in-progress demo. FY2029 is the same workspace on day zero of a new year: empty,
     with a guided checklist on the dashboard. New-year demo state uses Store keys that start with "ny:". */
  function cycleFy() { var fy = Store.get('cycle', 'FY2028'); return fy === 'FY2029' ? fy : 'FY2028'; }
  function cycle() { var fy = cycleFy(); return D.YEARS.filter(function (y) { return y.fy === fy; })[0]; }
  function isNew() { return cycleFy() === 'FY2029'; }
  /* The administrator chooses the reporting year in Set up (Parul, 4 Dec 2026). Until then a blank workspace has none. */
  function yearSet() { return !isBlank() || !!Store.get('yrSet', null); }
  function fyLabel() { return yearSet() ? cycleFy() : 'Year not set'; }
  function setCycle(fy, toDash) {
    if (fy === 'FY2027') { toast('FY2027 is published and locked. In the full build it opens read-only.'); return; }
    Store.set('cycle', fy);
    log('Platform', 'Switched to ' + fy, fy === 'FY2029' ? 'New reporting year, not started' : 'Work in progress');
    location.href = nav(fy === 'FY2029' || toDash ? 'dashboard.html' : location.pathname.split('/').pop() || 'dashboard.html');
  }
  /* Flavia, 27 Nov 2026: the next year cannot start while this one is in progress, so it is not offered here
     (the FY2029 day-zero demo opens from the demo guide on index.html). Years before Circolis take summary
     figures from a template, so year-on-year comparison works from the first year. */
  var PAST = [{ fy: 'FY2026', label: 'Reporting year 2026' }, { fy: 'FY2025', label: 'Reporting year 2025' }];
  function uploadHistory(fy) {
    log('Reporting year', 'Downloaded the historical data template for ' + fy, 'Summary figures only, for year-on-year comparison');
    toast('Template for ' + fy + ' downloaded. Add the summary figures and upload it to compare years from year one.');
  }
  function openYears() {
    var cur = cycleFy();
    var yrs = D.YEARS.filter(function (y) { return y.state !== 'new' || y.fy === cur; });
    openModal({
      eyebrow: esc(D.TENANT.name), title: 'Reporting year',
      sub: 'Each year has its own DMA, data collection, approvals and report. The next year opens when this one is published.',
      body: '<div class="list">' + yrs.map(function (y) {
        var b = y.state === 'locked' ? '<span class="badge ok">Published</span>' : y.state === 'new' ? '<span class="badge">' + y.st + '</span>' : '<span class="badge info">' + y.st + '</span>';
        var act = y.fy === cur ? '<span class="muted" style="font-size:12.5px">Open now</span>' : '<button class="btn sm" type="button" data-year="' + y.fy + '">' + (y.state === 'locked' ? 'View' : 'Open') + '</button>';
        return '<div class="list-item"><span class="ic-box">' + icon(y.state === 'locked' ? 'lock' : 'cal') + '</span><div class="grow"><strong>' + y.label + '</strong><p>' + (y.state === 'locked' ? 'Published with Circolis' : y.period) + '</p></div>' + b + act + '</div>';
      }).join('') + PAST.map(function (y) {
        return '<div class="list-item"><span class="ic-box">' + icon('upload') + '</span><div class="grow"><strong>' + y.label + '</strong><p>Before Circolis · summary figures only</p></div><button class="btn sm" type="button" data-hist="' + y.fy + '">Upload historical data</button></div>';
      }).join('') + '</div>'
    });
  }
  /* Step pages that have nothing to show on day zero of a new year. */
  var NEW_EMPTY = { calculations: 'Data collection', review: 'Data collection', approvals: 'Data collection', report: 'Approval', 'report-preview': 'Approval', audit: '', extract: 'Data collection', datapoint: 'Data collection' };
  function applyNewYear() {
    if (isB() && isBlank()) return;
    if (!isNew()) return;
    document.body.classList.add('new-year');
    var main = document.querySelector('main.page');
    if (!main || !Object.prototype.hasOwnProperty.call(NEW_EMPTY, page)) return;
    Array.prototype.forEach.call(main.children, function (c) { if (!c.classList.contains('page-head') && c.id !== 'page-foot' && c.id !== 'page-back' && !c.hasAttribute('data-gate-keep')) c.classList.add('ny-hide'); });
    var after = NEW_EMPTY[page];
    var head = main.querySelector('.page-head');
    var box = '<section class="card empty-state"><span class="ic-box">' + icon('cal') + '</span><h2>Nothing here yet for ' + cycleFy() + '</h2>' +
      '<p>' + (after ? 'This step opens when ' + after.toLowerCase() + ' for reporting year 2029 is under way.' : 'Every action in reporting year 2029 will be recorded here.') + '</p>' +
      '<div class="row"><a class="btn primary" href="dashboard.html">Open the 2029 checklist' + icon('arrow', 'sm') + '</a><button class="btn" type="button" data-year="FY2028">Back to 2028 (work in progress)</button></div></section>';
    if (head) head.insertAdjacentHTML('afterend', box); else main.insertAdjacentHTML('afterbegin', box);
  }

  /* ---------- Demo mode and step order ----------
     blank (default): FY2028 starts empty and each step opens when the one before it is done, so data appears as you go.
     example: the work-in-progress example with every step already under way. "Reset demo" goes back to blank. */
  function demoMode() { return Store.get('demoMode', 'blank') === 'example' ? 'example' : 'blank'; }
  function isBlank() { return demoMode() === 'blank'; }
  /* Switching to Empty starts a fresh reporting workspace. The Dummy workspace keeps its saved state. */
  function switchDataMode(mode) {
    var current = demoMode() === 'example' ? 'dummy' : 'real';
    if (mode === current || ['dummy', 'real'].indexOf(mode) < 0) return;
    var bankKey = 'circolis-workspace-modes:v1', banks, snapshot = {}, next;
    try {
      banks = JSON.parse(localStorage.getItem(bankKey) || '{}');
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key && key.indexOf(PREFIX) === 0) snapshot[key.slice(PREFIX.length)] = localStorage.getItem(key);
      }
      banks[current] = snapshot;
      next = banks[mode];
      if (mode === 'real') next = null;
      if (!next) {
        var seed = { me: 'james', cycle: 'FY2028', demoMode: mode === 'dummy' ? 'example' : 'blank' };
        if (mode === 'dummy') Object.assign(seed, { setupDone: true, orgLoaded: true, dmaSource: 'upload', dmaPhase: 'review', dmaSubmitted: true, dmaApproved: true, scopeSent: true });
        next = {}; Object.keys(seed).forEach(function (key) { next[key] = JSON.stringify(seed[key]); });
      }
      // Validate the saved state before replacing the current workspace.
      Object.keys(next).forEach(function (key) { JSON.parse(next[key]); });
      localStorage.setItem(bankKey, JSON.stringify(banks));
    } catch (e) { toast('Unable to save the current workspace. The data mode has not changed.'); return; }
    Store.reset();
    Object.keys(next).forEach(function (key) {
      mem[key] = JSON.parse(next[key]);
      try { localStorage.setItem(PREFIX + key, next[key]); } catch (e) {}
    });
    Store.set('demoMode', mode === 'dummy' ? 'example' : 'blank');
    window.softReload();
  }
  function dataModeToggle() {
    var dummy = demoMode() === 'example';
    return '<div class="data-mode-toggle" role="group" aria-label="Data mode">' +
      '<button type="button" data-data-mode="dummy" aria-pressed="' + dummy + '" title="Use example data">Dummy</button>' +
      '<button type="button" data-data-mode="real" aria-pressed="' + !dummy + '" title="Start with an empty workflow and enter your own data">Empty</button></div>';
  }
  function setDemo(m, here) {
    Store.reset();
    if (m === 'example') {
      Store.set('demoMode', 'example');
      [['setupDone', true], ['orgLoaded', true], ['dmaSource', 'upload'], ['dmaPhase', 'review'], ['dmaSubmitted', true], ['dmaApproved', true], ['scopeSent', true]].forEach(function (kv) { Store.set(kv[0], kv[1]); });
    }
    if (here) { Store.set('me', 'sarah'); window.softReload(); return; }   /* stay on this page, signed in as Sarah (approver and preparer) */
    location.href = nav('dashboard.html');
  }
  var PRE = { org: null, dma: 'org', scope: 'dma', collect: 'scope', report: 'collect' };
  /* Pages outside the steps that still fill in from them on a blank start. */
  var AFTER = { calculations: 'collect' };
  function stepDone(k) {
    if (isNew()) {
      var ny = function (x) { return Store.get('ny:' + x, false); };
      return { org: ny('org') && ny('people'), dma: ny('dmaApproved'), scope: ny('scopeSent') }[k] || false;
    }
    var blank = isBlank();
    switch (k) {
      case 'org': return blank ? Store.get('setupDone', false) : true;
      case 'dma': return Store.get('dmaApproved', false);
      case 'scope': return Store.get('scopeSent', false);
      case 'collect': return blank ? Store.get('dataIn', false) : dataState().complete;
      case 'report': return Store.get('reportGenerated', false);
      default: return false;
    }
  }
  function stepOpen(k) {
    /* WF-02: the DMA opens only when the reporting setup is complete. The other steps stay open in Empty mode. */
    if (isB() && demoMode() === 'blank') return k !== 'dma' || isNew() || stepDone('org');
    if (!isBlank()) return true;
    var p = PRE[k];
    return !p || stepDone(p);
  }
  function stepByKey(k) { return D.STEPS.filter(function (s) { return s.key === k; })[0]; }

  function stepStatus(s) {
    if (isB() && demoMode() === 'blank' && isNew()) return { status: stepDone(s.key) ? 'done' : 'progress', st: stepDone(s.key) ? 'Done' : 'To do' };
    if (isNew()) {
      var ny = function (k) { return Store.get('ny:' + k, false); };
      switch (s.key) {
        case 'org': return stepDone('org') ? { status: 'done', st: isB() ? 'Set up' : 'Confirmed' } : { status: 'progress', st: isB() ? 'Check carry-over' : 'Confirm carry-over' };
        case 'dma': return ny('dmaApproved') ? { status: 'done', st: 'Approved' } : ny('dmaSubmitted') ? { status: 'review', st: 'Awaiting approval' } : { status: '', st: 'Not started' };
        case 'scope': return ny('scopeSent') ? { status: 'done', st: 'Requests sent' } : { status: ny('dmaApproved') ? 'progress' : 'locked', st: ny('dmaApproved') ? 'Ready to confirm' : 'After the DMA' };
        default: return { status: 'locked', st: 'Not started' };
      }
    }
    if (isBlank()) {
      if (s.key === 'audit') return { status: 'progress', st: 'Recording' };
      if (stepDone(s.key)) return { status: 'done', st: { org: isB() ? 'Set up' : 'Confirmed', dma: 'Approved', scope: 'Requests sent', collect: 'Data in', report: 'Draft ready' }[s.key] };
      if (!stepOpen(s.key)) { var pn = stepByKey(PRE[s.key]).n; return { status: 'locked', st: pn === s.n - 1 ? 'After step ' + pn : 'Opens with step ' + (s.n - 1) }; }
      if (s.key === 'dma' && Store.get('dmaSubmitted', false)) return { status: 'review', st: 'Awaiting approval' };
      /* Where the work stands inside the step (4 Dec 2026) */
      if (s.key === 'dma' && Store.get('dmaSource', null)) return { status: 'progress', st: 'Results to review' };
      if (s.key === 'dma' && Store.get('dmaPhase', '') === 'load') return { status: 'progress', st: 'Assessing' };
      if (s.key === 'collect' && Store.get('dataSubmitted', false)) return { status: 'review', st: 'With approvers' };
      if (s.key === 'collect' && (Store.get('collectSim', {}) || {}).all) return { status: 'progress', st: 'Answers in' };
      return { status: 'progress', st: 'To do' };
    }
    var ds = dataState();
    switch (s.key) {
      case 'org': return { status: 'done', st: 'Done' };
      case 'dma':
        if (Store.get('dmaApproved', false)) return { status: 'done', st: 'Approved' };
        if (Store.get('dmaSubmitted', false)) return { status: 'review', st: 'Awaiting approval' };
        return { status: 'progress', st: 'In progress' };
      case 'scope':
        if (Store.get('scopeSent', false)) return { status: 'done', st: 'Requests sent' };
        return { status: Store.get('dmaApproved', false) ? 'progress' : '', st: Store.get('dmaApproved', false) ? 'Ready to confirm' : 'After the DMA' };
      case 'collect': return ds.complete ? { status: 'done', st: 'Complete' } : { status: 'progress', st: ds.pct + '% collected' };
      case 'report': return Store.get('reportFrozen', null) ? { status: 'done', st: 'Frozen' } : Store.get('reportGenerated', false) ? { status: 'progress', st: 'Draft ready' } : { status: '', st: 'Not started' };
      default: return { status: 'progress', st: 'Recording' };
    }
  }

  /* Blank start: a step page stays empty until the step before it is done. */
  /* Design B, Empty mode: two places wait for something before them, and say exactly what is missing.
     Reporting setup waits for the minimum settings; the DMA waits for the whole reporting setup. */
  function applyGateB() {
    if (isNew()) return;
    var orgView = /[?&]view=org\b/.test(location.search), set = page === 'company' && !orgView && minSettings().length, dma = page === 'dma' && !stepOpen('dma');
    if (!set && !dma) return;
    var main = document.querySelector('main.page'); if (!main) return;
    document.body.classList.add('gated');
    Array.prototype.forEach.call(main.children, function (c) { if (!c.classList.contains('page-head') && c.id !== 'page-foot' && c.id !== 'page-back' && !c.hasAttribute('data-gate-keep')) c.classList.add('ny-hide'); });
    var list = set ? minSettings() : setupNeeds(), ad = hasRole('Ad'), boss = adminNames()[0] || 'The administrator';
    var items = list.slice(0, 8).map(function (x) { return '<li>' + icon('alert', 'sm') + '<span>' + esc(x.t) + '</span>' + (ad ? '<a href="' + x.href + '">Open</a>' : '') + '</li>'; }).join('') + (list.length > 8 ? '<li><span class="muted">and ' + (list.length - 8) + ' more</span></li>' : '');
    var box = '<section class="card empty-state" id="gate"><span class="ic-box">' + icon('lock') + '</span><h2>' + (set ? 'Finish the minimum settings first' : 'Double materiality opens when the reporting setup is complete') + '</h2>' +
      '<p>' + (set ? 'The reporting setup starts once the company settings below are saved.' : 'The dates are optional. Everything else below is needed.') + (ad ? '' : ' ' + esc(boss) + ' completes this.') + '</p>' +
      '<ul class="need-list">' + (items || '<li>' + icon('alert', 'sm') + '<span>Open the reporting setup once to finish it</span></li>') + '</ul><div class="row">' +
      (ad ? '<a class="btn primary" href="' + (set ? list[0].href : minSettings().length ? 'company-b.html?view=org' : 'company-b.html') + '">' + (set ? 'Go to Settings' : 'Go to Reporting setup') + icon('arrow', 'sm') + '</a>' : '<button class="btn primary" type="button" data-nudge-admin="' + (set ? 'settings' : 'setup') + '">Remind ' + esc(boss.split(' ')[0]) + '</button>') +
      '<button class="btn" type="button" data-example-here>Show it with example data</button></div></section>';
    var head = main.querySelector('.page-head');
    if (head) head.insertAdjacentHTML('afterend', box); else main.insertAdjacentHTML('afterbegin', box);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-nudge-admin]'); if (!b) return;
    notify(adminNames(), esc(me().name) + ' is waiting for the ' + (b.getAttribute('data-nudge-admin') === 'settings' ? 'company settings' : 'reporting setup') + '.', 'dashboard.html');
    b.disabled = true; toast('Reminder sent.');
  });

  /* Alerts an administrator sees every time they come back, until the work is done (WF-01 steps 3-5, WF-02 flowchart).
     The same events go to their notifications once. Circolis is told too: see circolis-admin-b.html. */
  function setupAlerts() {
    if (!isB() || !isBlank() || isNew()) return;
    var need = minSettings(), late = dmaOverdue(), told = Store.get('setupTold', {}) || {}, ads = adminNames(), ch = false;
    if (need.length && wsAge() >= 7 && !told.settings) { notify(ads, 'Reminder: the company settings are not finished. ' + need.length + ' thing' + (need.length > 1 ? 's' : '') + ' left. The reporting setup starts after that.', 'company-b.html?view=org', 'Circolis'); told.settings = D.TENANT.today; ch = true; }
    if (late && !told.dma) { notify(ads, '<strong>DMA is overdue</strong> as the reporting setup is not complete. It was due ' + late + '.', 'company-b.html', 'Circolis'); told.dma = D.TENANT.today; ch = true; }
    if (ch) Store.set('setupTold', told);
    if (page !== 'dashboard' || !hasRole('Ad')) return;
    var main = document.querySelector('main.page'), head = main && main.querySelector('.page-head'); if (!main || document.getElementById('setup-alerts')) return;
    var h = '';
    if (late) h += '<div class="banner bad" id="al-dma">' + icon('alert') + '<div class="grow"><strong>DMA is overdue as the reporting setup is not complete</strong><p>It was due ' + esc(late) + '. Still needed: ' + esc(setupNeeds().slice(0, 3).map(function (x) { return x.t; }).join('; ')) + (setupNeeds().length > 3 ? '; and ' + (setupNeeds().length - 3) + ' more' : '') + '.</p></div><a class="btn sm" href="' + (need.length ? 'company-b.html?view=org' : 'company-b.html') + '">Finish the setup</a></div>';
    if (need.length) h += '<div class="banner warn" id="al-settings">' + icon('alert') + '<div class="grow"><strong>Finish the company settings</strong><p>' + esc(need.map(function (x) { return x.t; }).join('; ')) + '. The reporting setup starts after that.' + (told.settings ? ' Reminder sent ' + esc(told.settings) + ', 7 days after the workspace opened.' : '') + '</p></div><a class="btn sm primary" href="' + need[0].href + '">Open Settings</a></div>';
    if (!h) return;
    h = '<div id="setup-alerts" class="stack">' + h + '</div>';
    if (head) head.insertAdjacentHTML('afterend', h); else main.insertAdjacentHTML('afterbegin', h);
  }

  function applyGate() {
    if (isB() && demoMode() === 'blank') { applyGateB(); return; }
    if (!isBlank()) return;
    var s = stepOf(page), need = null;
    if (s && !stepOpen(s.key)) need = stepByKey(PRE[s.key]);
    else if (AFTER[page] && !stepDone(AFTER[page])) need = stepByKey(AFTER[page]);
    if (!need) return;
    var main = document.querySelector('main.page');
    if (!main) return;
    document.body.classList.add('gated');
    Array.prototype.forEach.call(main.children, function (c) { if (!c.classList.contains('page-head') && c.id !== 'page-foot' && c.id !== 'page-back' && !c.hasAttribute('data-gate-keep')) c.classList.add('ny-hide'); });
    var p = need;
    var head = main.querySelector('.page-head');
    var box = '<section class="card empty-state" id="gate"><span class="ic-box">' + icon('lock') + '</span><h2>' + (s ? 'Step ' + s.n + ' opens after step ' + p.n + ': ' + p.label : 'This fills in after step ' + p.n + ': ' + p.label) + '</h2>' +
      '<p>' + (s ? s.does + '. ' : '') + 'Nothing to show yet: this page fills in from the step before it.</p>' +
      '<div class="row">' + (isB() ? '<button class="btn primary" type="button" data-example-here>Show it with example data</button><a class="btn" href="' + p.href + '">Go to step ' + p.n + icon('arrow', 'sm') + '</a>' : '<a class="btn primary" href="' + p.href + '">Go to step ' + p.n + icon('arrow', 'sm') + '</a>') + '<a class="btn" href="dashboard.html">Dashboard</a></div></section>';   /* Parul 4 Dec: a locked step hid the built page; example data first */
    if (head) head.insertAdjacentHTML('afterend', box); else main.insertAdjacentHTML('afterbegin', box);
  }

  function buildShell() {
    var side = document.getElementById('side');
    var top = document.getElementById('top');
    var flow = document.getElementById('flow');
    var foot = document.getElementById('page-foot');

    /* Sidebar (26 Nov 2026, kept from the design B test): one line per menu item. A step shows its status by its icon
       (tick, number, or green ring when under way), with the status text on hover. Checks and Approvals fold under
       Data collection. Log out and Reset demo sit in the menu that opens from the user's name. */
    if (side) {
      // A page with its own menu item lights up only that item. Detail pages without one (extract, report preview) light up their parent.
      var inNav = D.NAV.some(function (g) { return g.items && g.items.some(function (it) { return it.p === page; }); });
      var isCur = function (it) { return it.p === page || (!inNav && D.PARENT[page] === it.p); };
      var cur = stepOf(page) || (D.PARENT[page] ? stepOf(D.PARENT[page]) : null);
      var openSubs = Store.get('nav:subs', false);
      var nav = D.NAV.map(function (g) {
        if (g.steps) {
          /* Role-wise steps: administrators, reviewers and assurance see the whole flow. Preparers and approvers see Disclosures, Data collection
             and Report, plus Double materiality only when they hold a DMA role; Reporting setup is the administrator's. Contributors: Data collection only. */
          var allSteps = hasRole('Ad') || hasRole('R') || hasRole('As');
          var steps = D.STEPS.filter(function (s) { return pageOk(s.pages[0]) && (allSteps || (s.key === 'org' ? false : s.key === 'dma' && !isB() ? (hasRole('P', 'DMA') || hasRole('Ap', 'DMA')) : true)); });   /* WF-02: other preparers and approvers see the DMA read-only; pageOk keeps other contributors out */
          if (!steps.length) return '';
          return '<div class="nav-group">' + steps.map(function (s, si) {
            var st = stepStatus(s), subs = (s.subs || []).filter(function (x) { return pageOk(x.p); }), onSub = subs.some(function (x) { return x.p === page; });
            var inStep = !!(cur && cur.n === s.n), on = inStep && !onSub, open = subs.length && (inStep || openSubs);
            var mark = '<span class="sb-st ' + (st.status || 'none') + '">' + (st.status === 'done' ? icon('check') : si + 1) + '</span>';
            var row = '<a class="step-link st-' + (st.status || 'none') + '" href="' + s.href + '" title="' + esc(st.st) + '"' + (on ? ' aria-current="page"' : '') + '>' + mark + '<span>' + s.label + '</span></a>';
            if (!subs.length) return row;
            return '<div class="sb-row">' + row + '<button class="sb-chev" type="button" data-sbsubs aria-expanded="' + !!open + '" aria-label="Show ' + subs.map(function (x) { return x.label; }).join(' and ') + '">' + (open ? '▾' : '▸') + '</button></div>' +
              '<div class="sb-subs"' + (open ? '' : ' hidden') + '>' + subs.map(function (x) { return '<a class="sub-link" href="' + x.href + '"' + (x.p === page ? ' aria-current="page"' : '') + '>' + x.label + '</a>'; }).join('') + '</div>';
          }).join('') + '</div>';
        }
        var items = g.items.filter(function (it) { return pageOk(it.p); });
        if (!items.length) return '';
        var links = items.map(function (it) {
          return '<a href="' + it.href + '"' + (isCur(it) ? ' aria-current="page"' : '') + '>' + icon(it.icon) + '<span>' + it.label + '</span></a>';
        }).join('');
        if (!g.group) return '<div class="nav-group">' + links + '</div>';
        var open = items.some(isCur) || Store.get('nav:' + g.key, !!g.open);
        return '<div class="nav-group"><button class="nav-toggle" type="button" data-navgroup="' + g.key + '" aria-expanded="' + open + '">' + icon('gear') + '<span>' + g.group + '</span><span class="chev">' + (open ? '▾' : '▸') + '</span></button><div class="nav-items"' + (open ? '' : ' hidden') + '>' + links + '</div></div>';
      }).join('');
      side.className = 'side';
      side.innerHTML =
        '<a class="brand" href="index.html" aria-label="Circolis demo guide"><span class="brand-mark"><span></span></span><span class="brand-name">circolis</span></a>' +
        '<div class="tenant"><strong>' + esc(D.TENANT.name) + '</strong><span>' + cycleFy() + ' · CSRD Article 40a</span><span class="tenant-proto">Example company</span></div>' +
        '<nav class="nav" aria-label="Main">' + nav + '</nav>' +
        '<div class="side-foot">' +
          '<div class="sb-roles">' + myRoles().map(function (r) { return roleChip(r.r, r.on, true); }).join('') + '</div>' +
          '<div class="sb-user-wrap"><button class="sb-user" type="button" data-usermenu aria-expanded="false" aria-haspopup="true">' + avatar(me()) + '<span class="grow"><strong>' + D.USER.name + '</strong></span><span class="chev">▴</span></button>' +
          '<div class="sb-menu" hidden><button type="button" data-switch-person>Switch person (demo)</button><button type="button" data-guide-on>Show who acts here</button><a href="workflow.html">User roles</a><button type="button" data-logout title="Sign out and clear this demo">Log out</button><button type="button" data-clear-site-cache title="Refresh app files while keeping your entered data">Clear cache</button><button type="button" data-reset title="Clear the clicks you made in this demo">Reset demo</button></div></div>' +
        '</div>';
    }

    if (top) {
      top.className = 'top';
      top.innerHTML =
        '<button class="icon-btn menu-btn" type="button" data-menu aria-label="Open menu">' + icon('menu') + '</button>' +
        '<div class="crumbs"><span>' + esc(D.TENANT.short) + '</span><span>/</span><button class="year-btn" type="button" data-years title="The year you are reporting on. Today\'s date is on the dashboard."><small class="yr-l">Reporting on</small>' + fyLabel() + '<span class="chev">▾</span></button><span>/</span><strong>' + (D.TITLES[page] || '') + '</strong></div>' +
        '<span class="top-gap"></span>' + (isB() ? dataModeToggle() : '') +
        '<a class="icon-btn mkt-link" href="' + D.MARKETPLACE.url + '" target="_blank" rel="noopener" data-marketplace title="Open the Circolis Marketplace in a new tab" aria-label="Open the Circolis Marketplace">' + icon('cart') + '</a>' +
        '<button class="icon-btn" type="button" data-notifications aria-label="Notifications">' + icon('bell') + (inbox().filter(function (m) { return m.unread; }).length ? '<span class="dot-n">' + inbox().filter(function (m) { return m.unread; }).length + '</span>' : '<span class="dot"></span>') + '</button>' +
        '<button class="as-chip" type="button" data-switch-person title="Signed in as ' + esc(D.USER.name) + '. Switch person (demo)">' + avatar(me(), 'sm') + '<span class="as-nm"><b>' + esc(me().name) + '</b><small>Switch person</small></span><span class="as-roles">' + myRoles().map(function (r) { return roleChip(r.r, null, true); }).join('') + '</span></button>';
    }

    if (flow) { flow.className = ''; flow.innerHTML = ''; flow.hidden = true; if (guideReady) renderGuide(); }

    if (foot) {
      var parent = D.PARENT[page];
      var i = D.ORDER.indexOf(parent || page);
      var prev = parent || (i > 0 ? D.ORDER[i - 1] : null);
      var next = i >= 0 && i < D.ORDER.length - 1 ? D.ORDER[i + 1] : null;
      foot.className = 'page-foot';
      foot.innerHTML =
        (prev ? '<a href="' + prev + '.html">' + icon('back', 'sm') + (parent ? 'Back to ' : '') + D.TITLES[prev] + '</a>' : '<a href="index.html">' + icon('back', 'sm') + 'Demo guide</a>') +
        (foot.hasAttribute('data-hide-next') || page === 'scope' || page === 'company' || page === 'collect' ? '' : next ? '<a class="next btn primary" href="' + next + '.html">Next: ' + D.TITLES[next] + icon('arrow', 'sm') + '</a>' : '<a class="next btn primary" href="index.html">Demo guide' + icon('arrow', 'sm') + '</a>');
      pageBack(foot, prev);
    }
  }

  /* One Back link, in the same place above every application page title. */
  function pageBack(foot, prev) {
    if (APP_PAGES.indexOf(page) < 0) return;
    var main = foot.closest('main.page'), head = main && main.querySelector('.page-head'); if (!head) return;
    var existing = main.querySelector('#page-back'), back = head.querySelector('.dp-back, #ed-close');
    var footerBack = foot.querySelector('a:not(.next)');
    if (!back && existing) back = existing.querySelector('a');
    if (!back) back = footerBack;
    if (!back) return;
    var custom = back.id === 'ed-close';
    // A custom close target (such as the chapter review board) stays intact.
    if (!custom) back.setAttribute('href', (prev || 'index') + '.html');
    back.className = 'page-back-link'; back.removeAttribute('data-icon');
    back.innerHTML = icon('back', 'sm') + '<span>Back to ' + esc(custom ? 'Report' : prev ? D.TITLES[prev] || prev : 'demo guide') + '</span>';
    if (!existing) { existing = document.createElement('nav'); existing.id = 'page-back'; existing.className = 'page-back'; existing.setAttribute('aria-label', 'Back navigation'); existing.setAttribute('data-gate-keep', ''); }
    existing.replaceChildren(back); main.insertBefore(existing, head);
    if (footerBack && footerBack !== back) footerBack.remove();
    head.querySelectorAll('.dp-back').forEach(function (duplicate) { duplicate.remove(); });
    foot.setAttribute('aria-label', 'Next step');
  }

  /* ---------- Toasts ---------- */
  var toastBox;
  function toast(msg) {
    if (!toastBox) { toastBox = document.createElement('div'); toastBox.className = 'toasts'; toastBox.setAttribute('aria-live', 'polite'); document.body.appendChild(toastBox); }
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = icon('check') + '<span>' + msg + '</span>';
    toastBox.appendChild(t);
    setTimeout(function () { t.remove(); }, 3600);
  }

  /* ---------- Overlay, drawer, modal ---------- */
  var overlay, layer, lastFocus;
  function ensureOverlay() {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'overlay';
      overlay.hidden = true;
      overlay.addEventListener('click', closeLayer);
      document.body.appendChild(overlay);
    }
  }
  function closeLayer() {
    if (!layer) return;
    var l = layer; layer = null;
    l.setAttribute('data-layer-closing', '');
    l.classList.remove('show');
    overlay.classList.remove('show');
    setTimeout(function () { l.remove(); if (!layer) overlay.hidden = true; }, 200);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function openLayer(kind, opts) {
    ensureOverlay();
    var closing = document.querySelector('[data-layer-closing]');
    if (closing) closing.remove();
    if (layer) { layer.remove(); layer = null; }
    lastFocus = document.activeElement;
    var el = document.createElement(kind === 'modal' ? 'div' : 'aside');
    el.className = kind + (opts.wide ? ' wide' : '');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', opts.title || '');
    el.innerHTML =
      '<div class="drawer-h"><div class="t">' + (opts.eyebrow ? '<div class="label">' + opts.eyebrow + '</div>' : '') + '<h2>' + opts.title + '</h2>' + (opts.sub ? '<p>' + opts.sub + '</p>' : '') + '</div>' +
      '<button class="icon-btn" type="button" data-close aria-label="Close">' + icon('x') + '</button></div>' +
      '<div class="drawer-b">' + (opts.body || '') + '</div>' +
      (opts.foot ? '<div class="drawer-f">' + opts.foot + '</div>' : '');
    document.body.appendChild(el);
    hydrate(el);
    overlay.hidden = false;
    layer = el;
    requestAnimationFrame(function () { overlay.classList.add('show'); el.classList.add('show'); });
    var f = el.querySelector('[data-autofocus]') || el.querySelector('[data-close]');
    if (f) setTimeout(function () { f.focus(); }, 60);
    return el;
  }
  function openDrawer(opts) { return openLayer('drawer', opts); }
  function openModal(opts) { return openLayer('modal', opts); }

  /* ---------- Trace drawer ---------- */
  function openTrace(id) {
    var t = D.TRACE[id];
    if (!t) { toast('Trace opens here in the full build.'); return; }
    var steps = t.steps.map(function (s, i) {
      var inner = '';
      if (s.rows) inner = '<div class="box">' + s.rows.map(function (r) { return '<div class="kv' + (r[2] ? ' on' : '') + '"><span>' + r[0] + '</span><span>' + r[1] + '</span></div>'; }).join('') + '</div>';
      if (s.html) inner += s.html.split('%FILE%').join(icon('file'));
      return '<li><span class="tn">' + (i + 1) + '</span><div class="tb"><div class="label">' + s.label + '</div><h4>' + s.title + '</h4>' + inner + '</div></li>';
    }).join('');
    openDrawer({
      eyebrow: 'Trace to source · ' + t.dr + ' · ' + t.period,
      title: t.title,
      sub: '<span class="strong num" style="font-size:20px">' + t.value + '</span> ' + t.unit + ' · ' + t.status,
      body: '<div class="ai-panel rule" style="padding:12px 14px"><div class="ai-h">' + icon('info', 'sm') + 'In one line</div><p style="font-size:13px">' + traceSummary(id) + '</p></div><ol class="trace">' + steps + '</ol>',
      foot: '<a class="btn" href="audit.html">' + icon('shield', 'sm') + 'Open audit trail</a><button class="btn primary" type="button" data-toast="Added to the assurance evidence pack." data-close>' + icon('download', 'sm') + 'Add to assurance pack</button>',
      wide: true
    });
  }
  function traceSummary(id) {
    return {
      s2m: '418 t is the sum of 5 entities. The largest single input, London HQ (142 t), comes from 4 invoices; the Q3 invoice was entered by Aisha Khan and approved by Daniel Moore.',
      s2l: 'All 5,970 MWh of electricity across 18 sites multiplied by the grid factor.',
      s1: 'Mostly office heating: gas is 69% of Scope 1. One validation flag (Manchester) was reviewed and accepted.',
      s3c6: 'Built from 2,311 trips in the travel booking feed. The +34% rise was explained and accepted at review.',
      total: '87% of the total is an estimate of investment-linked emissions (category 15), shown separately in the report.'
    }[id] || '';
  }

  /* ---------- AI assistant ---------- */
  var chatLog = [];
  function answerFor(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < D.ASSIST.length; i++) {
      var a = D.ASSIST[i];
      for (var j = 0; j < a.keys.length; j++) if (s.indexOf(a.keys[j]) >= 0) return a;
    }
    return null;
  }
  function botHtml(a) {
    if (!a) {
      return '<p>In this prototype I can answer a few example questions. Try one of these:</p><div class="srcs">' + D.ASSIST.map(function (x) { return '<button class="chip" type="button" data-ask="' + esc(x.q) + '">' + x.q + '</button>'; }).join('') + '</div>';
    }
    var src = (a.src || []).map(function (s) { return '<a class="chip" href="' + s[1] + '">' + icon('link', 'sm') + s[0] + '</a>'; }).join('');
    if (a.trace) src = '<button class="chip" type="button" data-trace="' + a.trace + '">' + icon('eye', 'sm') + 'Trace the figure</button>' + src;
    return a.a + (src ? '<div class="srcs"><span class="label" style="align-self:center">Sources</span>' + src + '</div>' : '');
  }
  function renderChat(el) {
    var box = el.querySelector('.chat');
    box.innerHTML = chatLog.map(function (m) {
      return m.me ? '<div class="msg me">' + esc(m.text) + '</div>' : '<div class="msg bot">' + m.html + '</div>';
    }).join('');
    hydrate(box);
    var b = el.querySelector('.drawer-b');
    b.scrollTop = b.scrollHeight;
  }
  function ask(el, q) {
    if (!q) return;
    chatLog.push({ me: true, text: q });
    chatLog.push({ html: '<span class="typing"><i></i><i></i><i></i></span>' });
    renderChat(el);
    setTimeout(function () {
      chatLog.pop();
      chatLog.push({ html: botHtml(answerFor(q)) });
      renderChat(el);
    }, 700);
  }
  function openAssistant(prefill) {
    if (!chatLog.length) {
      chatLog.push({ html: '<p>Hi ' + D.USER.name.split(' ')[0] + '. I can explain figures, find gaps and draft text from your approved data. I suggest; a person always decides.</p><div class="srcs">' + D.ASSIST.slice(0, 4).map(function (x) { return '<button class="chip" type="button" data-ask="' + esc(x.q) + '">' + x.q + '</button>'; }).join('') + '</div>' });
    }
    var el = openDrawer({
      eyebrow: 'AI assistant · <span class="opt-badge" data-ext="EXT-09">Optional · after pilot</span>',
      title: 'Ask Circolis AI',
      sub: 'Answers come from ' + esc(D.TENANT.short) + '’s approved data and cite their sources.',
      body: '<div class="chat"></div>',
      foot: '<form class="chat-form" data-chat-form><label class="sr" for="chat-input">Your question</label><input class="input" id="chat-input" data-autofocus placeholder="Ask about your data, a disclosure or a figure" autocomplete="off"><button class="btn primary" type="submit">' + icon('send', 'sm') + '<span class="sr">Send</span></button></form>'
    });
    renderChat(el);
    if (prefill) ask(el, prefill);
  }

  /* ---------- Notifications ---------- */
  function openNotifications() {
    var ds = dataState();
    var items = [];
    var mine = inbox();
    mine.forEach(function (m, i) {
      items.push('<div class="list-item note-in' + (m.unread ? ' unread' : '') + '" style="--i:' + i + '">' + avatar(m.from, 'sm') + '<div class="grow"><strong>' + m.what + '</strong><p>' + esc(m.from) + ' · ' + m.t + '</p></div>' + (m.link ? '<a class="btn sm" href="' + m.link + '">Open</a>' : '') + '</div>');
    });
    if (mine.some(function (m) { return m.unread; })) {
      var all = Store.get('inbox', []); all.forEach(function (m) { if (m.to === me().name) m.unread = false; }); Store.set('inbox', all);
    }
    if (!hasRole('P') && !hasRole('Ap')) {
      if (!items.length) items.push('<div class="empty-mini">' + icon('bell') + '<p>Nothing new for you. Requests, send-backs and approvals for your datapoints arrive here and by email.</p></div>');
      openDrawer({ eyebrow: 'Notifications · ' + esc(me().name), title: 'What needs you', body: '<div class="list">' + items.join('') + '</div>' });
      return;
    }
    if (!Store.get('dmaApproved', false)) items.push('<div class="list-item"><span class="ic-box">' + icon('target') + '</span><div class="grow"><strong>Double materiality not approved yet</strong><p>' + (Store.get('dmaSubmitted', false) ? 'Submitted. Daniel Moore is the approver.' : 'Rate the topics or upload your DMA, then submit.') + '</p></div><a class="btn sm" href="dma.html">Open</a></div>');
    if (ds.missing) items.push('<div class="list-item"><span class="ic-box warn">' + icon('alert') + '</span><div class="grow"><strong>' + ds.missing + ' datapoints still missing</strong><p>' + (ds.toNotify.length ? ds.toNotify.length + ' owners not notified yet.' : 'All owners notified.') + '</p></div><a class="btn sm" href="review.html">Open</a></div>');
    if (ds.checksOpen) items.push('<div class="list-item"><span class="ic-box ai">' + icon('spark') + '</span><div class="grow"><strong>' + ds.checksOpen + ' values need a check</strong><p>AI has suggested a likely reason for each one.</p></div><a class="btn sm" href="review.html">Review</a></div>');
    items.push('<div class="list-item"><span class="ic-box info">' + icon('globe') + '</span><div class="grow"><strong>Regulatory update (example)</strong><p>3 disclosures affected by a change to the standard for non-EU groups.</p></div><a class="btn sm" href="regulations.html">See impact</a></div>');
    openDrawer({ eyebrow: 'Notifications', title: 'What needs you', body: '<div class="list">' + items.join('') + '</div>' });
  }

  /* ---------- Switch person (demo): the same workspace seen by each role ---------- */
  /* Two panes: people grouped by their main role on the left; on the right the chosen person's roles, where they sit in
     the flow, what they do and cannot do, who they hand work to, and where they land. Enter or double-click signs in. */
  var SW_GROUPS = [['P', 'Prepare'], ['Ap', 'Approve'], ['C', 'Contribute'], ['Ad', 'Administer'], ['R', 'Review (read-only)'], ['As', 'Assure']];
  function whereName(o) {
    if (o === '*') return 'All';
    var e = D.ENTITIES.filter(function (x) { return x.id === o; })[0]; if (e) return e.short;
    var s = D.SECTIONS.filter(function (x) { return x.key === o; })[0]; if (s && o.length <= 2) return s.name;
    return o;
  }
  function sectionOfStd(std) { return D.SECTIONS.filter(function (s) { return (s.stds || []).indexOf(std) >= 0; })[0]; }
  function handOffs(p) {
    var rs = rolesOf(p), to = [], from = [], add = function (a, n) { if (n && n !== p.name && a.indexOf(n) < 0) a.push(n); };
    rs.forEach(function (r) {
      if (r.r === 'P') r.on.forEach(function (o) { var s = section(o) && (o === 'DMA' || o === 'Report') ? section(o) : sectionOfStd(o); if (s) add(to, section(s.key).approver); });
      if (r.r === 'Ap') r.on.forEach(function (o) {
        var sec = section(o);
        D.PEOPLE.forEach(function (q) { rolesOf(q).forEach(function (x) { if (x.r !== 'P') return; x.on.forEach(function (w) { if (w === o || (sec && (sec.stds || []).indexOf(w) >= 0)) add(from, q.name); }); }); });
      });
    });
    return { to: to, from: from };
  }
  /* Short, scannable role summaries for the person picker (full text stays on "User roles") */
  var ROLE_SUM = {
    Ad: { does: 'Users and roles; names section approvers; reopens a frozen section, with a reason', not: 'Approve data, unless also named approver for that scope' },
    P: { does: 'Drafts answers; invites contributors; accepts or returns their work; submits to the approver (can withdraw until they act)', not: 'Approve own work; freeze a section' },
    Ap: { does: 'Approves or returns; as section approver, freezes the section; answers assurance queries', not: 'Edit data directly; approve own work' },
    C: { does: 'Answers invited datapoints, or contributes across sections when declared for the year; sends input to the preparer', not: 'Sign off; export; work outside their year or task scope' },
    As: { does: 'Views frozen data, evidence, calculations and the audit trail; raises queries to the approver', not: 'Change anything' },
    R: { does: 'Reviews every section at any stage; raises queries to the approver', not: 'Change, approve or sign off anything' }
  };
  function personPane(p) {
    var rs = rolesOf(p), has = function (k) { return rs.some(function (r) { return r.r === k; }); };
    var ap = rs.filter(function (r) { return r.r === 'Ap'; })[0], secs = ap ? ap.on.filter(function (o) { return SEC_KEYS.indexOf(o) >= 0; }) : [];
    var on = function (k) { var r = rs.filter(function (x) { return x.r === k; })[0]; return r ? r.on.map(whereName).join(', ') : ''; };
    var STEPS = [['C', 'Contribute', 'upload', on('C'), has('C')], ['P', 'Prepare', 'edit', on('P'), has('P')], ['Ap', 'Approve', 'check', on('Ap'), has('Ap')], ['F', 'Freeze section', 'lock', secs.map(whereName).join(', '), secs.length > 0]];
    if (has('Ad')) STEPS.push(['Ad', 'Reopen frozen', 'key', 'Any section', true]);
    if (has('R')) STEPS.push(['R', 'Review', 'eye', 'All sections, read-only', true]);
    if (has('As')) STEPS.push(['As', 'Assure', 'shield', 'Read-only, queries', true]);
    var flow = '<ol class="sp-flow" style="--n:' + STEPS.length + '">' + STEPS.map(function (s, i) {
      return '<li class="' + (s[4] ? 'on' : '') + '" style="--i:' + i + '"><span class="sp-dot">' + icon(s[2], 'sm') + '</span><span class="sp-st">' + s[1] + '</span><span class="sp-sc">' + (s[4] ? esc(s[3]) : 'Not their role') + '</span></li>';
    }).join('') + '</ol>';
    var table = '<table class="sp-tbl"><thead><tr><th>Role</th><th>Covers</th><th>Does</th><th>Cannot</th></tr></thead><tbody>' + rs.map(function (r) {
      var d = D.ROLE_DEFS[r.r], sum = ROLE_SUM[r.r];
      return '<tr><td>' + roleChip(r.r, null) + '</td><td class="sp-cov">' + esc(r.on.map(whereName).join(', ')) + '</td><td>' + esc(sum.does) + '</td><td class="sp-not">' + esc(sum.not) + '</td></tr>';
    }).join('') + '</tbody></table>';
    var ho = handOffs(p), ppl = function (list) { return list.length ? list.map(function (n) { return '<span class="sp-pp">' + avatar(n, 'sm') + esc(n) + '</span>'; }).join('') : '<span class="sp-none">—</span>'; };
    var land = landing(p).replace('.html', '');
    var ro = !has('P') && !has('Ap') && !has('C') && (has('R') || has('As'));
    var from = ro ? '<span class="sp-none">Reads; does not receive work</span>' : has('Ap') ? ppl(ho.from) : has('P') ? '<span class="sp-none">Contributors they invite</span>' : has('C') ? '<span class="sp-none">The preparer who invites them</span>' : '<span class="sp-none">—</span>';
    var to = ro ? '<span class="sp-none">Queries go to the approver</span>' : has('P') ? ppl(ho.to) : has('Ap') ? '<span class="sp-none">Freezes the section</span>' : has('C') ? '<span class="sp-none">The preparer who invited them</span>' : '<span class="sp-none">—</span>';
    return '<div class="sp" data-pane="' + p.id + '">' +
      '<div class="sp-head">' + avatar(p, 'lg') + '<div class="grow"><div class="sp-name">' + esc(p.name) + (p.id === me().id ? '<span class="state k-approved">Signed in</span>' : '') + '</div><div class="sp-meta"><b class="sp-acc">' + esc(D.ACCESS[accessOf(p)].name) + '</b><span>·</span>' + esc(p.email) + (p.expires ? '<span>·</span>Access until ' + esc(p.expires) : '') + '</div></div></div>' +
      '<section><h4>Roles and responsibilities</h4>' + table + '</section>' +
      '<section><h4>Part in the flow</h4>' + flow + '</section>' +
      '<section class="sp-kv"><div><h4>Gets work from</h4><div class="sp-ppl">' + from + '</div></div><div><h4>Hands work to</h4><div class="sp-ppl">' + to + '</div></div><div><h4>Starts on</h4><div class="sp-land">' + esc(D.TITLES[land] || land) + '</div></div></section>' +
      '</div>';
  }
  function openSwitcher(pre) {
    var cur = me().id, seen = {};
    var list = SW_GROUPS.map(function (g) {
      var ps = D.PEOPLE.filter(function (p) { return !seen[p.id] && rolesOf(p).some(function (r) { return r.r === g[0]; }); });
      ps.forEach(function (p) { seen[p.id] = 1; });
      if (!ps.length) return '';
      return '<div class="sw-group"><div class="label">' + g[1] + '<span>' + ps.length + '</span></div>' + ps.map(function (p) {
        return '<button type="button" class="sw-row" role="option" data-pick="' + p.id + '" aria-selected="' + (p.id === cur) + '" data-q="' + esc((p.name + ' ' + p.title + ' ' + rolesOf(p).map(function (r) { return D.ROLE_DEFS[r.r].name; }).join(' ')).toLowerCase()) + '">' + avatar(p, 'sm') +
          '<span class="grow"><strong>' + esc(p.name) + (p.id === cur ? ' <em>you</em>' : '') + '</strong>' + (isB() && window.DSB && DSB.invited && !DSB.invited(p.id) ? '<small>Not invited yet</small>' : '') + '<span class="sw-roles2">' + rolesOf(p).map(function (r) { return roleChip(r.r, null, true); }).join('') + '</span></span></button>';
      }).join('') + '</div>';
    }).join('');
    var el = openModal({ eyebrow: 'Prototype · sign in as', title: 'Who do you want to be?', sub: 'Pick a person to see what they do. Each person sees only what their roles allow.',
      body: '<div class="swp"><div class="sw-left"><label class="sw-search">' + icon('search', 'sm') + '<input type="search" placeholder="Search people or roles" data-sw-search data-autofocus aria-label="Search people"></label><div class="sw-list" role="listbox" aria-label="People">' + list + '</div></div><div class="sw-right" aria-live="polite">' + personPane(me()) + '</div></div>',
      foot: '<span class="muted sw-hint">Enter or double-click to sign in</span><button class="btn" type="button" data-close>Cancel</button><button class="btn primary" type="button" data-person="' + cur + '" id="sw-go">' + (cur ? 'Stay as ' + esc(me().name.split(' ')[0]) : 'Sign in') + icon('arrow', 'sm') + '</button>' });
    el.classList.add('switcher');
    var pick = function (id, focus) {
      var p = PBYID[id]; if (!p) return;
      el.querySelectorAll('[data-pick]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-pick') === id)); });
      var right = el.querySelector('.sw-right'); right.innerHTML = personPane(p);
      var go = el.querySelector('#sw-go'); go.setAttribute('data-person', id); go.innerHTML = (id === me().id ? 'Stay as ' : 'Sign in as ') + esc(p.name.split(' ')[0]) + icon('arrow', 'sm');
      if (focus) { var b = el.querySelector('[data-pick="' + id + '"]'); if (b) b.focus(); }
    };
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-pick]'); if (b) pick(b.getAttribute('data-pick')); });
    el.addEventListener('dblclick', function (e) { var b = e.target.closest('[data-pick]'); if (b) switchTo(b.getAttribute('data-pick')); });
    el.addEventListener('keydown', function (e) {
      var rows = Array.prototype.filter.call(el.querySelectorAll('[data-pick]'), function (b) { return !b.hidden; });
      var i = rows.indexOf(el.querySelector('[data-pick][aria-selected="true"]'));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var n = rows[Math.max(0, Math.min(rows.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]; if (n) pick(n.getAttribute('data-pick'), true); }
      if (e.key === 'Enter' && i >= 0 && !e.target.closest('[data-close]')) { e.preventDefault(); switchTo(rows[i].getAttribute('data-pick')); }
    });
    if (pre && PBYID[pre]) pick(pre);
    el.querySelector('[data-sw-search]').addEventListener('input', function (e) {
      var q = e.target.value.trim().toLowerCase();
      el.querySelectorAll('[data-pick]').forEach(function (b) { b.hidden = q && b.getAttribute('data-q').indexOf(q) < 0; });
      el.querySelectorAll('.sw-group').forEach(function (g) { g.hidden = !g.querySelector('[data-pick]:not([hidden])'); });
    });
  }
  function switchTo(id, to, msg) {
    var p = PBYID[id]; if (!p) return;
    /* Design B, blank start: only invited people can sign in. Switching to someone not yet invited simulates the administrator's invitations first. */
    if (isB() && window.DSB && DSB.invited && !DSB.invited(id)) { DSB.runStep(DSB.flow()[0]); toast(me().name.split(' ')[0] === 'James' ? 'Team invited (demo).' : 'James invited the team first (demo).'); }
    Store.set('me', id);
    log('Platform', 'Signed in as ' + p.name, rolesOf(p).map(function (r) { return D.ROLE_DEFS[r.r].name; }).join(', '), p.name);
    if (to && isB()) { Store.set('flash', 'Signed in as ' + p.name + '.' + (msg ? ' ' + msg : '')); setTimeout(function () { if (window.DSB && DSB.go) DSB.go(to); else location.href = to; }, navigator.webdriver ? 0 : 200); return; }
    toast('Signed in as ' + p.name + '.');
    var stay = (function () { var rs = rolesOf(p); return APP_PAGES.indexOf(page) < 0 || rs.some(function (r) { return ROLE_PAGES[r.r].indexOf(page) >= 0; }); })();
    /* Same page: reload. Setting href to the same URL with a #hash only scrolls and the old person stayed on screen (3 Dec 2026). */
    setTimeout(function () { if (stay) window.softReload(); else location.href = nav(landing(p)); }, navigator.webdriver ? 0 : 350);
  }
  /* A page outside the signed-in person's roles shows why, and where to go instead. */
  function applyRoleGate() {
    if (pageOk(page)) return;
    var main = document.querySelector('main.page'); if (!main) return;
    document.body.classList.add('gated');
    Array.prototype.forEach.call(main.children, function (c) { if (!c.classList.contains('page-head') && c.id !== 'page-foot' && c.id !== 'page-back') c.classList.add('ny-hide'); });
    var head = main.querySelector('.page-head');
    var box = '<section class="card empty-state rise" id="role-gate"><span class="ic-box">' + icon('lock') + '</span><h2>Not part of your role</h2>' +
      '<p>' + esc(me().name) + ' works as ' + myRoles().map(function (r) { return D.ROLE_DEFS[r.r].name.toLowerCase(); }).join(' and ') + '. ' + (D.TITLES[page] || 'This page') + ' is for other roles.</p>' +
      '<div class="row"><a class="btn primary" href="' + landing() + '">Go to my work' + icon('arrow', 'sm') + '</a><button class="btn" type="button" data-switch-person>Switch person (demo)</button></div></section>';
    if (head) head.insertAdjacentHTML('afterend', box); else main.insertAdjacentHTML('afterbegin', box);
  }

  /* ---------- Demo guide: who does each action on this page (1 Dec 2026) ----------
     One slim line under the top bar. Click a person to sign in as them and stay on the page. */
  function peopleWith(code) { return D.PEOPLE.filter(function (p) { return rolesOf(p).some(function (r) { return r.r === code; }); }).map(function (p) { return p.name; }); }
  function guideActions() {
    var S = function (k) { return section(k) || {}; }, ad = peopleWith('Ad'), as = peopleWith('As').concat(peopleWith('R'));
    var chapAp = ['ESRS 2', 'E', 'S', 'G'].map(function (k) { return S(k).approver; });
    var CMx = window.CM;
    var dr = (location.search.match(/[?&]dr=([^&]+)/) || [])[1]; dr = dr ? decodeURIComponent(dr) : 'E1-5';
    var drOk = CMx && CMx.dr && CMx.dr(dr);
    var contribs = [];
    if (drOk) CMx.dr(dr).dps.forEach(function (dp) { dp.ents.forEach(function (e) { var c = CMx.contributor(dp, e); if (c && c !== CMx.preparer(dr) && contribs.indexOf(c) < 0) contribs.push(c); }); });
    var pil = drOk ? CMx.pillarOf(dr) : 'E';
    var coll = [['Answer, send to preparer, withdraw', contribs.slice(0, 3)], ['Accept, submit, return, invite', [drOk ? CMx.preparer(dr) : 'Sarah Collins']], ['Approve, return, invite, reopen', [drOk ? CMx.approver(dr) : S('E').approver]], ['Freeze ' + ((S(pil).name) || 'the section'), [S(pil).approver]], ['Reopen a frozen section', [S(pil).approver].concat(ad)]];
    var M = {
      company: [['Name section approvers, confirm Step 1', ad], ['Read', [S('DMA').preparer, S('DMA').approver]]],
      admin: [['Give roles, invite people', ad]],
      dma: [['Prepare, upload, assess, submit, withdraw', [S('DMA').preparer]], ['Approve and freeze, return', [S('DMA').approver]], ['Reopen a frozen DMA', [S('DMA').approver].concat(ad)], ['Read', as]],
      scope: [['Assign preparers and approvers, send requests', [S('DMA').preparer].concat(ad)], ['Read', [S('E').approver === S('DMA').preparer ? S('S').approver : S('E').approver]]],
      collect: coll, datapoint: coll,
      approvals: [['Approve their sections', chapAp]],
      review: [['Check flagged values', [drOk ? CMx.preparer(dr) : 'Sarah Collins', S('DMA').preparer]]],
      report: [['Template, draft, edit, submit chapters', [S('Report').preparer]], ['Approve chapters', chapAp], ['Freeze the report', [S('Report').approver]], ['Reopen a frozen report', [S('Report').approver].concat(ad)], ['Raise a query', as]],
      audit: [['Raise a query', as], ['Answer queries', [S('E').approver, S('G').approver]], ['Export the log', ad]]
    };
    M['report-editor'] = M.report; M['report-preview'] = M.report;
    return (M[page] || []).map(function (a) { var w = []; a[1].forEach(function (n) { if (n && w.indexOf(n) < 0) w.push(n); }); return [a[0], w]; }).filter(function (a) { return a[1].length; });
  }
  /* ---------- The review flow as one strip (Tejas, 7 Dec 2026) ----------
     steps: [{r: role code, l: what they do, who: [names], n: count or text}], at = index of the step that holds the item now.
     o.mine = the step is where you work (counts shown), not how far one item has got. */
  function chain(steps, at, o) {
    o = o || {};
    return '<div class="rchain' + (o.cls ? ' ' + o.cls : '') + '" role="group" aria-label="Review flow">' + steps.map(function (s, i) {
      var w = (s.who || []).filter(function (n, j, a) { return n && a.indexOf(n) === j; }), st = at == null ? '' : i < at ? (o.mine ? '' : ' done') : i === at ? ' now' : '';
      return (i ? '<span class="rc-ar">' + icon('arrow', 'sm') + '</span>' : '') + '<div class="rc' + st + '"' + (i === at ? ' aria-current="step"' : '') + '><span class="rc-i">' + (s.r === 'lock' ? icon('lock', 'sm') : w.length ? w.slice(0, 2).map(function (n) { return avatar(n, 'sm'); }).join('') : '<span class="avatar sm">?</span>') + '</span>' +
        '<span class="rc-t"><small>' + esc(s.l) + '</small><strong>' + (s.r === 'lock' ? esc(s.t || 'Frozen') : w.length ? esc(w[0] === me().name ? 'You' : w[0]) + (w.length > 1 ? ' +' + (w.length - 1) : '') : 'Not assigned') + '</strong></span>' + (s.n != null ? '<b class="rc-n">' + esc(String(s.n)) + '</b>' : '') + '</div>';
    }).join('') + (o.link === false ? '' : '<a class="rc-more" href="workflow.html" title="See the whole review flow">' + icon('info', 'sm') + '<span class="sr">See the whole review flow</span></a>') + '</div>';
  }
  var guideReady = false;
  function renderGuide() {
    var host = document.getElementById('flow'); if (!host || Store.get('guideOff', false)) return;
    var acts = guideActions(); if (!acts.length) return;
    var meN = me().name;
    host.hidden = false; host.className = 'guide';
    host.innerHTML = '<span class="g-l">Who acts here</span>' + acts.map(function (a, i) {
      return (i ? '<span class="g-sep"></span>' : '') + '<span class="g-it"><span class="g-a">' + esc(a[0]) + '</span>' + a[1].map(function (n) {
        var p = person(n); if (!p) return '';
        return n === meN ? '<span class="g-p me" title="That is you">' + avatar(p) + 'You</span>' : '<button type="button" class="g-p" data-person="' + p.id + '" title="Sign in as ' + esc(n) + ' and stay here">' + avatar(p) + esc(n.split(' ')[0]) + '</button>';
      }).join('') + '</span>';
    }).join('') + '<button type="button" class="g-x" data-guide-off title="Hide (turn it back on from your name menu)">Hide</button>';
  }

  /* ---------- Motion: cards rise in, numbers count up, bars fill (off with reduced motion) ---------- */
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function animateIn(root) {
    if (calm || navigator.webdriver) return;
    var main = root || document.querySelector('main.page'); if (!main) return;
    Array.prototype.forEach.call(main.children, function (c, i) { if (!c.classList.contains('rise-done')) { c.style.setProperty('--i', Math.min(i, 8)); c.classList.add('rise', 'rise-done'); } });
    countUp(main);
  }
  function countUp(root) {
    if (calm || navigator.webdriver) return;
    (root || document).querySelectorAll('[data-count]:not([data-counted])').forEach(function (el) {
      el.setAttribute('data-counted', '1');
      var to = parseFloat(el.getAttribute('data-count')), t0 = null, dur = 700, dec = (String(to).split('.')[1] || '').length;
      function step(ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    });
  }

  /* ---------- Tabs ---------- */
  function initTabs(root) {
    (root || document).querySelectorAll('[data-tabs]').forEach(function (tabs) {
      var buttons = tabs.querySelectorAll('[role="tab"]');
      function show(id, push) {
        buttons.forEach(function (b) {
          var on = b.getAttribute('aria-controls') === id;
          b.setAttribute('aria-selected', on ? 'true' : 'false');
          var panel = document.getElementById(b.getAttribute('aria-controls'));
          if (panel) panel.hidden = !on;
        });
        // Simple view: tabs after the third stay behind More, except the one that is open.
        buttons.forEach(function (b, i) { b.classList.toggle('tab-extra', i >= 3 && b.getAttribute('aria-selected') !== 'true'); });
        if (more) more.hidden = buttons.length <= 3;
        if (push && history.replaceState) history.replaceState(null, '', '#' + id);
      }
      var more = null;
      if (buttons.length > 3) {
        more = document.createElement('button');
        more.type = 'button'; more.className = 'tab-more'; more.setAttribute('aria-expanded', 'false');
        more.textContent = 'More (' + (buttons.length - 3) + ') ▾';
        more.addEventListener('click', function () { var on = tabs.classList.toggle('show-all'); more.setAttribute('aria-expanded', on); more.textContent = on ? 'Fewer ▴' : 'More (' + (buttons.length - 3) + ') ▾'; });
        tabs.appendChild(more);
      }
      buttons.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('aria-controls'), true); }); });
      var h = (location.hash || '').slice(1);
      var match = Array.prototype.some.call(buttons, function (b) { return b.getAttribute('aria-controls') === h; });
      show(match ? h : buttons[0].getAttribute('aria-controls'), false);
    });
  }

  /* ---------- Global click handling ---------- */
  document.addEventListener('click', function (e) {
    var ng = e.target.closest('[data-navgroup]');
    if (ng) {
      var key = ng.getAttribute('data-navgroup'), items = ng.nextElementSibling, open = items.hidden;
      items.hidden = !open; ng.setAttribute('aria-expanded', open); ng.querySelector('.chev').textContent = open ? '▾' : '▸';
      Store.set('nav:' + key, open); e.stopPropagation(); return;
    }
    /* Sidebar: fold Checks and Approvals under Data collection; the user menu */
    var sbs = e.target.closest('[data-sbsubs]');
    if (sbs) {
      var subBox = sbs.parentNode.nextElementSibling, show = subBox.hidden;
      subBox.hidden = !show; sbs.setAttribute('aria-expanded', show); sbs.textContent = show ? '▾' : '▸';
      Store.set('nav:subs', show); return;
    }
    var um = e.target.closest('[data-usermenu]'), menu = document.querySelector('.sb-menu');
    if (um && menu) { menu.hidden = !menu.hidden; um.setAttribute('aria-expanded', !menu.hidden); return; }
    if (menu && !menu.hidden && !e.target.closest('.sb-menu')) { menu.hidden = true; var umb = document.querySelector('[data-usermenu]'); if (umb) umb.setAttribute('aria-expanded', 'false'); }
    if (e.target.closest('[data-guide-off]')) { Store.set('guideOff', true); var gh = document.getElementById('flow'); if (gh) { gh.hidden = true; gh.innerHTML = ''; } toast('Hidden. Turn it back on from the menu under your name.'); return; }
    if (e.target.closest('[data-guide-on]')) { Store.set('guideOff', false); if (menu) menu.hidden = true; renderGuide(); return; }
    if (e.target.closest('[data-switch-person]')) { if (menu) menu.hidden = true; openSwitcher(); return; }
    var pp = e.target.closest('[data-person]');
    if (pp) { switchTo(pp.getAttribute('data-person')); return; }
    if (e.target.closest('[data-years]')) { openYears(); return; }
    var hb = e.target.closest('[data-hist]');
    if (hb) { uploadHistory(hb.getAttribute('data-hist')); return; }
    var modeButton = e.target.closest('[data-data-mode]');
    if (modeButton) { switchDataMode(modeButton.getAttribute('data-data-mode')); return; }
    var dm = e.target.closest('[data-demo]');
    if (dm) { setDemo(dm.getAttribute('data-demo')); return; }
    var yb = e.target.closest('[data-year]');
    if (yb) { setCycle(yb.getAttribute('data-year'), yb.hasAttribute('data-to-dash')); return; }
    var mk = e.target.closest('[data-marketplace]');
    if (mk) { log('Platform', 'Opened the Circolis Marketplace', 'Signed hand-off token issued, valid 60 seconds'); toast('Opening the Marketplace in a new tab. Your sign-in is passed by a signed token.'); return; }
    var t = e.target.closest('[data-close],[data-trace],[data-open-assistant],[data-ask],[data-toast],[data-menu],[data-reset],[data-logout],[data-notifications],[data-go]');
    if (!t) {
      var side = document.querySelector('.side.open');
      if (side && !e.target.closest('.side')) side.classList.remove('open');
      return;
    }
    if (t.hasAttribute('data-toast')) toast(t.getAttribute('data-toast'));
    if (t.hasAttribute('data-close')) { closeLayer(); return; }
    if (t.hasAttribute('data-trace')) { e.preventDefault(); openTrace(t.getAttribute('data-trace')); return; }
    if (t.hasAttribute('data-open-assistant')) { e.preventDefault(); openAssistant(t.getAttribute('data-open-assistant') || ''); return; }
    if (t.hasAttribute('data-ask')) {
      e.preventDefault();
      var dr = document.querySelector('.drawer.show [data-chat-form]');
      if (dr) ask(dr.closest('.drawer'), t.getAttribute('data-ask')); else openAssistant(t.getAttribute('data-ask'));
      return;
    }
    if (t.hasAttribute('data-menu')) { e.stopPropagation(); document.querySelector('.side').classList.toggle('open'); return; }
    if (t.hasAttribute('data-notifications')) { openNotifications(); return; }
    if (t.hasAttribute('data-go')) { location.href = nav(t.getAttribute('data-go')); return; }
    /* Design B: log out ends the session only. The shared demo workspace keeps everyone's work, so the next person who signs in carries on from there. */
    if (t.hasAttribute('data-logout')) { if (isB()) Store.set('me', null); else Store.reset(); location.href = nav(isB() ? 'index.html' : 'signin.html'); return; }
    if (t.hasAttribute('data-reset')) { Store.reset(); if (isB()) Store.set('me', 'james'); toast('Demo reset. Reporting year 2028 starts blank again.'); setTimeout(function () { window.softReload(); }, 700); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-chat-form]');
    if (!f) return;
    e.preventDefault();
    var inp = f.querySelector('input');
    var q = inp.value.trim();
    inp.value = '';
    ask(f.closest('.drawer'), q);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLayer();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.id === 'global-search') {
      e.preventDefault();
      var q = e.target.value.trim();
      if (q) openAssistant(q);
    }
  });

  /* Simple view by default: explanations, requirement codes and side notes stay hidden until "Details" is switched on. */
  function applyDetails() { document.body.classList.add('simple'); }   /* the Details switch was removed from the top bar: always the simple view */
  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'details-toggle') { Store.set('showDetails', e.target.checked); applyDetails(); }
  });
  applyDetails();
  myRoles().forEach(function (r) { document.body.classList.add('role-' + r.r); });
  buildShell();
  applyNewYear();
  applyRoleGate();
  if (!isB() || !document.getElementById('role-gate')) applyGate();
  setupAlerts();
  hydrate(document);
  initTabs(document);
  // Run after the page's own script has drawn its content.
  setTimeout(function () { animateIn(); guideReady = true; renderGuide(); }, 0);
  // Demo link: #switch opens Switch person; #switch=tom preselects a person.
  (function () { var m = /(?:^#|&)switch(?:=([a-z]+))?/.exec(location.hash || ''); if (m) setTimeout(function () { openSwitcher(m[1]); }, 60); })();

  window.UI = { registerInvite: registerInvite, roster: roster, rosterSave: rosterSave, rosterRoles: rosterRoles, rosterAdd: rosterAdd, rosterSetRoles: rosterSetRoles, rosterRemove: rosterRemove, ALLOC_PARTS: ALLOC_PARTS, ALLOC_ROLES: ALLOC_ROLES, ALLOC_SECS: ALLOC_SECS, alloc: alloc, allocSave: allocSave, allocSeed: allocSeed, allocAdd: allocAdd, allocRemove: allocRemove, allocRemovePerson: allocRemovePerson, allocOf: allocOf, allocLine: allocLine, allocPart: allocPart, allocClash: allocClash, allocEnts: allocEnts, entOk: entOk, DELEG_SECS: DELEG_SECS, delegates: delegates, delegateOf: delegateOf, delegHolders: delegHolders, delegBlocked: delegBlocked, delegSet: delegSet, delegSeed: delegSeed, delegGaps: delegGaps, allocGaps: allocGaps, minSettings: minSettings, setupNeeds: setupNeeds, dmaOverdue: dmaOverdue, wsAge: wsAge, WS_OPENED: WS_OPENED, team: team, topicDefault: topicDefault, eligible: eligible, chain: chain, queries: queries, raiseQuery: raiseQuery, me: me, myRoles: myRoles, rolesOf: rolesOf, yearRole: yearRole, accessOf: accessOf, hasRole: hasRole, can: can, person: person, sections: sections, section: section, roleChip: roleChip, avatar: avatar, notify: notify, inbox: inbox, landing: landing, pageOk: pageOk, openSwitcher: openSwitcher, switchTo: switchTo, animateIn: animateIn, countUp: countUp,
    Store: Store, icon: icon, esc: esc, fmt: fmt, toast: toast, openDrawer: openDrawer, openModal: openModal, closeLayer: closeLayer, openTrace: openTrace, openAssistant: openAssistant, hydrate: hydrate, initTabs: initTabs, page: page, D: D, dataState: dataState, log: log, rebuild: buildShell, cycle: cycle, cycleFy: cycleFy, yearSet: yearSet, fyLabel: fyLabel, isNew: isNew, setCycle: setCycle, isBlank: isBlank, demoMode: demoMode, setDemo: setDemo, stepDone: stepDone, stepOpen: stepOpen, stepStatus: stepStatus };
})();

/* ---------- AI at work (26 Nov 2026) ----------
   Makes it visible on screen whenever the AI engine performs a task.
   1. Steps in a progress list (.run) whose label ends with "(AI)" become AI steps: violet pulsing marker,
      "Circolis AI is working" while running, "Done by Circolis AI · check before use" when done.
   2. Every AI button (.btn.ai) shows a short "Circolis AI is working" state before its action runs.
      Skipped under browser automation (navigator.webdriver) so test timings do not change. */
(function () {
  var UI = window.UI;
  function markRuns(root) {
    var items = (root.querySelectorAll ? root : document).querySelectorAll('.run li:not([data-ai-seen])');
    Array.prototype.forEach.call(items, function (li) {
      li.setAttribute('data-ai-seen', '1');
      var st = li.querySelector('strong');
      if (!st || !/\(AI\)\s*$/.test(st.textContent)) return;
      li.classList.add('ai');
      st.innerHTML = st.innerHTML.replace(/\s*\(AI\)\s*$/, '') + '<span class="ai-tag ai-step-tag">AI</span>';
      var host = st.parentNode;
      if (li.classList.contains('doing')) host.insertAdjacentHTML('beforeend', '<span class="ai-live" role="status">Circolis AI is working</span>');
      else if (li.classList.contains('done')) host.insertAdjacentHTML('beforeend', '<span class="ai-done-note">Done by Circolis AI · check before use</span>');
    });
    /* One "done by AI" note per list: on the last finished AI step only */
    Array.prototype.forEach.call(document.querySelectorAll('.run'), function (r) {
      var notes = r.querySelectorAll('.ai-done-note');
      for (var i = 0; i < notes.length - 1; i++) notes[i].remove();
    });
  }
  markRuns(document);
  new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) if (list[i].addedNodes.length) { markRuns(document); return; }
  }).observe(document.body, { childList: true, subtree: true });

  var automated = !!navigator.webdriver;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.btn.ai');
    if (!b || b.disabled) return;
    if (b.getAttribute('data-ai-go')) { b.removeAttribute('data-ai-go'); return; }
    if (automated || b.hasAttribute('data-ai-instant') || b.hasAttribute('data-open-assistant')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var html = b.innerHTML;
    b.classList.add('is-working'); b.setAttribute('aria-busy', 'true');
    b.innerHTML = UI.icon('spark', 'sm') + 'Circolis AI is working…';
    setTimeout(function () {
      b.innerHTML = html; b.classList.remove('is-working'); b.removeAttribute('aria-busy');
      b.setAttribute('data-ai-go', '1'); b.click();
    }, 1100);
  }, true);
})();
