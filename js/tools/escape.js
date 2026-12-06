/* =========================================================
 * 工具：文本转义 / 反转义
 * HTML/JSON/Unicode/URL/Hex 转义与反转义。本地处理。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  function htmlEscape(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function htmlUnescape(s) {
    return String(s)
      .replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&#x27;/gi,"'").replace(/&nbsp;/g,' ').replace(/&amp;/g,'&');
  }
  function jsonEscape(s) { return JSON.stringify(String(s)); }
  function jsonUnescape(s) {
    var t = String(s).trim();
    if (t.length >= 2 && t[0] === '"' && t[t.length-1] === '"') return JSON.parse(t);
    return JSON.parse('"' + t.replace(/"/g, '\\"') + '"');
  }
  function unicodeEscape(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var code = s.charCodeAt(i);
      if (code > 127) out += '\\u' + ('0000' + code.toString(16)).slice(-4);
      else out += s[i];
    }
    return out;
  }
  function unicodeUnescape(s) {
    return String(s).replace(/\\u([0-9a-fA-F]{4})/g, function (_, h) { return String.fromCharCode(parseInt(h,16)); });
  }
  function urlEscape(s) { return encodeURIComponent(String(s)); }
  function urlUnescape(s) { return decodeURIComponent(String(s)); }
  function hexEscape(s) {
    var bytes = new TextEncoder().encode(String(s));
    var out = [];
    for (var i=0;i<bytes.length;i++) out.push(('0'+bytes[i].toString(16)).slice(-2));
    return out.join(' ');
  }
  function hexUnescape(s) {
    var clean = String(s).trim().replace(/0x/gi,'').replace(/[^0-9a-fA-F]/g,'');
    if (clean.length % 2 !== 0) throw new Error('Hex 长度必须为偶数');
    var bytes = new Uint8Array(clean.length / 2);
    for (var i=0;i<clean.length;i+=2) bytes[i/2] = parseInt(clean.slice(i,i+2),16);
    return new TextDecoder('utf-8', {fatal:false}).decode(bytes);
  }

  var MODES = [
    { id: 'html', label: 'HTML 实体', enc: htmlEscape, dec: htmlUnescape },
    { id: 'json', label: 'JSON 字符串', enc: jsonEscape, dec: jsonUnescape },
    { id: 'unicode', label: 'Unicode \\uXXXX', enc: unicodeEscape, dec: unicodeUnescape },
    { id: 'url', label: 'URL 编码', enc: urlEscape, dec: urlUnescape },
    { id: 'hex', label: 'Hex 字节', enc: hexEscape, dec: hexUnescape }
  ];

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-code', title: '文本转义', desc: 'HTML/JSON/Unicode/URL/Hex 转义与反转义，本地处理。适合调试字符串、接口参数和编码内容。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    var modeSel = ui.el('select', 't-select');
    MODES.forEach(function (m) { var o = ui.el('option','',m.label); o.value = m.id; modeSel.appendChild(o); });
    options.appendChild(ui.field('类型', modeSel));
    var dirSeg = ui.segmented([{ value:'enc', label:'转义' },{ value:'dec', label:'反转义' }], { value:'enc', ariaLabel:'方向', onChange: run });
    options.appendChild(dirSeg.root);
    toolbar.appendChild(options);
    var actions = ui.el('div','t-actions');
    actions.appendChild(ui.miniButton('查找',{icon:'i-search', onClick:function(){TB.find();}}));
    actions.appendChild(ui.miniButton('交换',{icon:'i-replace', onClick:function(){ var v=output.value; input.value=v; run(); }}));
    actions.appendChild(ui.miniButton('示例',{icon:'i-file', onClick:function(){ applyExample(); }}));
    actions.appendChild(ui.miniButton('清空',{icon:'i-trash', danger:true, onClick:function(){ input.value=''; output.value=''; err.textContent=''; stats.textContent=''; }}));
    var runBtn = ui.el('button','btn btn-primary btn-sm'); runBtn.type='button'; runBtn.appendChild(ui.icon('i-sparkles')); runBtn.appendChild(document.createTextNode('执行'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div','t-cols');
    var left = ui.el('section','t-col');
    left.appendChild(ui.colHead('输入',{actions:[ui.copyButton(function(){return input.value;},'复制')]}));
    var leftBody = ui.el('div','t-col-body');
    var input = ui.textarea('输入文本…',{label:'输入'});
    input.classList.add('is-mono-big');
    leftBody.appendChild(input);
    var err = ui.el('p','t-error');
    leftBody.appendChild(err);
    left.appendChild(leftBody);

    var right = ui.el('section','t-col');
    right.appendChild(ui.colHead('输出',{actions:[ui.copyButton(function(){return output.value;},'复制结果')]}));
    var rightBody = ui.el('div','t-col-body');
    var output = ui.textarea('',{readonly:true,label:'输出'});
    output.classList.add('is-mono-big');
    rightBody.appendChild(output);
    var stats = ui.el('div','t-stats'); rightBody.appendChild(stats);
    var note = ui.el('div','t-note'); note.appendChild(ui.icon('i-lock')); note.appendChild(ui.el('span','', '全部在本地浏览器执行。JSON 反转义支持带引号或不带引号的字符串片段；Hex 反转义按 UTF-8 解码。'));
    rightBody.appendChild(note);
    right.appendChild(rightBody);
    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    function getMode() { for (var i=0;i<MODES.length;i++) if (MODES[i].id===modeSel.value) return MODES[i]; return MODES[0]; }
    function applyExample() {
      var id = modeSel.value;
      var enc = dirSeg.value === 'enc';
      if (id === 'html') input.value = enc ? '<div class="title">Hello & "world"</div>' : '&lt;div class=&quot;title&quot;&gt;Hello &amp; &quot;world&quot;&lt;/div&gt;';
      else if (id === 'json') input.value = enc ? 'He said: "Hello\nworld"' : '"He said: \\"Hello\\nworld\\""';
      else if (id === 'unicode') input.value = enc ? '你好，世界 Hello' : '\\u4f60\\u597d\\uff0c\\u4e16\\u754c Hello';
      else if (id === 'url') input.value = enc ? 'name=张三&tag=前端/工具' : 'name%3D%E5%BC%A0%E4%B8%89%26tag%3D%E5%89%8D%E7%AB%AF%2F%E5%B7%A5%E5%85%B7';
      else input.value = enc ? 'Hello 世界' : '48 65 6c 6c 6f 20 e4 b8 96 e7 95 8c';
      run();
    }
    function run() {
      err.textContent = ''; stats.textContent = '';
      var raw = input.value;
      if (!raw) { output.value=''; return; }
      try {
        var m = getMode();
        output.value = dirSeg.value === 'enc' ? m.enc(raw) : m.dec(raw);
        stats.appendChild(ui.el('span','t-stat', '输入 ' + raw.length + ' 字符'));
        stats.appendChild(ui.el('span','t-stat', '输出 ' + output.value.length + ' 字符'));
        stats.appendChild(ui.el('span','t-stat', m.label));
      } catch (e) { output.value=''; err.textContent = e && e.message ? e.message : String(e); }
    }

    runBtn.addEventListener('click', run);
    modeSel.addEventListener('change', function(){ applyExample(); });
    dirSeg.root.addEventListener('change', run);
    input.addEventListener('input', ui.debounce(run, 180));
    input.value = '<div class="title">Hello & "world"</div>';
    run();

    return { root: root, run: run, focus: function(){input.focus();}, find: function(){input.focus(); return true;} };
  }

  var instance = null;
  TB.register({
    id: 'escape',
    group: '编码转换',
    title: '文本转义',
    desc: 'HTML/JSON/Unicode/URL/Hex 转义与反转义',
    icon: 'i-code',
    keywords: ['escape', 'unescape', 'html', 'unicode', '转义'],
    shortcuts: [{ keys:['Ctrl','Enter'], label:'执行' }, { keys:['Ctrl','F'], label:'查找' }],
    run: function(){ if(instance) instance.run(); },
    find: function(){ if(instance) return instance.find(); return false; },
    mount: function(host){ instance = build(); host.appendChild(instance.root); }
  });
})();