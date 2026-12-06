/* =========================================================
 * 工具：CSS 渐变生成器
 * 线性 / 径向 / 锥形渐变，多色标实时编辑，输出 CSS / Tailwind。
 * 纯本地计算。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var TYPES = [
    { value: 'linear', label: '线性' },
    { value: 'radial', label: '径向' },
    { value: 'conic', label: '锥形' }
  ];

  var PRESETS = [
    {
      label: '天蓝 → 靛紫',
      value: { type: 'linear', angle: 135, stops: [{ color: '#38BDF8', pos: 0 }, { color: '#6366F1', pos: 100 }] }
    },
    {
      label: '日落',
      value: { type: 'linear', angle: 120, stops: [{ color: '#F97316', pos: 0 }, { color: '#EC4899', pos: 55 }, { color: '#8B5CF6', pos: 100 }] }
    },
    {
      label: '极光',
      value: { type: 'linear', angle: 90, stops: [{ color: '#22D3EE', pos: 0 }, { color: '#3B82F6', pos: 45 }, { color: '#A855F7', pos: 100 }] }
    },
    {
      label: '翡翠',
      value: { type: 'linear', angle: 160, stops: [{ color: '#34D399', pos: 0 }, { color: '#059669', pos: 100 }] }
    },
    {
      label: '玻璃高光',
      value: { type: 'linear', angle: 180, stops: [{ color: '#FFFFFF', pos: 0 }, { color: '#EEF2F7', pos: 60 }, { color: '#DDE3EC', pos: 100 }] }
    },
    {
      label: '霓虹径向',
      value: { type: 'radial', angle: 0, stops: [{ color: '#F472B6', pos: 0 }, { color: '#6366F1', pos: 55 }, { color: '#0F172A', pos: 100 }] }
    },
    {
      label: '色相环',
      value: {
        type: 'conic',
        angle: 0,
        stops: [
          { color: '#EF4444', pos: 0 }, { color: '#F59E0B', pos: 17 }, { color: '#22C55E', pos: 33 },
          { color: '#06B6D4', pos: 50 }, { color: '#3B82F6', pos: 67 }, { color: '#A855F7', pos: 83 },
          { color: '#EF4444', pos: 100 }
        ]
      }
    }
  ];

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  function clonePreset(preset) {
    return {
      type: preset.type,
      angle: preset.angle,
      stops: preset.stops.map(function (s) { return { color: s.color, pos: s.pos }; })
    };
  }

  function hexOf(color) {
    return String(color || '#000000').toUpperCase();
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-wand',
      title: 'CSS 渐变生成器',
      desc: '线性 / 径向 / 锥形渐变，多色标实时调色并复制 CSS。',
      search: true
    }));

    var state = clonePreset(PRESETS[0].value);

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var typeSeg = ui.segmented(TYPES, {
      value: state.type,
      ariaLabel: '渐变类型',
      onChange: function () { state.type = typeSeg.value; render(); }
    });
    options.appendChild(ui.field('类型', typeSeg.root));

    var presetSel = ui.el('select', 't-select');
    var emptyOpt = ui.el('option', '', '预设渐变'); emptyOpt.value = ''; presetSel.appendChild(emptyOpt);
    PRESETS.forEach(function (preset) {
      var opt = ui.el('option', '', preset.label);
      opt.value = preset.label;
      presetSel.appendChild(opt);
    });
    options.appendChild(ui.field('预设', presetSel));

    var angleWrap = ui.el('span', 'grad-angle');
    var angleRange = ui.el('input');
    angleRange.type = 'range'; angleRange.min = '0'; angleRange.max = '360'; angleRange.step = '1';
    angleRange.value = String(state.angle);
    angleRange.setAttribute('aria-label', '角度');
    var angleInput = ui.el('input', 't-input');
    angleInput.type = 'number'; angleInput.min = '0'; angleInput.max = '360';
    angleInput.value = String(state.angle);
    angleInput.style.width = '64px';
    angleInput.setAttribute('aria-label', '角度数值');
    angleWrap.appendChild(angleRange);
    angleWrap.appendChild(angleInput);
    var angleField = ui.field('角度', angleWrap);
    options.appendChild(angleField);

    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      state = clonePreset(PRESETS[0].value);
      syncAll();
    } }));
    actions.appendChild(ui.miniButton('随机', { icon: 'i-shuffle', onClick: randomize }));
    actions.appendChild(ui.miniButton('复制 CSS', { icon: 'i-copy', onClick: function () {
      ui.copyText(cssValue()).then(function (ok) { ui.toast(ok ? '已复制 CSS' : '复制失败'); });
    } }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-sparkles'));
    runBtn.appendChild(document.createTextNode('随机'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    /* 左：色标 */
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('色标', {
      actions: [ui.miniButton('添加', { icon: 'i-plus', onClick: addStop })]
    }));
    var leftBody = ui.el('div', 't-col-body');
    var stopScroll = ui.el('div', 't-scroll');
    var stopList = ui.el('div', 'grad-stops');
    stopScroll.appendChild(stopList);
    var stopHint = ui.el('p', 't-hint', '拖动位置滑杆调整色标分布，色标按位置自动排序');
    stopScroll.appendChild(stopHint);
    leftBody.appendChild(stopScroll);
    left.appendChild(leftBody);

    /* 右：预览 + 输出 */
    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('预览与输出'));
    var rightBody = ui.el('div', 't-col-body');
    var rightScroll = ui.el('div', 't-scroll');

    var preview = ui.el('div', 'grad-preview');
    var previewText = ui.el('span', 'grad-preview-label', 'Aa 渐变预览');
    preview.appendChild(previewText);
    rightScroll.appendChild(preview);

    var targetSeg = ui.segmented([
      { value: 'css', label: 'CSS' },
      { value: 'tailwind', label: 'Tailwind' },
      { value: 'react', label: 'React' }
    ], { value: 'css', ariaLabel: '输出格式', onChange: renderOutput });
    rightScroll.appendChild(ui.field('输出格式', targetSeg.root));

    var output = ui.textarea('', { label: '生成的样式' });
    output.classList.add('is-mono-big');
    output.readOnly = true;
    output.style.minHeight = '110px';
    rightScroll.appendChild(output);

    var summary = ui.el('div', 'grad-summary');
    rightScroll.appendChild(summary);

    rightBody.appendChild(rightScroll);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    /* ---------------- 取值 ---------------- */

    function sortedStops() {
      return state.stops.slice().sort(function (a, b) { return a.pos - b.pos; });
    }

    function stopsCss() {
      return sortedStops().map(function (stop) {
        return hexOf(stop.color).toLowerCase() + ' ' + Math.round(stop.pos) + '%';
      }).join(', ');
    }

    function cssValue() {
      if (state.type === 'radial') return 'radial-gradient(circle at 50% 50%, ' + stopsCss() + ')';
      if (state.type === 'conic') return 'conic-gradient(from ' + Math.round(state.angle) + 'deg at 50% 50%, ' + stopsCss() + ')';
      return 'linear-gradient(' + Math.round(state.angle) + 'deg, ' + stopsCss() + ')';
    }

    function outputText() {
      var value = cssValue();
      if (targetSeg.value === 'tailwind') {
        return 'bg-[' + value.replace(/\s+/g, '_') + ']';
      }
      if (targetSeg.value === 'react') {
        return 'const style = {\n  backgroundImage: ' + JSON.stringify(value) + '\n};';
      }
      return 'background: ' + value + ';';
    }

    /* ---------------- 渲染 ---------------- */

    function render() {
      angleField.hidden = state.type === 'radial';
      angleRange.value = String(state.angle);
      if (document.activeElement !== angleInput) angleInput.value = String(state.angle);

      preview.style.backgroundImage = cssValue();
      preview.classList.toggle('is-conic', state.type === 'conic');
      renderStops();
      renderOutput();
      renderSummary();
    }

    function renderOutput() {
      output.value = outputText();
    }

    function renderSummary() {
      summary.textContent = '';
      sortedStops().forEach(function (stop) {
        var chip = ui.el('button', 'grad-chip');
        chip.type = 'button';
        chip.title = '复制 ' + hexOf(stop.color);
        var dot = ui.el('span', 'grad-chip-dot');
        dot.style.background = stop.color;
        chip.appendChild(dot);
        chip.appendChild(ui.el('span', '', hexOf(stop.color) + ' · ' + Math.round(stop.pos) + '%'));
        chip.addEventListener('click', function () {
          ui.copyText(hexOf(stop.color)).then(function (ok) { ui.toast(ok ? '已复制 ' + hexOf(stop.color) : '复制失败'); });
        });
        summary.appendChild(chip);
      });
    }

    function renderStops() {
      stopList.textContent = '';
      state.stops.forEach(function (stop, index) {
        var row = ui.el('div', 'grad-stop');
        var picker = ui.el('input', 'grad-stop-color');
        picker.type = 'color';
        picker.value = String(stop.color).toLowerCase();
        picker.setAttribute('aria-label', '色标 ' + (index + 1) + ' 颜色');
        picker.addEventListener('input', function () {
          stop.color = picker.value;
          render();
        });

        var meta = ui.el('div', 'grad-stop-meta');
        var hexInput = ui.el('input', 'grad-stop-hex');
        hexInput.type = 'text';
        hexInput.value = hexOf(stop.color);
        hexInput.spellcheck = false;
        hexInput.setAttribute('aria-label', '色标 ' + (index + 1) + ' HEX');
        hexInput.addEventListener('change', function () {
          var value = hexInput.value.trim();
          if (!/^#?[0-9a-fA-F]{6}$/.test(value)) { hexInput.value = hexOf(stop.color); return; }
          stop.color = value.charAt(0) === '#' ? value : '#' + value;
          render();
        });

        var posRange = ui.el('input', 'grad-stop-range');
        posRange.type = 'range'; posRange.min = '0'; posRange.max = '100'; posRange.step = '1';
        posRange.value = String(Math.round(stop.pos));
        posRange.setAttribute('aria-label', '色标 ' + (index + 1) + ' 位置');
        posRange.addEventListener('input', function () {
          stop.pos = Number(posRange.value);
          posValue.textContent = posRange.value + '%';
          preview.style.backgroundImage = cssValue();
          renderOutput();
          renderSummary();
          sortAfterDrag();
        });

        var posValue = ui.el('span', 'grad-stop-pos', Math.round(stop.pos) + '%');

        meta.appendChild(hexInput);
        meta.appendChild(posRange);
        meta.appendChild(posValue);

        var remove = ui.miniButton('', {
          icon: 'i-trash',
          danger: true,
          title: '删除色标',
          onClick: function () {
            if (state.stops.length <= 2) { ui.toast('至少保留两个色标'); return; }
            state.stops.splice(index, 1);
            render();
          }
        });
        remove.classList.add('grad-stop-del');

        row.appendChild(picker);
        row.appendChild(meta);
        row.appendChild(remove);
        stopList.appendChild(row);
      });
    }

    /* 拖动结束后按位置重排，避免拖动过程中行跳动 */
    var sortTimer = 0;
    function sortAfterDrag() {
      clearTimeout(sortTimer);
      sortTimer = setTimeout(function () {
        state.stops.sort(function (a, b) { return a.pos - b.pos; });
        render();
      }, 700);
    }

    function syncAll() {
      typeSeg.setValue(state.type, true);
      angleRange.value = String(state.angle);
      angleInput.value = String(state.angle);
      presetSel.value = '';
      render();
    }

    function addStop() {
      var stops = sortedStops();
      var last = stops[stops.length - 1];
      var prev = stops[stops.length - 2] || stops[0];
      state.stops.push({
        color: last.color,
        pos: Math.round((prev.pos + last.pos) / 2)
      });
      render();
    }

    function randomColor() {
      function c() {
        var n = Math.floor(Math.random() * 0xffffff);
        return '#' + ('000000' + n.toString(16)).slice(-6).toUpperCase();
      }
      return c();
    }

    function randomize() {
      var count = 2 + Math.floor(Math.random() * 2);
      var stops = [];
      for (var i = 0; i < count; i++) {
        stops.push({ color: randomColor(), pos: Math.round(i / (count - 1) * 100) });
      }
      state.type = TYPES[Math.floor(Math.random() * TYPES.length)].value;
      state.angle = Math.floor(Math.random() * 361);
      state.stops = stops;
      syncAll();
    }

    /* ---------------- 事件 ---------------- */

    presetSel.addEventListener('change', function () {
      var picked = PRESETS.filter(function (p) { return p.label === presetSel.value; })[0];
      if (!picked) return;
      state = clonePreset(picked.value);
      syncAll();
    });

    angleRange.addEventListener('input', function () {
      state.angle = Number(angleRange.value);
      angleInput.value = angleRange.value;
      preview.style.backgroundImage = cssValue();
      renderOutput();
    });
    angleInput.addEventListener('change', function () {
      state.angle = clamp(Number(angleInput.value) || 0, 0, 360);
      angleRange.value = String(state.angle);
      render();
    });
    runBtn.addEventListener('click', randomize);

    render();

    return {
      root: root,
      run: randomize,
      focus: function () { angleInput.focus(); angleInput.select(); },
      find: function () { angleInput.focus(); angleInput.select(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'gradient',
    group: '图像 / 颜色',
    title: 'CSS 渐变生成器',
    desc: '线性 / 径向 / 锥形渐变，多色标实时编辑，输出 CSS / Tailwind / React',
    icon: 'i-wand',
    keywords: ['gradient', 'css', 'linear', 'radial', 'conic', '渐变色', '背景'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '随机渐变' },
      { keys: ['Ctrl', 'F'], label: '聚焦角度' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
