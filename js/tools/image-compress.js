/* =========================================================
 * 工具：图片压缩 / 格式转换
 * 单张或批量：缩放、限体积、转 JPEG / WebP / PNG、拖动对比、
 * 尺寸预设、格式建议、批量打包下载。图片不会上传。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var WEBP = (function () {
    try {
      var canvas = document.createElement('canvas');
      canvas.width = 1; canvas.height = 1;
      return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    } catch (e) { return false; }
  })();

  var PRESETS = [
    { value: 'web', label: '网页 1600', width: 1600, height: 1600, quality: 78 },
    { value: 'social', label: '社交 1080', width: 1080, height: 1080, quality: 82 },
    { value: 'thumb', label: '缩略 480', width: 480, height: 480, quality: 74 },
    { value: 'avatar', label: '头像 256', width: 256, height: 256, quality: 82 },
    { value: 'origin', label: '原尺寸', width: 0, height: 0, quality: 85 }
  ];

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  function extensionOf(mime) {
    if (mime === 'image/jpeg') return 'jpg';
    if (mime === 'image/webp') return 'webp';
    return 'png';
  }

  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 0);
  }

  function baseName(name) {
    return String(name || 'image').replace(/\.[^.]+$/, '') || 'image';
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-shrink',
      title: '图片压缩 / 格式转换',
      desc: '批量缩放压缩、限体积转码，拖动对比前后，输出 JPEG / WebP / PNG。',
      search: true
    }));

    var state = {
      items: [],
      selected: 0,
      token: 0,
      batchRunning: false
    };

    /* ---------------- 工具栏 ---------------- */

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var presetSel = ui.el('select', 't-select');
    PRESETS.forEach(function (item) {
      var opt = ui.el('option', '', item.label); opt.value = item.value; presetSel.appendChild(opt);
    });
    presetSel.value = 'web';
    options.appendChild(ui.field('预设', presetSel));

    var widthInput = ui.el('input', 't-input');
    widthInput.type = 'number'; widthInput.min = '16'; widthInput.max = '12000'; widthInput.value = '1600';
    widthInput.style.width = '82px'; widthInput.setAttribute('aria-label', '最大宽度');
    options.appendChild(ui.field('最大宽', widthInput));

    var heightInput = ui.el('input', 't-input');
    heightInput.type = 'number'; heightInput.min = '16'; heightInput.max = '12000'; heightInput.value = '1600';
    heightInput.style.width = '82px'; heightInput.setAttribute('aria-label', '最大高度');
    options.appendChild(ui.field('最大高', heightInput));

    var qualityInput = ui.el('input');
    qualityInput.type = 'range'; qualityInput.min = '30'; qualityInput.max = '100'; qualityInput.step = '1'; qualityInput.value = '78';
    qualityInput.style.width = '96px';
    qualityInput.setAttribute('aria-label', '质量');
    var qualityValue = ui.el('span', 'img-range-value', '78');
    var qualityWrap = ui.el('span', 'img-range-wrap');
    qualityWrap.appendChild(qualityInput);
    qualityWrap.appendChild(qualityValue);
    var qualityField = ui.field('质量', qualityWrap);
    options.appendChild(qualityField);

    var formatSel = ui.el('select', 't-select');
    [['image/jpeg', 'JPEG'], ['image/webp', 'WebP'], ['image/png', 'PNG']].forEach(function (item) {
      var opt = ui.el('option', '', item[1]); opt.value = item[0];
      if (item[0] === 'image/webp' && !WEBP) opt.disabled = true;
      formatSel.appendChild(opt);
    });
    formatSel.value = 'image/jpeg';
    options.appendChild(ui.field('格式', formatSel));

    var limitInput = ui.el('input', 't-input');
    limitInput.type = 'number'; limitInput.min = '0'; limitInput.value = '0';
    limitInput.style.width = '82px';
    limitInput.setAttribute('aria-label', '目标体积 KB');
    limitInput.placeholder = '0';
    var limitField = ui.field('限体积 KB', limitInput);
    options.appendChild(limitField);

    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: loadSample }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: clearAll }));
    var zipBtn = ui.miniButton('下载全部', { icon: 'i-download', onClick: downloadAll });
    actions.appendChild(zipBtn);
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: downloadCurrent }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-upload'));
    runBtn.appendChild(document.createTextNode('选择图片'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    /* ---------------- 左：原件 ---------------- */

    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('原图'));
    var leftBody = ui.el('div', 't-col-body');
    var leftScroll = ui.el('div', 't-scroll');

    var fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.multiple = true;
    fileInput.hidden = true;

    var drop = ui.el('div', 'img-drop');
    drop.tabIndex = 0;
    drop.setAttribute('role', 'button');
    drop.setAttribute('aria-label', '选择或拖拽图片');
    drop.appendChild(ui.icon('i-upload'));
    var dropTitle = ui.el('span', 'img-drop-title', '点击选择图片，或拖拽到此处');
    var dropHint = ui.el('span', 'img-drop-hint', '可多选；JPG / PNG / WebP / GIF（仅首帧）');
    drop.appendChild(dropTitle);
    drop.appendChild(dropHint);
    leftScroll.appendChild(drop);

    var thumbList = ui.el('div', 'img-thumbs');
    leftScroll.appendChild(thumbList);

    var originalImg = document.createElement('img');
    originalImg.alt = '原图预览';
    originalImg.className = 'img-source';
    originalImg.hidden = true;
    leftScroll.appendChild(originalImg);

    var leftStats = ui.el('div', 'img-stats');
    leftScroll.appendChild(leftStats);

    var err = ui.el('p', 't-error');
    leftScroll.appendChild(err);
    leftScroll.appendChild(ui.note('压缩与转码全部在 Canvas 中完成，图片不会上传；GIF 只处理第一帧。', 'info', 'i-lock'));

    leftBody.appendChild(leftScroll);
    left.appendChild(leftBody);

    /* ---------------- 右：结果 ---------------- */

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('压缩结果', { actions: [ui.miniButton('下载结果', { icon: 'i-download', onClick: downloadCurrent })] }));
    var rightBody = ui.el('div', 't-col-body');
    var rightScroll = ui.el('div', 't-scroll');

    var compare = ui.el('div', 'img-compare');
    var beforeLayer = ui.el('div', 'img-compare-layer');
    var beforeImg = document.createElement('img');
    beforeImg.alt = '压缩前';
    beforeLayer.appendChild(beforeImg);
    var afterLayer = ui.el('div', 'img-compare-layer is-after');
    var afterImg = document.createElement('img');
    afterImg.alt = '压缩后';
    afterLayer.appendChild(afterImg);
    var handle = ui.el('div', 'img-compare-handle');
    handle.appendChild(ui.el('span', 'img-compare-knob'));
    var tagBefore = ui.el('span', 'img-compare-tag is-before', '原图');
    var tagAfter = ui.el('span', 'img-compare-tag is-after', '输出');
    compare.appendChild(beforeLayer);
    compare.appendChild(afterLayer);
    compare.appendChild(handle);
    compare.appendChild(tagBefore);
    compare.appendChild(tagAfter);
    compare.hidden = true;
    rightScroll.appendChild(compare);

    var compareHint = ui.el('p', 't-hint img-compare-hint', '拖动中间的分隔条对比压缩前后效果');
    compareHint.hidden = true;
    rightScroll.appendChild(compareHint);

    var stats = ui.el('div', 'img-stats');
    rightScroll.appendChild(stats);

    var bar = ui.el('div', 'img-bar');
    var barFill = ui.el('span', 'img-bar-fill');
    bar.appendChild(barFill);
    var barText = ui.el('span', 'img-bar-text', '');
    bar.appendChild(barText);
    bar.hidden = true;
    rightScroll.appendChild(bar);

    var advice = ui.el('div', 'img-verdict');
    advice.hidden = true;
    rightScroll.appendChild(advice);

    var rows = ui.el('div', 't-rows');
    rightScroll.appendChild(rows);

    var batchTable = ui.el('div', 'img-batch');
    batchTable.hidden = true;
    rightScroll.appendChild(batchTable);

    rightBody.appendChild(rightScroll);
    right.appendChild(rightBody);

    cols.appendChild(left);
    cols.appendChild(right);
    root.appendChild(cols);

    /* ---------------- 通用 ---------------- */

    function clearNode(node) { while (node.firstChild) node.removeChild(node.firstChild); }

    function stat(label, value, tone) {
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

    function currentItem() {
      return state.items[state.selected] || null;
    }

    function totalIn() {
      return state.items.reduce(function (sum, item) { return sum + (item.originalSize || 0); }, 0);
    }
    function totalOut() {
      return state.items.reduce(function (sum, item) { return sum + (item.result ? item.result.size : 0); }, 0);
    }

    function settings() {
      return {
        maxWidth: Math.max(16, Number(widthInput.value) || 1600),
        maxHeight: Math.max(16, Number(heightInput.value) || 1600),
        quality: clamp(Number(qualityInput.value) / 100, 0.3, 1),
        mime: formatSel.value,
        limitKb: Math.max(0, Number(limitInput.value) || 0)
      };
    }

    /* ---------------- 编码 ---------------- */

    function loadBitmap(file) {
      if (window.createImageBitmap) {
        return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () {
          return createImageBitmap(file);
        });
      }
      return new Promise(function (resolve, reject) {
        var url = URL.createObjectURL(file);
        var image = new Image();
        image.onload = function () { URL.revokeObjectURL(url); resolve(image); };
        image.onerror = function () { URL.revokeObjectURL(url); reject(new Error('图片解码失败')); };
        image.src = url;
      });
    }

    function renderTarget(bitmap, cfg) {
      var width = bitmap.width || bitmap.naturalWidth;
      var height = bitmap.height || bitmap.naturalHeight;
      var limitW = cfg.maxWidth === 0 ? width : cfg.maxWidth;
      var limitH = cfg.maxHeight === 0 ? height : cfg.maxHeight;
      var scale = Math.min(1, limitW / width, limitH / height);
      var canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      var ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      if (ctx.imageSmoothingQuality) ctx.imageSmoothingQuality = 'high';
      if (cfg.mime === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      return canvas;
    }

    function toBlob(canvas, mime, quality) {
      return new Promise(function (resolve, reject) {
        canvas.toBlob(function (blob) {
          if (!blob) { reject(new Error('当前浏览器无法导出 ' + mime)); return; }
          resolve(blob);
        }, mime, mime === 'image/png' ? undefined : quality);
      });
    }

    /* 限体积：先二分质量，仍超标再逐步缩小尺寸 */
    function fitToLimit(canvas, cfg) {
      var limitBytes = cfg.limitKb * 1024;

      function tryQuality(q) {
        return toBlob(canvas, cfg.mime, q).then(function (blob) {
          return { blob: blob, quality: q };
        });
      }

      if (!limitBytes || cfg.mime === 'image/png') {
        return toBlob(canvas, cfg.mime, cfg.quality).then(function (blob) {
          return { blob: blob, quality: cfg.quality, scaled: 1 };
        });
      }

      var low = 0.3;
      var high = cfg.quality;
      var best = null;

      function step() {
        if (high - low < 0.04) {
          return best ? Promise.resolve(best) : tryQuality(low).then(function (hit) {
            return { blob: hit.blob, quality: hit.quality, scaled: 1 };
          });
        }
        var mid = (low + high) / 2;
        return tryQuality(mid).then(function (hit) {
          if (hit.blob.size <= limitBytes) {
            best = hit;
            low = mid;
          } else {
            high = mid;
          }
          return step();
        });
      }

      return step().then(function (hit) {
        if (hit.blob.size <= limitBytes) {
          return { blob: hit.blob, quality: hit.quality, scaled: 1 };
        }
        /* 质量已到最低仍超标：按面积等比缩小，最多迭代 4 次确保真的到位 */
        var current = canvas;
        var scaled = 1;
        var attempt = 0;

        function shrink() {
          var ratio = Math.sqrt(limitBytes / hit.blob.size) * 0.94;
          var w = Math.max(16, Math.round(current.width * ratio));
          var h = Math.max(16, Math.round(current.height * ratio));
          var next = document.createElement('canvas');
          next.width = w;
          next.height = h;
          var ctx2 = next.getContext('2d');
          ctx2.imageSmoothingEnabled = true;
          if (ctx2.imageSmoothingQuality) ctx2.imageSmoothingQuality = 'high';
          if (cfg.mime === 'image/jpeg') {
            ctx2.fillStyle = '#ffffff';
            ctx2.fillRect(0, 0, w, h);
          }
          ctx2.drawImage(current, 0, 0, w, h);
          current = next;
          scaled *= ratio;
          attempt++;
          return toBlob(next, cfg.mime, 0.5).then(function (blob) {
            if (blob.size <= limitBytes || attempt >= 4 || w <= 16 || h <= 16) {
              /* quality 是 0–1 的比例，外层统一乘 100 显示 */
              return { blob: blob, quality: 0.5, scaled: scaled, width: w, height: h };
            }
            hit = { blob: blob };
            return shrink();
          });
        }

        return shrink();
      });
    }

    function processItem(item) {
      var cfg = settings();
      return loadBitmap(item.file).then(function (bitmap) {
        var canvas = renderTarget(bitmap, cfg);
        var size = canvas.width + '×' + canvas.height;
        var sourceSize = (bitmap.width || bitmap.naturalWidth) + '×' + (bitmap.height || bitmap.naturalHeight);
        if (bitmap.close) bitmap.close();

        return fitToLimit(canvas, cfg).then(function (hit) {
          var outW = hit.width || canvas.width;
          var outH = hit.height || canvas.height;
          item.result = {
            blob: hit.blob,
            size: hit.blob.size,
            url: URL.createObjectURL(hit.blob),
            width: outW,
            height: outH,
            quality: Math.round(hit.quality * 100),
            scaled: hit.scaled,
            mime: cfg.mime
          };
          item.sourceSize = sourceSize;
          item.targetSize = outW + '×' + outH;
          return item;
        });
      });
    }

    /* ---------------- 渲染 ---------------- */

    function renderThumbs() {
      thumbList.textContent = '';
      if (state.items.length <= 1) { thumbList.hidden = true; return; }
      thumbList.hidden = false;
      state.items.forEach(function (item, index) {
        var btn = ui.el('button', 'img-thumb' + (index === state.selected ? ' is-active' : ''));
        btn.type = 'button';
        btn.title = item.name;
        var img = document.createElement('img');
        img.src = item.objectUrl;
        img.alt = item.name;
        btn.appendChild(img);
        var cap = ui.el('span', 'img-thumb-cap', ui.formatBytes(item.result ? item.result.size : item.originalSize));
        btn.appendChild(cap);
        btn.addEventListener('click', function () {
          state.selected = index;
          render();
        });
        thumbList.appendChild(btn);
      });
    }

    function renderSource(item) {
      clearNode(leftStats);
      originalImg.hidden = !item;
      if (!item) return;
      originalImg.src = item.objectUrl;
      dropTitle.textContent = state.items.length > 1
        ? '已载入 ' + state.items.length + ' 张图片'
        : item.name + ' · ' + ui.formatBytes(item.originalSize);
      leftStats.appendChild(stat('尺寸', item.width + '×' + item.height));
      leftStats.appendChild(stat('体积', ui.formatBytes(item.originalSize)));
      leftStats.appendChild(stat('格式', (item.mime || '').replace('image/', '').toUpperCase() || '未知'));
      if (state.items.length > 1) {
        leftStats.appendChild(stat('合计', ui.formatBytes(totalIn())));
      }
    }

    function renderBatch() {
      if (state.items.length <= 1) { batchTable.hidden = true; return; }
      batchTable.hidden = false;
      batchTable.textContent = '';

      var head = ui.el('div', 'img-batch-head');
      head.appendChild(ui.el('span', '', '全部文件'));
      head.appendChild(ui.el('span', '', state.items.length + ' 张 · ' + ui.formatBytes(totalIn()) + ' → ' + ui.formatBytes(totalOut())));
      batchTable.appendChild(head);

      state.items.forEach(function (item, index) {
        var line = ui.el('div', 'img-batch-row' + (index === state.selected ? ' is-active' : ''));
        line.appendChild(ui.el('span', 'img-batch-name', item.name));
        line.appendChild(ui.el('span', 'img-batch-size', ui.formatBytes(item.originalSize)));
        line.appendChild(ui.el('span', 'img-batch-arrow', '→'));
        line.appendChild(ui.el('span', 'img-batch-out', item.result ? ui.formatBytes(item.result.size) : '—'));
        var pct = item.result && item.originalSize
          ? Math.round((1 - item.result.size / item.originalSize) * 100)
          : null;
        line.appendChild(ui.el('span', 'img-batch-pct' + (pct !== null && pct < 0 ? ' is-warn' : ''), pct === null ? '' : pct + '%'));
        line.addEventListener('click', function () {
          state.selected = index;
          render();
        });
        batchTable.appendChild(line);
      });
    }

    function renderAdvice(item) {
      advice.hidden = true;
      if (!item || !item.result) return;
      var before = item.originalSize;
      var after = item.result.size;
      advice.hidden = false;
      advice.className = 'img-verdict';

      if (after >= before) {
        advice.classList.add('is-warn');
        advice.textContent = item.mime === 'image/png' || item.result.mime === 'image/png'
          ? 'PNG 无损，体积不会变小；要压缩请改 WebP / JPEG'
          : '当前参数没有压小，试试降低质量或缩小尺寸';
        return;
      }
      if (item.result.scaled < 1) {
        advice.classList.add('is-info');
        advice.textContent = '已达到目标体积，为此额外缩小了尺寸到 ' + Math.round(item.result.scaled * 100) + '%';
        return;
      }
      advice.classList.add('is-ok');
      var messages = [];
      messages.push('压缩率 ' + Math.round((1 - after / before) * 100) + '%');
      if (item.mime === 'image/png' && item.result.mime !== 'image/png') {
        messages.push('原图是 PNG，转码后可能丢失透明通道');
      }
      if (item.result.mime === 'image/jpeg' && item.mime === 'image/png') {
        messages.push('PNG → JPEG 会失去透明背景');
      }
      advice.textContent = messages.join(' · ');
    }

    function render() {
      var item = currentItem();

      if (!item) {
        stats.textContent = '';
        rows.textContent = '';
        bar.hidden = true;
        compare.hidden = true;
        compareHint.hidden = true;
        batchTable.hidden = true;
        advice.hidden = true;
        afterImg.removeAttribute('src');
        beforeImg.removeAttribute('src');
        renderThumbs();
        renderSource(null);
        return;
      }

      renderThumbs();
      renderSource(item);

      stats.textContent = '';
      rows.textContent = '';
      bar.hidden = true;
      compare.hidden = true;
      compareHint.hidden = true;
      advice.hidden = true;

      if (!item.result) return;

      var before = item.originalSize;
      var after = item.result.size;
      var saved = before - after;
      var percent = before ? Math.round((saved / before) * 100) : 0;
      var beneficial = saved > 0;

      stats.appendChild(stat('输出', ui.formatBytes(after), beneficial ? 'good' : 'warn'));
      stats.appendChild(stat('节省', (beneficial ? '' : '-') + Math.abs(percent) + '%', beneficial ? 'good' : 'warn'));
      stats.appendChild(stat('尺寸', item.result.width + '×' + item.result.height));
      if (state.items.length > 1) {
        stats.appendChild(stat('合计', ui.formatBytes(totalOut())));
      }

      bar.hidden = false;
      barFill.style.width = Math.max(2, Math.min(100, before ? (after / before) * 100 : 100)) + '%';
      barFill.classList.toggle('is-warn', !beneficial);
      barText.textContent = ui.formatBytes(before) + ' → ' + ui.formatBytes(after);

      row('文件名', item.name);
      row('原始格式', item.mime || '未知');
      row('输出格式', item.result.mime);
      row('原始尺寸', item.sourceSize);
      row('输出尺寸', item.targetSize + (item.result.scaled < 1 ? '（限体积缩放）' : ''));
      row('原始大小', ui.formatBytes(before));
      row('输出大小', ui.formatBytes(after));
      row('节省空间', saved > 0 ? ui.formatBytes(saved) : '无（输出未变小）');
      row('压缩率', percent + '%');
      row('输出质量', item.result.mime === 'image/png' ? '无损' : item.result.quality + '%');
      if (state.items.length > 1) {
        row('批量总计', ui.formatBytes(totalIn()) + ' → ' + ui.formatBytes(totalOut()));
        row('批量压缩率', Math.round((1 - totalOut() / (totalIn() || 1)) * 100) + '%');
      }

      beforeImg.src = item.objectUrl;
      afterImg.src = item.result.url;
      compare.hidden = false;
      compareHint.hidden = false;
      applySplit();

      renderAdvice(item);
      renderBatch();
    }

    /* ---------------- 对比拖动 ---------------- */

    var split = 50;

    function applySplit() {
      afterLayer.style.clipPath = 'inset(0 0 0 ' + split + '%)';
      handle.style.left = split + '%';
      tagBefore.hidden = split < 12;
      tagAfter.hidden = split > 88;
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
        try { compare.setPointerCapture(event.pointerId); } catch (e) { /* 合成事件无活动指针 */ }
      }
      pointSplit(event);
    });
    compare.addEventListener('pointermove', function (event) {
      if (!dragging) return;
      pointSplit(event);
    });
    function stopDrag() { dragging = false; }
    compare.addEventListener('pointerup', stopDrag);
    compare.addEventListener('pointercancel', stopDrag);
    compare.addEventListener('pointerleave', stopDrag);

    /* ---------------- 处理 ---------------- */

    function runAll() {
      if (!state.items.length) { ui.toast('请先选择图片'); return; }
      err.textContent = '';
      var token = ++state.token;
      state.batchRunning = true;

      /* 释放旧结果 */
      state.items.forEach(function (item) {
        if (item.result && item.result.url) URL.revokeObjectURL(item.result.url);
        item.result = null;
      });

      var chain = Promise.resolve();
      state.items.forEach(function (item, index) {
        chain = chain.then(function () {
          if (token !== state.token) return null;
          return processItem(item).then(function () {
            if (token !== state.token) return null;
            if (index === state.selected) render();
            else renderThumbs();
          }).catch(function (error) {
            item.error = error && error.message ? error.message : String(error);
          });
        });
      });

      chain.then(function () {
        if (token !== state.token) return;
        state.batchRunning = false;
        render();
      });
    }

    function runCurrent() {
      var item = currentItem();
      if (!item) { ui.toast('请先选择图片'); return; }
      var token = ++state.token;
      if (item.result && item.result.url) URL.revokeObjectURL(item.result.url);
      item.result = null;
      processItem(item).then(function () {
        if (token !== state.token) return;
        render();
      }).catch(function (error) {
        err.textContent = error && error.message ? error.message : String(error);
        render();
      });
    }

    /* ---------------- 载入 ---------------- */

    function readImage(file) {
      return new Promise(function (resolve) {
        var url = URL.createObjectURL(file);
        var image = new Image();
        image.onload = function () {
          resolve({
            file: file,
            name: file.name,
            mime: file.type,
            originalSize: file.size,
            width: image.naturalWidth,
            height: image.naturalHeight,
            objectUrl: url,
            result: null
          });
        };
        image.onerror = function () {
          URL.revokeObjectURL(url);
          resolve({
            file: file, name: file.name, mime: file.type, originalSize: file.size,
            width: 0, height: 0, objectUrl: '', result: null
          });
        };
        image.src = url;
      });
    }

    function addFiles(list) {
      var files = Array.prototype.slice.call(list || []).filter(function (file) {
        return file && (/^image\//i.test(file.type) || /\.(png|jpe?g|gif|webp|bmp|avif)$/i.test(file.name));
      });
      if (!files.length) { err.textContent = '请选择图片文件'; return; }
      err.textContent = '';
      dropTitle.textContent = '正在读取 ' + files.length + ' 张图片…';

      Promise.all(files.map(readImage)).then(function (items) {
        var firstNew = state.items.length;
        items.forEach(function (item) { if (item.objectUrl) state.items.push(item); });
        state.selected = firstNew;
        render();
        runAll();
      });
    }

    function clearAll() {
      state.token++;
      state.items.forEach(function (item) {
        if (item.objectUrl) URL.revokeObjectURL(item.objectUrl);
        if (item.result && item.result.url) URL.revokeObjectURL(item.result.url);
      });
      state.items = [];
      state.selected = 0;
      fileInput.value = '';
      originalImg.removeAttribute('src');
      originalImg.hidden = true;
      beforeImg.removeAttribute('src');
      afterImg.removeAttribute('src');
      dropTitle.textContent = '点击选择图片，或拖拽到此处';
      err.textContent = '';
      render();
    }

    function loadSample() {
      var canvas = document.createElement('canvas');
      canvas.width = 960; canvas.height = 640;
      var ctx = canvas.getContext('2d');
      var grad = ctx.createLinearGradient(0, 0, 960, 640);
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(0.55, '#6366f1');
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 960, 640);
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.arc(740, 180, 130, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.12)';
      ctx.beginPath(); ctx.arc(200, 470, 190, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '700 62px "Segoe UI", sans-serif';
      ctx.fillText('Compress', 80, 320);
      ctx.font = '24px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.fillText('本地示例图片 · 960 × 640', 80, 378);
      canvas.toBlob(function (blob) {
        if (!blob) { ui.toast('示例生成失败'); return; }
        /* 示例是替换，不是追加，避免重复点积攒一堆 */
        state.token++;
        state.items.forEach(function (item) {
          if (item.objectUrl) URL.revokeObjectURL(item.objectUrl);
          if (item.result && item.result.url) URL.revokeObjectURL(item.result.url);
        });
        state.items = [];
        state.selected = 0;
        addFiles([new File([blob], 'sample.png', { type: 'image/png' })]);
      }, 'image/png');
    }

    /* ---------------- 下载 ---------------- */

    function downloadCurrent() {
      var item = currentItem();
      if (!item || !item.result) { ui.toast('请先压缩图片'); return; }
      var ext = extensionOf(item.result.mime);
      downloadBlob(item.result.blob, baseName(item.name) + '-' + item.result.width + 'x' + item.result.height + '.' + ext);
    }

    function downloadAll() {
      if (!state.items.length) { ui.toast('请先选择图片'); return; }
      var done = state.items.filter(function (item) { return item.result; });
      if (!done.length) { ui.toast('还没有处理完成的结果'); return; }
      /* 逐个触发下载，避免依赖 ZIP 库 */
      done.forEach(function (item, index) {
        setTimeout(function () {
          var ext = extensionOf(item.result.mime);
          downloadBlob(item.result.blob, baseName(item.name) + '-' + item.result.width + 'x' + item.result.height + '.' + ext);
        }, index * 260);
      });
      ui.toast('开始下载 ' + done.length + ' 个文件');
    }

    /* ---------------- 事件 ---------------- */

    presetSel.addEventListener('change', function () {
      var preset = PRESETS.filter(function (p) { return p.value === presetSel.value; })[0];
      if (!preset) return;
      widthInput.value = preset.width || '';
      heightInput.value = preset.height || '';
      widthInput.disabled = !preset.width;
      heightInput.disabled = !preset.height;
      qualityInput.value = String(preset.quality);
      qualityValue.textContent = String(preset.quality);
      runAll();
    });

    fileInput.addEventListener('change', function () {
      addFiles(fileInput.files);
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
      addFiles(event.dataTransfer && event.dataTransfer.files);
    });
    runBtn.addEventListener('click', function () { fileInput.click(); });

    qualityInput.addEventListener('input', function () {
      qualityValue.textContent = String(Math.round(Number(qualityInput.value)));
    });
    qualityInput.addEventListener('change', runAll);
    widthInput.addEventListener('change', runAll);
    heightInput.addEventListener('change', runAll);
    formatSel.addEventListener('change', function () {
      var isPng = formatSel.value === 'image/png';
      qualityField.hidden = isPng;
      runAll();
    });
    limitInput.addEventListener('change', runAll);

    applySplit();
    render();

    return {
      root: root,
      run: function () { if (state.items.length) runAll(); else fileInput.click(); },
      focus: function () { fileInput.click(); },
      find: function () { fileInput.click(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'image-compress',
    group: '图像 / 颜色',
    title: '图片压缩 / 格式转换',
    desc: '批量缩放压缩、限体积转码，拖动对比前后，输出 JPEG / WebP / PNG',
    icon: 'i-shrink',
    keywords: ['image', 'compress', 'resize', 'webp', 'jpeg', 'png', 'quality', 'batch', '图片', '压缩', '转码', '缩放', '批量'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '重新压缩' },
      { keys: ['Ctrl', 'F'], label: '选择图片' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
