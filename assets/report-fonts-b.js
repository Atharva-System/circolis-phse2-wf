/* Design B: statement fonts (3 Dec 2026).
   More heading typefaces, a body-text font and suggested pairs for the sustainability statement.
   Loaded only by report-b.html, report-editor-b.html and report-preview-b.html, after report-flow.js.
   The A pages keep their three heading fonts. Store: reportStyle.font (headings) and reportStyle.bfont (body text). */
(function () {
  var RF = window.RF;
  if (!RF) return;
  try {
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Lora:wght@400;600&family=Merriweather:wght@400;700&family=Playfair+Display:wght@600&family=Inter:wght@400;600&family=IBM+Plex+Sans:wght@400;600&family=Libre+Franklin:wght@400;600&family=Source+Sans+3:wght@400;600&display=swap';
    document.head.appendChild(l);
  } catch (e) {}

  /* Headings: the three original fonts keep their keys, so saved styles still work; four more are added. */
  var KIND = { serif: 'Serif', sans: 'Geometric sans', classic: 'Serif · on every computer' };
  RF.FONTS.forEach(function (f) { if (!f.kind) f.kind = KIND[f.k] || ''; });
  [
    { k: 'lora', name: 'Lora', css: 'Lora, Georgia, serif', kind: 'Serif · warm' },
    { k: 'playfair', name: 'Playfair Display', css: '"Playfair Display", Georgia, serif', kind: 'Display serif' },
    { k: 'inter', name: 'Inter', css: 'Inter, "Segoe UI", system-ui, sans-serif', kind: 'Sans · neutral' },
    { k: 'plex', name: 'IBM Plex Sans', css: '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif', kind: 'Sans · technical' },
    { k: 'franklin', name: 'Libre Franklin', css: '"Libre Franklin", Arial, sans-serif', kind: 'Sans · classic' }
  ].forEach(function (f) { if (!RF.FONTS.some(function (x) { return x.k === f.k; })) RF.FONTS.push(f); });

  /* Body text: chosen for long reading and for tables of figures. */
  RF.BFONTS = [
    { k: 'serif', name: 'Source Serif', css: '"Source Serif 4", Georgia, serif', kind: 'Serif' },
    { k: 'lora', name: 'Lora', css: 'Lora, Georgia, serif', kind: 'Serif · warm' },
    { k: 'merri', name: 'Merriweather', css: 'Merriweather, Georgia, serif', kind: 'Serif · sturdy' },
    { k: 'classic', name: 'Georgia', css: 'Georgia, "Times New Roman", serif', kind: 'Serif · on every computer' },
    { k: 'inter', name: 'Inter', css: 'Inter, "Segoe UI", system-ui, sans-serif', kind: 'Sans · neutral' },
    { k: 'plex', name: 'IBM Plex Sans', css: '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif', kind: 'Sans · technical' },
    { k: 'ssans', name: 'Source Sans', css: '"Source Sans 3", "Segoe UI", system-ui, sans-serif', kind: 'Sans · compact' },
    { k: 'arial', name: 'Arial', css: 'Arial, Helvetica, sans-serif', kind: 'Sans · on every computer' }
  ];
  RF.FPAIRS = [
    { k: 'classic', name: 'Classic', h: 'serif', b: 'serif' },
    { k: 'editorial', name: 'Editorial', h: 'playfair', b: 'lora' },
    { k: 'modern', name: 'Modern', h: 'inter', b: 'inter' },
    { k: 'corporate', name: 'Corporate', h: 'plex', b: 'plex' },
    { k: 'contrast', name: 'Serif and sans', h: 'serif', b: 'ssans' }
  ];
  RF.bfontOf = function (s) { return RF.pickOf(RF.BFONTS, (s || RF.style()).bfont || 'inter'); };
  RF.fontLabel = function (s) { s = s || RF.style(); return RF.pickOf(RF.FONTS, s.font).name + ' / ' + RF.bfontOf(s).name; };

  /* Every statement surface reads --rs-bf for body text and tables, next to --rs-hf for headings */
  var vars0 = RF.vars;
  /* Sizes and colours (reportStyle: hsize pt, bsize pt, c = { a, b, text, chart, th }).
     --rs-hs / --rs-bs scale heading and body text against the defaults (28 pt and 11 pt); --rs-a headings and cover, --rs-b accents,
     --rs-text body text, --rs-chart charts, --rs-th table headers. A colour that was not changed follows the chosen theme. */
  RF.DEF_HS = 28; RF.DEF_BS = 11; RF.DEF_TEXT = '#1c2a23';
  RF.colours = function (s) {
    s = s || RF.style(); var c = s.c || {}, p = RF.pickOf(RF.PALS, s.pal), a = c.a || p.a;
    return { a: a, b: c.b || p.b, text: c.text || RF.DEF_TEXT, chart: c.chart || a, th: c.th || a };
  };
  RF.vars = function (s) {
    s = s || RF.style(); var k = RF.colours(s);
    return vars0(s) + '--rs-bf:' + RF.bfontOf(s).css.replace(/"/g, '&quot;') + ';--rs-a:' + k.a + ';--rs-b:' + k.b + ';--rs-text:' + k.text + ';--rs-chart:' + k.chart + ';--rs-th:' + k.th +
      ';--rs-hs:' + ((s.hsize || RF.DEF_HS) / RF.DEF_HS).toFixed(3) + ';--rs-bs:' + ((s.bsize || RF.DEF_BS) / RF.DEF_BS).toFixed(3) + ';';
  };

  /* Fonts uploaded by the preparer (woff2, woff, ttf, otf): saved in the style as data URLs, registered here on every report page */
  RF.customFonts = function () { return (RF.style().customFonts || []); };
  function registerFonts() {
    var list = RF.customFonts(), st = document.getElementById('rs-custom-fonts');
    if (!st) { st = document.createElement('style'); st.id = 'rs-custom-fonts'; document.head.appendChild(st); }
    st.textContent = list.map(function (f) { return '@font-face{font-family:"' + f.name.replace(/"/g, '') + '";src:url(' + f.src + ');font-display:swap}'; }).join(' ');
    list.forEach(function (f) {
      var css = '"' + f.name.replace(/"/g, '') + '", system-ui, sans-serif';
      [RF.FONTS, RF.BFONTS].forEach(function (arr) { if (!arr.some(function (x) { return x.k === f.k; })) arr.push({ k: f.k, name: f.name, css: css, kind: 'Uploaded by you', custom: true }); });
    });
  }
  RF.addCustomFont = function (name, src) {
    var list = RF.customFonts().slice(), k = 'cf' + Date.now().toString(36);
    list.push({ k: k, name: name, src: src });
    RF.setStyle({ customFonts: list }); registerFonts(); return k;
  };
  RF.removeCustomFont = function (k) {
    var s = RF.style(), patch = { customFonts: RF.customFonts().filter(function (f) { return f.k !== k; }) };
    if (s.font === k) patch.font = 'sans'; if (s.bfont === k) patch.bfont = 'inter';
    RF.setStyle(patch);
    [RF.FONTS, RF.BFONTS].forEach(function (arr) { var i = arr.findIndex(function (x) { return x.k === k; }); if (i >= 0) arr.splice(i, 1); });
    registerFonts();
  };
  registerFonts();
})();
