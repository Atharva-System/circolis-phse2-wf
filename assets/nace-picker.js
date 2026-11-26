/* NACE Rev. 2.1 picker, shared by signup.html and company.html (Flavia #1: industry follows NACE, the classification ESRS uses).
   Needs assets/nace-rev21.js (window.NACE) and app.js (UI.esc). Type a code or a word; the first pick is the main activity. */
(function () {
  var css = '.nace-pick{position:relative}' +
    '.nace-list{position:absolute;z-index:30;left:0;right:0;top:calc(100% + 4px);margin:0;padding:4px;list-style:none;background:var(--surface);border:1px solid var(--line-strong);border-radius:10px;box-shadow:var(--shadow);max-height:264px;overflow-y:auto}' +
    '.nace-list li{display:flex;gap:8px;align-items:baseline;padding:7px 9px;border-radius:7px;font-size:13px;cursor:pointer}' +
    '.nace-list li .code{flex:none}' +
    '.nace-list li[aria-selected="true"],.nace-list li:hover{background:var(--neutral-soft)}' +
    '.nace-list li.none{cursor:default;color:var(--muted)}' +
    '.nace-chips{display:flex;flex-wrap:wrap;gap:6px}.nace-chips:empty{display:none}' +
    '.nace-chip{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:3px 4px 3px 8px;border:1px solid var(--line-strong);border-radius:999px;font-size:12.5px;background:var(--surface)}' +
    '.nace-chip .t{overflow-wrap:anywhere}' +
    '.nace-chip button{border:0;background:none;cursor:pointer;color:var(--muted);font:inherit;font-size:12px;padding:0 5px}' +
    '.nace-chip button:hover{color:var(--brand)}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  window.nacePicker = function (o) {
    var esc = window.UI.esc;
    var N = (window.NACE || []).filter(function (x) { return x.l >= 2; }), by = {};
    N.forEach(function (x) { by[x.c] = x; });
    var sel = o.init.filter(function (c) { return by[c]; }), q = o.input, list = o.list, chips = o.chips, hits = [], at = -1;
    function tag(x) { return x.s + ' ' + x.c; }
    function drawChips() {
      chips.innerHTML = sel.map(function (c, i) {
        var x = by[c];
        return '<span class="nace-chip">' + (i === 0 ? '<span class="badge plain">Main</span>' : '') + '<span class="t"><span class="code">' + tag(x) + '</span> ' + esc(x.n) + '</span>' +
          (i ? '<button type="button" data-nace-main="' + c + '">Make main</button>' : '') + '<button type="button" data-nace-rm="' + c + '" aria-label="Remove ' + esc(tag(x) + ' ' + x.n) + '">×</button></span>';
      }).join('');
      q.placeholder = sel.length ? 'Add another activity: code or word' : 'Type a code or a word, e.g. 65.12 or insurance';
    }
    function search(s) {
      s = s.trim().toLowerCase().replace(/^[a-v]\s*(?=\d)/, '');
      if (!s) return [];
      var words = s.split(/\s+/);
      var byCode = N.filter(function (x) { return x.c.indexOf(s) === 0; });
      var byWord = N.filter(function (x) { var n = x.n.toLowerCase(); return byCode.indexOf(x) < 0 && words.every(function (w) { return n.indexOf(w) >= 0; }); });
      byWord.sort(function (a, b) { return b.l - a.l; });
      return byCode.concat(byWord).filter(function (x) { return sel.indexOf(x.c) < 0; }).slice(0, 8);
    }
    function mark() { Array.prototype.forEach.call(list.querySelectorAll('[data-nace]'), function (li, i) { li.setAttribute('aria-selected', i === at ? 'true' : 'false'); }); }
    function close() { list.hidden = true; q.setAttribute('aria-expanded', 'false'); }
    function drawList() {
      if (!q.value.trim()) { close(); return; }
      hits = search(q.value); at = hits.length ? 0 : -1;
      list.innerHTML = hits.length ? hits.map(function (x) { return '<li role="option" data-nace="' + x.c + '"><span class="code">' + tag(x) + '</span><span>' + esc(x.n) + '</span></li>'; }).join('') : '<li class="none">No NACE activity matches</li>';
      mark(); list.hidden = false; q.setAttribute('aria-expanded', 'true');
    }
    function changed(what, c) { drawChips(); if (o.onChange) o.onChange(sel.slice(), what, by[c]); }
    function pick(c) { if (sel.indexOf(c) < 0) sel.push(c); q.value = ''; close(); changed('add', c); }
    q.addEventListener('input', drawList);
    q.addEventListener('keydown', function (e) {
      if (list.hidden) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); at = Math.min(at + 1, hits.length - 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); at = Math.max(at - 1, 0); mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (hits[at]) pick(hits[at].c); }
      else if (e.key === 'Escape') close();
    });
    q.addEventListener('blur', function () { setTimeout(close, 150); });
    list.addEventListener('mousedown', function (e) { var li = e.target.closest('[data-nace]'); if (li) { e.preventDefault(); pick(li.getAttribute('data-nace')); } });
    chips.addEventListener('click', function (e) {
      var rm = e.target.closest('[data-nace-rm]'), mk = e.target.closest('[data-nace-main]');
      if (rm) { var c = rm.getAttribute('data-nace-rm'); sel = sel.filter(function (x) { return x !== c; }); changed('remove', c); }
      if (mk) { var m = mk.getAttribute('data-nace-main'); sel = [m].concat(sel.filter(function (x) { return x !== m; })); changed('main', m); }
    });
    drawChips();
    return { get: function () { return sel.slice(); }, labels: function () { return sel.map(function (c) { return tag(by[c]); }); } };
  };
})();
