/* =========================================================
 * 工具：图片调色板提取
 * 读取本地图片，用中位切分量化提取主色，输出 HEX / CSS 变量 /
 * Tailwind 配置 / JSON。图片不会上传。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var SAMPLE_MAX = 220;   /* 采样前把图片缩到这个边长，避免大图卡顿 */
  var MAX_COLORS = 16;
  var MIN_COLORS = 2;

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function toHex(r, g, b) {
    function h(n) { var s = clamp(Math.round(n), 0, 255).toString(16).toUpperCase(); return s.length < 2 ? '0' + s : s; }
    return '#' + h(r) + h(g) + h(b);
  }
  function toHsl(r, g, b) {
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
  function luminance(r, g, b) {
    function lin(c) { var v = c / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }

  /* 中位切分：先聚成 5 bit/通道的直方图，再按像素量加权对半切，
     这样渐变里占比小的颜色不会被少数大色块吞掉 */
  function medianCut(pixels, count) {
    var BITS = 5;
    var SHIFT = 8 - BITS;
    var SIDE = 1 << BITS;
    var hist = Object.create(null);

    for (var i = 0; i < pixels.length; i++) {
      var p = pixels[i];
      var key = ((p[0] >> SHIFT) * SIDE + (p[1] >> SHIFT)) * SIDE + (p[2] >> SHIFT);
      var bucket = hist[key];
      if (!bucket) {
        bucket = hist[key] = { r: 0, g: 0, b: 0, n: 0, key: key };
      }
      bucket.r += p[0];
      bucket.g += p[1];
      bucket.b += p[2];
      bucket.n++;
    }

    var buckets = Object.keys(hist).map(function (key) {
      var b = hist[key];
      return { r: b.r / b.n, g: b.g / b.n, b: b.b / b.n, n: b.n };
    });
    if (!buckets.length) return [];

    var boxes = [{ items: buckets, total: buckets.reduce(function (s, x) { return s + x.n; }, 0) }];

    function rangeOf(items) {
      var minR = 255, maxR = 0, minG = 255, maxG = 0, minB = 255, maxB = 0;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it.r < minR) minR = it.r;
        if (it.r > maxR) maxR = it.r;
        if (it.g < minG) minG = it.g;
        if (it.g > maxG) maxG = it.g;
        if (it.b < minB) minB = it.b;
        if (it.b > maxB) maxB = it.b;
      }
      var dr = maxR - minR, dg = maxG - minG, db = maxB - minB;
      if (dr >= dg && dr >= db) return { channel: 'r', size: dr };
      if (dg >= db) return { channel: 'g', size: dg };
      return { channel: 'b', size: db };
    }

    while (boxes.length < count) {
      var target = -1, bestScore = 0;
      for (var i2 = 0; i2 < boxes.length; i2++) {
        if (boxes[i2].items.length < 2) continue;
        var range = rangeOf(boxes[i2].items);
        if (range.size <= 0) continue;
        var score = range.size * Math.sqrt(boxes[i2].total);
        if (score > bestScore) { bestScore = score; target = i2; }
      }
      if (target < 0) break;

      var box = boxes[target];
      var ch = rangeOf(box.items).channel;
      box.items.sort(function (a, b) { return a[ch] - b[ch]; });

      /* 按累计像素量找切分点，而不是按条目数，避免大色块被切得太碎 */
      var half = box.total / 2;
      var acc = 0;
      var cut = 1;
      for (var k = 0; k < box.items.length - 1; k++) {
        acc += box.items[k].n;
        if (acc >= half) { cut = k + 1; break; }
        cut = k + 2;
      }
      cut = Math.max(1, Math.min(box.items.length - 1, cut));

      var left = box.items.slice(0, cut);
      var right = box.items.slice(cut);
      boxes.splice(target, 1,
        { items: left, total: left.reduce(function (s, x) { return s + x.n; }, 0) },
        { items: right, total: right.reduce(function (s, x) { return s + x.n; }, 0) }
      );
    }

    return boxes.map(function (entry) {
      var r = 0, g = 0, b = 0, n = 0;
      entry.items.forEach(function (it) { r += it.r * it.n; g += it.g * it.n; b += it.b * it.n; n += it.n; });
      n = n || 1;
      return { r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n), count: entry.total };
    });
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-list',
      title: '图片调色板提取',
      desc: '从图片中量化提取主色，输出 HEX / CSS 变量 / Tailwind 配置。',
      search: true
    }));

    var state = {
      file: null,
      name: '',
      width: 0,
      height: 0,
      colors: [],
      total: 0,
      objectUrl: ''
    };

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var countRange = ui.el('input');
    countRange.type = 'range';
    countRange.min = String(MIN_COLORS); countRange.max = String(MAX_COLORS); countRange.step = '1';
    countRange.value = '8';
    countRange.style.width = '120px';
    countRange.setAttribute('aria-label', '色数');
    var countValue = ui.el('span', 'palette-count', '8');
    var countWrap = ui.el('span', 'palette-count-wrap');
    countWrap.appendChild(countRange);
    countWrap.appendChild(countValue);
    options.appendChild(ui.field('色数', countWrap));

    var sortSel = ui.el('select', 't-select');
    [['count', '按占比'], ['light', '按明度'], ['hue', '按色相']].forEach(function (item) {
      var o = ui.el('option', '', item[1]); o.value = item[0]; sortSel.appendChild(o);
    });
    options.appendChild(ui.field('排序', sortSel));

    var formatSeg = ui.segmented([
      { value: 'css', label: 'CSS 变量' },
      { value: 'tailwind', label: 'Tailwind' },
      { value: 'json', label: 'JSON' },
      { value: 'hex', label: 'HEX 列表' }
    ], { value: 'css', ariaLabel: '输出格式', onChange: function () { renderOutput(); } });
    options.appendChild(ui.field('输出', formatSeg.root));
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: loadSample }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: clearAll }));
    actions.appendChild(ui.miniButton('复制', { icon: 'i-copy', onClick: function () {
      var text = output.value;
      if (!text) { ui.toast('还没有可复制的内容'); return; }
      ui.copyText(text).then(function (ok) { ui.toast(ok ? '已复制' : '复制失败'); });
    } }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-upload'));
    runBtn.appendChild(document.createTextNode('选择图片'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    /* 左：图片 */
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('图片'));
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
    var dropHint = ui.el('span', 'img-drop-hint', '图片只在本机解析，不会上传');
    drop.appendChild(dropTitle);
    drop.appendChild(dropHint);
    leftScroll.appendChild(drop);

    var preview = document.createElement('img');
    preview.alt = '图片预览';
    preview.className = 'img-source';
    preview.hidden = true;
    leftScroll.appendChild(preview);

    var stats = ui.el('div', 'img-stats');
    leftScroll.appendChild(stats);

    var err = ui.el('p', 't-error');
    leftScroll.appendChild(err);

    leftBody.appendChild(leftScroll);
    left.appendChild(leftBody);

    /* 右：调色板 */
    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('调色板', { actions: [ui.copyButton(function () { return output.value; }, '复制')] }));
    var rightBody = ui.el('div', 't-col-body');
    var rightScroll = ui.el('div', 't-scroll');

    var palette = ui.el('div', 'palette-grid');
    rightScroll.appendChild(palette);

    var empty = ui.el('div', 't-empty');
    empty.appendChild(ui.icon('i-list'));
    empty.appendChild(ui.el('span', '', '选择图片后自动提取主色'));
    rightScroll.appendChild(empty);

    var output = ui.textarea('', { label: '输出' });
    output.classList.add('is-mono-big');
    output.readOnly = true;
    output.style.minHeight = '150px';
    rightScroll.appendChild(output);

    rightBody.appendChild(rightScroll);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    /* ---------------- 提取 ---------------- */

    function loadPixels(file) {
      return new Promise(function (resolve, reject) {
        var url = URL.createObjectURL(file);
        var image = new Image();
        image.onload = function () {
          var scale = Math.min(1, SAMPLE_MAX / Math.max(image.naturalWidth, image.naturalHeight));
          var w = Math.max(1, Math.round(image.naturalWidth * scale));
          var h = Math.max(1, Math.round(image.naturalHeight * scale));

          var canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(image, 0, 0, w, h);

          var data;
          try { data = ctx.getImageData(0, 0, w, h).data; }
          catch (e) { URL.revokeObjectURL(url); reject(new Error('无法读取像素，可能是跨域图片')); return; }

          var pixels = [];
          /* 每 2 个像素取一个，进一步降低计算量 */
          for (var y = 0; y < h; y += 2) {
            for (var x = 0; x < w; x += 2) {
              var i = (y * w + x) * 4;
              if (data[i + 3] < 128) continue;   /* 跳过近透明像素 */
              pixels.push([data[i], data[i + 1], data[i + 2]]);
            }
          }

          resolve({
            pixels: pixels,
            width: image.naturalWidth,
            height: image.naturalHeight,
            url: url
          });
        };
        image.onerror = function () { URL.revokeObjectURL(url); reject(new Error('图片解码失败')); };
        image.src = url;
      });
    }

    function extract() {
      if (!state.file) return;
      err.textContent = '';
      var want = clamp(Number(countRange.value) || 8, MIN_COLORS, MAX_COLORS);

      loadPixels(state.file).then(function (result) {
        state.width = result.width;
        state.height = result.height;
        if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
        state.objectUrl = result.url;

        if (!result.pixels.length) {
          err.textContent = '图片没有可用的不透明像素';
          return;
        }

        var buckets = medianCut(result.pixels, want);
        state.total = result.pixels.length;
        state.colors = buckets.map(function (b) {
          return {
            r: b.r, g: b.g, b: b.b,
            hex: toHex(b.r, b.g, b.b),
            hsl: toHsl(b.r, b.g, b.b),
            ratio: b.count / state.total,
            luma: luminance(b.r, b.g, b.b)
          };
        });
        sortColors();
        render();
      }).catch(function (error) {
        err.textContent = error && error.message ? error.message : String(error);
      });
    }

    function sortColors() {
      var mode = sortSel.value;
      if (mode === 'light') state.colors.sort(function (a, b) { return b.luma - a.luma; });
      else if (mode === 'hue') state.colors.sort(function (a, b) { return a.hsl.h - b.hsl.h; });
      else state.colors.sort(function (a, b) { return b.ratio - a.ratio; });
    }

    /* ---------------- 渲染 ---------------- */

    function render() {
      preview.hidden = false;
      preview.src = state.objectUrl;
      dropTitle.textContent = state.name + ' · ' + state.width + '×' + state.height;
      dropHint.textContent = '已采样 ' + state.total + ' 个像素';

      stats.textContent = '';
      function stat(label, value) {
        var box = ui.el('div', 'img-stat');
        box.appendChild(ui.el('span', 'img-stat-label', label));
        box.appendChild(ui.el('span', 'img-stat-value', String(value)));
        stats.appendChild(box);
      }
      stat('尺寸', state.width + '×' + state.height);
      stat('主色', state.colors.length);
      stat('采样点', state.total.toLocaleString());

      palette.textContent = '';
      empty.hidden = true;

      state.colors.forEach(function (color) {
        var cell = ui.el('button', 'palette-cell');
        cell.type = 'button';
        cell.style.background = color.hex;
        cell.title = color.hex + '（点击复制）';
        cell.setAttribute('aria-label', color.hex);

        var cap = ui.el('span', 'palette-cap');
        var strong = ui.el('b', '', color.hex);
        var meta = ui.el('span', '', Math.round(color.ratio * 100) + '% · ' + color.hsl.h + '°');
        cap.appendChild(strong);
        cap.appendChild(meta);
        cap.style.color = color.luma > 0.42 ? '#1f2937' : '#ffffff';
        cell.appendChild(cap);

        cell.addEventListener('click', function () {
          ui.copyText(color.hex).then(function (ok) { ui.toast(ok ? '已复制 ' + color.hex : '复制失败'); });
        });
        palette.appendChild(cell);
      });

      renderOutput();
    }

    function renderOutput() {
      if (!state.colors.length) { output.value = ''; return; }
      var mode = formatSeg.value;

      if (mode === 'hex') {
        output.value = state.colors.map(function (c) { return c.hex; }).join('\n');
        return;
      }
      if (mode === 'json') {
        output.value = JSON.stringify(state.colors.map(function (c) {
          return {
            hex: c.hex,
            rgb: [c.r, c.g, c.b],
            hsl: [c.hsl.h, c.hsl.s, c.hsl.l],
            ratio: Math.round(c.ratio * 1000) / 1000
          };
        }), null, 2);
        return;
      }
      if (mode === 'tailwind') {
        var lines = state.colors.map(function (c, index) {
          return '        "' + (index === 0 ? 'brand' : 'brand-' + (index + 1)) + '": "' + c.hex + '",';
        });
        output.value = 'module.exports = {\n  theme: {\n    extend: {\n      colors: {\n' +
          lines.join('\n') + '\n      }\n    }\n  }\n};';
        return;
      }
      output.value = ':root {\n' +
        state.colors.map(function (c, index) {
          return '  --palette-' + (index + 1) + ': ' + c.hex + ';';
        }).join('\n') + '\n}';
    }

    /* ---------------- 载入 ---------------- */

    function handleFile(file) {
      if (!file) return;
      if (!/^image\//i.test(file.type) && !/\.(png|jpe?g|gif|webp|bmp|avif)$/i.test(file.name)) {
        err.textContent = '请选择图片文件';
        return;
      }
      err.textContent = '';
      state.file = file;
      state.name = file.name;
      extract();
    }

    function loadSample() {
      /* 示例：画一张多色渐变图，避免依赖外部文件 */
      var canvas = document.createElement('canvas');
      canvas.width = 560; canvas.height = 360;
      var ctx = canvas.getContext('2d');
      var grad = ctx.createLinearGradient(0, 0, 560, 360);
      grad.addColorStop(0, '#38BDF8');
      grad.addColorStop(0.32, '#6366F1');
      grad.addColorStop(0.62, '#EC4899');
      grad.addColorStop(1, '#F59E0B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 560, 360);
      ctx.fillStyle = 'rgba(15, 23, 42, .72)';
      ctx.fillRect(0, 240, 560, 120);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 40px "Segoe UI", sans-serif';
      ctx.fillText('Palette', 36, 300);

      canvas.toBlob(function (blob) {
        if (!blob) { ui.toast('示例生成失败'); return; }
        handleFile(new File([blob], 'palette-sample.png', { type: 'image/png' }));
      }, 'image/png');
    }

    function clearAll() {
      if (state.objectUrl) { URL.revokeObjectURL(state.objectUrl); state.objectUrl = ''; }
      state.file = null; state.name = ''; state.colors = []; state.total = 0;
      fileInput.value = '';
      preview.hidden = true;
      preview.removeAttribute('src');
      dropTitle.textContent = '点击选择图片，或拖拽到此处';
      dropHint.textContent = '图片只在本机解析，不会上传';
      stats.textContent = '';
      palette.textContent = '';
      empty.hidden = false;
      output.value = '';
      err.textContent = '';
    }

    /* ---------------- 事件 ---------------- */

    countRange.addEventListener('input', function () {
      countValue.textContent = countRange.value;
    });
    countRange.addEventListener('change', extract);
    sortSel.addEventListener('change', function () {
      if (!state.colors.length) return;
      sortColors();
      render();
    });

    fileInput.addEventListener('change', function () {
      handleFile(fileInput.files && fileInput.files[0]);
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
      handleFile(event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]);
    });
    runBtn.addEventListener('click', function () { fileInput.click(); });

    return {
      root: root,
      run: function () { if (state.file) extract(); else fileInput.click(); },
      focus: function () { fileInput.click(); },
      find: function () { fileInput.click(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'palette',
    group: '图像 / 颜色',
    title: '图片调色板提取',
    desc: '从图片量化提取主色，输出 CSS 变量 / Tailwind 配置 / JSON',
    icon: 'i-list',
    keywords: ['palette', 'color', 'extract', 'image', '调色板', '主色', '取色', '配色'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '重新提取' },
      { keys: ['Ctrl', 'F'], label: '选择图片' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
