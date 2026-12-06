/* =========================================================
 * 工具：图片 Base64 / DataURL
 * 单张或多张图片批量转 DataURL / Base64 / CSS / HTML / JSX / Vue
 * / Markdown / JSON / SQL / XML，可先转码压缩再编码。
 * 反向支持粘贴 Base64 还原图片（含魔数识别）。
 * 所有处理在本地完成，图片不会上传。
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

  var SAMPLE = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiIGZpbGw9IiMzYjgyZjYiLz48dGV4dCB4PSI2MCIgeT0iMzUiIGZpbGw9IndoaXRlIiBmb250LXNpemU9IjE2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5FeGFtcGxlPC90ZXh0Pjwvc3ZnPg==';

  var EXT = {
    'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/gif': 'gif',
    'image/webp': 'webp', 'image/svg+xml': 'svg', 'image/bmp': 'bmp', 'image/avif': 'avif',
    'image/x-icon': 'ico', 'image/vnd.microsoft.icon': 'ico'
  };

  var TABS = [
    { key: 'dataurl', label: 'DataURL' },
    { key: 'base64', label: 'Base64' },
    { key: 'css', label: 'CSS' },
    { key: 'scss', label: 'SCSS' },
    { key: 'html', label: 'HTML' },
    { key: 'jsx', label: 'JSX' },
    { key: 'vue', label: 'Vue' },
    { key: 'markdown', label: 'Markdown' },
    { key: 'json', label: 'JSON' },
    { key: 'sql', label: 'SQL' },
    { key: 'xml', label: 'XML' }
  ];

  function mimeOf(dataUrl) {
    var m = /^data:([^;,]+)/i.exec(dataUrl || '');
    return m ? m[1].toLowerCase() : '';
  }
  function base64Of(dataUrl) {
    var index = String(dataUrl || '').indexOf(',');
    return index >= 0 ? dataUrl.slice(index + 1) : String(dataUrl || '');
  }
  function extensionOf(mime) {
    return EXT[mime] || (String(mime).split('/')[1] || 'bin').replace(/\+.*$/, '');
  }
  function byteLengthOfBase64(base64) {
    var clean = String(base64 || '').replace(/\s+/g, '');
    if (!clean) return 0;
    var padding = 0;
    if (clean.slice(-2) === '==') padding = 2;
    else if (clean.slice(-1) === '=') padding = 1;
    return Math.max(0, Math.floor(clean.length * 3 / 4) - padding);
  }
  function debase64(base64) {
    var binary = atob(String(base64 || '').replace(/\s+/g, ''));
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
  function toBase64Url(base64) {
    return String(base64).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function wrap(text, size) {
    if (!size) return text;
    var out = [];
    for (var i = 0; i < text.length; i += size) out.push(text.slice(i, i + size));
    return out.join('\n');
  }
  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 0);
  }
  function downloadText(text, name) {
    downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), name);
  }

  /* 用魔数识别真实格式，比 MIME 字段可靠 */
  function sniffMime(bytes) {
    if (!bytes || bytes.length < 12) return '';
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) return 'image/png';
    if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) return 'image/jpeg';
    if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return 'image/gif';
    if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
        bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'image/webp';
    if (bytes[0] === 0x42 && bytes[1] === 0x4D) return 'image/bmp';
    if (bytes[0] === 0x00 && bytes[1] === 0x00 && bytes[2] === 0x01 && bytes[3] === 0x00) return 'image/x-icon';
    if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
      var brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
      if (brand.indexOf('avif') >= 0 || brand.indexOf('avis') >= 0) return 'image/avif';
      if (brand.indexOf('heic') >= 0 || brand.indexOf('heix') >= 0) return 'image/heic';
    }
    return '';
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-file',
      title: '图片 Base64',
      desc: '批量图片转 DataURL / Base64，可先转码压缩，输出 11 种代码片段。',
      search: true
    }));

    var state = {
      mode: 'encode',
      files: [],
      selected: 0,
      target: 'keep',
      quality: 82,
      wrapSize: 0,
      urlSafe: false,
      decode: null
    };

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var modeSeg = ui.segmented([
      { value: 'encode', label: '图片 → Base64' },
      { value: 'decode', label: 'Base64 → 图片' }
    ], { value: 'encode', ariaLabel: '方向', onChange: function () {
      state.mode = modeSeg.value;
      syncMode();
      render();
    } });
    options.appendChild(ui.field('方向', modeSeg.root));

    var targetSel = ui.el('select', 't-select');
    [
      ['keep', '保持原格式'],
      ['image/jpeg', '转为 JPEG'],
      ['image/webp', '转为 WebP'],
      ['image/png', '转为 PNG']
    ].forEach(function (item) {
      var opt = ui.el('option', '', item[1]); opt.value = item[0];
      if (item[0] === 'image/webp' && !WEBP) opt.disabled = true;
      targetSel.appendChild(opt);
    });
    var targetField = ui.field('转码', targetSel);
    options.appendChild(targetField);

    var qualityRange = ui.el('input');
    qualityRange.type = 'range'; qualityRange.min = '30'; qualityRange.max = '100'; qualityRange.step = '1';
    qualityRange.value = String(state.quality);
    qualityRange.style.width = '92px';
    qualityRange.setAttribute('aria-label', '转码质量');
    var qualityValue = ui.el('span', 'img-range-value', String(state.quality));
    var qualityWrap = ui.el('span', 'img-range-wrap');
    qualityWrap.appendChild(qualityRange);
    qualityWrap.appendChild(qualityValue);
    var qualityField = ui.field('质量', qualityWrap);
    options.appendChild(qualityField);

    var wrapSel = ui.el('select', 't-select');
    [['0', '不换行'], ['64', '每行 64'], ['76', '每行 76']].forEach(function (item) {
      var opt = ui.el('option', '', item[1]); opt.value = item[0]; wrapSel.appendChild(opt);
    });
    var wrapField = ui.field('Base64 换行', wrapSel);
    options.appendChild(wrapField);

    var urlBox = ui.checkbox('URL-safe 变体', {});
    var urlField = urlBox.label;
    options.appendChild(urlField);

    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: loadSample }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: clearAll }));
    var copyAllBtn = ui.miniButton('复制全部', { icon: 'i-copy', onClick: copyAll });
    var exportBtn = ui.miniButton('导出全部', { icon: 'i-download', onClick: exportAll });
    actions.appendChild(copyAllBtn);
    actions.appendChild(exportBtn);
    actions.appendChild(ui.miniButton('下载图片', { icon: 'i-download', onClick: downloadImage }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-upload'));
    runBtn.appendChild(document.createTextNode('选择图片'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    /* ---------------- 左：来源 ---------------- */

    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('图片'));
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
    var dropHint = ui.el('span', 'img-drop-hint', '支持多选与批量拖入；PNG / JPEG / WebP / GIF / SVG / AVIF');
    drop.appendChild(dropTitle);
    drop.appendChild(dropHint);
    leftScroll.appendChild(drop);

    var fileList = ui.el('div', 'img-filelist');
    leftScroll.appendChild(fileList);

    var metaLine = ui.el('div', 'img-meta');
    leftScroll.appendChild(metaLine);

    var previewWrap = ui.el('div', 'img-preview');
    var preview = document.createElement('img');
    preview.alt = '图片预览';
    previewWrap.appendChild(preview);
    previewWrap.hidden = true;
    leftScroll.appendChild(previewWrap);

    var pasteWrap = ui.el('div', 'img-paste');
    var pasteLabel = ui.el('p', 't-label', '粘贴 DataURL / Base64');
    pasteWrap.appendChild(pasteLabel);
    var pasteBox = ui.textarea('data:image/png;base64,iVBORw0… 或纯 Base64', { label: 'DataURL / Base64' });
    pasteBox.spellcheck = false;
    pasteWrap.appendChild(pasteBox);
    leftScroll.appendChild(pasteWrap);

    var err = ui.el('p', 't-error');
    leftScroll.appendChild(err);
    leftBody.appendChild(leftScroll);
    left.appendChild(leftBody);

    /* ---------------- 右：输出 ---------------- */

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('输出', { actions: [ui.copyButton(function () { return currentOutput(); }, '复制当前')] }));
    var rightBody = ui.el('div', 't-col-body');
    var rightScroll = ui.el('div', 't-scroll');

    var stats = ui.el('div', 'img-stats');
    rightScroll.appendChild(stats);

    var verdict = ui.el('div', 'img-verdict');
    verdict.hidden = true;
    rightScroll.appendChild(verdict);

    var tabs = ui.el('div', 'img-tabs');
    var activeTab = 'dataurl';
    var tabButtons = {};
    TABS.forEach(function (def) {
      var btn = ui.el('button', 'img-tab', def.label);
      btn.type = 'button';
      btn.addEventListener('click', function () { setTab(def.key); });
      tabButtons[def.key] = btn;
      tabs.appendChild(btn);
    });
    rightScroll.appendChild(tabs);

    var output = ui.textarea('', { label: '输出内容' });
    output.classList.add('is-mono-big');
    output.readOnly = true;
    output.style.minHeight = '200px';
    rightScroll.appendChild(output);

    var outputNote = ui.el('p', 't-hint', '');
    rightScroll.appendChild(outputNote);

    var detailRows = ui.el('div', 't-rows');
    rightScroll.appendChild(detailRows);

    rightBody.appendChild(rightScroll);
    right.appendChild(rightBody);

    cols.appendChild(left);
    cols.appendChild(right);
    root.appendChild(cols);

    /* ---------------- 当前条目 ---------------- */

    function activeEntry() {
      if (state.mode === 'decode') return state.decode;
      return state.files[state.selected] || null;
    }

    function activeDataUrl() {
      var entry = activeEntry();
      return entry ? entry.dataUrl : '';
    }

    /* ---------------- 输出构造 ---------------- */

    function rawBase64(entry) {
      var base64 = base64Of(entry.dataUrl);
      if (state.urlSafe) base64 = toBase64Url(base64);
      return wrap(base64, state.wrapSize);
    }

    /* 把文件名转成合法 CSS 标识符；中文等非 ASCII 会被丢弃，全部丢弃时回退 image */
    function slugOf(name) {
      var base = String(name || 'image').replace(/\.[^.]+$/, '');
      var slug = base.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      return slug || 'image';
    }

    function snippetFor(entry, tab) {
      if (!entry || !entry.dataUrl) return '';
      var name = entry.name || 'image';
      var alt = name.replace(/\.[^.]+$/, '') || 'image';
      var dataUrl = entry.dataUrl;
      var base64 = rawBase64(entry);

      if (tab === 'base64') return base64;
      if (tab === 'css') return 'background-image: url("' + dataUrl + '");\nbackground-size: cover;\nbackground-position: center;';
      if (tab === 'scss') {
        var slug = slugOf(name);
        return '$image-' + slug + ': "' + dataUrl + '";\n\n.hero {\n  background-image: url($image-' + slug + ');\n}';
      }
      if (tab === 'html') return '<img src="' + dataUrl + '" alt="' + alt.replace(/"/g, '&quot;') + '" width="' + (entry.width || '') + '" height="' + (entry.height || '') + '" />';
      if (tab === 'jsx') return '<img src="' + dataUrl + '" alt="' + alt.replace(/"/g, '&quot;') + '" />';
      if (tab === 'vue') return '<img :src="dataUrl" alt="' + alt.replace(/"/g, '&quot;') + '" />';
      if (tab === 'markdown') return '![' + alt + '](' + dataUrl + ')';
      if (tab === 'json') {
        return JSON.stringify({
          name: name, mime: entry.mime, width: entry.width || 0, height: entry.height || 0,
          bytes: entry.bytes || 0, dataUrl: dataUrl
        }, null, 2);
      }
      if (tab === 'sql') {
        return 'INSERT INTO images (name, mime, size, data) VALUES (\n  ' +
          quot(name) + ', ' + quot(entry.mime) + ', ' + (entry.bytes || 0) + ',\n  ' + quot(dataUrl) + '\n);';
      }
      if (tab === 'xml') {
        return '<image name="' + attr(name) + '" mime="' + attr(entry.mime) + '" width="' + (entry.width || '') +
          '" height="' + (entry.height || '') + '">\n  ' + dataUrl + '\n</image>';
      }
      return dataUrl;
    }

    function quot(text) {
      return "'" + String(text === null || text === undefined ? '' : text).replace(/'/g, "''") + "'";
    }
    function attr(text) {
      return String(text === null || text === undefined ? '' : text)
        .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    }

    function currentOutput() {
      return snippetFor(activeEntry(), activeTab);
    }

    function noteFor(tab) {
      if (tab === 'base64') return '纯 Base64，不含 data: 前缀' + (state.wrapSize ? '，已按每行 ' + state.wrapSize + ' 字符换行' : '') + (state.urlSafe ? '，URL-safe 变体' : '');
      if (tab === 'css') return '可直接作为 background-image 使用';
      if (tab === 'scss') return 'SCSS 变量 + 使用示例';
      if (tab === 'html') return '自包含的 <img>，带 width / height 避免布局跳动';
      if (tab === 'jsx') return 'React / JSX 中直接使用';
      if (tab === 'vue') return 'Vue 模板中用 :src 绑定';
      if (tab === 'markdown') return '内联图片，适合小图标或图表';
      if (tab === 'json') return '含名称、MIME、尺寸、字节数的完整记录';
      if (tab === 'sql') return '单条 INSERT，字符串已做引号转义';
      if (tab === 'xml') return 'XML 节点，属性已转义';
      return 'DataURL 可直接放进 src / href / background-image';
    }

    function setTab(key) {
      activeTab = key;
      Object.keys(tabButtons).forEach(function (name) {
        tabButtons[name].classList.toggle('is-active', name === key);
      });
      output.value = currentOutput();
      outputNote.textContent = activeEntry() ? noteFor(key) : '';
    }

    /* ---------------- 渲染 ---------------- */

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
      detailRows.appendChild(node);
    }

    function render() {
      clearNode(stats);
      detailRows.textContent = '';
      verdict.hidden = true;
      verdict.className = 'img-verdict';

      var entry = activeEntry();

      if (!entry || !entry.dataUrl) {
        output.value = '';
        outputNote.textContent = '';
        metaLine.textContent = '';
        previewWrap.hidden = true;
        setTab(activeTab);
        renderFileList();
        return;
      }

      var base64 = base64Of(entry.dataUrl);
      var bytes = entry.bytes || byteLengthOfBase64(base64);
      var dataUrlChars = entry.dataUrl.length;
      var original = entry.originalSize || 0;

      stats.appendChild(stat('输出大小', ui.formatBytes(bytes), original && bytes < original ? 'good' : ''));
      stats.appendChild(stat('尺寸', entry.width ? entry.width + '×' + entry.height : '—'));
      stats.appendChild(stat('DataURL', (dataUrlChars / 1024).toFixed(1) + ' K 字符'));
      if (original) {
        var delta = Math.round(((bytes - original) / original) * 100);
        stats.appendChild(stat('对比原图', (delta >= 0 ? '+' : '') + delta + '%', delta <= 0 ? 'good' : 'warn'));
      }

      /* 内联适用性判断 */
      if (!original) {
        verdict.hidden = false;
        verdict.classList.add('is-info');
        verdict.textContent = '体积未知：这是粘贴的内容，没有原始文件可对比';
      } else if (dataUrlChars > 100 * 1024) {
        verdict.hidden = false;
        verdict.classList.add('is-warn');
        verdict.textContent = '超过 100 K 字符，内联会让 HTML / CSS 明显变大，建议改用独立文件配合缓存';
      } else if (dataUrlChars > 30 * 1024) {
        verdict.hidden = false;
        verdict.classList.add('is-warn');
        verdict.textContent = '体积偏大（' + Math.round(dataUrlChars / 1024) + ' K 字符），只建议用于图标或少量图片';
      } else {
        verdict.hidden = false;
        verdict.classList.add('is-ok');
        verdict.textContent = '适合内联（' + Math.round(dataUrlChars / 1024) + ' K 字符），可省去一次 HTTP 请求';
      }

      metaLine.textContent = '';
      if (entry.name) metaLine.appendChild(ui.el('span', 'img-chip', entry.name));
      if (entry.mime) metaLine.appendChild(ui.el('span', 'img-chip', entry.mime));
      if (state.target !== 'keep' && state.mode === 'encode') {
        metaLine.appendChild(ui.el('span', 'img-chip', '已转码'));
      }

      row('来源', entry.name || '粘贴内容');
      row('MIME', entry.mime || '未知');
      row('像素尺寸', entry.width ? entry.width + ' × ' + entry.height : '—');
      if (original) row('原始文件', ui.formatBytes(original));
      row('DataURL 长度', dataUrlChars.toLocaleString() + ' 字符');
      row('Base64 长度', base64.length.toLocaleString() + ' 字符');
      row('解码后大小', ui.formatBytes(bytes));
      if (state.mode === 'encode' && state.files.length > 1) {
        row('批量', '共 ' + state.files.length + ' 张，点「复制全部 / 导出全部」处理');
      }

      previewWrap.hidden = false;
      preview.src = entry.dataUrl;
      renderFileList();
      setTab(activeTab);
    }

    function renderFileList() {
      fileList.textContent = '';
      if (state.mode !== 'encode' || state.files.length <= 1) {
        fileList.hidden = true;
        return;
      }
      fileList.hidden = false;
      state.files.forEach(function (entry, index) {
        var chip = ui.el('button', 'img-file-chip' + (index === state.selected ? ' is-active' : ''));
        chip.type = 'button';
        chip.title = entry.name;
        var dot = ui.el('span', 'img-file-dot');
        dot.style.background = entry.dataUrl || '#cbd5e1';
        if (entry.dataUrl) {
          dot.style.backgroundImage = 'url("' + entry.dataUrl + '")';
          dot.style.backgroundSize = 'cover';
        }
        chip.appendChild(dot);
        var text = ui.el('span', 'img-file-name', entry.name + ' · ' + ui.formatBytes(entry.bytes || entry.originalSize || 0));
        chip.appendChild(text);
        chip.addEventListener('click', function () {
          state.selected = index;
          render();
        });
        var remove = ui.el('span', 'img-file-remove', '×');
        remove.setAttribute('role', 'button');
        remove.setAttribute('aria-label', '移除 ' + entry.name);
        remove.addEventListener('click', function (event) {
          event.stopPropagation();
          removeFile(index);
        });
        chip.appendChild(remove);
        fileList.appendChild(chip);
      });
    }

    /* ---------------- 编码 ---------------- */

    function transcode(entry) {
      if (state.target === 'keep') return Promise.resolve(entry);
      return new Promise(function (resolve) {
        var image = new Image();
        image.onload = function () {
          var canvas = document.createElement('canvas');
          canvas.width = image.naturalWidth || image.width;
          canvas.height = image.naturalHeight || image.height;
          var ctx = canvas.getContext('2d');
          if (state.target === 'image/jpeg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(image, 0, 0);
          var quality = state.target === 'image/png' ? undefined : state.quality / 100;
          var dataUrl;
          try { dataUrl = canvas.toDataURL(state.target, quality); }
          catch (e) { resolve(entry); return; }
          entry.dataUrl = dataUrl;
          entry.mime = state.target;
          entry.bytes = byteLengthOfBase64(base64Of(dataUrl));
          resolve(entry);
        };
        image.onerror = function () { resolve(entry); };
        image.src = entry.dataUrl;
      });
    }

    function readFile(file) {
      return new Promise(function (resolve) {
        var reader = new FileReader();
        reader.onload = function () {
          var dataUrl = String(reader.result || '');
          var entry = {
            file: file,
            name: file.name,
            mime: file.type || mimeOf(dataUrl),
            originalSize: file.size,
            bytes: file.size,
            dataUrl: dataUrl,
            width: 0,
            height: 0
          };
          var probe = new Image();
          probe.onload = function () {
            entry.width = probe.naturalWidth || 0;
            entry.height = probe.naturalHeight || 0;
            transcode(entry).then(resolve);
          };
          probe.onerror = function () { transcode(entry).then(resolve); };
          probe.src = dataUrl;
        };
        reader.onerror = function () {
          resolve({ file: file, name: file.name, mime: file.type, dataUrl: '', originalSize: file.size, bytes: 0, width: 0, height: 0 });
        };
        reader.readAsDataURL(file);
      });
    }

    function addFiles(list) {
      var files = Array.prototype.slice.call(list || []).filter(function (file) {
        return file && (/^image\//i.test(file.type) || /\.(png|jpe?g|gif|webp|svg|bmp|avif|ico)$/i.test(file.name));
      });
      if (!files.length) {
        err.textContent = '请选择图片文件';
        return;
      }
      err.textContent = '';
      dropTitle.textContent = '正在读取 ' + files.length + ' 张图片…';

      Promise.all(files.map(readFile)).then(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.dataUrl) return;
          state.files.push(entry);
        });
        state.selected = Math.max(0, state.files.length - entries.length);
        dropTitle.textContent = '已载入 ' + state.files.length + ' 张图片';
        render();
      });
    }

    function removeFile(index) {
      state.files.splice(index, 1);
      if (state.selected >= state.files.length) state.selected = Math.max(0, state.files.length - 1);
      if (!state.files.length) {
        dropTitle.textContent = '点击选择图片，或拖拽到此处';
      }
      render();
    }

    function clearAll() {
      state.files = [];
      state.selected = 0;
      state.decode = null;
      fileInput.value = '';
      pasteBox.value = '';
      preview.removeAttribute('src');
      previewWrap.hidden = true;
      err.textContent = '';
      dropTitle.textContent = '点击选择图片，或拖拽到此处';
      dropHint.textContent = '支持多选与批量拖入；PNG / JPEG / WebP / GIF / SVG / AVIF';
      render();
    }

    /* ---------------- 批量 ---------------- */

    function copyAll() {
      if (state.mode !== 'encode' || !state.files.length) {
        var single = currentOutput();
        if (!single) { ui.toast('还没有内容'); return; }
        ui.copyText(single).then(function (ok) { ui.toast(ok ? '已复制' : '复制失败'); });
        return;
      }
      var text = state.files.map(function (entry) {
        var body = snippetFor(entry, activeTab);
        if (activeTab === 'base64' || activeTab === 'dataurl') {
          return '/* ' + entry.name + ' */\n' + body;
        }
        return '/* ' + entry.name + ' */\n' + body;
      }).join('\n\n');
      ui.copyText(text).then(function (ok) {
        ui.toast(ok ? '已复制 ' + state.files.length + ' 张' : '复制失败');
      });
    }

    function exportAll() {
      if (state.mode !== 'encode' || !state.files.length) {
        var single = currentOutput();
        if (!single) { ui.toast('还没有内容'); return; }
        downloadText(single, 'image-' + activeTab + '.txt');
        return;
      }
      var text = state.files.map(function (entry) {
        return '/* ' + entry.name + ' */\n' + snippetFor(entry, activeTab);
      }).join('\n\n');
      downloadText(text, 'images-' + activeTab + '-x' + state.files.length + '.txt');
    }

    /* ---------------- 解码 ---------------- */

    function decodeFromText(raw, name) {
      err.textContent = '';
      var text = String(raw || '').trim();
      if (!text) return;

      if (!/^data:image\//i.test(text)) {
        if (!/^[A-Za-z0-9+/=_\-\s]+$/.test(text) || text.length < 24) {
          err.textContent = '不是有效的 DataURL 或 Base64';
          return;
        }
        /* 用魔数猜真实格式，而不是一律当成 PNG */
        var bytes;
        try {
          var normalized = text.replace(/-/g, '+').replace(/_/g, '/');
          bytes = debase64(normalized);
        } catch (e) {
          err.textContent = 'Base64 含非法字符，无法解码';
          return;
        }
        var guessed = sniffMime(bytes) || 'image/png';
        text = 'data:' + guessed + ';base64,' + text.replace(/\s+/g, '');
        err.textContent = '未带 data: 前缀，已按魔数识别为 ' + guessed;
      }

      var mime = mimeOf(text);
      var base64 = base64Of(text);
      var byteLength = byteLengthOfBase64(base64);
      var headBytes;
      try { headBytes = debase64(base64).subarray(0, 16); } catch (e) { headBytes = null; }

      var entry = {
        dataUrl: text,
        name: name || '粘贴内容',
        mime: mime,
        width: 0,
        height: 0,
        bytes: byteLength,
        originalSize: 0,
        sniffed: headBytes ? sniffMime(headBytes) : ''
      };

      preview.onload = function () {
        entry.width = preview.naturalWidth || 0;
        entry.height = preview.naturalHeight || 0;
        state.decode = entry;
        if (entry.sniffed && entry.sniffed !== entry.mime) {
          err.textContent = '声明的 MIME 是 ' + entry.mime + '，实际魔数是 ' + entry.sniffed + '（已按实际格式显示）';
        }
        render();
      };
      preview.onerror = function () {
        state.decode = entry;
        err.textContent = '图片解码失败，请检查 Base64 是否完整';
        render();
      };
      state.decode = entry;
      preview.src = text;
      render();
    }

    function downloadImage() {
      var entry = activeEntry();
      if (!entry || !entry.dataUrl) { ui.toast('请先选择或粘贴图片'); return; }
      var base64 = base64Of(entry.dataUrl);
      var bytes;
      try { bytes = debase64(base64); } catch (e) { ui.toast('Base64 无效，无法下载'); return; }
      var name = (entry.name || 'image').replace(/\.[^.]+$/, '') + '.' + extensionOf(entry.mime);
      downloadBlob(new Blob([bytes], { type: entry.mime || 'application/octet-stream' }), name);
    }

    function loadSample() {
      state.mode = 'decode';
      modeSeg.value = 'decode';
      syncMode();
      pasteBox.value = SAMPLE;
      decodeFromText(SAMPLE, '示例 SVG');
    }

    function syncMode() {
      var encode = state.mode === 'encode';
      drop.hidden = !encode;
      pasteWrap.hidden = encode;
      pasteLabel.hidden = encode;
      targetField.hidden = !encode;
      qualityField.hidden = !encode || state.target === 'keep' || state.target === 'image/png';
      wrapField.hidden = !encode;
      urlField.hidden = !encode;
      copyAllBtn.hidden = !encode;
      exportBtn.hidden = !encode;
      renderFileList();
    }

    /* ---------------- 事件 ---------------- */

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

    targetSel.addEventListener('change', function () {
      state.target = targetSel.value;
      syncMode();
      /* 重新编码现有文件 */
      if (!state.files.length) return;
      Promise.all(state.files.map(function (entry) {
        /* 每次转码都从原图重来，避免二次压缩 */
        return readFile(entry.file);
      })).then(function (entries) {
        state.files = entries;
        render();
      });
    });

    qualityRange.addEventListener('input', function () {
      qualityValue.textContent = qualityRange.value;
    });
    qualityRange.addEventListener('change', function () {
      state.quality = Number(qualityRange.value);
      if (!state.files.length) return;
      Promise.all(state.files.map(function (entry) { return readFile(entry.file); })).then(function (entries) {
        state.files = entries;
        render();
      });
    });

    wrapSel.addEventListener('change', function () {
      state.wrapSize = Number(wrapSel.value) || 0;
      setTab(activeTab);
    });
    urlBox.input.addEventListener('change', function () {
      state.urlSafe = urlBox.input.checked;
      setTab(activeTab);
    });

    pasteBox.addEventListener('input', ui.debounce(function () {
      var text = pasteBox.value.trim();
      if (!text) return;
      decodeFromText(text, '粘贴内容');
    }, 260));

    syncMode();
    setTab('dataurl');
    render();

    return {
      root: root,
      run: function () { if (state.mode === 'encode') fileInput.click(); else pasteBox.focus(); },
      focus: function () { (state.mode === 'encode' ? fileInput : pasteBox).focus(); },
      find: function () {
        if (state.mode === 'encode') { fileInput.click(); return true; }
        pasteBox.focus();
        pasteBox.select();
        return true;
      }
    };
  }

  var instance = null;
  TB.register({
    id: 'image-base64',
    group: '图像 / 颜色',
    title: '图片 Base64',
    desc: '批量图片转 DataURL / Base64，可先转码压缩，输出 11 种代码片段，也支持反向还原',
    icon: 'i-file',
    keywords: ['image', 'base64', 'dataurl', 'css', 'scss', 'jsx', 'vue', 'markdown', 'sql', '批量', '转码', '图片', '内联'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '选择图片' },
      { keys: ['Ctrl', 'F'], label: '查找' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
