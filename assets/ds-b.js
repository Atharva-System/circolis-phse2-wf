/* Design B (A/B test): scroll, motion and theme helpers for company-b.html and dashboard-b.html.
   - sticky section index with scrollspy, sliding underlines (Organisation)
   - reveal on scroll, staggered rows, count-up numbers ([data-b-num]), chart entrances (CSS reads .in)
   - reading-progress line under the top bar, A/B switch, light/dark switch (kept in localStorage)
   Reduced motion: everything appears without animation. */
(function () {
  /* Apply the saved theme before first paint (this file loads in <head> on B pages as well) */
  try { if (localStorage.getItem('b-theme') === 'dark') document.documentElement.classList.add('b-dark'); } catch (e) {}
})();
window.DSB = (function () {
  'use strict';
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Every page that has a design B version (<name>-b.html). Links and script navigations go to the B version. */
  var B_PAGES = ['admin', 'approvals', 'audit', 'calculations', 'circolis-admin', 'circolis-scope', 'collect', 'company', 'coverage', 'csrd-journey', 'dashboard', 'datapoint', 'dma', 'evidence', 'extract', 'factors', 'index', 'notes', 'regulations', 'report-editor', 'report-preview', 'report', 'review', 'scope', 'signin', 'signup', 'sources', 'user-flow', 'workflow'];
  function toB(u) { var m = /^([a-z][a-z-]*)\.html(.*)$/.exec(String(u || '')); if (!m || /-b$/.test(m[1]) || B_PAGES.indexOf(m[1]) < 0) return u; return m[1] + '-b.html' + m[2]; }
  var STAGES = ['group', 'ent', 'cal', 'access', 'confirm'];
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function topH() { var t = $('.top'); return t ? t.offsetHeight : 0; }
  function railH() { var r = $('#org-rail'); return r ? r.offsetHeight : 0; }
  function setVars() { document.body.style.setProperty('--b-top', topH() + 'px'); }

  /* ---------- Scroll to a part, below the sticky bars ---------- */
  var lock = 0;
  function scrollTo(id, instant) {
    var el = document.getElementById(id); if (!el) return;
    var y = el.getBoundingClientRect().top + window.scrollY - topH() - railH() + 24;
    lock = Date.now() + (instant || RM ? 50 : 900);
    window.scrollTo({ top: Math.max(0, y), behavior: instant || RM ? 'auto' : 'smooth' });
  }

  /* ---------- Sliding indicators ---------- */
  /* Step bars (Organisation parts, DMA steps): an ink mark under the current step */
  function rail() {
    $$('.main .stepper').forEach(function (r) {
      var ind = $('.b-ind', r); if (!ind) { ind = document.createElement('span'); ind.className = 'b-ind'; ind.setAttribute('aria-hidden', 'true'); r.appendChild(ind); }
      var cur = $('[aria-current="step"]', r); if (!cur || !r.offsetWidth) { ind.style.width = '0px'; return; }
      var rb = r.getBoundingClientRect(), cb = cur.getBoundingClientRect();
      ind.style.width = cb.width + 'px'; ind.style.transform = 'translateX(' + (cb.left - rb.left + r.scrollLeft) + 'px)';
    });
  }
  /* Tab bars: a sliding underline under the chosen tab */
  function tabs() {
    $$('.main .sub-seg, .main #dash-tabs, .main .tabs, .main .seg-t[role="tablist"]').forEach(function (seg) {
      var bar = $('.b-bar', seg); if (!bar) { bar = document.createElement('span'); bar.className = 'b-bar'; seg.appendChild(bar); }
      var on = $('button[aria-pressed="true"], button[aria-selected="true"]', seg); if (!on || !seg.offsetWidth) { bar.style.width = '0px'; return; }
      bar.style.width = on.offsetWidth + 'px'; bar.style.transform = 'translateX(' + on.offsetLeft + 'px)';
      var panel = document.getElementById(on.getAttribute('data-sub'));
      if (panel) $$('[data-reveal]', panel).forEach(function (x) { x.classList.add('in'); });
    });
  }

  /* ---------- Scrollspy (Organisation) and progress line ---------- */
  function spy() {
    if (document.body.getAttribute('data-section-navigation') === 'tabs' || Date.now() < lock || !$('#org-rail')) return;
    var line = topH() + railH() + 80, cur = STAGES[0];
    STAGES.forEach(function (k) { var el = document.getElementById('st-' + k); if (el && el.getBoundingClientRect().top <= line) cur = k; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = STAGES[STAGES.length - 1];
    var b = $('[data-stage="' + cur + '"]');
    if (b && b.getAttribute('aria-current') !== 'step') {
      $$('[data-stage]').forEach(function (x) { if (x === b) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); });
      rail();
    }
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      /* At Windows display scaling, scrollTop can be fractional while scrollHeight/clientHeight
         are rounded. Keep the progress line inside the page so it cannot toggle a horizontal
         scrollbar and repeatedly change the viewport height at the bottom. */
      var h = document.documentElement, p = Math.max(0, Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight))), bar = $('.b-prog');
      if (bar) bar.style.setProperty('--p', p.toFixed(4));
      spy(); ticking = false;
    });
  }

  /* ---------- Quantitative ---------- */
  function fmt(v, dec) { return Number(v).toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function tweenEl(el, to, dec) {
    dec = dec || 0;
    var from = parseFloat(el.getAttribute('data-v') || '0'); el.setAttribute('data-v', to);
    if (RM || from === to) { el.textContent = fmt(to, dec); return; }
    var t0 = performance.now(), dur = 1100;
    (function f(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e, dec); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  function count(key, to) { var el = $('[data-b-count="' + key + '"]'); if (el) tweenEl(el, to); }
  /* Count up every [data-b-num] inside an element that has just come into view */
  function nums(root) { $$('[data-b-num]', root).forEach(function (el) { if (el.getAttribute('data-done')) return; el.setAttribute('data-done', '1'); tweenEl(el, parseFloat(el.getAttribute('data-b-num')), +(el.getAttribute('data-dec') || 0)); }); }

  /* ---------- Reveal and stagger ---------- */
  var ROWS = 'tbody tr, .sec-card, .chk-row, .list-item, .kan-card, .hth, .fi, .bd-row, .bd-ring, .bd-leg > div, .bd-hb > div';
  var io = null;
  function stagger(el) { $$(ROWS, el).slice(0, 24).forEach(function (r, i) { r.style.setProperty('--si', i); r.classList.add('stag'); }); }
  function show(el) { el.classList.add('in'); stagger(el); nums(el); }
  function observe(el) { if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', ''); if (io) io.observe(el); else show(el); }
  function reveal() {
    var sel = '.page-head, #b-figs, #org-start, .b-sh, .sub-seg, #profile > .card, #entities > *, #history > *, #hier > *, #calendar > *, #remind > *, #pastyears > *, #resp, #confirm, #hero, .bd-h, [data-bd], #dash-body';
    if ('IntersectionObserver' in window && !RM) io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }); }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    $$(sel).forEach(observe);
  }

  /* ---------- Top bar extras: A/B switch, theme switch, progress line ---------- */
  var SUN = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.6"/><path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16.5 12.4A7 7 0 0 1 7.6 3.5a7 7 0 1 0 8.9 8.9z"/></svg>';
  function isDark() { return document.documentElement.classList.contains('b-dark'); }
  function themeBtn() {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'b-theme';
    function paint() { var d = isDark(); b.innerHTML = d ? SUN : MOON; b.title = d ? 'Switch to light theme' : 'Switch to dark theme'; b.setAttribute('aria-label', b.title); }
    paint();
    b.addEventListener('click', function () {
      var root = document.documentElement;
      if (!RM) { root.classList.add('b-anim'); setTimeout(function () { root.classList.remove('b-anim'); }, 450); }
      root.classList.toggle('b-dark');
      try { localStorage.setItem('b-theme', isDark() ? 'dark' : 'light'); } catch (e) {}
      paint();
    });
    return b;
  }
  /* The A/B switch is hidden (3 Dec 2026): B is the working design; A pages stay reachable by URL. Set to true to show it again. */
  var SHOW_AB = false;
  function abSwitch() {
    var a = document.createElement('nav');
    a.className = 'b-ab'; a.setAttribute('aria-label', 'Design A or B');
    var h = location.hash || '', file = location.pathname.split('/').pop() || 'company-b.html', aFile = file.replace(/-b\.html$/, '.html');
    a.innerHTML = '<span>Design</span><a href="' + aFile + h + '" title="Current design">A</a><a href="' + file + h + '" aria-current="page" title="Design B">B</a>';
    a.addEventListener('click', function (e) { var l = e.target.closest('a'); if (l) l.href = l.getAttribute('href').split('#')[0] + location.hash; });
    return a;
  }
  function shellExtras() {
    var top = $('#top.top');
    if (!top) {
      /* Pages with their own header (the landing) give a slot for the theme switch; no A/B there (B-only page) */
      var slot = $('[data-b-controls]');
      if (slot) { if (!$('.b-theme', slot)) slot.appendChild(themeBtn()); return; }
      /* Pages without the app top bar (guide, notes, sign-in, flow documents): A/B and theme float top right */
      if (!$('.b-float')) { var fl = document.createElement('div'); fl.className = 'b-float'; if (SHOW_AB) fl.appendChild(abSwitch()); fl.appendChild(themeBtn()); document.body.appendChild(fl); }
      return;
    }
    /* Organisation lives in the breadcrumb (monogram + short name; full name, year and basis on hover), not in the sidebar */
    var cr = $('.crumbs', top), org = cr && cr.firstElementChild, C = window.CIRCOLIS, T = C && C.TENANT;
    if (org && !org.classList.contains('b-org')) {
      org.classList.add('b-org');
      var yr = $('.year-btn', cr), mk = document.createElement('i');
      mk.className = 'b-mk'; mk.setAttribute('aria-hidden', 'true'); mk.textContent = T && T.name ? T.name.charAt(0).toUpperCase() : 'K';
      org.insertBefore(mk, org.firstChild);
      if (T) org.title = T.name + ' · ' + (yr ? yr.textContent.replace(/[^\w ]/g, '').trim() : '') + ' · CSRD Article 40a';
    }
    var at = $('.details-switch', top) || $('.mkt-link', top);
    if (SHOW_AB && !$('.b-ab', top)) { var ab = abSwitch(); if (at) top.insertBefore(ab, at); else top.appendChild(ab); }
    if (!$('.b-theme', top)) { var tb = themeBtn(); if (at) top.insertBefore(tb, at); else top.appendChild(tb); }
    if (!$('.b-prog', top)) { var p = document.createElement('div'); p.className = 'b-prog'; top.appendChild(p); onScroll(); }
  }

  /* Help tooltips: open towards the side with room, so they never run under the sidebar or off the screen */
  function tipAlign(e) {
    var t = e.target && e.target.closest && e.target.closest('.info-tip'); if (!t) return;
    var r = t.getBoundingClientRect(), m = document.querySelector('.main') || document.body, ml = m.getBoundingClientRect().left + 8, half = 170;
    t.setAttribute('data-al', r.left + r.width / 2 - half < ml ? 'l' : r.left + r.width / 2 + half > innerWidth - 8 ? 'r' : 'c');
  }
  document.addEventListener('mouseover', tipAlign);
  document.addEventListener('focusin', tipAlign);
  function init() {
    var C = window.CIRCOLIS, tn = C && C.TENANT && C.TENANT.name ? C.TENANT.name.charAt(0).toUpperCase() : 'K';
    document.body.style.setProperty('--b-tn', JSON.stringify(tn));
    /* Stay in design B: links to a page that has a B version open that version */
    document.addEventListener('click', function (e) {
      var l = e.target.closest && e.target.closest('a[href]'); if (!l || l.closest('.b-ab') || l.target === '_blank') return;
      var h0 = l.getAttribute('href'), h1 = toB(h0); if (h1 !== h0) l.setAttribute('href', h1);
    }, true);
    /* "See an example in progress" / blank start: same Store changes as app.js setDemo(), but land on the B dashboard */
    document.addEventListener('click', function (e) {
      var dm = e.target.closest && e.target.closest('[data-demo]'), S = window.UI && window.UI.Store;
      if (!dm || !S || typeof S.reset !== 'function') return;
      e.preventDefault(); e.stopPropagation();
      var who = S.get('me', 'james');
      S.reset();
      /* Blank start is day one: only the company administrator is in the workspace yet */
      S.set('me', dm.getAttribute('data-demo') === 'example' ? who : 'james');
      if (dm.getAttribute('data-demo') === 'example') {
        S.set('demoMode', 'example');
        [['setupDone', true], ['orgLoaded', true], ['dmaSource', 'upload'], ['dmaPhase', 'review'], ['dmaSubmitted', true], ['dmaApproved', true], ['scopeSent', true]].forEach(function (kv) { S.set(kv[0], kv[1]); });
      }
      location.href = 'dashboard-b.html';
    }, true);
    setVars();
    if ('MutationObserver' in window) {
      var top0 = $('#top'); if (top0) new MutationObserver(shellExtras).observe(top0, { childList: true });
      /* Content re-renders (DMA steps, dashboard tabs, sub-views): put the sliding marks back in place */
      var mainEl = $('main.page'), queued = false;
      if (mainEl) new MutationObserver(function () { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; rail(); tabs(); tblDense(); }); }).observe(mainEl, { childList: true, subtree: true });
    }
    shellExtras();
    buildShell();
    liveApply();
    wireDemo(); wireTour(); wireImp(); impBar();
    if (!tourState() && !impState()) { dock(); waitBanner(); }
    reveal(); rail(); tabs(); onScroll(); navMarks(); sideExtras(); tblDense();
    if (window.DSB_ready) window.DSB_ready();
    if (tourState()) setTimeout(tourShow, navigator.webdriver ? 300 : 450);
    else if (coachState()) setTimeout(coachShow, navigator.webdriver ? 300 : 500);
    var fl = window.UI && UI.Store.get('flash', null); if (fl) { UI.Store.set('flash', null); setTimeout(function () { UI.toast(fl); }, 350); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { setVars(); rail(); tabs(); navMarks(); bxMarks(); });
    /* Pages that only show and hide tab panels (no re-render) still move the underline to the clicked tab */
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.main [role="tab"], .main .tabs button, .main .sub-seg button, .main .seg-t button, .main #dash-tabs button')) requestAnimationFrame(function () { tabs(); tblDense(); });
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setVars(); rail(); tabs(); navMarks(); bxMarks(); });
    /* Sidebar rail: re-place the marks when app.js rebuilds the sidebar or a group opens */
    var side = $('#side');
    if (side) {
      if ('MutationObserver' in window) new MutationObserver(function () { requestAnimationFrame(function () { buildShell(); sideExtras(); }); }).observe(side, { childList: true });
      side.addEventListener('click', function (e) {
        var cb = e.target.closest('[data-bx-col]');
        if (cb) { localStorage.setItem('circolis-demo:bxCol', JSON.stringify(!bxCollapsed())); bxFly = false; buildShell(); window.dispatchEvent(new Event('resize')); return; }
        var b = e.target.closest('[data-bx]'); if (!b) return;
        var k = b.getAttribute('data-bx');
        /* On pages outside reporting and settings the panel is a flyout: the icon opens it, the same icon closes it */
        if (document.body.classList.contains('bx-slim') && !b.classList.contains('bx-back')) bxFly = !(bxFly && bxView === k);
        bxView = k; buildShell();
      });
      document.addEventListener('click', function (e) { if (bxFly && !e.target.closest('#side')) { bxFly = false; buildShell(); } });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bxFly) { bxFly = false; buildShell(); var ic = $('.bx-i.open'); if (ic) ic.focus(); } });
      side.addEventListener('mouseover', function (e) { var a = e.target.closest && e.target.closest('.nav a, .nav .nav-toggle'); var h = $('.b-nhov', side); if (!h) return; if (a) { place(h, a); h.classList.add('on'); } });
      side.addEventListener('mouseleave', function () { var h = $('.b-nhov', side); if (h) h.classList.remove('on'); });
    }
  }
  /* Profile menu: the demo controls live here (switch person, example or blank state) */
  function sideExtras() {
    var menu = $('#side .sb-menu'); if (!menu || $('[data-demo]', menu)) return;
    var blank = window.UI && UI.isBlank && UI.isBlank(), b = document.createElement('button');
    b.type = 'button'; b.setAttribute('data-demo', blank ? 'example' : 'blank'); b.textContent = blank ? 'See an example in progress' : 'Start a new report from scratch';   /* Flavia, 4 Dec 2026: say what it does */
    var sw = $('[data-switch-person]', menu); if (sw) menu.insertBefore(b, sw.nextSibling); else menu.insertBefore(b, menu.firstChild);
    if (!$('.b-menu-l', menu)) { var l = document.createElement('div'); l.className = 'b-menu-l'; l.textContent = 'Demo'; menu.insertBefore(l, menu.firstChild); }
    if (!$('[data-live]', menu)) { var lv = document.createElement('button'); lv.type = 'button'; lv.setAttribute('data-live', ''); lv.className = 'b-live-t'; lv.setAttribute('aria-pressed', String(isLive())); lv.innerHTML = '<span>Live view</span><small>' + (isLive() ? 'On: demo controls hidden' : 'Hide the demo controls') + '</small>'; var lb = $('.b-menu-l', menu); menu.insertBefore(lv, lb ? lb.nextSibling : menu.firstChild); }
    /* Who is signed in, and what each of their roles covers (3 Dec 2026: the role was hard to see) */
    if (window.UI && UI.me && !$('.b-me', menu)) {
      var U = window.UI, C = window.CIRCOLIS, p = U.me(), esc = U.esc;
      var scope = function (on) {
        if (!on || !on.length || on.indexOf('*') >= 0) return 'Whole workspace';
        return on.map(function (o) { var e = (C.ENTITIES || []).filter(function (x) { return x.id === o; })[0]; return e ? e.short : o; }).join(', ');
      };
      var rows = U.myRoles().map(function (r) { var d = C.ROLE_DEFS[r.r] || {}; return '<div class="b-me-r"><b>' + esc(d.name || r.r) + '</b><span>' + esc(scope(r.on)) + '</span></div>'; }).join('');
      var box = document.createElement('div'); box.className = 'b-me';
      box.innerHTML = '<div class="b-me-h">' + U.avatar(p) + '<span><strong>' + esc(p.name) + '</strong></span></div>' +
        '<div class="b-me-l">Signed in as</div>' + rows +
        '<p class="b-me-n">' + (U.accessOf && U.accessOf(p) === 'V' ? 'Read-only access' : 'Pages and actions follow these roles') + '</p>';
      menu.insertBefore(box, menu.firstChild);
      /* The rail avatar says who and which roles, on hover */
      var ub = $('#side .sb-user'); if (ub) ub.setAttribute('title', p.name + ' · ' + U.myRoles().map(function (r) { return (C.ROLE_DEFS[r.r] || {}).name; }).join(', '));
    }
  }
  /* ---------- Floating two-level shell (rev 8): icon rail + context panel + progress card ----------
     Built from the sidebar app.js renders (same links, statuses and current page), so roles and blank start
     still decide what shows. Rebuilt whenever app.js rebuilds the sidebar. */
  var bxView = null, bxFly = false;
  function bxCollapsed() { try { return JSON.parse(localStorage.getItem('circolis-demo:bxCol') || 'false'); } catch (e) { return false; } }
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function readSide(side) {
    var groups = $$('.nav > .nav-group', side), out = { links: [], steps: [], settings: [], cur: '' };
    groups.forEach(function (g) {
      if ($('.step-link', g)) {
        $$('.step-link', g).forEach(function (a) {
          var row = a.closest('.sb-row'), subsEl = row ? row.nextElementSibling : null;
          var st = (/st-(\w+)/.exec(a.className) || [])[1] || 'none';
          out.steps.push({ href: a.getAttribute('href'), label: txt(a.querySelector('span:last-child')), n: txt(a.querySelector('.sb-st')) || String(out.steps.length + 1), st: st, status: a.getAttribute('title') || '', on: a.getAttribute('aria-current') === 'page',
            subs: subsEl && subsEl.classList.contains('sb-subs') ? $$('a', subsEl).map(function (s) { return { href: s.getAttribute('href'), label: txt(s), on: s.getAttribute('aria-current') === 'page' }; }) : [] });
        });
      } else if ($('.nav-toggle', g)) {
        $$('.nav-items a', g).forEach(function (a) { out.settings.push({ href: a.getAttribute('href'), label: txt(a.querySelector('span') || a), on: a.getAttribute('aria-current') === 'page' }); });
      } else {
        $$('a', g).forEach(function (a) { var ic = a.querySelector('svg'); out.links.push({ href: a.getAttribute('href'), label: txt(a.querySelector('span') || a), on: a.getAttribute('aria-current') === 'page', icon: ic ? ic.outerHTML : '' }); });
      }
    });
    /* Proposal: Settings › Organisation (company page, ?view=org). On it, the Settings item is current, not step 1. */
    if (out.settings.length && (!window.UI || !UI.pageOk || UI.pageOk('company'))) {   /* only for roles that may open the company page (contributors and assurance may not) */
      var orgView = document.body.getAttribute('data-page') === 'company' && /[?&]view=org\b/.test(location.search);
      out.settings.unshift({ href: 'company-b.html?view=org', label: 'Organisation', on: orgView });
      if (orgView) { out.settings.forEach(function (x, i) { if (i) x.on = false; }); out.steps.forEach(function (st) { st.on = false; st.subs.forEach(function (x) { x.on = false; }); }); }
    }
    /* 7 Dec 2026 (Flavia, Parul): Settings holds the company-level things only, in this order. Data dictionary and Historical data
       are views of the data-sources page (?view=dictionary, ?view=history). Only the entries the signed-in role may open are kept. */
    /* Figma #681, #683, #684: on a Settings page the Settings menu shows, with that page marked. Data sources, Emission factors and the
       Evidence library are left out of the menu elsewhere (data.js, 4 Dec 2026). Set SHOW_LIBS to true to list them everywhere. */
    var SHOW_LIBS = false, LIBS = [['sources', 'Data sources'], ['factors', 'Emission factors'], ['evidence', 'Evidence library']], here = document.body.getAttribute('data-page');
    if (SHOW_LIBS || LIBS.some(function (l) { return l[0] === here; })) {
      LIBS.forEach(function (l) { if (window.UI && UI.pageOk(l[0]) && !out.settings.some(function (x) { return x.href.indexOf(l[0]) === 0; })) out.settings.push({ href: l[0] + '-b.html', label: l[1], on: l[0] === here }); });
      if (LIBS.some(function (l) { return l[0] === here; })) out.links.forEach(function (x) { x.on = false; });
    }
    if (out.settings.length) {
      var by = {}; out.settings.forEach(function (x) { var m = /^([a-z-]+?)(?:-b)?\.html/.exec(x.href); if (m) by[m[1]] = x; });
      var pg = document.body.getAttribute('data-page'), vw = (/[?&]view=([a-z]+)/.exec(location.search) || [])[1] || '';
      var list = [];
      if (by.company) list.push(by.company);
      if (by.admin) list.push({ href: by.admin.href, label: 'Users', on: by.admin.on, ic: 'key' });
      if (by.sources) {
        list.push({ href: by.sources.href, label: 'Data sources', on: pg === 'sources' && vw !== 'dictionary' && vw !== 'history', ic: 'plug' });
        list.push({ href: 'sources-b.html?view=dictionary', label: 'Data dictionary', on: pg === 'sources' && vw === 'dictionary', ic: 'book' });
      }
      if (window.UI && UI.pageOk('sources')) list.push({ href: 'sources-b.html?view=history', label: 'Historical data', on: pg === 'sources' && vw === 'history', ic: 'history' });
      if (by.factors) list.push({ href: by.factors.href, label: 'Emission factors', on: by.factors.on, ic: 'db' });
      if (by.evidence) list.push({ href: by.evidence.href, label: 'Evidence library', on: by.evidence.on, ic: 'book' });
      out.settings = list;
    }
    return out;
  }
  function panelHtml(S, view) {
    var I = window.UI && UI.icon ? UI.icon : function () { return ''; }, esc = window.UI && UI.esc ? UI.esc : function (s) { return s; };
    var fy = window.UI && UI.fyLabel ? UI.fyLabel() : 'FY2028';
    var colp = bxCollapsed();
    var COL = '<button type="button" class="bx-col" data-bx-col aria-label="' + (colp ? 'Keep the menu open' : 'Hide the menu') + '" title="' + (colp ? 'Keep the menu open' : 'Hide the menu') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path d="' + (colp ? 'M14 10l2 2-2 2' : 'M16 10l-2 2 2 2') + '"/></svg></button>';
    if (view === 'set') {
      return '<section class="bx-card"><header class="bx-h"><button type="button" class="bx-back" data-bx="rep" aria-label="Back to reporting">' + I('back', 'sm') + '</button><div><strong>Settings</strong><small>Workspace</small></div>' + COL + '</header>' +
        '<ul class="bx-list">' + S.settings.map(function (x) { return '<li><a href="' + x.href + '"' + (x.on ? ' aria-current="page" class="on"' : '') + '>' + (x.ic ? I(x.ic, 'sm') : subIcon(x.href)) + '<span>' + esc(x.label) + '</span></a></li>'; }).join('') + '</ul></section>';
    }
    var done = S.steps.filter(function (s) { return s.st === 'done'; }).length, next = S.steps.filter(function (s) { return s.st !== 'done'; })[0];
    var steps = S.steps.map(function (s) {
      var curIn = s.on || s.subs.some(function (x) { return x.on; });
      var mark = s.n;   /* Parul, Figma 3 Dec: keep the step number when done; the colour says done */
      return '<li class="bx-s st-' + s.st + (curIn ? ' on' : '') + '"><a href="' + s.href + '"' + (s.on ? ' aria-current="page"' : '') + '><span class="bx-c">' + mark + '</span><span class="bx-l"><b>' + esc(s.label) + '</b><small>' + esc(s.status) + '</small></span></a>' +
        (s.subs.length && curIn ? '<ul class="bx-sub">' + s.subs.map(function (x) { return '<li><a href="' + x.href + '"' + (x.on ? ' aria-current="page" class="on"' : '') + '>' + (x.ic ? I(x.ic, 'sm') : subIcon(x.href)) + '<span>' + esc(x.label) + '</span></a></li>'; }).join('') + '</ul>' : '') + '</li>';
    }).join('');
    var pct = S.steps.length ? Math.round(done / S.steps.length * 100) : 0;
    var card = next
      ? '<section class="bx-card bx-next"><div class="bx-ring"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9155" class="t"/><circle cx="18" cy="18" r="15.9155" pathLength="100" class="v" style="--off:' + (100 - pct) + '"/></svg><span>' + done + '<small>/' + S.steps.length + '</small></span></div>' +
        '<div class="bx-nt"><small>Next step</small><strong>' + esc(next.label) + '</strong><em>' + esc(next.status) + '</em></div><a class="bx-go" href="' + next.href + '" aria-label="Open ' + esc(next.label) + '">' + I('arrow', 'sm') + '</a></section>'
      : '<section class="bx-card bx-next"><div class="bx-nt"><small>Reporting</small><strong>All steps done</strong></div></section>';
    return '<section class="bx-card"><header class="bx-h"><span class="bx-mk">' + I('layers', 'sm') + '</span><div><strong>Reporting</strong><small>' + esc(fy) + '</small></div>' + COL + '</header><ol class="bx-steps">' + steps + '</ol></section>';   // Figma 3 Dec 2026 (Flavia): the "Next step" card repeated the list above
  }
  /* Settings cog (B only). The shared "gear" icon is a circle with rays and reads as a sun. */
  var COG = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
  /* Icons for the context panel's second level, by page */
  var SUB_IC = { company: 'building', sources: 'plug', admin: 'key', regulations: 'globe', factors: 'db', evidence: 'book', review: 'flag', approvals: 'check', datapoint: 'edit', extract: 'spark' };
  function subIcon(href) { var m = /([a-z-]+?)(?:-b)?\.html/.exec(href || ''), I = window.UI && UI.icon ? UI.icon : function () { return ''; }; return I((m && SUB_IC[m[1]]) || 'list'); }
  function buildShell() {
    var side = $('#side'); if (!side || !$('.nav', side)) return;
    var S = readSide(side), inSet = S.settings.some(function (x) { return x.on; });
    /* The panel belongs to the reporting steps and to settings. Elsewhere (dashboard, audit trail, who does what,
       metrics) only the icon rail shows, the content gets the full width, and the panel opens as a flyout. */
    var inRepPage = S.steps.some(function (s) { return s.on || s.subs.some(function (x) { return x.on; }); });
    var slim = bxCollapsed() || (!inRepPage && !inSet);
    document.body.classList.toggle('bx-slim', slim);
    if (!slim) bxFly = false;
    document.body.classList.toggle('bx-fly', slim && bxFly);
    var view = bxView || (inSet ? 'set' : 'rep');
    var bx = $('.bx', side);
    if (!bx) {
      bx = document.createElement('div'); bx.className = 'bx';
      var I = window.UI && UI.icon ? UI.icon : function () { return ''; };
      var brand = $('.brand', side);
      var nHome = S.links.length && /dashboard/.test(S.links[0].href) ? 1 : 0;   /* Reporting sits right after Dashboard; roles without a dashboard get it first */
      var rail = '<nav class="bx-rail" aria-label="Main">' + (brand ? '<a class="bx-logo" href="' + brand.getAttribute('href') + '" aria-label="Circolis home" title="Circolis">' + ($('.brand-mark', brand) ? $('.brand-mark', brand).outerHTML : '') + '</a>' : '') +
        '<div class="bx-ic">' +
        S.links.slice(0, nHome).map(function (x) { return '<a class="bx-i' + (x.on ? ' on' : '') + '" href="' + x.href + '"' + (x.on ? ' aria-current="page"' : '') + '>' + x.icon + '<span class="bx-lb">' + x.label + '</span></a>'; }).join('') +
        (S.steps.length ? '<button type="button" class="bx-i" data-bx="rep">' + I('layers') + '<span class="bx-lb">Data &amp; reports</span></button>' : '') +
        S.links.slice(nHome).map(function (x) { return '<a class="bx-i' + (x.on ? ' on' : '') + '" href="' + x.href + '"' + (x.on ? ' aria-current="page"' : '') + '>' + x.icon + '<span class="bx-lb">' + x.label + '</span></a>'; }).join('') +
        (S.settings.length ? '<button type="button" class="bx-i" data-bx="set">' + COG + '<span class="bx-lb">Settings</span></button>' : '') +
        '</div><span class="bx-sp"></span><div class="bx-me"></div></nav>';
      bx.innerHTML = rail + '<div class="bx-panel"></div>';
      side.appendChild(bx);
      var me = $('.sb-user-wrap', side); if (me) $('.bx-me', bx).appendChild(me);
      side.classList.add('bx-on');
    }
    var inRep = S.steps.some(function (s) { return s.on || s.subs.some(function (x) { return x.on; }); });
    $$('.bx-i[data-bx]', bx).forEach(function (b) { var k = b.getAttribute('data-bx'); b.classList.toggle('on', k === 'rep' ? inRep : inSet); b.classList.toggle('open', k === view && (!slim || bxFly)); b.setAttribute('aria-expanded', String(k === view && (!slim || bxFly))); });
    var panel = $('.bx-panel', bx), html = panelHtml(S, view);
    if (panel.getAttribute('data-h') !== html) { panel.innerHTML = html; panel.setAttribute('data-h', html); }
    bxMarks(panel);
  }

  /* Context panel marks: a short ink bar slides to the current item; a faint one follows the pointer */
  var BX_LISTS = '.bx-list, .bx-sub, .bx-steps';
  function bxItems(list) { return $$(':scope > li > a', list); }
  function bxPlace(mark, target, list) {
    if (!target || !target.offsetParent) { mark.style.height = '0px'; return; }
    var lb = list.getBoundingClientRect(), tb = target.getBoundingClientRect(), inset = list.classList.contains('bx-steps') ? 8 : 5;
    mark.style.height = Math.max(0, tb.height - inset * 2) + 'px';
    mark.style.transform = 'translateY(' + (tb.top - lb.top + inset) + 'px)';
  }
  function bxMarks(root) {
    $$(BX_LISTS, root || document).forEach(function (list) {
      var cur = $(':scope > .bx-ind', list), hov = $(':scope > .bx-hov', list);
      if (!cur) { cur = document.createElement('span'); cur.className = 'bx-ind'; list.appendChild(cur); }
      if (!hov) { hov = document.createElement('span'); hov.className = 'bx-hov'; list.appendChild(hov); }
      var on = bxItems(list).filter(function (a) { return a.classList.contains('on') || a.getAttribute('aria-current') === 'page' || a.parentNode.classList.contains('on'); })[0];
      list.classList.toggle('has-cur', !!on);
      bxPlace(cur, on, list);
    });
  }
  document.addEventListener('mouseover', function (e) {
    var a = e.target.closest && e.target.closest('.bx-panel a');
    var list = a && a.parentNode ? a.parentNode.parentNode : null;
    if (!list || !list.matches || !list.matches(BX_LISTS)) list = null;
    $$('.bx-panel .bx-hov').forEach(function (h) { if (!list || h.parentNode !== list) h.classList.remove('on'); });
    if (list) { var h = $(':scope > .bx-hov', list); if (h) { bxPlace(h, a, list); h.classList.add('on'); } }
  });

  /* Dense tables: try each column whose lines are all short (24 characters or fewer) on one line, and keep that
     only if the table gets shorter. Long text columns keep wrapping. Never makes a table taller. */
  function tblDense(root) {
    $$('table.tbl, table.bd-tbl', root || document).forEach(function (t) {
      if (!t.offsetParent || t.getAttribute('data-dense') === String(t.rows.length)) return;
      var rows = $$('tbody tr', t).filter(function (r) { return !r.querySelector('td[colspan]'); });
      if (!rows.length) return;
      t.setAttribute('data-dense', String(t.rows.length));
      var n = Math.max.apply(null, rows.map(function (r) { return r.children.length; }));
      var head = t.tHead && t.tHead.rows[0];
      for (var i = 0; i < n; i++) {
        var cells = rows.map(function (r) { return r.children[i]; }).filter(Boolean), max = 0;
        cells.forEach(function (td) { td.classList.remove('nw'); String(td.innerText || td.textContent || '').split('\n').forEach(function (l) { max = Math.max(max, l.trim().length); }); });
        if (!(max > 0 && max <= 24)) continue;
        var th = head && head.children[i], before = t.offsetHeight, wide = t.offsetWidth;
        cells.forEach(function (td) { td.classList.add('nw'); }); if (th) th.classList.add('nw');
        if (t.offsetHeight >= before || t.offsetWidth > wide + 1) { cells.forEach(function (td) { td.classList.remove('nw'); }); if (th) th.classList.remove('nw'); }
      }
    });
  }

  /* Sidebar marks: ink for the current page, faint for the pointer */
  function place(mark, target) {
    var nav = mark.parentNode; if (!target || !target.offsetParent) { mark.style.height = '0px'; return; }
    var nb = nav.getBoundingClientRect(), tb = target.getBoundingClientRect(), inset = 6;
    mark.style.height = Math.max(0, tb.height - inset * 2) + 'px';
    mark.style.transform = 'translateY(' + (tb.top - nb.top + nav.scrollTop + inset) + 'px)';
  }
  function navMarks() {
    var nav = $('.side .nav'); if (!nav) return;
    var cur = $('.b-nind', nav), hov = $('.b-nhov', nav);
    if (!cur) { cur = document.createElement('span'); cur.className = 'b-nind'; nav.appendChild(cur); }
    if (!hov) { hov = document.createElement('span'); hov.className = 'b-nhov'; nav.appendChild(hov); }
    place(cur, $('a[aria-current="page"]', nav));
  }
  /* ---------- One reporting plan (3 Dec 2026): Step 1 "People and dates" and the dashboard calendar read it ----------
     The company administrator sets every date and names the section people in Step 1. Reminders are not set up
     separately: they follow these dates and go, in-app and by email, to whoever still has open work. Each person sees
     the rows that involve them as their own deadlines. Store: calChanges [{fy, ms, from, to, by, at, reason}]; section
     keys are "sec:<key>". */
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function pd(s) { var p = String(s).trim().split(/\s+/); return new Date(+p[2], MON3.indexOf(p[1]), +p[0]); }
  var PLAN_MS = [
    { k: 'due', name: 'Data due', d: '28 Feb 2029', rem: [-14, -3, 1, 7], step: 'collect' },
    { k: 'approve', name: 'Board approves the statement', d: '30 Apr 2029', rem: [-14] },
    { k: 'assure', name: 'External assurance complete', d: '15 May 2029', rem: [-14, -3] },   /* WF-02 step 5: assurance, then publishing, close the calendar */
    { k: 'publish', name: 'Statement published', d: '30 Jun 2029', rem: [-14] },
    { k: 'close', name: 'Period locked', d: '31 Jul 2029', rem: [-7] }
  ];
  var SEC_REM = [-14, -3];
  /* Data lock per section (WF-02 step 5): after this day the section's data is frozen for the report. One week after the approval deadline. */
  var LOCK0 = { DMA: '27 Jan 2029', 'ESRS 2': '28 Mar 2029', E: '28 Mar 2029', S: '28 Mar 2029', G: '28 Mar 2029', Report: '7 Apr 2029' };
  function plan() {
    var U = window.UI; if (!U) return [];
    var NEW = U.isNew && U.isNew(), Y = NEW ? 1 : 0, FY = NEW ? 'FY2029' : 'FY2028';
    var yr = function (s) { var p = s.split(' '); return p[0] + ' ' + p[1] + ' ' + (+p[2] + Y); };
    var ch = (U.Store.get('calChanges', []) || []).filter(function (c) { return c.fy === FY; });
    var cur = function (k, d0) { var m = ch.filter(function (c) { return c.ms === k; }); return m.length ? m[m.length - 1].to : U.isBlank() ? '' : yr(d0); };
    var secs = U.sections();
    var rep = secs.filter(function (s) { return s.key === 'Report'; })[0] || {};
    var rows = secs.map(function (s) {
      var ap = s.approver, pr = (s.key === 'DMA' || s.key === 'Report') ? s.preparer : null;
      return { k: 'sec:' + s.key, sec: s, name: s.key === 'DMA' ? 'Double materiality approved' : s.key === 'Report' ? 'Report draft approved' : s.name + ' approved and frozen',
        d: cur('sec:' + s.key, s.due), lock: cur('lock:' + s.key, LOCK0[s.key] || s.due), approver: ap, preparer: pr, rem: SEC_REM, step: s.key === 'DMA' ? 'dma' : s.key === 'Report' ? 'report' : 'collect' };
    }).concat(PLAN_MS.map(function (m) {
      var who = m.k === 'due' ? 'Contributors and preparers' : m.k === 'approve' ? (rep.approver || '') : m.k === 'assure' ? assurer() : (rep.preparer || '');
      return { k: m.k, name: m.name, d: cur(m.k, m.d), owner: who, rem: m.rem, step: m.step || '' };
    }));
    rows.forEach(function (r) { r.t = pd(r.d).getTime(); });
    return rows.sort(function (a, b) { return a.t - b.t; });
  }
  /* Who a row involves, for "your deadlines" and the reminder line */
  function planPeople(r) { return [r.preparer, r.approver, r.owner].filter(function (x) { return x && x !== 'Contributors and preparers'; }); }
  function assurer() { var p = (CIRCOLIS.PEOPLE || []).filter(function (x) { return (x.roles || []).some(function (r) { return r.r === 'As'; }) && invited(x.id); })[0]; return p ? p.name : ''; }
  /* The days the reminders of a date go out: they move with the date */
  function remDates(d, o) { if (!d) return ''; return (o || []).map(function (n) { var t = pd(d); t.setDate(t.getDate() + n); return t.getDate() + ' ' + MON3[t.getMonth()]; }).join(', '); }
  function remText(o) { return o.map(function (n) { return n < 0 ? (-n) + ' days before' : n + ' day' + (n > 1 ? 's' : '') + ' after'; }).join(', '); }

  /* ---------- Who is in the workspace (blank start) ----------
     Circolis creates the company and invites its administrator, James Okafor. Only he can sign in at first; he invites
     the team in Users and roles. Store: team [person ids]. The example and a new year have everyone. */
  function team() {
    var U = window.UI, all = (window.CIRCOLIS && CIRCOLIS.PEOPLE || []).map(function (p) { return p.id; });
    if (!U || !U.isBlank || !U.isBlank()) return all;
    return U.Store.get('team', ['james']);
  }
  function invited(id) { return team().indexOf(id) >= 0 || /^inv/.test(id); }   /* inv… = added by hand in Users and roles */
  var ALL_SLOTS = ['DMA:pr', 'DMA:ap', 'ESRS 2:ap', 'E:ap', 'S:ap', 'G:ap', 'Report:pr', 'Report:ap'];
  /* Section slots with nobody in them, from Team allocation (Reporting setup). Report and DMA: preparer and approver; ESRS 2, E, S, G: approver. */
  function openSlots() {
    var U = window.UI; if (!U || !U.alloc) return [];
    return ALL_SLOTS.filter(function (k) { var x = k.split(':'), sc = U.section(x[0]); return !sc || !(x[1] === 'ap' ? sc.approver : sc.preparer); });
  }

  /* ---------- The flow, step by step, with who acts (blank start). The demo bar shows the next one and can do it. ---------- */
  function first(n) { return String(n || '').split(' ')[0]; }
  function sec(k) { return (window.UI && UI.section(k)) || {}; }
  function adminName() { var p = (CIRCOLIS.PEOPLE || []).filter(function (x) { return (x.roles || []).some(function (r) { return r.r === 'Ad'; }); })[0]; return p ? p.name : 'James Okafor'; }
  function FLOWSTEPS() {
    var S = UI.Store, now = CIRCOLIS.TENANT.today;
    var contribs = ['Aisha Khan', 'Aisha Khan', 'Sarah Collins', 'Aisha Khan', 'Aisha Khan', 'Aisha Khan'];
    var KEYS4 = ['ESRS 2', 'E', 'S', 'G'], chs = function () { return S.get('reportChapters', {}) || {}; };
    var cmts = function () { return S.get('stmtComments', []) || []; };
    var rp = sec('Report').preparer || 'Sarah Collins', ra = sec('Report').approver || 'Daniel Moore';
    var rv = function (k) { var a = sec(k).approver; return a && a !== rp ? a : ra; };   /* nobody approves their own work: a chapter the report preparer would approve goes to the final approver */
    var asr = (CIRCOLIS.PEOPLE || []).filter(function (p) { return (p.roles || []).some(function (r) { return r.r === 'As'; }); })[0];
    /* Each step: who acts, where, and the sub-steps on the real pages. "Show me" points at each one so the visitor clicks it;
       "Fill it in for me" does the whole step. Phases group the steps in the plan. (3 Dec 2026) */
    /* Order (Parul, 4 Dec 2026): organisation and entities, user roles, DMA, disclosures, datapoint identification,
       data collection end to end, the report, its production, and the audit trail. */
    return [
      { ph: 'Set up', k: 'org', who: adminName(), role: 'Company administrator', what: 'Set up the organisation: profile, entities and the reporting year', href: 'company-b.html?view=org',
        done: function () { return !!S.get('yrSet', null); },
        run: function () {
          /* The minimum settings come first (WF-01), then the year with its standard (WF-02 step 2) */
          S.set('orgLoaded', true);
          if (!S.get('orgProfile', null)) S.set('orgProfile', { 'f-grp': CIRCOLIS.TENANT.name, 'f-name': CIRCOLIS.TENANT.legal });
          if (!(S.get('nace', []) || []).length) S.set('nace', ['65.12', '66.22']);
          if (!S.get('yrComp', '')) S.set('yrComp', 'with');
          S.set('yrSet', { fy: UI.cycleFy(), by: adminName(), at: now });
        },
        sub: [{ p: 'company-b.html?view=org', sel: '#prof-save,#profile', t: 'The group', d: 'Name, industry (NACE) and how the group reports. Check it and save it: the reporting setup starts after that.' },
          { p: 'company-b.html?view=org', sel: '#st-ent', t: 'Entities', d: 'The legal entities in the boundary. Changes go through a dated request, so past years keep their references.' },
          { p: 'company-b.html', sel: '#yr-card', t: 'Choose the reporting year', d: 'The year this report covers, the comparative year, the standard, and whether the report is in compliance with it or with reference to it.' }] },
      { ph: 'Set up', k: 'invite', who: adminName(), role: 'Company administrator', what: 'Invite the team, with their roles', href: 'admin-b.html',
        done: function () { return team().length >= (CIRCOLIS.PEOPLE || []).length; },
        run: function () {
          S.set('team', (CIRCOLIS.PEOPLE || []).map(function (p) { return p.id; }));
          S.set('reportTeam', (CIRCOLIS.PEOPLE || []).map(function (p) { return p.id; }));
          (function () { var g = {}, GR = UI.GROUP_ROLES || {}; Object.keys(GR).forEach(function (k) { g[k] = (CIRCOLIS.PEOPLE || []).filter(function (p) { return UI.rolesOf(p).some(function (r) { return GR[k].indexOf(r.r) >= 0; }); }).map(function (p) { return p.id; }); }); S.set('stepTeam', g); })();
          /* Company sign-in tested and every email domain verified, so the dashboard set-up check is clear */
          var c = window.SSO ? SSO.get('kestrel') : S.get('sso:kestrel', null);
          if (c) { c.tested = c.tested || now; (c.domains || []).forEach(function (d) { d.ok = true; }); S.set('sso:kestrel', c); }
        },
        sub: [{ p: 'admin-b.html', sel: '#p-grid', t: 'Everyone in the workspace', d: 'Each person has one access level: Company administrator, User or Viewer.' },
          { p: 'admin-b.html', sel: '#p-act .btn.primary,#p-act', t: 'Invite a member', d: 'Add a work email and choose an access level. Click to try it.' },
          { p: 'company-b.html#who', sel: '#role-card', t: 'Roles', d: 'Five workflow roles and the administrator. Rename them to your own terms.' }] },
      { ph: 'Set up', k: 'setup', who: adminName(), role: 'Company administrator', what: 'Allocate people to Report, DMA, Disclosures and Data collection, and name their delegates', href: 'company-b.html#resp',
        done: function () { return !!S.get('setupDone', false); },
        run: function () {
          /* Team allocation: one preparer, approver and contributor on every part they can hold, unless the administrator already allocated people */
          if (!UI.alloc().length) UI.allocSave(UI.allocSeed());
          if (UI.delegGaps().length) S.set('secDelegates', Object.assign({}, UI.delegSeed(), S.get('secDelegates', {}) || {}));
          S.set('setupDone', true);
        },
        sub: [{ p: 'company-b.html#resp', sel: '#resp-grid', t: 'Team allocation', d: 'Pick a person and a role, then the parts they cover. Nobody approves their own work.' },
          { p: 'company-b.html#access', sel: '#access-body', t: 'Page access', d: 'Switch each team member on for Report, DMA, Disclosures and Data collection.' },
          { p: 'company-b.html#confirm', sel: '#backups', t: 'Delegates', d: 'One per section and role, for when the preparer or approver is away. Never someone on the other side of the same section.' },
          { p: 'company-b.html#calendar', sel: '#resp-grid', t: 'Dates and reminders (optional)', d: 'A deadline and a data-lock date per section. Reminders follow the dates.' }] },
      /* 4 Dec 2026: the DMA in its own stages (Prepare, Assess, Review results, Approval), one demo step each */
      { ph: 'Double materiality', k: 'dmaPrepare', who: sec('DMA').preparer, role: 'DMA preparer', what: 'Prepare the DMA: formula, thresholds and weighting', href: 'dma-b.html#prepare',
        done: function () { return !!(S.get('dmaSource', null) || S.get('dmaSubmitted', false) || S.get('dmaApproved', false) || ['load', 'review'].indexOf(S.get('dmaPhase', '')) >= 0); },
        run: function () { S.set('dmaSettings', Object.assign({}, S.get('dmaSettings', {}) || {}, { stakeSet: true, stake: true, calib: 30, thrOk: { by: sec('DMA').preparer || 'Sarah Collins', at: now, v: [35, 50, 15] } })); S.set('dmaPhase', 'load'); },
        sub: [{ p: 'dma-b.html#prepare', sel: '#dk-scale', t: 'Scoring formula', d: 'How each score is calculated. Configure changes it for this year.' },
          { p: 'dma-b.html#prepare', sel: '#dk-thr', t: 'Confirm the thresholds', d: 'One per IRO type. The confirmation goes in the audit trail.' },
          { p: 'dma-b.html#prepare', sel: '#dk-app', t: 'Applicable subtopics', d: 'Mark any subtopic that does not apply, with a reason.' },
          { p: 'dma-b.html#prepare', sel: '#dk-stk', t: 'Stakeholders and weighting', d: 'Whether stakeholders score, and how much their score counts.' },
          { p: 'dma-b.html#prepare', sel: '.tpl-strip', t: 'Download the template', d: 'Built from these settings, for the people who fill it in.' },
          { p: 'dma-b.html#prepare', sel: '#to-load', t: 'Continue to Assess', d: 'Saves the set-up.' }] },
      { ph: 'Double materiality', k: 'dmaAssess', who: sec('DMA').preparer, role: 'DMA preparer', what: 'Assess: upload the DMA file with evidence and rationale', href: 'dma-b.html#assess',
        done: function () { return !!(S.get('dmaSource', null) || S.get('dmaSubmitted', false) || S.get('dmaApproved', false)); },
        run: function () {
          S.set('dmaSource', 'upload'); S.set('dmaPhase', 'review');
          /* The demo file leaves two non-material topics without a rationale; the preparer adds them in Assess */
          var R = S.get('dmaRationale', {}) || {};
          R.E2 = R.E2 || 'Kestrel has no manufacturing or industrial sites. Pollution from contracted repair workshops is small within the group.';
          R.S3 = R.S3 || 'Kestrel has no operations that affect local communities directly. Access to insurance is covered under consumers (S4).';
          S.set('dmaRationale', R);
        },
        sub: [{ p: 'dma-b.html#assess', sel: '.drop', t: 'Upload the completed template', d: 'Drop the file. Every row is recalculated and checked; nothing is saved until all pass.' },
          { p: 'dma-b.html#assess', sel: '#xls-sample', t: 'Or use dummy data', d: 'A sample file with five mistakes, to see the checks and the error report.' },
          { p: 'dma-b.html#assess', sel: '#xls-fixed', t: 'Upload the corrected file', d: 'The error report lists each mistake by row. Fix them and upload again; nothing is saved until every row passes.' },
          { p: 'dma-b.html#assess', sel: '#ev-card', t: 'Evidence and rationale', d: 'Files are matched to IROs by name. Each rationale says the fact, its source and how it compares with the threshold.' },
          { p: 'dma-b.html#assess', sel: '#gross-ok', t: 'Confirm gross scores', d: 'Scores are before mitigation.' },
          { p: 'dma-b.html#assess', sel: '#xls-import', t: 'Import', d: 'Saves the DMA with the file’s fingerprint.' }] },
      { ph: 'Double materiality', k: 'dmaSubmit', who: sec('DMA').preparer, role: 'DMA preparer', what: 'Review the results and submit them for approval', href: 'dma-b.html#results',
        done: function () { return !!(S.get('dmaSubmitted', false) || S.get('dmaApproved', false)); },
        run: function () { S.set('dmaSource', S.get('dmaSource', null) || 'upload'); S.set('dmaPhase', 'review'); S.set('dmaSubmitted', true); },
        sub: [{ p: 'dma-b.html#results', sel: '.res-stats,#res-card', t: 'The results', d: 'Material subtopics and IROs, ranked by score.' },
          { p: 'dma-b.html#results', sel: '[data-resview="mx"]', t: 'The matrix', d: 'Impact against financial materiality.' },
          { p: 'dma-b.html#results', sel: '#submit,[data-stage="4"]', t: 'Submit for approval', d: 'Goes to the DMA approver. You can withdraw until they act.' }] },
      { ph: 'Double materiality', k: 'dmaApprove', who: sec('DMA').approver, role: 'DMA approver', what: 'Approve and freeze the DMA', href: 'dma-b.html#approval',
        done: function () { return !!S.get('dmaApproved', false); },
        run: function () { S.set('dmaApproved', true); var L = S.get('secLock', {}); L.DMA = { by: sec('DMA').approver, at: now }; S.set('secLock', L); },
        sub: [{ p: 'dma-b.html#approval', sel: '#ap-sum,#stage', t: 'What you approve', d: 'The material topics and how they were reached.' },
          { p: 'dma-b.html#approval', sel: '#approve,#sendback', t: 'Approve, or send back', d: 'Approving freezes the DMA. Sending back needs a comment.' }] },
      { ph: 'Disclosures and data', k: 'scope', who: sec('DMA').preparer, role: 'DMA preparer', what: 'Confirm the disclosures and their preparers and approvers', href: 'scope-b.html',
        done: function () { return !!S.get('scopeSent', false); },
        run: function () {
          /* Every disclosure in scope gets a preparer (E1-9 starts without one): its standard's owner */
          var dro = S.get('drOwners', {}) || {}, so = S.get('stdOwners', {}) || {};
          if (!dro['E1-9']) { var st = (CIRCOLIS.STDS || []).filter(function (t) { return t.code === 'E1'; })[0]; dro['E1-9'] = so.E1 || (st && st.owner) || 'Sarah Collins'; S.set('drOwners', dro); }
          S.set('scopeSent', true);
        },
        sub: [{ p: 'scope-b.html', sel: '#board', t: 'Disclosures from the material topics', d: 'Each has a preparer and an approver.' },
          { p: 'scope-b.html', sel: '#send', t: 'Send the requests', d: 'Each preparer gets their disclosures.' }] },
      { ph: 'Disclosures and data', k: 'dpIdent', who: sec('DMA').preparer, many: 4, role: 'Disclosure preparers', what: 'Identify the datapoints of each disclosure and who answers them', href: 'collect-b.html',
        done: function () { return !!(S.get('dpIdent', false) || (S.get('collectSim', {}) || {}).all || S.get('dataIn', false)); },
        run: function () { S.set('dpIdent', true); },
        sub: [{ p: 'collect-b.html', sel: '#pillars,#by-topic', t: 'Datapoints by section', d: 'What each disclosure asks for, per entity or for the group.' },
          { p: 'collect-b.html', sel: '[data-invite]', t: 'Invite contributors', d: 'Name who answers each datapoint. They see only their own.' }] },
      { ph: 'Disclosures and data', k: 'dataAnswer', who: contribs[0], many: contribs.length, role: 'Contributors', what: 'Answer their datapoints and send them to the preparer', href: 'collect-b.html',
        done: function () { return !!((S.get('collectSim', {}) || {}).all || S.get('dataIn', false)); },
        run: function () { S.set('collectSim', { all: true, owners: {} }); },
        /* Flavia, 4 Dec 2026: show the two entry paths, quantitative and qualitative, one datapoint each (FR-034, FR-030, FR-088) */
        sub: [{ p: 'collect-b.html', sel: '#by-owner,#pillars', t: 'Your datapoints', d: 'Everything you were invited to, with its due date.' },
          { p: 'datapoint-b.html?dr=E1-5&dp=E1-5_01', as: 'Aisha Khan', sel: '.dp-entry,.q-card', t: 'A number: quantitative datapoint', d: 'Electricity for Iberia. Enter the value and unit, tag it actual, estimate or proxy (estimates name their method), and attach the bill. Each entity answers its own row; the group total adds up.' },
          { p: 'datapoint-b.html?dr=S1-1&dp=S1-1_02', as: 'Sarah Collins', sel: '.dp-entry,.q-card', t: 'A qualitative datapoint', d: 'The workforce policy. Write the answer for the group (choice, text or date), attach the policy as evidence, and submit. The guidance tab shows what the ESRS asks for.' },
          { p: 'evidence-b.html', sel: '#ev-body,#t-lib', t: 'Evidence', d: 'Files stay with the datapoint and the audit trail.' }] },
      { ph: 'Disclosures and data', k: 'dataValidate', who: sec('DMA').preparer, many: 4, role: 'Disclosure preparers', what: 'Validate the data: run the checks and fix or explain each issue', href: 'review-b.html',
        done: function () { return !!(S.get('dataValidated', false) || S.get('dataSubmitted', false) || S.get('dataIn', false)); },
        run: function () { S.set('dataValidated', true); },
        sub: [{ p: 'review-b.html', sel: '#tiles', t: 'Checks across the data', d: 'Completeness, validation rules, change against last year and evidence.' },
          { p: 'review-b.html', tab: '#tb-issues', sel: '#iss-body,#t-issues', t: 'Issues', d: 'Fix each one, or explain it. The owner is told.' }] },   /* Howden demo 4 Dec: Rules and Data quality tabs hidden */
      { ph: 'Disclosures and data', k: 'dataSubmit', who: sec('DMA').preparer, many: 4, role: 'Disclosure preparers', what: 'Submit each validated disclosure to its approver', href: 'collect-b.html',
        done: function () { return !!(S.get('dataSubmitted', false) || S.get('dataIn', false)); },
        run: function () { S.set('dataSubmitted', true); },
        sub: [{ p: 'collect-b.html', sel: '#pillars,#by-topic', t: 'Disclosures ready', d: 'Answered and validated.' },
          { p: 'collect-b.html', sel: '#go-approvals,#by-owner', t: 'Submit to the approver', d: 'You can withdraw until the approver acts.' }] },
      { ph: 'Disclosures and data', k: 'dataFreeze', who: sec('E').approver, many: 3, role: 'Section approvers', what: 'Approve the data and freeze each section', href: 'approvals-b.html',
        done: function () { return !!S.get('dataIn', false); },
        run: function () { var L = S.get('secLock', {}); KEYS4.forEach(function (k) { if (!L[k]) L[k] = { by: sec(k).approver, at: now }; }); S.set('secLock', L); S.set('dataIn', true); },
        sub: [{ p: 'approvals-b.html', tab: '#tb-q', sel: '#q-body,#t-q', t: 'Waiting for you', d: 'Approve item by item or in bulk; send back with a comment.' },
          { p: 'approvals-b.html', tab: '#tb-lock', sel: '#t-lock', t: 'Freeze the section', d: 'When it is complete. You or the administrator can reopen it, with a logged reason.' }] },
      { ph: 'Report', k: 'reportTpl', who: rp, role: 'Report preparer', what: 'Choose the report template, colours and fonts', href: 'report-b.html#tpl',
        done: function () { return !!((S.get('reportStyle', {}) || {}).ok || S.get('reportGenerated', false)); },
        run: function () { S.set('reportStyle', Object.assign({}, S.get('reportStyle', {}) || {}, { ok: true, by: rp, at: now })); },
        sub: [{ p: 'report-b.html#tpl', sel: '.tp-deck', t: 'Template', d: 'Standard, editorial or compact.' },
          { p: 'report-b.html#tpl', sel: '.sw-row', t: 'Colours and fonts', d: 'Your brand colours and type.' },
          { p: 'report-b.html#tpl', sel: '#tp-ok', t: 'Use this style', d: 'Every chapter and the export follow it.' }] },
      { ph: 'Report', k: 'draft', who: rp, role: 'Report preparer', what: 'Generate the report draft from approved data', href: 'report-b.html#gen',
        done: function () { return !!S.get('reportGenerated', false); },
        run: function () { S.set('reportGenerated', true); S.set('reportVer', 1); S.set('reportGaps', 0); },
        sub: [{ p: 'report-b.html#gen', sel: '#pane', t: 'Ready to generate', d: 'Only approved, frozen data goes in.' },
          { p: 'report-b.html#gen', sel: '#generate', t: 'Generate the draft', d: 'One chapter per section.' }] },
      { ph: 'Report', k: 'reportEdit', who: rp, role: 'Report preparer', what: 'Edit the chapters and submit each to its approver', href: 'report-editor-b.html',
        done: function () { var c = chs(); return !!S.get('reportFrozen', null) || KEYS4.every(function (k) { return c[k] && ['submitted', 'approved', 'returned'].indexOf(c[k].st) >= 0; }); },
        run: function () { var c = chs(); KEYS4.forEach(function (k) { var r = c[k] || { hist: [] }; if (['approved'].indexOf(r.st) < 0) { r.st = 'submitted'; r.by = rp; r.at = now; r.hist = (r.hist || []).concat([{ st: 'submitted', by: rp, at: now, note: 'Demo simulation' }]); } c[k] = r; }); S.set('reportChapters', c); },
        sub: [{ p: 'report-editor-b.html', sel: '#ed-rail', t: 'The chapters', d: 'One per section, with its status.' },
          { p: 'report-editor-b.html', sel: '#ed-page', t: 'Edit the text', d: 'Figures stay linked to approved data. Track changes records who changed what.' },
          { p: 'report-editor-b.html', sel: '[data-pan="pick"]', t: 'Contributor text', d: 'Take in or leave out what contributors wrote.' }] },
      { ph: 'Report', k: 'reportReview', who: rv('E'), many: 3, role: 'Section approvers', what: 'Review the chapters: comment, and ask for corrections', href: 'report-editor-b.html',
        done: function () { var c = chs(); return !!S.get('reportFrozen', null) || cmts().some(function (x) { return x.to; }) || KEYS4.every(function (k) { return c[k] && c[k].st === 'approved'; }); },
        run: function () {
          var L = cmts(); L.push({ id: 'cdemo', sec: 'E1', by: rv('E'), at: now, quote: 'Business travel rose 34%', text: 'Please add why business travel rose, and the share from long-haul trips.', replies: [], res: false, to: rp });
          S.set('stmtComments', L);
          var c = chs(); if (c.E) { c.E.st = 'returned'; c.E.note = 'One correction asked in the comments.'; c.E.hist = (c.E.hist || []).concat([{ st: 'returned', by: rv('E'), at: now, note: 'Correction asked' }]); S.set('reportChapters', c); }
        },
        sub: [{ p: 'report-editor-b.html', sel: '#ed-page', t: 'Read the chapter', d: 'With the figures and their sources.' },
          { p: 'report-editor-b.html', sel: '.rv-bar [data-cmd="comment"],[data-cmd="comment"]', t: 'Comment and ask for a correction', d: 'Select text, choose Comment, then pick who should correct it. They are notified.' }] },
      { ph: 'Report', k: 'reportFix', who: rp, role: 'Report preparer', what: 'Make the corrections, resolve the comments and submit again', href: 'report-editor-b.html#E1',
        done: function () { var c = chs(); return !cmts().some(function (x) { return !x.res; }) && !KEYS4.some(function (k) { return c[k] && c[k].st === 'returned'; }); },
        run: function () {
          var L = cmts(); L.forEach(function (x) { if (!x.res) { if (x.to && !x.done) x.done = { by: x.to, at: now }; x.res = true; } }); S.set('stmtComments', L);
          var c = chs(); KEYS4.forEach(function (k) { if (c[k] && c[k].st === 'returned') { c[k].st = 'submitted'; c[k].hist = (c[k].hist || []).concat([{ st: 'submitted', by: rp, at: now, note: 'Corrected' }]); } }); S.set('reportChapters', c);
        },
        sub: [{ p: 'report-editor-b.html#E1', sel: '[data-pan="cmt"]', t: 'Open comments', d: 'Corrections asked of you are marked with your name.' },
          { p: 'report-editor-b.html#E1', sel: '#ed-page', t: 'Make the correction', d: 'Edit the text where the comment points.' },
          { p: 'report-editor-b.html#E1', sel: '[data-cmt-done],[data-cmt-res],[data-pan="cmt"]', t: 'Mark corrected and resolve', d: 'The person who asked is told.' }] },
      { ph: 'Report', k: 'chapters', who: rv('E'), many: 3, role: 'Section approvers', what: 'Approve the report chapters', href: 'report-b.html#board',
        done: function () { var c = chs(); return KEYS4.every(function (k) { return c[k] && c[k].st === 'approved'; }); },
        run: function () { var c = chs(); KEYS4.forEach(function (k) { var by = rv(k); c[k] = { st: 'approved', by: by, at: now, note: '', hist: ((c[k] || {}).hist || []).concat([{ st: 'approved', by: by, at: now, note: 'Demo simulation' }]) }; }); S.set('reportChapters', c); },
        sub: [{ p: 'report-b.html#board', sel: '.kanban', t: 'Chapters by status', d: 'In progress, submitted, returned, approved.' },
          { p: 'report-b.html#board', sel: '[data-act="approve"],.kan-card', t: 'Approve your chapters', d: 'Or open one in the editor to review it.' }] },
      { ph: 'Report', k: 'freeze', who: ra, role: 'Report approver', what: 'Freeze the sustainability statement', href: 'report-b.html#board',
        done: function () { return !!S.get('reportFrozen', null); },
        run: function () { S.set('reportFrozen', { by: ra, at: now }); },
        sub: [{ p: 'report-b.html#board', sel: '.fz', t: 'Ready to freeze', d: 'Every chapter approved and no open comments.' },
          { p: 'report-b.html#board', sel: '[data-act="freeze"]', t: 'Freeze', d: 'The report is final. You or the administrator can reopen it, with a logged reason.' }] },
      { ph: 'Report', k: 'export', who: rp, role: 'Report preparer', what: 'Export the statement', href: 'report-b.html#export',
        done: function () { return (S.get('exRecent', []) || []).length > 0; },
        run: function () { var r = S.get('exRecent', []) || []; r.unshift({ f: 'Kestrel_Sustainability_Statement_2028.docx', who: rp, at: now, tpl: 'Frozen report' }); S.set('exRecent', r); },
        sub: [{ p: 'report-b.html#export', sel: '#out-body', t: 'Files', d: 'The statement, the ESRS index and the data tables.' },
          { p: 'report-preview-b.html', sel: '#pv-root', t: 'Read the frozen report', d: 'Page by page, as it will be published.' }] },
      { ph: 'Assurance', k: 'assure', who: asr ? asr.name : 'Eva Lindqvist', role: 'External assurance', what: 'Check the trail and the evidence, and raise any query', href: 'audit-b.html',
        done: function () { return !!S.get('assureDone', false); },
        run: function () { S.set('assureDone', true); },
        sub: [{ p: 'audit-b.html', sel: '#trail', t: 'Audit trail', d: 'Who changed what, when and why.' },
          { p: 'audit-b.html', tab: '#tb-trace', sel: '#trace', t: 'Trace a figure', d: 'From the report back to the datapoint and its evidence.' },
          { p: 'evidence-b.html', sel: '#ev-body,#t-lib', t: 'Evidence', d: 'Each document, with what it supports.' },
          { p: 'audit-b.html', tab: '#tb-q', sel: '#queries', t: 'Raise a query', d: 'It goes to the approver and stays on the record.' }] }
    ];
  }
  /* Jump to step n: an empty workspace, then every step before n filled in; you land on step n as the person who does it (Flavia, 4 Dec 2026) */
  function jumpTo(n) {
    var U = window.UI, keep = { live: U.Store.get('dockMin', false) };
    U.Store.reset(); U.Store.set('me', 'james'); U.Store.set('dockMin', keep.live);
    var L = FLOWSTEPS();
    for (var i = 0; i < n && i < L.length; i++) { L = FLOWSTEPS(); if (!L[i].done()) runStep(L[i]); }
    L = FLOWSTEPS(); var s = L[n]; if (!s) { location.href = 'dashboard-b.html'; return; }
    var p = U.person(s.who);
    U.Store.set('me', p ? p.id : 'james');
    U.Store.set('flash', 'Demo restarted at step ' + (n + 1) + ' of ' + L.length + ': ' + s.what.charAt(0).toLowerCase() + s.what.slice(1) + '. You are ' + s.who + '.');
    go(s.href);
  }
  function nextStep() { if (!window.UI || !UI.isBlank || !UI.isBlank()) return null; var L = FLOWSTEPS(); for (var i = 0; i < L.length; i++) if (!L[i].done()) return { s: L[i], i: i, n: L.length }; return { s: null, i: L.length, n: L.length }; }
  function runStep(s) {
    if (!s || s.done()) return;
    s.run();
    UI.log('Demo', s.what + ' (simulated)', 'Done for ' + s.who + (s.many ? ' and ' + (s.many - 1) + ' others' : '') + ' so the flow can carry on', s.who);
  }
  /* Run the flow until test() is true (or to the end); used by the gate on a step page and by sign-in */
  function simulateUntil(test) {
    var L = FLOWSTEPS(), n = 0;
    for (var i = 0; i < L.length && !test(); i++) { if (!L[i].done()) { runStep(L[i]); n++; } L = FLOWSTEPS(); }
    if (UI.rebuild) UI.rebuild();
    return n;
  }

  /* ---------- Demo bar: what happens next in the flow, who does it, and a button to do it (nobody gets blocked) ---------- */
  var LIVE_KEY = 'circolis-live-view';
  function isLive() { try { return localStorage.getItem(LIVE_KEY) === '1'; } catch (e) { return false; } }
  function setLive(on) { try { if (on) localStorage.setItem(LIVE_KEY, '1'); else localStorage.removeItem(LIVE_KEY); } catch (e) {} }
  function liveApply() {
    var m = /[?&]live=([01])/.exec(location.search); if (m) setLive(m[1] === '1');
    document.body.classList.toggle('b-live', isLive());
    if (document.body.dataset.liveWired) return; document.body.dataset.liveWired = '1';
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-live]'); if (!t) return;
      e.preventDefault(); setLive(!isLive());
      if (window.UI) UI.Store.set('flash', isLive() ? 'Live view: demo controls are hidden. The page is what the developed app shows. Turn it off from your profile menu.' : 'Demo controls are back.');
      window.softReload();
    }, true);
  }
  function dock() {
    var old = $('#b-dock'); if (old) old.remove();
    if (window.UI && UI.isBlank()) return;
    document.body.classList.remove('has-dock');
    if (isLive()) return;
    if (!window.UI || !UI.isBlank || !UI.isBlank() || !$('#side')) return;
    var nx = nextStep(); if (!nx) return;
    var U = window.UI, esc = U.esc, me = U.me().name, s = nx.s, min = U.Store.get('dockMin', false);
    var el = document.createElement('div'); el.id = 'b-dock'; el.className = 'b-dock' + (min ? ' min' : ''); el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Demo: next step in the flow');
    var bar = '<span class="b-dock-bar" style="--p:' + (nx.i / nx.n * 100).toFixed(1) + '%"></span>';
    if (!s) {
      el.innerHTML = bar + '<span class="b-dock-l">Demo</span><span class="b-dock-t"><strong>The whole flow is done.</strong> Every step has been completed.</span><button type="button" class="btn sm ghost" data-plan>Plan</button>' +
        '<button type="button" class="btn sm" data-reset-b>Start over</button><button type="button" class="b-dock-x" data-dock-min aria-label="Hide">' + U.icon('x', 'sm') + '</button>';
    } else {
      var mine = s.who === me;
      var who = U.avatar(s.who, 'sm') + '<span><strong>' + (mine ? 'Your turn' : esc(s.who) + (s.many ? ' and ' + (s.many - 1) + ' others' : '')) + '</strong><small>' + esc(s.role) + '</small></span>';
      var here = location.pathname.split('/').pop().split('#')[0] === s.href.split('#')[0];
      var acts = mine
        ? '<button type="button" class="btn sm" data-coach-start="' + s.k + '">Show me</button><button type="button" class="btn sm primary" data-sim-next>Fill it in for me</button>'
        : '<button type="button" class="btn sm primary" data-sim-next>Simulate ' + esc(first(s.who)) + '</button>' + (U.person(s.who) ? '<button type="button" class="btn sm" data-sim-as="' + U.person(s.who).id + '">Sign in as ' + esc(first(s.who)) + '</button>' : '');
      el.innerHTML = bar + '<button type="button" class="b-dock-l" data-dock-min title="' + (min ? 'Show' : 'Hide') + ' the demo bar">Demo · ' + (nx.i + 1) + '/' + nx.n + (min ? ' · show' : '') + '</button>' +
        '<span class="b-dock-who">' + who + '</span><span class="b-dock-t"><small class="b-dock-ph">' + esc(s.ph || '') + ' · ' + (s.sub ? s.sub.length + ' parts' : '') + '</small>' + esc(s.what) + '</span><span class="b-dock-a">' + acts + '<button type="button" class="btn sm ghost" data-plan title="Every step, who does it, and its parts. Jump to any step from here.">Plan</button><button type="button" class="btn sm ghost" data-reset-b title="Back to step 1: an empty workspace with only James">Start over</button></span>' +
        '<button type="button" class="b-dock-x" data-dock-min aria-label="Hide the demo bar" title="Hide the demo bar">' + U.icon('x', 'sm') + '</button>';
    }
    var pg = $('main.page'); if (pg) pg.insertBefore(el, pg.firstChild); else document.body.appendChild(el);
    document.body.classList.add('has-dock');
  }
  function wireDemo() {
    document.addEventListener('click', function (e) {
      var U = window.UI; if (!U) return;
      /* Clicking the highlighted control counts as doing that part */
      if (coachEl && coachState() && !(e.target.closest && e.target.closest('#b-coach-pop')) && coachEl.contains(e.target)) { var cs0 = coachState(); cs0.i++; var cst = coachStep(cs0); coachEl = null; if (cst && cs0.i >= cst.sub.length) U.Store.set('coach', null); else U.Store.set('coach', cs0); setTimeout(function () { if (coachState()) coachShow(); else { coachEnd(); dock(); } }, 500); }
      var c = e.target.closest && e.target.closest('[data-coach],[data-coach-start],[data-plan]');
      if (c) {
        e.preventDefault(); e.stopPropagation();
        if (c.hasAttribute('data-plan')) { openPlan(); return; }
        if (c.hasAttribute('data-coach-start')) { if (U.closeLayer) U.closeLayer(); U.Store.set('coach', { k: c.getAttribute('data-coach-start'), i: +(c.getAttribute('data-coach-i') || 0) }); setTimeout(coachShow, 50); return; }
        var a = c.getAttribute('data-coach'), cs = coachState(), cstep = coachStep(cs);
        if (a === 'end') coachEnd(); else if (a === 'go' && cstep) go(cstep.sub[cs.i].p); else coachGo(a === 'back' ? -1 : 1);
        return;
      }
      var t = e.target.closest && e.target.closest('[data-sim-next],[data-sim-as],[data-dock-min],[data-sim-to],[data-reset-b],[data-jump]'); if (!t) return;
      e.preventDefault(); e.stopPropagation();
      if (t.hasAttribute('data-dock-min')) { U.Store.set('dockMin', !U.Store.get('dockMin', false)); dock(); return; }
      if (t.hasAttribute('data-jump')) { jumpTo(+t.getAttribute('data-jump')); return; }
      if (t.hasAttribute('data-reset-b')) { U.Store.reset(); U.Store.set('me', 'james'); location.href = 'dashboard-b.html'; return; }
      if (t.hasAttribute('data-sim-as')) {
        var id = t.getAttribute('data-sim-as'), nx0 = nextStep(), st = nx0 && nx0.s, to = t.getAttribute('data-sim-go');
        if (!invited(id)) runStep(FLOWSTEPS()[0]);
        if (to) { U.switchTo(id, to, ''); return; }
        U.switchTo(id, st ? st.href : 'dashboard-b.html', st ? 'Your step: ' + st.what.charAt(0).toLowerCase() + st.what.slice(1) + '.' : '');
        return;
      }
      if (t.hasAttribute('data-sim-to')) {
        var k = t.getAttribute('data-sim-to'), n = simulateUntil(function () { return k === 'calculations' ? U.stepDone('collect') : U.stepOpen(k); });
        U.toast(n + ' step' + (n === 1 ? '' : 's') + ' simulated. The page opens now.'); setTimeout(function () { window.softReload(); }, navigator.webdriver ? 0 : 500); return;
      }
      var nx = nextStep(); if (!nx || !nx.s) return;
      runStep(nx.s); if (U.rebuild) U.rebuild();
      if (nx.s.k === 'invite' || nx.s.k === 'setup') U.notify(nx.s.k === 'invite' ? (CIRCOLIS.PEOPLE || []).map(function (p) { return p.name; }) : [sec('DMA').preparer], nx.s.k === 'invite' ? 'You are invited to the Kestrel workspace.' : 'The organisation is set up. You prepare the <strong>double materiality</strong>.', nx.s.k === 'invite' ? 'dashboard.html' : 'dma.html', nx.s.who);
      var after = nextStep(), nn = after && after.s;
      U.Store.set('flash', (nx.s.who === U.me().name ? 'Done (demo): ' : 'Simulated for ' + first(nx.s.who) + ': ') + nx.s.what.charAt(0).toLowerCase() + nx.s.what.slice(1) + '.' + (nn ? ' Next: ' + (nn.who === U.me().name ? 'you' : first(nn.who)) + ' (' + nn.role + ').' : ' The flow is complete.'));
      /* Your next sub-step follows straight on; otherwise stay on the result, where the page says whose turn it is */
      setTimeout(function () { go(nn && nn.who === U.me().name ? nn.href : nx.s.href); }, navigator.webdriver ? 0 : 300);
    }, true);
  }
  function esc0(s) { return String(s); }

  /* ---------- Show me (3 Dec 2026): points at each part of a step on the real page; the visitor clicks it.
     Nothing is blocked: the highlight lets clicks through, and clicking the highlighted control moves to the next part. ---------- */
  function coachState() { return window.UI && UI.Store.get('coach', null); }
  function coachStep(st) { return st && FLOWSTEPS().filter(function (x) { return x.k === st.k; })[0]; }
  function coachEnd() { var U = window.UI; U.Store.set('coach', null); ['#b-coach-pop', '#b-coach-spot'].forEach(function (q) { var o = $(q); if (o) o.remove(); }); }
  function coachGo(d) {
    var st = coachState(), s = coachStep(st); if (!s) return coachEnd();
    var n = st.i + d; if (n < 0) return;
    if (n >= s.sub.length) { coachEnd(); window.UI.toast(s.done() ? 'Step done. The demo bar shows what comes next.' : 'That is every part of this step. Finish it on the page, or choose Fill it in for me.'); dock(); return; }
    st.i = n; window.UI.Store.set('coach', st); coachShow();
  }
  function samePage(p) {
    var u = p.split('#')[0], q = u.indexOf('?'), path = q < 0 ? u : u.slice(0, q), here = location.pathname.split('/').pop() || 'index-b.html';
    if (path !== here) return false;
    if (q < 0) return true;
    var want = new URLSearchParams(u.slice(q + 1)), now = new URLSearchParams(location.search), ok = true;
    want.forEach(function (v, k) { if (k !== 'dp' && now.get(k) !== v) ok = false; });   /* the datapoint can change on the page; the disclosure must match */
    return ok;
  }
  function coachShow() {
    ['#b-coach-pop', '#b-coach-spot'].forEach(function (q) { var o = $(q); if (o) o.remove(); });
    var U = window.UI, st = coachState(), s = coachStep(st); if (!U || !s || isLive()) return;
    var sb = s.sub[st.i]; if (!sb) return coachEnd();
    var esc = U.esc, who = sb.as || s.who, mine = who === U.me().name;
    var pop = document.createElement('div'); pop.id = 'b-coach-pop'; pop.className = 'b-tour-pop b-coach demo-only'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Show me');
    var head = '<button type="button" class="b-tour-x" data-coach="end" aria-label="Stop showing">' + U.icon('x', 'sm') + '</button><span class="b-tour-eye">' + esc(s.ph) + ' · ' + esc(s.what) + '</span>';
    var foot = '<div class="b-tour-f"><button type="button" class="btn sm" data-coach="back"' + (st.i ? '' : ' disabled') + '>Back</button><span class="b-tour-n">' + (st.i + 1) + ' of ' + s.sub.length + '</span><button type="button" class="btn sm primary" data-coach="next">' + (st.i === s.sub.length - 1 ? 'Done' : 'Next') + '</button></div>';
    if (!mine) {
      pop.className += ' center'; pop.innerHTML = head + (sb.as ? '<strong class="b-tour-t">' + esc(sb.t) + '</strong><p>' + esc(sb.d) + ' ' + esc(first(who)) + ' answers this one.</p>' : '<strong class="b-tour-t">' + esc(first(who)) + '’s part</strong><p>' + esc(s.role) + ': ' + esc(s.what.charAt(0).toLowerCase() + s.what.slice(1)) + '. Sign in as ' + esc(first(who)) + ' to do it yourself.</p>') +
        '<div class="b-tour-f">' + (U.person(who) ? '<button type="button" class="btn sm primary" data-sim-as="' + U.person(who).id + '"' + (sb.as ? ' data-sim-go="' + esc(sb.p) + '"' : '') + '>Sign in as ' + esc(first(who)) + '</button>' : '') + (sb.as ? '<span class="b-tour-n">' + (st.i + 1) + ' of ' + s.sub.length + '</span><button type="button" class="btn sm" data-coach="next">Skip</button>' : '<button type="button" class="btn sm" data-coach="end">Close</button>') + '</div>';
      document.body.appendChild(pop); return;
    }
    if (!samePage(sb.p)) {
      pop.className += ' center'; pop.innerHTML = head + '<strong class="b-tour-t">' + esc(sb.t) + '</strong><p>' + esc(sb.d) + '</p><div class="b-tour-f"><button type="button" class="btn sm primary" data-coach="go">Go to the page</button><span class="b-tour-n">' + (st.i + 1) + ' of ' + s.sub.length + '</span><button type="button" class="btn sm" data-coach="next">Skip</button></div>';
      document.body.appendChild(pop); return;
    }
    if (sb.tab) { var tb = $(sb.tab); if (tb && tb.getAttribute('aria-selected') !== 'true') tb.click(); }
    var el = null;
    sb.sel.split(',').some(function (q) { var c = $(q.trim()); if (visible(c)) { el = c; return true; } return false; });
    if (!el && sb.p.indexOf('#') > 0 && location.hash !== sb.p.slice(sb.p.indexOf('#')) && !st.hop) { st.hop = 1; U.Store.set('coach', st); go(sb.p); return; }
    if (st.hop) { delete st.hop; U.Store.set('coach', st); }
    pop.innerHTML = head + '<strong class="b-tour-t">' + esc(sb.t) + '</strong><p>' + esc(sb.d) + '</p>' + (el ? '' : '<p class="muted" style="font-size:12.5px">Not on screen right now: it appears once the step before it is done.</p>') + foot;
    clearInterval(coachWait);
    if (!el) {
      pop.className += ' center'; document.body.appendChild(pop);
      /* The target may appear a moment later (e.g. after the file checks run): look again for ~10 s, then point at it */
      var key = st.k + ':' + st.i, tries = 0;
      coachWait = setInterval(function () {
        var c = coachState();
        if (!c || c.k + ':' + c.i !== key || !$('#b-coach-pop') || ++tries > 40) { clearInterval(coachWait); return; }
        if (sb.sel.split(',').some(function (q) { return visible($(q.trim())); })) { clearInterval(coachWait); coachShow(); }
      }, 250);
      return;
    }
    var spot = document.createElement('div'); spot.id = 'b-coach-spot'; spot.className = 'b-coach-spot demo-only';
    document.body.appendChild(spot); document.body.appendChild(pop);
    function place() {
      if (!el.isConnected) return;
      var r = el.getBoundingClientRect(), pad = 6, vw = innerWidth, vh = innerHeight;
      spot.style.left = (r.left - pad) + 'px'; spot.style.top = (r.top - pad) + 'px'; spot.style.width = (r.width + pad * 2) + 'px'; spot.style.height = (r.height + pad * 2) + 'px';
      var pw = pop.offsetWidth, ph = pop.offsetHeight, x, y;
      if (r.right + 16 + pw < vw - 8) { x = r.right + 16; y = r.top; }
      else if (r.left - 16 - pw > 8) { x = r.left - 16 - pw; y = r.top; }
      else { x = Math.min(Math.max(r.left, 16), vw - pw - 16); y = r.bottom + 14 + ph < vh - 90 ? r.bottom + 14 : Math.max(16, r.top - 14 - ph); }
      pop.style.left = x + 'px'; pop.style.top = Math.min(Math.max(y, 16), vh - ph - 90) + 'px';
    }
    var big = el.getBoundingClientRect().height > innerHeight * .6;
    el.scrollIntoView({ block: big ? 'start' : 'center' }); if (big) window.scrollBy(0, -90);
    place(); requestAnimationFrame(place); setTimeout(place, 300);
    window.addEventListener('scroll', place, { passive: true }); window.addEventListener('resize', place);
    coachEl = el;
  }
  var coachEl = null, coachWait = null;
  /* The plan: every phase, step and part; who does each; where it stands */
  function openPlan() {
    var U = window.UI, esc = U.esc, L = FLOWSTEPS(), nx = nextStep(), cur = nx && nx.s ? nx.s.k : null, ph = '', h = '';
    L.forEach(function (s, i) {
      if (s.ph !== ph) { ph = s.ph; h += '<div class="pl-ph">' + esc(ph) + '</div>'; }
      var dn = s.done(), on = s.k === cur;
      h += '<div class="pl-st' + (dn ? ' dn' : '') + (on ? ' on' : '') + '"><div class="pl-h"><span class="pl-n">' + (dn ? U.icon('check', 'sm') : i + 1) + '</span><span class="grow"><strong>' + esc(s.what) + '</strong><small>' + U.avatar(s.who, 'sm') + esc(s.who) + (s.many ? ' and ' + (s.many - 1) + ' others' : '') + ' · ' + esc(s.role) + '</small></span>' +
        (on ? '' : '<button type="button" class="btn sm ghost" data-jump="' + i + '" title="Start the demo again from this step: the steps before it are filled in">Jump here</button>') +
        '<button type="button" class="btn sm' + (on ? ' primary' : ' ghost') + '" data-coach-start="' + s.k + '">Show me</button></div>' +
        '<ol class="pl-sub">' + (s.sub || []).map(function (x, j) { return '<li><button type="button" data-coach-start="' + s.k + '" data-coach-i="' + j + '">' + esc(x.t) + '</button><span>' + esc(pageName(x.p)) + '</span></li>'; }).join('') + '</ol></div>';
    });
    U.openDrawer({ eyebrow: 'Demo', title: 'The plan', sub: L.length + ' steps in ' + L.map(function (s) { return s.ph; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).length + ' phases. Show me points at each part so you click it yourself; Fill it in for me does a whole step.', body: '<div class="pl-top"><button type="button" class="btn sm" data-reset-b>Start over from step 1</button><span class="muted">Or use Jump here on any step: the steps before it are filled in for you.</span></div><div class="pl">' + h + '</div>', wide: true });
  }
  function pageName(p) { var k = p.split('#')[0].replace('-b.html', '').replace('.html', ''); var T = (CIRCOLIS.TITLES || {}); return T[k] || k.replace(/-/g, ' '); }
  function waitBanner() {
    var old = $('#b-wait'); if (old) old.remove();
    var U = window.UI; if (!U || !U.isBlank || !U.isBlank() || !$('#side') || tourState() || impState()) return;
    var nx = nextStep(), st = nx && nx.s; if (!st) return;
    var here = location.pathname.split('/').pop(), path = st.href.split('#')[0];
    if (here !== path || st.who === U.me().name) return;
    var head = $('main.page .page-head'); if (!head) return;
    var p = U.person(st.who), esc = U.esc;
    var el = document.createElement('div'); el.id = 'b-wait'; el.className = 'b-wait';
    el.innerHTML = U.avatar(st.who, 'sm') + '<span class="b-wait-t"><strong>Waiting for ' + esc(st.who) + (st.many ? ' and ' + (st.many - 1) + ' others' : '') + ' · ' + esc(st.role) + '</strong><small>' + esc(st.what) + '. ' + (isLive() ? 'You are notified when it reaches you.' : 'Until then you see this page as it stands.') + '</small></span>' +
      '<span class="b-wait-a"><span class="b-demo-l">Demo</span><button type="button" class="btn sm primary" data-sim-next>Simulate ' + esc(first(st.who)) + '</button>' + (p ? '<button type="button" class="btn sm" data-sim-as="' + p.id + '">Sign in as ' + esc(first(st.who)) + '</button>' : '') + '</span>';
    head.parentNode.insertBefore(el, head.nextSibling);
  }
  /* Open a page; when it is the page already open, reload it (a changed #hash alone would not) */
  function go(to) {
    var i = to.indexOf("#"), path = i < 0 ? to : to.slice(0, i), hash = i < 0 ? "" : to.slice(i);
    if (path === (location.pathname.split("/").pop() || "index-b.html")) { if (hash) history.replaceState(null, "", hash); window.softReload(); } else location.href = to;
  }

  /* ---------- Guided tour (3 Dec 2026): one tour per role, on the real pages, like a product tour.
     It runs on the example workspace and puts the visitor's own demo back when it ends. ---------- */
  var TOUR_BAK = 'circolis-tour-backup', EXAMPLE = [['setupDone', true], ['orgLoaded', true], ['dmaSource', 'upload'], ['dmaPhase', 'review'], ['dmaSubmitted', true], ['dmaApproved', true], ['scopeSent', true]];
  var TOURS = {
    Ad: { as: 'james', name: 'Company administrator', steps: [
      { p: 'dashboard-b.html', t: 'You are James, the company administrator', d: 'Circolis created the workspace and invited you. You bring in the team and set up the year. You can also prepare, approve or cover a section if you give yourself that role.' },
      { p: 'admin-b.html', sel: '#p-grid', t: 'Everyone in the workspace', d: 'Each person has an access level and one or more roles. One person can prepare one section and approve another.' },
      { p: 'admin-b.html', sel: '#p-act .btn.primary', t: 'Add a member', d: 'Invite by work email and pick their roles. They see only what their roles cover.' },
      { p: 'company-b.html#who', sel: '#role-card', t: 'Roles', d: 'Five workflow roles and the administrator. Rename them to your own terms; what each may do stays fixed.' },
      { p: 'company-b.html#resp', sel: '#resp-grid', t: 'Team allocation', d: 'Pick a person and a role, then the parts they cover: Report, DMA, Disclosures and Data collection. The next steps offer only these people.' },
      { p: 'audit-b.html', sel: '#trail', t: 'Everything is logged', d: 'Every change has a name, a time and a reason, including Circolis support sessions.' }
    ] },
    P: { as: 'sarah', name: 'Preparer', steps: [
      { p: 'dashboard-b.html', t: 'You are Sarah, a preparer', d: 'You prepare the double materiality and your disclosures, then submit them to the approver.' },
      { p: 'dashboard-b.html', sel: '#bd-root', t: 'Your work and your dates', d: 'What is waiting for you, and when it is due.' },
      { p: 'dma-b.html', sel: '#stage', t: 'Double materiality', d: 'Upload or assess the topics, score impact and financial materiality, then submit.' },
      { p: 'scope-b.html', sel: '#board', t: 'Disclosures and roles', d: 'Material topics become the disclosures to report. Each has a preparer and an approver.' },
      { p: 'collect-b.html', sel: '#by-owner,#pillars', t: 'Collect the data', d: 'Invite contributors to the datapoints and entities they know.' },
      { p: 'datapoint-b.html', sel: '#ws', t: 'Answer each datapoint', d: 'Quantitative data, qualitative information and evidence. Every requirement links to its ESRS source.' },
      { p: 'report-b.html', sel: '#rsteps,#pane', t: 'The report', d: 'Chapters are drafted from approved data, then go to the approvers.' }
    ] },
    Ap: { as: 'daniel', name: 'Approver', steps: [
      { p: 'dashboard-b.html', t: 'You are Daniel, an approver', d: 'You approve or send back work for your sections. You never approve your own work.' },
      { p: 'approvals-b.html', sel: '#q-body,#t-q', t: 'Waiting for you', d: 'Approve datapoint by datapoint or in bulk. Send back with a comment.' },
      { p: 'dma-b.html', sel: '#stage', t: 'Approve the double materiality', d: 'The DMA approver signs off the material topics before collection starts.' },
      { p: 'approvals-b.html', sel: '#t-lock,#tb-lock', tab: '#tb-lock', t: 'Freeze a section', d: 'When a section is complete, its approver freezes it. The approver or the administrator can reopen it, with a logged reason.' },
      { p: 'report-b.html', sel: '#rsteps,#pane', t: 'Sign off the report', d: 'Section approvers approve their chapters; the report approver freezes the final version.' }
    ] },
    C: { as: 'aisha', name: 'Contributor', steps: [
      { p: 'collect-b.html', t: 'You are Aisha, a contributor', d: 'A preparer invited you to specific datapoints. You see only those.' },
      { p: 'collect-b.html', sel: '#by-owner,#pillars', t: 'Your datapoints', d: 'Everything you were invited to, with its due date.' },
      { p: 'datapoint-b.html', sel: '#ws', t: 'Enter and send', d: 'Add the value and the evidence, then send it to the preparer. You can withdraw until they act.' },
      { p: 'evidence-b.html', sel: '#ev-body,#t-lib', t: 'Evidence', d: 'Files you attach are kept with the datapoint and the audit trail.' }
    ] },
    R: { as: 'catherine', name: 'Reviewer', steps: [
      { p: 'dashboard-b.html', t: 'You are Catherine, a reviewer', d: 'Read-only, across every section, at any stage.' },
      { p: 'dashboard-b.html', sel: '#bd-root', t: 'The whole picture', d: 'Progress by section, open items and dates.' },
      { p: 'report-b.html', sel: '#rsteps,#pane', t: 'Read the report as it forms', d: 'You read drafts; you do not edit them.' },
      { p: 'audit-b.html', sel: '#tb-q', t: 'Raise a query', d: 'Questions go to the approver of that section and stay on the record.' }
    ] },
    As: { as: 'eva', name: 'External assurance', steps: [
      { p: 'audit-b.html', t: 'You are Eva, the external assurance provider', d: 'Read-only access to frozen sections, for one engagement. It ends on a set date.' },
      { p: 'audit-b.html', sel: '#trail', t: 'The audit trail', d: 'Who changed what, when and why, for every datapoint.' },
      { p: 'evidence-b.html', sel: '#ev-body,#t-lib', t: 'Evidence', d: 'Each document, with the datapoints it supports.' },
      { p: 'audit-b.html', sel: '#tb-q', t: 'Queries', d: 'Raise a query to the approver. The answer is kept with the item.' }
    ] }
  };
  function tourState() { return window.UI && UI.Store.get('tour', null); }
  function tourStart(role) {
    var T = TOURS[role], U = window.UI; if (!T || !U) return;
    var snap = {};
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('circolis-demo:') === 0) snap[k] = localStorage.getItem(k); } localStorage.setItem(TOUR_BAK, JSON.stringify(snap)); } catch (e) {}
    U.Store.reset();
    U.Store.set('demoMode', 'example'); EXAMPLE.forEach(function (kv) { U.Store.set(kv[0], kv[1]); });
    U.Store.set('me', T.as);
    U.Store.set('tour', { r: role, i: 0, back: location.pathname.split('/').pop() || 'workflow-b.html' });
    location.href = T.steps[0].p;
  }
  function tourEnd() {
    var st = tourState(), back = (st && st.back) || 'workflow-b.html', snap = null;
    try { snap = JSON.parse(localStorage.getItem(TOUR_BAK) || 'null'); } catch (e) {}
    window.UI.Store.reset();
    try { if (snap) Object.keys(snap).forEach(function (k) { localStorage.setItem(k, snap[k]); }); localStorage.removeItem(TOUR_BAK); } catch (e) {}
    location.href = back;
  }
  function tourGo(d) {
    var st = tourState(); if (!st) return;
    var T = TOURS[st.r], n = st.i + d;
    if (n < 0) return;
    if (n >= T.steps.length) { tourEnd(); return; }
    st.i = n; window.UI.Store.set('tour', st);
    var to = T.steps[n].p, here = location.pathname.split('/').pop();
    if (to.split('#')[0] !== here) location.href = to; else tourShow();
  }
  function visible(el) { return el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'; }
  function tourShow() {
    ['#b-tour-pop', '#b-tour-spot', '#b-tour-catch'].forEach(function (s) { var o = $(s); if (o) o.remove(); });
    var st = tourState(), U = window.UI; if (!st || !U) return;
    var T = TOURS[st.r], s = T && T.steps[st.i]; if (!s) { U.Store.set('tour', null); return; }
    var here = location.pathname.split('/').pop();
    if (s.p.split('#')[0] !== here) { location.href = s.p; return; }
    document.body.classList.add('b-touring');
    if (s.tab) { var tb = $(s.tab); if (tb && tb.getAttribute('aria-selected') !== 'true') tb.click(); }
    var el = null;
    if (s.sel) s.sel.split(',').some(function (q) { var c = $(q.trim()); if (visible(c)) { el = c; return true; } return false; });
    var esc = U.esc, last = st.i === T.steps.length - 1;
    var catchEl = document.createElement('div'); catchEl.id = 'b-tour-catch'; catchEl.className = 'b-tour-catch' + (el ? '' : ' dim');
    var spot = document.createElement('div'); spot.id = 'b-tour-spot'; spot.className = 'b-tour-spot'; spot.hidden = !el;
    var pop = document.createElement('div'); pop.id = 'b-tour-pop'; pop.className = 'b-tour-pop' + (el ? '' : ' center'); pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', T.name + ' tour');
    var who = !el && st.i === 0 && U.person(T.as) ? '<div class="b-tour-who">' + U.avatar(U.person(T.as), 'sm') + '<span><strong>' + esc(U.person(T.as).name) + '</strong><small>' + esc(T.name) + '</small></span></div>' : '';
    pop.innerHTML = '<button type="button" class="b-tour-x" data-tour="end" aria-label="End the tour">' + U.icon('x', 'sm') + '</button>' +
      '<span class="b-tour-eye">' + esc(T.name) + ' tour</span>' + who + '<strong class="b-tour-t">' + esc(s.t) + '</strong><p>' + esc(s.d) + '</p>' +
      '<div class="b-tour-f"><button type="button" class="btn sm" data-tour="back"' + (st.i ? '' : ' disabled') + '>Back</button><span class="b-tour-n">' + (st.i + 1) + ' of ' + T.steps.length + '</span><button type="button" class="btn sm primary" data-tour="next">' + (last ? 'Finish' : 'Next') + '</button></div>';
    document.body.appendChild(catchEl); document.body.appendChild(spot); document.body.appendChild(pop);
    function place() {
      if (!el) return;
      var r = el.getBoundingClientRect(), pad = 8, vh = innerHeight, vw = innerWidth;
      var top = Math.max(r.top - pad, 8), bot = Math.min(r.bottom + pad, vh - 8);
      spot.style.left = (r.left - pad) + 'px'; spot.style.top = top + 'px'; spot.style.width = (r.width + pad * 2) + 'px'; spot.style.height = Math.max(bot - top, 24) + 'px';
      var pw = pop.offsetWidth, ph = pop.offsetHeight, x, y, side;
      if (r.right + 18 + pw < vw - 8) { x = r.right + 18; side = 'l'; }
      else if (r.left - 18 - pw > 8) { x = r.left - 18 - pw; side = 'r'; }
      else { x = Math.min(Math.max(r.left, 16), vw - pw - 16); side = 't'; }
      if (side === 't') {
        if (bot + 14 + ph < vh - 16) y = bot + 14; else if (top - 14 - ph > 16) y = top - 14 - ph;
        else { x = vw - pw - 24; y = vh - ph - 24; side = 'c'; } /* the highlight fills the screen: park the popover in the corner */
      }
      else y = Math.min(Math.max((top + bot) / 2 - ph / 2, 16), vh - ph - 16);
      pop.style.left = x + 'px'; pop.style.top = y + 'px'; pop.setAttribute('data-side', side);
    }
    if (el) {
      var big = el.getBoundingClientRect().height > innerHeight * .7;
      el.scrollIntoView({ block: big ? 'start' : 'center', behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
      if (big) window.scrollBy(0, -96);
      place(); requestAnimationFrame(place); setTimeout(place, 260);
      window.addEventListener('scroll', place, { passive: true }); window.addEventListener('resize', place);
    }
  }
  function wireTour() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-tour],[data-tour-start]'); if (!t) return;
      e.preventDefault(); e.stopPropagation();
      if (t.hasAttribute('data-tour-start')) { tourStart(t.getAttribute('data-tour-start')); return; }
      var a = t.getAttribute('data-tour');
      if (a === 'end') tourEnd(); else tourGo(a === 'next' ? 1 : -1);
    }, true);
    document.addEventListener('keydown', function (e) {
      if (!tourState() || !$('#b-tour-pop')) return;
      if (e.key === 'Escape') { e.preventDefault(); tourEnd(); }
      else if (e.key === 'ArrowRight') tourGo(1);
      else if (e.key === 'ArrowLeft') tourGo(-1);
    });
  }
  function tourLen(role) { return TOURS[role] ? TOURS[role].steps.length : 0; }

  /* ---------- Circolis support session (FR-050, TR-030): the Super Admin views a company as one of its people.
     Read-only unless the company's administrator has allowed editing for a set time; every session is logged. ---------- */
  function impState() { return window.UI && UI.Store.get('imp', null); }
  function impBar() {
    var im = impState(), U = window.UI, old = $('#b-imp'); if (old) old.remove();
    document.body.classList.remove('b-imp-on', 'b-imp-ro');
    if (!im || !U || !$('#side')) return;
    var p = U.person(im.as), edit = im.mode === 'edit';
    var el = document.createElement('div'); el.id = 'b-imp'; el.className = 'b-imp'; el.setAttribute('role', 'status');
    el.innerHTML = U.icon('shield', 'sm') + '<span><strong>Circolis support</strong> · ' + U.esc(im.by) + ' viewing as ' + U.esc(p ? p.name : im.as) + ' · ' + (edit ? 'editing allowed until ' + U.esc(im.until) : 'read-only') + ' · logged</span><button type="button" class="btn sm" data-imp-end>End session</button>';
    document.body.appendChild(el); document.body.classList.add('b-imp-on'); if (!edit) document.body.classList.add('b-imp-ro');
  }
  function impStart(o) {
    var U = window.UI; if (!U) return;
    U.Store.set('imp', { by: o.by, as: o.as, mode: o.mode, until: o.until || '', prev: U.Store.get('me', 'james'), at: new Date().toISOString() });
    U.log('Support access', o.by + ' (Circolis Super Admin) opened the workspace as ' + (U.person(o.as) ? U.person(o.as).name : o.as), o.mode === 'edit' ? 'Editing allowed by the administrator until ' + o.until : 'View only', o.by);
    U.Store.set('me', o.as);
    location.href = 'dashboard-b.html';
  }
  function impEnd() {
    var im = impState(), U = window.UI; if (!im) return;
    U.Store.set('me', im.prev || 'james'); U.Store.set('imp', null);
    var mins = Math.max(1, Math.round((Date.now() - new Date(im.at).getTime()) / 60000));
    U.log('Support access', im.by + ' ended the support session', mins + ' min · as ' + (U.person(im.as) ? U.person(im.as).name : im.as), im.by);
    var s = U.Store.get('supSessions', []); s.unshift({ by: im.by, as: im.as, mode: im.mode, at: im.at, mins: mins }); U.Store.set('supSessions', s);
    location.href = 'circolis-admin-b.html#support';
  }
  function wireImp() {
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-imp-end]')) { e.preventDefault(); impEnd(); return; }
      /* Read-only session: block changes, keep navigation */
      if (!document.body.classList.contains('b-imp-ro')) return;
      var t = e.target.closest && e.target.closest('main .btn, main button[type="submit"], .drawer .btn.primary, .modal .btn.primary, [data-sim-next], [data-sim-to]');
      if (t && !t.closest('a[href]') && !t.closest('[role="tab"]') && !t.closest('.tabs')) { e.preventDefault(); e.stopPropagation(); window.UI.toast('Read-only support session. Editing needs the administrator’s permission.'); }
    }, true);
  }

  /* ---------- Two sources for one datapoint (Excel R26, TR-007, Dec 2026) ----------
     When two sources give a different value, Circolis flags it and stops. It never picks one: the preparer chooses, with a reason.
     Store srcPick: { id: { s: 'a' | 'b', why, by, at } }. Dummy mode has one example; a new workspace has none. */
  var CONFLICTS = [{ id: 'sc1', dp: 'E1-5_01', ent: 'ie', sec: 'E', std: 'E1', label: 'Electricity consumed from purchased sources', where: 'Kestrel Europe DAC', unit: 'MWh',
    a: { src: 'Facility records', file: 'ESB_Statements_2028_IE.pdf', v: 905.0, by: 'Aisha Khan', at: '16 Feb 2029' },
    b: { src: 'Supplier portal export', file: 'ESB_Portal_Export_2028.csv', v: 918.4, by: 'Aisha Khan', at: '17 Feb 2029' } }];
  function conflicts(all) {
    var U = window.UI; if (!U || U.isBlank() || U.isNew()) return [];
    var p = U.Store.get('srcPick', {}) || {};
    return CONFLICTS.map(function (c) { return Object.assign({ pick: p[c.id] || null }, c); }).filter(function (c) { return all || !c.pick; });
  }
  function conflictOf(dp, ent, all) { return conflicts(all).filter(function (c) { return c.dp === dp && (!ent || c.ent === ent); })[0] || null; }
  function cfNum(c, s) { return c[s].v.toLocaleString('en-GB', { minimumFractionDigits: 1 }) + ' ' + c.unit; }
  function conflictCard(list) {
    var U = window.UI;
    return (list || conflicts()).map(function (c) {
      var may = U.can('dp.prepare', c.std) && U.entOk(c.ent, 'P');
      return '<div class="banner warn" data-conf="' + c.id + '">' + U.icon('alert') + '<div class="grow"><strong>Two sources give a different value: <span class="code">' + c.dp + '</span> ' + U.esc(c.label) + ', ' + U.esc(c.where) + '</strong>' +
        '<p>' + U.esc(c.a.src) + ': <b>' + cfNum(c, 'a') + '</b>. ' + U.esc(c.b.src) + ': <b>' + cfNum(c, 'b') + '</b>. ' + (may ? 'Choose the one to report. It cannot go to the approver before that.' : 'The preparer chooses the one to report.') + '</p></div>' +
        (may ? '<button class="btn sm primary" type="button" data-conf-open="' + c.id + '">Choose the value</button>' : '') + '</div>';
    }).join('');
  }
  document.addEventListener('click', function (e) {
    var U = window.UI, t = e.target.closest && e.target.closest('[data-conf-open],[data-conf-ok]'); if (!t || !U) return;
    var id = t.getAttribute('data-conf-open') || t.getAttribute('data-conf-ok'), c = conflicts(true).filter(function (x) { return x.id === id; })[0]; if (!c) return;
    if (t.hasAttribute('data-conf-open')) {
      var opt = function (s) { return '<label class="cf-o"><input type="radio" name="cf" value="' + s + '"><span><strong>' + cfNum(c, s) + '</strong><small>' + U.esc(c[s].src) + '</small><small>' + U.esc(c[s].file) + ', added by ' + U.esc(c[s].by) + ' on ' + c[s].at + '</small></span></label>'; };
      U.openModal({ eyebrow: c.dp + ' · ' + U.esc(c.where), title: 'Which value do you report?', sub: U.esc(c.label) + '. The difference is ' + Math.abs(c.b.v - c.a.v).toFixed(1) + ' ' + c.unit + '. The other value is kept in the audit trail.',
        body: '<div class="cf-l" role="radiogroup" aria-label="Value to report">' + opt('a') + opt('b') + '</div><div class="field"><label for="cf-why">Why this one (required)</label><textarea class="input" id="cf-why" rows="3" placeholder="For example: the statement covers the whole year, the export misses December."></textarea></div><p class="err" id="cf-err" role="alert" hidden>Choose a value and say why.</p>',
        foot: '<button class="btn" type="button" data-close>Cancel</button><button class="btn primary" type="button" data-conf-ok="' + c.id + '">Use this value</button>' });
      return;
    }
    var r = document.querySelector('input[name="cf"]:checked'), why = document.getElementById('cf-why').value.trim();
    if (!r || !why) { document.getElementById('cf-err').hidden = false; return; }
    var p = U.Store.get('srcPick', {}) || {}, s = r.value, o = s === 'a' ? 'b' : 'a', me = U.me().name; p[id] = { s: s, why: why, by: me, at: U.D.TENANT.today }; U.Store.set('srcPick', p);
    U.log('Data sources', 'Chose ' + c[s].src + ' for ' + c.dp + ', ' + c.where + ': ' + cfNum(c, s), 'Not used: ' + c[o].src + ', ' + cfNum(c, o) + ' · ' + why, me);
    U.closeLayer(); U.toast(cfNum(c, s) + ' from ' + c[s].src + ' is used.');
    if (window.CONF_REFRESH) window.CONF_REFRESH();
  });

  /* Excel R86: topics that stopped being material after a DMA reopening. Their data is kept and hidden, and the pages say so. */
  function hiddenTopics() { var U = window.UI; return U ? U.Store.get(U.isNew() ? 'ny:dmaHidden' : 'dmaHidden', []) || [] : []; }
  function hiddenBar(what) {
    var U = window.UI, l = hiddenTopics(); if (!l.length) return '';
    var nm = l.map(function (c) { var s = U.D.STDS.filter(function (x) { return x.code === c; })[0]; return c + (s ? ' ' + s.name : ''); }).join(', ');
    return '<div class="banner info" id="hid-topics">' + U.icon('eye') + '<div class="grow"><strong>Hidden because no longer material: ' + U.esc(nm) + '</strong><p>' + what + ' Nothing was deleted. It comes back if the topic becomes material again.</p></div>' + (U.pageOk('dma') ? '<a class="btn sm" href="dma-b.html#approval">Open the DMA</a>' : '') + '</div>';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);

  return { scrollTo: scrollTo, rail: rail, tabs: tabs, count: count, observe: observe, nums: nums, show: show, toB: toB,
    plan: plan, planPeople: planPeople, remText: remText, remDates: remDates, team: team, invited: invited, openSlots: openSlots, ALL_SLOTS: ALL_SLOTS,
    flow: FLOWSTEPS, nextStep: nextStep, runStep: runStep, simulateUntil: simulateUntil, dock: dock,
    go: go, isLive: isLive, tourStart: tourStart, tourEnd: tourEnd, tourLen: tourLen, TOURS: TOURS, impStart: impStart, impEnd: impEnd,
    conflicts: conflicts, conflictOf: conflictOf, conflictCard: conflictCard, hiddenTopics: hiddenTopics, hiddenBar: hiddenBar };
})();
