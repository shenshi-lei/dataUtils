/* =========================================================
 * 工具：密码强度 / 生成
 * 评估密码强度（熵估算、规则检查）并生成随机密码。
 * 纯本地计算。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var LOWER = 'abcdefghijklmnopqrstuvwxyz';
  var DIGITS = '0123456789';
  var SYMBOLS = '!@#$%^&*()-_=+[]{};:,.<>?/|~';

  function charsetSize(pw) {
    var size = 0;
    if (/[a-z]/.test(pw)) size += 26;
    if (/[A-Z]/.test(pw)) size += 26;
    if (/[0-9]/.test(pw)) size += 10;
    if (/[^a-zA-Z0-9]/.test(pw)) size += 33;
    return size || 1;
  }

  function estimateEntropy(pw) {
    if (!pw) return 0;
    var size = charsetSize(pw);
    return pw.length * Math.log2(size);
  }

  function scorePassword(pw) {
    var issues = [];
    var suggestions = [];
    if (!pw) return { score: 0, label: '空', entropy: 0, issues: ['请输入密码'], suggestions: ['使用至少 12 位随机字符'], level: 'danger' };

    var entropy = estimateEntropy(pw);
    var score = 0;
    if (pw.length >= 8) score += 1; else issues.push('长度少于 8 位');
    if (pw.length >= 12) score += 1; else suggestions.push('建议至少 12 位');
    if (pw.length >= 16) score += 1;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1; else suggestions.push('混合大小写字母');
    if (/[0-9]/.test(pw)) score += 1; else suggestions.push('加入数字');
    if (/[^a-zA-Z0-9]/.test(pw)) score += 1; else suggestions.push('加入符号');
    if (/(.)\1{2,}/.test(pw)) { score -= 1; issues.push('存在重复字符序列'); }
    if (/^(?:1234|abcd|qwer|password|admin)/i.test(pw)) { score -= 2; issues.push('包含常见弱密码模式'); }
    if (entropy >= 60) score += 1;
    if (entropy >= 80) score += 1;

    score = Math.max(0, Math.min(8, score));
    var level = score <= 2 ? 'danger' : score <= 4 ? 'warn' : score <= 6 ? 'ok' : 'strong';
    var label = score <= 2 ? '弱' : score <= 4 ? '一般' : score <= 6 ? '较强' : '强';
    return { score: score, label: label, entropy: entropy, issues: issues, suggestions: suggestions, level: level };
  }

  function randomInt(max) {
    if (max <= 0) return 0;
    var buf = new Uint32Array(1);
    var limit = Math.floor(0x100000000 / max) * max;
    do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
    return buf[0] % max;
  }

  function generate(opts) {
    var lower = LOWER, upper = UPPER, digits = DIGITS, symbols = SYMBOLS;
    if (opts.noAmbig) { lower = lower.replace(/[l]/g, ''); upper = upper.replace(/[IO]/g, ''); digits = digits.replace(/[01]/g, ''); symbols = symbols.replace(/[|`'"]/g, ''); }
    var pool = '';
    if (opts.lower) pool += lower;
    if (opts.upper) pool += upper;
    if (opts.digits) pool += digits;
    if (opts.symbols) pool += symbols;
    if (!pool) pool = lower + upper + digits;
    var len = Math.max(4, Math.min(128, opts.length || 16));
    var required = [];
    if (opts.lower && lower) required.push(lower[randomInt(lower.length)]);
    if (opts.upper && upper) required.push(upper[randomInt(upper.length)]);
    if (opts.digits && digits) required.push(digits[randomInt(digits.length)]);
    if (opts.symbols && symbols) required.push(symbols[randomInt(symbols.length)]);
    var arr = [];
    for (var i = 0; i < len; i++) arr.push(pool[randomInt(pool.length)]);
    for (var j = 0; j < required.length && j < arr.length; j++) arr[j] = required[j];
    for (var k = arr.length - 1; k > 0; k--) { var r = randomInt(k + 1); var tmp = arr[k]; arr[k] = arr[r]; arr[r] = tmp; }
    return arr.join('');
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-lock', title: '密码强度', desc: '评估密码强度（熵估算、规则检查）并生成随机密码。纯本地计算，不上传、不存储。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    toolbar.appendChild(ui.el('div', 't-options'));
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () { pwInput.value='P@ssw0rd!2026-demo'; renderCheck(); pwInput.focus(); } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { pwInput.value = ''; renderCheck(); pwInput.focus(); } }));
    var genBtn = ui.el('button', 'btn btn-primary btn-sm');
    genBtn.type = 'button'; genBtn.appendChild(ui.icon('i-sparkles')); genBtn.appendChild(document.createTextNode('生成密码'));
    actions.appendChild(genBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');

    // left: check
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('强度检查'));
    var leftBody = ui.el('div', 't-col-body');
    var pwInput = ui.el('input', 't-input');
    pwInput.type = 'text';
    pwInput.placeholder = '输入要检查的密码';
    pwInput.setAttribute('aria-label', '密码');
    leftBody.appendChild(ui.field('密码', pwInput, '仅在本地评估，不会发送或存储'));

    var meter = ui.el('div');
    meter.style.height = '8px';
    meter.style.borderRadius = '999px';
    meter.style.background = 'var(--border)';
    meter.style.overflow = 'hidden';
    var meterFill = ui.el('div');
    meterFill.style.height = '100%';
    meterFill.style.width = '0%';
    meterFill.style.transition = 'width .2s ease, background .2s ease';
    meter.appendChild(meterFill);
    leftBody.appendChild(meter);

    var scoreLine = ui.el('div', 't-stats');
    leftBody.appendChild(scoreLine);
    var issueBox = ui.el('div', 't-rows');
    leftBody.appendChild(issueBox);
    left.appendChild(leftBody);

    // right: generate
    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('生成密码', { actions: [ui.copyButton(function () { return genOutput.value; }, '复制')] }));
    var rightBody = ui.el('div', 't-col-body');
    var lenInput = ui.el('input', 't-input');
    lenInput.type = 'number'; lenInput.min = '4'; lenInput.max = '128'; lenInput.value = '16';
    lenInput.setAttribute('aria-label', '密码长度');
    rightBody.appendChild(ui.field('长度', lenInput));
    var optWrap = ui.el('div', 't-inline');
    optWrap.style.flexWrap = 'wrap';
    var lowerBox = ui.checkbox('小写 a-z', { checked: true });
    var upperBox = ui.checkbox('大写 A-Z', { checked: true });
    var digitBox = ui.checkbox('数字 0-9', { checked: true });
    var symBox = ui.checkbox('符号', { checked: true });
    var noAmbigBox = ui.checkbox('排除易混淆', { checked: false });
    [lowerBox, upperBox, digitBox, symBox, noAmbigBox].forEach(function (b) { optWrap.appendChild(b.label); });
    rightBody.appendChild(optWrap);
    var countInput = ui.el('input', 't-input');
    countInput.type = 'number'; countInput.min = '1'; countInput.max = '20'; countInput.value = '1';
    countInput.setAttribute('aria-label', '生成数量');
    rightBody.appendChild(ui.field('生成数量', countInput));
    var genOutput = ui.textarea('', { readonly: true, label: '生成结果' });
    genOutput.style.minHeight = '72px';
    genOutput.style.flex = 'none';
    rightBody.appendChild(genOutput);
    var genMeta = ui.el('div', 't-stats');
    rightBody.appendChild(genMeta);
    var note = ui.el('div', 't-note');
    note.appendChild(ui.icon('i-lock'));
    note.appendChild(ui.el('span', '', '生成使用 crypto.getRandomValues。强度评分为启发式估算，不替代密码管理器或安全策略。'));
    rightBody.appendChild(note);
    right.appendChild(rightBody);

    cols.appendChild(left);
    cols.appendChild(right);
    root.appendChild(cols);

    function renderCheck() {
      var r = scorePassword(pwInput.value);
      var pct = Math.round((r.score / 8) * 100);
      var color = r.level === 'danger' ? 'var(--danger)' : r.level === 'warn' ? 'var(--warning)' : r.level === 'ok' ? 'var(--accent)' : 'var(--success)';
      meterFill.style.width = pct + '%';
      meterFill.style.background = color;
      scoreLine.textContent = '';
      scoreLine.appendChild(ui.el('span', 't-stat', '强度: ' + r.label));
      scoreLine.appendChild(ui.el('span', 't-stat', '熵估算: ' + r.entropy.toFixed(1) + ' bits'));
      scoreLine.appendChild(ui.el('span', 't-stat', '长度: ' + pwInput.value.length));
      issueBox.textContent = '';
      r.issues.forEach(function (it) {
        var row = ui.el('div', 't-row');
        row.appendChild(ui.el('div', 't-row-key', '问题'));
        row.appendChild(ui.el('div', 't-row-val', it));
        issueBox.appendChild(row);
      });
      r.suggestions.forEach(function (it) {
        var row = ui.el('div', 't-row');
        row.appendChild(ui.el('div', 't-row-key', '建议'));
        row.appendChild(ui.el('div', 't-row-val', it));
        issueBox.appendChild(row);
      });
      if (!r.issues.length && !r.suggestions.length && pwInput.value) {
        var row = ui.el('div', 't-row');
        row.appendChild(ui.el('div', 't-row-key', '状态'));
        row.appendChild(ui.el('div', 't-row-val', '看起来不错。仍建议使用密码管理器生成并保存唯一密码。'));
        issueBox.appendChild(row);
      }
    }

    function doGenerate() {
      var count = Math.max(1, Math.min(20, parseInt(countInput.value, 10) || 1));
      countInput.value = count;
      var opts = {
        length: parseInt(lenInput.value, 10) || 16,
        lower: lowerBox.input.checked,
        upper: upperBox.input.checked,
        digits: digitBox.input.checked,
        symbols: symBox.input.checked,
        noAmbig: noAmbigBox.input.checked
      };
      var out = [];
      for (var i = 0; i < count; i++) out.push(generate(opts));
      genOutput.value = out.join('\n');
      var r = scorePassword(out[0] || '');
      genMeta.textContent = '';
      genMeta.appendChild(ui.el('span', 't-stat', '数量: ' + count));
      genMeta.appendChild(ui.el('span', 't-stat', '强度: ' + r.label));
      genMeta.appendChild(ui.el('span', 't-stat', r.entropy.toFixed(1) + ' bits'));
    }

    pwInput.addEventListener('input', ui.debounce(renderCheck, 80));
    genBtn.addEventListener('click', doGenerate);
    [lowerBox.input, upperBox.input, digitBox.input, symBox.input, noAmbigBox.input, lenInput, countInput].forEach(function (n) { n.addEventListener('change', doGenerate); n.addEventListener('input', ui.debounce(doGenerate, 120)); });

    renderCheck();
    doGenerate();

    return { root: root, run: doGenerate, focus: function () { pwInput.focus(); }, find: function () { pwInput.focus(); return true; } };
  }

  var instance = null;
  TB.register({
    id: 'password',
    group: '加解密',
    title: '密码强度',
    desc: '密码强度检查与随机密码生成，本地计算',
    icon: 'i-lock',
    keywords: ['password', 'strength', '密码', '强度', '随机'],
    shortcuts: [{ keys: ['Ctrl', 'Enter'], label: '生成密码' }, { keys: ['Ctrl', 'F'], label: '查找' }],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();