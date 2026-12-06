/* =========================================================
 * 工具：CIDR / IP 子网计算器
 * IPv4 CIDR 计算：网络地址、广播、掩码、主机范围、数量。纯本地。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  function ipToInt(ip) {
    var p = String(ip).trim().split('.');
    if (p.length !== 4) return null;
    var n = 0;
    for (var i = 0; i < 4; i++) {
      if (!/^\d+$/.test(p[i])) return null;
      var v = parseInt(p[i], 10);
      if (v < 0 || v > 255) return null;
      n = (n * 256) + v;
    }
    return n >>> 0;
  }
  function intToIp(n) { n = n >>> 0; return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join('.'); }
  function maskFromPrefix(prefix) { if (prefix === 0) return 0; return (0xFFFFFFFF << (32 - prefix)) >>> 0; }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-hash', title: 'CIDR 计算器', desc: 'IPv4 子网/CIDR 计算：网络/广播/掩码、主机范围、二进制掩码、IP 归属判断。纯本地计算。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    toolbar.appendChild(ui.el('div', 't-options'));
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () { input.value = '10.0.0.0/8'; testIp.value = '10.1.2.3'; render(); } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { input.value = ''; testIp.value=''; render(); } }));
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('输入'));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.el('input', 't-input');
    input.type = 'text'; input.placeholder = '例如 192.168.1.0/24'; input.setAttribute('aria-label', 'CIDR');
    leftBody.appendChild(ui.field('CIDR', input, '格式：IPv4/prefix，prefix 0-32'));
    var testIp = ui.el('input', 't-input');
    testIp.type = 'text'; testIp.placeholder = '可选：测试 IP 是否属于该子网'; testIp.setAttribute('aria-label', '测试IP');
    leftBody.appendChild(ui.field('测试 IP', testIp));
    var err = ui.el('p', 't-error'); leftBody.appendChild(err);
    var note = ui.el('div', 't-note');
    note.appendChild(ui.icon('i-lock'));
    note.appendChild(ui.el('span', '', '计算在浏览器本地完成。/31 与 /32 按 RFC 3021/主机地址规则展示可用地址范围。'));
    leftBody.appendChild(note);
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('结果', { actions: [ui.copyButton(function () { return resultText(); }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var rows = ui.el('div', 't-rows');
    rightBody.appendChild(rows);
    right.appendChild(rightBody);
    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    function resultText() {
      var lines = [];
      rows.querySelectorAll('.t-row').forEach(function (r) { var k = r.querySelector('.t-row-key'); var v = r.querySelector('.t-row-val'); if (k&&v) lines.push(k.textContent+': '+v.textContent); });
      return lines.join('\n');
    }
    function addRow(k,v) { var r=ui.el('div','t-row'); r.appendChild(ui.el('div','t-row-key',k)); r.appendChild(ui.el('div','t-row-val',String(v))); rows.appendChild(r); }
    function ipToBin(ip){ var n=ipToInt(ip); if(n===null) return ''; var s=(n>>>0).toString(2); while(s.length<32)s='0'+s; return s.replace(/(.{8})/g,'$1.').slice(0,-1); }

    function render() {
      err.textContent = ''; rows.textContent = '';
      var raw = input.value.trim();
      if (!raw) return;
      var m = raw.match(/^(.+?)\/(\d+)$/);
      if (!m) { err.textContent = '格式应为 IPv4/prefix，例如 192.168.1.0/24'; return; }
      var ip = ipToInt(m[1]);
      var prefix = parseInt(m[2], 10);
      if (ip === null) { err.textContent = 'IPv4 地址无效'; return; }
      if (!(prefix >= 0 && prefix <= 32)) { err.textContent = '前缀长度应为 0-32'; return; }
      var mask = maskFromPrefix(prefix);
      var network = (ip & mask) >>> 0;
      var broadcast = (network | (~mask >>> 0)) >>> 0;
      var total = Math.pow(2, 32 - prefix);
      var hosts = prefix >= 31 ? total : Math.max(0, total - 2);
      var first = prefix >= 31 ? network : (network + 1) >>> 0;
      var last = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;
      var klass = prefix >= 24 ? 'C 或更小' : prefix >= 16 ? 'B' : prefix >= 8 ? 'A' : '超大网段';
      addRow('输入', raw);
      addRow('IP 地址', intToIp(ip));
      addRow('网络地址', intToIp(network));
      addRow('广播地址', intToIp(broadcast));
      addRow('子网掩码', intToIp(mask));
      addRow('反掩码', intToIp((~mask)>>>0));
      addRow('前缀长度', '/' + prefix);
      addRow('地址总数', total.toLocaleString());
      addRow('可用主机数', hosts.toLocaleString());
      addRow('主机范围', prefix === 32 ? intToIp(network) : (intToIp(first) + ' - ' + intToIp(last)));
      addRow('网络类别(粗略)', klass);
      addRow('掩码二进制', ipToBin(intToIp(mask)));
      var tip = testIp.value.trim();
      if (tip) {
        var tn = ipToInt(tip);
        if (tn === null) addRow('测试 IP', tip + '（格式无效）');
        else {
          var inNet = ((tn & mask) >>> 0) === network;
          addRow('测试 IP', intToIp(tn) + (inNet ? ' — 属于该子网' : ' — 不属于该子网'));
        }
      }
    }

    input.addEventListener('input', ui.debounce(render, 120));
    testIp.addEventListener('input', ui.debounce(render, 120));
    input.value = '192.168.1.0/24';
    render();
    return { root: root, focus: function(){input.focus();}, find: function(){input.focus(); input.select(); return true;} };
  }

  var instance = null;
  TB.register({
    id: 'cidr',
    group: '时间与计算',
    title: 'CIDR 计算器',
    desc: 'IPv4 子网/CIDR 计算：掩码、范围、主机数',
    icon: 'i-hash',
    keywords: ['cidr', 'subnet', 'ip', 'mask', '子网', '掩码'],
    shortcuts: [{ keys: ['Ctrl', 'F'], label: '查找' }],
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();