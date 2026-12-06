/* =========================================================
 * 工具：JSONPath 查询
 * 支持 $、.key、[n]、[*]、..key、切片、联合与 ?() 过滤表达式。
 * 纯本地解析，不联网。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

  function readBracketContent(text, start) {
    var i = start + 1;
    var quote = '';
    var paren = 0;
    while (i < text.length) {
      var ch = text.charAt(i);
      if (quote) {
        if (ch === '\\') { i += 2; continue; }
        if (ch === quote) quote = '';
        i++;
        continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; i++; continue; }
      if (ch === '/' && paren > 0) {
        i++;
        while (i < text.length && text.charAt(i) !== '/') {
          if (text.charAt(i) === '\\') i++;
          i++;
        }
        i++;
        continue;
      }
      if (ch === '(') paren++;
      else if (ch === ')') paren--;
      else if (ch === ']' && paren <= 0) {
        return { content: text.slice(start + 1, i), end: i + 1 };
      }
      i++;
    }
    throw new Error('未闭合的方括号');
  }

  function readName(text, start) {
    var i = start;
    while (i < text.length && !/[.[\]\s]/.test(text.charAt(i))) i++;
    if (i === start) throw new Error('缺少属性名');
    return { name: text.slice(start, i), end: i };
  }

  function splitTopLevel(text, separator) {
    var parts = [];
    var current = '';
    var quote = '';
    var paren = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (quote) {
        current += ch;
        if (ch === '\\') { current += text.charAt(++i); continue; }
        if (ch === quote) quote = '';
        continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; current += ch; continue; }
      if (ch === '(') paren++;
      if (ch === ')') paren--;
      if (ch === separator && paren === 0) { parts.push(current); current = ''; continue; }
      current += ch;
    }
    if (current.trim() !== '') parts.push(current);
    return parts;
  }

  function unquote(text) {
    var value = String(text).trim();
    var first = value.charAt(0);
    if (first !== '"' && first !== "'") return value;
    var out = '';
    for (var i = 1; i < value.length; i++) {
      var ch = value.charAt(i);
      if (ch === '\\') {
        var next = value.charAt(++i);
        if (next === 'n') out += '\n';
        else if (next === 't') out += '\t';
        else if (next === 'r') out += '\r';
        else out += next;
        continue;
      }
      if (ch === first) break;
      out += ch;
    }
    return out;
  }

  function parseSelector(part) {
    var text = String(part).trim();
    if (text === '*') return { kind: 'wildcard' };
    if (/^-?\d+$/.test(text)) return { kind: 'index', index: Number(text) };
    if ((text.charAt(0) === '"' && text.charAt(text.length - 1) === '"') ||
        (text.charAt(0) === "'" && text.charAt(text.length - 1) === "'")) {
      return { kind: 'name', name: unquote(text) };
    }
    if (/^[A-Za-z_$][A-Za-z0-9_$-]*$/.test(text)) return { kind: 'name', name: text };
    throw new Error('无法识别的方括号选择器：[' + text + ']');
  }

  function parseBracket(content) {
    var text = content.trim();
    if (!text) throw new Error('方括号内容为空');
    if (text.charAt(0) === '?') {
      var inner = text.slice(1).trim();
      if (inner.charAt(0) !== '(' || inner.charAt(inner.length - 1) !== ')') {
        throw new Error('过滤表达式需要写成 ?(条件)');
      }
      return { type: 'filter', expr: inner.slice(1, -1) };
    }
    if (text === '*') return { type: 'wildcard' };
    if (splitTopLevel(text, ':').length > 1) {
      return { type: 'slice', parts: splitTopLevel(text, ':').map(function (part) { return part.trim(); }) };
    }
    var parts = splitTopLevel(text, ',');
    if (parts.length > 1) {
      return { type: 'union', selectors: parts.map(parseSelector) };
    }
    var selector = parseSelector(parts[0]);
    if (selector.kind === 'wildcard') return { type: 'wildcard' };
    if (selector.kind === 'index') return { type: 'index', index: selector.index };
    return { type: 'child', name: selector.name };
  }

  function parsePath(input) {
    var text = String(input || '').trim();
    if (!text) throw new Error('请输入 JSONPath，例如 $.store.book[0].title');
    var pos = 0;
    var tokens = [];

    if (text.charAt(0) === '$') pos = 1;
    else if (text.charAt(0) !== '.' && text.charAt(0) !== '[') {
      var bare = readName(text, 0);
      tokens.push({ type: 'child', name: bare.name });
      pos = bare.end;
    }

    while (pos < text.length) {
      var ch = text.charAt(pos);
      if (/\s/.test(ch)) { pos++; continue; }

      if (ch === '.' && text.charAt(pos + 1) === '.') {
        pos += 2;
        if (text.charAt(pos) === '*') { tokens.push({ type: 'recursive', name: '*' }); pos++; continue; }
        if (text.charAt(pos) === '[') {
          var recursiveBracket = readBracketContent(text, pos);
          pos = recursiveBracket.end;
          var recursiveSelector = parseBracket(recursiveBracket.content);
          if (recursiveSelector.type === 'child') tokens.push({ type: 'recursive', name: recursiveSelector.name });
          else if (recursiveSelector.type === 'union') {
            recursiveSelector.selectors.forEach(function (selector) {
              if (selector.kind === 'name') tokens.push({ type: 'recursive', name: selector.name });
            });
          } else throw new Error('递归下降只支持 ..name、..* 或 ..[name]');
          continue;
        }
        var recursiveName = readName(text, pos);
        tokens.push({ type: 'recursive', name: recursiveName.name });
        pos = recursiveName.end;
        continue;
      }

      if (ch === '.') {
        pos++;
        if (text.charAt(pos) === '*') { tokens.push({ type: 'wildcard' }); pos++; continue; }
        if (text.charAt(pos) === '[') continue;
        var name = readName(text, pos);
        tokens.push({ type: 'child', name: name.name });
        pos = name.end;
        continue;
      }

      if (ch === '[') {
        var bracket = readBracketContent(text, pos);
        tokens.push(parseBracket(bracket.content));
        pos = bracket.end;
        continue;
      }

      throw new Error('无法解析的字符：' + ch + '（位置 ' + pos + '）');
    }

    return tokens;
  }

  /* ---------------- 过滤器表达式 ---------------- */

  function FilterParser(expr) {
    this.text = String(expr);
    this.pos = 0;
  }
  FilterParser.prototype.skip = function () {
    while (this.pos < this.text.length && /\s/.test(this.text.charAt(this.pos))) this.pos++;
  };
  FilterParser.prototype.lookingAt = function (word) {
    return this.text.substr(this.pos, word.length) === word;
  };
  FilterParser.prototype.parse = function () {
    var node = this.parseOr();
    this.skip();
    if (this.pos < this.text.length) throw new Error('过滤器表达式无法解析：' + this.text.slice(this.pos));
    return node;
  };
  FilterParser.prototype.parseOr = function () {
    var left = this.parseAnd();
    while (true) {
      this.skip();
      if (!this.lookingAt('||')) return left;
      this.pos += 2;
      left = { type: 'or', left: left, right: this.parseAnd() };
    }
  };
  FilterParser.prototype.parseAnd = function () {
    var left = this.parseUnary();
    while (true) {
      this.skip();
      if (!this.lookingAt('&&')) return left;
      this.pos += 2;
      left = { type: 'and', left: left, right: this.parseUnary() };
    }
  };
  FilterParser.prototype.parseUnary = function () {
    this.skip();
    if (this.lookingAt('!')) {
      this.pos++;
      return { type: 'not', expr: this.parseUnary() };
    }
    if (this.lookingAt('(')) {
      this.pos++;
      var inner = this.parseOr();
      this.skip();
      if (this.text.charAt(this.pos) !== ')') throw new Error('过滤器缺少右括号');
      this.pos++;
      return inner;
    }
    return this.parseComparison();
  };
  FilterParser.prototype.parseComparison = function () {
    var left = this.parseOperand();
    this.skip();
    var ops = ['==', '!=', '>=', '<=', '=~', '>', '<'];
    for (var i = 0; i < ops.length; i++) {
      if (this.lookingAt(ops[i])) {
        this.pos += ops[i].length;
        var right = this.parseOperand();
        return { type: 'cmp', op: ops[i], left: left, right: right };
      }
    }
    return { type: 'truthy', value: left };
  };
  FilterParser.prototype.parseOperand = function () {
    this.skip();
    if (this.pos >= this.text.length) throw new Error('过滤器缺少操作数');
    var ch = this.text.charAt(this.pos);

    if (ch === '@') {
      this.pos++;
      var start = this.pos;
      var quote = '';
      while (this.pos < this.text.length) {
        var c = this.text.charAt(this.pos);
        if (quote) {
          if (c === '\\') { this.pos += 2; continue; }
          if (c === quote) quote = '';
          this.pos++;
          continue;
        }
        if (c === '"' || c === "'") { quote = c; this.pos++; continue; }
        if (/[\s)&|<>!=~]/.test(c)) break;
        this.pos++;
      }
      return { type: 'value', tokens: parseRelativePath(this.text.slice(start, this.pos)) };
    }

    if (ch === '"' || ch === "'") {
      return { type: 'literal', value: this.readString() };
    }

    if (ch === '/') {
      var pattern = this.readRegex();
      return { type: 'literal', value: pattern };
    }

    var numberMatch = /^-?\d+(?:\.\d+)?/.exec(this.text.slice(this.pos));
    if (numberMatch) {
      this.pos += numberMatch[0].length;
      return { type: 'literal', value: Number(numberMatch[0]) };
    }

    var wordMatch = /^(true|false|null|undefined)/.exec(this.text.slice(this.pos));
    if (wordMatch) {
      this.pos += wordMatch[0].length;
      var map = { 'true': true, 'false': false, 'null': null, 'undefined': undefined };
      return { type: 'literal', value: map[wordMatch[0]] };
    }

    throw new Error('无法识别的过滤器操作数：' + this.text.slice(this.pos));
  };
  FilterParser.prototype.readString = function () {
    var quote = this.text.charAt(this.pos++);
    var out = '';
    while (this.pos < this.text.length) {
      var ch = this.text.charAt(this.pos++);
      if (ch === '\\') {
        var next = this.text.charAt(this.pos++);
        if (next === 'n') out += '\n';
        else if (next === 't') out += '\t';
        else if (next === 'r') out += '\r';
        else out += next;
        continue;
      }
      if (ch === quote) return out;
      out += ch;
    }
    throw new Error('过滤器字符串未闭合');
  };
  FilterParser.prototype.readRegex = function () {
    this.pos++;
    var pattern = '';
    while (this.pos < this.text.length) {
      var ch = this.text.charAt(this.pos++);
      if (ch === '\\') { pattern += ch + this.text.charAt(this.pos++); continue; }
      if (ch === '/') {
        var flags = '';
        while (this.pos < this.text.length && /[a-z]/.test(this.text.charAt(this.pos))) {
          flags += this.text.charAt(this.pos++);
        }
        try { return new RegExp(pattern, flags); } catch (e) { throw new Error('过滤器正则无效：' + e.message); }
      }
      pattern += ch;
    }
    throw new Error('过滤器正则未闭合');
  };

  function parseRelativePath(text) {
    var tokens = [];
    var pos = 0;
    while (pos < text.length) {
      var ch = text.charAt(pos);
      if (ch === '.') {
        pos++;
        if (text.charAt(pos) === '*') { tokens.push({ type: 'wildcard' }); pos++; continue; }
        var name = readName(text, pos);
        tokens.push({ type: 'child', name: name.name });
        pos = name.end;
        continue;
      }
      if (ch === '[') {
        var bracket = readBracketContent(text, pos);
        tokens.push(parseBracket(bracket.content));
        pos = bracket.end;
        continue;
      }
      throw new Error('过滤器中的相对路径无法解析：' + text.slice(pos));
    }
    return tokens;
  }

  /* ---------------- 求值 ---------------- */

  function childrenOf(value, path) {
    var out = [];
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i++) out.push({ value: value[i], path: path + '[' + i + ']' });
    } else if (value && typeof value === 'object') {
      Object.keys(value).forEach(function (key) {
        out.push({ value: value[key], path: path + (IDENT.test(key) ? '.' + key : '[' + JSON.stringify(key) + ']') });
      });
    }
    return out;
  }

  function collectRecursive(value, name, path, out) {
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i++) collectRecursive(value[i], name, path + '[' + i + ']', out);
      return;
    }
    if (!value || typeof value !== 'object') return;
    Object.keys(value).forEach(function (key) {
      var childPath = path + (IDENT.test(key) ? '.' + key : '[' + JSON.stringify(key) + ']');
      if (name === '*' || key === name) out.push({ value: value[key], path: childPath });
      collectRecursive(value[key], name, childPath, out);
    });
  }

  function sliceEntries(entries, parts) {
    var out = [];
    entries.forEach(function (entry) {
      if (!Array.isArray(entry.value)) return;
      var length = entry.value.length;
      var step = parts[2] === '' || parts[2] === undefined ? 1 : Number(parts[2]);
      if (!isFinite(step) || step === 0) throw new Error('切片参数无效');
      var start;
      var end;
      if (step > 0) {
        start = parts[0] === '' || parts[0] === undefined ? 0 : Number(parts[0]);
        end = parts[1] === '' || parts[1] === undefined ? length : Number(parts[1]);
        if (!isFinite(start) || !isFinite(end)) throw new Error('切片参数无效');
        if (start < 0) start = Math.max(0, length + start);
        if (end < 0) end = Math.max(0, length + end);
        start = Math.min(length, start);
        end = Math.min(length, end);
        for (var i = start; i < end; i += step) out.push({ value: entry.value[i], path: entry.path + '[' + i + ']' });
      } else {
        start = parts[0] === '' || parts[0] === undefined ? length - 1 : Number(parts[0]);
        end = parts[1] === '' || parts[1] === undefined ? -1 : Number(parts[1]);
        if (!isFinite(start) || !isFinite(end)) throw new Error('切片参数无效');
        if (start < 0) start = length + start;
        if (end < 0 && !(parts[1] === '' || parts[1] === undefined)) end = length + end;
        start = Math.min(length - 1, start);
        end = Math.max(-1, end);
        for (var j = start; j > end; j += step) out.push({ value: entry.value[j], path: entry.path + '[' + j + ']' });
      }
    });
    return out;
  }

  function applySelectorToEntry(entry, selector) {
    var out = [];
    if (selector.kind === 'wildcard') return childrenOf(entry.value, entry.path);
    if (selector.kind === 'index') {
      if (!Array.isArray(entry.value)) return out;
      var index = selector.index < 0 ? entry.value.length + selector.index : selector.index;
      if (index >= 0 && index < entry.value.length) {
        out.push({ value: entry.value[index], path: entry.path + '[' + index + ']' });
      }
      return out;
    }
    if (selector.kind === 'name') {
      if (entry.value && typeof entry.value === 'object' && !Array.isArray(entry.value) &&
          Object.prototype.hasOwnProperty.call(entry.value, selector.name)) {
        out.push({
          value: entry.value[selector.name],
          path: entry.path + (IDENT.test(selector.name) ? '.' + selector.name : '[' + JSON.stringify(selector.name) + ']')
        });
      }
      return out;
    }
    return out;
  }

  function looseEqual(a, b) {
    if (a === b) return true;
    if (a === null || a === undefined || b === null || b === undefined) return false;
    if (typeof a === 'number' && typeof b === 'string') return a === Number(b);
    if (typeof a === 'string' && typeof b === 'number') return Number(a) === b;
    if (typeof a === 'boolean') return a === Boolean(b);
    if (typeof b === 'boolean') return Boolean(a) === b;
    return false;
  }

  function compareValues(op, a, b) {
    if (op === '=~') {
      if (b instanceof RegExp) return b.test(a === null || a === undefined ? '' : String(a));
      if (a instanceof RegExp) return a.test(b === null || b === undefined ? '' : String(b));
      try { return new RegExp(String(b)).test(String(a)); } catch (e) { return false; }
    }
    if (op === '==') return looseEqual(a, b);
    if (op === '!=') return !looseEqual(a, b);
    if (a === undefined || b === undefined || a === null || b === null) return false;
    var na = typeof a === 'number' ? a : Number(a);
    var nb = typeof b === 'number' ? b : Number(b);
    if (!isNaN(na) && !isNaN(nb)) { a = na; b = nb; }
    if (op === '>') return a > b;
    if (op === '<') return a < b;
    if (op === '>=') return a >= b;
    if (op === '<=') return a <= b;
    return false;
  }

  function resolveOperand(operand, node) {
    if (operand.type !== 'value') return operand.value;
    var values = [node];
    operand.tokens.forEach(function (token) {
      if (token.type === 'child') {
        values = values.filter(function (value) {
          return value && typeof value === 'object' && !Array.isArray(value) &&
            Object.prototype.hasOwnProperty.call(value, token.name);
        }).map(function (value) { return value[token.name]; });
      } else if (token.type === 'index') {
        values = values.map(function (value) {
          if (!Array.isArray(value)) return undefined;
          var index = token.index < 0 ? value.length + token.index : token.index;
          return value[index];
        }).filter(function (value) { return value !== undefined; });
      } else if (token.type === 'wildcard') {
        var next = [];
        values.forEach(function (value) {
          if (Array.isArray(value)) next = next.concat(value);
          else if (value && typeof value === 'object') next = next.concat(Object.keys(value).map(function (key) { return value[key]; }));
        });
        values = next;
      } else {
        values = [];
      }
    });
    return values.length ? values[0] : undefined;
  }

  function evalFilter(node, ast) {
    if (!ast) return true;
    if (ast.type === 'or') return evalFilter(node, ast.left) || evalFilter(node, ast.right);
    if (ast.type === 'and') return evalFilter(node, ast.left) && evalFilter(node, ast.right);
    if (ast.type === 'not') return !evalFilter(node, ast.expr);
    if (ast.type === 'truthy') return Boolean(resolveOperand(ast.value, node));
    if (ast.type === 'cmp') {
      return compareValues(ast.op, resolveOperand(ast.left, node), resolveOperand(ast.right, node));
    }
    return false;
  }

  function evaluate(data, tokens) {
    var entries = [{ value: data, path: '$' }];
    var astCache = Object.create(null);

    tokens.forEach(function (token) {
      var next = [];
      if (token.type === 'child') {
        entries.forEach(function (entry) {
          if (entry.value && typeof entry.value === 'object' && !Array.isArray(entry.value) &&
              Object.prototype.hasOwnProperty.call(entry.value, token.name)) {
            next.push({
              value: entry.value[token.name],
              path: entry.path + (IDENT.test(token.name) ? '.' + token.name : '[' + JSON.stringify(token.name) + ']')
            });
          }
        });
      } else if (token.type === 'wildcard') {
        entries.forEach(function (entry) { next = next.concat(childrenOf(entry.value, entry.path)); });
      } else if (token.type === 'index') {
        entries.forEach(function (entry) {
          if (!Array.isArray(entry.value)) return;
          var index = token.index < 0 ? entry.value.length + token.index : token.index;
          if (index >= 0 && index < entry.value.length) {
            next.push({ value: entry.value[index], path: entry.path + '[' + index + ']' });
          }
        });
      } else if (token.type === 'slice') {
        next = sliceEntries(entries, token.parts);
      } else if (token.type === 'union') {
        entries.forEach(function (entry) {
          token.selectors.forEach(function (selector) {
            next = next.concat(applySelectorToEntry(entry, selector));
          });
        });
      } else if (token.type === 'recursive') {
        entries.forEach(function (entry) { collectRecursive(entry.value, token.name, entry.path, next); });
      } else if (token.type === 'filter') {
        if (!astCache[token.expr]) astCache[token.expr] = new FilterParser(token.expr).parse();
        entries.forEach(function (entry) {
          childrenOf(entry.value, entry.path).forEach(function (child) {
            if (evalFilter(child.value, astCache[token.expr])) next.push(child);
          });
        });
      }
      entries = next;
    });

    return entries;
  }

  /* ---------------- 路径列表 ---------------- */

  function listPaths(data, includeContainers) {
    var out = [];
    function walk(value, path) {
      var isContainer = value !== null && typeof value === 'object';
      if (isContainer) {
        if (includeContainers) {
          out.push({ path: path, type: Array.isArray(value) ? 'array(' + value.length + ')' : 'object(' + Object.keys(value).length + ')', value: '' });
        }
        if (Array.isArray(value)) {
          for (var i = 0; i < value.length; i++) walk(value[i], path + '[' + i + ']');
        } else {
          Object.keys(value).forEach(function (key) {
            walk(value[key], path + (IDENT.test(key) ? '.' + key : '[' + JSON.stringify(key) + ']'));
          });
        }
        return;
      }
      out.push({ path: path, type: value === null ? 'null' : typeof value, value: value });
    }
    walk(data, '$');
    return out;
  }

  function preview(value, type) {
    if (type && type.indexOf('array') === 0) return '[' + type.slice(6, -1) + ' 项]';
    if (type && type.indexOf('object') === 0) return '{' + type.slice(7, -1) + ' 个属性}';
    if (value === null) return 'null';
    if (typeof value === 'string') return JSON.stringify(value.length > 80 ? value.slice(0, 80) + '…' : value);
    return String(value);
  }

  var SAMPLE = {
    store: {
      book: [
        { category: 'reference', author: 'Nigel Rees', title: 'Sayings of the Century', price: 8.95 },
        { category: 'fiction', author: 'Evelyn Waugh', title: 'Sword of Honour', price: 12.99 },
        { category: 'fiction', author: 'Herman Melville', title: 'Moby Dick', isbn: '0-553-21311-3', price: 8.99 },
        { category: 'fiction', author: 'J. R. R. Tolkien', title: 'The Lord of the Rings', isbn: '0-395-19395-8', price: 22.99 }
      ],
      bicycle: { color: 'red', price: 19.95 }
    },
    expensive: 10
  };

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-search',
      title: 'JSONPath 查询',
      desc: '按 JSONPath 提取 JSON 数据，支持递归、切片、联合与过滤表达式。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var modeSeg = ui.segmented([
      { value: 'query', label: '查询' },
      { value: 'paths', label: '列出路径' }
    ], { value: 'query', ariaLabel: '模式', onChange: function () { updateMode(); run(); } });
    options.appendChild(modeSeg.root);

    var pathInput = ui.el('input', 't-input');
    pathInput.type = 'text';
    pathInput.value = '$.store.book[?(@.price < 10)].title';
    pathInput.style.minWidth = '340px';
    pathInput.setAttribute('aria-label', 'JSONPath 表达式');
    var pathField = ui.field('JSONPath', pathInput);
    options.appendChild(pathField);

    var containerBox = ui.checkbox('路径列表包含容器', { checked: false });
    options.appendChild(containerBox.label);
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      input.value = JSON.stringify(SAMPLE, null, 2);
      modeSeg.value = 'query';
      pathInput.value = '$.store.book[?(@.price < 10)].title';
      updateMode();
      run();
    } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      input.value = ''; output.value = ''; err.textContent = ''; stats.textContent = ''; rows.textContent = '';
    } }));
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: function () {
      if (!output.value) { ui.toast('没有可下载的内容'); return; }
      ui.downloadText('jsonpath-result.json', output.value, 'application/json;charset=utf-8');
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
    left.appendChild(ui.colHead('JSON 数据', { actions: [ui.copyButton(function () { return input.value; }, '复制')] }));
    var leftBody = ui.el('div', 't-col-body');
    var input = ui.textarea('粘贴 JSON…', { label: 'JSON 数据' });
    input.classList.add('is-mono-big');
    input.style.minHeight = '320px';
    leftBody.appendChild(input);
    var err = ui.el('p', 't-error');
    leftBody.appendChild(err);
    leftBody.appendChild(ui.note('支持：$、.key、[n]、[*]、..key、[start:end:step]、[a,b]、[?(@.price < 10)]，过滤器支持 && || ! 与 =~ 正则。', 'info', 'i-lock'));
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('结果', { actions: [ui.copyButton(function () { return output.value; }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var output = ui.textarea('', { readonly: true, label: '查询结果' });
    output.classList.add('is-mono-big');
    output.style.minHeight = '240px';
    rightBody.appendChild(output);
    var stats = ui.el('div', 't-stats');
    rightBody.appendChild(stats);
    var rows = ui.el('div', 't-rows');
    rightBody.appendChild(rows);
    right.appendChild(rightBody);

    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    function updateMode() {
      var query = modeSeg.value === 'query';
      pathField.hidden = !query;
      containerBox.label.hidden = query;
    }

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
      output.value = '';
      updateMode();

      var raw = input.value.trim();
      if (!raw) return;

      var data;
      try {
        data = JSON.parse(raw);
      } catch (e) {
        err.textContent = 'JSON 解析失败：' + (e && e.message ? e.message : e);
        return;
      }

      if (modeSeg.value === 'paths') {
        var list = listPaths(data, containerBox.input.checked);
        output.value = list.slice(0, 3000).map(function (item) {
          return item.path + '\t' + item.type + '\t' + preview(item.value, item.type);
        }).join('\n');
        addStat('路径', list.length);
        addStat('显示', Math.min(list.length, 3000));
        if (list.length > 3000) addRow('提示', '结果超过 3000 行，仅显示前 3000 行');
        return;
      }

      var tokens;
      try {
        tokens = parsePath(pathInput.value);
      } catch (e) {
        err.textContent = e && e.message ? e.message : String(e);
        return;
      }

      var entries;
      try {
        entries = evaluate(data, tokens);
      } catch (e) {
        err.textContent = '查询失败：' + (e && e.message ? e.message : e);
        return;
      }

      var values = entries.map(function (entry) { return entry.value; });
      output.value = JSON.stringify(values, null, 2);

      addStat('匹配', entries.length);
      addStat('表达式', pathInput.value.trim());
      addStat('结果大小', ui.formatBytes(new TextEncoder().encode(output.value).length));

      entries.slice(0, 300).forEach(function (entry) {
        var type = Array.isArray(entry.value) ? 'array' : entry.value === null ? 'null' : typeof entry.value;
        addRow(entry.path, preview(entry.value, type));
      });
      if (entries.length > 300) addRow('提示', '匹配结果超过 300 条，仅列出前 300 条路径');
    }

    runBtn.addEventListener('click', run);
    modeSeg.root.addEventListener('change', run);
    pathInput.addEventListener('input', ui.debounce(run, 320));
    containerBox.input.addEventListener('change', run);
    input.addEventListener('input', ui.debounce(run, 400));

    input.value = JSON.stringify(SAMPLE, null, 2);
    updateMode();
    run();

    return {
      root: root,
      run: run,
      focus: function () { pathInput.focus(); pathInput.select(); },
      find: function () { pathInput.focus(); pathInput.select(); return true; }
    };
  }

  var instance = null;
  TB.register({
    id: 'jsonpath',
    group: '数据格式',
    title: 'JSONPath 查询',
    desc: '按 JSONPath 提取 JSON 数据，支持递归、切片、联合与过滤',
    icon: 'i-search',
    keywords: ['jsonpath', 'json', 'query', 'filter', '查询', '过滤', '提取'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '执行' },
      { keys: ['Ctrl', 'F'], label: '聚焦表达式' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
