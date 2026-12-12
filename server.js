/* =========================================================
 * 开发工具箱 — 本地 Node 服务
 * 只用 Node 内置模块，零第三方依赖。
 *   1. 托管仓库根目录的静态前端（已有工具逻辑原样由浏览器执行）
 *   2. GET/PUT /api/workspace  读写工作区（请求集合 + 环境变量 + 历史）
 *   3. POST /api/proxy         转发请求，绕开浏览器 CORS（带 SSRF 防护）
 * 用法：npm start   →   http://127.0.0.1:8080/
 * 公网部署：需先 node scripts/manage-users.js add <用户名> 建账号，
 * 再由 Nginx/Caddy 终结 TLS 后反向代理到本服务（见 DEPLOY.md）。
 * ========================================================= */
'use strict';

var http = require('http');
var fs = require('fs');
var fsp = fs.promises;
var path = require('path');
var dns = require('dns').promises;
var net = require('net');
var crypto = require('crypto');

var pmRuntime = require('./scripts/pm-runtime.js');
var authLib = require('./scripts/auth.js');
var userStore = require('./scripts/user-store.js');

var ROOT = __dirname;
var PORT = Number(process.env.PORT) || 8080;
var HOST = process.env.HOST || '127.0.0.1';
var VERSION = '2';

/* 默认关闭脚本：vm 沙箱不是安全边界，多人环境不应让登录用户执行 Node 代码 */
var ENABLE_SCRIPTS = process.env.ENABLE_SCRIPTS === 'true';
var COOKIE_SECURE = process.env.COOKIE_SECURE !== 'false';

var DATA_DIR = path.join(ROOT, 'data');
var WORKSPACE_FILE = path.join(DATA_DIR, 'api-client-workspace.json');
var MAX_WORKSPACE_BYTES = 8 * 1024 * 1024;   /* 工作区 JSON 上限 8 MB */
var MAX_BODY_BYTES = 32 * 1024 * 1024;       /* 代理请求体上限 32 MB */
var MAX_RESPONSE_BYTES = 32 * 1024 * 1024;   /* 代理响应体上限 32 MB */
var PROXY_TIMEOUT_MS = 30000;

var MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.wasm': 'application/wasm'
};

/* 工作区不存在时的空结构，字段与前端保持一致 */
var EMPTY_WORKSPACE = {
  version: 1,
  activeId: '',
  requests: [],
  folders: [],
  environments: {},
  globals: {},
  activeEnv: '',
  history: []
};

/* ---------------- 会话与限流 ---------------- */

var SESSION_MS = 12 * 60 * 60 * 1000;        /* 12 小时 */
var LOGIN_WINDOW_MS = 15 * 60 * 1000;
var LOGIN_MAX_FAILS = 5;
var PROXY_WINDOW_MS = 60 * 1000;
var PROXY_MAX = 30;

/* 会话只存内存：进程重启后所有人需重新登录，cookie 本身只是随机 id */
var sessions = new Map();
var loginFails = new Map();
var proxyHits = new Map();

function clientIp(req) {
  var forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded) return forwarded.split(',')[0].trim();
  return req.socket.remoteAddress || '';
}

function createSession(username) {
  var sid = crypto.randomBytes(32).toString('hex');
  var csrf = crypto.randomBytes(24).toString('hex');
  sessions.set(sid, { user: username, csrf: csrf, expires: Date.now() + SESSION_MS });
  return { sid: sid, csrf: csrf };
}

function readSession(req) {
  var cookie = req.headers.cookie || '';
  var match = /(?:^|;\s*)du_session=([a-f0-9]{64})(?:;|$)/.exec(cookie);
  if (!match) return null;
  var sid = match[1];
  var saved = sessions.get(sid);
  if (!saved) return null;
  if (saved.expires < Date.now()) {
    sessions.delete(sid);
    return null;
  }
  return { sid: sid, user: saved.user, csrf: saved.csrf };
}

function checkCsrf(req, res, session) {
  var token = req.headers['x-csrf-token'];
  if (!token || token !== session.csrf) {
    sendJson(res, 403, { error: 'CSRF 校验失败，请刷新页面重试' });
    return false;
  }
  return true;
}

function loginAllowed(key) {
  var now = Date.now();
  var rec = loginFails.get(key);
  return !rec || rec.until <= now || rec.count < LOGIN_MAX_FAILS;
}

function recordLoginFail(key) {
  var now = Date.now();
  var rec = loginFails.get(key);
  if (!rec || rec.until <= now) rec = { count: 0, until: now + LOGIN_WINDOW_MS };
  rec.count++;
  loginFails.set(key, rec);
}

function proxyRateOk(username) {
  var now = Date.now();
  var rec = proxyHits.get(username);
  if (!rec || rec.until <= now) rec = { count: 0, until: now + PROXY_WINDOW_MS };
  rec.count++;
  proxyHits.set(username, rec);
  return rec.count <= PROXY_MAX;
}

/* ---------------- 通用响应 ---------------- */

function sendJson(res, status, payload) {
  var body = Buffer.from(JSON.stringify(payload), 'utf8');
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req, limit) {
  return new Promise(function (resolve, reject) {
    var chunks = [];
    var size = 0;
    var settled = false;

    function settle(fn, value) {
      if (settled) return;
      settled = true;
      fn(value);
    }

    req.on('data', function (chunk) {
      if (settled) return;
      size += chunk.length;
      if (size > limit) {
        /* 不 destroy：先让调用方把 413 写回去，再把剩余数据丢弃读完，
           否则客户端只会看到 ECONNRESET。 */
        chunks.length = 0;
        settle(reject, Object.assign(new Error('请求体超过限制'), { code: 'BODY_TOO_LARGE' }));
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', function () {
      settle(resolve, Buffer.concat(chunks));
    });

    req.on('error', function (err) {
      settle(reject, err);
    });
  });
}

function readJsonBody(req, limit) {
  return readBody(req, limit).then(function (buffer) {
    if (!buffer.length) return {};
    try {
      return JSON.parse(buffer.toString('utf8'));
    } catch (err) {
      throw Object.assign(new Error('请求体不是合法 JSON'), { code: 'BAD_JSON' });
    }
  });
}

/* ---------------- 静态文件 ---------------- */

function serveStatic(req, res, pathname) {
  var relative = decodeURIComponent(pathname === '/' ? '/index.html' : pathname);
  var target = path.resolve(ROOT, '.' + relative);
  var prefix = path.resolve(ROOT) + path.sep;

  /* 防目录穿越：解析后必须仍在仓库内 */
  if (target !== path.resolve(ROOT) && target.indexOf(prefix) !== 0) {
    sendJson(res, 403, { error: '禁止访问' });
    return;
  }

  /* 隐藏文件 / 目录（.git、.env、.vscode 等）一律不对外 */
  var segments = path.relative(ROOT, target).split(path.sep);
  for (var i = 0; i < segments.length; i++) {
    if (segments[i].charAt(0) === '.') {
      sendJson(res, 404, { error: '未找到' });
      return;
    }
  }

  /* 数据文件（可能含凭据）不通过静态路由暴露 */
  if (target === path.resolve(WORKSPACE_FILE) || target.indexOf(path.resolve(DATA_DIR) + path.sep) === 0) {
    sendJson(res, 404, { error: '未找到' });
    return;
  }

  fsp.stat(target).then(function (stat) {
    if (stat.isDirectory()) {
      target = path.join(target, 'index.html');
      return fsp.stat(target);
    }
    return stat;
  }).then(function (stat) {
    if (!stat.isFile()) throw Object.assign(new Error('not file'), { code: 'ENOENT' });
    return fsp.readFile(target);
  }).then(function (data) {
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(target).toLowerCase()] || 'application/octet-stream',
      'Content-Length': data.length,
      'Cache-Control': 'no-cache'
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  }).catch(function () {
    sendJson(res, 404, { error: '未找到' });
  });
}

/* ---------------- 工作区读写 ---------------- */

function normalizeWorkspace(value) {
  var source = value && typeof value === 'object' ? value : {};
  function obj(input) {
    return input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  }
  function arr(input) {
    return Array.isArray(input) ? input : [];
  }
  var folders = arr(source.folders).filter(function (item) {
    return item && typeof item === 'object' && item.id;
  }).map(function (item) {
    return {
      id: String(item.id),
      name: typeof item.name === 'string' && item.name.trim() ? item.name : '未命名文件夹',
      collapsed: !!item.collapsed
    };
  });
  var folderIds = folders.map(function (item) { return item.id; });

  /* 丢弃指向不存在文件夹的引用，避免前端出现孤儿请求 */
  var requests = arr(source.requests).map(function (item) {
    var request = item && typeof item === 'object' ? Object.assign({}, item) : {};
    if (request.folderId && folderIds.indexOf(String(request.folderId)) === -1) request.folderId = '';
    return request;
  });

  return {
    version: 1,
    activeId: typeof source.activeId === 'string' ? source.activeId : '',
    requests: requests,
    folders: folders,
    environments: obj(source.environments),
    globals: obj(source.globals),
    activeEnv: typeof source.activeEnv === 'string' ? source.activeEnv : '',
    history: arr(source.history).slice(0, 50)
  };
}

/* 每个用户一份工作区：目录名用用户名哈希，避免路径穿越与枚举 */
function userWorkspacePath(username) {
  var dir = path.join(DATA_DIR, 'users', crypto.createHash('sha256').update(username).digest('hex'));
  return path.join(dir, 'api-client-workspace.json');
}

function parseWorkspaceText(text) {
  try {
    return normalizeWorkspace(JSON.parse(text));
  } catch (err) {
    throw Object.assign(new Error('工作区文件已损坏，无法解析'), { code: 'CORRUPT' });
  }
}

function loadWorkspace(file) {
  return fsp.readFile(file, 'utf8').then(parseWorkspaceText).catch(function (err) {
    if (err.code !== 'ENOENT') throw err;

    /* 首次登录时迁移旧的单用户工作区文件 */
    return fsp.readFile(WORKSPACE_FILE, 'utf8').then(function (text) {
      var workspace = parseWorkspaceText(text);
      return fsp.mkdir(path.dirname(file), { recursive: true, mode: 0o750 }).then(function () {
        return fsp.writeFile(file, JSON.stringify(workspace, null, 2), { encoding: 'utf8', mode: 0o600 });
      }).then(function () { return workspace; });
    }).catch(function (inner) {
      if (inner.code === 'ENOENT') return EMPTY_WORKSPACE;
      throw inner;
    });
  });
}

function saveWorkspace(file, workspace) {
  var text = JSON.stringify(normalizeWorkspace(workspace), null, 2);
  if (Buffer.byteLength(text, 'utf8') > MAX_WORKSPACE_BYTES) {
    return Promise.reject(Object.assign(new Error('工作区超过 8 MB 上限'), { code: 'TOO_LARGE' }));
  }

  var tmp = file + '.' + process.pid + '.' + Date.now() + '.tmp';
  var dir = path.dirname(file);

  return fsp.mkdir(dir, { recursive: true, mode: 0o750 }).then(function () {
    return fsp.writeFile(tmp, text, { encoding: 'utf8', mode: 0o600 });
  }).then(function () {
    /* 写临时文件再 rename，避免写一半断电导致文件损坏 */
    return fsp.rename(tmp, file).catch(function () {
      return fsp.copyFile(tmp, file).then(function () {
        return fsp.unlink(tmp).catch(function () {});
      });
    });
  }).then(function () {
    return { bytes: Buffer.byteLength(text, 'utf8'), updatedAt: Date.now() };
  });
}

function handleWorkspace(req, res, session) {
  var file = userWorkspacePath(session.user);

  if (req.method === 'GET' || req.method === 'HEAD') {
    loadWorkspace(file).then(function (workspace) {
      sendJson(res, 200, workspace);
    }).catch(function (err) {
      sendJson(res, 500, { error: err.message });
    });
    return;
  }

  if (req.method === 'PUT' || req.method === 'POST') {
    readJsonBody(req, MAX_WORKSPACE_BYTES).then(function (workspace) {
      return saveWorkspace(file, workspace);
    }).then(function (info) {
      sendJson(res, 200, { ok: true, bytes: info.bytes, updatedAt: info.updatedAt });
    }).catch(function (err) {
      if (err.code === 'BODY_TOO_LARGE') return sendJson(res, 413, { error: '工作区超过 8 MB 上限' });
      if (err.code === 'BAD_JSON') return sendJson(res, 400, { error: err.message });
      if (err.code === 'TOO_LARGE') return sendJson(res, 413, { error: err.message });
      sendJson(res, 500, { error: '保存失败：' + err.message });
    });
    return;
  }

  res.setHeader('Allow', 'GET, PUT');
  sendJson(res, 405, { error: '方法不允许' });
}

/* ---------------- 代理（带 SSRF 防护） ---------------- */

var BLOCKED_HOSTNAMES = ['metadata.google.internal', 'metadata.goog', 'instance-data'];

function ipIsPrivate(address) {
  var type = net.isIP(address);
  if (type === 4) {
    var parts = address.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;          /* 链路本地 / 云元数据 */
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true; /* CGNAT */
    if (parts[0] >= 224) return true;                                 /* 组播 / 保留 */
    return false;
  }
  if (type === 6) {
    var lower = address.toLowerCase();
    if (lower === '::1' || lower === '::') return true;
    if (lower.indexOf('fe80') === 0) return true;                     /* 链路本地 */
    if (/^f[cd]/.test(lower)) return true;                            /* 唯一本地 ULA */
    var mapped = lower.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return ipIsPrivate(mapped[1]);
    return false;
  }
  return true;
}

function assertProxyTarget(rawUrl) {
  var url;
  try {
    url = new URL(rawUrl);
  } catch (err) {
    throw Object.assign(new Error('URL 格式不正确'), { code: 'BAD_URL' });
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw Object.assign(new Error('只支持 http / https'), { code: 'BAD_PROTOCOL' });
  }

  var host = url.hostname.replace(/^\[|\]$/g, '');
  if (BLOCKED_HOSTNAMES.indexOf(host.toLowerCase()) !== -1) {
    throw Object.assign(new Error('禁止访问该主机'), { code: 'BLOCKED_HOST' });
  }
  if (host === 'localhost') {
    throw Object.assign(new Error('代理不能访问本机地址'), { code: 'BLOCKED_HOST' });
  }
  if (net.isIP(host) && ipIsPrivate(host)) {
    throw Object.assign(new Error('代理不能访问内网 / 回环地址'), { code: 'BLOCKED_HOST' });
  }

  /* 域名解析后再校验一次，防止 DNS 指向内网 */
  return dns.lookup(host, { all: true }).then(function (records) {
    if (!records.length) throw Object.assign(new Error('域名无法解析'), { code: 'DNS_FAIL' });
    for (var i = 0; i < records.length; i++) {
      if (ipIsPrivate(records[i].address)) {
        throw Object.assign(new Error('域名解析到内网地址，已拒绝'), { code: 'BLOCKED_HOST' });
      }
    }
    return url;
  });
}

var DROP_HEADERS = ['host', 'content-length', 'connection', 'accept-encoding'];

function buildProxyHeaders(input) {
  var out = {};
  var source = input && typeof input === 'object' ? input : {};
  Object.keys(source).forEach(function (name) {
    var lower = name.toLowerCase();
    if (DROP_HEADERS.indexOf(lower) !== -1 || lower.indexOf('proxy-') === 0) return;
    out[name] = String(source[name]);
  });
  return out;
}

function handleProxy(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: '方法不允许' });
    return;
  }

  readJsonBody(req, MAX_BODY_BYTES).then(function (payload) {
    if (!ENABLE_SCRIPTS && ((payload.preRequestScript && String(payload.preRequestScript).trim())
      || (payload.testsScript && String(payload.testsScript).trim()))) {
      throw Object.assign(new Error('脚本执行已在服务端关闭（ENABLE_SCRIPTS=false）'), { code: 'SCRIPTS_DISABLED' });
    }

    var started = Date.now();
    var method = String(payload.method || 'GET').toUpperCase();
    var variables = payload.variables || { local: {}, environment: {}, globals: {} };
    var scriptInfo = { preRequest: null, tests: null };
    var finalRequest = {
      url: payload.url || '',
      method: method,
      headers: Object.assign({}, payload.headers || {}),
      body: payload.body === undefined || payload.body === null ? '' : String(payload.body)
    };

    function variableBag() {
      return {
        local: Object.assign({}, variables.local || {}),
        environment: Object.assign({}, variables.environment || {}),
        globals: Object.assign({}, variables.globals || {})
      };
    }

    /* 把脚本产出的变量回写到本地变量，供 {{}} 替换使用 */
    function mergeScriptVariables(result) {
      if (!result || !result.variables) return;
      variables.local = result.variables.local || variables.local;
      variables.environment = result.variables.environment || variables.environment;
      variables.globals = result.variables.globals || variables.globals;
    }

    function currentVars() {
      return Object.assign({}, variables.globals || {}, variables.environment || {}, variables.local || {});
    }

    /* ---- 1. Pre-request 脚本 ---- */
    var preScript = payload.preRequestScript ? pmRuntime.run({
      script: payload.preRequestScript,
      phase: 'prerequest',
      environmentName: payload.environmentName,
      variables: variableBag(),
      request: finalRequest
    }) : Promise.resolve(null);

    return preScript.then(function (preResult) {
      if (preResult) {
        scriptInfo.preRequest = { ok: preResult.ok, error: preResult.error, logs: preResult.logs || [], tests: [] };
        mergeScriptVariables(preResult);
        if (preResult.request) finalRequest = preResult.request;
        if (!preResult.ok) {
          var err = new Error('Pre-request 脚本执行失败：' + preResult.error);
          err.code = 'PRE_SCRIPT_FAILED';
          err.scripts = scriptInfo;
          throw err;
        }
      }

      /* ---- 2. 变量替换 ---- */
      var vars = currentVars();
      function sub(text) { return substituteVars(text, vars); }

      finalRequest.url = sub(finalRequest.url);
      var headerNames = Object.keys(finalRequest.headers || {});
      var replacedHeaders = {};
      headerNames.forEach(function (name) {
        replacedHeaders[sub(name)] = sub(String(finalRequest.headers[name]));
      });
      finalRequest.headers = replacedHeaders;
      finalRequest.body = sub(finalRequest.body);

      /* ---- 3. 认证（API Key / JWT / AWS SigV4，纯本地计算） ---- */
      if (payload.auth && payload.auth.type && payload.auth.type !== 'none') {
        try {
          var authResult = authLib.apply(payload.auth, {
            method: finalRequest.method,
            url: finalRequest.url,
            headers: finalRequest.headers,
            body: finalRequest.body,
            vars: currentVars()
          });
          finalRequest.headers = Object.assign({}, finalRequest.headers, authResult.headers || {});
          if (authResult.query && Object.keys(authResult.query).length) {
            var signedUrl = new URL(finalRequest.url);
            Object.keys(authResult.query).forEach(function (key) {
              signedUrl.searchParams.set(key, authResult.query[key]);
            });
            finalRequest.url = signedUrl.toString();
          }
        } catch (authErr) {
          var authFailure = new Error('认证计算失败：' + (authErr && authErr.message ? authErr.message : authErr));
          authFailure.code = 'AUTH_FAILED';
          authFailure.scripts = scriptInfo;
          throw authFailure;
        }
      }

      return assertProxyTarget(finalRequest.url).then(function (url) {
        var controller = new AbortController();
        var timer = setTimeout(function () { controller.abort(); }, PROXY_TIMEOUT_MS);
        var init = {
          method: finalRequest.method,
          headers: buildProxyHeaders(finalRequest.headers),
          redirect: 'manual',
          signal: controller.signal
        };
        if (finalRequest.method !== 'GET' && finalRequest.method !== 'HEAD' && finalRequest.body) {
          init.body = finalRequest.body;
        }

        return fetch(url, init).then(function (response) {
          return response.arrayBuffer().then(function (buffer) {
            clearTimeout(timer);
            if (buffer.byteLength > MAX_RESPONSE_BYTES) {
              throw Object.assign(new Error('响应超过 32 MB 上限'), { code: 'TOO_LARGE' });
            }
            var headers = {};
            response.headers.forEach(function (value, key) { headers[key] = value; });
            var responseBody = Buffer.from(buffer).toString('utf8');

            /* ---- 3. Tests 脚本 ---- */
            var testScript = payload.testsScript ? pmRuntime.run({
              script: payload.testsScript,
              phase: 'tests',
              environmentName: payload.environmentName,
              variables: variableBag(),
              request: finalRequest,
              response: {
                status: response.status,
                statusText: response.statusText,
                headers: headers,
                body: responseBody,
                duration: Date.now() - started
              }
            }) : Promise.resolve(null);

            return testScript.then(function (testResult) {
              if (testResult) {
                scriptInfo.tests = {
                  ok: testResult.ok,
                  error: testResult.error,
                  logs: testResult.logs || [],
                  tests: testResult.tests || []
                };
                mergeScriptVariables(testResult);
              }

              sendJson(res, 200, {
                status: response.status,
                statusText: response.statusText,
                headers: headers,
                body: responseBody,
                duration: Date.now() - started,
                scripts: scriptInfo,
                variables: variables
              });
            });
          });
        }, function (err) {
          clearTimeout(timer);
          if (err && err.name === 'AbortError') {
            throw Object.assign(new Error('代理请求超时（30 秒）'), { code: 'TIMEOUT' });
          }
          throw Object.assign(new Error('代理请求失败：' + (err && err.message ? err.message : err)), { code: 'FETCH_FAIL' });
        });
      });
    });
  }).catch(function (err) {
    if (err.code === 'BODY_TOO_LARGE') return sendJson(res, 413, { error: '请求体超过 32 MB 上限' });
    if (err.code === 'BAD_JSON') return sendJson(res, 400, { error: err.message });
    if (err.code === 'BAD_URL' || err.code === 'BAD_PROTOCOL') return sendJson(res, 400, { error: err.message });
    if (err.code === 'BLOCKED_HOST' || err.code === 'SCRIPTS_DISABLED') return sendJson(res, 403, { error: err.message });
    if (err.code === 'RATE_LIMITED') return sendJson(res, 429, { error: err.message });
    if (err.code === 'DNS_FAIL') return sendJson(res, 502, { error: err.message });
    if (err.code === 'TIMEOUT') return sendJson(res, 504, { error: err.message });
    if (err.code === 'TOO_LARGE') return sendJson(res, 502, { error: err.message });
    if (err.code === 'PRE_SCRIPT_FAILED') {
      return sendJson(res, 400, { error: err.message, scripts: err.scripts });
    }
    if (err.code === 'AUTH_FAILED') {
      return sendJson(res, 400, { error: err.message, scripts: err.scripts });
    }
    sendJson(res, 502, { error: err.message || '代理请求失败' });
  });
}

function substituteVars(text, vars) {
  if (!text) return '';
  return String(text).replace(/\{\{\s*([\w.-]+)\s*\}\}/g, function (whole, name) {
    return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : whole;
  });
}

/* ---------------- 认证（API Key / JWT / AWS SigV4） ---------------- */

function handleAuth(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: '方法不允许' });
    return;
  }

  readJsonBody(req, 256 * 1024).then(function (payload) {
    var vars = Object.assign(
      {},
      (payload.variables && payload.variables.globals) || {},
      (payload.variables && payload.variables.environment) || {},
      (payload.variables && payload.variables.local) || {}
    );

    var query = {};
    var result;
    try {
      result = authLib.apply(payload.auth || {}, {
        method: payload.method || 'GET',
        url: payload.url || '',
        headers: payload.headers || {},
        body: payload.body === undefined || payload.body === null ? '' : String(payload.body),
        vars: vars
      });
    } catch (err) {
      return sendJson(res, 400, { error: err && err.message ? err.message : String(err) });
    }

    /* 把 API Key 的 query 参数并进 URL */
    if (result.query && Object.keys(result.query).length) {
      try {
        var url = new URL(payload.url || '');
        Object.keys(result.query).forEach(function (key) {
          url.searchParams.set(key, result.query[key]);
        });
        result.url = url.toString();
      } catch (err) {
        return sendJson(res, 400, { error: 'URL 无法附加 query 参数：' + err.message });
      }
    }

    var headers = Object.assign({}, payload.headers || {}, result.headers || {});
    sendJson(res, 200, {
      headers: headers,
      url: result.url || payload.url || '',
      token: result.token || ''
    });
  }).catch(function (err) {
    if (err.code === 'BODY_TOO_LARGE') return sendJson(res, 413, { error: '请求体过大' });
    if (err.code === 'BAD_JSON') return sendJson(res, 400, { error: err.message });
    sendJson(res, 500, { error: err && err.message ? err.message : '认证计算失败' });
  });
}

/* ---------------- 登录 / 会话 ---------------- */

function handleLogin(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: '方法不允许' });
    return;
  }

  readJsonBody(req, 64 * 1024).then(function (payload) {
    var username = String(payload.username || '').trim();
    var password = String(payload.password || '');
    var key = clientIp(req) + '|' + username;

    if (!loginAllowed(key)) {
      return sendJson(res, 429, { error: '尝试次数过多，请 15 分钟后再试' });
    }

    var user = userStore.findUser(username);
    var ok = !!(user && userStore.verifyPassword(password, user.salt, user.hash));
    /* 用户不存在时也做一次同等开销的计算，避免时序枚举 */
    if (!user) crypto.scryptSync(password, crypto.randomBytes(16), 64);

    if (!ok) {
      recordLoginFail(key);
      return sendJson(res, 401, { error: '用户名或密码错误' });
    }

    loginFails.delete(key);
    var session = createSession(username);
    var cookie = 'du_session=' + session.sid
      + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + Math.floor(SESSION_MS / 1000)
      + (COOKIE_SECURE ? '; Secure' : '');
    res.setHeader('Set-Cookie', cookie);
    sendJson(res, 200, { ok: true, username: username });
  }).catch(function (err) {
    if (err.code === 'BODY_TOO_LARGE') return sendJson(res, 413, { error: '请求体过大' });
    if (err.code === 'BAD_JSON') return sendJson(res, 400, { error: err.message });
    sendJson(res, 500, { error: err && err.message ? err.message : '登录失败' });
  });
}

function handleMe(req, res, session) {
  sendJson(res, 200, { ok: true, username: session.user, csrfToken: session.csrf });
}

function handleLogout(req, res, session) {
  sessions.delete(session.sid);
  res.setHeader('Set-Cookie', 'du_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' + (COOKIE_SECURE ? '; Secure' : ''));
  sendJson(res, 200, { ok: true });
}

/* ---------------- 路由 ---------------- */

function handleRequest(req, res) {
  var url;
  try {
    url = new URL(req.url, 'http://' + HOST);
  } catch (err) {
    sendJson(res, 400, { error: '非法 URL' });
    return;
  }

  var pathname = url.pathname;

  /* 健康检查与登录接口不需要会话 */
  if (pathname === '/api/health') {
    sendJson(res, 200, { ok: true, version: VERSION, time: Date.now() });
    return;
  }
  if (pathname === '/api/login') { handleLogin(req, res); return; }

  if (pathname.indexOf('/api/') === 0) {
    var session = readSession(req);
    if (!session) {
      sendJson(res, 401, { error: '请先登录' });
      return;
    }

    if (pathname !== '/api/me' && req.method !== 'GET' && req.method !== 'HEAD') {
      if (!checkCsrf(req, res, session)) return;
    }

    if (pathname === '/api/me') { handleMe(req, res, session); return; }
    if (pathname === '/api/logout') { handleLogout(req, res, session); return; }
    if (pathname === '/api/workspace') { handleWorkspace(req, res, session); return; }
    if (pathname === '/api/proxy') {
      if (!proxyRateOk(session.user)) {
        sendJson(res, 429, { error: '请求过于频繁，请每分钟不超过 30 次' });
        return;
      }
      handleProxy(req, res);
      return;
    }
    if (pathname === '/api/auth') { handleAuth(req, res); return; }

    sendJson(res, 404, { error: '接口不存在' });
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendJson(res, 405, { error: '方法不允许' });
    return;
  }

  serveStatic(req, res, pathname);
}

var server = http.createServer(handleRequest);

server.on('error', function (err) {
  if (err.code === 'EADDRINUSE') {
    console.error('端口 ' + PORT + ' 已被占用，可用 PORT=8081 npm start 换一个端口。');
  } else {
    console.error('服务启动失败：' + err.message);
  }
  process.exit(1);
});

server.listen(PORT, HOST, function () {
  console.log('开发工具箱已启动： http://' + HOST + ':' + PORT + '/');
  console.log('已登记用户 ' + userStore.listUsers().length + ' 个；请通过登录页访问，接口均需会话。');
  console.log('工作区目录： data/users/<用户名哈希>/；脚本执行：' + (ENABLE_SCRIPTS ? '开启' : '关闭'));
  console.log('按 Ctrl+C 停止服务。');
});

function shutdown() {
  server.close(function () { process.exit(0); });
  setTimeout(function () { process.exit(0); }, 1500).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
