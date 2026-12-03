/* =========================================================
 * 工具：JSON <> CSV
 * JSON 数组与 CSV/TSV 互转。本地解析，适合常见扁平数据。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  function flatten(obj, prefix, out) {
    out = out || {};
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      Object.keys(obj).forEach(function (k) {
        var key = prefix ? prefix + '.' + k : k;
        flatten(obj[k], key, out);
      });
      return out;
    }
    out[prefix || 'value'] = obj;
    return out;
  }

  function csvEscape(value, delim) {
    var s = value === null || value === undefined ? '' : String(value);
    var mustQuote = s.indexOf('"') !== -1 || s.indexOf('\n') !== -1 || s.indexOf('\r') !== -1 || s.indexOf(delim) !== -1;
    if (mustQuote) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function parseCsv(text, delim) {
    var rows = [];
    var row = [];
    var cell = '';
    var inQuote = false;
    var s = String(text || '').replace(/\r\n?/g, '\n');
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (inQuote) {
        if (ch === '"') {
          if (s[i + 1] === '"') { cell += '"'; i++; }
          else inQuote = false;
        } else cell += ch;
      } else {
        if (ch === '"') inQuote = true;
        else if (ch === delim) { row.push(cell); cell = ''; }
        else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
        else cell += ch;
      }
    }
    if (inQuote) throw new Error('CSV 引号未闭合');
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    // drop trailing empty line
    if (rows.length && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === '') rows.pop();
    return rows;
  }

  function jsonToCsv(jsonText, delim) {
    var data = JSON.parse(jsonText);
    if (!Array.isArray(data)) throw new Error('JSON 必须是数组（每个元素对应一行）');
    var flatRows = data.map(function (item) {
      if (item && typeof item === 'object' && !Array.isArray(item)) return flatten(item);
      return { value: item };
    });
    var headers = [];
    var seen = {};
    flatRows.forEach(function (r) {
      Object.keys(r).forEach(function (k) { if (!seen[k]) { seen[k] = true; headers.push(k); } });
    });
    var lines = [];
    lines.push(headers.map(function (h) { return csvEscape(h, delim); }).join(delim));
    flatRows.forEach(function (r) {
      lines.push(headers.map(function (h) {
        var v = r[h];
        if (v && typeof v === 'object') v = JSON.stringify(v);
        return csvEscape(v, delim);
      }).join(delim));
    });
    return lines.join('\n');
  }

  function csvToJson(csvText, delim, headersOn) {
    var rows = parseCsv(csvText, delim);
    if (!rows.length) return '[]';
    var headers = headersOn ? rows[0] : rows[0].map(function (_, i) { return 'col' + (i + 1); });
    var start = headersOn ? 1 : 0;
    var out = [];
    for (var i = start; i < rows.length; i++) {
      var obj = {};
      for (var j = 0; j < headers.length; j++) obj[headers[j]] = rows[i][j] === undefined ? '' : rows[i][j];
      out.push(obj);
    }
    return JSON.stringify(out, null, 2);
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-code',
      title: 'JSON <> CSV',
      desc: 'JSON 数组与 CSV/TSV 互转。对象会按点号路径扁平化；纯本地处理。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    var modeSeg = ui.segmented([
      { value: 'j2c', label: 'JSON → CSV' },
      { value: 'c2j', label: 'CSV → JSON' }
    ], { value: 'j2c', ariaLabel: '方向', onChange: run });
    options.appendChild(modeSeg.root);
    var delimSel = ui.el('select', 't-select');
    [[' ,', ','], ['\\t', '\t'], [';', ';'], ['|', '|']].forEach(function (p) {
      var o = ui.el('option', '', p[0] === '\\t' ? 'Tab (TSV)' : p[0]);
      o.value = p[1];
      delimSel.appendChild(o);
    });
    options.appendChild(ui.field('分隔符', delimSel));
    var headerBox = ui.checkbox('首行是表头', { checked: true });
    options.appendChild(headerBox.label);
    toolbar.appendChild(options);
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('交换', { icon: 'i-replace', onClick: function () { var t = inputArea.value; inputArea.value = outputArea.value; outputArea.value = t; modeSeg.value = modeSeg.value === 'j2c' ? 'c2j' : 'j2c'; run(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () { if (modeSeg.value === 'j2c') inputArea.value = '[\n  {"name":"Alice","age":30,"city":"Beijing"},\n  {"name":"Bob","age":25,"city":"Shanghai"}\n]'; else inputArea.value = 'name,age,city\nAlice,30,Beijing\nBob,25,Shanghai'; run(); } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { inputArea.value = ''; outputArea.value = ''; errorBox.textContent = ''; stats.textContent=''; } }));
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: function () { var ext = modeSeg.value === 'j2c' ? 'csv' : 'json'; var blob=new Blob([outputArea.value||''],{type:'text/plain;charset=utf-8'}); var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='data.'+ext; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(a.href);},0); } }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-sparkles'));
    runBtn.appendChild(document.createTextNode('转换'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('输入', { actions: [ui.copyButton(function () { return inputArea.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var inputArea = ui.textarea('', { label: '输入' });
    inputArea.classList.add('is-mono-big');
    leftBody.appendChild(inputArea);
    var errorBox = ui.el('p', 't-error');
    leftBody.appendChild(errorBox);
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('输出', { actions: [ui.copyButton(function () { return outputArea.value; }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var outputArea = ui.textarea('', { readonly: true, label: '输出' });
    outputArea.classList.add('is-mono-big');
    rightBody.appendChild(outputArea);
    var stats = ui.el('div', 't-stats'); rightBody.appendChild(stats);
    var note = ui.el('div', 't-note'); note.appendChild(ui.icon('i-lock')); note.appendChild(ui.el('span','', 'JSON→CSV 支持对象数组并按点号路径扁平化嵌套对象；CSV→JSON 输出对象数组。纯本地处理。'));
    rightBody.appendChild(note);
    right.appendChild(rightBody);

    cols.appendChild(left);
    cols.appendChild(right);
    root.appendChild(cols);

    function run() {
      errorBox.textContent = ''; stats.textContent = '';
      var raw = inputArea.value;
      if (!raw.trim()) { outputArea.value = ''; return; }
      try {
        var delim = delimSel.value;
        if (modeSeg.value === 'j2c') {
          outputArea.value = jsonToCsv(raw, delim);
          try { var arr = JSON.parse(raw); stats.appendChild(ui.el('span','t-stat', (Array.isArray(arr)?arr.length:0) + ' 行')); } catch(e2){}
        } else {
          outputArea.value = csvToJson(raw, delim, headerBox.input.checked);
          try { var arr2 = JSON.parse(outputArea.value); stats.appendChild(ui.el('span','t-stat', (Array.isArray(arr2)?arr2.length:0) + ' 行')); } catch(e3){}
        }
        stats.appendChild(ui.el('span','t-stat', outputArea.value.length + ' 字符'));
      } catch (e) {
        outputArea.value = '';
        errorBox.textContent = e && e.message ? e.message : String(e);
      }
    }

    runBtn.addEventListener('click', run);
    delimSel.addEventListener('change', run);
    headerBox.input.addEventListener('change', run);
    inputArea.addEventListener('input', ui.debounce(run, 250));
    inputArea.value = '[\n  {"name":"Alice","age":30,"city":"Beijing"},\n  {"name":"Bob","age":25,"city":"Shanghai"}\n]';
    run();

    return { root: root, run: run, focus: function () { inputArea.focus(); }, find: function () { inputArea.focus(); return true; } };
  }

  var instance = null;
  TB.register({
    id: 'json-csv',
    group: '数据格式',
    title: 'JSON <> CSV',
    desc: 'JSON 数组与 CSV/TSV 互转，支持扁平化',
    icon: 'i-code',
    keywords: ['json', 'csv', 'tsv', 'excel', '转换'],
    shortcuts: [{ keys: ['Ctrl', 'Enter'], label: '转换' }, { keys: ['Ctrl', 'F'], label: '查找' }],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();