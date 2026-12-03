/* Read an .xlsx (or .csv) file in the browser, without a library (3 Dec 2026).
   XlsxRead.read(file) -> Promise<{ sheets: [{ name, rows: [[cell, ...], ...] }], sha256 }>
   Cells are strings or numbers; formulas give their cached value. Uses DecompressionStream ('deflate-raw'). */
window.XlsxRead = (function () {
  function u16(d, o) { return d.getUint16(o, true); }
  function u32(d, o) { return d.getUint32(o, true); }
  /* Zip entries from the central directory */
  function entries(buf) {
    var d = new DataView(buf), n = buf.byteLength, eocd = -1;
    for (var i = n - 22; i >= Math.max(0, n - 65557); i--) if (u32(d, i) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Not an .xlsx file (no zip directory).');
    var count = u16(d, eocd + 10), off = u32(d, eocd + 16), out = {}, td = new TextDecoder();
    for (var k = 0; k < count; k++) {
      if (u32(d, off) !== 0x02014b50) break;
      var method = u16(d, off + 10), csize = u32(d, off + 20), nlen = u16(d, off + 28), xlen = u16(d, off + 30), clen = u16(d, off + 32), loc = u32(d, off + 42);
      var name = td.decode(new Uint8Array(buf, off + 46, nlen));
      var lstart = loc + 30 + u16(d, loc + 26) + u16(d, loc + 28);
      out[name] = { method: method, data: new Uint8Array(buf, lstart, csize) };
      off += 46 + nlen + xlen + clen;
    }
    return out;
  }
  function inflate(e) {
    if (e.method === 0) return Promise.resolve(new TextDecoder().decode(e.data));
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('This browser cannot read .xlsx files. Save the sheet as CSV and upload that.'));
    var ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter(); w.write(e.data); w.close();
    return new Response(ds.readable).text();
  }
  function dec(s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (m, c) { return String.fromCodePoint(+c); }).replace(/&#x([0-9a-f]+);/gi, function (m, c) { return String.fromCodePoint(parseInt(c, 16)); }).replace(/&amp;/g, '&'); }
  function colNo(ref) { var c = ref.replace(/\d+/g, ''), n = 0; for (var i = 0; i < c.length; i++) n = n * 26 + c.charCodeAt(i) - 64; return n - 1; }
  function sheetRows(xml, ss) {
    var rows = [], rre = /<row\b[^>]*?(?:r="(\d+)")?[^>]*>([\s\S]*?)<\/row>/g, m;
    while ((m = rre.exec(xml))) {
      var r = m[1] ? +m[1] - 1 : rows.length, cells = [], cre = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g, c;
      while ((c = cre.exec(m[2]))) {
        var at = c[1], inner = c[2] || '', ref = (/\br="([A-Z]+\d+)"/.exec(at) || [])[1], t = (/\bt="(\w+)"/.exec(at) || [])[1];
        var v = (/<v>([\s\S]*?)<\/v>/.exec(inner) || [])[1], val = '';
        if (t === 's' && v != null) val = ss[+v] || '';
        else if (t === 'inlineStr') val = dec(((/<is>([\s\S]*?)<\/is>/.exec(inner) || [])[1] || '').replace(/<[^>]+>/g, ''));
        else if (t === 'str' || t === 'e') val = v != null ? dec(v) : '';
        else if (t === 'b') val = v === '1' ? 'TRUE' : 'FALSE';
        else if (v != null) val = isNaN(+v) ? dec(v) : +v;
        cells[ref ? colNo(ref) : cells.length] = val;
      }
      for (var i = 0; i < cells.length; i++) if (cells[i] === undefined) cells[i] = '';
      rows[r] = cells;
    }
    for (var j = 0; j < rows.length; j++) if (!rows[j]) rows[j] = [];
    return rows;
  }
  function csvRows(text) {
    var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',' || ch === ';' || ch === '\t') { row.push(cur); cur = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += ch;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    return rows.map(function (r) { return r.map(function (v) { var t = v.trim(); return t !== '' && !isNaN(+t) ? +t : t; }); });
  }
  function sha256(buf) {
    if (!window.crypto || !crypto.subtle) return Promise.resolve('');
    return crypto.subtle.digest('SHA-256', buf).then(function (h) { return Array.prototype.map.call(new Uint8Array(h), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); });
  }
  function readBuffer(buf, name) {
    var hashP = sha256(buf);
    if (/\.csv$/i.test(name || '')) return hashP.then(function (h) { return { sheets: [{ name: name, rows: csvRows(new TextDecoder().decode(buf)) }], sha256: h }; });
    var z;
    try { z = entries(buf); } catch (e) { return Promise.reject(e); }
    var wb = z['xl/workbook.xml'], rels = z['xl/_rels/workbook.xml.rels'], sst = z['xl/sharedStrings.xml'];
    if (!wb) return Promise.reject(new Error('Not an Excel workbook.'));
    return Promise.all([inflate(wb), rels ? inflate(rels) : '', sst ? inflate(sst) : '', hashP]).then(function (a) {
      var ss = [], sm, sre = /<si>([\s\S]*?)<\/si>/g;
      while ((sm = sre.exec(a[2]))) { var parts = [], tm, tre = /<t\b[^>]*>([\s\S]*?)<\/t>/g; while ((tm = tre.exec(sm[1]))) parts.push(tm[1]); ss.push(dec(parts.join(''))); }
      var target = {}, rm, rre = /<Relationship\b([^>]*)\/?>/g;
      while ((rm = rre.exec(a[1]))) { var id = (/\bId="([^"]+)"/.exec(rm[1]) || [])[1], tg = (/\bTarget="([^"]+)"/.exec(rm[1]) || [])[1]; if (id && tg) target[id] = tg.replace(/^\/?xl\//, '').replace(/^\//, ''); }
      var list = [], shm, shre = /<sheet\b([^>]*)\/?>/g;
      while ((shm = shre.exec(a[0]))) { var nm = (/\bname="([^"]+)"/.exec(shm[1]) || [])[1], rid = (/\br:id="([^"]+)"/.exec(shm[1]) || [])[1]; list.push({ name: dec(nm || ''), path: 'xl/' + (target[rid] || ('worksheets/sheet' + (list.length + 1) + '.xml')) }); }
      return Promise.all(list.map(function (s) { return z[s.path] ? inflate(z[s.path]) : ''; })).then(function (xs) {
        return { sheets: list.map(function (s, i) { return { name: s.name, rows: sheetRows(xs[i], ss) }; }), sha256: a[3] };
      });
    });
  }
  function read(file) {
    return (file.arrayBuffer ? file.arrayBuffer() : new Response(file).arrayBuffer()).then(function (buf) { return readBuffer(buf, file.name); });
  }
  return { read: read, readBuffer: readBuffer };
})();
