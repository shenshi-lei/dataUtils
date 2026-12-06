/* =========================================================
 * 工具：表格转换
 * CSV / TSV / JSON 转 Markdown、SQL、HTML、JSON 表格。纯本地。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  function escapeHtml(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (ch) {
      if (ch === '&') return '&amp;';
      if (ch === '<') return '&lt;';
      if (ch === '>') return '&gt;';
      if (ch === '"') return '&quot;';
      return '&#39;';
    });
  }

  function parseDelimited(text, delimiter) {
    var rows = [];
    var row = [];
    var field = '';
    var inQuotes = false;
    var i = 0;

    while (i < text.length) {
      var ch = text.charAt(i);
      if (inQuotes) {
        if (ch === '"') {
          if (text.charAt(i + 1) === '"') { field += '"'; i += 2; continue; }
          inQuotes = false; i++; continue;
        }
        field += ch; i++; continue;
      }

      if (ch === '"') { inQuotes = true; i++; continue; }
      if (ch === delimiter) { row.push(field); field = ''; i++; continue; }
      if (ch === '\r') { i++; continue; }
      if (ch === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
        i++;
        continue;
      }
      field += ch;
      i++;
    }

    if (field !== '' || row.length) {
      row.push(field);
      rows.push(row);
    }

    if (inQuotes) throw new Error('CSV 中存在未闭合的引号');
    return rows.filter(function (item) {
      return item.length > 1 || (item.length === 1 && item[0] !== '');
    });
  }

  function detectDelimiter(text) {
    var line = text.split(/\r?\n/, 1)[0] || '';
    var counts = { ',': 0, '\t': 0, ';': 0 };
    var inQuotes = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line.charAt(i);
      if (ch === '"') inQuotes = !inQuotes;
      else if (!inQuotes && counts[ch] !== undefined) counts[ch]++;
    }
    var best = ',';
    Object.keys(counts).forEach(function (key) {
      if (counts[key] > counts[best]) best = key;
    });
    return best;
  }

  function uniqueHeaders(list) {
    var used = Object.create(null);
    return list.map(function (name, index) {
      var base = String(name == null ? '' : name).trim() || ('列' + (index + 1));
      var nameOut = base;
      var n = 2;
      while (used[nameOut]) { nameOut = base + '_' + n; n++; }
      used[nameOut] = true;
      return nameOut;
    });
  }

  function tableFromCsv(text, delimiter, hasHeader) {
    var matrix = parseDelimited(text, delimiter);
    if (!matrix.length) throw new Error('没有解析到表格数据');

    var width = 0;
    matrix.forEach(function (row) { if (row.length > width) width = row.length; });
    if (!width) throw new Error('没有解析到表格数据');

    var headers;
    var body;
    if (hasHeader) {
      headers = uniqueHeaders(matrix[0].concat(new Array(Math.max(0, width - matrix[0].length)).fill('')));
      body = matrix.slice(1);
    } else {
      headers = uniqueHeaders(new Array(width).fill('').map(function (_, index) { return '列' + (index + 1); }));
      body = matrix;
    }

    body = body.map(function (row) {
      var copy = row.slice(0, width);
      while (copy.length < width) copy.push('');
      return copy;
    });

    return { headers: headers, rows: body };
  }

  function tableFromJson(text) {
    var data = JSON.parse(text);
    if (data === null || data === undefined) throw new Error('JSON 为空');

    if (!Array.isArray(data)) data = [data];
    if (!data.length) throw new Error('JSON 数组为空');

    var first = data[0];
    if (Array.isArray(first)) {
      var width = 0;
      data.forEach(function (row) { if (row.length > width) width = row.length; });
      var headers = uniqueHeaders(new Array(width).fill('').map(function (_, index) { return '列' + (index + 1); }));
      return {
        headers: headers,
        rows: data.map(function (row) {
          var copy = row.slice(0, width);
          while (copy.length < width) copy.push('');
          return copy.map(function (value) { return value == null ? '' : String(value); });
        })
      };
    }

    if (typeof first !== 'object') throw new Error('JSON 需要是对象数组');

    var keys = [];
    data.forEach(function (item) {
      if (!item || typeof item !== 'object') return;
      Object.keys(item).forEach(function (key) {
        if (keys.indexOf(key) === -1) keys.push(key);
      });
    });
    if (!keys.length) throw new Error('JSON 对象没有可导出的字段');

    return {
      headers: uniqueHeaders(keys),
      rows: data.map(function (item) {
        return keys.map(function (key) {
          var value = item ? item[key] : '';
          if (value === null || value === undefined) return '';
          if (typeof value === 'object') return JSON.stringify(value);
          return String(value);
        });
      })
    };
  }

  function toMarkdown(table) {
    function cell(value) {
      return String(value).replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
    }
    var lines = [];
    lines.push('| ' + table.headers.map(cell).join(' | ') + ' |');
    lines.push('| ' + table.headers.map(function () { return '---'; }).join(' | ') + ' |');
    table.rows.forEach(function (row) {
      lines.push('| ' + row.map(cell).join(' | ') + ' |');
    });
    return lines.join('\n');
  }

  function sqlValue(value, numbersRaw) {
    var text = String(value == null ? '' : value);
    if (numbersRaw && /^-?\d+(?:\.\d+)?$/.test(text)) return text;
    return "'" + text.replace(/'/g, "''") + "'";
  }

  function toSql(table, tableName, numbersRaw) {
    var name = String(tableName || 'my_table').trim() || 'my_table';
    var cols = table.headers.map(function (header) {
      return '`' + String(header).replace(/`/g, '``') + '`';
    });
    var lines = ['INSERT INTO `' + name.replace(/`/g, '``') + '` (' + cols.join(', ') + ') VALUES'];
    table.rows.forEach(function (row, index) {
      var values = row.map(function (value) { return sqlValue(value, numbersRaw); });
      lines.push('  (' + values.join(', ') + ')' + (index === table.rows.length - 1 ? ';' : ','));
    });
    if (!table.rows.length) lines.push('  -- 没有数据行');
    return lines.join('\n');
  }

  function toHtml(table) {
    var lines = ['<table>', '  <thead>', '    <tr>'];
    table.headers.forEach(function (header) {
      lines.push('      <th>' + escapeHtml(header) + '</th>');
    });
    lines.push('    </tr>', '  </thead>', '  <tbody>');
    table.rows.forEach(function (row) {
      lines.push('    <tr>');
      row.forEach(function (value) {
        lines.push('      <td>' + escapeHtml(value) + '</td>');
      });
      lines.push('    </tr>');
    });
    lines.push('  </tbody>', '</table>');
    return lines.join('\n');
  }

  function toJson(table) {
    var list = table.rows.map(function (row) {
      var item = {};
      table.headers.forEach(function (header, index) { item[header] = row[index]; });
      return item;
    });
    return JSON.stringify(list, null, 2);
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-list',
      title: '表格转换',
      desc: 'CSV / TSV / JSON 转为 Markdown 表格、SQL INSERT、HTML table 或 JSON。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var sourceSeg = ui.segmented([
      { value: 'dsv', label: 'CSV / TSV' },
      { value: 'json', label: 'JSON' }
    ], { value: 'dsv', ariaLabel: '输入格式', onChange: function () { updateVisibility(); run(); } });
    options.appendChild(sourceSeg.root);

    var targetSeg = ui.segmented([
      { value: 'markdown', label: 'Markdown' },
      { value: 'sql', label: 'SQL' },
      { value: 'html', label: 'HTML' },
      { value: 'json', label: 'JSON' }
    ], { value: 'markdown', ariaLabel: '输出格式', onChange: run });
    options.appendChild(targetSeg.root);

    var delimiterSel = ui.el('select', 't-select');
    [['auto', '自动检测'], [',', '逗号 ,'], ['\t', 'Tab'], [';', '分号 ;']].forEach(function (item) {
      var opt = ui.el('option', '', item[1]); opt.value = item[0]; delimiterSel.appendChild(opt);
    });
    var delimiterField = ui.field('分隔符', delimiterSel);
    options.appendChild(delimiterField);

    var headerBox = ui.checkbox('首行是表头', { checked: true });
    options.appendChild(headerBox.label);

    var tableName = ui.el('input', 't-input');
    tableName.type = 'text';
    tableName.value = 'my_table';
    tableName.setAttribute('aria-label', 'SQL 表名');
    var tableField = ui.field('SQL 表名', tableName);
    options.appendChild(tableField);

    var numberBox = ui.checkbox('数字不加引号', { checked: true });
    options.appendChild(numberBox.label);

    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      if (sourceSeg.value === 'json') {
        input.value = '[\n  {"name":"Alice","age":30,"city":"Beijing"},\n  {"name":"Bob","age":25,"city":"Shanghai"}\n]';
      } else {
        input.value = 'name,age,city\nAlice,30,Beijing\nBob,25,"Shanghai, CN"';
      }
      run();
    } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      input.value = ''; output.value = ''; err.textContent = ''; stats.textContent = '';
    } }));
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: download }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-sparkles'));
    runBtn.appendChild(document.createTextNode('转换'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('输入', { actions: [ui.copyButton(function () { return input.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.textarea('粘贴 CSV / TSV 或 JSON 数组…', { label: '表格输入' });
    input.classList.add('is-mono-big');
    leftBody.appendChild(input);
    var err = ui.el('p', 't-error');
    leftBody.appendChild(err);
    leftBody.appendChild(ui.note('CSV 支持引号包裹、字段内逗号与换行；JSON 支持对象数组或二维数组。', 'info', 'i-lock'));
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('输出', { actions: [ui.copyButton(function () { return output.value; }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var output = ui.textarea('', { readonly: true, label: '转换结果' });
    output.classList.add('is-mono-big');
    rightBody.appendChild(output);
    var stats = ui.el('div', 't-stats');
    rightBody.appendChild(stats);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    function updateVisibility() {
      var isSql = targetSeg.value === 'sql';
      var isDsv = sourceSeg.value === 'dsv';
      delimiterField.hidden = !isDsv;
      headerBox.label.hidden = !isDsv;
      tableField.hidden = !isSql;
      numberBox.label.hidden = !isSql;
    }

    function download() {
      if (!output.value) { ui.toast('没有可下载的内容'); return; }
      var ext = { markdown: 'md', sql: 'sql', html: 'html', json: 'json' }[targetSeg.value] || 'txt';
      ui.downloadText('table.' + ext, output.value, 'text/plain;charset=utf-8');
    }

    function run() {
      err.textContent = '';
      stats.textContent = '';
      updateVisibility();

      var raw = input.value;
      if (!raw.trim()) { output.value = ''; return; }

      try {
        var table;
        if (sourceSeg.value === 'json') {
          table = tableFromJson(raw);
        } else {
          var delimiter = delimiterSel.value === 'auto' ? detectDelimiter(raw) : delimiterSel.value;
          table = tableFromCsv(raw, delimiter, headerBox.input.checked);
          var delimiterName = delimiter === '\t' ? 'Tab' : delimiter;
          stats.appendChild(ui.el('span', 't-stat', '分隔符 ' + delimiterName));
        }

        stats.appendChild(ui.el('span', 't-stat', table.rows.length + ' 行'));
        stats.appendChild(ui.el('span', 't-stat', table.headers.length + ' 列'));

        if (targetSeg.value === 'markdown') output.value = toMarkdown(table);
        else if (targetSeg.value === 'sql') output.value = toSql(table, tableName.value, numberBox.input.checked);
        else if (targetSeg.value === 'html') output.value = toHtml(table);
        else output.value = toJson(table);
      } catch (e) {
        output.value = '';
        err.textContent = e && e.message ? e.message : String(e);
      }
    }

    runBtn.addEventListener('click', run);
    [sourceSeg.root, targetSeg.root].forEach(function (node) { node.addEventListener('change', run); });
    delimiterSel.addEventListener('change', run);
    headerBox.input.addEventListener('change', run);
    numberBox.input.addEventListener('change', run);
    tableName.addEventListener('input', ui.debounce(run, 250));
    input.addEventListener('input', ui.debounce(run, 220));

    input.value = 'name,age,city\nAlice,30,Beijing\nBob,25,"Shanghai, CN"';
    updateVisibility();
    run();

    return {
      root: root,
      run: run,
      focus: function () { input.focus(); },
      find: function () { input.focus(); input.select(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'table-convert',
    group: '数据格式',
    title: '表格转换',
    desc: 'CSV / TSV / JSON 转 Markdown、SQL INSERT、HTML、JSON',
    icon: 'i-list',
    keywords: ['csv', 'tsv', 'markdown', 'sql', 'html', 'table', '表格', '转换', 'insert'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '转换' },
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
