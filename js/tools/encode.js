/* =========================================================
 * 工具：Base64 / URL 编解码
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var ui = TB.ui;
  var B = window.Bytes;

  function build() {
    var state = {
      mode: 'base64-encode',
      urlSafe: false,
      form: false,
      marked: false
    };

    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-code',
      title: 'Base64 / URL 编解码',
      desc: 'UTF-8 安全的 Base64 与 URL 百分号编码，支持 URL-safe、表单编码与 [[原样]] 分段标记。',
      search: true
    }));

    /* ---------------- 工具栏：左侧选项、右侧模式按钮 ---------------- */

    var toolbar = ui.el('div', 't-toolbar is-split-end');
    var options = ui.el('div', 't-options');

    var urlSafeBox = ui.checkbox('URL-safe（-_ 且去填充）', { checked: false });
    var formBox = ui.checkbox('表单编码（空格转 +）', { checked: false });
    var markedBox = ui.checkbox('分段标记 [[原样]] 不处理', { checked: false });
    options.appendChild(urlSafeBox.label);
    options.appendChild(formBox.label);
    options.appendChild(markedBox.label);
    toolbar.appendChild(options);

    var modeSeg = ui.segmented([
      { value: 'base64-encode', label: 'Base64 编码', title: '把文本编码为 Base64' },
      { value: 'base64-decode', label: 'Base64 解码', title: '把 Base64 还原为文本' },
      { value: 'url-encode', label: 'URL 编码', title: '百分号编码' },
      { value: 'url-decode', label: 'URL 解码', title: '还原百分号编码' }
    ], {
      value: 'base64-encode',
      ariaLabel: '转换模式',
      onChange: function (value) {
        state.mode = value;
        syncControls();
      }
    });

    var end = ui.el('div', 't-end');

    var searchBtn = ui.miniButton('查找', {
      icon: 'i-search',
      title: '在输入 / 结果中查找替换 (Ctrl+F)',
      onClick: function () { TB.find(); }
    });

    var swapBtn = ui.el('button', 'btn btn-ghost btn-sm');
    swapBtn.type = 'button';
    swapBtn.appendChild(ui.icon('i-replace'));
    swapBtn.appendChild(document.createTextNode('交换'));
    swapBtn.title = '把结果放回输入，并切换方向';

    var sampleBtn = ui.el('button', 'btn btn-ghost btn-sm');
    sampleBtn.type = 'button';
    sampleBtn.textContent = '示例';

    end.appendChild(searchBtn);
    end.appendChild(swapBtn);
    end.appendChild(sampleBtn);
    end.appendChild(modeSeg.node);
    toolbar.appendChild(end);
    root.appendChild(toolbar);

    /* ---------------- 双栏 ---------------- */

    var cols = ui.el('div', 't-cols');

    /* 输入 */
    var inputCol = ui.el('section', 't-col');
    var inputArea = ui.textarea('在此输入要转换的文本…', { label: '输入内容' });
    inputArea.classList.add('is-mono-big');

    var clearBtn = ui.miniButton('清空', {
      icon: 'i-trash',
      danger: true,
      onClick: function () {
        inputArea.value = '';
        convert();
        inputArea.focus();
      }
    });

    var pasteBtn = ui.miniButton('粘贴', {
      icon: 'i-upload',
      onClick: function () {
        if (!navigator.clipboard || !navigator.clipboard.readText) {
          ui.toast('当前浏览器不允许读取剪贴板，请手动粘贴');
          return;
        }
        navigator.clipboard.readText().then(function (text) {
          inputArea.value = text;
          convert();
        }, function () {
          ui.toast('读取剪贴板失败');
        });
      }
    });

    inputCol.appendChild(ui.colHead('输入', { badge: '0 字符', actions: [pasteBtn, clearBtn] }));
    var inputBadge = inputCol.querySelector('.badge');
    var inputBody = ui.el('div', 't-col-body');
    inputBody.appendChild(inputArea);
    var inputMeta = ui.el('div', 't-stats');
    inputBody.appendChild(inputMeta);
    inputBody.appendChild(ui.note('纯本地转换。勾选「分段标记」后，[[ ... ]] 内的内容原样保留、其余部分照常编码；标记会保留在结果里，反向解码时同样生效。', null, 'i-lock'));
    inputCol.appendChild(inputBody);

    /* 输出 */
    var outputCol = ui.el('section', 't-col');
    var outputArea = ui.textarea('转换结果…', { readonly: true, label: '输出结果' });
    outputArea.classList.add('is-mono-big');
    var errorBox = ui.el('p', 't-error');
    var outputNote = ui.el('div', 't-note');
    outputNote.hidden = true;

    var copyBtn = ui.copyButton(function () { return outputArea.value; }, '复制结果');
    outputCol.appendChild(ui.colHead('输出', { actions: [copyBtn] }));
    var outputBody = ui.el('div', 't-col-body');
    outputBody.appendChild(outputArea);
    outputBody.appendChild(outputNote);
    outputBody.appendChild(errorBox);
    var outputMeta = ui.el('div', 't-stats');
    outputBody.appendChild(outputMeta);
    outputCol.appendChild(outputBody);

    cols.appendChild(inputCol);
    cols.appendChild(outputCol);
    root.appendChild(cols);

    /* ---------------- 查找 ---------------- */

    var finder = null;

    function ensureFinder() {
      if (finder) return finder;

      finder = window.Finder.attach(root, {
        label: 'Base64 / URL 查找',
        scope: '输入 + 结果',
        targets: [inputArea, outputArea],
        onClose: function () {
          /* 替换后重新转换，保持结果与模式一致 */
          convert();
        }
      });
      return finder;
    }

    /* ---------------- 逻辑 ---------------- */

    function base64Encode(text) {
      var bytes = B.utf8Encode(text);
      return state.urlSafe ? B.bytesToBase64Url(bytes) : B.bytesToBase64(bytes);
    }

    function base64Decode(text) {
      var bytes = B.base64ToBytes(text);
      if (!bytes.length) return { text: '', bytes: bytes };

      if (B.isValidUtf8(bytes)) {
        return { text: B.utf8Decode(bytes), bytes: bytes };
      }

      return {
        text: B.bytesToHex(bytes),
        bytes: bytes,
        note: '解码结果不是有效的 UTF-8 文本，已按十六进制显示（共 ' + bytes.length + ' 字节）'
      };
    }

    function urlEncode(text) {
      var result = encodeURIComponent(text);
      return state.form ? result.replace(/%20/g, '+') : result;
    }

    function urlDecode(text) {
      var source = state.form ? text.replace(/\+/g, ' ') : text;
      try {
        return decodeURIComponent(source);
      } catch (err) {
        throw new Error('非法的百分号编码：请检查 % 后面是否为两位十六进制数');
      }
    }

    /* 分段标记：[[ 原样内容 ]] 不参与编码，标记本身保留在结果中，反向解码时同样识别。 */
    function splitSegments(text) {
      var segments = [];
      var re = /\[\[([\s\S]*?)\]\]/g;
      var last = 0;
      var match;
      while ((match = re.exec(text)) !== null) {
        if (match.index > last) segments.push({ raw: false, text: text.slice(last, match.index) });
        segments.push({ raw: true, text: match[1] });
        last = re.lastIndex;
      }
      if (last < text.length) segments.push({ raw: false, text: text.slice(last) });
      return segments;
    }

    function stripMarkers(text) {
      return text.replace(/\[\[|\]\]/g, '');
    }

    function mapSegments(text, fn) {
      if (!state.marked) return fn(text);
      return splitSegments(text).map(function (seg) {
        return seg.raw ? '[[' + seg.text + ']]' : fn(seg.text);
      }).join('');
    }

    function decodeSegments(text, fn) {
      if (!state.marked) return fn(text);
      var notes = [];
      var result = splitSegments(text).map(function (seg) {
        if (seg.raw) return seg.text;
        var decoded = fn(seg.text);
        if (decoded.note) notes.push(decoded.note);
        return decoded.text;
      }).join('');
      return { text: result, note: notes.join('；') };
    }

    function convert() {
      var source = inputArea.value;
      var result = '';
      var bytes = 0;
      var note = '';

      outputArea.classList.remove('is-invalid');
      errorBox.textContent = '';
      outputNote.hidden = true;

      if (!source) {
        outputArea.value = '';
        updateMeta(0);
        return;
      }

      try {
        if (state.mode === 'base64-encode') {
          result = mapSegments(source, base64Encode);
          bytes = B.utf8Encode(state.marked ? stripMarkers(source) : source).length;
        } else if (state.mode === 'base64-decode') {
          var decoded = decodeSegments(source.trim(), base64Decode);
          result = decoded.text;
          bytes = B.utf8Encode(stripMarkers(result)).length;
          note = decoded.note || '';
        } else if (state.mode === 'url-encode') {
          result = mapSegments(source, urlEncode);
          bytes = B.utf8Encode(state.marked ? stripMarkers(source) : source).length;
        } else {
          result = state.marked
            ? splitSegments(source).map(function (seg) { return seg.raw ? seg.text : urlDecode(seg.text); }).join('')
            : urlDecode(source);
          bytes = B.utf8Encode(stripMarkers(result)).length;
        }

        outputArea.value = result;
        updateMeta(bytes);

        if (note) {
          outputNote.textContent = '';
          outputNote.className = 't-note is-warn';
          outputNote.appendChild(ui.icon('i-alert'));
          outputNote.appendChild(ui.el('span', '', note));
          outputNote.hidden = false;
        }
      } catch (err) {
        outputArea.value = '';
        outputArea.classList.add('is-invalid');
        errorBox.textContent = err && err.message ? err.message : '转换失败';
        updateMeta(0);
      }
    }

    function updateMeta(byteCount) {
      inputMeta.textContent = '';
      inputMeta.appendChild(ui.el('span', 't-stat', '输入 ' + inputArea.value.length + ' 字符 / ' + B.utf8Encode(inputArea.value).length + ' 字节'));
      if (inputBadge) inputBadge.textContent = inputArea.value.length + ' 字符';

      outputMeta.textContent = '';
      outputMeta.appendChild(ui.el('span', 't-stat', '输出 ' + outputArea.value.length + ' 字符 / ' + (byteCount || 0) + ' 字节'));
    }

    function syncControls() {
      state.mode = modeSeg.value;
      var isBase64 = state.mode.indexOf('base64') === 0;

      urlSafeBox.label.hidden = !isBase64;
      formBox.label.hidden = isBase64;

      state.urlSafe = urlSafeBox.input.checked;
      state.form = formBox.input.checked;
      state.marked = markedBox.input.checked;

      convert();
    }

    urlSafeBox.input.addEventListener('change', syncControls);
    formBox.input.addEventListener('change', syncControls);
    markedBox.input.addEventListener('change', syncControls);

    inputArea.addEventListener('input', ui.debounce(convert, 120));

    swapBtn.addEventListener('click', function () {
      if (!outputArea.value) return;

      inputArea.value = outputArea.value;

      modeSeg.set(state.mode === 'base64-encode' ? 'base64-decode'
        : state.mode === 'base64-decode' ? 'base64-encode'
          : state.mode === 'url-encode' ? 'url-decode' : 'url-encode', true);

      syncControls();
    });

    sampleBtn.addEventListener('click', function () {
      inputArea.value = state.mode === 'base64-decode' ? '5L2g5aW977yM5LiW55WM' : '你好，世界 Hello';
      convert();
    });

    /* 首屏 */
    inputArea.value = '你好，世界 Hello';
    syncControls();

    return {
      root: root,
      convert: convert,
      focus: function () { inputArea.focus(); },
      find: function (options) {
        return ensureFinder().show(options && options.replace);
      }
    };
  }

  var instance = null;

  TB.register({
    id: 'encode',
    group: '编码转换',
    title: 'Base64 / URL',
    desc: 'UTF-8 安全的 Base64、URL-safe 与 URL 百分号编码',
    icon: 'i-code',
    keywords: ['base64', 'url', 'encode', 'decode', 'urlsafe', '标记', '原样'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '立即转换' },
      { keys: ['Ctrl', 'F'], label: '查找替换' }
    ],
    run: function () {
      if (instance) instance.convert();
    },
    find: function (options) {
      if (instance) return instance.find(options);
      return false;
    },
    mount: function (host) {
      instance = build();
      host.appendChild(instance.root);
    }
  });
})();
