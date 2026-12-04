/* Company sign-in (SSO), per tenant workspace (27 Nov 2026).
   One settings component used in two places:
   - the Circolis admin console (Circolis staff set up SSO for any tenant), and
   - Settings › Sign-in and security (the customer's own workspace administrator).
   Sign-in looks up the email domain across all tenants to decide between company sign-in and password + two-step code.
   Sources: CP-11 "SSO for enterprise customers, email and MFA for others"; FR-3.1.3 "SSO-ready (SAML 2.0, OIDC)";
   TR-021 test "SSO and MFA work for all users". Example values only: Kestrel is the fictional demo tenant. */
(function () {
  var UI = window.UI, Store = UI.Store, esc = UI.esc, icon = UI.icon;
  var TENANTS = {
    kestrel: { name: 'Kestrel Insurance Group', users: ['aisha.khan@kestrel-demo.co.uk', 'ben.carter@kestrel-demo.co.uk', 'sarah.collins@kestrel-demo.co.uk'] },
    demo: { name: 'Circolis demo workspace', users: ['sales@circolis-demo.io'] }
  };
  var DEFAULTS = {
    kestrel: {
      on: true, method: 'SAML 2.0',
      saml: { entityId: 'https://sts.kestrel-demo.co.uk/adfs/services/trust', url: 'https://sts.kestrel-demo.co.uk/adfs/ls/', cert: 'Kestrel SSO signing certificate', certExp: '12 Sep 2027' },
      oidc: { issuer: '', clientId: '', secretSet: false },
      domains: [{ d: 'kestrel-demo.co.uk', ok: true, m: 'Optional' }, { d: 'kestrel-europe.ie', ok: true, m: 'Optional' }, { d: 'kestrel-iberia.es', ok: false, m: 'Optional' }, { d: 'kestrel-benelux.nl', ok: false, m: 'Optional' }],
      emergency: 'aisha.khan@kestrel-demo.co.uk', jit: true, role: 'Contributor',
      groups: [['ESG-Approvers', 'Approver'], ['ESG-Data-Preparers', 'Preparer']], session: '8 hours', tested: ''
    },
    demo: {
      on: false, method: 'SAML 2.0',
      saml: { entityId: '', url: '', cert: '', certExp: '' }, oidc: { issuer: '', clientId: '', secretSet: false },
      domains: [{ d: 'circolis-demo.io', ok: true, m: 'Optional' }], emergency: 'sales@circolis-demo.io', jit: false, role: 'Contributor', groups: [], session: '8 hours', tested: ''
    }
  };
  var ROLES = ['Contributor', 'Owner', 'Reviewer', 'Approver', 'Read-only'];
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function get(t) { return Store.get('sso:' + t, null) || clone(DEFAULTS[t]); }
  function save(t, cfg) { Store.set('sso:' + t, cfg); }
  function status(t) {
    var c = get(t);
    if (!c.on) return '<span class="badge">Off · password and two-step code</span>';
    return '<span class="badge ' + (c.tested ? 'ok' : 'warn') + '">' + c.method + (c.tested ? ' · tested ' + esc(c.tested) : ' · not tested yet') + '</span>';
  }
  /* Sign-in: which tenant and rule apply to this email? */
  function find(email) {
    var dom = String(email || '').split('@')[1] || '';
    var out = null;
    Object.keys(TENANTS).forEach(function (t) {
      var c = get(t);
      c.domains.forEach(function (d) { if (d.d.toLowerCase() === dom.toLowerCase()) out = { tenant: t, name: TENANTS[t].name, cfg: c, domain: d, sso: c.on && d.ok, emergency: c.emergency && c.emergency.toLowerCase() === String(email).toLowerCase() }; });
    });
    return out;
  }

  function field(id, label, value, opts) {
    opts = opts || {};
    return '<div class="field"><label for="' + id + '">' + label + '</label><input class="input" id="' + id + '" ' + (opts.type ? 'type="' + opts.type + '" ' : '') + 'value="' + esc(value || '') + '"' + (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : '') + '>' + (opts.hint ? '<span class="muted" style="font-size:12px">' + opts.hint + '</span>' : '') + '</div>';
  }
  function sel(id, list, v) { return '<select class="select" id="' + id + '">' + list.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>'; }

  function render(el, t, opts) {
    var c = get(t), p = 'sso-' + t + '-', who = opts.who || 'Workspace administrator';
    var idp = c.method === 'SAML 2.0'
      ? '<div class="form-grid">' + field(p + 'eid', 'Identity provider ID (entity ID)', c.saml.entityId, { ph: 'https://…' }) + field(p + 'url', 'Sign-in URL', c.saml.url, { ph: 'https://…' }) + '</div>' +
        '<div class="list-item"><span class="ic-box">' + icon('key') + '</span><div class="grow"><strong>' + (c.saml.cert ? esc(c.saml.cert) : 'No signing certificate yet') + '</strong><p>' + (c.saml.certExp ? 'Expires ' + esc(c.saml.certExp) + ' · reminder to the administrators 30 days before' : 'Upload the certificate from the identity provider') + '</p></div>' +
        '<button class="btn sm" type="button" data-sso="cert">' + (c.saml.cert ? 'Replace certificate' : 'Upload certificate') + '</button></div>' +
        '<div class="row"><button class="btn sm ghost" type="button" data-sso="meta">' + icon('download', 'sm') + 'Download Circolis details for your IT team</button></div>'
      : '<div class="form-grid">' + field(p + 'iss', 'Issuer URL', c.oidc.issuer, { ph: 'https://…' }) + field(p + 'cid', 'Client ID', c.oidc.clientId) + '</div>' +
        field(p + 'sec', 'Client secret', '', { type: 'password', ph: c.oidc.secretSet ? 'Saved · enter a new value to replace it' : 'Paste the client secret', hint: 'Kept in AWS Secrets Manager and never shown again.' });
    var doms = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Email domain</th><th>Verification</th><th>Sign-in for this domain</th><th></th></tr></thead><tbody>' +
      c.domains.map(function (d, i) {
        return '<tr><td><strong>' + esc(d.d) + '</strong></td><td>' + (d.ok ? '<span class="badge ok">Verified</span>' : '<span class="badge warn">Waiting for DNS record</span> <button class="btn sm ghost" type="button" data-sso="verify" data-i="' + i + '">Check</button>') + '</td>' +
          '<td>' + sel(p + 'm' + i, ['Optional', 'Required'], d.m) + '</td><td class="n"><button class="btn sm ghost" type="button" data-sso="rmdom" data-i="' + i + '" aria-label="Remove ' + esc(d.d) + '">Remove</button></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="row"><input class="input" id="' + p + 'newdom" placeholder="for example kestrel-nordic.se" style="max-width:280px"><button class="btn sm" type="button" data-sso="adddom">Add domain</button></div>' +
      '<p class="muted" style="font-size:12px">Each domain is verified with a DNS record before it is used. Subsidiaries can keep their own domains. "Required" sends everyone on that domain to company sign-in; "Optional" also allows password and two-step code.</p>';
    var groups = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Directory group</th><th>Circolis role</th><th></th></tr></thead><tbody>' +
      (c.groups.length ? c.groups.map(function (g, i) { return '<tr><td><input class="input" id="' + p + 'g' + i + '" value="' + esc(g[0]) + '"></td><td>' + sel(p + 'gr' + i, ROLES, g[1]) + '</td><td class="n"><button class="btn sm ghost" type="button" data-sso="rmgrp" data-i="' + i + '">Remove</button></td></tr>'; }).join('') : '<tr><td colspan="3" class="muted">No group mapping. New users get the default role.</td></tr>') +
      '</tbody></table></div><div class="row"><button class="btn sm ghost" type="button" data-sso="addgrp">' + icon('plus', 'sm') + 'Map a group</button></div>';
    var users = TENANTS[t].users;
    el.innerHTML =
      '<div class="stack">' +
        '<div class="row between"><label class="switch"><input type="checkbox" id="' + p + 'on"' + (c.on ? ' checked' : '') + '> Company sign-in (SSO) for this workspace</label>' + status(t) + '</div>' +
        (c.on ?
          '<div class="form-grid"><div class="field"><label for="' + p + 'method">Protocol</label>' + sel(p + 'method', ['SAML 2.0', 'OIDC'], c.method) + '</div>' +
            '<div class="field"><label for="' + p + 'session">Session length</label>' + sel(p + 'session', ['8 hours', '12 hours', '24 hours'], c.session) + '</div></div>' +
          '<h3 style="margin:6px 0 0">Identity provider</h3>' + idp +
          '<h3 style="margin:6px 0 0">Email domains</h3>' + doms +
          '<h3 style="margin:6px 0 0">Emergency access</h3>' +
          '<div class="field"><label for="' + p + 'emg">Emergency administrator</label>' + sel(p + 'emg', users, c.emergency) + '<span class="muted" style="font-size:12px">Keeps password and two-step code, so the workspace is never locked out if the identity provider is down.</span></div>' +
          '<h3 style="margin:6px 0 0">New users</h3>' +
          '<label class="switch"><input type="checkbox" id="' + p + 'jit"' + (c.jit ? ' checked' : '') + '> Create a user on their first company sign-in</label>' +
          '<div class="field" style="max-width:320px"><label for="' + p + 'role">Default role</label>' + sel(p + 'role', ROLES, c.role) + '<span class="muted" style="font-size:12px">The lowest role. Access to companies and sections is still given in Users and roles.</span></div>' +
          '<p class="muted" style="font-size:12.5px;margin:4px 0 0">Optional: map directory groups to Circolis roles.</p>' + groups +
          '<div id="' + p + 'test"></div>'
          : '<p class="muted">Everyone in this workspace signs in with work email, password and a two-step code. Switch on company sign-in to connect the customer\'s identity provider (SAML 2.0 or OIDC).</p>') +
        '<div class="row between" style="border-top:1px solid var(--line);padding-top:12px"><span class="muted" style="font-size:12px">' + esc(who) + ' view. Only the workspace administrator or a Circolis administrator can change these settings; every change goes into the audit log.</span>' +
          '<span class="row">' + (c.on ? '<button class="btn" type="button" data-sso="test">Test connection</button>' : '') + '<button class="btn primary" type="button" data-sso="save">Save changes</button></span></div>' +
      '</div>';
    el.setAttribute('data-sso-tenant', t);
    if (!el.getAttribute('data-sso-wired')) {
      el.setAttribute('data-sso-wired', '1');
      el.addEventListener('change', function (e) {
        if (e.target.id === p + 'on' || e.target.id === p + 'method') { var cur = read(el, t); save(t, cur); render(el, t, opts); }
      });
      el.addEventListener('click', function (e) { var b = e.target.closest('[data-sso]'); if (b) act(el, t, opts, b.getAttribute('data-sso'), +b.getAttribute('data-i')); });
    }
  }

  /* Read the form back into a settings object (unsaved fields stay in the form until Save). */
  function read(el, t) {
    var c = get(t), p = 'sso-' + t + '-', q = function (id) { return el.querySelector('#' + p + id); };
    if (q('on')) c.on = q('on').checked;
    if (q('method')) c.method = q('method').value;
    if (q('session')) c.session = q('session').value;
    if (q('eid')) { c.saml.entityId = q('eid').value.trim(); c.saml.url = q('url').value.trim(); }
    if (q('iss')) { c.oidc.issuer = q('iss').value.trim(); c.oidc.clientId = q('cid').value.trim(); if (q('sec').value) c.oidc.secretSet = true; }
    c.domains.forEach(function (d, i) { if (q('m' + i)) d.m = q('m' + i).value; });
    if (q('emg')) c.emergency = q('emg').value;
    if (q('jit')) c.jit = q('jit').checked;
    if (q('role')) c.role = q('role').value;
    c.groups = c.groups.map(function (g, i) { return q('g' + i) ? [q('g' + i).value.trim(), q('gr' + i).value] : g; }).filter(function (g) { return g[0]; });
    return c;
  }

  function act(el, t, opts, what, i) {
    var name = TENANTS[t].name, actor = opts.actor || 'Workspace administrator';
    var c = read(el, t);
    if (what === 'cert') { c.saml.cert = name.split(' ')[0] + ' SSO signing certificate (new)'; c.saml.certExp = '27 Nov 2029'; save(t, c); render(el, t, opts); UI.toast('Certificate uploaded. Expires 27 Nov 2029; a reminder goes out 30 days before.'); return; }
    if (what === 'meta') { UI.toast('Circolis_SSO_details_' + t + '.xml downloaded: Circolis\'s entity ID, sign-in reply URL and certificate for the identity provider (prototype).'); return; }
    if (what === 'verify') { c.domains[i].ok = true; save(t, c); render(el, t, opts); UI.log('Access', 'Verified the email domain ' + c.domains[i].d + ' for company sign-in', name, actor); UI.toast(c.domains[i].d + ' verified: the DNS record was found.'); return; }
    if (what === 'rmdom') { var gone = c.domains.splice(i, 1)[0]; save(t, c); render(el, t, opts); UI.log('Access', 'Removed the email domain ' + gone.d + ' from company sign-in', name, actor); return; }
    if (what === 'adddom') {
      var nd = el.querySelector('#sso-' + t + '-newdom').value.trim().toLowerCase();
      if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(nd)) { UI.toast('Enter a domain such as kestrel-nordic.se.'); return; }
      if (c.domains.some(function (d) { return d.d === nd; })) { UI.toast(nd + ' is already listed.'); return; }
      c.domains.push({ d: nd, ok: false, m: 'Optional' }); save(t, c); render(el, t, opts);
      UI.toast('Add this DNS TXT record to ' + nd + ': circolis-verification=' + t + '-' + nd.length + '7f3a. Then press Check.'); return;
    }
    if (what === 'addgrp') { c.groups.push(['', 'Contributor']); save(t, c); render(el, t, opts); return; }
    if (what === 'rmgrp') { c.groups.splice(i, 1); save(t, c); render(el, t, opts); return; }
    if (what === 'save' || what === 'test') {
      if (c.on) {
        var missing = c.method === 'SAML 2.0' ? (!c.saml.entityId || !c.saml.url || !c.saml.cert) : (!c.oidc.issuer || !c.oidc.clientId || !c.oidc.secretSet);
        if (missing) { UI.toast('Fill in the identity provider details first.'); return; }
        if (!c.domains.some(function (d) { return d.ok; })) { UI.toast('Verify at least one email domain first.'); return; }
        if (c.domains.some(function (d) { return d.m === 'Required'; }) && !c.emergency) { UI.toast('Name an emergency administrator before making SSO required.'); return; }
      }
    }
    if (what === 'save') {
      save(t, c); render(el, t, opts);
      UI.log('Access', 'Changed the company sign-in (SSO) settings of ' + name, c.on ? c.method + ' · ' + c.domains.filter(function (d) { return d.ok; }).map(function (d) { return d.d + ' (' + d.m.toLowerCase() + ')'; }).join(', ') + ' · new users: ' + (c.jit ? c.role : 'invited only') + ' · session ' + c.session : 'Switched off: password and two-step code for everyone', actor);
      UI.toast('Company sign-in settings saved for ' + name + '.'); if (opts.onChange) opts.onChange(); return;
    }
    if (what === 'test') {
      var box = el.querySelector('#sso-' + t + '-test'), steps = ['Sent a test sign-in request to the identity provider', c.method === 'SAML 2.0' ? 'Checked the response signature against the certificate' : 'Checked the token signature and issuer', 'Matched the email domain to a verified domain', 'Mapped the test user to the role ' + c.role], k = 0;
      (function draw() {
        box.innerHTML = '<ol class="run">' + steps.map(function (s, j) { return '<li class="' + (j < k ? 'done' : j === k ? 'doing' : '') + '"><span class="dot">' + (j < k ? icon('check', 'sm') : '') + '</span><div><strong>' + esc(s) + '</strong></div></li>'; }).join('') + '</ol>';
        if (k++ < steps.length) { setTimeout(draw, navigator.webdriver ? 30 : 380); return; }
        c.tested = UI.D.TENANT.today; save(t, c);
        UI.log('Access', 'Tested company sign-in (' + c.method + ') for ' + name, 'Connection works; test user mapped to ' + c.role, actor);
        render(el, t, opts);
        el.querySelector('#sso-' + t + '-test').innerHTML = '<div class="banner ok">' + icon('check') + '<div class="grow"><strong>Connection works</strong><p>The identity provider answered, the signature is valid and the test user was mapped to ' + esc(c.role) + '.</p></div></div>';
        if (opts.onChange) opts.onChange();
      })();
    }
  }

  window.SSO = { TENANTS: TENANTS, get: get, save: save, find: find, status: status, render: render };
})();
