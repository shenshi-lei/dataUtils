/* =========================================================
 * 工具：二维码生成
 * 纯 JavaScript 实现 QR Code Model 2（Byte 模式，UTF-8），
 * 支持 L/M/Q/H 容错、自动版本、掩码评分与 PNG / SVG 导出。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  /* 索引顺序：L, M, Q, H（与 Nayuki QR Code generator 表一致） */
  var ECC_CODEWORDS_PER_BLOCK = [
    [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]
  ];

  var NUM_ERROR_CORRECTION_BLOCKS = [
    [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
    [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
    [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
    [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]
  ];

  var ECC_LEVELS = {
    L: { ord: 0, formatBits: 1, label: 'L（约 7%）' },
    M: { ord: 1, formatBits: 0, label: 'M（约 15%）' },
    Q: { ord: 2, formatBits: 3, label: 'Q（约 25%）' },
    H: { ord: 3, formatBits: 2, label: 'H（约 30%）' }
  };

  function getBit(value, index) {
    return ((value >>> index) & 1) !== 0;
  }

  function getNumRawDataModules(version) {
    var result = (16 * version + 128) * version + 64;
    if (version >= 2) {
      var numAlign = Math.floor(version / 7) + 2;
      result -= (25 * numAlign - 10) * numAlign - 55;
      if (version >= 7) result -= 36;
    }
    return result;
  }

  function getNumDataCodewords(version, level) {
    return Math.floor(getNumRawDataModules(version) / 8) -
      ECC_CODEWORDS_PER_BLOCK[level.ord][version] * NUM_ERROR_CORRECTION_BLOCKS[level.ord][version];
  }

  function alignmentPositions(version) {
    if (version === 1) return [];
    var numAlign = Math.floor(version / 7) + 2;
    var step = version === 32 ? 26 : Math.floor((version * 4 + numAlign * 2 + 1) / (numAlign * 2 - 2)) * 2;
    var result = [];
    for (var i = 0, pos = version * 4 + 10; i < numAlign - 1; i++, pos -= step) result.push(pos);
    result.push(6);
    result.sort(function (a, b) { return a - b; });
    return result;
  }

  function gfMultiply(x, y) {
    var z = 0;
    for (var i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      z ^= ((y >>> i) & 1) * x;
    }
    return z & 0xff;
  }

  function rsDivisor(degree) {
    var result = [];
    for (var i = 0; i < degree; i++) result.push(0);
    result[degree - 1] = 1;
    var root = 1;
    for (var j = 0; j < degree; j++) {
      for (var k = 0; k < degree; k++) {
        result[k] = gfMultiply(result[k], root);
        if (k + 1 < degree) result[k] ^= result[k + 1];
      }
      root = gfMultiply(root, 0x02);
    }
    return result;
  }

  function rsRemainder(data, divisor) {
    var result = divisor.map(function () { return 0; });
    data.forEach(function (value) {
      var factor = value ^ result.shift();
      result.push(0);
      for (var i = 0; i < divisor.length; i++) result[i] ^= gfMultiply(divisor[i], factor);
    });
    return result;
  }

  function appendBits(bits, value, length) {
    for (var i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  }

  function addEccAndInterleave(data, version, level) {
    var numBlocks = NUM_ERROR_CORRECTION_BLOCKS[level.ord][version];
    var blockEccLen = ECC_CODEWORDS_PER_BLOCK[level.ord][version];
    var rawCodewords = Math.floor(getNumRawDataModules(version) / 8);
    var numShortBlocks = numBlocks - rawCodewords % numBlocks;
    var shortBlockLen = Math.floor(rawCodewords / numBlocks);
    var divisor = rsDivisor(blockEccLen);
    var blocks = [];
    var offset = 0;

    for (var i = 0; i < numBlocks; i++) {
      var dataLen = shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1);
      var dat = data.slice(offset, offset + dataLen);
      offset += dataLen;
      blocks.push({ data: dat, ecc: rsRemainder(dat, divisor) });
    }

    var result = [];
    var maxDataLen = shortBlockLen - blockEccLen + (numShortBlocks < numBlocks ? 1 : 0);
    for (var d = 0; d < maxDataLen; d++) {
      for (var b = 0; b < blocks.length; b++) {
        if (d < blocks[b].data.length) result.push(blocks[b].data[d]);
      }
    }
    for (var e = 0; e < blockEccLen; e++) {
      for (var c = 0; c < blocks.length; c++) result.push(blocks[c].ecc[e]);
    }
    return result;
  }

  function maskPredicate(mask, x, y) {
    if (mask === 0) return (x + y) % 2 === 0;
    if (mask === 1) return y % 2 === 0;
    if (mask === 2) return x % 3 === 0;
    if (mask === 3) return (x + y) % 3 === 0;
    if (mask === 4) return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    if (mask === 5) return ((x * y) % 2) + ((x * y) % 3) === 0;
    if (mask === 6) return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
  }

  function buildMatrix(version, level, codewords, mask) {
    var size = version * 4 + 17;
    var modules = [];
    var isFunction = [];
    for (var y = 0; y < size; y++) {
      modules.push(new Array(size).fill(false));
      isFunction.push(new Array(size).fill(false));
    }

    function setFunction(x, yy, dark) {
      if (x < 0 || yy < 0 || x >= size || yy >= size) return;
      modules[yy][x] = dark;
      isFunction[yy][x] = true;
    }

    function drawFinder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) {
        for (var dx = -4; dx <= 4; dx++) {
          var dist = Math.max(Math.abs(dx), Math.abs(dy));
          setFunction(cx + dx, cy + dy, dist !== 2 && dist !== 4);
        }
      }
    }

    function drawAlignment(cx, cy) {
      for (var dy = -2; dy <= 2; dy++) {
        for (var dx = -2; dx <= 2; dx++) {
          setFunction(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }

    /* 时序图案 */
    for (var t = 0; t < size; t++) {
      setFunction(6, t, t % 2 === 0);
      setFunction(t, 6, t % 2 === 0);
    }

    /* 定位图案 */
    drawFinder(3, 3);
    drawFinder(size - 4, 3);
    drawFinder(3, size - 4);

    /* 校正图案 */
    var positions = alignmentPositions(version);
    for (var i = 0; i < positions.length; i++) {
      for (var j = 0; j < positions.length; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === positions.length - 1) || (i === positions.length - 1 && j === 0)) continue;
        drawAlignment(positions[i], positions[j]);
      }
    }

    /* 深色模块 */
    setFunction(8, size - 8, true);

    /* 格式信息 */
    var formatData = (level.formatBits << 3) | mask;
    var rem = formatData;
    for (var f = 0; f < 10; f++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    var formatBits = ((formatData << 10) | rem) ^ 0x5412;
    for (var fi = 0; fi <= 5; fi++) setFunction(8, fi, getBit(formatBits, fi));
    setFunction(8, 7, getBit(formatBits, 6));
    setFunction(8, 8, getBit(formatBits, 7));
    setFunction(7, 8, getBit(formatBits, 8));
    for (var fj = 9; fj < 15; fj++) setFunction(14 - fj, 8, getBit(formatBits, fj));
    for (var fk = 0; fk < 8; fk++) setFunction(size - 1 - fk, 8, getBit(formatBits, fk));
    for (var fl = 8; fl < 15; fl++) setFunction(8, size - 15 + fl, getBit(formatBits, fl));

    /* 版本信息 */
    if (version >= 7) {
      var versionRem = version;
      for (var vi = 0; vi < 12; vi++) versionRem = (versionRem << 1) ^ ((versionRem >>> 11) * 0x1f25);
      var versionBits = (version << 12) | versionRem;
      for (var vj = 0; vj < 18; vj++) {
        var bit = getBit(versionBits, vj);
        var a = size - 11 + vj % 3;
        var b = Math.floor(vj / 3);
        setFunction(a, b, bit);
        setFunction(b, a, bit);
      }
    }

    /* 数据放置 */
    var bitIndex = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) {
        for (var col = 0; col < 2; col++) {
          var x = right - col;
          var upward = ((right + 1) & 2) === 0;
          var yy = upward ? size - 1 - vert : vert;
          if (!isFunction[yy][x] && bitIndex < codewords.length * 8) {
            modules[yy][x] = getBit(codewords[bitIndex >>> 3], 7 - (bitIndex & 7));
            bitIndex++;
          }
        }
      }
    }

    /* 应用掩码 */
    for (var my = 0; my < size; my++) {
      for (var mx = 0; mx < size; mx++) {
        if (!isFunction[my][mx] && maskPredicate(mask, mx, my)) modules[my][mx] = !modules[my][mx];
      }
    }

    return { size: size, modules: modules, mask: mask };
  }

  function penaltyScore(matrix) {
    var size = matrix.size;
    var modules = matrix.modules;
    var score = 0;

    /* 规则 1：同色连续 >= 5 */
    for (var y = 0; y < size; y++) {
      var runColor = modules[y][0];
      var runLen = 1;
      for (var x = 1; x < size; x++) {
        if (modules[y][x] === runColor) { runLen++; }
        else {
          if (runLen >= 5) score += 3 + (runLen - 5);
          runColor = modules[y][x];
          runLen = 1;
        }
      }
      if (runLen >= 5) score += 3 + (runLen - 5);
    }
    for (var col = 0; col < size; col++) {
      var colColor = modules[0][col];
      var colLen = 1;
      for (var row = 1; row < size; row++) {
        if (modules[row][col] === colColor) { colLen++; }
        else {
          if (colLen >= 5) score += 3 + (colLen - 5);
          colColor = modules[row][col];
          colLen = 1;
        }
      }
      if (colLen >= 5) score += 3 + (colLen - 5);
    }

    /* 规则 2：2x2 同色块 */
    for (var by = 0; by < size - 1; by++) {
      for (var bx = 0; bx < size - 1; bx++) {
        var c = modules[by][bx];
        if (c === modules[by][bx + 1] && c === modules[by + 1][bx] && c === modules[by + 1][bx + 1]) score += 3;
      }
    }

    /* 规则 3：类定位图案 1011101 + 0000 */
    var p1 = [true, false, true, true, true, false, true, false, false, false, false];
    var p2 = [false, false, false, false, true, false, true, true, true, false, true];
    for (var ry = 0; ry < size; ry++) {
      for (var rx = 0; rx + 11 <= size; rx++) {
        var m1 = true;
        var m2 = true;
        for (var k = 0; k < 11; k++) {
          if (modules[ry][rx + k] !== p1[k]) m1 = false;
          if (modules[ry][rx + k] !== p2[k]) m2 = false;
        }
        if (m1) score += 40;
        if (m2) score += 40;
      }
    }
    for (var cx = 0; cx < size; cx++) {
      for (var cy = 0; cy + 11 <= size; cy++) {
        var n1 = true;
        var n2 = true;
        for (var n = 0; n < 11; n++) {
          if (modules[cy + n][cx] !== p1[n]) n1 = false;
          if (modules[cy + n][cx] !== p2[n]) n2 = false;
        }
        if (n1) score += 40;
        if (n2) score += 40;
      }
    }

    /* 规则 4：深色比例 */
    var dark = 0;
    for (var dy = 0; dy < size; dy++) {
      for (var dx = 0; dx < size; dx++) if (modules[dy][dx]) dark++;
    }
    var total = size * size;
    score += Math.floor(Math.abs(dark * 20 - total * 10) / total) * 10;

    return score;
  }

  function generateQr(text, eccKey) {
    var level = ECC_LEVELS[eccKey] || ECC_LEVELS.M;
    var bytes = new TextEncoder().encode(text);
    if (!bytes.length) throw new Error('请输入要生成二维码的内容');

    var version = 0;
    for (var v = 1; v <= 40; v++) {
      var countBits = v <= 9 ? 8 : 16;
      if (4 + countBits + bytes.length * 8 <= getNumDataCodewords(v, level) * 8) { version = v; break; }
    }
    if (!version) throw new Error('内容过长：当前容错级别最多约 ' + Math.floor((getNumDataCodewords(40, level) * 8 - 20) / 8) + ' 字节');

    var bits = [];
    appendBits(bits, 4, 4);
    appendBits(bits, bytes.length, version <= 9 ? 8 : 16);
    bytes.forEach(function (byte) { appendBits(bits, byte, 8); });

    var capacity = getNumDataCodewords(version, level) * 8;
    appendBits(bits, 0, Math.min(4, capacity - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    var pad = [0xec, 0x11];
    var padIndex = 0;
    while (bits.length < capacity) {
      appendBits(bits, pad[padIndex % 2], 8);
      padIndex++;
    }

    var dataCodewords = [];
    for (var i = 0; i < bits.length; i += 8) {
      var value = 0;
      for (var j = 0; j < 8; j++) value = (value << 1) | bits[i + j];
      dataCodewords.push(value);
    }

    var codewords = addEccAndInterleave(dataCodewords, version, level);
    var best = null;
    var bestPenalty = Infinity;
    for (var mask = 0; mask < 8; mask++) {
      var matrix = buildMatrix(version, level, codewords, mask);
      var score = penaltyScore(matrix);
      if (score < bestPenalty) { bestPenalty = score; best = matrix; }
    }

    return {
      text: text,
      bytes: bytes.length,
      version: version,
      size: best.size,
      mask: best.mask,
      ecc: eccKey,
      modules: best.modules,
      penalty: bestPenalty
    };
  }

  /* ---------------- 渲染 ---------------- */

  function drawCanvas(canvas, qr, targetSize, border) {
    var total = qr.size + border * 2;
    var pixels = Math.max(total, Math.round(targetSize) || total);
    var scale = Math.max(1, Math.floor(pixels / total));
    var drawn = total * scale;
    var offset = Math.floor((pixels - drawn) / 2);
    canvas.width = pixels;
    canvas.height = pixels;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pixels, pixels);
    ctx.fillStyle = '#000000';
    for (var y = 0; y < qr.size; y++) {
      for (var x = 0; x < qr.size; x++) {
        if (qr.modules[y][x]) ctx.fillRect(offset + (x + border) * scale, offset + (y + border) * scale, scale, scale);
      }
    }
  }

  function toSvg(qr, border) {
    var total = qr.size + border * 2;
    var path = [];
    for (var y = 0; y < qr.size; y++) {
      for (var x = 0; x < qr.size; x++) {
        if (qr.modules[y][x]) path.push('M' + (x + border) + ' ' + (y + border) + 'h1v1h-1z');
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + (total * 8) + '" height="' + (total * 8) +
      '" viewBox="0 0 ' + total + ' ' + total + '" shape-rendering="crispEdges">' +
      '<rect width="' + total + '" height="' + total + '" fill="#ffffff"/>' +
      '<path d="' + path.join('') + '" fill="#000000"/></svg>';
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-maximize',
      title: '二维码生成',
      desc: '纯本地生成 QR Code，支持 L/M/Q/H 容错、自动版本与 PNG / SVG 下载。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var eccSeg = ui.segmented([
      { value: 'L', label: 'L' },
      { value: 'M', label: 'M' },
      { value: 'Q', label: 'Q' },
      { value: 'H', label: 'H' }
    ], { value: 'M', ariaLabel: '容错级别', onChange: run });
    options.appendChild(ui.field('容错', eccSeg.root));

    var sizeSel = ui.el('select', 't-select');
    [['256', '256 px'], ['512', '512 px'], ['1024', '1024 px']].forEach(function (item) {
      var opt = ui.el('option', '', item[1]); opt.value = item[0]; sizeSel.appendChild(opt);
    });
    sizeSel.value = '512';
    options.appendChild(ui.field('导出尺寸', sizeSel));
    sizeSel.addEventListener('change', run);
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      input.value = 'https://example.com';
      run();
    } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      input.value = ''; output.value = ''; err.textContent = ''; stats.textContent = ''; rows.textContent = '';
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
      lastQr = null;
    } }));
    actions.appendChild(ui.miniButton('下载 PNG', { icon: 'i-download', onClick: function () {
      if (!lastQr) { ui.toast('请先生成二维码'); return; }
      if (canvas.toBlob) {
        canvas.toBlob(function (blob) {
          if (!blob) { ui.toast('PNG 导出失败'); return; }
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = 'qrcode.png';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 0);
        }, 'image/png');
      } else {
        var a2 = document.createElement('a');
        a2.href = canvas.toDataURL('image/png'); a2.download = 'qrcode.png';
        document.body.appendChild(a2); a2.click(); a2.remove();
      }
    } }));
    actions.appendChild(ui.miniButton('下载 SVG', { icon: 'i-download', onClick: function () {
      if (!lastQr) { ui.toast('请先生成二维码'); return; }
      ui.downloadText('qrcode.svg', toSvg(lastQr, 4), 'image/svg+xml;charset=utf-8');
    } }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-sparkles'));
    runBtn.appendChild(document.createTextNode('生成'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('内容', { actions: [ui.copyButton(function () { return input.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.textarea('输入文本、URL、电话号码或 WiFi 配置…', { label: '二维码内容' });
    input.classList.add('is-mono-big');
    input.style.minHeight = '260px';
    leftBody.appendChild(input);
    var err = ui.el('p', 't-error');
    leftBody.appendChild(err);
    leftBody.appendChild(ui.note('文本按 UTF-8 字节编码，中文内容请使用支持 UTF-8 的扫码器。二维码完全在本地生成。', 'info', 'i-lock'));
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('预览'));
    var rightBody = ui.el('div', 't-col-body');
    var previewBox = ui.el('div', 't-note');
    previewBox.style.cssText = 'display:flex;align-items:center;justify-content:center;padding:18px;min-height:260px;background:#fff;';
    var canvas = document.createElement('canvas');
    canvas.style.cssText = 'max-width:100%;height:auto;image-rendering:pixelated;border-radius:4px;';
    previewBox.appendChild(canvas);
    rightBody.appendChild(previewBox);
    var stats = ui.el('div', 't-stats');
    rightBody.appendChild(stats);
    var rows = ui.el('div', 't-rows');
    rightBody.appendChild(rows);
    var output = ui.textarea('', { readonly: true, label: 'SVG 源码' });
    output.hidden = true;
    rightBody.appendChild(output);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    var lastQr = null;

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

    function run() {
      err.textContent = '';
      stats.textContent = '';
      rows.textContent = '';

      var text = input.value;
      if (!text) {
        lastQr = null;
        canvas.width = 0; canvas.height = 0;
        return;
      }

      try {
        var qr = generateQr(text, eccSeg.value);
        lastQr = qr;
        drawCanvas(canvas, qr, Number(sizeSel.value), 4);
        output.value = toSvg(qr, 4);

        addStat('版本', 'v' + qr.version);
        addStat('矩阵', qr.size + '×' + qr.size);
        addStat('容错', qr.ecc);
        addStat('字节', qr.bytes);
        addRow('版本', 'v' + qr.version + '（' + qr.size + '×' + qr.size + ' 模块）');
        addRow('容错级别', ECC_LEVELS[qr.ecc].label);
        addRow('掩码', qr.mask + '（罚分 ' + qr.penalty + '）');
        addRow('内容字节', qr.bytes);
        addRow('画布尺寸', canvas.width + '×' + canvas.height + ' px');
        addRow('数据容量', getNumDataCodewords(qr.version, ECC_LEVELS[qr.ecc]) + ' 字节');
        addRow('内容', text.length > 160 ? text.slice(0, 160) + '…' : text);
      } catch (e) {
        lastQr = null;
        canvas.width = 0; canvas.height = 0;
        err.textContent = e && e.message ? e.message : String(e);
      }
    }

    runBtn.addEventListener('click', run);
    eccSeg.root.addEventListener('change', run);
    input.addEventListener('input', ui.debounce(run, 320));

    input.value = 'https://example.com';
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
    id: 'qr',
    group: '生成器',
    title: '二维码生成',
    desc: '纯本地 QR Code 生成，支持 L/M/Q/H 容错与 PNG / SVG 导出',
    icon: 'i-maximize',
    keywords: ['qr', 'qrcode', '二维码', '扫码', '生成'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '生成' },
      { keys: ['Ctrl', 'F'], label: '聚焦内容' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
