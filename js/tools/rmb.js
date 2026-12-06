/* =========================================================
 * 工具：金额大写
 * 数字与人民币中文大写互转。纯本地计算。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var NUM = '零壹贰叁肆伍陆柒捌玖';
  var UNITS = ['', '拾', '佰', '仟'];
  var BIG = ['', '万', '亿', '万亿'];

  function intToChinese(str) {
    str = String(str).replace(/^0+/, '') || '0';
    if (str === '0') return '零';
    if (!/^\d+$/.test(str)) throw new Error('整数部分不是合法数字');

    var groups = [];
    for (var end = str.length; end > 0; end -= 4) {
      groups.unshift(str.slice(Math.max(0, end - 4), end));
    }

    var out = '';
    for (var g = 0; g < groups.length; g++) {
      var group = groups[g];
      var groupOut = '';
      var zero = false;
      var leadingZeros = 0;
      for (var k = 0; k < group.length - 1; k++) {
        if (group.charAt(k) === '0') leadingZeros++;
        else break;
      }

      for (var j = 0; j < group.length; j++) {
        var digit = group.charCodeAt(j) - 48;
        var pos = group.length - 1 - j;
        if (digit === 0) {
          zero = true;
        } else {
          if (zero && groupOut) groupOut += '零';
          groupOut += NUM.charAt(digit) + UNITS[pos];
          zero = false;
        }
      }

      if (groupOut) {
        if (out && leadingZeros > 0 && out.charAt(out.length - 1) !== '零') out += '零';
        out += groupOut;
        var bigIndex = groups.length - 1 - g;
        if (bigIndex > 0) out += BIG[bigIndex];
      }
    }

    return out.replace(/零+/g, '零').replace(/零$/, '');
  }

  function splitMoney(text) {
    var raw = String(text == null ? '' : text).trim()
      .replace(/[¥￥]/g, '')
      .replace(/,/g, '')
      .replace(/\s+/g, '')
      .replace(/元$/, '');

    if (!raw) throw new Error('请输入金额');
    if (!/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(raw)) throw new Error('金额格式不正确，例如 12345.67');

    var negative = raw.charAt(0) === '-';
    raw = raw.replace(/^[-+]/, '');

    var dot = raw.indexOf('.');
    var intPart = dot === -1 ? raw : raw.slice(0, dot);
    var fracPart = dot === -1 ? '' : raw.slice(dot + 1);
    intPart = intPart.replace(/^0+/, '') || '0';

    if (intPart.length > 15) throw new Error('整数部分最多支持 15 位（万亿级）');

    fracPart = fracPart.replace(/\D/g, '');
    var digits = (fracPart + '000').slice(0, 3);
    var cents = Number(digits.slice(0, 2));
    if (Number(digits.charAt(2)) >= 5) cents += 1;

    var bigInt = BigInt(intPart);
    if (cents >= 100) {
      cents -= 100;
      bigInt += BigInt(1);
    }

    return { negative: negative, int: bigInt.toString(), cents: cents };
  }

  function toRmb(text, withPrefix) {
    var money = splitMoney(text);
    var integer = money.int;
    var cents = money.cents;
    var jiao = Math.floor(cents / 10);
    var fen = cents % 10;

    var out;
    if (integer === '0' && cents === 0) {
      out = '零元整';
    } else {
      out = intToChinese(integer) + '元';
      if (cents === 0) {
        out += '整';
      } else {
        if (jiao > 0) out += NUM.charAt(jiao) + '角';
        else if (fen > 0) out += '零';
        if (fen > 0) out += NUM.charAt(fen) + '分';
        else if (jiao > 0) out += '整';
      }
    }

    return (money.negative ? '负' : '') + (withPrefix ? '人民币' : '') + out;
  }

  function cnCharToDigit(ch) {
    var index = NUM.indexOf(ch);
    return index >= 0 ? index : -1;
  }

  function cnIntToNumber(text) {
    var s = String(text || '').replace(/[零〇]/g, '零');
    var total = 0;
    var section = 0;
    var number = 0;
    var seen = false;

    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch === '零') { seen = true; continue; }

      var digit = cnCharToDigit(ch);
      if (digit >= 0) {
        number = digit;
        seen = true;
        continue;
      }

      if (ch === '拾' || ch === '佰' || ch === '仟') {
        var unit = ch === '拾' ? 10 : ch === '佰' ? 100 : 1000;
        section += (number || 1) * unit;
        number = 0;
        seen = true;
        continue;
      }

      if (ch === '万') {
        section = (section + number) * 10000;
        total += section;
        section = 0;
        number = 0;
        seen = true;
        continue;
      }

      if (ch === '亿') {
        total = (total + section + number) * 100000000;
        section = 0;
        number = 0;
        seen = true;
        continue;
      }

      throw new Error('无法识别的大写字符：' + ch);
    }

    if (!seen) throw new Error('请输入人民币大写金额');
    return total + section + number;
  }

  function fromRmb(text) {
    var raw = String(text == null ? '' : text).trim().replace(/\s+/g, '');
    if (!raw) throw new Error('请输入大写金额');

    var negative = /^负/.test(raw);
    raw = raw.replace(/^负/, '').replace(/^人民币/, '').replace(/[整正]$/, '').replace(/圆/g, '元');

    if (!raw) throw new Error('请输入大写金额');

    var parts = raw.split('元');
    if (parts.length > 2) throw new Error('大写金额中只能有一个「元」');

    var integerPart = parts[0] || '零';
    var fractionPart = parts[1] || '';
    var integer = cnIntToNumber(integerPart);

    var jiao = 0;
    var fen = 0;
    var jiaoMatch = /([零壹贰叁肆伍陆柒捌玖])角/.exec(fractionPart);
    var fenMatch = /([零壹贰叁肆伍陆柒捌玖])分/.exec(fractionPart);
    if (jiaoMatch) jiao = cnCharToDigit(jiaoMatch[1]);
    if (fenMatch) fen = cnCharToDigit(fenMatch[1]);
    if (jiao < 0 || fen < 0) throw new Error('角分部分格式不正确');

    var cents = jiao * 10 + fen;
    var text = (negative ? '-' : '') + integer + '.' + ('0' + cents).slice(-2);

    return {
      text: text,
      detail: '整数 ' + integer + ' 元' + (jiao || fen ? '，' + jiao + ' 角 ' + fen + ' 分' : '')
    };
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-calc',
      title: '金额大写',
      desc: '数字与人民币中文大写互转，支持负数、角分与万亿级金额。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    var modeSeg = ui.segmented([
      { value: 'num', label: '数字 → 大写' },
      { value: 'cn', label: '大写 → 数字' }
    ], { value: 'num', ariaLabel: '转换方向', onChange: function () { applyExample(); } });
    options.appendChild(modeSeg.root);
    var prefixBox = ui.checkbox('加「人民币」前缀', { checked: false });
    options.appendChild(prefixBox.label);
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: applyExample }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      input.value = ''; output.value = ''; err.textContent = ''; rows.textContent = '';
    } }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-sparkles'));
    runBtn.appendChild(document.createTextNode('转换'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('输入', { actions: [ui.copyButton(function () { return input.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.textarea('输入金额，例如 12345.67', { label: '输入金额' });
    input.classList.add('is-mono-big');
    leftBody.appendChild(input);
    var err = ui.el('p', 't-error');
    leftBody.appendChild(err);
    leftBody.appendChild(ui.note('大写规则：壹贰叁肆伍陆柒捌玖、拾佰仟万亿，角分四舍五入到两位。', 'info', 'i-lock'));
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('结果', { actions: [ui.copyButton(function () { return output.value; }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var output = ui.textarea('', { readonly: true, label: '转换结果' });
    output.classList.add('is-mono-big');
    rightBody.appendChild(output);
    var rows = ui.el('div', 't-rows');
    rightBody.appendChild(rows);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    function addRow(key, value) {
      var row = ui.el('div', 't-row');
      row.appendChild(ui.el('div', 't-row-key', key));
      row.appendChild(ui.el('div', 't-row-val', String(value)));
      rows.appendChild(row);
    }

    function applyExample() {
      if (modeSeg.value === 'num') input.value = '123456789.05';
      else input.value = '人民币壹亿贰仟叁佰肆拾伍万陆仟柒佰捌拾玖元零伍分';
      run();
    }

    function run() {
      err.textContent = '';
      rows.textContent = '';
      var raw = input.value.trim();
      if (!raw) { output.value = ''; return; }

      try {
        if (modeSeg.value === 'num') {
          var before = splitMoney(raw);
          output.value = toRmb(raw, prefixBox.input.checked);
          addRow('输入金额', (before.negative ? '-' : '') + before.int + '.' + ('0' + before.cents).slice(-2));
          addRow('大写金额', output.value);
          addRow('整数部分', intToChinese(before.int));
          addRow('角分', Math.floor(before.cents / 10) + ' 角 ' + (before.cents % 10) + ' 分');
        } else {
          var parsed = fromRmb(raw);
          output.value = parsed.text;
          addRow('解析结果', parsed.text);
          addRow('拆分说明', parsed.detail);
          addRow('再转大写', toRmb(parsed.text, prefixBox.input.checked));
        }
      } catch (e) {
        output.value = '';
        err.textContent = e && e.message ? e.message : String(e);
      }
    }

    runBtn.addEventListener('click', run);
    modeSeg.root.addEventListener('change', run);
    prefixBox.input.addEventListener('change', run);
    input.addEventListener('input', ui.debounce(run, 200));
    input.value = '123456789.05';
    run();

    return {
      root: root,
      run: run,
      focus: function () { input.focus(); },
      find: function () { input.focus(); input.select(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'rmb',
    group: '时间与计算',
    title: '金额大写',
    desc: '数字与人民币中文大写互转，支持角分与万亿级',
    icon: 'i-calc',
    keywords: ['rmb', 'money', 'uppercase', '人民币', '大写', '金额', '财务'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '转换' },
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
