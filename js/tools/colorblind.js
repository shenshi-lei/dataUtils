/* =========================================================
 * 工具：色盲模拟与对比度
 * 用 Machado 2009 矩阵模拟红色盲 / 绿色盲 / 蓝色盲 / 全色盲，
 * 并提供可读性建议。纯本地计算。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  /* Machado, Oliveira & Fernandes (2009) 严重度 1.0 的模拟矩阵 */
  var MATRICES = {
    protanopia: [
      0.152286, 1.052583, -0.204868,
      0.114503, 0.786281, 0.099216,
      -0.003882, -0.048116, 1.051998
    ],
    deuteranopia: [
      0.367322, 0.860646, -0.227968,
      0.280085, 0.672501, 0.047413,
      -0.011820, 0.042940, 0.968881
    ],
    tritanopia: [
      1.255528, -0.076749, -0.178779,
      -0.078411, 0.930809, 0.147602,
      0.004733, 0.691367, 0.303900
    ],
    achromatopsia: [
      0.299, 0.587, 0.114,
      0.299, 0.587, 0.114,
      0.299, 0.587, 0.114
    ]
  };

  var TYPES = [
    { value: 'normal', label: '正常', desc: '不做模拟' },
    { value: 'protanopia', label: '红色盲', desc: 'Protanopia · 红色感受器缺失' },
    { value: 'deuteranopia', label: '绿色盲', desc: 'Deuteranopia · 绿色感受器缺失' },
    { value: 'tritanopia', label: '蓝色盲', desc: 'Tritanopia · 蓝色感受器缺失' },
    { value: 'achromatopsia', label: '全色盲', desc: 'Achromatopsia · 仅剩明暗' }
  ];

  var SAMPLE_COLORS = [
    { name: '主色', hex: '#3B82F6' },
    { name: '成功', hex: '#10B981' },
    { name: '警示', hex: '#F59E0B' },
    { name: '危险', hex: '#EF4444' },
    { name: '紫色', hex: '#8B5CF6' },
    { name: '青色', hex: '#06B6D4' },
    { name: '中性', hex: '#64748B' },
    { name: '深色', hex: '#0F172A' }
  ];

  function clamp255(v) { return Math.min(255, Math.max(0, Math.round(v))); }

  function parseHex(text) {
    var s = String(text || '').trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(s)) {
      return { r: parseInt(s[0] + s[0], 16), g: parseInt(s[1] + s[1], 16), b: parseInt(s[2] + s[2], 16) };
    }
    if (/^[0-9a-fA-F]{6}$/.test(s)) {
      return { r: parseInt(s.slice(0, 2), 16), g: parseInt(s.slice(2, 4), 16), b: parseInt(s.slice(4, 6), 16) };
    }
    return null;
  }

  function toHex(r, g, b) {
    function h(n) { var s = clamp255(n).toString(16).toUpperCase(); return s.length < 2 ? '0' + s : s; }
    return '#' + h(r) + h(g) + h(b);
  }

  function simulate(rgb, type) {
    var m = MATRICES[type];
    if (!m) return rgb;
    return {
      r: clamp255(m[0] * rgb.r + m[1] * rgb.g + m[2] * rgb.b),
      g: clamp255(m[3] * rgb.r + m[4] * rgb.g + m[5] * rgb.b),
      b: clamp255(m[6] * rgb.r + m[7] * rgb.g + m[8] * rgb.b)
    };
  }

  function luminance(c) {
    function lin(v) { var s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }
    return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  }

  function contrast(a, b) {
    var l1 = luminance(a), l2 = luminance(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  /* 模拟后两色是否变得难以区分 */
  function deltaE(a, b) {
    var dr = a.r - b.r, dg = a.g - b.g, db = a.b - b.b;
    return Math.sqrt(dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11);
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-shield',
      title: '色盲模拟',
      desc: '模拟红色盲 / 绿色盲 / 蓝色盲 / 全色盲下的配色，检查区分度。',
      search: true
    }));

    var currentType = 'deuteranopia';

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var typeSeg = ui.segmented(TYPES.map(function (t) { return { value: t.value, label: t.label, title: t.desc }; }), {
      value: currentType,
      ariaLabel: '色觉类型',
      onChange: function (value) { currentType = value; render(); }
    });
    options.appendChild(ui.field('类型', typeSeg.root));
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      state = SAMPLE_COLORS.map(function (c) { return Object.assign({}, c); });
      renderEditor();
      render();
    } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      state = [];
      renderEditor();
      render();
    } }));
    actions.appendChild(ui.miniButton('加颜色', { icon: 'i-plus', onClick: function () {
      if (state.length >= 12) { ui.toast('最多 12 个颜色'); return; }
      state.push({ name: '颜色 ' + (state.length + 1), hex: '#7C3AED' });
      renderEditor();
      render();
    } }));
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var state = SAMPLE_COLORS.map(function (c) { return Object.assign({}, c); });

    var cols = ui.el('div', 't-cols');

    /* 左：选择颜色 */
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('配色'));
    var leftBody = ui.el('div', 't-col-body');
    var editorScroll = ui.el('div', 't-scroll');
    var editor = ui.el('div', 'cvd-editor');
    editorScroll.appendChild(editor);
    editorScroll.appendChild(ui.note('模拟使用 Machado 2009 矩阵，仅用于设计检查，不能代替真实用户测试。', 'info', 'i-lock'));
    leftBody.appendChild(editorScroll);
    left.appendChild(leftBody);

    /* 右：模拟结果 */
    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('模拟结果', { actions: [ui.copyButton(function () { return reportText(); }, '复制报告')] }));
    var rightBody = ui.el('div', 't-col-body');
    var rightScroll = ui.el('div', 't-scroll');

    var typeNote = ui.el('p', 't-hint cvd-note', '');
    rightScroll.appendChild(typeNote);

    var compare = ui.el('div', 'cvd-compare');
    rightScroll.appendChild(compare);

    var report = ui.el('div', 'cvd-report');
    rightScroll.appendChild(report);

    rightBody.appendChild(rightScroll);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    /* ---------------- 编辑区 ---------------- */

    function renderEditor() {
      editor.textContent = '';
      if (!state.length) {
        var empty = ui.el('div', 't-empty');
        empty.appendChild(ui.icon('i-list'));
        empty.appendChild(ui.el('span', '', '还没有颜色，点「示例」或「加颜色」开始'));
        editor.appendChild(empty);
        return;
      }

      state.forEach(function (color, index) {
        var row = ui.el('div', 'cvd-row');

        var picker = ui.el('input', 'cvd-picker');
        picker.type = 'color';
        picker.value = String(color.hex).toLowerCase();
        picker.setAttribute('aria-label', (color.name || '颜色') + ' 颜色');
        picker.addEventListener('input', function () {
          color.hex = picker.value.toUpperCase();
          hexInput.value = color.hex;
          render();
        });

        var nameInput = ui.el('input', 'cvd-name');
        nameInput.type = 'text';
        nameInput.value = color.name || '';
        nameInput.setAttribute('aria-label', '颜色名称');
        nameInput.addEventListener('change', function () {
          color.name = nameInput.value;
          render();
        });

        var hexInput = ui.el('input', 'cvd-hex');
        hexInput.type = 'text';
        hexInput.value = color.hex;
        hexInput.spellcheck = false;
        hexInput.setAttribute('aria-label', 'HEX');
        hexInput.addEventListener('change', function () {
          var parsed = parseHex(hexInput.value);
          if (!parsed) { hexInput.value = color.hex; return; }
          color.hex = toHex(parsed.r, parsed.g, parsed.b);
          picker.value = color.hex.toLowerCase();
          render();
        });

        var del = ui.miniButton('', {
          icon: 'i-trash',
          danger: true,
          title: '删除',
          onClick: function () {
            state.splice(index, 1);
            renderEditor();
            render();
          }
        });

        row.appendChild(picker);
        row.appendChild(nameInput);
        row.appendChild(hexInput);
        row.appendChild(del);
        editor.appendChild(row);
      });
    }

    /* ---------------- 结果 ---------------- */

    function reportText() {
      var meta = TYPES.filter(function (t) { return t.value === currentType; })[0];
      var lines = ['色觉模拟：' + meta.label + '（' + meta.desc + '）', ''];
      state.forEach(function (color) {
        var rgb = parseHex(color.hex);
        if (!rgb) return;
        var sim = simulate(rgb, currentType);
        lines.push((color.name || '颜色') + ' ' + color.hex + ' → ' + toHex(sim.r, sim.g, sim.b));
      });
      var pairs = riskyPairs();
      if (pairs.length) {
        lines.push('', '区分度偏低（模拟后）:');
        pairs.forEach(function (pair) {
          lines.push('· ' + pair.a.name + ' / ' + pair.b.name + '：ΔE ' + pair.delta.toFixed(1));
        });
      }
      return lines.join('\n');
    }

    function riskyPairs() {
      var out = [];
      var simulated = state.map(function (color) {
        var rgb = parseHex(color.hex);
        return { color: color, sim: rgb ? simulate(rgb, currentType) : null };
      }).filter(function (item) { return item.sim; });

      for (var i = 0; i < simulated.length; i++) {
        for (var j = i + 1; j < simulated.length; j++) {
          var delta = deltaE(simulated[i].sim, simulated[j].sim);
          if (delta < 26) {
            out.push({ a: simulated[i].color, b: simulated[j].color, delta: delta });
          }
        }
      }
      return out.sort(function (a, b) { return a.delta - b.delta; });
    }

    function render() {
      var meta = TYPES.filter(function (t) { return t.value === currentType; })[0];
      typeNote.textContent = meta.desc + (currentType === 'normal' ? '。切到其他类型查看差异' : '。色块上为模拟后的颜色，下方为原始颜色。');

      compare.textContent = '';
      if (!state.length) {
        var empty = ui.el('div', 't-empty');
        empty.appendChild(ui.icon('i-shield'));
        empty.appendChild(ui.el('span', '', '添加颜色后显示模拟效果'));
        compare.appendChild(empty);
        report.textContent = '';
        return;
      }

      state.forEach(function (color) {
        var rgb = parseHex(color.hex);
        if (!rgb) return;
        var sim = simulate(rgb, currentType);
        var simHex = toHex(sim.r, sim.g, sim.b);

        var card = ui.el('div', 'cvd-card');

        var top = ui.el('div', 'cvd-swatch-top');
        top.style.background = simHex;
        var label = ui.el('span', 'cvd-swatch-label', color.name || '颜色');
        label.style.color = luminance(sim) > 0.45 ? '#1f2937' : '#ffffff';
        top.appendChild(label);

        var bottom = ui.el('div', 'cvd-swatch-bottom');
        var dot = ui.el('span', 'cvd-origin-dot');
        dot.style.background = color.hex;
        bottom.appendChild(dot);
        var hexText = ui.el('span', 'cvd-hex-text', color.hex);
        bottom.appendChild(hexText);
        if (currentType !== 'normal') {
          bottom.appendChild(ui.el('span', 'cvd-arrow', '→'));
          bottom.appendChild(ui.el('span', 'cvd-hex-text is-sim', simHex));
        }

        card.appendChild(top);
        card.appendChild(bottom);

        card.addEventListener('click', function () {
          ui.copyText(currentType === 'normal' ? color.hex : simHex).then(function (ok) {
            ui.toast(ok ? '已复制 ' + (currentType === 'normal' ? color.hex : simHex) : '复制失败');
          });
        });
        compare.appendChild(card);
      });

      report.textContent = '';
      var pairs = riskyPairs();
      if (currentType === 'normal') {
        report.appendChild(ui.note('当前是「正常」模式，切到红色盲 / 绿色盲等类型才能看到差异。', 'info', 'i-alert'));
        return;
      }
      if (!pairs.length) {
        report.appendChild(ui.note('所有配色的模拟差异都足够，但仍建议配合形状或文字区分。', 'ok', 'i-check'));
        return;
      }
      var title = ui.el('p', 't-label', '区分度偏低（共 ' + pairs.length + ' 对）');
      report.appendChild(title);
      pairs.slice(0, 8).forEach(function (pair) {
        var row = ui.el('div', 'cvd-pair');
        var a = ui.el('span', 'cvd-pair-dot');
        a.style.background = pair.a.hex;
        var b = ui.el('span', 'cvd-pair-dot');
        b.style.background = pair.b.hex;
        row.appendChild(a);
        row.appendChild(b);
        row.appendChild(ui.el('span', 'cvd-pair-name', (pair.a.name || '') + ' / ' + (pair.b.name || '')));
        row.appendChild(ui.el('span', 'cvd-pair-delta', 'ΔE ' + pair.delta.toFixed(1)));
        report.appendChild(row);
      });
    }

    renderEditor();
    render();

    return {
      root: root,
      run: function () {
        var next = TYPES[(TYPES.findIndex(function (t) { return t.value === currentType; }) + 1) % TYPES.length];
        currentType = next.value;
        typeSeg.setValue(currentType, true);
        render();
      },
      focus: function () { typeSeg.root.focus(); },
      find: function () { typeSeg.root.focus(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'colorblind',
    group: '图像 / 颜色',
    title: '色盲模拟',
    desc: '模拟红 / 绿 / 蓝 / 全色盲下的配色，提示区分度不足的颜色对',
    icon: 'i-shield',
    keywords: ['colorblind', 'cvd', 'accessibility', 'a11y', '色盲', '无障碍', '对比度'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '切换类型' },
      { keys: ['Ctrl', 'F'], label: '聚焦类型' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
