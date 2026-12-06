/* =========================================================
 * 工具：文本编码转换
 * UTF-8 / GBK / UTF-16LE / Latin-1 与 Hex / Base64 互转，
 * 并提供常见乱码（UTF-8 被当作 GBK / Latin-1）的还原。纯本地。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var ENCODINGS = [
    { value: 'utf-8', label: 'UTF-8' },
    { value: 'gbk', label: 'GBK / GB2312' },
    { value: 'utf-16le', label: 'UTF-16LE' },
    { value: 'latin1', label: 'Latin-1' }
  ];

  var REPRESENTATIONS = [
    { value: 'hex', label: 'Hex' },
    { value: 'base64', label: 'Base64' },
    { value: 'latin1', label: 'Latin-1 原始' },
    { value: 'unicode', label: 'Unicode 转义' }
  ];

  var gbkSupported = (function () {
    try { new TextDecoder('gbk'); return true; } catch (e) { return false; }
  })();
  var gbkMap = null;

  function buildGbkMap() {
    if (gbkMap) return gbkMap;
    var map = Object.create(null);
    if (!gbkSupported) return map;
    var decoder = new TextDecoder('gbk', { fatal: false });
    for (var lead = 0x81; lead <= 0xfe; lead++) {
      for (var trail = 0x40; trail <= 0xfe; trail++) {
        if (trail === 0x7f) continue;
        var text = decoder.decode(new Uint8Array([lead, trail]));
        if (text.length === 1 && text !== '\uFFFD' && !map[text]) {
          map[text] = [lead, trail];
        }
      }
    }
    map['\u20AC'] = [0x80];
    gbkMap = map;
    return map;
  }

  function encodeGbk(text) {
    var map = buildGbkMap();
    var bytes = [];
    var missing = [];
    var chars = Array.from ? Array.from(text) : text.split('');
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var code = ch.codePointAt(0);
      if (code <= 0x7f) { bytes.push(code); continue; }
      var pair = map[ch];
      if (pair) { bytes.push(pair[0], pair[1]); }
      else { bytes.push(0x3f); missing.push(ch); }
    }
    return { bytes: new Uint8Array(bytes), missing: missing };
  }

  function encodeText(text, encoding) {
    if (encoding === 'utf-8') return { bytes: new TextEncoder().encode(text), missing: [] };
    if (encoding === 'gbk') {
      if (!gbkSupported) throw new Error('当前浏览器不支持 GBK 编码 / 解码');
      return encodeGbk(text);
    }
    if (encoding === 'utf-16le') {
      var bytes = new Uint8Array(text.length * 2);
      for (var i = 0; i < text.length; i++) {
        var code = text.charCodeAt(i);
        bytes[i * 2] = code & 0xff;
        bytes[i * 2 + 1] = code >> 8;
      }
      return { bytes: bytes, missing: [] };
    }
    if (encoding === 'latin1') {
      var out = new Uint8Array(text.length);
      var missing = [];
      for (var j = 0; j < text.length; j++) {
        var value = text.charCodeAt(j);
        if (value > 0xff) missing.push(text.charAt(j));
        out[j] = value & 0xff;
      }
      return { bytes: out, missing: missing };
    }
    throw new Error('未知编码：' + encoding);
  }

  function countReplacement(text) {
    var count = 0;
    for (var i = 0; i < text.length; i++) if (text.charCodeAt(i) === 0xfffd) count++;
    return count;
  }

  function decodeBytes(bytes, encoding) {
    if (encoding === 'utf-8') {
      var text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
      return { text: text, replacements: countReplacement(text) };
    }
    if (encoding === 'gbk') {
      if (!gbkSupported) throw new Error('当前浏览器不支持 GBK 编码 / 解码');
      var gbkText = new TextDecoder('gbk', { fatal: false }).decode(bytes);
      return { text: gbkText, replacements: countReplacement(gbkText) };
    }
    if (encoding === 'utf-16le') {
      if (bytes.length % 2 !== 0) {
        bytes = bytes.slice(0, bytes.length - 1);
      }
      var chars = [];
      for (var i = 0; i + 1 < bytes.length; i += 2) {
        chars.push(String.fromCharCode(bytes[i] | (bytes[i + 1] << 8)));
      }
      return { text: chars.join(''), replacements: 0 };
    }
    if (encoding === 'latin1') {
      var latin = '';
      for (var j = 0; j < bytes.length; j++) latin += String.fromCharCode(bytes[j]);
      return { text: latin, replacements: 0 };
    }
    throw new Error('未知编码：' + encoding);
  }

  function bytesToHex(bytes) {
    var out = [];
    for (var i = 0; i < bytes.length; i++) out.push(('0' + bytes[i].toString(16)).slice(-2).toUpperCase());
    return out.join(' ');
  }

  function hexToBytes(text) {
    var clean = String(text).replace(/0x/gi, '').replace(/[\s,;:_-]+/g, '');
    if (!clean) return new Uint8Array(0);
    if (!/^[0-9a-fA-F]+$/.test(clean)) throw new Error('Hex 中包含非十六进制字符');
    if (clean.length % 2 !== 0) throw new Error('Hex 长度必须为偶数');
    var bytes = new Uint8Array(clean.length / 2);
    for (var i = 0; i < bytes.length; i++) bytes[i] = parseInt(clean.substr(i * 2, 2), 16);
    return bytes;
  }

  function bytesToBase64(bytes) {
    var binary = '';
    for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }

  function base64ToBytes(text) {
    var clean = String(text).replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    if (!clean) return new Uint8Array(0);
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean)) throw new Error('Base64 包含非法字符');
    while (clean.length % 4) clean += '=';
    var binary = atob(clean);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function bytesToLatin1(bytes) {
    var out = '';
    for (var i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
    return out;
  }

  function latin1ToBytes(text) {
    var bytes = new Uint8Array(text.length);
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      if (code > 0xff) throw new Error('文本包含非 Latin-1 字符，无法按原始字节读取');
      bytes[i] = code;
    }
    return bytes;
  }

  /* Windows-1252 与 Latin-1 的差别集中在 0x80–0x9F，乱码里常见的 Œ / – / “ 等字符都在这里 */
  var CP1252_SPECIAL = {
    '\u20AC': 0x80, '\u201A': 0x82, '\u0192': 0x83, '\u201E': 0x84, '\u2026': 0x85,
    '\u2020': 0x86, '\u2021': 0x87, '\u02C6': 0x88, '\u2030': 0x89, '\u0160': 0x8A,
    '\u2039': 0x8B, '\u0152': 0x8C, '\u017D': 0x8E, '\u2018': 0x91, '\u2019': 0x92,
    '\u201C': 0x93, '\u201D': 0x94, '\u2022': 0x95, '\u2013': 0x96, '\u2014': 0x97,
    '\u02DC': 0x98, '\u2122': 0x99, '\u0161': 0x9A, '\u203A': 0x9B, '\u0153': 0x9C,
    '\u017E': 0x9E, '\u0178': 0x9F
  };

  function cp1252ToBytes(text) {
    var bytes = new Uint8Array(text.length);
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      var code = text.charCodeAt(i);
      if (code <= 0xff) bytes[i] = code;
      else if (CP1252_SPECIAL[ch] !== undefined) bytes[i] = CP1252_SPECIAL[ch];
      else throw new Error('文本包含无法按单字节读取的字符');
    }
    return bytes;
  }

  function textToUnicodeEscape(text) {
    var out = '';
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      out += '\\u' + ('0000' + code.toString(16)).slice(-4);
    }
    return out;
  }

  function bytesToUnicodeEscape(bytes) {
    return textToUnicodeEscape(new TextDecoder('utf-8', { fatal: false }).decode(bytes));
  }

  function unicodeEscapeToText(text) {
    return String(text).replace(/\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})|\\x([0-9a-fA-F]{2})|\\n|\\r|\\t/g, function (all, brace, four, two) {
      if (brace) return String.fromCodePoint(parseInt(brace, 16));
      if (four) return String.fromCharCode(parseInt(four, 16));
      if (two) return String.fromCharCode(parseInt(two, 16));
      if (all === '\\n') return '\n';
      if (all === '\\r') return '\r';
      return '\t';
    });
  }

  function bytesFromRepresentation(text, representation) {
    if (representation === 'hex') return hexToBytes(text);
    if (representation === 'base64') return base64ToBytes(text);
    if (representation === 'latin1') return latin1ToBytes(text);
    if (representation === 'unicode') return new TextEncoder().encode(unicodeEscapeToText(text));
    throw new Error('未知表示：' + representation);
  }

  function bytesToRepresentation(bytes, representation) {
    if (representation === 'hex') return bytesToHex(bytes);
    if (representation === 'base64') return bytesToBase64(bytes);
    if (representation === 'latin1') return bytesToLatin1(bytes);
    if (representation === 'unicode') return bytesToUnicodeEscape(bytes);
    throw new Error('未知表示：' + representation);
  }

  var MOJIBAKE_MARKERS = ['Ã', 'Â', 'â', 'ä', 'å', 'æ', 'ç', 'è', 'é', 'ð', 'î', 'ï', '¤'];

  function scoreText(text) {
    if (!text) return -1000;
    var score = 0;
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      if (code === 0xfffd) score -= 30;
      else if (code < 32 && code !== 9 && code !== 10 && code !== 13) score -= 20;
      else if (code >= 0x4e00 && code <= 0x9fff) score += 2;
      else if (code >= 0x3000 && code <= 0x303f) score += 1;
      else if ((code >= 48 && code <= 57) || (code >= 65 && code <= 90) || (code >= 97 && code <= 122)) score += 0.2;
    }
    MOJIBAKE_MARKERS.forEach(function (ch) {
      var count = text.split(ch).length - 1;
      if (count) score -= count * 1.5;
    });
    ['锟斤拷', '烫烫烫', '屯屯屯'].forEach(function (marker) {
      if (text.indexOf(marker) !== -1) score -= 100;
    });
    return score;
  }

  function repairCandidates(text) {
    var list = [{ label: '原始文本', text: text, bonus: 0 }];
    var seen = Object.create(null);
    seen[text] = true;

    function add(label, value, bonus) {
      if (value === null || value === undefined) return;
      if (seen[value]) return;
      seen[value] = true;
      list.push({ label: label, text: value, bonus: bonus || 0 });
    }
    function utf8(text) { return new TextDecoder('utf-8', { fatal: false }).decode(text); }

    var latin = null;
    try { latin = cp1252ToBytes(text); } catch (e) { latin = null; }
    if (latin) {
      var asUtf8 = utf8(latin);
      /* 字节能完整解成 UTF-8，说明乱码多半是 UTF-8 被当成单字节编码显示 */
      var cleanUtf8 = countReplacement(asUtf8) === 0;
      add('Windows-1252 字节 → UTF-8', asUtf8, cleanUtf8 ? 30 : 2);
      if (gbkSupported) add('Windows-1252 字节 → GBK', new TextDecoder('gbk', { fatal: false }).decode(latin), cleanUtf8 ? -60 : 12);
      try {
        var twice = cp1252ToBytes(asUtf8);
        var asUtf8Twice = utf8(twice);
        add('二次 Windows-1252 → UTF-8', asUtf8Twice, countReplacement(asUtf8Twice) === 0 ? 20 : 2);
      } catch (e) { /* 忽略 */ }
    }

    if (gbkSupported) {
      try {
        var gbkBytes = encodeGbk(text).bytes;
        var asUtf8FromGbk = utf8(gbkBytes);
        add('GBK 字节 → UTF-8', asUtf8FromGbk, countReplacement(asUtf8FromGbk) === 0 ? 15 : 2);
      } catch (e) { /* 忽略 */ }
    }

    return list.map(function (item) {
      return { label: item.label, text: item.text, score: scoreText(item.text) + item.bonus };
    }).sort(function (a, b) { return b.score - a.score; });
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-type',
      title: '文本编码转换',
      desc: '文本与 UTF-8 / GBK / UTF-16LE / Hex / Base64 互转，并尝试还原常见乱码。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var modeSeg = ui.segmented([
      { value: 'text2bytes', label: '文本 → 字节' },
      { value: 'bytes2text', label: '字节 → 文本' },
      { value: 'repair', label: '乱码修复' }
    ], { value: 'text2bytes', ariaLabel: '转换方向', onChange: function () { updateVisibility(); run(); } });
    options.appendChild(modeSeg.root);

    var encSel = ui.el('select', 't-select');
    ENCODINGS.forEach(function (item) {
      var opt = ui.el('option', '', item.label); opt.value = item.value; encSel.appendChild(opt);
    });
    var encField = ui.field('编码', encSel);
    options.appendChild(encField);

    var reprSel = ui.el('select', 't-select');
    REPRESENTATIONS.forEach(function (item) {
      var opt = ui.el('option', '', item.label); opt.value = item.value; reprSel.appendChild(opt);
    });
    var reprField = ui.field('表示', reprSel);
    options.appendChild(reprField);
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      if (modeSeg.value === 'repair') {
        input.value = 'ä½\u00a0å¥½ï¼Œä¸–ç•Œ';
      } else if (modeSeg.value === 'bytes2text') {
        reprSel.value = 'hex';
        encSel.value = 'utf-8';
        input.value = 'E4 BD A0 E5 A5 BD EF BC 8C E4 B8 96 E7 95 8C';
      } else {
        encSel.value = 'utf-8';
        reprSel.value = 'hex';
        input.value = '你好，世界';
      }
      run();
    } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      input.value = ''; output.value = ''; err.textContent = ''; stats.textContent = ''; rows.textContent = '';
    } }));
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: function () {
      if (!output.value) { ui.toast('没有可下载的内容'); return; }
      ui.downloadText('encoding.txt', output.value, 'text/plain;charset=utf-8');
    } }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-sparkles'));
    runBtn.appendChild(document.createTextNode('转换'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('输入', { actions: [ui.copyButton(function () { return input.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.textarea('粘贴文本、Hex 或 Base64…', { label: '输入' });
    input.classList.add('is-mono-big');
    input.style.minHeight = '220px';
    leftBody.appendChild(input);
    var err = ui.el('p', 't-error');
    leftBody.appendChild(err);
    leftBody.appendChild(ui.note('GBK 解码依赖浏览器内置 decoder；GBK 编码通过反查表实现。乱码修复只做常见组合的尝试，不保证还原。', 'info', 'i-lock'));
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('输出', { actions: [ui.copyButton(function () { return output.value; }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var output = ui.textarea('', { readonly: true, label: '转换结果' });
    output.classList.add('is-mono-big');
    output.style.minHeight = '220px';
    rightBody.appendChild(output);
    var stats = ui.el('div', 't-stats');
    rightBody.appendChild(stats);
    var rows = ui.el('div', 't-rows');
    rightBody.appendChild(rows);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    function addRow(key, value) {
      var row = ui.el('div', 't-row');
      row.appendChild(ui.el('div', 't-row-key', key));
      row.appendChild(ui.el('div', 't-row-val', String(value)));
      rows.appendChild(row);
    }
    function addStat(label, value) {
      var span = ui.el('span', 't-stat');
      span.appendChild(document.createTextNode(label + ' '));
      span.appendChild(ui.el('b', '', String(value)));
      stats.appendChild(span);
    }
    function updateVisibility() {
      var repair = modeSeg.value === 'repair';
      encField.hidden = repair;
      reprField.hidden = repair;
      if (!repair) {
        encField.querySelector('.t-label').textContent = modeSeg.value === 'text2bytes' ? '目标编码' : '解码编码';
        reprField.querySelector('.t-label').textContent = modeSeg.value === 'text2bytes' ? '输出表示' : '输入表示';
      }
    }

    function run() {
      err.textContent = '';
      stats.textContent = '';
      rows.textContent = '';
      output.value = '';
      updateVisibility();

      var raw = input.value;
      if (!raw) return;

      try {
        if (modeSeg.value === 'text2bytes') {
          var encoded = encodeText(raw, encSel.value);
          output.value = reprSel.value === 'unicode'
            ? textToUnicodeEscape(raw)
            : bytesToRepresentation(encoded.bytes, reprSel.value);
          addStat('字符', raw.length);
          addStat('字节', encoded.bytes.length);
          addStat('编码', encSel.value);
          addStat('表示', reprSel.value);
          addRow('字节长度', encoded.bytes.length);
          addRow('字节预览', bytesToHex(encoded.bytes.slice(0, 48)) + (encoded.bytes.length > 48 ? ' …' : ''));
          if (reprSel.value === 'unicode') {
            addRow('提示', 'Unicode 转义直接作用于文本，不经过字节编码');
          }
          if (encoded.missing.length) {
            addRow('无法编码的字符', Array.from(new Set(encoded.missing)).join(' '));
            addRow('处理方式', '已替换为 ?，共 ' + encoded.missing.length + ' 处');
          }
          return;
        }

        if (modeSeg.value === 'bytes2text') {
          var bytes;
          var decoded;
          if (reprSel.value === 'unicode') {
            var directText = unicodeEscapeToText(raw);
            bytes = new TextEncoder().encode(directText);
            decoded = { text: directText, replacements: 0 };
          } else {
            bytes = bytesFromRepresentation(raw, reprSel.value);
            decoded = decodeBytes(bytes, encSel.value);
          }
          output.value = decoded.text;
          addStat('字节', bytes.length);
          addStat('字符', decoded.text.length);
          addStat('编码', encSel.value);
          if (decoded.replacements) addStat('替换符', decoded.replacements);
          addRow('字节长度', bytes.length);
          addRow('字节预览', bytesToHex(bytes.slice(0, 48)) + (bytes.length > 48 ? ' …' : ''));
          addRow('解码字符数', decoded.text.length);
          if (decoded.replacements) {
            addRow('警告', '解码结果包含 ' + decoded.replacements + ' 个 U+FFFD 替换符，输入可能不是 ' + encSel.value.toUpperCase() + ' 编码');
          }
          return;
        }

        var candidates = repairCandidates(raw);
        var best = candidates[0];
        var original = candidates.filter(function (item) { return item.label === '原始文本'; })[0];
        var choose = best;
        if (original && best.text !== original.text && best.score <= original.score + 3) choose = original;
        output.value = choose.text;

        addStat('候选', candidates.length);
        addStat('最佳得分', choose.score.toFixed(1));
        addStat('字符', choose.text.length);
        addStat('结论', choose.label === '原始文本' ? '未发现明显乱码' : '已还原');
        candidates.slice(0, 8).forEach(function (item) {
          addRow(item.label + ' · ' + item.score.toFixed(1), item.text.length > 120 ? item.text.slice(0, 120) + '…' : item.text);
        });
      } catch (e) {
        err.textContent = e && e.message ? e.message : String(e);
      }
    }

    runBtn.addEventListener('click', run);
    modeSeg.root.addEventListener('change', run);
    encSel.addEventListener('change', run);
    reprSel.addEventListener('change', run);
    input.addEventListener('input', ui.debounce(run, 320));

    input.value = '你好，世界';
    updateVisibility();
    run();

    return {
      root: root,
      run: run,
      focus: function () { input.focus(); },
      find: function () { input.focus(); input.select(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'encoding',
    group: '编码转换',
    title: '文本编码转换',
    desc: 'UTF-8 / GBK / UTF-16LE / Hex / Base64 互转与乱码还原',
    icon: 'i-type',
    keywords: ['encoding', 'gbk', 'utf8', 'utf-16', 'hex', 'base64', 'mojibake', '编码', '乱码'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '转换' },
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
