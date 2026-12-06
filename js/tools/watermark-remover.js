/* =========================================================
 * 工具：图片去水印
 * 框选水印区域，用邻近修复 / 环形中值 / 邻近克隆 / 模糊 /
 * 纯色填充五种方式擦除，可多次叠加与撤销。纯本地 Canvas 处理。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var MAX_PIXELS = 4000000;

  var METHODS = [
    { value: 'smart', label: '智能擦除', hint: '只识别并擦除水印像素，保留背景里的图案和纹理（推荐）' },
    { value: 'inpaint', label: '环带修复', hint: '取选区外一圈环带的平均色整块覆盖，适合纯色背景' },
    { value: 'median', label: '环形中值', hint: '取框外一圈像素的中值，适合纹理背景上的小水印' },
    { value: 'clone', label: '邻近克隆', hint: '从偏移位置采样像素覆盖，适合背景重复的区域' },
    { value: 'blur', label: '模糊羽化', hint: '把选区糊掉并羽化边缘，适合不要求完全干净的场景' },
    { value: 'color', label: '纯色填充', hint: '用指定颜色覆盖选区' }
  ];

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function round(v) { return Math.round(v); }

  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 0);
  }

  function hexToRgb(hex) {
    var s = String(hex || '#FFFFFF').replace('#', '');
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    return {
      r: parseInt(s.slice(0, 2), 16) || 0,
      g: parseInt(s.slice(2, 4), 16) || 0,
      b: parseInt(s.slice(4, 6), 16) || 0
    };
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-broom',
      title: '图片去水印',
      desc: '框选水印区域，五种本地修复方式擦除，支持多次叠加与撤销。',
      search: true
    }));

    var state = {
      file: null,
      name: '',
      width: 0,
      height: 0,
      sourceCanvas: null,
      workCanvas: null,
      selection: { x: 0, y: 0, w: 0, h: 0 },
      method: 'smart',
      sensitivity: 18,
      detect: 'dark',
      radius: 8,
      feather: 8,
      color: '#FFFFFF',
      clone: { x: 0, y: 0 },
      history: [],
      historyIndex: -1,
      operations: [],
      resultUrl: '',
      resultBlob: null,
      viewScale: 1
    };

    /* ---------------- 工具栏 ---------------- */

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var methodSel = ui.el('select', 't-select');
    METHODS.forEach(function (m) {
      var o = ui.el('option', '', m.label); o.value = m.value; methodSel.appendChild(o);
    });
    options.appendChild(ui.field('方式', methodSel));

    var sensitivity = ui.el('input', 't-input');
    sensitivity.type = 'number';
    sensitivity.min = '5';
    sensitivity.max = '120';
    sensitivity.value = String(state.sensitivity);
    sensitivity.style.width = '72px';
    sensitivity.setAttribute('aria-label', '检测阈值');
    var sensitivityField = ui.field('阈值', sensitivity);
    options.appendChild(sensitivityField);

    var detectSel = ui.el('select', 't-select');
    [['dark', '深色水印'], ['light', '浅色水印'], ['both', '双向检测']].forEach(function (d) {
      var o = ui.el('option', '', d[1]); o.value = d[0]; detectSel.appendChild(o);
    });
    var detectField = ui.field('检测', detectSel);
    options.appendChild(detectField);

    var radiusInput = ui.el('input', 't-input');
    radiusInput.type = 'number'; radiusInput.min = '1'; radiusInput.max = '120'; radiusInput.value = '8';
    radiusInput.style.width = '72px';
    radiusInput.setAttribute('aria-label', '采样半径');
    var radiusField = ui.field('半径', radiusInput);
    options.appendChild(radiusField);

    var featherInput = ui.el('input', 't-input');
    featherInput.type = 'number'; featherInput.min = '0'; featherInput.max = '120'; featherInput.value = '8';
    featherInput.style.width = '72px';
    featherInput.setAttribute('aria-label', '羽化');
    options.appendChild(ui.field('羽化', featherInput));

    var colorWrap = ui.el('span', 'crop-color-wrap');
    var colorPicker = ui.el('input');
    colorPicker.type = 'color';
    colorPicker.value = '#ffffff';
    colorPicker.setAttribute('aria-label', '填充颜色');
    var colorChip = ui.el('span', 'img-chip', '#FFFFFF');
    colorPicker.addEventListener('input', function () {
      state.color = colorPicker.value.toUpperCase();
      colorChip.textContent = state.color;
    });
    colorWrap.appendChild(colorPicker);
    colorWrap.appendChild(colorChip);
    var colorField = ui.field('颜色', colorWrap);
    options.appendChild(colorField);
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: loadSample }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: clearAll }));
    var undoBtn = ui.miniButton('撤销', { icon: 'i-undo', onClick: undo });
    var redoBtn = ui.miniButton('重做', { icon: 'i-redo', onClick: redo });
    actions.appendChild(undoBtn);
    actions.appendChild(redoBtn);
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: download }));
    var applyBtn = ui.el('button', 'btn btn-primary btn-sm');
    applyBtn.type = 'button';
    applyBtn.appendChild(ui.icon('i-broom'));
    applyBtn.appendChild(document.createTextNode('应用修复'));
    actions.appendChild(applyBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    /* 左：画布 */
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('框选水印', {
      actions: [ui.miniButton('选择图片', { icon: 'i-file', onClick: function () { fileInput.click(); } })]
    }));
    var leftBody = ui.el('div', 't-col-body');
    var leftScroll = ui.el('div', 't-scroll');

    var fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.hidden = true;

    var drop = ui.el('div', 'img-drop');
    drop.tabIndex = 0;
    drop.setAttribute('role', 'button');
    drop.setAttribute('aria-label', '选择或拖拽图片');
    drop.appendChild(ui.icon('i-upload'));
    var dropTitle = ui.el('span', 'img-drop-title', '点击选择图片，或拖拽到此处');
    var dropHint = ui.el('span', 'img-drop-hint', '在图上拖动框出要擦除的文字或标志，可多次应用');
    drop.appendChild(dropTitle);
    drop.appendChild(dropHint);
    leftScroll.appendChild(drop);

    var canvasWrap = ui.el('div', 'crop-canvas-wrap');
    var canvas = document.createElement('canvas');
    canvas.className = 'crop-canvas';
    canvas.setAttribute('aria-label', '去水印画布，拖动框选区域');
    canvasWrap.appendChild(canvas);
    canvasWrap.hidden = true;
    leftScroll.appendChild(canvasWrap);

    var methodNote = ui.el('p', 't-hint', '');
    methodNote.textContent = METHODS[0].hint;
    leftScroll.appendChild(methodNote);

    var cloneNote = ui.el('p', 't-hint', '克隆方式：先在图上点一下取样点，再框选要擦除的区域');
    cloneNote.hidden = true;
    leftScroll.appendChild(cloneNote);

    var err = ui.el('p', 't-error');
    leftScroll.appendChild(err);
    leftBody.appendChild(leftScroll);
    left.appendChild(leftBody);

    /* 右：结果与记录 */
    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('修复结果', { actions: [ui.miniButton('下载结果', { icon: 'i-download', onClick: download })] }));
    var rightBody = ui.el('div', 't-col-body');
    var rightScroll = ui.el('div', 't-scroll');

    var compare = ui.el('div', 'img-compare');
    var beforeLayer = ui.el('div', 'img-compare-layer');
    var beforeImg = document.createElement('img');
    beforeImg.alt = '修复前';
    beforeLayer.appendChild(beforeImg);
    var afterLayer = ui.el('div', 'img-compare-layer is-after');
    var afterImg = document.createElement('img');
    afterImg.alt = '修复后';
    afterLayer.appendChild(afterImg);
    var handle = ui.el('div', 'img-compare-handle');
    handle.appendChild(ui.el('span', 'img-compare-knob'));
    compare.appendChild(beforeLayer);
    compare.appendChild(afterLayer);
    compare.appendChild(handle);
    compare.appendChild(ui.el('span', 'img-compare-tag is-before', '修复前'));
    compare.appendChild(ui.el('span', 'img-compare-tag is-after', '修复后'));
    compare.hidden = true;
    rightScroll.appendChild(compare);

    var compareHint = ui.el('p', 't-hint img-compare-hint', '拖动分隔条对比修复前后');
    compareHint.hidden = true;
    rightScroll.appendChild(compareHint);

    var stats = ui.el('div', 'img-stats');
    rightScroll.appendChild(stats);

    var opsLabel = ui.el('p', 't-label', '操作记录');
    rightScroll.appendChild(opsLabel);
    var opsList = ui.el('div', 'wm-ops');
    rightScroll.appendChild(opsList);

    var rows = ui.el('div', 't-rows');
    rightScroll.appendChild(rows);

    rightBody.appendChild(rightScroll);
    right.appendChild(rightBody);

    cols.appendChild(left);
    cols.appendChild(right);
    root.appendChild(cols);

    /* ---------------- 通用 ---------------- */

    function clearNode(node) { while (node.firstChild) node.removeChild(node.firstChild); }

    function statObj(label, value, tone) {
      var box = ui.el('div', 'img-stat' + (tone ? ' is-' + tone : ''));
      box.appendChild(ui.el('span', 'img-stat-label', label));
      box.appendChild(ui.el('span', 'img-stat-value', String(value)));
      return box;
    }

    function row(key, value) {
      var node = ui.el('div', 't-row');
      node.appendChild(ui.el('div', 't-row-key', key));
      node.appendChild(ui.el('div', 't-row-val', String(value)));
      rows.appendChild(node);
    }

    function replacement() {
      var c = state.selection;
      return {
        x: round(c.x), y: round(c.y), w: round(c.w), h: round(c.h),
        method: state.method,
        sensitivity: clamp(Number(sensitivity.value) || 26, 5, 120),
        detect: detectSel.value,
        radius: clamp(Number(radiusInput.value) || 8, 1, 120),
        feather: clamp(Number(featherInput.value) || 0, 0, 120),
        color: state.color,
        cloneX: round(state.clone.x), cloneY: round(state.clone.y)
      };
    }

    /* ---------------- 修复算法 ---------------- */

    /* 从选区边缘向内扩散：队列式，取周围已知像素均值 */
    /* 智能擦除：先估算每个像素的局部背景色，只替换偏离背景的水印像素，
     背景里的图案 / 纹理（未被判定为水印的部分）原样保留。 */
  function smartErase(imageData, rect, radius, threshold, mode) {
    var w = imageData.width, h = imageData.height;
    var data = imageData.data;
    var src = new Uint8ClampedArray(data);

    var x0 = Math.max(0, rect.x), y0 = Math.max(0, rect.y);
    var x1 = Math.min(w - 1, rect.x + rect.w - 1), y1 = Math.min(h - 1, rect.y + rect.h - 1);
    var r = clamp(radius || 8, 3, 80);

    function luma(r, g, b) { return 0.299 * r + 0.587 * g + 0.114 * b; }

    var changed = 0;
    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        var sr = 0, sg = 0, sb = 0, n = 0;
        for (var a = 0; a < 16; a++) {
          var ang = a * Math.PI / 8;
          for (var rr = r; rr <= r + 6; rr += 3) {
            var sx = round(x + Math.cos(ang) * rr);
            var sy = round(y + Math.sin(ang) * rr);
            if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
            if (sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1) continue;
            var si = (sy * w + sx) * 4;
            sr += src[si]; sg += src[si + 1]; sb += src[si + 2]; n++;
          }
        }
        if (!n) continue;

        var br = sr / n, bg = sg / n, bb = sb / n;
        var di = (y * w + x) * 4;
        var pr = data[di], pg = data[di + 1], pb = data[di + 2];
        var diff = luma(pr, pg, pb) - luma(br, bg, bb);
        var hit = false;
        if (mode === 'dark') hit = diff < -threshold;
        else if (mode === 'light') hit = diff > threshold;
        else hit = Math.abs(diff) > threshold;

        if (!hit) continue;

        /* 偏离越强替换越彻底；阈值以下 40% 的浅边缘也逐步抹平，
           避免抗锯齿留下淡色残影 */
        var strength = clamp((Math.abs(diff) - threshold * 0.35) / (threshold * 1.1), 0, 1);
        data[di] = Math.round(pr * (1 - strength) + br * strength);
        data[di + 1] = Math.round(pg * (1 - strength) + bg * strength);
        data[di + 2] = Math.round(pb * (1 - strength) + bb * strength);
        changed++;
      }
    }
    return changed;
  }

  /* 环带修复：取选区外一圈像素的均值覆盖选区，边缘羽化。
     对纯色 / 渐变背景上的文字水印最有效。 */
  function inpaint(imageData, rect, radius, feather) {
    var w = imageData.width, h = imageData.height;
    var data = imageData.data;
    var src = new Uint8ClampedArray(data);

    var x0 = Math.max(0, rect.x), y0 = Math.max(0, rect.y);
    var x1 = Math.min(w - 1, rect.x + rect.w - 1), y1 = Math.min(h - 1, rect.y + rect.h - 1);
    var r = clamp(radius || 8, 3, 80);

    /* 选区外的整体均值，作为无可用邻域时的兜底 */
    var allR = 0, allG = 0, allB = 0, allN = 0;
    var bandX0 = Math.max(0, x0 - r), bandY0 = Math.max(0, y0 - r);
    var bandX1 = Math.min(w - 1, x1 + r), bandY1 = Math.min(h - 1, y1 + r);
    for (var by = bandY0; by <= bandY1; by += 2) {
      for (var bx = bandX0; bx <= bandX1; bx += 2) {
        if (bx >= x0 && bx <= x1 && by >= y0 && by <= y1) continue;
        var bi = (by * w + bx) * 4;
        allR += src[bi]; allG += src[bi + 1]; allB += src[bi + 2]; allN++;
      }
    }
    if (!allN) return;
    var baseR = allR / allN, baseG = allG / allN, baseB = allB / allN;

    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        var sr = 0, sg = 0, sb = 0, n = 0;
        for (var a = 0; a < 16; a++) {
          var ang = a * Math.PI / 8;
          for (var rr = r; rr <= r + 6; rr += 3) {
            var sx = round(x + Math.cos(ang) * rr);
            var sy = round(y + Math.sin(ang) * rr);
            if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
            if (sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1) continue;
            var si = (sy * w + sx) * 4;
            sr += src[si]; sg += src[si + 1]; sb += src[si + 2]; n++;
          }
        }
        var tr = n ? sr / n : baseR;
        var tg = n ? sg / n : baseG;
        var tb = n ? sb / n : baseB;
        /* 采样不足时（大水印中央）直接退回整体背景均值，避免留下残影 */
        if (n < 8) { tr = baseR; tg = baseG; tb = baseB; }
        var alpha = 1;
        if (feather > 0) {
          var edge = Math.min(x - x0, y - y0, x1 - x, y1 - y);
          alpha = clamp(edge / feather, 0, 1);
        }
        var di = (y * w + x) * 4;
        data[di] = Math.round(data[di] * (1 - alpha) + tr * alpha);
        data[di + 1] = Math.round(data[di + 1] * (1 - alpha) + tg * alpha);
        data[di + 2] = Math.round(data[di + 2] * (1 - alpha) + tb * alpha);
      }
    }
  }

    /* 环形采样取中值 */
    function medianRing(imageData, rect, radius) {
      var w = imageData.width, h = imageData.height;
      var data = imageData.data;
      var src = new Uint8ClampedArray(data);

      var x0 = Math.max(0, rect.x), y0 = Math.max(0, rect.y);
      var x1 = Math.min(w - 1, rect.x + rect.w - 1), y1 = Math.min(h - 1, rect.y + rect.h - 1);

      for (var y = y0; y <= y1; y++) {
        for (var x = x0; x <= x1; x++) {
          var rs = [], gs = [], bs = [];
          for (var ring = 0; ring < 3 && !rs.length; ring++) {
            var rr = radius + ring * 3;
            for (var a = 0; a < 16; a++) {
              var ang = a * Math.PI / 8;
              var sx = round(x + Math.cos(ang) * rr);
              var sy = round(y + Math.sin(ang) * rr);
              if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
              if (sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1) continue;
              var si = (sy * w + sx) * 4;
              rs.push(src[si]); gs.push(src[si + 1]); bs.push(src[si + 2]);
            }
          }
          if (!rs.length) continue;
          rs.sort(function (a, b) { return a - b; });
          gs.sort(function (a, b) { return a - b; });
          bs.sort(function (a, b) { return a - b; });
          var di = (y * w + x) * 4;
          data[di] = rs[Math.floor(rs.length / 2)];
          data[di + 1] = gs[Math.floor(gs.length / 2)];
          data[di + 2] = bs[Math.floor(bs.length / 2)];
        }
      }
    }

    /* 从偏移位置克隆像素，边缘羽化 */
    function clonePixels(imageData, rect, dx, dy, feather) {
      var w = imageData.width, h = imageData.height;
      var data = imageData.data;
      var src = new Uint8ClampedArray(data);
      var x0 = Math.max(0, rect.x), y0 = Math.max(0, rect.y);
      var x1 = Math.min(w - 1, rect.x + rect.w - 1), y1 = Math.min(h - 1, rect.y + rect.h - 1);

      for (var y = y0; y <= y1; y++) {
        for (var x = x0; x <= x1; x++) {
          var sx = x + dx, sy = y + dy;
          if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
          var alpha = 1;
          if (feather > 0) {
            var edge = Math.min(x - x0, y - y0, x1 - x, y1 - y);
            alpha = clamp(edge / feather, 0, 1);
          }
          var di = (y * w + x) * 4;
          var si = (sy * w + sx) * 4;
          data[di] = Math.round(data[di] * (1 - alpha) + src[si] * alpha);
          data[di + 1] = Math.round(data[di + 1] * (1 - alpha) + src[si + 1] * alpha);
          data[di + 2] = Math.round(data[di + 2] * (1 - alpha) + src[si + 2] * alpha);
        }
      }
    }

    /* 纯色填充（带羽化） */
    function fillColor(imageData, rect, color, feather) {
      var w = imageData.width, h = imageData.height;
      var data = imageData.data;
      var rgb = hexToRgb(color);
      var x0 = Math.max(0, rect.x), y0 = Math.max(0, rect.y);
      var x1 = Math.min(w - 1, rect.x + rect.w - 1), y1 = Math.min(h - 1, rect.y + rect.h - 1);

      for (var y = y0; y <= y1; y++) {
        for (var x = x0; x <= x1; x++) {
          var alpha = 1;
          if (feather > 0) {
            var edge = Math.min(x - x0, y - y0, x1 - x, y1 - y);
            alpha = clamp(edge / feather, 0, 1);
          }
          var i = (y * w + x) * 4;
          data[i] = Math.round(data[i] * (1 - alpha) + rgb.r * alpha);
          data[i + 1] = Math.round(data[i + 1] * (1 - alpha) + rgb.g * alpha);
          data[i + 2] = Math.round(data[i + 2] * (1 - alpha) + rgb.b * alpha);
        }
      }
    }

    /* 模糊：用 Canvas filter 在临时画布上处理选区 */
    function blurRegion(canvasTarget, rect, radius, feather) {
      var ctx = canvasTarget.getContext('2d');
      var temp = document.createElement('canvas');
      temp.width = canvasTarget.width;
      temp.height = canvasTarget.height;
      temp.getContext('2d').drawImage(canvasTarget, 0, 0);

      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x, rect.y, rect.w, rect.h);
      ctx.clip();
      ctx.filter = 'blur(' + Math.max(1, radius) + 'px)';
      ctx.drawImage(temp, 0, 0);
      ctx.restore();

      if (feather > 0) {
        var x0 = Math.max(0, rect.x), y0 = Math.max(0, rect.y);
        var x1 = Math.min(canvasTarget.width - 1, rect.x + rect.w - 1);
        var y1 = Math.min(canvasTarget.height - 1, rect.y + rect.h - 1);
        var original = temp.getContext('2d').getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
        var blurred = ctx.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
        for (var y = 0; y < blurred.height; y++) {
          for (var x = 0; x < blurred.width; x++) {
            var edge = Math.min(x + x0 - x0, y + y0 - y0, x1 - (x + x0), y1 - (y + y0));
            var a = clamp(edge / feather, 0, 1);
            var i = (y * blurred.width + x) * 4;
            for (var ch = 0; ch < 3; ch++) {
              blurred.data[i + ch] = Math.round(original.data[i + ch] * (1 - a) + blurred.data[i + ch] * a);
            }
          }
        }
        ctx.putImageData(blurred, x0, y0);
      }
    }

    function apply() {
      if (!state.workCanvas) { ui.toast('请先选择图片'); return; }
      var c = state.selection;
      if (!c.w || !c.h) { ui.toast('请先在图上框选要擦除的区域'); return; }

      var op = replacement();
      var ctx = state.workCanvas.getContext('2d');
      var imageData = ctx.getImageData(0, 0, state.workCanvas.width, state.workCanvas.height);

      try {
        if (op.method === 'smart') {
          var hits = smartErase(imageData, c, op.radius, op.sensitivity, op.detect);
          if (!hits) {
            err.textContent = '没有检测到偏离背景的水印像素，试着调低阈值或换检测方向';
            return;
          }
        }
        else if (op.method === 'inpaint') inpaint(imageData, c, op.radius, op.feather);
        else if (op.method === 'median') medianRing(imageData, c, op.radius);
        else if (op.method === 'clone') {
          var dx = op.cloneX - op.x;
          var dy = op.cloneY - op.y;
          /* 取样点落在选区内会等于把水印复制给自己，自动改到选区正上方 */
          if (op.cloneX >= op.x && op.cloneX <= op.x + op.w &&
              op.cloneY >= op.y && op.cloneY <= op.y + op.h) {
            var above = op.y - op.h;
            dy = (above >= 0 ? above : op.y + op.h) - op.y;
            dx = 0;
          }
          clonePixels(imageData, c, dx, dy, op.feather);
        }
        else if (op.method === 'color') fillColor(imageData, c, op.color, op.feather);
        else if (op.method === 'blur') {
          blurRegion(state.workCanvas, c, op.radius, op.feather);
          pushHistory('模糊羽化', op);
          draw();
          refreshResult();
          return;
        }
      } catch (e) {
        err.textContent = e && e.message ? e.message : String(e);
        return;
      }

      ctx.putImageData(imageData, 0, 0);
      var label = METHODS.filter(function (m) { return m.value === op.method; })[0].label;
      pushHistory(label, op);
      draw();
      refreshResult();
    }

    /* ---------------- 历史 ---------------- */

    function snapshot() {
      return state.workCanvas.getContext('2d').getImageData(0, 0, state.workCanvas.width, state.workCanvas.height);
    }

    function pushHistory(label, op) {
      state.history = state.history.slice(0, state.historyIndex + 1);
      state.operations.push({ label: label, detail: op });
      state.history.push({ data: snapshot(), ops: state.operations.slice() });
      state.historyIndex = state.history.length - 1;
    }

    function restore(index) {
      state.historyIndex = index;
      var entry = state.history[index];
      state.workCanvas.getContext('2d').putImageData(entry.data, 0, 0);
      state.operations = entry.ops.slice();
      render();
      refreshResult();
      draw();
    }

    function undo() {
      if (state.historyIndex <= 0) { ui.toast('没有可撤销的操作'); return; }
      restore(state.historyIndex - 1);
    }

    function redo() {
      if (state.historyIndex >= state.history.length - 1) { ui.toast('没有可重做的操作'); return; }
      restore(state.historyIndex + 1);
    }

    /* ---------------- 画布绘制 ---------------- */

    function draw() {
      if (!state.workCanvas) return;
      var size = { w: state.width, h: state.height };
      var available = Math.max(240, canvasWrap.clientWidth - 24);
      var scale = Math.min(1, available / size.w, 440 / size.h);
      var ratio = window.devicePixelRatio || 1;
      var vw = Math.round(size.w * scale);
      var vh = Math.round(size.h * scale);

      canvas.width = Math.round(vw * ratio);
      canvas.height = Math.round(vh * ratio);
      canvas.style.width = vw + 'px';
      canvas.style.height = vh + 'px';
      state.viewScale = scale;

      var ctx = canvas.getContext('2d');
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      ctx.drawImage(state.workCanvas, 0, 0, vw, vh);

      var c = state.selection;
      if (!c.w || !c.h) return;
      var x = c.x * scale, y = c.y * scale, w = c.w * scale, h = c.h * scale;

      ctx.fillStyle = 'rgba(15, 23, 42, .42)';
      ctx.fillRect(0, 0, vw, vh);
      ctx.clearRect(x, y, w, h);
      ctx.drawImage(state.workCanvas, c.x, c.y, c.w, c.h, x, y, w, h);

      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(x, y, w, h);
      ctx.setLineDash([]);

      var handles = [
        { x: x, y: y }, { x: x + w / 2, y: y }, { x: x + w, y: y },
        { x: x + w, y: y + h / 2 }, { x: x + w, y: y + h },
        { x: x + w / 2, y: y + h }, { x: x, y: y + h }, { x: x, y: y + h / 2 }
      ];
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e11d48';
      handles.forEach(function (p) {
        ctx.beginPath(); ctx.rect(p.x - 4, p.y - 4, 8, 8); ctx.fill(); ctx.stroke();
      });

      if (state.method === 'clone') {
        ctx.fillStyle = '#22d3ee';
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(state.clone.x * scale, state.clone.y * scale, 7, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
    }

    function toImagePoint(event) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: clamp(((event.clientX - rect.left) / rect.width) * state.width, 0, state.width - 1),
        y: clamp(((event.clientY - rect.top) / rect.height) * state.height, 0, state.height - 1)
      };
    }

    function hitHandle(point) {
      var c = state.selection;
      var s = state.viewScale;
      var x = c.x * s, y = c.y * s, w = c.w * s, h = c.h * s;
      var pts = [
        { id: 'nw', x: x, y: y }, { id: 'n', x: x + w / 2, y: y }, { id: 'ne', x: x + w, y: y },
        { id: 'e', x: x + w, y: y + h / 2 }, { id: 'se', x: x + w, y: y + h },
        { id: 's', x: x + w / 2, y: y + h }, { id: 'sw', x: x, y: y + h }, { id: 'w', x: x, y: y + h / 2 }
      ];
      var tol = 9 / s;
      for (var i = 0; i < pts.length; i++) {
        if (Math.abs(point.x - pts[i].x / s) <= tol && Math.abs(point.y - pts[i].y / s) <= tol) return pts[i].id;
      }
      return null;
    }

    var drag = null;

    canvas.addEventListener('pointerdown', function (event) {
      if (!state.workCanvas) return;
      var point = toImagePoint(event);

      if (state.method === 'clone' && event.shiftKey) {
        state.clone = { x: round(point.x), y: round(point.y) };
        draw();
        return;
      }

      var c = state.selection;
      var handle = hitHandle(point);
      var inside = c.w && point.x >= c.x && point.x <= c.x + c.w && point.y >= c.y && point.y <= c.y + c.h;

      if (handle) drag = { mode: 'resize', handle: handle, start: point, original: Object.assign({}, c) };
      else if (inside) drag = { mode: 'move', start: point, original: Object.assign({}, c) };
      else {
        state.selection = { x: round(point.x), y: round(point.y), w: 1, h: 1 };
        drag = { mode: 'create', anchor: { x: round(point.x), y: round(point.y) } };
      }
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(event.pointerId); } catch (e) { /* 合成事件 */ }
      }
      event.preventDefault();
    });

    canvas.addEventListener('pointermove', function (event) {
      if (!drag) return;
      var point = toImagePoint(event);
      var c = state.selection;

      if (drag.mode === 'move') {
        c.x = clamp(round(drag.original.x + point.x - drag.start.x), 0, state.width - c.w);
        c.y = clamp(round(drag.original.y + point.y - drag.start.y), 0, state.height - c.h);
      } else if (drag.mode === 'create') {
        var x1 = Math.min(drag.anchor.x, round(point.x));
        var y1 = Math.min(drag.anchor.y, round(point.y));
        var x2 = Math.max(drag.anchor.x, round(point.x));
        var y2 = Math.max(drag.anchor.y, round(point.y));
        c.x = clamp(x1, 0, state.width - 1);
        c.y = clamp(y1, 0, state.height - 1);
        c.w = clamp(x2 - c.x, 1, state.width - c.x);
        c.h = clamp(y2 - c.y, 1, state.height - c.y);
      } else if (drag.mode === 'resize') {
        var o = drag.original;
        var left = o.x, top = o.y, right = o.x + o.w, bottom = o.y + o.h;
        if (drag.handle.indexOf('w') >= 0) left = clamp(round(point.x), 0, right - 1);
        if (drag.handle.indexOf('e') >= 0) right = clamp(round(point.x), left + 1, state.width);
        if (drag.handle.indexOf('n') >= 0) top = clamp(round(point.y), 0, bottom - 1);
        if (drag.handle.indexOf('s') >= 0) bottom = clamp(round(point.y), top + 1, state.height);
        c.x = left; c.y = top; c.w = right - left; c.h = bottom - top;
      }
      draw();
    });

    function endDrag() {
      if (!drag) return;
      drag = null;
      render();
    }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    /* ---------------- 结果 ---------------- */

    function refreshResult() {
      state.workCanvas.toBlob(function (blob) {
        if (!blob) return;
        if (state.resultUrl) URL.revokeObjectURL(state.resultUrl);
        state.resultBlob = blob;
        state.resultUrl = URL.createObjectURL(blob);
        afterImg.src = state.resultUrl;
        compare.hidden = false;
        compareHint.hidden = false;
        applySplit();
        render();
      });
    }

    function render() {
      stats.textContent = '';
      rows.textContent = '';
      opsList.textContent = '';

      if (!state.workCanvas) {
        previewHidden();
        return;
      }

      var c = state.selection;
      stats.appendChild(statObj('选区', c.w ? round(c.w) + '×' + round(c.h) : '未框选'));
      stats.appendChild(statObj('修复次数', String(state.operations.length)));
      stats.appendChild(statObj('图片', state.width + '×' + state.height));

      row('文件名', state.name);
      row('原图尺寸', state.width + ' × ' + state.height);
      row('选区起点', round(c.x) + ', ' + round(c.y));
      row('当前方式', METHODS.filter(function (m) { return m.value === state.method; })[0].label);
      row('采样半径', String(clamp(Number(radiusInput.value) || 8, 1, 120)));
      row('羽化', String(clamp(Number(featherInput.value) || 0, 0, 120)));
      if (state.method === 'smart') {
        row('检测阈值', String(clamp(Number(sensitivity.value) || 26, 5, 120)));
        row('检测方向', detectSel.options[detectSel.selectedIndex].textContent);
      }
      if (state.method === 'color') row('填充色', state.color);
      if (state.method === 'clone') row('取样点', round(state.clone.x) + ', ' + round(state.clone.y) + '（Shift+点击设置）');
      if (state.resultBlob) row('输出大小', ui.formatBytes(state.resultBlob.size));

      if (!state.operations.length) {
        opsList.appendChild(ui.el('span', 't-hint', '还没有应用过修复'));
      } else {
        state.operations.forEach(function (op, index) {
          var chip = ui.el('span', 'img-chip', (index + 1) + '. ' + op.label);
          chip.title = JSON.stringify(op.detail);
          opsList.appendChild(chip);
        });
      }

      undoBtn.disabled = state.historyIndex <= 0;
      redoBtn.disabled = state.historyIndex >= state.history.length - 1;
    }

    function previewHidden() {
      compare.hidden = true;
      compareHint.hidden = true;
    }

    function download() {
      if (!state.resultBlob) { ui.toast('请先修复水印'); return; }
      var ext = 'png';
      var base = (state.name || 'image').replace(/\.[^.]+$/, '') || 'image';
      downloadBlob(state.resultBlob, base + '-cleaned.' + ext);
    }

    /* ---------------- 载入 ---------------- */

    function loadImage(file) {
      if (!file) return;
      if (!/^image\//i.test(file.type) && !/\.(png|jpe?g|gif|webp|bmp|avif)$/i.test(file.name)) {
        err.textContent = '请选择图片文件';
        return;
      }
      err.textContent = '';
      var url = URL.createObjectURL(file);
      var image = new Image();
      image.onload = function () {
        var w = image.naturalWidth, h = image.naturalHeight;
        var scale = Math.min(1, Math.sqrt(MAX_PIXELS / (w * h)));

        var source = document.createElement('canvas');
        source.width = Math.max(1, round(w * scale));
        source.height = Math.max(1, round(h * scale));
        source.getContext('2d').drawImage(image, 0, 0, source.width, source.height);

        var work = document.createElement('canvas');
        work.width = source.width;
        work.height = source.height;
        work.getContext('2d').drawImage(source, 0, 0);

        state.file = file;
        state.name = file.name;
        state.width = source.width;
        state.height = source.height;
        state.sourceCanvas = source;
        state.workCanvas = work;
        state.selection = { x: 0, y: 0, w: 0, h: 0 };
        state.clone = { x: round(source.width / 2), y: round(source.height / 2) };
        state.history = [{ data: snapshot(), ops: [] }];
        state.historyIndex = 0;
        state.operations = [];

        if (state.resultUrl) URL.revokeObjectURL(state.resultUrl);
        state.resultUrl = '';
        state.resultBlob = null;

        canvasWrap.hidden = false;
        drop.hidden = true;
        dropTitle.textContent = file.name + (scale < 1 ? '（已缩至 ' + source.width + '×' + source.height + '）' : '');
        beforeImg.src = url;
        afterImg.removeAttribute('src');
        previewHidden();

        draw();
        render();
      };
      image.onerror = function () { URL.revokeObjectURL(url); err.textContent = '图片解码失败'; };
      image.src = url;
    }

    function loadSample() {
      var c = document.createElement('canvas');
      c.width = 800;
      c.height = 520;
      var ctx = c.getContext('2d');
      var grad = ctx.createLinearGradient(0, 0, 800, 520);
      grad.addColorStop(0, '#e0f2fe');
      grad.addColorStop(0.6, '#dbeafe');
      grad.addColorStop(1, '#c7d2fe');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 800, 520);

      ctx.fillStyle = 'rgba(255,255,255,.75)';
      for (var i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(120 + i * 140, 120 + (i % 2) * 80, 46, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 46px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SAMPLE WATERMARK', 400, 390);
      ctx.restore();

      ctx.fillStyle = '#1e293b';
      ctx.font = '700 30px "Segoe UI", sans-serif';
      ctx.fillText('去水印示例', 40, 60);

      c.toBlob(function (blob) {
        if (blob) loadImage(new File([blob], 'watermark-sample.png', { type: 'image/png' }));
      }, 'image/png');
    }

    function clearAll() {
      state.file = null;
      state.name = '';
      state.workCanvas = null;
      state.sourceCanvas = null;
      state.width = 0;
      state.height = 0;
      state.selection = { x: 0, y: 0, w: 0, h: 0 };
      state.history = [];
      state.historyIndex = -1;
      state.operations = [];
      if (state.resultUrl) { URL.revokeObjectURL(state.resultUrl); state.resultUrl = ''; }
      state.resultBlob = null;
      fileInput.value = '';
      canvasWrap.hidden = true;
      drop.hidden = false;
      dropTitle.textContent = '点击选择图片，或拖拽到此处';
      beforeImg.removeAttribute('src');
      afterImg.removeAttribute('src');
      previewHidden();
      err.textContent = '';
      stats.textContent = '';
      rows.textContent = '';
      opsList.textContent = '';
    }

    /* ---------------- 对比拖动 ---------------- */

    var split = 50;

    function applySplit() {
      afterLayer.style.clipPath = 'inset(0 0 0 ' + split + '%)';
      handle.style.left = split + '%';
    }

    var dragging = false;
    function pointSplit(event) {
      var rect = compare.getBoundingClientRect();
      if (!rect.width) return;
      split = Math.max(2, Math.min(98, ((event.clientX - rect.left) / rect.width) * 100));
      applySplit();
    }
    compare.addEventListener('pointerdown', function (event) {
      dragging = true;
      if (compare.setPointerCapture) {
        try { compare.setPointerCapture(event.pointerId); } catch (e) { /* 合成事件 */ }
      }
      pointSplit(event);
    });
    compare.addEventListener('pointermove', function (event) { if (dragging) pointSplit(event); });
    function stopDrag() { dragging = false; }
    compare.addEventListener('pointerup', stopDrag);
    compare.addEventListener('pointercancel', stopDrag);
    compare.addEventListener('pointerleave', stopDrag);

    /* ---------------- 事件 ---------------- */

    methodSel.value = state.method;
    methodSel.addEventListener('change', function () {
      state.method = methodSel.value;
      methodNote.textContent = METHODS.filter(function (m) { return m.value === state.method; })[0].hint;
      cloneNote.hidden = state.method !== 'clone';
      sensitivityField.hidden = state.method !== 'smart';
      detectField.hidden = state.method !== 'smart';
      var isFill = state.method === 'color';
      colorField.hidden = !isFill;
      radiusField.hidden = state.method !== 'median' && state.method !== 'blur' && state.method !== 'smart' && state.method !== 'inpaint';
      draw();
      render();
    });

    fileInput.addEventListener('change', function () {
      loadImage(fileInput.files && fileInput.files[0]);
      fileInput.value = '';
    });
    drop.addEventListener('click', function () { fileInput.click(); });
    drop.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); fileInput.click(); }
    });
    drop.addEventListener('dragover', function (event) { event.preventDefault(); drop.classList.add('is-active'); });
    drop.addEventListener('dragleave', function () { drop.classList.remove('is-active'); });
    drop.addEventListener('drop', function (event) {
      event.preventDefault();
      drop.classList.remove('is-active');
      loadImage(event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]);
    });
    applyBtn.addEventListener('click', apply);

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { if (state.workCanvas) draw(); }, 120);
    });

    colorField.hidden = true;
    radiusField.hidden = true;
    detectField.hidden = false;
    cloneNote.hidden = true;
    methodNote.textContent = METHODS[0].hint;
    render();

    return {
      root: root,
      run: function () { if (state.workCanvas) apply(); else fileInput.click(); },
      focus: function () { fileInput.click(); },
      find: function () { fileInput.click(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'watermark-remover',
    group: '图像 / 颜色',
    title: '图片去水印',
    desc: '框选水印区域，智能擦除只去掉水印像素并保留背景纹理，另有中值 / 克隆 / 模糊 / 纯色方式，可撤销',
    icon: 'i-broom',
    keywords: ['watermark', 'remove', 'inpaint', '去水印', '擦除', '修复', '图片'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '应用修复' },
      { keys: ['Ctrl', 'F'], label: '选择图片' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
