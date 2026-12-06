/* =========================================================
 * 工具：JSON → 代码模型
 * 根据 JSON 推断结构并生成 TypeScript / Go / Java / Python。纯本地。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  function describe(value) {
    if (value === null || value === undefined) return { kind: 'null' };
    if (Array.isArray(value)) {
      var item = { kind: 'unknown' };
      value.forEach(function (entry) { item = merge(item, describe(entry)); });
      return { kind: 'array', item: item };
    }
    if (typeof value === 'object') {
      return {
        kind: 'object',
        fields: Object.keys(value).map(function (key) {
          return { name: key, type: describe(value[key]), optional: false };
        })
      };
    }
    if (typeof value === 'number') return { kind: 'number', integer: Number.isInteger(value) };
    if (typeof value === 'string') return { kind: 'string' };
    if (typeof value === 'boolean') return { kind: 'boolean' };
    return { kind: 'unknown' };
  }

  function typeKey(type) {
    if (type.kind === 'array') return 'array<' + typeKey(type.item) + '>';
    if (type.kind === 'object') {
      return 'object<' + type.fields.map(function (field) { return field.name + ':' + typeKey(field.type); }).join(',') + '>';
    }
    if (type.kind === 'union') return 'union<' + type.types.map(typeKey).join('|') + '>';
    return type.kind;
  }

  function makeUnion(a, b) {
    var list = [];
    var seen = Object.create(null);
    function add(type) {
      if (!type) return;
      if (type.kind === 'union') { type.types.forEach(add); return; }
      var key = typeKey(type);
      if (!seen[key]) { seen[key] = true; list.push(type); }
    }
    add(a); add(b);
    if (list.length === 1) return list[0];
    return { kind: 'union', types: list };
  }

  function merge(a, b) {
    if (a.kind === 'unknown') return b;
    if (b.kind === 'unknown') return a;
    if (a.kind === 'null' && b.kind === 'null') return a;
    if (a.kind === 'null' || b.kind === 'null') return makeUnion(a, b);

    if (a.kind === 'array' && b.kind === 'array') {
      return { kind: 'array', item: merge(a.item, b.item) };
    }

    if (a.kind === 'object' && b.kind === 'object') {
      var map = Object.create(null);
      var order = [];
      a.fields.forEach(function (field) {
        map[field.name] = { name: field.name, type: field.type, optional: field.optional };
        order.push(field.name);
      });
      var bNames = Object.create(null);
      b.fields.forEach(function (field) {
        bNames[field.name] = true;
        if (map[field.name]) map[field.name].type = merge(map[field.name].type, field.type);
        else { map[field.name] = { name: field.name, type: field.type, optional: true }; order.push(field.name); }
      });
      order.forEach(function (name) {
        if (!bNames[name]) map[name].optional = true;
      });
      return { kind: 'object', fields: order.map(function (name) { return map[name]; }) };
    }

    if (a.kind === b.kind) {
      if (a.kind === 'number') return { kind: 'number', integer: a.integer && b.integer };
      return a;
    }

    return makeUnion(a, b);
  }

  function hasNull(type) {
    if (type.kind === 'null') return true;
    if (type.kind === 'union') return type.types.some(hasNull);
    return false;
  }

  function pascal(text) {
    var parts = String(text == null ? '' : text).replace(/[^A-Za-z0-9]+/g, ' ').trim().split(/\s+/);
    var out = parts.map(function (part) { return part.charAt(0).toUpperCase() + part.slice(1); }).join('');
    if (!out) out = 'Value';
    if (/^\d/.test(out)) out = 'T' + out;
    return out;
  }

  function camel(text) {
    var name = pascal(text);
    return name.charAt(0).toLowerCase() + name.slice(1);
  }

  function snake(text) {
    return String(text == null ? '' : text)
      .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
      .replace(/[^A-Za-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .toLowerCase() || 'field';
  }

  function uniqueName(base, used) {
    var name = base;
    var index = 2;
    while (used[name]) { name = base + index; index++; }
    used[name] = true;
    return name;
  }

  function typeNames(root, rootName) {
    var used = Object.create(null);
    var names = Object.create(null);
    function walk(type, hint) {
      if (!type) return;
      if (type.kind === 'object') {
        if (!type.fields.length) return;
        if (!names[typeKey(type)]) names[typeKey(type)] = uniqueName(pascal(hint), used);
        type.fields.forEach(function (field) { walk(field.type, names[typeKey(type)] + ' ' + field.name); });
      } else if (type.kind === 'array') {
        walk(type.item, hint + ' Item');
      } else if (type.kind === 'union') {
        type.types.forEach(function (entry) { walk(entry, hint); });
      }
    }
    walk(root, rootName);
    return names;
  }

  function countFields(type) {
    var count = 0;
    function walk(t) {
      if (!t) return;
      if (t.kind === 'object') {
        count += t.fields.length;
        t.fields.forEach(function (field) { walk(field.type); });
      } else if (t.kind === 'array') walk(t.item);
      else if (t.kind === 'union') t.types.forEach(walk);
    }
    walk(type);
    return count;
  }

  function maxDepth(type) {
    if (!type) return 0;
    if (type.kind === 'object') {
      var depth = 1;
      type.fields.forEach(function (field) { depth = Math.max(depth, 1 + maxDepth(field.type)); });
      return depth;
    }
    if (type.kind === 'array') return 1 + maxDepth(type.item);
    if (type.kind === 'union') return type.types.reduce(function (max, item) { return Math.max(max, maxDepth(item)); }, 0);
    return 0;
  }

  /* ---------------- TypeScript ---------------- */

  function tsName(type, hint, names) {
    var key = typeKey(type);
    if (!names[key]) names[key] = uniqueName(pascal(hint), Object.create(null));
    return names[key];
  }

  function tsType(type, hint, out, names, emitted, optionalFlag) {
    if (type.kind === 'string') return 'string';
    if (type.kind === 'number') return 'number';
    if (type.kind === 'boolean') return 'boolean';
    if (type.kind === 'null') return 'null';
    if (type.kind === 'unknown') return 'unknown';

    if (type.kind === 'array') {
      var item = tsType(type.item, hint, out, names, emitted, optionalFlag);
      if (/[|&]/.test(item)) return '(' + item + ')[]';
      return item + '[]';
    }

    if (type.kind === 'union') {
      var parts = [];
      var seen = Object.create(null);
      type.types.forEach(function (entry) {
        var text = tsType(entry, hint, out, names, emitted, optionalFlag);
        if (!seen[text]) { seen[text] = true; parts.push(text); }
      });
      return parts.join(' | ');
    }

    if (type.kind === 'object') {
      if (!type.fields.length) return 'Record<string, unknown>';
      var name = tsName(type, hint, names);
      if (emitted[name]) return name;
      emitted[name] = true;

      var lines = ['export interface ' + name + ' {'];
      type.fields.forEach(function (field) {
        var fieldType = tsType(field.type, name + ' ' + field.name, out, names, emitted, optionalFlag);
        var key = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(field.name) ? field.name : JSON.stringify(field.name);
        var optional = optionalFlag && field.optional ? '?' : '';
        lines.push('  ' + key + optional + ': ' + fieldType + ';');
      });
      lines.push('}');
      out.push(lines.join('\n'));
      return name;
    }

    return 'unknown';
  }

  function generateTs(root, rootName, optionalFlag) {
    var out = [];
    var names = typeNames(root, rootName);
    var emitted = Object.create(null);

    if (root.kind === 'array') {
      var itemType = tsType(root.item, rootName + ' Item', out, names, emitted, optionalFlag);
      out.push('export type ' + rootName + ' = ' + itemType + '[];');
    } else if (root.kind === 'object') {
      if (!root.fields.length) out.push('export type ' + rootName + ' = Record<string, unknown>;');
      else tsType(root, rootName, out, names, emitted, optionalFlag);
    } else {
      out.push('export type ' + rootName + ' = ' + tsType(root, rootName, out, names, emitted, optionalFlag) + ';');
    }

    return out.join('\n\n');
  }

  /* ---------------- Go ---------------- */

  var GO_ACRONYMS = { id: 'ID', url: 'URL', http: 'HTTP', https: 'HTTPS', api: 'API', ip: 'IP', json: 'JSON', sql: 'SQL', uuid: 'UUID', html: 'HTML', css: 'CSS' };

  function goFieldName(name) {
    var parts = String(name == null ? '' : name).split(/[^A-Za-z0-9]+/).filter(Boolean);
    var out = parts.map(function (part) {
      var lower = part.toLowerCase();
      if (GO_ACRONYMS[lower]) return GO_ACRONYMS[lower];
      return part.charAt(0).toUpperCase() + part.slice(1);
    }).join('');
    if (!out) out = 'Field';
    if (/^\d/.test(out)) out = 'F' + out;
    return out;
  }

  function goTypeFor(type, hint, out, names, emitted) {
    if (type.kind === 'string') return 'string';
    if (type.kind === 'number') return type.integer ? 'int64' : 'float64';
    if (type.kind === 'boolean') return 'bool';
    if (type.kind === 'null' || type.kind === 'unknown' || type.kind === 'union') return 'interface{}';
    if (type.kind === 'array') return '[]' + goTypeFor(type.item, hint, out, names, emitted);
    if (type.kind === 'object') {
      if (!type.fields.length) return 'map[string]interface{}';
      var name = tsName(type, hint, names);
      if (emitted[name]) return name;
      emitted[name] = true;

      var lines = ['type ' + name + ' struct {'];
      var usedFields = Object.create(null);
      type.fields.forEach(function (field) {
        var fieldName = goFieldName(field.name);
        fieldName = uniqueName(fieldName, usedFields);
        var fieldType = goTypeFor(field.type, name + ' ' + field.name, out, names, emitted);
        var tag = field.name + (field.optional ? ',omitempty' : '');
        lines.push('\t' + fieldName + ' ' + fieldType + ' `json:"' + tag.replace(/"/g, '\\"') + '"`');
      });
      lines.push('}');
      out.push(lines.join('\n'));
      return name;
    }
    return 'interface{}';
  }

  function generateGo(root, rootName) {
    var out = [];
    var names = typeNames(root, rootName);
    var emitted = Object.create(null);

    if (root.kind === 'array') {
      var item = goTypeFor(root.item, rootName + ' Item', out, names, emitted);
      out.push('type ' + rootName + ' []' + item);
    } else if (root.kind === 'object') {
      if (!root.fields.length) out.push('type ' + rootName + ' map[string]interface{}');
      else goTypeFor(root, rootName, out, names, emitted);
    } else {
      out.push('type ' + rootName + ' ' + goTypeFor(root, rootName, out, names, emitted));
    }

    return out.join('\n\n');
  }

  /* ---------------- Java ---------------- */

  function javaTypeFor(type, hint, out, names, emitted, usedLists) {
    if (type.kind === 'string') return 'String';
    if (type.kind === 'number') return type.integer ? 'Long' : 'Double';
    if (type.kind === 'boolean') return 'Boolean';
    if (type.kind === 'null' || type.kind === 'unknown' || type.kind === 'union') return 'Object';
    if (type.kind === 'array') {
      usedLists.value = true;
      return 'List<' + javaTypeFor(type.item, hint, out, names, emitted, usedLists) + '>';
    }
    if (type.kind === 'object') {
      if (!type.fields.length) return 'Map<String, Object>';
      var name = tsName(type, hint, names);
      if (emitted[name]) return name;
      emitted[name] = true;

      var lines = ['class ' + name + ' {'];
      var usedFields = Object.create(null);
      var members = [];
      type.fields.forEach(function (field) {
        var fieldName = camel(field.name);
        fieldName = uniqueName(fieldName, usedFields);
        var fieldType = javaTypeFor(field.type, name + ' ' + field.name, out, names, emitted, usedLists);
        var cap = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
        members.push('    private ' + fieldType + ' ' + fieldName + ';');
        members.push('');
        members.push('    public ' + fieldType + ' get' + cap + '() {');
        members.push('        return ' + fieldName + ';');
        members.push('    }');
        members.push('');
        members.push('    public void set' + cap + '(' + fieldType + ' ' + fieldName + ') {');
        members.push('        this.' + fieldName + ' = ' + fieldName + ';');
        members.push('    }');
        members.push('');
      });
      lines.push(members.join('\n').replace(/\n+$/, ''));
      lines.push('}');
      out.push(lines.join('\n'));
      return name;
    }
    return 'Object';
  }

  function generateJava(root, rootName) {
    var out = [];
    var names = typeNames(root, rootName);
    var emitted = Object.create(null);
    var usedLists = { value: false };
    var publicIndex = -1;

    if (root.kind === 'array') {
      var item = javaTypeFor(root.item, rootName + ' Item', out, names, emitted, usedLists);
      usedLists.value = true;
      out.push('public class ' + rootName + ' extends ArrayList<' + item + '> {}');
    } else if (root.kind === 'object') {
      if (!root.fields.length) out.push('public class ' + rootName + ' {\n}');
      else {
        publicIndex = out.length;
        javaTypeFor(root, rootName, out, names, emitted, usedLists);
      }
    } else {
      var valueType = javaTypeFor(root, rootName, out, names, emitted, usedLists);
      out.push('public class ' + rootName + ' {\n    private ' + valueType + ' value;\n\n    public ' + valueType + ' getValue() {\n        return value;\n    }\n\n    public void setValue(' + valueType + ' value) {\n        this.value = value;\n    }\n}');
    }

    var body = out.join('\n\n');
    if (publicIndex >= 0) {
      var lines = body.split('\n');
      for (var i = 0; i < lines.length; i++) {
        if (lines[i].indexOf('class ' + rootName + ' ') === 0) {
          lines[i] = 'public ' + lines[i];
          break;
        }
      }
      body = lines.join('\n');
    }

    var imports = [];
    if (usedLists.value) imports.push('import java.util.List;');
    if (root.kind === 'array') imports.push('import java.util.ArrayList;');
    return (imports.length ? imports.join('\n') + '\n\n' : '') + body;
  }

  /* ---------------- Python ---------------- */

  function pyTypeFor(type, hint, out, names, emitted) {
    if (type.kind === 'string') return 'str';
    if (type.kind === 'number') return type.integer ? 'int' : 'float';
    if (type.kind === 'boolean') return 'bool';
    if (type.kind === 'null' || type.kind === 'unknown' || type.kind === 'union') return 'Any';
    if (type.kind === 'array') return 'List[' + pyTypeFor(type.item, hint, out, names, emitted) + ']';
    if (type.kind === 'object') {
      if (!type.fields.length) return 'Dict[str, Any]';
      var name = tsName(type, hint, names);
      if (emitted[name]) return name;
      emitted[name] = true;

      var lines = ['@dataclass', 'class ' + name + ':'];
      var usedFields = Object.create(null);
      var fieldLines = [];
      type.fields.forEach(function (field) {
        var fieldName = snake(field.name);
        fieldName = uniqueName(fieldName, usedFields);
        var fieldType = pyTypeFor(field.type, name + ' ' + field.name, out, names, emitted);
        var nullable = field.optional || hasNull(field.type);
        if (nullable) fieldType = 'Optional[' + fieldType + ']';
        fieldLines.push('    ' + fieldName + ': ' + fieldType + (nullable ? ' = None' : ''));
      });
      if (!fieldLines.length) fieldLines.push('    pass');
      lines.push(fieldLines.join('\n'));
      out.push(lines.join('\n'));
      return name;
    }
    return 'Any';
  }

  function generatePython(root, rootName) {
    var out = [];
    var names = typeNames(root, rootName);
    var emitted = Object.create(null);
    var head = 'from dataclasses import dataclass\nfrom typing import Any, Dict, List, Optional\n';

    if (root.kind === 'array') {
      var item = pyTypeFor(root.item, rootName + ' Item', out, names, emitted);
      out.push(rootName + ' = List[' + item + ']');
    } else if (root.kind === 'object') {
      if (!root.fields.length) out.push(rootName + ' = Dict[str, Any]');
      else pyTypeFor(root, rootName, out, names, emitted);
    } else {
      out.push(rootName + ' = ' + pyTypeFor(root, rootName, out, names, emitted));
    }

    return head + '\n' + out.join('\n\n');
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-braces',
      title: 'JSON → 代码模型',
      desc: '根据 JSON 推断字段结构，生成 TypeScript / Go / Java / Python 代码。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var targetSeg = ui.segmented([
      { value: 'ts', label: 'TypeScript' },
      { value: 'go', label: 'Go' },
      { value: 'java', label: 'Java' },
      { value: 'python', label: 'Python' }
    ], { value: 'ts', ariaLabel: '目标语言', onChange: run });
    options.appendChild(targetSeg.root);

    var rootInput = ui.el('input', 't-input');
    rootInput.type = 'text';
    rootInput.value = 'Root';
    rootInput.setAttribute('aria-label', '根类型名');
    options.appendChild(ui.field('根类型名', rootInput));

    var optionalBox = ui.checkbox('缺失字段标记为可选', { checked: true });
    options.appendChild(optionalBox.label);
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      input.value = JSON.stringify({
        id: 1,
        name: 'Alice',
        active: true,
        score: 98.5,
        tags: ['admin', 'dev'],
        profile: { email: 'alice@example.com', age: 30 },
        orders: [
          { orderId: 'A-1', amount: 99.9, paid: true },
          { orderId: 'A-2', amount: 10, paid: false, note: null }
        ]
      }, null, 2);
      run();
    } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      input.value = ''; view.setValue(''); err.textContent = ''; stats.textContent = '';
    } }));
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: function () {
      var text = view.getValue();
      if (!text) { ui.toast('没有可下载的内容'); return; }
      var ext = { ts: 'ts', go: 'go', java: 'java', python: 'py' }[targetSeg.value] || 'txt';
      ui.downloadText('model.' + ext, text, 'text/plain;charset=utf-8');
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
    left.appendChild(ui.colHead('JSON 输入', { actions: [ui.copyButton(function () { return input.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.textarea('粘贴 JSON…', { label: 'JSON 输入' });
    input.classList.add('is-mono-big');
    leftBody.appendChild(input);
    var err = ui.el('p', 't-error');
    leftBody.appendChild(err);
    leftBody.appendChild(ui.note('数组会合并元素结构；缺失字段与 null 会变成可选或可空类型。生成结果仅作脚手架，请按业务调整。', 'info', 'i-lock'));
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('生成的代码', { actions: [ui.copyButton(function () { return view.getValue(); }, '复制代码')] }));
    var rightBody = ui.el('div', 't-col-body');
    var view = ui.codeView({ language: 'javascript', placeholder: '生成的代码会显示在这里' });
    view.root.style.minHeight = '320px';
    rightBody.appendChild(view.root);
    var stats = ui.el('div', 't-stats');
    rightBody.appendChild(stats);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    function addStat(label, value) {
      var span = ui.el('span', 't-stat');
      span.appendChild(document.createTextNode(label + ' '));
      span.appendChild(ui.el('b', '', String(value)));
      stats.appendChild(span);
    }

    function run() {
      err.textContent = '';
      stats.textContent = '';

      var raw = input.value.trim();
      if (!raw) { view.setValue(''); return; }

      try {
        var data = JSON.parse(raw);
        var desc = describe(data);
        var rootName = pascal(rootInput.value || 'Root');

        var code;
        if (targetSeg.value === 'ts') { code = generateTs(desc, rootName, optionalBox.input.checked); view.setLanguage('javascript'); }
        else if (targetSeg.value === 'go') { code = generateGo(desc, rootName); view.setLanguage('text'); }
        else if (targetSeg.value === 'java') { code = generateJava(desc, rootName); view.setLanguage('java'); }
        else { code = generatePython(desc, rootName); view.setLanguage('python'); }

        view.setValue(code);
        addStat('字段', countFields(desc));
        addStat('层级', maxDepth(desc));
        addStat('代码行', code.split('\n').length);
      } catch (e) {
        view.setValue('');
        err.textContent = e && e.message ? e.message : String(e);
      }
    }

    runBtn.addEventListener('click', run);
    targetSeg.root.addEventListener('change', run);
    rootInput.addEventListener('input', ui.debounce(run, 250));
    optionalBox.input.addEventListener('change', run);
    input.addEventListener('input', ui.debounce(run, 320));

    input.value = JSON.stringify({
      id: 1,
      name: 'Alice',
      active: true,
      score: 98.5,
      tags: ['admin', 'dev'],
      profile: { email: 'alice@example.com', age: 30 },
      orders: [
        { orderId: 'A-1', amount: 99.9, paid: true },
        { orderId: 'A-2', amount: 10, paid: false, note: null }
      ]
    }, null, 2);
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
    id: 'json-model',
    group: '开发辅助',
    title: 'JSON → 代码模型',
    desc: '根据 JSON 生成 TypeScript / Go / Java / Python 模型',
    icon: 'i-braces',
    keywords: ['json', 'typescript', 'go', 'java', 'python', 'model', 'interface', 'struct', '代码生成'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '生成' },
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
