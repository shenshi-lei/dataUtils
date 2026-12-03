/* =========================================================
 * 工具：文本对比 (Diff)
 * 行级 diff，高亮新增/删除/不变行。本地计算，无第三方依赖。
 * 使用简化 Myers/LCS 行 diff，适合常规文本；大文本有限制保护。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var ui = TB.ui;
  var MAX_LINES = 4000;
  var MAX_CELLS = 2000000; // guard LCS table

  function splitLines(text) {
    if (!text) return [];
    // keep lines without trailing \n
    return String(text).replace(/\r\n?/g, '\n').split('\n');
  }

  /* Simple LCS diff on lines. For large inputs, fall back to trivial diff. */
  function diffLines(a, b) {
    var n = a.length;
    var m = b.length;
    if (n === 0 && m === 0) return [];
    if (n * m > MAX_CELLS) {
      // fallback: show all removed then all added
      var out = [];
      for (var i = 0; i < n; i++) out.push({ type: 'del', text: a[i], oldNo: i + 1, newNo: '' });
      for (var j = 0; j < m; j++) out.push({ type: 'add', text: b[j], oldNo: '', newNo: j + 1 });
      out.truncated = true;
      return out;
    }

    // DP table of lengths
    var dp = [];
    for (var i2 = 0; i2 <= n; i2++) {
      var row = new Int32Array(m + 1);
      dp.push(row);
    }
    for (var ii = n - 1; ii >= 0; ii--) {
      for (var jj = m - 1; jj >= 0; jj--) {
        if (a[ii] === b[jj]) dp[ii][jj] = dp[ii + 1][jj + 1] + 1;
        else dp[ii][jj] = dp[ii + 1][jj] >= dp[ii][jj + 1] ? dp[ii + 1][jj] : dp[ii][jj + 1];
      }
    }

    var res = [];
    var x = 0, y = 0;
    while (x < n && y < m) {
      if (a[x] === b[y]) {
        res.push({ type: 'eq', text: a[x], oldNo: x + 1, newNo: y + 1 });
        x++; y++;
      } else if (dp[x + 1][y] >= dp[x][y + 1]) {
        res.push({ type: 'del', text: a[x], oldNo: x + 1, newNo: '' });
        x++;
      } else {
        res.push({ type: 'add', text: b[y], oldNo: '', newNo: y + 1 });
        y++;
      }
    }
    while (x < n) { res.push({ type: 'del', text: a[x], oldNo: x + 1, newNo: '' }); x++; }
    while (y < m) { res.push({ type: 'add', text: b[y], oldNo: '', newNo: y + 1 }); y++; }
    return res;
  }

  function esc(text) {
    return TB.ui.escapeHtml(text);
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-code', title: '文本对比', desc: '按行对比两段文本，标记新增、删除和不变行。纯本地计算，适合配置、代码和文案对比。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    var ignoreWsBox = ui.checkbox('忽略行尾空白', { checked: false });
    var ignoreBlankBox = ui.checkbox('忽略空行变化', { checked: false });
    var ignoreCaseBox = ui.checkbox('忽略大小写', { checked: false });
    options.appendChild(ignoreWsBox.label);
    options.appendChild(ignoreBlankBox.label);
    options.appendChild(ignoreCaseBox.label);
    toolbar.appendChild(options);
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      leftArea.value = '{\n  "name": "dataUtils",\n  "version": "1.0.0",\n  "offline": true\n}';
      rightArea.value = '{\n  "name": "dataUtils",\n  "version": "1.1.0",\n  "offline": true,\n  "tools": ["json", "diff"]\n}';
      run();
    }}));
    actions.appendChild(ui.miniButton('交换', { icon: 'i-replace', onClick: function () { var t = leftArea.value; leftArea.value = rightArea.value; rightArea.value = t; run(); }}));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { leftArea.value = ''; rightArea.value = ''; run(); leftArea.focus(); }}));
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: function () { downloadText('diff.txt', resultPlain()); } }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button'; runBtn.appendChild(ui.icon('i-sparkles')); runBtn.appendChild(document.createTextNode('对比'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var leftCol = ui.el('section', 't-col');
    leftCol.appendChild(ui.colHead('原始文本', { actions: [ui.copyButton(function () { return leftArea.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var leftArea = ui.textarea('粘贴原始文本…', { label: '原始文本' }); leftArea.setAttribute('aria-label','原始文本');
    leftArea.classList.add('is-mono-big');
    leftBody.appendChild(leftArea);
    leftCol.appendChild(leftBody);

    var rightCol = ui.el('section', 't-col');
    rightCol.appendChild(ui.colHead('新文本', { actions: [ui.copyButton(function () { return rightArea.value; }, '复制')] }));
    var rightBody = ui.el('div', 't-col-body');
    var rightArea = ui.textarea('粘贴新文本…', { label: '新文本' });
    rightArea.classList.add('is-mono-big');
    rightBody.appendChild(rightArea);
    rightCol.appendChild(rightBody);

    cols.appendChild(leftCol);
    cols.appendChild(rightCol);
    root.appendChild(cols);

    // Result panel
    var resCol = ui.el('section', 't-col');
    resCol.style.minHeight = '220px';
    resCol.style.flex = 'none';
    resCol.appendChild(ui.colHead('差异结果', {
      badge: '—',
      actions: [ui.copyButton(function () { return resultPlain(); }, '复制结果')]
    }));
    var badge = resCol.querySelector('.badge');
    var resBody = ui.el('div', 't-col-body');
    resBody.style.padding = '0';
    var resScroll = ui.el('div', 't-scroll');
    resScroll.style.padding = '0';
    resScroll.style.gap = '0';
    var warnBox = ui.el('div', 't-note is-warn');
    warnBox.hidden = true;
    warnBox.style.margin = '10px 14px';
    var statsBar = ui.el('div', 't-stats');
    statsBar.style.margin = '10px 14px 0';
    var diffTable = ui.el('div', 'diff-view');
    resScroll.appendChild(warnBox);
    resScroll.appendChild(statsBar);
    resScroll.appendChild(diffTable);
    resBody.appendChild(resScroll);
    resCol.appendChild(resBody);
    root.appendChild(resCol);

    var lastDiff = [];

    function normalizeLine(line) {
      var s = String(line);
      if (ignoreWsBox.input.checked) s = s.replace(/[ \t]+$/, '');
      if (ignoreCaseBox.input.checked) s = s.toLowerCase();
      if (ignoreBlankBox.input.checked && s.trim() === '') return null;
      return s;
    }

    function resultPlain() {
      return lastDiff.map(function (d) {
        var prefix = d.type === 'add' ? '+ ' : d.type === 'del' ? '- ' : '  ';
        return prefix + d.text;
      }).join('\n');
    }

    function downloadText(name, text) {
      var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 0);
    }

    function run() {
      var aRaw = splitLines(leftArea.value);
      var bRaw = splitLines(rightArea.value);
      warnBox.hidden = true;
      warnBox.textContent = '';
      warnBox.className = 't-note is-warn';

      if (aRaw.length > MAX_LINES || bRaw.length > MAX_LINES) {
        warnBox.className = 't-note is-warn';
        warnBox.textContent = '';
        warnBox.appendChild(ui.icon('i-alert'));
        warnBox.appendChild(ui.el('span', '', '文本超过 ' + MAX_LINES + ' 行限制，已截断对比前 ' + MAX_LINES + ' 行。'));
        warnBox.hidden = false;
        aRaw = aRaw.slice(0, MAX_LINES);
        bRaw = bRaw.slice(0, MAX_LINES);
      }

      var a = aRaw.map(normalizeLine);
      var b = bRaw.map(normalizeLine);

      var diff;
      if (ignoreBlankBox.input.checked) {
        var a2 = [], b2 = [], aMap = [], bMap = [];
        for (var i = 0; i < a.length; i++) { if (a[i] !== null) { a2.push(a[i]); aMap.push(i); } }
        for (var j = 0; j < b.length; j++) { if (b[j] !== null) { b2.push(b[j]); bMap.push(j); } }
        var d2 = diffLines(a2, b2);
        diff = d2.map(function (d) {
          if (d.type === 'eq') return { type: 'eq', text: aRaw[aMap[d.oldNo - 1]], oldNo: aMap[d.oldNo - 1] + 1, newNo: bMap[d.newNo - 1] + 1 };
          if (d.type === 'del') return { type: 'del', text: aRaw[aMap[d.oldNo - 1]], oldNo: aMap[d.oldNo - 1] + 1, newNo: '' };
          return { type: 'add', text: bRaw[bMap[d.newNo - 1]], oldNo: '', newNo: bMap[d.newNo - 1] + 1 };
        });
        if (d2.truncated) diff.truncated = true;
      } else {
        // use original text for display but normalized for compare
        var dRaw = diffLines(a, b);
        diff = dRaw.map(function (d) {
          if (d.type === 'eq') return { type: 'eq', text: aRaw[d.oldNo - 1], oldNo: d.oldNo, newNo: d.newNo };
          if (d.type === 'del') return { type: 'del', text: aRaw[d.oldNo - 1], oldNo: d.oldNo, newNo: '' };
          return { type: 'add', text: bRaw[d.newNo - 1], oldNo: '', newNo: d.newNo };
        });
        if (dRaw.truncated) diff.truncated = true;
      }

      if (diff.truncated) {
        warnBox.className = 't-note is-warn';
        warnBox.textContent = '';
        warnBox.appendChild(ui.icon('i-alert'));
        warnBox.appendChild(ui.el('span', '', '文本过大，已使用简化对比模式（可能不够精确）。'));
        warnBox.hidden = false;
      }

      lastDiff = diff;
      var adds = 0, dels = 0, same = 0;
      diff.forEach(function (d) { if (d.type === 'add') adds++; else if (d.type === 'del') dels++; else same++; });
      badge.textContent = '+' + adds + ' / -' + dels + ' / =' + same;
      statsBar.textContent = '';
      statsBar.appendChild(ui.el('span','t-stat','新增 ')).lastChild; 
      statsBar.innerHTML = '';
      [['新增', adds], ['删除', dels], ['不变', same], ['总行', diff.length]].forEach(function (p) {
        var s = ui.el('span', 't-stat'); s.appendChild(document.createTextNode(p[0] + ' ')); s.appendChild(ui.el('b','', String(p[1]))); statsBar.appendChild(s);
      });

      diffTable.textContent = '';
      if (!leftArea.value && !rightArea.value) {
        diffTable.appendChild(ui.empty('输入两段文本后点击“对比”', 'i-code'));
        return;
      }
      if (adds === 0 && dels === 0) {
        var ok = ui.el('div', 't-note is-ok');
        ok.style.margin = '12px 14px';
        ok.appendChild(ui.icon('i-check'));
        ok.appendChild(ui.el('span', '', '两段文本相同（' + same + ' 行）'));
        diffTable.appendChild(ok);
        return;
      }

      var table = document.createElement('table');
      table.className = 'diff-table';
      var tbody = document.createElement('tbody');
      diff.forEach(function (d) {
        var tr = document.createElement('tr');
        tr.className = 'diff-row is-' + d.type;
        var tdOld = document.createElement('td');
        tdOld.className = 'diff-ln';
        tdOld.textContent = d.oldNo === '' ? '' : String(d.oldNo);
        var tdNew = document.createElement('td');
        tdNew.className = 'diff-ln';
        tdNew.textContent = d.newNo === '' ? '' : String(d.newNo);
        var tdSign = document.createElement('td');
        tdSign.className = 'diff-sign';
        tdSign.textContent = d.type === 'add' ? '+' : d.type === 'del' ? '-' : '';
        var tdText = document.createElement('td');
        tdText.className = 'diff-text';
        tdText.textContent = d.text;
        tr.appendChild(tdOld);
        tr.appendChild(tdNew);
        tr.appendChild(tdSign);
        tr.appendChild(tdText);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      diffTable.appendChild(table);
    }

    runBtn.addEventListener('click', run);
    ignoreWsBox.input.addEventListener('change', run);
    ignoreBlankBox.input.addEventListener('change', run);
    var debounced = ui.debounce(run, 350);
    leftArea.addEventListener('input', debounced);
    rightArea.addEventListener('input', debounced);

    leftArea.value = '{\n  "name": "dataUtils",\n  "version": "1.0.0",\n  "offline": true\n}';
    rightArea.value = '{\n  "name": "dataUtils",\n  "version": "1.1.0",\n  "offline": true,\n  "tools": ["json", "diff"]\n}';
    run();

    return {
      root: root,
      run: run,
      focus: function () { leftArea.focus(); },
      find: function () { leftArea.focus(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'diff',
    group: '文本',
    title: '文本对比',
    desc: '按行对比两段文本，高亮新增与删除，适合配置和代码对比',
    icon: 'i-code',
    keywords: ['diff', 'compare', '对比', '比较', '差异'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '重新对比' },
      { keys: ['Ctrl', 'F'], label: '查找' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();