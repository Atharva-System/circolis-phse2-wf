/* Short task views for the reporting steps after setup. Existing controls own all data edits. */
(function () {
  'use strict';
  function init() {
    var page = document.body.dataset.page;
    if (['dma', 'scope', 'collect', 'report'].indexOf(page) < 0) return;
    document.body.classList.add('reporting-tasks');
    var main = document.querySelector('main.page'), selections = {}, positions = {}, extraState = {};
    function fold(element, label) {
      if (!element || element.closest('.task-extra')) return;
      var details = document.createElement('details'), summary = document.createElement('summary');
      details.className = 'task-extra'; summary.textContent = label; details.open = !!extraState[label];
      details.addEventListener('toggle', function () { extraState[label] = details.open; });
      details.appendChild(summary); element.before(details); details.appendChild(element);
    }
    // Preserve group headers and their assignment controls while showing one group at a time.
    function shortTable(table, groupSelector, key, size) {
      if (!table || table.dataset.shortTask) return;
      table.dataset.shortTask = 'true';
      var body = table.tBodies[0]; if (!body) return;
      var rows = Array.prototype.slice.call(body.rows), groups = [], current;
      rows.forEach(function (row) {
        if (groupSelector && row.matches(groupSelector)) {
          current = { header: row, rows: [], name: row.querySelector('strong') ? row.querySelector('strong').textContent : row.textContent.trim() };
          if (page === 'collect' && row.cells[0]) current.name = row.cells[0].textContent.trim();
          if (row.dataset.std) current.name = row.dataset.std + ' · ' + current.name;
          groups.push(current);
        } else {
          if (!current) { current = { rows: [], name: 'All items' }; groups.push(current); }
          current.rows.push(row);
        }
      });
      if (!groups.length) return;
      var groupIndex = Math.max(0, groups.findIndex(function (g) { return g.name === selections[key]; }));
      var index = positions[key] || 0, toolbar = document.createElement('div'), pager = document.createElement('nav');
      toolbar.className = 'task-list-tools'; pager.className = 'task-list-pager'; pager.setAttribute('aria-label', 'List pages');
      var wrap = table.closest('.tbl-wrap') || table;
      if (groups.length > 1) {
        var label = document.createElement('label'), select = document.createElement('select');
        label.textContent = page === 'scope' ? 'Topic' : 'Disclosure'; select.className = 'select'; select.setAttribute('aria-label', label.textContent);
        groups.forEach(function (g, i) { var option = document.createElement('option'); option.value = i; option.textContent = g.name; select.appendChild(option); });
        select.value = groupIndex; label.appendChild(select); toolbar.appendChild(label); wrap.before(toolbar);
        select.addEventListener('change', function () { groupIndex = Number(select.value); index = 0; draw(); });
      }
      wrap.after(pager);
      function draw() {
        var group = groups[groupIndex], pages = Math.max(1, Math.ceil(group.rows.length / size));
        index = Math.min(index, pages - 1); selections[key] = group.name; positions[key] = index;
        rows.forEach(function (row) { row.setAttribute('data-task-hidden', ''); });
        if (group.header) group.header.removeAttribute('data-task-hidden');
        group.rows.slice(index * size, (index + 1) * size).forEach(function (row) { row.removeAttribute('data-task-hidden'); });
        pager.replaceChildren(); pager.hidden = group.rows.length <= size;
        var count = document.createElement('span'); count.setAttribute('aria-live', 'polite');
        count.textContent = (index * size + 1) + '–' + Math.min((index + 1) * size, group.rows.length) + ' of ' + group.rows.length;
        pager.appendChild(count);
        [-1, 1].forEach(function (delta) {
          var button = document.createElement('button'); button.type = 'button'; button.className = 'btn sm';
          button.textContent = delta < 0 ? 'Previous items' : 'More items'; button.disabled = delta < 0 ? !index : index === pages - 1;
          button.addEventListener('click', function () { index += delta; draw(); }); pager.appendChild(button);
        });
      }
      draw();
    }
    var flowSignature = '';
    function collectionWorkspace() {
      document.querySelectorAll('.cx-list').forEach(function (list) {
        if (list.dataset.taskPicker) return; list.dataset.taskPicker = 'true';
        var rows = Array.prototype.slice.call(list.querySelectorAll('.cx-row'));
        if (!rows.length) return;
        var label = document.createElement('label'), select = document.createElement('select');
        label.className = 'task-disclosure-picker'; label.textContent = 'Working on'; select.className = 'select'; select.setAttribute('aria-label', 'Choose your disclosure or person');
        rows.forEach(function (row, i) { var option = document.createElement('option'); option.value = i; option.textContent = (row.querySelector('.code') ? row.querySelector('.code').textContent + ' · ' : '') + row.querySelector('.cx-t b').textContent; option.selected = row.getAttribute('aria-current') === 'true'; select.appendChild(option); });
        label.appendChild(select); list.before(label); fold(list, 'Search and filter the work list');
        select.addEventListener('change', function () { rows[Number(select.value)].click(); });
      });
      document.querySelectorAll('.cx-pb').forEach(function (body) {
        if (body.dataset.shortTask) return; body.dataset.shortTask = 'true';
        var rows = Array.prototype.slice.call(body.querySelectorAll('.cx-dp')); if (rows.length <= 5) return;
        var index = 0, pager = document.createElement('nav'); pager.className = 'task-list-pager'; pager.setAttribute('aria-label', 'Datapoint pages'); body.after(pager);
        function draw() {
          rows.forEach(function (row, i) { row.toggleAttribute('data-task-hidden', Math.floor(i / 5) !== index); });
          body.querySelectorAll('.cx-sub').forEach(function (heading) {
            var next = heading.nextElementSibling, visible = false;
            while (next && !next.classList.contains('cx-sub')) { if (next.classList.contains('cx-dp') && !next.hasAttribute('data-task-hidden')) visible = true; next = next.nextElementSibling; }
            heading.toggleAttribute('data-task-hidden', !visible);
          });
          pager.replaceChildren(); var count = document.createElement('span'); count.setAttribute('aria-live', 'polite'); count.textContent = (index * 5 + 1) + '–' + Math.min((index + 1) * 5, rows.length) + ' of ' + rows.length + ' datapoints'; pager.appendChild(count);
          [-1, 1].forEach(function (delta) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.textContent = delta < 0 ? 'Previous items' : 'More items'; b.disabled = delta < 0 ? !index : (index + 1) * 5 >= rows.length; b.addEventListener('click', function () { index += delta; draw(); }); pager.appendChild(b); });
        }
        draw();
      });
    }
    function taskNavigation() {
      var rail = document.getElementById(page === 'dma' ? 'wiz' : 'rsteps');
      if (!rail) return;
      var buttons = Array.prototype.slice.call(rail.querySelectorAll('button'));
      var index = buttons.findIndex(function (b) { return b.getAttribute('aria-current') === 'step'; });
      if (index < 0) return;
      var signature = rail.innerHTML; if (flowSignature === signature) return; flowSignature = signature;
      var nav = document.getElementById('task-navigation');
      if (!nav) { nav = document.createElement('nav'); nav.id = 'task-navigation'; nav.setAttribute('aria-label', 'Task navigation'); document.getElementById(page === 'dma' ? 'stage' : 'pane').after(nav); }
      nav.replaceChildren();
      function control(target, label, primary) {
        var targetIndex = buttons.indexOf(target);
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (primary ? ' primary' : ''); b.textContent = label; b.disabled = target.disabled;
        b.addEventListener('click', function () {
          var currentTarget = rail.querySelectorAll('button')[targetIndex]; if (!currentTarget || currentTarget.disabled) return;
          var saveStyle = page === 'report' && currentTarget.dataset.pane === 'gen' && document.getElementById('tp-ok');
          (saveStyle || currentTarget).click(); window.scrollTo({ top: 0, behavior: 'auto' });
        }); nav.appendChild(b);
      }
      if (index) control(buttons[index - 1], 'Back', false); else nav.appendChild(document.createElement('span'));
      var count = document.createElement('span'); count.textContent = (index + 1) + ' of ' + buttons.length; nav.appendChild(count);
      if (index < buttons.length - 1) {
        var copy = buttons[index + 1].cloneNode(true); copy.querySelectorAll('.n, small').forEach(function (x) { x.remove(); });
        control(buttons[index + 1], 'Next: ' + copy.textContent.trim(), true);
      } else if (page === 'dma') {
        var next = document.createElement('a'); next.href = 'scope-b.html'; next.className = 'btn primary'; next.textContent = 'Continue to Disclosures'; nav.appendChild(next);
      } else nav.appendChild(document.createElement('span'));
    }
    function simplify() {
      if (page === 'scope') {
        shortTable(document.querySelector('#board table'), '.dr-grp', 'disclosures', 6);
        fold(document.getElementById('legend'), 'Status guide');
      }
      if (page === 'collect') {
        collectionWorkspace();
        fold(document.querySelector('#by-topic > .rchain'), 'Who handles this data');
        shortTable(document.querySelector('.ad-tbl'), '.ad-dr', 'datapoints', 6);
        fold(document.querySelector('.ad-entry'), 'Try a data-entry example');
        document.querySelectorAll('#by-topic > .card').forEach(function (card) {
          var title = card.querySelector('h2'); if (title && title.textContent === 'Sections') fold(card, 'Section locks and administration');
        });
      }
      if (page === 'dma') {
        document.querySelectorAll('.ap-left > section:not(#ap-sum)').forEach(function (el) { fold(el, el.id === 'ap-whatif' ? 'Check alternative thresholds' : 'See the disclosures unlocked by this assessment'); });
        fold(document.querySelector('#ap-act .tl'), 'Decision history');
        shortTable(document.querySelector('#res-body table'), null, 'dma-results', 8);
        taskNavigation();
      }
      if (page === 'report') {
        var ctl = document.querySelector('.tp-ctl');
        if (ctl && !ctl.querySelector('.task-extra')) {
          var fields = Array.prototype.slice.call(ctl.querySelectorAll(':scope > .tp-g'));
          if (fields.length > 1) { fold(fields[1], 'Customise cover, fonts, colours and logo'); var box = fields[1].parentElement; fields.slice(2).forEach(function (field) { box.appendChild(field); }); }
        }
        document.querySelectorAll('#pane .kan-col').forEach(function (col) { col.classList.toggle('task-empty-column', !col.querySelector('.kan-card')); });
        shortTable(document.querySelector('#tagging table'), null, 'tagging', 8);
        fold(document.querySelector('#pane .hist-l'), 'Recent exports');
        taskNavigation();
      }
    }
    var queued = false;
    new MutationObserver(function () { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; simplify(); }); }).observe(main, { childList: true, subtree: true });
    simplify();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
