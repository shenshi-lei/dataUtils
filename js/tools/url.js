/* =========================================================
 * 工具：URL 解析器
 * 解析 URL 各部分、query 参数编辑、编码/解码、构造新 URL。
 * 纯本地处理，不发起网络请求。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var ui = TB.ui;

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-link',
      title: 'URL 解析器',
      desc: '拆解 URL 的协议、主机、路径、参数与哈希，支持参数编辑、编解码和重组。纯本地解析，不发起网络请求。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    options.appendChild(ui.el('span', 'view-tag', (function () {
      var s = document.createElement('span');
      s.textContent = '本地解析';
      return s;
    })().textContent));
    toolbar.appendChild(options);
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      inputArea.value = 'https://user:pass@example.com:8080/path/to/page?name=%E5%BC%A0%E4%B8%89&tags=a&tags=b&empty=#section-1';
      parse();
    }}));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      inputArea.value = ''; parse(); inputArea.focus();
    }}));
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    // Left: input
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('URL 输入', {
      actions: [ui.copyButton(function () { return inputArea.value; }, '复制')]
    }));
    var leftBody = ui.el('div', 't-col-body');
    var inputArea = ui.textarea('粘贴完整 URL，例如 https://example.com/path?q=1', { label: 'URL' });
    inputArea.classList.add('is-mono-big');
    leftBody.appendChild(inputArea);
    var errorBox = ui.el('p', 't-error');
    leftBody.appendChild(errorBox);
    var inputStats = ui.el('div', 't-stats');
    leftBody.appendChild(inputStats);
    left.appendChild(leftBody);

    // Right: output
    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('解析结果', {
      actions: [ui.copyButton(function () { return buildOutputText(); }, '复制结果')]
    }));
    var rightBody = ui.el('div', 't-col-body');
    var scroll = ui.el('div', 't-scroll');

    var partsWrap = ui.el('div');
    partsWrap.appendChild(ui.el('p', 't-label', '组成部分'));
    var partsRows = ui.el('div', 't-rows');
    partsWrap.appendChild(partsRows);
    scroll.appendChild(partsWrap);

    var paramsWrap = ui.el('div');
    var paramsHead = ui.el('div', 't-inline');
    paramsHead.style.justifyContent = 'space-between';
    paramsHead.appendChild(ui.el('p', 't-label', 'Query 参数'));
    var addParamBtn = ui.miniButton('添加参数', { icon: 'i-plus', onClick: function () { addParamRow('', ''); rebuildUrl(); } });
    paramsHead.appendChild(addParamBtn);
    paramsWrap.appendChild(paramsHead);
    var paramsList = ui.el('div', 't-rows');
    paramsWrap.appendChild(paramsList);
    scroll.appendChild(paramsWrap);

    var rebuiltWrap = ui.el('div');
    rebuiltWrap.appendChild(ui.el('p', 't-label', '重组 URL'));
    var rebuiltArea = ui.textarea('', { readonly: true, label: '重组 URL' });
    rebuiltArea.style.minHeight = '72px';
    rebuiltArea.style.flex = 'none';
    rebuiltWrap.appendChild(rebuiltArea);
    scroll.appendChild(rebuiltWrap);

    var note = ui.el('div', 't-note');
    note.appendChild(ui.icon('i-lock'));
    note.appendChild(ui.el('span', '', '仅在本地解析 URL，不发起网络请求。编辑 query 参数会实时更新重组 URL。'));
    scroll.appendChild(note);

    rightBody.appendChild(scroll);
    right.appendChild(rightBody);

    cols.appendChild(left);
    cols.appendChild(right);
    root.appendChild(cols);

    var paramRows = [];

    function buildOutputText() {
      var lines = [];
      partsRows.querySelectorAll('.t-row').forEach(function (row) {
        var k = row.querySelector('.t-row-key');
        var v = row.querySelector('.t-row-val');
        if (k && v) lines.push(k.textContent + ': ' + v.textContent);
      });
      if (paramRows.length) {
        lines.push('');
        lines.push('Query 参数:');
        paramRows.forEach(function (r) {
          lines.push(r.keyInput.value + ' = ' + r.valInput.value);
        });
      }
      if (rebuiltArea.value) {
        lines.push('');
        lines.push('重组 URL: ' + rebuiltArea.value);
      }
      return lines.join('\n');
    }

    function addPart(key, value, copyVal) {
      var row = ui.el('div', 't-row');
      row.appendChild(ui.el('div', 't-row-key', key));
      var val = ui.el('div', 't-row-val' + (value ? '' : ' is-muted'), value || '(空)');
      row.appendChild(val);
      var act = ui.el('div', 't-row-act');
      if (value) {
        act.appendChild(ui.miniButton('', {
          icon: 'i-copy',
          title: '复制',
          onClick: function () { ui.copyText(copyVal !== undefined ? copyVal : value).then(function (ok) { ui.toast(ok ? '已复制' : '复制失败'); }); }
        }));
      }
      row.appendChild(act);
      partsRows.appendChild(row);
    }

    function addParamRow(key, value) {
      var row = ui.el('div', 't-row');
      row.style.gridTemplateColumns = 'minmax(0,1fr) minmax(0,1fr) auto';
      var keyInput = ui.el('input', 't-input');
      keyInput.type = 'text';
      keyInput.placeholder = '参数名';
      keyInput.value = key;
      keyInput.setAttribute('aria-label', '参数名');
      var valInput = ui.el('input', 't-input');
      valInput.type = 'text';
      valInput.placeholder = '参数值';
      valInput.value = value;
      valInput.setAttribute('aria-label', '参数值');
      var act = ui.el('div', 't-row-act');
      var delBtn = ui.miniButton('', { icon: 'i-trash', danger: true, title: '删除参数', onClick: function () {
        paramRows = paramRows.filter(function (r) { return r.row !== row; });
        row.remove();
        rebuildUrl();
      }});
      act.appendChild(delBtn);
      row.appendChild(keyInput);
      row.appendChild(valInput);
      row.appendChild(act);
      paramsList.appendChild(row);
      var rec = { row: row, keyInput: keyInput, valInput: valInput };
      keyInput.addEventListener('input', ui.debounce(rebuildUrl, 120));
      valInput.addEventListener('input', ui.debounce(rebuildUrl, 120));
      paramRows.push(rec);
    }

    function rebuildUrl() {
      var raw = inputArea.value.trim();
      if (!raw) { rebuiltArea.value = ''; return; }
      try {
        var u = new URL(raw);
        // rebuild search from param rows
        var sp = new URLSearchParams();
        paramRows.forEach(function (r) {
          var k = r.keyInput.value;
          sp.append(k, r.valInput.value);
        });
        u.search = sp.toString() ? '?' + sp.toString() : '';
        rebuiltArea.value = u.toString();
      } catch (e) {
        rebuiltArea.value = '';
      }
    }

    function parse() {
      var raw = inputArea.value.trim();
      errorBox.textContent = '';
      partsRows.textContent = '';
      paramsList.textContent = '';
      paramRows = [];
      rebuiltArea.value = '';
      inputStats.textContent = '';
      inputStats.appendChild(ui.el('span', 't-stat', '长度 ' + inputArea.value.length + ' 字符'));

      if (!raw) return;

      var url;
      try {
        url = new URL(raw);
      } catch (e) {
        errorBox.textContent = '无法解析 URL：请确认包含协议（如 https://）。' + (e && e.message ? ' ' + e.message : '');
        return;
      }

      addPart('协议', url.protocol.replace(':', ''));
      addPart('Origin', url.origin);
      addPart('用户名', url.username);
      addPart('密码', url.password ? '••••••' : '', url.password);
      addPart('主机名', url.hostname);
      addPart('端口', url.port || '(默认)');
      addPart('路径', url.pathname);
      addPart('Query', url.search ? url.search.slice(1) : '');
      addPart('Hash', url.hash ? url.hash.slice(1) : '');
      addPart('完整 href', url.href);
      inputStats.appendChild(ui.el('span', 't-stat', '参数 ' + Array.from(url.searchParams.keys()).length));
      if (url.protocol === 'http:' || url.protocol === 'https:') inputStats.appendChild(ui.el('span', 't-stat', url.protocol === 'https:' ? 'HTTPS' : 'HTTP'));

      var entries = [];
      url.searchParams.forEach(function (v, k) { entries.push([k, v]); });
      if (entries.length === 0) {
        var empty = ui.el('div', 't-empty');
        empty.style.minHeight = '48px';
        empty.style.padding = '10px';
        empty.appendChild(ui.el('span', '', '无 query 参数，可点击“添加参数”'));
        paramsList.appendChild(empty);
      } else {
        entries.forEach(function (e) { addParamRow(e[0], e[1]); });
      }

      rebuiltArea.value = url.href;
    }

    inputArea.addEventListener('input', ui.debounce(parse, 150));
    parse();

    return {
      root: root,
      focus: function () { inputArea.focus(); },
      find: function () { inputArea.focus(); inputArea.select(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'url',
    group: '编码转换',
    title: 'URL 解析器',
    desc: '拆解 URL 组成、query 参数编辑与重组，本地解析',
    icon: 'i-link',
    keywords: ['url', 'uri', 'query', 'parse', '参数', '链接'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();