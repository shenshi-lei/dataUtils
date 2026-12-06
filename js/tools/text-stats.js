/* =========================================================
 * 工具：文本统计
 * 字符、行、段落、单词、字节、阅读时长与字符频率。纯本地。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g;
  var WORD_RE = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;
  var LETTER_RE = /[A-Za-z]/g;
  var DIGIT_RE = /[0-9]/g;
  var SPACE_RE = /\s/g;
  var PUNCT_RE = /[!-/:-@\[-`{-~，。！？；：、“”‘’（）《》【】〈〉…—·～]/g;

  function codePoints(text) {
    return Array.from ? Array.from(text) : text.split('');
  }
  function countMatches(text, re) {
    var m = text.match(re);
    return m ? m.length : 0;
  }
  function visibleChar(ch) {
    if (ch === ' ') return '空格';
    if (ch === '\t') return '制表符';
    if (ch === '\n') return '换行';
    if (ch === '\r') return '回车';
    if (ch === '\u00a0') return '不换行空格';
    return ch;
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-type',
      title: '文本统计',
      desc: '统计字符、行、段落、单词、UTF-8 字节、阅读时长与字符频率。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    var whitespaceBox = ui.checkbox('字符频率包含空白', { checked: false });
    options.appendChild(whitespaceBox.label);
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      input.value = '开发工具箱是一个纯前端、离线可用的开发者工具集。\n\n它包含 JSON 格式化、Base64 编码、哈希计算、SQL 美化和时间戳转换。\nAll data stays in your browser. Nothing is uploaded.';
      render();
    } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      input.value = ''; render();
    } }));
    actions.appendChild(ui.copyButton(function () { return summaryText(); }, '复制统计'));
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('输入', { actions: [ui.copyButton(function () { return input.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.textarea('粘贴或输入要统计的文本…', { label: '文本输入' });
    input.classList.add('is-mono-big');
    leftBody.appendChild(input);
    leftBody.appendChild(ui.note('统计在本地实时完成，文本不会离开浏览器。', 'info', 'i-lock'));
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('统计结果'));
    var rightBody = ui.el('div', 't-col-body');
    var summary = ui.el('div', 't-stats');
    rightBody.appendChild(summary);
    var rows = ui.el('div', 't-rows');
    rightBody.appendChild(rows);
    var freqTitle = ui.el('p', 't-label', '字符频率（前 12）');
    rightBody.appendChild(freqTitle);
    var freqRows = ui.el('div', 't-rows');
    rightBody.appendChild(freqRows);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    function addRow(host, key, value) {
      var row = ui.el('div', 't-row');
      row.appendChild(ui.el('div', 't-row-key', key));
      row.appendChild(ui.el('div', 't-row-val', String(value)));
      host.appendChild(row);
    }
    function addStat(label, value) {
      var span = ui.el('span', 't-stat');
      span.appendChild(document.createTextNode(label + ' '));
      span.appendChild(ui.el('b', '', String(value)));
      summary.appendChild(span);
    }
    function summaryText() {
      var lines = [];
      rows.querySelectorAll('.t-row').forEach(function (row) {
        var k = row.querySelector('.t-row-key');
        var v = row.querySelector('.t-row-val');
        if (k && v) lines.push(k.textContent + ': ' + v.textContent);
      });
      return lines.join('\n');
    }

    function render() {
      summary.textContent = '';
      rows.textContent = '';
      freqRows.textContent = '';

      var text = input.value;
      if (!text) {
        addStat('字符', 0);
        addStat('行', 0);
        addStat('字节', 0);
        return;
      }

      var points = codePoints(text);
      var chars = points.length;
      var cjk = countMatches(text, CJK_RE);
      var words = countMatches(text, WORD_RE);
      var letters = countMatches(text, LETTER_RE);
      var digits = countMatches(text, DIGIT_RE);
      var spaces = countMatches(text, SPACE_RE);
      var punct = countMatches(text, PUNCT_RE);
      var lines = text.split(/\r\n|\r|\n/);
      var nonEmptyLines = lines.filter(function (line) { return line.trim() !== ''; }).length;
      var paragraphs = text.split(/(?:\r\n|\r|\n)\s*(?:\r\n|\r|\n)+/).filter(function (p) { return p.trim() !== ''; }).length;
      var utf8 = new TextEncoder().encode(text).length;
      var utf16 = text.length * 2;
      var longest = 0;
      lines.forEach(function (line) { if (line.length > longest) longest = line.length; });
      var totalUnits = words + cjk;
      var minutes = totalUnits ? Math.max(1, Math.ceil(totalUnits / 300)) : 0;

      addStat('字符', chars);
      addStat('字数', totalUnits);
      addStat('行', lines.length);
      addStat('UTF-8', ui.formatBytes(utf8));
      addStat('阅读', minutes ? ('约 ' + minutes + ' 分钟') : '0 分钟');

      addRow(rows, '字符数（含空白）', chars);
      addRow(rows, '字符数（不含空白）', chars - spaces);
      addRow(rows, 'UTF-16 码元', text.length);
      addRow(rows, '汉字 / 中日韩字符', cjk);
      addRow(rows, '英文字母', letters);
      addRow(rows, '英文单词', words);
      addRow(rows, '数字', digits);
      addRow(rows, '标点符号', punct);
      addRow(rows, '空白字符', spaces);
      addRow(rows, '总行数', lines.length);
      addRow(rows, '非空行数', nonEmptyLines);
      addRow(rows, '段落数', paragraphs);
      addRow(rows, '最长行', longest + ' 字符');
      addRow(rows, '平均行长', (lines.length ? (chars - lines.length + 1) / lines.length : 0).toFixed(1) + ' 字符');
      addRow(rows, 'UTF-8 字节', utf8 + ' B（' + ui.formatBytes(utf8) + '）');
      addRow(rows, 'UTF-16 字节', utf16 + ' B（' + ui.formatBytes(utf16) + '）');
      addRow(rows, '阅读时长', minutes + ' 分钟（按每分钟 300 字估算）');

      var freq = Object.create(null);
      points.forEach(function (ch) {
        if (!whitespaceBox.input.checked && /\s/.test(ch)) return;
        freq[ch] = (freq[ch] || 0) + 1;
      });
      var list = Object.keys(freq).map(function (ch) {
        return { ch: ch, count: freq[ch] };
      }).sort(function (a, b) {
        if (b.count !== a.count) return b.count - a.count;
        return a.ch.codePointAt(0) - b.ch.codePointAt(0);
      }).slice(0, 12);

      if (!list.length) {
        freqTitle.textContent = '字符频率（无可见字符）';
        return;
      }
      freqTitle.textContent = '字符频率（前 ' + list.length + '）';
      list.forEach(function (item) {
        var pct = (item.count / chars * 100).toFixed(1);
        addRow(freqRows, visibleChar(item.ch), item.count + ' 次 · ' + pct + '%');
      });
    }

    whitespaceBox.input.addEventListener('change', render);
    input.addEventListener('input', ui.debounce(render, 160));

    return {
      root: root,
      run: render,
      focus: function () { input.focus(); },
      find: function () { input.focus(); input.select(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'text-stats',
    group: '文本',
    title: '文本统计',
    desc: '字符、行、段落、单词、字节、阅读时长与字符频率',
    icon: 'i-type',
    keywords: ['stats', 'count', 'word', 'char', '统计', '字数', '行数', '字符频率'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '重新统计' },
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
