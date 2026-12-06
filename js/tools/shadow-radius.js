/* =========================================================
 * 工具：CSS 阴影与圆角
 * 可视化生成 box-shadow（多层）与 border-radius（含各角独立），
 * 输出 CSS / Tailwind / React 样式。纯本地计算。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var SHADOW_PRESETS = [
    { label: '柔和 (sm)', value: [{ x: 0, y: 1, blur: 2, spread: 0, color: '#0F172A', alpha: 6 }] },
    { label: '卡片 (md)', value: [{ x: 0, y: 4, blur: 12, spread: -2, color: '#0F172A', alpha: 12 }] },
    { label: '浮层 (lg)', value: [{ x: 0, y: 12, blur: 32, spread: -8, color: '#0F172A', alpha: 18 }] },
    { label: '内阴影', value: [{ x: 0, y: 2, blur: 6, spread: 0, color: '#0F172A', alpha: 16, inset: true }] },
    {
      label: '双层立体',
      value: [
        { x: 0, y: 1, blur: 2, spread: 0, color: '#0F172A', alpha: 8 },
        { x: 0, y: 12, blur: 28, spread: -10, color: '#0F172A', alpha: 22 }
      ]
    },
    {
      label: '彩色光晕',
      value: [
        { x: 0, y: 8, blur: 24, spread: -6, color: '#6366F1', alpha: 34 },
        { x: 0, y: 2, blur: 6, spread: 0, color: '#38BDF8', alpha: 22 }
      ]
    },
    {
      label: '霓虹描边',
      value: [
        { x: 0, y: 0, blur: 0, spread: 1, color: '#22D3EE', alpha: 45, inset: true },
        { x: 0, y: 0, blur: 18, spread: 0, color: '#22D3EE', alpha: 28 }
      ]
    }
  ];

  var RADIUS_PRESETS = [
    { label: '直角 0', value: { tl: 0, tr: 0, br: 0, bl: 0 } },
    { label: '小圆角 6', value: { tl: 6, tr: 6, br: 6, bl: 6 } },
    { label: '圆角 12', value: { tl: 12, tr: 12, br: 12, bl: 12 } },
    { label: '大圆角 24', value: { tl: 24, tr: 24, br: 24, bl: 24 } },
    { label: '胶囊', value: { tl: 999, tr: 999, br: 999, bl: 999 } },
    { label: '对话气泡', value: { tl: 14, tr: 14, br: 14, bl: 0 } },
    { label: '叶子', value: { tl: 0, tr: 28, br: 0, bl: 28 } },
    { label: '不规则', value: { tl: 24, tr: 4, br: 24, bl: 4 } }
  ];

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  function alphaHex(alpha) {
    var n = clamp(Math.round(alpha / 100 * 255), 0, 255);
    var s = n.toString(16).toUpperCase();
    return s.length < 2 ? '0' + s : s;
  }

  function rgbaOf(layer) {
    var hex = String(layer.color || '#0F172A').replace('#', '');
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    var r = parseInt(hex.slice(0, 2), 16) || 0;
    var g = parseInt(hex.slice(2, 4), 16) || 0;
    var b = parseInt(hex.slice(4, 6), 16) || 0;
    var a = clamp(layer.alpha / 100, 0, 1);
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + Math.round(a * 100) / 100 + ')';
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-maximize',
      title: 'CSS 阴影与圆角',
      desc: '多层 box-shadow 与独立四角圆角可视化调整，复制 CSS / Tailwind。',
      search: true
    }));

    var shadow = SHADOW_PRESETS[1].value.map(function (l) { return Object.assign({}, l); });
    var radius = { tl: 12, tr: 12, br: 12, bl: 12 };
    var linked = true;

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var shadowSel = ui.el('select', 't-select');
    var emptyShadow = ui.el('option', '', '自定义'); emptyShadow.value = ''; shadowSel.appendChild(emptyShadow);
    SHADOW_PRESETS.forEach(function (p) {
      var o = ui.el('option', '', p.label); o.value = p.label; shadowSel.appendChild(o);
    });
    var shadowField = ui.field('阴影', shadowSel);
    options.appendChild(shadowField);

    var radiusSel = ui.el('select', 't-select');
    var emptyRadius = ui.el('option', '', '自定义'); emptyRadius.value = ''; radiusSel.appendChild(emptyRadius);
    RADIUS_PRESETS.forEach(function (p) {
      var o = ui.el('option', '', p.label); o.value = p.label; radiusSel.appendChild(o);
    });
    options.appendChild(ui.field('圆角', radiusSel));

    var formatSeg = ui.segmented([
      { value: 'css', label: 'CSS' },
      { value: 'tailwind', label: 'Tailwind' },
      { value: 'react', label: 'React' }
    ], { value: 'css', ariaLabel: '输出格式', onChange: function () { render(); } });
    options.appendChild(ui.field('输出', formatSeg.root));
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('重置', { icon: 'i-undo', onClick: function () {
      shadow = SHADOW_PRESETS[1].value.map(function (l) { return Object.assign({}, l); });
      radius = { tl: 12, tr: 12, br: 12, bl: 12 };
      shadowSel.value = '';
      radiusSel.value = '';
      syncInputs();
      render();
    } }));
    actions.appendChild(ui.miniButton('复制 CSS', { icon: 'i-copy', onClick: function () {
      ui.copyText(cssText()).then(function (ok) { ui.toast(ok ? '已复制 CSS' : '复制失败'); });
    } }));
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    /* 左：预览 + 输出 */
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('预览'));
    var leftBody = ui.el('div', 't-col-body');
    var stage = ui.el('div', 'fx-stage');
    var card = ui.el('div', 'fx-card');
    card.appendChild(ui.el('span', 'fx-card-title', 'Card'));
    card.appendChild(ui.el('span', 'fx-card-sub', '阴影 + 圆角预览'));
    stage.appendChild(card);
    leftBody.appendChild(stage);

    var output = ui.textarea('', { label: '生成的 CSS' });
    output.classList.add('is-mono-big');
    output.readOnly = true;
    output.style.minHeight = '96px';
    leftBody.appendChild(output);

    var stats = ui.el('div', 'fx-stats');
    leftBody.appendChild(stats);

    left.appendChild(leftBody);

    /* 右：参数 */
    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('参数', {
      actions: [ui.miniButton('加一层', { icon: 'i-plus', onClick: function () {
        var last = shadow[shadow.length - 1];
        shadow.push({ x: 0, y: (last ? last.y : 0) + 8, blur: 24, spread: -4, color: '#0F172A', alpha: 12 });
        render();
      } })]
    }));
    var rightBody = ui.el('div', 't-col-body');
    var rightScroll = ui.el('div', 't-scroll');

    rightScroll.appendChild(ui.el('p', 't-label', '阴影层'));
    var layerList = ui.el('div', 'fx-layers');
    rightScroll.appendChild(layerList);

    rightScroll.appendChild(ui.el('p', 't-label', '圆角'));
    var linkBox = ui.checkbox('四角联动', { checked: true });
    linkBox.input.addEventListener('change', function () {
      linked = linkBox.input.checked;
      render();
    });
    rightScroll.appendChild(linkBox.label);

    var corners = ui.el('div', 'fx-corners');
    var cornerDefs = [
      { key: 'tl', label: '左上' }, { key: 'tr', label: '右上' },
      { key: 'bl', label: '左下' }, { key: 'br', label: '右下' }
    ];
    var cornerInputs = {};
    cornerDefs.forEach(function (def) {
      var cell = ui.el('label', 'fx-corner');
      cell.appendChild(ui.el('span', 'fx-corner-label', def.label));
      var input = ui.el('input', 'fx-corner-input');
      input.type = 'number'; input.min = '0'; input.max = '999';
      input.addEventListener('change', function () {
        var value = clamp(Number(input.value) || 0, 0, 999);
        if (linked) {
          radius = { tl: value, tr: value, br: value, bl: value };
        } else {
          radius[def.key] = value;
        }
        render();
      });
      cell.appendChild(input);
      corners.appendChild(cell);
      cornerInputs[def.key] = input;
    });
    rightScroll.appendChild(corners);

    var radiusRange = ui.el('input', 'fx-radius-range');
    radiusRange.type = 'range'; radiusRange.min = '0'; radiusRange.max = '80'; radiusRange.step = '1';
    radiusRange.setAttribute('aria-label', '统一圆角');
    radiusRange.addEventListener('input', function () {
      var value = Number(radiusRange.value);
      radius = { tl: value, tr: value, br: value, bl: value };
      render();
    });
    rightScroll.appendChild(radiusRange);

    rightBody.appendChild(rightScroll);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    /* ---------------- 取值 ---------------- */

    function shadowCss() {
      return shadow.map(function (layer) {
        var parts = [
          Math.round(layer.x) + 'px',
          Math.round(layer.y) + 'px',
          Math.round(layer.blur) + 'px',
          Math.round(layer.spread) + 'px',
          rgbaOf(layer)
        ];
        return (layer.inset ? 'inset ' : '') + parts.join(' ');
      }).join(', ');
    }

    function radiusCss() {
      var v = [radius.tl, radius.tr, radius.br, radius.bl].map(function (n) { return Math.round(n) + 'px'; });
      if (v[0] === v[1] && v[1] === v[2] && v[2] === v[3]) return v[0];
      if (v[0] === v[2] && v[1] === v[3]) return v[0] + ' ' + v[1];
      return v.join(' ');
    }

    function cssText() {
      var shadowValue = shadowCss();
      var radiusValue = radiusCss();

      if (formatSeg.value === 'tailwind') {
        return [
          'shadow-[' + shadowValue.replace(/\s+/g, '_') + ']',
          'rounded-[' + radiusValue.replace(/\s+/g, '_') + ']'
        ].join(' ');
      }
      if (formatSeg.value === 'react') {
        return 'const style = {\n  boxShadow: ' + JSON.stringify(shadowValue) +
          ',\n  borderRadius: ' + JSON.stringify(radiusValue) + '\n};';
      }
      return 'box-shadow: ' + shadowValue + ';\nborder-radius: ' + radiusValue + ';';
    }

    /* ---------------- 渲染 ---------------- */

    function render() {
      card.style.boxShadow = shadowCss();
      card.style.borderRadius = radiusCss();
      output.value = cssText();

      stats.textContent = '';
      var s1 = ui.el('span', 't-stat');
      s1.appendChild(document.createTextNode('阴影层 '));
      s1.appendChild(ui.el('b', '', String(shadow.length)));
      stats.appendChild(s1);
      var s2 = ui.el('span', 't-stat');
      s2.appendChild(document.createTextNode('圆角 '));
      s2.appendChild(ui.el('b', '', radiusCss()));
      stats.appendChild(s2);

      renderLayers();
      renderCorners();
    }

    function renderCorners() {
      cornerDefs.forEach(function (def) {
        if (document.activeElement !== cornerInputs[def.key]) cornerInputs[def.key].value = String(Math.round(radius[def.key]));
      });
      var uniform = radius.tl === radius.tr && radius.tr === radius.br && radius.br === radius.bl;
      radiusRange.disabled = !uniform;
      if (uniform && document.activeElement !== radiusRange) radiusRange.value = String(clamp(radius.tl, 0, 80));
    }

    function renderLayers() {
      layerList.textContent = '';
      shadow.forEach(function (layer, index) {
        var box = ui.el('div', 'fx-layer');
        var head = ui.el('div', 'fx-layer-head');
        head.appendChild(ui.el('span', 'fx-layer-title', '第 ' + (index + 1) + ' 层'));

        var insetLabel = ui.checkbox('内阴影', { checked: !!layer.inset });
        insetLabel.input.addEventListener('change', function () {
          layer.inset = insetLabel.input.checked;
          render();
        });
        head.appendChild(insetLabel.label);

        var picker = ui.el('input', 'fx-layer-color');
        picker.type = 'color';
        picker.value = String(layer.color).toLowerCase();
        picker.setAttribute('aria-label', '第 ' + (index + 1) + ' 层颜色');
        picker.addEventListener('input', function () {
          layer.color = picker.value;
          render();
        });
        head.appendChild(picker);

        var del = ui.miniButton('', {
          icon: 'i-trash',
          danger: true,
          title: '删除该层',
          onClick: function () {
            if (shadow.length <= 1) { ui.toast('至少保留一层'); return; }
            shadow.splice(index, 1);
            render();
          }
        });
        head.appendChild(del);
        box.appendChild(head);

        var grid = ui.el('div', 'fx-layer-grid');
        [
          { key: 'x', label: 'X', min: -60, max: 60 },
          { key: 'y', label: 'Y', min: -60, max: 60 },
          { key: 'blur', label: '模糊', min: 0, max: 120 },
          { key: 'spread', label: '扩散', min: -40, max: 60 },
          { key: 'alpha', label: '不透明 %', min: 0, max: 100 }
        ].forEach(function (field) {
          var cell = ui.el('label', 'fx-cell');
          cell.appendChild(ui.el('span', 'fx-cell-label', field.label));
          var range = ui.el('input', 'fx-cell-range');
          range.type = 'range';
          range.min = String(field.min);
          range.max = String(field.max);
          range.value = String(Math.round(layer[field.key]));
          range.setAttribute('aria-label', field.label);

          var num = ui.el('input', 'fx-cell-input');
          num.type = 'number';
          num.min = String(field.min); num.max = String(field.max);
          num.value = String(Math.round(layer[field.key]));

          range.addEventListener('input', function () {
            layer[field.key] = Number(range.value);
            num.value = range.value;
            card.style.boxShadow = shadowCss();
            output.value = cssText();
          });
          range.addEventListener('change', render);
          num.addEventListener('change', function () {
            layer[field.key] = clamp(Number(num.value) || 0, field.min, field.max);
            render();
          });

          cell.appendChild(range);
          cell.appendChild(num);
          grid.appendChild(cell);
        });
        box.appendChild(grid);
        layerList.appendChild(box);
      });
    }

    function syncInputs() {
      cornerDefs.forEach(function (def) {
        cornerInputs[def.key].value = String(radius[def.key]);
      });
    }

    /* ---------------- 事件 ---------------- */

    shadowSel.addEventListener('change', function () {
      var picked = SHADOW_PRESETS.filter(function (p) { return p.label === shadowSel.value; })[0];
      if (!picked) return;
      shadow = picked.value.map(function (l) { return Object.assign({}, l); });
      render();
    });
    radiusSel.addEventListener('change', function () {
      var picked = RADIUS_PRESETS.filter(function (p) { return p.label === radiusSel.value; })[0];
      if (!picked) return;
      radius = Object.assign({}, picked.value);
      render();
    });

    render();

    return {
      root: root,
      run: function () {
        shadow = SHADOW_PRESETS[Math.floor(Math.random() * SHADOW_PRESETS.length)].value.map(function (l) { return Object.assign({}, l); });
        radius = Object.assign({}, RADIUS_PRESETS[Math.floor(Math.random() * RADIUS_PRESETS.length)].value);
        render();
      },
      focus: function () { shadowSel.focus(); },
      find: function () { shadowSel.focus(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'shadow-radius',
    group: '图像 / 颜色',
    title: 'CSS 阴影与圆角',
    desc: '多层 box-shadow 与独立四角圆角可视化调整，输出 CSS / Tailwind',
    icon: 'i-maximize',
    keywords: ['shadow', 'box-shadow', 'radius', 'border-radius', 'css', '阴影', '圆角', '卡片'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '随机样式' },
      { keys: ['Ctrl', 'F'], label: '聚焦预设' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
