const fs=require('fs'); const p='D:/myWorkspace/dataUtils/js/tools/image-base64.js'; let c=fs.readFileSync(p,'utf8');
const old = `    function setFromDataUrl(dataUrl, name, size) {
      err.textContent = ''; meta.innerHTML = '';
      var m = /^data:([^;,]+)?(?:;base64)?,(.*)$/i.exec(dataUrl || '');
      var mime = (m && m[1]) || 'application/octet-stream';
      var b64 = (m && m[2]) || '';
      addRow('MIME', mime);
      if (size) addRow('文件大小', ui.formatBytes(size));
      addRow('Base64 长度', b64.length.toLocaleString() + ' 字符');
      var approxBytes = Math.floor(b64.length * 3 / 4);
      addRow('估算大小', ui.formatBytes(approxBytes));
      preview.onload = function () {
        addRow('尺寸', preview.naturalWidth + ' × ' + preview.naturalHeight);
        if (name) addRow('来源', name);
      };
      preview.onerror = function () { err.textContent = '图片预览失败，请检查 DataURL 是否有效'; };
      preview.src = dataUrl;
      preview.style.display = 'block';
      dropLabel.textContent = name ? (name + (size ? ' (' + ui.formatBytes(size) + ')' : '')) : '图片预览';
      outputArea.value = dataUrl;
    }`;
const neu = `    function downloadDataUrl(dataUrl, name) {
      var m = /^data:([^;,]+)?(?:;base64)?,(.*)$/i.exec(dataUrl || '');
      var mime = (m && m[1]) || 'application/octet-stream';
      var b64 = (m && m[2]) || '';
      var bin = atob(b64.replace(/\\s/g, ''));
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var ext = (mime.split('/')[1] || 'bin').replace('jpeg','jpg').replace('+xml','');
      var blob = new Blob([arr], { type: mime });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name || ('image.' + ext);
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 0);
    }

    function setFromDataUrl(dataUrl, name, size) {
      err.textContent = ''; meta.innerHTML = '';
      var m = /^data:([^;,]+)?(?:;base64)?,(.*)$/i.exec(dataUrl || '');
      var mime = (m && m[1]) || 'application/octet-stream';
      var b64 = (m && m[2]) || '';
      addRow('MIME', mime);
      if (size) addRow('文件大小', ui.formatBytes(size));
      addRow('Base64 长度', b64.length.toLocaleString() + ' 字符');
      var approxBytes = Math.floor(b64.length * 3 / 4);
      addRow('估算大小', ui.formatBytes(approxBytes));
      meta.appendChild(ui.miniButton('下载图片', { icon: 'i-download', onClick: function(){ downloadDataUrl(dataUrl, name); } }));
      preview.onload = function () {
        addRow('尺寸', preview.naturalWidth + ' × ' + preview.naturalHeight);
        if (name) addRow('来源', name);
      };
      preview.onerror = function () { err.textContent = '图片预览失败，请检查 DataURL 是否有效'; };
      preview.src = dataUrl;
      preview.style.display = 'block';
      dropLabel.textContent = name ? (name + (size ? ' (' + ui.formatBytes(size) + ')' : '')) : '图片预览';
      outputArea.value = dataUrl;
    }`;
if(!c.includes(old)){ console.log('MISS'); process.exit(1); }
fs.writeFileSync(p, c.replace(old, neu)); console.log('ok');
