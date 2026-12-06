/* =========================================================
 * Postman 风格脚本运行时（服务端）
 * 用 Node 内置 vm + crypto 执行 Pre-request / Tests 脚本。
 * 沙箱内没有 require / process / 文件系统，只有内置对象与 pm.* 兼容层。
 * 注意：沙箱只做「防误操作」隔离，不是安全边界 —— 只运行可信脚本。
 * ========================================================= */
'use strict';

var vm = require('vm');
var crypto = require('crypto');

var TIMEOUT_MS = 2000;
var MAX_SCRIPT_BYTES = 64 * 1024;
var MAX_LOG_ENTRIES = 100;
var MAX_LOG_LENGTH = 2000;

/* ---------------- 小工具 ---------------- */

function toHex(buffer) {
  return Buffer.from(buffer).toString('hex');
}

function hashHex(algorithm, data) {
  return crypto.createHash(algorithm).update(data).digest('hex');
}

function hmacHex(algorithm, key, data) {
  return crypto.createHmac(algorithm, key).update(data).digest('hex');
}

function preview(value) {
  if (typeof value === 'string') return '"' + (value.length > 60 ? value.slice(0, 60) + '…' : value) + '"';
  try {
    var text = JSON.stringify(value);
    if (text === undefined) return String(value);
    return text.length > 80 ? text.slice(0, 80) + '…' : text;
  } catch (err) {
    return String(value);
  }
}

function deepEqual(a, b) {
  if (a === b) return true;
  if (Number.isNaN(a) && Number.isNaN(b)) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null) return false;
  if (typeof a !== 'object') return false;

  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (!deepEqual(a[i], b[i])) return false;
    return true;
  }

  var keysA = Object.keys(a);
  var keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (var k = 0; k < keysA.length; k++) {
    var key = keysA[k];
    if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
    if (!deepEqual(a[key], b[key])) return false;
  }
  return true;
}

/* ---------------- CryptoJS 兼容子集 ---------------- */

function WordArray(hex) {
  this._hex = String(hex || '');
}

WordArray.prototype.toString = function (encoder) {
  if (encoder === ENCODERS.Base64) return Buffer.from(this._hex, 'hex').toString('base64');
  if (encoder === ENCODERS.Utf8) return Buffer.from(this._hex, 'hex').toString('utf8');
  return this._hex;
};

var ENCODERS = {
  Hex: {
    stringify: function (wordArray) { return wordArray._hex || ''; },
    parse: function (text) { return new WordArray(Buffer.from(String(text), 'hex').toString('hex')); }
  },
  Base64: {
    stringify: function (wordArray) { return Buffer.from(wordArray._hex || '', 'hex').toString('base64'); },
    parse: function (text) { return new WordArray(Buffer.from(String(text), 'base64').toString('hex')); }
  },
  Utf8: {
    stringify: function (wordArray) { return Buffer.from(wordArray._hex || '', 'hex').toString('utf8'); },
    parse: function (text) { return new WordArray(Buffer.from(String(text), 'utf8').toString('hex')); }
  },
  Latin1: {
    stringify: function (wordArray) { return Buffer.from(wordArray._hex || '', 'hex').toString('latin1'); },
    parse: function (text) { return new WordArray(Buffer.from(String(text), 'latin1').toString('hex')); }
  }
};

function asText(value) {
  if (value instanceof WordArray) return Buffer.from(value._hex, 'hex').toString('utf8');
  return String(value === undefined || value === null ? '' : value);
}

var CryptoJS = {
  enc: ENCODERS,
  lib: { WordArray: WordArray },

  MD5: function (data) { return new WordArray(hashHex('md5', asText(data))); },
  SHA1: function (data) { return new WordArray(hashHex('sha1', asText(data))); },
  SHA256: function (data) { return new WordArray(hashHex('sha256', asText(data))); },
  SHA512: function (data) { return new WordArray(hashHex('sha512', asText(data))); },

  HmacMD5: function (data, key) { return new WordArray(hmacHex('md5', asText(key), asText(data))); },
  HmacSHA1: function (data, key) { return new WordArray(hmacHex('sha1', asText(key), asText(data))); },
  HmacSHA256: function (data, key) { return new WordArray(hmacHex('sha256', asText(key), asText(data))); },
  HmacSHA512: function (data, key) { return new WordArray(hmacHex('sha512', asText(key), asText(data))); }
};

/* ---------------- 断言（chai 子集） ---------------- */

function createExpect() {
  function expect(actual, negated) {
    var neg = !!negated;

    function assert(condition, message) {
      if (neg ? condition : !condition) {
        throw new Error((neg ? 'not ' : '') + message);
      }
    }

    /* 小数比较避免 0.1+0.2 这类浮点误差 */
    function close(a, b) { return Math.abs(a - b) < 1e-9; }

    var api = {
      eql: function (value) { assert(deepEqual(actual, value), 'equal ' + preview(value) + ', got ' + preview(actual)); return api; },
      equals: function (value) { return api.eql(value); },
      equal: function (value) { assert(actual === value, 'strictly equal ' + preview(value) + ', got ' + preview(actual)); return api; },

      above: function (n) { assert(Number(actual) > n, 'above ' + n + ', got ' + preview(actual)); return api; },
      greaterThan: function (n) { return api.above(n); },
      below: function (n) { assert(Number(actual) < n, 'below ' + n + ', got ' + preview(actual)); return api; },
      lessThan: function (n) { return api.below(n); },
      least: function (n) { assert(Number(actual) >= n, 'at least ' + n + ', got ' + preview(actual)); return api; },
      most: function (n) { assert(Number(actual) <= n, 'at most ' + n + ', got ' + preview(actual)); return api; },
      closeTo: function (n, delta) { assert(close(Number(actual), n) || Math.abs(Number(actual) - n) <= delta, 'close to ' + n + ', got ' + preview(actual)); return api; },

      a: function (type) {
        var actualType = Array.isArray(actual) ? 'array' : (actual === null ? 'null' : typeof actual);
        assert(actualType === type, 'type ' + type + ', got ' + actualType);
        return api;
      },
      an: function (type) { return api.a(type); },

      include: function (value) {
        var found;
        if (typeof actual === 'string') found = actual.indexOf(String(value)) !== -1;
        else if (Array.isArray(actual)) found = actual.some(function (item) { return deepEqual(item, value); });
        else if (actual && typeof actual === 'object') found = Object.prototype.hasOwnProperty.call(actual, value);
        else found = false;
        assert(found, 'include ' + preview(value));
        return api;
      },
      contain: function (value) { return api.include(value); },

      property: function (name, value) {
        var exists = actual !== null && actual !== undefined && Object.prototype.hasOwnProperty.call(Object(actual), name);
        if (arguments.length > 1) {
          assert(exists && deepEqual(actual[name], value), 'property ' + name + ' = ' + preview(value));
        } else {
          assert(exists, 'property ' + name);
        }
        return api;
      },

      lengthOf: function (size) {
        var length = actual && actual.length;
        assert(length === size, 'length ' + size + ', got ' + length);
        return api;
      }
    };

    Object.defineProperty(api, 'not', { get: function () { return expect(actual, !neg); } });
    ['to', 'be', 'been', 'is', 'that', 'which', 'and', 'has', 'have', 'with', 'at', 'of', 'same'].forEach(function (word) {
      Object.defineProperty(api, word, { get: function () { return api; } });
    });

    ['true', 'false', 'null', 'undefined', 'ok', 'exist', 'empty'].forEach(function (word) {
      Object.defineProperty(api, word, {
        get: function () {
          if (word === 'true') assert(actual === true, 'be true, got ' + preview(actual));
          else if (word === 'false') assert(actual === false, 'be false, got ' + preview(actual));
          else if (word === 'null') assert(actual === null, 'be null, got ' + preview(actual));
          else if (word === 'undefined') assert(actual === undefined, 'be undefined, got ' + preview(actual));
          else if (word === 'ok') assert(!!actual, 'be truthy, got ' + preview(actual));
          else if (word === 'exist') assert(actual !== null && actual !== undefined, 'exist');
          else if (word === 'empty') assert(actual !== null && actual !== undefined && actual.length === 0, 'be empty');
          return api;
        }
      });
    });

    return api;
  }

  return expect;
}

/* ---------------- pm 兼容层 ---------------- */

function readHeader(headers, name) {
  var lower = String(name).toLowerCase();
  var keys = Object.keys(headers || {});
  for (var i = 0; i < keys.length; i++) {
    if (keys[i].toLowerCase() === lower) return headers[keys[i]];
  }
  return undefined;
}

function createPm(ctx, state) {
  var expect = createExpect();
  var tests = state.tests;
  var logs = state.logs;

  function logValue(value) {
    if (logs.length >= MAX_LOG_ENTRIES) return;
    var text;
    if (typeof value === 'string') text = value;
    else {
      try { text = JSON.stringify(value); } catch (err) { text = String(value); }
    }
    logs.push(String(text).slice(0, MAX_LOG_LENGTH));
  }

  function scope(map, fallback) {
    return {
      get: function (key) {
        if (Object.prototype.hasOwnProperty.call(map, key)) return map[key];
        return typeof fallback === 'function' ? fallback(key) : undefined;
      },
      set: function (key, value) { map[key] = String(value); },
      unset: function (key) { delete map[key]; },
      has: function (key) { return Object.prototype.hasOwnProperty.call(map, key); },
      clear: function () { Object.keys(map).forEach(function (key) { delete map[key]; }); },
      toObject: function () { return Object.assign({}, map); }
    };
  }

  function lookup(key) {
    if (Object.prototype.hasOwnProperty.call(state.vars.local, key)) return state.vars.local[key];
    if (Object.prototype.hasOwnProperty.call(state.vars.environment, key)) return state.vars.environment[key];
    if (Object.prototype.hasOwnProperty.call(state.vars.globals, key)) return state.vars.globals[key];
    return undefined;
  }

  /* ---- request ---- */
  var requestHeaders = Object.assign({}, (ctx.request && ctx.request.headers) || {});
  var requestBody = ctx.request && ctx.request.body !== undefined ? ctx.request.body : '';
  var requestUrl = (ctx.request && ctx.request.url) || '';
  var requestMethod = (ctx.request && ctx.request.method) || 'GET';

  function headerList() {
    return Object.keys(requestHeaders).map(function (name) {
      return { key: name, value: requestHeaders[name] };
    });
  }

  function headerKey(name) {
    var lower = String(name).toLowerCase();
    var keys = Object.keys(requestHeaders);
    for (var i = 0; i < keys.length; i++) if (keys[i].toLowerCase() === lower) return keys[i];
    return null;
  }

  var pmRequest = {
    get url() { return requestUrl; },
    set url(value) { requestUrl = String(value); },
    get method() { return requestMethod; },
    set method(value) { requestMethod = String(value).toUpperCase(); },
    headers: {
      add: function (entry) {
        if (!entry || !entry.key) return;
        var values = Array.isArray(entry.value) ? entry.value : [entry.value];
        values.forEach(function (value) {
          var existing = headerKey(entry.key);
          if (existing) requestHeaders[existing] = String(requestHeaders[existing]) + ', ' + String(value);
          else requestHeaders[entry.key] = String(value);
        });
      },
      upsert: function (entry) {
        if (!entry || !entry.key) return;
        var existing = headerKey(entry.key);
        if (existing) delete requestHeaders[existing];
        requestHeaders[entry.key] = String(entry.value);
      },
      remove: function (name) {
        var existing = headerKey(name);
        if (existing) delete requestHeaders[existing];
      },
      get: function (name) { return readHeader(requestHeaders, name); },
      has: function (name) { return headerKey(name) !== null; },
      all: function () { return headerList(); },
      toObject: function () { return Object.assign({}, requestHeaders); },
      count: function () { return Object.keys(requestHeaders).length; }
    },
    body: {
      get raw() { return String(requestBody); },
      set raw(value) { requestBody = String(value); },
      update: function (value) { requestBody = String(value); },
      toString: function () { return String(requestBody); }
    }
  };

  /* ---- response ---- */
  var resp = ctx.response || {};
  var respHeaders = Object.assign({}, resp.headers || {});
  var respBody = resp.body === undefined || resp.body === null ? '' : String(resp.body);
  var respJsonCache;
  var respJsonError = null;

  function responseJson() {
    if (respJsonCache !== undefined) return respJsonCache;
    if (respJsonError) throw respJsonError;
    try {
      respJsonCache = JSON.parse(respBody);
      return respJsonCache;
    } catch (err) {
      respJsonError = new Error('响应不是合法 JSON：' + err.message);
      throw respJsonError;
    }
  }

  function statusAssert(negated, code) {
    var matched = Number(resp.status) === Number(code);
    if (negated ? matched : !matched) {
      throw new Error((negated ? 'not ' : '') + 'have status ' + code + ', got ' + resp.status);
    }
  }

  function headerAssert(negated, name) {
    var value = readHeader(respHeaders, name);
    var has = value !== undefined;
    if (negated ? has : !has) {
      throw new Error((negated ? 'not ' : '') + 'have header ' + name);
    }
  }

  var pmResponse = {
    code: Number(resp.status) || 0,
    status: resp.statusText || '',
    responseTime: Number(resp.duration) || 0,
    size: Buffer.byteLength(respBody, 'utf8'),
    headers: {
      get: function (name) { return readHeader(respHeaders, name); },
      has: function (name) { return readHeader(respHeaders, name) !== undefined; },
      toObject: function () { return Object.assign({}, respHeaders); },
      all: function () { return Object.keys(respHeaders).map(function (k) { return { key: k, value: respHeaders[k] }; }); }
    },
    text: function () { return respBody; },
    json: responseJson,
    to: {
      have: {
        status: function (code) { statusAssert(false, code); return true; },
        header: function (name) { headerAssert(false, name); return true; },
        jsonBody: function (path, value) {
          var data = responseJson();
          var current = data;
          if (path) {
            String(path).replace(/^\/+/, '').split('/').forEach(function (part) {
              if (current === null || current === undefined) return;
              current = current[part];
            });
          }
          if (arguments.length > 1 && !deepEqual(current, value)) {
            throw new Error('json body ' + path + ' = ' + preview(value) + ', got ' + preview(current));
          }
          return true;
        },
        body: function (value) {
          if (respBody !== value) throw new Error('body mismatch');
          return true;
        }
      },
      be: {
        get ok() {
          var ok = Number(resp.status) >= 200 && Number(resp.status) < 300;
          if (!ok) throw new Error('expected 2xx, got ' + resp.status);
          return true;
        },
        get clientError() {
          var hit = Number(resp.status) >= 400 && Number(resp.status) < 500;
          if (!hit) throw new Error('expected 4xx, got ' + resp.status);
          return true;
        },
        get serverError() {
          var hit = Number(resp.status) >= 500 && Number(resp.status) < 600;
          if (!hit) throw new Error('expected 5xx, got ' + resp.status);
          return true;
        },
        get json() {
          responseJson();
          return true;
        }
      },
      not: {
        have: {
          status: function (code) { statusAssert(true, code); return true; },
          header: function (name) { headerAssert(true, name); return true; }
        }
      }
    }
  };

  /* ---- pm 主体 ---- */
  var pm = {
    variables: {
      get: lookup,
      set: function (key, value) { state.vars.local[key] = String(value); },
      unset: function (key) { delete state.vars.local[key]; },
      has: function (key) { return lookup(key) !== undefined; },
      toObject: function () {
        return Object.assign({}, state.vars.globals, state.vars.environment, state.vars.local);
      }
    },
    environment: scope(state.vars.environment, lookup),
    globals: scope(state.vars.globals, lookup),
    collectionVariables: scope(state.vars.globals, lookup),
    request: pmRequest,
    response: pmResponse,
    expect: expect,
    test: function (name, fn) {
      var entry = { name: String(name || '未命名断言'), passed: true, error: '' };
      try {
        fn();
      } catch (err) {
        entry.passed = false;
        entry.error = err && err.message ? err.message : String(err);
      }
      tests.push(entry);
      return entry.passed;
    },
    info: { eventName: ctx.phase === 'tests' ? 'test' : 'prerequest' },
    require: function () {
      throw new Error('沙箱内不支持 require，请使用内置的 CryptoJS / pm.*');
    }
  };

  pm.environment.name = ctx.environmentName || '';

  return { pm: pm, tests: tests, logs: logs, getRequest: function () {
    return { url: requestUrl, method: requestMethod, headers: requestHeaders, body: String(requestBody) };
  } };
}

/* ---------------- 执行入口 ---------------- */

function createSandbox(pm, state) {
  var sandbox = {
    pm: pm,
    console: {
      log: function () { state.logs.length < MAX_LOG_ENTRIES && state.logs.push(Array.prototype.map.call(arguments, function (a) {
        if (typeof a === 'string') return a;
        try { return JSON.stringify(a); } catch (err) { return String(a); }
      }).join(' ').slice(0, MAX_LOG_LENGTH)); },
      error: function () { sandbox.console.log.apply(null, arguments); },
      warn: function () { sandbox.console.log.apply(null, arguments); },
      info: function () { sandbox.console.log.apply(null, arguments); }
    },
    CryptoJS: CryptoJS,
    JSON: JSON,
    Math: Math,
    Date: Date,
    String: String,
    Number: Number,
    Boolean: Boolean,
    Array: Array,
    Object: Object,
    RegExp: RegExp,
    Error: Error,
    TypeError: TypeError,
    Promise: Promise,
    setTimeout: function () { throw new Error('沙箱内不支持 setTimeout'); },
    clearTimeout: function () { /* noop */ },
    btoa: function (text) { return Buffer.from(String(text), 'binary').toString('base64'); },
    atob: function (text) { return Buffer.from(String(text), 'base64').toString('binary'); },
    encodeURIComponent: encodeURIComponent,
    decodeURIComponent: decodeURIComponent,
    encodeURI: encodeURI,
    decodeURI: decodeURI,
    Buffer: Buffer,
    URL: URL,
    URLSearchParams: URLSearchParams,
    TextEncoder: TextEncoder,
    TextDecoder: TextDecoder,
    uuid: function () { return crypto.randomUUID(); }
  };

  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  return vm.createContext(sandbox, { name: 'pm-sandbox' });
}

function run(payload) {
  var script = String(payload && payload.script ? payload.script : '');
  if (!script.trim()) {
    return Promise.resolve({ ok: true, skipped: true, tests: [], logs: [] });
  }
  if (Buffer.byteLength(script, 'utf8') > MAX_SCRIPT_BYTES) {
    return Promise.resolve({ ok: false, error: '脚本超过 64 KB 上限', tests: [], logs: [] });
  }

  var input = payload.variables || {};
  var state = {
    tests: [],
    logs: [],
    vars: {
      local: Object.assign({}, input.local || {}),
      environment: Object.assign({}, input.environment || {}),
      globals: Object.assign({}, input.globals || {})
    }
  };

  var created = createPm({
    phase: payload.phase,
    request: payload.request,
    response: payload.response,
    environmentName: payload.environmentName
  }, state);

  var sandbox = createSandbox(created.pm, state);
  var wrapped = '(async function () {\n' + script + '\n})()';

  var result;
  try {
    result = vm.runInContext(wrapped, sandbox, {
      timeout: TIMEOUT_MS,
      displayErrors: true,
      filename: 'pm-script.js'
    });
  } catch (err) {
    return Promise.resolve(buildResult(state, created, false, err));
  }

  if (!result || typeof result.then !== 'function') {
    return Promise.resolve(buildResult(state, created, true, null));
  }

  return new Promise(function (resolve) {
    var settled = false;
    var timer = setTimeout(function () {
      if (settled) return;
      settled = true;
      resolve(buildResult(state, created, false, new Error('脚本执行超时（' + TIMEOUT_MS + 'ms）')));
    }, TIMEOUT_MS);

    Promise.resolve(result).then(function () {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(buildResult(state, created, true, null));
    }, function (err) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(buildResult(state, created, false, err));
    });
  });
}

function buildResult(state, created, ok, error) {
  return {
    ok: ok,
    error: error ? (error && error.message ? error.message : String(error)) : null,
    tests: state.tests,
    logs: state.logs,
    variables: {
      local: state.vars.local,
      environment: state.vars.environment,
      globals: state.vars.globals
    },
    request: created.getRequest()
  };
}

module.exports = {
  run: run,
  TIMEOUT_MS: TIMEOUT_MS,
  MAX_SCRIPT_BYTES: MAX_SCRIPT_BYTES
};
