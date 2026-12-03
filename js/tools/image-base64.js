/* =========================================================
 * 工具：图片 Base64 / DataURL
 * 本地图片转 DataURL/Base64，Base64 粘贴预览。数据不上传。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-file', title: '图片 Base64', desc: '本地图片转 DataURL/Base64，或粘贴 DataURL 预览图片。支持尺寸、MIME、大小统计。文件仅在浏览器本地读取，不上传。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    toolbar.appendChild(ui.el('div', 't-options'));
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () { inputArea.value='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iNjAiIGZpbGw9IiMzYjgyZjYiLz48dGV4dCB4PSI2MCIgeT0iMzUiIGZpbGw9IndoaXRlIiBmb250LXNpemU9IjE2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5FeGFtcGxlPC90ZXh0Pjwvc3ZnPg=='; renderFromInput(); } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { clearAll(); } }));
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('图片/输入', { actions: [ui.miniButton('选择图片', { icon: 'i-file', onClick: function () { fileInput.click(); } })] }));
    var leftBody = ui.el('div', 't-col-body');
    var fileInput = document.createElement('input'); fileInput.type = 'file'; fileInput.accept = 'image/*'; fileInput.hidden = true;
    var drop = ui.el('div', 't-note');
    drop.style.cssText = 'cursor:pointer;min-height:120px;flex-direction:column;justify-content:center;text-align:center;';
    drop.tabIndex = 0; drop.setAttribute('role', 'button');
    drop.appendChild(ui.icon('i-file'));
    var dropLabel = ui.el('span', '', '点击选择图片，或拖拽图片到此处');
    drop.appendChild(dropLabel);
    drop.appendChild(ui.el('span', 't-hint', '本地读取，不上传'));
    var preview = document.createElement('img');
    preview.alt = '图片预览';
    preview.style.cssText = 'max-width:100%;max-height:260px;border-radius:var(--radius-sm);border:1px solid var(--border);display:none;';
    var inputArea = ui.textarea('也可粘贴 data:image/...;base64,... 或纯 Base64', { label: 'DataURL/Base64' });
    inputArea.setAttribute('aria-label','DataURL/Base64');
    inputArea.style.minHeight = '120px'; inputArea.style.flex = 'none';
    leftBody.appendChild(fileInput); leftBody.appendChild(drop); leftBody.appendChild(preview); leftBody.appendChild(inputArea);
    var err = ui.el('p', 't-error'); leftBody.appendChild(err);
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('输出', { actions: [ui.copyButton(function () { return outputArea.value; }, '复制 DataURL'), ui.copyButton(function () { return baseOnly(); }, '复制纯Base64')] }));
    var rightBody = ui.el('div', 't-col-body');
    var outputArea = ui.textarea('', { readonly: true, label: '输出' });
    outputArea.classList.add('is-mono-big');
    rightBody.appendChild(outputArea);
    var meta = ui.el('div', 't-stats'); rightBody.appendChild(meta);
    var rows = ui.el('div', 't-rows'); rightBody.appendChild(rows);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right); root.appendChild(cols);

    function baseOnly() {
      var v = outputArea.value || '';
      var i = v.indexOf(',');
      return i >= 0 ? v.slice(i + 1) : v;
    }
    function clearAll() {
      fileInput.value = ''; preview.removeAttribute('src'); preview.style.display = 'none';
      dropLabel.textContent = '点击选择图片，或拖拽图片到此处';
      inputArea.value = ''; outputArea.value = ''; err.textContent = ''; meta.textContent = ''; rows.textContent = '';
    }
    function addRow(k, v) { var r = ui.el('div','t-row'); r.appendChild(ui.el('div','t-row-key',k)); r.appendChild(ui.el('div','t-row-val',String(v))); rows.appendChild(r); }
    function downloadDataUrl(dataUrl, name) {
      var m = /^data:([^;,]+)?(?:;base64)?,(.*)$/i.exec(dataUrl || '');
      var mime = (m && m[1]) || 'application/octet-stream';
      var b64 = (m && m[2]) || '';
      var bin = atob(b64.replace(/\s/g, ''));
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var ext = (mime.split('/')[1] || 'bin').replace('jpeg','jpg').replace('+xml','');
      var blob = new Blob([arr], { type: mime });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name || ('image.' + ext);
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 0);
    }
    function setFromDataUrl(dataUrl, name, size) {
      err.textContent = ''; meta.textContent = ''; rows.textContent = '';
      preview.onload = function () {
        meta.textContent = '';
        meta.appendChild(ui.el('span','t-stat', preview.naturalWidth + '×' + preview.naturalHeight));
        meta.appendChild(ui.el('span','t-stat', 'DataURL ' + dataUrl.length + ' 字符'));
        var mime = (dataUrl.match(/^data:([^;,]+)/i)||[])[1] || '未知';
        addRow('MIME', mime);
        addRow('尺寸', preview.naturalWidth + ' × ' + preview.naturalHeight);
        if (size) addRow('文件大小', ui.formatBytes(size));
        addRow('Base64 长度', baseOnly().length.toLocaleString());
        if (name) addRow('来源', name);
        meta.appendChild(ui.miniButton('下载图片', { icon: 'i-download', onClick: function(){ downloadDataUrl(dataUrl, name); } }));
      };
      preview.onerror = function () { err.textContent = '图片预览失败，请检查 DataURL 是否有效'; };
      preview.src = dataUrl;
      preview.style.display = 'block';
      dropLabel.textContent = name ? (name + (size ? ' (' + ui.formatBytes(size) + ')' : '')) : '图片预览';
      outputArea.value = dataUrl;
    }
    function handleFile(file) {
      if (!file) return;
      if (!/^image\//i.test(file.type)) { err.textContent = '请选择图片文件'; return; }
      var reader = new FileReader();
      reader.onload = function () { setFromDataUrl(String(reader.result || ''), file.name, file.size); };
      reader.onerror = function () { err.textContent = '读取文件失败'; };
      reader.readAsDataURL(file);
    }
    function handleText() {
      var raw = inputArea.value.trim();
      if (!raw) return;
      if (/^data:image\//i.test(raw)) { setFromDataUrl(raw, 'DataURL', null); return; }
      if (/^[A-Za-z0-9+/=\s]+$/.test(raw) && raw.length > 16) {
        setFromDataUrl('data:image/png;base64,' + raw.replace(/\s+/g, ''), 'Base64 (假定 PNG)', null);
        return;
      }
      err.textContent = '未识别为图片 DataURL/Base64';
    }

    fileInput.addEventListener('change', function () { handleFile(fileInput.files && fileInput.files[0]); });
    drop.addEventListener('click', function () { fileInput.click(); });
    drop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } });
    drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.style.borderColor = 'var(--accent)'; });
    drop.addEventListener('dragleave', function () { drop.style.borderColor = ''; });
    drop.addEventListener('drop', function (e) { e.preventDefault(); drop.style.borderColor = ''; handleFile(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]); });
    inputArea.addEventListener('input', ui.debounce(handleText, 200));

    return { root: root, focus: function () { inputArea.focus(); }, find: function () { inputArea.focus(); return true; } };
  }

  var instance = null;
  TB.register({
    id: 'image-base64',
    group: '前端工具',
    title: '图片 Base64',
    desc: '本地图片转 DataURL/Base64，支持预览；不上传',
    icon: 'i-file',
    keywords: ['image', 'base64', 'dataurl', '图片'],
    shortcuts: [{ keys: ['Ctrl', 'F'], label: '查找' }],
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();