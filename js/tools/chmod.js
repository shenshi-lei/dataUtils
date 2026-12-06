/* =========================================================
 * 工具：Chmod 计算器
 * Linux 文件权限数字/符号互转，支持 owner/group/other 和特殊位。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var BITS = [
    { key: 'ur', label: '读', val: 400 }, { key: 'uw', label: '写', val: 200 }, { key: 'ux', label: '执行', val: 100 },
    { key: 'gr', label: '读', val: 40 },  { key: 'gw', label: '写', val: 20 },  { key: 'gx', label: '执行', val: 10 },
    { key: 'or', label: '读', val: 4 },   { key: 'ow', label: '写', val: 2 },   { key: 'ox', label: '执行', val: 1 }
  ];
  var SPECIAL = [
    { key: 'setuid', label: 'setuid (4)', val: 4000 },
    { key: 'setgid', label: 'setgid (2)', val: 2000 },
    { key: 'sticky', label: 'sticky (1)', val: 1000 }
  ];

  function toSymbolic(state) {
    function tri(r, w, x, special, specialChar) {
      var s = r ? 'r' : '-';
      s += w ? 'w' : '-';
      if (special) s += x ? specialChar.toLowerCase() : specialChar.toUpperCase();
      else s += x ? 'x' : '-';
      return s;
    }
    return tri(state.ur, state.uw, state.ux, state.setuid, 's') +
           tri(state.gr, state.gw, state.gx, state.setgid, 's') +
           tri(state.or, state.ow, state.ox, state.sticky, 't');
  }

  function toOctal(state) {
    var n = 0;
    BITS.forEach(function (b) { if (state[b.key]) n += b.val; });
    SPECIAL.forEach(function (b) { if (state[b.key]) n += b.val; });
    var s = String(n);
    while (s.length < 3) s = '0' + s;
    if (state.setuid || state.setgid || state.sticky) s = String(n).padStart(4, '0');
    return s;
  }

  function fromOctal(str) {
    var s = String(str || '').trim();
    if (!/^[0-7]{3,4}$/.test(s)) return null;
    while (s.length < 4) s = '0' + s;
    var n = parseInt(s, 8);
    var st = {};
    BITS.forEach(function (b) { st[b.key] = !!(n & b.val); });
    SPECIAL.forEach(function (b) { st[b.key] = !!(n & b.val); });
    return st;
  }

  function build() {
    var state = {};
    BITS.concat(SPECIAL).forEach(function (b) { state[b.key] = false; });
    ['ur','uw','ux','gr','gx','or','ox'].forEach(function (k) { state[k] = true; });

    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-lock', title: 'Chmod 计算器', desc: 'Linux 文件权限数字与符号互转，支持 setuid/setgid/sticky，显示常用命令。纯本地计算。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    toolbar.appendChild(ui.el('div', 't-options'));
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('755', { onClick: function () { applyOctal('755'); } }));
    actions.appendChild(ui.miniButton('644', { onClick: function () { applyOctal('644'); } }));
    actions.appendChild(ui.miniButton('700', { onClick: function () { applyOctal('700'); } }));
    actions.appendChild(ui.miniButton('600', { onClick: function () { applyOctal('600'); } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { applyOctal('000'); } }));
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('权限选择'));
    var leftBody = ui.el('div', 't-col-body');
    var groups = [
      { title: 'Owner (用户)', keys: ['ur','uw','ux'] },
      { title: 'Group (组)', keys: ['gr','gw','gx'] },
      { title: 'Others (其他)', keys: ['or','ow','ox'] }
    ];
    var checkboxes = {};
    groups.forEach(function (g) {
      var wrap = ui.el('div', 't-group');
      wrap.appendChild(ui.el('p', 't-label', g.title));
      var row = ui.el('div', 't-inline');
      g.keys.forEach(function (k) {
        var bit = BITS.filter(function (b) { return b.key === k; })[0];
        var cb = ui.checkbox(bit.label, { checked: !!state[k] });
        cb.input.addEventListener('change', function () { state[k] = cb.input.checked; syncFromState(); });
        checkboxes[k] = cb; row.appendChild(cb.label);
      });
      wrap.appendChild(row); leftBody.appendChild(wrap);
    });
    var spWrap = ui.el('div', 't-group');
    spWrap.appendChild(ui.el('p', 't-label', '特殊位'));
    var spRow = ui.el('div', 't-inline');
    SPECIAL.forEach(function (b) {
      var cb = ui.checkbox(b.label, { checked: !!state[b.key] });
      cb.input.addEventListener('change', function () { state[b.key] = cb.input.checked; syncFromState(); });
      checkboxes[b.key] = cb; spRow.appendChild(cb.label);
    });
    spWrap.appendChild(spRow); leftBody.appendChild(spWrap);
    var note = ui.el('div','t-note'); note.appendChild(ui.icon('i-lock')); note.appendChild(ui.el('span','', '勾选读/写/执行或直接输入八进制，结果会实时同步。特殊位：setuid=4，setgid=2，sticky=1。'));
    leftBody.appendChild(note);
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('结果', { actions: [ui.copyButton(function () { return outText(); }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var octalInput = ui.el('input', 't-input');
    octalInput.type = 'text'; octalInput.placeholder = '如 755 或 0755'; octalInput.setAttribute('aria-label', '八进制权限');
    rightBody.appendChild(ui.field('八进制', octalInput, '3 位或 4 位八进制'));
    var symOut = ui.el('div', 't-row-val', 'rwxr-xr-x');
    symOut.style.fontFamily = 'var(--font-mono)'; symOut.style.fontSize = '20px'; symOut.style.fontWeight = '700';
    rightBody.appendChild(ui.field('符号', symOut));
    var cmdOut = ui.el('div', 't-row-val', 'chmod 755 <file>');
    cmdOut.style.fontFamily = 'var(--font-mono)';
    rightBody.appendChild(ui.field('命令示例', cmdOut));
    var rows = ui.el('div', 't-rows'); rightBody.appendChild(rows);
    var err = ui.el('p', 't-error'); rightBody.appendChild(err);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right); root.appendChild(cols);

    function outText() {
      var lines = [];
      rows.querySelectorAll('.t-row').forEach(function (r) { var k=r.querySelector('.t-row-key'); var v=r.querySelector('.t-row-val'); if(k&&v) lines.push(k.textContent+': '+v.textContent); });
      return lines.join('\n');
    }
    function addRow(k,v){ var r=ui.el('div','t-row'); r.appendChild(ui.el('div','t-row-key',k)); r.appendChild(ui.el('div','t-row-val',String(v))); rows.appendChild(r); }

    function syncFromState() {
      err.textContent = '';
      var oct = toOctal(state); var sym = toSymbolic(state);
      octalInput.value = oct; symOut.textContent = sym;
      cmdOut.textContent = 'chmod ' + oct + ' <file>';
      rows.textContent = '';
      addRow('Owner', (state.ur?'r':'-') + (state.uw?'w':'-') + (state.ux?'x':'-'));
      addRow('Group', (state.gr?'r':'-') + (state.gw?'w':'-') + (state.gx?'x':'-'));
      addRow('Others', (state.or?'r':'-') + (state.ow?'w':'-') + (state.ox?'x':'-'));
      addRow('八进制', oct);
      addRow('符号', sym);
      addRow('符号命令', 'chmod u=' + (state.ur?'r':'')+(state.uw?'w':'')+(state.ux?'x':'') + ',g=' + (state.gr?'r':'')+(state.gw?'w':'')+(state.gx?'x':'') + ',o=' + (state.or?'r':'')+(state.ow?'w':'')+(state.ox?'x':'') + ' <file>');
      var sp = []; if(state.setuid) sp.push('setuid'); if(state.setgid) sp.push('setgid'); if(state.sticky) sp.push('sticky');
      addRow('特殊位', sp.length ? sp.join(', ') : '无');
    }

    function applyOctal(str) {
      var st = fromOctal(str);
      if (!st) { err.textContent = '请输入 3-4 位八进制权限，例如 755、0644'; return; }
      state = st;
      BITS.concat(SPECIAL).forEach(function (b) { checkboxes[b.key].input.checked = !!state[b.key]; });
      syncFromState();
    }

    octalInput.addEventListener('input', ui.debounce(function () {
      var st = fromOctal(octalInput.value);
      if (st) applyOctal(octalInput.value);
      else if (octalInput.value.trim()) err.textContent = '请输入 3-4 位八进制权限，例如 755、0644';
    }, 100));

    syncFromState();
    return { root: root, focus: function () { octalInput.focus(); }, find: function () { octalInput.focus(); return true; } };
  }

  var instance = null;
  TB.register({
    id: 'chmod',
    group: '时间与计算',
    title: 'Chmod 计算器',
    desc: 'Linux 权限数字与符号互转，支持特殊位',
    icon: 'i-lock',
    keywords: ['chmod', 'permission', '权限', 'linux', '755'],
    shortcuts: [{ keys: ['Ctrl', 'F'], label: '查找' }],
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();