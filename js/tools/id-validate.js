/* =========================================================
 * 工具：身份证 / 银行卡校验
 * 校验 18/15 位居民身份证、17 位补校验位，以及银行卡 Luhn 校验
 * 与卡组织识别。纯本地计算。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var REGIONS = {
    '11': '北京', '12': '天津', '13': '河北', '14': '山西', '15': '内蒙古',
    '21': '辽宁', '22': '吉林', '23': '黑龙江',
    '31': '上海', '32': '江苏', '33': '浙江', '34': '安徽', '35': '福建', '36': '江西', '37': '山东',
    '41': '河南', '42': '湖北', '43': '湖南', '44': '广东', '45': '广西', '46': '海南',
    '50': '重庆', '51': '四川', '52': '贵州', '53': '云南', '54': '西藏',
    '61': '陕西', '62': '甘肃', '63': '青海', '64': '宁夏', '65': '新疆',
    '71': '台湾', '81': '香港', '82': '澳门', '91': '国外'
  };

  var ID_WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  var ID_CODES = '10X98765432';

  function idCheckDigit(first17) {
    var sum = 0;
    for (var i = 0; i < 17; i++) sum += Number(first17.charAt(i)) * ID_WEIGHTS[i];
    return ID_CODES.charAt(sum % 11);
  }

  function parseDate(text) {
    if (!/^\d{8}$/.test(text)) return null;
    var year = Number(text.slice(0, 4));
    var month = Number(text.slice(4, 6));
    var day = Number(text.slice(6, 8));
    var date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
    if (year < 1900 || year > 2100) return null;
    return { date: date, year: year, month: month, day: day };
  }

  function ageOf(date) {
    var now = new Date();
    var age = now.getUTCFullYear() - date.getUTCFullYear();
    var monthDiff = now.getUTCMonth() - date.getUTCMonth();
    if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < date.getUTCDate())) age--;
    return age;
  }

  function formatDate(date) {
    var year = date.getUTCFullYear();
    var month = ('0' + (date.getUTCMonth() + 1)).slice(-2);
    var day = ('0' + date.getUTCDate()).slice(-2);
    return year + '-' + month + '-' + day;
  }

  function checkId18(number) {
    var info = { type: '18 位居民身份证', valid: true, reasons: [], details: [] };
    var region = REGIONS[number.slice(0, 2)];
    if (!region) { info.valid = false; info.reasons.push('地区码 ' + number.slice(0, 2) + ' 未知'); }
    else info.details.push('地区 ' + region);

    var birth = parseDate(number.slice(6, 14));
    if (!birth) { info.valid = false; info.reasons.push('出生日期无效'); }
    else {
      info.details.push('出生 ' + formatDate(birth.date));
      info.details.push('年龄 ' + ageOf(birth.date));
    }

    var expected = idCheckDigit(number.slice(0, 17));
    if (number.charAt(17).toUpperCase() !== expected) {
      info.valid = false;
      info.reasons.push('校验位应为 ' + expected + '，实际为 ' + number.charAt(17).toUpperCase());
    } else {
      info.details.push('校验位通过');
    }

    info.details.push(Number(number.charAt(16)) % 2 === 1 ? '男' : '女');
    return info;
  }

  function checkId15(number) {
    var info = { type: '15 位旧版身份证', valid: true, reasons: [], details: ['旧版号码无校验位'] };
    var region = REGIONS[number.slice(0, 2)];
    if (!region) { info.valid = false; info.reasons.push('地区码 ' + number.slice(0, 2) + ' 未知'); }
    else info.details.push('地区 ' + region);

    var birth = parseDate('19' + number.slice(6, 12));
    if (!birth) { info.valid = false; info.reasons.push('出生日期无效'); }
    else {
      info.details.push('出生 ' + formatDate(birth.date));
      info.details.push('年龄 ' + ageOf(birth.date));
    }

    info.details.push(Number(number.charAt(14)) % 2 === 1 ? '男' : '女');
    return info;
  }

  function checkId17(number) {
    var full = number + idCheckDigit(number);
    var info = checkId18(full);
    return {
      type: '17 位身份证前缀',
      valid: false,
      pending: true,
      full: full,
      reasons: [],
      details: ['补齐校验位后为 ' + full].concat(info.details)
    };
  }

  function cardBrand(number) {
    if (/^4/.test(number)) return { name: 'Visa', lengths: [13, 16, 19] };
    if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(number)) return { name: 'MasterCard', lengths: [16] };
    if (/^3[47]/.test(number)) return { name: 'American Express', lengths: [15] };
    if (/^35/.test(number)) return { name: 'JCB', lengths: [16, 17, 18, 19] };
    if (/^62/.test(number)) return { name: '银联 UnionPay', lengths: [16, 17, 18, 19] };
    if (/^(6011|65|64[4-9])/.test(number)) return { name: 'Discover', lengths: [16, 17, 18, 19] };
    if (/^(30[0-5]|36|38)/.test(number)) return { name: 'Diners Club', lengths: [14, 15, 16, 17, 18, 19] };
    return { name: '未知卡组织', lengths: [] };
  }

  function luhnValid(number) {
    var sum = 0;
    var double = false;
    for (var i = number.length - 1; i >= 0; i--) {
      var digit = Number(number.charAt(i));
      if (double) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      double = !double;
    }
    return sum % 10 === 0;
  }

  function checkBank(number) {
    var brand = cardBrand(number);
    var info = { type: brand.name + ' 银行卡', valid: true, reasons: [], details: [] };
    if (!brand.lengths.length) info.details.push('未识别的卡组织，仅按 Luhn 校验');
    else if (brand.lengths.indexOf(number.length) === -1) {
      info.valid = false;
      info.reasons.push(brand.name + ' 常见长度为 ' + brand.lengths.join(' / ') + '，当前为 ' + number.length + ' 位');
    }
    if (luhnValid(number)) info.details.push('Luhn 校验通过');
    else { info.valid = false; info.reasons.push('Luhn 校验失败（校验位错误）'); }
    info.details.push('长度 ' + number.length + ' 位');
    return info;
  }

  function looksLikeId15(number) {
    if (!REGIONS[number.slice(0, 2)]) return false;
    return !!parseDate('19' + number.slice(6, 12));
  }

  function classify(token) {
    var clean = token.replace(/[^\dXx]/g, '');
    if (clean.length < 12) return null;
    if (/^\d{17}[\dXx]$/.test(clean)) return checkId18(clean.toUpperCase());
    if (/^\d{17}$/.test(clean)) return checkId17(clean);
    if (/^\d{15}$/.test(clean) && !/^(34|37)/.test(clean) && looksLikeId15(clean)) return checkId15(clean);
    if (/^\d{12,19}$/.test(clean)) return checkBank(clean);
    return {
      type: '未知号码',
      valid: false,
      reasons: ['长度为 ' + clean.length + ' 位，无法识别为身份证或银行卡'],
      details: []
    };
  }

  var SAMPLE = [
    '11010519491231002X',
    '4111111111111111',
    '6222021234567894',
    '110105194912310021',
    '11010519491231002'
  ].join('\n');

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-shield',
      title: '身份证 / 银行卡校验',
      desc: '校验居民身份证校验位与出生日期，识别银行卡组织并做 Luhn 校验。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    options.appendChild(ui.el('span', 't-hint', '每行一个号码，支持粘贴整段文本自动提取数字'));
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () { input.value = SAMPLE; run(); } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      input.value = ''; err.textContent = ''; rows.textContent = ''; stats.textContent = '';
    } }));
    actions.appendChild(ui.copyButton(function () {
      var lines = [];
      rows.querySelectorAll('.t-row').forEach(function (row) {
        var key = row.querySelector('.t-row-key');
        var val = row.querySelector('.t-row-val');
        if (key && val) lines.push(key.textContent + ': ' + val.textContent);
      });
      return lines.join('\n');
    }, '复制结果'));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-sparkles'));
    runBtn.appendChild(document.createTextNode('校验'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('号码', { actions: [ui.copyButton(function () { return input.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.textarea('每行一个身份证号或银行卡号…', { label: '号码输入' });
    input.classList.add('is-mono-big');
    input.style.minHeight = '260px';
    leftBody.appendChild(input);
    var err = ui.el('p', 't-error');
    leftBody.appendChild(err);
    leftBody.appendChild(ui.note('校验只验证号码结构与校验位，不能证明号码真实存在。输入号码不会上传。', 'info', 'i-lock'));
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('校验结果'));
    var rightBody = ui.el('div', 't-col-body');
    var stats = ui.el('div', 't-stats');
    rightBody.appendChild(stats);
    var rows = ui.el('div', 't-rows');
    rightBody.appendChild(rows);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    function addRow(key, value, kind) {
      var row = ui.el('div', 't-row');
      if (kind) row.classList.add('is-' + kind);
      var keyNode = ui.el('div', 't-row-key', key);
      var valNode = ui.el('div', 't-row-val', String(value));
      if (kind === 'ok') valNode.style.color = 'var(--ok, #2f9e44)';
      if (kind === 'bad') valNode.style.color = 'var(--danger, #e03131)';
      row.appendChild(keyNode);
      row.appendChild(valNode);
      rows.appendChild(row);
      return row;
    }
    function addStat(label, value) {
      var span = ui.el('span', 't-stat');
      span.appendChild(document.createTextNode(label + ' '));
      span.appendChild(ui.el('b', '', String(value)));
      stats.appendChild(span);
    }

    function run() {
      err.textContent = '';
      rows.textContent = '';
      stats.textContent = '';

      var raw = input.value.trim();
      if (!raw) return;

      var tokens = raw.split(/[\s,，;；、|]+/).map(function (token) {
        return token.trim();
      }).filter(function (token) {
        return /\d{12,}/.test(token);
      });

      if (!tokens.length) { err.textContent = '没有找到 12 位以上的数字号码'; return; }

      var valid = 0;
      var invalid = 0;
      var pending = 0;
      var unknown = 0;

      tokens.slice(0, 300).forEach(function (token, index) {
        var result = classify(token);
        if (!result) return;
        var clean = token.replace(/[^\dXx]/g, '');
        var prefix = '#' + (index + 1) + ' ' + result.type;

        if (result.pending) {
          pending++;
          addRow(prefix, '待补全 · ' + result.details[0], 'warn');
        } else if (result.valid) {
          valid++;
          addRow(prefix, '有效 · ' + result.details.join(' · '), 'ok');
        } else {
          invalid++;
          if (result.type === '未知号码') unknown++;
          addRow(prefix, '无效 · ' + result.reasons.join('；') + (result.details.length ? ' · ' + result.details.join(' · ') : ''), 'bad');
        }
        addRow('  号码', clean);
      });

      addStat('总数', tokens.length);
      addStat('有效', valid);
      addStat('无效', invalid);
      if (pending) addStat('待补全', pending);
      if (unknown) addStat('未知', unknown);
      if (tokens.length > 300) addRow('提示', '输入超过 300 个号码，仅校验前 300 个');
    }

    runBtn.addEventListener('click', run);
    input.addEventListener('input', ui.debounce(run, 400));

    input.value = SAMPLE;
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
    id: 'id-validate',
    group: '开发辅助',
    title: '身份证 / 银行卡校验',
    desc: '身份证校验位与出生日期、银行卡 Luhn 与卡组织识别',
    icon: 'i-shield',
    keywords: ['idcard', 'bankcard', 'luhn', '身份证', '银行卡', '校验', '实名'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '校验' },
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
