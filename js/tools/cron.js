/* =========================================================
 * 工具：Cron 表达式解析
 * 解析常见 5/6 字段 cron 表达式，给出人类可读描述与接下来几次执行时间。
 * 纯本地计算，不执行任务。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var ui = TB.ui;

  var MONTH_NAMES = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
  var DOW_NAMES = ['周日','周一','周二','周三','周四','周五','周六','周日'];

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function parseField(field, min, max, names) {
    var raw = String(field).trim();
    if (raw === '*') return { any: true, values: null, raw: raw };
    var allowed = {};
    var parts = raw.split(',');
    for (var p = 0; p < parts.length; p++) {
      var part = parts[p].trim();
      if (!part) throw new Error('字段包含空片段: ' + raw);
      var step = 1;
      var rangePart = part;
      if (part.indexOf('/') !== -1) {
        var sp = part.split('/');
        if (sp.length !== 2) throw new Error('无效步长: ' + part);
        rangePart = sp[0];
        step = parseInt(sp[1], 10);
        if (!isFinite(step) || step <= 0) throw new Error('无效步长: ' + part);
      }
      var start, end;
      if (rangePart === '*') {
        start = min; end = max;
      } else if (rangePart.indexOf('-') !== -1) {
        var rp = rangePart.split('-');
        if (rp.length !== 2) throw new Error('无效范围: ' + part);
        start = parseToken(rp[0], min, max, names);
        end = parseToken(rp[1], min, max, names);
      } else {
        start = end = parseToken(rangePart, min, max, names);
      }
      if (start > end) throw new Error('范围起点大于终点: ' + part);
      for (var v = start; v <= end; v += step) allowed[v] = true;
    }
    var values = [];
    for (var k = min; k <= max; k++) if (allowed[k]) values.push(k);
    if (!values.length) throw new Error('字段无有效值: ' + raw);
    return { any: false, values: values, raw: raw };
  }

  function parseToken(tok, min, max, names) {
    var t = String(tok).trim();
    if (names) {
      var upper = t.toUpperCase();
      for (var i = 0; i < names.length; i++) {
        if (upper === names[i].toUpperCase()) return min + i;
      }
    }
    if (!/^[-+]?\d+$/.test(t)) throw new Error('无效值: ' + tok);
    var n = parseInt(t, 10);
    // allow 7 for Sunday in dow
    if (max === 6 && min === 0 && n === 7) n = 0;
    if (n < min || n > max) throw new Error('值超出范围 [' + min + '-' + max + ']: ' + tok);
    return n;
  }

  var DOW_ALIASES = ['SUN','MON','TUE','WED','THU','FRI','SAT','SUN'];
  var MON_ALIASES = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];

  function parseCron(expr) {
    var s = String(expr || '').trim().replace(/\s+/g, ' ');
    if (!s) throw new Error('请输入 cron 表达式');
    var parts = s.split(' ');
    var secField = null, minField, hourField, domField, monField, dowField;
    if (parts.length === 5) {
      minField = parts[0]; hourField = parts[1]; domField = parts[2]; monField = parts[3]; dowField = parts[4];
    } else if (parts.length === 6) {
      secField = parts[0]; minField = parts[1]; hourField = parts[2]; domField = parts[3]; monField = parts[4]; dowField = parts[5];
    } else {
      throw new Error('支持 5 字段（分 时 日 月 周）或 6 字段（秒 分 时 日 月 周），当前为 ' + parts.length + ' 个字段');
    }

    var sec = secField ? parseField(secField, 0, 59, null) : { any: false, values: [0], raw: '0' };
    var min = parseField(minField, 0, 59, null);
    var hour = parseField(hourField, 0, 23, null);
    var dom = parseField(domField, 1, 31, null);
    var mon = parseField(monField, 1, 12, MON_ALIASES);
    var dow = parseField(dowField, 0, 6, DOW_ALIASES);

    return { sec: sec, min: min, hour: hour, dom: dom, mon: mon, dow: dow, hasSec: !!secField, raw: s };
  }

  function valueSet(field) {
    if (field.any) return null;
    var set = {};
    for (var i = 0; i < field.values.length; i++) set[field.values[i]] = true;
    return set;
  }

  function matchDate(d, cron) {
    var secSet = valueSet(cron.sec);
    var minSet = valueSet(cron.min);
    var hourSet = valueSet(cron.hour);
    var domSet = valueSet(cron.dom);
    var monSet = valueSet(cron.mon);
    var dowSet = valueSet(cron.dow);
    if (secSet && !secSet[d.getSeconds()]) return false;
    if (minSet && !minSet[d.getMinutes()]) return false;
    if (hourSet && !hourSet[d.getHours()]) return false;
    if (monSet && !monSet[d.getMonth() + 1]) return false;
    // DOM/DOW: if both restricted, either matches (vixie cron behavior)
    var domOk = domSet ? !!domSet[d.getDate()] : true;
    var dowOk = dowSet ? !!dowSet[d.getDay()] : true;
    if (domSet && dowSet) return domOk || dowOk;
    if (domSet) return domOk;
    if (dowSet) return dowOk;
    return true;
  }

  function nextRuns(cron, count, from) {
    var results = [];
    var d = new Date(from.getTime());
    d.setMilliseconds(0);
    d.setSeconds(d.getSeconds() + 1);
    // align to second 0 if no seconds field
    if (!cron.hasSec) d.setSeconds(0);
    var limit = 400000; // step cap to keep UI responsive
    var steps = 0;
    while (results.length < count && steps < limit) {
      if (matchDate(d, cron)) {
        results.push(new Date(d.getTime()));
        // advance
        if (cron.hasSec) d.setSeconds(d.getSeconds() + 1);
        else d.setMinutes(d.getMinutes() + 1);
      } else {
        // smart skip
        if (!cron.hasSec && d.getSeconds() !== 0) { d.setSeconds(0); }
        var monSet = valueSet(cron.mon);
        if (monSet && !monSet[d.getMonth() + 1]) { d.setMonth(d.getMonth() + 1, 1); d.setHours(0,0,0,0); steps += 60; continue; }
        var domSet = valueSet(cron.dom);
        var dowSet = valueSet(cron.dow);
        var domOk = domSet ? !!domSet[d.getDate()] : true;
        var dowOk = dowSet ? !!dowSet[d.getDay()] : true;
        var dayOk = (domSet && dowSet) ? (domOk || dowOk) : (domSet ? domOk : (dowSet ? dowOk : true));
        if (!dayOk) { d.setDate(d.getDate() + 1); d.setHours(0,0,0,0); steps += 60; continue; }
        var hourSet = valueSet(cron.hour);
        if (hourSet && !hourSet[d.getHours()]) { d.setHours(d.getHours() + 1, 0, 0, 0); steps += 1; continue; }
        var minSet = valueSet(cron.min);
        if (minSet && !minSet[d.getMinutes()]) { d.setMinutes(d.getMinutes() + 1, 0, 0); steps += 1; continue; }
        var secSet = valueSet(cron.sec);
        if (secSet && !secSet[d.getSeconds()]) { d.setSeconds(d.getSeconds() + 1, 0); steps += 1; continue; }
        // should not reach; advance minimally
        if (cron.hasSec) d.setSeconds(d.getSeconds() + 1); else d.setMinutes(d.getMinutes() + 1);
      }
      steps++;
    }
    return { results: results, exhausted: results.length < count };
  }

  function describe(cron) {
    function fieldDesc(field, unit, names) {
      if (field.any) return '每' + unit;
      if (field.values.length === 1) {
        var v = field.values[0];
        return unit + ' ' + (names ? names[v] || v : v);
      }
      var vals = field.values.slice(0, 6).map(function (v) { return names ? (names[v] || v) : v; });
      return unit + ' ' + vals.join(',') + (field.values.length > 6 ? ' 等' + field.values.length + '个值' : '');
    }
    var parts = [];
    parts.push(fieldDesc(cron.mon, '月份', MONTH_NAMES));
    parts.push(fieldDesc(cron.dom, '日期', null));
    parts.push(fieldDesc(cron.dow, '星期', DOW_NAMES));
    parts.push(fieldDesc(cron.hour, '小时', null));
    parts.push(fieldDesc(cron.min, '分钟', null));
    if (cron.hasSec) parts.push(fieldDesc(cron.sec, '秒', null));
    return parts.join('；');
  }

  function fmtDate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds()) + ' ' + DOW_NAMES[d.getDay()];
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-clock', title: 'Cron 解析', desc: '解析 5/6 字段 Cron 表达式，显示可读说明与未来执行时间。纯本地计算，不执行任务。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    var countSelect = ui.el('select', 't-select');
    countSelect.setAttribute('aria-label', '预览次数');
    [5,10,20].forEach(function (n) { var o = ui.el('option', '', n + ' 次'); o.value = String(n); if(n===10) o.selected=true; countSelect.appendChild(o); });
    options.appendChild(ui.field('预览次数', countSelect));
    toolbar.appendChild(options);
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    var presetSel = ui.el('select', 't-select');
    [['预设',''],['每5分钟','*/5 * * * *'],['工作日9-18点每5分','*/5 9-18 * * 1-5'],['每天0点','0 0 * * *'],['每周一9点','0 9 * * 1'],['每月1日0点','0 0 1 * *']].forEach(function(p){ var o=ui.el('option','',p[0]); o.value=p[1]; presetSel.appendChild(o); });
    presetSel.addEventListener('change', function(){ if(presetSel.value){ input.value = presetSel.value; render(); } });
    actions.appendChild(presetSel);
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () { input.value = '*/5 9-18 * * 1-5'; render(); } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { input.value = ''; render(); input.focus(); } }));
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('Cron 表达式'));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.el('input', 't-input');
    input.type = 'text';
    input.placeholder = '例如 */5 * * * * 或 0 9 * * 1-5';
    input.setAttribute('aria-label', 'Cron 表达式');
    leftBody.appendChild(ui.field('表达式', input, '支持 5 字段（分 时 日 月 周）或 6 字段（秒 分 时 日 月 周）'));

    var presets = ui.el('div', 't-inline');
    presets.style.flexWrap = 'wrap';
    [
      ['* * * * *', '每分钟'],
      ['0 * * * *', '每小时'],
      ['0 9 * * 1-5', '工作日 9:00'],
      ['0 0 1 * *', '每月1日'],
      ['0 0 * * 0', '每周日']
    ].forEach(function (p) {
      var b = ui.el('button', 'btn btn-ghost btn-sm', p[1]);
      b.type = 'button'; b.title = p[0];
      b.addEventListener('click', function () { input.value = p[0]; render(); });
      presets.appendChild(b);
    });
    leftBody.appendChild(ui.field('常用', presets));

    var errorBox = ui.el('p', 't-error');
    leftBody.appendChild(errorBox);
    var descBox = ui.el('div', 't-note');
    leftBody.appendChild(descBox);
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('未来执行时间', { actions: [ui.copyButton(function () { return outText; }, '复制')] }));
    var rightBody = ui.el('div', 't-col-body');
    var resultRows = ui.el('div', 't-rows');
    rightBody.appendChild(resultRows);
    var warnBox = ui.el('div', 't-note is-warn');
    warnBox.hidden = true;
    rightBody.appendChild(warnBox);
    var meta = ui.el('div', 't-stats');
    rightBody.appendChild(meta);
    var cronNote = ui.el('div', 't-note');
    cronNote.appendChild(ui.icon('i-clock'));
    cronNote.appendChild(ui.el('span', '', '本地时区计算。支持 5 字段或 6 字段（含秒）Cron；复杂规则请以实际调度器为准。'));
    rightBody.appendChild(cronNote);
    right.appendChild(rightBody);

    cols.appendChild(left);
    cols.appendChild(right);
    root.appendChild(cols);

    var outText = '';

    function render() {
      errorBox.textContent = '';
      descBox.textContent = '';
      descBox.className = 't-note';
      descBox.hidden = true;
      resultRows.textContent = '';
      meta.textContent = '';
      outText = '';
      var raw = input.value.trim();
      if (!raw) { meta.appendChild(ui.el('span', 't-stat', '输入 cron 表达式后查看解析结果')); return; }
      var cron;
      try {
        cron = parseCron(raw);
      } catch (e) {
        errorBox.textContent = e.message || String(e);
        return;
      }
      var desc = describe(cron);
      descBox.hidden = false;
      descBox.appendChild(ui.icon('i-clock'));
      descBox.appendChild(ui.el('span', '', desc));

      var count = parseInt(countSelect.value, 10) || 5;
      var now = new Date();
      var out = nextRuns(cron, count, now);
      var lines = [];
      out.results.forEach(function (d, idx) {
        var row = ui.el('div', 't-row');
        row.appendChild(ui.el('div', 't-row-key', '#' + (idx + 1)));
        var text = fmtDate(d);
        row.appendChild(ui.el('div', 't-row-val', text));
        lines.push(text);
        resultRows.appendChild(row);
      });
      outText = lines.join('\n');
      warnBox.hidden = !out.exhausted;
      warnBox.textContent = '';
      if (out.exhausted) {
        warnBox.appendChild(ui.icon('i-alert'));
        warnBox.appendChild(ui.el('span', '', '在搜索上限内未找到足够的匹配时间，请缩小范围或减少次数'));
      }
      meta.appendChild(ui.el('span', 't-stat', '基准时间: ' + fmtDate(now)));
      meta.appendChild(ui.el('span', 't-stat', cron.hasSec ? '6 字段（含秒）' : '5 字段'));
      meta.appendChild(ui.el('span', 't-stat', '已计算: ' + out.results.length + ' 次'));
    }

    input.addEventListener('input', ui.debounce(render, 150));
    countSelect.addEventListener('change', render);
    input.value = '*/5 * * * *';
    render();

    return {
      root: root,
      run: render,
      focus: function () { input.focus(); },
      find: function () { input.focus(); input.select(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'cron',
    group: '换算计算',
    title: 'Cron 解析',
    desc: '解析 Cron 表达式，显示可读说明与未来执行时间',
    icon: 'i-clock',
    keywords: ['cron', 'schedule', '定时', '计划任务'],
    shortcuts: [{ keys: ['Ctrl', 'F'], label: '聚焦输入' }],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();