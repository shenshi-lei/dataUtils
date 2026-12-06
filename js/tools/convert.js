/* =========================================================
 * 工具：单位换算
 * 常见单位双向换算：长度、质量、温度、面积、体积、速度、时间、数据存储、数据速率。
 * 纯本地计算，不依赖第三方库。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var ui = TB.ui;

  /* ---------------- 单位定义 ---------------- */

  var CATEGORIES = [
    {
      id: 'length',
      label: '长度',
      base: 'm',
      units: [
        { id: 'km', label: '千米 (km)', factor: 1000 },
        { id: 'm', label: '米 (m)', factor: 1 },
        { id: 'dm', label: '分米 (dm)', factor: 0.1 },
        { id: 'cm', label: '厘米 (cm)', factor: 0.01 },
        { id: 'mm', label: '毫米 (mm)', factor: 0.001 },
        { id: 'um', label: '微米 (μm)', factor: 0.000001 },
        { id: 'nm', label: '纳米 (nm)', factor: 0.000000001 },
        { id: 'mi', label: '英里 (mi)', factor: 1609.344 },
        { id: 'yd', label: '码 (yd)', factor: 0.9144 },
        { id: 'ft', label: '英尺 (ft)', factor: 0.3048 },
        { id: 'in', label: '英寸 (in)', factor: 0.0254 },
        { id: 'nmi', label: '海里 (nmi)', factor: 1852 }
      ]
    },
    {
      id: 'mass',
      label: '质量',
      base: 'kg',
      units: [
        { id: 't', label: '吨 (t)', factor: 1000 },
        { id: 'kg', label: '千克 (kg)', factor: 1 },
        { id: 'g', label: '克 (g)', factor: 0.001 },
        { id: 'mg', label: '毫克 (mg)', factor: 0.000001 },
        { id: 'ug', label: '微克 (μg)', factor: 0.000000001 },
        { id: 'lb', label: '磅 (lb)', factor: 0.45359237 },
        { id: 'oz', label: '盎司 (oz)', factor: 0.028349523125 },
        { id: 'ct', label: '克拉 (ct)', factor: 0.0002 }
      ]
    },
    {
      id: 'temperature',
      label: '温度',
      special: 'temperature',
      units: [
        { id: 'c', label: '摄氏度 (°C)' },
        { id: 'f', label: '华氏度 (°F)' },
        { id: 'k', label: '开尔文 (K)' }
      ]
    },
    {
      id: 'area',
      label: '面积',
      base: 'm2',
      units: [
        { id: 'km2', label: '平方千米 (km²)', factor: 1000000 },
        { id: 'ha', label: '公顷 (ha)', factor: 10000 },
        { id: 'm2', label: '平方米 (m²)', factor: 1 },
        { id: 'dm2', label: '平方分米 (dm²)', factor: 0.01 },
        { id: 'cm2', label: '平方厘米 (cm²)', factor: 0.0001 },
        { id: 'mm2', label: '平方毫米 (mm²)', factor: 0.000001 },
        { id: 'mu', label: '亩', factor: 666.6666666666666 },
        { id: 'ac', label: '英亩 (ac)', factor: 4046.8564224 },
        { id: 'ft2', label: '平方英尺 (ft²)', factor: 0.09290304 },
        { id: 'in2', label: '平方英寸 (in²)', factor: 0.00064516 }
      ]
    },
    {
      id: 'volume',
      label: '体积',
      base: 'l',
      units: [
        { id: 'm3', label: '立方米 (m³)', factor: 1000 },
        { id: 'l', label: '升 (L)', factor: 1 },
        { id: 'ml', label: '毫升 (mL)', factor: 0.001 },
        { id: 'cm3', label: '立方厘米 (cm³)', factor: 0.001 },
        { id: 'gal_us', label: '美制加仑 (gal)', factor: 3.785411784 },
        { id: 'gal_uk', label: '英制加仑 (gal)', factor: 4.54609 },
        { id: 'floz_us', label: '美制液盎司 (fl oz)', factor: 0.0295735295625 },
        { id: 'cup', label: '杯 (US cup)', factor: 0.2365882365 }
      ]
    },
    {
      id: 'speed',
      label: '速度',
      base: 'mps',
      units: [
        { id: 'mps', label: '米/秒 (m/s)', factor: 1 },
        { id: 'kmh', label: '千米/时 (km/h)', factor: 1 / 3.6 },
        { id: 'mph', label: '英里/时 (mph)', factor: 0.44704 },
        { id: 'kn', label: '节 (kn)', factor: 0.5144444444444445 },
        { id: 'fps', label: '英尺/秒 (ft/s)', factor: 0.3048 },
        { id: 'mach', label: '马赫 (标准大气)', factor: 340.29 }
      ]
    },
    {
      id: 'time',
      label: '时间',
      base: 's',
      units: [
        { id: 'us', label: '微秒 (μs)', factor: 0.000001 },
        { id: 'ms', label: '毫秒 (ms)', factor: 0.001 },
        { id: 's', label: '秒 (s)', factor: 1 },
        { id: 'min', label: '分钟 (min)', factor: 60 },
        { id: 'h', label: '小时 (h)', factor: 3600 },
        { id: 'd', label: '天 (d)', factor: 86400 },
        { id: 'wk', label: '周 (wk)', factor: 604800 },
        { id: 'mo', label: '月 (30天)', factor: 2592000 },
        { id: 'y', label: '年 (365天)', factor: 31536000 }
      ]
    },
    {
      id: 'data',
      label: '数据存储',
      base: 'B',
      note: '二进制(IEC): 1 KiB = 1024 B；十进制(SI): 1 KB = 1000 B。',
      units: [
        { id: 'bit', label: '比特 (bit)', factor: 0.125 },
        { id: 'B', label: '字节 (B)', factor: 1 },
        { id: 'KB', label: '千字节 (KB, 1000)', factor: 1000 },
        { id: 'KiB', label: '千比字节 (KiB, 1024)', factor: 1024 },
        { id: 'MB', label: '兆字节 (MB, 1000)', factor: 1000000 },
        { id: 'MiB', label: '兆比字节 (MiB, 1024)', factor: 1048576 },
        { id: 'GB', label: '吉字节 (GB, 1000)', factor: 1000000000 },
        { id: 'GiB', label: '吉比字节 (GiB, 1024)', factor: 1073741824 },
        { id: 'TB', label: '太字节 (TB, 1000)', factor: 1000000000000 },
        { id: 'TiB', label: '太比字节 (TiB, 1024)', factor: 1099511627776 }
      ]
    },
    {
      id: 'datarate',
      label: '数据速率',
      base: 'bps',
      note: '带宽常用 bit/s；下载速度常用 Byte/s。1 Byte/s = 8 bit/s。',
      units: [
        { id: 'bps', label: 'bit/s (bps)', factor: 1 },
        { id: 'Kbps', label: 'Kbit/s (Kbps)', factor: 1000 },
        { id: 'Kibps', label: 'Kibit/s (Kibps, 1024)', factor: 1024 },
        { id: 'Mbps', label: 'Mbit/s (Mbps)', factor: 1000000 },
        { id: 'Mibps', label: 'Mibit/s (Mibps, 1024²)', factor: 1048576 },
        { id: 'Gbps', label: 'Gbit/s (Gbps)', factor: 1000000000 },
        { id: 'Tbps', label: 'Tbit/s (Tbps)', factor: 1000000000000 },
        { id: 'Bps', label: 'Byte/s (B/s)', factor: 8 },
        { id: 'KBps', label: 'KB/s (1000)', factor: 8000 },
        { id: 'KiBps', label: 'KiB/s (1024)', factor: 8192 },
        { id: 'MBps', label: 'MB/s (1000)', factor: 8000000 },
        { id: 'MiBps', label: 'MiB/s (1024)', factor: 8388608 },
        { id: 'GBps', label: 'GB/s (1000)', factor: 8000000000 },
        { id: 'GiBps', label: 'GiB/s (1024)', factor: 8589934592 }
      ]
    },
    {
      id: 'pressure',
      label: '压力',
      base: 'Pa',
      units: [
        { id: 'Pa', label: '帕斯卡 (Pa)', factor: 1 },
        { id: 'hPa', label: '百帕 (hPa)', factor: 100 },
        { id: 'kPa', label: '千帕 (kPa)', factor: 1000 },
        { id: 'MPa', label: '兆帕 (MPa)', factor: 1000000 },
        { id: 'bar', label: '巴 (bar)', factor: 100000 },
        { id: 'mbar', label: '毫巴 (mbar)', factor: 100 },
        { id: 'psi', label: '磅力/平方英寸 (psi)', factor: 6894.757293168361 },
        { id: 'ksi', label: '千磅力/平方英寸 (ksi)', factor: 6894757.293168361 },
        { id: 'atm', label: '标准大气压 (atm)', factor: 101325 },
        { id: 'mmHg', label: '毫米汞柱 (mmHg)', factor: 133.32236842105263 },
        { id: 'inHg', label: '英寸汞柱 (inHg)', factor: 3386.389 },
        { id: 'torr', label: '托 (Torr)', factor: 133.32236842105263 },
        { id: 'kgfcm2', label: '千克力/平方厘米 (kgf/cm²)', factor: 98066.5 }
      ]
    },
    {
      id: 'energy',
      label: '能量',
      base: 'J',
      units: [
        { id: 'J', label: '焦耳 (J)', factor: 1 },
        { id: 'kJ', label: '千焦 (kJ)', factor: 1000 },
        { id: 'MJ', label: '兆焦 (MJ)', factor: 1000000 },
        { id: 'Wh', label: '瓦时 (Wh)', factor: 3600 },
        { id: 'kWh', label: '千瓦时 (kWh)', factor: 3600000 },
        { id: 'cal', label: '卡路里 (cal)', factor: 4.184 },
        { id: 'kcal', label: '千卡/大卡 (kcal)', factor: 4184 },
        { id: 'BTU', label: '英热单位 (BTU)', factor: 1055.05585262 },
        { id: 'ftlb', label: '英尺·磅力 (ft·lbf)', factor: 1.3558179483314004 },
        { id: 'eV', label: '电子伏特 (eV)', factor: 1.602176634e-19 }
      ]
    },
    {
      id: 'power',
      label: '功率',
      base: 'W',
      units: [
        { id: 'W', label: '瓦特 (W)', factor: 1 },
        { id: 'kW', label: '千瓦 (kW)', factor: 1000 },
        { id: 'MW', label: '兆瓦 (MW)', factor: 1000000 },
        { id: 'GW', label: '吉瓦 (GW)', factor: 1000000000 },
        { id: 'hp', label: '马力 (hp, metric)', factor: 735.49875 },
        { id: 'hp_us', label: '马力 (hp, US)', factor: 745.6998715822702 },
        { id: 'ps', label: '公制马力 (PS)', factor: 735.49875 },
        { id: 'ftlb_s', label: '英尺·磅力/秒 (ft·lbf/s)', factor: 1.3558179483314004 },
        { id: 'BTU_h', label: 'BTU/小时 (BTU/h)', factor: 0.2930710701722222 }
      ]
    },
    {
      id: 'force',
      label: '力',
      base: 'N',
      units: [
        { id: 'N', label: '牛顿 (N)', factor: 1 },
        { id: 'kN', label: '千牛 (kN)', factor: 1000 },
        { id: 'MN', label: '兆牛 (MN)', factor: 1000000 },
        { id: 'dyn', label: '达因 (dyn)', factor: 0.00001 },
        { id: 'kgf', label: '千克力 (kgf)', factor: 9.80665 },
        { id: 'gf', label: '克力 (gf)', factor: 0.00980665 },
        { id: 'lbf', label: '磅力 (lbf)', factor: 4.4482216152605 },
        { id: 'ozf', label: '盎司力 (ozf)', factor: 0.27801385095378125 },
        { id: 'kip', label: '千磅力 (kip)', factor: 4448.2216152605 }
      ]
    },
    {
      id: 'angle',
      label: '角度',
      base: 'deg',
      units: [
        { id: 'deg', label: '度 (°)', factor: 1 },
        { id: 'rad', label: '弧度 (rad)', factor: 57.29577951308232 },
        { id: 'grad', label: '百分度 (gon)', factor: 0.9 },
        { id: 'arcmin', label: '角分 (′)', factor: 1 / 60 },
        { id: 'arcsec', label: '角秒 (″)', factor: 1 / 3600 },
        { id: 'turn', label: '圈 (turn)', factor: 360 },
        { id: 'mrad', label: '毫弧度 (mrad)', factor: 0.05729577951308232 }
      ]
    },
    {
      id: 'frequency',
      label: '频率',
      base: 'Hz',
      units: [
        { id: 'Hz', label: '赫兹 (Hz)', factor: 1 },
        { id: 'kHz', label: '千赫兹 (kHz)', factor: 1000 },
        { id: 'MHz', label: '兆赫兹 (MHz)', factor: 1000000 },
        { id: 'GHz', label: '吉赫兹 (GHz)', factor: 1000000000 },
        { id: 'THz', label: '太赫兹 (THz)', factor: 1000000000000 },
        { id: 'rpm', label: '转/分 (rpm)', factor: 1 / 60 },
        { id: 'rps', label: '转/秒 (rps)', factor: 1 }
      ]
    },
    {
      id: 'fuel',
      label: '油耗',
      base: 'L100km',
      note: 'L/100km 与 mpg 为反比关系，已按常用换算处理。',
      special: 'fuel',
      units: [
        { id: 'L100km', label: '升/百公里 (L/100km)' },
        { id: 'kmL', label: '公里/升 (km/L)' },
        { id: 'mpg_us', label: '英里/加仑 (US mpg)' },
        { id: 'mpg_uk', label: '英里/加仑 (UK mpg)' }
      ]
    }
  ];

  /* ---------------- 数值处理 ---------------- */

  function trimZeros(text) {
    if (text.indexOf('e') !== -1 || text.indexOf('E') !== -1) return text;
    if (text.indexOf('.') === -1) return text;
    return text.replace(/\.?0+$/, '');
  }

  function formatNumber(value) {
    if (!isFinite(value)) return String(value);
    if (Object.is(value, -0)) value = 0;
    var abs = Math.abs(value);
    if (abs !== 0 && (abs >= 1e15 || abs < 1e-6)) {
      return trimZeros(value.toExponential(10));
    }
    // Use toPrecision for stable rounding, then trim.
    var text = value.toPrecision(12);
    // toPrecision may return exponential for very small/large; normalize common case
    if (text.indexOf('e') !== -1) {
      var num = Number(text);
      if (Math.abs(num) >= 1e-6 && Math.abs(num) < 1e15) {
        // format with enough decimals
        var fixed = num.toFixed(12);
        return trimZeros(fixed);
      }
      return trimZeros(text);
    }
    return trimZeros(text);
  }

  function parseInput(text) {
    var raw = String(text === null || text === undefined ? '' : text).trim();
    if (!raw) return null;
    // allow comma as decimal? no, keep strict; allow spaces
    raw = raw.replace(/,/g, '');
    if (!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(raw)) {
      return NaN;
    }
    var n = Number(raw);
    return n;
  }

  function toBase(category, value, unitId) {
    if (category.special === 'temperature') {
      if (unitId === 'c') return value;
      if (unitId === 'f') return (value - 32) * 5 / 9;
      if (unitId === 'k') return value - 273.15;
      return NaN;
    }
    if (category.special === 'fuel') {
      // base: L/100km
      if (unitId === 'L100km') return value;
      if (unitId === 'kmL') return value === 0 ? Infinity : 100 / value;
      if (unitId === 'mpg_us') return value === 0 ? Infinity : 235.2145832947464 / value;
      if (unitId === 'mpg_uk') return value === 0 ? Infinity : 282.48093633182237 / value;
      return NaN;
    }
    var unit = findUnit(category, unitId);
    if (!unit) return NaN;
    return value * unit.factor;
  }

  function fromBase(category, baseValue, unitId) {
    if (category.special === 'temperature') {
      if (unitId === 'c') return baseValue;
      if (unitId === 'f') return baseValue * 9 / 5 + 32;
      if (unitId === 'k') return baseValue + 273.15;
      return NaN;
    }
    if (category.special === 'fuel') {
      if (unitId === 'L100km') return baseValue;
      if (unitId === 'kmL') return baseValue === 0 ? Infinity : 100 / baseValue;
      if (unitId === 'mpg_us') return baseValue === 0 ? Infinity : 235.2145832947464 / baseValue;
      if (unitId === 'mpg_uk') return baseValue === 0 ? Infinity : 282.48093633182237 / baseValue;
      return NaN;
    }
    var unit = findUnit(category, unitId);
    if (!unit) return NaN;
    return baseValue / unit.factor;
  }

  function findUnit(category, id) {
    for (var i = 0; i < category.units.length; i++) {
      if (category.units[i].id === id) return category.units[i];
    }
    return null;
  }

  function findCategory(id) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === id) return CATEGORIES[i];
    }
    return CATEGORIES[0];
  }

  /* ---------------- UI ---------------- */

  function build() {
    var state = { categoryId: 'length', fromUnit: 'm', toUnit: 'km', value: '1' };

    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-shuffle', title: '单位换算', desc: '长度、质量、温度、面积、体积、速度、时间、数据存储与数据速率的常用单位换算，本地计算，支持复制所有结果。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var catSelect = ui.el('select', 't-select');
    catSelect.setAttribute('aria-label', '换算类别');
    CATEGORIES.forEach(function (cat) {
      var opt = ui.el('option', '', cat.label);
      opt.value = cat.id;
      catSelect.appendChild(opt);
    });
    options.appendChild(ui.field('类别', catSelect));

    var swapBtn = ui.miniButton('交换单位', {
      icon: 'i-replace',
      title: '交换源单位与目标单位',
      onClick: function () {
        var tmp = state.fromUnit;
        state.fromUnit = state.toUnit;
        state.toUnit = tmp;
        syncUnitSelects();
        render();
      }
    });
    options.appendChild(swapBtn);
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      var cat = findCategory(state.categoryId);
      var samples = { temperature: '100', data: '1024', datarate: '100', pressure: '101325', energy: '1', power: '1', force: '100', angle: '180', frequency: '60', fuel: '7.5', length: '1', mass: '1', area: '1', volume: '1', speed: '100', time: '3600' };
      valueInput.value = samples[cat.id] || '1';
      state.value = valueInput.value;
      render();
    } }));
    actions.appendChild(ui.miniButton('复制结果', { icon: 'i-copy', onClick: function () { ui.copyText(resultText()).then(function(ok){ ui.toast(ok?'已复制':'复制失败'); }); } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { valueInput.value = ''; state.value = ''; render(); valueInput.focus(); } }));
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    /* 左侧：输入 */
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('输入'));
    var leftBody = ui.el('div', 't-col-body');

    var valueInput = ui.el('input', 't-input');
    valueInput.type = 'text';
    valueInput.inputMode = 'decimal';
    valueInput.placeholder = '输入数值，例如 1024 或 3.5e6';
    valueInput.setAttribute('aria-label', '数值');

    var fromSelect = ui.el('select', 't-select');
    fromSelect.setAttribute('aria-label', '源单位');

    var inputRow = ui.el('div', 't-inline');
    inputRow.appendChild(valueInput);
    inputRow.appendChild(fromSelect);
    leftBody.appendChild(ui.field('数值', inputRow));

    var toSelect = ui.el('select', 't-select');
    toSelect.setAttribute('aria-label', '目标单位');
    leftBody.appendChild(ui.field('目标单位', toSelect));

    var quickNote = ui.el('div', 't-note');
    quickNote.hidden = true;
    leftBody.appendChild(quickNote);

    var presets = ui.el('div', 't-inline');
    presets.style.flexWrap = 'wrap';
    presets.style.gap = '6px';
    leftBody.appendChild(ui.field('快捷数值', presets));

    var errorBox = ui.el('p', 't-error');
    leftBody.appendChild(errorBox);
    left.appendChild(leftBody);

    /* 右侧：结果 */
    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('换算结果', {
      actions: [ui.copyButton(function () { return resultText(); }, '复制结果')]
    }));
    var rightBody = ui.el('div', 't-col-body');
    var resultRows = ui.el('div', 't-rows');
    rightBody.appendChild(resultRows);
    var resultMeta = ui.el('div', 't-stats');
    rightBody.appendChild(resultMeta);
    right.appendChild(rightBody);

    cols.appendChild(left);
    cols.appendChild(right);
    root.appendChild(cols);

    function syncUnitSelects() {
      var cat = findCategory(state.categoryId);
      fromSelect.textContent = '';
      toSelect.textContent = '';
      cat.units.forEach(function (u) {
        var o1 = ui.el('option', '', u.label);
        o1.value = u.id;
        fromSelect.appendChild(o1);
        var o2 = ui.el('option', '', u.label);
        o2.value = u.id;
        toSelect.appendChild(o2);
      });
      if (!findUnit(cat, state.fromUnit)) state.fromUnit = cat.units[0].id;
      if (!findUnit(cat, state.toUnit)) state.toUnit = cat.units[Math.min(1, cat.units.length - 1)].id;
      fromSelect.value = state.fromUnit;
      toSelect.value = state.toUnit;

      quickNote.textContent = '';
      if (cat.note) {
        quickNote.className = 't-note';
        quickNote.appendChild(ui.icon('i-alert'));
        quickNote.appendChild(ui.el('span', '', cat.note));
        quickNote.hidden = false;
      } else {
        quickNote.hidden = true;
      }
    }

    function resultText() {
      var lines = [];
      resultRows.querySelectorAll('.t-row').forEach(function (row) {
        var k = row.querySelector('.t-row-key');
        var v = row.querySelector('.t-row-val');
        if (k && v) lines.push(k.textContent + ': ' + v.textContent);
      });
      return lines.join('\n');
    }

    function renderPresets() {
    presets.textContent = '';
    var cat = state.categoryId;
    var presetMap = {
      temperature: ['0', '25', '100', '-40'],
      data: ['1', '1024', '1048576', '1073741824'],
      datarate: ['1', '100', '1024', '1000'],
      pressure: ['1', '101325', '14.7', '1'],
      energy: ['1', '1000', '3600', '1'],
      power: ['1', '1000', '745.7', '1'],
      force: ['1', '9.80665', '1000', '1'],
      angle: ['1', '90', '180', '3.14159'],
      frequency: ['50', '60', '1000', '2400'],
      fuel: ['5', '7.5', '10', '30']
    };
    var vals = presetMap[cat] || ['1', '10', '100', '1000'];
    // dedupe simple
    var seen = {};
    vals = vals.filter(function (v) { if (seen[v]) return false; seen[v] = true; return true; }).slice(0, 4);
    vals.forEach(function (v) {
      var b = ui.miniButton(v, { onClick: function () { valueInput.value = v; state.value = v; render(); } });
      presets.appendChild(b);
    });
  }

    function render() {
      var cat = findCategory(state.categoryId);
      errorBox.textContent = '';
      resultRows.textContent = '';
      resultMeta.textContent = '';
      renderPresets();

      var raw = valueInput.value;
      var n = parseInput(raw);
      if (n === null) {
        resultMeta.appendChild(ui.el('span', 't-stat', '输入数值后显示所有单位换算结果'));
        return;
      }
      if (isNaN(n)) {
        errorBox.textContent = '请输入有效数字（支持小数和科学计数法，如 3.5e6）';
        return;
      }

      var baseValue = toBase(cat, n, state.fromUnit);
      if (!isFinite(baseValue)) {
        errorBox.textContent = '计算结果超出范围';
        return;
      }

      var fromUnit = findUnit(cat, state.fromUnit);
      var toUnit = findUnit(cat, state.toUnit);
      var targetValue = fromBase(cat, baseValue, state.toUnit);

      // Highlight primary conversion
      var primary = ui.el('div', 't-row');
      primary.style.background = 'var(--accent-soft)';
      primary.appendChild(ui.el('div', 't-row-key', '结果'));
      var primaryVal = ui.el('div', 't-row-val', formatNumber(targetValue) + ' ' + (toUnit ? toUnit.label.replace(/.*\((.*)\).*/, '$1') : state.toUnit));
      primaryVal.style.fontWeight = '700';
      primaryVal.style.color = 'var(--accent-ink)';
      primary.appendChild(primaryVal);
      var primaryAct = ui.el('div', 't-row-act');
      primaryAct.appendChild(ui.miniButton('', {
        icon: 'i-copy',
        title: '复制结果',
        onClick: function () {
          ui.copyText(formatNumber(targetValue)).then(function (ok) { ui.toast(ok ? '已复制' : '复制失败'); });
        }
      }));
      primary.appendChild(primaryAct);
      resultRows.appendChild(primary);

      cat.units.forEach(function (u) {
        if (u.id === state.toUnit) return;
        var val = fromBase(cat, baseValue, u.id);
        var row = ui.el('div', 't-row');
        row.appendChild(ui.el('div', 't-row-key', u.label));
        row.appendChild(ui.el('div', 't-row-val', formatNumber(val)));
        var act = ui.el('div', 't-row-act');
        act.appendChild(ui.miniButton('', {
          icon: 'i-copy',
          title: '复制',
          onClick: function (v) {
            return function () { ui.copyText(formatNumber(v)).then(function (ok) { ui.toast(ok ? '已复制' : '复制失败'); }); };
          }(val)
        }));
        row.appendChild(act);
        resultRows.appendChild(row);
      });

      resultMeta.appendChild(ui.el('span', 't-stat', '源: ' + formatNumber(n) + ' ' + (fromUnit ? fromUnit.label : state.fromUnit)));
      resultMeta.appendChild(ui.el('span', 't-stat', '共 ' + cat.units.length + ' 个单位'));
    }

    catSelect.addEventListener('change', function () {
      state.categoryId = catSelect.value;
      var cat = findCategory(state.categoryId);
      state.fromUnit = cat.units[0].id;
      state.toUnit = cat.units[Math.min(1, cat.units.length - 1)].id;
      syncUnitSelects();
      render();
    });
    fromSelect.addEventListener('change', function () { state.fromUnit = fromSelect.value; render(); });
    toSelect.addEventListener('change', function () { state.toUnit = toSelect.value; render(); });
    valueInput.addEventListener('input', ui.debounce(render, 80));

    // initial
    catSelect.value = state.categoryId;
    syncUnitSelects();
    valueInput.value = state.value;
    render();

    return {
      root: root,
      run: render,
      focus: function () { valueInput.focus(); },
      find: function () {
        valueInput.focus();
        valueInput.select();
        return true;
      }
    };
  }

  var instance = null;
  TB.register({
    id: 'convert',
    group: '时间与计算',
    title: '单位换算',
    desc: '长度、质量、温度、面积、体积、速度、时间、数据、压力、能量、功率等换算',
    icon: 'i-shuffle',
    keywords: ['convert', 'unit', 'length', 'weight', 'temperature', 'data', 'pressure', 'energy', 'power', 'force', 'angle', 'frequency', 'fuel', '换算', '单位', '压力', '能量', '功率', '力', '角度', '频率', '油耗'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '重新计算' },
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();