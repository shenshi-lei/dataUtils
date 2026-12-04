/* =========================================================
 * 工具：颜色转换
 * HEX/RGB/HSL 互转、预览、对比度检查。本地计算。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var ui = TB.ui;

  function clamp01(v) { return Math.min(1, Math.max(0, v)); }
  function clamp255(v) { return Math.min(255, Math.max(0, Math.round(v))); }

  function parseHex(text) {
    var s = String(text || '').trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(s)) {
      return { r: parseInt(s[0] + s[0], 16), g: parseInt(s[1] + s[1], 16), b: parseInt(s[2] + s[2], 16), a: 1 };
    }
    if (/^[0-9a-fA-F]{4}$/.test(s)) {
      return { r: parseInt(s[0] + s[0], 16), g: parseInt(s[1] + s[1], 16), b: parseInt(s[2] + s[2], 16), a: parseInt(s[3] + s[3], 16) / 255 };
    }
    if (/^[0-9a-fA-F]{6}$/.test(s)) {
      return { r: parseInt(s.slice(0, 2), 16), g: parseInt(s.slice(2, 4), 16), b: parseInt(s.slice(4, 6), 16), a: 1 };
    }
    if (/^[0-9a-fA-F]{8}$/.test(s)) {
      return { r: parseInt(s.slice(0, 2), 16), g: parseInt(s.slice(2, 4), 16), b: parseInt(s.slice(4, 6), 16), a: parseInt(s.slice(6, 8), 16) / 255 };
    }
    return null;
  }

  function parseRgb(text) {
    var s = String(text || '').trim();
    var m = s.match(/^rgba?\(\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)(?:\s*[,\/]\s*([0-9.]+%?))?\s*\)$/i);
    if (!m) return null;
    function parseComp(v, max) {
      if (v.slice(-1) === '%') return clamp255(parseFloat(v) / 100 * max);
      return clamp255(parseFloat(v));
    }
    function parseAlpha(v) {
      if (v === undefined) return 1;
      if (v.slice(-1) === '%') return clamp01(parseFloat(v) / 100);
      var n = parseFloat(v);
      return n > 1 ? clamp01(n / 255) : clamp01(n);
    }
    return { r: parseComp(m[1], 255), g: parseComp(m[2], 255), b: parseComp(m[3], 255), a: parseAlpha(m[4]) };
  }

  function parseHsl(text) {
    var s = String(text || '').trim();
    var m = s.match(/^hsla?\(\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)%\s*[,\s]\s*([0-9.]+)%(?:\s*[,\/]\s*([0-9.]+%?))?\s*\)$/i);
    if (!m) return null;
    var h = ((parseFloat(m[1]) % 360) + 360) % 360;
    var sl = clamp01(parseFloat(m[2]) / 100);
    var l = clamp01(parseFloat(m[3]) / 100);
    var a = m[4] === undefined ? 1 : (m[4].slice(-1) === '%' ? clamp01(parseFloat(m[4]) / 100) : clamp01(parseFloat(m[4])));
    var rgb = hslToRgb(h, sl, l);
    rgb.a = a;
    return rgb;
  }

  function hslToRgb(h, s, l) {
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs((h / 60) % 2 - 1));
    var m = l - c / 2;
    var r1, g1, b1;
    if (h < 60) { r1 = c; g1 = x; b1 = 0; }
    else if (h < 120) { r1 = x; g1 = c; b1 = 0; }
    else if (h < 180) { r1 = 0; g1 = c; b1 = x; }
    else if (h < 240) { r1 = 0; g1 = x; b1 = c; }
    else if (h < 300) { r1 = x; g1 = 0; b1 = c; }
    else { r1 = c; g1 = 0; b1 = x; }
    return { r: clamp255((r1 + m) * 255), g: clamp255((g1 + m) * 255), b: clamp255((b1 + m) * 255) };
  }

  function rgbToHsl(r, g, b) {
    var rn = r / 255, gn = g / 255, bn = b / 255;
    var max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
    var h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case rn: h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60; break;
        case gn: h = ((bn - rn) / d + 2) * 60; break;
        case bn: h = ((rn - gn) / d + 4) * 60; break;
      }
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function rgbToHex(r, g, b, a) {
    function h(v) { var s = clamp255(v).toString(16); return s.length < 2 ? '0' + s : s; }
    var base = '#' + h(r) + h(g) + h(b);
    if (a !== undefined && a < 1) base += h(Math.round(clamp01(a) * 255));
    return base.toUpperCase();
  }

  function rgbToRgbStr(r, g, b, a) {
    if (a !== undefined && a < 1) return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + round2(a) + ')';
    return 'rgb(' + r + ', ' + g + ', ' + b + ')';
  }

  function rgbToHslStr(r, g, b, a) {
    var hsl = rgbToHsl(r, g, b);
    if (a !== undefined && a < 1) return 'hsla(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%, ' + round2(a) + ')';
    return 'hsl(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%)';
  }

  function rgbToHsv(r, g, b) {
    var rn = r / 255, gn = g / 255, bn = b / 255;
    var max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
    var d = max - min;
    var h = 0;
    if (d !== 0) {
      switch (max) {
        case rn: h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60; break;
        case gn: h = ((bn - rn) / d + 2) * 60; break;
        case bn: h = ((rn - gn) / d + 4) * 60; break;
      }
    }
    var s = max === 0 ? 0 : d / max;
    return { h: Math.round(h), s: Math.round(s * 100), v: Math.round(max * 100) };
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
    return { r: clamp255((r1 + m) * 255), g: clamp255((g1 + m) * 255), b: clamp255((b1 + m) * 255) };
  }

  function rgbToCmyk(r, g, b) {
    var rn = r / 255, gn = g / 255, bn = b / 255;
    var k = 1 - Math.max(rn, gn, bn);
    if (k >= 1 - 1e-9) return { c: 0, m: 0, y: 0, k: 100 };
    var c = (1 - rn - k) / (1 - k);
    var m = (1 - gn - k) / (1 - k);
    var y = (1 - bn - k) / (1 - k);
    return { c: Math.round(c * 100), m: Math.round(m * 100), y: Math.round(y * 100), k: Math.round(k * 100) };
  }

  function round2(n) { return Math.round(n * 100) / 100; }

  function parseColor(text) {
    var s = String(text || '').trim();
    if (!s) return null;
    var c = parseHex(s) || parseRgb(s) || parseHsl(s) || parseHsv(s) || parseCmyk(s);
    return c;
  }

  function parseHsv(text) {
    var s = String(text || '').trim();
    var m = s.match(/^hs[vb]\(\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)%\s*[,\s]\s*([0-9.]+)%(?:\s*[,\/]\s*([0-9.]+%?))?\s*\)$/i);
    if (!m) return null;
    var h = parseFloat(m[1]);
    var sv = clamp01(parseFloat(m[2]) / 100) * 100;
    var v = clamp01(parseFloat(m[3]) / 100) * 100;
    var a = m[4] === undefined ? 1 : (m[4].slice(-1) === '%' ? clamp01(parseFloat(m[4]) / 100) : clamp01(parseFloat(m[4])));
    var rgb = hsvToRgb(h, sv, v);
    rgb.a = a;
    return rgb;
  }

  function parseCmyk(text) {
    var s = String(text || '').trim();
    var m = s.match(/^cmyk\(\s*([0-9.]+)%?\s*[,\s]\s*([0-9.]+)%?\s*[,\s]\s*([0-9.]+)%?\s*[,\s]\s*([0-9.]+)%?(?:\s*[,\/]\s*([0-9.]+%?))?\s*\)$/i);
    if (!m) return null;
    var c = clamp01(parseFloat(m[1]) / 100);
    var mm = clamp01(parseFloat(m[2]) / 100);
    var y = clamp01(parseFloat(m[3]) / 100);
    var k = clamp01(parseFloat(m[4]) / 100);
    var a = m[5] === undefined ? 1 : (m[5].slice(-1) === '%' ? clamp01(parseFloat(m[5]) / 100) : clamp01(parseFloat(m[5])));
    var r = 255 * (1 - c) * (1 - k);
    var g = 255 * (1 - mm) * (1 - k);
    var b = 255 * (1 - y) * (1 - k);
    return { r: clamp255(r), g: clamp255(g), b: clamp255(b), a: a };
  }

  // WCAG relative luminance / contrast
  function srgbToLinear(c) {
    var v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }
  function luminance(r, g, b) {
    return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
  }
  function contrastRatio(rgb1, rgb2) {
    var l1 = luminance(rgb1.r, rgb1.g, rgb1.b);
    var l2 = luminance(rgb2.r, rgb2.g, rgb2.b);
    var lighter = Math.max(l1, l2);
    var darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-sparkles', title: '颜色转换', desc: 'HEX / RGB / HSL / HSV / CMYK 互转，拾色器、透明度、预览、WCAG 对比度与常用调色。纯本地计算。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    var quick = ui.el('select', 't-select');
    [['快捷颜色',''],['主色','#3B82F6'],['黑色','#111827'],['白色','#FFFFFF'],['红色','#EF4444'],['绿色','#10B981'],['琥珀','#F59E0B'],['青色','#06B6D4'],['紫色','#8B5CF6'],['粉色','#EC4899']].forEach(function(p){ var o=ui.el('option','',p[0]); o.value=p[1]; quick.appendChild(o); });
    options.appendChild(ui.field('快捷', quick));
    toolbar.appendChild(options);
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('随机', { icon: 'i-sparkles', onClick: function(){ var r=Math.floor(Math.random()*256),g=Math.floor(Math.random()*256),b=Math.floor(Math.random()*256); setColor({r:r,g:g,b:b,a:parseFloat(alphaRange.value)/100}, true); } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { input.value = ''; alphaRange.value = '100'; alphaVal.textContent = '100%'; picker.value = '#3b82f6'; quick.value = ''; render(); input.focus(); } }));
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    // Input
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('输入颜色'));
    var leftBody = ui.el('div', 't-col-body');
    var inputRow = ui.el('div', 't-inline');
    inputRow.style.alignItems = 'stretch';
    inputRow.style.gap = '8px';
    var picker = ui.el('input');
    picker.type = 'color';
    picker.value = '#3b82f6';
    picker.setAttribute('aria-label', '拾色器');
    picker.title = '打开拾色器';
    picker.style.width = '44px';
    picker.style.minWidth = '44px';
    picker.style.height = '40px';
    picker.style.padding = '2px';
    picker.style.border = '1px solid var(--border)';
    picker.style.borderRadius = '8px';
    picker.style.background = 'var(--bg-soft, #fff)';
    picker.style.cursor = 'pointer';
    var input = ui.el('input', 't-input');
    input.type = 'text';
    input.placeholder = '例如 #3B82F6、rgb(59,130,246)、hsl(217,91%,60%)';
    input.setAttribute('aria-label', '颜色值');
    input.style.flex = '1';
    inputRow.appendChild(picker);
    inputRow.appendChild(input);
    leftBody.appendChild(ui.field('颜色值', inputRow, '支持 HEX / RGB(A) / HSL(A) / HSV / CMYK，可用拾色器或输入框'));

    var alphaWrap = ui.el('div', 't-inline');
    alphaWrap.style.alignItems = 'center';
    alphaWrap.style.gap = '10px';
    var alphaRange = ui.el('input');
    alphaRange.type = 'range'; alphaRange.min = '0'; alphaRange.max = '100'; alphaRange.value = '100';
    alphaRange.setAttribute('aria-label', '透明度');
    alphaRange.style.flex = '1';
    alphaRange.style.accentColor = 'var(--primary, #3b82f6)';
    var alphaVal = ui.el('span', 't-stat', '100%');
    alphaVal.style.minWidth = '44px';
    alphaVal.style.textAlign = 'right';
    alphaWrap.appendChild(alphaRange);
    alphaWrap.appendChild(alphaVal);
    leftBody.appendChild(ui.field('透明度', alphaWrap));

    var previewRow = ui.el('div', 't-inline');
    previewRow.style.alignItems = 'center';
    var swatch = ui.el('div');
    swatch.style.width = '72px';
    swatch.style.height = '72px';
    swatch.style.borderRadius = '12px';
    swatch.style.border = '1px solid var(--border)';
    swatch.style.background = 'transparent';
    swatch.style.cursor = 'pointer';
    swatch.title = '点击打开拾色器';
    swatch.setAttribute('aria-label', '颜色预览');
    swatch.setAttribute('role', 'button');
    swatch.tabIndex = 0;
    swatch.addEventListener('click', function(){ picker.click(); });
    swatch.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); picker.click(); } });
    var swatchMeta = ui.el('div', 't-stack');
    swatchMeta.style.gap = '6px';
    swatchMeta.style.flex = '1';
    var previewText = ui.el('div', 't-row-val', '—');
    var previewSub = ui.el('div', 't-hint', '输入颜色后显示预览');
    swatchMeta.appendChild(previewText);
    swatchMeta.appendChild(previewSub);
    previewRow.appendChild(swatch);
    previewRow.appendChild(swatchMeta);
    leftBody.appendChild(previewRow);

    var paletteLabel = ui.el('p', 't-label', '调色板');
    leftBody.appendChild(paletteLabel);
    var paletteBox = ui.el('div', 't-inline');
    paletteBox.style.flexWrap = 'wrap';
    paletteBox.style.gap = '8px';
    leftBody.appendChild(paletteBox);

    var errorBox = ui.el('p', 't-error');
    leftBody.appendChild(errorBox);

    // Contrast checker
    leftBody.appendChild(ui.el('p', 't-label', '对比度检查（WCAG）'));
    var fgInput = ui.el('input', 't-input');
    fgInput.type = 'text'; fgInput.value = '#FFFFFF'; fgInput.setAttribute('aria-label', '前景色');
    var bgInput = ui.el('input', 't-input');
    bgInput.type = 'text'; bgInput.value = '#3B82F6'; bgInput.setAttribute('aria-label', '背景色');
    leftBody.appendChild(ui.field('前景色', fgInput));
    leftBody.appendChild(ui.field('背景色', bgInput));
    var contrastBox = ui.el('div', 't-note');
    leftBody.appendChild(contrastBox);
    left.appendChild(leftBody);

    // Output
    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('转换结果', { actions: [ui.copyButton(function () { return resultText(); }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var resultRows = ui.el('div', 't-rows');
    rightBody.appendChild(resultRows);
    right.appendChild(rightBody);

    cols.appendChild(left);
    cols.appendChild(right);
    root.appendChild(cols);

    function resultText() {
      var lines = [];
      resultRows.querySelectorAll('.t-row').forEach(function (row) {
        var k = row.querySelector('.t-row-key');
        var v = row.querySelector('.t-row-val');
        if (k && v) lines.push(k.textContent + ': ' + v.textContent);
      });
      return lines.join('\n');
    }

    function addRow(key, value) {
      var row = ui.el('div', 't-row');
      row.appendChild(ui.el('div', 't-row-key', key));
      row.appendChild(ui.el('div', 't-row-val', value));
      var act = ui.el('div', 't-row-act');
      act.appendChild(ui.miniButton('', { icon: 'i-copy', title: '复制', onClick: function () {
        ui.copyText(value).then(function (ok) { ui.toast(ok ? '已复制' : '复制失败'); });
      }}));
      row.appendChild(act);
      resultRows.appendChild(row);
    }

    function renderPalette(c) {
      paletteBox.textContent = '';
      if (!c) return;
      var hsl = rgbToHsl(c.r, c.g, c.b);
      var variants = [
        { label: '浅 20%', h: hsl.h, s: hsl.s, l: Math.min(100, hsl.l + 20) },
        { label: '浅 10%', h: hsl.h, s: hsl.s, l: Math.min(100, hsl.l + 10) },
        { label: '基色', h: hsl.h, s: hsl.s, l: hsl.l },
        { label: '深 10%', h: hsl.h, s: hsl.s, l: Math.max(0, hsl.l - 10) },
        { label: '深 20%', h: hsl.h, s: hsl.s, l: Math.max(0, hsl.l - 20) },
        { label: '互补', h: (hsl.h + 180) % 360, s: hsl.s, l: hsl.l }
      ];
      variants.forEach(function (v) {
        var rgb = hslToRgb(v.h, v.s, v.l);
        var hex = rgbToHex(rgb.r, rgb.g, rgb.b, 1);
        var btn = ui.el('button', 'color-swatch-btn');
        btn.type = 'button';
        btn.title = v.label + ' ' + hex;
        btn.setAttribute('aria-label', v.label + ' ' + hex);
        btn.style.background = hex;
        btn.addEventListener('click', function () { setColor({ r: rgb.r, g: rgb.g, b: rgb.b, a: 1 }, true); });
        var cap = ui.el('span', 'color-swatch-cap', v.label);
        btn.appendChild(cap);
        paletteBox.appendChild(btn);
      });
    }

    function setColor(c, syncInput) {
      if (!c) return;
      var a = (c.a === undefined || c.a === null) ? 1 : clamp01(c.a);
      var hex = rgbToHex(c.r, c.g, c.b, 1);
      picker.value = hex.toLowerCase();
      alphaRange.value = String(Math.round(a * 100));
      alphaVal.textContent = Math.round(a * 100) + '%';
      if (syncInput) input.value = a < 1 ? rgbToHex(c.r, c.g, c.b, a) : hex;
      render();
    }

    function renderContrast() {
      var fg = parseColor(fgInput.value);
      var bg = parseColor(bgInput.value);
      contrastBox.textContent = '';
      contrastBox.className = 't-note';
      if (!fg || !bg) {
        contrastBox.appendChild(ui.icon('i-alert'));
        contrastBox.appendChild(ui.el('span', '', '输入有效的前景色和背景色以计算对比度'));
        return;
      }
      var ratio = contrastRatio(fg, bg);
      var aa = ratio >= 4.5;
      var aaLarge = ratio >= 3;
      var aaa = ratio >= 7;
      contrastBox.className = 't-note ' + (aa ? 'is-ok' : 'is-warn');
      contrastBox.appendChild(ui.icon(aa ? 'i-check' : 'i-alert'));
      var msg = '对比度 ' + ratio.toFixed(2) + ':1 — 普通文本 AA ' + (aa ? '通过' : '不通过') + '，大文本 AA ' + (aaLarge ? '通过' : '不通过') + '，AAA ' + (aaa ? '通过' : '不通过');
      contrastBox.appendChild(ui.el('span', '', msg));
    }

    var checker = 'linear-gradient(45deg,#d1d5db 25%,transparent 25%),linear-gradient(-45deg,#d1d5db 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#d1d5db 75%),linear-gradient(-45deg,transparent 75%,#d1d5db 75%)';
    function setSwatchBg(color) {
      if (!color) {
        swatch.style.background = '#f3f4f6';
        swatch.style.backgroundImage = checker;
        swatch.style.backgroundSize = '12px 12px';
        swatch.style.backgroundPosition = '0 0,0 6px,6px -6px,-6px 0';
        return;
      }
      swatch.style.backgroundImage = 'linear-gradient(' + color + ',' + color + '),' + checker;
      swatch.style.backgroundSize = 'auto,12px 12px,12px 12px,12px 12px,12px 12px';
      swatch.style.backgroundPosition = '0 0,0 0,0 6px,6px -6px,-6px 0';
    }

    function render() {
      var raw = input.value.trim();
      errorBox.textContent = '';
      resultRows.textContent = '';
      if (!raw) {
        setSwatchBg(null);
        previewText.textContent = '—';
        previewSub.textContent = '输入颜色后显示预览';
        paletteBox.textContent = '';
        renderContrast();
        return;
      }
      var c = parseColor(raw);
      if (!c) {
        errorBox.textContent = '无法识别颜色格式，请使用 HEX / RGB(A) / HSL(A) / HSV / CMYK';
        setSwatchBg(null);
        previewText.textContent = '—';
        previewSub.textContent = '格式无效';
        paletteBox.textContent = '';
        renderContrast();
        return;
      }
      var a = (c.a === undefined || c.a === null) ? 1 : clamp01(c.a);
      var hex = rgbToHex(c.r, c.g, c.b, a);
      var rgb = rgbToRgbStr(c.r, c.g, c.b, a);
      var hsl = rgbToHslStr(c.r, c.g, c.b, a);
      var hsv = rgbToHsv(c.r, c.g, c.b);
      var cmyk = rgbToCmyk(c.r, c.g, c.b);
      picker.value = rgbToHex(c.r, c.g, c.b, 1).toLowerCase();
      alphaRange.value = String(Math.round(a * 100));
      alphaVal.textContent = Math.round(a * 100) + '%';
      setSwatchBg(rgb);
      previewText.textContent = hex;
      previewSub.textContent = 'R ' + c.r + ' · G ' + c.g + ' · B ' + c.b + (a < 1 ? ' · A ' + round2(a) : '');

      addRow('HEX', rgbToHex(c.r, c.g, c.b, 1));
      addRow('HEX (含透明度)', hex);
      addRow('RGB', rgbToRgbStr(c.r, c.g, c.b, 1));
      addRow('RGBA', rgb);
      addRow('HSL', rgbToHslStr(c.r, c.g, c.b, 1));
      addRow('HSLA', hsl);
      addRow('HSV / HSB', 'hsv(' + hsv.h + ', ' + hsv.s + '%, ' + hsv.v + '%)');
      addRow('CMYK', 'cmyk(' + cmyk.c + '%, ' + cmyk.m + '%, ' + cmyk.y + '%, ' + cmyk.k + '%)');
      var hslObj = rgbToHsl(c.r, c.g, c.b);
      addRow('H / S / L', hslObj.h + ' / ' + hslObj.s + '% / ' + hslObj.l + '%');
      addRow('亮度 (Luma)', (0.299 * c.r + 0.587 * c.g + 0.114 * c.b).toFixed(1));
      addRow('CSS 变量示例', '--color: ' + (a < 1 ? rgb : rgbToHex(c.r, c.g, c.b, 1).toLowerCase()) + ';');
      addRow('CSS 现代格式', 'rgb(' + c.r + ' ' + c.g + ' ' + c.b + (a < 1 ? ' / ' + round2(a) : '') + ')');

      renderPalette({ r: c.r, g: c.g, b: c.b });
      bgInput.value = rgbToHex(c.r, c.g, c.b, 1);
      renderContrast();
    }

    quick.addEventListener('change', function(){ if(quick.value){ setColor(parseHex(quick.value), true); } });
    picker.addEventListener('input', function(){
      var c = parseHex(picker.value);
      if (!c) return;
      c.a = parseFloat(alphaRange.value) / 100;
      input.value = c.a < 1 ? rgbToHex(c.r,c.g,c.b,c.a) : rgbToHex(c.r,c.g,c.b,1);
      render();
    });
    alphaRange.addEventListener('input', function(){
      alphaVal.textContent = alphaRange.value + '%';
      var c = parseColor(input.value) || parseHex(picker.value);
      if (!c) return;
      c.a = parseFloat(alphaRange.value) / 100;
      input.value = c.a < 1 ? rgbToHex(c.r,c.g,c.b,c.a) : rgbToHex(c.r,c.g,c.b,1);
      render();
    });
    input.addEventListener('input', ui.debounce(render, 100));
    fgInput.addEventListener('input', ui.debounce(renderContrast, 100));
    bgInput.addEventListener('input', ui.debounce(renderContrast, 100));

    input.value = '#3B82F6';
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
    id: 'color',
    group: '前端工具',
    title: '颜色转换',
    desc: 'HEX/RGB/HSL/HSV/CMYK 互转、预览、调色与对比度检查',
    icon: 'i-sparkles',
    keywords: ['color', 'hex', 'rgb', 'hsl', 'hsv', 'cmyk', 'contrast', '颜色', '对比度', '调色'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();