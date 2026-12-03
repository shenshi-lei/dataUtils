/* =========================================================
 * 工具：CSV 查看器
 * 解析 CSV/TSV 文本为表格预览，支持分隔符选择。本地处理。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  function parseCsv(text, delim) {
    var rows = [];
    var row = [];
    var cell = '';
    var inQuote = false;
    var s = String(text || '').replace(/\r\n?/g, '\n');
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (inQuote) {
        if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else inQuote = false; }
        else cell += ch;
      } else {
        if (ch === '"') inQuote = true;
        else if (ch === delim) { row.push(cell); cell = ''; }
        else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
        else cell += ch;
      }
    }
    if (inQuote) throw new Error('CSV 引号未闭合');
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    if (rows.length && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === '') rows.pop();
    return rows;
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-list', title: 'CSV 查看器', desc: '本地解析 CSV/TSV 并以表格预览，支持分隔符、表头、搜索过滤和行数限制。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    var delimSel = ui.el('select', 't-select');
    [['逗号 ,', ','], ['Tab', '\t'], ['分号 ;', ';'], ['竖线 |', '|']].forEach(function (p) {
      var o = ui.el('option', '', p[0]); o.value = p[1]; delimSel.appendChild(o);
    });
    options.appendChild(ui.field('分隔符', delimSel));
    var headerBox = ui.checkbox('首行表头', { checked: true });
    options.appendChild(headerBox.label);
    var filterInput = ui.el('input', 't-input');
    filterInput.type = 'search'; filterInput.placeholder = '过滤表格内容'; filterInput.style.width = '180px';
    options.appendChild(ui.field('过滤', filterInput));
    toolbar.appendChild(options);
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () { inputArea.value = 'name,age,city,role\nAlice,30,Beijing,Dev\nBob,25,Shanghai,QA\nCarol,28,Shenzhen,PM\nDave,35,Beijing,Dev'; render(); } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { inputArea.value = ''; filterInput.value = ''; render(); } }));
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var inputCol = ui.el('section', 't-col');
    inputCol.style.flex = 'none'; inputCol.style.minHeight = '180px';
    inputCol.appendChild(ui.colHead('CSV 输入', { actions: [ui.copyButton(function () { return inputArea.value; }, '复制')] }));
    var inputBody = ui.el('div', 't-col-body');
    var inputArea = ui.textarea('粘贴 CSV/TSV 内容…', { label: 'CSV 输入' }); inputArea.setAttribute('aria-label','CSV 输入');
    inputArea.style.minHeight = '140px'; inputArea.style.flex = 'none';
    inputBody.appendChild(inputArea);
    var err = ui.el('p', 't-error'); inputBody.appendChild(err);
    inputCol.appendChild(inputBody);
    root.appendChild(inputCol);

    var outCol = ui.el('section', 't-col');
    outCol.style.minHeight = '220px';
    outCol.appendChild(ui.colHead('表格预览', { badge: '—', actions: [ui.copyButton(function(){ return lastCsv || ''; }, '复制 CSV')] }));
    var badge = outCol.querySelector('.badge');
    var outBody = ui.el('div', 't-col-body');
    outBody.style.padding = '0';
    var statsBar = ui.el('div', 't-stats');
    statsBar.style.margin = '10px 14px 0';
    var tableWrap = ui.el('div', 't-scroll');
    tableWrap.style.padding = '0';
    outBody.appendChild(statsBar);
    outBody.appendChild(tableWrap);
    outCol.appendChild(outBody);
    root.appendChild(outCol);
    var lastCsv = '';

    function render() {
      err.textContent = ''; tableWrap.textContent = ''; badge.textContent = '—'; statsBar.textContent = '';
      lastCsv = inputArea.value || '';
      var raw = inputArea.value;
      if (!raw.trim()) { tableWrap.appendChild(ui.empty('粘贴 CSV 数据后预览', 'i-list')); return; }
      var rows;
      try { rows = parseCsv(raw, delimSel.value); }
      catch (e) { err.textContent = e.message || String(e); return; }
      var limit = 500;
      var total = rows.length;
      var shown = rows.slice(0, limit);
      var hasHeader = headerBox.input.checked;
      var headers = hasHeader ? shown[0] : shown[0].map(function (_, i) { return '列 ' + (i + 1); });
      var bodyRows = hasHeader ? shown.slice(1) : shown;
      var q = filterInput.value.trim().toLowerCase();
      var filtered = q ? bodyRows.filter(function (r) { return r.some(function (c) { return String(c == null ? '' : c).toLowerCase().indexOf(q) !== -1; }); }) : bodyRows;
      badge.textContent = filtered.length + (q ? '/' + bodyRows.length : '') + ' 行 / ' + headers.length + ' 列';
      [['显示行', filtered.length], ['原始行', bodyRows.length], ['列数', headers.length], ['过滤', q ? '开启' : '关闭']].forEach(function(p){
        var s=ui.el('span','t-stat'); s.appendChild(document.createTextNode(p[0]+' ')); s.appendChild(ui.el('b','', String(p[1]))); statsBar.appendChild(s);
      });

      var table = document.createElement('table');
      table.className = 'csv-table';
      var thead = document.createElement('thead');
      var hr = document.createElement('tr');
      headers.forEach(function (h) { var th = document.createElement('th'); th.textContent = h; hr.appendChild(th); });
      thead.appendChild(hr); table.appendChild(thead);
      var tbody = document.createElement('tbody');
      filtered.forEach(function (r) {
        var tr = document.createElement('tr');
        for (var i = 0; i < headers.length; i++) { var td = document.createElement('td'); td.textContent = r[i] === undefined ? '' : r[i]; td.title = td.textContent; tr.appendChild(td); }
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      tableWrap.appendChild(table);
      if (!filtered.length) tableWrap.appendChild(ui.empty('没有匹配过滤条件的行', 'i-search'));
      if (total > limit) {
        var warn = ui.el('div', 't-note is-warn'); warn.style.margin = '10px';
        warn.appendChild(ui.icon('i-alert'));
        warn.appendChild(ui.el('span', '', '已截断预览前 ' + limit + ' 行（共 ' + total + ' 行）'));
        tableWrap.appendChild(warn);
      }
    }

    delimSel.addEventListener('change', render);
    headerBox.input.addEventListener('change', render);
    filterInput.addEventListener('input', ui.debounce(render, 120));
    inputArea.addEventListener('input', ui.debounce(render, 200));
    render();

    return { root: root, focus: function () { inputArea.focus(); }, find: function () { inputArea.focus(); return true; } };
  }

  var instance = null;
  TB.register({
    id: 'csv-view',
    group: '数据格式',
    title: 'CSV 查看器',
    desc: '本地解析 CSV/TSV 并表格预览',
    icon: 'i-list',
    keywords: ['csv', 'tsv', '表格', '预览'],
    shortcuts: [{ keys: ['Ctrl', 'F'], label: '查找' }],
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();