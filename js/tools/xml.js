/* =========================================================
 * 工具：XML 格式化 / 校验
 * XML 美化、压缩、合法性检查与 XML → JSON。纯本地。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  function tokenize(source) {
    var tokens = [];
    var i = 0;
    var length = source.length;

    function readUntil(marker, from) {
      var end = source.indexOf(marker, from);
      if (end === -1) throw new Error('未闭合的 ' + marker);
      return { text: source.slice(from, end + marker.length), end: end + marker.length };
    }

    while (i < length) {
      var lt = source.indexOf('<', i);
      if (lt === -1) {
        tokens.push({ type: 'text', value: source.slice(i) });
        break;
      }
      if (lt > i) tokens.push({ type: 'text', value: source.slice(i, lt) });

      if (source.substr(lt, 4) === '<!--') {
        var comment = readUntil('-->', lt);
        tokens.push({ type: 'comment', value: comment.text });
        i = comment.end;
        continue;
      }
      if (source.substr(lt, 9) === '<![CDATA[') {
        var cdata = readUntil(']]>', lt);
        tokens.push({ type: 'cdata', value: cdata.text });
        i = cdata.end;
        continue;
      }
      if (source.substr(lt, 2) === '<?') {
        var pi = readUntil('?>', lt);
        tokens.push({ type: 'decl', value: pi.text });
        i = pi.end;
        continue;
      }
      if (source.substr(lt, 2) === '<!') {
        var depth = 0;
        var j = lt + 2;
        var quote = '';
        for (; j < length; j++) {
          var ch = source.charAt(j);
          if (quote) {
            if (ch === quote) quote = '';
          } else if (ch === '"' || ch === "'") {
            quote = ch;
          } else if (ch === '[') {
            depth++;
          } else if (ch === ']') {
            depth--;
          } else if (ch === '>' && depth <= 0) {
            break;
          }
        }
        if (j >= length) throw new Error('未闭合的 <! 声明');
        tokens.push({ type: 'decl', value: source.slice(lt, j + 1) });
        i = j + 1;
        continue;
      }

      var end = lt + 1;
      var q = '';
      for (; end < length; end++) {
        var c = source.charAt(end);
        if (q) {
          if (c === q) q = '';
        } else if (c === '"' || c === "'") {
          q = c;
        } else if (c === '>') {
          break;
        }
      }
      if (end >= length) throw new Error('未闭合的标签');
      tokens.push({ type: 'tag', value: source.slice(lt, end + 1) });
      i = end + 1;
    }

    return tokens;
  }

  function tagInfo(tag) {
    var value = String(tag);
    if (/^<\//.test(value)) return { kind: 'close', name: (value.match(/^<\/\s*([^\s>]+)/) || [])[1] || '' };
    if (/\/>\s*$/.test(value)) return { kind: 'self', name: (value.match(/^<\s*([^\s/>]+)/) || [])[1] || '' };
    return { kind: 'open', name: (value.match(/^<\s*([^\s/>]+)/) || [])[1] || '' };
  }

  function formatXml(source, indentText, removeComments) {
    var tokens = tokenize(source);
    var depth = 0;
    var out = [];
    var stack = [];

    tokens.forEach(function (token) {
      if (token.type === 'text') {
        var text = token.value.trim();
        if (!text) return;
        out.push(indentText.repeat(depth) + text);
        return;
      }
      if (token.type === 'comment') {
        if (removeComments) return;
        out.push(indentText.repeat(depth) + token.value);
        return;
      }
      if (token.type === 'cdata' || token.type === 'decl') {
        out.push(indentText.repeat(depth) + token.value);
        return;
      }

      var info = tagInfo(token.value);
      if (info.kind === 'close') {
        depth = Math.max(0, depth - 1);
        out.push(indentText.repeat(depth) + token.value);
        if (stack.length && stack[stack.length - 1] === info.name) stack.pop();
        return;
      }
      if (info.kind === 'self') {
        out.push(indentText.repeat(depth) + token.value);
        return;
      }
      out.push(indentText.repeat(depth) + token.value);
      depth++;
      stack.push(info.name);
    });

    if (stack.length) throw new Error('标签未闭合：<' + stack[stack.length - 1] + '>');
    return out.join('\n');
  }

  function minifyXml(source, removeComments) {
    var tokens = tokenize(source);
    var out = '';
    tokens.forEach(function (token) {
      if (token.type === 'text') {
        var text = token.value.trim();
        if (text) out += text;
        return;
      }
      if (token.type === 'comment' && removeComments) return;
      out += token.value;
    });
    return out;
  }

  function parseXml(source) {
    var doc = new DOMParser().parseFromString(source, 'application/xml');
    var errorNode = doc.querySelector('parsererror');
    if (errorNode) {
      var message = (errorNode.textContent || 'XML 格式错误').replace(/\s+/g, ' ').trim();
      var lineMatch = /line\s+(\d+)/i.exec(message);
      var colMatch = /column\s+(\d+)/i.exec(message);
      var short = message;
      if (lineMatch) short = '第 ' + lineMatch[1] + ' 行' + (colMatch ? '，第 ' + colMatch[1] + ' 列' : '') + '：XML 格式错误';
      throw new Error(short + (message && message !== short ? '\n' + message : ''));
    }
    return doc;
  }

  function analyze(doc) {
    var elements = doc.getElementsByTagName('*');
    var attrs = 0;
    var maxDepth = 0;
    for (var i = 0; i < elements.length; i++) {
      attrs += elements[i].attributes.length;
      var depth = 0;
      var node = elements[i];
      while (node && node.nodeType === 1) { depth++; node = node.parentNode; }
      if (depth > maxDepth) maxDepth = depth;
    }
    return { elements: elements.length, attrs: attrs, depth: maxDepth };
  }

  function nodeToJson(node) {
    if (node.nodeType === 3 || node.nodeType === 4) return node.nodeValue;
    if (node.nodeType === 8) return undefined;

    var obj = {};
    var attrs = node.attributes || [];
    for (var i = 0; i < attrs.length; i++) {
      obj['@' + attrs[i].name] = attrs[i].value;
    }

    var children = node.childNodes || [];
    var texts = [];
    for (var c = 0; c < children.length; c++) {
      var child = children[c];
      if (child.nodeType === 3 || child.nodeType === 4) {
        var value = (child.nodeValue || '').trim();
        if (value) texts.push(value);
        continue;
      }
      if (child.nodeType !== 1) continue;

      var name = child.nodeName;
      var childValue = nodeToJson(child);
      if (Object.prototype.hasOwnProperty.call(obj, name)) {
        if (!Array.isArray(obj[name])) obj[name] = [obj[name]];
        obj[name].push(childValue);
      } else {
        obj[name] = childValue;
      }
    }

    var text = texts.join(' ');
    if (!Object.keys(obj).length) return text;
    if (text) obj['#text'] = text;
    return obj;
  }

  function xmlToJson(source) {
    var doc = parseXml(source);
    var root = doc.documentElement;
    var result = {};
    result[root.nodeName] = nodeToJson(root);
    return JSON.stringify(result, null, 2);
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-file',
      title: 'XML 格式化 / 校验',
      desc: 'XML 美化、压缩、合法性检查与 XML → JSON 转换。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var modeSeg = ui.segmented([
      { value: 'format', label: '格式化' },
      { value: 'minify', label: '压缩' },
      { value: 'json', label: '转 JSON' },
      { value: 'validate', label: '校验' }
    ], { value: 'format', ariaLabel: '操作', onChange: run });
    options.appendChild(modeSeg.root);

    var indentSel = ui.el('select', 't-select');
    [['  ', '2 空格'], ['    ', '4 空格'], ['\t', 'Tab']].forEach(function (item) {
      var opt = ui.el('option', '', item[1]); opt.value = item[0]; indentSel.appendChild(opt);
    });
    var indentField = ui.field('缩进', indentSel);
    options.appendChild(indentField);

    var commentBox = ui.checkbox('移除注释', { checked: false });
    options.appendChild(commentBox.label);
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      input.value = '<?xml version="1.0" encoding="UTF-8"?>\n<note id="1">\n  <to>Alice</to>\n  <from>Bob</from>\n  <body>Hello &amp; welcome</body>\n  <tags><tag>a</tag><tag>b</tag></tags>\n</note>';
      run();
    } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      input.value = ''; output.value = ''; err.textContent = ''; stats.textContent = ''; rows.textContent = '';
    } }));
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: function () {
      if (!output.value) { ui.toast('没有可下载的内容'); return; }
      var ext = modeSeg.value === 'json' ? 'json' : 'xml';
      ui.downloadText('data.' + ext, output.value, 'text/plain;charset=utf-8');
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
    left.appendChild(ui.colHead('输入', { actions: [ui.copyButton(function () { return input.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.textarea('粘贴 XML…', { label: 'XML 输入' });
    input.classList.add('is-mono-big');
    leftBody.appendChild(input);
    var err = ui.el('p', 't-error');
    leftBody.appendChild(err);
    leftBody.appendChild(ui.note('格式化只调整标签之间的空白，不会修改标签与属性；依赖空白的文本内容请谨慎使用。', 'info', 'i-lock'));
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('输出', { actions: [ui.copyButton(function () { return output.value; }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var output = ui.textarea('', { readonly: true, label: '处理结果' });
    output.classList.add('is-mono-big');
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

    function run() {
      err.textContent = '';
      rows.textContent = '';
      stats.textContent = '';
      output.value = '';

      var raw = input.value;
      if (!raw.trim()) return;

      var mode = modeSeg.value;
      indentField.hidden = mode !== 'format';
      commentBox.label.hidden = mode === 'json' || mode === 'validate';

      try {
        if (mode === 'validate') {
          var doc = parseXml(raw);
          var info = analyze(doc);
          output.value = 'XML 格式合法\n根元素：<' + doc.documentElement.nodeName + '>';
          addStat('元素', info.elements);
          addStat('属性', info.attrs);
          addStat('最大深度', info.depth);
          addRow('根元素', doc.documentElement.nodeName);
          addRow('元素数量', info.elements);
          addRow('属性数量', info.attrs);
          addRow('最大嵌套深度', info.depth);
          addRow('输入大小', ui.formatBytes(new TextEncoder().encode(raw).length));
          return;
        }

        if (mode === 'json') {
          output.value = xmlToJson(raw);
          var doc2 = parseXml(raw);
          var info2 = analyze(doc2);
          addStat('元素', info2.elements);
          addStat('JSON 字符', output.value.length);
          addRow('根元素', doc2.documentElement.nodeName);
          addRow('元素数量', info2.elements);
          addRow('属性数量', info2.attrs);
          return;
        }

        if (mode === 'minify') {
          output.value = minifyXml(raw, commentBox.input.checked);
        } else {
          output.value = formatXml(raw, indentSel.value, commentBox.input.checked);
        }

        var doc3 = parseXml(output.value);
        var info3 = analyze(doc3);
        addStat('元素', info3.elements);
        addStat('属性', info3.attrs);
        addStat('输出大小', ui.formatBytes(new TextEncoder().encode(output.value).length));
        addRow('根元素', doc3.documentElement.nodeName);
        addRow('元素数量', info3.elements);
        addRow('属性数量', info3.attrs);
        addRow('最大嵌套深度', info3.depth);
      } catch (e) {
        err.textContent = e && e.message ? e.message : String(e);
      }
    }

    runBtn.addEventListener('click', run);
    modeSeg.root.addEventListener('change', run);
    indentSel.addEventListener('change', run);
    commentBox.input.addEventListener('change', run);
    input.addEventListener('input', ui.debounce(run, 320));

    input.value = '<?xml version="1.0" encoding="UTF-8"?>\n<note id="1">\n  <to>Alice</to>\n  <from>Bob</from>\n  <body>Hello &amp; welcome</body>\n  <tags><tag>a</tag><tag>b</tag></tags>\n</note>';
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
    id: 'xml',
    group: '数据格式',
    title: 'XML 格式化 / 校验',
    desc: 'XML 美化、压缩、合法性检查与 XML → JSON',
    icon: 'i-file',
    keywords: ['xml', 'format', 'minify', 'validate', 'json', '格式化', '校验', '美化'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '执行' },
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
