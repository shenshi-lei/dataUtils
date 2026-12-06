/* =========================================================
 * 工具：日期计算器
 * 日期间隔、日期加减、工作日、周数、年龄。纯本地计算。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;
  var DF = window.DateFormat;

  var DAY_MS = 86400000;

  function pad(n) { return ('0' + n).slice(-2); }
  function todayText() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function parseDate(text) {
    var raw = String(text || '').trim();
    if (!raw) throw new Error('请输入日期');
    if (DF && DF.parse) return DF.parse(raw, { zone: 'local' }).date;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    if (!m) throw new Error('日期格式应为 YYYY-MM-DD');
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    if (d.getFullYear() !== +m[1] || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[3]) throw new Error('该日期不存在');
    return d;
  }
  function dateText(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function weekdayText(d) {
    var names = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return names[d.getDay()];
  }
  function utcDay(d) { return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); }
  function dayDiff(a, b) { return Math.round((utcDay(b) - utcDay(a)) / DAY_MS); }
  function daysInMonth(year, month) { return new Date(year, month, 0).getDate(); }

  function ymdDiff(a, b) {
    var sign = 1;
    if (utcDay(b) < utcDay(a)) { sign = -1; var t = a; a = b; b = t; }
    var cursor = new Date(a.getTime());
    var y = 0;
    var m = 0;
    var guard = 0;
    /* 先按整年推进，再按月推进；addMonths 会把月末日期截断到目标月最后一天 */
    while (guard++ < 10000) {
      var nextYear = addMonths(cursor, 12);
      if (utcDay(nextYear) > utcDay(b)) break;
      cursor = nextYear;
      y++;
    }
    guard = 0;
    while (guard++ < 12) {
      var nextMonth = addMonths(cursor, 1);
      if (utcDay(nextMonth) > utcDay(b)) break;
      cursor = nextMonth;
      m++;
    }
    return { sign: sign, y: y, m: m, d: dayDiff(cursor, b) };
  }

  function countWorkdays(a, b, includeEnd) {
    var start = utcDay(a);
    var end = utcDay(b);
    var sign = 1;
    if (end < start) { sign = -1; var t = start; start = end; end = t; }
    if (includeEnd) end += DAY_MS;
    var total = Math.floor((end - start) / DAY_MS);
    if (total > 200000) throw new Error('日期跨度过大（超过 500 年）');
    var fullWeeks = Math.floor(total / 7);
    var rest = total % 7;
    var startDay = new Date(start).getUTCDay();
    var count = fullWeeks * 5;
    for (var i = 0; i < rest; i++) {
      var wd = (startDay + i) % 7;
      if (wd !== 0 && wd !== 6) count++;
    }
    return sign * count;
  }

  function addMonths(date, months) {
    var d = new Date(date.getFullYear(), date.getMonth(), 1, date.getHours(), date.getMinutes(), date.getSeconds());
    var target = new Date(d.getFullYear(), d.getMonth() + months, 1);
    var day = Math.min(date.getDate(), daysInMonth(target.getFullYear(), target.getMonth() + 1));
    target.setDate(day);
    return target;
  }

  function addDate(date, amount, unit) {
    var d = new Date(date.getTime());
    if (unit === 'day') d.setDate(d.getDate() + amount);
    else if (unit === 'week') d.setDate(d.getDate() + amount * 7);
    else if (unit === 'month') d = addMonths(d, amount);
    else if (unit === 'year') d = addMonths(d, amount * 12);
    return d;
  }

  function isoWeek(date) {
    var d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    var day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);
    var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return { year: d.getUTCFullYear(), week: Math.ceil((((d - yearStart) / DAY_MS) + 1) / 7) };
  }

  function ageOf(birth, ref) {
    return ymdDiff(birth, ref);
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-clock',
      title: '日期计算器',
      desc: '日期间隔、日期加减、工作日与周数计算，全部在本地完成。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    var inclusiveBox = ui.checkbox('工作日含结束日', { checked: false });
    options.appendChild(inclusiveBox.label);
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('今天', { icon: 'i-clock', onClick: function () {
      var t = todayText();
      startInput.value = t;
      endInput.value = t;
      render();
    } }));
    actions.appendChild(ui.miniButton('交换', { icon: 'i-replace', onClick: function () {
      var t = startInput.value; startInput.value = endInput.value; endInput.value = t; render();
    } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      startInput.value = '2024-01-01';
      endInput.value = '2026-12-06';
      amountInput.value = '100';
      unitSel.value = 'day';
      render();
    } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      startInput.value = ''; endInput.value = ''; amountInput.value = '';
      err.textContent = ''; rows.textContent = ''; summary.textContent = '';
    } }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-sparkles'));
    runBtn.appendChild(document.createTextNode('计算'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('输入'));
    var leftBody = ui.el('div', 't-col-body');

    var startInput = ui.el('input', 't-input');
    startInput.type = 'date';
    startInput.setAttribute('aria-label', '开始日期');
    leftBody.appendChild(ui.field('开始日期', startInput, '格式 YYYY-MM-DD'));

    var endInput = ui.el('input', 't-input');
    endInput.type = 'date';
    endInput.setAttribute('aria-label', '结束日期');
    leftBody.appendChild(ui.field('结束日期', endInput, '格式 YYYY-MM-DD'));

    var amountInput = ui.el('input', 't-input');
    amountInput.type = 'number';
    amountInput.step = '1';
    amountInput.placeholder = '例如 30，可为负数';
    amountInput.setAttribute('aria-label', '增减数量');
    leftBody.appendChild(ui.field('增减数量', amountInput));

    var unitSel = ui.el('select', 't-select');
    [['day', '天'], ['week', '周'], ['month', '月'], ['year', '年']].forEach(function (item) {
      var opt = ui.el('option', '', item[1]); opt.value = item[0]; unitSel.appendChild(opt);
    });
    leftBody.appendChild(ui.field('增减单位', unitSel));

    var err = ui.el('p', 't-error');
    leftBody.appendChild(err);

    var note = ui.note('工作日只统计周一至周五，不包含法定节假日与调休。日期按本地时区计算。', 'info', 'i-lock');
    leftBody.appendChild(note);
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('结果', { actions: [ui.copyButton(function () { return resultText(); }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var summary = ui.el('div', 't-stats');
    rightBody.appendChild(summary);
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
    function addStat(label, value) {
      var span = ui.el('span', 't-stat');
      span.appendChild(document.createTextNode(label + ' '));
      span.appendChild(ui.el('b', '', String(value)));
      summary.appendChild(span);
    }
    function resultText() {
      var lines = [];
      rows.querySelectorAll('.t-row').forEach(function (row) {
        var k = row.querySelector('.t-row-key');
        var v = row.querySelector('.t-row-val');
        if (k && v) lines.push(k.textContent + ': ' + v.textContent);
      });
      return lines.join('\n');
    }

    function render() {
      err.textContent = '';
      rows.textContent = '';
      summary.textContent = '';

      var startText = startInput.value || todayText();
      if (!startInput.value) startInput.value = startText;
      var endText = endInput.value || todayText();
      if (!endInput.value) endInput.value = endText;

      var start, end;
      try {
        start = parseDate(startText);
        end = parseDate(endText);
      } catch (e) {
        err.textContent = e && e.message ? e.message : String(e);
        return;
      }

      var diff = dayDiff(start, end);
      var absDiff = Math.abs(diff);
      var cal = ymdDiff(start, end);
      var work;
      try {
        work = countWorkdays(start, end, inclusiveBox.input.checked);
      } catch (e) {
        err.textContent = e && e.message ? e.message : String(e);
        return;
      }

      addStat('相差', absDiff + ' 天');
      addStat('工作日', work + ' 天');
      addStat('周数', Math.floor(absDiff / 7) + ' 周 ' + (absDiff % 7) + ' 天');

      addRow('开始日期', dateText(start) + ' ' + weekdayText(start));
      addRow('结束日期', dateText(end) + ' ' + weekdayText(end));
      addRow('相差天数', (diff < 0 ? '−' : '') + absDiff + ' 天（' + (diff < 0 ? '结束早于开始' : '结束晚于开始') + '）');
      addRow('相差周数', Math.floor(absDiff / 7) + ' 周 ' + (absDiff % 7) + ' 天');
      addRow('年月日差', (cal.sign < 0 ? '−' : '') + cal.y + ' 年 ' + cal.m + ' 个月 ' + cal.d + ' 天');
      addRow('工作日', work + ' 天（' + (inclusiveBox.input.checked ? '含' : '不含') + '结束日，仅排除周末）');
      addRow('含首尾天数', (absDiff + 1) + ' 天');

      var startWeek = isoWeek(start);
      var endWeek = isoWeek(end);
      addRow('开始日周数', startWeek.year + ' 年第 ' + startWeek.week + ' 周（ISO）');
      addRow('结束日周数', endWeek.year + ' 年第 ' + endWeek.week + ' 周（ISO）');

      var age = ageOf(start, end);
      if (cal.sign >= 0) addRow('年龄 / 时长', age.y + ' 岁 ' + age.m + ' 个月 ' + age.d + ' 天');

      var amountText = String(amountInput.value || '').trim();
      if (amountText) {
        var amount = Number(amountText);
        if (!isFinite(amount)) {
          err.textContent = '增减数量必须是数字';
        } else {
          var movedStart = addDate(start, amount, unitSel.value);
          var movedEnd = addDate(end, amount, unitSel.value);
          var unitLabel = { day: '天', week: '周', month: '个月', year: '年' }[unitSel.value];
          addRow('开始日期 ' + (amount >= 0 ? '+' : '') + amount + ' ' + unitLabel, dateText(movedStart) + ' ' + weekdayText(movedStart));
          addRow('结束日期 ' + (amount >= 0 ? '+' : '') + amount + ' ' + unitLabel, dateText(movedEnd) + ' ' + weekdayText(movedEnd));
        }
      }

      addRow('开始时间戳', Math.floor(start.getTime() / 1000) + '（秒）');
      addRow('结束时间戳', Math.floor(end.getTime() / 1000) + '（秒）');
    }

    runBtn.addEventListener('click', render);
    [startInput, endInput].forEach(function (input) {
      input.addEventListener('change', render);
      input.addEventListener('input', ui.debounce(render, 220));
    });
    amountInput.addEventListener('input', ui.debounce(render, 220));
    unitSel.addEventListener('change', render);
    inclusiveBox.input.addEventListener('change', render);

    startInput.value = todayText();
    endInput.value = todayText();
    render();

    return {
      root: root,
      run: render,
      focus: function () { startInput.focus(); },
      find: function () { startInput.focus(); startInput.select(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'date-calc',
    group: '时间与计算',
    title: '日期计算器',
    desc: '日期间隔、日期加减、工作日、周数与年龄计算',
    icon: 'i-clock',
    keywords: ['date', 'day', 'workday', '日期', '天数', '工作日', '年龄', '周数'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '计算' },
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
