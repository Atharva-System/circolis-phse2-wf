/* Presentation only: keep the existing reporting data and actions. */
(function () {
  'use strict';
  function init() {
    var page = document.body.getAttribute('data-page');
    if (['company', 'dma', 'scope', 'collect', 'report'].indexOf(page) < 0 || /[?&]view=org\b/.test(location.search)) return;
    document.body.classList.add('reporting-simple');
    var descriptions = {
      company: 'Choose which entities to include, set deadlines, and assign your reporting team.',
      dma: 'Assess your impacts, risks and opportunities to decide which topics to report.',
      scope: 'Confirm the disclosures to report and assign a preparer and approver to each.',
      collect: 'Complete your data requests, check the answers, and send them for approval.',
      report: 'Build your report from approved data, review the chapters, and export the final version.'
    };
    var sub = document.querySelector('.page-head p.sub');
    if (sub) sub.textContent = descriptions[page];
    if (page === 'company') {
      function fold(id, label) {
        var content = document.getElementById(id);
        if (!content || content.parentElement.classList.contains('setup-extra')) return;
        var detail = document.createElement('details'); detail.className = 'setup-extra';
        detail.setAttribute('data-setup-extra', id);
        var summary = document.createElement('summary'); summary.textContent = label;
        detail.appendChild(summary); content.before(detail); detail.appendChild(content);
      }
      fold('perm-sec', 'Reference: access levels and permissions');
      fold('review-box', 'Periodic access review');
      fold('plan-tl', 'View the reporting timeline');
      fold('plan-rules', 'How deadlines and reminders work');
      fold('copy-card', 'Reuse last year’s setup');
      // Keep longer team lists short, including after an edit rebuilds a list.
      function paginate(id, selector, size, label) {
        var host = document.getElementById(id); if (!host) return;
        var index = 0, rows = [], pager = document.createElement('nav');
        pager.className = 'setup-pager'; pager.setAttribute('aria-label', label + ' pages');
        var table = host.closest('.tbl-wrap'); (table || host).after(pager);
        function draw() {
          rows = Array.prototype.slice.call(host.querySelectorAll(selector));
          var total = Math.max(1, Math.ceil(rows.length / size)); index = Math.min(index, total - 1);
          rows.forEach(function (row, i) { row.toggleAttribute('data-setup-paged-hidden', Math.floor(i / size) !== index); });
          pager.hidden = total <= 1;
          pager.innerHTML = '<span aria-live="polite">' + label + ' ' + (index * size + 1) + '–' + Math.min((index + 1) * size, rows.length) + ' of ' + rows.length + '</span><button class="btn sm" type="button" data-page-back' + (!index ? ' disabled' : '') + '>Previous</button><button class="btn sm" type="button" data-page-next' + (index === total - 1 ? ' disabled' : '') + '>Next</button>';
        }
        pager.addEventListener('click', function (event) {
          var button = event.target.closest('button'); if (!button || button.disabled) return;
          index += button.hasAttribute('data-page-next') ? 1 : -1; draw();
        });
        document.addEventListener('click', function (event) {
          var row = event.target.closest(selector);
          if (row && host.contains(row) && row.hasAttribute('data-setup-paged-hidden')) { index = Math.floor(rows.indexOf(row) / size); draw(); }
        }, true);
        draw(); new MutationObserver(draw).observe(host, { childList: true });
      }
      paginate('roles-body', 'tr', 6, 'People');
      paginate('bk-body', 'tr', 6, 'People');
      paginate('resp-grid', '.sec-card', 4, 'Milestones');
      function revealReference() {
        var targetIds = { permissions: 'perm-sec', who: 'perm-sec', 'role-card': 'role-card', 'acc-card': 'acc-card' };
        var target = document.getElementById(targetIds[location.hash.slice(1)] || '');
        var detail = target && target.closest('details'); if (detail) detail.open = true;
      }
      revealReference(); window.addEventListener('hashchange', revealReference);
    }
    var head = document.querySelector('.page-head');
    function overview() {
      var figs = document.getElementById('b-figs');
      if (!head || !figs || !figs.children.length || figs.closest('.reporting-overview')) return;
      var box = head.querySelector('.reporting-overview');
      if (!box) {
        box = document.createElement('details');
        box.className = 'reporting-overview';
        var label = document.createElement('summary');
        label.textContent = 'Reporting overview';
        box.appendChild(label);
        head.appendChild(box);
        box.addEventListener('toggle', function () { window.dispatchEvent(new Event('resize')); });
      }
      box.appendChild(figs);
    }
    overview();
    if (head) new MutationObserver(overview).observe(head, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
