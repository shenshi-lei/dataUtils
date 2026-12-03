/* =========================================================
 * 工具：Lorem / 占位文本生成
 * 生成 Lorem Ipsum、中文占位段落、随机句子。本地生成。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var LATIN = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum'.split(' ');
  var ZH = '开发工具箱提供离线可用的常用开发工具支持格式化校验转换生成与预览帮助开发者在本地高效处理文本数据编码时间与配置无需网络依赖保障隐私与稳定性界面简洁响应迅速适合日常调试与文档整理'.split('');

  function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function latinSentence() {
    var len = 8 + Math.floor(Math.random() * 12);
    var words = [];
    for (var i = 0; i < len; i++) words.push(rand(LATIN));
    var s = words.join(' ');
    return s.charAt(0).toUpperCase() + s.slice(1) + '.';
  }

  function zhSentence() {
    var len = 12 + Math.floor(Math.random() * 24);
    var s = '';
    for (var i = 0; i < len; i++) s += rand(ZH);
    return s + '。';
  }

  function genParagraph(kind) {
    var count = 3 + Math.floor(Math.random() * 4);
    var out = [];
    for (var i = 0; i < count; i++) out.push(kind === 'zh' ? zhSentence() : latinSentence());
    return out.join(kind === 'zh' ? '' : ' ');
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-type', title: '占位文本', desc: '生成 Lorem Ipsum 或中文占位段落/句子，用于排版、原型和布局测试。纯本地生成。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    var kindSeg = ui.segmented([{ value: 'latin', label: 'Lorem Ipsum' }, { value: 'zh', label: '中文占位' }], { value: 'latin', ariaLabel: '类型' });
    options.appendChild(kindSeg.root);
    var unitSel = ui.el('select', 't-select');
    [['paragraph','段落'],['sentence','句子']].forEach(function(p){ var o=ui.el('option','',p[1]); o.value=p[0]; unitSel.appendChild(o); });
    options.appendChild(ui.field('单位', unitSel));
    var countInput = ui.el('input', 't-input');
    countInput.type = 'number'; countInput.min = '1'; countInput.max = '50'; countInput.value = '3'; countInput.style.width = '80px';
    options.appendChild(ui.field('数量', countInput));
    toolbar.appendChild(options);
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () { countInput.value='3'; langSelect.value='zh'; unitSelect.value='paragraph'; gen(); } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { out.value=''; meta.textContent=''; out.focus(); } }));
    var genBtn = ui.el('button', 'btn btn-primary btn-sm');
    genBtn.type = 'button'; genBtn.appendChild(ui.icon('i-sparkles')); genBtn.appendChild(document.createTextNode('生成'));
    actions.appendChild(genBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var col = ui.el('section', 't-col');
    col.appendChild(ui.colHead('生成结果', { actions: [ui.copyButton(function () { return out.value; }, '复制')] }));
    var body = ui.el('div', 't-col-body');
    var out = ui.textarea('', { readonly: true, label: '占位文本' });
    out.classList.add('is-mono-big');
    body.appendChild(out);
    var meta = ui.el('div', 't-stats');
    body.appendChild(meta);
    var note = ui.el('div', 't-note');
    note.appendChild(ui.icon('i-type'));
    note.appendChild(ui.el('span', '', '占位文本用于设计稿和开发调试，不代表真实内容。每次生成随机变化。'));
    body.appendChild(note);
    col.appendChild(body);
    root.appendChild(col);

    function run() {
      var n = Math.max(1, Math.min(50, parseInt(countInput.value, 10) || 3));
      countInput.value = n;
      var kind = kindSeg.value;
      var unit = unitSel.value;
      var parts = [];
      for (var i = 0; i < n; i++) {
        if (unit === 'sentence') parts.push(kind === 'zh' ? zhSentence() : latinSentence());
        else parts.push(genParagraph(kind));
      }
      out.value = parts.join(unit === 'sentence' ? (kind === 'zh' ? '' : ' ') : '\n\n');
      meta.textContent = '';
      meta.appendChild(ui.el('span', 't-stat', n + (unit === 'sentence' ? ' 句' : ' 段')));
      meta.appendChild(ui.el('span', 't-stat', out.value.length + ' 字符'));
      meta.appendChild(ui.el('span', 't-stat', kind === 'zh' ? '中文' : 'Latin'));
    }

    genBtn.addEventListener('click', run);
    kindSeg.root.addEventListener('change', run);
    unitSel.addEventListener('change', run);
    run();

    return { root: root, run: run, focus: function () { out.focus(); }, find: function () { out.focus(); return true; } };
  }

  var instance = null;
  TB.register({
    id: 'lorem',
    group: '文本',
    title: '占位文本',
    desc: '生成 Lorem Ipsum 或中文占位段落',
    icon: 'i-type',
    keywords: ['lorem', 'ipsum', '占位', '假文', 'placeholder'],
    shortcuts: [{ keys: ['Ctrl', 'Enter'], label: '生成' }, { keys: ['Ctrl', 'F'], label: '查找' }],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();