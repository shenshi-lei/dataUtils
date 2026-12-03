/* =========================================================
 * 工具：JSON <> YAML
 * 轻量本地互转，支持常见 YAML 子集（标量、对象、数组、缩进、注释、引号、块标量）。
 * 不依赖第三方库；不追求完整 YAML 1.2 规范。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  function isPlainObject(v) { return v && typeof v === 'object' && !Array.isArray(v); }

  function yamlQuote(str) {
    var s = String(str);
    if (s === '' || /[\n\r\t]/.test(s) || /^\s|\s$/.test(s) || /^[-?:,\[\]{}#&*!|>'"%@`]/.test(s) || /:\s/.test(s) || /\s#/.test(s) || /^(true|false|null|~|yes|no|on|off)$/i.test(s) || /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(s)) {
      return '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t') + '"';
    }
    return s;
  }

  function jsonToYaml(value, indent, level) {
    indent = indent || '  ';
    level = level || 0;
    var pad = new Array(level + 1).join(indent);
    var pad2 = new Array(level + 2).join(indent);

    if (value === null) return 'null';
    if (value === true) return 'true';
    if (value === false) return 'false';
    if (typeof value === 'number') return isFinite(value) ? String(value) : 'null';
    if (typeof value === 'string') return yamlQuote(value);

    if (Array.isArray(value)) {
      if (!value.length) return '[]';
      return value.map(function (item) {
        if (isPlainObject(item) || Array.isArray(item)) {
          var rendered = jsonToYaml(item, indent, level + 1);
          var lines = String(rendered).split('\n');
          // first line after dash
          return pad + '- ' + lines[0] + (lines.length > 1 ? '\n' + lines.slice(1).map(function (l) { return pad + '  ' + l.replace(new RegExp('^' + pad2.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')), ''); }).join('\n') : '');
        }
        return pad + '- ' + jsonToYaml(item, indent, level + 1);
      }).join('\n');
    }

    if (isPlainObject(value)) {
      var keys = Object.keys(value);
      if (!keys.length) return '{}';
      return keys.map(function (k) {
        var v = value[k];
        var key = yamlQuote(k);
        if (isPlainObject(v) || Array.isArray(v)) {
          var r = jsonToYaml(v, indent, level + 1);
          if (r === '[]' || r === '{}') return pad + key + ': ' + r;
          return pad + key + ':\n' + r;
        }
        return pad + key + ': ' + jsonToYaml(v, indent, level + 1);
      }).join('\n');
    }
    return 'null';
  }

  /* -------- simple YAML parser (subset) -------- */
  function stripYamlComment(line) {
    var inSingle = false, inDouble = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === "'" && !inDouble) inSingle = !inSingle;
      else if (ch === '"' && !inSingle) inDouble = !inDouble;
      else if (ch === '#' && !inSingle && !inDouble) {
        if (i === 0 || /\s/.test(line[i - 1])) return line.slice(0, i).replace(/\s+$/, '');
      }
    }
    return line;
  }

  function parseScalar(raw) {
    var s = String(raw).trim();
    if (s === '' || s === 'null' || s === '~' || s === 'Null' || s === 'NULL') return null;
    if (s === 'true' || s === 'True' || s === 'TRUE') return true;
    if (s === 'false' || s === 'False' || s === 'FALSE') return false;
    if (/^[-+]?(?:0|[1-9]\d*)(?:\.\d+)?(?:e[-+]?\d+)?$/i.test(s)) {
      var n = Number(s);
      if (isFinite(n)) return n;
    }
    if ((s[0] === '"' && s[s.length - 1] === '"') || (s[0] === "'" && s[s.length - 1] === "'")) {
      var inner = s.slice(1, -1);
      if (s[0] === '"') {
        inner = inner.replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
      } else {
        inner = inner.replace(/''/g, "'");
      }
      return inner;
    }
    if (s === '[]') return [];
    if (s === '{}') return {};
    return s;
  }

  function countIndent(line) {
    var m = line.match(/^ */);
    return m ? m[0].length : 0;
  }

  function yamlToJson(text) {
    var lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
    // remove empty/comment-only lines but keep track? easier: preprocess
    var rows = [];
    for (var i = 0; i < lines.length; i++) {
      var raw = stripYamlComment(lines[i]);
      if (/^\s*$/.test(raw)) continue;
      if (/^\s*---\s*$/.test(raw) || /^\s*\.\.\.\s*$/.test(raw)) continue;
      rows.push({ indent: countIndent(raw), text: raw.replace(/^\s*/, ''), line: i + 1 });
    }
    if (!rows.length) return null;

    var idx = 0;
    function peek() { return rows[idx]; }
    function next() { return rows[idx++]; }

    function parseBlock(minIndent) {
      var row = peek();
      if (!row || row.indent < minIndent) return undefined;
      if (row.text.charAt(0) === '-') return parseArray(row.indent);
      return parseObject(row.indent);
    }

    function parseArray(indent) {
      var arr = [];
      while (peek() && peek().indent === indent && peek().text.charAt(0) === '-') {
        var row = next();
        var rest = row.text.slice(1);
        if (rest !== '' && rest.charAt(0) !== ' ') throw new Error('第 ' + row.line + ' 行：数组项 "-" 后需要空格');
        rest = rest.replace(/^ /, '');
        if (rest === '') {
          var child = parseBlock(indent + 1);
          arr.push(child === undefined ? null : child);
        } else if (rest.indexOf(':') !== -1 && /^[^'"{\[]/.test(rest.split(':')[0]) && /:\s|:$/.test(rest)) {
          // inline object start in array item: "- key: val"
          var obj = {};
          parseObjectPairInto(obj, rest, row.line);
          var child2 = parseObjectContinuation(obj, indent + 2);
          arr.push(child2);
        } else {
          arr.push(parseScalar(rest));
        }
      }
      return arr;
    }

    function parseObjectPairInto(obj, text, lineNo) {
      var m = text.match(/^([^:]+?):(?:\s+(.*))?$/);
      if (!m) throw new Error('第 ' + lineNo + ' 行：无效对象键值');
      var key = parseScalar(m[1].trim());
      if (typeof key !== 'string' && typeof key !== 'number') key = String(m[1].trim());
      var rest = m[2] === undefined ? '' : m[2];
      if (rest === '') { obj[key] = undefined; return key; }
      if (rest === '|' || rest === '>') { obj[key] = { __block: rest }; return key; }
      obj[key] = parseScalar(rest);
      return key;
    }

    function parseObjectContinuation(obj, childIndent) {
      while (peek() && peek().indent >= childIndent && peek().text.charAt(0) !== '-') {
        // check if this belongs to current object level? childIndent is expected for nested keys
        var r = peek();
        if (r.indent < childIndent) break;
        if (r.indent > childIndent) {
          // nested block for last undefined key
          break;
        }
        var row = next();
        var lastKey = parseObjectPairInto(obj, row.text, row.line);
        if (obj[lastKey] && obj[lastKey].__block) {
          obj[lastKey] = parseBlockScalar(row.indent + 1, obj[lastKey].__block);
        } else if (obj[lastKey] === undefined) {
          var child = parseBlock(row.indent + 1);
          obj[lastKey] = child === undefined ? null : child;
        }
      }
      return obj;
    }

    function parseObject(indent) {
      var obj = {};
      while (peek() && peek().indent === indent && peek().text.charAt(0) !== '-') {
        var row = next();
        var key = parseObjectPairInto(obj, row.text, row.line);
        if (obj[key] && obj[key].__block) {
          obj[key] = parseBlockScalar(indent + 1, obj[key].__block);
        } else if (obj[key] === undefined) {
          var child = parseBlock(indent + 1);
          obj[key] = child === undefined ? null : child;
        }
      }
      return obj;
    }

    function parseBlockScalar(minIndent, style) {
      var blockLines = [];
      while (peek() && peek().indent >= minIndent) {
        var r = next();
        blockLines.push(r.text.replace(/^ */, function (m) { return m; }));
      }
      // reconstruct preserving relative indentation from minIndent by using original lines
      // simplified: join lines
      var text = blockLines.join(style === '|' ? '\n' : ' ');
      return text;
    }

    var result = parseBlock(rows[0].indent);
    if (idx < rows.length) throw new Error('第 ' + rows[idx].line + ' 行：无法解析，请检查缩进或格式');
    return result;
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({ icon: 'i-code', title: 'JSON <> YAML', desc: 'JSON 与 YAML 互转（常见子集）。纯本地转换，不依赖第三方库；复杂 YAML 1.2 特性可能不支持。', search: true }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');
    var modeSeg = ui.segmented([
      { value: 'json2yaml', label: 'JSON → YAML' },
      { value: 'yaml2json', label: 'YAML → JSON' }
    ], { value: 'json2yaml', ariaLabel: '转换方向', onChange: run });
    options.appendChild(modeSeg.root);
    toolbar.appendChild(options);
    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      if (modeSeg.value === 'json2yaml') inputArea.value = '{\n  "name": "dataUtils",\n  "offline": true,\n  "tools": ["json", "yaml", "diff"]\n}';
      else inputArea.value = 'name: dataUtils\noffline: true\ntools:\n  - json\n  - yaml\n  - diff\n';
      run();
    }}));
    actions.appendChild(ui.miniButton('交换', { icon: 'i-replace', onClick: function () {
      var out = outputArea.value;
      modeSeg.setValue(modeSeg.value === 'json2yaml' ? 'yaml2json' : 'json2yaml');
      inputArea.value = out;
      run();
    }}));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () { inputArea.value = ''; outputArea.value = ''; errorBox.textContent = ''; stats.textContent=''; } }));
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: function () { var ext = modeSeg.value === 'json2yaml' ? 'yaml' : 'json'; var blob=new Blob([outputArea.value||''],{type:'text/plain;charset=utf-8'}); var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='data.'+ext; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(a.href);},0); } }));
    var runBtn = ui.el('button', 'btn btn-primary btn-sm');
    runBtn.type = 'button'; runBtn.appendChild(ui.icon('i-sparkles')); runBtn.appendChild(document.createTextNode('转换'));
    actions.appendChild(runBtn);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    var cols = ui.el('div', 't-cols');
    var left = ui.el('section', 't-col');
    left.appendChild(ui.colHead('输入', { actions: [ui.copyButton(function () { return inputArea.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var inputArea = ui.textarea('', { label: '输入' });
    inputArea.classList.add('is-mono-big');
    leftBody.appendChild(inputArea);
    var errorBox = ui.el('p', 't-error');
    leftBody.appendChild(errorBox);
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('输出', { actions: [ui.copyButton(function () { return outputArea.value; }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var outputArea = ui.textarea('', { readonly: true, label: '输出' });
    outputArea.classList.add('is-mono-big');
    rightBody.appendChild(outputArea);
    var stats = ui.el('div', 't-stats'); rightBody.appendChild(stats);
    var note = ui.el('div', 't-note is-warn');
    note.appendChild(ui.icon('i-alert'));
    note.appendChild(ui.el('span', '', 'YAML 支持为常见子集：对象、数组、标量、引号、注释、简单块标量。锚点/别名/多文档/复杂标签等高级特性不保证支持。'));
    rightBody.appendChild(note);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    function run() {
      errorBox.textContent = ''; stats.textContent = '';
      var raw = inputArea.value;
      if (!raw.trim()) { outputArea.value = ''; return; }
      try {
        if (modeSeg.value === 'json2yaml') {
          var obj = JSON.parse(raw);
          outputArea.value = jsonToYaml(obj);
          stats.appendChild(ui.el('span', 't-stat', 'JSON → YAML'));
        } else {
          var obj2 = yamlToJson(raw);
          outputArea.value = JSON.stringify(obj2, null, 2);
          stats.appendChild(ui.el('span', 't-stat', 'YAML → JSON'));
        }
        stats.appendChild(ui.el('span', 't-stat', outputArea.value.length + ' 字符'));
        stats.appendChild(ui.el('span', 't-stat', outputArea.value.replace(/\r\n?/g,'\n').split('\n').length + ' 行'));
      } catch (e) {
        outputArea.value = '';
        errorBox.textContent = (e && e.message) ? e.message : String(e);
      }
    }

    runBtn.addEventListener('click', run);
    inputArea.addEventListener('input', ui.debounce(run, 250));
    inputArea.value = '{\n  "name": "dataUtils",\n  "offline": true,\n  "tools": ["json", "yaml", "diff"]\n}';
    run();

    return { root: root, run: run, focus: function () { inputArea.focus(); }, find: function () { inputArea.focus(); return true; } };
  }

  var instance = null;
  TB.register({
    id: 'json-yaml',
    group: '数据格式',
    title: 'JSON <> YAML',
    desc: 'JSON 与 YAML 常见子集互转，纯本地转换',
    icon: 'i-code',
    keywords: ['json', 'yaml', 'yml', '转换', 'convert'],
    shortcuts: [{ keys: ['Ctrl', 'Enter'], label: '转换' }, { keys: ['Ctrl', 'F'], label: '查找' }],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();