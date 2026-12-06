/* =========================================================
 * 工具：图片裁剪
 * 可视化拖拽裁剪框、锁定比例、旋转翻转、圆形头像、输出 PNG/JPEG/WebP。
 * 所有处理在 Canvas 本地完成，图片不上传。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var RATIOS = [
    { value: 'free', label: '自由', ratio: 0 },
    { value: '1:1', label: '1:1', ratio: 1 },
    { value: '4:3', label: '4:3', ratio: 4 / 3 },
    { value: '3:4', label: '3:4', ratio: 3 / 4 },
    { value: '16:9', label: '16:9', ratio: 16 / 9 },
    { value: '9:16', label: '9:16', ratio: 9 / 16 },
    { value: '3:2', label: '3:2', ratio: 3 / 2 },
    { value: '2:1', label: '2:1', ratio: 2 }
  ];

  var PRESETS = [
    { label: '头像 512', w: 512, h: 512, ratio: 1, circle: true },
    { label: '网页横幅 1200×400', w: 1200, h: 400, ratio: 3, circle: false },
    { label: '封面 900×383', w: 900, h: 383, ratio: 900 / 383, circle: false },
    { label: '朋友圈 1080×1080', w: 1080, h: 1080, ratio: 1, circle: false }
  ];

  var WEBP = (function () {
    try {
      var c = document.createElement('canvas');
      c.width = 1; c.height = 1;
      return c.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    } catch (e) { return false; }
  })();

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function round(v) { return Math.round(v); }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-maximize',
      title: '图片裁剪',
      desc: '拖拽裁剪框、锁比例、旋转翻转、圆形头像，本地输出图片。',
      search: true
    }));

    var state = {
      file: null,
      name: '',
      image: null,
      width: 0,
      height: 0,
      rotation: 0,
      flipH: false,
      flipV: false,
      crop: { x: 0, y: 0, w: 0, h: 0 },
      ratio: 0,
      circle: false,
      format: 'image/png',
      quality: 90,
      bg: '#FFFFFF',
      viewScale: 1,
      resultBlob: null,
      resultUrl: ''
    };

    /* ---------------- 工具栏 ---------------- */

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var ratioSel = ui.el('select', 't-select');
    RATIOS.forEach(function (r) {
      var o = ui.el('option', '', r.label); o.value = r.value; ratioSel.appendChild(o);
    });
    options.appendChild(ui.field('比例', ratioSel));

    var presetSel = ui.el('select', 't-select');
    var emptyPreset = ui.el('option', '', '尺寸预设'); emptyPreset.value = ''; presetSel.appendChild(emptyPreset);
    PRESETS.forEach(function (p, i) {
      var o = ui.el('option', '', p.label); o.value = String(i); presetSel.appendChild(o);
    });
    options.appendChild(ui.field('预设', presetSel));

    var formatSel = ui.el('select', 't-select');
    [['image/png', 'PNG'], ['image/jpeg', 'JPEG'], ['image/webp', 'WebP']].forEach(function (f) {
      var o = ui.el('option', '', f[1]); o.value = f[0];
      if (f[0] === 'image/webp' && !WEBP) o.disabled = true;
      formatSel.appendChild(o);
    });
    formatSel.value = 'image/png';
    options.appendChild(ui.field('格式', formatSel));

    var qualityInput = ui.el('input');
    qualityInput.type = 'range'; qualityInput.min = '40'; qualityInput.max = '100'; qualityInput.value = '90';
    qualityInput.style.width = '92px';
    qualityInput.setAttribute('aria-label', '质量');
    var qualityValue = ui.el('span', 'img-range-value', '90');
    var qualityWrap = ui.el('span', 'img-range-wrap');
    qualityWrap.appendChild(qualityInput);
    qualityWrap.appendChild(qualityValue);
    var qualityField = ui.field('质量', qualityWrap);
    options.appendChild(qualityField);

    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: loadSample }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: clearAll }));
    actions.appendChild(ui.miniButton('重置裁剪框', { icon: 'i-undo', onClick: function () {
      if (!state.image) return;
      resetCrop();
      draw();
    } }));
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: download }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-upload'));
    runBtn.appendChild(document.createTextNode('选择图片'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    /* ---------------- 左：画布 ---------------- */

    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('裁剪区域', {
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
    var dropHint = ui.el('span', 'img-drop-hint', '拖动框选区域，拖动四角把手缩放；本地处理');
    drop.appendChild(dropTitle);
    drop.appendChild(dropHint);
    leftScroll.appendChild(drop);

    var canvasWrap = ui.el('div', 'crop-canvas-wrap');
    var canvas = document.createElement('canvas');
    canvas.className = 'crop-canvas';
    canvas.setAttribute('aria-label', '裁剪画布，可拖拽框选');
    canvasWrap.appendChild(canvas);
    canvasWrap.hidden = true;
    leftScroll.appendChild(canvasWrap);

    var err = ui.el('p', 't-error');
    leftScroll.appendChild(err);
    leftBody.appendChild(leftScroll);
    left.appendChild(leftBody);

    /* ---------------- 右：参数与结果 ---------------- */

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('参数与结果', { actions: [ui.miniButton('下载结果', { icon: 'i-download', onClick: download })] }));
    var rightBody = ui.el('div', 't-col-body');
    var rightScroll = ui.el('div', 't-scroll');

    var posLabel = ui.el('p', 't-label', '裁剪框（像素）');
    rightScroll.appendChild(posLabel);

    var grid = ui.el('div', 'crop-grid');
    var fields = {};
    [
      { key: 'x', label: 'X', min: 0 },
      { key: 'y', label: 'Y', min: 0 },
      { key: 'w', label: '宽', min: 1 },
      { key: 'h', label: '高', min: 1 }
    ].forEach(function (def) {
      var cell = ui.el('label', 'crop-field');
      cell.appendChild(ui.el('span', 't-label', def.label));
      var input = ui.el('input', 't-input');
      input.type = 'number';
      input.min = String(def.min);
      input.value = '0';
      input.setAttribute('aria-label', def.label);
      input.addEventListener('change', function () {
        if (!state.image) return;
        var v = Math.max(def.min, Math.round(Number(input.value) || def.min));
        applyField(def.key, v);
        draw();
      });
      cell.appendChild(input);
      grid.appendChild(cell);
      fields[def.key] = input;
    });
    rightScroll.appendChild(grid);

    rightScroll.appendChild(ui.el('p', 't-label', '旋转与翻转'));
    var transformRow = ui.el('div', 't-inline crop-actions');
    var rotL = ui.miniButton('', { icon: 'i-undo', title: '逆时针旋转 90°', onClick: function () { rotate(-90); } });
    var rotR = ui.miniButton('', { icon: 'i-redo', title: '顺时针旋转 90°', onClick: function () { rotate(90); } });
    var flipHBtn = ui.miniButton('水平翻转', { icon: 'i-expand', onClick: function () {
      state.flipH = !state.flipH;
      flipHBtn.classList.toggle('is-active', state.flipH);
      draw();
      render();
    } });
    var flipVBtn = ui.miniButton('垂直翻转', { icon: 'i-collapse', onClick: function () {
      state.flipV = !state.flipV;
      flipVBtn.classList.toggle('is-active', state.flipV);
      draw();
      render();
    } });
    transformRow.appendChild(rotL);
    transformRow.appendChild(rotR);
    transformRow.appendChild(flipHBtn);
    transformRow.appendChild(flipVBtn);
    rightScroll.appendChild(transformRow);

    var circleBox = ui.checkbox('圆形裁剪（头像）', { checked: false });
    circleBox.input.addEventListener('change', function () {
      state.circle = circleBox.input.checked;
      draw();
      render();
    });
    rightScroll.appendChild(circleBox.label);

    var advice = ui.el('div', 'img-verdict');
    advice.hidden = true;
    rightScroll.appendChild(advice);

    var preview = ui.el('div', 'img-preview crop-result');
    var resultImg = document.createElement('img');
    resultImg.alt = '裁剪结果预览';
    preview.appendChild(resultImg);
    preview.hidden = true;
    rightScroll.appendChild(preview);

    var stats = ui.el('div', 'img-stats');
    rightScroll.appendChild(stats);

    var rows = ui.el('div', 't-rows');
    rightScroll.appendChild(rows);

    rightBody.appendChild(rightScroll);
    right.appendChild(rightBody);

    cols.appendChild(left);
    cols.appendChild(right);
    root.appendChild(cols);

    /* 背景色输入 */
    function colorInput() {
      var wrap = ui.el('span', 'crop-color-wrap');
      var picker = ui.el('input');
      picker.type = 'color';
      picker.value = '#ffffff';
      picker.setAttribute('aria-label', '背景色');
      picker.addEventListener('input', function () {
        state.bg = picker.value;
        render();
      });
      wrap.appendChild(picker);
      var text = ui.el('span', 'img-chip', '#FFFFFF');
      picker.addEventListener('input', function () { text.textContent = picker.value.toUpperCase(); });
      wrap.appendChild(text);
      return wrap;
    }

    /* ---------------- 工作图（应用旋转翻转） ---------------- */

    function workSize() {
      var swap = state.rotation === 90 || state.rotation === 270;
      return {
        w: swap ? state.height : state.width,
        h: swap ? state.width : state.height
      };
    }

    function drawWorkCanvas() {
      var size = workSize();
      var c = document.createElement('canvas');
      c.width = size.w;
      c.height = size.h;
      var ctx = c.getContext('2d');
      ctx.save();
      ctx.translate(size.w / 2, size.h / 2);
      ctx.rotate(state.rotation * Math.PI / 180);
      if (state.flipH) ctx.scale(-1, 1);
      if (state.flipV) ctx.scale(1, -1);
      var iw = state.width;
      var ih = state.height;
      ctx.drawImage(state.image, -iw / 2, -ih / 2, iw, ih);
      ctx.restore();
      return c;
    }

    /* ---------------- 画布绘制 ---------------- */

    function fitToView(w, h, maxW, maxH) {
      var scale = Math.min(1, maxW / w, maxH / h);
      return { w: Math.round(w * scale), h: Math.round(h * scale), scale: scale };
    }

    function draw() {
      if (!state.image) return;
      var size = workSize();
      var available = Math.max(240, canvasWrap.clientWidth - 24);
      var fitted = fitToView(size.w, size.h, available, 440);
      var ratio = window.devicePixelRatio || 1;

      canvas.width = Math.round(fitted.w * ratio);
      canvas.height = Math.round(fitted.h * ratio);
      canvas.style.width = fitted.w + 'px';
      canvas.style.height = fitted.h + 'px';

      var ctx = canvas.getContext('2d');
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, fitted.w, fitted.h);

      var work = drawWorkCanvas();
      ctx.drawImage(work, 0, 0, fitted.w, fitted.h);

      state.viewScale = fitted.scale;

      var c = state.crop;
      var x = c.x * fitted.scale;
      var y = c.y * fitted.scale;
      var w = c.w * fitted.scale;
      var h = c.h * fitted.scale;

      /* 遮罩：裁剪框外压暗 */
      ctx.fillStyle = 'rgba(15, 23, 42, .48)';
      ctx.fillRect(0, 0, fitted.w, fitted.h);
      ctx.clearRect(x, y, w, h);
      ctx.drawImage(work, c.x, c.y, c.w, c.h, x, y, w, h);

      /* 三分线 */
      ctx.strokeStyle = 'rgba(255,255,255,.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var i = 1; i < 3; i++) {
        ctx.moveTo(x + w * i / 3, y);
        ctx.lineTo(x + w * i / 3, y + h);
        ctx.moveTo(x, y + h * i / 3);
        ctx.lineTo(x + w, y + h * i / 3);
      }
      ctx.stroke();

      /* 圆形参考线 */
      if (state.circle) {
        ctx.strokeStyle = 'rgba(255,255,255,.85)';
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      /* 边框与把手 */
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);
      var handles = handlePositions(x, y, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0891b2';
      handles.forEach(function (p) {
        ctx.beginPath();
        ctx.rect(p.x - 4, p.y - 4, 8, 8);
        ctx.fill();
        ctx.stroke();
      });

      syncFields();
    }

    function handlePositions(x, y, w, h) {
      return [
        { id: 'nw', x: x, y: y }, { id: 'n', x: x + w / 2, y: y }, { id: 'ne', x: x + w, y: y },
        { id: 'e', x: x + w, y: y + h / 2 }, { id: 'se', x: x + w, y: y + h },
        { id: 's', x: x + w / 2, y: y + h }, { id: 'sw', x: x, y: y + h },
        { id: 'w', x: x, y: y + h / 2 }
      ];
    }

    function syncFields() {
      var c = state.crop;
      var vals = { x: round(c.x), y: round(c.y), w: round(c.w), h: round(c.h) };
      Object.keys(vals).forEach(function (k) {
        if (document.activeElement !== fields[k]) fields[k].value = String(vals[k]);
      });
    }

    /* ---------------- 裁剪框操作 ---------------- */

    function resetCrop() {
      var size = workSize();
      var ratio = state.ratio || (size.w / size.h);
      var w, h;
      if (w = size.w * 0.8, (h = w / ratio) > size.h * 0.8) {
        h = size.h * 0.8;
        w = h * ratio;
      }
      state.crop = {
        x: round((size.w - w) / 2),
        y: round((size.h - h) / 2),
        w: round(w),
        h: round(h)
      };
      render();
    }

    function applyField(key, value) {
      var size = workSize();
      var c = state.crop;
      if (key === 'x') c.x = clamp(value, 0, size.w - c.w);
      else if (key === 'y') c.y = clamp(value, 0, size.h - c.h);
      else if (key === 'w') {
        c.w = clamp(value, 1, size.w - c.x);
        if (state.ratio) c.h = round(c.w / state.ratio);
      } else if (key === 'h') {
        c.h = clamp(value, 1, size.h - c.y);
        if (state.ratio) c.w = round(c.h * state.ratio);
      }
      clampCrop();
      render();
    }

    function clampCrop() {
      var size = workSize();
      var c = state.crop;
      c.w = clamp(round(c.w), 1, size.w);
      c.h = clamp(round(c.h), 1, size.h);
      c.x = clamp(round(c.x), 0, size.w - c.w);
      c.y = clamp(round(c.y), 0, size.h - c.h);
    }

    var drag = null;

    function toImagePoint(event) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * workSize().w,
        y: ((event.clientY - rect.top) / rect.height) * workSize().h
      };
    }

    function hitHandle(point) {
      var c = state.crop;
      var scale = state.viewScale;
      var handles = handlePositions(c.x * scale, c.y * scale, c.w * scale, c.h * scale);
      var tolerance = 9 / scale;
      for (var i = 0; i < handles.length; i++) {
        var h = handles[i];
        var imgX = h.x / scale;
        var imgY = h.y / scale;
        if (Math.abs(point.x - imgX) <= tolerance && Math.abs(point.y - imgY) <= tolerance) {
          return h.id;
        }
      }
      return null;
    }

    canvas.addEventListener('pointerdown', function (event) {
      if (!state.image) return;
      var point = toImagePoint(event);
      var c = state.crop;
      var handle = hitHandle(point);
      var inside = point.x >= c.x && point.x <= c.x + c.w && point.y >= c.y && point.y <= c.y + c.h;

      if (handle) {
        drag = { mode: 'resize', handle: handle, start: point, original: Object.assign({}, c) };
      } else if (inside) {
        drag = { mode: 'move', start: point, original: Object.assign({}, c) };
      } else {
        var size = workSize();
        state.crop = { x: clamp(round(point.x), 0, size.w - 1), y: clamp(round(point.y), 0, size.h - 1), w: 1, h: 1 };
        drag = { mode: 'create', anchor: { x: state.crop.x, y: state.crop.y } };
      }
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(event.pointerId); } catch (e) { /* 合成事件 */ }
      }
      event.preventDefault();
    });

    canvas.addEventListener('pointermove', function (event) {
      if (!drag || !state.image) return;
      var point = toImagePoint(event);
      var size = workSize();
      var c = state.crop;

      if (drag.mode === 'move') {
        var dx = point.x - drag.start.x;
        var dy = point.y - drag.start.y;
        c.x = clamp(round(drag.original.x + dx), 0, size.w - c.w);
        c.y = clamp(round(drag.original.y + dy), 0, size.h - c.h);
      } else if (drag.mode === 'create') {
        var x1 = Math.min(drag.anchor.x, round(point.x));
        var y1 = Math.min(drag.anchor.y, round(point.y));
        var x2 = Math.max(drag.anchor.x, round(point.x));
        var y2 = Math.max(drag.anchor.y, round(point.y));
        c.x = clamp(x1, 0, size.w - 1);
        c.y = clamp(y1, 0, size.h - 1);
        c.w = clamp(x2 - c.x, 1, size.w - c.x);
        c.h = clamp(y2 - c.y, 1, size.h - c.y);
        if (state.ratio) {
          c.w = clamp(c.w, 1, size.w - c.x);
          c.h = clamp(round(c.w / state.ratio), 1, size.h - c.y);
          c.w = clamp(round(c.h * state.ratio), 1, size.w - c.x);
        }
      } else if (drag.mode === 'resize') {
        var o = drag.original;
        var left = o.x, top = o.y, right = o.x + o.w, bottom = o.y + o.h;
        if (drag.handle.indexOf('w') >= 0) left = clamp(round(point.x), 0, right - 1);
        if (drag.handle.indexOf('e') >= 0) right = clamp(round(point.x), left + 1, size.w);
        if (drag.handle.indexOf('n') >= 0) top = clamp(round(point.y), 0, bottom - 1);
        if (drag.handle.indexOf('s') >= 0) bottom = clamp(round(point.y), top + 1, size.h);
        c.x = left; c.y = top; c.w = right - left; c.h = bottom - top;
        if (state.ratio && drag.handle.length === 2) {
          c.h = clamp(round(c.w / state.ratio), 1, size.h - c.y);
          c.w = clamp(round(c.h * state.ratio), 1, size.w - c.x);
        }
      }
      clampCrop();
      draw();
    });

    function endDrag() {
      if (!drag) return;
      drag = null;
      render();
    }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', function () {
      if (drag && drag.mode !== 'move') endDrag();
    });

    /* ---------------- 结果 ---------------- */

    function render() {
      stats.textContent = '';
      rows.textContent = '';
      advice.hidden = true;

      if (!state.image) {
        canvasWrap.hidden = true;
        preview.hidden = true;
        drop.hidden = false;
        resultImg.removeAttribute('src');
        if (state.resultUrl) { URL.revokeObjectURL(state.resultUrl); state.resultUrl = ''; }
        state.resultBlob = null;
        return;
      }

      drop.hidden = true;
      canvasWrap.hidden = false;
      dropTitle.textContent = state.name;

      var c = state.crop;
      var size = workSize();
      var outputW = round(c.w);
      var outputH = round(c.h);

      stats.appendChild(statObj('裁剪区域', outputW + '×' + outputH));
      stats.appendChild(statObj('原图', state.width + '×' + state.height));
      var rotateShown = state.rotation ? ' · 旋转 ' + state.rotation + '°' : '';
      stats.appendChild(statObj('变换', (state.flipH ? '水平翻转 ' : '') + (state.flipV ? '垂直翻转 ' : '') + rotateShown || '无'));

      row('文件名', state.name);
      row('原始尺寸', state.width + ' × ' + state.height);
      row('工作画布', size.w + ' × ' + size.h);
      row('裁剪起点', round(c.x) + ', ' + round(c.y));
      row('输出尺寸', outputW + ' × ' + outputH);
      row('比例锁定', state.ratio ? state.ratio.toFixed(3) : '自由');
      row('形状', state.circle ? '圆形（头像）' : '矩形');
      row('输出格式', state.format === 'image/png' ? 'PNG' : (state.format === 'image/webp' ? 'WebP' : 'JPEG'));

      if (state.ratio && Math.abs(c.w / c.h - state.ratio) > 0.02) {
        advice.hidden = false;
        advice.className = 'img-verdict is-warn';
        advice.textContent = '当前裁剪框与所选比例略有偏差，导出时会按框内像素直接输出';
      }

      exportResult();
    }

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

    function exportResult() {
      if (!state.image) return;
      var c = state.crop;
      var w = Math.max(1, round(c.w));
      var h = Math.max(1, round(c.h));
      var out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      var ctx = out.getContext('2d');

      if (state.circle) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
        ctx.clip();
      }
      if (state.format === 'image/jpeg' || state.format === 'image/webp') {
        ctx.fillStyle = state.bg;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(drawWorkCanvas(), c.x, c.y, c.w, c.h, 0, 0, w, h);
      if (state.circle) ctx.restore();

      var quality = state.format === 'image/png' ? undefined : state.quality / 100;
      out.toBlob(function (blob) {
        if (!blob) return;
        if (state.resultUrl) URL.revokeObjectURL(state.resultUrl);
        state.resultBlob = blob;
        state.resultUrl = URL.createObjectURL(blob);
        resultImg.src = state.resultUrl;
        preview.hidden = false;

        var before = state.file ? state.file.size : 0;
        stats.appendChild(statObj('输出大小', ui.formatBytes(blob.size)));
        if (before) {
          var delta = Math.round((blob.size - before) / before * 100);
          stats.appendChild(statObj('体积变化', (delta >= 0 ? '+' : '') + delta + '%', delta <= 0 ? 'good' : 'warn'));
        }
      }, state.format, quality);
    }

    function rotate(deg) {
      if (!state.image) return;
      var old = workSize();
      state.rotation = (state.rotation + deg + 360) % 360;
      var next = workSize();
      /* 旋转后重设裁剪框到中央 */
      var ratio = state.ratio || (next.w / next.h);
      var w = next.w * 0.8;
      var h = w / ratio;
      if (h > next.h * 0.8) { h = next.h * 0.8; w = h * ratio; }
      state.crop = { x: round((next.w - w) / 2), y: round((next.h - h) / 2), w: round(w), h: round(h) };
      draw();
      render();
    }

    function download() {
      if (!state.resultBlob) { ui.toast('请先选择图片'); return; }
      var ext = state.format === 'image/png' ? 'png' : (state.format === 'image/webp' ? 'webp' : 'jpg');
      var base = (state.name || 'image').replace(/\.[^.]+$/, '') || 'image';
      var url = URL.createObjectURL(state.resultBlob);
      var a = document.createElement('a');
      a.href = url;
      a.download = base + '-crop-' + round(state.crop.w) + 'x' + round(state.crop.h) + '.' + ext;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 0);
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
        state.file = file;
        state.name = file.name;
        state.image = image;
        state.width = image.naturalWidth;
        state.height = image.naturalHeight;
        state.rotation = 0;
        state.flipH = false;
        state.flipV = false;
        flipHBtn.classList.remove('is-active');
        flipVBtn.classList.remove('is-active');
        canvasWrap.hidden = false;
        drop.hidden = true;
        if (state.resultUrl) { URL.revokeObjectURL(state.resultUrl); state.resultUrl = ''; }
        resetCrop();
        draw();
      };
      image.onerror = function () {
        URL.revokeObjectURL(url);
        err.textContent = '图片解码失败';
      };
      image.src = url;
    }

    function loadSample() {
      var canvas2 = document.createElement('canvas');
      canvas2.width = 900;
      canvas2.height = 600;
      var ctx = canvas2.getContext('2d');
      var grad = ctx.createLinearGradient(0, 0, 900, 600);
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(0.5, '#6366f1');
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 900, 600);
      ctx.fillStyle = 'rgba(255,255,255,.16)';
      ctx.beginPath(); ctx.arc(720, 160, 110, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '700 54px "Segoe UI", sans-serif';
      ctx.fillText('Crop', 80, 300);
      ctx.font = '22px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.fillText('拖动框选要保留的区域', 80, 352);
      canvas2.toBlob(function (blob) {
        if (blob) loadImage(new File([blob], 'crop-sample.png', { type: 'image/png' }));
      }, 'image/png');
    }

    function clearAll() {
      state.file = null;
      state.name = '';
      state.image = null;
      state.width = 0;
      state.height = 0;
      state.rotation = 0;
      state.flipH = false;
      state.flipV = false;
      state.crop = { x: 0, y: 0, w: 0, h: 0 };
      if (state.resultUrl) { URL.revokeObjectURL(state.resultUrl); state.resultUrl = ''; }
      state.resultBlob = null;
      fileInput.value = '';
      flipHBtn.classList.remove('is-active');
      flipVBtn.classList.remove('is-active');
      canvasWrap.hidden = true;
      preview.hidden = true;
      drop.hidden = false;
      dropTitle.textContent = '点击选择图片，或拖拽到此处';
      resultImg.removeAttribute('src');
      err.textContent = '';
      stats.textContent = '';
      rows.textContent = '';
      advice.hidden = true;
    }

    /* ---------------- 事件 ---------------- */

    ratioSel.addEventListener('change', function () {
      var r = RATIOS.filter(function (x) { return x.value === ratioSel.value; })[0];
      if (!r) return;
      state.ratio = r.ratio;
      if (r.ratio && state.image) {
        var c = state.crop;
        c.h = clamp(round(c.w / r.ratio), 1, workSize().h - c.y);
        clampCrop();
      }
      draw();
      render();
    });

    presetSel.addEventListener('change', function () {
      var preset = PRESETS[Number(presetSel.value)];
      if (!preset || !state.image) return;
      var size = workSize();
      var ratio = preset.ratio;
      var w = Math.min(size.w, preset.w);
      var h = Math.min(size.h, preset.h);
      if (w / h > ratio) w = round(h * ratio);
      else h = round(w / ratio);
      state.crop = {
        x: round((size.w - w) / 2),
        y: round((size.h - h) / 2),
        w: round(w),
        h: round(h)
      };
      circleBox.input.checked = preset.circle;
      state.circle = preset.circle;
      state.ratio = ratio;
      ratioSel.value = Object.keys(RATIOS).filter(function (i) { return RATIOS[i].ratio === ratio; })[0] || 'free';
      presetSel.value = '';
      draw();
      render();
    });

    formatSel.addEventListener('change', function () {
      state.format = formatSel.value;
      qualityField.hidden = state.format === 'image/png';
      var needBg = state.format !== 'image/png' && state.circle;
      bgField.hidden = !needBg;
      render();
    });

    qualityInput.addEventListener('input', function () {
      qualityValue.textContent = qualityInput.value;
    });
    qualityInput.addEventListener('change', function () {
      state.quality = Number(qualityInput.value);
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
    runBtn.addEventListener('click', function () { fileInput.click(); });

    var bgField = ui.field('背景色', colorInput());
    bgField.hidden = true;
    rightScroll.insertBefore(bgField, advice);

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { if (state.image) draw(); }, 120);
    });

    render();

    return {
      root: root,
      run: function () { if (state.image) { resetCrop(); draw(); } else fileInput.click(); },
      focus: function () { fileInput.click(); },
      find: function () { fileInput.click(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'image-crop',
    group: '图像 / 颜色',
    title: '图片裁剪',
    desc: '拖拽框选裁剪区域，锁定比例、旋转翻转、圆形头像，本地输出图片',
    icon: 'i-maximize',
    keywords: ['crop', 'image', 'avatar', 'rotate', 'flip', '裁剪', '图片', '头像', '旋转', '翻转'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '重置裁剪框' },
      { keys: ['Ctrl', 'F'], label: '选择图片' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
