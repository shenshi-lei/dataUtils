/* =========================================================
 * 工具：cURL ↔ 代码
 * 解析 curl 命令生成 fetch / axios / Python / Go / Java / Postman，
 * 也支持把基础 fetch / axios 代码还原为 curl。纯本地字符串处理。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  function shellSplit(input) {
    var text = String(input || '').replace(/\\\r?\n/g, ' ').trim();
    var tokens = [];
    var current = '';
    var quote = '';
    var i = 0;

    while (i < text.length) {
      var ch = text.charAt(i);
      if (quote) {
        if (ch === quote) { quote = ''; i++; continue; }
        if (ch === '\\' && quote === '"' && i + 1 < text.length) {
          current += text.charAt(i + 1); i += 2; continue;
        }
        current += ch; i++; continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; i++; continue; }
      if (ch === '\\' && i + 1 < text.length) { current += text.charAt(i + 1); i += 2; continue; }
      if (/\s/.test(ch)) {
        if (current !== '') { tokens.push(current); current = ''; }
        i++; continue;
      }
      current += ch; i++;
    }

    if (quote) throw new Error('引号未闭合');
    if (current !== '') tokens.push(current);
    return tokens;
  }

  var VALUE_FLAGS = {
    '-X': 'method', '--request': 'method',
    '-H': 'header', '--header': 'header',
    '-d': 'data', '--data': 'data', '--data-raw': 'data', '--data-binary': 'data',
    '--data-urlencode': 'data', '--data-ascii': 'data',
    '--json': 'json',
    '-F': 'form', '--form': 'form', '--form-string': 'form',
    '-u': 'user', '--user': 'user',
    '-b': 'cookie', '--cookie': 'cookie',
    '-A': 'ua', '--user-agent': 'ua',
    '-e': 'referer', '--referer': 'referer',
    '--url': 'url',
    '--url-query': 'query',
    '-o': 'output', '--output': 'output',
    '-w': 'write', '--write-out': 'write',
    '--connect-timeout': 'ignore', '--max-time': 'ignore',
    '--retry': 'ignore', '--retry-delay': 'ignore',
    '-x': 'proxy', '--proxy': 'proxy',
    '--cacert': 'ignore', '--cert': 'ignore', '--key': 'ignore'
  };

  var BOOL_FLAGS = {
    '-L': 'location', '--location': 'location',
    '-k': 'insecure', '--insecure': 'insecure',
    '-I': 'head', '--head': 'head',
    '-G': 'get', '--get': 'get',
    '--compressed': 'compressed',
    '-s': 'silent', '--silent': 'silent',
    '-S': 'showerror', '--show-error': 'showerror',
    '-i': 'include', '--include': 'include',
    '-v': 'verbose', '--verbose': 'verbose',
    '-f': 'fail', '--fail': 'fail',
    '--http2': 'http2'
  };

  function parseCurl(command) {
    var tokens = shellSplit(command);
    if (!tokens.length) throw new Error('请输入 curl 命令');
    if (!/^curl(?:\.exe)?$/i.test(tokens[0])) throw new Error('命令需要以 curl 开头');

    var req = {
      method: '',
      url: '',
      headers: [],
      cookies: [],
      data: [],
      forms: [],
      queries: [],
      user: '',
      userAgent: '',
      referer: '',
      json: false,
      get: false,
      insecure: false,
      location: false,
      head: false
    };

    for (var i = 1; i < tokens.length; i++) {
      var token = tokens[i];

      if (token.indexOf('--header=') === 0) {
        req.headers.push(token.slice('--header='.length)); continue;
      }
      if (token.indexOf('--data=') === 0) {
        req.data.push(token.slice('--data='.length)); continue;
      }
      if (token.indexOf('--data-raw=') === 0) {
        req.data.push(token.slice('--data-raw='.length)); continue;
      }
      if (token.indexOf('--data-binary=') === 0) {
        req.data.push(token.slice('--data-binary='.length)); continue;
      }
      if (token.indexOf('--json=') === 0) {
        req.json = true; req.data.push(token.slice('--json='.length)); continue;
      }
      if (token.indexOf('--form=') === 0) {
        req.forms.push(token.slice('--form='.length)); continue;
      }
      if (token.indexOf('--url=') === 0) {
        req.url = token.slice('--url='.length); continue;
      }
      if (token.indexOf('-X') === 0 && token.length > 2) {
        req.method = token.slice(2); continue;
      }
      if (token.indexOf('-H') === 0 && token.length > 2) {
        req.headers.push(token.slice(2)); continue;
      }
      if (token.indexOf('-d') === 0 && token.length > 2) {
        req.data.push(token.slice(2)); continue;
      }
      if (token.indexOf('-u') === 0 && token.length > 2) {
        req.user = token.slice(2); continue;
      }
      if (token.indexOf('-b') === 0 && token.length > 2) {
        req.cookies.push(token.slice(2)); continue;
      }
      if (token.indexOf('-F') === 0 && token.length > 2) {
        req.forms.push(token.slice(2)); continue;
      }

      if (BOOL_FLAGS[token]) {
        if (BOOL_FLAGS[token] === 'get') req.get = true;
        else if (BOOL_FLAGS[token] === 'head') req.head = true;
        else if (BOOL_FLAGS[token] === 'insecure') req.insecure = true;
        else if (BOOL_FLAGS[token] === 'location') req.location = true;
        continue;
      }

      var kind = VALUE_FLAGS[token];
      if (kind) {
        if (i + 1 >= tokens.length) throw new Error(token + ' 缺少参数');
        var value = tokens[++i];
        if (kind === 'method') req.method = value;
        else if (kind === 'header') req.headers.push(value);
        else if (kind === 'data') req.data.push(value);
        else if (kind === 'json') { req.json = true; req.data.push(value); }
        else if (kind === 'form') req.forms.push(value);
        else if (kind === 'user') req.user = value;
        else if (kind === 'cookie') req.cookies.push(value);
        else if (kind === 'ua') req.userAgent = value;
        else if (kind === 'referer') req.referer = value;
        else if (kind === 'url') req.url = value;
        else if (kind === 'query') req.queries.push(value);
        continue;
      }

      if (token.charAt(0) === '-') continue;
      if (!req.url) req.url = token;
    }

    if (!req.url) throw new Error('没有找到 URL');

    if (req.queries.length) {
      var qs = req.queries.join('&');
      req.url += (req.url.indexOf('?') === -1 ? '?' : '&') + qs;
    }
    if (req.get && req.data.length) {
      var query = req.data.join('&');
      req.url += (req.url.indexOf('?') === -1 ? '?' : '&') + query;
      req.data = [];
    }

    var headers = [];
    var hasContentType = false;
    var cookieHeader = req.cookies.join('; ');
    if (cookieHeader) headers.push({ name: 'Cookie', value: cookieHeader });
    if (req.user) headers.push({ name: 'Authorization', value: 'Basic ' + btoa(unescape(encodeURIComponent(req.user))) });
    if (req.userAgent) headers.push({ name: 'User-Agent', value: req.userAgent });
    if (req.referer) headers.push({ name: 'Referer', value: req.referer });

    req.headers.forEach(function (line) {
      var index = line.indexOf(':');
      if (index === -1) return;
      var name = line.slice(0, index).trim();
      var value = line.slice(index + 1).trim();
      if (!name) return;
      if (name.toLowerCase() === 'content-type') hasContentType = true;
      headers.push({ name: name, value: value });
    });

    if (req.json && !hasContentType) headers.push({ name: 'Content-Type', value: 'application/json' });
    if (req.forms.length && !hasContentType) headers.push({ name: 'Content-Type', value: 'multipart/form-data' });

    var body = req.data.join('&');
    var method = req.method || (req.head ? 'HEAD' : (body || req.forms.length ? 'POST' : 'GET'));

    return {
      method: String(method).toUpperCase(),
      url: req.url,
      headers: headers,
      body: body,
      forms: req.forms,
      json: req.json,
      insecure: req.insecure,
      location: req.location
    };
  }

  function jsString(value) { return JSON.stringify(String(value == null ? '' : value)); }
  function pyString(value) { return JSON.stringify(String(value == null ? '' : value)); }
  function goString(value) { return JSON.stringify(String(value == null ? '' : value)); }
  function javaString(value) { return JSON.stringify(String(value == null ? '' : value)); }

  function bodyLiteral(req) {
    if (req.json) {
      try { return JSON.stringify(JSON.parse(req.body), null, 2); } catch (e) { return req.body; }
    }
    return req.body;
  }

  function genFetch(req) {
    var lines = [];
    var body = bodyLiteral(req);
    var options = [];
    options.push('  method: ' + jsString(req.method));
    if (req.headers.length) {
      var hs = req.headers.map(function (h) { return '    ' + jsString(h.name) + ': ' + jsString(h.value); });
      options.push('  headers: {\n' + hs.join(',\n') + '\n  }');
    }
    if (req.forms.length) {
      lines.push('const form = new FormData();');
      req.forms.forEach(function (item) {
        var eq = item.indexOf('=');
        var name = eq === -1 ? item : item.slice(0, eq);
        var value = eq === -1 ? '' : item.slice(eq + 1).replace(/^@/, '');
        lines.push('form.append(' + jsString(name) + ', ' + jsString(value) + ');');
      });
      options.push('  body: form');
    } else if (body) {
      options.push('  body: ' + jsString(body));
    }
    lines.push('const response = await fetch(' + jsString(req.url) + ', {');
    lines.push(options.join(',\n'));
    lines.push('});');
    lines.push('');
    lines.push('const text = await response.text();');
    lines.push('console.log(response.status, text);');
    return lines.join('\n');
  }

  function genAxios(req) {
    var lines = ['const response = await axios({'];
    lines.push('  method: ' + jsString(req.method.toLowerCase()) + ',');
    lines.push('  url: ' + jsString(req.url) + ',');
    if (req.headers.length) {
      var hs = req.headers.map(function (h) { return '    ' + jsString(h.name) + ': ' + jsString(h.value); });
      lines.push('  headers: {\n' + hs.join(',\n') + '\n  },');
    }
    if (req.forms.length) {
      lines.push('  data: (() => {');
      lines.push('    const form = new FormData();');
      req.forms.forEach(function (item) {
        var eq = item.indexOf('=');
        var name = eq === -1 ? item : item.slice(0, eq);
        var value = eq === -1 ? '' : item.slice(eq + 1).replace(/^@/, '');
        lines.push('    form.append(' + jsString(name) + ', ' + jsString(value) + ');');
      });
      lines.push('    return form;');
      lines.push('  })(),');
    } else if (req.body) {
      lines.push('  data: ' + jsString(req.body) + ',');
    }
    lines.push('});');
    lines.push('');
    lines.push('console.log(response.status, response.data);');
    return lines.join('\n');
  }

  function genPython(req) {
    var lines = ['import requests', ''];
    lines.push('url = ' + pyString(req.url));
    if (req.headers.length) {
      lines.push('headers = {');
      req.headers.forEach(function (h) {
        lines.push('    ' + pyString(h.name) + ': ' + pyString(h.value) + ',');
      });
      lines.push('}');
    }
    if (req.forms.length) {
      lines.push('files = {');
      req.forms.forEach(function (item) {
        var eq = item.indexOf('=');
        var name = eq === -1 ? item : item.slice(0, eq);
        var value = eq === -1 ? '' : item.slice(eq + 1);
        if (value.charAt(0) === '@') lines.push('    ' + pyString(name) + ': open(' + pyString(value.slice(1)) + ', "rb"),');
        else lines.push('    ' + pyString(name) + ': (None, ' + pyString(value) + '),');
      });
      lines.push('}');
    } else if (req.body) {
      lines.push('payload = ' + pyString(req.body));
    }
    var args = ['url', 'method=' + pyString(req.method)];
    if (req.headers.length) args.push('headers=headers');
    if (req.forms.length) args.push('files=files');
    else if (req.body) args.push('data=payload');
    if (req.insecure) args.push('verify=False');
    lines.push('');
    lines.push('response = requests.request(' + args.join(', ') + ')');
    lines.push('print(response.status_code)');
    lines.push('print(response.text)');
    return lines.join('\n');
  }

  function genGo(req) {
    var lines = [
      'package main',
      '',
      'import (',
      '    "fmt"',
      '    "io"',
      '    "net/http"',
      '    "strings"',
      ')',
      '',
      'func main() {'
    ];
    if (req.body) {
      lines.push('    body := strings.NewReader(' + goString(req.body) + ')');
    } else {
      lines.push('    var body io.Reader');
    }
    lines.push('    req, err := http.NewRequest(' + goString(req.method) + ', ' + goString(req.url) + ', body)');
    lines.push('    if err != nil {');
    lines.push('        panic(err)');
    lines.push('    }');
    req.headers.forEach(function (h) {
      lines.push('    req.Header.Set(' + goString(h.name) + ', ' + goString(h.value) + ')');
    });
    lines.push('    resp, err := http.DefaultClient.Do(req)');
    lines.push('    if err != nil {');
    lines.push('        panic(err)');
    lines.push('    }');
    lines.push('    defer resp.Body.Close()');
    lines.push('    data, _ := io.ReadAll(resp.Body)');
    lines.push('    fmt.Println(resp.StatusCode, string(data))');
    lines.push('}');
    return lines.join('\n');
  }

  function genJava(req) {
    var lines = [
      'import java.net.URI;',
      'import java.net.http.HttpClient;',
      'import java.net.http.HttpRequest;',
      'import java.net.http.HttpResponse;',
      '',
      'public class Main {',
      '    public static void main(String[] args) throws Exception {',
      '        HttpClient client = HttpClient.newHttpClient();',
      '        HttpRequest request = HttpRequest.newBuilder()',
      '            .uri(URI.create(' + javaString(req.url) + '))'
    ];
    if (req.body) {
      lines.push('            .method(' + javaString(req.method) + ', HttpRequest.BodyPublishers.ofString(' + javaString(req.body) + '))');
    } else {
      lines.push('            .method(' + javaString(req.method) + ', HttpRequest.BodyPublishers.noBody())');
    }
    req.headers.forEach(function (h) {
      lines.push('            .header(' + javaString(h.name) + ', ' + javaString(h.value) + ')');
    });
    lines.push('            .build();');
    lines.push('');
    lines.push('        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());');
    lines.push('        System.out.println(response.statusCode());');
    lines.push('        System.out.println(response.body());');
    lines.push('    }');
    lines.push('}');
    return lines.join('\n');
  }

  function genPostman(req) {
    var headers = req.headers.map(function (h) { return { key: h.name, value: h.value }; });
    var body = null;
    if (req.forms.length) {
      body = {
        mode: 'formdata',
        formdata: req.forms.map(function (item) {
          var eq = item.indexOf('=');
          return { key: eq === -1 ? item : item.slice(0, eq), value: eq === -1 ? '' : item.slice(eq + 1), type: 'text' };
        })
      };
    } else if (req.body) {
      body = { mode: 'raw', raw: req.body, options: { raw: { language: req.json ? 'json' : 'text' } } };
    }
    var item = {
      name: 'Imported from cURL',
      request: {
        method: req.method,
        header: headers,
        url: { raw: req.url },
        body: body || undefined
      }
    };
    var collection = {
      info: { name: 'cURL import', schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' },
      item: [item]
    };
    return JSON.stringify(collection, null, 2);
  }

  function generate(req, target) {
    if (target === 'fetch') return genFetch(req);
    if (target === 'axios') return genAxios(req);
    if (target === 'python') return genPython(req);
    if (target === 'go') return genGo(req);
    if (target === 'java') return genJava(req);
    return genPostman(req);
  }

  /* ---------------- 反向：fetch / axios → curl ---------------- */

  function readBalanced(text, start, open, close) {
    var depth = 0;
    var quote = '';
    for (var i = start; i < text.length; i++) {
      var ch = text.charAt(i);
      if (quote) {
        if (ch === '\\') { i++; continue; }
        if (ch === quote) quote = '';
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
      if (ch === open) depth++;
      else if (ch === close) {
        depth--;
        if (depth === 0) return text.slice(start, i + 1);
      }
    }
    return null;
  }

  function readQuoted(text, start) {
    var quote = text.charAt(start);
    var out = '';
    for (var i = start + 1; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch === '\\') {
        var next = text.charAt(i + 1);
        if (next === 'n') out += '\n';
        else if (next === 't') out += '\t';
        else out += next;
        i++;
        continue;
      }
      if (ch === quote) return { value: out, end: i + 1 };
      out += ch;
    }
    return null;
  }

  function splitTopLevel(text, separator) {
    var parts = [];
    var current = '';
    var depth = 0;
    var quote = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (quote) {
        current += ch;
        if (ch === '\\') { current += text.charAt(++i); continue; }
        if (ch === quote) quote = '';
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') { quote = ch; current += ch; continue; }
      if (ch === '{' || ch === '[' || ch === '(') depth++;
      if (ch === '}' || ch === ']' || ch === ')') depth--;
      if (ch === separator && depth === 0) { parts.push(current); current = ''; continue; }
      current += ch;
    }
    if (current.trim()) parts.push(current);
    return parts;
  }

  function unquote(text) {
    var value = String(text || '').trim();
    if (!value) return '';
    var first = value.charAt(0);
    if (first === '"' || first === "'" || first === '`') {
      var quote = first;
      var out = '';
      for (var i = 1; i < value.length; i++) {
        var ch = value.charAt(i);
        if (ch === '\\') {
          var next = value.charAt(++i);
          if (next === 'n') out += '\n';
          else if (next === 't') out += '\t';
          else out += next;
          continue;
        }
        if (ch === quote) break;
        out += ch;
      }
      return out;
    }
    return value;
  }

  function parseObjectPairs(body) {
    var inner = String(body || '').trim();
    if (inner.charAt(0) === '{') inner = inner.slice(1, -1);
    var pairs = splitTopLevel(inner, ',');
    var out = [];
    pairs.forEach(function (pair) {
      var index = -1;
      var quote = '';
      for (var i = 0; i < pair.length; i++) {
        var ch = pair.charAt(i);
        if (quote) {
          if (ch === '\\') { i++; continue; }
          if (ch === quote) quote = '';
          continue;
        }
        if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
        if (ch === ':') { index = i; break; }
      }
      if (index === -1) return;
      var name = unquote(pair.slice(0, index));
      var value = unquote(pair.slice(index + 1));
      if (name) out.push({ name: name, value: value });
    });
    return out;
  }

  function findPropertyBlock(code, prop) {
    var re = new RegExp('\\b' + prop + '\\s*:\\s*', 'g');
    var match = re.exec(code);
    if (!match) return null;
    var start = match.index + match[0].length;
    var rest = code.slice(start);
    if (/^new\s+Headers\s*\(/.test(rest)) {
      var paren = start + rest.indexOf('(');
      return readBalanced(code, paren, '(', ')');
    }
    if (rest.charAt(0) === '{') return readBalanced(code, start, '{', '}');
    return null;
  }

  function parseScript(code) {
    var text = String(code || '');
    var isAxios = /\baxios\s*[.(]/.test(text);
    var urlMatch = /fetch\s*\(\s*(["'`])((?:\\.|(?!\1)[\s\S])*?)\1/.exec(text);
    if (!urlMatch) urlMatch = /\baxios\s*\.\s*(?:get|post|put|patch|delete|head|options)\s*\(\s*(["'`])((?:\\.|(?!\1)[\s\S])*?)\1/i.exec(text);
    if (!urlMatch) urlMatch = /\burl\s*:\s*(["'`])((?:\\.|(?!\1)[\s\S])*?)\1/.exec(text);
    if (!urlMatch) throw new Error('没有找到 fetch / axios 的 URL');

    var method = 'GET';
    var methodMatch = /\bmethod\s*:\s*(["'`])([A-Za-z]+)\1/.exec(text);
    if (methodMatch) method = methodMatch[2].toUpperCase();
    else if (/\baxios\.post\s*\(/.test(text)) method = 'POST';
    else if (/\baxios\.put\s*\(/.test(text)) method = 'PUT';
    else if (/\baxios\.delete\s*\(/.test(text)) method = 'DELETE';
    else if (/\baxios\.patch\s*\(/.test(text)) method = 'PATCH';

    var headers = [];
    var headerBlock = findPropertyBlock(text, 'headers');
    if (headerBlock) {
      if (headerBlock.charAt(0) === '(') {
        var brace = headerBlock.indexOf('{');
        if (brace !== -1) headerBlock = readBalanced(headerBlock, brace, '{', '}') || headerBlock;
      }
      headers = parseObjectPairs(headerBlock);
    }

    var body = '';
    var bodyIndex = text.search(/\bbody\s*:\s*/);
    if (bodyIndex === -1) bodyIndex = text.search(/\bdata\s*:\s*/);
    if (bodyIndex !== -1) {
      var valueStart = text.indexOf(':', bodyIndex) + 1;
      while (valueStart < text.length && /\s/.test(text.charAt(valueStart))) valueStart++;
      var ch = text.charAt(valueStart);
      if (ch === '"' || ch === "'" || ch === '`') {
        var quoted = readQuoted(text, valueStart);
        body = quoted ? quoted.value : '';
      } else if (text.substr(valueStart, 15) === 'JSON.stringify(') {
        var parenStart = text.indexOf('(', valueStart);
        var balanced = readBalanced(text, parenStart, '(', ')');
        body = balanced ? balanced.slice(1, -1).trim() : '';
      } else {
        var end = valueStart;
        while (end < text.length && !/[,\n}]/.test(text.charAt(end))) end++;
        body = text.slice(valueStart, end).trim();
      }
    }

    /* axios.put(url, data, config) 的 data 是第二个位置参数 */
    if (!body && isAxios) {
      var callMatch = /\baxios\s*\.\s*(?:post|put|patch)\s*\(\s*(["'`])(?:\\.|(?!\1)[\s\S])*?\1\s*,\s*/.exec(text);
      if (callMatch) {
        var argStart = callMatch.index + callMatch[0].length;
        var argChar = text.charAt(argStart);
        if (argChar === '{' || argChar === '[') {
          var argBalanced = readBalanced(text, argStart, argChar, argChar === '{' ? '}' : ']');
          body = argBalanced ? argBalanced.trim() : '';
        } else if (argChar === '"' || argChar === "'" || argChar === '`') {
          body = readQuoted(text, argStart).value;
        }
      }
    }

    return {
      method: method,
      url: unquote(urlMatch[1] + urlMatch[2] + urlMatch[1]),
      headers: headers,
      body: body,
      isAxios: isAxios
    };
  }

  function escapeSingle(value) {
    return String(value == null ? '' : value).replace(/'/g, "'\\''");
  }

  function toCurl(parsed) {
    var lines = ['curl -X ' + parsed.method + " '" + escapeSingle(parsed.url) + "'"];
    parsed.headers.forEach(function (h) {
      lines.push("-H '" + escapeSingle(h.name + ': ' + h.value) + "'");
    });
    if (parsed.body) lines.push("--data-raw '" + escapeSingle(parsed.body) + "'");
    return lines.join(' \\\n  ');
  }

  function build() {
    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-curl',
      title: 'cURL ↔ 代码',
      desc: 'curl 转 fetch / axios / Python / Go / Java / Postman，也支持基础 fetch / axios 转 curl。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var modeSeg = ui.segmented([
      { value: 'to-code', label: 'curl → 代码' },
      { value: 'to-curl', label: '代码 → curl' }
    ], { value: 'to-code', ariaLabel: '转换方向', onChange: function () { updateVisibility(); run(); } });
    options.appendChild(modeSeg.root);

    var targetSeg = ui.segmented([
      { value: 'fetch', label: 'fetch' },
      { value: 'axios', label: 'axios' },
      { value: 'python', label: 'Python' },
      { value: 'go', label: 'Go' },
      { value: 'java', label: 'Java' },
      { value: 'postman', label: 'Postman' }
    ], { value: 'fetch', ariaLabel: '目标语言', onChange: run });
    var targetField = ui.field('目标', targetSeg.root);
    options.appendChild(targetField);

    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    actions.appendChild(ui.miniButton('查找', { icon: 'i-search', onClick: function () { TB.find(); } }));
    actions.appendChild(ui.miniButton('示例', { icon: 'i-file', onClick: function () {
      if (modeSeg.value === 'to-curl') {
        input.value = 'const response = await fetch("https://api.example.com/users", {\n  method: "POST",\n  headers: {\n    "Content-Type": "application/json",\n    "Authorization": "Bearer token"\n  },\n  body: JSON.stringify({ name: "Alice", age: 30 })\n});';
      } else {
        input.value = "curl -X POST 'https://api.example.com/users' \\\n  -H 'Content-Type: application/json' \\\n  -H 'Authorization: Bearer token' \\\n  --data-raw '{\"name\":\"Alice\",\"age\":30}'";
      }
      run();
    } }));
    actions.appendChild(ui.miniButton('清空', { icon: 'i-trash', danger: true, onClick: function () {
      input.value = ''; output.value = ''; err.textContent = ''; rows.textContent = ''; stats.textContent = '';
    } }));
    actions.appendChild(ui.miniButton('下载', { icon: 'i-download', onClick: function () {
      if (!output.value) { ui.toast('没有可下载的内容'); return; }
      var ext = modeSeg.value === 'to-curl' ? 'sh' : 'txt';
      ui.downloadText('request.' + ext, output.value, 'text/plain;charset=utf-8');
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
    var input = ui.textarea('粘贴 curl 命令或 fetch / axios 代码…', { label: '输入' });
    input.classList.add('is-mono-big');
    leftBody.appendChild(input);
    var err = ui.el('p', 't-error');
    leftBody.appendChild(err);
    leftBody.appendChild(ui.note('解析在本地完成，不会发起任何请求。复杂变量、环境变量与文件上传只做文本还原。', 'info', 'i-lock'));
    left.appendChild(leftBody);

    var right = ui.el('section', 't-col');
    right.appendChild(ui.colHead('输出', { actions: [ui.copyButton(function () { return output.value; }, '复制结果')] }));
    var rightBody = ui.el('div', 't-col-body');
    var output = ui.textarea('', { readonly: true, label: '转换结果' });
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
    function updateVisibility() {
      targetField.hidden = modeSeg.value === 'to-curl';
    }

    function run() {
      err.textContent = '';
      rows.textContent = '';
      stats.textContent = '';
      output.value = '';
      updateVisibility();

      var raw = input.value.trim();
      if (!raw) return;

      try {
        if (modeSeg.value === 'to-curl') {
          var parsed = parseScript(raw);
          output.value = toCurl(parsed);
          addStat('方式', parsed.isAxios ? 'axios' : 'fetch');
          addStat('方法', parsed.method);
          addStat('请求头', parsed.headers.length);
          addRow('方法', parsed.method);
          addRow('URL', parsed.url);
          addRow('请求头数量', parsed.headers.length);
          parsed.headers.forEach(function (h) { addRow('Header: ' + h.name, h.value); });
          addRow('Body', parsed.body || '（无）');
          return;
        }

        var req = parseCurl(raw);
        output.value = generate(req, targetSeg.value);
        addStat('方法', req.method);
        addStat('请求头', req.headers.length);
        addStat('Body', req.body ? ui.formatBytes(new TextEncoder().encode(req.body).length) : '无');
        addRow('方法', req.method);
        addRow('URL', req.url);
        addRow('请求头数量', req.headers.length);
        req.headers.forEach(function (h) { addRow('Header: ' + h.name, h.value); });
        addRow('Body 类型', req.forms.length ? 'multipart/form-data' : (req.json || /json/i.test((req.headers.filter(function (h) { return /content-type/i.test(h.name); })[0] || {}).value || '') ? 'JSON' : (req.body ? '文本 / 表单' : '无')));
        addRow('Body 大小', req.body ? ui.formatBytes(new TextEncoder().encode(req.body).length) : '0 B');
        if (req.insecure) addRow('提示', '原命令使用 -k / --insecure，生成的代码未禁用证书校验');
        if (req.location) addRow('提示', '原命令跟随重定向，fetch 默认跟随，Python / Go / Java 需自行处理');
      } catch (e) {
        err.textContent = e && e.message ? e.message : String(e);
      }
    }

    runBtn.addEventListener('click', run);
    modeSeg.root.addEventListener('change', run);
    targetSeg.root.addEventListener('change', run);
    input.addEventListener('input', ui.debounce(run, 300));

    input.value = "curl -X POST 'https://api.example.com/users' \\\n  -H 'Content-Type: application/json' \\\n  -H 'Authorization: Bearer token' \\\n  --data-raw '{\"name\":\"Alice\",\"age\":30}'";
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
    id: 'curl-code',
    group: '开发辅助',
    title: 'cURL ↔ 代码',
    desc: 'curl 转 fetch / axios / Python / Go / Java / Postman，支持基础反向',
    icon: 'i-curl',
    keywords: ['curl', 'fetch', 'axios', 'python', 'go', 'java', 'postman', '请求', '代码'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '转换' },
      { keys: ['Ctrl', 'F'], label: '聚焦输入' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    mount: function (host) { instance = build(); host.appendChild(instance.root); }
  });
})();
