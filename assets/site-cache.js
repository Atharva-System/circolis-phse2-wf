/* App-owned caches only. Refreshing files preserves the demo workspace. */
(function () {
  if (window.CircolisCache) return;
  var script = document.currentScript, base = new URL('../', script.src), build = window.CIRCOLIS_BUILD || { id: 'dev', assets: {} };
  var pending = null;
  function clearFiles() {
    var jobs = [];
    if (window.caches) jobs.push(caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (key) { return /^circolis[-:]/i.test(key); }).map(function (key) { return caches.delete(key); }));
    }));
    if (navigator.serviceWorker && location.protocol !== 'file:') jobs.push(navigator.serviceWorker.getRegistrations().then(function (regs) {
      return Promise.all(regs.filter(function (reg) {
        var worker = reg.active || reg.waiting || reg.installing;
        if (!worker) return false;
        var url = new URL(worker.scriptURL);
        return url.origin === base.origin && url.pathname.indexOf(base.pathname) === 0 && /(?:^|\/)circolis[-\w]*sw\.js$/.test(url.pathname);
      }).map(function (reg) { return reg.unregister(); }));
    }));
    return Promise.allSettled(jobs).then(function (results) {
      var failed = results.filter(function (r) { return r.status === 'rejected'; });
      if (failed.length) throw new Error('Some app caches could not be cleared.');
    });
  }
  function refresh() {
    if (pending) return pending;
    document.querySelectorAll('[data-clear-site-cache]').forEach(function (b) { b.disabled = true; b.textContent = 'Refreshing app files...'; });
    pending = clearFiles().catch(function () {
      if (window.UI) UI.toast('Some cached files could not be cleared. Reloading the versioned app files.');
    }).then(function () {
      try { sessionStorage.setItem('circolis-keep', '1'); } catch (e) {}
      var url = new URL(location.href); url.searchParams.delete('clear-cache'); url.searchParams.set('app_refresh', String(Date.now()));
      location.replace(url.href);
    });
    return pending;
  }
  window.CircolisCache = { clear: clearFiles, refresh: refresh, build: build.id };
  document.addEventListener('click', function (event) {
    if (event.target.closest && event.target.closest('[data-clear-site-cache]')) { event.preventDefault(); refresh(); }
  });
  // A stale app cache is discarded on a new build. Entered data is retained.
  var previous;
  try { previous = localStorage.getItem('circolis-cache:build'); } catch (e) {}
  if (previous !== build.id) clearFiles().then(function () {
    try { localStorage.setItem('circolis-cache:build', build.id); } catch (e) {}
  }).catch(function () { /* A later refresh can retry; do not block the page. */ });
  if (new URL(location.href).searchParams.has('clear-cache')) refresh();
  // Keep the refreshed URL clean while preserving the current page, tab and filters.
  if (new URL(location.href).searchParams.has('app_refresh')) {
    var clean = new URL(location.href); clean.searchParams.delete('app_refresh'); history.replaceState(null, '', clean.href);
  }
})();
