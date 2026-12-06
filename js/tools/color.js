/* =========================================================
 * 工具：颜色转换 / 拾色器
 * HSV 拾色器、通道编辑、明暗刻度、配色方案、WCAG 对比度预览。
 * 纯本地计算，不依赖任何第三方库。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  /* ---------------- 颜色模型 ---------------- */

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function clamp01(v) { return clamp(v, 0, 1); }
  function clamp255(v) { return clamp(Math.round(v), 0, 255); }

  function hex2(n) {
    var s = clamp255(n).toString(16).toUpperCase();
    return s.length < 2 ? '0' + s : s;
  }

  function parseHex(text) {
    var s = String(text || '').trim().replace(/^#/, '');
    if (!/^[0-9a-fA-F]+$/.test(s)) return null;
    if (s.length === 3 || s.length === 4) {
      var out = { r: parseInt(s[0] + s[0], 16), g: parseInt(s[1] + s[1], 16), b: parseInt(s[2] + s[2], 16), a: 1 };
      if (s.length === 4) out.a = parseInt(s[3] + s[3], 16) / 255;
      return out;
    }
    if (s.length === 6 || s.length === 8) {
      var out2 = { r: parseInt(s.slice(0, 2), 16), g: parseInt(s.slice(2, 4), 16), b: parseInt(s.slice(4, 6), 16), a: 1 };
      if (s.length === 8) out2.a = parseInt(s.slice(6, 8), 16) / 255;
      return out2;
    }
    return null;
  }

  function parseRgb(text) {
    var m = String(text || '').trim().match(/^rgba?\(([^)]+)\)$/i);
    if (!m) return null;
    var parts = m[1].split(/[,/\s]+/).filter(function (p) { return p !== ''; });
    if (parts.length < 3) return null;
    function comp(v) {
      if (v.slice(-1) === '%') return clamp255(parseFloat(v) / 100 * 255);
      return clamp255(parseFloat(v));
    }
    function alpha(v) {
      if (v === undefined) return 1;
      if (v.slice(-1) === '%') return clamp01(parseFloat(v) / 100);
      var n = parseFloat(v);
      return clamp01(n > 1 ? n / 255 : n);
    }
    var r = comp(parts[0]);
    var g = comp(parts[1]);
    var b = comp(parts[2]);
    if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
    return { r: r, g: g, b: b, a: alpha(parts[3]) };
  }

  function parseHsl(text) {
    var m = String(text || '').trim().match(/^hsla?\(([^)]+)\)$/i);
    if (!m) return null;
    var parts = m[1].split(/[,/\s]+/).filter(function (p) { return p !== ''; });
    if (parts.length < 3) return null;
    var h = parseFloat(parts[0]);
    var s = parseFloat(parts[1]);
    var l = parseFloat(parts[2]);
    if (isNaN(h) || isNaN(s) || isNaN(l)) return null;
    var rgb = hslToRgb(h, clamp01(s / 100), clamp01(l / 100));
    rgb.a = parts[3] === undefined ? 1 : (parts[3].slice(-1) === '%' ? clamp01(parseFloat(parts[3]) / 100) : clamp01(parseFloat(parts[3])));
    return rgb;
  }

  function parseHsv(text) {
    var m = String(text || '').trim().match(/^hs[vb]\(([^)]+)\)$/i);
    if (!m) return null;
    var parts = m[1].split(/[,/\s]+/).filter(function (p) { return p !== ''; });
    if (parts.length < 3) return null;
    var h = parseFloat(parts[0]);
    var s = parseFloat(parts[1]);
    var v = parseFloat(parts[2]);
    if (isNaN(h) || isNaN(s) || isNaN(v)) return null;
    var rgb = hsvToRgb(h, clamp01(s / 100) * 100, clamp01(v / 100) * 100);
    rgb.a = parts[3] === undefined ? 1 : clamp01(parseFloat(parts[3]));
    return rgb;
  }

  function parseCmyk(text) {
    var m = String(text || '').trim().match(/^cmyk\(([^)]+)\)$/i);
    if (!m) return null;
    var parts = m[1].split(/[,/\s]+/).filter(function (p) { return p !== ''; });
    if (parts.length < 4) return null;
    var c = clamp01(parseFloat(parts[0]) / 100);
    var mm = clamp01(parseFloat(parts[1]) / 100);
    var y = clamp01(parseFloat(parts[2]) / 100);
    var k = clamp01(parseFloat(parts[3]) / 100);
    if (isNaN(c) || isNaN(mm) || isNaN(y) || isNaN(k)) return null;
    return {
      r: clamp255(255 * (1 - c) * (1 - k)),
      g: clamp255(255 * (1 - mm) * (1 - k)),
      b: clamp255(255 * (1 - y) * (1 - k)),
      a: 1
    };
  }

  var NAMED = {
    black: '#000000', white: '#FFFFFF', red: '#FF0000', lime: '#00FF00', blue: '#0000FF',
    yellow: '#FFFF00', cyan: '#00FFFF', magenta: '#FF00FF', silver: '#C0C0C0', gray: '#808080',
    grey: '#808080', maroon: '#800000', olive: '#808000', green: '#008000', purple: '#800080',
    teal: '#008080', navy: '#000080', orange: '#FFA500', pink: '#FFC0CB', gold: '#FFD700',
    transparent: '#00000000'
  };

  function parseColor(text) {
    var s = String(text || '').trim();
    if (!s) return null;
    var named = NAMED[s.toLowerCase()];
    if (named) return parseHex(named);
    return parseHex(s) || parseRgb(s) || parseHsl(s) || parseHsv(s) || parseCmyk(s);
  }

  function hslToRgb(h, s, l) {
    var hh = ((h % 360) + 360) % 360;
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs((hh / 60) % 2 - 1));
    var m = l - c / 2;
    var r1, g1, b1;
    if (hh < 60) { r1 = c; g1 = x; b1 = 0; }
    else if (hh < 120) { r1 = x; g1 = c; b1 = 0; }
    else if (hh < 180) { r1 = 0; g1 = c; b1 = x; }
    else if (hh < 240) { r1 = 0; g1 = x; b1 = c; }
    else if (hh < 300) { r1 = x; g1 = 0; b1 = c; }
    else { r1 = c; g1 = 0; b1 = x; }
    return { r: clamp255((r1 + m) * 255), g: clamp255((g1 + m) * 255), b: clamp255((b1 + m) * 255), a: 1 };
  }

  function rgbToHsl(r, g, b) {
    var rn = r / 255, gn = g / 255, bn = b / 255;
    var max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
    var h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
      else if (max === gn) h = ((bn - rn) / d + 2) * 60;
      else h = ((rn - gn) / d + 4) * 60;
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function hsvToRgb(h, s, v) {
    var hh = ((h % 360) + 360) % 360;
    var ss = clamp01(s / 100);
    var vv = clamp01(v / 100);
    var c = vv * ss;
    var x = c * (1 - Math.abs((hh / 60) % 2 - 1));
    var m = vv - c;
    var r1, g1, b1;
    if (hh < 60) { r1 = c; g1 = x; b1 = 0; }
    else if (hh < 120) { r1 = x; g1 = c; b1 = 0; }
    else if (hh < 180) { r1 = 0; g1 = c; b1 = x; }
    else if (hh < 240) { r1 = 0; g1 = x; b1 = c; }
    else if (hh < 300) { r1 = x; g1 = 0; b1 = c; }
    else { r1 = c; g1 = 0; b1 = x; }
    return { r: clamp255((r1 + m) * 255), g: clamp255((g1 + m) * 255), b: clamp255((b1 + m) * 255), a: 1 };
  }

  function rgbToHsv(r, g, b) {
    var rn = r / 255, gn = g / 255, bn = b / 255;
    var max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
    var d = max - min;
    var h = 0;
    if (d !== 0) {
      if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
      else if (max === gn) h = ((bn - rn) / d + 2) * 60;
      else h = ((rn - gn) / d + 4) * 60;
    }
    /* 保留小数：来回转换才不会被四舍五入吃掉精度 */
    return {
      h: ((h % 360) + 360) % 360,
      s: (max === 0 ? 0 : d / max) * 100,
      v: max * 100
    };
  }

  function rgbToCmyk(r, g, b) {
    var rn = r / 255, gn = g / 255, bn = b / 255;
    var k = 1 - Math.max(rn, gn, bn);
    if (k >= 1 - 1e-9) return { c: 0, m: 0, y: 0, k: 100 };
    return {
      c: Math.round((1 - rn - k) / (1 - k) * 100),
      m: Math.round((1 - gn - k) / (1 - k) * 100),
      y: Math.round((1 - bn - k) / (1 - k) * 100),
      k: Math.round(k * 100)
    };
  }

  function round2(n) { return Math.round(n * 100) / 100; }

  function toHex(c, withAlpha) {
    var base = '#' + hex2(c.r) + hex2(c.g) + hex2(c.b);
    if (withAlpha && c.a !== undefined && c.a < 1) base += hex2(Math.round(clamp01(c.a) * 255));
    return base;
  }
  function toRgb(c, withAlpha) {
    if (withAlpha && c.a !== undefined && c.a < 1) return 'rgba(' + c.r + ', ' + c.g + ', ' + c.b + ', ' + round2(c.a) + ')';
    return 'rgb(' + c.r + ', ' + c.g + ', ' + c.b + ')';
  }
  function toHsl(c, withAlpha) {
    var hsl = rgbToHsl(c.r, c.g, c.b);
    if (withAlpha && c.a !== undefined && c.a < 1) return 'hsla(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%, ' + round2(c.a) + ')';
    return 'hsl(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%)';
  }
  function toHsv(c) {
    var hsv = rgbToHsv(c.r, c.g, c.b);
    return 'hsv(' + Math.round(hsv.h) + ', ' + Math.round(hsv.s) + '%, ' + Math.round(hsv.v) + '%)';
  }
  function toCmyk(c) {
    var k = rgbToCmyk(c.r, c.g, c.b);
    return 'cmyk(' + k.c + '%, ' + k.m + '%, ' + k.y + '%, ' + k.k + '%)';
  }

  /* WCAG 相对亮度与对比度 */
  function srgbToLinear(c) {
    var v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }
  function luminance(c) {
    return 0.2126 * srgbToLinear(c.r) + 0.7152 * srgbToLinear(c.g) + 0.0722 * srgbToLinear(c.b);
  }
  function contrastRatio(a, b) {
    var l1 = luminance(a), l2 = luminance(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  var CHECKER = 'conic-gradient(#d7dbe2 25%, #fff 0 50%, #d7dbe2 0 75%, #fff 0)';

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-sparkles', title: '颜色转换', desc: '拾色器、多格式互转、明暗刻度、配色方案与 WCAG 对比度。', search: true }));

    /* 唯一状态：HSV + 透明度（初始值由 #3B82F6 反算，保证与预设一致） */
    var start = parseHex('#3B82F6');
    var startHsv = rgbToHsv(start.r, start.g, start.b);
    var state = { h: startHsv.h, s: startHsv.s, v: startHsv.v, a: 1 };
    var recent = [];

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var presetSel = ui.el('select', 't-select');
    [['配色预设', ''], ['主色 #3B82F6', '#3B82F6'], ['品牌紫 #8B5CF6', '#8B5CF6'], ['成功绿 #10B981', '#10B981'],
      ['警示橙 #F59E0B', '#F59E0B'], ['危险红 #EF4444', '#EF4444'], ['中性灰 #64748B', '#64748B'],
      ['近黑 #0F172A', '#0F172A'], ['纯白 #FFFFFF', '#FFFFFF']].forEach(function (p) {
      var o = ui.el('option', '', p[0]); o.value = p[1]; presetSel.appendChild(o);
    });
    options.appendChild(ui.field('预设', presetSel));
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    var pickBtn = ui.miniButton('屏幕取色', { icon: 'i-wand' });
    if (!window.EyeDropper) pickBtn.hidden = true;
    actions.appendChild(pickBtn);
    actions.appendChild(ui.miniButton('复制 HEX', { icon: 'i-copy', onClick: function () { copy(toHex(current(), true)); } }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-shuffle'));
    runBtn.appendChild(document.createTextNode('随机'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    /* ---------------- 左：拾色器 ---------------- */

    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('拾色器'));
    var leftBody = ui.el('div', 't-col-body');
    var leftScroll = ui.el('div', 't-scroll');

    var hero = ui.el('div', 'color-hero');
    var heroSwatch = ui.el('div', 'color-hero-swatch');
    var heroMeta = ui.el('div', 'color-hero-meta');
    var heroHex = ui.el('div', 'color-hero-hex', '#3B82F6');
    var heroSub = ui.el('div', 't-hint', 'rgb(59, 130, 246)');
    heroMeta.appendChild(heroHex);
    heroMeta.appendChild(heroSub);
    var heroCopy = ui.miniButton('', { icon: 'i-copy', title: '复制当前颜色', onClick: function () { copy(toHex(current(), true)); } });
    hero.appendChild(heroSwatch);
    hero.appendChild(heroMeta);
    hero.appendChild(heroCopy);
    leftScroll.appendChild(hero);

    var svWrap = ui.el('div', 'color-picker');
    var svCanvas = document.createElement('canvas');
    svCanvas.setAttribute('aria-label', '饱和度与明度');
    svWrap.appendChild(svCanvas);
    var svCursor = ui.el('span', 'color-cursor');
    svWrap.appendChild(svCursor);
    leftScroll.appendChild(svWrap);

    var hueRow = ui.el('div', 'color-slider color-slider-hue');
    var hueCanvas = document.createElement('canvas');
    hueRow.appendChild(hueCanvas);
    var hueRange = ui.el('input');
    hueRange.type = 'range'; hueRange.min = '0'; hueRange.max = '360'; hueRange.step = '1';
    hueRange.setAttribute('aria-label', '色相');
    hueRow.appendChild(hueRange);
    var hueThumb = ui.el('span', 'color-slider-thumb');
    hueRow.appendChild(hueThumb);
    leftScroll.appendChild(hueRow);

    var alphaRow = ui.el('div', 'color-slider color-slider-alpha');
    var alphaCanvas = document.createElement('canvas');
    alphaRow.appendChild(alphaCanvas);
    var alphaRange = ui.el('input');
    alphaRange.type = 'range'; alphaRange.min = '0'; alphaRange.max = '100'; alphaRange.step = '1';
    alphaRange.setAttribute('aria-label', '透明度');
    alphaRow.appendChild(alphaRange);
    var alphaThumb = ui.el('span', 'color-slider-thumb');
    alphaRow.appendChild(alphaThumb);
    leftScroll.appendChild(alphaRow);
    leftScroll.appendChild(ui.el('div', 'color-slider-labels', '色相 · 透明度（0% 全透明，100% 不透明）'));

    var inputRow = ui.el('div', 'color-input-row');
    var hexInput = ui.el('input', 'color-hex-input');
    hexInput.type = 'text';
    hexInput.spellcheck = false;
    hexInput.setAttribute('aria-label', '颜色值');
    hexInput.placeholder = '#3B82F6 / rgb(…) / hsl(…)';
    var pasteBtn = ui.miniButton('粘贴', { icon: 'i-upload', onClick: pasteColor });
    inputRow.appendChild(hexInput);
    inputRow.appendChild(pasteBtn);
    leftScroll.appendChild(inputRow);
    var errorBox = ui.el('p', 't-error');
    leftScroll.appendChild(errorBox);

    var recentLabel = ui.el('p', 't-label', '最近使用');
    leftScroll.appendChild(recentLabel);
    var recentBox = ui.el('div', 'color-recent');
    leftScroll.appendChild(recentBox);
    if (!recent.length) recentLabel.hidden = true;

    leftBody.appendChild(leftScroll);
    left.appendChild(leftBody);

    /* ---------------- 右：取值 / 对比度 / 调色 ---------------- */

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('取值与方案', { actions: [ui.copyButton(function () { return resultText(); }, '复制全部')] }));
    var rightBody = ui.el('div', 't-col-body');
    var rightScroll = ui.el('div', 't-scroll');

    /* 通道编辑 */
    var fieldsLabel = ui.el('p', 't-label', '数值（可直接编辑）');
    rightScroll.appendChild(fieldsLabel);
    var fieldsBox = ui.el('div', 'color-fields');
    rightScroll.appendChild(fieldsBox);

    var groups = {
      hex: makeGroup('HEX', [{ key: 'hex', label: '', type: 'text' }]),
      rgb: makeGroup('RGB', [{ key: 'r', label: 'R' }, { key: 'g', label: 'G' }, { key: 'b', label: 'B' }]),
      hsl: makeGroup('HSL', [{ key: 'h', label: 'H' }, { key: 's', label: 'S' }, { key: 'l', label: 'L' }]),
      hsv: makeGroup('HSV / HSB', [{ key: 'hv', label: 'H' }, { key: 'sv', label: 'S' }, { key: 'vv', label: 'V' }]),
      cmyk: makeGroup('CMYK', [{ key: 'c', label: 'C' }, { key: 'm', label: 'M' }, { key: 'y', label: 'Y' }, { key: 'k', label: 'K' }])
    };
    Object.keys(groups).forEach(function (key) { fieldsBox.appendChild(groups[key].root); });

    /* 对比度 */
    var contrastLabel = ui.el('div', 't-inline color-section-head');
    contrastLabel.appendChild(ui.el('p', 't-label', '对比度检查（WCAG 2.1）'));
    var swapBtn = ui.miniButton('交换', { icon: 'i-replace', onClick: function () {
      var fg = toHex(current(), false);
      var bg = parseColor(bgInput.value) || parseHex('#FFFFFF');
      bgInput.value = fg;
      applyHex(toHex(bg, false));
    } });
    contrastLabel.appendChild(swapBtn);
    rightScroll.appendChild(contrastLabel);

    var bgRow = ui.el('div', 'color-input-row');
    var bgInput = ui.el('input', 'color-hex-input');
    bgInput.type = 'text';
    bgInput.value = '#FFFFFF';
    bgInput.setAttribute('aria-label', '背景色');
    bgRow.appendChild(ui.el('span', 't-label', '背景'));
    bgRow.appendChild(bgInput);
    rightScroll.appendChild(bgRow);

    var contrastPreview = ui.el('div', 'contrast-preview');
    var sampleLarge = ui.el('div', 'contrast-sample-lg', '大字示例 Aa');
    var sampleNormal = ui.el('div', 'contrast-sample-sm', '普通正文 13px：The quick brown fox 0123');
    var contrastChips = ui.el('div', 't-chips contrast-chips');
    contrastPreview.appendChild(sampleLarge);
    contrastPreview.appendChild(sampleNormal);
    contrastPreview.appendChild(contrastChips);
    rightScroll.appendChild(contrastPreview);

    /* 明暗刻度 */
    var scaleLabel = ui.el('p', 't-label', '明暗刻度（Tailwind 风格 50 → 900）');
    rightScroll.appendChild(scaleLabel);
    var scaleBox = ui.el('div', 'color-scale');
    rightScroll.appendChild(scaleBox);

    /* 配色方案 */
    var harmonyLabel = ui.el('p', 't-label', '配色方案');
    rightScroll.appendChild(harmonyLabel);
    var harmonyBox = ui.el('div', 'color-harmony');
    rightScroll.appendChild(harmonyBox);

    rightBody.appendChild(rightScroll);
    right.appendChild(rightBody);

    cols.appendChild(left);
    cols.appendChild(right);
    root.appendChild(cols);

    /* ---------------- 取值 ---------------- */

    function current() {
      var rgb = hsvToRgb(state.h, state.s, state.v);
      rgb.a = state.a;
      return rgb;
    }

    function channels() {
      var c = current();
      var hsl = rgbToHsl(c.r, c.g, c.b);
      var hsv = rgbToHsv(c.r, c.g, c.b);
      var cmyk = rgbToCmyk(c.r, c.g, c.b);
      return {
        hex: toHex(c, false),
        r: c.r, g: c.g, b: c.b,
        h: hsl.h, s: hsl.s, l: hsl.l,
        hv: Math.round(hsv.h * 10) / 10,
        sv: Math.round(hsv.s * 10) / 10,
        vv: Math.round(hsv.v * 10) / 10,
        c: cmyk.c, m: cmyk.m, y: cmyk.y, k: cmyk.k,
        a: Math.round(state.a * 100)
      };
    }

    function resultText() {
      var c = current();
      return [
        'HEX ' + toHex(c, false),
        'HEX(A) ' + toHex(c, true),
        'RGB ' + toRgb(c, false),
        'RGBA ' + toRgb(c, true),
        'HSL ' + toHsl(c, false),
        'HSLA ' + toHsl(c, true),
        'HSV ' + toHsv(c),
        'CMYK ' + toCmyk(c),
        'CSS 变量 --color: ' + toHex(c, false).toLowerCase() + ';',
        'CSS 现代 ' + 'rgb(' + c.r + ' ' + c.g + ' ' + c.b + (c.a < 1 ? ' / ' + round2(c.a) : '') + ')'
      ].join('\n');
    }

    function copy(text) {
      ui.copyText(text).then(function (ok) { ui.toast(ok ? '已复制 ' + text : '复制失败'); });
    }

    /* ---------------- 通道组 ---------------- */

    function makeGroup(title, defs) {
      var wrap = ui.el('div', 'color-field');
      var head = ui.el('div', 'color-field-head');
      head.appendChild(ui.el('span', 'color-field-label', title));
      var copyBtn = ui.miniButton('', { icon: 'i-copy', title: '复制', onClick: function () {
        copy(groupText(title));
      } });
      head.appendChild(copyBtn);
      wrap.appendChild(head);

      var row = ui.el('div', 'color-field-row');
      var inputs = {};
      defs.forEach(function (def) {
        var cell = ui.el('label', 'color-cell');
        if (def.label) cell.appendChild(ui.el('span', 'color-cell-label', def.label));
        var input = ui.el('input', 'color-cell-input');
        input.type = def.type === 'text' ? 'text' : 'number';
        input.spellcheck = false;
        if (def.type === 'text') input.classList.add('is-text');
        input.setAttribute('aria-label', title + (def.label ? ' ' + def.label : ''));
        input.addEventListener('change', function () { commitGroup(title); });
        input.addEventListener('keydown', function (event) {
          if (event.key === 'Enter') { event.preventDefault(); commitGroup(title); }
        });
        cell.appendChild(input);
        row.appendChild(cell);
        inputs[def.key] = input;
      });
      wrap.appendChild(row);

      return { root: wrap, title: title, inputs: inputs, defs: defs };
    }

    function groupText(title) {
      var c = current();
      if (title === 'HEX') return toHex(c, false);
      if (title === 'RGB') return toRgb(c, false);
      if (title === 'HSL') return toHsl(c, false);
      if (title === 'HSV / HSB') return toHsv(c);
      if (title === 'CMYK') return toCmyk(c);
      return toHex(c, false);
    }

    function num(input, fallback, min, max) {
      var v = parseFloat(input.value);
      if (isNaN(v)) return fallback;
      return clamp(v, min, max);
    }

    function commitGroup(title) {
      errorBox.textContent = '';
      var c;
      if (title === 'HEX') {
        c = parseColor(groups.hex.inputs.hex.value);
        if (!c) { errorBox.textContent = '无法识别的颜色值'; render(); return; }
        setFromRgb(c, false);
        return;
      }
      var v = {};
      Object.keys(groups[title === 'HSV / HSB' ? 'hsv' : title.toLowerCase()].inputs).forEach(function (key) {
        v[key] = groups[title === 'HSV / HSB' ? 'hsv' : title.toLowerCase()].inputs[key].value;
      });

      if (title === 'RGB') {
        c = { r: clamp255(parseFloat(v.r)), g: clamp255(parseFloat(v.g)), b: clamp255(parseFloat(v.b)), a: state.a };
        if (isNaN(c.r) || isNaN(c.g) || isNaN(c.b)) return render();
      } else if (title === 'HSL') {
        if (isNaN(parseFloat(v.h))) return render();
        c = hslToRgb(num(groups.hsl.inputs.h, 0, -360, 720), clamp01(num(groups.hsl.inputs.s, 0, 0, 100) / 100), clamp01(num(groups.hsl.inputs.l, 0, 0, 100) / 100));
        c.a = state.a;
      } else if (title === 'HSV / HSB') {
        if (isNaN(parseFloat(v.hv))) return render();
        c = hsvToRgb(num(groups.hsv.inputs.hv, 0, -360, 720), num(groups.hsv.inputs.sv, 0, 0, 100), num(groups.hsv.inputs.vv, 0, 0, 100));
        c.a = state.a;
      } else {
        c = parseCmyk('cmyk(' + num(groups.cmyk.inputs.c, 0, 0, 100) + '%,' +
          num(groups.cmyk.inputs.m, 0, 0, 100) + '%,' +
          num(groups.cmyk.inputs.y, 0, 0, 100) + '%,' +
          num(groups.cmyk.inputs.k, 0, 0, 100) + '%)');
        c.a = state.a;
      }
      setFromRgb(c, false);
    }

    function setFromRgb(c, keepAlpha) {
      if (!c) return;
      var hsv = rgbToHsv(c.r, c.g, c.b);
      /* 灰阶时保留原色相，避免拖动明暗时色相跳回 0 */
      if (hsv.s > 0) state.h = hsv.h;
      state.s = hsv.s;
      state.v = hsv.v;
      if (!keepAlpha && c.a !== undefined && c.a !== null) state.a = clamp01(c.a);
      render();
    }

    function applyHex(hex) {
      var c = parseColor(hex);
      if (!c) { errorBox.textContent = '无法识别的颜色值'; return; }
      setFromRgb(c, false);
      pushRecent(toHex(c, false));
    }

    function pushRecent(hex) {
      if (!hex) return;
      var index = recent.indexOf(hex);
      if (index !== -1) recent.splice(index, 1);
      recent.unshift(hex);
      if (recent.length > 10) recent.pop();
      renderRecent();
    }

    function renderRecent() {
      recentBox.textContent = '';
      recentLabel.hidden = recent.length === 0;
      recent.forEach(function (hex) {
        var btn = ui.el('button', 'color-recent-chip');
        btn.type = 'button';
        btn.style.background = hex;
        btn.title = hex;
        btn.setAttribute('aria-label', '使用 ' + hex);
        btn.addEventListener('click', function () { applyHex(hex); });
        recentBox.appendChild(btn);
      });
    }

    /* ---------------- 绘制 ---------------- */

    function dpr() { return Math.max(1, window.devicePixelRatio || 1); }

    function sizeCanvas(canvas, height) {
      var host = canvas.parentNode;
      var width = Math.max(1, Math.round(host.clientWidth));
      var ratio = dpr();
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.height = height + 'px';
      var ctx = canvas.getContext('2d');
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      return { ctx: ctx, width: width, height: height };
    }

    /* 视图隐藏时 clientWidth 为 0，绘制会得到 1px 画布；尺寸变化时重画 */
    var hasDrawn = false;
    var drawPending = false;

    function drawIfVisible() {
      var host = svWrap.clientWidth;
      if (!host) { drawPending = true; return false; }
      drawSv();
      drawHue();
      drawAlpha();
      hasDrawn = true;
      drawPending = false;
      return true;
    }

    var svSize = { width: 0, height: 0 };

    function drawSv() {
      var box = sizeCanvas(svCanvas, 168);
      svSize = { width: box.width, height: box.height };
      var ctx = box.ctx;
      ctx.fillStyle = 'hsl(' + state.h + ', 100%, 50%)';
      ctx.fillRect(0, 0, box.width, box.height);

      var white = ctx.createLinearGradient(0, 0, box.width, 0);
      white.addColorStop(0, '#fff');
      white.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = white;
      ctx.fillRect(0, 0, box.width, box.height);

      var black = ctx.createLinearGradient(0, 0, 0, box.height);
      black.addColorStop(0, 'rgba(0,0,0,0)');
      black.addColorStop(1, '#000');
      ctx.fillStyle = black;
      ctx.fillRect(0, 0, box.width, box.height);

      svCursor.style.left = state.s + '%';
      svCursor.style.top = (100 - state.v) + '%';
    }

    function drawHue() {
      var box = sizeCanvas(hueCanvas, 14);
      var ctx = box.ctx;
      var grad = ctx.createLinearGradient(0, 0, box.width, 0);
      [0, 60, 120, 180, 240, 300, 360].forEach(function (h) {
        grad.addColorStop(h / 360, 'hsl(' + h + ', 100%, 50%)');
      });
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, box.width, box.height);
      hueThumb.style.left = (state.h / 360 * 100) + '%';
      hueRange.value = String(state.h);
    }

    function drawAlpha() {
      var box = sizeCanvas(alphaCanvas, 14);
      var ctx = box.ctx;
      var cell = 7;
      for (var y = 0; y < box.height; y += cell) {
        for (var x = 0; x < box.width; x += cell) {
          ctx.fillStyle = ((x / cell + y / cell) % 2 === 0) ? '#ffffff' : '#d7dbe2';
          ctx.fillRect(x, y, cell, cell);
        }
      }
      var c = current();
      var grad = ctx.createLinearGradient(0, 0, box.width, 0);
      grad.addColorStop(0, 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',0)');
      grad.addColorStop(1, 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',1)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, box.width, box.height);
      alphaThumb.style.left = (state.a * 100) + '%';
      alphaRange.value = String(Math.round(state.a * 100));
    }

    /* ---------------- 渲染 ---------------- */

    function syncInput(input, value) {
      if (document.activeElement === input) return;
      if (input.value === String(value)) return;
      input.value = String(value);
    }

    function render() {
      var c = current();
      var ch = channels();

      heroHex.textContent = toHex(c, false);
      heroSub.textContent = toRgb(c, true) + ' · ' + Math.round(state.a * 100) + '%';
      heroSwatch.style.backgroundImage = 'linear-gradient(' + toRgb(c, true) + ',' + toRgb(c, true) + '), ' + CHECKER;
      heroSwatch.style.backgroundSize = 'auto, 10px 10px';

      if (!drawIfVisible()) drawPending = true;

      syncInput(hexInput, toHex(c, true));
      syncInput(groups.hex.inputs.hex, toHex(c, false));
      ['r', 'g', 'b'].forEach(function (key) { syncInput(groups.rgb.inputs[key], ch[key]); });
      ['h', 's', 'l'].forEach(function (key) { syncInput(groups.hsl.inputs[key], ch[key]); });
      syncInput(groups.hsv.inputs.hv, ch.hv);
      syncInput(groups.hsv.inputs.sv, ch.sv);
      syncInput(groups.hsv.inputs.vv, ch.vv);
      ['c', 'm', 'y', 'k'].forEach(function (key) { syncInput(groups.cmyk.inputs[key], ch[key]); });

      renderScale(c);
      renderHarmony(c);
      renderContrast(c);
      renderRecent();
    }

    function renderScale(c) {
      var hsl = rgbToHsl(c.r, c.g, c.b);
      scaleBox.textContent = '';
      [96, 91, 82, 70, 58, 47, 38, 29, 20, 11].forEach(function (l, index) {
        var tint = hslToRgb(hsl.h, Math.max(6, hsl.s) / 100, l / 100);
        var hex = toHex(tint, false);
        var btn = ui.el('button', 'color-scale-item');
        btn.type = 'button';
        btn.style.background = hex;
        btn.title = (index === 0 ? '50' : index === 9 ? '900' : String(index + 1)) + ' · ' + hex;
        btn.setAttribute('aria-label', hex);
        var cap = ui.el('span', 'color-scale-cap', index === 0 ? '50' : String(index + 1) + '00');
        cap.style.color = l > 58 ? '#334155' : '#fff';
        btn.appendChild(cap);
        btn.addEventListener('click', function () { applyHex(hex); });
        scaleBox.appendChild(btn);
      });
    }

    function renderHarmony(c) {
      var hsl = rgbToHsl(c.r, c.g, c.b);
      var items = [
        { label: '基色', h: hsl.h, s: hsl.s, l: hsl.l },
        { label: '互补', h: (hsl.h + 180) % 360, s: hsl.s, l: hsl.l },
        { label: '类似 -30°', h: (hsl.h + 330) % 360, s: hsl.s, l: hsl.l },
        { label: '类似 +30°', h: (hsl.h + 30) % 360, s: hsl.s, l: hsl.l },
        { label: '三角 +120°', h: (hsl.h + 120) % 360, s: hsl.s, l: hsl.l },
        { label: '三角 +240°', h: (hsl.h + 240) % 360, s: hsl.s, l: hsl.l }
      ];
      harmonyBox.textContent = '';
      items.forEach(function (item) {
        var rgb = hslToRgb(item.h, item.s / 100, item.l / 100);
        var hex = toHex(rgb, false);
        var btn = ui.el('button', 'color-harmony-item');
        btn.type = 'button';
        btn.title = item.label + ' ' + hex + '（点击复制）';
        btn.setAttribute('aria-label', item.label + ' ' + hex);
        btn.style.background = hex;
        var cap = ui.el('span', 'color-harmony-cap');
        cap.appendChild(ui.el('b', '', item.label));
        cap.appendChild(ui.el('span', '', hex));
        cap.style.color = luminance(rgb) > 0.45 ? '#1f2937' : '#fff';
        btn.appendChild(cap);
        btn.addEventListener('click', function () { copy(hex); });
        harmonyBox.appendChild(btn);
      });
    }

    function chip(text, pass) {
      var node = ui.el('span', 't-chip ' + (pass ? 'is-pass' : 'is-fail'), text);
      return node;
    }

    function renderContrast(c) {
      var bg = parseColor(bgInput.value) || { r: 255, g: 255, b: 255, a: 1 };
      var ratio = contrastRatio(c, bg);
      var fgHex = toHex(c, false);
      contrastPreview.style.background = toRgb(bg, false);
      sampleLarge.style.color = fgHex;
      sampleNormal.style.color = fgHex;

      contrastChips.textContent = '';
      var label = ui.el('span', 'contrast-ratio', ratio.toFixed(2) + ':1');
      contrastChips.appendChild(label);
      contrastChips.appendChild(chip('正文 AA ' + (ratio >= 4.5 ? '通过' : '未通过'), ratio >= 4.5));
      contrastChips.appendChild(chip('正文 AAA ' + (ratio >= 7 ? '通过' : '未通过'), ratio >= 7));
      contrastChips.appendChild(chip('大字 AA ' + (ratio >= 3 ? '通过' : '未通过'), ratio >= 3));
      contrastChips.appendChild(chip('大字 AAA ' + (ratio >= 4.5 ? '通过' : '未通过'), ratio >= 4.5));
    }

    /* ---------------- 交互 ---------------- */

    function pointToState(event) {
      var rect = svWrap.getBoundingClientRect();
      var x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      var y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
      state.s = Math.round(x * 100);
      state.v = Math.round((1 - y) * 100);
      render();
    }

    var svPointer = null;
    svWrap.addEventListener('pointerdown', function (event) {
      svPointer = event.pointerId;
      if (svWrap.setPointerCapture) {
        try { svWrap.setPointerCapture(event.pointerId); } catch (e) { /* 合成事件无活动指针 */ }
      }
      pointToState(event);
      event.preventDefault();
    });
    svWrap.addEventListener('pointermove', function (event) {
      if (svPointer !== event.pointerId) return;
      pointToState(event);
    });
    function endSv(event) {
      if (svPointer === event.pointerId) svPointer = null;
    }
    svWrap.addEventListener('pointerup', endSv);
    svWrap.addEventListener('pointercancel', endSv);

    hueRange.addEventListener('input', function () {
      state.h = clamp(parseFloat(hueRange.value) || 0, 0, 360);
      render();
    });
    alphaRange.addEventListener('input', function () {
      state.a = clamp((parseFloat(alphaRange.value) || 0) / 100, 0, 1);
      render();
    });

    hexInput.addEventListener('input', ui.debounce(function () {
      var c = parseColor(hexInput.value);
      errorBox.textContent = '';
      if (!c) {
        if (hexInput.value.trim()) errorBox.textContent = '无法识别的颜色值';
        return;
      }
      setFromRgb(c, false);
    }, 180));
    hexInput.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      applyHex(hexInput.value);
      hexInput.blur();
    });

    bgInput.addEventListener('input', ui.debounce(function () {
      renderContrast(current());
    }, 160));

    presetSel.addEventListener('change', function () {
      if (!presetSel.value) return;
      applyHex(presetSel.value);
      presetSel.value = '';
    });

    /* 屏幕取色（Chrome / Edge 支持 EyeDropper） */
    pickBtn.addEventListener('click', function () {
      if (!window.EyeDropper) return;
      try {
        new window.EyeDropper().open().then(function (result) {
          if (result && result.sRGBHex) applyHex(result.sRGBHex);
        }).catch(function () { /* 用户取消 */ });
      } catch (e) { ui.toast('当前浏览器不支持屏幕取色'); }
    });

    function pasteColor() {
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        ui.toast('当前浏览器不允许读取剪贴板，请手动粘贴');
        hexInput.focus();
        return;
      }
      navigator.clipboard.readText().then(function (text) {
        applyHex(String(text || '').trim());
      }).catch(function () {
        ui.toast('读取剪贴板失败，请手动粘贴');
        hexInput.focus();
      });
    }

    function randomColor() {
      var h = Math.floor(Math.random() * 360);
      var s = 55 + Math.floor(Math.random() * 40);
      var v = 55 + Math.floor(Math.random() * 40);
      state.h = h; state.s = s; state.v = v;
      render();
      pushRecent(toHex(current(), false));
    }

    var resizeTimer = 0;
    function onResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(render, 120);
    }
    window.addEventListener('resize', onResize);

    /* 首屏 */
    render();
    pushRecent('#3B82F6');

    return {
      root: root,
      run: randomColor,
      show: function () { if (drawPending || !hasDrawn) render(); else { drawIfVisible(); } },
      focus: function () { hexInput.focus(); hexInput.select(); },
      find: function () { hexInput.focus(); hexInput.select(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'color',
    group: '图像 / 颜色',
    title: '颜色转换',
    desc: 'HSV 拾色器、HEX/RGB/HSL/HSV/CMYK 互转、明暗刻度、配色与对比度',
    icon: 'i-sparkles',
    keywords: ['color', 'hex', 'rgb', 'hsl', 'hsv', 'cmyk', 'contrast', 'palette', '颜色', '拾色', '调色', '对比度', '配色'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '随机颜色' },
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    show: function () { if (instance) instance.show(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
