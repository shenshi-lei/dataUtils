const fs=require('fs');
const p='D:/myWorkspace/dataUtils/js/tools/password.js';
let c=fs.readFileSync(p,'utf8');
const oldGen=`  function generate(opts) {
    var pool = '';
    if (opts.lower) pool += LOWER;
    if (opts.upper) pool += UPPER;
    if (opts.digits) pool += DIGITS;
    if (opts.symbols) pool += SYMBOLS;
    if (!pool) pool = LOWER + DIGITS;
    var len = Math.max(4, Math.min(128, opts.length || 16));
    var out = '';
    var required = [];
    if (opts.lower) required.push(LOWER[randomInt(LOWER.length)]);
    if (opts.upper) required.push(UPPER[randomInt(UPPER.length)]);
    if (opts.digits) required.push(DIGITS[randomInt(DIGITS.length)]);
    if (opts.symbols) required.push(SYMBOLS[randomInt(SYMBOLS.length)]);
    for (var i = 0; i < len; i++) out += pool[randomInt(pool.length)];
    // ensure required chars present
    var arr = out.split('');
    for (var j = 0; j < required.length && j < arr.length; j++) arr[j] = required[j];
    // shuffle
    for (var k = arr.length - 1; k > 0; k--) {
      var r = randomInt(k + 1);
      var tmp = arr[k]; arr[k] = arr[r]; arr[r] = tmp;
    }
    return arr.join('');
  }`;
const newGen=`  function generate(opts) {
    var lower = LOWER, upper = UPPER, digits = DIGITS, symbols = SYMBOLS;
    if (opts.noAmbig) { lower = lower.replace(/[l]/g,''); upper = upper.replace(/[IO]/g,''); digits = digits.replace(/[01]/g,''); symbols = symbols.replace(/[|\\'" + '"' + "\`]/g,''); }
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
  }`;
if(!c.includes(oldGen)){ console.error('gen'); process.exit(2); }
c=c.replace(oldGen,newGen);

const oldOpts=`    var optWrap = ui.el('div', 't-inline');
    optWrap.style.flexWrap = 'wrap';
    var lowerBox = ui.checkbox('小写 a-z', { checked: true });
    var upperBox = ui.checkbox('大写 A-Z', { checked: true });
    var digitBox = ui.checkbox('数字 0-9', { checked: true });
    var symBox = ui.checkbox('符号', { checked: true });
    [lowerBox, upperBox, digitBox, symBox].forEach(function (b) { optWrap.appendChild(b.label); });
    rightBody.appendChild(optWrap);`;
const newOpts=`    var optWrap = ui.el('div', 't-inline');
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
    rightBody.appendChild(ui.field('生成数量', countInput));`;
if(c.includes(oldOpts)) c=c.replace(oldOpts,newOpts); else console.error('opts');

const oldDo=`    function doGenerate() {
      var pw = generate({
        length: parseInt(lenInput.value, 10) || 16,
        lower: lowerBox.input.checked,
        upper: upperBox.input.checked,
        digits: digitBox.input.checked,
        symbols: symBox.input.checked
      });
      genOutput.value = pw;
      var r = scorePassword(pw);
      genMeta.textContent = '';
      genMeta.appendChild(ui.el('span', 't-stat', '强度: ' + r.label));
      genMeta.appendChild(ui.el('span', 't-stat', r.entropy.toFixed(1) + ' bits'));
    }`;
const newDo=`    function doGenerate() {
      var count = Math.max(1, Math.min(20, parseInt(countInput.value, 10) || 1));
      countInput.value = count;
      var opts = { length: parseInt(lenInput.value, 10) || 16, lower: lowerBox.input.checked, upper: upperBox.input.checked, digits: digitBox.input.checked, symbols: symBox.input.checked, noAmbig: noAmbigBox.input.checked };
      var out = [];
      for (var i = 0; i < count; i++) out.push(generate(opts));
      genOutput.value = out.join('\\n');
      var r = scorePassword(out[0] || '');
      genMeta.textContent = '';
      genMeta.appendChild(ui.el('span', 't-stat', '数量: ' + count));
      genMeta.appendChild(ui.el('span', 't-stat', '强度: ' + r.label));
      genMeta.appendChild(ui.el('span', 't-stat', r.entropy.toFixed(1) + ' bits'));
    }`;
if(c.includes(oldDo)) c=c.replace(oldDo,newDo); else console.error('do');

const oldBind=`    [lowerBox.input, upperBox.input, digitBox.input, symBox.input, lenInput].forEach(function (n) { n.addEventListener('change', doGenerate); });`;
const newBind=`    [lowerBox.input, upperBox.input, digitBox.input, symBox.input, noAmbigBox.input, lenInput, countInput].forEach(function (n) { n.addEventListener('change', doGenerate); n.addEventListener('input', ui.debounce(doGenerate, 120)); });`;
if(c.includes(oldBind)) c=c.replace(oldBind,newBind);
fs.writeFileSync(p,c);
console.log('ok');