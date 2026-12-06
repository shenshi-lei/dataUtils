/* =========================================================
 * 工具：JWT 解码 / 签名 / 验签
 * 解码 Header/Payload；使用 WebCrypto 完成 HS256/384/512 与
 * RS256/384/512 的签名和验签。密钥与 Token 只在本地处理，不上传。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var ALGS = {
    HS256: { label: 'HS256', kind: 'hmac', hash: 'SHA-256' },
    HS384: { label: 'HS384', kind: 'hmac', hash: 'SHA-384' },
    HS512: { label: 'HS512', kind: 'hmac', hash: 'SHA-512' },
    RS256: { label: 'RS256', kind: 'rsa', hash: 'SHA-256' },
    RS384: { label: 'RS384', kind: 'rsa', hash: 'SHA-384' },
    RS512: { label: 'RS512', kind: 'rsa', hash: 'SHA-512' }
  };

  var SAMPLE_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFsaWNlIiwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjIwMDAwMDAwMDB9.r-xtKnyMMbmeDygP85A-aWYC2cn34f4lWqn-RKyvEbw';

  function b64uEncode(bytes) {
    var binary = '';
    for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64uEncodeText(text) {
    return b64uEncode(new TextEncoder().encode(text));
  }
  function b64uDecode(text) {
    var value = String(text || '').replace(/-/g, '+').replace(/_/g, '/');
    while (value.length % 4) value += '=';
    var binary = atob(value);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
  function b64uDecodeText(text) {
    return new TextDecoder('utf-8', { fatal: false }).decode(b64uDecode(text));
  }
  function jsonPretty(value) {
    return JSON.stringify(value, null, 2);
  }
  function toBytes(text) { return new TextEncoder().encode(text); }

  function pemBlocks(text) {
    var re = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/g;
    var match;
    var list = [];
    while ((match = re.exec(String(text || ''))) !== null) {
      list.push({ label: match[1].trim(), base64: match[2].replace(/\s+/g, '') });
    }
    return list;
  }
  function pemToBytes(base64) {
    var value = String(base64).replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    while (value.length % 4) value += '=';
    var binary = atob(value);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
  function concatBytes(list) {
    var total = 0;
    list.forEach(function (item) { total += item.length; });
    var out = new Uint8Array(total);
    var offset = 0;
    list.forEach(function (item) { out.set(item, offset); offset += item.length; });
    return out;
  }
  function derLength(length) {
    if (length < 0x80) return new Uint8Array([length]);
    var bytes = [];
    var value = length;
    while (value > 0) { bytes.unshift(value & 0xff); value >>>= 8; }
    return new Uint8Array([0x80 | bytes.length].concat(bytes));
  }
  function tlv(tag, content) {
    return concatBytes([new Uint8Array([tag]), derLength(content.length), content]);
  }

  function wrapPkcs1Private(pkcs1) {
    var rsaAlg = new Uint8Array([0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00]);
    var version = new Uint8Array([0x02, 0x01, 0x00]);
    var octets = tlv(0x04, pkcs1);
    return tlv(0x30, concatBytes([version, rsaAlg, octets]));
  }
  function wrapPkcs1Public(pkcs1) {
    var rsaAlg = new Uint8Array([0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00]);
    var bits = tlv(0x03, concatBytes([new Uint8Array([0x00]), pkcs1]));
    return tlv(0x30, concatBytes([rsaAlg, bits]));
  }

  function DerReader(bytes) { this.bytes = bytes; this.pos = 0; }
  DerReader.prototype.read = function () {
    var tag = this.bytes[this.pos++];
    var first = this.bytes[this.pos++];
    var length = 0;
    if (first < 0x80) length = first;
    else {
      var count = first & 0x7f;
      for (var i = 0; i < count; i++) length = length * 256 + this.bytes[this.pos++];
    }
    var start = this.pos;
    this.pos += length;
    return { tag: tag, raw: this.bytes.subarray(start, start + length) };
  };

  function spkiFromCertificate(der) {
    var reader = new DerReader(der);
    var cert = reader.read();
    var certReader = new DerReader(cert.raw);
    var tbs = certReader.read();
    var tbsReader = new DerReader(tbs.raw);
    var item = tbsReader.read();
    if (item.tag === 0xa0) tbsReader.read(); /* version */
    tbsReader.read(); /* serial */
    tbsReader.read(); /* signature */
    tbsReader.read(); /* issuer */
    tbsReader.read(); /* validity */
    tbsReader.read(); /* subject */
    var spki = tbsReader.read();
    return tlv(0x30, spki.raw);
  }

  function keyMaterial(raw) {
    var blocks = pemBlocks(raw);
    if (!blocks.length) throw new Error('请粘贴 PEM 私钥 / 公钥，或切换到 HMAC 填写密钥');
    var block = blocks[0];
    var bytes = pemToBytes(block.base64);
    var label = block.label.toUpperCase();

    if (label.indexOf('RSA PRIVATE KEY') >= 0 && label.indexOf('BEGIN') === -1) {
      return { type: 'private', format: 'pkcs8', bytes: wrapPkcs1Private(bytes) };
    }
    if (label === 'RSA PRIVATE KEY') {
      return { type: 'private', format: 'pkcs8', bytes: wrapPkcs1Private(bytes) };
    }
    if (label === 'PRIVATE KEY') {
      return { type: 'private', format: 'pkcs8', bytes: bytes };
    }
    if (label === 'RSA PUBLIC KEY') {
      return { type: 'public', format: 'spki', bytes: wrapPkcs1Public(bytes) };
    }
    if (label === 'PUBLIC KEY') {
      return { type: 'public', format: 'spki', bytes: bytes };
    }
    if (label === 'CERTIFICATE') {
      return { type: 'public', format: 'spki', bytes: spkiFromCertificate(bytes) };
    }
    throw new Error('不支持的 PEM 类型：' + block.label);
  }

  function algoOf(name) {
    var info = ALGS[name];
    if (!info) throw new Error('不支持的算法：' + name);
    return info;
  }

  function importHmac(secret, hash, usage) {
    if (!secret) return Promise.reject(new Error('请填写 HMAC 密钥'));
    return crypto.subtle.importKey('raw', toBytes(secret), { name: 'HMAC', hash: { name: hash } }, false, usage);
  }

  function importRsa(raw, hash, usage) {
    var material = keyMaterial(raw);
    var wanted = usage.indexOf('sign') >= 0 ? 'private' : 'public';
    if (material.type !== wanted) {
      throw new Error(usage.indexOf('sign') >= 0 ? '签名需要私钥（PRIVATE KEY）' : '验签需要公钥（PUBLIC KEY / CERTIFICATE）');
    }
    return crypto.subtle.importKey(
      material.format,
      material.bytes,
      { name: 'RSASSA-PKCS1-v1_5', hash: { name: hash } },
      false,
      usage
    );
  }

  function signToken(header, payload, algName, secret) {
    var info = algoOf(algName);
    var headerText = JSON.stringify(header);
    var payloadText = JSON.stringify(payload);
    var input = b64uEncodeText(headerText) + '.' + b64uEncodeText(payloadText);
    var signingInput = toBytes(input);

    var keyPromise = info.kind === 'hmac'
      ? importHmac(secret, info.hash, ['sign'])
      : importRsa(secret, info.hash, ['sign']);

    return keyPromise.then(function (key) {
      if (info.kind === 'hmac') {
        return crypto.subtle.sign('HMAC', key, signingInput);
      }
      return crypto.subtle.sign({ name: 'RSASSA-PKCS1-v1_5' }, key, signingInput);
    }).then(function (signature) {
      return {
        token: input + '.' + b64uEncode(new Uint8Array(signature)),
        header: headerText,
        payload: payloadText,
        signatureLength: signature.byteLength
      };
    });
  }

  function verifyToken(token, secret) {
    var parts = String(token || '').trim().split('.');
    if (parts.length !== 3) throw new Error('JWT 需要由三段组成（header.payload.signature）');

    var headerText;
    var payloadText;
    var header;
    var payload;
    try {
      headerText = b64uDecodeText(parts[0]);
      payloadText = b64uDecodeText(parts[1]);
      header = JSON.parse(headerText);
      payload = JSON.parse(payloadText);
    } catch (e) {
      throw new Error('Token 的 Header 或 Payload 不是合法 JSON');
    }

    var algName = header && header.alg;
    if (!algName || algName === 'none') throw new Error('Token 未声明签名算法，或使用了不安全的 none');
    var info = algoOf(algName);

    var signingInput = toBytes(parts[0] + '.' + parts[1]);
    var signature = b64uDecode(parts[2]);

    var keyPromise = info.kind === 'hmac'
      ? importHmac(secret, info.hash, ['verify'])
      : importRsa(secret, info.hash, ['verify']);

    return keyPromise.then(function (key) {
      if (info.kind === 'hmac') {
        return crypto.subtle.verify('HMAC', key, signature, signingInput);
      }
      return crypto.subtle.verify({ name: 'RSASSA-PKCS1-v1_5' }, key, signature, signingInput);
    }).then(function (valid) {
      return {
        valid: valid,
        header: headerText,
        payload: payloadText,
        headerObject: header,
        payloadObject: payload,
        alg: algName,
        signatureLength: signature.length
      };
    });
  }

  function decodeToken(token) {
    var parts = String(token || '').trim().split('.');
    if (parts.length < 2) throw new Error('JWT 需要由两段或三段组成（header.payload[.signature]）');

    var headerText;
    var payloadText;
    var header;
    var payload;
    try {
      headerText = b64uDecodeText(parts[0]);
      payloadText = b64uDecodeText(parts[1]);
      header = JSON.parse(headerText);
      payload = JSON.parse(payloadText);
    } catch (e) {
      throw new Error('Token 的 Header 或 Payload 不是合法 JSON');
    }

    var signatureLength = 0;
    if (parts[2]) {
      try { signatureLength = b64uDecode(parts[2]).length; } catch (e) { signatureLength = 0; }
    }

    return {
      header: headerText,
      payload: payloadText,
      headerObject: header,
      payloadObject: payload,
      alg: (header && header.alg) || '未声明',
      signatureLength: signatureLength
    };
  }

  function timeStatus(claims, now) {
    var rows = [];
    if (claims.exp !== undefined) {
      var exp = Number(claims.exp);
      rows.push({ key: 'exp', value: new Date(exp * 1000).toISOString() + (exp * 1000 < now ? '（已过期）' : '（未过期，剩余 ' + Math.ceil((exp * 1000 - now) / 1000) + ' 秒）') });
    }
    if (claims.nbf !== undefined) {
      var nbf = Number(claims.nbf);
      rows.push({ key: 'nbf', value: new Date(nbf * 1000).toISOString() + (nbf * 1000 > now ? '（尚未生效）' : '（已生效）') });
    }
    if (claims.iat !== undefined) {
      var iat = Number(claims.iat);
      rows.push({ key: 'iat', value: new Date(iat * 1000).toISOString() + (iat * 1000 > now + 60000 ? '（签发时间在未来）' : '（签发时间正常）') });
    }
    return rows;
  }

  function describeError(error) {
    var raw = error && error.message ? String(error.message) : String(error);
    if (/operationerror|operation error/i.test(raw)) return '签名校验失败：密钥不匹配或 Token 被篡改';
    if (/dataerror|data error/i.test(raw)) return '密钥或数据格式不正确';
    if (/not supported|notsupported/i.test(raw)) return '当前浏览器不支持该算法';
    return raw;
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-key',
      title: 'JWT 解码 / 签名 / 验签',
      desc: '本地解码 JWT，或使用 WebCrypto 生成与校验 HS256/384/512、RS256/384/512 Token。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var modeSeg = ui.segmented([
      { value: 'sign', label: '签名' },
      { value: 'verify', label: '验签' },
      { value: 'decode', label: '解码' }
    ], { value: 'sign', ariaLabel: '操作', onChange: function () { updateMode(); run(); } });
    options.appendChild(modeSeg.root);

    var algSel = ui.el('select', 't-select');
    Object.keys(ALGS).forEach(function (key) {
      var opt = ui.el('option', '', ALGS[key].label); opt.value = key; algSel.appendChild(opt);
    });
    var algField = ui.field('算法', algSel);
    options.appendChild(algField);
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      if (modeSeg.value === 'verify' || modeSeg.value === 'decode') {
        if (SAMPLE_TOKEN) {
          tokenInput.value = SAMPLE_TOKEN;
          secretInput.value = 'demo-secret';
        }
      } else {
        secretInput.value = 'demo-secret';
        payloadInput.value = jsonPretty({ sub: '1234567890', name: 'Alice', iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 });
      }
      run();
    } }));
    actions.appendChild(ui.miniButton('加 exp', { icon: 'i-clock', onClick: function () {
      try {
        var payload = JSON.parse(payloadInput.value || '{}');
        payload.iat = Math.floor(Date.now() / 1000);
        payload.exp = payload.iat + 3600;
        payloadInput.value = jsonPretty(payload);
      } catch (e) { ui.toast('Payload 不是合法 JSON'); }
    } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      tokenInput.value = ''; payloadInput.value = ''; secretInput.value = ''; err.textContent = '';
      rows.textContent = ''; stats.textContent = ''; output.value = '';
    } }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button';
    runBtn.appendChild(ui.icon('i-sparkles'));
    runBtn.appendChild(document.createTextNode('执行'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('输入'));
    var leftBody = ui.el('div', 't-col-body');

    var headerWrap = ui.el('div', 't-group');
    headerWrap.appendChild(ui.el('p', 't-label', 'Header JSON'));
    var headerInput = ui.textarea('{"alg":"HS256","typ":"JWT"}', { label: 'Header JSON' });
    headerInput.style.minHeight = '70px';
    headerWrap.appendChild(headerInput);
    leftBody.appendChild(headerWrap);

    var payloadWrap = ui.el('div', 't-group');
    payloadWrap.appendChild(ui.el('p', 't-label', 'Payload JSON'));
    var payloadInput = ui.textarea('{"sub":"1234567890","name":"Alice"}', { label: 'Payload JSON' });
    payloadInput.style.minHeight = '130px';
    payloadWrap.appendChild(payloadInput);
    leftBody.appendChild(payloadWrap);

    var tokenWrap = ui.el('div', 't-group');
    tokenWrap.appendChild(ui.el('p', 't-label', 'Token'));
    var tokenInput = ui.textarea('粘贴 JWT…', { label: 'JWT Token' });
    tokenInput.style.minHeight = '110px';
    tokenWrap.appendChild(tokenInput);
    leftBody.appendChild(tokenWrap);

    var secretWrap = ui.el('div', 't-group');
    secretWrap.appendChild(ui.el('p', 't-label', '密钥 / PEM'));
    var secretInput = ui.textarea('HMAC 密钥，或 RSA 私钥 / 公钥 PEM…', { label: '密钥' });
    secretInput.style.minHeight = '90px';
    secretWrap.appendChild(secretInput);
    leftBody.appendChild(secretWrap);

    var err = ui.el('p', 't-error');
    leftBody.appendChild(err);
    leftBody.appendChild(ui.note('RSA 签名使用 PKCS#8 / SPKI PEM；RS256 需要私钥，验签需要公钥或证书。', 'info', 'i-lock'));
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('结果', { actions: [ui.copyButton(function () { return output.value; }, '复制 Token')] }));
    var rightBody = ui.el('div', 't-col-body');
    var output = ui.textarea('', { readonly: true, label: '生成的 Token' });
    output.classList.add('is-mono-big');
    output.style.minHeight = '120px';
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
    function updateMode() {
      var sign = modeSeg.value === 'sign';
      var decode = modeSeg.value === 'decode';
      headerWrap.hidden = !sign;
      payloadWrap.hidden = !sign;
      tokenWrap.hidden = sign;
      algField.hidden = !sign;
      secretWrap.hidden = decode;
      output.parentNode.parentNode.hidden = false;
    }

    function syncHeaderAlg() {
      try {
        var header = JSON.parse(headerInput.value || '{}');
        header.alg = algSel.value;
        if (!header.typ) header.typ = 'JWT';
        headerInput.value = jsonPretty(header);
      } catch (e) { /* 保留用户输入 */ }
    }

    var runId = 0;

    function run() {
      err.textContent = '';
      rows.textContent = '';
      stats.textContent = '';
      output.value = '';
      updateMode();
      var myId = ++runId;
      var mode = modeSeg.value;

      if (mode !== 'decode' && (!window.crypto || !crypto.subtle)) {
        err.textContent = '当前环境不支持 WebCrypto。请通过 https 或 http://localhost 打开页面。';
        return;
      }

      runBtn.disabled = true;
      var work;

      if (mode === 'sign') {
        var header;
        var payload;
        try {
          header = JSON.parse(headerInput.value || '{}');
          payload = JSON.parse(payloadInput.value || '{}');
        } catch (e) {
          err.textContent = 'Header / Payload 必须是合法 JSON：' + (e && e.message ? e.message : '');
          runBtn.disabled = false;
          return;
        }
        if (!header || typeof header !== 'object' || Array.isArray(header)) { err.textContent = 'Header 必须是 JSON 对象'; runBtn.disabled = false; return; }
        if (!payload || typeof payload !== 'object' || Array.isArray(payload)) { err.textContent = 'Payload 必须是 JSON 对象'; runBtn.disabled = false; return; }
        header.alg = algSel.value;
        if (!header.typ) header.typ = 'JWT';

        work = signToken(header, payload, algSel.value, secretInput.value);
      } else if (mode === 'decode') {
        work = Promise.resolve().then(function () { return decodeToken(tokenInput.value); });
      } else {
        work = Promise.resolve().then(function () { return verifyToken(tokenInput.value, secretInput.value); });
      }

      work.then(function (result) {
        if (myId !== runId) return;
        runBtn.disabled = false;
        if (mode === 'sign') {
          output.value = result.token;
          addStat('算法', algSel.value);
          addStat('Token 长度', result.token.length);
          addStat('签名', result.signatureLength + ' 字节');
          addRow('Header', result.header);
          addRow('Payload', result.payload);
          addRow('Token', result.token);
        } else if (mode === 'decode') {
          output.value = tokenInput.value.trim();
          addStat('算法', result.alg);
          addStat('签名长度', result.signatureLength + ' 字节');
          addRow('Header', result.header);
          addRow('Payload', result.payload);
          addRow('说明', '仅解码，未校验签名');
          timeStatus(result.payloadObject || {}, Date.now()).forEach(function (item) {
            addRow(item.key, item.value);
          });
        } else {
          output.value = tokenInput.value.trim();
          addStat('签名', result.valid ? '有效' : '无效');
          addStat('算法', result.alg);
          addStat('签名长度', result.signatureLength + ' 字节');
          addRow('签名校验', result.valid ? '通过' : '失败（密钥不匹配或 Token 被篡改）');
          addRow('Header', result.header);
          addRow('Payload', result.payload);
          timeStatus(result.payloadObject || {}, Date.now()).forEach(function (item) {
            addRow(item.key, item.value);
          });
        }
      }).catch(function (error) {
        if (myId !== runId) return;
        runBtn.disabled = false;
        err.textContent = describeError(error);
      });
    }

    runBtn.addEventListener('click', run);
    modeSeg.root.addEventListener('change', run);
    algSel.addEventListener('change', function () { syncHeaderAlg(); run(); });
    payloadInput.addEventListener('input', function () { /* 保留输入，不自动重签 */ });

    var now = Math.floor(Date.now() / 1000);
    headerInput.value = jsonPretty({ alg: 'HS256', typ: 'JWT' });
    payloadInput.value = jsonPretty({ sub: '1234567890', name: 'Alice', iat: now, exp: now + 3600 });
    secretInput.value = 'demo-secret';
    updateMode();
    run();

    return {
      root: root,
      run: run,
      focus: function () { (modeSeg.value === 'sign' ? payloadInput : tokenInput).focus(); },
      find: function () { var node = modeSeg.value === 'sign' ? payloadInput : tokenInput; node.focus(); node.select(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'jwt-sign',
    group: '加解密',
    title: 'JWT 解码 / 签名 / 验签',
    desc: '本地解码 JWT，或用 WebCrypto 签名与校验 HS256/384/512、RS256/384/512',
    icon: 'i-key',
    keywords: ['jwt', 'jose', 'decode', 'sign', 'verify', 'hs256', 'rs256', 'token', '解码', '签名', '验签'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '执行' },
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
