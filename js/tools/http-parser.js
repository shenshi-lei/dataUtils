/* =========================================================
 * 工具：HTTP 报文解析
 * 解析 HTTP 请求/响应报文文本，展示请求行/状态行、头、Body。纯本地，不发送请求。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  function parseHttp(text) {
    var raw = String(text || '').replace(/\r\n/g, '\n');
    var parts = raw.split(/\n\n/);
    var head = parts.shift() || '';
    var body = parts.join('\n\n');
    var lines = head.split('\n');
    var first = lines.shift() || '';
    var headers = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (!line) continue;
      var idx = line.indexOf(':');
      if (idx === -1) { headers.push({ name: line.trim(), value: '' }); continue; }
      headers.push({ name: line.slice(0, idx).trim(), value: line.slice(idx + 1).trim() });
    }

    var req = first.match(/^([A-Z]+)\s+(\S+)\s+(HTTP\/\d(?:\.\d)?)$/i);
    var res = first.match(/^(HTTP\/\d(?:\.\d)?)\s+(\d{3})(?:\s+(.*))?$/i);
    var type = req ? 'request' : res ? 'response' : 'unknown';
    return {
      type: type,
      first: first,
      method: req ? req[1].toUpperCase() : '',
      url: req ? req[2] : '',
      version: req ? req[3] : (res ? res[1] : ''),
      status: res ? res[2] : '',
      statusText: res ? (res[3] || '') : '',
      headers: headers,
      body: body
    };
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-code', title: 'HTTP 报文解析', desc: '解析 HTTP 请求/响应报文文本，拆解请求行、头部、Body 与常见字段。纯本地解析，不发送请求。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    toolbar.appendChild(ui.el('div', 't-options'));
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('请求示例', { icon: 'i-file', onClick: function () {
      input.value = 'POST /api/login?from=web HTTP/1.1\nHost: example.com\nContent-Type: application/json\nAuthorization: Bearer token123\nUser-Agent: Toolbox/1.0\n\n{"username":"alice","password":"secret"}';
      render();
    }}));
    actions.appendChild(ui.miniButton('响应示例', { icon: 'i-file', onClick: function () {
      input.value = 'HTTP/1.1 200 OK\nDate: Wed, 03 Dec 2026 05:00:00 GMT\nContent-Type: application/json; charset=utf-8\nCache-Control: no-store\nX-Request-Id: req-123\n\n{"ok":true,"user":{"id":1,"name":"Alice"}}';
      render();
    }}));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { input.value = ''; render(); input.focus(); } }));
    actions.appendChild(ui.miniButton('复制 cURL', { icon: 'i-copy', onClick: function () { ui.copyText(buildCurl()).then(function(ok){ if(ok) ui.toast('已复制 cURL'); }); } }));
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('报文输入', { actions: [ui.copyButton(function () { return input.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.textarea('粘贴 HTTP 请求或响应报文…', { label: 'HTTP 报文' });
    input.setAttribute('aria-label','HTTP 报文');
    input.classList.add('is-mono-big');
    leftBody.appendChild(input);
    var note = ui.el('div', 't-note');
    note.appendChild(ui.icon('i-lock'));
    note.appendChild(ui.el('span', '', '仅在本地解析文本，不会发起网络请求。支持 \\n 或 \\r\\n 换行。'));
    leftBody.appendChild(note);
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('解析结果', { actions: [ui.copyButton(function () { return outText(); }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var scroll = ui.el('div', 't-scroll');
    var summary = ui.el('div', 't-rows');
    var headersTitle = ui.el('p', 't-label', 'Headers');
    var headersRows = ui.el('div', 't-rows');
    var bodyTitle = ui.el('p', 't-label', 'Body');
    var bodyOut = ui.textarea('', { readonly: true, label: 'Body' });
    bodyOut.style.minHeight = '140px'; bodyOut.style.flex = 'none';
    scroll.appendChild(summary);
    scroll.appendChild(headersTitle);
    scroll.appendChild(headersRows);
    scroll.appendChild(bodyTitle);
    scroll.appendChild(bodyOut);
    rightBody.appendChild(scroll);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    function addRow(container, k, v) {
      var row = ui.el('div', 't-row');
      row.appendChild(ui.el('div', 't-row-key', k));
      row.appendChild(ui.el('div', 't-row-val', v || '(空)'));
      container.appendChild(row);
    }

    function outText() {
      var lines = [];
      summary.querySelectorAll('.t-row').forEach(function (r) { var k = r.querySelector('.t-row-key'); var v = r.querySelector('.t-row-val'); if (k && v) lines.push(k.textContent + ': ' + v.textContent); });
      lines.push('');
      headersRows.querySelectorAll('.t-row').forEach(function (r) { var k = r.querySelector('.t-row-key'); var v = r.querySelector('.t-row-val'); if (k && v) lines.push(k.textContent + ': ' + v.textContent); });
      if (bodyOut.value) { lines.push(''); lines.push(bodyOut.value); }
      return lines.join('\n');
    }

    function findHeader(headers, name) {
      var lower = name.toLowerCase();
      for (var i = 0; i < headers.length; i++) if (headers[i].name.toLowerCase() === lower) return headers[i].value;
      return '';
    }

    var lastParsed = null;
    function buildCurl() {
      var p = lastParsed;
      if (!p || p.type !== 'request') return outText();
      var host = findHeader(p.headers, 'host');
      var url = p.url;
      if (host && !/^https?:\/\//i.test(url)) url = 'https://' + host + (url.charAt(0) === '/' ? '' : '/') + url;
      var parts = ['curl -X ' + (p.method || 'GET') + ' ' + JSON.stringify(url)];
      p.headers.forEach(function (h) { if (h.name.toLowerCase() === 'host') return; parts.push('  -H ' + JSON.stringify(h.name + ': ' + h.value)); });
      if (p.body) parts.push('  --data-raw ' + JSON.stringify(p.body));
      return parts.join(' \\\n');
    }

    function render() {
      summary.textContent = ''; headersRows.textContent = ''; bodyOut.value = '';
      var raw = input.value;
      if (!raw.trim()) { lastParsed = null; return; }
      var p = parseHttp(raw);
      lastParsed = p;
      addRow(summary, '类型', p.type === 'request' ? '请求' : p.type === 'response' ? '响应' : '未知');
      if (p.type === 'request') {
        addRow(summary, '方法', p.method);
        addRow(summary, '路径/URL', p.url);
        addRow(summary, '版本', p.version);
        try { var u = new URL(p.url, 'http://example.local'); addRow(summary, '路径', u.pathname); if (u.search) addRow(summary, 'Query', u.search.replace(/^\?/,'')); } catch (e) { /* ignore */ }
      } else if (p.type === 'response') {
        addRow(summary, '版本', p.version);
        addRow(summary, '状态码', p.status);
        addRow(summary, '状态文本', p.statusText);
      } else {
        addRow(summary, '首行', p.first);
      }
      addRow(summary, 'Header 数', String(p.headers.length));
      addRow(summary, 'Body 长度', String(p.body.length));
      var ct = findHeader(p.headers, 'content-type');
      if (ct) addRow(summary, 'Content-Type', ct);
      var cl = findHeader(p.headers, 'content-length');
      if (cl) addRow(summary, 'Content-Length', cl);
      if (!p.headers.length) addRow(headersRows, '(无)', '未解析到 Header');
      p.headers.forEach(function (h) { addRow(headersRows, h.name, h.value); });
      bodyOut.value = p.body;
    }

    input.addEventListener('input', ui.debounce(render, 150));
    render();
    return { root: root, run: render, focus: function () { input.focus(); }, find: function () { input.focus(); return true; } };
  }

  var instance = null;
  TB.register({
    id: 'http-parser',
    group: '开发辅助',
    title: 'HTTP 报文解析',
    desc: '解析 HTTP 请求/响应报文，纯本地不发送请求',
    icon: 'i-code',
    keywords: ['http', 'request', 'response', 'header', '报文'],
    shortcuts: [{ keys: ['Ctrl', 'F'], label: '查找' }],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();