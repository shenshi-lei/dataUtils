/* =========================================================
 * 工具：文本对比 (Diff)
 * 行级 diff，变更直接在左右两个输入框内标记（IDEA 风格）：
 * 左侧删除行红色、右侧新增行绿色，行内变化额外高亮。
 * 纯本地计算，无第三方依赖；使用简化 Myers/LCS 行 diff。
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

  /* 先裁掉相同前缀 / 后缀，只对变化的中段做 LCS，常见场景可省掉绝大部分计算 */
  function diffLines(a, b) {
    var start = 0;
    var aLen = a.length;
    var bLen = b.length;
    while (start < aLen && start < bLen && a[start] === b[start]) start++;

    var endA = aLen;
    var endB = bLen;
    while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
      endA--;
      endB--;
    }

    var core = diffCore(a.slice(start, endA), b.slice(start, endB));
    var res = [];
    var i;

    for (i = 0; i < start; i++) {
      res.push({ type: 'eq', text: a[i], oldNo: i + 1, newNo: i + 1 });
    }
    core.forEach(function (d) {
      if (d.type === 'eq') {
        res.push({ type: 'eq', text: d.text, oldNo: d.oldNo + start, newNo: d.newNo + start });
      } else if (d.type === 'del') {
        res.push({ type: 'del', text: d.text, oldNo: d.oldNo + start, newNo: '' });
      } else {
        res.push({ type: 'add', text: d.text, oldNo: '', newNo: d.newNo + start });
      }
    });
    for (i = 0; endA + i < aLen; i++) {
      res.push({ type: 'eq', text: a[endA + i], oldNo: endA + i + 1, newNo: endB + i + 1 });
    }

    if (core.truncated) res.truncated = true;
    return res;
  }

  /* Simple LCS diff on lines. For large inputs, fall back to trivial diff. */
  function diffCore(a, b) {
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

  /* 行内差异范围：公共前后缀保留，只标出中间变化部分 */
  function changeRange(a, b) {
    var max = Math.min(a.length, b.length, 2000);
    var p = 0;
    while (p < max && a.charAt(p) === b.charAt(p)) p++;
    var tail = Math.min(a.length - p, b.length - p, 2000);
    var s = 0;
    while (s < tail && a.charAt(a.length - 1 - s) === b.charAt(b.length - 1 - s)) s++;
    return { start: p, end: Math.max(p, a.length - s) };
  }

  /* 把线性 diff 汇总成一处处「变动块」，每块带两侧真实行号范围 */
  function computeHunks(diff) {
    var hunks = [];
    var lastOld = 0;
    var lastNew = 0;
    var hunk = null;

    function open() {
      hunk = {
        oldStart: lastOld + 1, oldEnd: lastOld, oldCount: 0,
        newStart: lastNew + 1, newEnd: lastNew, newCount: 0
      };
    }
    function close() {
      if (hunk) { hunks.push(hunk); hunk = null; }
    }

    diff.forEach(function (d) {
      if (d.type === 'eq') {
        close();
        lastOld = d.oldNo;
        lastNew = d.newNo;
        return;
      }
      if (!hunk) open();
      if (d.type === 'del') {
        if (!hunk.oldCount) hunk.oldStart = d.oldNo;
        hunk.oldEnd = d.oldNo;
        hunk.oldCount++;
        lastOld = d.oldNo;
      } else {
        if (!hunk.newCount) hunk.newStart = d.newNo;
        hunk.newEnd = d.newNo;
        hunk.newCount++;
        lastNew = d.newNo;
      }
    });
    close();
    return hunks;
  }

  /**
   * 在 textarea 背后叠一层同排版镜像，用背景色标出变更行。
   * textarea 本身保持原生输入/选区/滚动，只把背景设为透明。
   */
  function createHighlighter(input) {
    var host = input.parentNode;
    var layer = ui.el('div', 'diff-highlight');
    layer.setAttribute('aria-hidden', 'true');
    var inner = ui.el('div', 'diff-highlight-inner');
    layer.appendChild(inner);
    if (input.nextSibling) host.insertBefore(layer, input.nextSibling);
    else host.appendChild(layer);
    input.classList.add('diff-highlight-source');

    function copyStyle() {
      var cs = window.getComputedStyle(input);
      inner.style.fontFamily = cs.fontFamily;
      inner.style.fontSize = cs.fontSize;
      inner.style.fontWeight = cs.fontWeight;
      inner.style.letterSpacing = cs.letterSpacing;
      inner.style.lineHeight = cs.lineHeight;
      inner.style.tabSize = cs.tabSize || '2';
      inner.style.padding = cs.padding;
      inner.style.whiteSpace = 'pre';
      inner.style.width = 'max-content';
      inner.style.minWidth = '100%';

      var hostRect = host.getBoundingClientRect();
      var rect = input.getBoundingClientRect();
      var borderL = parseFloat(cs.borderLeftWidth) || 0;
      var borderT = parseFloat(cs.borderTopWidth) || 0;
      layer.style.left = (rect.left - hostRect.left + borderL) + 'px';
      layer.style.top = (rect.top - hostRect.top + borderT) + 'px';
      layer.style.width = Math.max(0, input.clientWidth) + 'px';
      layer.style.height = Math.max(0, input.clientHeight) + 'px';
    }

    function align() {
      inner.style.transform = 'translate(' + (-input.scrollLeft) + 'px,' + (-input.scrollTop) + 'px)';
    }

    function render(lines) {
      var html = '';
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        var cls = 'diff-hl-line' + (line.type ? ' is-' + line.type : '');
        var text = line.text || '\u00a0';
        var r = line.mark;
        if (r && r.end > r.start) {
          html += '<div class="' + cls + '">' +
            esc(text.slice(0, r.start)) +
            '<mark class="diff-chg">' + esc(text.slice(r.start, r.end)) + '</mark>' +
            esc(text.slice(r.end)) + '</div>';
        } else {
          html += '<div class="' + cls + '">' + esc(text) + '</div>';
        }
      }
      inner.innerHTML = html;
      layer.hidden = !lines.length;
      copyStyle();
      align();
    }

    input.addEventListener('scroll', align);
    input.addEventListener('input', align);
    if (window.ResizeObserver) {
      new window.ResizeObserver(function () { copyStyle(); align(); }).observe(input);
    } else {
      window.addEventListener('resize', function () { copyStyle(); align(); });
    }

    return { render: render };
  }

  /**
   * 在 textarea 内侧叠一层操作按钮：每处变动对应一个箭头，
   * 位置随行号与滚动一起移动，点击就在该处应用/接受变动。
   */
  function createInlineActions(input, side, iconName, title, onClick) {
    var host = input.parentNode;
    var overlay = ui.el('div', 'diff-actions ' + (side === 'old' ? 'is-left' : 'is-right'));
    host.appendChild(overlay);
    var items = [];

    function position() {
      var cs = window.getComputedStyle(input);
      var hostCs = window.getComputedStyle(host);
      var hostRect = host.getBoundingClientRect();
      var rect = input.getBoundingClientRect();
      var hostBorderT = parseFloat(hostCs.borderTopWidth) || 0;
      var inputBorderT = parseFloat(cs.borderTopWidth) || 0;
      var padTop = parseFloat(cs.paddingTop) || 0;
      var lh = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) * 1.4) || 20;
      var size = 18;
      var baseY = rect.top - hostRect.top - hostBorderT + inputBorderT + padTop;
      for (var i = 0; i < items.length; i++) {
        var lineTop = baseY + (items[i].startLine - 1) * lh - input.scrollTop;
        items[i].node.style.top = (lineTop + (lh - size) / 2) + 'px';
      }
    }

    function layout(hunks) {
      overlay.textContent = '';
      items = [];
      hunks.forEach(function (h) {
        var startLine = Math.max(1, side === 'old' ? h.oldStart : h.newStart);
        var btn = ui.el('button', 'diff-hunk-btn');
        btn.type = 'button';
        btn.title = title;
        btn.setAttribute('aria-label', title);
        btn.appendChild(ui.icon(iconName));
        btn.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          onClick(h);
        });
        overlay.appendChild(btn);
        items.push({ node: btn, startLine: startLine });
      });
      position();
    }

    input.addEventListener('scroll', position);
    if (window.ResizeObserver) {
      new window.ResizeObserver(position).observe(input);
    } else {
      window.addEventListener('resize', position);
    }

    return { layout: layout };
  }

  /* 把线性 diff 映射成某一侧逐行的高亮信息 */
  function buildLines(diff, side, raw) {
    var lines = raw.map(function (text) { return { text: text, type: 'eq', mark: null }; });
    var dels = [];
    var adds = [];

    function pairUp() {
      var count = Math.max(dels.length, adds.length);
      for (var i = 0; i < count; i++) {
        var d = dels[i];
        var a = adds[i];
        if (d && side === 'old' && lines[d.oldNo - 1]) {
          lines[d.oldNo - 1].mark = changeRange(d.text, a ? a.text : '');
        }
        if (a && side === 'new' && lines[a.newNo - 1]) {
          lines[a.newNo - 1].mark = changeRange(a.text, d ? d.text : '');
        }
      }
      dels = [];
      adds = [];
    }

    diff.forEach(function (d) {
      if (d.type === 'del') {
        if (side === 'old' && lines[d.oldNo - 1]) lines[d.oldNo - 1].type = 'del';
        dels.push(d);
      } else if (d.type === 'add') {
        if (side === 'new' && lines[d.newNo - 1]) lines[d.newNo - 1].type = 'add';
        adds.push(d);
      } else {
        pairUp();
      }
    });
    pairUp();
    return lines;
  }

  function build() {
    var root = ui.el('section', 't-page t-page-diff scrollhud-skip');
    root.appendChild(ui.head({
      icon: 'i-code',
      title: '文本对比',
      desc: '按行对比两段文本，删除行与新增行直接在两侧输入框中标色，行内变化也会高亮；点击每处变动旁的箭头可逐处应用到另一侧。',
      search: true
    }));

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

    var hunkChip = ui.el('span', 'badge diff-hunk-badge');
    hunkChip.textContent = '0 处变动';
    hunkChip.title = '连续的增删算作一处';
    actions.appendChild(hunkChip);

    var undoGroup = ui.el('div', 'history-group diff-undo-group');
    var undoBtn = ui.miniButton('撤回', {
      icon: 'i-undo',
      title: '撤回上一次应用 (Ctrl+Z)',
      onClick: function () { undoAction(); }
    });
    var redoBtn = ui.miniButton('重做', {
      icon: 'i-redo',
      title: '重做 (Ctrl+Y)',
      onClick: function () { redoAction(); }
    });
    undoBtn.disabled = true;
    redoBtn.disabled = true;
    undoGroup.appendChild(undoBtn);
    undoGroup.appendChild(redoBtn);
    actions.appendChild(undoGroup);

    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      leftArea.value = '{\n  "name": "dataUtils",\n  "version": "1.0.0",\n  "offline": true\n}';
      rightArea.value = '{\n  "name": "dataUtils",\n  "version": "1.1.0",\n  "offline": true,\n  "tools": ["json", "diff"]\n}';
      run();
    }}));
    actions.appendChild(ui.miniButton('交换', { icon: 'i-replace', onClick: function () {
      var t = leftArea.value; leftArea.value = rightArea.value; rightArea.value = t; run();
    }}));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      leftArea.value = ''; rightArea.value = ''; run(); leftArea.focus();
    }}));
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: function () {
      run(); downloadText('diff.txt', resultPlain());
    }}));
    actions.appendChild(ui.copyButton(function () { return resultPlain(); }, '复制结果'));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button'; runBtn.appendChild(ui.icon('i-sparkles')); runBtn.appendChild(document.createTextNode('对比'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var warnBox = ui.el('div', 't-note is-warn');
    warnBox.hidden = true;
    root.appendChild(warnBox);

    /* 只有两个输入框：变更颜色直接画在框内 */
    var cols = ui.el('div', 't-cols');
    var leftCol = ui.el('section', 't-col');
    var leftHead = ui.colHead('原始文本', { badge: '0', actions: [ui.copyButton(function () { return leftArea.value; }, '复制')] });
    var leftBadge = leftHead.querySelector('.badge');
    leftCol.appendChild(leftHead);
    var leftBody = ui.el('div', 't-col-body scrollhud-skip');
    var leftArea = ui.textarea('粘贴原始文本…', { label: '原始文本' });
    leftArea.setAttribute('aria-label', '原始文本');
    leftArea.setAttribute('wrap', 'off');
    leftArea.classList.add('is-mono-big');
    leftBody.appendChild(leftArea);
    leftCol.appendChild(leftBody);

    var rightCol = ui.el('section', 't-col');
    var rightHead = ui.colHead('新文本', { badge: '0', actions: [ui.copyButton(function () { return rightArea.value; }, '复制')] });
    var rightBadge = rightHead.querySelector('.badge');
    rightCol.appendChild(rightHead);
    var rightBody = ui.el('div', 't-col-body scrollhud-skip');
    var rightArea = ui.textarea('粘贴新文本…', { label: '新文本' });
    rightArea.setAttribute('aria-label', '新文本');
    rightArea.setAttribute('wrap', 'off');
    rightArea.classList.add('is-mono-big');
    rightBody.appendChild(rightArea);
    rightCol.appendChild(rightBody);

    cols.appendChild(leftCol);
    cols.appendChild(rightCol);
    root.appendChild(cols);

    var leftHl = createHighlighter(leftArea);
    var rightHl = createHighlighter(rightArea);
    var lastDiff = [];
    var hunks = [];
    var undoStack = [];
    var redoStack = [];

    /* 左侧箭头：把本处原始内容应用到新文本；右侧箭头：接受本处新内容到原始文本 */
    var leftActions = createInlineActions(leftArea, 'old', 'i-chevron-right', '把本处应用到新文本', function (h) {
      applyHunk(h, 'old');
    });
    var rightActions = createInlineActions(rightArea, 'new', 'i-chevron-left', '接受本处（应用到原始文本）', function (h) {
      applyHunk(h, 'new');
    });

    /* 两个输入框同步滚动：以鼠标所在/聚焦的一侧为主动方，避免互相拉扯 */
    var activeScroller = null;
    function markActive(textarea) { activeScroller = textarea; }
    [leftArea, rightArea].forEach(function (area) {
      area.addEventListener('pointerenter', function () { markActive(area); });
      area.addEventListener('focus', function () { markActive(area); });
      area.addEventListener('wheel', function () { markActive(area); }, { passive: true });
    });
    function syncScroll(source, target) {
      if (!activeScroller) activeScroller = source;
      if (source !== activeScroller) return;
      if (target.scrollTop !== source.scrollTop) target.scrollTop = source.scrollTop;
      if (target.scrollLeft !== source.scrollLeft) target.scrollLeft = source.scrollLeft;
    }
    leftArea.addEventListener('scroll', function () { syncScroll(leftArea, rightArea); });
    rightArea.addEventListener('scroll', function () { syncScroll(rightArea, leftArea); });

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
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 0);
    }

    function setWarn(message) {
      warnBox.textContent = '';
      warnBox.className = 't-note is-warn';
      warnBox.hidden = !message;
      if (message) {
        warnBox.appendChild(ui.icon('i-alert'));
        warnBox.appendChild(ui.el('span', '', message));
      }
    }

    function renderHighlight() {
      leftHl.render(buildLines(lastDiff, 'old', splitLines(leftArea.value)));
      rightHl.render(buildLines(lastDiff, 'new', splitLines(rightArea.value)));
    }

    function snapshot() {
      return { left: leftArea.value, right: rightArea.value };
    }

    function updateUndoUi() {
      undoBtn.disabled = !undoStack.length;
      redoBtn.disabled = !redoStack.length;
    }

    function pushUndo() {
      undoStack.push(snapshot());
      if (undoStack.length > 100) undoStack.shift();
      redoStack = [];
      updateUndoUi();
    }

    function restoreSnapshot(snap) {
      leftArea.value = snap.left;
      rightArea.value = snap.right;
      run();
    }

    function undoAction() {
      if (!undoStack.length) return;
      redoStack.push(snapshot());
      restoreSnapshot(undoStack.pop());
      updateUndoUi();
      TB.ui.toast('已撤回');
    }

    function redoAction() {
      if (!redoStack.length) return;
      undoStack.push(snapshot());
      restoreSnapshot(redoStack.pop());
      updateUndoUi();
      TB.ui.toast('已重做');
    }

    function applyHunk(hunk, fromSide) {
      var oldLines = splitLines(leftArea.value);
      var newLines = splitLines(rightArea.value);
      var source = fromSide === 'old' ? oldLines : newLines;
      var srcStart = fromSide === 'old' ? hunk.oldStart : hunk.newStart;
      var srcCount = fromSide === 'old' ? hunk.oldCount : hunk.newCount;
      var replacement = source.slice(srcStart - 1, srcStart - 1 + srcCount);

      pushUndo();
      if (fromSide === 'old') {
        Array.prototype.splice.apply(newLines, [hunk.newStart - 1, hunk.newCount].concat(replacement));
        rightArea.value = newLines.join('\n');
      } else {
        Array.prototype.splice.apply(oldLines, [hunk.oldStart - 1, hunk.oldCount].concat(replacement));
        leftArea.value = oldLines.join('\n');
      }
      run();
      TB.ui.toast(fromSide === 'old' ? '已把本处应用到新文本' : '已接受本处变动');
    }

    function run() {
      var aRaw = splitLines(leftArea.value);
      var bRaw = splitLines(rightArea.value);
      setWarn('');

      if (aRaw.length > MAX_LINES || bRaw.length > MAX_LINES) {
        setWarn('文本超过 ' + MAX_LINES + ' 行限制，已截断对比前 ' + MAX_LINES + ' 行。');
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
        var dRaw = diffLines(a, b);
        diff = dRaw.map(function (d) {
          if (d.type === 'eq') return { type: 'eq', text: aRaw[d.oldNo - 1], oldNo: d.oldNo, newNo: d.newNo };
          if (d.type === 'del') return { type: 'del', text: aRaw[d.oldNo - 1], oldNo: d.oldNo, newNo: '' };
          return { type: 'add', text: bRaw[d.newNo - 1], oldNo: '', newNo: d.newNo };
        });
        if (dRaw.truncated) diff.truncated = true;
      }

      if (diff.truncated) {
        setWarn('文本过大，已使用简化对比模式（可能不够精确）。');
      }

      lastDiff = diff;
      var adds = 0, dels = 0;
      diff.forEach(function (d) {
        if (d.type === 'add') adds++;
        else if (d.type === 'del') dels++;
      });

      hunks = computeHunks(diff);
      hunkChip.textContent = hunks.length + ' 处变动';
      hunkChip.title = hunks.length ? ('共 ' + hunks.length + ' 处变动，点击两侧箭头逐处应用') : '两段文本没有差异';

      leftBadge.textContent = '-' + dels;
      leftBadge.className = 'badge diff-count-del';
      rightBadge.textContent = '+' + adds;
      rightBadge.className = 'badge diff-count-add';

      renderHighlight();
      leftActions.layout(hunks);
      rightActions.layout(hunks);
    }

    runBtn.addEventListener('click', function () { run(); });
    ignoreWsBox.input.addEventListener('change', function () { run(); });
    ignoreBlankBox.input.addEventListener('change', function () { run(); });
    ignoreCaseBox.input.addEventListener('change', function () { run(); });
    var debounced = ui.debounce(function () {
      /* 手动编辑后，之前的应用/接受记录不再连续，撤回栈清空 */
      undoStack = [];
      redoStack = [];
      updateUndoUi();
      run();
    }, 350);
    leftArea.addEventListener('input', debounced);
    rightArea.addEventListener('input', debounced);

    /* 焦点不在输入框时，Ctrl+Z / Ctrl+Y 撤回或重做箭头操作 */
    function onUndoShortcut(event) {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      if (!TB.isActive('diff')) return;
      var key = String(event.key || '').toLowerCase();
      var isUndo = key === 'z' && !event.shiftKey;
      var isRedo = key === 'y' || (key === 'z' && event.shiftKey);
      if (!isUndo && !isRedo) return;
      var active = document.activeElement;
      if (active === leftArea || active === rightArea) return; /* 输入框内保留原生撤销 */
      if (isUndo && !undoStack.length) return;
      if (isRedo && !redoStack.length) return;
      event.preventDefault();
      event.stopPropagation();
      if (isUndo) undoAction(); else redoAction();
    }
    document.addEventListener('keydown', onUndoShortcut, true);

    leftArea.value = '{\n  "name": "dataUtils",\n  "version": "1.0.0",\n  "offline": true\n}';
    rightArea.value = '{\n  "name": "dataUtils",\n  "version": "1.1.0",\n  "offline": true,\n  "tools": ["json", "diff"]\n}';
    run();

    return {
      root: root,
      run: function () { run(); },
      focus: function () { leftArea.focus(); },
      find: function () { leftArea.focus(); return true; },
      destroy: function () { document.removeEventListener('keydown', onUndoShortcut, true); }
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
