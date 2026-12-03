/* =========================================================
 * 工具：Markdown 预览
 * 本地 Markdown 基础语法渲染为安全预览（不执行脚本，不加载外部资源）。
 * 支持标题、段落、列表、引用、代码块、行内代码、链接、粗体/斜体、分隔线。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  function esc(s) { return ui.escapeHtml(String(s == null ? '' : s)); }

  function sanitizeUrl(url) {
    var u = String(url || '').trim();
    if (/^(https?:|mailto:|#|\/)/i.test(u)) return u.replace(/"/g, '%22');
    return '#';
  }

  function renderInline(text) {
    var s = esc(text);
    // code
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    // bold/italic
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
    s = s.replace(/_([^_\n]+)_/g, '<em>$1</em>');
    // links [text](url)
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_, t, u) {
      return '<a href="' + sanitizeUrl(u) + '" target="_blank" rel="noopener noreferrer">' + t + '</a>';
    });
    return s;
  }

  function renderMarkdown(md) {
    var lines = String(md || '').replace(/\r\n?/g, '\n').split('\n');
    var out = [];
    var i = 0;
    while (i < lines.length) {
      var line = lines[i];
      if (/^\s*$/.test(line)) { i++; continue; }
      // fenced code
      var fence = line.match(/^```(\w*)\s*$/);
      if (fence) {
        var lang = esc(fence[1] || '');
        i++;
        var code = [];
        while (i < lines.length && !/^```\s*$/.test(lines[i])) { code.push(lines[i]); i++; }
        if (i < lines.length) i++;
        out.push('<pre><code' + (lang ? ' class="language-' + lang + '"' : '') + '>' + esc(code.join('\n')) + '</code></pre>');
        continue;
      }
      // heading
      var h = line.match(/^(#{1,6})\s+(.*)$/);
      if (h) {
        var lvl = h[1].length;
        out.push('<h' + lvl + '>' + renderInline(h[2]) + '</h' + lvl + '>');
        i++; continue;
      }
      // hr
      if (/^(?:---+|\*\*\*+|___+)\s*$/.test(line)) { out.push('<hr>'); i++; continue; }
      // blockquote
      if (/^>\s?/.test(line)) {
        var qs = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { qs.push(lines[i].replace(/^>\s?/, '')); i++; }
        out.push('<blockquote>' + renderMarkdown(qs.join('\n')) + '</blockquote>');
        continue;
      }
      // ul
      if (/^[\s]*[-*+]\s+/.test(line)) {
        out.push('<ul>');
        while (i < lines.length && /^[\s]*[-*+]\s+/.test(lines[i])) {
          out.push('<li>' + renderInline(lines[i].replace(/^[\s]*[-*+]\s+/, '')) + '</li>');
          i++;
        }
        out.push('</ul>');
        continue;
      }
      // ol
      if (/^[\s]*\d+\.\s+/.test(line)) {
        out.push('<ol>');
        while (i < lines.length && /^[\s]*\d+\.\s+/.test(lines[i])) {
          out.push('<li>' + renderInline(lines[i].replace(/^[\s]*\d+\.\s+/, '')) + '</li>');
          i++;
        }
        out.push('</ol>');
        continue;
      }
      // paragraph
      var para = [line];
      i++;
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^```/.test(lines[i]) && !/^(#{1,6})\s+/.test(lines[i]) && !/^(?:---+|\*\*\*+|___+)\s*$/.test(lines[i]) && !/^>\s?/.test(lines[i]) && !/^[\s]*[-*+]\s+/.test(lines[i]) && !/^[\s]*\d+\.\s+/.test(lines[i])) {
        para.push(lines[i]); i++;
      }
      out.push('<p>' + renderInline(para.join('\n')).replace(/\n/g, '<br>') + '</p>');
    }
    return out.join('\n');
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-file', title: 'Markdown 预览', desc: '本地渲染 Markdown 基础语法预览。安全模式：不执行脚本，不加载外部图片/资源，链接仅允许 http(s)/mailto/#/相对路径。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    toolbar.appendChild(ui.el('div', 't-options'));
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () { input.value = sample; render(); } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { input.value = ''; render(); } }));
    actions.appendChild(ui.miniButton('下载 HTML', { icon: 'i-download', onClick: function () {
      var html = '<!doctype html><meta charset="utf-8"><title>Markdown Export</title><style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:860px;margin:40px auto;padding:0 16px;line-height:1.7;color:#111}pre{background:#f6f8fa;padding:12px;border-radius:8px;overflow:auto}code{background:#f6f8fa;padding:1px 4px;border-radius:4px}</style>' + renderMarkdown(input.value);
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'markdown.html';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); },0);
    }}));
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('Markdown', { actions: [ui.copyButton(function () { return input.value; }, '复制 MD'), ui.copyButton(function () { return renderMarkdown(input.value); }, '复制 HTML')] }));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.textarea('', { label: 'Markdown 输入' });
    input.setAttribute('aria-label','Markdown 输入');
    input.classList.add('is-mono-big');
    leftBody.appendChild(input);
    var stats = ui.el('div', 't-stats'); leftBody.appendChild(stats);
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('预览'));
    var rightBody = ui.el('div', 't-col-body');
    var preview = ui.el('div', 'md-preview t-scroll');
    rightBody.appendChild(preview);
    var note = ui.el('div', 't-note');
    note.appendChild(ui.icon('i-lock'));
    note.appendChild(ui.el('span', '', '预览为安全子集：支持标题、段落、列表、引用、代码块、行内代码、链接、粗体/斜体、分隔线。'));
    rightBody.appendChild(note);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    var mdNote=ui.el('div','t-note'); mdNote.appendChild(ui.icon('i-lock')); mdNote.appendChild(ui.el('span','','Markdown 渲染在本地完成；HTML 预览会做基础转义处理。')); root.appendChild(mdNote);
    root.appendChild(cols);

    var sample = '# Markdown 预览\n\n支持 **粗体**、*斜体*、`行内代码` 和 [链接](https://example.com)。\n\n## 列表\n\n- 项目 A\n- 项目 B\n\n1. 第一步\n2. 第二步\n\n> 引用文本\n\n```js\nconsole.log("hello");\n```\n\n---\n\n| 说明 | 状态 |\n| --- | --- |\n| 表格为纯文本 | 当前版本不渲染表格 |';

    function render() {
      var md = input.value || '';
      var html = renderMarkdown(md);
      preview.innerHTML = html || '<p class="t-hint">输入 Markdown 后在此预览</p>';
      stats.textContent = '';
      var lines = md ? md.replace(/\r\n?/g,'\n').split('\n').length : 0;
      var words = md.trim() ? md.trim().split(/\s+/).length : 0;
      stats.appendChild(ui.el('span', 't-stat', lines + ' 行'));
      stats.appendChild(ui.el('span', 't-stat', md.length + ' 字符'));
      stats.appendChild(ui.el('span', 't-stat', words + ' 词/段片段'));
    }

    input.addEventListener('input', ui.debounce(render, 150));
    input.value = sample;
    render();

    return { root: root, run: render, focus: function () { input.focus(); }, find: function () { input.focus(); return true; } };
  }

  var instance = null;
  TB.register({
    id: 'markdown',
    group: '文本',
    title: 'Markdown 预览',
    desc: '本地 Markdown 基础语法预览，安全渲染不执行脚本',
    icon: 'i-file',
    keywords: ['markdown', 'md', 'preview', '预览'],
    shortcuts: [{ keys: ['Ctrl', 'F'], label: '查找' }],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();